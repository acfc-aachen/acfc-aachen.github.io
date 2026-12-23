import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBreadth } from './breadth.mjs';

const dates = ['2025-01-03', '2025-01-06', '2025-01-07', '2025-01-08'];
const timestamps = dates.map(date => Date.parse(date + 'T14:30:00Z') / 1000);
const chart = (...closes) => ({ timestamps: timestamps.slice(0, closes.length), closes });
const afterClose = '2025-01-08T22:00:00Z';
const stock = chart(10, 11, 12, 13);
const index = chart(100, 101, 102, 103);

test('a trailing null bar cannot produce a market crash or a false decline', () => {
  const result = calculateBreadth(chart(100, 101, null), [
    chart(1, 2, null), chart(3, 2, null), chart(4, 4, null),
  ], 3, afterClose);
  assert.equal(result.stale, true);
  assert.deepEqual(result.history, [{
    date: dates[1], advancers: 1, decliners: 1, unchanged: 1, coverage: 3,
    score: 50, netBreadth: 0, sp500Change: 1,
  }]);
});

test('both closes must exist on the same pair of sessions as the index', () => {
  const gap = { timestamps: [timestamps[0], timestamps[1], timestamps[3]], closes: [10, 11, 8] };
  for (const bad of [gap, chart(1, 2, null, 3), chart(1, 2, 3, 0), chart(1, 2, 3, null)]) {
    const result = calculateBreadth(index, [...Array(9).fill(stock), bad], 10, afterClose);
    assert.equal(result.coverage, 9);
    assert.equal(result.advancers, 9);
    assert.equal(result.stale, false);
  }
});

test('coverage is based on the list, including failed downloads', () => {
  const charts = [...Array(8).fill(stock), chart(1, 2, 3, null)];
  const result = calculateBreadth(index, charts, 10, afterClose);
  assert.equal(result.date, dates[2]);
  assert.equal(result.stale, true);
  assert.throws(() => calculateBreadth(index, charts, 11, afterClose), /No complete/);
});

test('missing index levels invalidate both affected changes, not later valid sessions', () => {
  const result = calculateBreadth(chart(100, null, 102, 103), [stock], 1, afterClose);
  assert.deepEqual(result.history.map(p => p.date), [dates[3]]);
  assert.equal(result.sp500Change, 0.98);
});

test('ignore intraday quotes even if every ticker has a price', () => {
  const result = calculateBreadth(index, [stock], 1, '2025-01-08T19:00:00Z');
  assert.equal(result.date, dates[2]);
  assert.equal(result.stale, false);
});
