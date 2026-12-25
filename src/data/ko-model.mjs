// December 2026 snapshot. Revenue in $B. EPS and dividends in USD per share.
const sales27=50.443*(1+.05-.08-.005);
const eps27=3.35*(1+.075-.02-.005);
export const koModel={
  method:'normalizedEPS',sales27,sales28:sales27*1.05,eps27,
  eps28:+(eps27*1.07).toFixed(2),dividend:2.20,
  low:[49,20,3.45],base:23,high:[53.5,27,4],
  consensusEPS27:3.509,consensusEPS28:3.78,fcf28:14.282,shares28:4.313
};

export function calculateKo([symbol,name,close]){
  const m=koModel;
  // Scenario EPS is supplied directly. Revenue sensitivity holds net margin and shares fixed.
  const price=(sales,pe,eps=m.eps28*sales/m.sales28)=>eps*pe;
  const requiredMultiple=p=>p/m.eps28;
  const requiredRevenue=p=>p*m.sales28/(m.base*m.eps28);
  const base=m.eps28*m.base,flatMultiple=close/m.consensusEPS27,flat=flatMultiple*m.consensusEPS28;
  return {symbol,name,close,m,price,requiredRevenue,requiredMultiple,flatMultiple,base,flat,
    low:price(...m.low),high:price(...m.high),ret:base/close-1,flatRet:flat/close-1,
    entry:base/1.15,hurdle:requiredMultiple(close*1.15),
    totalRet:(base+m.dividend)/close-1,totalEntry:(base+m.dividend)/1.15};
}

// Per-share operating cash flow after capex approximates FCFE with zero net borrowing.
export function koDCF(r,g){
  if (r<=g) throw new RangeError('Discount rate must exceed terminal growth');
  const first=koModel.fcf28/koModel.shares28;
  let pv=0;
  for(let i=0;i<5;i++) pv+=first*1.07**i/(1+r)**(i+1);
  return pv+first*1.07**4*(1+g)/(r-g)/(1+r)**5;
}

export function koRules(t){
  return {
    koPrice:['P[2027] = EPS[2028] × PE[forward]',t('用 2028 年正常化每股收益乘以 2027 年底的远期市盈率。','Multiply normalized 2028 earnings per share by the forward P/E at the end of 2027.')],
    koTax:['ΔNI ÷ NI = (1 − t[new]) ÷ (1 − t[old]) − 1',t('税前利润不变时，比较两种税率下的税后利润。','Compare after-tax income at unchanged pretax profit.')],
    koPer:['X[per share] = X ÷ N',t('总额除以稀释后股数，金额和股数使用同一数量级。','Divide the amount by diluted shares using matching units.')],
    koGrowth:['g[EBIT] = (R₁ × m₁) ÷ (R₀ × m₀) − 1',t('两期营收分别乘营业利润率，再计算营业利润增幅。','Apply margins to sales in each period and compare operating profits.')],
    koBridge:['X[t+1] ≈ X[t] × (1 + g[core] + Δ[FX] + Δ[M&A])',t('X 代表营收或 EPS。将经营增长、汇率和交易影响按百分点加总。','Add operating growth, FX and deal effects in percentage points for sales or EPS.')],
    koRerate:['P₁ ÷ P₀ = (EPS₁ ÷ EPS₀) × (PE₁ ÷ PE₀)',t('股价变化由每股盈利变化和估值倍数变化共同决定。','Compound the changes in earnings and valuation multiples.')],
    koMean:['PE[mean] = Σ PEᵢ ÷ n',t('取五个年末远期市盈率的算术平均。','Arithmetic mean of five year-end forward multiples.')],
    koDCF:['V[2027] = Σₜ₌₁⁵ Fₜ ÷ (1+r)ᵗ + F₅ × (1+g) ÷ ((r−g) × (1+r)⁵)',t('F₁ 至 F₅ 是 2028 至 2032 年每股现金流。按必要回报率 r 折现，永续增长率 g 必须低于 r。','Discount per-share cash flows for 2028–32 and the terminal value at r. Perpetual growth g must be below r.')],
    koIncome:['P[buy] = DPS[annual] ÷ Y[target]',t('每股全年股息除以目标股息率。','Divide annual dividends per share by the required yield.')],
    koFive:['P[2031] = EPS[2027] × (1+g)⁵ × PE[2031]',t('将五年增长后的 2032 年 EPS 乘以退出时的远期市盈率。','Apply the exit forward multiple to 2032 earnings after five years of growth.')],
    koAnnual:['CAGR = ((P[2031] + Σ DPS) ÷ P₀)^(1/5) − 1',t('股息以现金持有至期末，按五年折算年化回报。','Annualize terminal wealth including dividends held as cash.')],
  };
}
