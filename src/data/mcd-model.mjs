// Amounts in USD billions, share counts in billions. S is customer spending
// across the system. McDonald’s records only fees and rent on the franchised part.
const common={otherSales:.8, otherProfit:.36, tax:.22};
export function restaurantEconomics(inputs) {
  const s={...common,...inputs};
  const franchiseSales=s.system-s.direct;
  const fees=franchiseSales*s.take;
  const revenue=fees+s.direct+s.otherSales;
  const ebit=fees*s.franchiseMargin+s.direct*s.directMargin+s.otherProfit-s.system*s.admin;
  const eps=(ebit-s.interest)*(1-s.tax)/s.shares;
  return {...s,franchiseSales,fees,revenue,ebit,margin:ebit/revenue,eps,price:eps*s.pe};
}
export const year27=restaurantEconomics({
  system:154,direct:8.5,take:.126,franchiseMargin:.84,directMargin:.15,admin:.0215,
  interest:1.68,shares:.702,pe:21.5
});
const scenarios=[
  {system:154,take:.124,franchiseMargin:.83,directMargin:.135,admin:.022,interest:1.75,shares:.705,pe:18.5},
  {system:161.5,take:.126,franchiseMargin:.84,directMargin:.15,admin:.021,interest:1.70,shares:.695,pe:21.5},
  {system:168,take:.128,franchiseMargin:.85,directMargin:.165,admin:.020,interest:1.65,shares:.690,pe:24}
].map(s=>restaurantEconomics({...s,direct:6.7}));
const [bear,base,bull]=scenarios;
export const mcdModel={
  method:'franchise', scenarios, dividend:1.93*4, consensusEPS27:13.63,consensusEPS28:14.49,
  // Dashboard revenue inputs for this method are systemwide sales.
  sales27:year27.system,sales28:base.system,base:base.pe,
  low:[bear.system,bear.pe,bear],high:[bull.system,bull.pe,bull]
};
export function calculateMcd([symbol,name,close]) {
  const m=mcdModel;
  const price=(system,pe,s=base)=>restaurantEconomics({...s,system,pe}).price;
  const requiredMultiple=target=>target/base.eps;
  const requiredRevenue=target=>{
    const profit=target*base.shares/(base.pe*(1-base.tax))+base.interest;
    const contribution=base.take*base.franchiseMargin;
    return (profit-base.otherProfit+base.direct*(contribution-base.directMargin))/(contribution-base.admin);
  };
  const flatMultiple=close/m.consensusEPS27;
  const flat=flatMultiple*m.consensusEPS28;
  // Rank on price only. Dividend-inclusive results are shown separately.
  return {symbol,name,close,m,price,requiredRevenue,requiredMultiple,flatMultiple,flat,
    low:bear.price,base:base.price,high:bull.price,ret:base.price/close-1,flatRet:flat/close-1,
    entry:base.price/1.15,hurdle:requiredMultiple(close*1.15),
    totalRet:(base.price+m.dividend)/close-1, totalEntry:(base.price+m.dividend)/1.15};
}
