#!/usr/bin/env node

/**
 * Seed script to create initial admin users
 * Creates: lerato and theophilus
 */

const bcrypt = require('bcrypt');
const pool = require('../config/database');

async function seedAdmins() {
    try {
        console.log('\n🌱 Seeding Admin Users...\n');
        console.log('=' .repeat(60));

        const admins = [
            {
                username: 'lerato',
                email: 'lerato@typeform.local',
                password: 'lerato123'
            },
            {
                username: 'theophilus',
                email: 'theophilus@typeform.local',
                password: 'theophilus123'
            }
        ];

        const createdAdmins = [];

        for (const admin of admins) {
            const passwordHash = await bcrypt.hash(admin.password, 10);
            
            try {
                const result = await pool.query(
                    'INSERT INTO admins (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
                    [admin.username, admin.email, passwordHash]
                );
                
                createdAdmins.push({
                    ...result.rows[0],
                    password: admin.password
                });
                
                console.log(`✅ Created admin: ${admin.username}`);
            } catch (error) {
                if (error.code === '23505') {
                    console.log(`⚠️  Admin '${admin.username}' already exists`);
                } else {
                    throw error;
                }
            }
        }

        console.log('\n' + '=' .repeat(60));
        console.log('\n📋 Admin Credentials:\n');
        
        createdAdmins.forEach((admin, index) => {
            console.log(`${index + 1}. ${admin.username}`);
            console.log(`   Email:    ${admin.email}`);
            console.log(`   Password: ${admin.password}`);
            console.log('');
        });

        console.log('=' .repeat(60));
        console.log('\n🔐 Login at: http://localhost:3000/admin/login\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admins:', error.message);
        process.exit(1);
    }
}

seedAdmins();
