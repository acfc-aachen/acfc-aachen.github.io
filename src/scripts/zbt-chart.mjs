const day=86400000;
export function layout(lines,days){
  const byDate=new Map();
  for(const [i,line] of lines.entries()) for(const [date,value] of line.points){
    if(!byDate.has(date)) byDate.set(date,Array(lines.length).fill(null));
    byDate.get(date)[i]=value;
  }
  const dates=[...byDate.keys()].sort();
  if(!dates.length)return null;
  const end=Date.parse(dates.at(-1)),start=Math.max(Date.parse(dates[0]),end-days*day);
  const pts=dates.filter(d=>Date.parse(d)>=start).map(d=>({
    date:d, x:end===start?50:(Date.parse(d)-start)/(end-start)*100, values:byDate.get(d)
  }));
  const valid=pts.flatMap(p=>p.values).filter(v=>v!=null);
  const min=Math.floor(Math.min(0.25,...valid)*10)/10;
  const max=Math.ceil(Math.max(0.75,...valid)*10)/10;
  const y=v=>(max-v)*100/(max-min);
  const ticks=[min,0.40,0.5,0.615,max].map(v=>({label:v===0.615?'0.615':v.toFixed(2),y:y(v)}));
  const labels=Array.from({length:5},(_,i)=>new Date(start+i*(end-start)/4).toISOString().slice(days>365?2:5,days>365?7:10));
  const plots=lines.map((line,i)=>{
    const dates=new Set(line.events.map(e=>e.date));
    const marks=[];
    let pen=false,prior=0;
    const path=[];
    for(const pt of pts){
      const value=pt.values[i];
      if(value==null){pen=false;continue;}
      const t=Date.parse(pt.date);
      path.push((pen&&t-prior<=5*day?'L':'M')+pt.x.toFixed(3)+','+y(value).toFixed(3));
      prior=t;pen=true;
      if(dates.has(pt.date)) marks.push([pt.x,y(value)]);
    }
    return {path:path.join(' '),marks};
  });
  return {pts,plots,ticks,labels,y};
}

export function stats(events,column){
  const values=events.map(e=>e.returns[column]).filter(Number.isFinite);
  return values.length ? {n:values.length,wins:values.filter(v=>v>0).length,
    avg:values.reduce((s,v)=>s+v,0)/values.length}:null;
}
