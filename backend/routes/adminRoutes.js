const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(restrictTo('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
