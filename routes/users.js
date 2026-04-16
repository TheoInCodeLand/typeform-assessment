const express = require('express');
const router = express.Router();
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const Attempt = require('../models/Attempt');
const Achievement = require('../models/Achievement');

// Middleware to check authentication
const isAuthenticated = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
};

// Get user profile page
router.get('/profile/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.getUserWithProfile(userId);
        const stats = await User.getUserStats(userId);
        const history = await User.getQuizHistory(userId, 10);
        const badges = await Achievement.getUserBadges(userId);

        if (!user) {
            return res.status(404).render('error', { error: 'User not found' });
        }

        res.render('user-profile', {
            user,
            stats,
            history,
            badges,
            isOwnProfile: req.session.userId === parseInt(userId)
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).render('error', { error: 'Error loading profile' });
    }
});

// Update user profile
router.post('/profile/:userId', isAuthenticated, async (req, res) => {
    try {
        const { userId } = req.params;
        const { fullName, bio, avatarUrl, preferredDifficulty } = req.body;

        // Check authorization
        if (req.session.userId !== parseInt(userId)) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const updated = await UserProfile.update(userId, {
            fullName,
            bio,
            avatarUrl,
            preferredDifficulty
        });

        res.json({ success: true, profile: updated });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Error updating profile' });
    }
});

// Get user's quiz history (AJAX)
router.get('/history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 20 } = req.query;
        const history = await User.getQuizHistory(userId, parseInt(limit));
        res.json({ success: true, history });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Error loading history' });
    }
});

// Get user statistics (AJAX)
router.get('/stats/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const stats = await User.getUserStats(userId);
        res.json({ success: true, stats });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Error loading stats' });
    }
});

// Get user achievements (AJAX)
router.get('/achievements/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const badges = await Achievement.getUserBadges(userId);
        const count = await Achievement.getUserBadgeCount(userId);
        res.json({ success: true, badges, count });
    } catch (error) {
        console.error('Error fetching achievements:', error);
        res.status(500).json({ error: 'Error loading achievements' });
    }
});

module.exports = router;
