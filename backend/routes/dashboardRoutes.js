const express = require('express');
const router = express.Router();
const { getNgoStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

router.get('/stats', protect, restrictTo('agent', 'admin'), getNgoStats);

module.exports = router;
