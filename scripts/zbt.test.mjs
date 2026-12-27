import test from 'node:test';
import assert from 'node:assert/strict';
import {thrusts,basket,outcome,series} from './zbt.mjs';
const seed=Array(30).fill(39);
const run=a=>thrusts(a.map((p,i)=>p==null?null:{date:String(i),up:p,down:100-p}));
test('ZBT is a strict, one-shot crossing after a qualifying low',()=>{
  const r=run([...seed,100,100,100,100,100]);
  assert.equal(r.filter(v=>v.signal).length,1);
  assert.equal(r.find(v=>v.signal).age,3);
  assert.equal(r[0].remaining,10);
  assert.ok(Math.abs(r[1].value-(.39+.61*2/11))<1e-7);
  assert.ok(!run([...Array(30).fill(40),100,100,100,100]).some(v=>v.signal));
  assert.ok(!run([...seed,null,...Array(40).fill(90)]).some(v=>v.signal));
});
test('Window accepts day ten but not eleven; new lows restart it',()=>{
  const hit=a=>run(a).find(v=>v.signal);
  assert.equal(hit([...seed,...Array(7).fill(50),100,100,100])?.age,9);
  assert.equal(hit([...seed,...Array(8).fill(50),100,100])?.age,10);
  assert.equal(hit([...seed,...Array(9).fill(50),100,100]),undefined);
  assert.equal(hit([...seed,...Array(8).fill(50),0,0,100,100,100])?.age,3);
});
test('Use same monthly membership on both closes; exclude ties and partial quotes',()=>{
  const dates=['2026-03-31','2026-04-01'];
  const stocks=new Map(Array.from({length:10},(_,i)=>[String(i),new Map([[dates[0],10],[dates[1],i<6?11:i===6?8:10]])]));
  const lists={'2026-04':[...stocks.keys()]};
  stocks.delete('9');
  assert.deepEqual(basket(dates,lists,stocks)[1],{date:dates[1],up:6,down:1,covered:9,total:10});
  stocks.delete('8');
  assert.equal(basket(dates,lists,stocks)[1],null);
});
test('Anniversaries fall on the next session and never substitute missing data',()=>{
  const d=['2023-08-31','2024-03-01','2024-09-03'];
  const p=new Map([[d[0],100],[d[1],108],[d[2],95]]);
  assert.equal(outcome(d[0],6,d,p),8);
  assert.equal(outcome(d[0],12,d,p),-5);
  assert.equal(outcome(d[1],12,d,p),null);
  assert.equal(outcome(d[0],6,d,new Map()),null);
  assert.throws(()=>series([],d,p,p));
});
