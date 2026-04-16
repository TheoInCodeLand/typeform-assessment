#!/usr/bin/env node

/**
 * Feature Expansion Test Script
 * Tests all new API endpoints and features
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Test data
const tests = [
  {
    name: 'Get Platform Statistics',
    method: 'GET',
    path: '/api/features/stats/platform',
    expectedStatus: 200,
    expectedFields: ['total_users', 'published_quizzes', 'total_attempts']
  },
  {
    name: 'Get All Categories',
    method: 'GET',
    path: '/api/features/categories',
    expectedStatus: 200,
    expectedFields: ['categories']
  },
  {
    name: 'Get Global Leaderboard',
    method: 'GET',
    path: '/api/features/leaderboard/global?limit=10',
    expectedStatus: 200,
    expectedFields: ['leaderboard']
  },
  {
    name: 'Get Trending Quizzes',
    method: 'GET',
    path: '/api/features/trending?limit=5',
    expectedStatus: 200,
    expectedFields: ['trending']
  },
  {
    name: 'Get All Badges',
    method: 'GET',
    path: '/api/features/badges',
    expectedStatus: 200,
    expectedFields: ['badges']
  }
];

function makeRequest(method, path) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    
    const options = {
      hostname: url.hostname,
      port: url.port || 3000,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({
            status: res.statusCode,
            data: json,
            headers: res.headers
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data,
            error: e.message
          });
        }
      });
    });

    req.on('error', reject);
    
    req.setTimeout(5000);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function runTests() {
  console.log('🧪 Feature Expansion Test Suite\n');
  console.log('=' .repeat(70));
  console.log(`Testing: ${BASE_URL}\n`);

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    process.stdout.write(`Testing: ${test.name}... `);

    try {
      const response = await makeRequest(test.method, test.path);

      if (response.status === test.expectedStatus) {
        // Check for expected fields
        let fieldsOk = true;
        if (test.expectedFields) {
          for (const field of test.expectedFields) {
            if (!response.data[field]) {
              fieldsOk = false;
              break;
            }
          }
        }

        if (fieldsOk) {
          console.log(`✓ PASS (${response.status})`);
          passed++;
          
          // Log sample data
          if (response.data.data || response.data.leaderboard || response.data.trending) {
            const dataKey = Object.keys(response.data).find(k => 
              Array.isArray(response.data[k]) && response.data[k].length > 0
            );
            if (dataKey) {
              const items = response.data[dataKey];
              console.log(`  Sample: ${items.length} items returned`);
              if (items[0]) {
                console.log(`  First item keys: ${Object.keys(items[0]).slice(0, 3).join(', ')}`);
              }
            }
          }
        } else {
          console.log(`✗ FAIL - Missing expected fields`);
          console.log(`  Expected: ${test.expectedFields.join(', ')}`);
          console.log(`  Got: ${Object.keys(response.data).join(', ')}`);
          failed++;
        }
      } else {
        console.log(`✗ FAIL (${response.status}) - Expected ${test.expectedStatus}`);
        if (response.error) {
          console.log(`  Error: ${response.error}`);
        }
        failed++;
      }
    } catch (error) {
      console.log(`✗ ERROR - ${error.message}`);
      failed++;
    }

    console.log('');
  }

  console.log('=' .repeat(70));
  console.log(`\n📊 Test Results: ${passed}/${tests.length} passed\n`);

  if (failed === 0) {
    console.log('✨ All tests passed! Features are working correctly.\n');
    return 0;
  } else {
    console.log(`⚠️  ${failed} test(s) failed. Check logs above.\n`);
    console.log('Troubleshooting:');
    console.log('1. Ensure server is running: npm start');
    console.log('2. Verify database schema is loaded: schema-enhanced.sql');
    console.log('3. Check server logs for detailed errors');
    console.log('4. Verify routes are registered in server.js\n');
    return 1;
  }
}

// Run tests
runTests()
  .then(code => process.exit(code))
  .catch(error => {
    console.error('Test suite error:', error);
    process.exit(1);
  });
