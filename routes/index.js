// Main Dashboard & Auth routes (thin routing, controllers hold logic)
const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureAdmin } = require('../middleware/auth');
const authController = require('../controllers/authController');

// Dashboard
router.get('/', ensureAuthenticated, authController.getDashboard);

// Auth
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);

// Register staff (Admin only)
router.get('/register', ensureAdmin, authController.getRegister);
router.post('/register', ensureAdmin, authController.postRegister);

module.exports = router;


