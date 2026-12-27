const DAY = 86400000;
const valid = n => Number.isFinite(n) && n >= 0 && n <= 100;

// Date labels in the daily series are midnight UTC. The latest intraday
// update may repeat the closing date, in which case the later value wins.
export function compareDays(cnn, history, asOf, current) {
  const values = new Map();
  const observations = [...(cnn?.history ?? []), { date:cnn?.asOf, value:cnn?.score }];
  for (const {date,value} of observations) {
    if (!date || !valid(value) || !Number.isFinite(Date.parse(date))) continue;
    const iso = new Date(date).toISOString();
    const day = iso.slice(0,10);
    if (day > asOf || (values.get(day)?.iso ?? '') > iso) continue;
    values.set(day,{iso,value});
  }
  const scores = {...history.avi, [asOf]:current};
  const dates = new Set([...values.keys(), ...Object.keys(scores)]);
  return [...dates].sort().filter(d => d<=asOf && Date.parse(d)>=Date.parse(asOf)-365*DAY)
    .map(date => {
      const cnnValue = values.get(date)?.value ?? null;
      const ref = history.peReference[date];
      return {date, time:Date.parse(date), cnn:cnnValue,
        avi:valid(scores[date]) ? scores[date] : null,
        pe:cnnValue !== null && valid(ref) ? ref : null};
    });
}

export function chartWindow(rows, days) {
  const end = rows.at(-1).time;
  const start = Math.max(rows[0].time,end-days*DAY);
  const pts = rows.filter(r=>r.time>=start).map(r=>({...r,
    x: start===end ? 50 : 100*(r.time-start)/(end-start)}));
  const line = key => {
    let previous;
    return pts.filter(p=>p[key]!=null).map(p=>{
      // No interpolated readouts. Break the line across source outages.
      const cmd = previous && p.time-previous.time <= (key==='pe'?11:6)*DAY ? 'L' : 'M';
      previous = p;
      return cmd+p.x.toFixed(3)+','+(100-p[key]).toFixed(3);
    }).join(' ');
  };
  const labels=Array.from({length:5},(_,i)=>new Date(start+(end-start)*i/4).toISOString().slice(5,10));
  return {pts,labels,cnnPath:line('cnn'),pePath:line('pe')};
}
