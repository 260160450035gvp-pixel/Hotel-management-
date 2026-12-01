// CRUD operations for rooms, plus search, filters, sorting and availability.
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { ApiError, asyncHandler, escapeRegex, getPagination, pageInfo, pick } = require('../utils/helpers');
const { validateStay, overlapFilter, ACTIVE_STATUSES } = require('../utils/booking');
const { removeUploads } = require('../utils/files');

const FIELDS = ['roomNumber', 'name', 'roomType', 'description', 'price', 'capacity', 'bedType', 'roomSize', 'status'];

// Accepts an array (JSON requests) or a comma separated / JSON string (form uploads).
function toList(value) {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
  const text = String(value).trim();
  if (text.startsWith('[')) {
    try {
      return toList(JSON.parse(text));
    } catch {
      throw new ApiError(400, 'Invalid list value');
    }
  }
  return text.split(',').map((x) => x.trim()).filter(Boolean);
}

const uploadedUrls = (req) => (req.files || []).map((file) => `/uploads/${file.filename}`);

// GET /api/rooms?search=&type=&status=&guests=&minPrice=&maxPrice=&checkIn=&checkOut=&sort=&page=&limit=
const getRooms = asyncHandler(async (req, res) => {
  const q = req.query;
  const { page, limit, skip } = getPagination(q, 9);
  const filter = {};

  if (q.search) {
    const regex = new RegExp(escapeRegex(q.search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { roomNumber: regex }];
  }
  if (q.type) filter.roomType = String(q.type);
  if (q.status) filter.status = String(q.status);
  if (Number(q.guests) > 0) filter.capacity = { $gte: Number(q.guests) };
  if (Number(q.minPrice) > 0 || Number(q.maxPrice) > 0) {
    filter.price = {};
    if (Number(q.minPrice) > 0) filter.price.$gte = Number(q.minPrice);
    if (Number(q.maxPrice) > 0) filter.price.$lte = Number(q.maxPrice);
  }

  // With dates, show only rooms that are free for that stay.
  if (q.checkIn || q.checkOut) {
    const { checkIn, checkOut } = validateStay(q.checkIn, q.checkOut);
    const booked = await Booking.distinct('roomId', overlapFilter(checkIn, checkOut));
    filter._id = { $nin: booked };
    filter.status = 'Available';
  }

  const sortOptions = { priceAsc: { price: 1 }, priceDesc: { price: -1 }, newest: { createdAt: -1 } };
  const sort = sortOptions[q.sort] || { roomNumber: 1 };

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort(sort).skip(skip).limit(limit),
    Room.countDocuments(filter),
  ]);
  res.json({ success: true, data: rooms, pagination: pageInfo(page, limit, total) });
});

// GET /api/rooms/:id
const getRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');
  res.json({ success: true, data: room });
});

// GET /api/rooms/:id/availability?checkIn=&checkOut=
const checkAvailability = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');
  const { checkIn, checkOut } = validateStay(req.query.checkIn, req.query.checkOut);
  const clash = await Booking.exists({ roomId: room._id, ...overlapFilter(checkIn, checkOut) });
  res.json({ success: true, available: room.status === 'Available' && !clash });
});

// POST /api/rooms  (admin)
const createRoom = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const data = pick(body, FIELDS);
  data.facilities = toList(body.facilities) || [];
  data.images = [...(toList(body.images) || []), ...uploadedUrls(req)];
  const room = await Room.create(data);
  res.status(201).json({ success: true, message: 'Room added successfully', data: room });
});

// PUT /api/rooms/:id  (admin)
const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');
  const body = req.body || {};
  const oldImages = [...room.images];

  room.set(pick(body, FIELDS));
  const facilities = toList(body.facilities);
  if (facilities) room.facilities = facilities;

  const kept = toList(body.images); // images the admin chose to keep
  const added = uploadedUrls(req);
  if (kept || added.length) room.images = [...(kept || oldImages), ...added];

  await room.save();
  await removeUploads(oldImages.filter((url) => !room.images.includes(url)));
  res.json({ success: true, message: 'Room updated successfully', data: room });
});

// DELETE /api/rooms/:id  (admin)
const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');
  const active = await Booking.exists({ roomId: room._id, bookingStatus: { $in: ACTIVE_STATUSES } });
  if (active) throw new ApiError(409, 'This room has pending or confirmed bookings and cannot be deleted');
  await room.deleteOne();
  await removeUploads(room.images);
  res.json({ success: true, message: 'Room deleted successfully' });
});

module.exports = { getRooms, getRoom, checkAvailability, createRoom, updateRoom, deleteRoom };
