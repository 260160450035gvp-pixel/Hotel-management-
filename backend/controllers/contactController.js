// Contact form messages.
const Contact = require('../models/Contact');
const { ApiError, asyncHandler, getPagination, pageInfo } = require('../utils/helpers');
const v = require('../utils/validators');

// POST /api/contacts (public)
const createContact = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const contact = await Contact.create({
    name: v.requireText(body.name, 'Name', { min: 2, max: 60 }),
    email: v.requireEmail(body.email),
    phone: v.requirePhone(body.phone),
    subject: v.requireText(body.subject, 'Subject', { min: 3, max: 120 }),
    message: v.requireText(body.message, 'Message', { min: 10 }),
  });
  res.status(201).json({ success: true, message: 'Thank you. Your message has been sent', data: contact });
});

// GET /api/contacts (admin)
const getContacts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  const [contacts, total] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Contact.countDocuments(filter),
  ]);
  res.json({ success: true, data: contacts, pagination: pageInfo(page, limit, total) });
});

// PUT /api/contacts/:id (admin) - mark read or unread
const updateContact = asyncHandler(async (req, res) => {
  const status = req.body?.status;
  if (!['Read', 'Unread'].includes(status)) throw new ApiError(400, 'Status must be Read or Unread');
  const contact = await Contact.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!contact) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message: `Marked as ${status.toLowerCase()}`, data: contact });
});

// DELETE /api/contacts/:id (admin)
const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message: 'Message deleted' });
});

module.exports = { createContact, getContacts, updateContact, deleteContact };
