import {circleCase, circleModel, circleQuote} from './circle-model.mjs';

export function circleReport(en) {
  const t=(zh,eng)=>en?eng:zh;
  const money=n=>'$'+n.toFixed(2);
  const close=circleQuote[2], x=circleCase();
  const cap=n=>en?'$'+n.toFixed(3)+'B':(10*n).toFixed(2)+' 亿美元';
  const pe=n=>n.toFixed(1)+'×';
  const peers=[['BAC',47.45,5.15],['WFC',79.84,8],['STT',158.82,15.46],['JPM',311.50,25.60],['SCHW',95.54,7.73],['BNY',142.04,10.38]];
  const sec='https://www.sec.gov/Archives/edgar/data/1876042/';
  const references={
    crcQ:['Circle · Q3 2026',sec+'000187604226000309/finalq3epr-110326.htm'],
    crcK:['Circle · 10-Q',sec+'000187604226000311/crcl-20260930.htm'],
    crcCall:['Q3 · Earnings call','https://stockanalysis.com/stocks/crcl/transcripts/724961-q3-2026/'],
    crcRes:[t('储备构成','Reserve assets'),'https://www.circle.com/transparency'],
    crcSupply:['DefiLlama · USDC','https://defillama.com/stablecoin/usd-coin'],
    crcCap:['CRCL · Market cap','https://stockanalysis.com/stocks/crcl/statistics/'],
    crcYear:['Circle · 2026 review','https://www.circle.com/executiveinsights/circle-2026-year-in-review'],
    crcArc:['Variational · 8-K',sec+'000187604226000331/crcl-20261222.htm']
  };
  for(const [ticker] of [...peers,circleQuote])
    references['crc'+ticker]=[ticker+' · 2027E','https://stockanalysis.com/stocks/'+ticker.toLowerCase()+'/forecast/'];
  const sections=[];
  const section=(title,body,...refs)=>sections.push({title,body,refs});
  const intro=[t(
    '**47.91 美元的股价，需要多少利息收入才能支撑？** 按 2027 年年均 800 亿枚 USDC、3.75% 储备收益率和 38% 净留存率，正常化净利润约 2.72 亿美元。参照银行并给予一定成长溢价，按 15 倍 PE 估算，每股约 **14.84 美元**。要支撑更高价格，需要更大的持币余额、更好的分成，或能稳定收费的支付网络。',
    '**What would justify $47.91?** A 2027 average USDC balance of $80B, a 3.75% reserve yield and 38% retention imply $272M in normalized earnings. A 15× bank-based multiple with a growth premium gives **$14.84 per share**. Higher balances, better distribution terms or recurring payment fees could change that result.'),
    t('研究日期为 2026 年 12 月 28 日。行情与一致预期截至 12 月 24 日。下文单列财报、市场预期和 ACFC 假设，所有估值均为情景测算。','Research dated 28 December 2026. Prices and consensus estimates are as of 24 December. Reported results, consensus and ACFC scenarios are shown separately.')];

  section(t('银行类比解释了哪部分价值？','What the bank comparison captures'),[
    t('银行向储户吸收资金，通过贷款和证券投资赚取利差。Circle 发行 USDC，将支持赎回的美元储备配置到现金、短期国债和隔夜逆回购等资产中。双方盈利都受资金规模、收益率和资金成本影响，Circle 的渠道分成在经济上承担了部分资金成本的角色。','Banks fund loans and securities with deposits. Circle earns income on USDC reserves held in cash, short-dated Treasuries and overnight reverse repos. Distribution payments play a role similar to funding costs. Balances, yield and the share retained drive earnings.'),
    t('Circle 承担的传统贷款信用风险较低，也缺少能长期锁定收益率的贷款组合。短端利率下行时，储备很快按较低利率再投资。赎回、银行合作方、监管和渠道集中度是额外的风险。','Circle has limited traditional loan credit exposure. Its short assets reprice quickly when rates fall. Redemptions, banking counterparties, regulation and dependence on distribution partners introduce additional risks.'),
    t('三季度末约 735.75 亿美元为持币人隔离保管，不能加进股东价值。公司另列约 17 亿美元现金及现金等价物。模型已计自有资金利息，未再将全部现金加回。','At quarter-end, $73.575B was segregated for token holders. Shareholders cannot claim it as surplus cash. Circle separately reported $1.70B in cash and equivalents. The model includes corporate interest income and gives no extra credit for that cash.')
  ],'crcRes','crcK');

  section(t('每 100 美元的储备能留下多少钱？','How much income stays with Circle?'),[
    {table:[t(['2026 年第三季度','百万美元','占储备收入'],['Q3 2026','USD M','% of reserve income']),
      [t('储备收入','Reserve income'),'657.62','100%'],['Coinbase','−331.30','50.4%'],
      [t('其他分销与交易成本','Other distribution and transaction costs'),'−77.87','11.8%'],
      [t('**储备净收入**','**Net reserve income**'),'**248.46**','**37.8%**']]},
    t('当季储备收益率为 3.54%。每 100 美元平均储备，按年约留下 3.54 × 37.8% ≈ **1.34 美元**，之后还要承担营业费用和税费。Coinbase 的实际分成取决于其平台余额及其他生态分配，50.4% 只是当季比例。表内有四舍五入尾差。','At a 3.54% yield, $100 of average reserves generated about **$1.34** annually after distribution and transaction costs, before operating expenses and taxes. The Coinbase allocation depends on platform balances and wider ecosystem payments. Its 50.4% share is specific to this quarter. Figures are rounded.'),
    t('同一枚 USDC 转手十次，链上流水可以扩大十倍，储备仍约为一美元。三季度链上转账额达 13.9 万亿美元，同比增长 49%。同期季度平均流通量只增长 8% 至 733 亿枚，收益率下降 61 个基点，储备收入下降 7.5%。','One token can change hands ten times while backing stays near one dollar. Q3 onchain volume rose 49% to $13.9T. Average USDC grew 8% to $73.3B, the yield fell 61 basis points and reserve income fell 7.5%.')
  ],'crcQ','crcK','crcCall');

  section(t('剔除 ARC 预售后，利润增长还剩多少？','What remains after the ARC presale?'),[
    t('三季度报告营收同比增长 17%，调整后 EBITDA 增长 85%。其中 1.818 亿美元来自 ARC 代币预售的阶段性确认，没有相应的分销成本。该收入无法直接按四个季度年化。','Q3 reported revenue rose 17% and adjusted EBITDA rose 85%. Circle recognized $181.8M of ARC presale revenue against milestones with no distribution cost. Annualizing that item would overstate recurring income.'),
    {table:[t(['百万美元','2025 Q3','2026 Q3','剔除预售后','调整后同比'],['USD M','Q3 2025','Q3 2026','Ex-presale','Ex-presale YoY']),
      [t('其他收入','Other revenue'),'28.5','207.3','25.5','−10.7%'],
      [t('总收入','Total revenue'),'739.8','864.9','683.1','−7.7%'],
      [t('扣除分销等成本后收入','Revenue less distribution costs'),'292.1','453.3','271.5','−7.1%'],
      [t('营业费用','Operating expenses'),'211.1','244.9','244.9','+16.0%'],
      [t('**营业利润**','**Operating income**'),'81.0','208.3','**26.5**','**−67.2%**']]},
    t('末两列只扣除预售确认额。若再加回约 1,689 万美元的重组及并购相关项目，营业利润约 4,343 万美元。前三季度经营现金流为 5.23 亿美元，扣除预售实际收款 2.422 亿美元后约 2.81 亿美元，去年同期为 2.93 亿美元。现金到账和收入确认的时间不同。','The last two columns remove only recognized presale revenue. Adding back $16.89M of restructuring and acquisition items gives $43.43M of operating income. Nine-month operating cash flow of $523M falls to about $281M after excluding $242.2M of presale receipts, versus $293M a year earlier. Receipts and revenue recognition occurred on different schedules.')
  ],'crcQ','crcK','crcCall');

  section(t('银行和托管机构给出的估值参照','Bank and custody benchmarks'),[
    t('统一采用 12 月 24 日股价除以 S&P Global 的 2027 年调整后预期 EPS。BAC、WFC、JPM 是商业银行参照，STT、BNY 代表托管业务，SCHW 提供券商客户现金业务的对照。','Each P/E uses the December 24 close and S&P Global adjusted 2027 EPS consensus. BAC, WFC and JPM represent commercial banks, STT and BNY custody institutions, and SCHW brokerage client cash.'),
    {table:[t(['公司','收盘价','2027E EPS','2027E PE'],['Company','Close','2027E EPS','2027E P/E']),
      ...[...peers,['CRCL',close,circleModel.eps27]].map(([ticker,p,e])=>[ticker,money(p),money(e),pe(p/e)])]},
    t('六家参照公司的 PE 约为 9–14 倍。模型用 12 倍代表成熟金融业务，15 倍给 USDC 扩张一定溢价，20 倍要求持币需求与渠道经济性持续改善。不同机构的资本要求、信贷风险及费用结构差异很大，这些倍数属于估值假设。','Peers trade near 9–14×. The model assigns 12× to a mature financial business, 15× with a USDC growth premium and 20× if demand and distribution economics improve. Capital requirements, credit exposure and cost structures differ. These are judgment calls.')
  ],...peers.map(([id])=>'crc'+id),'crcCRCL');

  section(t('两种盈利口径，分别值多少钱？','Two earnings measures, two valuations'),[
    t('市场预计 2026、2027 年总收入分别为 29.8 亿和 36.2 亿美元，调整后 EPS 从 1.36 降至 1.23 美元。按 47.91 美元计算，滚动 PE 为 26.98 倍，2027 年调整后预期 PE 为 38.95 倍。滚动盈利含 ARC 预售，不能直接外推。','Consensus revenue rises from $2.98B in 2026 to $3.62B in 2027 while adjusted EPS falls from $1.36 to $1.23. The close implies 26.98× trailing earnings including the ARC presale and 38.95× adjusted 2027 EPS.'),
    t('ACFC 基准采用年均 800 亿枚 USDC、3.75% 储备收益率、38% 净留存率。以 USDC 近似全部储备，忽略 EURC 等小额影响。其他业务净贡献 1.5 亿美元，营业费用 10 亿美元，自有资金净收益 0.5 亿美元，税率 20%，稀释股数 2.75 亿股。','ACFC assumes $80B of average USDC as a proxy for reserves, a 3.75% yield and 38% retention. Smaller balances such as EURC are omitted. Other activities contribute $150M net of direct costs, operating expenses are $1B, corporate interest is $50M, tax is 20% and diluted shares are 275M.'),
    {rule:'circleNet',formula:t('NI = (800 × 3.75% × 38% + 1.5 − 10 + 0.5) × 80% = 2.72','NI = (80 × 3.75% × 38% + 0.15 − 1 + 0.05) × 80% = 0.272'),note:t('亿美元','USD billions')},
    {rule:'circleTarget',formula:t('P[2027] = {2.72 × 15|2.75} ≈ $14.84','P[2027] = {0.272 × 15|0.275} ≈ $14.84'),note:t('亿美元与亿股','USD billions and billions of shares')},
    t('模型保留股权激励和折旧摊销，排除 ARC 预售和投资公允价值变动。营业费用接近三季度年化的 9.80 亿美元。其他业务净贡献高于剔除预售后的三季度年化约 0.92 亿美元，已包含部分支付增长。每股盈利约 0.99 美元，计算使用未取整值。','The model retains stock compensation and depreciation, and excludes presale and investment revaluation gains. Costs track the $980M annualized Q3 pace. Other contribution exceeds the $92M ex-presale Q3 annualized pace and includes some payments growth. EPS rounds to $0.99. Calculations use unrounded earnings.'),
    {table:[t(['PE','模型股权价值','模型每股估值','预期 EPS $1.23 对应估值'],['P/E','Modeled equity','Model per share','At $1.23 consensus EPS']),
      ...[10,12,15,18,20,25,30,35,40].map(m=>[m+'×',cap(x.net*m),money(x.eps*m),money(circleModel.eps27*m)])]},
    t('按 30–35 倍给市场预期定价可得 36.90–43.05 美元。这里把它列作成长情景。左栏采用独立模型，悲观和基准仅改变 PE，乐观情景同时将年均 USDC 提至 900 亿枚、PE 提至 20 倍。','A 30–35× multiple on consensus implies $36.90–43.05, a separate growth scenario. The sidebar uses ACFC earnings. Bear and base vary only P/E. Bull assumes $90B in average USDC and 20×.')
  ],'crcCRCL','crcCap','crcK','crcQ');

  section(t('余额和利率要多高，才能支撑现价？','How sensitive are earnings to balances and rates?'),[
    t('三季度末 USDC 流通量 739 亿枚，同比基本持平。按公司口径，市占率 27%，下降 1.83 个百分点。12 月 28 日 DefiLlama 统计约 693.4 亿枚，较季末低约 6.2%，两者口径可能略有差异。要实现年均 800 亿枚，若年初为 693.4 亿枚且匀速增长，年末需要约 906.6 亿枚。','USDC ended Q3 near $73.9B, flat year over year. Circle reported a 27% share, down 1.83 percentage points. DefiLlama recorded 69.34B tokens on December 28, about 6.2% below quarter-end, subject to source differences. Starting at 69.34B, a straight-line path to a full-year average of 80B ends at 90.66B.'),
    t('公司 10-Q 固定 9 月底余额和资产配置。收益率提高 100 个基点，全年储备收入增加约 7.39 亿美元，分销与交易成本增加约 3.71 亿美元，净影响约 3.68 亿美元。线性折算 25 个基点约为税前 9,200 万美元，按模型税率和股数约合每股 0.27 美元。','Holding September balances and asset mix fixed, Circle estimates that 100 basis points of extra yield adds $739M of annual reserve income and $371M of distribution and transaction costs. A linear 25 bp step adds $92M before tax, or about $0.27 per share using model tax and dilution.'),
    t('公司测算包含边际分成变化。下方试算为隔离单个因素固定净留存率，两种敏感度不能相加。随着规模扩大，渠道分成与营业费用都可能上升。','The filing models marginal cost sharing. The calculator holds retention fixed to isolate each input. Do not add these effects together. Distribution and operating costs may rise with scale.')
  ],'crcQ','crcSupply','crcK');

  section(t('当前市值中有多少依赖未来增长？','How much depends on future growth?'),[
    t('基准净利润 2.72 亿美元乘以 15 倍得到 40.8 亿美元，约为 12 月 24 日市值 122.9 亿美元的三分之一。剩余约 82.1 亿美元是现有市值与模型之间的差额，可能反映更高余额、利率、净留存率或新增业务。无法据此认定市场单独给 Arc 或 CPN 赋了多少价值。','At 15×, $272M of earnings implies $4.08B, about one-third of the $12.29B market cap on December 24. The $8.21B gap could reflect higher balances, rates, retention or new businesses. It cannot be attributed uniquely to Arc or CPN.'),
    t('**支付网络 CPN。** 截至 10 月 30 日，近 30 日支付量折合年率超过 580 亿美元。假设净费率 5 个基点，按 580 亿美元测算仅贡献约 2,900 万美元。达到 1 亿美元需要 2,000 亿美元年支付量。Tazapay 拟议股票收购约 4 亿美元，有助于接入本地支付渠道，也可能稀释股权。','**CPN payments.** Trailing 30-day activity through October 30 annualized to over $58B. At an illustrative 5 bp net fee, $58B produces $29M and $100M requires $200B in volume. The proposed $400M Tazapay stock acquisition could expand payout access and dilute shareholders.'),
    t('**Arc。** Circle 获分配 25% 的 ARC 代币。质押收益取决于权益证明机制落地、代币价格及奖励率。12 月披露的 Variational 合作包括 1 亿美元现金投资，以及最高 2 亿美元可用股票或现金支付的合资出资安排。先看新增存量和持续收费，再评估代币价值。','**Arc.** Circle has a 25% ARC allocation. Staking economics depend on proof-of-stake deployment, rewards and token prices. The December Variational agreements include $100M in cash investment and up to $200M in stock or cash for joint venture funding. Incremental balances and recurring fees are the key tests.'),
    t('**分部估值。** 储备业务可先参考 12–18 倍正常化利润，支付业务按独立净收入和利润率测算，Arc 持仓考虑锁定期及流动性折价。基准已含部分支付贡献和自有资金利息，若将各部分单独计价，须先扣除对应收益并分摊费用。','**Valuing the parts.** Start with 12–18× normalized reserve earnings, estimate payment margins separately and discount token holdings for lockups and liquidity. Remove overlapping payments and treasury earnings and allocate shared costs before adding separate values.')
  ],'crcCap','crcYear','crcCall','crcArc','crcK');

  section(t('什么情况下需要上调估值？','What would change the conclusion?'),[
    {table:[t(['情景','年均 USDC（亿枚）','收益率','净留存率','EPS','15 倍','35 倍'],['Scenario','Avg USDC (B)','Yield','Retention','EPS','15×','35×']),
      ...[[t('余额持平','Flat balance'),{balance:69.34}],[t('基准','Base'),{}],[t('余额回升','Recovery'),{balance:90}],
      [t('利率与留存改善','Higher yield and retention'),{yieldRate:.04,retention:.40}],
      [t('强增长','Strong growth'),{balance:95,yieldRate:.04,retention:.4,other:.2,costs:1.05,interest:.055}]].map(([label,params])=>{
        const s=circleCase(params);
        return [label,String(+(s.balance*t(10,1)).toFixed(2)),(100*s.yieldRate).toFixed(2)+'%',(100*s.retention)+'%',money(s.eps),money(s.price),money(s.eps*35)];
      })]},
    t('强增长情景另假设其他业务净贡献 2 亿美元、费用 10.5 亿美元、自有资金收益 0.55 亿美元。即使年均余额达到 900 亿枚，仍需约 34 倍 PE 才能支撑 47.91 美元。要让银行估值法得出类似价格，正常化净利润必须继续扩大。','Strong growth assumes $200M of other contribution, $1.05B in costs and $55M of corporate interest. Even at $90B of average USDC, the closing price requires roughly 34×. A bank multiple needs materially more earnings.'),
    t('重点跟踪月均 USDC、扣除渠道费用后的净留存率，以及剔除代币出售后的支付净收入。主要下行风险是 USDT 和代币化货币基金争夺余额、合作平台要求提高分成，以及短端利率下行。','Track monthly average USDC, net retention after partner costs and recurring payment income excluding token sales. Key risks are USDT and tokenized funds competing for balances, higher partner payouts and lower short rates.')
  ],'crcSupply','crcK','crcCall');
  return {report:{intro,sections},references};
}
