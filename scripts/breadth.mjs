const nyClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', dateStyle: 'short', timeStyle: 'short',
});

function dailyCloses(chart) {
  const closes = new Map();
  for (const [i, timestamp] of chart.timestamps.entries()) {
    if (!Number.isFinite(timestamp)) continue;
    const date = new Date(timestamp * 1000).toISOString().slice(0, 10);
    const close = chart.closes[i];
    // Keep missing sessions on the calendar. Never turn null into a price
    // or compare the next session to a close from two trading days ago.
    closes.set(date, Number.isFinite(close) && close > 0 ? close : null);
  }
  return closes;
}

export function calculateBreadth(indexChart, charts, constituentCount, fetchedAt) {
  const index = dailyCloses(indexChart);
  const constituents = charts.map(dailyCloses);
  const [today, time] = nyClock.format(new Date(fetchedAt)).split(' ');
  // Daily bars can contain intraday trades. Allow time for delayed quotes.
  const dates = [...index.keys()].filter(date =>
    date < today || (date === today && time >= '16:30')
  ).sort();
  const minimumCoverage = Math.ceil(constituentCount * 0.9);
  const history = [];
  for (let i = 1; i < dates.length; i++) {
    const date = dates[i];
    const previous = dates[i - 1];
    const close = index.get(date);
    const priorClose = index.get(previous);
    if (close == null || priorClose == null) continue;
    let advancers = 0, decliners = 0, unchanged = 0;
    for (const series of constituents) {
      const current = series.get(date);
      const prior = series.get(previous);
      if (current == null || prior == null) continue;
      if (current > prior) advancers++;
      else if (current < prior) decliners++;
      else unchanged++;
    }
    const coverage = advancers + decliners + unchanged;
    if (coverage < minimumCoverage) continue;
    history.push({
      date, advancers, decliners, unchanged, coverage,
      score: Math.round((advancers + unchanged / 2) / coverage * 1000) / 10,
      netBreadth: Math.round((advancers - decliners) / coverage * 1000) / 10,
      sp500Change: Math.round((close / priorClose - 1) * 10000) / 100,
    });
  }
  const latest = history.at(-1);
  if (!latest) throw new Error('No complete market-breadth session was produced');
  return { ...latest, stale: latest.date !== dates.at(-1), history: history.slice(-90) };
}
