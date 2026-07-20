const RescueRequest = require('../models/RescueRequest');
const Animal = require('../models/Animal');
const AdoptionRequest = require('../models/AdoptionRequest');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');
const inMemoryDB = require('../config/inMemoryDb');

// @desc    Get aggregated stats for NGO Admin
// @route   GET /api/dashboard/stats
// @access  Authenticated (Admin, Agent)
const getNgoStats = asyncHandler(async (req, res) => {
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (isMock) {
    const totalRescues = inMemoryDB.rescueRequests.length;
    const pendingRescues = inMemoryDB.rescueRequests.filter(r => ['reported', 'assigned', 'in-progress'].includes(r.status)).length;
    const completedRescues = inMemoryDB.rescueRequests.filter(r => r.status === 'rescued').length;

    const totalAnimals = inMemoryDB.animals.length;
    const adoptableAnimals = inMemoryDB.animals.filter(a => a.status === 'ready-for-adoption').length;
    const adoptedCount = inMemoryDB.animals.filter(a => a.status === 'adopted').length;

    const pendingAdoptions = inMemoryDB.adoptionRequests.filter(ar => ['submitted', 'under-review', 'home-visit-scheduled'].includes(ar.status)).length;

    return res.json({
      success: true,
      stats: {
        totalRescues,
        pendingRescues,
        completedRescues,
        totalAnimals,
        adoptableAnimals,
        adoptedCount,
        pendingAdoptions
      }
    });
  } else {
    // MongoDB Aggregations
    const totalRescues = await RescueRequest.countDocuments();
    const pendingRescues = await RescueRequest.countDocuments({ status: { $in: ['reported', 'assigned', 'in-progress'] } });
    const completedRescues = await RescueRequest.countDocuments({ status: 'rescued' });

    const totalAnimals = await Animal.countDocuments();
    const adoptableAnimals = await Animal.countDocuments({ status: 'ready-for-adoption' });
    const adoptedCount = await Animal.countDocuments({ status: 'adopted' });

    const pendingAdoptions = await AdoptionRequest.countDocuments({ status: { $in: ['submitted', 'under-review', 'home-visit-scheduled'] } });

    res.json({
      success: true,
      stats: {
        totalRescues,
        pendingRescues,
        completedRescues,
        totalAnimals,
        adoptableAnimals,
        adoptedCount,
        pendingAdoptions
      }
    });
  }
});

// @desc    Get user profile summary with counts
// @route   GET /api/dashboard/profile
// @access  Authenticated
const getUserProfileSummary = asyncHandler(async (req, res) => {
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';
  const userId = (req.user.id || req.user._id).toString();

  let rescueCount = 0;
  let adoptionCount = 0;

  if (isMock) {
    rescueCount = inMemoryDB.rescueRequests.filter(r => r.reporter.toString() === userId).length;
    adoptionCount = inMemoryDB.adoptionRequests.filter(ar => ar.adopter.toString() === userId).length;
  } else {
    rescueCount = await RescueRequest.countDocuments({ reporter: req.user.id });
    adoptionCount = await AdoptionRequest.countDocuments({ adopter: req.user.id });
  }

  res.json({
    success: true,
    user: {
      id: req.user._id || req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      address: req.user.address,
      rescueCount,
      adoptionCount
    }
  });
});

// @desc    Get all users (Admin only)
// @route   GET /api/admin/users
// @access  Authenticated (Admin)
const getAllUsers = asyncHandler(async (req, res) => {
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let users;
  if (isMock) {
    // Clone and strip passwords
    users = inMemoryDB.users.map(({ password, ...u }) => u);
  } else {
    users = await User.find().select('-password');
  }

  res.json({
    success: true,
    users
  });
});

// @desc    Update user role (Admin only)
// @route   PATCH /api/admin/users/:id/role
// @access  Authenticated (Admin)
const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (!['user', 'agent', 'admin'].includes(role)) {
    res.status(400);
    throw new Error('Invalid user role');
  }

  let updatedUser;
  if (isMock) {
    const user = inMemoryDB.users.find(u => u._id.toString() === id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    user.role = role;
    const { password, ...stripped } = user;
    updatedUser = stripped;
  } else {
    updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      res.status(404);
      throw new Error('User not found');
    }
  }

  res.json({
    success: true,
    user: updatedUser
  });
});

module.exports = {
  getNgoStats,
  getUserProfileSummary,
  getAllUsers,
  updateUserRole
};
