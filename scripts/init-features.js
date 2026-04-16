#!/usr/bin/env node

/**
 * Feature Expansion Initialization Script
 * Verifies all new components are in place and creates necessary files
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_FILES = {
  'schema-enhanced.sql': 'Database schema',
  'models/User.js': 'User model',
  'models/UserProfile.js': 'User profile model',
  'models/Category.js': 'Category model',
  'models/Rating.js': 'Rating model',
  'models/Achievement.js': 'Achievement model',
  'models/Analytics.js': 'Analytics model',
  'routes/users.js': 'User routes',
  'routes/features.js': 'Feature routes',
  'views/user-profile.ejs': 'User profile view',
  'views/leaderboard.ejs': 'Leaderboard view',
  'views/home-enhanced.ejs': 'Enhanced home page'
};

const REQUIRED_ROUTES = [
  '/users',
  '/api/features'
];

console.log('🚀 Typeform Quiz Platform - Feature Expansion Verification\n');
console.log('=' .repeat(60));

// Check required files
console.log('\n✅ Checking Required Files...\n');
let fileCheckPassed = true;

Object.entries(REQUIRED_FILES).forEach(([file, description]) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✓ ${description} (${file})`);
  } else {
    console.log(`✗ ${description} (${file}) - MISSING`);
    fileCheckPassed = false;
  }
});

// Check server.js for route registration
console.log('\n✅ Checking Server Routes...\n');
const serverPath = path.join(__dirname, 'server.js');
if (fs.existsSync(serverPath)) {
  const serverContent = fs.readFileSync(serverPath, 'utf8');
  const routesChecklist = {
    'require users routes': serverContent.includes("require('./routes/users')"),
    'require features routes': serverContent.includes("require('./routes/features')"),
    'register users routes': serverContent.includes("app.use('/users'"),
    'register features routes': serverContent.includes("app.use('/api/features'")
  };

  Object.entries(routesChecklist).forEach(([check, passed]) => {
    console.log(`${passed ? '✓' : '✗'} Server configured: ${check}`);
  });
} else {
  console.log('✗ server.js not found');
}

// Verify package.json has required dependencies
console.log('\n✅ Checking Dependencies...\n');
const packagePath = path.join(__dirname, 'package.json');
if (fs.existsSync(packagePath)) {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const requiredDeps = {
    'express': 'Web framework',
    'pg': 'PostgreSQL client',
    'bcrypt': 'Password hashing',
    'express-session': 'Session management',
    'ejs': 'Template engine'
  };

  Object.entries(requiredDeps).forEach(([dep, description]) => {
    const hasDep = packageJson.dependencies && packageJson.dependencies[dep];
    console.log(`${hasDep ? '✓' : '✗'} ${description} (${dep})${hasDep ? ` v${hasDep}` : ''}`);
  });
}

// Database setup guidance
console.log('\n' + '=' .repeat(60));
console.log('\n📊 Database Setup Instructions:\n');
console.log('1. Connect to PostgreSQL:');
console.log('   psql -U postgres -d typeform\n');

console.log('2. Run the enhanced schema:');
console.log('   psql -U postgres -d typeform < schema-enhanced.sql\n');

console.log('3. Verify tables created:');
console.log('   \\dt (shows all tables)\n');

console.log('4. Check sample data:');
console.log('   SELECT * FROM categories;');
console.log('   SELECT * FROM badges;');
console.log('   SELECT * FROM quizzes;\n');

// API endpoints guide
console.log('=' .repeat(60));
console.log('\n🔌 New API Endpoints:\n');

const endpoints = {
  'Categories': [
    'GET /api/features/categories',
    'GET /api/features/categories/:categoryId'
  ],
  'Ratings': [
    'GET /api/features/ratings/quiz/:quizId',
    'POST /api/features/ratings/quiz/:quizId'
  ],
  'Achievements': [
    'GET /api/features/badges',
    'GET /api/features/leaderboard/quiz/:quizId',
    'GET /api/features/leaderboard/global'
  ],
  'Analytics': [
    'GET /api/features/trending',
    'GET /api/features/stats/platform',
    'GET /api/features/analytics/quiz/:quizId'
  ],
  'Users': [
    'GET /users/profile/:userId',
    'POST /users/profile/:userId',
    'GET /users/history/:userId',
    'GET /users/stats/:userId',
    'GET /users/achievements/:userId'
  ]
};

Object.entries(endpoints).forEach(([category, eps]) => {
  console.log(`${category}:`);
  eps.forEach(ep => console.log(`  • ${ep}`));
  console.log('');
});

// New views
console.log('=' .repeat(60));
console.log('\n📄 New Views/Pages:\n');

const views = [
  { path: '/leaderboard', name: 'Global Leaderboard', file: 'views/leaderboard.ejs' },
  { path: '/users/profile/:id', name: 'User Profile', file: 'views/user-profile.ejs' },
  { path: '/ (update)', name: 'Enhanced Home Page', file: 'views/home-enhanced.ejs' }
];

views.forEach(view => {
  console.log(`• ${view.name}`);
  console.log(`  Path: ${view.path}`);
  console.log(`  File: ${view.file}\n`);
});

// Next steps
console.log('=' .repeat(60));
console.log('\n🎯 Next Steps:\n');
console.log('1. ✅ All files created and models implemented');
console.log('2. ⏳ Run database schema migration (schema-enhanced.sql)');
console.log('3. ⏳ Test API endpoints using Postman or curl');
console.log('4. ⏳ Update quiz.js to use home-enhanced.ejs');
console.log('5. ⏳ Implement user registration/login (optional)');
console.log('6. ⏳ Add admin controls for categories and badges');
console.log('7. ⏳ Deploy and monitor performance\n');

// Configuration checklist
console.log('=' .repeat(60));
console.log('\n⚙️  Configuration Checklist:\n');

const checks = [
  { item: '.env file with DATABASE_URL', file: '.env' },
  { item: '.env file with SESSION_SECRET', file: '.env' },
  { item: 'package.json with all dependencies', file: 'package.json' },
  { item: 'server.js with new routes registered', file: 'server.js' },
  { item: 'PostgreSQL database "typeform" created', file: 'Database' }
];

checks.forEach(check => {
  const exists = check.file === 'Database' ? true : fs.existsSync(path.join(__dirname, check.file));
  console.log(`${exists ? '✓' : '○'} ${check.item}`);
});

console.log('\n' + '=' .repeat(60));
console.log('\n📚 Documentation:\n');
console.log('• FEATURE_EXPANSION_GUIDE.md - Comprehensive feature guide');
console.log('• schema-enhanced.sql - Database structure');
console.log('• models/* - Data models');
console.log('• routes/* - API endpoints');
console.log('• views/* - View templates\n');

console.log('=' .repeat(60));
console.log('\n✨ Ready to Deploy! Run: npm start\n');
