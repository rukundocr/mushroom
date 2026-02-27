const Project = require('../models/Project');
const Expense = require('../models/Expense');

// List all expenses
exports.listExpenses = async (req, res, next) => {
  try {
    const projects = await Project.find({ status: 'Active' }).sort({ createdAt: -1 }).lean();
    const expenses = await Expense.find()
      .populate('projectId', 'name')
      .sort({ date: -1 })
      .lean();

    res.render('expenses', {
      title: 'Expense Management',
      projects,
      expenses
    });
  } catch (err) {
    next(err);
  }
};

// Create standalone expense
exports.createExpense = async (req, res) => {
  const { projectId, date, reason, amount } = req.body;
  try {
    await Expense.create({ projectId, date, reason, amount });
    req.flash('success_msg', 'Expense added');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error adding expense');
    res.redirect('/expenses');
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  const { projectId, date, reason, amount } = req.body;
  try {
    await Expense.findByIdAndUpdate(req.params.id, {
      projectId,
      date,
      reason,
      amount
    });
    req.flash('success_msg', 'Expense updated');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating expense');
    res.redirect('/expenses');
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Expense deleted');
    res.redirect('/expenses');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error deleting expense');
    res.redirect('/expenses');
  }
};


