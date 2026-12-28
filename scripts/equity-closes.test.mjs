import test from 'node:test';
import assert from 'node:assert/strict';
import {selectClose,refreshEquities} from './equity-closes.mjs';
import {coverage,calculate,valuationBand} from '../src/data/valuation.mjs';

const chart = symbol => ({
  meta:{symbol:symbol.replace('.','-'),currency:'USD',instrumentType:'EQUITY'},
  interval:'1d',timestamps:['2026-12-24','2026-12-28'].map(d=>Date.parse(d+'T14:30Z')/1000),
  closes:[120,130.239]
});
test('ignore intraday prices and reject currency or date regressions',()=>{
  const data=chart('BRK.B'), prior={date:'2026-12-24'};
  assert.equal(selectClose('BRK.B',data,prior,'2026-12-28T20:59Z').close,120);
  assert.equal(selectClose('BRK.B',data,prior,'2026-12-29T05:17Z').close,130.24);
  assert.throws(()=>selectClose('BRK.B',data,{date:'2026-12-29'},'2026-12-30T05:17Z'));
  data.meta.currency='EUR';
  assert.throws(()=>selectClose('BRK.B',data,prior,'2026-12-29T05:17Z'));
});
test('retain individual failed quotes while updating others',async()=>{
  const result=await refreshEquities({NET:{date:'2026-12-24',close:400}},
    s=>s==='NET'?null:chart(s),'2026-12-29T05:17Z');
  assert.deepEqual(result.NET,{date:'2026-12-24',close:400,stale:true});
  assert.equal(result.AAPL.close,130.24);
});
test('price updates move valuation markers and returns across coverage',()=>{
  for(const row of coverage){
    const c=calculate(row);
    if(!c.m) continue;
    const at=p=>calculate([c.symbol,c.name,p]);
    const a=at((c.low+c.base)/2), b=at((c.high+c.base)/2);
    assert.ok(valuationBand(a).marker<valuationBand(b).marker && a.ret>b.ret,c.symbol);
    assert.equal(a.base,b.base,c.symbol);
  }
});
