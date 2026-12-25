// Values in USD billions, shares in billions, vehicle and robot counts in millions.
// Each established segment is [2028 revenue, operating margin, NOPAT multiple].
export const teslaCases = [
  {segments:[[70,.04,14],[11,.12,18],[19,.04,15],[2.5,.4,25]],
   cash:20,shares:3.55,fleet:.2,unit:5000,multiple:16,robots:0,robotMargin:0},
  {segments:[[84,.08,20],[15,.18,25],[22.5,.07,20],[4.32,.55,35]],
   cash:30,shares:3.6,fleet:2,unit:14880,multiple:25,robots:1,robotMargin:.2},
  {segments:[[103.5,.11,25],[21,.22,30],[26,.1,25],[7.2,.65,40]],
   cash:35,shares:3.8,fleet:5,unit:20000,multiple:30,robots:3,robotMargin:.25}
];
export const teslaModel={method:'tesla',eps27:1.454,eps28:2.095};
export const fleetSizes=[1,2,3,5,8];
export const annualProfits=[5000,8000,10000,14880,20000,25000];
const ramp=[0,.01,.03,.07,.15,.28,.47,.70,1];
const capital=30000;
const afterTax=.8;
export function vehicleProfit(paid,fare) {
  const ebit=60000*(paid*fare-.35)-9000-capital/5;
  return ebit>0?ebit*afterTax:ebit;
}
export function teslaCase(overrides={}) {
  const {segments,cash,shares,fleet,unit,multiple,robots,robotMargin,rate=.12}={...teslaCases[1],...overrides};
  const parts=segments.map(([revenue,margin,m])=>revenue*margin*afterTax*m);
  const core=parts.reduce((sum,v)=>sum+v,cash);
  // Depreciation covers replacement. Only net additions require growth capex.
  const flows=ramp.slice(1).map((end,i)=>{
    const start=ramp[i];
    return fleet*((start+end)/2*unit-(end-start)*capital)/1000-(i<5?3:0);
  });
  const pv=flows.reduce((sum,f,i)=>sum+f/(1+rate)**(i+1),0);
  const terminal=fleet*Math.max(unit,0)*multiple/1000/(1+rate)**8;
  const robotaxi=pv+terminal;
  const botInvestment=ramp.slice(1,6).reduce((sum,_,i)=>sum+2/1.14**(i+1),0);
  const optimus=robots*30*robotMargin*afterTax*30/1.14**8-botInvestment;
  const price=(core+robotaxi+optimus)/shares;
  return {parts,core,shares,flows,pv,terminal,robotaxi,optimus,price,unit,fleet};
}
// For fixed unit economics, value is affine in final fleet size, including the
// platform investment even at zero fleet. Return null if expansion cannot help.
export function requiredFleet(target,params={}) {
  const initial=teslaCase({...params,fleet:0}).price;
  const slope=teslaCase({...params,fleet:1}).price-initial;
  return target<=initial?0:slope>0?(target-initial)/slope:null;
}
export function calculateTesla([symbol,name,close]){
  const m=teslaModel,scenarios=teslaCases.map(x=>teslaCase(x));
  const [low,base,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/m.eps27,flat=flatMultiple*m.eps28;
  return {symbol,name,close,m,scenarios,low,base,high,flatMultiple,flat,ret:base/close-1,
    flatRet:flat/close-1,entry:base/1.15,hurdle:requiredFleet(close*1.15)};
}
