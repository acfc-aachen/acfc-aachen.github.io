// The Chinese report is a dated snapshot. The English edition is a section-by-section summary.
const references={
  nv0:["NVIDIA · Quote","https://investor.nvidia.com/stock-info/stock-quote-and-chart/default.aspx"],
  nv1:["NVIDIA · Q3 FY2027","https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx"],
  nv2:["SEC · 10-Q","https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm"],
  nv3:["NVIDIA · Earnings call","https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf"],
  nv4:["MarketScreener","https://ae.marketscreener.com/quote/stock/NVIDIA-CORPORATION-57355629/finances/"],
  nv5:["Stock Analysis","https://stockanalysis.com/stocks/nvda/forecast/"],
  nv6:["Alphabet · Q3 2026","https://abc.xyz/investor/events/event-details/2026/2026-Q3-Earnings-Call-2026-Ujou16CTw9/default.aspx"],
  nv7:["Microsoft · Q1 FY2027","https://www.microsoft.com/en-us/Investor/events/fy-2027/earnings-fy-2027-q1"],
  nv8:["NVIDIA · CFO","https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4"],
  nv9:["NVIDIA · Nov 12","https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-CEO-Transition/"],
  nv10:["NVIDIA · Nov 23","https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Board-Reinstates-Jensen-Huang-as-President-CEO-and-Board-Director/"],
  nv11:["Reuters · S&P","https://www.reuters.com/technology/sp-downgrades-nvidia-rating-aa--2026-12-22/"],
  nv12:["Reuters · 10-Q","https://www.reuters.com/business/nvidia-filing-calms-investor-fears-over-restatement-worries-linger-2026-12-10/"],
  nv13:["AAPL","https://acfc-aachen.github.io/valuation/#AAPL"]
};

const zh={
  intro:["我研究了一下 NVIDIA（NVDA），我觉得它可能是我们目前研究的这些公司里，**市场预期和实际盈利能力之间存在最大分歧的一家公司。**","尤其是和刚刚研究的 Apple 放在一起看，非常有意思。苹果目前的估值需要未来持续交出优秀的业绩才能支撑，而英伟达目前的股价已经在很大程度上反映了市场对 AI 投资周期结束的担忧。","但是，研究完它最新的财报之后，我也理解为什么市场愿意给它这么低的估值了。英伟达的商业模式正在发生一些非常值得警惕的变化。"],
  sections:[
    { prefix:"一、", title:"先说我的估值结论", refs:["nv0","nv2"], body:[
      "以 **2026 年 12 月 24 日收盘价 141.83 美元**为基准，当前市值约 3.4 万亿美元。",
      "我对英伟达 2027 年底的估值如下。",
      {"table":[["情景","2027 年底股价","潜在股价回报"],["悲观","$70.79","-50.1%"],["**基准**","**$196.10**","**+38.3%**"],["乐观","$371.07","+161.6%"]]},
      {"table":[["估值指标","我的判断"],["当前股价","$141.83"],["当前合理价值（按11%折现）","$177.56"],["2027 年底基准估值","$196.10"],["基准情景含股息回报","+39.0%"],["要求15%回报的买入参考价","$171.39"],["当前估值位置","**偏悲观，存在低估**"],["估值不确定性","极高"]]},
      "不过，我认为有必要先解释一下为什么英伟达会从一家看起来非常昂贵的公司，变成一家看起来只有个位数远期市盈率的公司。"
    ] },
    { prefix:"二、", title:"英伟达现在到底有多便宜？", refs:["nv4","nv5"], body:[
      "先看一下过去几年的财务表现。",
      "金额单位均为亿美元，每股收益除外。",
      {"table":[["财年","营业收入","同比增长","GAAP EPS"],["FY2023","270","0.2%","$0.17"],["FY2024","609","126%","$1.19"],["FY2025","1,305","114%","$2.94"],["FY2026","2,159","65%","$4.90"],["FY2027E","4,234","96%","$10.32"],["FY2028E","7,269","72%","$16.37"],["FY2029E","9,228","27%","$20.97"]]},
      "后三年采用 MarketScreener 汇总的市场预测，实际结果可能与预测存在较大差异。",
      "这里需要特别注意英伟达的财年。",
      {"table":[["英伟达财年","大致对应自然年"],["FY2027","2026年2月—2027年1月"],["FY2028","2027年2月—2028年1月"],["FY2029","2028年2月—2029年1月"]]},
      "所以，如果我们站在2027年底给英伟达估值，应该主要看 FY2029 的盈利能力。",
      "按照当前股价计算：",
      {"math":["PE = {P|EPS}"]},
      {"table":[["盈利口径","当前对应市盈率"],["FY2026 实际盈利","28.9倍"],["FY2027 预期盈利","13.7倍"],["FY2028 预期盈利","**8.7倍**"],["FY2029 预期盈利","**6.8倍**"]]},
      "你可以想象一下，一家拥有全球最重要的 AI 计算平台、毛利率超过70%、未来一年预计增长超过70%的公司，现在只有8.7倍远期市盈率。",
      "如果这些预测真的能够兑现，英伟达显然非常便宜。",
      "**问题在于，市场究竟有多相信这些预测？**"
    ] },
    { prefix:"三、", title:"为什么英伟达能够赚这么多钱？", refs:["nv1"], body:[
      "我认为理解英伟达，需要从整个 AI 产业链的利润分配开始。",
      {"table":[["产业链环节","代表企业","主要收入来源"],["AI 应用","OpenAI、Anthropic","订阅、API"],["云计算","Microsoft、Amazon、Google","算力租赁"],["AI 计算平台","NVIDIA","GPU、网络、系统"],["芯片制造","TSMC","晶圆代工、先进封装"],["半导体设备","ASML","光刻机及服务"],["存储","SK Hynix、Micron","HBM等存储产品"]]},
      "在这条产业链中，英伟达目前占据了一个非常有利的位置。",
      "假设一家 AI 公司需要建设一座数据中心。",
      "它首先需要融资，然后购买服务器、租赁土地、建设供电系统、安装冷却设备，最后才能把算力投入使用。",
      "而英伟达通常在交付计算设备时，就可以按照合同条件确认收入。",
      "至于客户未来能不能通过 AI 服务收回这些投资，原本主要由客户承担。",
      "这就是为什么过去几年，我们看到 Google、Microsoft、Amazon 的资本开支迅速增长，而英伟达的利润率却高得惊人。",
      {"heading":"英伟达最新季度的盈利能力"},
      "2026年11月公布的 FY2027 Q3 财报如下。",
      {"table":[["指标","单季度"],["营业收入","1,158亿美元"],["收入同比增长","103%"],["营业成本","292亿美元"],["毛利润","867亿美元"],["毛利率","74.8%"],["营业利润","775亿美元"],["营业利润率","66.9%"],["净利润","653亿美元"],["净利率","56.4%"]]},
      "数据来自英伟达最新季度财报。",
      "也就是说，英伟达每销售100美元的产品，大约能够获得：",
      {"list":["75美元毛利润","67美元营业利润","56美元净利润"]},
      "对于一家销售实体硬件的公司来说，这种盈利能力非常罕见。",
      "不过，我不会把这样的利润率直接外推十年。",
      "因为如此高的利润率本身就会吸引竞争。"
    ] },
    { prefix:"四、", title:"英伟达真正的护城河是什么？", refs:["nv1","nv3"], body:[
      "很多人会简单地认为英伟达的护城河是 CUDA。",
      "我觉得 CUDA 只是其中一部分。",
      "英伟达目前至少有四层竞争优势。",
      {"heading":"1. CUDA 和开发者生态"},
      "大量 AI 框架、算子库、工程工具和已有代码都围绕 NVIDIA GPU 进行了优化。",
      "即使竞争对手能够生产出理论性能相似的芯片，客户也需要考虑：",
      {"list":["软件迁移成本","工程师培训成本","调试成本","实际计算利用率","产品可靠性","新模型的兼容速度"]},
      "对于一年投入数十亿美元训练模型的企业，节省10%的芯片采购成本，却因此延迟几个月推出新模型，可能得不偿失。",
      {"heading":"2. 从单颗 GPU 扩展至整套系统"},
      "现在英伟达销售的产品已经涉及：",
      {"list":["GPU","CPU","NVLink","网络交换机","InfiniBand","Spectrum-X","整机柜计算系统","软件及系统管理工具"]},
      "最新的 Vera Rubin NVL72 已经开始交付，并进入多家云服务商的基础设施。",
      "当一个 AI 集群包含数万甚至更多颗 GPU 时，通信效率、网络拓扑、设备故障和集群调度都会影响最终使用成本。",
      "客户最终关心的是：",
      {"math":["单位有效计算成本 = {系统全生命周期成本|有效计算产出}"]},
      "即使竞争对手的单颗芯片便宜20%，只要系统的实际计算效率更低，整体经济性仍可能落后。",
      {"heading":"3. 产品迭代速度"},
      "英伟达目前的产品路线覆盖 Blackwell、Vera Rubin、Rubin Ultra 和 Feynman。",
      "管理层在最新电话会议上表示，计划在2027年推出 Rubin Ultra，2028年推出 Feynman。",
      "这会让竞争对手面临一个问题。",
      "当他们终于追上英伟达上一代产品时，英伟达可能已经开始交付下一代产品。",
      {"heading":"4. 供应链控制能力"},
      "英伟达拥有非常强的资金实力，可以提前锁定先进制程、先进封装和关键零部件产能。",
      "这一点过去是竞争优势。",
      "但现在也逐渐成为了它最大的风险之一，后面会详细讨论。"
    ] },
    { prefix:"五、", title:"英伟达最大的竞争对手可能是自己的客户", refs:["nv6","nv3"], body:[
      "如果让我选择未来五年对 NVIDIA 威胁最大的企业，我会非常关注 Google、Amazon 和其他具备自研芯片能力的大型客户。",
      "原因很简单。",
      "当一家供应商拥有超过70%的毛利率，而客户每年又需要向它采购数百亿美元的产品时，客户天然具有强烈的垂直整合动力。",
      {"table":[["企业","自研或替代方案"],["Google","TPU"],["Amazon","Trainium、Inferentia"],["Microsoft","Maia"],["Meta","MTIA"],["AMD","Instinct GPU"],["Broadcom","定制 ASIC"]]},
      "假设一家云计算公司每年需要采购500亿美元的 AI 芯片。",
      "如果它能够通过自研芯片降低25%的综合成本，即使只替代一半采购量，每年也可能节省：",
      {"math":["500 × 50% × 25% = 62.5亿美元"]},
      "这足以支撑一支规模相当庞大的芯片研发团队。",
      {"heading":"训练和推理需要分开看"},
      "我认为英伟达在不同应用场景下的竞争优势有明显差异。",
      {"table":[["应用场景","英伟达竞争优势"],["前沿模型训练","极强"],["新模型研发","极强"],["通用云计算 GPU","很强"],["多模型混合推理","较强"],["大规模固定模型推理","面临较大竞争"],["高度标准化专用任务","更容易受到 ASIC 替代"]]},
      "未来 AI 市场规模可能持续扩大，但英伟达占整个 AI 计算支出的比例未必持续上升。",
      "这也是为什么我在估值时会假设它未来的毛利率有所下降。"
    ] },
    { prefix:"六、", title:"AI 的需求真的会持续增长吗？", refs:["nv6","nv7"], body:[
      "这是整个估值模型中最重要的问题。",
      "我们研究 Google、Microsoft 和 Amazon 时已经发现，AI 资本开支正在显著影响这些企业的自由现金流。",
      "现在从英伟达的角度反过来看，同一笔资本开支恰恰是它的收入来源之一。",
      "例如：",
      {"list":["Alphabet 对2026年的资本开支指引为1,950亿至2,050亿美元，并预计2027年继续显著增加。","Microsoft 预计2026自然年资本开支约1,700亿美元，并预计随后进一步加速。","Alphabet 最新披露的 Google Cloud 合同积压金额达到5,610亿美元。"]},
      "这些数据说明，至少从客户目前的建设计划来看，AI 基础设施需求依然强劲。",
      "但是我们不能简单地把这些公司的资本开支全部视为英伟达的潜在收入。",
      "一座 AI 数据中心的投资还包括：",
      {"list":["土地与建筑","电力设施","冷却系统","存储设备","CPU","网络设备","自研加速器"]},
      "因此，英伟达未来的收入可以简化为：",
      {"math":["R[NVDA] = CapEx[AI] × S[计算设备] × S[NVDA] + R[其他]"]},
      "这里存在三个独立的风险。",
      {"ordered":["AI 总资本开支增长放缓。","数据中心中计算设备的投资占比下降。","英伟达的市场份额下降。"]},
      "即使 AI 行业继续快速增长，英伟达的营收也可能出现阶段性停滞。"
    ] },
    { prefix:"七、", title:"我认为目前市场最担心的是 AI 投资回报率", refs:["nv6"], body:[
      "我们做一个非常简单的经济性分析。",
      "假设一家云服务商购买了价值100亿美元的 AI 计算设备。",
      "假设：",
      {"list":["设备经济寿命为4年","资本成本为10%","年度电力和运营费用为15亿美元","不考虑残值和税收"]},
      "使用资本回收系数：",
      {"math":["CRF = {r(1+r)^(n)|(1+r)^(n)−1}"]},
      "代入：",
      {"math":["CRF = {0.1(1.1)^(4)|(1.1)^(4)−1} = 31.55%"]},
      "那么每年需要回收的资本成本为：",
      {"math":["100 × 31.55% = 31.55亿美元"]},
      "再加上运营费用：",
      {"math":["31.55 + 15 = 46.55亿美元"]},
      "也就是说，每投资100亿美元的设备，每年需要产生约46.55亿美元的收入，才刚好满足上述投资回报要求。",
      "如果设备实际经济寿命只有3年呢？",
      {"table":[["经济寿命","每年所需收入"],["3年","55.21亿美元"],["4年","46.55亿美元"],["5年","41.38亿美元"],["6年","37.96亿美元"]]},
      "这里尤其值得注意的是，Alphabet 目前表示服务器和网络设备通常按照六年的使用寿命进行折旧。",
      "如果未来 AI 芯片的更新速度导致实际经济寿命短于会计折旧年限，那么云计算企业目前披露的利润可能高估了部分设备的长期经济回报。",
      "一旦客户发现新增 GPU 投资无法获得足够的资本回报率，就有动力削减采购。",
      "而这会直接影响英伟达。"
    ] },
    { prefix:"八、", title:"英伟达现在还有一个以前没有这么严重的问题", refs:["nv2","nv3"], body:[
      {"heading":"它正在越来越深地参与客户融资"},
      "这是我阅读英伟达最新10-Q之后，最值得重视的发现之一。",
      "截至2026年10月25日，英伟达披露了以下投资与承诺。",
      {"table":[["项目","金额"],["供应链及产能采购承诺","3,900亿美元"],["已持有股权投资","1,140亿美元"],["股权投资承诺","200亿美元"],["新型云计算服务商相关承诺","320亿美元"],["各类担保总额","约1,180亿美元"],["其中 SB Energy 相关担保","最高1,050亿美元"],["数据中心租赁及云服务承诺","超过1,000亿美元"]]},
      "这些项目的性质、期限及触发条件各不相同，存在包含关系，不能简单加总为负债。",
      "为什么这件事情很重要？",
      "我们可以将两种商业模式进行比较。",
      {"heading":"过去的商业模式"},
      "客户融资建设数据中心，向英伟达购买 GPU，英伟达交付产品并收款。",
      "客户承担后续的数据中心利用率和投资回报风险。",
      {"heading":"现在部分业务的商业模式"},
      "英伟达投资 AI 公司，支持部分数据中心项目融资，提供担保或承诺购买部分云计算容量，同时向相关生态系统销售计算设备。",
      "这样一来，英伟达除了获得硬件销售利润，也开始承担部分客户和基础设施的经济风险。",
      "举个简化的例子。",
      "假设：",
      {"list":["英伟达投资一家 AI 公司100亿美元。","这家公司通过融资和投资获得500亿美元。","随后采购300亿美元的英伟达设备。","英伟达按照70%毛利率获得210亿美元毛利润。"]},
      "从利润表来看，这是一笔非常成功的交易。",
      "但如果这家 AI 公司最终无法盈利，英伟达还需要考虑：",
      {"list":["100亿美元股权投资可能减值","部分应收账款可能无法收回","相关担保可能被触发","后续采购订单可能取消","已锁定的供应链产能可能过剩"]},
      "这类安排本身并不证明收入存在问题，但确实会改变利润的风险属性。",
      "**我认为英伟达目前应该获得的估值倍数，需要反映它正在承担的部分融资风险。**"
    ] },
    { prefix:"九、", title:"3,900亿美元的采购承诺意味着什么？", refs:["nv2","nv1"], body:[
      "这一项尤其让我在意。",
      "英伟达是一家 Fabless 公司，没有自己建设大量先进制程晶圆厂。",
      "过去我们会因此认为它拥有轻资产的商业模式。",
      "但如果一家企业提前承诺购买3,900亿美元的产能和零部件，那么即使这些工厂没有出现在它的资产负债表上，它也承担了一部分产能利用率风险。",
      "我们用最新季度的数据做一个规模比较。",
      "单季度营业成本约292亿美元。",
      "年化营业成本：",
      {"math":["292 × 4 = 1,168亿美元"]},
      "采购承诺相当于当前年化营业成本的：",
      {"math":["{3,900|1,168} = 3.34"]},
      "当然，这并不意味着英伟达已经无条件购买了未来3.34年的所有库存。采购承诺涉及不同期限、产品和合同条款，而且未来营业成本也会随着收入增长。",
      "但是，它能够说明英伟达对于未来需求做出了非常激进的准备。",
      "如果未来需求持续增长，这是巨大的竞争优势。",
      "如果需求突然下降，可能出现：",
      {"list":["库存减值","超额采购损失","产品降价","毛利率下降","现金流恶化"]},
      "最新10-Q已经披露，FY2027前三季度针对库存和超额采购义务计提的准备约为29亿美元，期间也存在部分转回。",
      "这也是为什么我不会简单地把英伟达当成一家拥有70%毛利率的软件公司来估值。"
    ] },
    { prefix:"十、", title:"英伟达的净利润存在一个容易忽视的问题", refs:["nv1","nv2"], body:[
      "我们来看 FY2027 前三个季度的累计利润。",
      {"table":[["项目","金额"],["营业收入","2,937亿美元"],["毛利润","2,200亿美元"],["营业利润","1,948亿美元"],["其他净收益","256亿美元"],["税前利润","2,204亿美元"],["净利润","1,833亿美元"]]},
      "其中，股权证券净收益约255亿美元。",
      "这意味着英伟达部分利润来自投资资产的价值变化。",
      "如果我们按照17%的税率，粗略剔除这些股权投资收益：",
      {"math":["NI[核心] = NI[GAAP] − G[投资] × (1−T)","= 1,833 − 255 × 83%","≈ 1,621亿美元"]},
      "也就是大约11.5%的报告净利润来自这部分税后投资收益估算。",
      "未来这些股权投资可能继续升值，也可能发生减值。",
      "因此，我在后面的估值中不会把这些投资收益作为可持续的主营盈利进行资本化。",
      "这也是为什么我更愿意自己从营业收入和营业利润率推导 EPS。"
    ] },
    { prefix:"十一、", title:"自由现金流为什么没有利润增长得那么好？", refs:["nv1","nv2","nv8"], body:[
      "这是另一个非常重要的问题。",
      {"table":[["FY2027前三季度","金额"],["GAAP净利润","1,833亿美元"],["经营现金流","1,227亿美元"],["资本开支及相关本金支付","90亿美元"],["自由现金流","1,137亿美元"],["股权激励费用","60亿美元"]]},
      "数据来自公司财报和现金流量表。",
      "自由现金流转化率：",
      {"math":["FCF Conversion = {FCF|Net Income}","= {1,137|1,833} = 62.0%"]},
      "即使剔除前面所说的股权投资收益：",
      {"math":["{1,137|1,621} = 70.1%"]},
      "对于这样一家看起来极度轻资产、利润率极高的企业，这个数字其实没有想象中那么优秀。",
      {"heading":"钱去了哪里？"},
      {"table":[["经营性资金变化","现金流影响"],["应收账款增加","-426亿美元"],["库存增加","-184亿美元"],["预付费用及其他资产","-78亿美元"],["应付账款增加","+86亿美元"],["其他流动负债增加","+97亿美元"]]},
      "高速增长需要更多营运资金，这本身是正常现象。",
      "但是我比较关心应收账款。",
      "最新季度结束时，英伟达的应收账款已经达到810亿美元，应收账款周转天数从60天增加到了64天。公司解释其中包括 Rubin 出货时间分布，以及部分投资级客户大型合同付款期限的延长。",
      "如果未来营业收入增长放缓，应收账款周转天数却继续上升，那么就需要提高警惕。"
    ] },
    { prefix:"十二、", title:"还有一个比传统自由现金流更值得关注的指标", refs:["nv2"], body:[
      "英伟达前三季度购买了约581亿美元的股权证券，同时出售股权证券获得约95亿美元。",
      "这部分资金通常列在投资活动现金流中，传统 FCF 并不会扣除。",
      "如果我们额外观察一个指标：",
      {"math":["FCF[扣除净股权投资后] = FCF − 股权购买 + 股权出售"]},
      "代入：",
      {"math":["= 1,137 − 581 + 95","= 651亿美元"]},
      "与1,833亿美元的账面净利润相比，差距非常大。",
      "当然，这651亿美元也不能直接视为英伟达的真实盈利能力。",
      "因为股权投资仍然拥有资产价值，未来可能产生回报，并且部分投资是可选择的。",
      "但它反映出一个变化：",
      "如果英伟达未来需要持续投入大量资金来支持整个 AI 生态系统，那么能够自由用于分红和回购的现金，就会明显低于传统 FCF 所显示的数字。",
      "这也是我在估值时会给予额外折价的原因。"
    ] },
    { prefix:"十三、", title:"股权激励和股票回购", refs:["nv1","nv2","nv3"], body:[
      "这一点和我们之前研究 Cloudflare 时很不一样。",
      "英伟达 FY2027 前三季度股权激励费用约60亿美元。",
      "占收入比例：",
      {"math":["{60|2,937} = 2.0%"]},
      "对于一家高科技企业而言，这个比例是完全可以接受的。",
      "同时，它拥有非常强的股票回购能力。",
      "最新季度：",
      {"list":["股票回购约220亿美元。","现金股息约60亿美元。","剩余股票回购授权约2,273亿美元。","管理层计划在 FY2028 结束前执行现有回购授权。"]},
      "假设未来能够以平均160美元的价格完成2,273亿美元回购：",
      {"math":["回购股数 = {2,273|160} = 14.21亿股"]},
      "与目前约240亿股相比，相当于5.9%。",
      "即使考虑到股权激励和回购时点，我认为未来两年稀释后平均股数下降至230亿股左右具有一定合理性。",
      "而且，英伟达从 FY2027 开始，调整后的非 GAAP 盈利也已经包含股权激励费用。",
      "所以这里不需要再对基于 GAAP 营业费用推导的 EPS 重复扣除 SBC。"
    ] },
    { prefix:"十四、", title:"为什么最近英伟达会跌得这么厉害？", refs:["nv0","nv9","nv10","nv2","nv11","nv12"], body:[
      "除了 AI 资本开支和融资风险以外，最近还出现了非常重要的公司治理问题。",
      "2026年11月4日，英伟达股价仍然在200美元附近，12月16日一度收于123.28美元。",
      "期间发生了几件重要事情。",
      {"list":["黄仁勋在11月12日辞去 CEO 等职务，随后在11月23日重新被任命。","公司延迟提交季度报告。","最新10-Q披露了财务报告内部控制方面的重大缺陷。","美国政府相关调查及出口管制风险持续存在。","12月22日，标普将英伟达长期发行人信用评级从 AA 下调至 AA-。"]},
      "这里需要区分两个问题。",
      "目前已经提交的10-Q没有显示此前财务报表因此需要重述，但公司明确承认内部控制存在重大缺陷，相关调查也带来了持续的不确定性。",
      "这件事情对估值的影响非常直接。",
      "假设一家公司的 EPS 为15美元。",
      {"table":[["市盈率","股价"],["25倍","$375"],["20倍","$300"],["15倍","$225"],["12倍","$180"],["10倍","$150"],["8倍","$120"]]},
      "即使盈利预测完全不变，只要市场开始要求更高的风险补偿，股价也可以出现非常大的跌幅。",
      "所以我觉得最近这轮下跌中，除了盈利预期的变化，还有很重要的一部分来自市场对公司治理和盈利质量的重新定价。"
    ] },
    { prefix:"十五、", title:"接下来我们自己预测英伟达的营业收入", refs:["nv1","nv3","nv4"], body:[
      {"heading":"第一步，FY2027 的营业收入"},
      "前三季度实际收入：",
      {"math":["R[Q1-Q3] = 2,936.81亿美元"]},
      "管理层第四季度收入指引为1,300亿美元，上下浮动3%，并且没有假设来自中国的数据中心计算收入。",
      "第四季度还会比正常季度多一周。",
      "所以：",
      {"math":["R[FY2027] = R[Q1-Q3] + R[Q4]","= 2,936.81 + 1,300","= **4,236.81亿美元**"]},
      "这个数字目前具有比较高的可见度。",
      {"heading":"第二步，FY2028 的营业收入"},
      "管理层在最新电话会议上预计 FY2028 营收增长约75%。",
      "如果完全采用管理层预测：",
      {"math":["R[FY2028] = 4,236.81 × 1.75","= **7,414亿美元**"]},
      "华尔街目前的预测约为7,269亿美元。",
      "我对这个数字稍微保守一些。",
      "因为从第四季度1,300亿美元的收入增长到全年7,414亿美元，意味着 FY2028 平均每个季度需要实现1,854亿美元收入。",
      "而且当前季度还有额外一周。",
      "我希望在预测中为以下风险预留空间：",
      {"list":["部分数据中心建设延期","电力和基础设施限制","大客户采购计划调整","出口限制扩大","客户融资环境恶化","产品迭代期间的交付波动"]},
      "因此，我的基准预测是：",
      {"math":["**R[FY2028] = 6,400亿美元**"]},
      "同比增长约51%。",
      {"heading":"第三步，FY2029 的营业收入"},
      "这是对2027年底估值影响最大的数字。",
      "我不认为英伟达能够无限期保持50%以上的增长速度。",
      "如果 FY2028 年底单季度收入已经接近1,800亿美元，那么即使 FY2029 基本没有季度环比增长，也可以获得7,000亿美元左右的全年收入。",
      "因此，我的基准情景假设 AI 基础设施投资在2027年继续快速增长，但进入2028年之后逐步进入消化产能的阶段。",
      {"table":[["财年","市场预测","我的基准预测","差异"],["FY2027","4,234亿","4,237亿","基本一致"],["FY2028","7,269亿","6,400亿","-12%"],["FY2029","9,228亿","7,000亿","-24%"]]},
      "也就是说，**即使我认为市场对 FY2029 的营收预测高估了大约四分之一，我仍然认为英伟达目前有一定低估。**"
    ] },
    { prefix:"十六、", title:"从业务部门进一步拆分收入", refs:["nv2"], body:[
      "最新季度英伟达的业务组成如下。",
      {"table":[["业务","单季度收入","同比增长"],["Hyperscale，大型云服务商","601亿","71%"],["AI Clouds、工业及企业","475亿","195%"],["Edge Computing","82亿","42%"],["合计","1,158亿","103%"]]},
      "数据来自最新10-Q。",
      "可以看到，现在英伟达的数据中心业务已经占总营收的92.9%。",
      "它本质上已经是一家高度集中于 AI 基础设施的企业。",
      "我的基准预测拆分如下。",
      {"table":[["业务","FY2028E","FY2029E"],["大型云服务商","3,500亿","3,800亿"],["AI云、工业及企业","2,520亿","2,780亿"],["边缘计算","380亿","420亿"],["**总营收**","**6,400亿**","**7,000亿**"]]},
      "我对第二部分业务尤其谨慎。",
      "因为其中包含部分新兴 AI 云服务商和前沿模型公司相关需求，这些客户的融资能力、资产负债表和持续盈利能力，可能不如 Microsoft、Google、Amazon 稳定。"
    ] },
    { prefix:"十七、", title:"未来毛利率能够维持在75%吗？", refs:["nv1","nv3"], body:[
      "我认为长期维持75%有一定难度。",
      "管理层已经给出了一个很重要的信号。",
      {"table":[["时间","毛利率"],["FY2027 Q2实际","75.0%"],["FY2027 Q3实际","74.8%"],["FY2027 Q4指引","71%–72%"],["FY2028管理层预期","72%–73%"]]},
      "管理层将部分利润率压力归因于供应成本、原有客户订单定价和产品转换等因素。",
      "我认为长期还会受到以下因素影响。",
      {"list":["HBM及先进封装成本","TSMC先进制程价格","整机柜系统中低毛利硬件的占比","AMD和定制芯片竞争","大客户议价能力","过剩库存及采购承诺"]},
      "所以我的模型采用：",
      {"table":[["财年","基准毛利率"],["FY2027","约74%"],["FY2028","71%"],["FY2029","69%"]]},
      "69%的毛利率仍然非常优秀，但已经比当前低了接近6个百分点。"
    ] },
    { prefix:"十八、", title:"计算2027年和2028年的盈利能力", refs:["nv4","nv2"], body:[
      "接下来我们正式建立盈利模型。",
      "原始公式：",
      {"math":["Gross Profit = Revenue × Gross Margin","Operating Income = Gross Profit − OPEX","Net Income = (Operating Income + Other Income) × (1−Tax)","EPS = {Net Income|Diluted Shares}"]},
      "为了避免依赖股权投资收益，我将正常化营业外净收益简化为零。",
      {"heading":"FY2028 基准情景"},
      {"table":[["参数","假设"],["营业收入","6,400亿美元"],["毛利率","71%"],["营业费用","540亿美元"],["税率","17%"],["稀释后股数","236亿股"]]},
      "营业利润：",
      {"math":["6,400 × 71% − 540 = 4,004"]},
      "净利润：",
      {"math":["4,004 × 83% = 3,323.32"]},
      "每股收益：",
      {"math":["EPS[FY2028] = {(6,400 × 0.71 − 540) × 0.83|236}","= **14.08美元**"]},
      {"heading":"FY2029 基准情景"},
      {"table":[["参数","假设"],["营业收入","7,000亿美元"],["毛利率","69%"],["营业费用","650亿美元"],["税率","17%"],["稀释后股数","230亿股"]]},
      "营业利润：",
      {"math":["7,000 × 69% − 650 = 4,180"]},
      "净利润：",
      {"math":["4,180 × 83% = 3,469.4"]},
      "每股收益：",
      {"math":["EPS[FY2029] = {(7,000 × 0.69 − 650) × 0.83|230}","= **15.0843美元**"]},
      "与市场比较：",
      {"table":[["财年","市场EPS预测","我的核心EPS预测"],["FY2028","$16.37","$14.08"],["FY2029","$20.97","$15.08"]]},
      "我的 FY2029 盈利预测比市场低大约28%。"
    ] },
    { prefix:"十九、", title:"应该给英伟达多少倍 PE？", refs:["nv2","nv3"], body:[
      "我觉得这是整个分析中最有争议的一部分。",
      "如果英伟达能够长期保持技术领先、稳定的市场份额和20%以上的盈利增长，那么20至25倍 PE 完全可以讨论。",
      "但是我不愿意在基准情景下直接使用这么高的倍数。",
      "因为英伟达仍然具有非常明显的周期性。",
      "我尤其担心以下风险同时发生：",
      {"list":["AI 资本开支进入消化期","GPU 供给从短缺转向过剩","云计算企业削减订单","高毛利率下降","股权投资出现减值","采购承诺变成库存压力"]},
      "如果这些事情发生在同一年，英伟达可能同时遭遇盈利下降和估值倍数下降。",
      "也就是典型的戴维斯双杀。",
      "因此，我会采用以下估值区间。",
      {"table":[["企业所处状态","我愿意给予的远期PE"],["严重周期下行","8–10倍"],["高利润但增长停滞","10–12倍"],["技术领先、增长正常化","13–16倍"],["AI继续高增长","17–22倍"],["长期平台垄断得到验证","23–28倍"]]},
      "我的基准选择为 **13倍远期PE**。",
      "这个倍数也可以通过下面的现金流折现模型进行验证。"
    ] },
    { prefix:"二十、", title:"2027年底的基准估值", refs:["nv0","nv1"], body:[
      "原始公式：",
      {"math":["P[2027] = EPS[FY2029] × PE[Forward]"]},
      "展开之后：",
      {"math":["P[2027] = {(R[FY2029] × GM − OPEX) × (1−T)|Shares} × PE"]},
      "代入：",
      {"math":["P[2027] = {(7,000 × 0.69 − 650) × 0.83|230} × 13","**P[2027] = 196.10美元**"],"formula":"P[2027] = {(7,000 × 0.69 − 650) × 0.83|230} × 13","rule":"nvTarget"},
      "相对于目前141.83美元：",
      {"math":["Return = {196.10|141.83} − 1","= **38.3%**"]},
      "如果未来一年继续维持每季度0.25美元的股息，那么全年股息为1美元。",
      {"math":["Total Return = {196.10 + 1|141.83} − 1","= **39.0%**"]},
      "这里采用 FY2029 作为2027年底未来十二个月盈利的近似值，存在约一个月的财年偏移。"
    ] },
    { prefix:"二十一、", title:"完整的悲观、基准和乐观情景", refs:["nv4","nv3"], body:[
      "我认为对于英伟达这种高不确定性股票，只给一个目标价的意义比较有限。",
      {"table":[["参数","悲观","基准","乐观"],["FY2028营收（亿美元）","5,100","6,400","7,400"],["FY2029营收（亿美元）","4,300","7,000","9,200"],["FY2029收入增长","-15.7%","+9.4%","+24.3%"],["毛利率","60%","69%","73%"],["营业费用（亿美元）","550","650","720"],["税率","17%","17%","17%"],["股数（亿股）","238","230","228"],["净利润（亿美元）","1,685","3,469","4,977"],["EPS","$7.08","$15.08","$21.83"],["远期PE","10倍","13倍","17倍"],["**2027年底目标价**","**$70.79**","**$196.10**","**$371.07**"],["**股价回报**","**-50.1%**","**+38.3%**","**+161.6%**"]]},
      {"heading":"悲观情景"},
      "AI 基础设施出现明显过剩，客户削减采购，毛利率下降，部分融资支持产生损失压力。",
      {"math":["P = {(4,300 × 0.60 − 550) × 0.83|238} × 10","= **70.79美元**"]},
      {"heading":"乐观情景"},
      "管理层基本兑现其增长指引，AI 推理需求继续爆发，英伟达维持较高的市场份额和利润率，公司治理风险逐渐消退。",
      {"math":["P = {(9,200 × 0.73 − 720) × 0.83|228} × 17","= **371.07美元**"]},
      "值得注意的是，我的乐观情景收入仅仅接近目前华尔街的平均收入预测，并没有额外假设极端增长。"
    ] },
    { prefix:"二十二、", title:"如果英伟达的估值倍数完全不恢复呢？", refs:["nv0","nv4"], body:[
      "这一点我觉得特别值得讨论。",
      "因为我们之前分析 RKLB 时，也讨论过如果估值倍数保持不变，公司未来值多少钱。",
      "按照我自己的 FY2028 EPS 预测，目前英伟达的远期 PE 为：",
      {"math":["PE[当前] = {141.83|14.0819} = 10.07"]},
      "假如到了2027年底，市场仍然只愿意给它10.07倍远期PE。",
      "那么：",
      {"math":["P[2027] = 15.0843 × 10.07","= **151.93美元**"]},
      "对应股价回报仅为：",
      {"math":["{151.93|141.83} − 1 = 7.1%"]},
      "这个结果非常重要。",
      {"table":[["情景","2027年底股价","股价回报"],["估值倍数保持不变","$151.93","+7.1%"],["PE恢复至12倍","$181.01","+27.6%"],["PE恢复至13倍","$196.10","+38.3%"],["PE恢复至15倍","$226.27","+59.5%"],["PE恢复至20倍","$301.69","+112.7%"]]},
      "**我的基准情景中，大约81%的预期股价上涨金额来自估值倍数恢复。**",
      "所以，虽然英伟达当前看起来便宜，但基准情景下38%的上涨空间，在很大程度上依赖市场重新建立对它的信任。",
      "这是投资这家公司时必须理解的一点。"
    ] },
    { prefix:"二十三、", title:"用现金流折现模型验证13倍PE是否合理", refs:["nv1","nv2"], body:[
      "为了避免13倍PE成为一个完全主观的数字，我们再用一个简化的股东现金流折现模型进行交叉验证。",
      "站在2027年底，假设：",
      {"table":[["参数","基准假设"],["FY2029核心EPS","$15.0843"],["可持续股东现金流转化率","85%"],["未来五年预测期内年增长率","7%"],["股权折现率","11%"],["永续增长率","3.5%"]]},
      "这里的85%代表我假设未来营运资金压力逐步缓解，且持续性股权投资和其他必要资金投入受到控制。",
      "第一年每股现金流为：",
      {"math":["FCFE[1] = EPS[1] × 85%","= 15.0843 × 0.85 = 12.82"]},
      "折现公式：",
      {"math":["P[2027] = ∑[t=1]^(5) {FCFE[t]|(1+r)^(t)} + {FCFE[5](1+g)|(r−g)(1+r)^(5)}"]},
      "代入上述假设：",
      {"math":["**P[2027]^(DCF) ≈ 191.38美元**"]},
      "对应的隐含远期PE为：",
      {"math":["{191.38|15.0843} = 12.69"]},
      "与我选择的13倍PE非常接近。",
      {"heading":"现金流敏感性分析"},
      "保持其他参数不变：",
      {"table":[["现金流转化率","折现率10%","折现率11%","折现率12%"],["70%","$182.29","$157.61","$138.74"],["85%","$221.35","**$191.38**","$168.47"],["90%","$234.37","$202.64","$178.38"]]},
      "这张表也说明了为什么我如此关心英伟达的现金流质量。",
      "如果它未来仍然只能把70%的核心盈利转化为可供股东使用的现金，同时投资者要求12%的风险回报，那么2027年底的估值只有约139美元。",
      "几乎就是今天的股价。",
      "因此，目前英伟达的低估程度，非常依赖未来现金流改善的情况。",
      "这个简化DCF没有单独加入现有股权投资的资产价值，也没有逐项估算所有担保的预期损失，所以应当作为估值交叉验证使用。"
    ] },
    { prefix:"二十四、", title:"反过来计算，目前141.83美元隐含了什么？", refs:["nv0","nv4"], body:[
      "这是我个人最喜欢的估值分析方法。",
      "我们先不预测英伟达未来能够卖多少产品，而是观察当前价格需要多少收入才能支撑。",
      "原始公式：",
      {"math":["P = {(R × GM − OPEX)(1−T)|Shares} × PE"]},
      "反推营业收入：",
      {"math":["R = {{P × Shares|PE(1−T)} + OPEX|GM}"]},
      "保持基准情景中的其他参数不变。",
      {"list":["毛利率69%","营业费用650亿美元","股数230亿股","税率17%"]},
      "得到：",
      {"table":[["2027年底给予的PE","维持当前股价所需FY2029营收","获得15%含息回报所需营收"],["9倍","7,271亿","8,176亿"],["10倍","6,638亿","7,452亿"],["11倍","6,120亿","6,860亿"],["12倍","5,689亿","6,367亿"],["**13倍**","**5,324亿**","**5,950亿**"],["15倍","4,739亿","5,282亿"]]},
      "这张表非常有价值。",
      "假设未来市场愿意给予英伟达13倍PE，那么它只需要在 FY2029 实现5,950亿美元的收入，就足以让我们以今天的价格获得15%的含息回报。",
      "这个数字：",
      {"list":["比管理层对 FY2028 的隐含收入预测低约20%。","比市场对 FY2029 的收入预测低约36%。","比我的 FY2029 基准预测低15%。"]},
      "从这个角度看，英伟达确实存在一定的安全边际。",
      "但如果市场长期只愿意给它9至10倍PE，那么这种安全边际就明显缩小了。"
    ] },
    { prefix:"二十五、", title:"估值对哪些参数最敏感？", refs:["nv1","nv3"], body:[
      "按照我的基准模型：",
      {"math":["P = {(R × GM − OPEX)(1−T)|Shares} × PE"]},
      "每次只改变一个参数。",
      {"table":[["参数变化","对目标价的影响"],["营收增加500亿美元","+$16.19"],["营收减少500亿美元","-$16.19"],["毛利率增加1个百分点","+$3.28"],["毛利率下降5个百分点","-$16.42"],["营业费用增加100亿美元","-$4.69"],["PE增加1倍","+$15.08"],["PE下降3倍","-$45.25"]]},
      "所以我认为，影响英伟达未来一年股价的三个最重要变量依次是：",
      {"ordered":["**市场愿意给予的估值倍数。**","AI 企业能否持续扩大资本开支。","英伟达是否能够维持接近70%的毛利率。"]},
      "相比之下，季度营业费用多几十亿美元，或者季度收入轻微超出预期，对长期估值的影响反而没有那么大。"
    ] },
    { prefix:"二十六、", title:"不同盈利和估值倍数下的股价", refs:["nv0","nv4"], body:[
      "这张表我觉得可以长期保留，未来每次财报发布后更新 EPS 就可以了。",
      {"table":[["FY2029 EPS","8倍PE","10倍PE","13倍PE","15倍PE","20倍PE"],["$7","$56","$70","$91","$105","$140"],["$10","$80","$100","$130","$150","$200"],["$12","$96","$120","$156","$180","$240"],["**$15**","$120","$150","**$195**","$225","$300"],["$18","$144","$180","$234","$270","$360"],["$21","$168","$210","$273","$315","$420"],["$25","$200","$250","$325","$375","$500"]]},
      "按照今天141.83美元的价格，未来只要出现以下任何一种组合，股价基本就能够获得支撑。",
      {"list":["EPS 约18美元，8倍PE。","EPS 约14美元，10倍PE。","EPS 约11美元，13倍PE。","EPS 约9.5美元，15倍PE。"]},
      "所以市场到底是在低估英伟达，还是认为现在的 AI 盈利是一种不可持续的周期性高峰，最终需要通过未来两年的数据来验证。"
    ] },
    { prefix:"二十七、", title:"如果要求15%的投资回报，多少钱值得买？", refs:["nv0","nv1"], body:[
      "我们之前研究其他公司的时候也使用过这个方法。",
      "假设到2027年底的目标价为196.10美元，未来一年股息为1美元。",
      "原始公式：",
      {"math":["P[买入] = {P[目标] + Dividend|1+r}"]},
      "不同回报要求下：",
      {"table":[["要求年回报率","当前买入参考价"],["10%","$179.18"],["15%","**$171.39**"],["20%","$164.25"],["25%","$157.68"],["30%","$151.61"],["35%","$146.00"],["40%","$140.78"],["50%","$131.40"]]},
      "不过由于英伟达的风险明显高于 Coca-Cola、McDonald's 和 Apple，我个人会对它要求更高的预期回报。",
      "我会这样划分价格区间。",
      {"table":[["股价区间","我的看法"],["$100以下","极具吸引力，但需要重新检查基本面是否恶化"],["$100–130","较大的潜在安全边际"],["**$130–150**","**具有吸引力，当前所在区间**"],["$150–175","相对合理"],["$175–200","接近基准合理价值至目标价"],["$200–250","需要更好的盈利或估值恢复"],["$250–300","偏乐观"],["$300以上","高度依赖AI持续繁荣"]]},
      "这些区间均以当前基本面假设成立为前提。"
    ] },
    { prefix:"二十八、", title:"哪些数据会让我改变对英伟达的估值？", refs:["nv2","nv3","nv8"], body:[
      "如果以后我们定期更新这个估值网站，我认为英伟达应该重点追踪以下指标。",
      {"table":[["指标","偏乐观信号","警惕信号"],["FY2028收入","超过7,000亿美元","低于5,500亿美元"],["毛利率","稳定在72%以上","低于65%"],["核心盈利现金转化率","超过85%","持续低于65%"],["应收账款周转天数","下降至55天附近","超过75天"],["库存增长","低于收入增长","持续超过收入增长"],["股权投资","减少对新增融资的依赖","持续大规模投入"],["客户融资担保","风险敞口下降","快速扩大"],["大型云厂商资本开支","继续增长","集体下调"],["Rubin产品交付","顺利放量","延期或成本超支"],["公司治理","内控整改完成","新增重大问题"]]},
      "其中很多阈值是我设定的分析标准，并非公司官方指引。",
      "如果未来几个季度，我看到以下四件事情同时发生：",
      {"list":["收入继续接近管理层预期。","毛利率稳定在72%左右。","应收账款周转天数下降。","股权投资和融资担保的增长明显放缓。"]},
      "那么我会考虑把基准估值从13倍PE提高至16至18倍PE。",
      "即使不调整盈利预测，也会得到：",
      {"math":["15.0843 × 16 = 241.35","15.0843 × 18 = 271.52"]},
      "这会显著改变英伟达的投资吸引力。"
    ] },
    { prefix:"二十九、", title:"最后，与我们刚刚研究的 Apple 比较一下", refs:["nv13","nv0"], body:[
      "这两家公司的估值让我觉得特别有意思。",
      {"table":[["指标","Apple","NVIDIA"],["当前股价","$345.67","$141.83"],["我的2028年附近EPS预测","$10.32","$15.08"],["给予的远期PE","30倍","13倍"],["2027年底基准目标价","$309.60","$196.10"],["悲观目标价","$224.00","$70.79"],["乐观目标价","$418.25","$371.07"],["基准股价回报","-10.4%","+38.3%"],["15%含息回报参考价","$270.16","$171.39"],["盈利可预测性","较高","较低"],["资本开支周期风险","较低","极高"],["估值判断","偏高估","偏低估"]]},
      "Apple 沿用我们上一份研究中的模型。",
      "我认为 Apple 拥有更稳定的终端消费需求、更可预测的现金流，以及更低的客户融资风险，所以我愿意给予它更高的估值倍数。",
      "但目前市场为这种确定性支付的溢价已经非常高。",
      "英伟达恰好相反。它的商业风险明显更大，但是当前价格已经反映了相当一部分悲观预期。"
    ] },
    { prefix:"三十、", title:"我最终对英伟达的看法", refs:["nv0","nv2","nv3"], body:[
      "如果你问我，在141.83美元这个价格上，我究竟怎么看 NVIDIA？",
      "**我认为它目前处于偏低估区间，是我们研究过的公司中值得重点关注的一家，但它的风险也远高于普通的成熟科技公司。**",
      "我最看好它的三个原因：",
      {"ordered":["GPU、CUDA和整套计算平台仍然拥有非常强的竞争优势。","即使将市场2028年的盈利预测大幅下调，当前估值仍然具有吸引力。","如果公司治理和现金流质量得到改善，存在很大的估值恢复空间。"]},
      "我最担心的三个问题：",
      {"ordered":["**整个AI产业链最终能否创造足够的经济价值，支撑如此庞大的基础设施投资。**","英伟达通过股权投资、担保和采购承诺承担了越来越多的产业链风险。","当前的超高利润率是否属于一个历史性的周期高点。"]},
      "我甚至认为，即使我们完全相信 AI 会像互联网一样改变整个世界，也仍然需要认真考虑英伟达未来几年的投资回报。",
      "互联网最终改变了世界，而当年建设互联网基础设施的企业，股东回报却出现了巨大的分化。",
      "英伟达真正需要证明的是，在这一轮 AI 基础设施建设高峰过去之后，它依然能够获得足够高、足够稳定、能够转化为现金的利润。",
      "**我的最终基准估值为2027年底196美元，当前合理价值约178美元。如果英伟达未来能够证明其盈利的可持续性，我认为240至270美元也有充分的讨论空间。**"
    ] }
  ]
};

const english={
  intro:["NVIDIA shows an unusually wide gap between analyst forecasts and what investors will pay for those earnings. Apple commands a premium for predictable demand. NVIDIA’s valuation reflects concern about the end of the AI investment cycle.","This English summary follows all 30 sections of the original Chinese analysis. Figures are a snapshot as of 24 December 2026."],
  sections:[
    { title:"Valuation at a glance", refs:["nv0","nv2"], body:[
      "At $141.83, the equity value is about $3.4 trillion. The range is unusually wide because both sustainable earnings and the multiple are uncertain.",
      {"table":[["End of 2027","Price","Price return"],["Bear","$70.79","−50.1%"],["**Base**","**$196.10**","**+38.3%**"],["Bull","$371.07","+161.6%"]]},
      "Including $1 in dividends, the base case returns 39.0%. Discounting the proceeds at 11% gives $177.56 today. A 15% hurdle gives an entry price of $171.39."
    ] },
    { title:"How cheap are the shares?", refs:["nv4","nv5"], body:[
      {"table":[["January fiscal year","Revenue ($B)","EPS","P/E at $141.83"],["FY2026","215.9","$4.90","28.9×"],["FY2027E","423.4","$10.32","13.7×"],["FY2028E","726.9","$16.37","8.7×"],["FY2029E","922.8","$20.97","6.8×"]]},
      "MarketScreener estimates imply a single-digit forward multiple. The key question is how much of that profit will last. FY2029 covers approximately February 2028 to January 2029."
    ] },
    { title:"Where the profits accrue", refs:["nv1"], body:[
      "Cloud operators finance land, power, cooling and equipment before rental revenue arrives. NVIDIA can generally book sales once the contractual delivery conditions are met. Historically the buyer bore the utilization risk.",
      "FY2027 Q3 sales grew 103% to $115.8B. Every $100 of sales generated $74.80 of gross profit, $66.90 of operating profit and $56.40 of net profit. Margins this attractive invite competition."
    ] },
    { title:"Four competitive advantages", refs:["nv1","nv3"], body:[
      "CUDA lowers software migration and debugging costs. NVLink, networking, CPUs and rack-scale systems make cluster productivity central to procurement decisions.",
      {"math":["Cost per useful unit = {System lifecycle cost|Useful compute delivered}"]},
      "Vera Rubin NVL72 shipments have begun. Management plans Rubin Ultra for 2027 and Feynman for 2028. Securing capacity early supports deliveries and exposes NVIDIA to a slowdown."
    ] },
    { title:"Customers can become competitors", refs:["nv6","nv3"], body:[
      "Google TPU, AWS Trainium and Inferentia, Microsoft Maia and Meta MTIA give large buyers alternatives alongside AMD GPUs and custom silicon. A buyer spending $50B a year could save $6.25B by cutting total cost by 25% on half the workload.",
      "NVIDIA’s flexibility matters most for frontier training and changing models. Stable, high-volume inference makes custom chips more attractive."
    ] },
    { title:"Can infrastructure demand keep growing?", refs:["nv6","nv7"], body:[
      "Alphabet guided to $195–205B of 2026 capital spending and disclosed $561B of Cloud backlog. Microsoft expected roughly $170B of calendar 2026 capital spending. These budgets also cover buildings, power, memory and custom accelerators.",
      {"math":["R[NVDA] = CapEx[AI] × S[compute] × S[NVDA] + R[other]"]},
      "A slowdown in spending, a smaller compute allocation or a lower share for NVIDIA could each interrupt growth."
    ] },
    { title:"What a customer needs to earn", refs:["nv6"], body:[
      "Assume $10B in equipment, 10% capital cost, $1.5B annual operating costs, zero salvage value and no taxes.",
      {"math":["CRF = {r(1+r)^(n)|(1+r)^(n)−1}"]},
      {"table":[["Economic life","Required annual revenue"],["3 years","$5.521B"],["4 years","$4.655B"],["5 years","$4.138B"],["6 years","$3.796B"]]},
      "Alphabet usually depreciates servers and network equipment over six years. Faster economic obsolescence raises the revenue needed to justify new purchases."
    ] },
    { title:"Financing the customer base", refs:["nv2","nv3"], body:[
      "The October 2026 disclosures include $114B of equity investments, $20B of investment commitments, $32B of neocloud commitments, over $100B of data center lease and cloud service commitments, and about $118B of guarantees. The last figure includes up to $105B for SB Energy. Terms and exposure overlap, so adding them up as debt would be misleading.",
      "A profitable hardware sale can still leave the seller exposed to equity losses, delayed collections, guarantee claims and future order cuts if a customer struggles."
    ] },
    { title:"What $390B of supply commitments means", refs:["nv2","nv1"], body:[
      "Annualizing quarterly cost of sales gives about $116.8B. Commitments are 3.34 times that amount. Contracts span different periods and conditions, and costs could grow substantially. Locking in capacity protects supply but can amplify inventory losses in a downturn."
    ] },
    { title:"Removing equity gains", refs:["nv1","nv2"], body:[
      "Nine-month net income reached $183.3B. Estimated after-tax equity gains accounted for roughly 11.5% of that profit.",
      {"math":["NI[core] ≈ 183.3 − 25.5 × 83% ≈ $162.1B"]},
      "The earnings model starts from operating profit to avoid capitalizing unrealized appreciation."
    ] },
    { title:"Cash conversion", refs:["nv1","nv2","nv8"], body:[
      "Operating cash flow of $122.7B less $9B of capital spending and related principal payments left $113.7B of free cash flow. That equals 62% of reported income or 70.1% of estimated core profit.",
      "Receivables absorbed $42.6B and inventory $18.4B. Days sales outstanding increased from 60 to 64. Management cited shipment timing and longer terms on some contracts. Further increases during a slowdown would be concerning."
    ] },
    { title:"Cash after equity purchases", refs:["nv2"], body:[
      {"math":["FCF[after net equity purchases] = 113.7 − 58.1 + 9.5 = $65.1B"]},
      "This measures the cash left after strategic purchases. Investments retain value and some are discretionary. Persistent funding needs could nevertheless limit distributions."
    ] },
    { title:"Compensation and buybacks", refs:["nv1","nv2","nv3"], body:[
      "Stock compensation was roughly 2% of nine-month sales and is included in GAAP expenses. At an illustrative average of $160, the remaining $227.3B authorization could retire 1.42B shares before issuance. The model assumes 23B diluted shares by FY2029."
    ] },
    { title:"Why the multiple fell", refs:["nv0","nv9","nv10","nv2","nv11","nv12"], body:[
      "Shares fell from around $200 on 4 November to $123.28 on 16 December. Leadership changes, a delayed filing, export investigations and the 22 December S&P downgrade to AA− raised uncertainty.",
      "The 10-Q disclosed material control weaknesses without identifying an associated historical misstatement. A fall from 20× to 10× would halve a stock price even with unchanged earnings."
    ] },
    { title:"Building the revenue forecast", refs:["nv1","nv3","nv4"], body:[
      "Nine-month revenue of $293.681B plus the $130B midpoint for an extra-week quarter implies $423.681B for FY2027. Management’s 75% growth outlook implies $741.4B for FY2028.",
      {"table":[["Fiscal year","Consensus","Base case"],["FY2027","$423.4B","$423.7B"],["FY2028","$726.9B","$640B"],["FY2029","$922.8B","$700B"]]},
      "Power, financing and deployment constraints justify a haircut. A quarterly run rate near $180B at the end of FY2028 could support $700B the following year with little sequential growth."
    ] },
    { title:"Business mix", refs:["nv2"], body:[
      "Data centers generated 92.9% of quarterly sales. New AI clouds and frontier labs can face tighter financing constraints than established hyperscalers.",
      {"table":[["Segment","FY2028E","FY2029E"],["Hyperscale","$350B","$380B"],["AI clouds, industrial and enterprise","$252B","$278B"],["Edge","$38B","$42B"]]}
    ] },
    { title:"Can gross margin stay at 75%?", refs:["nv1","nv3"], body:[
      "Q3 gross margin was 74.8%. Management expected 71–72% in Q4 and 72–73% for FY2028. The model assumes 71% for FY2028 and 69% for FY2029 because of component costs, rack mix, custom silicon, buyer bargaining power and inventory risk."
    ] },
    { title:"Core earnings", refs:["nv4","nv2"], body:[
      "Assume no net non-operating income and a 17% tax rate. Amounts and shares are in billions.",
      {"math":["EPS = {(Revenue × GM − OPEX) × (1−T)|Diluted shares}","EPS[FY2028] = {(640 × 0.71 − 54) × 0.83|23.6} = $14.08","EPS[FY2029] = {(700 × 0.69 − 65) × 0.83|23} = $15.0843"]},
      "FY2029 earnings are about 28% below the market estimate."
    ] },
    { title:"Selecting the forward multiple", refs:["nv2","nv3"], body:[
      "A downturn can reduce both earnings and the multiple. I use 8–10× in a deep slump, 10–12× for stalled growth, 13–16× for a technology leader with normalizing growth and 17–22× if rapid expansion continues. The base case uses 13×."
    ] },
    { title:"End-2027 valuation", refs:["nv0","nv1"], body:[
      {"math":["P[2027] = EPS[FY2029] × PE[forward]","P[2027] = {(700 × 0.69 − 65) × 0.83|23} × 13 ≈ **$196.10**"],"formula":"P[2027] = EPS[FY2029] × PE[forward]","rule":"nvTarget"},
      "FY2029 approximates the following twelve months with a one-month offset. Price return is 38.3%, or 39.0% including four assumed $0.25 dividends."
    ] },
    { title:"Three scenarios", refs:["nv4","nv3"], body:[
      {"table":[["Assumption","Bear","Base","Bull"],["FY2028 sales","$510B","$640B","$740B"],["FY2029 sales","$430B","$700B","$920B"],["Gross margin","60%","69%","73%"],["Opex","$55B","$65B","$72B"],["Diluted shares","23.8B","23B","22.8B"],["EPS","$7.08","$15.08","$21.83"],["P/E","10×","13×","17×"],["Price","$70.79","$196.10","$371.07"]]},
      "All cases use 17% tax. The bear case assumes excess capacity and order cuts. Bull sales roughly match the current consensus."
    ] },
    { title:"What if the multiple stays flat?", refs:["nv0","nv4"], body:[
      "The close divided by modeled FY2028 EPS gives 10.07×. Applying the unrounded multiple to modeled FY2029 earnings gives **$151.93, up 7.1%**. About 81% of the base-case dollar gain requires a recovery in the multiple."
    ] },
    { title:"Checking 13× with cash flow", refs:["nv1","nv2"], body:[
      "Assume 85% cash conversion, 7% annual growth through the five-year forecast, an 11% cost of equity and 3.5% perpetual growth. First-year cash flow is $12.82 per share.",
      {"math":["P[2027] = ∑[t=1]^(5) {FCFE[t]|(1+r)^(t)} + {FCFE[5](1+g)|(r−g)(1+r)^(5)}"]},
      {"table":[["Conversion","10% discount","11% discount","12% discount"],["70%","$182.29","$157.61","$138.74"],["85%","$221.35","**$191.38**","$168.47"],["90%","$234.37","$202.64","$178.38"]]},
      "The base result implies 12.69×. This simplified cross-check excludes separate valuations of equity holdings and individual guarantees."
    ] },
    { title:"Revenue implied by the price", refs:["nv0","nv4"], body:[
      {"math":["R = {{P × Shares|PE(1−T)} + OPEX|GM}"]},
      {"table":[["P/E","Hold $141.83","15% including dividends"],["9×","$727.1B","$817.6B"],["10×","$663.8B","$745.2B"],["11×","$612.0B","$686.0B"],["12×","$568.9B","$636.7B"],["13×","$532.4B","$595.0B"],["15×","$473.9B","$528.2B"]]},
      "At 13× the 15% hurdle requires revenue 15% below the base case. A persistent 9–10× multiple removes much of that cushion."
    ] },
    { title:"The largest sensitivities", refs:["nv1","nv3"], body:[
      "At base assumptions a $50B sales change moves the target by $16.19. One point of gross margin is worth $3.28. One P/E turn is worth $15.08. Losing three turns would cut the target by $45.25."
    ] },
    { title:"Earnings and multiple matrix", refs:["nv0","nv4"], body:[
      {"table":[["FY2029 EPS","8×","10×","13×","15×","20×"],["$7","$56","$70","$91","$105","$140"],["$10","$80","$100","$130","$150","$200"],["$12","$96","$120","$156","$180","$240"],["$15","$120","$150","$195","$225","$300"],["$18","$144","$180","$234","$270","$360"],["$21","$168","$210","$273","$315","$420"],["$25","$200","$250","$325","$375","$500"]]},
      "The current price requires roughly $18 at 8× or $11 at 13×."
    ] },
    { title:"Entry prices for different returns", refs:["nv0","nv1"], body:[
      {"math":["P[entry] = {P[target] + Dividend|1+r}"]},
      {"table":[["Required return","Reference price"],["10%","$179.18"],["15%","**$171.39**"],["20%","$164.25"],["25%","$157.68"],["30%","$151.61"],["35%","$146.00"],["40%","$140.78"],["50%","$131.40"]]},
      "The $130–150 range looks attractive under the current assumptions. A sharp fall would warrant a fresh review of the business."
    ] },
    { title:"What would change the valuation?", refs:["nv2","nv3","nv8"], body:[
      "I would watch FY2028 revenue, margins, cash conversion, collections, inventories, investments, guarantees, cloud budgets, Rubin deliveries and control remediation. Revenue near guidance, margins around 72%, faster collections and slower growth in financing exposure together could support 16–18×, or $241.35–271.52."
    ] },
    { title:"Comparing Apple and NVIDIA", refs:["nv13","nv0"], body:[
      {"table":[["Metric","Apple","NVIDIA"],["Close","$345.67","$141.83"],["Forward EPS","$10.32","$15.08"],["P/E","30×","13×"],["Base price","$309.60","$196.10"],["Price return","−10.4%","+38.3%"],["15% entry incl. dividends","$270.16","$171.39"]]},
      "Apple earns a premium for demand stability and more predictable cash generation. NVIDIA carries substantial capital spending and customer financing risk."
    ] },
    { title:"Final assessment", refs:["nv0","nv2","nv3"], body:[
      "At $141.83 the shares look undervalued but unusually risky. The platform remains competitive, and even a substantial haircut to consensus supports upside if trust recovers.",
      "Sustainable customer returns, contingent commitments and the durability of margins are the main uncertainties. The base case is **$196 at year-end 2027** and roughly $178 today. Sustained cash earnings could justify $240–270."
    ] }
  ]
};

export function nvidiaReport(en) {
  return {report:en?english:zh,references};
}
