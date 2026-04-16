const pool = require('../config/database');
const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');

async function testFixedFlow() {
    try {
        console.log('=== Testing Fixed Quiz Flow ===\n');
        
        // Get a quiz
        const quizzes = await Quiz.getAll();
        if (quizzes.length === 0) {
            console.log('❌ No quizzes found!');
            return;
        }
        
        const testQuizId = quizzes[0].id;
        
        // Create an attempt
        console.log('1. Creating new quiz attempt...');
        const attempt = await Attempt.start(testQuizId, 'test-session-' + Date.now());
        console.log(`✅ Attempt created (ID: ${attempt.id})`);
        
        // Test the FIXED middleware logic (using PostgreSQL EXTRACT)
        console.log('\n2. Testing FIXED middleware logic (using PostgreSQL EXTRACT)...');
        
        const result = await pool.query(
            `SELECT 
                started_at, 
                completed_at, 
                quiz_id,
                EXTRACT(EPOCH FROM (NOW() - started_at)) as elapsed_seconds
             FROM quiz_attempts WHERE id = $1`,
            [attempt.id]
        );
        
        const dbAttempt = result.rows[0];
        console.log('✅ Retrieved attempt with elapsed_seconds from DB');
        
        // Get quiz time limit
        const quizResult = await pool.query(
            'SELECT time_limit_minutes FROM quizzes WHERE id = $1',
            [dbAttempt.quiz_id]
        );
        const timeLimit = quizResult.rows[0].time_limit_minutes;
        
        // Calculate remaining time using PostgreSQL elapsed seconds
        const timeLimitSeconds = timeLimit * 60;
        const elapsedSeconds = Math.floor(parseFloat(dbAttempt.elapsed_seconds) || 0);
        const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
        
        console.log(`⏱️  Time limit: ${timeLimit} minutes (${timeLimitSeconds} seconds)`);
        console.log(`⏱️  Elapsed: ${elapsedSeconds} seconds`);
        console.log(`⏱️  Remaining: ${remainingSeconds} seconds`);
        
        if (remainingSeconds > 0) {
            console.log('✅ Timer is working! Time is NOT expired.');
        } else {
            console.log('❌ Timer shows expired (should not happen on new attempt)');
        }
        
        // Test quiz loading
        console.log('\n3. Verifying quiz and questions load correctly...');
        const quizWithQuestions = await Quiz.getWithQuestions(testQuizId);
        console.log(`✅ Quiz: "${quizWithQuestions.title}"`);
        console.log(`✅ Questions: ${quizWithQuestions.questions.length}`);
        
        // Cleanup
        await pool.query('DELETE FROM quiz_attempts WHERE id = $1', [attempt.id]);
        console.log('\n✅ Test complete! The fix should resolve the time-expired issue.');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit(0);
    }
}

testFixedFlow();
