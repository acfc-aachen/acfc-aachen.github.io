// The page and the Market Watch card use the same normalized model.
export function rating(n, en) {
  const scale = en
    ? ['Extremely undervalued','Clearly undervalued','Moderately undervalued','Fairly valued','Moderately overvalued','Clearly overvalued','Extremely overvalued']
    : ['极度低估','明显低估','偏低估','估值合理','偏高估','明显高估','极度高估'];
  return scale[[10,25,40,60,75,90].filter(edge => n >= edge).length];
}

export function matches(row, filter) {
  const [, , , pe, median, fcf, , , ref] = row;
  if (filter === 'missing') return median == null || pe == null;
  if (filter === 'pe') return median != null && pe != null && pe < median;
  if (filter === 'fcf') return fcf != null && ref != null && fcf > ref;
  if (filter === 'both') return matches(row,'pe') && matches(row,'fcf');
  return true;
}

export function profile(data) {
  const rows = data.rows;
  const sum = (arr,fn) => arr.reduce((total,row) => total + fn(row),0);
  const average = idx => {
    const group = rows.filter(r => r[idx] != null);
    return sum(group,r => r[2]*r[idx])/sum(group,r => r[2]);
  };
  const group = key => {
    const picked = rows.filter(r => matches(r,key));
    return {count:picked.length, weight:sum(picked,r => r[2])};
  };
  const tech = [1,2,3].map(idx => {
    const eligible = rows.map(r => r[7]).filter(t => t[idx] != null && t[0] != null);
    const count = eligible.filter(t => idx === 3 ? t[3] >= 50 : t[0] > t[idx]).length;
    return {count, n:eligible.length, value:100*count/eligible.length};
  });
  const comparable = rows.filter(r => !matches(r,'missing')).length;
  return {pe:group('pe'),fcf:group('fcf'),both:group('both'),comparable,tech,
    cash:average(5),cashScore:average(6),gap:data.growth[0]-data.growth[1],
    premium:100*(data.ndx/data.sp-1)};
}

export function model(data, years=10, mode='base', days=90) {
  const p = profile(data);
  const [up,flat,down] = data.revisions[days];
  const n = up+flat+down;
  const [pe,premium] = data.d[years];
  const scores = [pe,premium,100*(1-p.pe.count/p.comparable),p.cashScore,
    Math.min(100,Math.max(0,50-2.5*p.gap)),100*(down+flat/2)/n,...p.tech.map(t=>t.value)];
  const raw = data.w.map((w,i) => {
    if (mode === 'even') return 1;
    if ((mode === 'core' && i >= 4) || (mode === 'noTech' && i >= 6)) return 0;
    return w;
  });
  const total = raw.reduce((a,b)=>a+b,0);
  const weights = raw.map(v=>v*100/total);
  const effects = scores.map((s,i)=>(s-50)*weights[i]/100);
  return {scores, weights, effects, value:50+effects.reduce((a,b)=>a+b,0), net:100*(up-down)/n};
}
