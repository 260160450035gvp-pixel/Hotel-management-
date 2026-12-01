// One central place that turns errors into JSON responses with correct status codes.
const { removeUploads } = require('../utils/files');

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path === '_id' ? 'ID' : err.path}`;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    message = `This ${Object.keys(err.keyValue || {})[0] || 'value'} is already in use`;
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 3 MB or smaller' : 'Too many files or wrong field name';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON';
  }

  // Delete files uploaded by a request that failed.
  const files = req.files || (req.file ? [req.file] : []);
  if (files.length) removeUploads(files.map((f) => `/uploads/${f.filename}`));

  if (status === 500) {
    console.error(err);
    message = 'Internal server error';
  }
  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
