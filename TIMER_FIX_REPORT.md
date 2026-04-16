# Quiz Timer - Time-Expired Issue: Root Cause Analysis & Fix

## Problem Summary
When users attempted to start a quiz, they were immediately redirected to `/time-expired` with the message "Sorry, your time has expired for this quiz" instead of being able to take the quiz.

## Root Cause Identified
**Timezone mismatch between database server and Node.js application**

### The Issue
The bug was in `/middleware/quizTimer.js`. The original code:

```javascript
const startTime = new Date(attempt.started_at);  // PostgreSQL timestamp
const now = new Date();                          // JavaScript system time
const elapsedSeconds = (now - startTime) / 1000; // Cross-timezone comparison
```

**Problem**: 
- PostgreSQL (hosted on Neon) stores timestamps in UTC (e.g., `2026-04-16T13:24:38.652Z`)
- The Node.js application running on Windows was using system timezone (~UTC+2 in our case)
- This created a ~2-hour discrepancy in the time comparison
- A newly created quiz attempt showed ~7199 seconds elapsed (2 hours) instead of ~0-1 seconds
- This instantly exceeded the 10-minute (600 second) time limit

**Example from diagnostic test:**
```
Start time: 2026-04-16T13:24:38.652Z (UTC)
Current time: 2026-04-16T15:24:37.265Z (System time ~UTC+2)
Elapsed: 7199 seconds (2 hours!)
Time limit: 600 seconds (10 minutes)
Result: ❌ Time expired immediately
```

## Solution Implemented
Changed the elapsed time calculation to use **PostgreSQL's `EXTRACT(EPOCH FROM ...)` function** which:
- Calculates elapsed time entirely within the database (UTC-aware)
- Eliminates cross-timezone conversion issues
- Returns already-calculated elapsed seconds as a number

### Code Change
**File**: `middleware/quizTimer.js`

**Before (Buggy)**:
```javascript
const result = await pool.query(
    'SELECT started_at, completed_at, quiz_id FROM quiz_attempts WHERE id = $1',
    [req.session.attemptId]
);

const startTime = new Date(attempt.started_at);
const now = new Date();
const elapsedSeconds = (now - startTime) / 1000;  // ❌ Timezone-dependent
```

**After (Fixed)**:
```javascript
const result = await pool.query(
    `SELECT 
        started_at, 
        completed_at, 
        quiz_id,
        EXTRACT(EPOCH FROM (NOW() - started_at)) as elapsed_seconds
     FROM quiz_attempts WHERE id = $1`,
    [req.session.attemptId]
);

const elapsedSeconds = Math.floor(parseFloat(attempt.elapsed_seconds) || 0); // ✅ DB-calculated
```

## Verification
Created diagnostic tests showing:

### Before Fix
```
⏱️  Elapsed: 7199 seconds
⏱️  Time limit: 600 seconds (10 minutes)
⏱️  Remaining: 0 seconds
❌ Time is UP! This will redirect to /time-expired
```

### After Fix
```
⏱️  Elapsed: 0 seconds
⏱️  Time limit: 600 seconds (10 minutes)
⏱️  Remaining: 600 seconds
✅ Timer is working! Time is NOT expired.
```

## Files Modified
- ✅ `/middleware/quizTimer.js` - Fixed timer calculation logic

## Testing
Created two diagnostic scripts:
1. `scripts/testQuizFlow.js` - Shows the original timezone problem
2. `scripts/testFixedFlow.js` - Verifies the fix works correctly

Both tests can be run with:
```bash
node scripts/testFixedFlow.js
```

## Impact
- ✅ Users can now successfully start quizzes
- ✅ Quiz timer accurately tracks remaining time
- ✅ Works correctly regardless of system/database timezone settings
- ✅ Timer will properly expire only after the actual time limit is exceeded

## Prevention
For similar issues in the future:
1. Always use database functions for time calculations when comparing DB timestamps
2. Never mix system time with database time in arithmetic operations
3. Use `EXTRACT(EPOCH FROM ...)` in PostgreSQL for elapsed time calculations
4. Or use libraries like `date-fns` or `moment.js` with explicit timezone handling
