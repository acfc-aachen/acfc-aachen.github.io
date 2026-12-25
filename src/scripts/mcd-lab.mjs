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
  const controls=fields.map(([id,label,min,max,step,v])=>
    `<label for="${id}">${label} <output id="${id}Value" for="${id}"></output></label>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}">`).join('');
  const html=controls+equation('mcdPrice',substitution(base),units)+
    '<div class="result" aria-live="polite"></div><p>'+t('固定直营收入 67 亿美元、直营利润率 15%、其他净收益 3.6 亿美元、利息 17 亿美元、税率 22% 及稀释股数 6.95 亿股。调整股息只影响含息回报和含息参考价，不影响目标股价。','Direct sales $6.7B, direct margin 15%, net other income $360M, interest $1.7B, tax 22% and diluted shares 695M stay fixed. Dividends change total return and the dividend-inclusive entry, leaving the price target unchanged.')+'</p>';
  function bind(panel) {
    const sliders=fields.map(([id])=>panel.querySelector('#'+id));
    const metric=(label,value,style='')=>`<span class="${style}"><small>${label}</small>${value}</span>`;
    function update(){
      const [system,k,f,g,pe,dps]=sliders.map((input,i)=>{
        const value=Number(input.value),label=fields[i][6](value);
        panel.querySelector('#'+input.id+'Value').textContent=label;
        input.setAttribute('aria-valuetext',label);
        return value;
      });
      const s=restaurantEconomics({...base,system,take:k/100,franchiseMargin:f/100,admin:g/100,pe});
      const r=s.price/close-1,total=(s.price+dps)/close-1;
      panel.querySelector('.substitution').textContent=substitution(s);
      panel.querySelector('.result').innerHTML=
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
