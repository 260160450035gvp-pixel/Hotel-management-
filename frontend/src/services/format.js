export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n || 0);

// Booking dates are stored at midnight UTC, so format them in UTC to avoid day shifts.
export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '-';

// "YYYY-MM-DD" for today + offset days, in the visitor's own time zone.
export const dateInput = (offset = 0, from) => {
  const d = from ? new Date(`${from}T00:00:00`) : new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const ROOM_TYPES = ['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'];
export const ROOM_STATUSES = ['Available', 'Maintenance', 'Unavailable'];
export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isPhone = (v) => /^\+?[0-9]{10,14}$/.test(v.replace(/[\s-]/g, ''));
export const isStrongPassword = (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /[0-9]/.test(v);
