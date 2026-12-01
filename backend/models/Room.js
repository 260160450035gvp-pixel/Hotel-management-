const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    roomType: { type: String, required: true, enum: ['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'] },
    description: { type: String, required: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 1 },
    capacity: { type: Number, required: true, min: 1, max: 12 },
    bedType: { type: String, required: true, trim: true },
    roomSize: { type: Number, required: true, min: 1 }, // square feet
    images: [{ type: String }],
    facilities: [{ type: String, trim: true }],
    status: { type: String, enum: ['Available', 'Maintenance', 'Unavailable'], default: 'Available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
