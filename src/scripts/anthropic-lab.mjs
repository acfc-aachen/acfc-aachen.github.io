import { math } from './math.mjs';
import {anthropicCases,anthropicCase,anthropicRequired} from '../data/anthropic-model.mjs';

export function anthropicReverse(c,{t,money,pct,table,sales}){
  const rows=[t(['股价回报','对应股价','2028 年营收','2031 年营业利润率','2031 年 EV/NOPAT','2028 年 EV/Revenue'],
    ['Price return','Exit price','2028 sales','2031 operating margin','2031 EV/NOPAT','2028 EV/Revenue']),
    ...[0,.15,.3].map(r=>{
      const target=c.close*(1+r), x=anthropicRequired(target);
      return [pct(r),money(target),sales(x.revenue),(x.margin*100).toFixed(2)+'%',x.multiple.toFixed(2)+'×',x.evSales.toFixed(2)+'×'];
    })];
  return '<details class="reverse"><summary>'+t('不同回报需要怎样的营收、利润率或估值倍数？','What sales, margin or multiple would support each return?')+'</summary><p>'+
    t('每次只改变一个假设。最后一列按基准营收折算。','Each scenario changes one assumption at a time. The last column uses base revenue.')+'</p>'+table(rows)+'</details>';
}

export function anthropicLab(c,{t,money,pct,tone,sales,equation,units}){
  const fmt=x=>String(+(x*t(10,1)).toFixed(4));
  const substitution=(x=c.scenarios[1])=>'P[2027] = {'+fmt(x.ev)+' + '+fmt(x.cash)+'|'+fmt(x.shares)+'} ≈ '+money(x.price);
  const percent=x=>+(x*100).toFixed(2)+'%';
  const fields=[
    ['revenue',t('2028 年营收','2028 sales'),150,420,.001,sales],
    ['margin',t('2031 年营业利润率','2031 operating margin'),.1,.5,.005,percent],
    ['multiple',t('2031 年 EV/NOPAT','2031 EV/NOPAT'),12,50,.5,x=>x+'×'],
    ['capital',t('新增营收 / 净再投资','Sales-to-capital ratio'),1,4,.1,x=>x+'×'],
    ['wacc',t('折现率 WACC','WACC'),.07,.16,.0025,percent],
    ['cash',t('2027 年底净现金','End-2027 net cash'),0,150,1,sales],
    ['shares',t('经济稀释股数','Diluted shares'),13,21,.05,x=>fmt(x)+t(' 亿股','B')]
  ];
  const html='<div class="result" aria-live="polite"></div>'+
    fields.map(([id,label,min,max,step])=>'<label for="'+id+'">'+label+' <output for="'+id+'" id="'+id+'Value"></output></label>'+
      '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+anthropicCases[1][id]+'">').join('')+
    equation('antTarget',substitution(),units)+
    '<p>'+t('模拟只更新此处的测算。2029 至 2031 年营收增速依次固定为 45%、32%、22%。','Only this calculator changes. Sales growth stays at 45%, 32% and 22% for 2029–2031.')+'</p>';
  function bind(panel){
    const find=s=>panel.querySelector(s);
    const metric=(label,value,cls='')=>'<span class="'+cls+'"><small>'+label+'</small>'+value+'</span>';
    function update(){
      const inputs={};
      for(const [id,,,,,format] of fields){
        const el=find('#'+id);
        inputs[id]=Number(el.value);
        const label=format(inputs[id]);
        find('#'+id+'Value').textContent=label;
        el.setAttribute('aria-valuetext',label);
      }
      const x=anthropicCase(inputs),r=x.price/c.close-1;
      find('.substitution').innerHTML=math(substitution(x));
      find('.result').innerHTML=metric(t('模拟目标价','Model price'),money(x.price))+
        metric(t('股价回报','Price return'),pct(r),tone(r))+
        metric(t('15% 回报参考价','15% entry'),money(x.price/1.15))+
        metric(t('2031 年营收','2031 sales'),sales(x.sales[3]));
    }
    panel.addEventListener('input',update);
    find('#reset').onclick=()=>{
      for(const [id] of fields)find('#'+id).value=anthropicCases[1][id];
      update();
    };
    update();
  }
  return {html,bind,substitution};
}
