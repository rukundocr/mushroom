// Financial logging
const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const expenseController = require('../controllers/expenseController');

// List expenses for active projects
router.get('/', ensureAuthenticated, expenseController.listExpenses);

// Create standalone expense
router.post('/', ensureAuthenticated, expenseController.createExpense);

// Update expense
router.put('/:id', ensureAuthenticated, expenseController.updateExpense);

// Delete expense
router.delete('/:id', ensureAuthenticated, expenseController.deleteExpense);

module.exports = router;


