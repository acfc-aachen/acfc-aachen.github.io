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
