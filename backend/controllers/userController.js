// User management (admin) and own-profile updates (user).
const User = require('../models/User');
const Booking = require('../models/Booking');
const { ApiError, asyncHandler, escapeRegex, getPagination, pageInfo } = require('../utils/helpers');
const { ACTIVE_STATUSES } = require('../utils/booking');
const v = require('../utils/validators');

const isSelf = (req) => String(req.user._id) === req.params.id;
const requireSelfOrAdmin = (req) => {
  if (req.user.role !== 'admin' && !isSelf(req)) throw new ApiError(403, 'You can only access your own account');
};

// GET /api/users  (admin)
const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data: users, pagination: pageInfo(page, limit, total) });
});

// GET /api/users/:id  (admin or the user themself) - includes booking history
const getUser = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req);
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const bookings = await Booking.find({ userId: user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: user, bookings });
});

// PUT /api/users/:id
const updateUser = asyncHandler(async (req, res) => {
  requireSelfOrAdmin(req);
  const user = await User.findById(req.params.id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');
  const body = req.body || {};

  if (body.role !== undefined && body.role !== user.role) {
    throw new ApiError(403, 'Roles cannot be changed through the API');
  }
  if (body.name !== undefined) user.name = v.requireText(body.name, 'Full name', { min: 2, max: 60 });
  if (body.phone !== undefined) user.phone = v.requirePhone(body.phone);

  if (body.email !== undefined) {
    const email = v.requireEmail(body.email);
    if (email !== user.email) {
      // Users must confirm their password before changing the login email.
      if (isSelf(req)) {
        const ok = typeof body.currentPassword === 'string' && (await user.matchPassword(body.currentPassword));
        if (!ok) throw new ApiError(400, 'Enter your current password to change the email');
      }
      if (await User.exists({ email, _id: { $ne: user._id } })) throw new ApiError(409, 'This email is already in use');
      user.email = email;
    }
  }

  // Only an admin can activate or deactivate accounts, and never their own.
  if (body.isActive !== undefined) {
    if (req.user.role !== 'admin') throw new ApiError(403, 'Only an admin can change account status');
    if (typeof body.isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false');
    if (isSelf(req) && !body.isActive) throw new ApiError(400, 'You cannot deactivate your own account');
    user.isActive = body.isActive;
  }

  await user.save();
  res.json({ success: true, message: 'User updated successfully', data: user });
});

// DELETE /api/users/:id  (admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deleted');
  const active = await Booking.exists({ userId: user._id, bookingStatus: { $in: ACTIVE_STATUSES } });
  if (active) throw new ApiError(409, 'This user has pending or confirmed bookings. Cancel them or deactivate the account');
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
});

module.exports = { getUsers, getUser, updateUser, deleteUser };
