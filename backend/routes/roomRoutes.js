const router = require('express').Router();
const c = require('../controllers/roomController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const images = upload.array('imageFiles', 5);

router.get('/', c.getRooms);
router.get('/:id', c.getRoom);
router.get('/:id/availability', c.checkAvailability);
// Authorization runs BEFORE the upload, so strangers cannot write files to the server.
router.post('/', protect, adminOnly, images, c.createRoom);
router.put('/:id', protect, adminOnly, images, c.updateRoom);
router.delete('/:id', protect, adminOnly, c.deleteRoom);

module.exports = router;
