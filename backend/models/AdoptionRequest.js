const mongoose = require('mongoose');

const AdoptionRequestSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true
  },
  adopter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questionnaire: {
    livingArrangement: {
      type: String,
      enum: ['own-apartment', 'rent-apartment', 'own-house', 'rent-house'],
      required: true
    },
    landlordPermission: {
      type: Boolean,
      default: true
    },
    householdMembers: {
      type: Number,
      required: true
    },
    petExperience: {
      type: String,
      required: true
    },
    workingHoursPerDay: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['submitted', 'under-review', 'home-visit-scheduled', 'approved', 'rejected', 'cancelled'],
    default: 'submitted'
  },
  comments: [{
    message: { type: String, required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// A user can submit only one application per animal
AdoptionRequestSchema.index({ animal: 1, adopter: 1 }, { unique: true });

module.exports = mongoose.model('AdoptionRequest', AdoptionRequestSchema);
