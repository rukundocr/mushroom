const mongoose = require('mongoose');

const HarvestSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    kgHarvested: {
      type: Number,
      required: true
    },
    kgSold: {
      type: Number,
      required: true
    },
    pricePerKg: {
      type: Number,
      required: true
    },
    wasteKg: {
      type: Number
    },
    totalRevenue: {
      type: Number
    }
  },
  { timestamps: true }
);

// Business logic: compute waste and revenue before save
HarvestSchema.pre('save', function (next) {
  this.wasteKg = this.kgHarvested - this.kgSold;
  this.totalRevenue = this.kgSold * this.pricePerKg;
  next();
});

module.exports = mongoose.model('Harvest', HarvestSchema);


