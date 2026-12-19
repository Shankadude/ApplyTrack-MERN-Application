import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:5000';
let createdId = null;
let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    failed += 1;
  }
}

await runTest('1. GET /api/health returns 200', async () => {
  const res = await fetch(`${BASE_URL}/api/health`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.status, 'ok');
});

await runTest('2. POST /api/applications rejects invalid payload with 400', async () => {
  const res = await fetch(`${BASE_URL}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: '', role: '', jobUrl: 'not-a-valid-url' }),
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.success, false);
});

await runTest('3. POST /api/applications creates a valid record (201)', async () => {
  const res = await fetch(`${BASE_URL}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      company: 'TestCorp',
      role: 'SDE Intern',
      jobType: 'Internship',
      status: 'Applied',
      jobUrl: 'https://example.com/jobs/1',
      notes: 'Automated API test entry, safe to delete',
    }),
  });
  const body = await res.json();
  assert.equal(res.status, 201);
  assert.equal(body.success, true);
  assert.ok(body.data._id, 'Expected _id in response');
  createdId = body.data._id;
});

await runTest('4. GET /api/applications/:id fetches the created record', async () => {
  assert.ok(createdId, 'Skipped: no createdId from Test 3');
  const res = await fetch(`${BASE_URL}/api/applications/${createdId}`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.company, 'TestCorp');
});

await runTest('5. PUT /api/applications/:id updates status to Interview', async () => {
  assert.ok(createdId, 'Skipped: no createdId from Test 3');
  const res = await fetch(`${BASE_URL}/api/applications/${createdId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Interview' }),
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.status, 'Interview');
});

await runTest('6. GET /api/applications/stats returns numeric total', async () => {
  const res = await fetch(`${BASE_URL}/api/applications/stats`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(typeof body.data.total, 'number');
  assert.ok(body.data.total >= 1);
});

await runTest('7. DELETE /api/applications/:id removes the test record', async () => {
  assert.ok(createdId, 'Skipped: no createdId from Test 3');
  const res = await fetch(`${BASE_URL}/api/applications/${createdId}`, {
    method: 'DELETE',
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);