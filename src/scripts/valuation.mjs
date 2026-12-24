import { research } from '../data/equity-research.mjs';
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
const reports=research(en);
const fromURL=()=>rows.find(c=>'#'+c.symbol===location.hash) || ready[0];
let active=fromURL();
q('#desk').innerHTML=`
  <aside class="rail" aria-label="${t('股票列表','Watchlist')}">
    <div class="railhead"><b>${t('股票列表','Companies')} · ${rows.length}</b><span>${t('美元收盘价','Close · USD')}</span></div>
    <label class="picker">${t('选择股票','Company')}<select id="picker">${rows.map(c=>`<option value="${c.symbol}">${c.symbol} · ${c.name}${c.m?'':t('（待研究）',' (pending)')}</option>`).join('')}</select></label>
    <div class="railbody">
      <label class="order">${t('研报排序','Sort reports')}
        <select id="sort"><option value="ret">${t('基准回报','Base return')}</option><option value="flatRet">${t('倍数不变','Flat multiple')}</option><option value="gap">${t('分歧从小到大','Smallest gap')}</option><option value="symbol">${t('股票代码','Ticker')}</option></select>
      </label>
      <div class="list"></div>
    </div>
  </aside>
  <article id="research"></article>`;
function list(){
  const key=q('#sort').value;
  const score=c=>key==='gap'?-Math.abs(c.flatRet-c.ret):c[key];
  const sorted=ready.slice().sort((a,b)=>key==='symbol'?a.symbol.localeCompare(b.symbol):score(b)-score(a));
  const buttons=group=>group.map(c=>`<button class="row" type="button" aria-controls="research" data-symbol="${c.symbol}">
    <span class="ticker"><b>${c.symbol}</b>${c.name}</span><span>${money(c.close)}</span></button>`).join('');
  q('.list').innerHTML=`<div class="group">${t('深度研报','Research')} · ${ready.length}</div>${buttons(sorted)}
    <div class="group">${t('待研究','Pending')} · ${pending.length}</div>${buttons(pending)}`;
  mark();
}
function mark(){
  document.querySelectorAll('.row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.symbol===active.symbol)));
  q('#picker').value=active.symbol;
  q('.language').hash=active.symbol;
}
function choose(c,push=true){
  active=c;
  if(push && location.hash!=='#'+c.symbol) window.history.pushState(null,'','#'+c.symbol);
  mark();
  render();
  window.scrollTo(0,0);
  const el=q('.row[aria-pressed="true"]');
  const box=q('.railbody');
  if (box.clientHeight && (el.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom || el.getBoundingClientRect().top<box.getBoundingClientRect().top)) {
    box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2;
  }
}
q('#sort').addEventListener('change',list);
q('.list').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button) choose(rows.find(c=>c.symbol===button.dataset.symbol));
});
q('#picker').addEventListener('change',e=>choose(rows.find(c=>c.symbol===e.target.value)));
window.addEventListener('hashchange',()=>choose(fromURL(),false));
const paragraphs=arr=>(arr||[]).map(s=>`<p>${s}</p>`).join('');
function table(rows){
  if (!rows) return '';
  const [head,...rest]=rows;
  return `<div class="datawrap"><table><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rest.map(row=>`<tr>${row.map((v,i)=>i?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const headline=c=>`<div class="companyline"><h2>${c.name} <small>${c.symbol}</small></h2>
  <a href="${history(c.symbol)}" target="_blank" rel="noopener noreferrer">${money(c.close)} ↗</a></div>`;
function chapter(s,i){
  return `<section class="chapter"><h3><span>0${i+1}</span>${s.title}</h3>
  ${paragraphs(s.body)}${table(s.table)}${paragraphs(s.after)}
  <div class="sources">${s.refs.map(k=>source(...reports.references[k])).join('')}</div></section>`;
}
function render(){
  const c=active, m=c.m, rocket=c.symbol==='RKLB';
  const report=reports[c.symbol];
  if (!m || !report) {
    q('#research').innerHTML=`<div class="paper">${headline(c)}
      <h3>${t('研报尚未发布','Research pending')}</h3>
      <p>${t('本期仅记录 2026 年 12 月 23 日的收盘价。该公司尚未完成独立估值，不参与回报排名。','Only the closing price for 23 December 2026 is available. This company is excluded from return rankings until its valuation is complete.')}</p>
      <div class="sources">${ready.map(r=>`<a href="#${r.symbol}">${r.name} →</a>`).join('')}</div></div>`;
    return;
  }
  const unit=rocket?'EV / Revenue':'P/S';
  const cases=[
    [t('悲观','Bear'),c.low,m.low[1]],
    [t('基准','Base'),c.base,m.base],
    [t('乐观','Bull'),c.high,m.high[1]],
    [t('倍数不变','Constant'),c.flat,c.flatMultiple]
  ];
  const limit=Math.max(.5,...cases.map(([,p])=>Math.abs(p/c.close-1)));
  const breakeven=(c.close*m.shares27+m.debt-m.otherEV)/m.sales28;
  const needSales=(c.close*1.15*m.shares27+m.debt-m.otherEV)/m.base;
  const reverse=[
    t(['持有期回报','对应股价','所需倍数','基准倍数下所需营收'],['Return','Price','Multiple','Sales at base multiple']),
    ...[0,0.15,0.30].map(r=>[pct(r),money(c.close*(1+r)),((c.close*(1+r)*m.shares27+m.debt-m.otherEV)/m.sales28).toFixed(1)+'×',sales((c.close*(1+r)*m.shares27+m.debt-m.otherEV)/m.base)])
  ];
  const eq=rocket
    ? t('（17.62 × 18 ＋ 63.3 − 5）÷ 7.40','(1.762 × 18 + 6.33 − 0.50) ÷ 0.740')
    : t('60.85 × 22 ÷ 3.66','6.085 × 22 ÷ 0.366');
  q('#research').innerHTML=`
    <div class="paper">
      ${headline(c)}
      <h3 class="question">${report.question}</h3>
      <p class="lead">${report.lead}</p>
      <div class="annotation">${t('研究日期 2026 年 12 月 24 日　·　预测与模型假设均可能变化','Research date 24 Dec 2026 · Forecasts and assumptions may change')}</div>
      ${report.sections.map(chapter).join('')}
      <section class="chapter">
        <h3><span>06</span>${t('按收盘价买入，需要什么条件？','What must happen to earn a return?')}</h3>
        <p>${t('假设持有到 2027 年底。下表从同一个收盘价出发，分别固定收入或固定倍数，看另一项需要达到多少。最后两列是两条独立路径。','Assume a sale at the end of 2027. The last two columns give alternative paths to each return, holding either forecast sales or the base multiple fixed.')}</p>
        <p>${rocket?t('这里仅调整原有业务。Iridium 企业价值固定为 63.3 亿美元，集团净债务 5 亿美元，股数 7.4 亿股。','Only legacy sales change. Iridium stays at $6.33B, net debt at $500M and shares at 740M.'):t('用 2028 年预计收入 60.85 亿美元和预计股数 3.66 亿股反算所需市销率。','The P/S hurdle uses $6.085B in 2028 sales and 366M shares.')}</p>
        ${table(reverse)}
        <p>${t(`在预计营收下，保本需要 ${breakeven.toFixed(1)} 倍，获得 15% 回报需要 ${c.hurdle.toFixed(1)} 倍。如果市场只给 ${m.base} 倍，要赚 15%，2028 年${rocket?'原有业务':''}收入就要达到 ${sales(needSales)}，比预测高 ${((needSales/m.sales28-1)*100).toFixed(1)}%。`,`At forecast sales, break-even requires ${breakeven.toFixed(1)}× and a 15% return requires ${c.hurdle.toFixed(1)}×. At ${m.base}×, a 15% return needs ${sales(needSales)} of 2028 ${rocket?'legacy ':''}sales, ${((needSales/m.sales28-1)*100).toFixed(1)}% above forecast.`)}</p>
      </section>
      <section class="chapter finalcase">
        <h3><span>07</span>${t('估值结论 · 2027 年底','Valuation · Year-end 2027')}</h3>
        <p>${rocket?t('先估算原有业务企业价值，加上 Iridium，再减去集团净债务。最后除以预计股数，得到每股价值。','Add Iridium to legacy enterprise value, subtract group net debt, then divide by the projected share count.'):t('将 2028 年预期收入乘以远期市销率，得到 2027 年底的估计市值，再除以预计股数。','Apply the forward sales multiple to 2028 sales for the year-end 2027 market cap, then divide by projected shares.')}</p>
        <div class="equation"><small>${t('基准计算 · 金额用亿美元，股数用亿股','Base case · USD billions and billions of shares')}</small>${eq} = ${money(c.base)}</div>
        <div class="verdict">
          <div><small>${t('基准回报','Base return')}</small><b class="${tone(c.ret)}">${pct(c.ret)}</b></div>
          <div><small>${t('倍数不变回报','Constant multiple')}</small><b class="${tone(c.flatRet)}">${pct(c.flatRet)}</b></div>
          <div><small>${t('15% 回报参考价','15% reference price')}</small><b>${money(c.entry)}</b></div>
        </div>
        <p>${t(`基准情景下，${money(c.close)} 的收盘价偏高。若市场把当前 ${c.flatMultiple.toFixed(1)} 倍的远期估值延续到下一年，按同一组收入预测，目标价会升至 ${money(c.flat)}。两个结果相差 ${money(c.flat-c.base)}，差异完全来自市场愿意给的倍数。`,`The ${money(c.close)} close looks expensive in the base case. Rolling the current ${c.flatMultiple.toFixed(1)}× multiple forward yields ${money(c.flat)} on the same revenue forecast. The entire ${money(c.flat-c.base)} difference comes from the multiple.`)}</p>
        <p>${rocket?t('因此，单纯相信 Neutron 会成功入轨，还不足以支持这笔投资。关键是首飞之后的订单、发射频率和单位成本能否让市场维持今天的溢价。','A successful first orbit alone is a thin investment case. Orders, cadence and costs after that flight must support a lasting premium.'):t('因此，即使交付顺利、收入翻倍，也可能出现负回报。判断能否维持高倍数，最有用的证据是资本开支高峰过去以后，每股自由现金流能否持续上升。','Even a successful rollout and a doubling of sales can leave a loss. Sustained growth in free cash flow per share after peak investment would make the premium easier to defend.')}</p>
        <div class="annotation">${t('参考价为基准目标价 ÷ 1.15。倍数不变是独立测算，可能高于乐观情景。','The reference price is the base target divided by 1.15. The constant multiple is a separate test and can exceed the bull case.')}</div>
      </section>
    </div>
    <div class="split">
      <section class="panel graph">
        <h3>${t('股价情景','Price scenarios')}</h3>
        <div class="chart labels"><span>${t('情景','Case')}</span><span>${t('回报分布','Price return')}</span><span>${t('目标价','Price')}</span><span>${t('回报','Return')}</span></div>
        ${cases.map(([label,price,mult])=>{
          const r=price/c.close-1,w=Math.abs(r)*50/limit;
          return `<div class="chart"><span>${label}<small>${+mult.toFixed(2)}×</small></span><div class="track ${tone(r)}" aria-hidden="true"><i style="left:${r<0?50-w:50}%;width:${w}%"></i></div><b>${money(price)}</b><b class="${tone(r)}">${pct(r)}</b></div>`;
        }).join('')}
        <p>${t('中线为零回报。悲观与乐观情景的营收假设分别为 ','The centre line is zero return. Bear and bull sales are ')}${sales(m.low[0])} / ${sales(m.high[0])}${rocket?t('（原有业务）',' (legacy business)'):''}${t('。','.')}</p>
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
    <div class="bottomlinks"><a href="#${rocket?'NET':'RKLB'}">${t('另一篇研报','Read next')} · ${rocket?'Cloudflare':'Rocket Lab'} →</a><button type="button" id="backtop">${t('回到顶部','Back to top')} ↑</button></div>`;
  q('#backtop').onclick=()=>window.scrollTo(0,0);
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
choose(active,false);
