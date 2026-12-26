// USD billions and billions of shares. Cash flows are discounted to year-end 2027.
export const anthropicModel = {
  method:'anthropic', tax:.20, sales27:132.8, consensus27:133.588, consensus28:251.232, sharesNow:13.68
};
export const anthropicCases = [
  {revenue:165, growth:[.30,.22,.15], margins:[-.03,.05,.12], margin:.17, capital:1.6, multiple:21, cash:35, shares:18.6, wacc:.11},
  {revenue:230.208, growth:[.45,.32,.22], margins:[.08,.15,.21], margin:.25, capital:2, multiple:28, cash:65, shares:18, wacc:.11},
  {revenue:300, growth:[.50,.38,.28], margins:[.16,.22,.28], margin:.32, capital:2.5, multiple:32, cash:90, shares:17.8, wacc:.11}
];

export function anthropicCase(inputs={}) {
  const x={...anthropicCases[1],...inputs};
  const sales=[x.revenue];
  for(const g of x.growth) sales.push(sales.at(-1)*(1+g));
  const nopat=[...x.margins,x.margin].map((m,i)=>sales[i]*m*(m>0?1-anthropicModel.tax:1));
  const reinvestment=sales.map((s,i)=>(s-(sales[i-1]??anthropicModel.sales27))/x.capital);
  const fcff=nopat.map((profit,i)=>profit-reinvestment[i]);
  const pv=fcff.reduce((sum,f,i)=>sum+f/(1+x.wacc)**(i+1),0);
  const terminal=nopat[3]*x.multiple/(1+x.wacc)**4;
  const ev=pv+terminal;
  return {...x,sales,nopat,fcff,pv,terminal,ev,price:(ev+x.cash)/x.shares};
}

// Invert one driver at a time. Changing the final margin also changes 2031 FCFF.
export function anthropicRequired(target) {
  const x=anthropicCase(), ev=target*x.shares-x.cash;
  const discount=(1+x.wacc)**4;
  const fixed=anthropicModel.sales27/x.capital/(1+x.wacc);
  return {
    revenue:x.revenue*(ev-fixed)/(x.ev-fixed),
    margin:((ev-x.pv)*discount+x.nopat[3])/((1+x.multiple)*x.sales[3]*(1-anthropicModel.tax)),
    multiple:(ev-x.pv)*discount/x.nopat[3],
    evSales:ev/x.revenue
  };
}

export function anthropicDCF(g=.15,wacc=.11) {
  const ratio=(1+g)/(1+wacc);
  let multiple=0;
  for(let i=1;i<=10;i++) multiple+=(1-g/.30)*ratio**i;
  multiple+=ratio**10*1.04*(1-.04/.20)/(wacc-.04);
  return anthropicCase({multiple,wacc});
}

export function calculateAnthropic([symbol,name,close]) {
  const m=anthropicModel, scenarios=anthropicCases.map(anthropicCase);
  const [low,base,high]=scenarios.map(x=>x.price);
  const flatMultiple=close*m.sharesNow/m.consensus27, flat=close*m.consensus28/m.consensus27;
  return {symbol,name,close,m,scenarios,low,base,high,flatMultiple,flat,ret:base/close-1,
    flatRet:flat/close-1,entry:base/1.15,hurdle:anthropicRequired(close*1.15).margin};
}
