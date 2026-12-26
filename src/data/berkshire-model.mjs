// USD billions and billions of equivalent Class B shares. Start at Sep 30, 2026.
export const berkshireModel={method:'berkshire',sales27:420,sales28:436};
const openingShares=2.12835, openingBook=761.368;
const financialAssets=727.392-178.5-20.4-15-30;
const portfolio=359.54, netOfTax=.79;
const base={
  portfolioReturn:.07, retainedCash:45, buybacks:12, buyPrice:540,
  float:185, advantage:.035, discount:.09, growth:.025,
  underwriting:5.2, insurancePE:12, rail:6.8, railPE:19,
  energy:4.9, energyPE:16, industrial:17, industrialPE:17
};
export const berkshireCases=[
  {portfolioReturn:-.20,retainedCash:30,buybacks:20,buyPrice:480,
    float:178,advantage:.03,discount:.10,growth:.01,
    underwriting:3,insurancePE:10,rail:5.8,railPE:16,energy:4,energyPE:13,industrial:14.5,industrialPE:14},
  base,
  {portfolioReturn:.20,retainedCash:53,buybacks:5,buyPrice:560,
    float:192,advantage:.04,discount:.085,growth:.03,
    underwriting:7,insurancePE:14,rail:7.5,railPE:22,energy:5.5,energyPE:19,industrial:19,industrialPE:20}
];

export function berkshireCase(inputs={}){
  const x={...base,...inputs};
  const shares=openingShares-x.buybacks/x.buyPrice;
  const gain=(1.97+portfolio*x.portfolioReturn)*netOfTax;
  const net=financialAssets+x.retainedCash+gain-x.buybacks;
  const funding=x.float*x.advantage/(x.discount-x.growth);
  const operations=x.underwriting*x.insurancePE+x.rail*x.railPE+
    x.energy*x.energyPE+x.industrial*x.industrialPE;
  const equity=net+funding+operations-5;
  return {shares,gain,net,funding,operations,equity,price:equity/shares};
}

// Net investment consumes cash but remains in book equity.
const central=berkshireCase();
const book=(openingBook+60+central.gain-base.buybacks)/central.shares;
export function berkshireRequired(target){
  const gap=target*central.shares-central.equity;
  return {industrialPE:base.industrialPE+gap/base.industrial,
    operatingPE:(central.operations+gap)/(base.underwriting+base.rail+base.energy+base.industrial),
    portfolioReturn:base.portfolioReturn+gap/(portfolio*netOfTax),pb:target/book};
}

export function calculateBerkshire([symbol,name,close]){
  const scenarios=berkshireCases.map(berkshireCase);
  const [low,mid,high]=scenarios.map(x=>x.price);
  const flatMultiple=close/(openingBook/openingShares),flat=flatMultiple*book;
  return {symbol,name,close,m:berkshireModel,scenarios,low,base:mid,high,flatMultiple,flat,book,
    ret:mid/close-1,flatRet:flat/close-1,entry:mid/1.15,hurdle:berkshireRequired(close*1.15).industrialPE};
}
