import {viewport,magnify} from './compare-window.mjs';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const en=document.documentElement.lang==='en';
const data=JSON.parse($('main').dataset.payload);
const maps=Object.values(data).map(f=>new Map(f.rows.map(r=>[r[0],r])));
// Intersect the actual dates, never align by array offset.
const dates=[...maps[0].keys()].filter(d=>maps.every(m=>m.has(d)));
const palette=['#7b889b','#079da9','#df4479'];
const up='#078574', down='#dc4855', muted='#65758b', blue='#145fc7';
const fmt=x=>x==null?'—':x.toFixed(2);
const millions=x=>x==null?'—':(x/1e6).toFixed(2)+'M';
const slider=$('input');
const chartFont=getComputedStyle(document.documentElement).fontFamily;
let view=viewport(dates.length,252,dates.length), selected=dates.length-1, pinned=false, signals=false;
const start=()=>view.first, end=()=>view.first+view.count;
const enabled=[true,true,true];
const panels=all('section').map(el=>{
  const fund=data[el.dataset.symbol];
  const index=new Map(fund.rows.map((r,i)=>[r[0],i]));
  const rows=dates.map(d=>fund.rows[index.get(d)]);
  const events=new Set(fund.rows.filter((r,i,a)=>i>=5 && r[12]>=25 && a[i-1][12]!=null && a[i-1][12]<25 && a.slice(i-5,i).some(x=>x[8])).map(r=>r[0]));
  const find=s=>el.querySelector(s);
  return {el,rows,events,find,index,fund,canvases:[...el.querySelectorAll('canvas')],buttons:[...el.querySelectorAll('[data-ma]')]};
});
const left=12;
// Invert the rendered scale for each pane, including the volume strip.
const readouts=new WeakMap();
let pointer=null;
function track(p,e){
  pointer=e.target.tagName==='CANVAS' ? {p,canvas:e.target,clientY:e.clientY} : null;
}
function horizontal(p){
  const guide=p.find('.horizontal'), close=p.find('.close-tag');
  guide.hidden=true;
  close.hidden=false;
  if(pointer?.p!==p)return;
  const {canvas,clientY}=pointer;
  const bounds=canvas.getBoundingClientRect();
  const y=clientY-bounds.top;
  const read=readouts.get(canvas);
  if(!read || y<0 || y>bounds.height)return;
  const text=read(y);
  if(text==null)return;
  guide.style.top=(clientY-p.find('.panes').getBoundingClientRect().top)+'px';
  guide.firstElementChild.textContent=text;
  guide.hidden=false;
  if(canvas===p.canvases[0] && Math.abs(y-parseFloat(close.style.top))<21)close.hidden=true;
}
function scales(p){
  const n=view.count, width=p.el.clientWidth-65, step=width/n;
  return {width,step,x:i=>left+(i+.5)*step};
}
function inspect(j){
  selected=Math.min(end()-1,Math.max(start(),j));
  slider.value=selected;
  slider.setAttribute('aria-valuetext',dates[selected]);
  $('output').textContent=dates[selected];
  for(const p of panels){
    if(!p.el.clientWidth) continue;
    const {find,buttons}=p;
    const [day,o,h,l,c,v,ma,w,high,a,b,d,f]=p.rows[selected];
    const prev=p.fund.rows[p.index.get(day)-1]?.[4] ?? p.fund.before;
    const change=prev?(c/prev-1)*100:null;
    find('.quote b').textContent=fmt(c);
    find('em').textContent=change==null?'—':(change>=0?'+':'')+fmt(change)+'%';
    find('em').style.color=change>=0?up:down;
    find('.ohlc').innerHTML=[o,h,l,c].map((x,i)=>'<span>'+(en?'OHLC':'开高低收')[i]+' <b>'+fmt(x)+'</b></span>').join('');
    find('.vol').innerHTML=(en?'Vol ':'量 ')+millions(v)+'　<span style="color:'+up+'">MA20 '+millions(ma)+'</span>';
    buttons.forEach((btn,i)=>{
      const value=[a,b,d][i];
      btn.querySelector('b').textContent=value==null?'—':fmt(value)+'%';
      btn.style.color=palette[i];
      btn.setAttribute('aria-pressed',enabled[i]);
    });
    find('.wv').textContent=fmt(w);
    find('.wv').style.color=high?up:muted;
    find('.fear').textContent=f==null?'—':f.toFixed(1)+' · '+(f<25?(en?'Extreme fear':'极度恐慌'):f<45?(en?'Fear':'恐慌'):f<55?(en?'Neutral':'中性'):f<75?(en?'Greed':'贪婪'):(en?'Extreme greed':'极度贪婪'));
    find('.fear').style.color=f==null?muted:f<25?down:f>75?up:'#986426';
    const cursor=find('.cursor');
    horizontal(p);
    cursor.hidden=!pointer && !pinned && selected===end()-1;
    cursor.style.left=scales(p).x(selected-start())+'px';
  }
}
function draw(p){
  if(!p.el.clientWidth) return;
  const rows=p.rows.slice(start(),end()), {width,step,x}=scales(p);
  const right=width+left, n=rows.length;
  const ticks=[];
  const stride=Math.ceil(n/Math.max(2,Math.floor(width/66)));
  for(let i=Math.floor(stride/2);i<n;i+=stride){
    const d=rows[i][0];
    ticks.push([Math.max(28,x(i)),n>150?d.slice(0,7):d.slice(5)]);
  }
  p.find('.axis').innerHTML=ticks.map(([l,t])=>'<span style="left:'+l+'px">'+t+'</span>').join('');
  p.canvases.forEach((canvas,k)=>{
    const W=canvas.clientWidth,H=canvas.clientHeight,scale=Math.min(3,window.devicePixelRatio||1);
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    const g=canvas.getContext('2d');
    g.scale(scale,scale);
    const line=(x1,y1,x2,y2,color,dash=[])=>{
      g.beginPath();g.strokeStyle=color;g.lineWidth=1;g.setLineDash(dash);g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);
    };
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const label=(y,value,color)=>{
      if(color){
        g.fillStyle=color;g.beginPath();g.roundRect(right+1,y-9,49,18,3);g.fill();
      }
      g.fillStyle=color?'#fff':muted;g.font=(color?'600 ':'')+'11px '+chartFont;g.textAlign='center';g.textBaseline='middle';g.fillText(value,right+25,y+.5);
    };
    const plot=(col,y,color,weight=1.5)=>{
      g.lineWidth=weight;g.strokeStyle=color;g.lineJoin='round';g.beginPath();
      let active=false;
      rows.forEach((r,i)=>{
        if(r[col]==null){active=false;return}
        if(active)g.lineTo(x(i),y(r[col]));else g.moveTo(x(i),y(r[col]));
        active=true;
      });
      g.stroke();
    };
    const top=k?33:10, bottom=H-9;
    const bw=Math.max(.55,Math.min(24,step*.68));
    for(const [a] of ticks)line(a,top,a,H,'#eff2f6');
    line(right,top,right,H,'#e1e6ed');
    if(k===0){
      const min=Math.min(...rows.map(r=>r[3])),max=Math.max(...rows.map(r=>r[2]));
      const y=v=>top+9+(max-v)/(max-min||1)*(H*.67-20);
      const volume=Math.max(...rows.map(r=>r[5]));
      const vy=v=>H-3-v/volume*H*.205;
      const close=rows.at(-1)[4];
      for(let j=0;j<=4;j++){
        const val=min+(max-min)*j/4;
        line(left,y(val),right,y(val),'#eef1f5');
        if(Math.abs(y(val)-y(close))>17)label(y(val),val.toFixed(1));
      }
      rows.forEach(([date,o,h,l,c,v],i)=>{
        const col=c>=o?up:down;
        line(x(i),y(h),x(i),y(l),col);
        rect(x(i)-bw/2,y(Math.max(o,c)),bw,Math.max(1,Math.abs(y(c)-y(o))),col);
        rect(x(i)-bw/2,vy(v),bw,H-3-vy(v),'#c4cdd9');
        if(signals && p.events.has(date)){
          const a=x(i),b=y(l)+4;
          g.beginPath();g.moveTo(a,b);g.lineTo(a-4,b+6);g.lineTo(a+4,b+6);g.fillStyle=blue;g.fill();
          rect(a-1,b+5,2,8,blue);
        }
      });
      plot(6,vy,up,1.35);
      line(left,y(close),right,y(close),'#8998aa',[2,3]);
      const tag=p.find('.close-tag');
      tag.style.top=y(close)+'px';
      tag.textContent=fmt(close);
      readouts.set(canvas,py=>{
        if(py>=vy(volume))return millions(Math.max(0,(vy(0)-py)/(vy(0)-vy(volume)))*volume);
        if(py>H*.75)return null;
        return fmt(max+(py-y(max))*(min-max)/(y(min)-y(max)||1));
      });
      return;
    }
    const limit=k===2?Math.max(2,Math.ceil(Math.max(...rows.map(r=>r[7]))/2)*2):100;
    const y=v=>bottom-(bottom-top)*v/limit;
    readouts.set(canvas,py=>py<top||py>bottom ? null :
      fmt((bottom-py)*limit/(bottom-top))+(k===1?'%':''));
    if(k===2){
      [limit,limit/2,0].forEach(v=>{line(left,y(v),right,y(v),'#edf0f4');label(y(v),String(v))});
      rows.forEach((r,i)=>{if(r[7]!=null)rect(x(i)-bw/2,y(r[7]),bw,bottom-y(r[7]),r[8]?'#0cbb76':'#9daabd')});
      return;
    }
    const lo=k===1?15:25,hi=100-lo;
    if(k===3)rows.forEach((r,i)=>{
      if(r[12]!=null && (r[12]<lo || r[12]>hi))rect(x(i)-step/2,top,step,bottom-top,r[12]<lo?'#ffedef':'#e3f7ef');
    });
    for(const v of [hi,50,lo]){
      const col=v===50?'#aab6c5':(v===hi)===(k===1)?'#e27188':'#38a68d';
      line(left,y(v),right,y(v),col,[3,4]);label(y(v),v+(k===1?'%':''));
    }
    if(k===1)palette.forEach((c,j)=>{if(enabled[j])plot(9+j,y,c,[1.15,1.6,2.4][j])});
    else{
      const gradient=g.createLinearGradient(0,top,0,bottom);
      gradient.addColorStop(0.23,up);gradient.addColorStop(.5,'#99652c');gradient.addColorStop(.76,down);
      plot(12,y,gradient,1.85);
    }
  });
}
function render(){
  slider.min=start();slider.max=end()-1;
  $('#window').textContent=view.count+(en?' days':' 个交易日');
  $('#window').title=dates[start()]+' — '+dates[end()-1];
  $('#wider').disabled=view.count===dates.length;
  $('#closer').disabled=view.count===10;
  all('[data-length]').forEach(a=>a.setAttribute('aria-pressed',end()===dates.length && (Number(a.dataset.length)||dates.length)===view.count));
  panels.forEach(draw);inspect(selected);
}
let scheduled=false;
function redraw(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;render()});
}
function preset(size){
  pointer=null;
  view=viewport(dates.length,size||dates.length,dates.length);
  pinned=false;
  selected=dates.length-1;
  redraw();
}
function zoom(fraction,factor,point=false){
  const next=magnify(dates.length,view,fraction,factor);
  if(next.count===view.count)return;
  view=next;
  if(point){
    pinned=false;
    selected=view.first+Math.min(view.count-1,Math.floor(fraction*view.count));
  } else if(!pinned) selected=end()-1;
  redraw();
}
function clearCursor(){pointer=null;pinned=false;inspect(end()-1)}
for(const p of panels){
  const panes=p.find('.panes');
  const fraction=e=>Math.max(0,Math.min(1,(e.clientX-panes.getBoundingClientRect().left-left)/scales(p).width));
  const locate=e=>Math.min(end()-1,start()+Math.floor(fraction(e)*view.count));
  let drag=null, wheel=0;
  panes.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||drag)return;
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?120:1);
    if((view.count===dates.length&&dy>0)||(view.count===10&&dy<0))return;
    e.preventDefault();
    wheel=Math.sign(wheel)===Math.sign(dy)?wheel+dy:dy;
    if(Math.abs(wheel)<12)return;
    track(p,e);
    zoom(fraction(e),Math.exp(Math.sign(wheel)*Math.min(.32,Math.max(.085,Math.abs(wheel)*.002))),true);
    wheel=0;
  },{passive:false});
  panes.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||e.target.tagName!=='CANVAS')return;
    drag={id:e.pointerId,x:e.clientX,first:start(),moved:false};
    e.target.setPointerCapture(e.pointerId);
  };
  panes.onpointermove=e=>{
    if(drag && drag.id===e.pointerId){
      const dx=e.clientX-drag.x;
      if(!drag.moved && Math.abs(dx)<4)return;
      drag.moved=true;
      panes.classList.add('dragging');
      view=viewport(dates.length,view.count,drag.first-dx/scales(p).step);
      pinned=false;
      track(p,e);
      selected=locate(e);
      redraw();
    }else if(!pinned && e.pointerType==='mouse'){
      track(p,e);
      if(pointer)inspect(locate(e));
      else clearCursor();
    }
  };
  panes.onpointerleave=()=>{if(!pinned&&!drag)clearCursor()};
  function finish(e){
    if(drag?.id!==e.pointerId)return;
    const tap=!drag.moved && e.type==='pointerup';
    drag=null;
    panes.classList.remove('dragging');
    if(!tap)return;
    if(pinned && locate(e)===selected)return clearCursor();
    track(p,e);
    pinned=true;inspect(locate(e));
  }
  panes.onpointerup=panes.onpointercancel=panes.onlostpointercapture=finish;
  panes.ondblclick=e=>{if(e.target.tagName==='CANVAS')preset(252)};
  p.buttons.forEach((b,j)=>b.onclick=()=>{enabled[j]=!enabled[j];render()});
}
all('[data-tab]').forEach(b=>b.onclick=()=>{
  pointer=null;
  all('[data-tab]').forEach(a=>a.setAttribute('aria-pressed',a===b));
  panels.forEach(p=>p.el.classList.toggle('active',p.el.dataset.symbol===b.dataset.tab));render();
});
all('[data-length]').forEach(b=>b.onclick=()=>preset(Number(b.dataset.length)));
function buttonZoom(factor){
  pointer=null;
  const anchor=pinned?(selected-start()+.5)/view.count:end()===dates.length?1:.5;
  zoom(anchor,factor);
}
$('#wider').onclick=()=>buttonZoom(1.4);
$('#closer').onclick=()=>buttonZoom(1/1.4);
$('#signals').onclick=()=>{signals=!signals;$('#signals').setAttribute('aria-pressed',signals);render()};
$('#help').onclick=()=>$('dialog').showModal();
$('#reset').onclick=()=>preset(view.count);
slider.oninput=()=>{pointer=null;pinned=true;inspect(Number(slider.value))};
document.onkeydown=e=>{
  if($('dialog').open || e.target===slider)return;
  if(e.key==='Escape')clearCursor();
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();pointer=null;pinned=true;inspect(selected+(e.key==='ArrowRight'?1:-1));
  }
};
new ResizeObserver(render).observe($('main'));
render();
