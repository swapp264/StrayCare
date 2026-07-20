const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const TokenSession = require('../models/TokenSession');
const { asyncHandler } = require('../middleware/errorMiddleware');
const inMemoryDB = require('../config/inMemoryDb');

// Helper to generate access and refresh tokens
const generateTokens = async (userId, isMock) => {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_ACCESS_SECRET || 'straycare_access_secret_token_123456_secure_key',
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'straycare_refresh_secret_token_789012_secure_cookie',
    { expiresIn: '7d' }
  );

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  if (isMock) {
    inMemoryDB.tokenSessions.push({
      user: userId.toString(),
      token: refreshToken,
      expiresAt
    });
  } else {
    await TokenSession.create({
      user: userId,
      token: refreshToken,
      expiresAt
    });
  }

  return { accessToken, refreshToken };
};

// Set refresh cookie helper
const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

// @desc    Register User
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let userExists;
  if (isMock) {
    userExists = inMemoryDB.users.find(u => u.email === email.toLowerCase());
  } else {
    userExists = await User.findOne({ email });
  }

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  let user;
  if (isMock) {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    user = {
      _id: `657dfa${Date.now().toString(16).substring(0, 18)}`,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: 'user', // Default registered role is always User
      address: address || {},
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryDB.users.push(user);
  } else {
    user = await User.create({
      name,
      email,
      password,
      phone,
      address
    });
  }

  const { accessToken, refreshToken } = await generateTokens(user._id, isMock);
  setRefreshCookie(res, refreshToken);

  res.status(201).json({
    success: true,
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address
    }
  });
});

// @desc    Login User
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  let user;
  if (isMock) {
    user = inMemoryDB.users.find(u => u.email === email.toLowerCase());
  } else {
    user = await User.findOne({ email }).select('+password');
  }

  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Compare passwords
  let isMatch = false;
  if (isMock) {
    isMatch = await bcrypt.compare(password, user.password);
  } else {
    isMatch = await user.comparePassword(password);
  }

  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const { accessToken, refreshToken } = await generateTokens(user._id, isMock);
  setRefreshCookie(res, refreshToken);

  res.json({
    success: true,
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address
    }
  });
});

// @desc    Refresh Access Token
// @route   POST /api/auth/refresh
// @access  Public
const refreshAccessToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (!refreshToken) {
    res.status(401);
    throw new Error('Refresh token missing');
  }

  // Verify token signature
  let decoded;
  try {
    decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || 'straycare_refresh_secret_token_789012_secure_cookie'
    );
  } catch (err) {
    res.status(403);
    throw new Error('Invalid or expired refresh token');
  }

  // Verify session exists in DB
  let session;
  if (isMock) {
    session = inMemoryDB.tokenSessions.find(s => s.token === refreshToken);
  } else {
    session = await TokenSession.findOne({ token: refreshToken });
  }

  if (!session) {
    res.status(403);
    throw new Error('Session revoked or not active');
  }

  // Sign new access token
  const accessToken = jwt.sign(
    { id: decoded.id },
    process.env.JWT_ACCESS_SECRET || 'straycare_access_secret_token_123456_secure_key',
    { expiresIn: '15m' }
  );

  res.json({
    success: true,
    accessToken
  });
});

// @desc    Logout User
// @route   POST /api/auth/logout
// @access  Authenticated
const logoutUser = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  const isMock = process.env.MOCK_DB_ACTIVE === 'true';

  if (refreshToken) {
    if (isMock) {
      inMemoryDB.tokenSessions = inMemoryDB.tokenSessions.filter(
        s => s.token !== refreshToken
      );
    } else {
      await TokenSession.deleteOne({ token: refreshToken });
    }
  }

  // Clear cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  res.json({
    success: true,
    message: 'Successfully logged out'
  });
});

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser
};
