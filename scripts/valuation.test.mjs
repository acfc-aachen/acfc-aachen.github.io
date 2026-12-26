import {berkshireCase,berkshireRequired} from '../src/data/berkshire-model.mjs';
import {anthropicCase,anthropicRequired,anthropicDCF} from '../src/data/anthropic-model.mjs';
import {spacexCase,spacexRequired} from '../src/data/spacex-model.mjs';
import {math} from '../src/scripts/math.mjs';
import {intelCase,intelRequired} from '../src/data/intel-model.mjs';
import {teslaCase,requiredFleet,vehicleProfit,fleetSizes,annualProfits} from '../src/data/tesla-model.mjs';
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
      const target=stock.m.method==='berkshire'?berkshireCase({industrialPE:stock.hurdle}).price:
        stock.m.method==='anthropic'?anthropicCase({margin:stock.hurdle}).price:
        stock.m.method==='spacex'?spacexCase({rate:stock.hurdle}).price:
        stock.m.method==='intel'?intelCase({multiple:stock.hurdle}).price:
        stock.m.method==='tesla'?teslaCase({fleet:stock.hurdle}).price:stock.price(stock.m.sales28,stock.hurdle);
      assert.ok(Math.abs(target / stock.close - 1.15) < 1e-8);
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

test('GOOGL prices use operating margins while the constant multiple uses consensus EPS', () => {
  const g=calculate(coverage.find(([ticker])=>ticker==='GOOGL'));
  assert.deepEqual([g.low,g.base,g.high,g.flat,g.entry].map(x=>x.toFixed(2)),
    ['206.98','324.72','453.43','361.82','282.37']);
  assert.equal(g.price(750,20,.335).toFixed(2),'329.64');
  assert.equal(g.flatMultiple,292.91/14.92);
  for(const r of [0,.15,.30]) {
    const target=g.close*(1+r);
    assert.ok(Math.abs(g.price(g.requiredRevenue(target),g.m.base)-target)<1e-8);
    assert.ok(Math.abs(g.price(g.m.sales28,g.requiredMultiple(target))-target)<1e-8);
  }
  for(const en of [false,true]) {
    const {sections}=research(en).GOOGL;
    assert.equal(sections.length,11);
    for(const block of sections.flatMap(s=>s.body)) {
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length));
      if(block.rule) assert.ok(formulaRules(en)[block.rule]);
    }
  }
});

test('AMZN separates AI investments from operating earnings and rolls consensus only once',()=>{
  const a=calculate(coverage.find(([ticker])=>ticker==='AMZN'));
  assert.deepEqual([a.low,a.base,a.high,a.flat,a.entry].map(x=>x.toFixed(2)),
    ['190.13','318.76','438.16','372.62','277.18']);
  assert.equal(a.price(1100,23,.164,0).toFixed(2),'285.48');
  assert.equal(a.price(1100,23,(330*.34+770*.08)/1100).toFixed(2),'307.96');
  assert.equal(a.flat,274.21/10.70*14.54);
  assert.equal(valuationBand(a).side,'bear');
  assert.ok(Math.abs(a.m.assets[0].value+a.m.assets[1].value-3.484128662*157.05)<1e-8);
  for (const r of [0,.15,.30]) {
    const target=a.close*(1+r);
    assert.ok(Math.abs(a.price(a.requiredRevenue(target),a.m.base)-target)<1e-8);
    assert.ok(Math.abs(a.price(a.m.sales28,a.requiredMultiple(target))-target)<1e-8);
  }
  for(const en of [false,true]) {
    const {sections}=research(en).AMZN;
    assert.equal(sections.length,13);
    for(const block of sections.flatMap(s=>s.body)) {
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length));
      if(block.rule) assert.ok(formulaRules(en)[block.rule]);
    }
  }
});

test('MCD separates system sales, corporate revenue, operating earnings and dividends',()=>{
  const c=calculate(coverage.find(([ticker])=>ticker==='MCD'));
  const [bear,base,bull]=c.m.scenarios;
  assert.deepEqual([bear.price,base.price,bull.price,c.flat,c.entry,c.totalEntry].map(n=>n.toFixed(2)),
    ['231.02','305.42','379.96','305.14','265.58','272.30']);
  assert.equal((base.revenue*10).toFixed(2),'270.05');
  assert.equal((base.ebit*10).toFixed(2),'143.58');
  assert.equal((100*c.ret).toFixed(1),'6.4');
  assert.equal((100*c.totalRet).toFixed(1),'9.1');
  assert.equal(c.requiredMultiple(c.close*1.15-c.m.dividend).toFixed(2),'22.69');
  for(const r of [0,.15,.30]) {
    const target=c.close*(1+r);
    assert.ok(Math.abs(c.price(c.requiredRevenue(target),c.m.base)-target)<1e-8);
    assert.ok(Math.abs(c.price(c.m.sales28,c.requiredMultiple(target))-target)<1e-8);
  }
  for(const en of [false,true]) {
    const {sections}=research(en).MCD;
    assert.equal(sections.length,17);
    for(const block of sections.flatMap(s=>s.body)){
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length && row.every(v=>typeof v==='string')));
      if(block.formula) assert.ok(formulaRules(en)[block.rule]);
    }
  }
});

test('MSFT separates calendar core earnings, OpenAI and cash dividends',()=>{
  const c=calculate(coverage.find(([ticker])=>ticker==='MSFT'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.entry,c.totalEntry,c.price(516.5,21,.45,0)].map(n=>n.toFixed(2)),
    ['336.31','535.24','754.90','573.16','465.43','468.84','515.11']);
  assert.equal((100*c.ret).toFixed(1),'14.7');
  assert.equal((100*c.totalRet).toFixed(1),'15.5');
  assert.equal(valuationBand(c).side,'bear');
  for(const r of [0,.15,.30]) {
    const target=c.close*(1+r);
    assert.ok(Math.abs(c.price(c.requiredRevenue(target),c.m.base)-target)<1e-8);
    assert.ok(Math.abs(c.price(c.m.sales28,c.requiredMultiple(target))-target)<1e-8);
  }
  for(const en of [false,true]) {
    const {sections}=research(en).MSFT;
    assert.equal(sections.length,20);
    for(const block of sections.flatMap(s=>s.body)){
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length && row.every(v=>typeof v==='string')));
      if(block.formula) assert.ok(formulaRules(en)[block.rule]);
    }
  }
});

test('TSM applies the five-share conversion and premium once and separates local P/E from ADR P/E',()=>{
  const c=calculate(coverage.find(([ticker])=>ticker==='TSM'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.entry,c.totalEntry,c.parity].map(n=>n.toFixed(2)),
    ['211.98','409.03','641.19','444.17','355.67','360.42','320.79']);
  assert.equal((100*c.currentPremium).toFixed(2),'8.52');
  assert.equal((100*c.totalRet).toFixed(1),'19.1');
  assert.equal(c.scenarios[1].adr.toFixed(2),'24.35');
  assert.equal(c.price(8.7,16,.56,.15,33,0).toFixed(2),'389.55');
  assert.equal(c.price(8.7,16,.56,.15,35,.05).toFixed(2),'385.65');
  assert.equal(c.requiredRevenue(c.close*1.15-c.m.dividend).toFixed(2),'8.39');
  assert.equal(c.flatMultiple,c.m.localClose/c.m.consensus27);
  for(const r of [0,.15,.30]) {
    const target=c.close*(1+r);
    assert.ok(Math.abs(c.price(c.requiredRevenue(target),c.m.base)-target)<1e-8);
    assert.ok(Math.abs(c.price(c.m.sales28,c.requiredMultiple(target))-target)<1e-8);
  }
  for(const en of [false,true]) {
    const {sections}=research(en).TSM;
    assert.equal(sections.length,26);
    for(const block of sections.flatMap(s=>s.body)){
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length && row.every(v=>typeof v==='string')));
      if(block.formula) assert.ok(formulaRules(en)[block.rule]);
    }
  }
});

test('KO separates normalized EPS, consensus multiples and dividends across both reports',async()=>{
  const {koDCF}=await import('../src/data/ko-model.mjs');
  const c=calculate(coverage.find(row=>row[0]==='KO'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.totalEntry].map(n=>n.toFixed(2)),['69.00','86.48','108.00','101.34','77.11']);
  assert.equal(valuationBand(c).side,'bull');
  assert.equal((valuationBand(c).position*100).toFixed(1),'64.3');
  assert.equal((c.totalRet*100).toFixed(2),'-5.73');
  assert.equal(c.requiredMultiple(c.close*1.15-c.m.dividend).toFixed(2),'28.19');
  assert.ok(Math.abs(c.price(c.requiredRevenue(c.close),c.m.base)-c.close)<1e-8);
  assert.equal(koDCF(.08,.035).toFixed(2),'82.99');
  assert.throws(()=>koDCF(.035,.035),RangeError);
  for(const en of [false,true]){
    const {sections}=research(en).KO;
    assert.equal(sections.length,27);
    for(const block of sections.flatMap(s=>s.body)){
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length&&row.every(v=>typeof v==='string')));
      if(block.formula) assert.ok(formulaRules(en)[block.rule]);
    }
    assert.ok(!JSON.stringify(sections).includes('NaN'));
  }
});

test('AAPL converts fiscal to calendar EPS before pricing and keeps buybacks and dividends distinct',async()=>{
  const {appleCase,appleCases,appleDCF,impliedAppleGrowth,appleFiscal,appleFY27}=await import('../src/data/apple-model.mjs');
  const c=calculate(coverage.find(row=>row[0]==='AAPL'));
  const b=c.scenarios[1];
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.totalEntry].map(n=>n.toFixed(2)),['224.00','309.60','418.25','375.91','270.16']);
  assert.deepEqual([appleFiscal(appleFY27).eps,b.eps,b.next,b.cy].map(n=>n.toFixed(2)),['9.01','10.22','11.04','10.32']);
  assert.equal(valuationBand(c).side,'bull');
  assert.equal((valuationBand(c).position*100).toFixed(1),'62.6');
  assert.equal((c.totalRet*100).toFixed(2),'-10.12');
  assert.equal(c.requiredMultiple(c.close*1.15-c.m.dividend).toFixed(2),'38.41');
  assert.ok(Math.abs(c.price(c.requiredRevenue(c.close),c.m.base)-c.close)<.16);
  assert.equal(appleCase({...appleCases[1],hm:.385}).price.toFixed(2),'316.80');
  assert.equal(appleDCF(.085,.1).toFixed(2),'298.29');
  assert.equal((impliedAppleGrowth(c.close,.085)*100).toFixed(2),'12.13');
  for(const en of [false,true]){
    const {sections}=research(en).AAPL;
    assert.equal(sections.length,33);
    assert.equal(sections[31].body.find(b=>b.table).table.length,10);
    for(const block of sections.flatMap(s=>s.body)){
      if(block.table) assert.ok(block.table.every(row=>row.length===block.table[0].length&&row.every(v=>typeof v==='string')));
      if(block.formula) assert.ok(formulaRules(en)[block.rule]);
    }
    assert.ok(!/NaN|undefined/.test(JSON.stringify(sections)));
  }
});

test('NVDA preserves the 30 sections and uses core EPS for both years and unrounded multiples',()=>{
  const c=calculate(coverage.find(row=>row[0]==='NVDA'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.totalEntry].map(x=>x.toFixed(2)),['70.79','196.10','371.07','151.93','171.39']);
  assert.equal(c.scenarios[1].eps.toFixed(4),'15.0843');
  assert.equal(c.requiredRevenue(c.close*1.15-c.m.dividend).toFixed(1),'595.0');
  assert.equal(c.requiredRevenue(c.close,10).toFixed(1),'663.8');
  assert.equal(valuationBand(c).side,'bear');
  for(const en of [false,true]) {
    const {sections,intro}=research(en).NVDA;
    assert.equal(sections.length,30);
    assert.ok(intro.length);
    const blocks=sections.flatMap(s=>s.body);
    for(const b of blocks) if(b.table) assert.ok(b.table.every(row=>row.length===b.table[0].length));
    if(!en) {
      assert.equal(blocks.filter(b=>b.table).length,35);
      assert.equal(blocks.flatMap(b=>b.math||[]).length,67);
      assert.equal(intro.length,3);
      assert.match(sections.at(-1).body.at(-1),/240至270美元/);
    }
  }
});

test('Tesla separates SOTP from constant P/E and discounts eight years of fleet growth',()=>{
  const c=calculate(coverage.find(row=>row[0]==='TSLA'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.entry].map(x=>x.toFixed(2)),['24.32','171.58','523.23','567.00','149.20']);
  const b=c.scenarios[1];
  assert.deepEqual([b.core,b.pv,b.terminal,b.robotaxi,b.optimus].map(x=>(x*10).toFixed(2)),['2832.48','-96.56','3004.89','2908.33','436.14']);
  assert.deepEqual(b.flows.map(x=>(10*x).toFixed(2)),['-34.51','-36.05','-39.12','-45.26','-44.02','-2.40','36.10','72.96']);
  assert.equal(valuationBand(c).side,'bull');
  assert.equal(Math.round(requiredFleet(c.close)*100),730);
  assert.equal(Math.round(c.hurdle*100),871);
  assert.equal(requiredFleet(c.close,{unit:0}),null);
  for(const [paid,fare,result] of [[.7,1.3,14880],[.5,1.3,2400],[.4,1.3,-4800],[.7,1,4800]]){
    assert.equal(Math.round(vehicleProfit(paid,fare)),result);
  }
});
test('Tesla report keeps all sections and the 30 sensitivity cells match the calculator',()=>{
  for(const en of [false,true]){
    const {sections}=research(en).TSLA;
    assert.equal(sections.length,40);
    const blocks=sections.flatMap(s=>s.body);
    for(const b of blocks)if(b.table) assert.ok(b.table.every(row=>row.length===b.table[0].length));
    if(!en){
      assert.equal(blocks.filter(b=>b.table).length,44);
      assert.equal(blocks.flatMap(b=>b.math||[]).length,147);
      assert.match(sections.at(-1).body.at(-1),/持续跟踪技术进展/);
    }
    const grid=sections[33].body.find(b=>b.fleetMatrix).table;
    annualProfits.forEach((unit,i)=>fleetSizes.forEach((fleet,j)=>{
      assert.equal(grid[i+1][j+1].replaceAll('*',''),'$'+Math.round(teslaCase({unit,fleet}).price));
    }));
  }
});

test('Intel reconciles operating income, shareholder earnings and the separate constant P/E case',()=>{
  const c=calculate(coverage.find(row=>row[0]==='INTC'));
  const two=x=>x.toFixed(2);
  assert.deepEqual(c.scenarios.map(x=>two(x.revenue)),['71.00','82.00','94.50']);
  assert.deepEqual(c.scenarios.map(x=>two(x.ebit)),['9.95','17.30','25.15']);
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.entry,c.base/1.11].map(two),['20.45','47.78','85.51','95.12','41.55','43.05']);
  assert.equal(valuationBand(c).side,'bull');
  assert.equal(two(intelCase({foundry:0}).price),'60.64');
  for(const r of [0,.15,.3]){
    const target=c.close*(1+r);
    const x=intelRequired(target);
    for(const k of ['dc','multiple','foundry'])assert.ok(Math.abs(intelCase({[k]:x[k]}).price-target)<1e-8);
  }
  assert.equal(two(intelRequired(c.close*1.15).foundry*10),'16.68');
});

test('Intel report preserves 37 sections, 42 tables and 108 lines of math',()=>{
  const {sections}=research(false).INTC;
  assert.equal(sections.length,37);
  assert.equal(research(true).INTC.sections.length,37);
  const blocks=sections.flatMap(s=>s.body);
  const tables=blocks.filter(b=>b.table).map(b=>b.table);
  assert.equal(tables.length,42);
  assert.equal(blocks.flatMap(b=>b.math||[]).length,108);
  for(const rows of tables)for(const row of rows)assert.equal(row.length,rows[0].length);
  for(const [amount,price] of sections[26].body.find(x=>x.table).table.slice(1)){
    const foundry=parseFloat(amount)/10;
    assert.equal('$'+intelCase({foundry}).price.toFixed(2),price.replaceAll('*',''));
  }
  const [header,...grid]=sections[30].body.find(b=>b.table).table;
  const number=s=>parseFloat(s.replace(/[$*]/g,''));
  for(const [eps,...values] of grid)values.forEach((v,j)=>{
    assert.ok(Math.abs(number(eps)*number(header[j+1])-number(v))<.051);
  });
  assert.equal(sections[31].title,'悲观、基准、乐观三种情景');
  assert.equal(tables.at(-1)[6][1],'**$47.78**');
});

test('SpaceX reconciles segment values, reverse pricing and all forty sensitivity cells',()=>{
  const c=calculate(coverage.find(row=>row[0]==='SPCX'));
  const two=x=>x.toFixed(2);
  assert.deepEqual([c.low,c.base,c.high,c.entry].map(two),['37.54','121.61','271.01','105.75']);
  assert.equal(two(c.scenarios[1].revenue*10),'3216.12');
  for(const target of [c.close,c.close*1.15,300,500]){
    const x=spacexRequired(target);
    for(const k of ['gw','rate','billed','aiMultiple'])assert.ok(Math.abs(spacexCase({[k]:x[k]}).price-target)<1e-8);
  }
  const {sections}=research(false).SPCX, blocks=sections.flatMap(s=>s.body);
  assert.equal(sections.length,57);
  assert.equal(blocks.filter(b=>b.table).length,56);
  assert.equal(blocks.flatMap(b=>b.math||[]).length,166);
  const grid=sections[40].body.find(b=>b.table).table;
  for(const [i,row] of grid.slice(1).entries())for(const [j,value] of row.slice(1).entries()){
    assert.equal('$'+two(spacexCase({rate:26+i*2,billed:(55+j*5)/100}).price),value.replaceAll('*',''));
  }
});

test('Equations use MathML for division, nested fractions, powers and sums',()=>{
  assert.match(math('P₂₀₂₇ = (X + Y) ÷ N'),/<msub>.*2027.*<mfrac>/);
  assert.match(math('∑[t=1]^(5) {X[t]|(1+r)^(t)}'),/<munderover>.*<mfrac>.*<msup>/);
  assert.equal(math('{{x|y}+z|w}').split('<mfrac>').length,3);
  assert.ok(!math('<img>').includes('<img>'));
  assert.match(math('P₂₀₂₇ ÷ $94.07'),/<mrow><mn>\$94\.07<\/mn><\/mrow><\/mfrac>/);
  assert.match(math('Σₜ₌₁⁵ Fₜ ÷ (1+r)ᵗ'),/<munderover>.*<mfrac>/);
  for(const en of [false,true]){
    const notes=research(en);
    const all=Object.values(formulaRules(en)).map(r=>r[0]);
    for(const ticker of Object.keys(models))for(const s of notes[ticker].sections)
      for(const b of s.body)all.push(...(b.math||[]),...(b.formula?[b.formula]:[]));
    for(const expr of all)assert.ok(math(expr).startsWith('<math'),expr);
  }
});

test('ANT reconciles the discounted cases, reverse valuation and both sensitivity tables',()=>{
  const c=calculate(coverage.find(row=>row[0]==='ANT'));
  const two=x=>x.toFixed(2);
  assert.deepEqual([c.low,c.base,c.high,c.entry,c.flat,c.base/1.12].map(two),
    ['30.54','114.55','253.33','99.60','295.36','102.27']);
  for(const target of [c.close,c.close*1.15,200,300]){
    const x=anthropicRequired(target);
    for(const k of ['revenue','margin','multiple'])assert.ok(Math.abs(anthropicCase({[k]:x[k]}).price-target)<1e-8);
  }
  const {sections}=research(false).ANT, blocks=sections.flatMap(s=>s.body);
  assert.equal(sections.length,52);
  assert.equal(blocks.filter(b=>b.table).length,61);
  const lines=blocks.flatMap(b=>b.math||[]);
  assert.equal(lines.length,171);
  for(const line of lines)assert.match(math(line),/^<math/,line);
  function checkGrid(section,price){
    const grid=sections[section-1].body.find(b=>b.table).table;
    for(const [i,row] of grid.slice(1).entries())for(const [j,value] of row.slice(1).entries()){
      assert.equal('$'+two(price(i,j)),value.replaceAll('*',''),[section,i,j].join('/'));
    }
  }
  checkGrid(37,(i,j)=>anthropicCase({revenue:[180,210,230.208,251.232,280,320][i],margin:(20+5*j)/100}).price);
  checkGrid(43,(i,j)=>anthropicDCF((12+3*i)/100,(10+j)/100).price);
});

test('BRK.B prices, book multiple, reverse valuation and dated report reconcile',()=>{
  const c=calculate(coverage.find(row=>row[0]==='BRK.B'));
  assert.deepEqual([c.low,c.base,c.high,c.flat,c.entry,c.base/1.09,c.book].map(x=>x.toFixed(2)),
    ['417.11','565.75','694.53','648.22','491.96','519.04','394.47']);
  assert.equal(valuationBand(c).side,'bull');
  for(const target of [c.close,c.close*1.15,c.close*1.30]){
    const x=berkshireRequired(target);
    for(const k of ['industrialPE','portfolioReturn'])assert.ok(Math.abs(berkshireCase({[k]:x[k]}).price-target)<1e-8);
    assert.ok(Math.abs(x.pb*c.book-target)<1e-8);
  }
  const {sections}=research(false)['BRK.B'], blocks=sections.flatMap(s=>s.body);
  assert.equal(sections.length,52);
  assert.equal(blocks.filter(b=>b.table).length,58);
  const expressions=blocks.flatMap(b=>b.math||[]);
  assert.equal(expressions.length,213);
  for(const expr of expressions)assert.ok(math(expr).startsWith('<math'),expr);
  const grid=sections[39].body.find(b=>b.table).table;
  [-.2,0,.07,.2,.3].forEach((portfolioReturn,i)=>[14,17,20,23].forEach((industrialPE,j)=>{
    assert.equal(grid[i+1][j+1].replaceAll('**',''),'$'+berkshireCase({portfolioReturn,industrialPE}).price.toFixed(2));
  }));
});
