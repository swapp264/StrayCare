const express = require('express');
const router = express.Router();
const {
  createAnimal,
  getAnimals,
  getAnimalById,
  createAdoptionRequest,
  getMyAdoptionRequests,
  getAllAdoptionRequests,
  updateAdoptionRequestStatus
} = require('../controllers/adoptionController');
const { adoptionRequestValidator } = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const { uploadImages } = require('../middleware/uploadMiddleware');

// Public routes for animals catalog
router.get('/animals', getAnimals);
router.get('/animals/:id', getAnimalById);

// Admin-only animal catalog management
router.post('/animals', protect, restrictTo('admin'), uploadImages('images', 3), createAnimal);

// Adoption applications
router.post('/adoptions', protect, adoptionRequestValidator, createAdoptionRequest);
router.get('/adoptions/my-requests', protect, getMyAdoptionRequests);
router.get('/adoptions', protect, restrictTo('admin'), getAllAdoptionRequests);
router.patch('/adoptions/:id/status', protect, restrictTo('admin'), updateAdoptionRequestStatus);

module.exports = router;
