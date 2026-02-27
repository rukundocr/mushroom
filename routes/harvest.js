// Daily entry for harvests
const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const harvestController = require('../controllers/harvestController');

// Show combined daily entry form (Harvest + Expense) for staff/admin
router.get('/', ensureAuthenticated, harvestController.getDailyEntryForm);

// Handle daily harvest entry
router.post('/daily-entry', ensureAuthenticated, harvestController.postDailyEntry);

// Update harvest record
router.put('/:id', ensureAuthenticated, harvestController.updateHarvest);

// Delete harvest record
router.delete('/:id', ensureAuthenticated, harvestController.deleteHarvest);

module.exports = router;


