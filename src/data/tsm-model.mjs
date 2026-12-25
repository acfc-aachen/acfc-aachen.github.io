// TWD trillions for revenue and net income, billions of ordinary shares.
// All multiples here refer to 2330, before the ADR premium.
const ratio=5, fx=33, quarterly=9;
export const tsmModel={
  method:'adr', sales27:7.20, sales28:8.70, margin:.56, income:.15, shares:25.94,
  tax:.17, ratio, fx, quarterly, dividend:quarterly*4*ratio/fx, premium:.05,
  spot:33.043, localClose:2120, consensus27:149.30, consensus28:190.50,
  low:[7.3,12.5,.48,.10,34,0], base:16, high:[10.1,19,.60,.19,32,.08]
};
export function tsmCase(revenue,pe,margin=tsmModel.margin,income=tsmModel.income,
                        fx=tsmModel.fx,premium=tsmModel.premium) {
  const {shares,ratio,tax}=tsmModel;
  const net=(revenue*margin+income)*(1-tax);
  const eps=net*1000/shares, adr=eps*ratio/fx;
  return {revenue,pe,margin,income,fx,premium,net,eps,adr,local:eps*pe,price:adr*pe*(1+premium)};
}
export function calculateTsm([symbol,name,close]){
  const m=tsmModel;
  const price=(...inputs)=>tsmCase(...inputs).price;
  const scenarios=[tsmCase(...m.low),tsmCase(m.sales28,m.base),tsmCase(...m.high)];
  const base=scenarios[1].price;
  const parity=m.localClose*m.ratio/m.spot, currentPremium=close/parity-1;
  const requiredMultiple=p=>p/price(m.sales28,1);
  const requiredEPS=p=>p*m.fx/(m.ratio*m.base*(1+m.premium));
  const requiredRevenue=p=>(requiredEPS(p)*m.shares/1000/(1-m.tax)-m.income)/m.margin;
  const flatMultiple=m.localClose/m.consensus27;
  const flat=close*m.consensus28/m.consensus27;
  return {symbol,name,close,m,price,scenarios,parity,currentPremium,requiredMultiple,requiredEPS,requiredRevenue,
    flatMultiple,flat,base,low:scenarios[0].price,high:scenarios[2].price,
    ret:base/close-1,flatRet:flat/close-1,entry:base/1.15,hurdle:requiredMultiple(close*1.15),
    totalRet:(base+m.dividend)/close-1,totalEntry:(base+m.dividend)/1.15};
}
export function tsmSubstitution(s){
  const n=x=>(x*10000).toLocaleString('en-US',{maximumFractionDigits:2});
  const premium=+(1+s.premium).toFixed(4);
  return 'P₂₀₂₇ = (('+n(s.revenue)+' × '+ +(s.margin*100).toFixed(2)+'% + '+n(s.income)+
    ') × 83% ÷ 259.4) × 5 ÷ '+s.fx+' × '+s.pe+' × '+premium+' ≈ $'+s.price.toFixed(2);
}
