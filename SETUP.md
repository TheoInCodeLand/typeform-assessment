# Setup Instructions - QuizMaster

A comprehensive quiz platform with user profiles, ratings, achievements, and analytics.

## Prerequisites

Before you can run this project, ensure you have the following installed:

### Required Software

1. **Node.js** (v16 or higher)
   - Download from https://nodejs.org/
   - Verify installation: `node --version`

2. **PostgreSQL** (v12 or higher)
   - Download from https://www.postgresql.org/download/
   - Verify installation: `psql --version`
   - Ensure PostgreSQL server is running

### Required Node Packages

All dependencies are listed in `package.json` and will be installed via npm:

- **express** (v5.2.1) - Web framework
- **express-session** (v1.19.0) - Session management
- **pg** (v8.20.0) - PostgreSQL client
- **ejs** (v5.0.2) - Template engine
- **bcryptjs** & **bcrypt** (v6.0.0, v3.0.3) - Password hashing
- **dotenv** (v17.4.2) - Environment variable management
- **nodemon** (v3.1.14) - Development auto-reload (dev only)

## Installation Steps

### 1. Clone or Extract the Project

```bash
cd /path/to/Typeform
```

### 2. Install Dependencies

```bash
npm install
```

This will install all packages listed in `package.json`.

### 3. Set Up PostgreSQL Database

#### Create a new PostgreSQL database:

```bash
psql -U postgres
```

Then in the PostgreSQL prompt:

```sql
CREATE DATABASE typeform;
\q
```

#### Load the database schema:

Choose one of the following:

**Option A: Basic Schema (Core features only)**
```bash
psql -U postgres -d typeform -f schema.sql
```

**Option B: Enhanced Schema (Recommended - includes users, categories, ratings, achievements, analytics)**
```bash
psql -U postgres -d typeform -f schema-enhanced.sql
```

### 4. Create Environment Variables

Create a `.env` file in the project root directory with the following variables:

```env
# Database Connection
DATABASE_URL=postgresql://postgres:password@localhost:5432/typeform

# Server Configuration
PORT=3000
SESSION_SECRET=your-secret-key-here

# Optional: Node Environment
NODE_ENV=development
```

**Important**: Replace `password` with your actual PostgreSQL password. Keep this file secure and never commit it to version control.

### 5. Create an Admin Account (Optional but Recommended)

Run the admin creation script:

```bash
node scripts/createAdmin.js
```

You'll be prompted to enter:
- Admin username
- Admin password

This creates an admin account for accessing the admin dashboard at `/admin`.

### 6. (Optional) Initialize Enhanced Features

If you used the enhanced schema, run the initialization script:

```bash
node scripts/init-features.js
```

This verifies the database setup and optionally adds sample data.

## Running the Project

### Development Mode (with auto-reload)

```bash
npm run dev
```

This uses nodemon to automatically restart the server when you make code changes.

### Production Mode

```bash
npm start
```

Starts the server normally without auto-reload.

## Accessing the Application

Once the server is running, open your browser and navigate to:

- **Home Page**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin (requires admin login)
- **User Profile**: http://localhost:3000/users/profile/[userId]
- **API Endpoints**: http://localhost:3000/api/features/*

## Troubleshooting

### Issue: "Cannot find module 'express'"
**Solution**: Run `npm install` to install all dependencies.

### Issue: "ECONNREFUSED - connection refused to database"
**Solution**: 
- Ensure PostgreSQL is running
- Verify DATABASE_URL in `.env` is correct
- Check that the typeform database exists: `psql -U postgres -l | grep typeform`

### Issue: "relation 'admins' does not exist"
**Solution**: Re-run the schema SQL file:
```bash
psql -U postgres -d typeform -f schema-enhanced.sql
```

### Issue: "Port 3000 already in use"
**Solution**: Either:
1. Kill the process using port 3000
2. Change the PORT in your `.env` file to a different port (e.g., 3001)

### Issue: Admin login not working
**Solution**: 
1. Verify the admin exists: `psql -U postgres -d typeform -c "SELECT * FROM admins;"`
2. Recreate the admin: `node scripts/createAdmin.js`

## Development Workflow

1. Start the dev server: `npm run dev`
2. Make changes to files in:
   - `/routes` - API and page routes
   - `/models` - Database models
   - `/views` - EJS templates
   - `/public` - Static CSS/JS files
3. Server automatically restarts on save (with nodemon)
4. Refresh your browser to see changes

## Next Steps

After setup is complete:

1. **Add Quizzes**: Log in to admin dashboard and create quizzes
2. **Test User Features**: Create user accounts and test quiz taking
3. **Explore APIs**: Test the API endpoints at `/api/features`
4. **Customize**: Modify views, add custom CSS, implement features

## Database Schema Overview

- **Basic Schema** (`schema.sql`): Core quiz system (admins, quizzes, questions, options, attempts)
- **Enhanced Schema** (`schema-enhanced.sql`): Adds users, profiles, categories, ratings, achievements, leaderboards, analytics

## Port Configuration

The application runs on port `3000` by default. To use a different port:

1. Set the `PORT` environment variable in `.env`
2. Restart the server
3. Access the app at `http://localhost:[PORT]`

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review PostgreSQL logs: Check PostgreSQL service status
3. Check Node.js console output for error messages
4. Verify all environment variables in `.env` are correctly set
