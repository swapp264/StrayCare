const mongoose = require('mongoose');

const AnimalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Animal name is required'],
    trim: true,
    default: 'Unnamed Rescue'
  },
  species: {
    type: String,
    required: [true, 'Species is required'],
    enum: ['dog', 'cat', 'bird', 'cattle', 'other'],
    lowercase: true
  },
  breed: {
    type: String,
    default: 'Unknown/Mixed'
  },
  ageGroup: {
    type: String,
    enum: ['puppy/kitten', 'young', 'adult', 'senior'],
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'unknown'],
    required: true
  },
  medicalStatus: {
    vaccination: {
      type: String,
      enum: ['none', 'partial', 'fully'],
      default: 'none'
    },
    sterilization: {
      type: Boolean,
      default: false
    },
    specialNeeds: {
      type: String,
      default: ''
    }
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  images: [{
    url: String,
    publicId: String
  }],
  status: {
    type: String,
    enum: ['under-treatment', 'ready-for-adoption', 'adopted', 'fostered', 'deceased'],
    default: 'under-treatment'
  },
  rescueRequestRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RescueRequest'
  }
}, {
  timestamps: true
});

AnimalSchema.index({ status: 1 });
AnimalSchema.index({ species: 1 });

module.exports = mongoose.model('Animal', AnimalSchema);
