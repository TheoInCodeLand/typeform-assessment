const pool = require('../config/database');

class Rating {
    // Rate a quiz
    static async rateQuiz(quizId, userId, rating, reviewText = null) {
        const result = await pool.query(
            `INSERT INTO quiz_ratings (quiz_id, user_id, rating, review_text)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (quiz_id, user_id) 
             DO UPDATE SET rating = $3, review_text = $4, updated_at = NOW()
             RETURNING *`,
            [quizId, userId, rating, reviewText]
        );
        return result.rows[0];
    }

    // Get quiz ratings
    static async getQuizRatings(quizId) {
        const result = await pool.query(
            `SELECT qr.*, u.username FROM quiz_ratings qr
             JOIN users u ON qr.user_id = u.id
             WHERE qr.quiz_id = $1
             ORDER BY qr.created_at DESC`,
            [quizId]
        );
        return result.rows;
    }

    // Get quiz rating summary
    static async getQuizRatingSummary(quizId) {
        const result = await pool.query(
            `SELECT 
                COUNT(*) as total_ratings,
                AVG(rating) as average_rating,
                SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
                SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
                SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
                SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
                SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
             FROM quiz_ratings WHERE quiz_id = $1`,
            [quizId]
        );
        return result.rows[0];
    }

    // Rate question difficulty
    static async rateQuestionDifficulty(questionId, userId, difficultyRating, clarityRating) {
        const result = await pool.query(
            `INSERT INTO question_ratings (question_id, user_id, difficulty_rating, clarity_rating)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [questionId, userId, difficultyRating, clarityRating]
        );
        return result.rows[0];
    }
}

module.exports = Rating;
