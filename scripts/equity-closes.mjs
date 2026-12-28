import { coverage } from '../src/data/valuation.mjs';

const ny = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});

export function selectClose(symbol, chart, previous, now) {
  const {meta, timestamps, closes} = chart;
  if (meta?.symbol !== symbol.replaceAll('.', '-') || meta.currency !== 'USD' ||
      meta.instrumentType !== 'EQUITY' || chart.interval !== '1d')
    throw Error('Unexpected quote metadata');
  const local = ny.format(new Date(now));
  for (let i=timestamps.length-1; i>=0; i--) {
    const date = ny.format(new Date(timestamps[i]*1000)).slice(0,10);
    // Push builds may run during trading. Allow time for delayed daily bars.
    if (date+' 16:30' > local) continue;
    if (date < previous.date || !Number.isFinite(closes[i]) || closes[i]<=0)
      throw Error('Missing or older close');
    return {date, close: Number(closes[i].toFixed(2)), stale:false};
  }
  throw Error('No completed session');
}

export async function refreshEquities(cache, fetchChart, now) {
  const quotes = {};
  const queue = [...coverage];
  async function worker() {
    while (queue.length) {
      const [symbol,,close] = queue.shift();
      const last = cache?.[symbol] ?? {date:'2026-12-24', close};
      try {
        quotes[symbol] = selectClose(symbol, await fetchChart(symbol,'5d'), last, now);
      } catch (error) {
        console.warn('Keeping previous close', symbol, error.message);
        quotes[symbol] = {...last, stale:true};
      }
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  return quotes;
}
