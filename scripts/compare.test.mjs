import test from 'node:test';
import assert from 'node:assert/strict';
import { indicators, bars, breadth, holdings } from './compare.mjs';

test('completed New York sessions only, no incomplete bars',()=>{
  const t=Date.parse('2026-12-31T14:30Z')/1000;
  const c={timestamps:[t-86400,t],quote:{open:[1,1],high:[1,2],low:[1,1],close:[2,2],volume:[100,100]}};
  assert.equal(bars(c,'2026-12-31T21:29Z').length,0);
  assert.deepEqual(bars(c,'2026-12-31T21:31Z'),[['2026-12-31',1,2,1,2,100]]);
});
test('22-day highest close, volume mean, stress flag',()=>{
 const rows=Array.from({length:80},(_,i)=>[i,100,101,i===79?80:99,100,i]);
 const out=indicators(rows);
 assert.equal(out[20][7],null);
 assert.deepEqual(out[79].slice(6),[70,20,1]);
});
test('each breadth window has independent coverage, ties excluded from numerator',()=>{
 const days=Array.from({length:200},(_,i)=>i);
 const map=new Map(days.map(i=>[i,i+1]));
 const prices=new Map(days.slice(0,9).map(i=>[i,map]));
 const names=days.slice(0,10);
 assert.deepEqual(breadth(days,names,prices).at(-1),[100,100,100]);
 map.delete(4);
 assert.deepEqual(breadth(days,names,prices).at(-1),[100,100,null]);
 prices.delete(2);
 assert.deepEqual(breadth(days,names,prices).at(-1),[null,null,null]);
 assert.deepEqual(breadth(days,[1],new Map([[1,new Map(days.map(i=>[i,10]))]])).at(-1),[0,0,0]);
});
test('reject HTML in place of holdings',()=>assert.throws(()=>holdings('<html>')));

import {viewport,magnify} from '../src/scripts/compare-window.mjs';
test('zoom retains the candle under the pointer except when clamped',()=>{
 const view=viewport(1254,252,600);
 for(const f of [0,.15,.5,.89,1]){
   const candle=v=>v.first+Math.min(v.count-1,Math.floor(v.count*f));
   for(const factor of [.1,.8,1.25,1.4])assert.equal(candle(view),candle(magnify(1254,view,f,factor)));
 }
});
test('panning and zooming clamp to available history and 10 daily candles',()=>{
 assert.deepEqual(viewport(1254,252,1254),{first:1002,count:252});
 assert.deepEqual(viewport(1254,504,-5),{first:0,count:504});
 const full=magnify(1254,viewport(1254,252,10),.3,8);
 assert.deepEqual(full,{first:0,count:1254});
 assert.deepEqual(magnify(1254,full,1,.001),{first:1244,count:10});
});
