// Closing prices on 2026-12-24, USD. Inputs are in billions of USD and billions of shares.
// Forecast multiples are scenario assumptions, not published targets.
export const coverage = [
  ['NET','Cloudflare',396.92], ['RKLB','Rocket Lab',56.44],
  ['ANT','Anthropic',157.05], ['INTC','Intel',57.07], ['TSLA','Tesla',393.52],
  ['SPCX','SpaceX',155.15], ['AMZN','Amazon',274.21], ['GOOGL','Alphabet A',292.91],
  ['MSFT','Microsoft',466.63], ['NVDA','NVIDIA',141.83], ['AAPL','Apple',345.67],
  ['TSM','TSMC ADR',348.11], ['UNH','UnitedHealth',350.35], ['BRK.B','Berkshire Hathaway B',587.84],
  ['MCD',"McDonald’s",287.03], ['KO','Coca-Cola',94.07]
];
export const models = {
  NET: {
    sales27:4.194, sales28:6.085, sharesNow:0.35839, shares27:0.366,
    low:[5.2,16,0], base:22, high:[6.085,28,0], otherEV:0, debt:0,
    sources:[
      ['Cloudflare IR','https://www.cloudflare.net/news/news-details/2026/Cloudflare-Announces-8-6-Billion-Agreement-with-Leading-AI-Company/default.aspx'],
      ['MarketScreener','https://www.marketscreener.com/quote/stock/CLOUDFLARE-INC-65956823/finances/']
    ]
  },
  RKLB: {
    sales27:1.344, sales28:1.762, sharesNow:0.724, shares27:0.740,
    low:[1.45,12,5], base:18, high:[1.762,25,6.33], otherEV:6.33, debt:0.5,
    sources:[
      ['Rocket Lab 8-K','https://www.sec.gov/Archives/edgar/data/1418819/000095010326019386/dp258758_ex9901.htm'],
      ['Iridium DEF 14A','https://www.sec.gov/Archives/edgar/data/1418819/000175392626001637/g085903_def14am.htm'],
      ['MarketScreener','https://www.marketscreener.com/quote/stock/ROCKET-LAB-CORPORATION-126208072/finances/']
    ]
  }
};
export function calculate([symbol,name,close]) {
  const m=models[symbol];
  if (!m) return {symbol,name,close};
  const {sales27,sales28,sharesNow,shares27,otherEV,debt}=m;
  const flatMultiple=(close*sharesNow+debt-otherEV)/sales27;
  const price=(sales,multiple,other=otherEV)=>(sales*multiple+other-debt)/shares27;
  const base=price(sales28,m.base);
  const flat=price(sales28,flatMultiple);
  return {symbol,name,close,m,price,flatMultiple,base,flat,low:price(...m.low),high:price(...m.high),
    ret:base/close-1, flatRet:flat/close-1, entry:base/1.15,
    hurdle:(close*1.15*shares27+debt-otherEV)/sales28};
}

// Compare the dated close with the three modeled year-end prices.
// The separate constant-multiple scenario does not extend the scale.
export function valuationBand({low, base, high, close}) {
  if (!(low > 0 && low < base && base < high && Number.isFinite(close))) return null;
  const position = (close - low) / (high - low);
  const premium = close / base - 1;
  const side = close < low ? 'below' : close > high ? 'above'
    : close.toFixed(2) === base.toFixed(2) ? 'base' : close < base ? 'bear' : 'bull';
  return {side, premium, position, marker:Math.max(0, Math.min(1, position)), pivot:(base - low) / (high - low)};
}

// Symbols use a bracketed subscript. The same rules are used by the report
// and the interactive calculations, with amounts and shares in matching units.
export function formulaRules(en) {
  const t = (zh, english) => en ? english : zh;
  return {
    parts: [
      'P[2027] = (R[2028, core] × M + EV[Iridium] − D[net]) ÷ N[2027]',
      t('R 是 2028 年原有业务营收，M 是原有业务的远期 EV/营收倍数。两者相乘，加上 Iridium 企业价值，减去集团净债务 D，再除以 2027 年底预计总股数 N。',
        'Multiply 2028 legacy sales by the forward EV/sales multiple. Add Iridium enterprise value, subtract group net debt and divide by projected shares at year-end 2027.')
    ],
    coreMultiple: [
      'M = (P[0] × N[0] + D[net] − EV[Iridium]) ÷ R[2027, core]',
      t('用当时股价 P₀ 乘以估计股数 N₀ 得到集团市值，加上净债务 D，减去 Iridium 企业价值，再除以 2027 年原有业务预计营收 R，得到当时隐含的远期倍数 M。',
        'Add net debt to equity value, remove Iridium enterprise value, then divide by forecast 2027 legacy revenue.')
    ],
    equity: [
      'P[2027] = R[2028] × (P/S)[forward] ÷ N[2027]',
      t('2028 年预计营收 R × 远期市销率 P/S ÷ 2027 年底预计总股数 N。','2028 sales × forward price-to-sales ratio ÷ projected shares at year-end 2027.')
    ],
    group: [
      'P[2027] = R[2028, group] × (P/S)[group] ÷ N[2027]',
      t('合并后 2028 年预计总营收 × 集团远期市销率 ÷ 2027 年底预计总股数。合并营收已包含 Iridium。','2028 combined sales × group forward P/S ÷ projected shares. Combined sales include Iridium.')
    ],
    entry: ['P[buy] = P[target] ÷ (1 + r)', t('参考买入价 = 目标股价 ÷（1 + 目标持有期回报率）。','Entry price = target price ÷ (1 + required holding-period return).')],
    priceReturn: ['r = P[2027] ÷ P[0] − 1', t('持有期股价回报率 = 2027 年底目标价 ÷ 买入价 − 1。','Price return = year-end 2027 price ÷ entry price − 1.')],
    dilution: ['g[P] = (1 + g[市值]) ÷ (1 + g[股数]) − 1', '每股价格增幅 =（1 + 市值增幅）÷（1 + 股数增幅）− 1。'],
    ps: ['P = R × (P/S) ÷ N', 'R 为同期营业收入，P/S 为市销率，N 为总股数。'],
    constantPS: ['P[不变倍数] = P[期末] × (P/S)[期初] ÷ (P/S)[期末]', '保持期末每股营收不变，把期末市销率换回期初市销率。'],
    expected: ['E(V) = ∑ᵢ pᵢ × Vᵢ', '将各情景的概率 pᵢ 与对应市值 Vᵢ 相乘，再把各项相加。'],
    forwardPS: ['(P/S)[forward] = V[equity, 2027] ÷ R[2028, group]', '集团远期市销率 = 2027 年底预计股权市值 ÷ 2028 年预计合并营收。']
  };
}
