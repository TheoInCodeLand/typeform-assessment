# Typeform-like Quiz System

A modern, comprehensive quiz platform with admin panel, real-time scoring, badges, and Typeform-inspired UI/UX.

## Features

### 🔐 Authentication & Security
- **Secure Admin Authentication** with bcrypt password hashing
- Session-based authentication with express-session
- Protected admin routes and CRUD operations
- Admin login/logout functionality

### 📋 Quiz Management (Admin Panel)
- **Create, Read, Update, Delete (CRUD)** quizzes
- Edit quiz metadata (title, description, instructions, time limit)
- Publish/unpublish quizzes
- Set badge rewards for perfect scores
- View quiz statistics (attempts, questions count)

### ❓ Question Management
- Add unlimited questions per quiz
- Edit and reorder questions
- Delete questions (cascades to options)
- Support for single-choice (radio button) questions
- Question ordering/sequencing

### 🎯 Answer Options Management
- Create multiple-choice options for each question
- Set one correct answer per question
- Edit and reorder options
- Delete options with cascading
- Visual indicators for correct answers (admin view)

### 🎮 User Quiz Interface
- **Typeform-like Design** with smooth animations
- One question per page (no going back)
- Progress bar visualization
- Real-time countdown timer
- No option to revisit previous questions
- Instant visual feedback on selection

### 🏆 Results & Achievements
- Auto-calculated scoring (correct/total)
- Badge awards on perfect scores
- Congratulations screen with badge display
- Answer review showing correct/incorrect responses
- Quiz attempt tracking and history

### 📊 Analytics & Reporting
- Admin dashboard with statistics
- Total quizzes, questions, and attempts counter
- Per-quiz attempt tracking
- Quiz performance visualization

### 🎨 Modern UI/UX
- Responsive design (mobile-first approach)
- Purple/violet color scheme (primary: #5B21B6)
- Smooth transitions and animations
- Loading states and feedback messages
- Clean, professional admin interface
- Typeform-inspired user-facing design

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: bcrypt, express-session
- **Template Engine**: EJS
- **Styling**: Modern CSS3 with CSS variables and Grid/Flexbox
- **Security**: Password hashing, SQL parameterization

## Project Structure

```
.
├── config/
│   └── database.js              # Database connection
├── models/
│   ├── Admin.js                 # Admin authentication model
│   ├── Quiz.js                  # Quiz CRUD operations
│   └── Attempt.js               # Quiz attempt tracking
├── routes/
│   ├── admin.js                 # Admin panel routes (CRUD)
│   ├── quiz.js                  # User quiz routes
│   └── api.js                   # API endpoints
├── middleware/
│   └── quizTimer.js             # Quiz timer middleware
├── views/
│   ├── admin/                   # Admin panel templates
│   │   ├── dashboard.ejs        # Admin dashboard
│   │   ├── login.ejs            # Admin login page
│   │   ├── create-quiz.ejs      # Create quiz form
│   │   ├── edit-quiz.ejs        # Edit quiz form
│   │   ├── quiz-questions.ejs   # Manage questions
│   │   ├── create-question.ejs  # Create question
│   │   ├── edit-question.ejs    # Edit question & options
│   │   ├── create-option.ejs    # Create option
│   │   └── edit-option.ejs      # Edit option
│   ├── quiz.ejs                 # Quiz interface (user)
│   ├── results.ejs              # Results/badge page
│   ├── index.ejs                # Quiz selection page
│   └── partials/                # Shared template parts
├── public/
│   ├── css/style.css            # Main stylesheet
│   └── js/main.js               # Client-side logic
├── schema.sql                    # Database schema with seed data
└── server.js                     # Application entry point
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone & Install Dependencies
```bash
cd Typeform
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/typeform_db
SESSION_SECRET=your-secret-key-here
NODE_ENV=development
```

### 3. Setup Database
```bash
# Create database
createdb typeform_db

# Run schema and seed data
psql -U username -d typeform_db -f schema.sql
```

### 4. Create First Admin User
```bash
node scripts/createAdmin.js admin admin123
```

Default credentials for demo:
- **Username**: admin
- **Password**: admin123

### 5. Start the Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage Guide

### For Admins

1. **Login**: Navigate to `/admin/login` and log in with credentials
2. **Create Quiz**: Click "Create New Quiz" and fill in details
3. **Add Questions**: After creating a quiz, click "Manage Questions"
4. **Add Options**: For each question, add multiple choice options
5. **Publish**: Edit the quiz and check "Published" to make it visible to users
6. **Monitor**: View attempt statistics on the dashboard

### For Quiz Takers

1. **Select Quiz**: Browse available quizzes on the home page
2. **Start**: Click "Take Quiz" to begin
3. **Answer**: Select one option per question, progress to next
4. **Review**: After completion, view results and badge (if earned)

## API Endpoints

### Admin Routes
- `GET /admin` - Dashboard (requires auth)
- `GET /admin/login` - Login page
- `POST /admin/login` - Login submission
- `GET /admin/logout` - Logout

### Quiz CRUD
- `GET /admin/create-quiz` - Create quiz form
- `POST /admin/create-quiz` - Create quiz
- `GET /admin/edit-quiz/:quizId` - Edit quiz form
- `POST /admin/edit-quiz/:quizId` - Update quiz
- `POST /admin/delete-quiz/:quizId` - Delete quiz
- `GET /admin/quiz-questions/:quizId` - List questions

### Question CRUD
- `GET /admin/create-question/:quizId` - Create question form
- `POST /admin/create-question/:quizId` - Create question
- `GET /admin/edit-question/:questionId` - Edit question form
- `POST /admin/edit-question/:questionId` - Update question
- `POST /admin/delete-question/:questionId` - Delete question

### Option CRUD
- `GET /admin/create-option/:questionId` - Create option form
- `POST /admin/create-option/:questionId` - Create option
- `GET /admin/edit-option/:optionId` - Edit option form
- `POST /admin/edit-option/:optionId` - Update option
- `POST /admin/delete-option/:optionId` - Delete option

### User Routes
- `GET /` - Quiz selection page
- `POST /quiz/start/:quizId` - Start quiz
- `GET /quiz` - Current question
- `POST /quiz/answer` - Submit answer
- `GET /quiz/results` - Results page

## Security Considerations

✅ **Implemented**:
- Password hashing with bcrypt (10 salt rounds)
- Session-based authentication
- SQL parameterization (prevents SQL injection)
- CSRF protection via session validation
- Input validation on forms

⚠️ **Production Recommendations**:
- Enable HTTPS (set secure cookie flag)
- Use environment-specific configurations
- Implement rate limiting on login endpoint
- Add request logging and monitoring
- Regular security audits
- Implement 2FA for admin accounts
- Add CORS headers if needed

## Database Schema

### Tables
- **admins** - Admin user accounts with hashed passwords
- **badges** - Achievement badges awarded on perfect scores
- **quizzes** - Quiz definitions and metadata
- **questions** - Individual quiz questions
- **options** - Multiple choice options for questions
- **quiz_attempts** - User quiz session tracking
- **answers** - Individual user responses
- **activity_logs** - Audit trail of admin actions

## Features Implemented

### ✅ Core Requirements (Recruiter Checklist)
- [x] Backend question management with admin panel
- [x] Radio button (single-choice) answer options
- [x] Typeform-like user flow transitions
- [x] Cannot go back to previous questions
- [x] Per-quiz timed exercises
- [x] Congratulations screen on correct completion
- [x] Badge display with messaging
- [x] Secure admin authentication (bcrypt)
- [x] Full CRUD operations (Create, Read, Update, Delete)
- [x] Comprehensive admin interface
- [x] Modern, polished UI design

### ✨ Additional Features
- [x] Activity logging for audit trails
- [x] Admin dashboard with analytics
- [x] Multi-badge support
- [x] Quiz publishing/unpublishing
- [x] Quiz attempt history
- [x] Answer review after completion
- [x] Responsive mobile-first design
- [x] Smooth animations and transitions
- [x] Professional error handling
- [x] Scalable architecture for future features

## Performance Optimization

- Efficient database queries with indexes
- Minimal data transmission
- CSS-based animations (GPU accelerated)
- Lazy loading opportunities for large datasets
- Optimized image sizes and formats

## Deployment

Ready for deployment on:
- Heroku (with PostgreSQL add-on)
- AWS EC2 + RDS
- DigitalOcean App Platform
- Google Cloud Run
- Azure App Service

See `deployment-guide.md` for detailed instructions.

## Future Enhancements

- [ ] User accounts and quiz history
- [ ] Leaderboards and social features
- [ ] Question randomization
- [ ] Custom themes and branding
- [ ] Email notifications
- [ ] Advanced analytics and reporting
- [ ] API authentication (JWT)
- [ ] Multi-language support
- [ ] Question banks and templates
- [ ] Team management and permissions

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and credentials in `.env` are correct.

### Login Fails
**Solution**: Verify admin user exists:
```bash
psql -d typeform_db -c "SELECT * FROM admins;"
```

### Styling Not Loading
**Solution**: Clear browser cache or restart server. Ensure CSS path in `<head>` is correct.

## Support & Contact

For issues or questions:
1. Check the troubleshooting section above
2. Review the code comments for implementation details
3. Check PostgreSQL and Node.js logs

## License

MIT License - Feel free to use this project for personal and commercial purposes.

---

**Build with ❤️ for the modern web**

This project demonstrates professional-grade full-stack development with a focus on:
- Clean, maintainable code
- Secure authentication and authorization
- Database design and optimization
- User experience and interface design
- Comprehensive feature implementation
- Professional documentation
