// Booking rules: date validation and price calculation (pure functions, easy to test).
const { ApiError } = require('./helpers');

const TAX_RATE = 0.12; // 12% tax (demo value)
const SERVICE_RATE = 0.05; // 5% service charge (demo value)
const MAX_NIGHTS = 30;
const DAY = 24 * 60 * 60 * 1000;

// Today's date on the server as "YYYY-MM-DD".
function todayString(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Converts "YYYY-MM-DD" into a Date at midnight UTC and rejects impossible dates.
function parseDate(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, `${label} date is required (YYYY-MM-DD)`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new ApiError(400, `${label} date is not a valid date`);
  }
  return date;
}

function validateStay(checkInValue, checkOutValue, today = todayString()) {
  const checkIn = parseDate(checkInValue, 'Check-in');
  const checkOut = parseDate(checkOutValue, 'Check-out');
  if (checkInValue < today) throw new ApiError(400, 'Check-in date cannot be in the past');
  const numberOfNights = Math.round((checkOut - checkIn) / DAY);
  if (numberOfNights < 1) throw new ApiError(400, 'Check-out date must be after the check-in date');
  if (numberOfNights > MAX_NIGHTS) throw new ApiError(400, `A stay cannot be longer than ${MAX_NIGHTS} nights`);
  return { checkIn, checkOut, numberOfNights };
}

// The price always comes from the database, never from the browser.
function calculatePrice(pricePerNight, numberOfNights) {
  const round = (n) => Math.round(n * 100) / 100;
  const subtotal = round(pricePerNight * numberOfNights);
  const taxAmount = round(subtotal * TAX_RATE);
  const serviceCharge = round(subtotal * SERVICE_RATE);
  return {
    pricePerNight,
    numberOfNights,
    subtotal,
    taxAmount,
    serviceCharge,
    totalAmount: round(subtotal + taxAmount + serviceCharge),
  };
}

// Two stays overlap when each one starts before the other ends.
// Checking out on the day another guest checks in is allowed.
const datesOverlap = (aIn, aOut, bIn, bOut) => aIn < bOut && aOut > bIn;

// MongoDB version of the same rule. Only Pending and Confirmed bookings block a room.
const ACTIVE_STATUSES = ['Pending', 'Confirmed'];
const overlapFilter = (checkIn, checkOut) => ({
  bookingStatus: { $in: ACTIVE_STATUSES },
  checkIn: { $lt: checkOut },
  checkOut: { $gt: checkIn },
});

// Which status changes an admin is allowed to make.
const TRANSITIONS = {
  Pending: ['Confirmed', 'Rejected', 'Cancelled'],
  Confirmed: ['Completed', 'Cancelled'],
  Rejected: [],
  Cancelled: [],
  Completed: [],
};

module.exports = {
  TAX_RATE, SERVICE_RATE, ACTIVE_STATUSES, TRANSITIONS,
  todayString, parseDate, validateStay, calculatePrice, datesOverlap, overlapFilter,
};
