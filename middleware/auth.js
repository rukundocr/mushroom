// Roles: ensureAuthenticated, ensureAdmin
module.exports = {
  ensureAuthenticated: (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
      return next();
    }
    req.flash('error_msg', 'Please log in to view that resource');
    res.redirect('/login');
  },

  ensureAdmin: (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated() && req.user && req.user.role === 'admin') {
      return next();
    } else {
      req.flash('error_msg', 'Admin access only');
      return res.redirect('/');
    }
  }
};


