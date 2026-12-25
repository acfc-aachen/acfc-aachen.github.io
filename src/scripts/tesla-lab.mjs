import { math } from './math.mjs';
import {teslaCase, vehicleProfit, requiredFleet, fleetSizes, annualProfits} from '../data/tesla-model.mjs';

const quantity=(x,t)=>x==null?t('无法达到','Unreachable'):t(Math.round(x*100)+' 万辆',x.toFixed(2)+'M');
export function fleetMatrix(rows,{inline,table,t}){
  const cells=rows.map((row,i)=>row.map((raw,j)=>{
    if(!i||!j)return inline(raw);
    const fleet=fleetSizes[j-1],unit=annualProfits[i-1];
    const label=quantity(fleet,t)+' · $'+unit+' → '+raw.replaceAll('*','');
    return '<button type="button" class="fleet-cell" data-fleet="'+fleet+'" data-unit="'+unit+'" aria-label="'+label+'">'+inline(raw)+'</button>';
  }));
  return '<div id="fleet-matrix">'+table(cells)+'<div class="annotation">'+
    t('选择表内股价，可将该组假设带入文末计算器。','Select a price to load the corresponding assumptions in the calculator.')+'</div></div>';
}
export function fleetReverse(c,{t,money,pct,table}){
  const rows=[t(['股价回报','对应股价','2035 年所需车队'],['Price return','Exit price','2035 fleet required']),
    ...[0,.15,.3].map(r=>[pct(r),money(c.close*(1+r)),quantity(requiredFleet(c.close*(1+r)),t)])];
  return '<details class="reverse"><summary>'+t('不同回报需要多少辆 Robotaxi？','How big a fleet would support each return?')+'</summary>'+
    '<p>'+t('固定其余基准假设和扩张路径。所需车队（百万辆）=（目标价 − 零车队模型价）÷ 每新增百万辆车的每股价值。','Holding all other base inputs and the rollout path fixed, divide the target price less the zero-fleet value by the incremental value per million vehicles.')+'</p>'+table(rows)+'</details>';
}
export function teslaLab(c,{t,money,pct,tone,equation,units}){
  const fmt=x=>String(+(x*t(10,1)).toFixed(3));
  const substitution=(s=c.scenarios[1])=>'P₂₀₂₇ = ('+[s.core,s.robotaxi,s.optimus].map(x=>x<0?'('+fmt(x)+')':fmt(x)).join(' + ')+') ÷ '+fmt(s.shares)+' ≈ '+money(s.price);
  const fields=[
    ['fleet',t('2035 年车队规模','2035 fleet'),0,12,.1,2,x=>quantity(x,t)],
    ['unit',t('单车年税后营业利润','Annual NOPAT per car'),0,40000,10,14880,x=>'$'+x.toLocaleString('en-US')],
    ['paid',t('载客里程比例','Paid miles'),40,90,1,70,x=>x+'%'],
    ['fare',t('每收费英里收入','Fare per paid mile'),.8,2,.05,1.30,money],
    ['multiple',t('Robotaxi 终值倍数','Robotaxi terminal multiple'),10,40,1,25,x=>x+'×'],
    ['rate',t('Robotaxi 折现率','Robotaxi discount rate'),8,20,.5,12,x=>x+'%'],
    ['robots',t('2035 年 Optimus 年销量','2035 Optimus sales'),0,5,.1,1,x=>t(Math.round(x*100)+' 万台',x.toFixed(1)+'M')],
    ['shares',t('稀释股数','Diluted shares'),3.2,4.2,.01,3.6,x=>fmt(x)+t(' 亿股','B')]
  ];
  const control=([id,label,min,max,step,v])=>'<div class="ts-field"><label for="'+id+'">'+label+' <output for="'+id+'" id="'+id+'Value"></output></label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></div>';
  const html='<div class="result" aria-live="polite"></div>'+control(fields[0])+
    '<label for="profit-mode">'+t('单车利润计算方式','Profit assumption')+'</label><select id="profit-mode"><option value="unit">'+t('直接输入单车利润','Set annual profit')+'</option><option value="fare">'+t('按载客率和收费计算','Calculate from utilization and fare')+'</option></select>'+
    fields.slice(1).map(control).join('')+equation('teslaTarget',substitution(),units)+
    '<p>'+t('小计含四项成熟业务和净金融资产。模拟只改变此处测算。单车成本和扩张路径见第 20、25、26 节。亏损不计税收抵扣，亏损车队终值按零计。','Core includes four established segments and net assets. Only the simulation changes. See sections 20, 25 and 26 for costs and ramp. Losses receive no tax credit or terminal multiple.')+'</p>'+
    '<button type="button" class="matrix-back">'+t('返回第 34 节敏感性表 ↑','Back to the sensitivity table ↑')+'</button>';
  function bind(panel){
    const find=selector=>panel.querySelector(selector);
    const mode=find('#profit-mode'),summary=document.querySelector('#fleet-breakdown');
    const matrix=document.querySelector('#fleet-matrix');
    const metric=(label,value,cls='')=>'<span class="'+cls+'"><small>'+label+'</small>'+value+'</span>';
    function update(){
      const derived=mode.value==='fare',data={};
      for(const [id,,,,,,format] of fields){
        const el=find('#'+id);
        el.parentElement.hidden=id==='unit'?derived:['paid','fare'].includes(id)&&!derived;
        data[id]=Number(el.value);
        find('#'+id+'Value').textContent=format(data[id]);
        el.setAttribute('aria-valuetext',format(data[id]));
      }
      if(derived)data.unit=vehicleProfit(data.paid/100,data.fare);
      data.rate/=100;
      const s=teslaCase(data),ret=s.price/c.close-1;
      find('.substitution').innerHTML=math(substitution(s));
      find('.result').innerHTML=metric(t('模拟目标价','Model price'),money(s.price))+metric(t('股价回报','Price return'),pct(ret),tone(ret))+
        metric(t('15% 回报参考价','15% entry'),money(s.price/1.15))+metric(t('单车年利润','Annual profit per car'),money(s.unit));
      summary.innerHTML='<h4>'+t('模拟每股价值','Simulated value per share')+'</h4>'+
        [[t('成熟业务与净金融资产','Core and net assets'),money(s.core/s.shares)],['Robotaxi',money(s.robotaxi/s.shares)],['Optimus',money(s.optimus/s.shares)],
         [t('支撑收盘价所需车队','Fleet for closing price'),quantity(requiredFleet(c.close,data),t)],
         [t('15% 回报所需车队','Fleet for 15% return'),quantity(requiredFleet(c.close*1.15,data),t)]]
          .map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('');
    }
    function reset(){
      for(const [id] of fields){const el=find('#'+id);el.value=el.defaultValue}
      mode.value='unit';
    }
    mode.onchange=update;
    for(const [id] of fields)find('#'+id).oninput=update;
    find('#reset').onclick=()=>{reset();update()};
    let selected;
    matrix.onclick=event=>{
      const btn=event.target.closest('.fleet-cell');
      if(!btn)return;
      selected=btn;
      reset();
      find('#fleet').value=btn.dataset.fleet;
      find('#unit').value=btn.dataset.unit;
      update();
      find('#fleet').focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    };
    find('.matrix-back').onclick=()=>{
      (selected||matrix.querySelector('.fleet-cell')).focus({preventScroll:true});
      matrix.scrollIntoView({block:'center'});
    };
    update();
  }
  return {html,bind,substitution};
}
