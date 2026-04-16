-- Complete Typeform-like Quiz System Schema
-- Drop tables if they exist (cascade to handle dependencies)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS answers CASCADE;
DROP TABLE IF EXISTS quiz_attempts CASCADE;
DROP TABLE IF EXISTS options CASCADE;
DROP TABLE IF EXISTS questions CASCADE;
DROP TABLE IF EXISTS quizzes CASCADE;
DROP TABLE IF EXISTS badges CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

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

-- Badges table (Achievement system)
CREATE TABLE badges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(255) DEFAULT '/images/default-badge.png',
    color VARCHAR(20) DEFAULT '#FFD700',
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
    time_limit_minutes INTEGER DEFAULT 10,
    is_active BOOLEAN DEFAULT true,
    is_published BOOLEAN DEFAULT false,
    shuffle_options BOOLEAN DEFAULT false,
    show_correct_answer BOOLEAN DEFAULT false,
    passing_score INTEGER DEFAULT 100,
    created_by INTEGER REFERENCES admins(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions table (Quiz questions)
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) DEFAULT 'single-choice',
    order_number INTEGER NOT NULL,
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz attempts table (Tracks user progress and timing)
CREATE TABLE quiz_attempts (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id),
    session_id VARCHAR(255) NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    score INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    answers_given INTEGER DEFAULT 0,
    badge_earned BOOLEAN DEFAULT false,
    current_question_index INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0
);

-- Answers table (Individual question responses)
CREATE TABLE answers (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id),
    selected_option_id INTEGER REFERENCES options(id),
    is_correct BOOLEAN,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activity logs table (Audit trail for admin actions)
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES admins(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id INTEGER,
    description TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample admin (password: admin123 - bcrypt hashed)
INSERT INTO admins (username, email, password_hash) VALUES 
('admin', 'admin@typeform.local', '$2b$10$YJXEMw2DKWVfcqVqKIV7LOpDPVqIGXIjVG.eRp4VXZvLQj/yKMyLi');

-- Insert sample badges
INSERT INTO badges (name, description, color, created_by) VALUES 
('Quiz Master', 'Awarded for completing the quiz with all correct answers!', '#FFD700', 1),
('Quick Learner', 'Completed the quiz in less than half the time limit.', '#87CEEB', 1),
('Perfect Score', 'Achieved 100% on this quiz.', '#FF69B4', 1);

-- Insert sample quizzes
INSERT INTO quizzes (title, description, instructions, badge_id, time_limit_minutes, is_published, created_by) VALUES 
('JavaScript Fundamentals', 'Test your JavaScript knowledge', 'Answer each question carefully. You cannot go back to previous questions.', 1, 10, true, 1),
('HTML & CSS Basics', 'Learn the basics of web design', 'Complete all questions to earn your badge.', 2, 8, true, 1);

-- Insert sample questions for JavaScript quiz
INSERT INTO questions (quiz_id, question_text, question_type, order_number, created_by) VALUES 
(1, 'What is the output of typeof undefined?', 'single-choice', 1, 1),
(1, 'Which method adds elements to the end of an array?', 'single-choice', 2, 1),
(1, 'What does the === operator check?', 'single-choice', 3, 1);

-- Insert sample options for Question 1
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(1, '"undefined"', true, 1),
(1, '"null"', false, 2),
(1, 'undefined', false, 3),
(1, 'NaN', false, 4);

-- Insert sample options for Question 2
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(2, 'push()', true, 1),
(2, 'add()', false, 2),
(2, 'append()', false, 3),
(2, 'insert()', false, 4);

-- Insert sample options for Question 3
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(3, 'Both value and type', true, 1),
(3, 'Only value', false, 2),
(3, 'Only type', false, 3),
(3, 'Nothing, it is an error', false, 4);

-- Insert sample questions for HTML CSS quiz
INSERT INTO questions (quiz_id, question_text, question_type, order_number, created_by) VALUES 
(2, 'Which tag is used for the main heading in HTML?', 'single-choice', 1, 1),
(2, 'What does CSS stand for?', 'single-choice', 2, 1);

-- Insert sample options for Question 4
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(4, '<h1>', true, 1),
(4, '<heading>', false, 2),
(4, '<header>', false, 3),
(4, '<title>', false, 4);

-- Insert sample options for Question 5
INSERT INTO options (question_id, option_text, is_correct, order_number) VALUES 
(5, 'Cascading Style Sheets', true, 1),
(5, 'Computer Style System', false, 2),
(5, 'Creative Style Sheet', false, 3),
(5, 'Coded Style Syntax', false, 4);