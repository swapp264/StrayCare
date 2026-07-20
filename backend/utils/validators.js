const { body, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return next(new Error(errors.array().map(err => err.msg).join(', ')));
  }
  next();
};

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('address.street').optional().trim(),
  body('address.city').optional().trim(),
  body('address.state').optional().trim(),
  body('address.zipCode').optional().trim(),
  validateRequest
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validateRequest
];

const rescueRequestValidator = [
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters long'),
  body('severity').isIn(['low', 'medium', 'critical']).withMessage('Severity must be low, medium, or critical'),
  body('location.coordinates').isArray().withMessage('Location coordinates must be an array'),
  body('location.coordinates.*').isNumeric().withMessage('Location coordinates must be numbers'),
  body('location.address').trim().notEmpty().withMessage('Address is required'),
  validateRequest
];

const adoptionRequestValidator = [
  body('animalId').isMongoId().withMessage('Invalid Animal ID'),
  body('questionnaire.livingArrangement').isIn(['own-apartment', 'rent-apartment', 'own-house', 'rent-house']).withMessage('Invalid living arrangement'),
  body('questionnaire.landlordPermission').isBoolean().withMessage('Landlord permission must be a boolean'),
  body('questionnaire.householdMembers').isInt({ min: 1 }).withMessage('Household members must be a positive integer'),
  body('questionnaire.petExperience').trim().notEmpty().withMessage('Pet experience explanation is required'),
  body('questionnaire.workingHoursPerDay').isInt({ min: 0, max: 24 }).withMessage('Working hours must be between 0 and 24'),
  validateRequest
];

const rescueStatusUpdateValidator = [
  body('status').isIn(['reported', 'assigned', 'in-progress', 'rescued', 'rejected']).withMessage('Invalid status'),
  body('note').optional().trim().isLength({ min: 1 }).withMessage('Note must not be empty if provided'),
  validateRequest
];

const agentAssignmentValidator = [
  body('agentId').notEmpty().withMessage('Agent ID is required'),
  validateRequest
];

module.exports = {
  registerValidator,
  loginValidator,
  rescueRequestValidator,
  adoptionRequestValidator,
  rescueStatusUpdateValidator,
  agentAssignmentValidator
};
