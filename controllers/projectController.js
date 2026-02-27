const Project = require('../models/Project');

// List all projects
exports.listProjects = async (req, res, next) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    console.log(`[DEBUG] listProjects: Found ${projects.length} projects`);
    if (projects.length > 0) {
      console.log(`[DEBUG] First Project: ${projects[0].name} (${projects[0].status})`);
    }
    res.render('projects', {
      title: 'Projects',
      projects,
      projectCount: projects.length
    });
  } catch (err) {
    console.error('[DATABASE ERROR]', err);
    next(err);
  }
};

// New project form
exports.getNewProject = (req, res) => {
  res.render('projects-new', { title: 'New Project' });
};

// Create project
exports.createProject = async (req, res) => {
  const { name, species, seedCount, startDate } = req.body;
  try {
    await Project.create({
      name,
      species: species || 'Oyster',
      seedCount,
      startDate,
      status: 'Active'
    });
    req.flash('success_msg', 'Project created');
    res.redirect('/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error creating project');
    res.redirect('/projects');
  }
};

// Toggle project status
exports.toggleStatus = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const newStatus = project.status === 'Active' ? 'Closed' : 'Active';
    await Project.findByIdAndUpdate(req.params.id, { status: newStatus });
    req.flash('success_msg', `Project ${newStatus}`);
    res.redirect('/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error toggling status');
    res.redirect('/projects');
  }
};

// Update project
exports.updateProject = async (req, res) => {
  const { name, species, seedCount, startDate } = req.body;
  try {
    await Project.findByIdAndUpdate(req.params.id, {
      name,
      species,
      seedCount,
      startDate
    });
    req.flash('success_msg', 'Project updated');
    res.redirect('/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating project');
    res.redirect('/projects');
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Project deleted');
    res.redirect('/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error deleting project');
    res.redirect('/projects');
  }
};


