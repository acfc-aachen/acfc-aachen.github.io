import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sentiment, toIso, jsonStatSeries, qqqCalendar, indexComparison, eurUsdSeries, goldDebtSeries, sessions,
} from './market-series.mjs';

const asOf = '2026-01-08T15:00:00Z';
const dates = ['2025-12-31', '2026-01-02', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08'];
function chart(closes, days = dates, adjustedCloses = closes) {
  return { interval: '1d', timestamps: days.map(date => Date.parse(date + 'T14:30:00Z') / 1000), closes, adjustedCloses };
}

test('missing scores, invalid timestamps and true zero are distinct', () => {
  for (const bad of [null, undefined, false, '', '  ', NaN, Infinity, -1, 101]) {
    assert.equal(sentiment(bad), null);
  }
  assert.equal(sentiment('0'), 0);
  assert.equal(toIso(null), null);
  assert.equal(toIso('bad'), null);
  assert.equal(toIso(Date.parse(asOf) / 1000), '2026-01-08T15:00:00.000Z');
});

test('Eurostat accepts negative and zero observations and flags a missing last period', () => {
  const result = jsonStatSeries({
    dimension: { time: { category: { index: { Q1: 0, Q2: 1, Q3: 2, Q4: 3 } } } },
    value: [-0.1, '', 0, null],
  });
  assert.deepEqual(result.history, [{ period: 'Q1', value: -0.1 }, { period: 'Q3', value: 0 }]);
  assert.equal(result.stale, true);
});

test('QQQ skips missing adjusted prices and the next return, without losing the YTD base', () => {
  const c = chart([100, 101, 105, 108, 110, 150], dates, [100, 101, null, 108, 110, 150]);
  const q = qqqCalendar(c, asOf);
  assert.deepEqual(q.history.map(row => row.change), [1, 1.85]);
  assert.equal(q.ytdChange, 10);
  assert.equal(q.bins.reduce((sum, bin) => sum + bin.count, 0), 2);
  assert.equal(q.stale, false);
  c.adjustedCloses[4] = null;
  const partial = qqqCalendar(c, asOf);
  assert.equal(partial.stale, true);
  assert.equal(partial.dailyChange, null);
  assert.equal(partial.ytdChange, 8);
});

test('a missing year-end close cannot be replaced with another date', () => {
  const c = chart([90, null, 100, 110], ['2025-12-30', ...dates.slice(0, 3)]);
  assert.equal(qqqCalendar(c, asOf).ytdChange, null);
  assert.throws(() => indexComparison([{ id: 'sp500', chart: c }], asOf), /year-end/);
});

test('indices preserve gaps and label calendar carries without extending unfinished US prices', () => {
  const result = indexComparison([
    { id: 'sp500', chart: chart([100, 104, 108, null, 120], dates.filter(day => day !== '2026-01-05')) },
    { id: 'shanghai', chart: chart([100, 101, 102, 103, null, 107]) },
  ], asOf);
  assert.equal(result.stale, true);
  assert.equal(result.history[1].carried.sp500, '2026-01-02');
  assert.equal(result.history.at(-2).shanghai, null);
  assert.equal(result.history.at(-2).sp500, null);
  assert.equal(result.history.at(-1).sp500, null);
  assert.equal(result.history.at(-1).shanghai, 107);
  assert.equal(result.series[0].latest.date, '2026-01-06');
});

test('FX keeps London summer dates and excludes unfinished candles', () => {
  const c = { interval: '1d', timestamps: ['2026-07-05T23:00Z', '2026-07-06T23:00Z'].map(d => Date.parse(d) / 1000),
    closes: [1.1, 1.2] };
  const rows = sessions(c, '2026-07-07T10:00Z', 'Europe/London');
  assert.deepEqual(rows.map(row => row.date), ['2026-07-06']);
});

test('FX uses the prior-year date and never bridges a missing daily close', () => {
  const c = chart([1, 1.11, 1.15, null, 1.2, 1.3], ['2025-01-07', ...dates.slice(1)]);
  const fx = eurUsdSeries(c, asOf);
  assert.equal(fx.oneYearChange, 20);
  assert.equal(fx.dailyChange, null);
  assert.equal(fx.yearHigh, 1.2);
  assert.equal(fx.yearLow, 1.11);
  assert.equal(eurUsdSeries(chart([1, 1.1, 1.2], dates.slice(0, 3)), asOf).oneYearChange, null);
});

test('gold requires daily bars, uses matching daily debt and calculates annual change before monthly sampling', () => {
  const days = ['2025-01-07', '2025-01-30', '2026-01-07', '2026-01-08'];
  const c = chart([2000, 2400, 3000, 3300], days);
  const debt = { data: days.map(record_date => ({ record_date, tot_pub_debt_out_amt: '40000000000000' })) };
  const gold = goldDebtSeries(c, debt, asOf);
  assert.equal(gold.oneYearChange, 50);
  assert.equal(gold.history.length, 2);
  assert.equal(gold.history[0].ratio, 60);
  assert.equal(gold.ratio, 75);
  assert.throws(() => goldDebtSeries({ ...c, interval: '1mo' }, debt, asOf), /daily/);
  const delayed = goldDebtSeries(c, { data: debt.data.slice(0, 2) }, asOf);
  assert.equal(delayed.stale, true);
  assert.equal(delayed.date, '2025-01-30');
  assert.equal(delayed.oneYearChange, null);
});
