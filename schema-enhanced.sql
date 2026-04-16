-- Enhanced Typeform Quiz System Schema
-- With User Profiles, Analytics, Achievements, Difficulty Levels, and More

-- Drop tables if they exist (cascade to handle dependencies)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS question_ratings CASCADE;
DROP TABLE IF EXISTS quiz_ratings CASCADE;
DROP TABLE IF EXISTS user_achievements CASCADE;
DROP TABLE IF EXISTS leaderboard_cache CASCADE;
DROP TABLE IF EXISTS answers CASCADE;
DROP TABLE IF EXISTS quiz_attempts CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS quiz_categories CASCADE;
DROP TABLE IF EXISTS options CASCADE;
DROP TABLE IF EXISTS questions CASCADE;
DROP TABLE IF EXISTS quizzes CASCADE;
DROP TABLE IF EXISTS badges CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table (New - Track individual users)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    is_guest BOOLEAN DEFAULT false,
    guest_session_id VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Profiles (New - Extended user information)
CREATE TABLE user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    bio TEXT,
    avatar_url VARCHAR(255),
    total_quizzes_taken INTEGER DEFAULT 0,
    total_correct_answers INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    average_score DECIMAL(5, 2) DEFAULT 0,
    preferred_difficulty VARCHAR(20) DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins table (Authentication & Authorization)
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table (New - Organize quizzes by topic)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(20),
    order_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Badges table (Achievement system)
CREATE TABLE badges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    badge_type VARCHAR(50) DEFAULT 'achievement', -- achievement, difficulty, streak, etc.
    image_url VARCHAR(255) DEFAULT '/images/default-badge.png',
    color VARCHAR(20) DEFAULT '#FFD700',
    requirement_type VARCHAR(50), -- score, streak, completion_count, etc.
    requirement_value INTEGER,
    created_by INTEGER REFERENCES admins(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quizzes table (Main quiz management)
CREATE TABLE quizzes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    badge_id INTEGER REFERENCES badges(id),
    category_id INTEGER REFERENCES categories(id),
    difficulty_level VARCHAR(20) DEFAULT 'medium', -- easy, medium, hard, expert
    time_limit_minutes INTEGER DEFAULT 10,
    is_active BOOLEAN DEFAULT true,
    is_published BOOLEAN DEFAULT false,
    shuffle_options BOOLEAN DEFAULT false,
    show_correct_answer BOOLEAN DEFAULT true,
    show_explanations BOOLEAN DEFAULT true,
    passing_score INTEGER DEFAULT 80,
    allow_retakes BOOLEAN DEFAULT true,
    max_attempts INTEGER,
    total_attempts INTEGER DEFAULT 0,
    average_score DECIMAL(5, 2) DEFAULT 0,
    total_ratings INTEGER DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0,
    created_by INTEGER REFERENCES admins(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions table (Quiz questions - Enhanced)
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) DEFAULT 'single-choice',
    difficulty_level VARCHAR(20) DEFAULT 'medium', -- easy, medium, hard
    hint TEXT, -- New - Hints for users
    explanation TEXT, -- New - Explanation of correct answer
    order_number INTEGER NOT NULL,
    times_answered INTEGER DEFAULT 0,
    times_correct INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES admins(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Options table (Radio button choices for questions)
CREATE TABLE options (
    id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    order_number INTEGER NOT NULL,
    times_selected INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz attempts table (Tracks user progress and timing)
CREATE TABLE quiz_attempts (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    score INTEGER DEFAULT 0,
    percentage_score DECIMAL(5, 2) DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    answers_given INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    badge_earned BOOLEAN DEFAULT false,
    passed BOOLEAN DEFAULT false,
    current_question_index INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    hints_used INTEGER DEFAULT 0,
    attempt_number INTEGER DEFAULT 1,
    difficulty_encountered VARCHAR(20) -- user's perception
);

-- Answers table (Individual question responses)
CREATE TABLE answers (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id),
    selected_option_id INTEGER REFERENCES options(id),
    is_correct BOOLEAN,
    hint_used BOOLEAN DEFAULT false,
    time_taken_seconds INTEGER,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz Ratings (New - User reviews and ratings)
CREATE TABLE quiz_ratings (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    helpfulness_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(quiz_id, user_id)
);

-- Question Ratings (New - Track difficult questions)
CREATE TABLE question_ratings (
    id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    difficulty_rating INTEGER CHECK (difficulty_rating >= 1 AND difficulty_rating <= 5),
    clarity_rating INTEGER CHECK (clarity_rating >= 1 AND clarity_rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Achievements (New - Track earned badges)
CREATE TABLE user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    badge_id INTEGER REFERENCES badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    achievement_data JSONB, -- Store metadata about how badge was earned
    UNIQUE(user_id, badge_id)
);

-- Leaderboard Cache (New - For performance)
CREATE TABLE leaderboard_cache (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    score INTEGER,
    percentage_score DECIMAL(5, 2),
    time_spent_seconds INTEGER,
    rank INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, quiz_id)
);

-- Activity Logs (Audit trail - Enhanced)
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id INTEGER,
    description TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_quizzes_category ON quizzes(category_id);
CREATE INDEX idx_quizzes_published ON quizzes(is_published);
CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_quiz ON quiz_attempts(quiz_id);
CREATE INDEX idx_quiz_attempts_completed ON quiz_attempts(completed_at);
CREATE INDEX idx_answers_attempt ON answers(attempt_id);
CREATE INDEX idx_quiz_ratings_quiz ON quiz_ratings(quiz_id);
CREATE INDEX idx_quiz_ratings_user ON quiz_ratings(user_id);
CREATE INDEX idx_user_achievements_user ON user_achievements(user_id);
CREATE INDEX idx_leaderboard_quiz ON leaderboard_cache(quiz_id);
CREATE INDEX idx_leaderboard_user ON leaderboard_cache(user_id);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_time ON activity_logs(created_at);

-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Insert sample categories
INSERT INTO categories (name, description, icon, color, order_number) VALUES
('Programming', 'Learn coding languages and concepts', '💻', '#007BFF', 1),
('Web Development', 'HTML, CSS, JavaScript, and frameworks', '🌐', '#28A745', 2),
('Data Science', 'Python, ML, AI, and data analysis', '📊', '#FFC107', 3),
('DevOps', 'System administration and deployment', '🔧', '#E74C3C', 4),
('Databases', 'SQL, NoSQL, and database design', '🗄️', '#9B59B6', 5);

-- Insert sample admin (same as before)
INSERT INTO admins (username, email, password_hash) VALUES 
('admin', 'admin@typeform.local', '$2b$10$YJXEMw2DKWVfcqVqKIV7LOpDPVqIGXIjVG.eRp4VXZvLQj/yKMyLi');

-- Insert sample badges
INSERT INTO badges (name, description, badge_type, image_url, color, requirement_type, requirement_value, created_by) VALUES 
('Perfect Score', 'Achieved 100% on a quiz', 'achievement', '🏆', '#FFD700', 'score', 100, 1),
('Quick Learner', 'Completed quiz in half the time limit', 'achievement', '⚡', '#87CEEB', 'time', 50, 1),
('Persistent', 'Passed a quiz on third attempt', 'achievement', '💪', '#FF69B4', 'attempt', 3, 1),
('Master', 'Score 95%+ on 5 different quizzes', 'streak', '👑', '#FFA500', 'completion_count', 5, 1),
('Expert Badge', 'Completed Expert difficulty quiz', 'difficulty', '🎖️', '#C0C0C0', 'difficulty', 4, 1);

-- Insert sample updated quiz (with new fields)
INSERT INTO quizzes (title, description, instructions, category_id, difficulty_level, time_limit_minutes, is_published, created_by) VALUES 
('JavaScript Fundamentals', 'Test your JavaScript knowledge', 'Answer each question carefully. You cannot go back.', 1, 'easy', 10, true, 1),
('React Advanced Patterns', 'Master React hooks and patterns', 'Test your React expertise with advanced concepts.', 2, 'hard', 15, true, 1),
('SQL Query Optimization', 'Learn database performance', 'Write optimized queries and understand indexing.', 5, 'hard', 12, true, 1);

-- Insert sample questions with new fields
INSERT INTO questions (quiz_id, question_text, difficulty_level, hint, explanation, order_number, created_by) VALUES 
(1, 'What is the output of typeof undefined?', 'easy', 'typeof returns a string', 'typeof undefined returns the string "undefined"', 1, 1),
(1, 'Which method adds elements to the end of an array?', 'easy', 'It sounds like "sh-ow"', 'The push() method adds elements to the end of an array', 2, 1),
(2, 'What is the purpose of useCallback hook?', 'hard', 'It relates to memoization of functions', 'useCallback memoizes a function definition between renders', 1, 1),
(3, 'How do you create a composite index in SQL?', 'hard', 'Multiple columns in one index definition', 'CREATE INDEX idx_name ON table (col1, col2);', 1, 1);

-- Insert sample options
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(1, '"undefined"', true, 1),
(1, '"null"', false, 2),
(1, 'undefined', false, 3),
(1, 'NaN', false, 4),
(2, 'push()', true, 1),
(2, 'add()', false, 2),
(2, 'append()', false, 3),
(2, 'insert()', false, 4),
(3, 'To optimize React components', true, 1),
(3, 'To create a callback chain', false, 2),
(3, 'To handle async operations', false, 3),
(3, 'To manage component state', false, 4),
(4, 'CREATE INDEX idx_name ON table (col1, col2)', true, 1),
(4, 'CREATE MULTI_INDEX ON table (col1, col2)', false, 2),
(4, 'CREATE COMPOSITE ON table (col1, col2)', false, 3),
(4, 'ALTER TABLE ADD INDEX (col1, col2)', false, 4);
