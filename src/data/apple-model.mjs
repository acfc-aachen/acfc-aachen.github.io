// USD billions and billions of shares. FY28 contains an additional week in Q1.
// Quarter shares are model assumptions, not management guidance.
export const appleCalendar=(fy,next,q1,nextQ1)=>fy*(1-q1)+next*nextQ1;
const cents=x=>Math.round(x*100)/100;
export const appleFY27={hardware:387,services:135,hm:.365,sm:.74,opex:85,shares:14.48};
export const appleCases=[
  {hardware:390,services:143,hm:.36,sm:.72,opex:89.5,shares:14.35,growth:.05,pe:25},
  {hardware:414,services:150,hm:.375,sm:.74,opex:91.8,shares:14.25,growth:.08,pe:30},
  {hardware:439,services:159,hm:.395,sm:.755,opex:94,shares:14.15,growth:.10,pe:35}
];
export function appleFiscal(s){
  const sales=s.hardware+s.services,gross=s.hardware*s.hm+s.services*s.sm;
  const ebit=gross-s.opex,net=(ebit+1)*.83;
  return {...s,sales,gross,ebit,net,eps:net/s.shares};
}
export function appleCase(s){
  const fy=appleFiscal(s);
  const next=fy.eps*(1+s.growth);
  const cy=appleCalendar(fy.eps,next,.325,.31);
  // Match the research note: display and price to the cent only after calendar conversion.
  return {...fy,next,cy,price:cents(cents(cy)*s.pe)};
}
const scenarios=appleCases.map(appleCase);
const [bear,base,bull]=scenarios;
export const appleModel={
  method:'apple',sales27:appleFiscal(appleFY27).sales,sales28:base.sales,
  dividend:1.08,low:[bear.sales,bear.pe],base:base.pe,high:[bull.sales,bull.pe],
  consensusEPS27:appleCalendar(9.434,10.60,.31,.325),
  consensusEPS28:appleCalendar(10.60,11.84,.325,.31)
};

export function calculateApple([symbol,name,close]){
  const m=appleModel;
  const flatMultiple=close/m.consensusEPS27,flat=flatMultiple*m.consensusEPS28;
  // Reverse sales vary only hardware revenue. Keep other assumptions fixed.
  const k=.675+.31*(1+base.growth);
  const slope=base.hm*.83/base.shares*k;
  const price=(sales,pe)=>cents(appleCase({...base,hardware:sales-base.services}).cy)*pe;
  const requiredMultiple=p=>p/cents(base.cy);
  const requiredRevenue=p=>base.sales+(p/base.pe-base.cy)/slope;
  return {symbol,name,close,m,scenarios,price,requiredRevenue,requiredMultiple,
    low:bear.price,base:base.price,high:bull.price,flat,flatMultiple,
    ret:base.price/close-1,flatRet:flat/close-1,entry:base.price/1.15,
    hurdle:requiredMultiple(close*1.15),totalRet:(base.price+m.dividend)/close-1,
    totalEntry:(base.price+m.dividend)/1.15};
}

// Equity cash flow per share, valued at the end of 2026.
export function appleDCF(r,g,perpetual=.035,first=9.50){
  if(r<=perpetual) throw new RangeError('Discount rate must exceed terminal growth');
  let pv=0;
  for(let i=1;i<=10;i++) pv+=first*(1+g)**(i-1)/(1+r)**i;
  return pv+first*(1+g)**9*(1+perpetual)/(r-perpetual)/(1+r)**10;
}
export function impliedAppleGrowth(p,r){
  let lo=-.5,hi=.6;
  for(let i=0;i<60;i++){
    const g=(lo+hi)/2;
    if(appleDCF(r,g)>p)hi=g;
    else lo=g;
  }
  return (lo+hi)/2;
}

export function appleRules(t){
  return {
    appleShare:['Contributionᵢ = ΔRᵢ ÷ ΔR[total]',t('一项业务或一个地区的收入增量除以全公司同期收入增量。','Divide incremental segment or regional sales by the company’s total increase.')],
    appleASP:['R = V × ASP   ·   g[ASP] = (1 + g[R]) ÷ (1 + g[V]) − 1',t('用营收增速和出货量增速估算平均售价及机型组合的变化。','Infer changes in price and mix from sales and shipment growth.')],
    appleMix:['ΔR = V × w × (P[new] − P[old])',t('总销量乘以高端机型替代比例 w，再乘以每部价差。','Multiply volume by the share switching models and the price difference.')],
    appleGP:['GP = R × GM',t('销售收入乘以毛利率，得到毛利润。','Revenue times gross margin gives gross profit.')],
    appleCost:['ΔR = ΔCost ÷ GM',t('新增费用除以增量毛利率，估计覆盖成本所需的新增营收。','Divide incremental costs by incremental gross margin to estimate required sales.')],
    appleEBIT:['EBIT = GP − OPEX',t('毛利润扣除研发、销售及管理费用。','Deduct research, selling and administrative expenses from gross profit.')],
    appleEPS:['EPS = NI ÷ N',t('净利润除以平均稀释股数。','Divide net income by average diluted shares.')],
    appleImpact:['ΔP ≈ ΔR × m × (1 − t) ÷ N × PE',t('收入变化乘增量营业利润率，扣税后分摊至每股，再乘以市盈率。','Apply the incremental operating margin, tax, diluted shares and P/E to the revenue change.')],
    appleSub:['R[AI] = N[paid] × ΔARPU[month] × 12',t('只计因 AI 新增的月付金额，按付费人数换算全年。','Annualize only incremental monthly AI spending per paying user.')],
    appleCash:['FCF[economic] ≈ CFO − CapEx − SBC',t('用股权激励近似其现金等价成本，单独衡量股东现金流。','Treat stock compensation as a cash-equivalent cost for a separate cash flow check.')],
    appleRep:['N[repurchased] = Budget ÷ P   ·   ΔN = N[issued] − N[repurchased]',t('用回购预算除以平均股价，再考虑新增发行。','Divide the buyback budget by the average price and account for issuance.')],
    applePer:['g[EPS] = (1 + g[NI]) ÷ (1 + g[N]) − 1',t('净利润增长和稀释股数变动共同决定每股盈利的增长。','Combine net income growth with the change in diluted shares.')],
    appleNet:['Cash[net/share] = (Cash + Securities − Debt) ÷ N[end]',t('净现金除以期末流通股数。','Divide net cash by shares outstanding at period end.')],
    appleHardware:['H = R[total] − S',t('总营收扣除服务营收，得到硬件营收。','Subtract services revenue from total revenue to obtain hardware sales.')],
    appleSplit:['GP = H × m[H] + S × m[S]',t('硬件收入 H 和服务收入 S 分别乘以各自的毛利率，再相加。','Apply separate gross margins to hardware H and services S and add the two.')],
    appleCalendar:['EPS[CY] ≈ EPS[FY] × (1 − w₁) + EPS[FY+1] × w₂',t('剔除本财年第一季，加入下一财年第一季。w 为该季占全年盈利的估计比例。','Replace the first fiscal quarter with the next fiscal year’s holiday quarter using estimated earnings weights.')],
    appleTarget:['P[2027] = EPS[CY2028] × PE[forward]',t('2028 自然年每股盈利保留两位小数，再乘以 2027 年底的远期市盈率。','Round calendar 2028 earnings to cents before applying the year-end 2027 forward multiple.')],
    appleDCF:['V₀ = Σᵢ₌₁¹⁰ F₁(1+g)ⁱ⁻¹ ÷ (1+r)ⁱ + F₁(1+g)⁹(1+g∞) ÷ ((r−g∞)(1+r)¹⁰)',t('F₁ 是首年每股股东现金流，g 是显性期增长率，r 为必要回报率，g∞ 为永续增速。','F₁ is first-year FCFE per share, g is explicit growth, r is required return and g∞ is perpetual growth.')],
    appleReverse:['m[H] = (EPS[FY] × N ÷ (1 − t) − I + OPEX − S × m[S]) ÷ H',t('从所需财年 EPS 反推税前利润，扣除营业外净收益 I 和服务毛利，加回费用，再除以硬件营收。','Solve for required hardware margin from fiscal EPS, shares, tax, other income I, costs and service gross profit.')],
    appleDelta:['ΔP = ΔEBIT × (1 − t) ÷ N × PE × k',t('k 是财年到自然年的换算系数。固定其他假设，逐项衡量营业利润变化。','Convert the after-tax change in fiscal operating profit to calendar-year value with factor k, holding other inputs fixed.')]
  };
}
