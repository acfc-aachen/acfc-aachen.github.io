import { math } from './math.mjs';
import { berkshireCase, berkshireCases, berkshireRequired } from '../data/berkshire-model.mjs';

export function berkshireReverse(c,{t,money,pct,table}){
  const rows=[t(['股价回报','目标价','实业板块 PE','经营业务综合 PE','股票组合涨幅','年末 P/B'],
    ['Price return','Target','Industrial P/E','Blended P/E','Portfolio gain','Year-end P/B']),
    ...[0,.15,.30].map(r=>{
      const target=c.close*(1+r), x=berkshireRequired(target);
      return [pct(r),money(target),x.industrialPE.toFixed(2)+'×',x.operatingPE.toFixed(2)+'×',
        (100*x.portfolioReturn).toFixed(2)+'%',x.pb.toFixed(3)+'×'];
    })];
  return '<details class="reverse"><summary>'+t('不同回报需要怎样的盈利倍数、股票涨幅或市净率？','What would each price return require?')+'</summary><p>'+
    t('每列单独反推。实业板块含制造、服务及零售。市净率采用基准每股净资产。','Each column is an independent scenario. Industrial includes manufacturing, services and retail. P/B uses base book value per share.')+'</p>'+table(rows)+'</details>';
}

export function berkshireLab(c,{t,money,pct,tone,sales,equation,units}){
  const fmt=x=>String(+(x*t(10,1)).toFixed(4));
  const substitution=(x=c.scenarios[1])=>'P[2027] = {'+fmt(x.net)+' + '+fmt(x.funding)+' + '+fmt(x.operations)+' − '+fmt(5)+'|'+fmt(x.shares)+'} ≈ '+money(x.price);
  const multiple=x=>x+'×', percent=x=>+(x*100).toFixed(2)+'%';
  const fields=[
    ['portfolioReturn',t('2027 年股票组合涨幅','2027 portfolio price change'),-.5,.5,.01,percent],
    ['advantage',t('浮存金税后融资优势','After-tax funding advantage'),0,.06,.001,percent],
    ['underwriting',t('2028 年承保利润','2028 underwriting profit'),0,10,.1,sales],
    ['railPE',t('BNSF 市盈率','Rail P/E'),10,28,.5,multiple],
    ['energyPE',t('BHE 市盈率','Energy P/E'),10,25,.5,multiple],
    ['industrialPE',t('制造、服务及零售市盈率','Manufacturing, services and retail P/E'),8,35,.5,multiple],
    ['buybacks',t('累计回购金额（均价 $540）','Buybacks at $540 per share'),0,50,1,sales]
  ];
  const html='<div class="result" aria-live="polite"></div>'+
    fields.map(([id,label,min,max,step])=>'<label for="'+id+'">'+label+' <output for="'+id+'" id="'+id+'Value"></output></label>'+
      '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+berkshireCases[1][id]+'">').join('')+
    equation('brkTarget',substitution(),units)+
    '<p>'+t('模拟仅改变本面板。浮存金折现率为 9%，长期增速为 2.5%。','Only this panel changes. The discount rate for float is 9% and long-term growth is 2.5%.')+'</p>';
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
      const x=berkshireCase(inputs),r=x.price/c.close-1;
      find('.substitution').innerHTML=math(substitution(x));
      find('.result').innerHTML=metric(t('模拟目标价','Model price'),money(x.price))+
        metric(t('股价回报','Price return'),pct(r),tone(r))+
        metric(t('15% 回报参考价','15% entry'),money(x.price/1.15))+
        metric(t('浮存金每股贡献','Funding per share'),money(x.funding/x.shares));
    }
    panel.addEventListener('input',update);
    find('#reset').onclick=()=>{
      for(const [id] of fields)find('#'+id).value=berkshireCases[1][id];
      update();
    };
    update();
  }
  return {html,bind,substitution};
}
