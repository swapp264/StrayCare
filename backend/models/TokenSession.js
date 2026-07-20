const mongoose = require('mongoose');

const TokenSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true,
    index: true
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0 // MongoDB TTL index to auto-delete when expired
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TokenSession', TokenSessionSchema);
