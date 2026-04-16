const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Rating = require('../models/Rating');
const Achievement = require('../models/Achievement');
const Analytics = require('../models/Analytics');

// Get all categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await Category.getCategoriesWithCounts();
        res.json({ success: true, categories });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Error loading categories' });
    }
});

// Get category details
router.get('/categories/:categoryId', async (req, res) => {
    try {
        const { categoryId } = req.params;
        const category = await Category.getById(categoryId);
        const quizzes = await Category.getQuizzesByCategory(categoryId);
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ success: true, category, quizzes });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Error loading category' });
    }
});

// Get quiz ratings
router.get('/ratings/quiz/:quizId', async (req, res) => {
    try {
        const { quizId } = req.params;
        const ratings = await Rating.getQuizRatings(quizId);
        const summary = await Rating.getQuizRatingSummary(quizId);
        
        res.json({ success: true, ratings, summary });
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ error: 'Error loading ratings' });
    }
});

// Submit quiz rating
router.post('/ratings/quiz/:quizId', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ error: 'Please log in to rate' });
        }

        const { quizId } = req.params;
        const { rating, reviewText } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Invalid rating' });
        }

        const result = await Rating.rateQuiz(quizId, req.session.userId, rating, reviewText);
        res.json({ success: true, rating: result });
    } catch (error) {
        console.error('Error submitting rating:', error);
        res.status(500).json({ error: 'Error saving rating' });
    }
});

// Get badges/achievements
router.get('/badges', async (req, res) => {
    try {
        const { type } = req.query;
        let badges;
        
        if (type) {
            badges = await Achievement.getBadgesByType(type);
        } else {
            badges = await Achievement.getAllBadges();
        }

        res.json({ success: true, badges });
    } catch (error) {
        console.error('Error fetching badges:', error);
        res.status(500).json({ error: 'Error loading badges' });
    }
});

// Get leaderboard for quiz
router.get('/leaderboard/quiz/:quizId', async (req, res) => {
    try {
        const { quizId } = req.params;
        const { limit = 10 } = req.query;
        const leaderboard = await Achievement.getQuizLeaderboard(quizId, parseInt(limit));
        
        res.json({ success: true, leaderboard });
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).json({ error: 'Error loading leaderboard' });
    }
});

// Get global leaderboard
router.get('/leaderboard/global', async (req, res) => {
    try {
        const { limit = 20 } = req.query;
        const leaderboard = await Achievement.getGlobalLeaderboard(parseInt(limit));
        
        res.json({ success: true, leaderboard });
    } catch (error) {
        console.error('Error fetching global leaderboard:', error);
        res.status(500).json({ error: 'Error loading leaderboard' });
    }
});

// Get trending quizzes
router.get('/trending', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const trending = await Analytics.getTrendingQuizzes(parseInt(limit));
        
        res.json({ success: true, trending });
    } catch (error) {
        console.error('Error fetching trending:', error);
        res.status(500).json({ error: 'Error loading trending' });
    }
});

// Get platform statistics
router.get('/stats/platform', async (req, res) => {
    try {
        const stats = await Analytics.getPlatformStats();
        res.json({ success: true, stats });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Error loading stats' });
    }
});

// Get quiz analytics
router.get('/analytics/quiz/:quizId', async (req, res) => {
    try {
        const { quizId } = req.params;
        const analytics = await Analytics.getQuizAnalytics(quizId);
        
        if (!analytics) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        res.json({ success: true, analytics });
    } catch (error) {
        console.error('Error fetching quiz analytics:', error);
        res.status(500).json({ error: 'Error loading analytics' });
    }
});

// Get category analytics (admin)
router.get('/analytics/category/:categoryId', async (req, res) => {
    try {
        if (!req.session.adminId) {
            return res.status(401).json({ error: 'Admin access required' });
        }

        const { categoryId } = req.params;
        const analytics = await Analytics.getCategoryAnalytics(categoryId);
        
        res.json({ success: true, analytics });
    } catch (error) {
        console.error('Error fetching category analytics:', error);
        res.status(500).json({ error: 'Error loading analytics' });
    }
});

module.exports = router;
