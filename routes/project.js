// CRUD for Projects
const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureAdmin } = require('../middleware/auth');
const projectController = require('../controllers/projectController');

// List all projects
router.get('/', ensureAuthenticated, ensureAdmin, projectController.listProjects);

// New project form (Admin only)
router.get('/new', ensureAdmin, projectController.getNewProject);

// Create project (Admin only)
router.post('/', ensureAdmin, projectController.createProject);

// Toggle project status (Admin only)
router.put('/:id/toggle', ensureAdmin, projectController.toggleStatus);

// Update project (Admin only)
router.put('/:id', ensureAdmin, projectController.updateProject);

// Delete project (Admin only)
router.delete('/:id', ensureAdmin, projectController.deleteProject);

module.exports = router;


