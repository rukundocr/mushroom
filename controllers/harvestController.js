const Project = require('../models/Project');
const Harvest = require('../models/Harvest');
const Expense = require('../models/Expense');

// Show daily entry form (Harvest only) for staff/admin
exports.getDailyEntryForm = async (req, res, next) => {
  try {
    const projects = await Project.find({ status: 'Active' }).sort({ createdAt: -1 }).lean();
    const harvests = await Harvest.find()
      .populate('projectId', 'name')
      .sort({ date: -1 })
      .lean();

    console.log(`[DEBUG] getDailyEntryForm: Found ${projects.length} active projects and ${harvests.length} harvests`);

    res.render('daily-entry', {
      title: 'Daily Harvest Entry',
      projects,
      harvests
    });
  } catch (err) {
    next(err);
  }
};

// Handle daily harvest entry
exports.postDailyEntry = async (req, res) => {
  const { projectId, date, kgHarvested, kgSold, pricePerKg } = req.body;

  try {
    await Harvest.create({
      projectId,
      date,
      kgHarvested,
      kgSold,
      pricePerKg
    });

    req.flash('success_msg', 'Harvest entry saved');
    res.redirect('/harvests');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error saving harvest entry');
    res.redirect('/harvests');
  }
};

// Update harvest entry
exports.updateHarvest = async (req, res) => {
  const { projectId, date, kgHarvested, kgSold, pricePerKg } = req.body;
  try {
    const harvest = await Harvest.findById(req.params.id);
    if (!harvest) {
      req.flash('error_msg', 'Harvest record not found');
      return res.redirect('/harvests');
    }

    harvest.projectId = projectId;
    harvest.date = date;
    harvest.kgHarvested = kgHarvested;
    harvest.kgSold = kgSold;
    harvest.pricePerKg = pricePerKg;

    await harvest.save();

    req.flash('success_msg', 'Harvest record updated');
    res.redirect('/harvests');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating harvest record');
    res.redirect('/harvests');
  }
};

// Delete harvest entry
exports.deleteHarvest = async (req, res) => {
  try {
    await Harvest.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Harvest record deleted');
    res.redirect('/harvests');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error deleting harvest record');
    res.redirect('/harvests');
  }
};


