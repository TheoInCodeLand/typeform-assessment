const pool = require('../config/database');

class UserProfile {
    // Create user profile
    static async create(userId) {
        const result = await pool.query(
            `INSERT INTO user_profiles (user_id) VALUES ($1) RETURNING *`,
            [userId]
        );
        return result.rows[0];
    }

    // Get profile by user ID
    static async getByUserId(userId) {
        const result = await pool.query(
            'SELECT * FROM user_profiles WHERE user_id = $1',
            [userId]
        );
        return result.rows[0] || null;
    }

    // Update profile
    static async update(userId, data) {
        const { fullName, bio, avatarUrl, preferredDifficulty } = data;
        const result = await pool.query(
            `UPDATE user_profiles 
             SET full_name = COALESCE($1, full_name),
                 bio = COALESCE($2, bio),
                 avatar_url = COALESCE($3, avatar_url),
                 preferred_difficulty = COALESCE($4, preferred_difficulty),
                 updated_at = NOW()
             WHERE user_id = $5
             RETURNING *`,
            [fullName, bio, avatarUrl, preferredDifficulty, userId]
        );
        return result.rows[0];
    }

    // Update stats after quiz completion
    static async updateAfterQuizCompletion(userId, score, totalQuestions) {
        const result = await pool.query(
            `UPDATE user_profiles 
             SET total_quizzes_taken = total_quizzes_taken + 1,
                 total_correct_answers = total_correct_answers + $2,
                 total_score = total_score + $3,
                 average_score = (total_score + $3) / (total_quizzes_taken + 1),
                 updated_at = NOW()
             WHERE user_id = $1
             RETURNING *`,
            [userId, Math.round(score), totalQuestions]
        );
        return result.rows[0];
    }
}

module.exports = UserProfile;
