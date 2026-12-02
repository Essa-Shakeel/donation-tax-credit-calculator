import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('spec: 1000 donation, low income, Ontario, 2026 is 359.38 (260 federal + 99.38 provincial)', () => {
  const r = analyze({ donation: 1000, income: 60000, province: 'ON', year: '2026' });
  near(r.federal, 260); // 200 x 14% + 800 x 29%
  near(r.provincial, 99.38); // 200 x 5.05% + 800 x 11.16%
  near(r.total, 359.38);
  near(r.net, 640.62);
  near(r.effective, 0.35938, 0.00001);
});

test('income above 258482 gets 33% on the matched part: 10000 at income 300000', () => {
  const r = analyze({ donation: 10000, income: 300000, province: 'ON', year: '2026' });
  // federal: 200 x 14% = 28, then 9800 x 33% (all of it is matched to income above 258482) = 3234
  near(r.federal, 3262);
  // provincial: 200 x 5.05% = 10.10, then 9800 x 11.16% = 1093.68
  near(r.provincial, 1103.78);
  near(r.total, 4365.78);
});

test('only the part matched to income above the threshold gets 33%', () => {
  // income is 3000 over 258482, so 3000 of the 9800 above 200 is at 33% and 6800 at 29%
  const r = analyze({ donation: 10000, income: 261482, province: 'ON', year: '2026' });
  near(r.federal, 2990); // 28 + 6800 x 29% (1972) + 3000 x 33% (990)
  near(r.total, 4093.78);
});

test('2025 uses the 14.5% lowest rate: 200 donated gives 29 federal', () => {
  const r = analyze({ donation: 200, income: 50000, province: 'ON', year: '2025' });
  near(r.federal, 29);
  near(r.total, 39.10); // 29 + 10.10
});

test('custom province rates: 1000 at 4% first 200 and 10% above gives 88 provincial', () => {
  const r = analyze({ donation: 1000, income: 60000, province: 'custom', year: '2026', customLow: 4, customHigh: 10 });
  near(r.provincial, 88); // 200 x 4% + 800 x 10%
  near(r.total, 348);
});

test('combining spouse donations: 1000 on the 120000 return beats splitting 500 each (359.38 vs 317.16)', () => {
  const r = analyze({ donation: 1000, income: 50000, spouseIncome: 120000, province: 'ON', year: '2026' });
  near(r.tip.combined, 359.38);
  // each 500 gift: 28 + 87 federal = 115, and 10.10 + 33.48 provincial = 43.58, so 158.58 each
  near(r.tip.split, 317.16);
  near(r.tip.gain, 42.22);
});

test('zero donation gives zeros and no NaN', () => {
  const r = analyze({ donation: 0, income: 60000, province: 'ON', year: '2026' });
  assert.equal(r.total, 0);
  assert.equal(r.net, 0);
  assert.equal(r.effective, 0);
  assert.equal(r.tip, null);
});
