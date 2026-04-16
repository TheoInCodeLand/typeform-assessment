const pool = require('../config/database');

class Category {
    // Get all categories
    static async getAll() {
        const result = await pool.query(
            'SELECT * FROM categories ORDER BY order_number, name'
        );
        return result.rows;
    }

    // Get category by ID
    static async getById(categoryId) {
        const result = await pool.query(
            'SELECT * FROM categories WHERE id = $1',
            [categoryId]
        );
        return result.rows[0] || null;
    }

    // Get quizzes by category
    static async getQuizzesByCategory(categoryId, limit = 50) {
        const result = await pool.query(
            `SELECT q.* FROM quizzes q 
             WHERE q.category_id = $1 AND q.is_published = true AND q.is_active = true
             ORDER BY q.created_at DESC
             LIMIT $2`,
            [categoryId, limit]
        );
        return result.rows;
    }

    // Get categories with quiz counts
    static async getCategoriesWithCounts() {
        const result = await pool.query(
            `SELECT c.*, COUNT(q.id) as quiz_count
             FROM categories c
             LEFT JOIN quizzes q ON c.id = q.category_id AND q.is_published = true
             GROUP BY c.id
             ORDER BY c.order_number, c.name`
        );
        return result.rows;
    }
}

module.exports = Category;
