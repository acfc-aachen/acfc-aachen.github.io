import { research } from '../src/data/equity-research.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, coverage, models, valuationBand, formulaRules } from '../src/data/valuation.mjs';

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

test('Price position uses the actual base, and only the marker is clamped', () => {
  const band = close => valuationBand({low:10,base:40,high:50,close});
  assert.equal(band(35).side, 'bear');
  assert.equal(band(40).side, 'base');
  assert.equal(band(45).side, 'bull');
  assert.equal(band(40).pivot, 0.75);
  assert.equal(band(45).premium, 0.125);
  assert.equal(band(5).marker, 0);
  assert.equal(band(5).side, 'below');
  assert.equal(band(60).marker, 1);
  assert.equal(band(60).side, 'above');
  assert.equal(band(60).position, 1.25);
  assert.equal(valuationBand({close:35}), null);
  for (const row of coverage) {
    const c = calculate(row), b = valuationBand(c);
    if (!c.m) assert.equal(b, null);
    else assert.ok(Math.abs((1+b.premium)*(1+c.ret)-1) < 1e-8);
  }
});

test('The original equations cover each calculation in the Chinese discussion', () => {
  const notes = research(false), rules = formulaRules(false);
  for (const ticker of Object.keys(models)) {
    const formulas = notes[ticker].sections.flatMap(s=>s.body).filter(b=>b.formula);
    assert.ok(formulas.length);
    for (const b of formulas) {
      assert.ok(rules[b.rule]?.every(text=>text.length > 0), b.formula);
    }
  }
  const historic = calculate(['RKLB','Rocket Lab',57.40]);
  assert.equal(historic.flatMultiple.toFixed(2),'26.58');
  assert.equal(historic.flat.toFixed(2),'71.17');
  assert.equal(historic.price(1.762,26.58).toFixed(2),'71.17');
});
