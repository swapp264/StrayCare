const express = require('express');
const router = express.Router();
const {
  createRescueRequest,
  getMyRescueRequests,
  getAllRescueRequests,
  getRescueRequestById,
  updateRescueRequestStatus,
  assignRescueAgent,
  deleteRescueRequest
} = require('../controllers/rescueController');
const {
  rescueRequestValidator,
  rescueStatusUpdateValidator,
  agentAssignmentValidator
} = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const { uploadImages } = require('../middleware/uploadMiddleware');

router.use(protect);

// Middleware to parse JSON string fields from FormData
const parseJsonFields = (req, res, next) => {
  if (req.body.location && typeof req.body.location === 'string') {
    try {
      req.body.location = JSON.parse(req.body.location);
    } catch (err) {
      return res.status(400).json({ success: false, message: 'Invalid location data format' });
    }
  }
  next();
};

router.post('/', uploadImages('images', 3), parseJsonFields, rescueRequestValidator, createRescueRequest);
router.get('/my-reports', getMyRescueRequests);
router.get('/', restrictTo('agent', 'admin'), getAllRescueRequests);
router.get('/:id', getRescueRequestById);
router.patch('/:id/status', restrictTo('agent', 'admin'), rescueStatusUpdateValidator, updateRescueRequestStatus);
router.patch('/:id/assign', restrictTo('admin'), agentAssignmentValidator, assignRescueAgent);
router.delete('/:id', restrictTo('admin'), deleteRescueRequest);

module.exports = router;
