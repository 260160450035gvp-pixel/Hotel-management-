const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect); // every booking route needs a logged-in user
router.post('/quote', c.getQuote);
router.route('/').get(c.getBookings).post(c.createBooking);
router.route('/:id').get(c.getBooking).put(c.updateBooking).delete(adminOnly, c.deleteBooking);

module.exports = router;
