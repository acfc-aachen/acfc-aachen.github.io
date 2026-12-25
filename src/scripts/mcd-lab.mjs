import { math } from './math.mjs';
import {nvCase} from '../data/nvidia-model.mjs';
import {appleCase} from '../data/apple-model.mjs';
import {tsmCase,tsmSubstitution} from '../data/tsm-model.mjs';
import {restaurantEconomics} from '../data/mcd-model.mjs';

export function mcdLab(c,{t,money,pct,tone,sales,equation,units}) {
  const {m,close}=c, base=m.scenarios[1];
  const amount=x=>String(+(x*t(10,1)).toFixed(5));
  const substitution=s=>'P₂₀₂₇ = ('+amount(s.ebit)+' − '+amount(s.interest)+') × 78% ÷ '+amount(s.shares)+' × '+s.pe+' ≈ '+money(s.price);
  const fields=[
    ['rev',t('2028 全系统销售额','2028 systemwide sales'),130,200,.5,base.system,sales],
    ['take',t('综合加盟收入比例','Blended franchise rate'),10,15,.1,base.take*100,x=>x+'%'],
    ['franchise',t('加盟业务利润率','Franchise margin'),76,90,.5,base.franchiseMargin*100,x=>x+'%'],
    ['admin',t('管理费用占系统销售额','Overhead / system sales'),1.5,3,.05,base.admin*100,x=>x+'%'],
    ['mult',t('远期市盈率','Forward P/E'),14,30,.5,base.pe,x=>x+'×'],
    ['dividend',t('持有期每股股息','Dividends per share'),0,12,.01,m.dividend,money]
  ];
  const note=t('固定直营收入 67 亿美元、直营利润率 15%、其他净收益 3.6 亿美元、利息 17 亿美元、税率 22% 及稀释股数 6.95 亿股。调整股息只影响含息回报和含息参考价，不影响目标股价。','Direct sales $6.7B, direct margin 15%, net other income $360M, interest $1.7B, tax 22% and diluted shares 695M stay fixed. Dividends change total return and the dividend-inclusive entry, leaving the price target unchanged.');
  const model=([system,k,f,g,pe])=>restaurantEconomics({...base,system,take:k/100,franchiseMargin:f/100,admin:g/100,pe});
  return dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,rule:'mcdPrice',base});
}

export function msftLab(c,{t,money,pct,tone,sales,equation,units}) {
  const {m,close}=c, amount=x=>String(+(x*t(10,1)).toFixed(5));
  const fields=[
    ['rev',t('2028 自然年营收','CY2028 sales'),350,700,.5,m.sales28,sales],
    ['margin',t('营业利润率','Operating margin'),35,55,.1,m.margin*100,x=>x+'%'],
    ['cost',t('营业外净支出','Net nonoperating cost'),0,12,.5,m.interest,sales],
    ['holdings',t('OpenAI 股权计入比例','OpenAI stake included'),0,100,1,m.investments/m.stakeReference*100,x=>x+'% · '+money(m.stakeReference*x/100/m.shares28)+t(' / 股',' / share')],
    ['mult',t('主营远期市盈率','Forward operating P/E'),12,35,.5,m.base,x=>x+'×'],
    ['dividend',t('持有期每股股息','Dividends per share'),0,8,.01,m.dividend,money]
  ];
  function model([sales,margin,cost,weight,pe]){
    const stake=m.stakeReference*weight/100;
    return {sales,margin,cost,stake,pe,price:c.price(sales,pe,margin/100,stake,cost)};
  }
  const base=model(fields.map(f=>f[5]));
  const substitution=(s=base)=>'P₂₀₂₇ = (('+amount(s.sales)+' × '+s.margin+'% − '+amount(s.cost)+') × 80% × '+s.pe+' + '+amount(s.stake)+') ÷ '+amount(m.shares28)+' ≈ '+money(s.price);
  const note=t('税率 20%，稀释股数 74.5 亿股。100% 对应 3,000 亿美元的参考持股价值。设为 0% 可单看主营估值。股息仅影响含息回报和含息参考价。','Tax is 20% and diluted shares are 7.45B. A 100% weight includes the full $300B stake estimate. Set it to zero to isolate operations. Dividends only affect total return and the dividend-inclusive entry.');
  return dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,rule:'msftPrice',base});
}

export function tsmLab(c,{t,money,pct,tone,equation,units}){
  const {m,close}=c, base=c.scenarios[1];
  const fields=[
    ['rev',t('2028 营收','2028 sales'),5,12,.05,m.sales28,x=>t(x.toFixed(2)+' 万亿新台币','NT$'+x.toFixed(2)+'T')],
    ['margin',t('营业利润率','Operating margin'),35,65,.5,56,x=>x+'%'],
    ['income',t('营业外净收益','Net nonoperating income'),0,3000,50,1500,x=>t(x+' 亿新台币','NT$'+x/10+'B')],
    ['mult',t('台股远期市盈率','Taiwan forward P/E'),8,26,.5,m.base,x=>x+'×'],
    ['fx',t('每美元兑换新台币','TWD per USD'),28,38,.1,m.fx,x=>'NT$'+x.toFixed(2)],
    ['premium',t('ADR 溢价','ADR premium'),0,20,.1,5,x=>x+'%'],
    ['dividend',t('每股普通股季度股息','Quarterly dividend per share'),0,16,.25,m.quarterly,x=>'NT$'+x.toFixed(2)]
  ];
  function model([r,margin,income,pe,fx,premium,quarterly]){
    return {...tsmCase(r,pe,margin/100,income/10000,fx,premium/100),dps:quarterly*4*m.ratio/fx};
  }
  const note=t('税率 17%，普通股 259.4 亿股。汇率同时影响美元目标价与四次分红权益，溢价只影响股价。这里固定新台币盈利，模拟结果不改变左栏排名。','Tax is 17% on 25.94B common shares. FX converts price and four dividend entitlements, holding TWD earnings fixed. The premium affects price only. The sidebar stays fixed.');
  return dividendLab({fields,model,substitution:tsmSubstitution,note,close,t,money,pct,tone,equation,units,rule:'tsPrice',base});
}

export function koLab(c,{t,money,pct,tone,equation,units}){
  const {m,close}=c;
  const fields=[
    ['eps',t('2028 正常化每股收益','2028 normalized EPS'),2.5,5,.01,m.eps28,money],
    ['mult',t('远期市盈率','Forward P/E'),14,35,.5,m.base,x=>x+'×'],
    ['dividend',t('全年每股股息','Annual dividends per share'),0,4,.01,m.dividend,money]
  ];
  const model=([eps,pe])=>({eps,pe,price:eps*pe});
  const base=model(fields.map(f=>f[5]));
  const substitution=(s=base)=>'P₂₀₂₇ = '+money(s.eps)+' × '+s.pe+' = '+money(s.price);
  const note=t('股息只影响含息回报和含息参考价。滑动调整可在固定盈利时单独检验市盈率变化，左栏仍显示原始研报的情景。','Change the multiple while holding EPS fixed. Dividends affect only total return and the dividend-inclusive entry. The sidebar retains the published scenarios.');
  return dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,rule:'koPrice',base});
}

export function appleLab(c,{t,money,pct,tone,sales,equation,units}){
  const {m,close}=c,base=c.scenarios[1];
  const rate=x=>x+'%';
  const fields=[
    ['rev',t('FY2028 硬件营收','FY2028 hardware sales'),310,510,1,base.hardware,sales],
    ['margin',t('硬件毛利率','Hardware gross margin'),28,52,.1,base.hm*100,rate],
    ['serviceRev',t('FY2028 服务营收','FY2028 services sales'),100,210,1,base.services,sales],
    ['serviceMargin',t('服务毛利率','Services gross margin'),60,85,.1,base.sm*100,rate],
    ['opex',t('研发、销售及管理费用','Operating expenses'),70,120,.1,base.opex,sales],
    ['shares',t('稀释股数','Diluted shares'),13,15,.01,base.shares,x=>t((x*10).toFixed(1)+' 亿股',x.toFixed(2)+'B')],
    ['growth',t('FY2029 每股盈利增长','FY2029 EPS growth'),-10,25,.5,base.growth*100,rate],
    ['mult',t('远期市盈率','Forward P/E'),18,45,.5,base.pe,x=>x+'×'],
    ['dividend',t('持有期每股股息','Dividends per share'),0,3,.01,m.dividend,money]
  ];
  const model=([hardware,hm,services,sm,opex,shares,growth,pe])=>
    appleCase({hardware,hm:hm/100,services,sm:sm/100,opex,shares,growth:growth/100,pe});
  const substitution=(s=base)=>'P₂₀₂₇ = '+money(s.cy)+' × '+s.pe+' = '+money(s.price);
  const note=t('以 17% 税率和 10 亿美元营业外净收益计算。FY2028 和 FY2029 第一财季盈利权重分别为 32.5% 和 31%。股息只影响含息结果，模拟不更改左栏的基准值。','Tax is 17% and other income is $1B. December quarters account for 32.5% of FY2028 and 31% of FY2029 earnings. Dividends affect total returns only. The sidebar stays fixed.');
  return dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,rule:'appleTarget',base});
}

export function nvLab(c,{t,money,pct,tone,sales,equation,units}){
  const base=c.scenarios[1], close=c.close;
  const amount=x=>String(+(x*t(10,1)).toFixed(4));
  const rate=x=>+(x*100).toFixed(2)+'%';
  const fields=[
    ['rev',t('FY2029 营收','FY2029 revenue'),300,1100,1,base.revenue,sales],
    ['margin',t('毛利率','Gross margin'),50,80,.5,base.margin*100,x=>x+'%'],
    ['opex',t('营业费用','Operating expenses'),35,100,.5,base.opex,sales],
    ['tax',t('税率','Tax rate'),10,30,.5,base.tax*100,x=>x+'%'],
    ['shares',t('稀释股数','Diluted shares'),20,26,.1,base.shares,x=>amount(x)+t(' 亿股','B')],
    ['mult',t('远期市盈率','Forward P/E'),5,30,.5,base.pe,x=>x+'×'],
    ['dividend',t('持有期每股股息','Dividends per share'),0,4,.05,c.m.dividend,money]
  ];
  const model=([revenue,margin,opex,tax,shares,pe])=>nvCase({revenue,margin:margin/100,opex,tax:tax/100,shares,pe});
  const substitution=(s=base)=>'P₂₀₂₇ = ('+amount(s.revenue)+' × '+rate(s.margin)+' − '+amount(s.opex)+') × '+rate(1-s.tax)+' ÷ '+amount(s.shares)+' × '+s.pe+' ≈ '+money(s.price);
  const note=t('营业外净收益按零计算。调整仅影响模拟值，股息只影响含息回报和含息参考价。','Net non-operating income is zero. Changes apply to the simulation only. Dividends affect total return and the dividend-inclusive entry price.');
  return dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,sales,rule:'nvTarget',base});
}

function dividendLab({fields,model,substitution,note,close,t,money,pct,tone,equation,units,rule,base,sales}){
  const controls=fields.map(([id,label,min,max,step,v])=>
    `<label for="${id}">${label} <output id="${id}Value" for="${id}"></output></label>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}">`).join('');
  const html=controls+equation(rule,substitution(base),units)+
    '<div class="result" aria-live="polite"></div><p>'+note+'</p>';
  function bind(panel) {
    const sliders=fields.map(([id])=>panel.querySelector('#'+id));
    const metric=(label,value,style='')=>`<span class="${style}"><small>${label}</small>${value}</span>`;
    function update(){
      const values=sliders.map((input,i)=>{
        const value=Number(input.value),label=fields[i][6](value);
        panel.querySelector('#'+input.id+'Value').textContent=label;
        input.setAttribute('aria-valuetext',label);
        return value;
      });
      const s=model(values), dps=s.dps??values.at(-1);
      const r=s.price/close-1,total=(s.price+dps)/close-1;
      panel.querySelector('.substitution').innerHTML=math(substitution(s));
      panel.querySelector('.result').innerHTML=
        (rule==='nvTarget'?metric(t('FY2029 核心 EPS','FY2029 core EPS'),money(s.eps))+metric(t('净利润','Net income'),sales(s.net)):'')+
        (s.cy==null?'':metric(t('FY2028 每股盈利','FY2028 EPS'),money(s.eps))+metric(t('2028 自然年每股盈利','CY2028 EPS'),money(s.cy)))+
        (s.adr==null?'':metric(t('每份 ADR 盈利','EPS per ADR'),money(s.adr))+metric(t('四次股息合计','Gross dividends'),money(dps)))+
        metric(t('模拟目标价','Model price'),money(s.price))+
        metric(t('股价回报','Price return'),pct(r),tone(r))+
        metric(t('含息总回报','Total return'),pct(total),tone(total))+
        metric(t('15% 含息参考价','15% entry incl. dividends'),money((s.price+dps)/1.15));
    }
    sliders.forEach(el=>el.oninput=update);
    panel.querySelector('#reset').onclick=()=>{sliders.forEach(el=>el.value=el.defaultValue);update()};
    update();
  }
  return {html,bind,substitution};
}
