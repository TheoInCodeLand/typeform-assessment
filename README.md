# QuizMaster - A Comprehensive Quiz Platform

QuizMaster is a full-featured quiz management and delivery system built with Node.js, Express, and PostgreSQL. It enables admins to create and manage quizzes while allowing users to take quizzes, earn badges, view leaderboards, and track their performance.

## 🎯 Overview

QuizMaster is a Typeform-like assessment platform that supports:

- **Quiz Management**: Create, edit, publish, and manage quizzes
- **Quiz Taking**: Timed quiz sessions with instant scoring
- **User System**: Optional user accounts with profiles and history
- **Admin System**: Secure admin dashboard for quiz management
- **Gamification**: Badges, achievements, and leaderboards
- **Analytics**: Track quiz performance and user engagement
- **Ratings & Reviews**: Users can rate and review quizzes
- **Categories**: Organize quizzes by topic
- **Difficulty Levels**: Easy, medium, hard, and expert levels

## 🚀 Key Features

### For Users

1. **Browse Quizzes**
   - View all available quizzes on the homepage
   - Search quizzes by title or description
   - Sort by newest, most popular, or highest rated
   - Filter by category or difficulty level

2. **Take Quizzes**
   - Answer multiple-choice questions
   - View time remaining countdown
   - Get instant scoring after completion
   - View detailed results and explanations
   - Auto-submission when time expires

3. **User Profiles**
   - Create and maintain a user profile
   - Track quiz history and performance
   - View earned badges and achievements
   - Set preferred difficulty level
   - View personal statistics (total quizzes, success rate, average score)

4. **Gamification**
   - Earn badges for achievements
   - Compete on leaderboards
   - Track progress with achievements
   - View global and per-quiz rankings

5. **Ratings & Reviews**
   - Rate completed quizzes (1-5 stars)
   - Leave review text for feedback
   - View average ratings from other users
   - See all reviews for a quiz

### For Admins

1. **Dashboard**
   - Overview of all quizzes
   - Total attempt statistics
   - Quick access to admin functions

2. **Quiz Management**
   - Create new quizzes with customizable settings
   - Edit existing quiz content
   - Add questions and answer options
   - Edit individual questions and options
   - Delete quizzes
   - Set difficulty levels (easy, medium, hard, expert)
   - Set time limits
   - Configure passing scores
   - Publish/unpublish quizzes

3. **Question Management**
   - Create multiple-choice questions
   - Add hints and explanations
   - Mark correct answers
   - Customize option order
   - Edit and delete questions

4. **Badge Management**
   - Create achievement badges
   - Set badge requirements
   - Assign badges to quizzes
   - Award badges automatically

5. **Analytics & Reporting**
   - View performance metrics
   - Track user engagement
   - Monitor quiz popularity
   - Analyze user statistics

## 📁 Project Structure

```
Typeform/
├── config/
│   └── database.js              # PostgreSQL connection configuration
├── middleware/
│   └── quizTimer.js             # Quiz timer middleware
├── models/                       # Database models
│   ├── Admin.js                 # Admin account management
│   ├── User.js                  # User account management
│   ├── UserProfile.js           # User profile information
│   ├── Quiz.js                  # Quiz management
│   ├── Attempt.js               # Quiz attempt tracking
│   ├── Achievement.js           # Badges and leaderboards
│   ├── Category.js              # Quiz categories
│   ├── Rating.js                # Quiz ratings and reviews
│   └── Analytics.js             # Performance analytics
├── routes/                       # API and page routes
│   ├── quiz.js                  # Quiz browsing and taking
│   ├── admin.js                 # Admin dashboard and management
│   ├── users.js                 # User profile management
│   ├── api.js                   # API endpoints
│   └── features.js              # Features API (categories, ratings, badges)
├── views/                        # EJS templates
│   ├── index.ejs                # Quiz listing page
│   ├── quiz.ejs                 # Quiz taking interface
│   ├── results.ejs              # Quiz results page
│   ├── user-profile.ejs         # User profile page
│   ├── leaderboard.ejs          # Global leaderboard
│   ├── home-enhanced.ejs        # Enhanced home with categories
│   ├── landing.ejs              # Landing page
│   ├── time-expired.ejs         # Time expired message
│   ├── error.ejs                # Error page
│   ├── admin/                   # Admin views
│   │   ├── dashboard.ejs        # Admin dashboard
│   │   ├── login.ejs            # Admin login
│   │   ├── create-quiz.ejs      # Create quiz form
│   │   ├── edit-quiz.ejs        # Edit quiz form
│   │   ├── quiz-questions.ejs   # Manage questions
│   │   ├── create-question.ejs  # Create question
│   │   ├── edit-question.ejs    # Edit question
│   │   ├── create-option.ejs    # Create answer option
│   │   ├── edit-option.ejs      # Edit answer option
│   │   ├── add-questions.ejs    # Bulk add questions
│   │   └── add-options.ejs      # Bulk add options
│   └── partials/                # Reusable templates
│       ├── head.ejs             # HTML head section
│       └── footer.ejs           # Footer section
├── public/                       # Static files
│   ├── css/
│   │   ├── style.css            # Main stylesheet
│   │   └── quiz-enhanced.css    # Quiz-specific styles
│   └── js/
│       └── main.js              # Client-side JavaScript
├── scripts/                      # Utility scripts
│   ├── createAdmin.js           # Create admin account
│   ├── init-features.js         # Initialize enhanced features
│   ├── test-features.js         # Test features
│   └── comprehensiveTest.js     # Comprehensive testing
├── schema.sql                    # Basic database schema
├── schema-enhanced.sql           # Enhanced schema with users, categories, etc.
├── server.js                     # Express server entry point
├── package.json                  # Node.js dependencies
├── .env                          # Environment variables (not in repo)
├── SETUP.md                      # Setup instructions
└── README.md                     # This file
```

## 🗄️ Database Schema

### Core Tables (schema.sql)

- **admins**: Admin user accounts
- **badges**: Achievement badges
- **quizzes**: Quiz definitions
- **questions**: Quiz questions
- **options**: Answer options for questions
- **quiz_attempts**: User quiz submissions
- **answers**: User answers to questions

### Enhanced Tables (schema-enhanced.sql)

Additionally includes:
- **users**: User accounts with authentication
- **user_profiles**: Extended user information
- **categories**: Quiz categories/topics
- **quiz_ratings**: User ratings and reviews
- **quiz_categories**: Quiz-to-category relationships
- **user_achievements**: User earned badges
- **leaderboard_cache**: Cached rankings
- **activity_logs**: User activity tracking

## 👥 User Workflows

### User Workflow (Without Login)

1. Visit homepage (http://localhost:3000)
2. Browse available quizzes
3. Click on a quiz to take it
4. Answer all questions within time limit
5. View results and performance
6. Return to homepage to take more quizzes

### User Workflow (With Login)

1. Create user account (login page)
2. Complete profile with avatar and bio
3. Select preferred difficulty level
4. Browse and take quizzes
5. View personal profile with history and stats
6. Earn badges and appear on leaderboards
7. Rate and review completed quizzes

### Admin Workflow

1. Navigate to `/admin/login`
2. Log in with admin credentials
3. Access admin dashboard at `/admin`
4. **Create a Quiz**:
   - Click "Create New Quiz"
   - Enter quiz title, description, instructions
   - Set difficulty level and time limit
   - Set passing score
   - Submit
5. **Add Questions**:
   - Click "Add Questions" on created quiz
   - Add each question with text and hints
   - Add 2-4 answer options per question
   - Mark correct answer
   - Add explanation text
6. **Manage Quiz**:
   - Edit quiz settings anytime
   - Publish quiz to make visible to users
   - Unpublish to hide from users
   - Delete quiz (with confirmation)
7. **View Analytics**:
   - Check total attempts
   - View popular quizzes
   - Monitor user engagement

## 🔒 Authentication & Security

### Admin Authentication

- Username/password login at `/admin/login`
- Sessions expire after 24 hours
- Password hashing with bcrypt
- Admin-only routes protected by middleware

### User Authentication (Optional)

- Email/username registration
- Password hashing with bcryptjs
- Session-based authentication
- Guest mode supported (no login required)

## 🌐 API Endpoints

### Quiz APIs

- `GET /` - List all quizzes
- `GET /quiz/:quizId` - Get quiz details and start attempt
- `POST /api/submit` - Submit quiz answers
- `GET /results` - View quiz results

### User APIs

- `GET /users/profile/:userId` - Get user profile
- `POST /users/profile/:userId` - Update profile
- `GET /users/history/:userId` - Get quiz history
- `GET /users/stats/:userId` - Get user statistics

### Features APIs

- `GET /api/features/categories` - List all categories
- `GET /api/features/categories/:categoryId` - Get category details
- `GET /api/features/ratings/quiz/:quizId` - Get quiz ratings
- `POST /api/features/ratings/quiz/:quizId` - Submit quiz rating
- `GET /api/features/badges` - List all badges
- `GET /api/features/leaderboard/quiz/:quizId` - Get quiz leaderboard
- `GET /api/features/trending` - Get trending quizzes
- `GET /api/features/analytics/user/:userId` - Get user analytics

### Admin APIs

- `GET /admin` - Dashboard
- `GET /admin/create-quiz` - Create quiz form
- `POST /admin/create-quiz` - Create quiz
- `GET /admin/edit-quiz/:quizId` - Edit quiz form
- `POST /admin/edit-quiz/:quizId` - Update quiz
- `GET /admin/delete-quiz/:quizId` - Delete quiz
- `GET /admin/quiz-questions/:quizId` - Manage questions
- `POST /admin/add-question` - Add question
- `POST /admin/edit-question/:questionId` - Update question
- `GET /admin/delete-question/:questionId` - Delete question
- `POST /admin/add-option` - Add answer option
- `POST /admin/edit-option/:optionId` - Update option
- `GET /admin/delete-option/:optionId` - Delete option

## 🎮 Quiz Features

- **Multiple Choice**: Single-select answer questions
- **Timed Sessions**: Auto-submit when time expires
- **Difficulty Levels**: Easy, medium, hard, expert
- **Time Limits**: Configurable per quiz (default: 10 minutes)
- **Passing Scores**: Customizable passing threshold
- **Hints**: Optional hints for questions
- **Explanations**: Show correct answers and explanations after completion
- **Randomization**: Optional shuffling of answer options
- **Scoring**: Points per question with calculated percentages
- **Immediate Feedback**: See results right after submission

## 📊 Gamification Elements

- **Badges**: Earn achievements for quiz completion
- **Leaderboards**: Global rankings and per-quiz top scorers
- **Achievements**: Track milestones and accomplishments
- **Progress Tracking**: View personal statistics
- **Streaks**: Maintain quiz-taking consistency
- **Difficulty Progression**: Unlock harder quizzes

## 🚀 Getting Started

### Quick Start

1. **Install**: See [SETUP.md](./SETUP.md)
2. **Create Admin**: `node scripts/createAdmin.js`
3. **Start Server**: `npm run dev`
4. **Access**: http://localhost:3000

### First Steps

1. Log in to admin dashboard (`/admin`)
2. Create a sample quiz
3. Add 3-5 questions with options
4. Publish the quiz
5. Visit homepage and take the quiz
6. View results

## ⚙️ Configuration

### Environment Variables (.env)

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/typeform
PORT=3000
SESSION_SECRET=your-secret-key-here
NODE_ENV=development
```

### Quiz Settings (in database)

- Time Limit: Minutes (configurable per quiz)
- Passing Score: Percentage (0-100)
- Difficulty: easy, medium, hard, expert
- Shuffle Options: Randomize answer order
- Show Answers: Display correct answers after completion

## 🔧 Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Frontend**: EJS templates, vanilla JavaScript, CSS3
- **Authentication**: bcrypt, bcryptjs, express-session
- **Environment**: dotenv

## 📝 File Descriptions

### Key Files

- `server.js` - Express server configuration and route registration
- `config/database.js` - PostgreSQL connection pool setup
- `models/*.js` - Database abstraction layer (ORM-like)
- `routes/*.js` - Express route handlers
- `middleware/quizTimer.js` - Quiz timer validation
- `views/*.ejs` - Server-side rendered templates
- `public/css/*.css` - Styling
- `public/js/main.js` - Client-side interactivity

### Database Files

- `schema.sql` - Basic schema for core functionality
- `schema-enhanced.sql` - Extended schema with all features

### Script Files

- `scripts/createAdmin.js` - Create admin accounts
- `scripts/init-features.js` - Initialize features database
- `scripts/test-features.js` - Test features

## 🐛 Known Limitations & Notes

- **Guest Mode**: System supports anonymous quiz taking
- **No Email**: No email notifications implemented
- **Database**: Uses PostgreSQL (not compatible with SQLite/MySQL without modifications)
- **File Uploads**: Badge/avatar images must be URLs
- **Real-time**: No WebSocket support for real-time updates
- **Scalability**: Analytics queries may need caching for 100k+ users

## 🔄 Development Workflow

### Local Development

```bash
# Install dependencies
npm install

# Start development server (auto-reload)
npm run dev

# Run tests
node scripts/test-features.js

# Create admin
node scripts/createAdmin.js
```

### Adding a New Quiz

1. Log in to admin dashboard
2. Click "Create New Quiz"
3. Fill in quiz details
4. Click "Create"
5. Click "Add Questions"
6. Add questions one by one
7. Publish when ready

### Customization

- **Styling**: Edit `public/css/quiz-enhanced.css`
- **Templates**: Modify `views/*.ejs` files
- **Branding**: Update colors in CSS and template
- **Features**: Add new routes in `routes/*.js`
- **Database**: Extend schema and create new models

## 📚 Additional Resources

- PostgreSQL docs: https://www.postgresql.org/docs/
- Express docs: https://expressjs.com/
- EJS docs: https://ejs.co/
- Node.js docs: https://nodejs.org/docs/

## ✅ Checklist for First-time Setup

- [ ] Node.js installed
- [ ] PostgreSQL installed and running
- [ ] `npm install` completed
- [ ] Database created and schema loaded
- [ ] `.env` file created with correct DATABASE_URL
- [ ] Admin account created
- [ ] Server starts with `npm run dev`
- [ ] Can access http://localhost:3000
- [ ] Can log in to `/admin`

## 🆘 Getting Help

If you encounter issues:

1. Check SETUP.md for setup instructions
2. Verify all prerequisites are installed
3. Check .env file configuration
4. Review server console for error messages
5. Check database connection with: `psql -U postgres -d typeform -c "SELECT 1"`
6. Ensure PostgreSQL is running

## 📄 License

ISC License

## 👨‍💻 Author

Created as a comprehensive quiz platform with extended features for user engagement and gamification.

---

**Last Updated**: April 2026

For the latest updates and detailed setup instructions, see [SETUP.md](./SETUP.md)
