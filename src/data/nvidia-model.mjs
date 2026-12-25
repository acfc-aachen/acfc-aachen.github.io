// USD billions and billions of shares. FY29 approximates the year after Dec 2027.
export const nvCases = [
  {revenue:430, margin:.60, opex:55, tax:.17, shares:23.8, pe:10},
  {revenue:700, margin:.69, opex:65, tax:.17, shares:23, pe:13},
  {revenue:920, margin:.73, opex:72, tax:.17, shares:22.8, pe:17}
];
const [bear,base,bull]=nvCases;
export function nvCase({revenue,margin,opex,tax,shares,pe}) {
  const net=(revenue*margin-opex)*(1-tax);
  const eps=net/shares;
  return {revenue,margin,opex,tax,shares,pe,net,eps,price:eps*pe};
}
export const nvModel={
  method:'nvda',sales27:640,sales28:base.revenue,dividend:1,
  low:[bear.revenue,bear.pe],base:base.pe,high:[bull.revenue,bull.pe]
};
export function calculateNv([symbol,name,close]) {
  const m=nvModel;
  const eps28=nvCase({...base,revenue:m.sales27,margin:.71,opex:54,shares:23.6}).eps;
  const scenarios=nvCases.map(nvCase);
  const [low,mid,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/eps28;
  const flat=flatMultiple*scenarios[1].eps;
  const price=(revenue,pe)=>nvCase({...base,revenue,pe}).price;
  const requiredMultiple=target=>target/scenarios[1].eps;
  const requiredRevenue=(target,pe=m.base)=>(target*base.shares/(pe*(1-base.tax))+base.opex)/base.margin;
  return {symbol,name,close,m,scenarios,low,base:mid,high,flatMultiple,flat,price,requiredRevenue,requiredMultiple,
    ret:mid/close-1,flatRet:flat/close-1,entry:mid/1.15,hurdle:requiredMultiple(close*1.15),
    totalRet:(mid+m.dividend)/close-1,totalEntry:(mid+m.dividend)/1.15};
}
