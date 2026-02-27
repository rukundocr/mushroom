// Main server file (Express config)
require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const morgan = require('morgan');
const methodOverride = require('method-override');
const bcrypt = require('bcryptjs');

const app = express();

// DB config
require('./config/db');
const User = require('./models/User');

// Passport config
require('./config/passport')(passport);

// Express Handlebars
const exphbs = require('express-handlebars');
app.engine(
  'hbs',
  exphbs.engine({
    extname: 'hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    helpers: {
      eq: (a, b) => {
        if (a === undefined || b === undefined || a === null || b === null) return a === b;
        return a.toString() === b.toString();
      },
      currency: (value) => {
        if (typeof value !== 'number') return value;
        return `RWF ${value.toLocaleString('en-RW', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        })}`;
      },
      formatDate: (date) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      },
      json: (context) => JSON.stringify(context)
    }
  })
);
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');
app.set('trust proxy', 1);

// Logger
app.use(morgan('dev'));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Method override
app.use(methodOverride('_method'));

// Static folder
app.use(express.static(path.join(__dirname, 'public')));

// Express session
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Connect flash
app.use(flash());

// Global vars
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.user ? req.user.toObject() : null;
  next();
});

// Create default admin user if it doesn't exist
(async () => {
  try {
    const username = 'rukundocr@gmail.com';
    const existingAdmin = await User.findOne({ username });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('505050jr', salt);
      await User.create({
        username,
        password: hash,
        role: 'admin'
      });
      console.log('Default admin user created:', username);
    }
  } catch (err) {
    console.error('Error ensuring default admin user:', err);
  }
})();

// Routes
app.use('/', require('./routes/index'));
app.use('/projects', require('./routes/project'));
app.use('/harvests', require('./routes/harvest'));
app.use('/expenses', require('./routes/expense'));

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: 'Not Found' });
});

// 500 handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('500', { title: 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


