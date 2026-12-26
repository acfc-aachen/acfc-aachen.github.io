// Small, dependency-free typesetter for the research notes. Use native MathML
// for accessible fractions, exponents, economic subscripts and summation limits.
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const row=s=>'<mrow>'+s+'</mrow>';
const frac=(a,b)=>'<mfrac>'+row(a)+row(b)+'</mfrac>';
const op=s=>'<mo>'+escape(s)+'</mo>';
const token=/\*\*|G̅W̅|\^\([^()]+\)|\[[^\]]+\]|D&A|Δ?[A-Za-z]+|\$?\d+(?:,\d{3})*(?:\.\d+)?(?:%|[MB](?![A-Za-z]))?|[\u3400-\u9fff]+|[^\s]/gu;
const separator=/^[=≈≠→≥≤<>+−·；，：,;:]$/;

function atom(s) {
  if(s==='G̅W̅') return '<mover accent="true"><mi>GW</mi><mo>¯</mo></mover>';
  if(/^\$?\d/.test(s)) return '<mn>'+s+'</mn>';
  if(/^[A-Za-zΔσεη∂∞]/.test(s)) return '<mi>'+escape(s)+'</mi>';
  if(/^[\u3400-\u9fff]/.test(s)) return '<mtext>'+escape(s)+'</mtext>';
  if(s==='$'||s==='%') return '<mo lspace="0" rspace="0">'+s+'</mo>';
  return op(s);
}

function typeset(source){
  const tokens=source
    .replaceAll('Σᵢ₌₁¹⁰ F₁(1+g)ⁱ⁻¹ ÷ (1+r)ⁱ','∑[i=1]^(10) {F[1](1+g)^(i−1)|(1+r)^(i)}')
    .replaceAll('Σₜ₌₁⁵ Fₜ ÷ (1+r)ᵗ','∑[t=1]^(5) {F[t]|(1+r)^(t)}')
    .replaceAll('g∞','g[∞]').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,v=>'^('+[...v].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')+')')
    .replace(/[₀-₉]+/g,v=>'['+[...v].map(c=>c.charCodeAt(0)-0x2080).join('')+']')
    .replaceAll('-','−').match(token)||[];
  let i=0;
  // Read each group independently, so ÷ binds to products before addition.
  function group(end=''){
    let result='', parts=[], divided=false;
    const flush=()=>{result+=parts.join('');parts=[];};
    while(i<tokens.length && tokens[i]!==end){
      const s=tokens[i++];
      if(s==='÷' && parts.length){divided=true;continue;}
      if(separator.test(s) && !divided){flush();result+=op(s);continue;}
      let html;
      if(s==='{'){
        const top=group('|'),bottom=group('}');
        html=frac(top,bottom);
      }else if(s==='('){
        const inner=group(')');
        html=row(op('(')+row(inner)+op(')'));
      }else if(s==='**'){
        html='<mrow class="math-result">'+group('**')+'</mrow>';
      }else{
        html=atom(s);
      }
      const sub=tokens[i]?.startsWith('[')?tokens[i++].slice(1,-1):'';
      const sup=tokens[i]?.startsWith('^(')?tokens[i++].slice(2,-1):'';
      if(sub||sup){
        const tag=s==='∑'&&sub&&sup?'munderover':sub&&sup?'msubsup':sub?'msub':'msup';
        const index=sub.includes('=')?typeset(sub):'<mtext>'+escape(sub)+'</mtext>';
        const power=sup.includes('/')?frac(...sup.split('/').map(typeset)):typeset(sup);
        html='<'+tag+'>'+html+(sub?row(index):'')+(sup?row(power):'')+'</'+tag+'>';
      }
      if(divided){
        parts=[frac(parts.join(''),html)];
        divided=false;
      }else{
        parts.push(html);
      }
    }
    if(end && tokens[i]!==end)throw new Error('Unmatched group in '+source);
    if(end)i++;
    flush();
    return result;
  }
  return group();
}

export function math(source) {
  try {
    return '<math display="block">'+typeset(String(source))+'</math>';
  }catch{
    return escape(String(source));
  }
}

// Measure only displayed equations. For narrow columns, split long sums at
// operators inside their existing fraction, so the denominator stays common.
function wrapSum(node,limit) {
  const elements=Array.from(node.children);
  const width=e=>e.getBoundingClientRect().width;
  if(width(node)<=limit)return;
  const lines=[[]];
  let used=0;
  for(const [i,el] of elements.entries()){
    const isBreak=e=>e.localName==='mo' && /^[+−=≈→·]$/.test(e.textContent);
    let next=width(el)+6;
    if(isBreak(el)){
      for(const item of elements.slice(i+1)){
        if(isBreak(item))break;
        next+=width(item)+6;
      }
    }
    const splitProduct=el.localName==='mo' && el.textContent==='×'
      && used+next+width(elements[i+1]||el)+5>limit*.98;
    // Adjacent parenthesized growth factors are an implicit product.
    const splitFactor=el.localName==='mrow' && el.firstElementChild?.textContent==='('
      && elements[i-1]?.lastElementChild?.textContent===')' && used+next>limit*.94;
    if(i>0 && used>0 && (splitFactor || splitProduct || (isBreak(el) && used+next>limit*.94))){
      lines.push([]);
      used=0;
    }
    lines.at(-1).push(el);
    used+=width(el)+5;
  }
  if(lines.length<2)return;
  const create=name=>document.createElementNS(node.namespaceURI,name);
  const table=create('mtable');
  for(const line of lines){
    const tr=create('mtr'),td=create('mtd');
    td.append(...line);
    tr.append(td);
    table.append(tr);
  }
  node.replaceChildren(table);
}

export function fitMath(container) {
  const initial=new WeakMap();
  const observer=new ResizeObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      const limit=entry.contentRect.width;
      const equation=el.firstElementChild;
      if(!limit||equation?.localName!=='math')continue;
      let original=initial.get(equation);
      if(original?.width===limit)continue;
      if(original)equation.replaceChildren(...original.nodes.map(n=>n.cloneNode(true)));
      else original={nodes:Array.from(equation.children,n=>n.cloneNode(true))};
      original.width=limit;
      initial.set(equation,original);
      equation.style.fontSize='';
      const width=equation.getBoundingClientRect().width;
      if(width<=limit)continue;
      const font=parseFloat(getComputedStyle(equation).fontSize);
      equation.style.fontSize=Math.max(15,font*(limit-5)/width)+'px';
      if(equation.getBoundingClientRect().width>limit){
        for(const node of [...equation.querySelectorAll('mrow')].reverse()){
          if(node.closest('.math-result')||node.firstElementChild?.textContent==='(')continue;
          const budget=node.parentElement.localName==='mfrac'?limit-53:
            node.closest('mfrac')?limit-76:limit-22;
          if(node.getBoundingClientRect().width>budget)wrapSum(node,budget);
        }
        wrapSum(equation,limit);
      }
    }
  });
  for(const el of container.querySelectorAll('.symbols,.substitution'))observer.observe(el);
  const refresh=new MutationObserver(records=>{
    for(const {target} of records){
      observer.unobserve(target);
      observer.observe(target);
    }
  });
  for(const el of container.querySelectorAll('.lab .substitution'))refresh.observe(el,{childList:true});
  return {disconnect(){observer.disconnect();refresh.disconnect();}};
}
