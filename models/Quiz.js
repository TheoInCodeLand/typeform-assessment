const pool = require('../config/database');

class Quiz {
    // Get all quizzes (admin view - includes inactive)
    static async getAllAdmin() {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, c.name as category_name 
             FROM quizzes q 
             LEFT JOIN badges b ON q.badge_id = b.id 
             LEFT JOIN categories c ON q.category_id = c.id
             ORDER BY q.created_at DESC`
        );
        return result.rows;
    }

    // Get all active quizzes (user view)
    static async getAll() {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, c.name as category_name,
                    AVG(qr.rating) as average_rating, COUNT(DISTINCT qr.id) as rating_count
             FROM quizzes q 
             LEFT JOIN badges b ON q.badge_id = b.id 
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN quiz_ratings qr ON q.id = qr.quiz_id
             WHERE q.is_published = true AND q.is_active = true 
             GROUP BY q.id, b.name, c.name
             ORDER BY q.created_at DESC`
        );
        return result.rows;
    }

    // Get single quiz by ID
    static async getById(quizId) {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, b.description as badge_description, b.image_url,
                    c.name as category_name, c.icon as category_icon,
                    AVG(qr.rating) as average_rating, COUNT(DISTINCT qr.id) as rating_count
             FROM quizzes q 
             LEFT JOIN badges b ON q.badge_id = b.id 
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN quiz_ratings qr ON q.id = qr.quiz_id
             WHERE q.id = $1
             GROUP BY q.id, b.name, b.description, b.image_url, c.name, c.icon`,
            [quizId]
        );
        return result.rows[0] || null;
    }

    // Get quiz with all questions and options
    static async getWithQuestions(quizId) {
        const quizResult = await pool.query(
            `SELECT q.*, b.name as badge_name, b.description as badge_description, b.image_url,
                    c.name as category_name
             FROM quizzes q 
             LEFT JOIN badges b ON q.badge_id = b.id 
             LEFT JOIN categories c ON q.category_id = c.id
             WHERE q.id = $1`,
            [quizId]
        );
        
        if (quizResult.rows.length === 0) return null;
        
        const quiz = quizResult.rows[0];
        
        // Get questions with options, hints, and explanations
        const questionsResult = await pool.query(
            `SELECT q.*, 
                json_agg(
                    json_build_object(
                        'id', o.id,
                        'option_text', o.option_text,
                        'is_correct', o.is_correct,
                        'order_number', o.order_number
                    ) ORDER BY o.order_number
                ) as options
             FROM questions q
             LEFT JOIN options o ON q.id = o.question_id
             WHERE q.quiz_id = $1
             GROUP BY q.id
             ORDER BY q.order_number`,
            [quizId]
        );
        
        quiz.questions = questionsResult.rows;
        return quiz;
    }

    // Create new quiz
    static async create({ title, description, instructions, badgeId, categoryId, difficultyLevel, timeLimit, createdBy }) {
        const result = await pool.query(
            `INSERT INTO quizzes (title, description, instructions, badge_id, category_id, difficulty_level, time_limit_minutes, created_by) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [title, description, instructions, badgeId, categoryId, difficultyLevel || 'medium', timeLimit, createdBy]
        );
        return result.rows[0];
    }

    // Update quiz
    static async update(quizId, { title, description, instructions, badgeId, categoryId, difficultyLevel, timeLimit, isPublished, isActive }) {
        const result = await pool.query(
            `UPDATE quizzes 
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 instructions = COALESCE($3, instructions),
                 badge_id = COALESCE($4, badge_id),
                 category_id = COALESCE($5, category_id),
                 difficulty_level = COALESCE($6, difficulty_level),
                 time_limit_minutes = COALESCE($7, time_limit_minutes),
                 is_published = COALESCE($8, is_published),
                 is_active = COALESCE($9, is_active),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $10 RETURNING *`,
            [title, description, instructions, badgeId, categoryId, difficultyLevel, timeLimit, isPublished, isActive, quizId]
        );
        return result.rows[0];
    }

    // Delete quiz
    static async delete(quizId) {
        await pool.query('DELETE FROM quizzes WHERE id = $1', [quizId]);
    }

    // Get single question
    static async getQuestion(questionId) {
        const result = await pool.query(
            'SELECT * FROM questions WHERE id = $1',
            [questionId]
        );
        return result.rows[0] || null;
    }

    // Get question with options
    static async getQuestionWithOptions(questionId) {
        const questionResult = await pool.query(
            'SELECT * FROM questions WHERE id = $1',
            [questionId]
        );
        
        if (questionResult.rows.length === 0) return null;
        
        const question = questionResult.rows[0];
        
        const optionsResult = await pool.query(
            'SELECT * FROM options WHERE question_id = $1 ORDER BY order_number',
            [questionId]
        );
        
        question.options = optionsResult.rows;
        return question;
    }

    // Add question to quiz
    static async addQuestion(quizId, questionText, orderNumber, createdBy, hint = null, explanation = null, difficultyLevel = 'medium') {
        const result = await pool.query(
            `INSERT INTO questions (quiz_id, question_text, order_number, created_by, hint, explanation, difficulty_level) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [quizId, questionText, orderNumber, createdBy, hint, explanation, difficultyLevel]
        );
        return result.rows[0];
    }

    // Update question
    static async updateQuestion(questionId, { questionText, orderNumber, hint, explanation, difficultyLevel }) {
        const result = await pool.query(
            `UPDATE questions 
             SET question_text = COALESCE($1, question_text),
                 order_number = COALESCE($2, order_number),
                 hint = COALESCE($3, hint),
                 explanation = COALESCE($4, explanation),
                 difficulty_level = COALESCE($5, difficulty_level),
                 updated_at = CURRENT_TIMESTAMP 
             WHERE id = $6 RETURNING *`,
            [questionText, orderNumber, hint, explanation, difficultyLevel, questionId]
        );
        return result.rows[0];
    }

    // Delete question
    static async deleteQuestion(questionId) {
        await pool.query('DELETE FROM questions WHERE id = $1', [questionId]);
    }

    // Add option to question
    static async addOption(questionId, optionText, isCorrect, orderNumber) {
        const result = await pool.query(
            `INSERT INTO options (question_id, option_text, is_correct, order_number) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [questionId, optionText, isCorrect, orderNumber]
        );
        return result.rows[0];
    }

    // Update option
    static async updateOption(optionId, { optionText, isCorrect, orderNumber }) {
        const result = await pool.query(
            `UPDATE options SET option_text = $1, is_correct = $2, order_number = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *`,
            [optionText, isCorrect, orderNumber, optionId]
        );
        return result.rows[0];
    }

    // Delete option
    static async deleteOption(optionId) {
        await pool.query('DELETE FROM options WHERE id = $1', [optionId]);
    }

    // Get all quizzes (for admin list - with question count)
    static async getAllWithCounts() {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, c.name as category_name,
                    COUNT(DISTINCT qu.id) as question_count,
                    COUNT(DISTINCT qa.id) as attempt_count,
                    AVG(qr.rating) as average_rating,
                    ROUND(100.0 * SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) / NULLIF(COUNT(DISTINCT qa.id), 0), 2) as pass_rate
             FROM quizzes q
             LEFT JOIN badges b ON q.badge_id = b.id
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN questions qu ON q.id = qu.quiz_id
             LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.completed_at IS NOT NULL
             LEFT JOIN quiz_ratings qr ON q.id = qr.quiz_id
             GROUP BY q.id, b.name, c.name
             ORDER BY q.created_at DESC`
        );
        return result.rows;
    }

    // Get quizzes by category
    static async getByCategory(categoryId) {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, c.name as category_name,
                    COUNT(DISTINCT qu.id) as question_count,
                    AVG(qr.rating) as average_rating
             FROM quizzes q
             LEFT JOIN badges b ON q.badge_id = b.id
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN questions qu ON q.id = qu.quiz_id
             LEFT JOIN quiz_ratings qr ON q.id = qr.quiz_id
             WHERE q.category_id = $1 AND q.is_published = true AND q.is_active = true
             GROUP BY q.id, b.name, c.name
             ORDER BY q.created_at DESC`,
            [categoryId]
        );
        return result.rows;
    }

    // Get quizzes by difficulty level
    static async getByDifficulty(difficultyLevel) {
        const result = await pool.query(
            `SELECT q.*, b.name as badge_name, c.name as category_name,
                    COUNT(DISTINCT qu.id) as question_count,
                    AVG(qr.rating) as average_rating
             FROM quizzes q
             LEFT JOIN badges b ON q.badge_id = b.id
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN questions qu ON q.id = qu.quiz_id
             LEFT JOIN quiz_ratings qr ON q.id = qr.quiz_id
             WHERE q.difficulty_level = $1 AND q.is_published = true AND q.is_active = true
             GROUP BY q.id, b.name, c.name
             ORDER BY q.created_at DESC`,
            [difficultyLevel]
        );
        return result.rows;
    }
}

module.exports = Quiz;