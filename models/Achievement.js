const pool = require('../config/database');

class Achievement {
    // Get all badges
    static async getAllBadges() {
        const result = await pool.query(
            'SELECT * FROM badges ORDER BY created_at DESC'
        );
        return result.rows;
    }

    // Get badges by type
    static async getBadgesByType(badgeType) {
        const result = await pool.query(
            'SELECT * FROM badges WHERE badge_type = $1 ORDER BY created_at DESC',
            [badgeType]
        );
        return result.rows;
    }

    // Earn a badge
    static async earnBadge(userId, badgeId, achievementData = null) {
        try {
            const result = await pool.query(
                `INSERT INTO user_achievements (user_id, badge_id, achievement_data)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (user_id, badge_id) DO NOTHING
                 RETURNING *`,
                [userId, badgeId, achievementData ? JSON.stringify(achievementData) : null]
            );
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error earning badge:', error);
            return null;
        }
    }

    // Get user badges
    static async getUserBadges(userId) {
        const result = await pool.query(
            `SELECT b.*, ua.earned_at FROM user_achievements ua
             JOIN badges b ON ua.badge_id = b.id
             WHERE ua.user_id = $1
             ORDER BY ua.earned_at DESC`,
            [userId]
        );
        return result.rows;
    }

    // Get user badge count
    static async getUserBadgeCount(userId) {
        const result = await pool.query(
            'SELECT COUNT(*) as count FROM user_achievements WHERE user_id = $1',
            [userId]
        );
        return parseInt(result.rows[0].count) || 0;
    }

    // Check for achievable badges after quiz completion
    static async checkAndAwardBadges(userId, quizAttempt) {
        const badgesToCheck = [];

        // Perfect score badge
        if (quizAttempt.percentage_score === 100) {
            badgesToCheck.push(
                this.earnBadge(userId, 1, { score: 100, quizId: quizAttempt.quiz_id })
            );
        }

        // Expert difficulty badge
        if (quizAttempt.difficulty_encountered === 'expert' && quizAttempt.percentage_score >= 80) {
            badgesToCheck.push(
                this.earnBadge(userId, 5, { quizId: quizAttempt.quiz_id })
            );
        }

        // Persistent badge (passing on 3rd attempt)
        if (quizAttempt.attempt_number === 3 && quizAttempt.passed) {
            badgesToCheck.push(
                this.earnBadge(userId, 3, { quizId: quizAttempt.quiz_id })
            );
        }

        return Promise.all(badgesToCheck);
    }

    // Get leaderboard for a quiz
    static async getQuizLeaderboard(quizId, limit = 10) {
        const result = await pool.query(
            `SELECT 
                u.username, u.email,
                qa.percentage_score, qa.score, qa.time_spent_seconds,
                ROW_NUMBER() OVER (ORDER BY qa.percentage_score DESC, qa.time_spent_seconds ASC) as rank
             FROM quiz_attempts qa
             JOIN users u ON qa.user_id = u.id
             WHERE qa.quiz_id = $1 AND qa.completed_at IS NOT NULL
             ORDER BY qa.percentage_score DESC, qa.time_spent_seconds ASC
             LIMIT $2`,
            [quizId, limit]
        );
        return result.rows;
    }

    // Get global leaderboard
    static async getGlobalLeaderboard(limit = 20) {
        const result = await pool.query(
            `SELECT 
                u.username, u.email, up.total_score, up.average_score,
                COUNT(DISTINCT qa.quiz_id) as quizzes_completed,
                COUNT(DISTINCT ua.badge_id) as badges_earned,
                ROW_NUMBER() OVER (ORDER BY up.total_score DESC, up.average_score DESC) as rank
             FROM users u
             LEFT JOIN user_profiles up ON u.id = up.user_id
             LEFT JOIN quiz_attempts qa ON u.id = qa.user_id AND qa.completed_at IS NOT NULL
             LEFT JOIN user_achievements ua ON u.id = ua.user_id
             WHERE u.is_guest = false
             GROUP BY u.id, up.total_score, up.average_score
             ORDER BY up.total_score DESC, up.average_score DESC
             LIMIT $1`,
            [limit]
        );
        return result.rows;
    }
}

module.exports = Achievement;
