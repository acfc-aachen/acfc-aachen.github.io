import test from 'node:test';
import assert from 'node:assert/strict';
import {circleCase,circleQuote,circleRequired} from '../src/data/circle-model.mjs';
import {circleGrid} from '../src/scripts/circle-lab.mjs';
import {calculate,valuationBand} from '../src/data/valuation.mjs';
import {research} from '../src/data/equity-research.mjs';

test('CRCL bank comparison and normalized earnings use distinct P/E bases',()=>{
  const c=calculate(circleQuote);
  assert.deepEqual([c.low,c.base,c.high].map(n=>n.toFixed(2)),['11.87','14.84','28.07']);
  assert.equal(valuationBand(c).side,'above');
  assert.equal(c.flatMultiple,c.close/1.36);
  assert.equal(c.flat,c.flatMultiple*1.23);
  assert.equal(circleCase().net.toFixed(3),'0.272');
  assert.equal(circleCase().equity.toFixed(2),'4.08');
  for(const en of [false,true]) {
    const report=research(en).CRCL;
    assert.ok(report.sections.length>=8);
    assert.ok(report.intro[0].includes(c.base.toFixed(2)));
  }
});

test('CRCL reverse pricing reconciles across rates and multiples',()=>{
  for(const multiple of [12,15,20,25,30,35,40])for(const yieldRate of [.01,.0375,.05]){
    const balance=circleRequired(47.91,{multiple,yieldRate});
    assert.ok(Math.abs(circleCase({balance,multiple,yieldRate}).price-47.91)<1e-8);
  }
  assert.equal(circleCase({balance:50,yieldRate:.01}).price,null);
  assert.equal(circleCase({balance:50,yieldRate:.01}).net,circleCase({balance:50,yieldRate:.01}).pretax);
});

test('Reserve-only matrices omit both ancillary revenue streams in both languages',()=>{
  for(const en of [true,false])for(const pe of [12,15,20]){
    const [head,...rows]=circleGrid(pe,(zh,eng)=>en?eng:zh,n=>n.toFixed(2));
    assert.equal(rows.length,11);
    for(const [units,...values] of rows)values.forEach((value,i)=>{
      const net=Number(units)/(en?1:10)*parseFloat(head[i+1])/100*.38-1;
      assert.equal(value,net<=0?'—':(net*.8*pe/.275).toFixed(2));
    });
  }
});
