// Server-side input validation. The frontend validates too, but the server never trusts it.
const { ApiError } = require('./helpers');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9]{10,14}$/;

// Returns a trimmed string, or throws 400 if the value is missing or not text.
function requireText(value, label, { min = 1, max = 2000 } = {}) {
  if (typeof value !== 'string' || value.trim().length < min) {
    throw new ApiError(400, min > 1 ? `${label} must be at least ${min} characters` : `${label} is required`);
  }
  if (value.trim().length > max) throw new ApiError(400, `${label} must be at most ${max} characters`);
  return value.trim();
}

function requireEmail(value) {
  const email = requireText(value, 'Email', { max: 100 }).toLowerCase();
  if (!EMAIL.test(email)) throw new ApiError(400, 'Please enter a valid email address');
  return email;
}

function requirePhone(value) {
  const phone = requireText(value, 'Phone number').replace(/[\s-]/g, '');
  if (!PHONE.test(phone)) throw new ApiError(400, 'Phone number must contain 10 to 14 digits');
  return phone;
}

function requirePassword(value, label = 'Password') {
  if (typeof value !== 'string' || value.length < 8) {
    throw new ApiError(400, `${label} must be at least 8 characters`);
  }
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    throw new ApiError(400, `${label} must contain at least one letter and one number`);
  }
  if (value.length > 72) throw new ApiError(400, `${label} must be at most 72 characters`);
  return value;
}

module.exports = { requireText, requireEmail, requirePhone, requirePassword };
