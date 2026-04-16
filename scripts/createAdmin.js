// Script to create an initial admin user
const bcrypt = require('bcrypt');
const pool = require('../config/database');

async function createAdmin(username, password, email) {
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO admins (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
            [username, email, passwordHash]
        );
        console.log('\n✅ Admin user created successfully!');
        console.log('=====================================');
        console.log('Username:', result.rows[0].username);
        console.log('Email:   ', result.rows[0].email);
        console.log('Password:', password);
        console.log('=====================================\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        process.exit(1);
    }
}

const [,, username, password, email] = process.argv;
if (!username || !password) {
    console.log('Usage: node scripts/createAdmin.js <username> <password> [email]');
    console.log('\nExample:');
    console.log('  node scripts/createAdmin.js admin123 password123 admin@example.com');
    process.exit(1);
}

const adminEmail = email || `${username}@typeform.local`;
createAdmin(username, password, adminEmail);
