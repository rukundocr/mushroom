const passport = require('passport');
const bcrypt = require('bcryptjs');

const Project = require('../models/Project');
const Harvest = require('../models/Harvest');
const Expense = require('../models/Expense');
const User = require('../models/User');

// Dashboard with analytics filtered by active project
exports.getDashboard = async (req, res, next) => {
  try {
    const projectFilter = req.user && req.user.role === 'admin' ? {} : { status: 'Active' };
    const activeProjects = await Project.find(projectFilter).sort({ createdAt: -1 }).lean();

    let activeProjectId = req.query.project;
    if (!activeProjectId && activeProjects.length > 0) {
      activeProjectId = activeProjects[0]._id;
    }

    // Guard: ignore invalid project IDs to prevent CastErrors
    const isValidId = (id) => id && (typeof id === 'string' ? id.match(/^[0-9a-fA-F]{24}$/) : true);
    if (activeProjectId && !isValidId(activeProjectId.toString())) {
      activeProjectId = (activeProjects[0] && activeProjects[0]._id);
    }

    let stats = null;
    let selectedProject = null;

    if (activeProjectId) {
      selectedProject = activeProjects.find((p) => p._id.toString() === activeProjectId.toString());
    }

    // Safety: if no project found in active list but ID exists (e.g. admin viewing a closed project via URL), fetch it specifically
    if (activeProjectId && !selectedProject) {
      selectedProject = await Project.findById(activeProjectId).lean();
    }

    if (selectedProject) {
      const harvestAgg = await Harvest.aggregate([
        { $match: { projectId: selectedProject._id } },
        {
          $group: {
            _id: '$projectId',
            totalKgHarvested: { $sum: '$kgHarvested' },
            totalWaste: { $sum: '$wasteKg' },
            totalRevenue: { $sum: '$totalRevenue' }
          }
        }
      ]);

      const expenseAgg = await Expense.aggregate([
        { $match: { projectId: selectedProject._id } },
        {
          $group: {
            _id: '$projectId',
            totalExpenses: { $sum: '$amount' }
          }
        }
      ]);

      const h = harvestAgg[0] || { totalKgHarvested: 0, totalWaste: 0, totalRevenue: 0 };
      const e = expenseAgg[0] || { totalExpenses: 0 };

      const totalSeeds = selectedProject.seedCount || 0;
      const totalKgHarvested = h.totalKgHarvested || 0;
      const totalWaste = h.totalWaste || 0;
      const totalRevenue = h.totalRevenue || 0;
      const totalExpenses = e.totalExpenses || 0;
      const netProfit = totalRevenue - totalExpenses;

      const harvestsHistory = await Harvest.find({ projectId: selectedProject._id })
        .sort({ date: 1 })
        .lean();

      stats = {
        totalSeeds,
        totalKgHarvested,
        totalWaste,
        totalRevenue,
        totalExpenses,
        netProfit,
        harvestsHistory
      };
    }

    res.render('dashboard', {
      title: 'Dashboard',
      activeProjects,
      selectedProject,
      stats
    });
  } catch (err) {
    next(err);
  }
};

// Auth views & actions
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

exports.postLogin = passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/login',
  failureFlash: true
});

exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash('success_msg', 'You are logged out');
    res.redirect('/login');
  });
};

exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register Staff' });
};

exports.postRegister = async (req, res) => {
  const { username, password, password2, role } = req.body;
  const errors = [];

  if (!username || !password || !password2 || !role) {
    errors.push({ msg: 'Please fill in all fields' });
  }
  if (password !== password2) {
    errors.push({ msg: 'Passwords do not match' });
  }
  if (password.length < 6) {
    errors.push({ msg: 'Password should be at least 6 characters' });
  }

  if (errors.length > 0) {
    return res.render('auth/register', {
      title: 'Register Staff',
      errors,
      username,
      role
    });
  }

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      errors.push({ msg: 'Username already exists' });
      return res.render('auth/register', {
        title: 'Register Staff',
        errors,
        username,
        role
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      password: hash,
      role
    });
    await newUser.save();

    req.flash('success_msg', 'Staff user registered');
    res.redirect('/register');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error creating user');
    res.redirect('/register');
  }
};


