import { circleModel, circleQuote, calculateCircle } from './circle-model.mjs';
import { berkshireModel, calculateBerkshire } from './berkshire-model.mjs';
import { anthropicModel, calculateAnthropic } from './anthropic-model.mjs';
import { spacexModel, calculateSpacex } from './spacex-model.mjs';
import { intelModel, calculateIntel } from './intel-model.mjs';
import { teslaModel, calculateTesla } from './tesla-model.mjs';
import { nvModel, calculateNv } from './nvidia-model.mjs';
import { appleModel, calculateApple, appleRules } from './apple-model.mjs';
import { koModel, calculateKo, koRules } from './ko-model.mjs';
import { tsmModel, calculateTsm } from './tsm-model.mjs';
import { mcdModel, calculateMcd } from './mcd-model.mjs';
import { amazonModel } from './amazon-model.mjs';

// Closing prices on 2026-12-24, USD. Default units are USD billions and billions of shares. TSM uses its own TWD model.
// Forecast multiples are scenario assumptions, not published targets.
export const coverage = [
  ['NET','Cloudflare',396.92], ['RKLB','Rocket Lab',56.44],
  ['ANT','Anthropic',157.05], ['INTC','Intel',57.07], ['TSLA','Tesla',393.52],
  ['SPCX','SpaceX',155.15], ['AMZN','Amazon',274.21], ['GOOGL','Alphabet (Google)',292.91],
  ['MSFT','Microsoft',466.63], ['NVDA','NVIDIA',141.83], ['AAPL','Apple',345.67],
  ['TSM','TSMC ADR',348.11], ['BRK.B','Berkshire Hathaway B',587.84],
  ['MCD',"McDonald’s",287.03], ['KO','Coca-Cola',94.07], circleQuote
];
export const models = {
  MSFT: {
    method:'pe', sales27:434.5, sales28:516.5, margin:.45, interest:4, investments:150,
    tax:.20, shares28:7.45, dividend:3.92, stakeReference:300,
    // Calendar-year sales, P/E, margin, OpenAI value, recurring net expense.
    low:[455,17,.41,50,6], base:21, high:[565,25,.48,240,2],
    consensusEPS27:(19.96+24.15)/2, consensusEPS28:(24.15+30.03)/2
  },
  TSM:tsmModel,
  KO:koModel,
  AAPL:appleModel,
  NVDA:nvModel,
  'BRK.B':berkshireModel, CRCL:circleModel,
  ANT:anthropicModel,
  SPCX:spacexModel,
  INTC:intelModel,
  TSLA:teslaModel,
  MCD:mcdModel,
  AMZN: amazonModel(coverage.find(([ticker])=>ticker==='ANT')[2]),
  GOOGL: {
    method:'pe', sales27:620, sales28:750, margin:0.33, tax:0.18, shares28:12.5,
    low:[680,16,0.29], base:20, high:[800,24,0.36],
    consensusEPS27:14.92, consensusEPS28:18.43
  },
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
  if (m===circleModel) return calculateCircle([symbol,name,close]);
  if (m===berkshireModel) return calculateBerkshire([symbol,name,close]);
  if (m===anthropicModel) return calculateAnthropic([symbol,name,close]);
  if (m===spacexModel) return calculateSpacex([symbol,name,close]);
  if (m===intelModel) return calculateIntel([symbol,name,close]);
  if (m===teslaModel) return calculateTesla([symbol,name,close]);
  if (m===nvModel) return calculateNv([symbol,name,close]);
  if (m===appleModel) return calculateApple([symbol,name,close]);
  if (m===koModel) return calculateKo([symbol,name,close]);
  if (m===tsmModel) return calculateTsm([symbol,name,close]);
  if (m===mcdModel) return calculateMcd([symbol,name,close]);
  if (!m) return {symbol,name,close};
  const {sales27,sales28,sharesNow,shares27,otherEV,debt}=m;
  const earnings = m.method==='pe';
  // The third parameter is operating margin for P/E and acquired EV for sum-of-parts.
  const {interest=0,investments=0}=m;
  const eps=(revenue,margin=m.margin,cost=interest)=>(revenue*margin-cost)*(1-m.tax)/m.shares28;
  const price = earnings
    ? (revenue,pe,margin,value=investments,cost=interest)=>eps(revenue,margin,cost)*pe+value/m.shares28
    : (sales,multiple,other=otherEV)=>(sales*multiple+other-debt)/shares27;
  const requiredMultiple = target => earnings ? (target-investments/m.shares28)/eps(sales28) : (target*shares27+debt-otherEV)/sales28;
  const requiredRevenue = target => earnings ? ((target*m.shares28-investments)/((1-m.tax)*m.base)+interest)/m.margin : (target*shares27+debt-otherEV)/m.base;
  // Roll the market forecast forward using consensus in both years.
  const flatMultiple=earnings ? close/m.consensusEPS27 : (close*sharesNow+debt-otherEV)/sales27;
  const flat=earnings ? m.consensusEPS28*flatMultiple : price(sales28,flatMultiple);
  const base=price(sales28,m.base);
  return {symbol,name,close,m,price,requiredRevenue,requiredMultiple,flatMultiple,base,flat,low:price(...m.low),high:price(...m.high),
    ...(m.dividend ? {totalRet:(base+m.dividend)/close-1,totalEntry:(base+m.dividend)/1.15} : {}),
    ret:base/close-1, flatRet:flat/close-1, entry:base/1.15,
    hurdle:requiredMultiple(close*1.15)};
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
    circleNet:['NI = (B × y × r + A − C + I) × (1 − t)',t('年均 USDC 余额乘以储备收益率和净留存率，加其他业务净贡献，减营业费用，加自有资金收益，最后扣税。亏损时不计税盾。','Multiply average USDC by yield and retention. Add other contribution and treasury interest, deduct operating costs and tax. Losses receive no tax benefit.')],
    circleTarget:['P[2027] = {NI[2027] × PE|N[2027]}',t('正常化净利润乘以市盈率得到股权价值，再除以预计稀释股数。','Multiply normalized earnings by P/E for equity value, then divide by forecast diluted shares.')],
    brkTarget:['P[2027] = {V[Financial] + V[Float] + ∑[i] NI[i,2028] M[i] − V[HQ]|N[2027]}',t('净金融资产加浮存金融资优势和四项业务的股权价值，减总部成本现值，再除以 B 类等效股数。','Add net financial assets, the funding advantage and four operating businesses. Deduct headquarters costs and divide by equivalent Class B shares.')],
    antTarget:['P[2027] = {EV[2027] + NetCash[2027]|Shares[2027]}',t('企业价值为四年自由现金流和终值的折现之和。加上净现金，再除以经济稀释股数。','Discount four years of free cash flow and the terminal value. Add net cash and divide by diluted shares.')],
    spcxTarget:['P[2027] = {EV[Space] + EV[Connectivity] + EV[SI] − NetDebt[2027]|Shares[2027]}',t('三个部门的企业价值之和减去净债务，再除以经济稀释股数。','Subtract net debt from the three segment values and divide by diluted shares.')],
    intelTarget:['P[2027] = (EBIT[2028] × (1 − T) − NCI) ÷ N × PE',t('按 2028 年营业利润计算税后利润，扣除少数股东利润，除以稀释股数，再乘以市盈率。净融资损益假设为零。','Apply tax to 2028 operating profit, deduct noncontrolling interests and divide by diluted shares. Multiply EPS by the assumed P/E. Net financing income is zero.')],
    teslaTarget:['P[2027] = (V[Auto] + V[Energy] + V[Services] + V[FSD] + V[Robotaxi] + V[Optimus] + NC) ÷ N',t('先汇总各项业务价值和净金融资产，再除以稀释股数。Robotaxi 和 Optimus 均已折现至 2027 年底。','Sum the businesses and net financial assets, then divide by diluted shares. Both new businesses are discounted to December 2027.')],
    nvTarget:['P[2027] = (R[FY2029] × GM − OPEX) × (1 − T) ÷ Shares × PE',t('按 FY2029 营收与毛利率计算毛利润，扣除营业费用和所得税后除以稀释股数，再乘远期市盈率。','Apply gross margin to FY2029 sales, deduct expenses and taxes, then multiply diluted EPS by forward P/E.')],
    ...appleRules(t),
    ...koRules(t),
    perSeat:['g[ARPU] = (1 + g[revenue]) ÷ (1 + g[seats]) − 1',t('收入增速与席位增速结合，粗估平均每席收入变化。','Estimate growth in revenue per seat from sales and seat growth.')],
    seatRevenue:['R = N[paid] × ΔARPU[month] × 12',t('付费席位乘以每月增量收入，再换算为全年。','Multiply paid seats by monthly incremental sales per seat and annualize.')],
    msftImpact:['ΔP = ΔEBIT × (1 − t) ÷ N × PE',t('把营业利润变动扣税后分摊到每股，再乘以市盈率。','Tax the change in operating profit, divide by diluted shares and apply the P/E.')],
    rpo12:['R[12m] = RPO × c[12m]',t('商业剩余履约义务乘以未来十二个月预计确认比例。','Apply the expected twelve-month recognition rate to commercial remaining performance obligations.')],
    msftCalendar:['X[CY] ≈ (X[FY] + X[FY+1]) ÷ 2',t('微软财年截至六月。以相邻两个财年的均值近似自然年数据。','Microsoft’s fiscal year ends in June. Average adjacent fiscal years to approximate each calendar year.')],
    msftEPS:['EPS[core] = (R × m − C) × (1 − t) ÷ N',t('营收 R 乘营业利润率 m，扣除经常性营业外净支出 C，按税率 t 纳税，再除以稀释股数 N。剔除投资损益。','Deduct recurring net nonoperating expense C from sales R times operating margin m. Apply tax t and divide by diluted shares N. Exclude investment gains and losses.')],
    msftPrice:['P[2027] = ((R[2028] × m − C) × (1 − t) × PE + V[OpenAI]) ÷ N',t('用自然年 2028 年营业利润减经常性营业外净支出 C，对税后利润应用远期市盈率，加上折价后的 OpenAI 股权价值 V，再除以稀释股数 N。','Deduct recurring net expense C from calendar 2028 operating income and apply forward P/E to after-tax earnings. Add the discounted OpenAI stake V and divide by diluted shares N.')],
    msftHurdle:['m = ((P[target] × N − V[OpenAI]) ÷ (PE × (1 − t)) + C) ÷ R[2028]',t('目标市值减去计入的 OpenAI 价值，倒推所需税前利润，加回营业外净支出，除以预计营收。','Subtract the stake from target market cap. Solve for pretax income, add recurring net expense and divide by sales.')],
    chip:['C[chip] = P[wafer] ÷ (N[dies] × Yield)',t('晶圆价格除以每片晶圆的合格芯片数量。','Divide the wafer price by the number of good dies.')],
    wafer:['R[per wafer] = Revenue ÷ Shipments',t('集团收入除以 12 英寸等效出货片数，包含先进封装等服务。','Group revenue including packaging divided by 12-inch equivalent wafers shipped.')],
    volumeMix:['g[R] = (1 + g[V]) × (1 + g[P]) − 1',t('将出货量增长与每片对应收入增长合并。','Compound changes in volume and revenue per wafer.')],
    tsDelta:['ΔP = ΔEBIT × (1 − t) ÷ N[ADR] × PE[TW] × (1 + d)',t('营业利润变化扣税后分摊至每份等效 ADR，乘台股市盈率及溢价系数。','Allocate after-tax changes in operating income over ADR equivalents and apply the local P/E and premium.')],
    tsParity:['P[parity] = P[TW] × 5 ÷ FX',t('每份 ADR 对应五股普通股，FX 表示 1 美元可兑换的新台币。','Five common shares per ADR. FX denotes Taiwan dollars per US dollar.')],
    tsPremium:['d = P[ADR] ÷ P[parity] − 1',t('用美股交易价与台股折算价比较。','Compare the US quote with the converted Taiwan price.')],
    tsEbit:['EBIT = R × m',t('营收乘以营业利润率。','Revenue times operating margin.')],
    tsNI:['NI = (EBIT + I) × (1 − t)',t('营业利润加经常性营业外净收益 I，扣除所得税。','Include recurring net nonoperating income I and apply income tax.')],
    tsEPS:['EPS[TW] = NI ÷ N',t('用净利润除以普通股稀释股数 N。','Net income divided by diluted common shares N.')],
    tsADR:['EPS[ADR] = EPS[TW] × 5 ÷ FX',t('将五股普通股的盈利换算为美元。交易溢价只作用于股价。','Convert the earnings of five shares into dollars. The premium affects price only.')],
    tsPrice:['P[2027] = ((R[2028] × m + I) × (1 − t) ÷ N) × 5 ÷ FX × PE[TW] × (1 + d)',t('从 2028 年收入 R、营业利润率 m、经常性营业外净收益 I 和税率 t 算出净利润，除以普通股数 N。每份 ADR 对应 5 股，按汇率 FX 转成美元，乘台股远期市盈率和 ADR 溢价系数。','Apply margin m to 2028 sales R, add recurring income I, deduct tax t and divide by shares N. Convert five shares at FX, then apply Taiwan forward P/E and the ADR premium d.')],
    tsDiv:['D[ADR] = D[quarter, TW] × 4 × 5 ÷ FX',t('按四次同额分红权益估算每份 ADR 的税前股息。','Estimate gross dividends on five shares over four equal quarterly entitlements.')],
    tsFCF:['FCF = NI × c',t('净利润乘以假设的现金转化率 c。','Multiply net income by assumed cash conversion c.')],
    tsPerFCF:['FCF[ADR] = FCF ÷ N × 5 ÷ FX',t('把五股对应的自由现金流换算成美元。','Convert free cash flow on five shares into US dollars.')],
    tsNeed:['EPS[TW] = P[target] × FX ÷ (5 × PE[TW] × (1 + d))',t('从目标价剔除溢价，将所需盈利换回每股新台币。','Remove the premium and solve for required earnings per Taiwan share.')],
    tsSales:['R[2028] = (EPS[TW] × N ÷ (1 − t) − I) ÷ m',t('由所需盈利倒推税前利润，扣除营业外净收益后除以营业利润率。','Infer pretax earnings, subtract recurring nonoperating income, then divide by the operating margin.')],
    tsBand:['Position = (P[0] − P[bear]) ÷ (P[bull] − P[bear])',t('收盘价在悲观到乐观价格带内的位置，不代表情景概率。','The close’s location in the price range conveys no scenario probabilities.')],
    storeGrowth:['1 + g[sales] = (1 + g[traffic]) × (1 + g[ticket])',t('同店销售额由客流量和客单价共同决定。','Same-store sales reflect both transactions and average spend per order.')],
    shareOf:['w = X ÷ Y',t('分项金额 X 除以可比总额 Y。','Divide a component X by the relevant total Y.')],
    fcfYield:['Y[FCF] = FCF ÷ V[equity]',t('自由现金流除以收盘时的股票总市值。','Free cash flow divided by the equity market value at the close.')],
    cover:['Coverage = EBIT ÷ I',t('同期营业利润除以利息支出。','Operating income divided by interest expense for the same period.')],
    refi:['ΔP = −D × Δi × (1 − t) ÷ N × PE',t('需要再融资的债务 D 乘以利率上升幅度 Δi，换算成税后每股盈利损失并乘以市盈率。','Apply the change in borrowing cost to refinanced debt D, then convert the after-tax EPS impact to price at a fixed P/E.')],
    cashReturn:['(Dividends + Buybacks) ÷ FCF',t('现金分红和回购支出合计占自由现金流的比例。','Gross dividends and repurchases as a fraction of free cash flow.')],
    dividendYield:['Y[D] = 4 × D[quarter] ÷ P[0]',t('按最新季度股息年化，除以收盘价。','Annualize the latest quarterly dividend and divide by the closing price.')],
    takeRate:['k = R[F] ÷ (S − D)',t('总部加盟收入除以加盟店销售额。S 为全系统销售额，D 为直营销售额。','Franchise revenue divided by franchised sales, equal to systemwide sales S less direct sales D.')],
    mcdRevenue:['R = (S − D) × k + D + A',t('加盟店销售额乘以综合收入比例 k，加上直营销售额 D 和其他收入 A。','Apply the blended rate k to franchised sales and add direct sales D and other revenue A.')],
    mcdEbit:['EBIT = R[F] × m[F] + D × m[D] + O − S × g',t('加盟收入与直营收入分别乘对应利润率，加其他净经营收益 O，减全系统销售额 S 乘以管理费用率 g。','Add franchise and direct restaurant contributions and net other operating income O. Subtract overhead g times systemwide sales S.')],
    mcdEPS:['EPS = (EBIT − I) × (1 − t) ÷ N',t('营业利润扣除利息 I 后按税率 t 纳税，再除以稀释股数 N。','Deduct interest I, apply tax rate t and divide by diluted shares N.')],
    mcdPrice:['P[2027] = (EBIT[2028] − I) × (1 − t) ÷ N × PE[forward]',t('用 2028 年营业利润减利息，扣税后除以稀释股数，再乘以远期市盈率。','Deduct interest and tax from 2028 operating profit, divide by diluted shares and multiply by forward P/E.')],
    withDividend:['r[total] = (P[2027] + DPS) ÷ P[0] − 1',t('股价加上持有期现金股息 DPS，再计算税前总回报。不假设股息再投资。','Return including cash dividends received, before taxes and without reinvestment.')],
    totalEntry:['P[buy] = (P[2027] + DPS) ÷ (1 + r)',t('将期末股价和每股股息合计，除以一加目标总回报率。','Divide share price at exit plus dividends by one plus the required total return.')],
    totalTarget:['P[target] = P[0] × (1 + r) − DPS',t('计算含息目标回报所需的期末股价，先扣除预计收到的股息。','Subtract expected cash dividends to find the exit price needed for the target total return.')],
    amznPrice: ['P[2027] = ((R[AWS] × m[AWS] + R[other] × m[other] − I) × (1 − t) × PE + V) ÷ N',
      t('2028 年各业务营收 R 乘以各自营业利润率 m，相加后扣除净利息 I。税后利润乘以远期市盈率，加上折价后的投资价值 V，再除以稀释股数 N。','Sum 2028 segment sales times margins, deduct net interest I, tax the earnings and apply the forward P/E. Add discounted holdings V and divide by diluted shares N.')],
    amznEPS: ['EPS = (EBIT − I) × (1 − t) ÷ N',t('营业利润减去净利息支出 I，扣税后除以稀释股数。剔除投资重估收益。','Deduct net interest I from operating profit, apply tax and divide by diluted shares. Exclude investment revaluations.')],
    holdingValue: ['V[per share] = ∑ᵢ (Vᵢ × dᵢ) ÷ N',t('每项资产参考价值乘以计入比例 d，加总后除以预计稀释股数 N。','Weight each reference value by its inclusion rate d and divide the sum by projected diluted shares N.')],
    marginImpact: ['ΔV = R × Δm × (1 − t) × PE',t('业务营收乘以利润率变化，扣税后乘以远期市盈率，得到股权价值的变化。','Multiply segment sales by the margin change, then apply tax and the forward P/E to estimate the change in equity value.')],
    cloudHurdle: ['m[AWS] = (((P[target] × N − V) ÷ (PE × (1 − t)) + I) − R[other] × m[other]) ÷ R[AWS]',t('从目标市值扣除投资价值，反推所需营业利润，减去非 AWS 利润后除以 AWS 营收。','Remove investment value from target market cap, solve for operating profit, subtract non-AWS profit and divide by AWS sales.')],
    peTarget: ['P[2027] = R[2028] × m × (1 − t) ÷ N[2028] × PE[forward]',
      t('2028 年预计营收 R 乘以营业利润率 m 和税后保留比例 (1 − t)，除以稀释股数 N 得到每股收益，再乘以远期市盈率。','Multiply 2028 sales R by operating margin m and (1 − tax rate t). Divide by diluted shares N and apply the forward P/E.')],
    normalEPS: ['EPS = EBIT × (1 − t) ÷ N',t('营业利润扣除假设税费后除以稀释股数。假设经常性净财务损益约为零。','After-tax operating profit divided by diluted shares, assuming recurring net financial income near zero.')],
    pe: ['P/E = P ÷ EPS',t('每股价格除以相应年份的每股收益。','Price divided by earnings per share for the stated year.')],
    cloudConversion: ['R[24m] = B × c',t('在手订单 B 乘以预计在随后 24 个月确认的比例 c。','Backlog B times the proportion c expected to convert in the next 24 months.')],
    capexSum: ['CapEx[total] = ∑ CapEx[year]',t('三年预计资本开支合计。','Total forecast capital expenditure over three years.')],
    depreciation: ['D = CapEx × w ÷ L',t('假设资本开支中设备占比为 w，设备按 L 年直线折旧，无残值。','Annual straight-line depreciation on the equipment share w over L years, assuming no residual value.')],
    fcf: ['FCF = CFO − CapEx',t('经营现金流减去购置物业和设备的现金支出。','Operating cash flow less cash spent on property and equipment.')],
    peFlat: ['P[2027] = EPS[2028] × (P[0] ÷ EPS[2027])',t('两年都使用市场一致预期。将当前远期市盈率延续一年。','Apply today’s forward P/E to next year’s earnings, using consensus EPS for both years.')],
    goal: ['P[target] = P[0] × (1 + r)',t('收盘价乘以一加目标回报率。','Close times one plus the required return.')],
    requiredEPS: ['EPS[2028] = P[target] ÷ PE[forward]',t('目标价除以假设的远期市盈率。','Target price divided by the assumed forward P/E.')],
    requiredSales: ['R[2028] = P[target] × N ÷ (PE × m × (1 − t))',t('固定市盈率、营业利润率、税率及稀释股数，反推所需营收。','Solve for revenue at a fixed P/E, operating margin, tax rate and diluted share count.')],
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
