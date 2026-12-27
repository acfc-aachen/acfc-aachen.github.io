import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareDays,chartWindow } from '../src/scripts/avi-comparison.mjs';
import { model } from '../src/scripts/avi.mjs';
const read = file=>JSON.parse(readFileSync(new URL('../src/data/'+file+'.json',import.meta.url),'utf8'));
const history=read('avi-history');
const d=read('avi');
test('AVI overlay preserves exact dates, the latest daily CNN value and missing data',()=>{
  const cnn={history:[{date:'2026-12-01',value:0},{date:'2026-12-03',value:80},{date:'2026-12-05',value:null},
    {date:'2026-12-24',value:49},{date:'2026-12-26',value:99}],asOf:'2026-12-24T23:59:55Z',score:54.3};
  const rows=compareDays(cnn,{peReference:{'2026-12-01':0,'2026-12-02':3},avi:{}},'2026-12-24',27.8);
  assert.deepEqual(rows.map(r=>[r.cnn,r.avi,r.pe]),[[0,null,0],[80,null,null],[54.3,27.8,null]]);
  assert.equal(chartWindow(rows,10).pts.length,1);
  assert.equal(chartWindow(rows,365).cnnPath.match(/M/g).length,2);
  assert.equal(chartWindow(compareDays(null,history,'2026-12-24',27.8),365).pts[0].cnn,null);
});
test('The PE reference uses the ten-year ranks, separate from the nine-factor score',()=>{
  if (d.asOf==='2026-12-24') {
    const [pe,premium]=d.d[10];
    assert.ok(Math.abs(history.peReference[d.asOf]-(pe*0.7+premium*0.3))<1e-5);
    assert.ok(Math.abs(model(d).value-history.avi[d.asOf])<1e-5);
  }
});
