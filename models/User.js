const pool = require('../config/database');

class User {
    // Create a new user
    static async create(email, username, passwordHash = null, isGuest = false, guestSessionId = null) {
        const result = await pool.query(
            `INSERT INTO users (email, username, password_hash, is_guest, guest_session_id) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [email, username, passwordHash, isGuest, guestSessionId]
        );
        return result.rows[0];
    }

    // Find user by email
    static async findByEmail(email) {
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );
        return result.rows[0] || null;
    }

    // Find user by username
    static async findByUsername(username) {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1',
            [username]
        );
        return result.rows[0] || null;
    }

    // Find user by ID
    static async findById(userId) {
        const result = await pool.query(
            'SELECT * FROM users WHERE id = $1',
            [userId]
        );
        return result.rows[0] || null;
    }

    // Get user profile with stats
    static async getUserWithProfile(userId) {
        const userResult = await pool.query(
            'SELECT u.*, up.* FROM users u LEFT JOIN user_profiles up ON u.id = up.user_id WHERE u.id = $1',
            [userId]
        );
        return userResult.rows[0] || null;
    }

    // Update user
    static async update(userId, data) {
        const { email, username, is_active } = data;
        const result = await pool.query(
            `UPDATE users SET email = COALESCE($1, email), 
                              username = COALESCE($2, username),
                              is_active = COALESCE($3, is_active),
                              updated_at = NOW()
             WHERE id = $4 RETURNING *`,
            [email, username, is_active, userId]
        );
        return result.rows[0];
    }

    // Get user's quiz history
    static async getQuizHistory(userId, limit = 20) {
        const result = await pool.query(
            `SELECT qa.*, q.title, q.difficulty_level, c.name as category
             FROM quiz_attempts qa
             JOIN quizzes q ON qa.quiz_id = q.id
             LEFT JOIN categories c ON q.category_id = c.id
             WHERE qa.user_id = $1 AND qa.completed_at IS NOT NULL
             ORDER BY qa.completed_at DESC
             LIMIT $2`,
            [userId, limit]
        );
        return result.rows;
    }

    // Get user statistics
    static async getUserStats(userId) {
        const result = await pool.query(
            `SELECT 
                COUNT(DISTINCT qa.id) as total_attempts,
                COUNT(DISTINCT qa.quiz_id) as quizzes_attempted,
                SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) as quizzes_passed,
                AVG(qa.percentage_score) as average_score,
                MAX(qa.percentage_score) as highest_score,
                SUM(qa.time_spent_seconds) as total_time_spent,
                COUNT(DISTINCT ua.badge_id) as total_badges
             FROM quiz_attempts qa
             LEFT JOIN user_achievements ua ON qa.user_id = ua.user_id
             WHERE qa.user_id = $1 AND qa.completed_at IS NOT NULL`,
            [userId]
        );
        return result.rows[0];
    }
}

module.exports = User;
