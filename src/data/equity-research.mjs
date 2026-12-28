import { circleReport } from './circle.mjs';
import { berkshireReport } from './berkshire.mjs';
import { anthropicReport } from './anthropic.mjs';
import { spacexReport } from './spacex.mjs';
import { intelReport } from './intel.mjs';
import { teslaReport } from './tesla.mjs';
import { nvidiaReport } from './nvidia.mjs';
import { appleReport } from './apple.mjs';
import { koReport } from './ko.mjs';
import { tsmReport } from './tsm.mjs';
import { msftReport } from './msft.mjs';
import { mcdReport } from './mcd.mjs';
import { amazonReport } from './amazon.mjs';
import { alphabetReport } from './alphabet.mjs';
import { excerpts } from './valuation-excerpts.mjs';

// The English edition is an editorial summary, separate from the original Chinese text.
const english = {
  "NET": {
    "lead": "Enterprise demand for network and security services is already strong. The new compute contract expands the market and changes when cash arrives. Cloudflare buys servers before the customer accepts capacity. The key question is how much of that growth accrues to existing shareholders.",
    "sections": [
      {
        "title": "Existing enterprise customers and expansion",
        "body": [
          "A customer may start with content delivery and protection against attacks, then adopt Workers, access controls or storage. Spending by existing customers helps test whether this expansion is actually happening.",
          "Q3 2026 revenue rose 39% to $782.5M. Customers spending over $100,000 annually grew 25% to more than 5,000. Dollar-based net retention of 122% means a cohort that spent $100 a year earlier now spends about $122, including churn and contraction.",
          "These figures predate the December deal. They show a source of growth even if compute deployment slips. Sustaining faster growth on a larger base still requires both customer expansion and timely delivery."
        ],
        "refs": [
          "netQ3",
          "call"
        ]
      },
      {
        "title": "Capital spending and the AI contract",
        "body": [
          "The seven-year agreement announced on 14 December includes $7.9B of CPU infrastructure and more than $750M of cloud services. Annual contract value exceeds $1.2B on average. Adding that average to 2027 sales would ignore the staggered rollout and could double-count revenue in forecasts."
        ],
        "table": [
          [
            "Period",
            "Incremental capex",
            "Delivery milestone"
          ],
          [
            "Q4 2026",
            "~$1.15B",
            "Half the budget deployed"
          ],
          [
            "H1 2027",
            "~$920M",
            "About 45% of capacity by June"
          ],
          [
            "H2 2027",
            "~$230M",
            "Final spend in Q3, full rollout by year-end"
          ]
        ],
        "after": [
          "By mid-2027 about 90% of the planned spend may have gone out, with only about 45% of capacity delivered. These measure different things, but the timing gap explains how bookings can rise while free cash flow turns negative. Fees on undelivered capacity wait for acceptance, and delays can trigger discounts.",
          "Equipment purchases consume cash upfront. Depreciation, hosting and power then affect profits. Q3 GAAP gross margin fell from 74.0% a year earlier to 71.2% before the contract was signed. Watch whether margins stabilize as utilization rises."
        ],
        "refs": [
          "deal",
          "terms",
          "netQ3"
        ]
      },
      {
        "title": "Stock compensation and dilution",
        "body": [
          "Cloudflare recorded $441.7M of stock compensation on $2.118B of revenue in the first nine months of 2026, or 20.9%. Awards typically do not require the same amount of cash upfront, but issuing shares can reduce existing holders’ share of future earnings. Offsetting that dilution with buybacks consumes cash.",
          "In Q3 alone, a $67.9M GAAP operating loss became $137.1M of adjusted operating profit. Stock compensation and related employer taxes accounted for $174.1M, roughly 85% of the $205M gap. The 17.5% adjusted operating margin therefore overstates what can be inferred about shareholder returns.",
          "The model moves from roughly 358.4M shares to 366M, about 2.1% net dilution. A 20.9% expense ratio is not a 20.9% increase in shares. At a fixed market cap, 2.1% more shares reduce value per share by about 2%. The model captures dilution in the denominator without subtracting the expense again.",
          "This assumption may be optimistic. The Q4 adjusted EPS outlook uses a weighted average of about 379M shares. A quarterly average is different from a year-end count. As a sensitivity, if 379M shares were outstanding at the end of 2027, value per share would fall a further 3.4%, all else equal."
        ],
        "refs": [
          "netQ3",
          "deal"
        ]
      },
      {
        "title": "Revenue and cash flow forecasts",
        "body": [
          "The table uses one forecast series for consistency. Company guidance of $2.993B to $2.994B for 2026 differs slightly. Both 2027 and 2028 figures are estimates."
        ],
        "table": [
          [
            "Year",
            "Sales",
            "Growth",
            "Free cash flow"
          ],
          [
            "2025 actual",
            "$2.168B",
            "29.9%",
            "$261M"
          ],
          [
            "2026 est.",
            "$2.989B",
            "37.9%",
            "−$580M"
          ],
          [
            "2027 est.",
            "$4.194B",
            "40.3%",
            "−$226M"
          ],
          [
            "2028 est.",
            "$6.085B",
            "45.1%",
            "$1.265B"
          ]
        ],
        "after": [
          "This path more than doubles sales in two years and requires a recovery to a 20.8% free cash flow margin in 2028. Even if that happens, the forecast cash flow yields only about 0.9% on the snapshot market capitalization of $141.7B. The price still depends on rapid cash growth after 2028."
        ],
        "refs": [
          "netForecast",
          "deal"
        ]
      },
      {
        "title": "The 22× forward sales assumption",
        "body": [
          "The snapshot market cap divided by 2027 sales gives a 33.8× forward multiple. To choose a separate year-end 2027 assumption, compare historical and projected sales multiples on the same basis.",
          "Year-end market cap was 22.1× 2024 sales and 31.9× 2025 sales. Pricing 2028 revenue at 22× in December 2027 is equivalent to 22 × 6.085 ÷ 4.194 ≈ 31.9× 2027 sales. The base case still grants the premium seen at the end of 2025.",
          "Customer expansion and demand for compute support a premium. Capital needs, gross margins and dilution limit how much revenue growth reaches each share. The historical comparison makes 22× a testable assumption. It does not establish fair value.",
          "A delay, $5.2B of sales and weaker margins motivate the 16× downside case. Timely acceptance and cash recovery could support 28× even with unchanged sales. Check June 2027 acceptance, then track cash flow and share count for two quarters."
        ],
        "refs": [
          "netHistory",
          "netForecast",
          "terms"
        ]
      }
    ]
  },
  "RKLB": {
    "lead": "Neutron gets much of the attention, while space systems generate most legacy revenue. Iridium adds an operating satellite network. The valuation depends on the timing of contracted sales, repeatable launches and the share count after the acquisition.",
    "sections": [
      {
        "title": "Launch services and space systems",
        "body": [
          "Q3 2026 sales rose 73% to $267.8M. Spacecraft and components accounted for about four fifths of revenue. Small Electron launches and HASTE hypersonic tests were a smaller contributor."
        ],
        "table": [
          [
            "Q3 2026",
            "Sales",
            "Mix",
            "Growth"
          ],
          [
            "Space systems",
            "$214.8M",
            "80%",
            "+88%"
          ],
          [
            "Launch services",
            "$53.1M",
            "20%",
            "+30%"
          ]
        ],
        "after": [
          "Acquisitions contributed to manufacturing growth. The quarter still showed a $79.2M operating loss despite positive operating cash flow of $7.2M. Customer payments and milestones can move quarterly cash flow. Delivery margins and cash after capital spending are better follow-up tests.",
          "At September end, management expected about 33% of $3.573B in backlog, or $1.18B, to convert over the next 12 months. That window spans two fiscal years. December brought a $591M Viasat contract for 160 satellite buses. Roughly $1B of additional options are excluded from firm sales."
        ],
        "refs": [
          "tenQ",
          "rQ3",
          "buses"
        ]
      },
      {
        "title": "Three milestones for Neutron",
        "body": [
          "First comes orbit. A manufacturing defect in a first-stage tank dome pushed the debut target to 2027. Reaching orbit would reduce technical uncertainty, but one flight tells us little about margins.",
          "Next comes cadence. The Q3 update cited 16 booked missions and base prices of $70M for several missions. Applying that price illustratively shows how a few delayed missions could change the growth outlook."
        ],
        "table": [
          [
            "Paid flights per year",
            "At $70M each",
            "Share of 2028 legacy forecast"
          ],
          [
            "1",
            "$70M",
            "4%"
          ],
          [
            "3",
            "$210M",
            "12%"
          ],
          [
            "5",
            "$350M",
            "20%"
          ]
        ],
        "after": [
          "Finally, each flight must cover manufacturing, refurbishment and infrastructure. Low cadence spreads fixed costs across fewer missions. These are scale illustrations only. Contracts and recognition dates differ, and the model adds no extra revenue from this table."
        ],
        "refs": [
          "rQ3",
          "tenQ"
        ]
      },
      {
        "title": "Separating acquired revenue from growth",
        "body": [
          "The 17 December 2026 closing added recurring network service fees to manufacturing and launch sales. Iridium generates cash but eventually has to replace satellites. In-house production could save costs. Internal orders must be eliminated from consolidated revenue.",
          "The bridge treats the market forecast as legacy operations and adds Iridium management estimates from the proxy. This approximation precedes intercompany eliminations. Reconcile forecast coverage to consolidated reporting before updating the model."
        ],
        "table": [
          [
            "Revenue",
            "2027 est.",
            "2028 est.",
            "Growth"
          ],
          [
            "Legacy",
            "$1.344B",
            "$1.762B",
            "31.1%"
          ],
          [
            "Iridium",
            "$1.039B",
            "$1.099B",
            "5.8%"
          ],
          [
            "Combined",
            "$2.383B",
            "$2.861B",
            "20.1%"
          ]
        ],
        "after": [
          "The units differ by roughly 25 percentage points of growth and are at different stages of profitability. A single high-growth sales multiple would grant the same growth premium to the network. We therefore value them separately."
        ],
        "refs": [
          "closing",
          "proxy",
          "rForecast"
        ]
      },
      {
        "title": "Acquisition costs and dilution",
        "body": [
          "Each Iridium share received $27 and 0.4 RKLB shares. Roughly 106.2M October shares imply about $2.87B cash and 42.5M shares issued. Adding those shares to the 681M pre-close Q4 weighted-average guidance, including participating preferred shares, gives a rough 724M share count.",
          "A weighted average differs from a period-end count. We model 740M shares by December 2027, about 2.2% above the estimate. At 800M shares, holding equity value fixed, the per-share result would fall 7.5%.",
          "Net debt needs a separate bridge. Q3 cash and securities of about $4.7B less cash consideration leave roughly $1.8B against Iridium’s $2.1B of net debt. Allowing for other liabilities, fees and cash movements, the model uses $500M group net debt pending a consolidated balance sheet."
        ],
        "refs": [
          "closing",
          "irQ3",
          "rQ3",
          "irCash"
        ]
      },
      {
        "title": "18× for the core and 10× for Iridium",
        "body": [
          "Iridium management projected 2028 adjusted operating EBITDA of $633M. The merger adviser used 7.5–11.5× for 2027. Applying an illustrative 10× to the following year gives $6.33B enterprise value. Constellation replacement spending could limit conversion to cash.",
          "In 2024 the stock rose from $5.53 to $25.47, about 4.6×. Price equals sales per share times P/S. Implied sales per share rose about 73% while P/S expanded from 10.99× to 29.19×. Holding the multiple at 10.99× would have implied just $9.59 at year-end. Investors can pay for future success early.",
          "That history explains how price can outrun operating growth. Today we separate Iridium and include net debt, so the legacy EV/sales multiple below is not directly comparable with the whole company’s 2024 P/S.",
          "Snapshot equity value of $41.56B plus $0.5B net debt less $6.33B for Iridium implies $35.73B of legacy enterprise value. Dividing by $1.344B of 2027 sales gives about 26.6×.",
          "The base case assumes flight progress with scale economics unproven. At 18× 2028 sales it sits below the adviser’s pre-delay 20–40× reference range. Even so, against $251M of estimated 2028 EBITDA, that implies about 126× EBITDA. Substantial gains in cadence and margins beyond 2028 are still necessary.",
          "A further delay and $1.45B of legacy sales lead to a 12× stress case with Iridium at $5B. A successful debut, scheduled paid missions and controlled costs support testing 25×. Track the gap between commercial launches, manufacturing margins and issuance."
        ],
        "refs": [
          "proxy",
          "rForecast",
          "tenQ",
          "rHistory"
        ]
      }
    ]
  }
};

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
    shares:[t('股本变化','Share count'),'https://stockanalysis.com/stocks/rklb/statistics/'],
    rHistory:[t('历年市销率','Historical P/S'),'https://stockanalysis.com/stocks/rklb/financials/ratios/']
  };
  const circle=circleReport(en);
  const brk=berkshireReport(en);
  const ant=anthropicReport(en);
  const spacex=spacexReport(en);
  const intel=intelReport(en);
  const tesla=teslaReport(en);
  const nv=nvidiaReport(en);
  const google=alphabetReport(en), amazon=amazonReport(en), mcd=mcdReport(en), msft=msftReport(en), tsm=tsmReport(en), ko=koReport(en), apple=appleReport(en);
  return { ...(en ? english : excerpts), GOOGL:google.report, AMZN:amazon.report, MCD:mcd.report, MSFT:msft.report, TSM:tsm.report, KO:ko.report, AAPL:apple.report, NVDA:nv.report, TSLA:tesla.report, INTC:intel.report, 'BRK.B':brk.report, CRCL:circle.report, ANT:ant.report, SPCX:spacex.report, references:{...circle.references,...brk.references,...ant.references,...spacex.references,...intel.references,...tesla.references,...nv.references,...apple.references,...ko.references,...references,...google.references,...amazon.references,...mcd.references,...msft.references,...tsm.references} };
}
