import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateGrowth, calculateFeedCost, createCareSchedule, allocateGroupCost, calculateMargin } from '../src/index.js';

test('growth across a leap day', () => {
  assert.deepEqual(calculateGrowth({ startWeightKg: 200, endWeightKg: 206, startDate: '2024-02-27', endDate: '2024-03-01' }),
    { days: 3, weightChangeKg: 6, averageDailyGainKg: 2 });
});
test('weight loss is retained rather than clamped', () => {
  assert.equal(calculateGrowth({ startWeightKg: 200, endWeightKg: 198, startDate: '2025-01-01', endDate: '2025-01-03' }).averageDailyGainKg, -1);
});
test('reject invalid, identical or reversed weighing dates', () => {
  for (const [startDate, endDate] of [['2025-02-30', '2025-03-03'], ['2025-01-01', '2025-01-01'], ['2025-01-02', '2025-01-01']]) {
    assert.throws(() => calculateGrowth({ startWeightKg: 1, endWeightKg: 2, startDate, endDate }), RangeError);
  }
});
test('feed plan aggregates multiple ingredients and per-head costs', () => {
  assert.deepEqual(calculateFeedCost({ headCount: 10, days: 5, items: [
    { name: 'Hay', kgPerHeadPerDay: 2, pricePerKg: 4 },
    { name: 'Grain', kgPerHeadPerDay: 1, pricePerKg: 8 }
  ] }), { breakdown: [{ name: 'Hay', quantityKg: 100, cost: 400 }, { name: 'Grain', quantityKg: 50, cost: 400 }], totalQuantityKg: 150, totalCost: 800, costPerHead: 80, costPerHeadPerDay: 16 });
});
test('feed plan validates inputs and rejects overflow', () => {
  assert.throws(() => calculateFeedCost({ headCount: 0, days: 1, items: [] }), RangeError);
  assert.throws(() => calculateFeedCost({ headCount: 1, days: 1, items: [{ name: 'Hay', kgPerHeadPerDay: -1, pricePerKg: 1 }] }), RangeError);
  assert.throws(() => calculateFeedCost({ headCount: 2, days: 2, items: [{ name: 'Hay', kgPerHeadPerDay: Number.MAX_VALUE, pricePerKg: 1 }] }), RangeError);
});
test('care calendar uses supplied dates and offsets, in order', () => {
  assert.deepEqual(createCareSchedule({ startDate: '2025-12-30', events: [{ name: 'Review', offsetDays: 3 }, { name: 'Intake check', offsetDays: 0 }] }),
    [{ name: 'Intake check', offsetDays: 0, dueDate: '2025-12-30' }, { name: 'Review', offsetDays: 3, dueDate: '2026-01-02' }]);
});
test('schedule rejects fractional offsets and dates outside range', () => {
  assert.throws(() => createCareSchedule({ startDate: '2025-01-01', events: [{ name: 'Check', offsetDays: 0.5 }] }), RangeError);
  assert.throws(() => createCareSchedule({ startDate: '9999-12-31', events: [{ name: 'Check', offsetDays: 1 }] }), RangeError);
});
test('group cost allocation', () => {
  assert.deepEqual(allocateGroupCost({ totalCost: 1200, headCount: 12 }), { totalCost: 1200, headCount: 12, costPerHead: 100 });
  assert.throws(() => allocateGroupCost({ totalCost: 1, headCount: 0 }), RangeError);
});
test('realized margin including losses and zero revenue', () => {
  assert.deepEqual(calculateMargin({ revenue: 1000, expenses: [500, 250] }), { revenue: 1000, totalExpenses: 750, netMargin: 250, marginPercent: 25 });
  assert.deepEqual(calculateMargin({ revenue: 0, expenses: [100] }), { revenue: 0, totalExpenses: 100, netMargin: -100, marginPercent: null });
  assert.throws(() => calculateMargin({ revenue: 100, expenses: [NaN] }), RangeError);
});
