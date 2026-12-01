const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    bookingId: { type: String, required: true, unique: true },
    // Copy of room details, so history stays readable even if the room is deleted later.
    roomSnapshot: { name: String, roomNumber: String, roomType: String },
    guestName: { type: String, required: true },
    guestEmail: { type: String, required: true },
    guestPhone: { type: String, required: true },
    specialRequests: { type: String, maxlength: 500, default: '' },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    numberOfNights: { type: Number, required: true, min: 1 },
    pricePerNight: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    serviceCharge: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    // No payment gateway is configured. The admin records payment made at the hotel.
    paymentStatus: { type: String, enum: ['Unpaid', 'Paid', 'Refunded'], default: 'Unpaid' },
    history: [{ status: String, by: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
