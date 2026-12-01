const router = require('express').Router();
const c = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', c.createContact);
router.get('/', protect, adminOnly, c.getContacts);
router.put('/:id', protect, adminOnly, c.updateContact);
router.delete('/:id', protect, adminOnly, c.deleteContact);

module.exports = router;
