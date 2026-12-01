// Dashboard statistics calculated from real MongoDB data.
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Contact = require('../models/Contact');
const { asyncHandler } = require('../utils/helpers');
const { todayString, overlapFilter } = require('../utils/booking');

const EARNING = ['Confirmed', 'Completed']; // statuses counted as revenue

// GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const today = new Date(`${todayString()}T00:00:00.000Z`);
  const tomorrow = new Date(today.getTime() + 86400000);
  const sixMonthsAgo = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5, 1));
  const occupied = await Booking.distinct('roomId', overlapFilter(today, tomorrow));

  const [totalUsers, totalRooms, availableRooms, totalBookings, byStatus, revenue, monthly, recentBookings, recentUsers, unreadMessages] =
    await Promise.all([
      User.countDocuments({ role: 'user' }),
      Room.countDocuments(),
      Room.countDocuments({ status: 'Available', _id: { $nin: occupied } }),
      Booking.countDocuments(),
      Booking.aggregate([{ $group: { _id: '$bookingStatus', count: { $sum: 1 } } }]),
      Booking.aggregate([
        { $match: { bookingStatus: { $in: EARNING } } },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalAmount' },
            collected: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0] } },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            bookings: { $sum: 1 },
            revenue: { $sum: { $cond: [{ $in: ['$bookingStatus', EARNING] }, '$totalAmount', 0] } },
          },
        },
      ]),
      Booking.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name'),
      User.find({ role: 'user' }).sort({ createdAt: -1 }).limit(5),
      Contact.countDocuments({ status: 'Unread' }),
    ]);

  const count = (status) => byStatus.find((s) => s._id === status)?.count || 0;

  // Always return six months, filling empty months with zero.
  const chart = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(sixMonthsAgo.getUTCFullYear(), sixMonthsAgo.getUTCMonth() + i, 1));
    const key = d.toISOString().slice(0, 7);
    const row = monthly.find((m) => m._id === key);
    return {
      month: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      bookings: row?.bookings || 0,
      revenue: row?.revenue || 0,
    };
  });

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalRooms,
        availableRooms,
        totalBookings,
        pendingBookings: count('Pending'),
        confirmedBookings: count('Confirmed'),
        cancelledBookings: count('Cancelled'),
        totalRevenue: revenue[0]?.total || 0,
        collectedRevenue: revenue[0]?.collected || 0,
        unreadMessages,
      },
      chart,
      recentBookings,
      recentUsers,
    },
  });
});

module.exports = { getDashboard };
