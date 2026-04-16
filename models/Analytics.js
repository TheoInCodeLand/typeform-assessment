const pool = require('../config/database');

class Analytics {
    // Get quiz performance analytics
    static async getQuizAnalytics(quizId) {
        const result = await pool.query(
            `SELECT 
                q.id, q.title, q.difficulty_level,
                COUNT(qa.id) as total_attempts,
                SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) as passed_attempts,
                AVG(qa.percentage_score) as average_score,
                AVG(qa.time_spent_seconds) as average_time,
                MIN(qa.percentage_score) as min_score,
                MAX(qa.percentage_score) as max_score,
                ROUND(100.0 * SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) / NULLIF(COUNT(qa.id), 0), 2) as pass_rate
             FROM quizzes q
             LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.completed_at IS NOT NULL
             WHERE q.id = $1
             GROUP BY q.id, q.title, q.difficulty_level`,
            [quizId]
        );
        return result.rows[0];
    }

    // Get question performance
    static async getQuestionAnalytics(questionId) {
        const result = await pool.query(
            `SELECT 
                q.id, q.question_text, q.difficulty_level,
                COUNT(DISTINCT a.attempt_id) as times_answered,
                SUM(CASE WHEN a.is_correct = true THEN 1 ELSE 0 END) as times_correct,
                ROUND(100.0 * SUM(CASE WHEN a.is_correct = true THEN 1 ELSE 0 END) / NULLIF(COUNT(DISTINCT a.attempt_id), 0), 2) as correct_percentage,
                SUM(CASE WHEN a.hint_used = true THEN 1 ELSE 0 END) as times_hint_used
             FROM questions q
             LEFT JOIN answers a ON q.id = a.question_id
             WHERE q.id = $1
             GROUP BY q.id, q.question_text, q.difficulty_level`,
            [questionId]
        );
        return result.rows[0];
    }

    // Get user performance analytics
    static async getUserAnalytics(userId) {
        const result = await pool.query(
            `SELECT 
                u.id, u.username,
                COUNT(DISTINCT qa.id) as total_attempts,
                COUNT(DISTINCT qa.quiz_id) as unique_quizzes,
                SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) as passed,
                AVG(qa.percentage_score) as average_score,
                SUM(qa.time_spent_seconds) as total_time_spent,
                AVG(qa.percentage_score) as average_percentage,
                COUNT(DISTINCT CASE WHEN qa.attempt_number = 1 THEN qa.id END) as first_attempts,
                COUNT(DISTINCT CASE WHEN qa.attempt_number > 1 THEN qa.id END) as retakes
             FROM users u
             LEFT JOIN quiz_attempts qa ON u.id = qa.user_id AND qa.completed_at IS NOT NULL
             WHERE u.id = $1
             GROUP BY u.id, u.username`,
            [userId]
        );
        return result.rows[0];
    }

    // Get category performance
    static async getCategoryAnalytics(categoryId) {
        const result = await pool.query(
            `SELECT 
                c.id, c.name,
                COUNT(DISTINCT q.id) as total_quizzes,
                COUNT(DISTINCT qa.id) as total_attempts,
                AVG(qa.percentage_score) as average_score,
                SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) as passed_attempts
             FROM categories c
             LEFT JOIN quizzes q ON c.id = q.category_id
             LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.completed_at IS NOT NULL
             WHERE c.id = $1
             GROUP BY c.id, c.name`,
            [categoryId]
        );
        return result.rows[0];
    }

    // Get trending quizzes (most attempts in last 7 days)
    static async getTrendingQuizzes(limit = 10) {
        const result = await pool.query(
            `SELECT 
                q.id, q.title, q.difficulty_level, c.name as category,
                COUNT(qa.id) as recent_attempts,
                AVG(qa.percentage_score) as average_score
             FROM quizzes q
             LEFT JOIN categories c ON q.category_id = c.id
             LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.completed_at > NOW() - INTERVAL '7 days'
             WHERE q.is_published = true
             GROUP BY q.id, q.title, q.difficulty_level, c.name
             ORDER BY recent_attempts DESC
             LIMIT $1`,
            [limit]
        );
        return result.rows;
    }

    // Get top performing users
    static async getTopPerformers(limit = 10) {
        const result = await pool.query(
            `SELECT 
                u.username, u.email,
                COUNT(DISTINCT qa.id) as total_attempts,
                AVG(qa.percentage_score) as average_score,
                SUM(CASE WHEN qa.passed = true THEN 1 ELSE 0 END) as passed,
                COUNT(DISTINCT ua.badge_id) as badges_earned
             FROM users u
             LEFT JOIN quiz_attempts qa ON u.id = qa.user_id AND qa.completed_at IS NOT NULL
             LEFT JOIN user_achievements ua ON u.id = ua.user_id
             WHERE u.is_guest = false
             GROUP BY u.id, u.username, u.email
             HAVING COUNT(DISTINCT qa.id) > 0
             ORDER BY average_score DESC
             LIMIT $1`,
            [limit]
        );
        return result.rows;
    }

    // Get platform statistics
    static async getPlatformStats() {
        const result = await pool.query(
            `SELECT 
                (SELECT COUNT(*) FROM users WHERE is_guest = false) as total_users,
                (SELECT COUNT(*) FROM quizzes WHERE is_published = true) as published_quizzes,
                (SELECT COUNT(*) FROM quiz_attempts) as total_attempts,
                (SELECT COUNT(DISTINCT quiz_id) FROM quiz_attempts) as quizzes_attempted,
                ROUND((SELECT AVG(percentage_score) FROM quiz_attempts WHERE completed_at IS NOT NULL)::numeric, 2) as platform_average_score,
                (SELECT COUNT(*) FROM user_achievements) as total_badges_earned,
                (SELECT COUNT(DISTINCT category_id) FROM quizzes WHERE is_published = true) as total_categories
            `
        );
        return result.rows[0];
    }
}

module.exports = Analytics;
