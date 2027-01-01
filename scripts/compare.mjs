export const funds = ['SPY','QQQ','IWM'];
const round = x => Math.round(x*100)/100;
const mean = a => a.reduce((x,y)=>x+y,0)/a.length;

export function bars(chart, asOf) {
  const q = chart.quote, rows = new Map();
  const [day, time] = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',dateStyle:'short',timeStyle:'short'}).format(new Date(asOf)).split(' ');
  for (const [i,t] of chart.timestamps.entries()) {
    if (!Number.isFinite(t)) continue;
    const d = new Date(t*1000).toISOString().slice(0,10);
    if (d>day || (d===day && time<'16:30')) continue;
    const values = ['open','high','low','close','volume'].map(k=>q[k]?.[i]);
    if (!values.every(x=>Number.isFinite(x)&&x>0)) continue;
    const [o,h,l,c,v] = values;
    if (l>Math.min(o,c) || h<Math.max(o,c)) continue;
    rows.set(d,[d,round(o),round(h),round(l),round(c),v]);
  }
  return [...rows.values()].sort(([a],[b])=>a.localeCompare(b));
}

// Output columns: date, OHLCV, volume MA20, WVF, highlighted, breadth 20/50/200, CNN.
export function indicators(rows) {
  const wvf = rows.map((row,i)=>{
    if (i<21) return null;
    const peak = Math.max(...rows.slice(i-21,i+1).map(r=>r[4]));
    return (peak-row[3])/peak*100;
  });
  return rows.map((row,i)=>{
    const vol = i<19 ? null : Math.round(mean(rows.slice(i-19,i+1).map(r=>r[5])));
    const w=wvf[i];
    let flag=false;
    if(i>=40){
      const a=wvf.slice(i-19,i+1), avg=mean(a);
      const upper=avg+2*Math.sqrt(mean(a.map(v=>(v-avg)**2)));
      flag=w>=upper || (i>=70 && w>=0.85*Math.max(...wvf.slice(i-49,i+1)));
    }
    return [...row,vol,w==null?null:round(w),flag?1:0];
  });
}

// Use the same ETF calendar for every stock. Do not bridge gaps in a moving average.
export function breadth(dates, names, prices) {
  const counts=dates.map(()=>[0,0,0]), above=dates.map(()=>[0,0,0]);
  for(const name of names){
    const map=prices.get(name);
    if (!map) continue;
    const sums=[0],windows=[20,50,200];
    let valid=0;
    for(let i=0;i<dates.length;i++){
      const v=map.get(dates[i]);
      valid=v>0 ? valid+1 : 0;
      sums.push(sums[i]+(v||0));
      for(let j=0;j<3;j++){
        const n=windows[j];
        if(valid<n) continue;
        counts[i][j]++;
        if(v*n>sums[i+1]-sums[i+1-n]+1e-8) above[i][j]++;
      }
    }
  }
  return counts.map((a,i)=>a.map((n,j)=>n && n>=names.length*0.9 ? round(100*above[i][j]/n) : null));
}

export function holdings(csv) {
  const date=csv.match(/Fund Holdings as of,"([^"]+)"/i)?.[1];
  const names=[...new Set(csv.split(/\r?\n/).filter(s=>s.includes(',"Equity",'))
    .map(s=>s.split(',')[0].replaceAll('"','').replaceAll('.','-')).filter(s=>/^[A-Z][A-Z0-9-]{0,8}$/.test(s)))];
  if(!date || names.length<1700 || names.length>2200) throw Error('Invalid IWM holdings');
  return {names,date:new Date(date).toISOString().slice(0,10)};
}

export function snapshot(symbol, chart, asOf, basket, prices, history, cached) {
  const rows=bars(chart,asOf);
  if(rows.length<450 || rows.at(-1)[0]<cached?.rows?.at(-1)?.[0]) throw Error('Missing or outdated '+symbol);
  const old=new Map((cached?.rows||[]).map(r=>[r[0],r]));
  const cnn=new Map(history.filter(x=>Number.isFinite(x.value)&&x.value>=0&&x.value<=100).map(x=>[x.date.slice(0,10),x.value]));
  const ratios=breadth(rows.map(r=>r[0]),basket.names,prices);
  let reused=false;
  const output=indicators(rows).map((row,i)=>{
    const prior=old.get(row[0]);
    const b=ratios[i].map((x,j)=>{
      if(x!=null || prior?.[9+j]==null) return x;
      if(i>=rows.length-252) reused=true;
      return prior[9+j];
    });
    return [...row,...b,cnn.get(row[0])??prior?.[12]??null];
  }).slice(-252);
  return {date:basket.date,count:basket.names.length,reused,before:rows.at(-253)[4],rows:output};
}
