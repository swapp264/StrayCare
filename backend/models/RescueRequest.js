const mongoose = require('mongoose');

const RescueRequestSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: [true, 'Details of the incident/injury are required']
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'critical'],
    required: true
  },
  images: [{
    url: String,
    publicId: String
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['reported', 'assigned', 'in-progress', 'rescued', 'rejected'],
    default: 'reported'
  },
  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  progressNotes: [{
    note: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Set geospatial index for proximity queries
RescueRequestSchema.index({ location: '2dsphere' });
RescueRequestSchema.index({ status: 1 });

module.exports = mongoose.model('RescueRequest', RescueRequestSchema);
