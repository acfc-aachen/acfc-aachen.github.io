import { circleLab, circleReverse } from './circle-lab.mjs';
import { berkshireLab, berkshireReverse } from './berkshire-lab.mjs';
import { math, fitMath } from './math.mjs';
import { anthropicLab, anthropicReverse } from './anthropic-lab.mjs';
import { spacexLab, spacexReverse } from './spacex-lab.mjs';
import { intelLab, intelReverse } from './intel-lab.mjs';
import { teslaLab, fleetMatrix, fleetReverse } from './tesla-lab.mjs';
import { nvLab, appleLab, koLab, mcdLab, msftLab, tsmLab } from './mcd-lab.mjs';
import { research } from '../data/equity-research.mjs';
import { coverage, calculate, valuationBand, formulaRules } from '../data/valuation.mjs';

const en=document.documentElement.lang==='en';
const t=(zh,english)=>en?english:zh;
const money=x=>'$'+x.toFixed(2);
const pct=x=>(x>0?'+':'')+(100*x).toFixed(1)+'%';
const tone=x=>x>=0?'gain':'loss';
const sales=x=>en?'$'+x.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'B':+(x*10).toFixed(2)+' 亿美元';
const quotes=JSON.parse(document.querySelector('#desk').dataset.quotes || '{}');
const rows=coverage.map(([symbol,name,seed])=>{
  const quote=quotes[symbol] ?? {close:seed,date:'2026-12-24',stale:true};
  return {...calculate([symbol,name,quote.close]),date:quote.date,stale:quote.stale};
});
const latest=rows.map(c=>c.date).sort().at(-1);
const dated=c=>c.date+(c.stale||c.date<latest?t(' · 沿用',' · cached'):'');
const ready=rows.filter(c=>c.m);
const pending=rows.filter(c=>!c.m);
const history=s=>'https://finance.yahoo.com/quote/'+s.replace('.', '-')+'/history/';
const source=(name,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>';
const q=s=>document.querySelector(s);
const reports=research(en);
const fromURL=()=>rows.find(c=>'#'+c.symbol===location.hash) || ready[0];
let active=fromURL();
q('#desk').innerHTML=`
  <aside class="rail" aria-label="${t('股票列表','Watchlist')}">
    <div class="railhead"><b>${t('股票列表','Companies')} · ${rows.length}</b><span>${t('美元收盘价','Close · USD')}</span></div>
    <label class="picker">${t('选择股票','Company')}<select id="picker">${rows.map(c=>`<option value="${c.symbol}">${c.symbol} · ${c.name}${c.m?'':t('（待研究）',' (pending)')}</option>`).join('')}</select></label>
    <div class="mobile-band"></div>
    <div class="railbody">
      <label class="order">${t('研报排序','Sort reports')}
        <select id="sort"><option value="ret">${t('基准回报','Base return')}</option><option value="flatRet">${t('倍数不变','Flat multiple')}</option><option value="gap">${t('分歧从小到大','Smallest gap')}</option><option value="symbol">${t('股票代码','Ticker')}</option></select>
      </label>
      <div class="legend">${t('2027 年底估值区间','End-2027 valuation range')}<span><i></i>${t('收盘价','Close')}</span></div>
      <div class="list"></div>
    </div>
  </aside>
  <article id="research"></article>`;
function band(c) {
  const b = valuationBand(c);
  if (!b) return '<span class="unrated">'+t('待估值','Unrated')+'</span>';
  const labels = {
    below:t('低于悲观','Below bear'), above:t('高于乐观','Above bull'),
    bear:t('偏悲观 · 估值偏低','Bearish · cheap'), bull:c.m.method==='berkshire'&&b.premium<.05?t('偏乐观 · 估值略高','Bullish · slightly rich'):t('偏乐观 · 估值偏高','Bullish · rich'),
    base:t('基准价','At base')
  };
  const relative = t('较基准 ','vs base ')+pct(b.premium);
  const title = t('收盘价 ','Close ')+money(c.close)+' · '+relative+' · '+
    t('区间位置 ','Position ')+(b.position*100).toFixed(1)+'%';
  return `<span class="band" title="${title}">
    <span class="position"><strong class="${b.side==='base'?'':tone(-b.premium)}">${labels[b.side]}</strong><span>${relative}</span></span>
    <span class="scale" aria-hidden="true" style="--base:${b.pivot*100}%;--mark:${b.marker*100}%"><i></i></span>
    <span class="anchors">${[[t('悲观','Bear'),c.low],[t('基准','Base'),c.base],[t('乐观','Bull'),c.high]].map(([label,v])=>`<span>${label}<em>${money(v)}</em></span>`).join('')}</span>
  </span>`;
}
function list(){
  const key=q('#sort').value;
  const score=c=>key==='gap'?-Math.abs(c.flatRet-c.ret):c[key];
  const sorted=ready.slice().sort((a,b)=>key==='symbol'?a.symbol.localeCompare(b.symbol):score(b)-score(a));
  const buttons=group=>group.map(c=>`<button class="row" type="button" aria-controls="research" data-symbol="${c.symbol}">
    <span class="ticker"><b>${c.symbol}</b>${c.name}<small style="display:block">${dated(c)}</small></span><span class="quote">${money(c.close)}${c.m?'':band(c)}</span>${c.m?band(c):''}</button>`).join('');
  q('.list').innerHTML=`<div class="group">${t('深度研报','Research')} · ${ready.length}</div>${buttons(sorted)}
    ${pending.length?`<div class="group">${t('待研究','Pending')} · ${pending.length}</div>${buttons(pending)}`:''}`;
  mark();
}
function mark(){
  document.querySelectorAll('.row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.symbol===active.symbol)));
  q('#picker').value=active.symbol;
  q('.mobile-band').innerHTML = '<div class="legend">'+t('2027 年底估值','End-2027 range')+'<span><i></i>'+t('收盘价 ','Close ')+money(active.close)+'</span></div>'+band(active);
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
  <a href="${history(c.symbol)}" target="_blank" rel="noopener noreferrer">${money(c.close)} ↗</a></div><small>${dated(c)} · Yahoo Finance</small>`;
const inline = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  .replace(/\\\(([A-Za-z])(?:_([A-Za-z]))?\\\)/g,(_,v,sub)=>math(v+(sub?'['+sub+']':'')).replace('display="block"','display="inline"'));
const rules = formulaRules(en);
const units = t('金额用亿美元，股数用亿股','USD billions and billions of shares');
function equation(key, values, note='') {
  const [expression, meaning] = rules[key];
  const symbols = math(expression);
  return `<div class="formula" data-rule="${key}">
    <small>${t('原始公式','Formula')}</small>
    <div class="symbols">${symbols}</div>
    <div class="meaning">${inline(meaning)}</div>
    <small>${t('代入数值','Calculation')}${note?' · '+inline(note):''}</small>
    <div class="substitution">${math(values)}</div>
  </div>`;
}
function displayMath(expr) {
  return '<div class="symbols">'+math(expr)+'</div>';
}
function block(b) {
  if (b.math) return '<div class="formula math-lines">'+b.math.map(displayMath).join('')+'</div>';
  if (b.ordered) return '<ol>'+b.ordered.map(item=>'<li>'+inline(item)+'</li>').join('')+'</ol>';
  if (typeof b === 'string') return '<p>'+inline(b)+'</p>';
  if (b.fleetMatrix) return fleetMatrix(b.table,{inline,table,t});
  if (b.table) return table(b.table.map(row=>row.map(inline)));
  if (b.list) return '<ul>'+b.list.map(item=>'<li>'+inline(item).replace(/^C\[([vf])\]/,'C<sub>$1</sub>')+'</li>').join('')+'</ul>';
  if (b.heading) return '<h4>'+inline(b.heading)+'</h4>';
  const note = {equity:'金额用十亿美元，股数用十亿股',coreMultiple:units,parts:units,group:units,forwardPS:'金额用亿美元'};
  if (b.rule==='ps') return '<div class="formula"><small>原始公式</small><div class="symbols">'+math(rules.ps[0])+'</div><div class="meaning">'+inline(b.formula)+'。'+rules.ps[1]+'</div></div>';
  return equation(b.rule,b.formula,b.note||note[b.rule]);
}
function chapter(s,i){
  return `<section class="chapter"><h3><span>${s.prefix||String(i+1).padStart(2,'0')}</span>${s.title}</h3>
  ${s.body.map(block).join("")}${table(s.table)}${paragraphs(s.after)}
  <div class="sources">${s.refs.map(k=>source(...reports.references[k])).join('')}</div></section>`;
}
let formulaObserver;
function render(){
  formulaObserver?.disconnect();
  const c=active, m=c.m, rocket=c.symbol==='RKLB';
  const report=reports[c.symbol];
  if (!m || !report) {
    q('#research').innerHTML=`<div class="paper">${headline(c)}
      <h3>${t('研报尚未发布','Research pending')}</h3>
      <p>${t('该公司尚未完成独立估值，不参与回报排名。','This company is excluded from return rankings until its valuation is complete.')}</p>
      <div class="sources">${ready.map(r=>`<a href="#${r.symbol}">${r.name} →</a>`).join('')}</div></div>`;
    return;
  }
  const tesla=m.method==='tesla', intel=m.method==='intel';
  const spacex=m.method==='spacex';
  const ant=m.method==='anthropic';
  const brk=m.method==='berkshire';
  const circle=m.method==='circle';
  const customReverse=circle||brk||tesla||intel||spacex||ant;
  const nv=m.method==='nvda', apple=m.method==='apple';
  const ko=m.method==='normalizedEPS';
  const mcd=m.method==='franchise', pe=m.method==='pe', amazon=c.symbol==='AMZN';
  const tsm=m.method==='adr', msft=c.symbol==='MSFT', lab=circle?circleLab:brk?berkshireLab:ant?anthropicLab:spacex?spacexLab:intel?intelLab:tesla?teslaLab:nv?nvLab:apple?appleLab:ko?koLab:tsm?tsmLab:msft?msftLab:mcd?mcdLab:null;
  const modelUnits=ko||apple?t('美元 / 股','USD per share'):tsm?t('金额用亿新台币，股数用亿股','TWD 100M and shares in 100M'):units;
  const formatSales=tsm?x=>t(x.toFixed(2)+' 万亿新台币','NT$'+x.toFixed(2)+'T'):sales;
  const dividendLab=lab?lab(c,{t,money,pct,tone,sales,equation,units:modelUnits}):null;
  const segment=amazon?m.cases[1]:null;
  const unit=pe||ko||apple||nv?t('远期市盈率','Forward P/E'):rocket?'EV / Revenue':'P/S';
  const cases=[
    [t('悲观','Bear'),c.low,(intel||circle)?c.scenarios[0].multiple:customReverse?null:m.low[1]],
    [t('基准','Base'),c.base,(intel||circle)?c.scenarios[1].multiple:customReverse?null:m.base],
    [t('乐观','Bull'),c.high,(intel||circle)?c.scenarios[2].multiple:customReverse?null:m.high[1]],
    [t('倍数不变','Constant'),c.flat,c.flatMultiple]
  ];
  const limit=Math.max(.5,...cases.map(([,p])=>Math.abs(p/c.close-1)));
  const breakeven=customReverse?null:c.requiredMultiple(c.close);
  const needSales=customReverse?null:c.requiredRevenue(c.close*1.15);
  const reverse=customReverse?null:[
    nv?t(['股价回报','对应股价','所需 PE','13 倍时所需 FY2029 营收'],['Price return','Exit price','Required P/E','FY2029 sales at 13×']):ko?t(['股价回报','对应股价','所需 PE','23 倍时所需营收'],['Price return','Exit price','Required P/E','Sales at 23×']):tsm?t(['股价回报','对应股价','台股 PE','基准 PE 下所需营收'],['Price return','Exit price','TW P/E','Sales at base P/E']):mcd?t(['股价回报','对应股价','所需 PE','基准 PE 下所需系统销售额'],['Price return','Exit price','P/E','System sales at base P/E']):t(['持有期回报','对应股价','所需倍数','基准倍数下所需营收'],['Return','Price','Multiple','Sales at base multiple']),
    ...[0,0.15,0.30].map(r=>[pct(r),money(c.close*(1+r)),c.requiredMultiple(c.close*(1+r)).toFixed(1)+'×',formatSales(c.requiredRevenue(c.close*(1+r)))])
  ];
  const rule = circle ? 'circleTarget' : brk ? 'brkTarget' : ant ? 'antTarget' : spacex ? 'spcxTarget' : intel ? 'intelTarget' : tesla ? 'teslaTarget' : nv ? 'nvTarget' : apple ? 'appleTarget' : ko ? 'koPrice' : tsm ? 'tsPrice' : msft ? 'msftPrice' : mcd ? 'mcdPrice' : amazon ? 'amznPrice' : pe ? 'peTarget' : rocket ? 'parts' : 'equity';
  const initialSales=amazon?segment.aws:m.sales28;
  const amount = n => String(+(n * (en ? 1 : 10)).toFixed(4));
  function substitution(revenue, multiple, margin=m.margin, parts=segment, value=m.investments) {
    if (tsm) return dividendLab.substitution(c.scenarios[1]);
    if (customReverse||msft||ko||apple||nv) return dividendLab.substitution();
    if (mcd) return dividendLab.substitution(m.scenarios[1]);
    if (amazon) {
      const rate=x=>+(x*100).toFixed(2)+'%';
      const operating=amount(parts.aws)+' × '+rate(parts.cloudMargin)+' + '+amount(parts.other)+' × '+rate(parts.otherMargin);
      return 'P₂₀₂₇ = (('+operating+' − '+amount(m.interest)+') × '+rate(1-m.tax)+' × '+multiple+' + '+amount(value)+') ÷ '+amount(m.shares28)+' ≈ '+money(c.price(revenue,multiple,margin,value));
    }
    if (pe) return 'P₂₀₂₇ = '+amount(revenue)+' × '+ +(margin*100).toFixed(2)+'% × '+ +((1-m.tax)*100).toFixed(2)+'% ÷ '+amount(m.shares28)+' × '+multiple+' ≈ '+money(c.price(revenue,multiple,margin));
    const core = amount(revenue)+' × '+multiple;
    const numerator = rocket ? '('+core+' + '+amount(m.otherEV)+' − '+amount(m.debt)+')' : core;
    return 'P₂₀₂₇ = '+numerator+' ÷ '+amount(m.shares27)+' ≈ '+money(c.price(revenue,multiple));
  }
  q('#research').innerHTML=`
    <div class="paper${nv||customReverse?' nv-report':''}">
      ${headline(c)}
      ${en&&report.lead?'<p class="lead">'+report.lead+'</p>':''}
      ${report.intro?.map(block).join('')||''}
      ${report.sections.map(chapter).join('')}
      ${circle?circleReverse(c,{t,money,table,sales}):brk?berkshireReverse(c,{t,money,pct,table}):ant?anthropicReverse(c,{t,money,pct,table,sales}):spacex?spacexReverse(c,{t,money,pct,table}):intel?intelReverse(c,{t,money,pct,table,sales}):tesla?fleetReverse(c,{t,money,pct,table}):`<details class="reverse">
        <summary>${t('不同回报对应的收入与估值倍数','Sales and multiples required for each return')}</summary>
        <p>${t('假设持有到 2027 年底。下表从同一个收盘价出发，分别固定收入或固定倍数，看另一项需要达到多少。最后两列是两条独立路径。','Assume a sale at the end of 2027. The last two columns give alternative paths to each return, holding either forecast sales or the base multiple fixed.')}</p>
        ${nv?`<div class="reverse-rules">
          <div>${t("仅计股价回报，含息反推见第 24 节。所需 PE = 目标股价 ÷ FY2029 核心 EPS。","Price returns only. Section 24 includes dividends. Required P/E = target ÷ FY2029 core EPS.")}</div>
          <div>${t("FY2029 所需营收（亿美元）= (目标股价 × 230 ÷ 13 ÷ 83% + 650) ÷ 69%","Required FY2029 revenue ($B) = (target × 23 ÷ 13 ÷ 83% + 65) ÷ 69%")}</div>
        </div>`:apple?`<div class="reverse-rules">
          <div>${t('仅计股价回报，含息测算见第 29 节。目标股价 = 收盘价 ×（1 + 股价回报率）','Price only. See section 29 for gross dividends. Target = close × (1 + price return)')}</div>
          <div>${t('所需 PE = 目标股价 ÷ 自然年 EPS 10.32 美元。营收反推只调整硬件营收，固定服务营收、费用和利润率。','Required P/E = target ÷ $10.32 calendar EPS. The sales test varies hardware sales only, holding services, costs and margins fixed.')}</div>
          <div>${t('所需 FY2028 营收（亿美元）= 1,500 + (目标价 ÷ 30 ÷ 1.0098 × 142.5 ÷ 83% − 10 + 918 − 1,500 × 74%) ÷ 37.5%','Required FY2028 revenue ($B) = 150 + (target ÷ 30 ÷ 1.0098 × 14.25 ÷ 83% − 1 + 91.8 − 150 × 74%) ÷ 37.5%')}</div>
        </div>`:ko?`<div class="reverse-rules">
          <div>${t('仅计算股价回报，含息反推见第 23 节。目标股价 = 收盘价 ×（1 + 股价回报率）','Price only. See section 23 for dividends. Target = close × (1 + price return)')}</div>
          <div>${t('所需远期 PE = 目标股价 ÷ 基准每股盈利 3.76 美元','Required forward P/E = target ÷ $3.76')}</div>
          <div>${t('仅在净利率和股数不变时，所需营收（亿美元）= 511.11 × 目标股价 ÷ 86.48。','At fixed net margin and shares, required sales ($B) = 51.111 × target ÷ 86.48.')}</div>
        </div>`:tsm?`<div class="reverse-rules">
          <div>${t('下表只算股价回报。含息推算见第 24 节。','Price returns only. Section 24 includes dividends.')}</div>
          <div>${t('所需台股 PE = 目标价 ÷（基准 ADR 每股盈利 × 1.05）','Required TW P/E = target ÷ (base ADR EPS × 1.05)')}</div>
          <div>${t('所需营收（亿新台币）= ［目标价 × 33 × 259.4 ÷（5 × 16 × 1.05 × 83%）− 1,500］÷ 56%','Sales (TWD 100M) = (target × 33 × 259.4 ÷ (5 × 16 × 1.05 × 83%) − 1,500) ÷ 56%')}</div>
        </div>`:mcd?`<div class="reverse-rules">
          <div>${t('下表只算股价回报。含息回报的推导见第 15 节。','This table uses price return only. Section 15 covers cash dividends.')}</div>
          <div>${t('所需 PE = 目标股价 ÷ 基准每股盈利','Required P/E = target ÷ base EPS')}</div>
          <div>${t('所需营业利润 = 目标股价 × 6.95 ÷（21.5 × 78%）+ 17','Required EBIT = price × 0.695 ÷ (21.5 × 78%) + 1.7')}</div>
          <div>${t('所需系统销售额（亿美元）=（所需营业利润 − 3.6 + 67 × (12.6% × 84% − 15%)）÷ (12.6% × 84% − 2.1%)','Required system sales ($B) = (required EBIT − 0.36 + 6.7 × (12.6% × 84% − 15%)) ÷ (12.6% × 84% − 2.1%)')}</div>
        </div>`:amazon?`<div class="reverse-rules">
          <div>${t('目标股价 = 收盘价 ×（1 + 目标回报率）','Target = close × (1 + required return)')}</div>
          <div>${t('所需主营 PE =（目标股价 − 每股投资价值）÷ 正常化 EPS','Required operating P/E = (target − investments per share) ÷ normalized EPS')}</div>
          <div>${t('所需营收 = ［（目标股价 × 股数 − 投资价值）÷（23 × 79%）+ 净利息］÷ 16.4%','Sales = ((target × shares − investments) ÷ (23 × 79%) + net interest) ÷ 16.4%')}</div>
          <div>${t('固定 AWS 与非 AWS 收入占比为 30% 和 70%，利润率与持仓估值保持基准假设。','Sales mix stays at 30% AWS and 70% non-AWS. Margins and investments stay at base values.')}</div>
        </div>`:msft?`<div class="reverse-rules">
          <div>${t('下表只算股价回报。含息回报的推导见第 18 节。','This table shows price returns. See section 18 for dividends.')}</div>
          <div>${t('所需主营 PE =（目标股价 − 1,500 ÷ 74.5）÷ 主营 EPS','Required operating P/E = (target − 150 ÷ 7.45) ÷ operating EPS')}</div>
          <div>${t('所需营收（亿美元）= ［（目标股价 × 74.5 − 1,500）÷（21 × 80%）+ 40］÷ 45%','Required sales ($B) = ((target × 7.45 − 150) ÷ (21 × 80%) + 4) ÷ 45%')}</div>
        </div>`:pe?`<div class="reverse-rules">
          <div>${t('目标股价 = 收盘价 ×（1 + 目标回报率）','Target = close × (1 + required return)')}</div>
          <div>${t('所需远期 PE = 目标股价 ÷ 基准每股盈利 16.236 美元','Required forward P/E = target ÷ $16.236 base EPS')}</div>
          <div>${t('所需营收（亿美元）= 目标股价 × 125 ÷（20 × 33% × 82%）','Required sales ($B) = target × 12.5 ÷ (20 × 33% × 82%)')}</div>
        </div>`:`<p>${rocket?t('这里仅调整原有业务。Iridium 企业价值固定为 63.3 亿美元，集团净债务 5 亿美元，股数 7.4 亿股。','Only legacy sales change. Iridium stays at $6.33B, net debt at $500M and shares at 740M.'):t('用 2028 年预计收入 60.85 亿美元和预计股数 3.66 亿股反算所需市销率。','The P/S hurdle uses $6.085B in 2028 sales and 366M shares.')}</p>
        <div class="reverse-rules">
          <div>${t('目标股价 = 收盘价 ×（1 + 目标回报率）','Target price = close × (1 + required return)')}</div>
          <div>${rocket?t('原有业务所需企业价值 = 目标股价 × 预计股数 + 集团净债务 − Iridium 企业价值','Required legacy EV = target price × shares + group net debt − Iridium EV'):t('所需市值 = 目标股价 × 预计股数','Required equity value = target price × shares')}</div>
          <div>${rocket?t('所需倍数 = 原有业务所需企业价值 ÷ 原有业务预计营收','Required multiple = required legacy EV ÷ forecast legacy sales'):t('所需市销率 = 所需市值 ÷ 预计营收','Required P/S = required equity value ÷ forecast sales')}</div>
          <div>${rocket?t('所需原有业务营收 = 原有业务所需企业价值 ÷ 基准倍数','Required legacy sales = required legacy EV ÷ base multiple'):t('所需营收 = 所需市值 ÷ 基准市销率','Required sales = required equity value ÷ base P/S')}</div>
        </div>`}
        ${table(reverse)}
        <p>${t(`在预计${mcd?'系统销售额':'营收'}下，保本需要 ${breakeven.toFixed(1)} 倍，获得 15% 回报需要 ${c.hurdle.toFixed(1)} 倍。如果市场只给 ${m.base} 倍，要赚 15%，${nv?"FY2029 ":"2028 年"}${mcd?'全系统销售额':rocket?'原有业务收入':'收入'}就要达到 ${formatSales(needSales)}，比预测${needSales<m.sales28?'低':'高'} ${Math.abs((needSales/m.sales28-1)*100).toFixed(1)}%。`,`At forecast sales, break-even requires ${breakeven.toFixed(1)}× and a 15% return requires ${c.hurdle.toFixed(1)}×. At ${m.base}×, a 15% return needs ${formatSales(needSales)} of ${nv?'FY2029':'2028'} ${mcd?'systemwide ':rocket?'legacy ':''}sales, ${Math.abs((needSales/m.sales28-1)*100).toFixed(1)}% ${needSales<m.sales28?'below':'above'} forecast.`)}</p>
      </details>`}
      <section class="chapter finalcase">
        <small>${dated(c)+' · '+t('收盘价','Close')} · ${money(c.close)}</small>
        <h3>${t('模型测算 · 2027 年底','Valuation · Year-end 2027')}</h3>
        ${equation(rule,substitution(m.sales28,m.base),t('基准情景 · ','Base case · ')+modelUnits)}
        <div class="verdict">
          <div><small>${dividendLab&&!customReverse?t('基准股价回报','Price return'):t('基准回报','Base return')}</small><b class="${tone(c.ret)}">${pct(c.ret)}</b></div>
          <div><small>${t('倍数不变回报','Constant multiple')}</small><b class="${tone(c.flatRet)}">${pct(c.flatRet)}</b></div>
          <div><small>${dividendLab?t('15% 股价回报参考价','15% price-only entry'):t('15% 回报参考价','15% reference price')}</small><b>${money(c.entry)}</b></div>
        </div>
        ${!customReverse&&dividendLab?`<div class="verdict">
          <div><small>${t('基准含息回报','Total return')}</small><b class="${tone(c.totalRet)}">${pct(c.totalRet)}</b></div>
          <div><small>${t('假设每股股息','Dividends per share')}</small><b>${money(m.dividend)}</b></div>
          <div><small>${t('15% 含息参考价','15% entry incl. dividends')}</small><b>${money(c.totalEntry)}</b></div>
        </div>
        <div class="annotation">${nv?t('倍数不变时，用收盘价除以模型 FY2028 核心 EPS，再乘 FY2029 核心 EPS。计算使用未取整值。含息回报假设四次每股 0.25 美元股息。','The flat multiple uses the close divided by modeled FY2028 core EPS, then applied to FY2029 core EPS. Calculations use unrounded inputs and assume four $0.25 dividends for total returns.'):apple?t('左栏和情景图只计股价回报。含息测算另计四次每股 0.27 美元股息，未扣税费，未作再投资。倍数不变情景使用换算至自然年的市场盈利预测。','The sidebar and chart show price returns. Total returns add four $0.27 payments before taxes and without reinvestment. The constant case uses calendarized market earnings.'):ko?t('左栏和情景图只计股价回报。含息测算假设全年每股分红 2.20 美元，未扣税费，未作再投资。倍数不变情景使用同一来源的市场 EPS 预测。','The sidebar and chart show price returns. Total returns assume $2.20 in gross dividends without reinvestment. The constant case uses consensus EPS for both years.'):tsm?t('左栏与情景图只计股价回报。含息测算按四次每股普通股 9 新台币、每份 ADR 对应 5 股、汇率 33 估算，未计税费。','Sidebar and chart show price returns. Gross dividends assume four NT$9 entitlements on five shares at 33 TWD per USD.'):msft?t('左栏和情景图只计股价回报。含息回报假设四次每股 $0.98 的现金股息，未扣税费，未作再投资。倍数不变情景使用自然年市场盈利预测，不单独加回 OpenAI。','The sidebar and chart use price returns. Total returns assume four $0.98 payments before tax, without reinvestment. Constant P/E uses calendar consensus EPS without a separate OpenAI adjustment.'):t('左栏和情景图只计股价回报。含息回报和参考价另计四次 $1.93 现金股息，未扣税费，未作再投资。','The sidebar and chart show price returns. Total returns and dividend-inclusive entries assume four $1.93 cash payments before tax, without reinvestment.')}</div>`:amazon?'<div class="annotation">'+t('基准以正常化 EPS $12.41 乘以 23 倍，再加每股投资价值 $33.28。倍数不变情景按市场 EPS $10.70 和 $14.54 计算，不额外计入持仓。','The base applies 23× to normalized EPS of $12.41 and adds $33.28 per share for investments. Constant P/E uses consensus EPS of $10.70 and $14.54 with no separate holdings adjustment.')+'</div>':pe?'<div class="annotation">'+t('倍数不变情景使用市场预计的 2027、2028 年 EPS，分别为 $14.92 和 $18.43。基准情景使用模型 EPS $16.236。','The constant multiple uses consensus EPS of $14.92 and $18.43. The base case uses modeled EPS of $16.236.')+'</div>':''}
        <div class="annotation">${t('不含息参考价为基准目标价 ÷ 1.15。左栏按收盘价 ÷ 基准目标价 − 1 判断相对高低，基准回报则为基准目标价 ÷ 收盘价 − 1。价格带只取悲观、基准、乐观三种情景，未折现。非常乐观和倍数不变单独测算。','The price-only entry is the base target divided by 1.15. The sidebar compares close to base, while return compares base to close. The band uses undiscounted bear, base and bull targets. The constant multiple is a separate test.')}</div>
      </section>
    </div>
    <div class="split">
      <section class="panel graph">
        <h3>${t('股价情景','Price scenarios')}</h3>
        <div class="chart labels"><span>${t('情景','Case')}</span><span>${t('回报分布','Price return')}</span><span>${t('目标价','Price')}</span><span>${t('回报','Return')}</span></div>
        ${cases.map(([label,price,mult])=>{
          const r=price/c.close-1,w=Math.abs(r)*50/limit;
          return `<div class="chart"><span>${label}${mult==null?'':'<small>'+ +mult.toFixed(2)+'×</small>'}</span><div class="track ${tone(r)}" aria-hidden="true"><i style="left:${r<0?50-w:50}%;width:${w}%"></i></div><b>${money(price)}</b><b class="${tone(r)}">${pct(r)}</b></div>`;
        }).join('')}
        ${apple?'<p>'+t('悲观、基准、乐观情景的硬件毛利率分别为 36%、37.5%、39.5%，对应 2028 自然年 EPS 为 $8.96、$10.32、$11.95。下方营收为财年口径。','Hardware margins of 36%, 37.5% and 39.5% imply calendar 2028 EPS of $8.96, $10.32 and $11.95. Sales below are fiscal-year figures.')+'</p>':ko?'<p>'+t('三种情景的 2028 年正常化 EPS 依次为 $3.45、$3.76、$4.00。倍数不变情景使用市场预期 $3.509 和 $3.780。','Normalized 2028 EPS is $3.45, $3.76 and $4.00. The constant multiple case uses consensus EPS of $3.509 and $3.780.')+'</p>':tsm?'<p>'+t('图中倍数均为台股远期 PE。悲观、基准、乐观的 ADR 溢价分别为 0%、5%、8%。倍数不变时沿用收盘汇率、溢价和市场盈利预测。','Multiples refer to Taiwan shares. ADR premiums are 0%, 5% and 8%. The constant case retains closing FX and premium using consensus EPS.')+'</p>':msft?'<p>'+t('悲观、基准、乐观情景的营业利润率依次为 41%、45%、48%。计入的 OpenAI 股权价值分别为 500、1,500、2,400 亿美元。','Bear, base and bull margins are 41%, 45% and 48%. The OpenAI stake contributes $50B, $150B and $240B respectively.')+'</p>':amazon?'<p>'+t('三种情景的 AWS 利润率分别为 31%、36%、39%，非 AWS 为 6%、8%、9%。每股投资价值分别为 $16.64、$33.28、$43.26。','AWS margins are 31%, 36% and 39%. Non-AWS margins are 6%, 8% and 9%. Investments contribute $16.64, $33.28 and $43.26 per share.')+'</p>':pe?'<p>'+t('悲观、基准、乐观情景的营业利润率分别为 29%、33%、36%。倍数不变情景按市场盈利预期计算。','Operating margins are 29%, 33% and 36% in the bear, base and bull cases. Constant P/E uses consensus EPS.')+'</p>':''}
        ${circle?'<p>'+t('前三档用 2027 年正常化 EPS，年均 USDC 分别为 800、800、900 亿枚。倍数不变情景将 2026 年调整后预期 PE 乘以 2027 年调整后预期 EPS，单独展示。','The first three cases use normalized 2027 EPS with $80B, $80B and $90B in average USDC. The separate constant case applies the 2026 adjusted consensus P/E to adjusted 2027 consensus EPS.')+'</p>':brk?'<p>'+t('前三档按分部估值。倍数不变情景将当前市净率乘以 2027 年底预计每股净资产 '+money(c.book)+'，单独展示。','The first three cases use a sum of the parts. The separate constant-P/B case applies today’s multiple to projected book value of '+money(c.book)+' per share.')+'</p>':intel?'<p>'+t('三档情景采用正常化盈利。倍数不变情景使用市场预期的调整后 EPS（2027 年 1.77 美元，2028 年 2.95 美元），单独展示。','The three main cases use normalized earnings. The constant multiple case separately uses consensus adjusted EPS of $1.77 for 2027 and $2.95 for 2028.')+'</p>':ant?'<p>'+t('前三档按现金流与终值折现。倍数不变情景使用市场营收预测，假设远期市销率和股数不变，单独展示。','The three main cases discount cash flows and terminal value. The separate constant-P/S case uses consensus revenue and unchanged shares.')+'</p>':(tesla||spacex)?'<p>'+t('前三档使用分部估值。倍数不变情景将 2027 年预期市盈率用于 2028 年市场预期 EPS，不纳入左栏价格区间。','The three main cases use a sum of the parts. The separate constant-P/E case applies the 2027 multiple to consensus 2028 EPS and sits outside the sidebar range.')+'</p>'+(tesla?'<div id="fleet-breakdown"></div>':''):`<p>${mcd?t('中线为零回报。悲观与乐观情景的全系统销售额分别为 ','The centre line is zero return. Bear and bull systemwide sales are '):t('中线为零回报。悲观与乐观情景的营收假设分别为 ','The centre line is zero return. Bear and bull sales are ')}${formatSales(m.low[0])} / ${formatSales(m.high[0])}${rocket?t('（原有业务）',' (legacy business)'):''}${t('。','.')}</p>`}
      </section>
      <section class="panel lab">
        <div class="top"><h3>${t('调整假设','Test assumptions')}</h3><button type="button" id="reset">${t('恢复基准','Reset')}</button></div>
        ${dividendLab?dividendLab.html:`<label for="rev">${amazon?t('2028 AWS 收入','2028 AWS sales'):rocket?t('2028 原有业务收入','2028 legacy sales'):t('2028 营收','2028 revenue')} <output id="sales"></output></label>
        <input id="rev" type="range" min="${Math.floor(initialSales*600)}" max="${Math.ceil(initialSales*1500)}" step="${pe?1000:1}" value="${Math.round(initialSales*1000)}">
        ${pe?`<label for="margin">${amazon?t('AWS 营业利润率','AWS margin'):t('营业利润率','Operating margin')} <output id="marginValue"></output></label>
        <input id="margin" type="range" min="15" max="50" step="0.5" value="${(amazon?segment.cloudMargin:m.margin)*100}">`:''}
        ${amazon?`<label for="otherRev">${t('2028 非 AWS 收入','2028 non-AWS sales')} <output id="otherSales"></output></label>
        <input id="otherRev" type="range" min="500" max="1050" step="1" value="${segment.other}">
        <label for="otherMargin">${t('非 AWS 营业利润率','Non-AWS margin')} <output id="otherRate"></output></label>
        <input id="otherMargin" type="range" min="0" max="15" step="0.5" value="${segment.otherMargin*100}">
        <label for="holdings">${t('投资价值占基准比例','Holdings vs base')} <output id="assetValue"></output></label>
        <input id="holdings" type="range" min="0" max="200" step="5" value="100">`:''}
        <label for="mult">${unit} <output id="multiple"></output></label>
        <input id="mult" type="range" min="5" max="45" step="0.5" value="${m.base}">
        ${equation(rule,substitution(m.sales28,m.base),units)}
        <div class="result" aria-live="polite"></div>
        <p>${amazon?t('净利息 60 亿美元，税率 21%，稀释股数 111 亿股。投资价值设为 0% 时可单看主营业务。调整仅影响模拟值。','Assumes $6B net interest, 21% tax and 11.1B diluted shares. Set holdings to 0% to isolate operations. Only the simulation changes.'):pe?t('假设有效税率 18%、稀释股数 125 亿股。调整仅影响模拟值。','Assumes 18% tax and 12.5B diluted shares. Changes affect only this simulation.'):rocket?t('此处固定 Iridium 企业价值 63.3 亿美元。','Iridium stays at $6.33B in this calculator.'):t('调整只影响此处的测算。','Changes apply only to this calculator.')}</p>`}
      </section>
    </div>
    <div class="bottomlinks">${ready.filter(r=>r!==c).map(r=>`<a href="#${r.symbol}">${r.name} →</a>`).join('')}<button type="button" id="backtop">${t('回到顶部','Back to top')} ↑</button></div>`;
  q('#backtop').onclick=()=>window.scrollTo(0,0);
  formulaObserver=fitMath(q('#research'));
  if(dividendLab) return dividendLab.bind(q('.lab'));
  const rev=q('#rev'), mult=q('#mult'), margin=q('#margin');
  function update(){
    const revenue=Number(rev.value)/1000, multiple=Number(mult.value);
    const rate=pe?Number(margin.value)/100:undefined;
    if(pe) q('#marginValue').textContent=margin.value+'%';
    let total=revenue, blended=rate, parts, value;
    if(amazon){
      const other=Number(q('#otherRev').value), otherMargin=Number(q('#otherMargin').value)/100;
      parts={aws:revenue,cloudMargin:rate,other,otherMargin};
      total=revenue+other;
      blended=(revenue*rate+other*otherMargin)/total;
      value=m.investments*Number(q('#holdings').value)/100;
      q('#otherSales').textContent=sales(other);
      q('#otherRate').textContent=q('#otherMargin').value+'%';
      q('#assetValue').textContent=q('#holdings').value+'% · '+money(value/m.shares28)+t(' / 股',' / share');
    }
    const price=c.price(total,multiple,blended,value),r=price/c.close-1;
    q('#sales').textContent=sales(revenue);
    rev.setAttribute('aria-valuetext',sales(revenue));
    q('#multiple').textContent=multiple+'×';
    q('.lab .substitution').innerHTML=math(substitution(total,multiple,blended,parts,value));
    q('.result').innerHTML=`<span><small>${t('模拟目标价','Model price')}</small>${money(price)}</span><span class="${tone(r)}"><small>${t('模拟回报','Return')}</small>${pct(r)}</span>`;
  }
  const sliders=document.querySelectorAll('.lab input[type=range]');
  sliders.forEach(input=>input.oninput=update);
  q('#reset').onclick=()=>{sliders.forEach(input=>input.value=input.defaultValue);update()};
  update();
}
list();
choose(active,false);
