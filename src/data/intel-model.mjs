// Financial amounts and share counts in billions. Only external foundry sales consolidate.
export const intelCases = [
  {client:28, clientMargin:.25, dc:37, dcMargin:.35, external:3, foundry:-6.5,
    otherSales:3, otherProfit:.5, hq:4, shares:5.6, multiple:16},
  {client:30.5, clientMargin:.27, dc:43.5, dcMargin:.39, external:5, foundry:-4.3,
    otherSales:3, otherProfit:.6, hq:4.2, shares:5.55, multiple:20},
  {client:32.5, clientMargin:.30, dc:51, dcMargin:.40, external:7.5, foundry:-1.2,
    otherSales:3.5, otherProfit:.7, hq:4.5, shares:5.55, multiple:24}
];
export const intelModel={method:'intel',tax:.17,nci:1.1,eps27:1.77,eps28:2.95};
export function intelCase(inputs={}) {
  const x={...intelCases[1],...inputs};
  const revenue=x.client+x.dc+x.external+x.otherSales;
  const ebit=x.client*x.clientMargin+x.dc*x.dcMargin+x.foundry+x.otherProfit-x.hq;
  const income=ebit*(1-intelModel.tax)-intelModel.nci;
  const eps=income/x.shares;
  return {...x,revenue,ebit,income,eps,price:eps*x.multiple};
}
export function intelRequired(target,inputs={}) {
  const x=intelCase(inputs);
  const eps=target/x.multiple;
  const ebit=(eps*x.shares+intelModel.nci)/(1-intelModel.tax);
  const delta=ebit-x.ebit;
  return {eps,ebit,foundry:x.foundry+delta,dc:x.dc+delta/x.dcMargin,multiple:target/x.eps};
}
export function calculateIntel([symbol,name,close]) {
  const m=intelModel,scenarios=intelCases.map(intelCase);
  const [low,base,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/m.eps27, flat=flatMultiple*m.eps28;
  return {symbol,name,close,m,scenarios,low,base,high,flatMultiple,flat,ret:base/close-1,
    flatRet:flat/close-1,entry:base/1.15,hurdle:intelRequired(close*1.15).multiple};
}
