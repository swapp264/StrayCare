const Animal = require('../models/Animal');
const AdoptionRequest = require('../models/AdoptionRequest');
const { asyncHandler } = require('../middleware/errorMiddleware');
const inMemoryDB = require('../config/inMemoryDb');

// @desc    Create an Animal Profile
// @route   POST /api/animals
// @access  Authenticated (Admin)
const createAnimal = asyncHandler(async (req, res) => {
  const { name, species, breed, ageGroup, gender, vaccination, sterilization, specialNeeds, description, rescueRequestRef } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  const images = req.files
    ? req.files.map(f => ({ url: f.path, publicId: f.filename }))
    : [];

  if (images.length === 0) {
    images.push({
      url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800',
      publicId: 'default_animal_placeholder'
    });
  }

  // Build animal data object - only include rescueRequestRef if it's a valid ObjectId
  const animalData = {
    name,
    species,
    breed,
    ageGroup,
    gender,
    medicalStatus: {
      vaccination,
      sterilization: sterilization === 'true' || sterilization === true,
      specialNeeds
    },
    description,
    images,
    status: 'ready-for-adoption'
  };

  // Only add rescueRequestRef if it's provided and not empty
  if (rescueRequestRef && rescueRequestRef.trim() !== '') {
    animalData.rescueRequestRef = rescueRequestRef;
  }

  let animal;
  if (isMock) {
    animal = {
      _id: `657dfc${Date.now().toString(16).substring(0, 18)}`,
      ...animalData,
      breed: breed || 'Unknown/Mixed',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryDB.animals.push(animal);
  } else {
    animal = await Animal.create(animalData);
  }

  res.status(201).json({
    success: true,
    data: animal
  });
});

// @desc    Get all animals up for adoption (with filters)
// @route   GET /api/animals
// @access  Public
const getAnimals = asyncHandler(async (req, res) => {
  const { species, gender, ageGroup, status = 'ready-for-adoption', search } = req.query;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (isMock) {
    let filtered = [...inMemoryDB.animals];

    if (status) {
      filtered = filtered.filter(a => a.status === status);
    }
    if (species) {
      filtered = filtered.filter(a => a.species === species);
    }
    if (gender) {
      filtered = filtered.filter(a => a.gender === gender);
    }
    if (ageGroup) {
      filtered = filtered.filter(a => a.ageGroup === ageGroup);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        a =>
          a.name.toLowerCase().includes(q) ||
          a.breed.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      );
    }

    return res.json({
      success: true,
      data: filtered
    });
  } else {
    const query = {};
    if (status) query.status = status;
    if (species) query.species = species;
    if (gender) query.gender = gender;
    if (ageGroup) query.ageGroup = ageGroup;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { breed: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const animals = await Animal.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: animals
    });
  }
});

// @desc    Get Animal by ID
// @route   GET /api/animals/:id
// @access  Public
const getAnimalById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let animal;
  if (isMock) {
    animal = inMemoryDB.animals.find(a => a._id.toString() === id);
  } else {
    animal = await Animal.findById(id).populate('rescueRequestRef');
  }

  if (!animal) {
    res.status(404);
    throw new Error('Animal profile not found');
  }

  res.json({
    success: true,
    data: animal
  });
});

// @desc    Submit Adoption Request
// @route   POST /api/adoptions
// @access  Authenticated (User)
const createAdoptionRequest = asyncHandler(async (req, res) => {
  const { animalId, questionnaire } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';
  const userId = (req.user.id || req.user._id).toString();

  // Check if animal exists
  let animal;
  if (isMock) {
    animal = inMemoryDB.animals.find(a => a._id.toString() === animalId);
  } else {
    animal = await Animal.findById(animalId);
  }

  if (!animal) {
    res.status(404);
    throw new Error('Animal not found');
  }

  if (animal.status !== 'ready-for-adoption') {
    res.status(400);
    throw new Error('This animal is not available for adoption');
  }

  // Check duplicate adoption request
  let existing;
  if (isMock) {
    existing = inMemoryDB.adoptionRequests.find(
      r => r.animal.toString() === animalId && r.adopter.toString() === userId && r.status !== 'cancelled'
    );
  } else {
    existing = await AdoptionRequest.findOne({
      animal: animalId,
      adopter: req.user.id,
      status: { $ne: 'cancelled' }
    });
  }

  if (existing) {
    res.status(409);
    throw new Error('You already have a pending adoption application for this animal');
  }

  let request;
  if (isMock) {
    request = {
      _id: `657dfd${Date.now().toString(16).substring(0, 18)}`,
      animal: animalId,
      adopter: userId,
      questionnaire: {
        livingArrangement: questionnaire.livingArrangement,
        landlordPermission: questionnaire.landlordPermission === 'true' || questionnaire.landlordPermission === true,
        householdMembers: parseInt(questionnaire.householdMembers),
        petExperience: questionnaire.petExperience,
        workingHoursPerDay: parseInt(questionnaire.workingHoursPerDay)
      },
      status: 'submitted',
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryDB.adoptionRequests.push(request);
  } else {
    request = await AdoptionRequest.create({
      animal: animalId,
      adopter: req.user.id,
      questionnaire
    });
  }

  res.status(201).json({
    success: true,
    data: request
  });
});

// @desc    Get own adoption requests
// @route   GET /api/adoptions/my-requests
// @access  Authenticated (User)
const getMyAdoptionRequests = asyncHandler(async (req, res) => {
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';
  const userId = (req.user.id || req.user._id).toString();

  let requests;
  if (isMock) {
    const raw = inMemoryDB.adoptionRequests.filter(r => r.adopter.toString() === userId);
    requests = raw.map(r => {
      const anim = inMemoryDB.animals.find(a => a._id.toString() === r.animal.toString());
      return {
        ...r,
        animal: anim ? { _id: anim._id, name: anim.name, species: anim.species, images: anim.images } : null
      };
    });
  } else {
    requests = await AdoptionRequest.find({ adopter: req.user.id })
      .sort({ createdAt: -1 })
      .populate('animal', 'name species images status');
  }

  res.json({
    success: true,
    data: requests
  });
});

// @desc    Get all adoption requests (Admin Review)
// @route   GET /api/adoptions
// @access  Authenticated (Admin)
const getAllAdoptionRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (isMock) {
    let filtered = [...inMemoryDB.adoptionRequests];
    if (status) {
      filtered = filtered.filter(r => r.status === status);
    }

    const populated = filtered.map(r => {
      const anim = inMemoryDB.animals.find(a => a._id.toString() === r.animal.toString());
      const adopterUser = inMemoryDB.users.find(u => u._id.toString() === r.adopter.toString());

      return {
        ...r,
        animal: anim ? { _id: anim._id, name: anim.name, species: anim.species, status: anim.status } : null,
        adopter: adopterUser ? { _id: adopterUser._id, name: adopterUser.name, email: adopterUser.email, phone: adopterUser.phone } : null
      };
    });

    return res.json({
      success: true,
      data: populated
    });
  } else {
    const query = {};
    if (status) query.status = status;

    const requests = await AdoptionRequest.find(query)
      .sort({ createdAt: -1 })
      .populate('animal', 'name species status')
      .populate('adopter', 'name email phone address');

    res.json({
      success: true,
      data: requests
    });
  }
});

// @desc    Approve / Reject Adoption Request
// @route   PATCH /api/adoptions/:id/status
// @access  Authenticated (Admin)
const updateAdoptionRequestStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, message } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (!['approved', 'rejected', 'under-review', 'home-visit-scheduled'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status update');
  }

  if (isMock) {
    const request = inMemoryDB.adoptionRequests.find(r => r._id.toString() === id);
    if (!request) {
      res.status(404);
      throw new Error('Adoption request not found');
    }

    request.status = status;
    if (message) {
      request.comments.push({
        message,
        sender: req.user.id || req.user._id,
        createdAt: new Date()
      });
    }
    request.updatedAt = new Date();

    // If approved, mark the animal as adopted
    if (status === 'approved') {
      const animal = inMemoryDB.animals.find(a => a._id.toString() === request.animal.toString());
      if (animal) {
        animal.status = 'adopted';
      }

      // Automatically reject other requests for this animal
      inMemoryDB.adoptionRequests.forEach(r => {
        if (r.animal.toString() === request.animal.toString() && r._id.toString() !== id && r.status === 'submitted') {
          r.status = 'rejected';
          r.comments.push({
            message: 'This animal has been adopted by another applicant.',
            sender: req.user.id || req.user._id,
            createdAt: new Date()
          });
        }
      });
    }

    return res.json({
      success: true,
      data: request
    });
  } else {
    const request = await AdoptionRequest.findById(id);
    if (!request) {
      res.status(404);
      throw new Error('Adoption request not found');
    }

    request.status = status;
    if (message) {
      request.comments.push({
        message,
        sender: req.user.id
      });
    }

    await request.save();

    // If approved, update animal profile status
    if (status === 'approved') {
      await Animal.findByIdAndUpdate(request.animal, { status: 'adopted' });

      // Reject all other applications for this animal
      await AdoptionRequest.updateMany(
        { animal: request.animal, _id: { $ne: id }, status: { $in: ['submitted', 'under-review'] } },
        {
          status: 'rejected',
          $push: {
            comments: {
              message: 'This animal has been adopted by another applicant.',
              sender: req.user.id
            }
          }
        }
      );
    }

    const updated = await AdoptionRequest.findById(id)
      .populate('animal', 'name species status')
      .populate('adopter', 'name email phone');

    res.json({
      success: true,
      data: updated
    });
  }
});

module.exports = {
  createAnimal,
  getAnimals,
  getAnimalById,
  createAdoptionRequest,
  getMyAdoptionRequests,
  getAllAdoptionRequests,
  updateAdoptionRequestStatus
};
