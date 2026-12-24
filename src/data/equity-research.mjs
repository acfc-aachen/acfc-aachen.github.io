// Editorial notes for the 23 Dec 2026 close. Keep facts, estimates and model judgments distinct.
export function research(en) {
  const t=(zh,english)=>en?english:zh;
  const sec='https://www.sec.gov/Archives/edgar/data/';
  const references={
    netQ3:[t('三季度财报','Q3 results'),'https://www.cloudflare.net/news/news-details/2026/Cloudflare-Announces-Third-Quarter-2026-Financial-Results/default.aspx'],
    call:[t('三季度电话会 · 第 3 页','Q3 call · p. 3'),'https://www.cloudflare.net/files/doc_financials/2026/q3/CORRECTED-TRANSCRIPT-Cloudflare-Inc-NET-US-Q3-2026-Earnings-Call-5-November-2026-5-00-PM-ET.pdf#page=3'],
    terms:[t('合同条款 · 8-K','Contract · 8-K'),sec+'1477333/000147733326000063/cloud-20261210.htm'],
    deal:[t('AI 合同与指引','AI agreement and guidance'),'https://www.cloudflare.net/news/news-details/2026/Cloudflare-Announces-8-6-Billion-Agreement-with-Leading-AI-Company/default.aspx'],
    netHistory:[t('历年市销率','Historical P/S'),'https://stockanalysis.com/stocks/net/financials/ratios/'],
    netForecast:['MarketScreener · NET','https://www.marketscreener.com/quote/stock/CLOUDFLARE-INC-65956823/finances/'],
    rForecast:['MarketScreener · RKLB','https://www.marketscreener.com/quote/stock/ROCKET-LAB-CORPORATION-126208072/finances/'],
    rQ3:[t('三季度财报','Q3 results'),sec+'1819994/000181999426000073/rklb-11092026ex991.htm'],
    tenQ:['Rocket Lab · 10-Q',sec+'1819994/000181999426000074/rklb-20260930.htm'],
    buses:[t('Viasat 订单','Viasat order'),'https://rocketlabcorp.com/updates/new-blog-post-50/'],
    proxy:[t('并购文件 · 预测与估值','Merger proxy · forecasts and valuation'),sec+'1418819/000175392626001637/g085903_def14am.htm'],
    closing:[t('收购交割公告','Closing announcement'),sec+'1418819/000095010326019386/dp258758_ex9901.htm'],
    irQ3:['Iridium · 10-Q',sec+'1418819/000141881926000052/irdm-20260930.htm'],
    irCash:[t('Iridium 三季报','Iridium Q3 results'),'https://investor.iridium.com/2026-10-20-Iridium-Announces-Third-Quarter-2026-Results'],
    rHistory:[t('历年市销率','Historical P/S'),'https://stockanalysis.com/stocks/rklb/financials/ratios/']
  };
  const NET={
    question:t('AI 大单能为每股带来多少现金？','How much cash will the AI deal generate per share?'),
    lead:t('Cloudflare 的安全和网络服务已有稳定的企业需求。新的算力合同把增长空间推高，也改变了赚钱的方式。公司得先买服务器，再等客户验收。要判断今天的股价是否划算，得看这些投入最终能为现有股东留下多少现金。','Enterprise demand for network and security services is already strong. The new compute contract expands the market and changes when cash arrives. Cloudflare buys servers before the customer accepts capacity. The key question is how much of that growth accrues to existing shareholders.'),
    sections:[
      {
        title:t('原有业务能支撑多快的增长？','What is driving growth before the new contract?'),
        body:[
          t('企业最初可能只用 Cloudflare 加速网站、抵御攻击。客户再把应用部署到 Workers，或使用访问控制和存储服务，同一段客户关系就能带来更多收入。检验这个判断，先看老客户花了多少钱。','A customer may start with content delivery and protection against attacks, then adopt Workers, access controls or storage. Spending by existing customers helps test whether this expansion is actually happening.'),
          t('2026 年第三季度营收 7.83 亿美元，同比增长 39%。年消费超过 10 万美元的客户突破 5,000 家，同比增长 25%。净收入留存率为 122%，意味着把流失和缩减也算进去，一年前贡献 100 美元的同一批客户，现在大约贡献 122 美元。','Q3 2026 revenue rose 39% to $782.5M. Customers spending over $100,000 annually grew 25% to more than 5,000. Dollar-based net retention of 122% means a cohort that spent $100 a year earlier now spends about $122, including churn and contraction.'),
          t('这些数据取自 12 月签约之前。即使 AI 算力交付稍晚，原有业务仍有增长来源。但要在更大基数上继续加速，既要老客户扩张，也需要新合同按时兑现。','These figures predate the December deal. They show a source of growth even if compute deployment slips. Sustaining faster growth on a larger base still requires both customer expansion and timely delivery.')
        ], refs:['netQ3','call']
      },
      {
        title:t('86 亿美元合同，为什么先看 23 亿美元支出？','Why focus on $2.3B in spending before counting an $8.6B deal?'),
        body:[
          t('12 月 14 日公布的七年协议包括 79 亿美元 CPU 基础设施和超过 7.5 亿美元云服务。年均合同额超过 12 亿美元，但各批算力分开交付。把年均值直接加进 2027 年营收，既忽略了投产时点，也可能和分析师预测重复。','The seven-year agreement announced on 14 December includes $7.9B of CPU infrastructure and more than $750M of cloud services. Annual contract value exceeds $1.2B on average. Adding that average to 2027 sales would ignore the staggered rollout and could double-count revenue in forecasts.')
        ],
        table:[
          t(['时间','预计新增资本开支','交付节点'],['Period','Incremental capex','Delivery milestone']),
          t(['2026 年第四季度','约 11.5 亿美元','先投入约一半预算'],['Q4 2026','~$1.15B','Half the budget deployed']),
          t(['2027 年上半年','约 9.2 亿美元','二季度末交付约 45% 算力'],['H1 2027','~$920M','About 45% of capacity by June']),
          t(['2027 年下半年','约 2.3 亿美元','三季度完成余下投入，年底全面部署'],['H2 2027','~$230M','Final spend in Q3, full rollout by year-end'])
        ],
        after:[
          t('按公司计划，到 2027 年中，约 90% 的新增资本开支已经投出，交付的算力却只有约 45%。两者衡量的对象不同，但这个时间差解释了为什么订单增长时，自由现金流反而可能转负。合同还允许客户对未交付的部分暂不付款，延期可触发折扣。','By mid-2027 about 90% of the planned spend may have gone out, with only about 45% of capacity delivered. These measure different things, but the timing gap explains how bookings can rise while free cash flow turns negative. Fees on undelivered capacity wait for acceptance, and delays can trigger discounts.'),
          t('设备采购直接消耗现金，随后折旧、机房和电力成本还会影响利润。第三季度 GAAP 毛利率已从上年同期的 74.0% 降至 71.2%。这发生在签约之前，不能归因于新合同。后续要看服务器利用率提高后，毛利率能否企稳。','Equipment purchases consume cash upfront. Depreciation, hosting and power then affect profits. Q3 GAAP gross margin fell from 74.0% a year earlier to 71.2% before the contract was signed. Watch whether margins stabilize as utilization rises.')
        ],refs:['deal','terms','netQ3']
      },
      {
        title:t('股权激励如何影响每一股的价值？','What does stock compensation cost existing holders?'),
        body:[
          t('2026 年前三季度，Cloudflare 确认股权激励费用 4.42 亿美元，占同期 21.18 亿美元收入的 20.9%。这笔费用当期通常无需支付等额现金，但员工获得股票后，现有股东对未来利润的分配比例可能下降。若用回购抵消稀释，公司又要动用现金。','Cloudflare recorded $441.7M of stock compensation on $2.118B of revenue in the first nine months of 2026, or 20.9%. Awards typically do not require the same amount of cash upfront, but issuing shares can reduce existing holders’ share of future earnings. Offsetting that dilution with buybacks consumes cash.'),
          t('只看第三季度，GAAP 营业亏损 6,790 万美元，调整后却盈利 1.37 亿美元。两者相差约 2.05 亿美元，其中股权激励及相关雇主税约 1.74 亿美元，占差额约 85%。因此，调整后 17.5% 的营业利润率不能直接当成股东能拿到的回报。','In Q3 alone, a $67.9M GAAP operating loss became $137.1M of adjusted operating profit. Stock compensation and related employer taxes accounted for $174.1M, roughly 85% of the $205M gap. The 17.5% adjusted operating margin therefore overstates what can be inferred about shareholder returns.'),
          t('模型把股数从约 3.584 亿股提高到 3.66 亿股，假设净稀释约 2.1%。费用占收入 20.9% 不等于每年股数增加 20.9%。在总市值不变时，多发行 2.1% 股份会让每股价值降低约 2%。这里通过股数反映稀释，不再从目标市值中扣一遍激励费用。','The model moves from roughly 358.4M shares to 366M, about 2.1% net dilution. A 20.9% expense ratio is not a 20.9% increase in shares. At a fixed market cap, 2.1% more shares reduce value per share by about 2%. The model captures dilution in the denominator without subtracting the expense again.'),
          t('这个假设可能偏乐观。公司在四季度调整后每股收益指引中采用了约 3.79 亿股的加权平均股数。它与年末流通在外股数口径不同，不能直接替换。作为压力测试，若 2027 年底实际股数达到 3.79 亿，其他条件不变，每股估值还会降低约 3.4%。','This assumption may be optimistic. The Q4 adjusted EPS outlook uses a weighted average of about 379M shares. A quarterly average is different from a year-end count. As a sensitivity, if 379M shares were outstanding at the end of 2027, value per share would fall a further 3.4%, all else equal.')
        ],refs:['netQ3','deal']
      },
      {
        title:t('未来两年，市场已经期待什么？','What growth is already in the forecasts?'),
        body:[t('下表采用同一份市场预测，方便比较。公司最新的 2026 年收入指引为 29.93 至 29.94 亿美元，与表中预测略有差异。2027 和 2028 年数据均为预测。','The table uses one forecast series for consistency. Company guidance of $2.993B to $2.994B for 2026 differs slightly. Both 2027 and 2028 figures are estimates.')],
        table:[
          t(['年度','收入','同比','自由现金流'],['Year','Sales','Growth','Free cash flow']),
          t(['2025 实际','21.68 亿','29.9%','2.61 亿'],['2025 actual','$2.168B','29.9%','$261M']),
          t(['2026 预计','29.89 亿','37.9%','−5.80 亿'],['2026 est.','$2.989B','37.9%','−$580M']),
          t(['2027 预计','41.94 亿','40.3%','−2.26 亿'],['2027 est.','$4.194B','40.3%','−$226M']),
          t(['2028 预计','60.85 亿','45.1%','12.65 亿'],['2028 est.','$6.085B','45.1%','$1.265B'])
        ],
        after:[t('这组预测要求两年内收入翻倍，同时自由现金流率在 2028 年恢复到约 20.8%。按快照市值约 1,417 亿美元计算，即便 2028 年自由现金流全部实现，收益率也只有约 0.9%。投资者仍要相信 2028 年之后现金流能持续快速增长。','This path more than doubles sales in two years and requires a recovery to a 20.8% free cash flow margin in 2028. Even if that happens, the forecast cash flow yields only about 0.9% on the snapshot market capitalization of $141.7B. The price still depends on rapid cash growth after 2028.')],refs:['netForecast','deal']
      },
      {
        title:t('为什么基准取 22 倍远期市销率？','Why use 22× forward sales in the base case?'),
        body:[
          t('快照市值除以 2027 年预期收入约为 33.8 倍。这个倍数反映市场当下愿意支付的价格。为了给 2027 年底选一个独立的估值参照，我把历史市销率和未来增长放在同一口径下比较。','The snapshot market cap divided by 2027 sales gives a 33.8× forward multiple. To choose a separate year-end 2027 assumption, compare historical and projected sales multiples on the same basis.'),
          t('2024、2025 年底，市值分别约为当年收入的 22.1 倍和 31.9 倍。如果 2027 年底按 2028 年收入的 22 倍定价，换算成 2027 年当年收入就是 22 × 60.85 ÷ 41.94 ≈ 31.9 倍。也就是说，基准仍保留了 2025 年底的高溢价。','Year-end market cap was 22.1× 2024 sales and 31.9× 2025 sales. Pricing 2028 revenue at 22× in December 2027 is equivalent to 22 × 6.085 ÷ 4.194 ≈ 31.9× 2027 sales. The base case still grants the premium seen at the end of 2025.'),
          t('保留这部分溢价的理由是企业客户扩张和算力需求。对更高倍数持谨慎态度，是因为设备投入、毛利率和稀释使收入增长未必同步变成每股现金流。22 倍是可检验的假设，历史价格本身不能证明它公允。','Customer expansion and demand for compute support a premium. Capital needs, gross margins and dilution limit how much revenue growth reaches each share. The historical comparison makes 22× a testable assumption. It does not establish fair value.'),
          t('如果交付延期、收入仅到 52 亿美元且毛利率继续下降，悲观情景用 16 倍。若按时交付且自由现金流随利用率明显回升，即使营收预测不变，也可测试 28 倍。最值得复核的节点是 2027 年二季度末的验收进度，以及此后两个季度的现金流和股数。','A delay, $5.2B of sales and weaker margins motivate the 16× downside case. Timely acceptance and cash recovery could support 28× even with unchanged sales. Check June 2027 acceptance, then track cash flow and share count for two quarters.')
        ],refs:['netHistory','netForecast','terms']
      }
    ]
  };
  const RKLB={
    question:t('首飞成功，离每股盈利还有多远？','How far is a successful launch from earnings per share?'),
    lead:t('Rocket Lab 的看点是 Neutron，现阶段的收入却主要来自航天系统制造。收购 Iridium 以后，公司又多了一块运营卫星网络的生意。判断估值需要分清三件事：现有订单什么时候变成收入，新火箭能否重复交付，以及收购后每股还剩多少价值。','Neutron gets much of the attention, while space systems generate most legacy revenue. Iridium adds an operating satellite network. The valuation depends on the timing of contracted sales, repeatable launches and the share count after the acquisition.'),
    sections:[
      {
        title:t('先看现有业务，火箭发射占多少？','How much revenue actually comes from launches?'),
        body:[t('2026 年第三季度，Rocket Lab 的营收同比增长 73%，达到 2.68 亿美元。拆开来看，制造卫星和零部件贡献了约八成收入。Electron 小型火箭和 HASTE 高超音速测试发射只占一部分。','Q3 2026 sales rose 73% to $267.8M. Spacecraft and components accounted for about four fifths of revenue. Small Electron launches and HASTE hypersonic tests were a smaller contributor.')],
        table:[
          t(['2026 年第三季度','营收','占比','同比'],['Q3 2026','Sales','Mix','Growth']),
          t(['航天系统','2.15 亿','80%','+88%'],['Space systems','$214.8M','80%','+88%']),
          t(['发射服务','0.53 亿','20%','+30%'],['Launch services','$53.1M','20%','+30%'])
        ],
        after:[
          t('制造业务的增长部分来自收购，不能全部外推为内生增长。同期营业亏损仍有 7,919 万美元，经营现金流为正 720 万美元。预收款和项目结算会影响单季现金流，因此还需要看交付后的毛利和扣除设备支出后的现金流。','Acquisitions contributed to manufacturing growth. The quarter still showed a $79.2M operating loss despite positive operating cash flow of $7.2M. Customer payments and milestones can move quarterly cash flow. Delivery margins and cash after capital spending are better follow-up tests.'),
          t('截至 9 月底，订单余额 35.73 亿美元，公司预计其中约 33% 在随后 12 个月确认，相当于 11.79 亿美元。该窗口跨越两个财年。12 月新增的 Viasat 合同为 5.91 亿美元、涉及 160 个卫星平台，另有约 10 亿美元选择权。未行权部分不计入确定收入。','At September end, management expected about 33% of $3.573B in backlog, or $1.18B, to convert over the next 12 months. That window spans two fiscal years. December brought a $591M Viasat contract for 160 satellite buses. Roughly $1B of additional options are excluded from firm sales.')
        ],refs:['tenQ','rQ3','buses']
      },
      {
        title:t('Neutron 的三道关口','Three milestones for Neutron'),
        body:[
          t('第一关是入轨。一级推进剂贮箱穹顶在制造中出现缺陷，首飞目标推迟到 2027 年。成功入轨会降低技术不确定性，但首飞本身不能证明商业发射有利润。','First comes orbit. A manufacturing defect in a first-stage tank dome pushed the debut target to 2027. Reaching orbit would reduce technical uncertainty, but one flight tells us little about margins.'),
          t('第二关是交付频率。公司三季度披露 Neutron 已有 16 次任务订单，部分新任务的基础报价达到每次 7,000 万美元。用这个价格做数量级测试，可以看出延迟几次任务对增长目标的影响。','Next comes cadence. The Q3 update cited 16 booked missions and base prices of $70M for several missions. Applying that price illustratively shows how a few delayed missions could change the growth outlook.')
        ],
        table:[
          t(['年付费任务数','按每次 7,000 万美元估算','占原业务 2028 年预测收入'],['Paid flights per year','At $70M each','Share of 2028 legacy forecast']),
          t(['1 次','0.7 亿','4%'],['1','$70M','4%']),
          t(['3 次','2.1 亿','12%'],['3','$210M','12%']),
          t(['5 次','3.5 亿','20%'],['5','$350M','20%'])
        ],
        after:[
          t('第三关是单次利润。制造一枚新箭、翻修回收部件和维持发射场都要花钱。即使拿到同样的订单，低频发射也会让每次任务分摊更多固定成本。上表只用于测试敏感度，实际合同价格和确认时点各异，估值中没有把这些收入再加一次。','Finally, each flight must cover manufacturing, refurbishment and infrastructure. Low cadence spreads fixed costs across fewer missions. These are scale illustrations only. Contracts and recognition dates differ, and the model adds no extra revenue from this table.')
        ],refs:['rQ3','tenQ']
      },
      {
        title:t('收购 Iridium 后，收入增长要分开看','Separating acquired revenue from growth'),
        body:[
          t('2026 年 12 月 17 日完成交割后，Rocket Lab 既卖卫星和发射服务，也向通信用户持续收费。Iridium 的网络能带来经常性现金流，长期仍需更换卫星。内部造星和发射有机会节省成本，但集团内部订单不能再算成对外收入。','The 17 December 2026 closing added recurring network service fees to manufacturing and launch sales. Iridium generates cash but eventually has to replace satellites. In-house production could save costs. Internal orders must be eliminated from consolidated revenue.'),
          t('下表把当时的市场预测作为原有业务估计，再加上并购文件中的 Iridium 管理层预测。这是便于分析的粗略合计，尚未抵销内部交易。等公司披露完整并表数据后，必须先核对预测覆盖范围，避免重复计算。','The bridge treats the market forecast as legacy operations and adds Iridium management estimates from the proxy. This approximation precedes intercompany eliminations. Reconcile forecast coverage to consolidated reporting before updating the model.')
        ],
        table:[
          t(['营收口径','2027 预计','2028 预计','增速'],['Revenue','2027 est.','2028 est.','Growth']),
          t(['原有业务','13.44 亿','17.62 亿','31.1%'],['Legacy','$1.344B','$1.762B','31.1%']),
          t(['Iridium','10.39 亿','10.99 亿','5.8%'],['Iridium','$1.039B','$1.099B','5.8%']),
          t(['简单合计','23.83 亿','28.61 亿','20.1%'],['Combined','$2.383B','$2.861B','20.1%'])
        ],
        after:[t('两块业务增速相差约 25 个百分点，盈利阶段也不同。给整个集团统一套用高成长业务的收入倍数，会把同样的增长溢价给到通信业务。这就是分部估值的原因。','The units differ by roughly 25 percentage points of growth and are at different stages of profitability. A single high-growth sales multiple would grant the same growth premium to the network. We therefore value them separately.')],refs:['closing','proxy','rForecast']
      },
      {
        title:t('交易如何改变现有股东的份额？','How does the deal affect an existing share?'),
        body:[
          t('每股 Iridium 换取 27 美元现金和 0.4 股 RKLB。以 Iridium 10 月约 1.062 亿股估算，现金对价约 28.7 亿美元，还需发行约 4,250 万股。以 Rocket Lab 交割前四季度指引的 6.81 亿加权平均股数为起点，含可转换参与优先股，粗估交割后约 7.24 亿股。','Each Iridium share received $27 and 0.4 RKLB shares. Roughly 106.2M October shares imply about $2.87B cash and 42.5M shares issued. Adding those shares to the 681M pre-close Q4 weighted-average guidance, including participating preferred shares, gives a rough 724M share count.'),
          t('加权平均股数和期末实际股数有差异。模型暂按 2027 年底 7.40 亿股计算，比交割后估计再多约 2.2%。如果后续融资令股数升至 8 亿股，即使公司总价值不变，每股估值也会比基准低 7.5%。','A weighted average differs from a period-end count. We model 740M shares by December 2027, about 2.2% above the estimate. At 800M shares, holding equity value fixed, the per-share result would fall 7.5%.'),
          t('净债务也需要重算。用两家公司三季度末数据近似，Rocket Lab 现金和有价证券约 47 亿美元，扣除现金对价后余约 18 亿美元。Iridium 当时净债务约 21 亿美元。考虑其他负债、交易费用和期间现金变化，模型暂用 5 亿美元集团净债务。它是估计值，需由并表资产负债表复核。','Net debt needs a separate bridge. Q3 cash and securities of about $4.7B less cash consideration leave roughly $1.8B against Iridium’s $2.1B of net debt. Allowing for other liabilities, fees and cash movements, the model uses $500M group net debt pending a consolidated balance sheet.')
        ],refs:['closing','irQ3','rQ3','irCash']
      },
      {
        title:t('为什么原有业务取 18 倍，Iridium 取 10 倍？','Why 18× for the core and 10× for Iridium?'),
        body:[
          t('Iridium 的经营现金流相对成熟。并购文件中，管理层预计 2028 年调整后经营 EBITDA 为 6.33 亿美元。财务顾问曾对 2027 年使用 7.5 至 11.5 倍的参考区间。这里把 10 倍作为下一年度的模型假设，得到 63.3 亿美元企业价值。未来星座更新会消耗现金，因此还要核对设备投入。','Iridium management projected 2028 adjusted operating EBITDA of $633M. The merger adviser used 7.5–11.5× for 2027. Applying an illustrative 10× to the following year gives $6.33B enterprise value. Constellation replacement spending could limit conversion to cash.'),
          t('回看 2024 年，股价从上一年底的 5.53 美元升到 25.47 美元，涨到约 4.6 倍。把股价拆成每股收入 × 市销率，当年每股收入约增长 73%，市销率又从 10.99 倍升到 29.19 倍。假如市场一直给 10.99 倍，年底每股只值约 9.59 美元。投资者可以提前为未来的成功付钱，风险在于相同的好消息能否再让倍数上升。','In 2024 the stock rose from $5.53 to $25.47, about 4.6×. Price equals sales per share times P/S. Implied sales per share rose about 73% while P/S expanded from 10.99× to 29.19×. Holding the multiple at 10.99× would have implied just $9.59 at year-end. Investors can pay for future success early. Can the same news drive another re-rating?'),
          t('这段历史有助于理解股价为什么能跑赢业绩。今天的模型要扣除 Iridium 并计入净债务，所以下文使用原有业务的企业价值倍数，不能把 2024 年的整家公司市销率直接拿来套用。','That history explains how price can outrun operating growth. Today we separate Iridium and include net debt, so the legacy EV/sales multiple below is not directly comparable with the whole company’s 2024 P/S.'),
          t('按快照股价估算，集团股权价值约 415.6 亿美元，加净债务 5 亿、减 Iridium 企业价值 63.3 亿，原有业务隐含企业价值约 357.3 亿美元。除以 2027 年预测收入 13.44 亿，市场已经给了约 26.6 倍。','Snapshot equity value of $41.56B plus $0.5B net debt less $6.33B for Iridium implies $35.73B of legacy enterprise value. Dividing by $1.344B of 2027 sales gives about 26.6×.'),
          t('基准假设首飞有进展，规模化利润尚待验证，因此按 18 倍 2028 年收入估值。这个选择比并购顾问在首飞延期前参考的 20 至 40 倍更保守，但仍然昂贵。按 2028 年预计 EBITDA 2.51 亿美元交叉检查，18 倍收入意味着约 126 倍 EBITDA。它仍要求 2028 年以后发射频率和利润率持续提升。','The base case assumes flight progress with scale economics unproven. At 18× 2028 sales it sits below the adviser’s pre-delay 20–40× reference range. Even so, against $251M of estimated 2028 EBITDA, that implies about 126× EBITDA. Substantial gains in cadence and margins beyond 2028 are still necessary.'),
          t('若再延期且原有业务收入只到 14.5 亿美元，悲观情景用 12 倍，并将 Iridium 下调至 50 亿美元。若成功首飞后有明确的付费任务排期，并能控制单次成本，乐观情景给 25 倍。最值得跟踪的是第二次商业发射间隔、制造毛利和新增股数。','A further delay and $1.45B of legacy sales lead to a 12× stress case with Iridium at $5B. A successful debut, scheduled paid missions and controlled costs support testing 25×. Track the gap between commercial launches, manufacturing margins and issuance.')
        ],refs:['proxy','rForecast','tenQ','rHistory']
      }
    ]
  };
  return { NET, RKLB, references };
}
