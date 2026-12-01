const router = require('express').Router();
const c = require('../controllers/facilityController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const image = upload.single('imageFile');

router.get('/', c.getFacilities);
router.get('/:id', c.getFacility);
router.post('/', protect, adminOnly, image, c.createFacility);
router.put('/:id', protect, adminOnly, image, c.updateFacility);
router.delete('/:id', protect, adminOnly, c.deleteFacility);

module.exports = router;
