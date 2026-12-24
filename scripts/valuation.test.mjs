import { research } from '../src/data/equity-research.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, coverage, models } from '../src/data/valuation.mjs';

test('Coverage lists unique tickers with prices, and only modeled companies have targets', () => {
  const names = new Set(coverage.map(r => r[0]));
  assert.equal(names.size, coverage.length);
  for (const ticker of Object.keys(models)) assert.ok(names.has(ticker));
  for (const row of coverage) {
    const stock = calculate(row);
    assert.ok(stock.close > 0);
    if (!stock.m) assert.equal(stock.base, undefined);
    else {
      assert.ok(stock.low < stock.base && stock.base < stock.high);
      assert.ok(Math.abs(stock.price(stock.m.sales28, stock.hurdle) / stock.close - 1.15) < 1e-8);
      assert.ok(Math.abs(stock.base / stock.entry - 1.15) < 1e-8);
    }
  }
});

test('NET uses equity sales multiples and RKLB strips out Iridium before rolling the multiple', () => {
  const { NET, RKLB } = Object.fromEntries(coverage.map(row => [row[0], calculate(row)]));
  assert.equal(NET.flatMultiple, NET.close * NET.m.sharesNow / NET.m.sales27);
  const r = RKLB.m;
  assert.equal(RKLB.flatMultiple, (RKLB.close * r.sharesNow + r.debt - r.otherEV) / r.sales27);
  assert.equal(RKLB.base, (r.sales28 * r.base + r.otherEV - r.debt) / r.shares27);
});

test('Every valued company has sourced research in both languages', () => {
  for (const en of [false, true]) {
    const notes = research(en);
    for (const ticker of Object.keys(models)) {
      const sections = notes[ticker]?.sections;
      assert.ok(sections?.length, ticker);
      for (const section of sections) {
        assert.ok(section.title && section.body?.length, ticker);
        assert.ok(section.refs?.length, section.title);
        for (const key of section.refs) {
          const [label, url] = notes.references[key] ?? [];
          assert.ok(label && new URL(url).protocol === 'https:', key);
        }
      }
    }
  }
});
