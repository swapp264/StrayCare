const RescueRequest = require('../models/RescueRequest');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');
const inMemoryDB = require('../config/inMemoryDb');

// @desc    Create a Rescue Request
// @route   POST /api/rescues
// @access  Authenticated (User)
const createRescueRequest = asyncHandler(async (req, res) => {
  const { description, severity, location } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let parsedLocation = location;
  if (typeof location === 'string') {
    parsedLocation = JSON.parse(location);
  }

  // Parse files uploaded
  const images = req.files
    ? req.files.map(f => ({ url: f.path, publicId: f.filename }))
    : [];

  // Fallback to placeholder if no images
  if (images.length === 0) {
    images.push({
      url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800',
      publicId: 'default_placeholder'
    });
  }

  let rescueRequest;
  if (isMock) {
    rescueRequest = {
      _id: `657dfb${Date.now().toString(16).substring(0, 18)}`,
      reporter: req.user.id || req.user._id,
      description,
      severity,
      images,
      location: {
        type: 'Point',
        coordinates: [
          parseFloat(parsedLocation.coordinates[0]),
          parseFloat(parsedLocation.coordinates[1])
        ],
        address: parsedLocation.address
      },
      status: 'reported',
      assignedAgent: null,
      progressNotes: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryDB.rescueRequests.push(rescueRequest);
  } else {
    rescueRequest = await RescueRequest.create({
      reporter: req.user.id,
      description,
      severity,
      images,
      location: {
        type: 'Point',
        coordinates: [
          parseFloat(parsedLocation.coordinates[0]),
          parseFloat(parsedLocation.coordinates[1])
        ],
        address: parsedLocation.address
      }
    });
  }

  res.status(201).json({
    success: true,
    data: rescueRequest
  });
});

// @desc    Get logged in user's rescue requests
// @route   GET /api/rescues/my-reports
// @access  Authenticated (User)
const getMyRescueRequests = asyncHandler(async (req, res) => {
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';
  const userId = (req.user.id || req.user._id).toString();

  let requests;
  if (isMock) {
    requests = inMemoryDB.rescueRequests.filter(r => r.reporter.toString() === userId);
  } else {
    requests = await RescueRequest.find({ reporter: req.user.id })
      .sort({ createdAt: -1 })
      .populate('assignedAgent', 'name phone');
  }

  res.json({
    success: true,
    data: requests
  });
});

// @desc    Get all rescue requests with filters and pagination
// @route   GET /api/rescues
// @access  Authenticated (Agent, Admin)
const getAllRescueRequests = asyncHandler(async (req, res) => {
  const { status, severity, search, page = 1, limit = 10 } = req.query;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  if (isMock) {
    let filtered = [...inMemoryDB.rescueRequests];

    if (status) {
      filtered = filtered.filter(r => r.status === status);
    }
    if (severity) {
      filtered = filtered.filter(r => r.severity === severity);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        r =>
          r.description.toLowerCase().includes(q) ||
          r.location.address.toLowerCase().includes(q)
      );
    }

    // Populate reporter and agent names manually
    const populated = filtered.map(r => {
      const rep = inMemoryDB.users.find(u => u._id.toString() === r.reporter.toString());
      const agt = r.assignedAgent
        ? inMemoryDB.users.find(u => u._id.toString() === r.assignedAgent.toString())
        : null;

      return {
        ...r,
        reporter: rep ? { _id: rep._id, name: rep.name, phone: rep.phone } : null,
        assignedAgent: agt ? { _id: agt._id, name: agt.name, phone: agt.phone } : null
      };
    });

    // Pagination
    const total = populated.length;
    const paginated = populated.slice(skip, skip + limitNum);

    return res.json({
      success: true,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: paginated
    });
  } else {
    // Construct query
    const query = {};
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } }
      ];
    }

    const total = await RescueRequest.countDocuments(query);
    const requests = await RescueRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('reporter', 'name phone')
      .populate('assignedAgent', 'name phone');

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: requests
    });
  }
});

// @desc    Get Rescue Request by ID
// @route   GET /api/rescues/:id
// @access  Authenticated
const getRescueRequestById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let request;
  if (isMock) {
    const rawReq = inMemoryDB.rescueRequests.find(r => r._id.toString() === id);
    if (rawReq) {
      const rep = inMemoryDB.users.find(u => u._id.toString() === rawReq.reporter.toString());
      const agt = rawReq.assignedAgent
        ? inMemoryDB.users.find(u => u._id.toString() === rawReq.assignedAgent.toString())
        : null;

      request = {
        ...rawReq,
        reporter: rep ? { _id: rep._id, name: rep.name, phone: rep.phone } : null,
        assignedAgent: agt ? { _id: agt._id, name: agt.name, phone: agt.phone } : null
      };
    }
  } else {
    request = await RescueRequest.findById(id)
      .populate('reporter', 'name phone address')
      .populate('assignedAgent', 'name phone')
      .populate('progressNotes.updatedBy', 'name role');
  }

  if (!request) {
    res.status(404);
    throw new Error('Rescue request not found');
  }

  res.json({
    success: true,
    data: request
  });
});

// @desc    Update Rescue Request Status
// @route   PATCH /api/rescues/:id/status
// @access  Authenticated (Agent, Admin)
const updateRescueRequestStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  console.log('Update Status - Request:', { id, status, note, user: req.user });

  if (isMock) {
    const request = inMemoryDB.rescueRequests.find(r => r._id.toString() === id);
    if (!request) {
      res.status(404);
      throw new Error('Rescue request not found');
    }

    request.status = status;
    if (note) {
      request.progressNotes.push({
        note,
        updatedBy: req.user.id || req.user._id,
        createdAt: new Date()
      });
    }
    request.updatedAt = new Date();

    return res.json({
      success: true,
      data: request
    });
  } else {
    const request = await RescueRequest.findById(id);
    if (!request) {
      res.status(404);
      throw new Error('Rescue request not found');
    }

    request.status = status;
    if (note) {
      request.progressNotes.push({
        note,
        updatedBy: req.user.id
      });
    }

    await request.save();
    const updated = await RescueRequest.findById(id)
      .populate('reporter', 'name phone')
      .populate('assignedAgent', 'name phone');

    res.json({
      success: true,
      data: updated
    });
  }
});

// @desc    Assign Rescue Agent
// @route   PATCH /api/rescues/:id/assign
// @access  Authenticated (Admin)
const assignRescueAgent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { agentId } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  console.log('Assign Agent - Request:', { id, agentId, user: req.user });

  // Verify agent exists
  let agent;
  if (isMock) {
    agent = inMemoryDB.users.find(u => u._id.toString() === agentId && u.role === 'agent');
  } else {
    agent = await User.findOne({ _id: agentId, role: 'agent' });
  }

  if (!agent) {
    res.status(400);
    throw new Error('Valid NGO Rescue Agent required for assignment');
  }

  if (isMock) {
    const request = inMemoryDB.rescueRequests.find(r => r._id.toString() === id);
    if (!request) {
      res.status(404);
      throw new Error('Rescue request not found');
    }

    request.assignedAgent = agentId;
    request.status = 'assigned';
    request.progressNotes.push({
      note: `Assigned agent ${agent.name}.`,
      updatedBy: req.user.id || req.user._id,
      createdAt: new Date()
    });
    request.updatedAt = new Date();

    return res.json({
      success: true,
      data: request
    });
  } else {
    const request = await RescueRequest.findById(id);
    if (!request) {
      res.status(404);
      throw new Error('Rescue request not found');
    }

    request.assignedAgent = agentId;
    request.status = 'assigned';
    request.progressNotes.push({
      note: `Assigned agent ${agent.name}.`,
      updatedBy: req.user.id
    });

    await request.save();
    const updated = await RescueRequest.findById(id)
      .populate('reporter', 'name phone')
      .populate('assignedAgent', 'name phone');

    res.json({
      success: true,
      data: updated
    });
  }
});

// @desc    Delete Rescue Request
// @route   DELETE /api/rescues/:id
// @access  Authenticated (Admin)
const deleteRescueRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (isMock) {
    const index = inMemoryDB.rescueRequests.findIndex(r => r._id.toString() === id);
    if (index === -1) {
      res.status(404);
      throw new Error('Rescue request not found');
    }
    inMemoryDB.rescueRequests.splice(index, 1);
  } else {
    const request = await RescueRequest.findById(id);
    if (!request) {
      res.status(404);
      throw new Error('Rescue request not found');
    }
    await request.deleteOne();
  }

  res.json({
    success: true,
    message: 'Rescue request deleted successfully'
  });
});

module.exports = {
  createRescueRequest,
  getMyRescueRequests,
  getAllRescueRequests,
  getRescueRequestById,
  updateRescueRequestStatus,
  assignRescueAgent,
  deleteRescueRequest
};
