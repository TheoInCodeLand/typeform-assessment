const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get quiz progress
router.get('/progress/:attemptId', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT current_question_index, score FROM quiz_attempts WHERE id = $1',
            [req.params.attemptId]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;