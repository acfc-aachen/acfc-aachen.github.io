import { coverage, calculate } from '../data/valuation.mjs';

const en=document.documentElement.lang==='en';
const t=(zh,english)=>en?english:zh;
const money=x=>'$'+x.toFixed(2);
const pct=x=>(x>0?'+':'')+(100*x).toFixed(1)+'%';
const tone=x=>x>=0?'gain':'loss';
const sales=x=>en?'$'+x.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'B':+(x*10).toFixed(2)+' 亿美元';
const rows=coverage.map(calculate);
const ready=rows.filter(c=>c.m);
const pending=rows.filter(c=>!c.m);
const history=s=>'https://stockanalysis.com/stocks/'+s.toLowerCase()+'/history/';
const source=(name,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>';
const q=s=>document.querySelector(s);
const selected=ready.find(c=>'#'+c.symbol===location.hash) || ready[0];

q('#desk').innerHTML=`
<section class="panel overview">
  <div class="top">
    <h2>${t('估值对照','Valuation overview')} <small>${ready.length} / ${rows.length}</small></h2>
    <label>${t('排序','Sort by')}
      <select id="sort"><option value="ret">${t('基准回报','Base return')}</option><option value="flatRet">${t('倍数不变回报','Constant multiple')}</option><option value="gap">${t('分歧从小到大','Smallest gap')}</option><option value="symbol">${t('股票代码','Ticker')}</option></select>
    </label>
  </div>
  <div class="list"></div>
  <div class="hint">${t('选择公司查看下方测算。参考价为按基准目标价倒推、对应 15% 持有期回报的价格。','Select a company to inspect the model. The reference price targets a 15% holding-period return in the base case.')}</div>
</section>
<div id="research"></div>
<details class="panel pending">
  <summary>${t('待研究公司','Awaiting research')} <small>${pending.length}</small></summary>
  <div class="queue">${pending.map(c=>`<div><span><b>${c.symbol}</b>${c.name}</span>${source(money(c.close),history(c.symbol))}</div>`).join('')}</div>
  <p>${t('仅列收盘价。点击价格查看历史数据。','Closing prices only. Each price links to its historical data.')}</p>
</details>
<details class="panel notes">
  <summary>${t('数据与估值方法','Data and methods')}</summary>
  <p>${t('本页使用 2026 年 12 月 23 日美股收盘价和 12 月 24 日整理的预测。数据来源链接可能更新。估值倍数和未来股数为模型假设。','Prices reflect the US close on 23 December 2026. Forecasts were compiled on 24 December and linked sources may change. Multiples and future share counts are assumptions.')}</p>
  <p>${t('基准情景使用假设的 2027 年底远期倍数。倍数不变情景将当前基于 2027 年收入的倍数移至 2028 年收入，按预计股数重算。两者互相独立，倍数不变的结果可能高于乐观情景。','The base case assumes a new year-end 2027 forward multiple. The constant case applies the current multiple on 2027 sales to 2028 sales with projected shares. This independent comparison can exceed the bull case.')}</p>
  <p>${t('每股回报按目标价相对收盘价的变化计算。基准目标价除以 1.15 得出参考价。情景区间不表示概率或回报承诺。','Returns are price changes from the closing quote. The reference price is the base target divided by 1.15. Scenarios do not imply probabilities or guaranteed returns.')}</p>
</details>`;

function list(){
  const key=q('#sort').value;
  const score=c=>key==='gap'?-Math.abs(c.flatRet-c.ret):c[key];
  const sorted=ready.slice().sort((a,b)=>key==='symbol'?a.symbol.localeCompare(b.symbol):score(b)-score(a));
  q('.list').innerHTML=sorted.map(c=>`<button class="row" type="button" aria-controls="research" data-symbol="${c.symbol}">
    <span class="ticker"><b>${c.symbol}</b>${c.name}</span>
    <span><small>${t('收盘价','Close')}</small>${money(c.close)}</span>
    <span><small>${t('基准目标','Base price')}</small>${money(c.base)}</span>
    <span class="${tone(c.ret)}"><small>${t('基准回报','Base return')}</small>${pct(c.ret)}</span>
    <span class="${tone(c.flatRet)}"><small>${t('倍数不变','Flat multiple')}</small>${pct(c.flatRet)}</span>
    <span><small>${t('15% 回报参考价','15% reference')}</small>${money(c.entry)}</span>
  </button>`).join('');
  mark();
}
function mark(){
  document.querySelectorAll('.row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.symbol===active.symbol)));
}
let active=selected;
q('#sort').addEventListener('change',list);
q('.list').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button) return;
  active=ready.find(c=>c.symbol===button.dataset.symbol);
  window.history.replaceState(null,'','#'+active.symbol);
  mark();
  render();
});
function render(){
  const c=active, m=c.m, rocket=c.symbol==='RKLB';
  const unit=rocket?'EV / Revenue':'P/S';
  const cases=[
    [t('悲观','Bear'),c.low,m.low[1]],
    [t('基准','Base'),c.base,m.base],
    [t('乐观','Bull'),c.high,m.high[1]],
    [t('倍数不变','Constant'),c.flat,c.flatMultiple]
  ];
  const limit=Math.max(.5,...cases.map(([,p])=>Math.abs(p/c.close-1)));
  const metrics=[
    [t('2027 → 2028 预计营收','2027 → 2028 sales estimates')+(rocket?t(' · 原有业务',' · legacy business'):''),sales(m.sales27)+' → '+sales(m.sales28)],
    [t('当前 → 预计股数','Shares now → projected'),en?+(m.sharesNow*1000).toFixed(2)+'M → '+m.shares27*1000+'M':+(m.sharesNow*10).toFixed(4)+' 亿 → '+m.shares27*10+' 亿'],
    [t('达到 15% 回报所需倍数','Multiple for a 15% return'),c.hurdle.toFixed(1)+'× '+unit],
    [t('关注指标','Watch for'),rocket?t('Neutron 首飞、订单交付与股权稀释','Neutron debut, deliveries and dilution'):t('AI 算力交付、资本支出与现金流','AI capacity, capital spending and cash flow')]
  ];
  const model=rocket?t('分部估值','Sum of the parts'):t('远期市销率','Forward price-to-sales');
  const formula=rocket?t('原有业务收入 × 倍数，加 Iridium 企业价值，扣除集团净债务，再除以预计股数。','Multiply legacy sales by the EV/sales multiple, add Iridium enterprise value, subtract net debt and divide by projected shares.'):t('2028 年预计收入 × 远期市销率 ÷ 2027 年底预计股数。','Multiply 2028 sales by the forward P/S multiple and divide by projected shares at year-end 2027.');
  const assumptions=rocket?t('原有业务收入预测按未含 Iridium 处理。基准按 Iridium 经营 EBITDA 6.33 亿美元的 10 倍估值，净债务假设 5 亿美元。悲观情景下 Iridium 估值降至 50 亿美元。','The forecast is treated as excluding Iridium. Iridium is valued at 10× projected operating EBITDA of $633M, with $500M group net debt. Its bear case value is $5B.'):t('基准假设估值随资本开支增加回落至 22 倍，乐观情景假设市场仍愿给出 28 倍。AI 合同按交付节奏计入预期，不额外叠加合同总额。','The base case models a decline to 22× as investment rises. The bull case assumes 28×. The AI contract is not added separately to forecast sales.');
  q('#research').innerHTML=`
    <div class="section-title"><h2>${c.name} <small>${c.symbol}</small></h2><span>${model}</span></div>
    <div class="split">
      <section class="panel graph">
        <h3>${t('股价情景','Price scenarios')}</h3>
        <div class="chart labels"><span>${t('情景','Case')}</span><span>${t('回报分布','Price return')}</span><span>${t('目标价','Price')}</span><span>${t('回报','Return')}</span></div>
        ${cases.map(([label,price,mult])=>{
          const r=price/c.close-1,w=Math.abs(r)*50/limit;
          return `<div class="chart"><span>${label}<small>${+mult.toFixed(2)}×</small></span><div class="track ${tone(r)}" aria-hidden="true"><i style="left:${r<0?50-w:50}%;width:${w}%"></i></div><b>${money(price)}</b><b class="${tone(r)}">${pct(r)}</b></div>`;
        }).join('')}
        <p>${t('中线为 0% 回报。悲观与乐观情景的营收假设分别为 ','The centre line is zero return. Bear and bull sales are ')}${sales(m.low[0])} / ${sales(m.high[0])}${rocket?t('（原有业务）',' (legacy business)'):''}${t('。','.')}</p>
      </section>
      <section class="panel lab">
        <div class="top"><h3>${t('调整假设','Test assumptions')}</h3><button type="button" id="reset">${t('恢复基准','Reset')}</button></div>
        <label for="rev">${rocket?t('2028 原有业务收入','2028 legacy sales'):t('2028 营收','2028 revenue')} <output id="sales"></output></label>
        <input id="rev" type="range" min="${Math.floor(m.sales28*600)}" max="${Math.ceil(m.sales28*1500)}" step="1" value="${Math.round(m.sales28*1000)}">
        <label for="mult">${unit} <output id="multiple"></output></label>
        <input id="mult" type="range" min="5" max="45" step="0.5" value="${m.base}">
        <div class="result" aria-live="polite"></div>
        <p>${rocket?t('此处固定 Iridium 企业价值 63.3 亿美元。','Iridium stays at $6.33B in this calculator.'):t('调整只影响此处的测算。','Changes apply only to this calculator.')}</p>
      </section>
    </div>
    <section class="panel model">
      <h3>${t('估值依据','Model inputs')}</h3>
      <dl>${metrics.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <p>${formula} ${assumptions}</p>
      <div class="sources">${source(t('历史收盘价','Price history'),history(c.symbol))}${m.sources.map(([n,url])=>source(n,url)).join('')}</div>
    </section>`;
  const rev=q('#rev'), mult=q('#mult');
  function update(){
    const revenue=Number(rev.value)/1000, multiple=Number(mult.value);
    const price=c.price(revenue,multiple),r=price/c.close-1;
    q('#sales').textContent=sales(revenue);
    rev.setAttribute('aria-valuetext',sales(revenue));
    q('#multiple').textContent=multiple+'×';
    q('.result').innerHTML=`<span><small>${t('模拟目标价','Model price')}</small>${money(price)}</span><span class="${tone(r)}"><small>${t('模拟回报','Return')}</small>${pct(r)}</span>`;
  }
  rev.oninput=mult.oninput=update;
  q('#reset').onclick=()=>{rev.value=rev.defaultValue;mult.value=mult.defaultValue;update()};
  update();
}
list();
render();
