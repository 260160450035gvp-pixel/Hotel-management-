// Register, login, current user and change password.
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/helpers');
const v = require('../utils/validators');

const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const data = {
    name: v.requireText(body.name, 'Full name', { min: 2, max: 60 }),
    email: v.requireEmail(body.email),
    phone: v.requirePhone(body.phone),
    password: v.requirePassword(body.password),
  };
  if (body.password !== body.confirmPassword) throw new ApiError(400, 'Passwords do not match');
  if (await User.exists({ email: data.email })) throw new ApiError(409, 'An account with this email already exists');

  // "role" is deliberately not read from the request: public sign-up is always a normal user.
  const user = await User.create({ ...data, role: 'user' });
  res.status(201).json({ success: true, message: 'Registration successful', token: createToken(user), user });
});

async function authenticate(body) {
  const email = v.requireEmail(body?.email);
  v.requireText(body?.password, 'Password');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(body.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Please contact the hotel');
  return user;
}

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const user = await authenticate(req.body);
  res.json({ success: true, message: 'Login successful', token: createToken(user), user });
});

// POST /api/auth/admin/login
const adminLogin = asyncHandler(async (req, res) => {
  const user = await authenticate(req.body);
  if (user.role !== 'admin') throw new ApiError(403, 'This account does not have admin access');
  res.json({ success: true, message: 'Admin login successful', token: createToken(user), user });
});

// GET /api/auth/me
const me = (req, res) => res.json({ success: true, user: req.user });

// PUT /api/auth/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  v.requireText(currentPassword, 'Current password');
  v.requirePassword(newPassword, 'New password');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = newPassword; // hashed by the pre-save hook
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = { register, login, adminLogin, me, changePassword };
