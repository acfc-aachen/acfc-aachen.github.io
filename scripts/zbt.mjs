// A session with insufficient data breaks the EMA and the countdown.
// Seed with 10 observations; allow another 20 sessions before detecting events.
export function thrusts(sessions) {
  let n=0, sum=0, ema=0, low=-1;
  const history=[];
  for(const [i,s] of sessions.entries()){
    if(!s || !(s.up+s.down>0)){
      n=0; sum=0; low=-1;
      continue;
    }
    const ratio=s.up/(s.up+s.down);
    n++;
    if(n<=10){sum+=ratio; ema=sum/n;}
    else ema+=(ratio-ema)*2/11;
    if(n<30) continue;
    if(ema<0.4-1e-12) low=i;
    if(low>=0 && i-low>10) low=-1;
    const signal=low>=0 && ema>0.615+1e-12;
    const age=low<0?null:i-low;
    if(signal || age===10) low=-1;
    history.push({...s,value:+ema.toFixed(7),signal,age,remaining:low<0?null:10-age});
  }
  return history;
}

export function closes(chart){
  const out=new Map();
  for(const [i,t] of chart.timestamps.entries()){
    const close=chart.closes[i];
    if(Number.isFinite(t) && close>0 && Number.isFinite(close))
      out.set(new Date(t*1000).toISOString().slice(0,10),close);
  }
  return out;
}

export function basket(dates,lists,prices){
  return dates.map((date,i)=>{
    const members=lists[date.slice(0,7)];
    if(!i || !members?.length) return null;
    let up=0,down=0,covered=0;
    for(const symbol of members){
      const stock=prices.get(symbol);
      const a=stock?.get(dates[i-1]),b=stock?.get(date);
      if(!a || !b) continue;
      covered++;
      if(b>a) up++;
      if(b<a) down++;
    }
    return covered>=members.length*0.9 ? {date,up,down,covered,total:members.length} : null;
  });
}

// Next trading close on or after the calendar anniversary. No forward fill.
export function outcome(date,months,dates,prices){
  const target=new Date(date+'T00:00:00Z');
  const day=target.getUTCDate();
  target.setUTCDate(1);
  target.setUTCMonth(target.getUTCMonth()+months);
  target.setUTCDate(Math.min(day,new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate()));
  const d=dates.find(t=>t>=target.toISOString().slice(0,10));
  if(!d || Date.parse(d)-target.getTime()>5*86400000 || !prices.get(date) || !prices.get(d)) return null;
  return +((prices.get(d)/prices.get(date)-1)*100).toFixed(3);
}

export function series(days,dates,sp,qqq){
  const rows=thrusts(days);
  if(!rows.length) throw Error('Insufficient continuous history');
  const events=rows.filter(p=>p.signal).map(({date,value,age})=>({
    date,value,age,returns:[sp,qqq].flatMap(p=>[6,12].map(m=>outcome(date,m,dates,p)))
  }));
  const first=rows[0].date,latest=rows.at(-1),cutoff=Date.parse(dates.at(-1))-3*366*86400000;
  return {first,latest,observations:rows.length,events,stale:latest.date!==dates.at(-1),
    points:rows.filter(r=>Date.parse(r.date)>=cutoff).map(r=>[r.date,r.value])};
}
