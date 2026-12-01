// Run with: npm test  (checks the booking rules without needing a database)
const test = require('node:test');
const assert = require('node:assert');
const { validateStay, calculatePrice, datesOverlap } = require('../utils/booking');
const v = require('../utils/validators');
const withLock = require('../utils/lock');

test('price is nights x rate plus 12% tax and 5% service charge', () => {
  assert.deepStrictEqual(calculatePrice(4500, 2), {
    pricePerNight: 4500, numberOfNights: 2, subtotal: 9000, taxAmount: 1080, serviceCharge: 450, totalAmount: 10530,
  });
});

test('valid stay returns the number of nights', () => {
  assert.strictEqual(validateStay('2030-02-27', '2030-03-02', '2030-01-01').numberOfNights, 3);
});

test('invalid stays are rejected', () => {
  const today = '2030-01-10';
  assert.throws(() => validateStay('2030-01-09', '2030-01-12', today), /past/);
  assert.throws(() => validateStay('2030-01-12', '2030-01-12', today), /after/);
  assert.throws(() => validateStay('2030-02-30', '2030-03-02', today), /valid date/);
  assert.throws(() => validateStay('2030-01-12', '2030-03-12', today), /longer/);
  assert.throws(() => validateStay(undefined, '2030-01-12', today), /required/);
});

test('overlap rule allows same-day check-out and check-in', () => {
  assert.strictEqual(datesOverlap('2030-01-01', '2030-01-05', '2030-01-04', '2030-01-06'), true);
  assert.strictEqual(datesOverlap('2030-01-01', '2030-01-05', '2030-01-02', '2030-01-03'), true);
  assert.strictEqual(datesOverlap('2030-01-01', '2030-01-05', '2030-01-05', '2030-01-08'), false);
});

test('input validators', () => {
  assert.strictEqual(v.requireEmail(' A@B.com '), 'a@b.com');
  assert.strictEqual(v.requirePhone('98765-43210'), '9876543210');
  assert.throws(() => v.requireEmail({ $ne: null }), /required/);
  assert.throws(() => v.requirePassword('short1'), /8 characters/);
  assert.throws(() => v.requirePassword('onlyletters'), /number/);
});

test('lock runs tasks for the same room one at a time', async () => {
  const log = [];
  const job = (n) => withLock('room', async () => {
    log.push(`start${n}`);
    await new Promise((r) => setTimeout(r, 10));
    log.push(`end${n}`);
  });
  await Promise.all([job(1), job(2)]);
  assert.deepStrictEqual(log, ['start1', 'end1', 'start2', 'end2']);
});
