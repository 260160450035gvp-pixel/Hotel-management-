// Image upload using multer. Only JPG, PNG and WEBP up to 3 MB are accepted.
const multer = require('multer');
const crypto = require('crypto');
const { UPLOAD_DIR } = require('../utils/files');
const { ApiError } = require('../utils/helpers');

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // A random name; the extension comes from the checked file type, not the original name.
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXTENSIONS[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!EXTENSIONS[file.mimetype]) return cb(new ApiError(400, 'Only JPG, PNG or WEBP images are allowed'));
    cb(null, true);
  },
});

module.exports = upload;
