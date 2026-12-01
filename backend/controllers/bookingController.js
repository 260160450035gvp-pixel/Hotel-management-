// Booking creation, listing, cancellation and admin status updates.
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');
const withLock = require('../utils/lock');
const { ApiError, asyncHandler, escapeRegex, getPagination, pageInfo } = require('../utils/helpers');
const { validateStay, calculatePrice, overlapFilter, todayString, TRANSITIONS, ACTIVE_STATUSES } = require('../utils/booking');
const v = require('../utils/validators');

const isAdmin = (req) => req.user.role === 'admin';

// Finds a booking and makes sure the requester is allowed to see it.
async function findOwnBooking(req) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!isAdmin(req) && String(booking.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only access your own bookings');
  }
  return booking;
}

// Shared checks for the price quote and the real booking.
async function prepareStay(body) {
  const room = await Room.findById(v.requireText(body.roomId, 'Room'));
  if (!room) throw new ApiError(404, 'Room not found');
  if (room.status !== 'Available') throw new ApiError(409, 'This room is not available for booking');
  const stay = validateStay(body.checkIn, body.checkOut);
  const guests = Number(body.guests);
  if (!Number.isInteger(guests) || guests < 1) throw new ApiError(400, 'Number of guests must be at least 1');
  if (guests > room.capacity) throw new ApiError(400, `This room allows a maximum of ${room.capacity} guests`);
  return { room, guests, ...stay, price: calculatePrice(room.price, stay.numberOfNights) };
}

const assertFree = async (roomId, checkIn, checkOut) => {
  if (await Booking.exists({ roomId, ...overlapFilter(checkIn, checkOut) })) {
    throw new ApiError(409, 'This room is already booked for the selected dates');
  }
};

// POST /api/bookings/quote - price preview calculated on the server
const getQuote = asyncHandler(async (req, res) => {
  const { room, price, checkIn, checkOut } = await prepareStay(req.body || {});
  await assertFree(room._id, checkIn, checkOut);
  res.json({ success: true, data: price });
});

// POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  if (isAdmin(req)) throw new ApiError(403, 'Please use a guest account to book rooms');
  const body = req.body || {};
  const guest = {
    guestName: v.requireText(body.guestName, 'Guest name', { min: 2, max: 60 }),
    guestEmail: v.requireEmail(body.guestEmail),
    guestPhone: v.requirePhone(body.guestPhone),
    specialRequests: typeof body.specialRequests === 'string' ? body.specialRequests.slice(0, 500) : '',
  };
  const roomKey = v.requireText(body.roomId, 'Room').toLowerCase();

  const booking = await withLock(roomKey, async () => {
    // Note: any price sent by the browser is ignored.
    const { room, guests, checkIn, checkOut, price } = await prepareStay(body);
    await assertFree(room._id, checkIn, checkOut);
    return Booking.create({
      ...guest,
      ...price,
      userId: req.user._id,
      roomId: room._id,
      roomSnapshot: { name: room.name, roomNumber: room.roomNumber, roomType: room.roomType },
      bookingId: `BK-${todayString().replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      checkIn,
      checkOut,
      guests,
      history: [{ status: 'Pending', by: req.user.name }],
    });
  });

  res.status(201).json({ success: true, message: 'Booking request submitted', data: booking });
});

// GET /api/bookings - admins see all; users see only their own
const getBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = isAdmin(req) ? {} : { userId: req.user._id };
  if (req.query.status) filter.bookingStatus = String(req.query.status);

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search), 'i');
    const matches = [{ bookingId: regex }, { guestName: regex }, { guestEmail: regex }, { 'roomSnapshot.name': regex }, { 'roomSnapshot.roomNumber': regex }];
    if (isAdmin(req)) {
      const users = await User.find({ $or: [{ name: regex }, { email: regex }] }).distinct('_id');
      matches.push({ userId: { $in: users } });
    }
    filter.$or = matches;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('roomId', 'name roomNumber roomType images')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);
  res.json({ success: true, data: bookings, pagination: pageInfo(page, limit, total) });
});

// GET /api/bookings/:id
const getBooking = asyncHandler(async (req, res) => {
  const booking = await findOwnBooking(req);
  await booking.populate([{ path: 'roomId' }, { path: 'userId', select: 'name email phone' }]);
  res.json({ success: true, data: booking });
});

// PUT /api/bookings/:id - users may cancel; admins may change status and payment
const updateBooking = asyncHandler(async (req, res) => {
  const booking = await findOwnBooking(req);
  const { bookingStatus, paymentStatus } = req.body || {};
  if (!bookingStatus && !paymentStatus) throw new ApiError(400, 'Nothing to update');

  if (!isAdmin(req)) {
    if (paymentStatus || bookingStatus !== 'Cancelled') throw new ApiError(403, 'You can only cancel your booking');
    if (!ACTIVE_STATUSES.includes(booking.bookingStatus)) {
      throw new ApiError(400, `A ${booking.bookingStatus.toLowerCase()} booking cannot be cancelled`);
    }
    if (booking.checkIn.toISOString().slice(0, 10) < todayString()) {
      throw new ApiError(400, 'A stay that has already started cannot be cancelled online');
    }
  }

  if (bookingStatus && bookingStatus !== booking.bookingStatus) {
    if (!TRANSITIONS[booking.bookingStatus].includes(bookingStatus)) {
      throw new ApiError(400, `Cannot change status from ${booking.bookingStatus} to ${bookingStatus}`);
    }
    booking.bookingStatus = bookingStatus;
    booking.history.push({ status: bookingStatus, by: req.user.name });
  }

  if (paymentStatus && paymentStatus !== booking.paymentStatus) {
    if (!['Unpaid', 'Paid', 'Refunded'].includes(paymentStatus)) throw new ApiError(400, 'Invalid payment status');
    if (paymentStatus === 'Paid' && ['Cancelled', 'Rejected'].includes(booking.bookingStatus)) {
      throw new ApiError(400, 'A cancelled or rejected booking cannot be marked as paid');
    }
    booking.paymentStatus = paymentStatus;
    booking.history.push({ status: `Payment: ${paymentStatus}`, by: req.user.name });
  }

  await booking.save();
  res.json({ success: true, message: 'Booking updated successfully', data: booking });
});

// DELETE /api/bookings/:id  (admin) - removes a closed booking record
const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (ACTIVE_STATUSES.includes(booking.bookingStatus)) {
    throw new ApiError(409, 'Cancel or reject the booking before deleting it');
  }
  await booking.deleteOne();
  res.json({ success: true, message: 'Booking record deleted' });
});

module.exports = { getQuote, createBooking, getBookings, getBooking, updateBooking, deleteBooking };
