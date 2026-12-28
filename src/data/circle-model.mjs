// FY2027, USD billions, billions of diluted shares and decimal rates.
export const circleModel = {
  method:'circle', eps26:1.36, eps27:1.23,
  balance:80, yieldRate:.0375, retention:.38, other:.15,
  costs:1, interest:.05, tax:.20, shares:.275, multiple:15
};
export const circleQuote = ['CRCL','Circle Internet Group',47.91];

export function circleCase(overrides={}) {
  const x={...circleModel,...overrides};
  const reserve=x.balance*x.yieldRate*x.retention;
  const pretax=reserve+x.other-x.costs+x.interest;
  const net=pretax-Math.max(0,pretax)*x.tax;
  const eps=net/x.shares;
  // A non-positive EPS cannot support a P/E valuation.
  const equity=eps>0?net*x.multiple:null;
  return {...x,reserve,pretax,net,eps,equity,price:equity===null?null:equity/x.shares};
}

export function circleRequired(price,overrides={}) {
  const x={...circleModel,...overrides};
  const earnings=price*x.shares/x.multiple;
  return Math.max(0,(earnings/(1-x.tax)+x.costs-x.other-x.interest)/(x.yieldRate*x.retention));
}

export function calculateCircle([symbol,name,close]) {
  const m=circleModel;
  const scenarios=[circleCase({multiple:12}),circleCase(),circleCase({balance:90,multiple:20})];
  const [low,base,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/m.eps26, flat=flatMultiple*m.eps27;
  const price=(balance=m.balance,multiple=m.multiple)=>circleCase({balance,multiple}).price;
  return {symbol,name,close,m,scenarios,low,base,high,flat,flatMultiple,price,
    ret:base/close-1,flatRet:flat/close-1,entry:base/1.15,hurdle:close*1.15/scenarios[1].eps};
}
