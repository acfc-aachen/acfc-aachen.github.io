// Closing prices on 2026-12-23, USD. Inputs are in billions of USD and billions of shares.
// Forecast multiples are scenario assumptions, not published targets.
export const coverage = [
  ['NET','Cloudflare',395.37], ['RKLB','Rocket Lab',57.40],
  ['ANT','Anthropic',152.91], ['INTC','Intel',58], ['TSLA','Tesla',394.02],
  ['SPCX','SpaceX',154.91], ['AMZN','Amazon',273.24], ['GOOGL','Alphabet A',289.42],
  ['MSFT','Microsoft',460.21], ['NVDA','NVIDIA',140.81], ['AAPL','Apple',342.43],
  ['TSM','TSMC ADR',349.85], ['UNH','UnitedHealth',346.31], ['BRK.B','Berkshire Hathaway B',585.42],
  ['MCD',"McDonald’s",284.84], ['KO','Coca-Cola',93.59]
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
