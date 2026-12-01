const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/', adminOnly, c.getUsers);
router.route('/:id').get(c.getUser).put(c.updateUser).delete(adminOnly, c.deleteUser);

module.exports = router;
