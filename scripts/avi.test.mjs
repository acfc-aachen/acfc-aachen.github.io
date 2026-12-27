import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model,profile,rating,matches} from '../src/scripts/avi.mjs';
const d=JSON.parse(readFileSync(new URL('../src/data/avi.json',import.meta.url),'utf8'));
test('AVI scenarios preserve a normalized 0–100 scale',()=>{
  for(const years of [5,10,15,20]) for(const mode of ['base','core','even','noTech']) for(const days of [30,90]){
    const s=model(d,years,mode,days);
    assert.ok(s.scores.length===9 && s.scores.every(x=>Number.isFinite(x)&&x>=0&&x<=100));
    assert.ok(Math.abs(s.weights.reduce((a,b)=>a+b)-100)<1e-8);
    assert.ok(Math.abs(s.scores.reduce((a,v,i)=>a+v*s.weights[i]/100,0)-s.value)<1e-8);
  }
  assert.equal(rating(40,false),'估值合理');
  assert.equal(rating(90,true),'Extremely overvalued');
  assert.ok(!matches(['ABC','',1,null,10,5,20,[],4],'both'));
});
test('AVI 2026-12-24 reference values', {skip:d.asOf!=='2026-12-24'},()=>{
  assert.deepEqual([5,10,15,20].map(y=>model(d,y).value.toFixed(1)),['23.8','27.8','41.0','43.0']);
  const p=profile(d);
  assert.deepEqual([p.pe.count,p.fcf.count,p.both.count,p.comparable],[53,49,35,83]);
  assert.equal(p.both.weight.toFixed(2),'21.99');
  assert.equal(p.cash.toFixed(2),'2.52');
});
