const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const quizRoutes = require('./routes/quiz');
const adminRoutes = require('./routes/admin');
const apiRoutes = require('./routes/api');
const usersRoutes = require('./routes/users');
const featuresRoutes = require('./routes/features');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Make session available to all views
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

// Routes
app.use('/', quizRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);
app.use('/users', usersRoutes);
app.use('/api/features', featuresRoutes);

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { message: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});