# Quick Reference Guide - Feature Expansion

## 📋 At a Glance

**10 New Features** | **6 New Models** | **16 API Endpoints** | **3 New Views** | **18 DB Tables**

---

## 🎯 Feature Quick Links

### 1. Users & Profiles
```
Model: User.js + UserProfile.js
Routes: /users/*
View: user-profile.ejs
DB: users, user_profiles tables
```
**Key Methods**: `User.getUserWithProfile()`, `User.getUserStats()`

### 2. Categories
```
Model: Category.js
Routes: /api/features/categories
DB: categories table
```
**Key Methods**: `Category.getAll()`, `Category.getCategoriesWithCounts()`

### 3. Difficulty Levels
```
Columns: quizzes.difficulty_level, questions.difficulty_level
Routes: Query parameter filters
```
**Visual**: Easy 🟢 | Medium 🟡 | Hard 🔴 | Expert ⚫

### 4. Hints & Explanations
```
Columns: questions.hint, questions.explanation
Table: questions (enhanced)
```
**Admin**: Add during question creation in admin routes

### 5. Ratings & Reviews
```
Model: Rating.js
Routes: /api/features/ratings/*
Tables: quiz_ratings, question_ratings
```
**Key Methods**: `Rating.rateQuiz()`, `Rating.getQuizRatingSummary()`

### 6. Achievements & Badges
```
Model: Achievement.js
Routes: /api/features/badges, /users/achievements
Tables: badges, user_achievements
```
**Key Methods**: `Achievement.earnBadge()`, `Achievement.checkAndAwardBadges()`

### 7. Leaderboards
```
Model: Achievement.js
Routes: /api/features/leaderboard/*
View: leaderboard.ejs
```
**Key Methods**: `Achievement.getGlobalLeaderboard()`, `Achievement.getQuizLeaderboard()`

### 8. Analytics
```
Model: Analytics.js
Routes: /api/features/analytics/* + /api/features/stats/*
```
**Key Methods**: `Analytics.getQuizAnalytics()`, `Analytics.getPlatformStats()`

### 9. Trending
```
Model: Analytics.js
Routes: /api/features/trending
```
**Key Methods**: `Analytics.getTrendingQuizzes()`

### 10. Enhanced Home
```
View: home-enhanced.ejs
Routes: Any route that serves home page
```
**Features**: Categories, featured quizzes, trending, statistics

---

## 🔗 Database Relationships

```
users (1) ──→ (1) user_profiles
users (1) ──→ (N) quiz_attempts
users (1) ──→ (N) user_achievements
users (1) ──→ (N) quiz_ratings

categories (1) ──→ (N) quizzes
badges (1) ──→ (N) user_achievements

quizzes (1) ──→ (N) quiz_attempts
quizzes (1) ──→ (N) quiz_ratings
quizzes (1) ──→ (N) questions

questions (1) ──→ (N) options
questions (1) ──→ (N) answers
questions (1) ──→ (N) question_ratings

quiz_attempts (1) ──→ (N) answers
```

---

## 📊 API Response Format

All endpoints return JSON:

```javascript
{
  success: true|false,
  [dataKey]: [...],     // data array or object
  error: "message"      // if success === false
}
```

**Example**:
```javascript
// GET /api/features/categories
{
  "success": true,
  "categories": [
    { "id": 1, "name": "Programming", "quiz_count": 5 },
    { "id": 2, "name": "Web Development", "quiz_count": 8 }
  ]
}
```

---

## 🔑 Key Model Methods Quick Reference

### User Model
| Method | Returns | Purpose |
|--------|---------|---------|
| `findByEmail(email)` | User \| null | Get user by email |
| `getUserWithProfile(id)` | User + Profile | Full user data |
| `getUserStats(id)` | Stats object | Attempt stats |
| `getQuizHistory(id, limit)` | Attempt[] | Recent quizzes |

### Achievement Model
| Method | Returns | Purpose |
|--------|---------|---------|
| `getUserBadges(id)` | Badge[] | User's achievements |
| `earnBadge(userId, badgeId)` | Achievement | Award badge to user |
| `getGlobalLeaderboard(limit)` | User[] | Top users globally |
| `getQuizLeaderboard(quizId)` | User[] | Top users for quiz |

### Analytics Model
| Method | Returns | Purpose |
|--------|---------|---------|
| `getQuizAnalytics(id)` | Analytics | Quiz stats |
| `getPlatformStats()` | Stats | Overall platform data |
| `getTrendingQuizzes(limit)` | Quiz[] | Recent popular quizzes |
| `getTopPerformers(limit)` | User[] | Best performing users |

### Rating Model
| Method | Returns | Purpose |
|--------|---------|---------|
| `rateQuiz(quizId, userId, rating)` | Rating | Submit/update rating |
| `getQuizRatings(quizId)` | Rating[] | All ratings for quiz |
| `getQuizRatingSummary(quizId)` | Summary | Avg rating + counts |

---

## 🗂️ File Location Cheat Sheet

```
User Features          → models/User.js + models/UserProfile.js
Categories             → models/Category.js
Ratings/Reviews        → models/Rating.js
Badges/Leaderboards    → models/Achievement.js
Analytics              → models/Analytics.js

User Routes            → routes/users.js
Feature Routes         → routes/features.js

User Profile View      → views/user-profile.ejs
Leaderboard View       → views/leaderboard.ejs
Enhanced Home          → views/home-enhanced.ejs

Database Schema        → schema-enhanced.sql
Feature Guide          → FEATURE_EXPANSION_GUIDE.md
Implementation Summary → FEATURE_IMPLEMENTATION_SUMMARY.md
```

---

## 🚀 Common Tasks

### Add a New Badge
```javascript
// 1. Insert in database
INSERT INTO badges (name, description, badge_type, ...) VALUES (...)

// 2. Use in Achievement model
Achievement.checkAndAwardBadges(userId, quizAttempt)
```

### Get User Leaderboard Position
```javascript
const leaderboard = await Achievement.getGlobalLeaderboard(1000);
const position = leaderboard.findIndex(u => u.id === userId) + 1;
```

### Calculate Quiz Analytics
```javascript
const analytics = await Analytics.getQuizAnalytics(quizId);
// Returns: attempts, passed, avg_score, pass_rate, etc.
```

### Submit Quiz Rating
```javascript
await Rating.rateQuiz(quizId, userId, 4, "Great quiz!");
```

### Get User's Achievement Progress
```javascript
const badges = await Achievement.getUserBadges(userId);
const count = await Achievement.getUserBadgeCount(userId);
```

---

## ⚙️ Environment Setup

```bash
# 1. Database
createdb typeform
psql -U postgres -d typeform < schema-enhanced.sql

# 2. Environment (.env)
DATABASE_URL=postgresql://postgres:password@localhost:5432/typeform
SESSION_SECRET=your-secret-key-here
PORT=3000

# 3. Verify
node scripts/init-features.js

# 4. Test
node scripts/test-features.js

# 5. Run
npm start
```

---

## 📈 Database Stats

| Table | Rows | Purpose |
|-------|------|---------|
| users | 10k+ | User accounts |
| categories | 5-10 | Quiz organization |
| quizzes | 100+ | Quiz content |
| questions | 500+ | Quiz questions |
| quiz_attempts | 100k+ | User progress |
| badges | 10-20 | Achievement types |
| user_achievements | 50k+ | Earned badges |
| quiz_ratings | 50k+ | User reviews |

---

## 🔍 Debugging Tips

### Check Model
```javascript
// In node REPL
const User = require('./models/User');
const user = await User.findById(1);
```

### Check Routes
```bash
# List all routes
grep "router\." routes/users.js routes/features.js
```

### Check Database
```sql
-- Connect to database
psql -d typeform

-- List all tables
\dt

-- Check user data
SELECT * FROM users LIMIT 5;
SELECT * FROM user_profiles LIMIT 5;
SELECT * FROM user_achievements WHERE user_id = 1;
```

### Check Server Logs
```bash
# Run with verbose logging
DEBUG=* npm start
```

---

## 🎯 Testing Endpoints

### Using curl
```bash
# Get platform stats
curl http://localhost:3000/api/features/stats/platform

# Get categories
curl http://localhost:3000/api/features/categories

# Get leaderboard
curl http://localhost:3000/api/features/leaderboard/global

# Rate a quiz
curl -X POST http://localhost:3000/api/features/ratings/quiz/1 \
  -H "Content-Type: application/json" \
  -d '{"rating": 5, "reviewText": "Great!"}'
```

### Using Postman
1. Import endpoints from `routes/features.js` and `routes/users.js`
2. Set base URL: `http://localhost:3000`
3. Test each endpoint
4. Check response format matches examples

---

## 📚 View Component Structure

### User Profile View
```html
- Header (avatar, name, stats)
- Edit Form (collapsible)
- Badges Grid (achievements)
- History Table (recent quizzes)
```

### Leaderboard View
```html
- Top 3 Cards (🥇🥈🥉)
- Full Rankings Table
- Tab Navigation
- Stats Display
```

### Enhanced Home View
```html
- Hero Section
- Statistics Boxes (4)
- Categories Grid (scrollable)
- Featured Quizzes Grid
- Trending List
```

---

## 🎨 Styling System

**Colors**:
- Primary: `#667eea` → `#764ba2` (gradient)
- Success: `#28a745`
- Warning: `#FFC107`
- Danger: `#F5576C`

**Badges**:
- Easy: 🟢 Green
- Medium: 🟡 Yellow
- Hard: 🔴 Red
- Expert: ⚫ Gray

**Icons**:
- Profile: 👤
- Leaderboard: 🏆
- Badge: 🏅
- Trophy: 🥇🥈🥉

---

## ✅ Checklist for New Developer

- [ ] Read this quick reference
- [ ] Read FEATURE_EXPANSION_GUIDE.md
- [ ] Run init-features.js to verify setup
- [ ] Run test-features.js to test endpoints
- [ ] Review schema-enhanced.sql
- [ ] Explore models/* directory
- [ ] Test each endpoint manually
- [ ] Understand relationships diagram
- [ ] Review view components
- [ ] Set up debugger/logs

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Maintainer**: Development Team
