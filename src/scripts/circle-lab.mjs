import {circleCase,circleModel,circleRequired} from '../data/circle-model.mjs';
import {math} from './math.mjs';

export function circleReverse(c,{t,money,table,sales}) {
  const rows=[t(['市盈率','所需 EPS','所需净利润','所需年均 USDC（亿枚）'],['P/E','EPS needed','Net income needed','Average USDC (B)']),
    ...[12,15,20,25,30,35,40].map(multiple=>[multiple+'×',money(c.close/multiple),
      sales(c.close/multiple*c.m.shares),(circleRequired(c.close,{multiple})*t(10,1)).toFixed(1)])];
  const grids=[12,15,20].map(multiple=>'<details class="reverse"'+(multiple===15?' open':'')+'><summary>'+
    multiple+'× · '+t('只计储备业务的每股估值','Reserve-only price per share')+'</summary>'+
    table(circleGrid(multiple,t,money))+'</details>').join('');
  return '<details class="reverse" open><summary>'+t('从收盘价反推 USDC 年均流通量','Average USDC needed to support the close')+'</summary><p>'+
    t('固定基准收益率、分成、费用和稀释股数。所需净利润等于收盘价乘以预计稀释股数再除以 PE，因此会与按当前流通股计算的市值口径略有差异。','Hold yield, retention, expenses and dilution at base levels. Required earnings equal close times projected diluted shares divided by P/E. Current market capitalization uses outstanding shares instead.')+
    '</p>'+table(rows)+'<div class="reverse-rules">'+t('年均余额 =（所需净利润 ÷ 80% + 10 − 1.5 − 0.5）÷（3.75% × 38%），金额用亿美元。','Average balance = (required net income ÷ 80% + 1 − 0.15 − 0.05) ÷ (3.75% × 38%), in USD billions.')+'</div></details>'+
    '<section class="chapter"><h3>'+t('只靠 USDC 利息能值多少钱？','What is reserve income alone worth?')+'</h3><p>'+
    t('下表排除其他业务和自有资金利息，保留全部 10 亿美元营业费用、38% 净留存率、20% 税率和 2.75 亿稀释股。每格为美元股价，横线表示盈利非正。各表独立于下方滑块，极端规模下费用不变仅供敏感度分析。','Each cell gives a USD share price with no other contribution or corporate interest. The model keeps all $1B of costs, 38% retention, 20% tax and 275M diluted shares. A dash indicates non-positive earnings. These fixed-cost stress tests are independent of the sliders.')+
    '</p>'+grids+'</section>';
}

export function circleGrid(multiple,t,money){
  const rates=[1,2,3,3.75,4,5];
  return [[t('亿枚 / 收益率','B USDC / Yield'),...rates.map(r=>r+'%')],
    ...[50,70,80,90,100,125,150,200,300,400,500].map(balance=>[String(balance*t(10,1)),...rates.map(r=>{
      const {price}=circleCase({balance,yieldRate:r/100,multiple,other:0,interest:0});
      return price===null?'—':money(price);
    })])];
}

export function circleLab(c,{t,money,sales,equation,units}) {
  const amount=n=>String(+(n*t(10,1)).toFixed(5));
  const substitution=(s=c.scenarios[1])=>s.price===null?'PE = —':
    'P[2027] = {'+amount(s.net)+' × '+s.multiple+'|'+amount(s.shares)+'} ≈ '+money(s.price);
  const fields=[
    ['balance',t('年均 USDC 流通量','Average USDC'),50,500,.1,n=>amount(n)+t(' 亿枚','B')],
    ['yieldRate',t('储备收益率','Reserve yield'),.01,.05,.0005,n=>(100*n).toFixed(2)+'%'],
    ['retention',t('净留存率','Net retention'),.25,.55,.005,n=>(100*n).toFixed(1)+'%'],
    ['multiple',t('市盈率','P/E'),8,45,.5,n=>n+'×'],
    ['other',t('其他业务净贡献','Other contribution'),0,.5,.005,sales],
    ['costs',t('营业费用','Operating expenses'),.7,1.5,.01,sales],
    ['interest',t('自有资金收益','Corporate interest'),0,.1,.005,sales],
    ['shares',t('稀释股数','Diluted shares'),.26,.32,.001,n=>amount(n)+t(' 亿股','B')]
  ];
  const html='<div class="result" aria-live="polite"></div>'+
    fields.map(([id,label,min,max,step])=>'<label for="crc-'+id+'">'+label+' <output for="crc-'+id+'" id="crc-'+id+'-out"></output></label>'+
      '<input type="range" id="crc-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+circleModel[id]+'">').join('')+
    equation('circleTarget',substitution(),units)+'<p>'+t('税率为 20%。亏损不计税盾，盈利非正时不显示 PE 估值。调节仅影响本面板。','Tax is 20%. Losses receive no tax shield. P/E is unavailable for non-positive earnings. Sliders affect only this panel.')+'</p>';
  function bind(panel) {
    const find=s=>panel.querySelector(s);
    function update(){
      const params={};
      for(const [id,,,,,format] of fields) {
        const input=find('#crc-'+id);
        const label=format(params[id]=Number(input.value));
        find('#crc-'+id+'-out').textContent=label;
        input.setAttribute('aria-valuetext',label);
      }
      const s=circleCase(params);
      find('.substitution').innerHTML=math(substitution(s));
      find('.result').innerHTML=[
        [t('每股估值','Per share'),s.price===null?'—':money(s.price)],
        ['EPS',money(s.eps)],
        [t('净利润','Net income'),sales(s.net)],
        [t('支撑收盘价的年均余额','Average USDC needed'),(circleRequired(c.close,params)*t(10,1)).toFixed(1)+t(' 亿枚','B')]
      ].map(([label,value])=>'<span><small>'+label+'</small>'+value+'</span>').join('');
    }
    panel.addEventListener('input',update);
    find('#reset').onclick=()=>{
      for(const [id] of fields)find('#crc-'+id).value=circleModel[id];
      update();
    };
    update();
  }
  return {html,bind,substitution};
}
