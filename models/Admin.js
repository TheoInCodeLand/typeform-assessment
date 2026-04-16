const pool = require('../config/database');

class Admin {
    static async create(username, passwordHash) {
        const result = await pool.query(
            'INSERT INTO admins (username, password_hash) VALUES ($1, $2) RETURNING *',
            [username, passwordHash]
        );
        return result.rows[0];
    }

    static async findByUsername(username) {
        const result = await pool.query(
            'SELECT * FROM admins WHERE username = $1',
            [username]
        );
        return result.rows[0];
    }

    static async findById(id) {
        const result = await pool.query(
            'SELECT * FROM admins WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }
}

module.exports = Admin;
