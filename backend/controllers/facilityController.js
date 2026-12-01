// CRUD operations for hotel facilities.
const Facility = require('../models/Facility');
const { ApiError, asyncHandler, pick } = require('../utils/helpers');
const { removeUploads } = require('../utils/files');

const FIELDS = ['name', 'description', 'status', 'image'];

const readData = (req) => {
  const data = pick(req.body || {}, FIELDS);
  if (req.file) data.image = `/uploads/${req.file.filename}`;
  return data;
};

const findFacility = async (id) => {
  const facility = await Facility.findById(id);
  if (!facility) throw new ApiError(404, 'Facility not found');
  return facility;
};

const getFacilities = asyncHandler(async (req, res) => {
  const facilities = await Facility.find().sort({ name: 1 });
  res.json({ success: true, data: facilities });
});

const getFacility = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await findFacility(req.params.id) });
});

const createFacility = asyncHandler(async (req, res) => {
  const facility = await Facility.create(readData(req));
  res.status(201).json({ success: true, message: 'Facility added successfully', data: facility });
});

const updateFacility = asyncHandler(async (req, res) => {
  const facility = await findFacility(req.params.id);
  const oldImage = facility.image;
  facility.set(readData(req));
  await facility.save();
  if (oldImage !== facility.image) await removeUploads([oldImage]);
  res.json({ success: true, message: 'Facility updated successfully', data: facility });
});

const deleteFacility = asyncHandler(async (req, res) => {
  const facility = await findFacility(req.params.id);
  await facility.deleteOne();
  await removeUploads([facility.image]);
  res.json({ success: true, message: 'Facility deleted successfully' });
});

module.exports = { getFacilities, getFacility, createFacility, updateFacility, deleteFacility };
