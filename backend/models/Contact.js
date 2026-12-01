const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: ['Unread', 'Read'], default: 'Unread' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Contact', contactSchema);
