const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Middleware to check quiz timer
const checkQuizTimer = async (req, res, next) => {
    if (!req.session.attemptId) {
        return res.redirect('/');
    }
    
    try {
        // Use EXTRACT to get elapsed seconds directly from PostgreSQL (handles timezones correctly)
        const result = await pool.query(
            `SELECT 
                started_at, 
                completed_at, 
                quiz_id,
                EXTRACT(EPOCH FROM (NOW() - started_at)) as elapsed_seconds
             FROM quiz_attempts WHERE id = $1`,
            [req.session.attemptId]
        );
        
        if (result.rows.length === 0) {
            req.session.destroy();
            return res.redirect('/');
        }
        
        const attempt = result.rows[0];
        
        // Check if already completed
        if (attempt.completed_at) {
            return res.redirect('/results');
        }
        
        const quizResult = await pool.query(
            'SELECT time_limit_minutes FROM quizzes WHERE id = $1',
            [attempt.quiz_id]
        );
        
        const timeLimit = quizResult.rows[0].time_limit_minutes;
        const timeLimitSeconds = timeLimit * 60;
        const elapsedSeconds = Math.floor(parseFloat(attempt.elapsed_seconds) || 0);
        
        // Calculate remaining time
        const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
        
        // Only redirect if time is actually up (0 seconds remaining)
        if (remainingSeconds <= 0) {
            await pool.query(
                'UPDATE quiz_attempts SET completed_at = NOW() WHERE id = $1',
                [req.session.attemptId]
            );
            return res.redirect('/time-expired');
        }
        
        // Add time remaining to request (in seconds)
        req.timeRemaining = remainingSeconds;
        next();
        
    } catch (error) {
        console.error('Timer check error:', error);
        next(error);
    }
};

module.exports = { checkQuizTimer };