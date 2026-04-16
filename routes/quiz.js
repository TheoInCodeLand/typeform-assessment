const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const { checkQuizTimer } = require('../middleware/quizTimer');


// router.get('/', async (req, res) => {
//     try {
//         const quizzes = await Quiz.getAll();
//         res.render('index', { quizzes });
//     } catch (error) {
//         console.error(error);
//         res.render('error', { message: 'Failed to load quizzes' });
//     }
// });

// Landing page - complete with functionality
router.get('/', async (req, res) => {
    try {
        // Get search and sort parameters
        const searchQuery = req.query.search || '';
        const sortBy = req.query.sort || 'newest';

        // Get all quizzes
        const allQuizzes = await Quiz.getAllWithCounts();

        // Filter quizzes based on search query
        let filteredQuizzes = allQuizzes.filter(quiz => {
            if (!searchQuery) return true;
            return (
                quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (quiz.description && quiz.description.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        });

        // Sort quizzes based on sortBy parameter
        if (sortBy === 'popular') {
            filteredQuizzes.sort((a, b) => (b.attempt_count || 0) - (a.attempt_count || 0));
        } else if (sortBy === 'highestScore') {
            filteredQuizzes.sort((a, b) => {
                const avgB = b.average_rating || 0;
                const avgA = a.average_rating || 0;
                return avgB - avgA;
            });
        } else {
            // newest (default)
            filteredQuizzes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }

        // Calculate statistics
        let totalQuestions = 0;
        let totalAttempts = 0;
        let totalScores = 0;
        let scoreCount = 0;

        // Use raw database queries for stats (inline operations)
        const pool = require('../config/database');

        // Get total questions across all published quizzes
        const questionsResult = await pool.query(
            'SELECT COUNT(*) as count FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE is_published = true)'
        );
        totalQuestions = parseInt(questionsResult.rows[0].count) || 0;

        // Get total quiz attempts
        const attemptsResult = await pool.query(
            'SELECT COUNT(*) as count FROM quiz_attempts'
        );
        totalAttempts = parseInt(attemptsResult.rows[0].count) || 0;

        // Get average score across all completed attempts
        const avgScoreResult = await pool.query(
            'SELECT AVG(CAST(score as FLOAT) / NULLIF(total_questions, 0) * 100) as avg_score FROM quiz_attempts WHERE completed_at IS NOT NULL'
        );
        const averageScore = parseFloat(avgScoreResult.rows[0].avg_score) || 0;

        // Render landing page with all data
        res.render('landing', {
            filteredQuizzes: filteredQuizzes,
            totalQuizzes: allQuizzes.length,
            totalQuestions: totalQuestions,
            totalAttempts: totalAttempts,
            averageScore: averageScore,
            searchQuery: searchQuery,
            sortBy: sortBy
        });
    } catch (error) {
        console.error('Landing page error:', error);
        res.render('error', { message: 'Failed to load landing page' });
    }
});

// Landing page - show available quizzes
router.get('/quizes', async (req, res) => {
    try {
        const quizzes = await Quiz.getAll();
        res.render('index', { quizzes });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load quizzes' });
    }
});

// Start quiz
router.post('/start/:quizId', async (req, res) => {
    try {
        const quizId = req.params.quizId;
        
        // Check if already has active attempt
        if (req.session.attemptId) {
            const existingAttempt = await Attempt.getById(req.session.attemptId);
            if (existingAttempt && !existingAttempt.completed_at) {
                return res.redirect('/quiz');
            }
        }

        // Create new attempt
        const attempt = await Attempt.start(quizId, req.sessionID);
        req.session.attemptId = attempt.id;
        req.session.quizId = quizId;
        req.session.currentQuestion = 0;

        res.redirect('/quiz');
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to start quiz' });
    }
});

// Show current question
router.get('/quiz', checkQuizTimer, async (req, res) => {
    try {
        const attempt = await Attempt.getById(req.session.attemptId);
        const quiz = await Quiz.getWithQuestions(attempt.quiz_id);
        
        // Check if quiz is complete
        if (attempt.current_question_index >= quiz.questions.length) {
            const completedAttempt = await Attempt.complete(req.session.attemptId);
            return res.redirect('/results');
        }

        const currentQuestion = quiz.questions[attempt.current_question_index];
        const progress = {
            current: attempt.current_question_index + 1,
            total: quiz.questions.length,
            percentage: Math.round(((attempt.current_question_index) / quiz.questions.length) * 100)
        };

        res.render('quiz', {
            question: currentQuestion,
            quiz: quiz,
            progress: progress,
            timeRemaining: req.timeRemaining
        });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load question' });
    }
});

// Submit answer
router.post('/answer', checkQuizTimer, async (req, res) => {
    try {
        const { questionId, optionId } = req.body;
        const attempt = await Attempt.getById(req.session.attemptId);
        const quiz = await Quiz.getWithQuestions(attempt.quiz_id);
        
        // Find if answer is correct
        const question = quiz.questions.find(q => q.id == questionId);
        const selectedOption = question.options.find(o => o.id == optionId);
        const isCorrect = selectedOption.is_correct;

        // Record answer
        await Attempt.recordAnswer(req.session.attemptId, questionId, optionId, isCorrect);

        // Check if last question
        if (attempt.current_question_index + 1 >= quiz.questions.length) {
            await Attempt.complete(req.session.attemptId);
            return res.json({ complete: true, correct: isCorrect });
        }

        res.json({ complete: false, correct: isCorrect });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to submit answer' });
    }
});

// Results page
router.get('/results', async (req, res) => {
    try {
        if (!req.session.attemptId) {
            return res.redirect('/');
        }

        const attempt = await Attempt.getWithAnswers(req.session.attemptId);
        const quiz = await Quiz.getWithQuestions(attempt.quiz_id);

        res.render('results', {
            attempt: attempt,
            quiz: quiz,
            badge: attempt.badge_earned ? {
                name: quiz.badge_name,
                description: quiz.badge_description,
                image: quiz.image_url
            } : null
        });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load results' });
    }
});

// Time expired page
router.get('/time-expired', (req, res) => {
    res.render('time-expired');
});

// Quit session
router.get('/quit-session', (req, res) => {
    if (req.session.attemptId) {
        // Mark attempt as abandoned (don't save results)
        req.session.destroy((err) => {
            if (err) console.error('Session destroy error:', err);
        });
    }
    res.redirect('/');
});

module.exports = router;