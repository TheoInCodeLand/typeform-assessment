const pool = require('../config/database');
const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');

async function testFlow() {
    try {
        console.log('=== Quiz Flow Diagnostic Test ===\n');
        
        // 1. Check if quizzes exist
        console.log('1. Checking quizzes in database...');
        const quizzes = await Quiz.getAll();
        console.log(`Found ${quizzes.length} quizzes:`, quizzes.map(q => ({ id: q.id, title: q.title, time_limit: q.time_limit_minutes })));
        
        if (quizzes.length === 0) {
            console.log('❌ No quizzes found! Please create a quiz first.');
            return;
        }
        
        const testQuizId = quizzes[0].id;
        console.log(`\n2. Starting quiz attempt with quiz ID ${testQuizId}...`);
        
        // 2. Create an attempt like the route does
        const attempt = await Attempt.start(testQuizId, 'test-session-123');
        console.log('✅ Attempt created:', {
            id: attempt.id,
            quiz_id: attempt.quiz_id,
            started_at: attempt.started_at,
            current_question_index: attempt.current_question_index
        });
        
        // 3. Now simulate what the checkQuizTimer middleware does
        console.log('\n3. Simulating checkQuizTimer middleware check...');
        
        const attemptData = await pool.query(
            'SELECT started_at, completed_at, quiz_id FROM quiz_attempts WHERE id = $1',
            [attempt.id]
        );
        
        if (attemptData.rows.length === 0) {
            console.log('❌ Attempt not found in database!');
            return;
        }
        
        const dbAttempt = attemptData.rows[0];
        console.log('✅ Attempt retrieved from DB:', dbAttempt);
        
        // 4. Check quiz time limit
        console.log('\n4. Checking quiz time limit...');
        const quizData = await pool.query(
            'SELECT time_limit_minutes FROM quizzes WHERE id = $1',
            [dbAttempt.quiz_id]
        );
        
        if (quizData.rows.length === 0) {
            console.log('❌ Quiz not found in database!');
            return;
        }
        
        const timeLimit = quizData.rows[0].time_limit_minutes;
        console.log(`✅ Quiz time limit: ${timeLimit} minutes`);
        
        // 5. Calculate elapsed time
        console.log('\n5. Calculating elapsed time...');
        const startTime = new Date(dbAttempt.started_at);
        const now = new Date();
        const elapsedSeconds = (now - startTime) / 1000;
        const timeLimitSeconds = timeLimit * 60;
        const remainingSeconds = Math.max(0, Math.floor(timeLimitSeconds - elapsedSeconds));
        
        console.log('⏱️  Start time:', startTime.toISOString());
        console.log('⏱️  Current time:', now.toISOString());
        console.log(`⏱️  Elapsed: ${Math.round(elapsedSeconds)} seconds`);
        console.log(`⏱️  Time limit: ${timeLimitSeconds} seconds (${timeLimit} minutes)`);
        console.log(`⏱️  Remaining: ${remainingSeconds} seconds`);
        
        // 6. Check the logic
        console.log('\n6. Timer middleware logic check...');
        if (remainingSeconds <= 0) {
            console.log('❌ Time is UP! This will redirect to /time-expired');
        } else {
            console.log(`✅ Time is OK. Remaining: ${remainingSeconds} seconds`);
        }
        
        // 7. Get quiz with questions
        console.log('\n7. Retrieving quiz with questions...');
        const quizWithQuestions = await Quiz.getWithQuestions(testQuizId);
        console.log(`✅ Quiz loaded with ${quizWithQuestions.questions.length} questions`);
        quizWithQuestions.questions.forEach((q, i) => {
            console.log(`   Q${i+1}: ${q.question_text.substring(0, 50)}... (${q.options.length} options)`);
        });
        
        // Cleanup
        console.log('\n8. Cleaning up test data...');
        await pool.query('DELETE FROM quiz_attempts WHERE id = $1', [attempt.id]);
        console.log('✅ Test attempt deleted');
        
        console.log('\n=== Test Complete ===');
        
    } catch (error) {
        console.error('❌ Error during test:', error.message);
        console.error(error);
    } finally {
        process.exit(0);
    }
}

testFlow();
