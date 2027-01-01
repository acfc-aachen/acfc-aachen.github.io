import { funds, bars, holdings, snapshot } from './compare.mjs';
import { refreshEquities } from './equity-closes.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { sentiment, toIso, jsonStatSeries, qqqCalendar, indexComparison, eurUsdSeries, goldDebtSeries } from './market-series.mjs';
import { closes, basket, series, outcome } from './zbt.mjs';
import { calculateBreadth } from './breadth.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(root, 'src', 'data', 'market-watch.json');
const aiDebtSeedPath = path.join(root, 'src', 'data', 'ai-debt-seed.json');
const fetchedAt = new Date().toISOString();
const cnnEndpoint = process.env.CNN_FEAR_GREED_URL || 'https://production.dataviz.cnn.io/index/fearandgreed/graphdata';
const cnnSourceUrl = 'https://www.cnn.com/markets/fear-and-greed';
const eurostatBase = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';
const gdpUrl = `${eurostatBase}/namq_10_gdp?lang=en&geo=EA21&na_item=B1GQ&unit=CLV_PCH_PRE&s_adj=SCA&lastTimePeriod=8`;
const inflationUrl = `${eurostatBase}/prc_hicp_minr?lang=en&geo=EA21&coicop18=TOTAL&unit=RCH_A&lastTimePeriod=18`;
const execFileAsync = promisify(execFile);
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const cleanRating = (value = '') => String(value).trim().toLowerCase().replaceAll('_', ' ');
const errorText = (error) => String(error?.message ?? error);
const requestJson = async (url, options = {}) => {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(25_000) });
  if (!response.ok) throw new Error(`${new URL(url).hostname} returned HTTP ${response.status}`);
  return response.json();
};
await fs.mkdir(path.dirname(outputPath), { recursive: true });
let previous = {};
try { previous = JSON.parse(await fs.readFile(outputPath, 'utf8')); } catch {}
// The original bundled snapshot used monthly gold bars and filled missing index prices.
if (previous.version !== 2) {
  for (const key of ['goldDebt', 'indexYtd', 'qqq', 'eurUsd']) delete previous[key];
}
for (const key of ['indexYtd', 'qqq']) {
  if (previous[key]?.year !== new Date(fetchedAt).getUTCFullYear()) delete previous[key];
}
const previousCnn = previous.cnn ?? (previous.source === 'CNN Fear & Greed Index' ? previous : null);

const fetchCnn = async () => {
  const raw = await requestJson(cnnEndpoint, {
    headers: {
      accept: 'application/json,text/plain,*/*',
      referer: cnnSourceUrl,
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
    },
  });
  const headline = raw.fear_and_greed ?? {};
  const score = sentiment(headline.score);
  const asOf = toIso(headline.timestamp);
  if (score === null || !asOf) throw new Error('Missing CNN score or timestamp');
  return {
    available: true, stale: false, source: 'CNN Fear & Greed Index', sourceUrl: cnnSourceUrl,
    fetchedAt, asOf, score, rating: cleanRating(headline.rating),
    previousClose: sentiment(headline.previous_close), previousWeek: sentiment(headline.previous_1_week),
    previousMonth: sentiment(headline.previous_1_month), previousYear: sentiment(headline.previous_1_year),
    history: (raw.fear_and_greed_historical?.data ?? [])
      .map((point) => ({ date: toIso(point.x), value: sentiment(point.y), rating: cleanRating(point.rating) }))
      .filter((point) => point.date && point.value !== null).slice(-1500),
  };
};

const fetchMacro = async () => {
  const [gdpData, inflationData] = await Promise.all([
    requestJson(gdpUrl, { headers: { accept: 'application/json' } }),
    requestJson(inflationUrl, { headers: { accept: 'application/json' } }),
  ]);
  const { history: growthHistory, stale: growthStale } = jsonStatSeries(gdpData);
  const { history: inflationHistory, stale: inflationStale } = jsonStatSeries(inflationData);
  const growth = growthHistory.at(-1);
  const inflation = inflationHistory.at(-1);
  if (!growth || !inflation) throw new Error('Eurostat response did not include both GDP and HICP observations');
  return {
    available: true, stale: growthStale || inflationStale, source: 'Eurostat',
    sourceUrl: 'https://ec.europa.eu/eurostat/databrowser/view/namq_10_gdp/default/table',
    inflationSourceUrl: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table',
    fetchedAt, region: 'EA21', regionName: 'Euro area – 21 countries',
    growth: { ...growth, unit: '% q/q', series: 'namq_10_gdp', updatedAt: gdpData.updated ?? null },
    inflation: { ...inflation, unit: '% y/y', series: 'prc_hicp_minr', updatedAt: inflationData.updated ?? null },
    growthHistory, inflationHistory,
  };
};

const fetchShillerCape = async () => {
  const python = process.env.PYTHON_BIN || (process.platform === 'win32' ? 'python' : 'python3');
  const script = path.join(root, 'scripts', 'read-shiller.py');
  const { stdout } = await execFileAsync(python, [script], { timeout: 60_000, maxBuffer: 2_000_000 });
  return { ...JSON.parse(stdout), fetchedAt };
};

const fetchConstituents = async () => {
  const url = 'https://en.wikipedia.org/w/api.php?action=parse&page=List_of_S%26P_500_companies&prop=text&format=json&origin=*';
  const raw = await requestJson(url, { headers: { 'user-agent': 'ACFC-Market-Watch/1.0 (aachen_acfc@126.com)' } });
  const html = raw?.parse?.text?.['*'] ?? '';
  const table = html.match(/<table[^>]*id="constituents"[\s\S]*?<\/table>/i)?.[0] ?? '';
  const symbols = [...table.matchAll(/<tr[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>[\s\S]*?<\/tr>/gi)]
    .map((match) => match[1].replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&#160;', '').trim())
    .filter((symbol) => /^[A-Z.]{1,6}$/.test(symbol));
  const unique = [...new Set(symbols)];
  if (unique.length < 490) throw new Error(`Only ${unique.length} S&P 500 symbols were parsed`);
  return unique;
};

const fetchYahooChart = async (symbol, range = '6mo', attempts = 3) => {
  const yahooSymbol = symbol.endsWith('.SS') ? symbol : symbol.replaceAll('.', '-');
  const period = typeof range === 'string' ? 'range=' + range
    : 'period1=' + Math.floor(range.start / 1000) + '&period2=' + Math.floor(Date.parse(fetchedAt) / 1000);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?${period}&interval=1d&events=history`;
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const raw = await requestJson(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; ACFC-Market-Watch/1.0)' } });
      const result = raw?.chart?.result?.[0];
      if (!result?.timestamp?.length) throw new Error(`No chart data for ${symbol}`);
      return {
        symbol,
        meta: result.meta,
        interval: result.meta?.dataGranularity,
        timestamps: result.timestamp,
        quote: result.indicators?.quote?.[0],
        closes: result.indicators?.quote?.[0]?.close ?? [],
        adjustedCloses: result.indicators?.adjclose?.[0]?.adjclose ?? [],
      };
    } catch (error) {
      lastError = error;
      if (attempt + 1 < attempts) await delay(350 * (attempt + 1));
    }
  }
  throw lastError;
};

const fetchQqqCalendar = async () => qqqCalendar(await fetchYahooChart('QQQ', '2y'), fetchedAt);

const fetchIndexYtdComparison = async () => {
  const definitions = [
    { id: 'shanghai', name: 'Shanghai Composite', symbol: '000001.SS', sourceUrl: 'https://finance.yahoo.com/quote/000001.SS/history/' },
    { id: 'sp500', name: 'S&P 500', symbol: '^GSPC', sourceUrl: 'https://finance.yahoo.com/quote/%5EGSPC/history/' },
    { id: 'nasdaq100', name: 'Nasdaq-100', symbol: '^NDX', sourceUrl: 'https://finance.yahoo.com/quote/%5ENDX/history/' },
  ];
  const charts = await Promise.all(definitions.map(async (definition) => ({
    ...definition,
    chart: await fetchYahooChart(definition.symbol, '2y'),
  })));
  return indexComparison(charts, fetchedAt);
};

const fetchAiDebtMonitor = async () => {
  const seed = JSON.parse(await fs.readFile(aiDebtSeedPath, 'utf8'));
  const eventSources = new Set(seed.events.map((event) => event.sourceUrl));
  const ignoredSources = new Set(seed.ignoredSources ?? []);
  const knownSources = new Set([...eventSources, ...ignoredSources]);
  const monitoredForms = new Set(['424B2', '424B5', 'FWP']);
  const companies = await Promise.all(seed.companies.map(async (company) => {
    if (!company.cik) return { ...company, monitor: { available: false, reason: 'private' } };
    try {
      const submissions = await requestJson(`https://data.sec.gov/submissions/CIK${company.cik}.json`, {
        headers: { accept: 'application/json', 'user-agent': 'ACFC-Market-Watch/1.0 aachen_acfc@126.com' },
      });
      const recent = submissions?.filings?.recent ?? {};
      const forms = recent.form;
      if (!Array.isArray(forms) || !forms.length) throw new Error('Missing SEC filings');
      const companyMonitoredForms = new Set([...monitoredForms, ...(company.monitoredForms ?? [])]);
      const index = forms.findIndex((form) => companyMonitoredForms.has(form));
      if (index < 0) return { ...company, monitor: { available: true, latest: null } };
      const accession = recent.accessionNumber[index];
      const primaryDocument = recent.primaryDocument[index];
      if (!accession || !primaryDocument || !recent.filingDate?.[index]) throw new Error('Incomplete SEC filing');
      const sourceUrl = `https://www.sec.gov/Archives/edgar/data/${Number(company.cik)}/${accession.replaceAll('-', '')}/${primaryDocument}`;
      return {
        ...company,
        monitor: {
          available: true,
          latest: { form: forms[index], filedAt: recent.filingDate[index], accession, sourceUrl },
          needsReview: !knownSources.has(sourceUrl),
          classification: eventSources.has(sourceUrl) ? 'verified-event' : ignoredSources.has(sourceUrl) ? 'excluded' : 'unreviewed',
        },
      };
    } catch (error) {
      return { ...company, monitor: { available: false, reason: 'fetch-error', error: errorText(error) } };
    }
  }));
  return {
    available: true, stale: companies.some(company => company.monitor.reason === 'fetch-error'), checkedAt: fetchedAt,
    source: 'SEC EDGAR prospectus supplements and issuer filings',
    sourceUrl: 'https://www.sec.gov/edgar/search/',
    scopeStart: seed.scopeStart,
    methodology: seed.methodology,
    companies,
    events: seed.events.sort((a, b) => b.date.localeCompare(a.date)),
  };
};

const fetchGoldDebtRatio = async () => {
  const startDate = new Date();
  startDate.setUTCFullYear(startDate.getUTCFullYear() - 20);
  const start = startDate.toISOString().slice(0, 10);
  const treasuryEndpoint = `https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?fields=record_date,tot_pub_debt_out_amt&filter=record_date:gte:${start}&sort=record_date&page[size]=10000`;
  const [goldChart, debtRaw] = await Promise.all([
    fetchYahooChart('GC=F', { start: startDate.getTime() }),
    requestJson(treasuryEndpoint, { headers: { accept: 'application/json', 'user-agent': 'ACFC-Market-Watch/1.0 (aachen_acfc@126.com)' } }),
  ]);
  return goldDebtSeries(goldChart, debtRaw, fetchedAt);
};

const fetchEurUsd = async () => eurUsdSeries(await fetchYahooChart('EURUSD=X', '2y'), fetchedAt);

// Reuse the constituent charts already downloaded for Market Watch.
const zbtPrices=new Map();
const normalize=s=>s.trim().replaceAll('.','-');
const memberChart=async symbol=>{
  const c=await fetchYahooChart(symbol,{start:Date.parse('2023-06-26')});
  zbtPrices.set(normalize(symbol),closes(c));
  return c;
};
async function pool(items,n,job){
  let next=0;
  await Promise.all(Array.from({length:n},async()=>{
    while(next<items.length) await job(items[next++]);
  }));
}
async function refreshZbt() {
  const prior=previous.zbt ?? {};
  const all=closes(await fetchYahooChart('^GSPC',{start:Date.parse('1950-01-01')}));
  const [day,clock]=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',dateStyle:'short',timeStyle:'short'}).format(new Date(fetchedAt)).split(' ');
  const dates=[...all.keys()].sort().filter(d=>d<day || (d===day && clock>='16:30'));
  if(dates.length<600) throw Error('Insufficient S&P 500 trading calendar');
  const qqq=closes(await fetchYahooChart('QQQ',{start:Date.parse('1999-03-01')}));
  const last=dates.at(-1),start='2023-07';
  const months=[...new Set(dates.filter(d=>d>=start).map(d=>d.slice(0,7)))];
  const result={through:last,fetchedAt};
  function save(key,rows){
    try{
      const data=series(rows,dates,all,qqq);
      if(prior[key]?.latest?.date>data.latest.date) throw Error('Older than cached data');
      result[key]=data;
      const p=data.latest;
      console.log('ZBT',key,data.first,p.date,p.value,p.up,p.down,p.covered,p.total,p.remaining,data.observations,'sessions',data.events.length,'thrusts');
      console.log('ZBT events',key,JSON.stringify(data.events));
    } catch(e) {
      console.warn('ZBT',key,errorText(e));
      if(prior[key]) result[key]={...prior[key],stale:true};
    }
  }
  try{
    const {stdout}=await execFileAsync(process.env.PYTHON_BIN||'python3',[path.join(root,'scripts/read-nyse.py')],{timeout:45000,maxBuffer:3000000});
    const nyse={...prior.nyseCounts,...JSON.parse(stdout)};
    result.nyseCounts=nyse;
    console.log('ZBT NYSE workbook',Object.keys(nyse).length,'sessions',Object.keys(nyse).sort()[0],Object.keys(nyse).sort().at(-1));
    save('nyse',dates.map(date=>nyse[date]?{date,up:nyse[date][0],down:nyse[date][1]}:null));
  }catch(e){
    console.warn('ZBT NYSE',errorText(e).slice(-600));
    result.nyseCounts=prior.nyseCounts;
    if(prior.nyse) result.nyse={...prior.nyse,stale:true};
  }
  // Published event dates only, kept separate from locally calculated series.
  // Carson Investment Research (reproduced in The Sumter Item, Nov 2023 p.10),
  // Ranch Capital (Nov 2023), and Carson's Apr 2025 update.
  const published=['1950-07-21','1962-07-11','1962-11-05','1971-12-03','1974-10-10',
    '1975-01-03','1982-08-20','1984-08-03','2004-05-25','2009-03-18','2011-10-14',
    '2013-10-18','2015-10-08','2019-01-07','2023-03-31','2023-11-03','2025-04-24'];
  result.published=published.map(date=>({date,
    returns:[all,qqq].flatMap(p=>[6,12].map(m=>outcome(date,m,dates,p)))}));
  console.log('ZBT published events',JSON.stringify(result.published));
  // yfiua publishes index lists on the first of each month. Never apply
  // a later list to earlier dates or substitute today's constituents.
  const lists={sp500:{},nasdaq100:{}};
  const keys=Object.keys(lists);
  const missing=[];
  await pool(keys.flatMap(k=>months.map(m=>[k,m])),5,async([k,m])=>{
    if(prior.lists?.[k]?.[m]?.length){lists[k][m]=prior.lists[k][m];return;}
    try{
      const file=m.replace('-','/')+'/constituents-'+k+'.json';
      const url='https://raw.githubusercontent.com/yfiua/index-constituents/main/docs/'+file;
      const items=await requestJson(url);
      const names=[...new Set(items.map(item=>normalize(item.Symbol)).filter(s=>/^[A-Z0-9-]{1,10}$/.test(s)))];
      if(k==='sp500' ? names.length<490||names.length>515 : names.length<97||names.length>107) throw Error('Unexpected membership size '+names.length);
      lists[k][m]=names;
    }catch(e){missing.push([k,m,errorText(e)]);}
  });
  if(missing.length) console.warn('ZBT missing monthly lists',missing.length,JSON.stringify(missing.slice(0,5)));
  const extra=[...new Set(keys.flatMap(k=>Object.values(lists[k]).flat()))].filter(s=>!zbtPrices.has(s));
  await pool(extra,7,async symbol=>{try{await memberChart(symbol);}catch{}});
  console.log('ZBT membership coverage',months.length,Object.keys(lists.sp500).length,Object.keys(lists.nasdaq100).length,zbtPrices.size,'tickers');
  for(const key of keys) save(key,basket(dates,lists[key],zbtPrices));
  result.lists=lists;
  return result;
}

const fetchBreadth = async () => {
  const symbols = await fetchConstituents();
  const charts = [];
  let cursor = 0;
  const workers = Array.from({ length: 10 }, async () => {
    while (cursor < symbols.length) {
      const index = cursor;
      cursor += 1;
      try { charts.push(await memberChart(symbols[index])); } catch {}
    }
  });
  await Promise.all(workers);
  if (charts.length < 450) throw new Error(`Yahoo returned only ${charts.length} of ${symbols.length} constituent histories`);

  const indexChart = await fetchYahooChart('^GSPC');
  const result = calculateBreadth(indexChart, charts, symbols.length, fetchedAt);
  if (result.stale) console.warn(`Incomplete S&P 500 close, using ${result.date}`);
  return {
    available: true, fetchedAt, source: 'Calculated from S&P 500 constituents and delayed daily closes',
    constituentsSourceUrl: 'https://en.wikipedia.org/wiki/List_of_S%26P_500_companies',
    pricesSourceUrl: 'https://finance.yahoo.com/quote/%5EGSPC/history/',
    constituentCount: symbols.length, successfulSymbols: charts.length, ...result,
  };
};

const preserve = (fallback, label, error) => fallback
  ? { ...fallback, stale: true, lastAttemptAt: fetchedAt, lastError: errorText(error) }
  : { available: false, stale: true, source: label, fetchedAt: null, lastAttemptAt: fetchedAt, lastError: errorText(error) };

let cnn;
try {
  cnn = await fetchCnn();
  console.log(`Updated CNN Fear & Greed: ${cnn.score} (${cnn.rating})`);
} catch (error) {
  cnn = preserve(previousCnn, 'CNN Fear & Greed Index', error);
  console.warn(`CNN update unavailable; preserved fallback: ${cnn.lastError}`);
}

let macro;
try {
  macro = await fetchMacro();
  console.log(`Updated Eurostat macro: GDP ${macro.growth.value}% (${macro.growth.period}), HICP ${macro.inflation.value}% (${macro.inflation.period})`);
} catch (error) {
  macro = preserve(previous.macro, 'Eurostat', error);
  console.warn(`Eurostat update unavailable; preserved fallback: ${macro.lastError}`);
}

let shillerCape;
try {
  shillerCape = await fetchShillerCape();
  console.log(`Updated Shiller CAPE: ${shillerCape.value} (${shillerCape.period})`);
} catch (error) {
  shillerCape = preserve(previous.shillerCape, 'Robert J. Shiller, Yale University', error);
  console.warn(`Shiller CAPE update unavailable; preserved fallback: ${shillerCape.lastError}`);
}

let breadth;
try {
  breadth = await fetchBreadth();
  console.log(`Updated S&P 500 breadth: ${breadth.advancers} up / ${breadth.decliners} down (${breadth.date}, ${breadth.coverage} covered)`);
} catch (error) {
  breadth = preserve(previous.breadth, 'S&P 500 constituents / Yahoo Finance delayed data', error);
  console.warn(`Breadth update unavailable; preserved fallback: ${breadth.lastError}`);
}

let goldDebt;
try {
  goldDebt = await fetchGoldDebtRatio();
  console.log(`Updated gold/debt ratio: ${goldDebt.ratio} (${goldDebt.date}, gold ${goldDebt.goldPrice}, debt ${goldDebt.debtTrillions}tn)`);
} catch (error) {
  goldDebt = preserve(previous.goldDebt, 'COMEX gold futures / U.S. Treasury Fiscal Data', error);
  console.warn(`Gold/debt ratio update unavailable; preserved fallback: ${goldDebt.lastError}`);
}

let eurUsd;
try {
  eurUsd = await fetchEurUsd();
  console.log(`Updated EUR/USD: ${eurUsd.value} (${eurUsd.date}, ${eurUsd.dailyChange}% daily)`);
} catch (error) {
  eurUsd = preserve(previous.eurUsd, 'Yahoo Finance delayed EUR/USD data', error);
  console.warn(`EUR/USD update unavailable; preserved fallback: ${eurUsd.lastError}`);
}

let qqq;
try {
  qqq = await fetchQqqCalendar();
  console.log(`Updated QQQ calendar: ${qqq.history.length} sessions (${qqq.year}, YTD ${qqq.ytdChange}%)`);
} catch (error) {
  qqq = preserve(previous.qqq, 'Invesco QQQ / Yahoo Finance delayed data', error);
  console.warn(`QQQ calendar update unavailable; preserved fallback: ${qqq.lastError}`);
}

let indexYtd;
try {
  indexYtd = await fetchIndexYtdComparison();
  console.log(`Updated index YTD comparison: ${indexYtd.series.map((item) => `${item.symbol} ${item.latest.ytdChange}%`).join(' / ')}`);
} catch (error) {
  indexYtd = preserve(previous.indexYtd, 'Yahoo Finance delayed index closes', error);
  console.warn(`Index YTD comparison unavailable; preserved fallback: ${indexYtd.lastError}`);
}

let aiDebt;
try {
  aiDebt = await fetchAiDebtMonitor();
  console.log(`Updated AI debt monitor: ${aiDebt.events.length} verified events / ${aiDebt.companies.length} companies`);
} catch (error) {
  aiDebt = preserve(previous.aiDebt, 'SEC EDGAR corporate debt monitor', error);
  console.warn(`AI debt monitor unavailable; preserved fallback: ${aiDebt.lastError}`);
}

let zbt;
try { zbt=await refreshZbt(); }
catch(e){
  console.warn('ZBT refresh unavailable',errorText(e));
  if(previous.zbt) zbt={...previous.zbt,stale:true};
}
const equities = await refreshEquities(previous.equities, fetchYahooChart, fetchedAt);
console.log('Equity closes', Object.entries(equities).map(([s,q])=>s+' '+q.date+(q.stale?' cached':'')).join(', '));
// Keep the three-panel comparison in the existing Actions cache.
const seed = JSON.parse(await fs.readFile(path.join(root,'src/data/compare-seed.json'),'utf8'));
const compare = {};
for (const symbol of funds) {
  // The previous cache may still contain only 252 sessions.
  const cache = previous.compare?.[symbol];
  const prior = cache?.rows?.length>=1200 ? cache : seed[symbol];
  try {
    const chart = await fetchYahooChart(symbol,'5y');
    const end = bars(chart,fetchedAt).at(-1)?.[0];
    if (!end || end < prior.rows.at(-1)[0]) throw Error('Stale trading calendar');
    const key = symbol==='SPY' ? 'sp500' : 'nasdaq100';
    let members = {names:[],date:null};
    const unchanged = end===prior.rows.at(-1)[0] && prior.rows.at(-1)[11]!=null;
    if (!unchanged) {
      try {
        if (symbol==='IWM') {
          const resp=await fetch('https://www.ishares.com/us/products/239710/ishares-russell-2000-etf/latest-holdings.csv',{signal:AbortSignal.timeout(20000)});
          if (!resp.ok) throw Error('IWM holdings '+resp.status);
          members=holdings(await resp.text());
        } else {
          const lists=zbt?.lists?.[key]??{};
          const date=Object.keys(lists).sort().filter(d=>d<=end.slice(0,7)).at(-1);
          if (!date) throw Error('No constituent list');
          members={date,names:lists[date]};
        }
      } catch(e) { console.warn('Comparison membership',symbol,errorText(e)); }
      // Only request charts not already available from the breadth and ZBT jobs.
      // Bound the runtime and stop issuing requests after repeated source failures.
      const deadline=Date.now()+360000;
      let failures=0;
      await pool(members.names.filter(s=>!zbtPrices.has(s)),6,async s=>{
        if(Date.now()>deadline || failures>100) return;
        try { zbtPrices.set(s,closes(await fetchYahooChart(s,'2y',1))); }
        catch { failures++; }
      });
    }
    const next=snapshot(symbol,chart,fetchedAt,members,zbtPrices,cnn.history??[],prior);
    if (!members.names.length) {
      next.date=prior.date;
      next.count=prior.count;
      if (unchanged) next.reused=prior.reused;
    }
    compare[symbol]=next;
    console.log('Comparison',symbol,end,next.rows.at(-1).slice(9));
  } catch(e) {
    console.warn('Comparison cached',symbol,errorText(e));
    compare[symbol]={...prior,stale:true};
  }
}
await fs.writeFile(outputPath, `${JSON.stringify({ version: 2, generatedAt: fetchedAt, compare, equities, cnn, macro, shillerCape, breadth, zbt, goldDebt, eurUsd, qqq, indexYtd, aiDebt }, null, 2)}\n`, 'utf8');
