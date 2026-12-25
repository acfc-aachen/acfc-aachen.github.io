import { math } from './math.mjs';
import {intelCases,intelCase,intelRequired} from '../data/intel-model.mjs';

export function intelReverse(c,{t,money,pct,table,sales}){
  const rows=[t(['股价回报','对应股价','所需 EPS','所需 Foundry 营业利润','所需 DCAI 收入'],
    ['Price return','Exit price','Required EPS','Foundry EBIT','DCAI revenue']),
    ...[0,.15,.3].map(r=>{
      const target=c.close*(1+r), x=intelRequired(target);
      return [pct(r),money(target),money(x.eps),sales(x.foundry),sales(x.dc)];
    })];
  return '<details class="reverse"><summary>'+t('不同回报需要多少代工利润或数据中心收入？','What would each price return require?')+'</summary><p>'+
    t('按 20 倍市盈率反推 2028 年业绩。最后两列是两种独立情景，每次只改变其中一项，其余假设与第 24 节一致。负数表示亏损。','At 20× earnings, vary either 2028 Foundry operating profit or DCAI sales separately. Other assumptions follow section 24. Negative earnings indicate a loss.')+'</p>'+table(rows)+'</details>';
}

export function intelLab(c,{t,money,pct,tone,sales,equation,units}){
  const fmt=x=>String(+(x*t(10,1)).toFixed(4));
  const substitution=(x=c.scenarios[1])=>'P₂₀₂₇ = ('+fmt(x.ebit)+' × 83% − '+fmt(c.m.nci)+') ÷ '+fmt(x.shares)+' × '+x.multiple+' ≈ '+money(x.price);
  const percent=x=>+(x*100).toFixed(1)+'%';
  const fields=[
    ['foundry',t('Foundry 营业利润','Foundry operating income'),-10,10,.1,sales],
    ['dc',t('DCAI 营收','DCAI sales'),30,65,.1,sales],
    ['dcMargin',t('DCAI 营业利润率','DCAI operating margin'),.3,.5,.005,percent],
    ['client',t('CCPG 营收','Client sales'),25,38,.1,sales],
    ['clientMargin',t('CCPG 营业利润率','Client operating margin'),.2,.35,.005,percent],
    ['shares',t('稀释股数','Diluted shares'),5.3,6,.01,x=>fmt(x)+t(' 亿股','B')],
    ['multiple',t('正常化市盈率','Normalized P/E'),10,35,.5,x=>x+'×']
  ];
  const html='<div class="result" aria-live="polite"></div>'+
    fields.map(([id,label,min,max,step])=>'<label for="'+id+'">'+label+' <output for="'+id+'" id="'+id+'Value"></output></label>'+
      '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+intelCases[1][id]+'">').join('')+
    equation('intelTarget',substitution(),units)+
    '<p>'+t('模拟只改变此处测算。沿用第 24 节的税率 17%、少数股东利润 11 亿美元、其他业务利润 6 亿美元和总部费用 42 亿美元。','The simulator keeps the section 24 assumptions of 17% tax, $1.1B of noncontrolling interests, $0.6B of other profit and $4.2B of corporate expenses.')+'</p>';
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
      const x=intelCase(inputs),r=x.price/c.close-1;
      find('.substitution').innerHTML=math(substitution(x));
      find('.result').innerHTML=metric(t('模拟目标价','Model price'),money(x.price))+
        metric(t('股价回报','Price return'),pct(r),tone(r))+
        metric(t('15% 回报参考价','15% entry'),money(x.price/1.15))+
        metric(t('正常化 EPS','Normalized EPS'),'$'+x.eps.toFixed(3));
    }
    panel.addEventListener('input',update);
    find('#reset').onclick=()=>{
      for(const [id] of fields)find('#'+id).value=intelCases[1][id];
      update();
    };
    update();
  }
  return {html,bind,substitution};
}
