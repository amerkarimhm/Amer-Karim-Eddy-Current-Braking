import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import E from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;
const base = { fieldT: 0.5, rpm: 600, radiusM: 0.1, resistanceOhm: 0.002 };

test('600 rpm is 62.83 radians per second', () => {
  const r = E.discEmf(base);
  assert.ok(near(r.omega, 62.8319, 1e-4));
  assert.ok(near(r.rimSpeed, 6.28319, 1e-4));
});

test('the disc generates 0.157 volts between centre and rim', () => {
  assert.ok(near(E.discEmf(base).emf, 0.157080, 1e-5));
});

test('that emf drives 78.5 amps and burns 12.34 watts', () => {
  const r = E.brakingPower(base);
  assert.ok(near(r.current, 78.5398, 1e-4));
  assert.ok(near(r.power, 12.3370, 1e-4));
});

test('the braking torque is the power over the angular speed', () => {
  const r = E.brakingTorque(base);
  assert.ok(near(r.torque, 0.196350, 1e-5));
  assert.ok(near(r.torque, r.power / r.omega, 1e-12));
});

test('the disc stops in 0.32 seconds from its own kinetic energy', () => {
  const r = E.stopTime(Object.assign({ massKg: 0.4 }, base));
  assert.ok(near(r.inertia, 0.002, 1e-12));
  assert.ok(near(r.kineticJ, 3.94784, 1e-4));
  assert.ok(near(r.seconds, 0.32, 1e-4));
});

test('twice the speed gives twice the emf and four times the power', () => {
  const slow = E.brakingPower(Object.assign({}, base, { rpm: 300 }));
  const fast = E.brakingPower(Object.assign({}, base, { rpm: 600 }));
  assert.ok(near(fast.emf / slow.emf, 2, 1e-9));
  assert.ok(near(fast.power / slow.power, 4, 1e-9));
});

test('the speed table covers five speeds and grows both ways', () => {
  const rows = E.speedTable(base);
  assert.equal(rows.length, 5);
  assert.equal(rows[0].rpm, 60);
  assert.equal(rows[rows.length - 1].rpm, 960);
  assert.ok(near(rows[0].power, 0.123370, 1e-5));
  assert.ok(near(rows[rows.length - 1].power, 31.5827, 1e-3));
  for (let i = 1; i < rows.length; i += 1) {
    assert.ok(rows[i].power > rows[i - 1].power);
    assert.ok(rows[i].torque > rows[i - 1].torque);
  }
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => E.discEmf(Object.assign({}, base, { fieldT: 0 })), /كثافة الفيض المغناطيسي لازم تكون أكبر من صفر/);
  assert.throws(() => E.discEmf(Object.assign({}, base, { rpm: 0 })), /السرعة لازم تكون أكبر من صفر/);
  assert.throws(() => E.discEmf(Object.assign({}, base, { radiusM: 0 })), /نصف قطر القرص لازم يكون أكبر من صفر/);
  assert.throws(() => E.brakingPower(Object.assign({}, base, { resistanceOhm: 0 })), /المقاومة لازم تكون أكبر من صفر/);
  assert.throws(() => E.stopTime(Object.assign({ massKg: 0 }, base)), /كتلة القرص لازم تكون أكبر من صفر/);
  assert.throws(() => E.discEmf(Object.assign({}, base, { rpm: 'x' })), /السرعة لازم تكون أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.EddyCurrent);
  assert.ok(near(sandbox.EddyCurrent.discEmf(base).emf, 0.15708, 1e-5));
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('EddyCurrent.brakingTorque'));
  assert.ok(pageSource.includes('EddyCurrent.stopTime'));
  assert.ok(pageSource.includes('EddyCurrent.speedTable'));
  assert.ok(!/2 \* Math\.PI \* /.test(pageSource), 'the page must not do its own radians conversion');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
