import { math } from './math.mjs';
import {spacexCases,spacexCase,spacexRequired} from '../data/spacex-model.mjs';

export function spacexReverse(c,{t,money,pct,table}){
  const rows=[t(['股价回报','对应股价','每瓦年收入','收费比例','平均算力','AI 倍数'],
    ['Price return','Exit price','Annual $/W','Billed share','Average capacity','AI multiple']),
    ...[0,.15,.3].map(r=>{
      const target=c.close*(1+r), x=spacexRequired(target);
      return [pct(r),money(target),money(x.rate),(x.billed*100).toFixed(1)+'%',x.gw.toFixed(2)+' GW',x.aiMultiple.toFixed(2)+'×'];
    })];
  return '<details class="reverse"><summary>'+t('不同回报需要怎样的算力定价或利用率？','What compute economics would each return require?')+'</summary><p>'+
    t('后四列分别只改变一项假设，其他参数保持基准值。','Each of the last four columns varies one assumption, holding the others at their base values.')+'</p>'+table(rows)+'</details>';
}

export function spacexLab(c,{t,money,pct,tone,sales,equation,units}){
  const fmt=x=>String(+(x*t(10,1)).toFixed(4));
  const substitution=(x=c.scenarios[1])=>'P[2027] = {'+fmt(x.spaceEV)+' + '+fmt(x.linkEV)+' + '+fmt(x.aiEV)+' − '+fmt(x.debt)+'|'+fmt(x.shares)+'} ≈ '+money(x.price);
  const percent=x=>+(x*100).toFixed(1)+'%';
  const fields=[
    ['rate',t('对外每瓦年收入','Annual revenue per billed watt'),20,55,.25,money],
    ['billed',t('对外有效收费比例','Externally billed share'),.5,.9,.005,percent],
    ['gw',t('年平均算力','Average installed capacity'),8,22,.25,x=>x+' GW'],
    ['life',t('综合经济折旧年限','Economic life'),3,7,.5,x=>x+t(' 年',' years')],
    ['aiMultiple',t('AI 税后营业利润倍数','AI EV / NOPAT'),10,35,.5,x=>x+'×'],
    ['margin',t('Starlink 营业利润率','Starlink operating margin'),.3,.55,.005,percent],
    ['debt',t('净债务','Net debt'),50,230,5,sales],
    ['shares',t('稀释股数','Diluted shares'),12,16,.05,x=>fmt(x)+t(' 亿股','B')]
  ];
  const html='<div class="result" aria-live="polite"></div>'+
    fields.map(([id,label,min,max,step])=>'<label for="'+id+'">'+label+' <output for="'+id+'" id="'+id+'Value"></output></label>'+
      '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+spacexCases[1][id]+'">').join('')+
    equation('spcxTarget',substitution(),units)+
    '<p>'+t('代入值依次为航天、Starlink 和 AI 的企业价值、净债务及股数。模拟只改变此处的测算。','Values are Space, Starlink and AI enterprise values, net debt and shares. Only this calculator changes.')+'</p>';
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
      const x=spacexCase(inputs),r=x.price/c.close-1;
      find('.substitution').innerHTML=math(substitution(x));
      find('.result').innerHTML=metric(t('模拟目标价','Model price'),money(x.price))+
        metric(t('股价回报','Price return'),pct(r),tone(r))+
        metric(t('15% 回报参考价','15% entry'),money(x.price/1.15))+
        metric(t('AI 营业利润','AI operating income'),sales(x.ebit));
    }
    panel.addEventListener('input',update);
    find('#reset').onclick=()=>{
      for(const [id] of fields)find('#'+id).value=spacexCases[1][id];
      update();
    };
    update();
  }
  return {html,bind,substitution};
}
