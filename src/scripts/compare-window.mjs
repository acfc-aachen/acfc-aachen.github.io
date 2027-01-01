// A half-open window over the three ETFs' shared trading calendar.
export function viewport(total, size, offset) {
  const count=Math.min(total,Math.max(10,Math.round(size)));
  return {count,first:Math.max(0,Math.min(total-count,Math.round(offset)))};
}
export function magnify(total, view, fraction, factor) {
  const f=Math.min(1,Math.max(0,fraction));
  const {count}=viewport(total,view.count*factor,0);
  // Retain the same candle under the pointer, even for small windows.
  const at=n=>Math.min(n-1,Math.floor(f*n));
  return viewport(total,count,view.first+at(view.count)-at(count));
}
