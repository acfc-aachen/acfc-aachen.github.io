// Financial amounts and share counts in billions. GW × annual dollars per watt = $B.
export const spacexCases = [
  {gw:8.5, billed:.60, rate:30, apps:20, overhead:40, aiMultiple:15, connectivity:35, margin:.36, linkMultiple:23, space:7, salesMultiple:5, debt:115, shares:13.8, life:5},
  {gw:11.5, billed:.65, rate:32, apps:30, overhead:52, aiMultiple:20, connectivity:43.412, margin:.42, linkMultiple:30, space:9, salesMultiple:8, debt:140, shares:13.5, life:5},
  {gw:15, billed:.70, rate:35, apps:40, overhead:65, aiMultiple:23, connectivity:52, margin:.46, linkMultiple:35, space:12, salesMultiple:12, debt:180, shares:13.5, life:5}
];
export const spacexModel={method:'spacex',tax:.18,capital:36,direct:5,eps27:3.983,eps28:9.613};
export function spacexCase(inputs={}) {
  const x={...spacexCases[1],...inputs};
  const {tax,capital,direct}=spacexModel;
  const cloud=x.gw*x.billed*x.rate;
  const revenue=cloud+x.apps+x.connectivity+x.space;
  const costPerGW=capital/x.life+direct;
  const ebit=cloud+x.apps-x.gw*costPerGW-x.overhead;
  const aiEV=ebit*(1-tax)*x.aiMultiple;
  const linkEV=x.connectivity*x.margin*(1-tax)*x.linkMultiple;
  const spaceEV=x.space*x.salesMultiple;
  const price=(spaceEV+linkEV+aiEV-x.debt)/x.shares;
  return {...x,cloud,revenue,costPerGW,ebit,aiEV,linkEV,spaceEV,price};
}
// One variable at a time, holding financing fixed as in sections 43–44.
export function spacexRequired(target) {
  const x=spacexCase();
  const afterTax=(target*x.shares+x.debt-x.linkEV-x.spaceEV)/(1-spacexModel.tax);
  const ebit=afterTax/x.aiMultiple;
  const contribution=ebit+x.overhead-x.apps;
  const cloud=contribution+x.gw*x.costPerGW;
  return {ebit,rate:cloud/(x.gw*x.billed),billed:cloud/(x.gw*x.rate),
    gw:contribution/(x.rate*x.billed-x.costPerGW),aiMultiple:afterTax/x.ebit};
}
export function calculateSpacex([symbol,name,close]) {
  const m=spacexModel,scenarios=spacexCases.map(spacexCase);
  const [low,base,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/m.eps27, flat=flatMultiple*m.eps28;
  return {symbol,name,close,m,scenarios,low,base,high,flatMultiple,flat,ret:base/close-1,
    flatRet:flat/close-1,entry:base/1.15,hurdle:spacexRequired(close*1.15).rate};
}
