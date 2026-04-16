const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Admin = require('../models/Admin');
const bcrypt = require('bcrypt');
const pool = require('../config/database');

// Secure admin authentication middleware
const adminAuth = (req, res, next) => {
    if (req.session && req.session.adminId) {
        return next();
    }
    res.redirect('/admin/login');
};

// ==================== AUTHENTICATION ROUTES ====================

// Admin login GET
router.get('/login', (req, res) => {
    if (req.session && req.session.adminId) {
        return res.redirect('/admin');
    }
    res.render('admin/login', { error: null });
});

// Admin login POST
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await Admin.findByUsername(username);
        if (!admin) {
            return res.render('admin/login', { error: 'Invalid username or password' });
        }
        const match = await bcrypt.compare(password, admin.password_hash);
        if (!match) {
            return res.render('admin/login', { error: 'Invalid username or password' });
        }
        req.session.adminId = admin.id;
        res.redirect('/admin');
    } catch (error) {
        console.error(error);
        res.render('admin/login', { error: 'Login failed. Please try again.' });
    }
});

// Admin logout
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        res.redirect('/admin/login');
    });
});

// ==================== DASHBOARD ====================

// Admin dashboard
router.get('/', adminAuth, async (req, res) => {
    try {
        const quizzes = await Quiz.getAllWithCounts();
        const totalAttempts = await pool.query('SELECT COUNT(*) as total FROM quiz_attempts');
        
        res.render('admin/dashboard', {
            quizzes,
            totalAttempts: totalAttempts.rows[0].total,
            adminId: req.session.adminId
        });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load admin dashboard' });
    }
});

// ==================== QUIZ CRUD ====================

// Create quiz form
router.get('/create-quiz', adminAuth, async (req, res) => {
    try {
        const badges = await pool.query('SELECT * FROM badges ORDER BY name');
        res.render('admin/create-quiz', { badges: badges.rows });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load create quiz form' });
    }
});

// Create quiz POST
router.post('/create-quiz', adminAuth, async (req, res) => {
    try {
        const { title, description, instructions, badgeId, timeLimit } = req.body;
        const quiz = await Quiz.create({
            title,
            description,
            instructions,
            badgeId: badgeId || null,
            timeLimit: parseInt(timeLimit) || 10,
            createdBy: req.session.adminId
        });
        res.redirect(`/admin/edit-quiz/${quiz.id}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to create quiz' });
    }
});

// Edit quiz form
router.get('/edit-quiz/:quizId', adminAuth, async (req, res) => {
    try {
        const quiz = await Quiz.getById(req.params.quizId);
        const badges = await pool.query('SELECT * FROM badges ORDER BY name');
        
        if (!quiz) {
            return res.render('error', { message: 'Quiz not found' });
        }
        
        res.render('admin/edit-quiz', {
            quiz,
            badges: badges.rows
        });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load quiz' });
    }
});

// Update quiz POST
router.post('/edit-quiz/:quizId', adminAuth, async (req, res) => {
    try {
        const { title, description, instructions, badgeId, timeLimit, isPublished, isActive } = req.body;
        await Quiz.update(req.params.quizId, {
            title,
            description,
            instructions,
            badgeId: badgeId || null,
            timeLimit: parseInt(timeLimit) || 10,
            isPublished: isPublished === 'on',
            isActive: isActive === 'on'
        });
        res.redirect(`/admin/quiz-questions/${req.params.quizId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to update quiz' });
    }
});

// Delete quiz
router.post('/delete-quiz/:quizId', adminAuth, async (req, res) => {
    try {
        await Quiz.delete(req.params.quizId);
        res.redirect('/admin');
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to delete quiz' });
    }
});

// ==================== QUESTION CRUD ====================

// List questions for a quiz
router.get('/quiz-questions/:quizId', adminAuth, async (req, res) => {
    try {
        const quiz = await Quiz.getWithQuestions(req.params.quizId);
        
        if (!quiz) {
            return res.render('error', { message: 'Quiz not found' });
        }
        
        res.render('admin/quiz-questions', { quiz });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load questions' });
    }
});

// Create question form
router.get('/create-question/:quizId', adminAuth, async (req, res) => {
    try {
        const quiz = await Quiz.getById(req.params.quizId);
        
        if (!quiz) {
            return res.render('error', { message: 'Quiz not found' });
        }
        
        res.render('admin/create-question', { quiz });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load form' });
    }
});

// Create question POST
router.post('/create-question/:quizId', adminAuth, async (req, res) => {
    try {
        const { questionText, orderNumber, hint, explanation, difficultyLevel } = req.body;
        await Quiz.addQuestion(
            req.params.quizId,
            questionText,
            parseInt(orderNumber) || 1,
            req.session.adminId,
            hint || null,
            explanation || null,
            difficultyLevel || 'medium'
        );
        res.redirect(`/admin/quiz-questions/${req.params.quizId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to create question' });
    }
});

// Edit question form
router.get('/edit-question/:questionId', adminAuth, async (req, res) => {
    try {
        const question = await Quiz.getQuestionWithOptions(req.params.questionId);
        
        if (!question) {
            return res.render('error', { message: 'Question not found' });
        }
        
        res.render('admin/edit-question', { question });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load question' });
    }
});

// Update question POST
router.post('/edit-question/:questionId', adminAuth, async (req, res) => {
    try {
        const { questionText, orderNumber } = req.body;
        const question = await Quiz.getQuestion(req.params.questionId);
        
        await Quiz.updateQuestion(req.params.questionId, {
            questionText,
            orderNumber: parseInt(orderNumber) || 1
        });
        
        res.redirect(`/admin/quiz-questions/${question.quiz_id}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to update question' });
    }
});

// Delete question
router.post('/delete-question/:questionId', adminAuth, async (req, res) => {
    try {
        const question = await Quiz.getQuestion(req.params.questionId);
        const quizId = question.quiz_id;
        
        await Quiz.deleteQuestion(req.params.questionId);
        res.redirect(`/admin/quiz-questions/${quizId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to delete question' });
    }
});

// ==================== OPTION CRUD ====================

// Create option form
router.get('/create-option/:questionId', adminAuth, async (req, res) => {
    try {
        const question = await Quiz.getQuestionWithOptions(req.params.questionId);
        
        if (!question) {
            return res.render('error', { message: 'Question not found' });
        }
        
        res.render('admin/create-option', { question });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load form' });
    }
});

// Create option POST
router.post('/create-option/:questionId', adminAuth, async (req, res) => {
    try {
        const { optionText, isCorrect, orderNumber } = req.body;
        const question = await Quiz.getQuestion(req.params.questionId);
        
        await Quiz.addOption(
            req.params.questionId,
            optionText,
            isCorrect === 'on',
            parseInt(orderNumber) || 1
        );
        
        res.redirect(`/admin/edit-question/${req.params.questionId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to create option' });
    }
});

// Edit option form
router.get('/edit-option/:optionId', adminAuth, async (req, res) => {
    try {
        const option = await pool.query('SELECT o.*, q.id as question_id FROM options o JOIN questions q ON o.question_id = q.id WHERE o.id = $1', [req.params.optionId]);
        
        if (option.rows.length === 0) {
            return res.render('error', { message: 'Option not found' });
        }
        
        res.render('admin/edit-option', { option: option.rows[0] });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to load option' });
    }
});

// Update option POST
router.post('/edit-option/:optionId', adminAuth, async (req, res) => {
    try {
        const { optionText, isCorrect, orderNumber } = req.body;
        const option = await pool.query('SELECT o.*, q.id as question_id FROM options o JOIN questions q ON o.question_id = q.id WHERE o.id = $1', [req.params.optionId]);
        
        const questionId = option.rows[0].question_id;
        
        await Quiz.updateOption(req.params.optionId, {
            optionText,
            isCorrect: isCorrect === 'on',
            orderNumber: parseInt(orderNumber) || 1
        });
        
        res.redirect(`/admin/edit-question/${questionId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to update option' });
    }
});

// Delete option
router.post('/delete-option/:optionId', adminAuth, async (req, res) => {
    try {
        const option = await pool.query('SELECT o.*, q.id as question_id FROM options o JOIN questions q ON o.question_id = q.id WHERE o.id = $1', [req.params.optionId]);
        const questionId = option.rows[0].question_id;
        
        await Quiz.deleteOption(req.params.optionId);
        res.redirect(`/admin/edit-question/${questionId}`);
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Failed to delete option' });
    }
});

module.exports = router;