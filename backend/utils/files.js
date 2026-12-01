// Deletes uploaded image files that are no longer used.
const fs = require('fs/promises');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

async function removeUploads(urls = []) {
  await Promise.all(
    urls
      .filter((url) => typeof url === 'string' && url.startsWith('/uploads/'))
      .map((url) => fs.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {}))
  );
}

module.exports = { UPLOAD_DIR, removeUploads };
