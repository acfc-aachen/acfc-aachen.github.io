// Preserve missing observations until after any adjacent-session calculations.
export const numeric = value => {
  if (typeof value === 'string' && value.trim()) value = Number(value);
  return Number.isFinite(value) ? value : null;
};
const round = (value, factor) => value === null ? null : Math.round(value * factor) / factor;
const rounded2 = value => round(value, 100);
const rounded4 = value => round(value, 10000);
const price = value => numeric(value) > 0 ? numeric(value) : null;
const change = (current, base) => current && base ? rounded2((current / base - 1) * 100) : null;
const day = 86400000;

export function sentiment(value) {
  const score = numeric(value);
  return score !== null && score >= 0 && score <= 100 ? round(score, 10) : null;
}

export function toIso(value) {
  const n = numeric(value);
  if (n === null && typeof value !== 'string') return null;
  const date = new Date(n === null ? value : n < 1e12 ? n * 1000 : n);
  return date.valueOf() > 0 ? date.toISOString() : null;
}

export function jsonStatSeries(dataset) {
  const positions = Object.entries(dataset?.dimension?.time?.category?.index ?? {})
    .sort(([, a], [, b]) => Number(a) - Number(b));
  const history = positions.map(([period, position]) => ({
    period, value: round(numeric(dataset.value?.[position]), 10),
  })).filter(point => point.value !== null);
  return { history, stale: history.at(-1)?.period !== positions.at(-1)?.[0] };
}

// Use the local trading date. For FX and gold wait until the day has ended.
// For equity markets allow 30 minutes beyond the regular close for quote delays.
export function sessions(chart, fetchedAt, timeZone, cutoff = '24:00') {
  if (chart.interval !== '1d') throw new Error('Expected daily price bars');
  const clock = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'short' });
  const [today, time] = clock.format(new Date(fetchedAt)).split(' ');
  const days = new Map();
  for (const [i, stamp] of chart.timestamps.entries()) {
    if (!Number.isFinite(stamp) || stamp <= 0) throw new Error('Missing daily timestamp');
    const date = clock.format(stamp * 1000).slice(0, 10);
    if (date > today || (date === today && time < cutoff)) continue;
    days.set(date, { date, close: price(chart.closes[i]), adjustedClose: price(chart.adjustedCloses?.[i]) });
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function splitYear(rows, year) {
  const start = rows.findIndex(row => row.date.startsWith(year + '-'));
  const base = rows[start - 1];
  if (!base?.date.startsWith((year - 1) + '-12-')) throw new Error('Missing year-end session');
  return { base, current: rows.slice(start) };
}

export function qqqCalendar(chart, fetchedAt) {
  const year = new Date(fetchedAt).getUTCFullYear();
  const rows = sessions(chart, fetchedAt, 'America/New_York', '16:30');
  const { base, current } = splitYear(rows, year);
  const daily = [];
  for (const [i, point] of current.entries()) {
    const previous = i ? current[i - 1] : base;
    const dailyReturn = change(point.adjustedClose, previous.adjustedClose);
    if (dailyReturn === null) continue;
    daily.push({ ...point, change: dailyReturn });
  }
  if (!daily.length) throw new Error('No consecutive adjusted QQQ prices');
  const latest = current.findLast(point => point.adjustedClose !== null);
  const changes = daily.map((point) => point.change).filter(Number.isFinite);
  const bins = [
    { id: 'down2', min: null, max: -2, count: changes.filter((value) => value < -2).length },
    { id: 'down1', min: -2, max: -1, count: changes.filter((value) => value >= -2 && value < -1).length },
    { id: 'down0', min: -1, max: 0, count: changes.filter((value) => value >= -1 && value < 0).length },
    { id: 'up0', min: 0, max: 1, count: changes.filter((value) => value >= 0 && value < 1).length },
    { id: 'up1', min: 1, max: 2, count: changes.filter((value) => value >= 1 && value <= 2).length },
    { id: 'up2', min: 2, max: null, count: changes.filter((value) => value > 2).length },
  ];
  return {
    available: true, stale: current.at(-1) !== latest, fetchedAt, year,
    source: 'Calculated from Invesco QQQ adjusted daily closes',
    sourceUrl: 'https://finance.yahoo.com/quote/QQQ/history/',
    date: latest.date,
    close: latest.close,
    dailyChange: daily.at(-1).date === latest.date ? daily.at(-1).change : null,
    ytdChange: change(latest.adjustedClose, base.adjustedClose),
    positiveDays: changes.filter((value) => value > 0).length,
    negativeDays: changes.filter((value) => value < 0).length,
    flatDays: changes.filter((value) => value === 0).length,
    averageDailyChange: rounded2(changes.reduce((sum, value) => sum + value, 0) / changes.length),
    bestDay: daily.reduce((best, point) => point.change > best.change ? point : best, daily[0]),
    worstDay: daily.reduce((worst, point) => point.change < worst.change ? point : worst, daily[0]),
    bins,
    history: daily,
  };
}

export function indexComparison(charts, fetchedAt) {
  const year = new Date(fetchedAt).getUTCFullYear();
  const series = charts.map(({ chart, ...definition }) => {
    const rows = definition.id === 'shanghai'
      ? sessions(chart, fetchedAt, 'Asia/Shanghai', '15:30')
      : sessions(chart, fetchedAt, 'America/New_York', '16:30');
    const { base, current } = splitYear(rows, year);
    if (!base.close) throw new Error(definition.name + ' missing year-end close');
    const history = new Map(current.map(({ date, close }) => [date, close ? {
      date, close, value: rounded2(close / base.close * 100), ytdChange: change(close, base.close),
    } : null]));
    const latest = [...history.values()].findLast(Boolean);
    if (!latest) throw new Error(definition.name + ' missing current year prices');
    return { ...definition, baseDate: base.date, baseClose: base.close, history, latest,
      stale: latest.date !== current.at(-1).date };
  });
  const dates = [...new Set(series.flatMap(item => [...item.history.keys()]))].sort();
  const last = {};
  const history = dates.map(date => {
    const point = { date };
    for (const item of series) {
      // Only carry an absent calendar day between two known sessions.
      // An explicit null interrupts the line until a new close arrives.
      const id = item.id;
      if (item.history.has(date)) last[id] = item.history.get(date);
      const quote = date <= item.latest.date ? last[id] : null;
      point[id] = quote?.value ?? null;
      if (quote && quote.date !== date) (point.carried ??= {})[id] = quote.date;
    }
    return point;
  });
  return {
    available: true, stale: series.some(item => item.stale), fetchedAt, year,
    source: 'Yahoo Finance delayed index closes',
    sourceUrl: 'https://finance.yahoo.com/markets/world-indices/',
    methodology: 'Previous-year final close = 100. Missing prices remain gaps.',
    series: series.map(({ history: _history, ...item }) => item),
    history,
  };
}

function yearAgo(date) {
  const d = new Date(date);
  const month = d.getUTCMonth();
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  if (d.getUTCMonth() !== month) d.setUTCDate(0); // February 29
  return d.toISOString().slice(0, 10);
}

function yearChange(points, key) {
  const latest = points.at(-1);
  const target = yearAgo(latest.date);
  const base = points.findLast(point => point.date <= target);
  // Allow for weekends and holidays, never substitute an arbitrary first observation.
  if (!base || Date.parse(target) - Date.parse(base.date) > 7 * day) return null;
  return change(latest[key], base[key]);
}

export function eurUsdSeries(chart, fetchedAt) {
  const rows = sessions(chart, fetchedAt, 'Europe/London');
  const i = rows.findLastIndex(row => row.close !== null);
  if (i < 0) throw new Error('Missing EUR/USD closes');
  const latest = rows[i];
  const start = yearAgo(latest.date);
  const history = rows.filter(row => row.close && row.date >= start)
    .map(row => ({ date: row.date, value: rounded4(row.close) }));
  const prices = history.filter(row => Date.parse(latest.date) - Date.parse(row.date) < 364 * day)
    .map(row => row.value);
  return {
    available: true, stale: i !== rows.length - 1, fetchedAt,
    source: 'Yahoo Finance delayed daily EUR/USD closes',
    sourceUrl: 'https://finance.yahoo.com/quote/EURUSD%3DX/history/',
    date: latest.date, value: rounded4(latest.close),
    dailyChange: change(latest.close, rows[i - 1]?.close),
    oneYearChange: yearChange(rows.slice(0, i + 1), 'close'),
    yearHigh: Math.max(...prices), yearLow: Math.min(...prices), history,
  };
}

export function goldDebtSeries(chart, debtRaw, fetchedAt) {
  const rows = sessions(chart, fetchedAt, 'America/New_York');
  const debts = (debtRaw?.data ?? [])
    .map(row => ({ date: row.record_date, value: price(row.tot_pub_debt_out_amt) }))
    .filter(point => /^\d{4}-\d{2}-\d{2}$/.test(point.date) && point.value)
    .sort((a, b) => a.date.localeCompare(b.date));
  let debtIndex = -1;
  const matched = [];
  for (const { date, close } of rows) {
    while (debts[debtIndex + 1]?.date <= date) debtIndex++;
    const debt = debts[debtIndex];
    if (!debt || Date.parse(date) - Date.parse(debt.date) > 7 * day) continue;
    const debtTrillions = debt.value / 1e12;
    matched.push({ date, debtDate: debt.date, goldPrice: rounded2(close),
      debtTrillions: rounded2(debtTrillions), ratio: close ? close / debtTrillions : null });
  }
  const i = matched.findLastIndex(point => point.ratio !== null);
  if (i < 0) throw new Error('Gold and Treasury observations could not be aligned');
  const monthly = new Map();
  for (const point of matched) {
    if (point.ratio) monthly.set(point.date.slice(0, 7), { ...point, ratio: rounded2(point.ratio) });
  }
  const history = [...monthly.values()].slice(-240);
  const latest = history.at(-1);
  return {
    available: true, stale: latest.date !== rows.at(-1).date, fetchedAt,
    source: 'Calculated from COMEX gold futures and U.S. Treasury total public debt outstanding',
    goldSourceUrl: 'https://finance.yahoo.com/quote/GC=F/history/',
    debtSourceUrl: 'https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/',
    unit: 'USD/oz per USD 1tn debt',
    ...latest,
    oneYearChange: yearChange(matched.slice(0, i + 1), 'ratio'),
    history,
  };
}
