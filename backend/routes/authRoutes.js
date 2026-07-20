const express = require('express');
const router = express.Router();
const { registerUser, loginUser, refreshAccessToken, logoutUser } = require('../controllers/authController');
const { getUserProfileSummary } = require('../controllers/dashboardController');
const { registerValidator, loginValidator } = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerValidator, registerUser);
router.post('/login', loginValidator, loginUser);
router.post('/refresh', refreshAccessToken);
router.post('/logout', protect, logoutUser);
router.get('/profile', protect, getUserProfileSummary);

module.exports = router;
