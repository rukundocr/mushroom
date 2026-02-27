const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    species: {
      type: String,
      default: 'Oyster'
    },
    seedCount: {
      type: Number,
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['Active', 'Closed'],
      default: 'Active'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);


