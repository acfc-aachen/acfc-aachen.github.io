import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,stats} from '../src/scripts/zbt-chart.mjs';
test('Shared dates, missing points, signal markers and calendar ranges',()=>{
  const rows=[
    {points:[['2026-10-01',.51],['2026-12-23',.39],['2026-12-24',.621]],events:[{date:'2026-12-24'}]},
    {points:[['2026-10-01',.68],['2026-12-24',.4]],events:[]},{points:[],events:[]}];
  const grid=layout(rows,180);
  assert.deepEqual(grid.pts[1].values,[.39,null,null]);
  assert.equal(grid.plots[0].marks[0][0],100);
  assert.equal(grid.plots[1].path.match(/M/g).length,2);
  assert.equal(grid.plots[2].path,'');
  assert.equal(grid.labels.at(-1),'12-24');
  assert.equal(layout(rows,30).pts.length,2);
  assert.equal(layout([],180),null);
});
test('Unmatured results are excluded, not counted as losses',()=>{
  const events=[{returns:[null]},{returns:[-1]},{returns:[5]}];
  assert.deepEqual(stats(events,0),{wins:1,n:2,avg:2});
  assert.equal(stats(events,1),null);
});
