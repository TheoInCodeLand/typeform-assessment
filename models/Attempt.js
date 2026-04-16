const pool = require('../config/database');

class Attempt {
    // Start new attempt
    static async start(quizId, sessionId) {
        const result = await pool.query(
            `INSERT INTO quiz_attempts (quiz_id, session_id, started_at) 
             VALUES ($1, $2, NOW()) RETURNING *`,
            [quizId, sessionId]
        );
        return result.rows[0];
    }

    // Get attempt by ID
    static async getById(attemptId) {
        const result = await pool.query(
            'SELECT * FROM quiz_attempts WHERE id = $1',
            [attemptId]
        );
        return result.rows[0];
    }

    // Record answer
    static async recordAnswer(attemptId, questionId, optionId, isCorrect) {
        // Insert answer into answers table
        await pool.query(
            `INSERT INTO answers (attempt_id, question_id, selected_option_id, is_correct) 
             VALUES ($1, $2, $3, $4)`,
            [attemptId, questionId, optionId, isCorrect]
        );

        // Update attempt - increment question index and count answers
        await pool.query(
            `UPDATE quiz_attempts 
             SET current_question_index = current_question_index + 1,
                 answers_given = (SELECT COUNT(*) FROM answers WHERE attempt_id = $1)
             WHERE id = $1`,
            [attemptId]
        );

        return true;
    }

    // Complete attempt and calculate score
    static async complete(attemptId) {
        const result = await pool.query(
            `UPDATE quiz_attempts 
             SET completed_at = NOW(),
                 score = (SELECT COUNT(*) FROM answers WHERE attempt_id = $1 AND is_correct = true),
                 total_questions = (SELECT COUNT(*) FROM answers WHERE attempt_id = $1),
                 badge_earned = (
                     SELECT CASE 
                         WHEN COUNT(*) FILTER (WHERE is_correct = true) = COUNT(*) 
                         THEN true ELSE false 
                     END 
                     FROM answers WHERE attempt_id = $1
                 )
             WHERE id = $1
             RETURNING *`,
            [attemptId]
        );
        return result.rows[0];
    }

    // Get attempt with answers
    static async getWithAnswers(attemptId) {
        const attempt = await this.getById(attemptId);
        if (!attempt) return null;

        const answersResult = await pool.query(
            `SELECT a.*, q.question_text, o.option_text as selected_answer
             FROM answers a
             JOIN questions q ON a.question_id = q.id
             JOIN options o ON a.selected_option_id = o.id
             WHERE a.attempt_id = $1`,
            [attemptId]
        );

        attempt.detailedAnswers = answersResult.rows;
        return attempt;
    }
}

module.exports = Attempt;