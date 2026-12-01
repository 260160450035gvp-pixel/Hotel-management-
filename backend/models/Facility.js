const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    description: { type: String, required: true, maxlength: 600 },
    image: { type: String, default: '' },
    status: { type: String, enum: ['Available', 'Unavailable'], default: 'Available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Facility', facilitySchema);
