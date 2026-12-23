# acfc-aachen.github.io
Official website of Aachen Chinese Finance Club

## 更新研讨会资料

中英文历史回顾聚焦研讨会内容，不写名额、报名人数或是否报满。

- 在 [seminar-links.json](src/data/seminar-links.json) 找到活动日期。把 BV 号或哔哩哔哩完整视频网址填入 `bilibili`，分集可保留 `?p=2`。短链接请先打开，再复制完整网址。可在 `duration` 填回放时长（例如 `2:07:19`），在 `link` 填一个以 `https://` 开头的资料链接。没有内容的字段保留空字符串。
- 将可公开的 PDF 按活动日期命名，上传到 [public/materials](public/materials)，例如 `public/materials/2026-09-19.pdf`。文件名使用小写扩展名。没有对应文件时，网页会自动隐藏下载按钮。所有上传文件及历史版本均可能公开访问。
- 提交到 `main` 后，GitHub Actions 自动发布中英文页面。打开首页的“历史回顾”，点击对应场次检查视频、链接及下载。
- 新增场次时，在 [seminars.ts](src/data/seminars.ts) 增加日期和中英文内容，在链接文件中增加同一日期。首页按日期自动倒序排列，并自动标明可用的回放和 PDF 课件。

## Development

Node.js 22.12+ is required. Run `npm ci`, then `npm run dev`. Run `npm run build` for the static site in `dist/`.

## Deployment

In repository Settings → Pages, set Source to **GitHub Actions**. Pushes to `main` build and deploy automatically. No external hosting account or secrets are needed. The site is https://acfc-aachen.github.io/ and the English version is https://acfc-aachen.github.io/en/.

## Content

Both homepage languages are maintained in `src/components/Home.astro`; shared styles are in `src/styles/global.css`. The bilingual Market Watch dashboard is maintained in `src/components/MarketWatch.astro` and is published at `/market-watch/` and `/en/market-watch/`. It contains no illustrative market values: CNN's Fear & Greed reading with up to one year of available history, Robert Shiller's monthly CAPE workbook, S&P 500 market breadth derived from the latest delayed constituent closes, up to 20 years of the COMEX gold-price-to-U.S.-public-debt ratio, a normalized year-to-date comparison of the Shanghai Composite, S&P 500 and Nasdaq-100, an Invesco QQQ daily-return calendar and distribution derived from adjusted closes, an AI corporate-debt issuance tracker backed by SEC filings, daily EUR/USD closes, and Eurostat's euro-area real GDP growth and HICP inflation observations are refreshed during the scheduled daily GitHub Pages build by `scripts/update-market-data.mjs`. The AI debt tracker uses `src/data/ai-debt-seed.json` for verified issuance terms and scans each public issuer's latest SEC 424B2, 424B5 and FWP filing every day; unmatched filings are flagged for review before amounts enter the total. If a source refresh fails, its last successful reading remains visible and is marked stale. CNN's and Yahoo Finance's data endpoints are not formally documented public APIs; breadth, QQQ distribution, the index comparison and the gold/debt series are derived indicators rather than official real-time feeds. Constituents are refreshed from Wikipedia, total public debt comes from the U.S. Treasury's Debt to the Penny API, the Shiller workbook is read with `scripts/read-shiller.py`, and Eurostat data comes from its public Statistics API without credentials. There are no fabricated events, registration links, contact addresses or club photographs. Add confirmed information to both language dictionaries before opening registration or joining.

Legal pages: `/impressum/`, `/datenschutz/`, `/bildnachweise/` (German, with brief Chinese introductions where applicable). Owner-supplied public contact: Yu Li, Pontwall 3, 52062 Aachen, Deutschland; aachen_acfc@126.com. ACFC is not registered as e.V. Pending owner input: confirmed event programme, dates and venues. No analytics, third-party fonts or data collection forms are included. The approved earlier interactive demo was not available in the retrieved conversation, so this implementation follows the owner's written design brief.

## Photograph

`public/aachen.jpg` and its optimized `public/aachen.webp` derivative: Daniel von Appen, “Aachen, Germany”, 2017-05-01. Source: https://commons.wikimedia.org/wiki/File:Aachen,_Germany_(Unsplash).jpg (original Unsplash photo W_eHhfC8GUY). Wikimedia Commons records this pre-5 June 2017 photograph as **CC0 1.0**. The website displays a color crop with light brightness and saturation adjustments. Architecture is city photography, not club photography.


Privacy follow-up: the statements describe the present static site and do not certify legal compliance. Confirm the hosting contractual roles, applicable transfer safeguards, and retention arrangements. The 126 Mail account involves NetEase and potential processing in China; confirm an appropriate transfer basis and provider arrangements or migrate to a suitable EEA mailbox. No unverified SCC, DPA or other safeguards are claimed for this mailbox.

