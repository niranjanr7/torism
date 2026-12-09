process.env.FIREBASE_PROJECT_ID = 'torism-test';

const test = require('node:test');
const assert = require('node:assert/strict');
const { allowRoles } = require('../src/middleware/auth');

test('allows an explicitly permitted role', () => {
  let continued = false;
  allowRoles('admin', 'guide')({ user: { role: 'guide' } }, {}, (error) => {
    assert.equal(error, undefined);
    continued = true;
  });
  assert.equal(continued, true);
});

test('rejects a role without permission', () => {
  let failure;
  allowRoles('admin')({ user: { role: 'customer' } }, {}, (error) => {
    failure = error;
  });
  assert.equal(failure.status, 403);
});
