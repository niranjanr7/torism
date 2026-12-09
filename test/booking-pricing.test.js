const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateBookingPrice } = require('../src/booking-pricing');

test('calculates the discounted per-person booking total with tax', () => {
  assert.deepEqual(calculateBookingPrice(80, 2, 1, 10), {
    subtotal: 240,
    taxAmount: 24,
    total: 264
  });
});

test('supports zero tax without changing the package subtotal', () => {
  assert.deepEqual(calculateBookingPrice(125.5, 1, 0, 0), {
    subtotal: 125.5,
    taxAmount: 0,
    total: 125.5
  });
});
