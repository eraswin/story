/* The First World War: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: D.e, Europe and West Asia in a Lambert conformal conic projection, with the states of 1912,
   1914 and 1923 built from today's units (A = region shapes, G = each state as a list of them, H = hand-drawn regions),
   and D.w, the world in Miller, with the side each country's land was on, year by year. */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const E=D.e,W=D.w;
/* the projections of map-data.js: a longitude and latitude to x, y */
const llE=(lon,lat)=>{const t=E.n*(lon-E.L0)*Math.PI/180,r=E.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),E.n);return [f1(E.R*r*Math.sin(t)+E.xo),f1(E.R*(r*Math.cos(t)-E.rt))]};
const Mi=lat=>1.25*Math.log(Math.tan(Math.PI/4+0.4*lat*Math.PI/180))*180/Math.PI;
const llW=(lon,lat)=>[f1((lon+180)*W.K),f1((Mi(W.top)-Mi(lat))*W.K)];
/* a point [x, y] of a viewBox [x0, y0, w, h] as left and top in % */
const at=(vb,[x,y])=>`left:${f1((x-vb[0])/vb[2]*100)}%;top:${f1((y-vb[1])/vb[3]*100)}%`;

/* a row of buttons where one is pressed: calls cb(value) when another is chosen */
function opts(group,cb){
  group.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
    $$('button',group).forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v);
  });
}
/* numbered (or labelled, with lab) tap points over a figure; on(point, index) when one is tapped */
function taps(fig,points,vb,on){
  const ov=$('.ov',fig),n0=$$('.hs',ov).length;
  ov.insertAdjacentHTML('beforeend',points.map((p,i)=>`<button class="hs${p.lab?' pill':''}${p.cls?' '+p.cls:''}" data-i="${i}" aria-pressed="false" aria-label="${(p.lab||p.n||i+1)}: ${p.h}" style="${at(vb,[p.x,p.y])}"><span>${p.lab||p.n||i+1}</span></button>`).join(''));
  const btns=$$('.hs',ov).slice(n0);
  ov.addEventListener('click',e=>{
    const b=e.target.closest('.hs');if(!b||!btns.includes(b))return;
    btns.forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');on(points[+b.dataset.i],+b.dataset.i);
  });
  return {btns,clear:()=>btns.forEach(x=>x.setAttribute('aria-pressed','false'))};
}
/* light up the [data-k] groups of a picture whose key is in ks, and fade the rest */
function focus(fig,ks){
  ks=ks&&[].concat(ks);fig.classList.toggle('focus',!!ks);
  $$('svg [data-k]',fig).forEach(g=>g.classList.toggle('hi',!!ks&&ks.includes(g.dataset.k)));
}
/* a track of steps: set(i) shows step i */
function track(el,steps,set){
  el.innerHTML=steps.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${s.aria||s.lab}${s.sm?' '+s.sm:''}: ${s.h}">${s.lab}${s.sm?`<small>${s.sm}</small>`:''}</button>`).join('');
  let cur=0;
  const go=i=>{cur=i;$$('button',el).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)});set(i)};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;go(+b.dataset.i)});
  go(0);
  return {go};
}
/* a chain of events: a track of dated steps above the picture. Each step calls show(i) to draw its picture,
   sets the one-line title over it (ft) and writes a note that says what happened (p) and why it mattered (w),
   with a Next button that leads on and brings the new picture into view */
function chain(sl,steps,show){
  const cap=$('.cap.note',sl),ft=$('.figt',sl);let cur=0;
  const T=track($('.track',sl),steps,i=>{
    cur=i;ft.textContent=steps[i].ft;show(i);
    const s=steps[i],n=steps[i+1];
    cap.innerHTML=`<div class="say"><span class="yr">${s.yr||s.lab}</span><h3>${s.h}</h3><p>${s.p}</p>${s.w?`<p class="why"><b>${s.wl||'Why it mattered:'}</b> ${s.w}</p>`:''}</div>`+
     (n?`<button class="nextstep" type="button">Next: ${n.yr||n.lab} <span aria-hidden="true">→</span></button>`:'');
  });
  cap.addEventListener('click',e=>{
    if(!e.target.closest('.nextstep'))return;
    T.go(cur+1);
    const top=$('.pic',sl).getBoundingClientRect().top;if(top<0)window.scrollBy({top:top-8,behavior:RM?'auto':'smooth'});
    const b=$('.nextstep',cap);if(b)b.focus({preventScroll:true});
  });
  return {go:T.go,cur:()=>cur};
}
/* a drawn picture: viewBox, aspect ratio and content */
function scene(fig,w,h,svg){
  fig.style.aspectRatio=`${w}/${h}`;
  const s=$('svg',fig);s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=svg;return [0,0,w,h];
}
const lbx=(vb,pt,t,cls='')=>`<span class="lbx ${cls}" style="${at(vb,pt)}">${t}</span>`;

/* ---------- maps of Europe ---------- */
$('#landE').setAttribute('d',E.land);
const pt=c=>typeof c==='string'?E.C[c]:llE(...c);
const gp=k=>E.G[k].map(a=>E.A[a]).join('');
const M={
  ll:llE,pt,P:(...a)=>a.map(pt),
  /* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
  build(fig,vb,under='',over=''){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
    svg.setAttribute('viewBox',vb.join(' '));
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker>`+
     `<marker id="${ah}c" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#4b5566"/></marker>`+
     `<marker id="${ah}a" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#c0503c"/></marker></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/><use href="#landE" class="land"/><g clip-path="url(#clipE)"><g class="rgns">${under}</g></g><path class="lake" d="${E.lakes}"/><path class="riv" d="${E.rivers}"/><use href="#landE" class="coast" style="stroke-width:${(vb[2]/750).toFixed(3)}"/>${over}`;
    return svg;
  },
  /* a state or group (one or more of them, joined) filled with a colour */
  rg:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${[].concat(k).map(gp).join('')}" style="fill:${fill}"/>`,
  /* a hand-drawn region (clipped to land because it sits in the regions group) */
  h:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${E.H[k]}" style="fill:${fill}"/>`,
  /* border lines: b12, b14 or b23 */
  bl:(k,cls='sline')=>`<path class="${cls}" d="${E.L[k]}"/>`,
  /* a marker at a place (or a longitude and latitude); a = which side its name sits (r, l, t, b) */
  mk:(c,t,a='r',cls='',k='')=>`<span class="mk ${cls} a-${a}"${k?` data-k="${k}"`:''} data-p="${pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='sea',k='')=>`<span class="lb ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
  off:(vb,c,t,cls='',k='')=>`<span class="offmap ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
/* a view: a box of w by h units centred on a longitude and latitude (1° of latitude = 40 units) */
const vE=(lon,lat,w,h)=>{const [x,y]=llE(lon,lat);return [f1(x-w/2),f1(y-h/2),w,h]};
/* one map figure or one diagram figure of a chain */
function stage(n){
  const m=$('#m'+n),d=$('#d'+n);
  return {m,d,
   map(vb,under,over,lab){m.hidden=false;if(d)d.hidden=true;M.build(m,vb,under,over);$('.ov',m).innerHTML=lab;M.place($('.ov',m),vb);routes(m,[0],[0]);return vb},
   world(vb,fill,over,lab){m.hidden=false;if(d)d.hidden=true;WM.build(m,vb,fill,over);$('.ov',m).innerHTML=lab;WM.place($('.ov',m),vb);routes(m,[0],[0]);return vb},
   dia(w,h,svg,lab){if(m)m.hidden=true;d.hidden=false;d.classList.add('dg');const vb=scene(d,w,h,svg);$('.ov',d).innerHTML=typeof lab==='function'?lab(vb):lab;return vb}};
}
const route=pts=>'M'+pts[0]+smooth(pts);
const line=pts=>'M'+pts.join('L');
/* show the routes of a step: the newest draw themselves, older ones stay faint */
function routes(fig,on,fresh){
  $$('.route[data-s]',fig).forEach(p=>{
    const s=p.dataset.s.split(' ').map(Number),show=s.some(n=>on.includes(n)),isNew=s.some(n=>fresh.includes(n));
    const keep=[...p.classList].filter(c=>c!=='route'&&c!=='on'&&c!=='done').join(' ');
    const base='route'+(keep?' '+keep:'');
    if(!show){p.setAttribute('class',base);return}
    if(isNew&&!RM){p.setAttribute('class',base);p.getBoundingClientRect();requestAnimationFrame(()=>p.setAttribute('class',base+' on'))}
    else p.setAttribute('class',base+' '+(isNew?'on':'done'));
  });
}
const arrow=(fig,c='')=>`marker-end:url(#ah${fig.id}${c})`;
/* a route that draws itself in a step's picture: points, and whether it carries an arrow head (c: '' red, 'c' grey, 'a' Allied red) */
const go=(fig,pts,cls='',head=true,c='')=>`<path class="route ${cls}" data-s="0" pathLength="1" d="${route(M.P(...pts))}"${head?` style="${arrow(fig,c)}"`:''}/>`;
/* a front line, drawn straight between points */
const front=(pts,cls='')=>`<path class="front ${cls}" d="${line(M.P(...pts))}"/>`;
const frontS=(pts,cls='')=>`<path class="front ${cls}" d="${route(M.P(...pts))}"/>`;
/* a filled area between points (an occupied zone or a salient), clipped to land */
const area=(pts,cls='fill-de')=>`<path class="${cls}" d="${line(M.P(...pts))}Z"/>`;
/* an alliance drawn between two capitals, bowed a little */
const ally=(a,b,cls='a',bow=.18)=>{const [x1,y1]=pt(a),[x2,y2]=pt(b),mx=(x1+x2)/2-(y2-y1)*bow,my=(y1+y2)/2+(x2-x1)*bow;return `<path class="ally ${cls}" d="M${x1},${y1}Q${f1(mx)},${f1(my)} ${x2},${y2}"/>`};

/* ---------- the world ---------- */
const WM={
  build(fig,vb,fill,over=''){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.classList.add('world');
    const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
    svg.setAttribute('viewBox',vb.join(' '));
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/>`+Object.entries(W.cs).map(([k,d])=>`<path class="wc" data-c="${k}" d="${d}" style="fill:${fill(k)||'var(--land)'}"/>`).join('')+over;
    return svg;
  },
  pt:c=>typeof c==='string'?W.C[c]:llW(...c),
  mk:(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" data-p="${WM.pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='tag')=>`<span class="lb ${cls}" style="${at(vb,WM.pt(c))}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
/* the colours of each side, and of each side's colonies */
const SIDEC={A:'#d0705e',a:'#eab0a3',C:'#69768a',c:'#b9c0ca',N:'#efe7d6',n:'#e3dac3',B:'#e8c46a',Q:'#b9a0c9'};
const vW=(lon0,lon1,top,bot)=>{const [x0,y0]=llW(lon0,top),[x1,y1]=llW(lon1,bot);return [x0,y0,f1(x1-x0),f1(y1-y0)]};

/* colours of the states in 1914 */
const FR='#7f9fd6',GB='#e09a9a',RU='#c9bb8f',DE='#8b93a3',AH='#e2c25c',IT='#86c79a',OT='#e0a46c',SR='#c98f8f',MN='#a87878',BG='#a3d3a3',RO='#c9a0c9',GR='#94c2e0',AL='#e8b8a8',
 BE='#ead46e',NEU='#e4dccb',FRC='#c3d0ea',GBC='#eecaca',ITC='#c8e6d2',PALE='#efe8d8',ALLY='#d0705e',CENT='#69768a';
/* Europe in 1914: every state, with its own colour unless o says otherwise */
const S14=['fr','de','ah','ru','it','gb','es','pt','ch','nl','be','lu','dk','no','se','ro','bg','rs','me','alb','gr','dod','ot','cy','mt','eg','lby','naf','sah','irn','kw','arab'];
const C14={fr:FR,de:DE,ah:AH,ru:RU,it:IT,gb:GB,es:NEU,pt:NEU,ch:NEU,nl:NEU,be:BE,lu:NEU,dk:NEU,no:NEU,se:NEU,ro:RO,bg:BG,rs:SR,me:MN,alb:AL,gr:GR,dod:ITC,ot:OT,cy:GBC,mt:GBC,eg:GBC,lby:ITC,naf:FRC,sah:PALE,irn:PALE,kw:PALE,arab:PALE};
const EU14=(o={})=>S14.map(k=>M.rg(k,o[k]||(o.all?o.all:C14[k]))).join('');
/* Europe by side: a = Allies, c = Central Powers, n = neutral; anything not listed is pale */
const SIDES14=(a,c,o={})=>S14.map(k=>M.rg(k,a.includes(k)?ALLY:c.includes(k)?CENT:(o[k]||PALE))).join('');
const S23=['pl','de2','lt2','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','irn','kw','arab','hejaz','frm','pal','jor','irq','dod'];
const B14=M.bl('b14'),B23=M.bl('b23'),B12=M.bl('b12');
const SEA=vb=>M.lab(vb,[3.0,56.0],'North Sea','sea')+M.lab(vb,[19.6,57.3],'Baltic Sea','sea')+M.lab(vb,[34.5,43.3],'Black Sea','sea')+M.lab(vb,[18.6,37.4],'Mediterranean Sea','sea');

/* ---------- a small kit of drawn things for the diagrams ---------- */
const BG0='#ebe5d8',SK='#e8c4a0',BLUE='#2f4f93',RED='#b3243b',WHITE='#fbf7ee',GOLD='#e2b648',KHAKI='#8a7d4f',FIELDG='#6f7563',HORIZON='#7d93b0';
/* a standing person, feet at (x, y), about 100 units tall.
   hat: 'pick' spiked helmet, 'stahl' German steel helmet, 'brodie' British steel helmet, 'adrian' French helmet, 'kepi', 'cap' peaked cap,
   'top' top hat, 'crown', 'bi' bicorne, 'shako', 'fez', 'scarf' headscarf, '' none; mo: moustache, beard, specs: spectacles */
const man=(x,y,s=1,o={})=>{const {coat='#3b4a5c',hat='',legs='#3a3a40',skin=SK,flip=false,robe=false,k='',hair='',arms='down',mo=false,beard=false,specs=false,rifle=false,sash='',hatc=''}=o;
 const ar=arms==='up'?['M-12,-68L-24,-100','M12,-68L24,-100']:arms==='one'?['M-12,-68L-23,-42','M12,-68L26,-102']:arms==='fwd'?['M-12,-68L-23,-42','M12,-68L36,-62']:arms==='both'?['M-12,-68L10,-56','M12,-68L30,-60']:['M-12,-68L-23,-42','M12,-68L23,-42'];
 const H={pick:`<path d="M-13,-90Q-14,-106 0,-106Q14,-106 13,-90Z" fill="#1d1d22"/><path d="M0,-106V-122" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/><path d="M-15,-90H17" stroke="#1d1d22" stroke-width="3"/>`,
  stahl:`<path d="M-15,-84Q-17,-108 0,-108Q17,-108 15,-84L18,-80H-18Z" fill="${hatc||'#5d6352'}" stroke="${INK}" stroke-width="2"/>`,
  brodie:`<path d="M-22,-92Q0,-88 22,-92Q14,-108 0,-108Q-14,-108 -22,-92Z" fill="${hatc||'#6b6a4a'}" stroke="${INK}" stroke-width="2"/>`,
  adrian:`<path d="M-15,-90Q-14,-106 0,-106Q14,-106 15,-90Z" fill="${hatc||'#6c7f9a'}" stroke="${INK}" stroke-width="2"/><path d="M-4,-106Q0,-114 4,-106" fill="${hatc||'#6c7f9a'}" stroke="${INK}" stroke-width="2"/><path d="M-20,-90H20" stroke="${INK}" stroke-width="3"/>`,
  kepi:`<path d="M-11,-92L-10,-106H10L11,-92Z" fill="#b3243b" stroke="#2a2620" stroke-width="1.5"/><path d="M-12,-92H16" stroke="#1d1d22" stroke-width="3.5"/>`,
  cap:`<path d="M-13,-93Q-14,-104 0,-104Q14,-104 13,-93Z" fill="${hatc||'#5d6352'}" stroke="${INK}" stroke-width="1.5"/><path d="M-6,-93H18" stroke="#1d1d22" stroke-width="3.5"/>`,
  top:`<path d="M-15,-93H15M-10,-93V-116H10V-93" fill="#1d1d22" stroke="#1d1d22" stroke-width="4"/>`,
  crown:`<path d="M-11,-93L-13,-108L-6,-100L0,-110L6,-100L13,-108L11,-93Z" fill="${GOLD}" stroke="#8a6512" stroke-width="1.5"/>`,
  fez:`<path d="M-9,-94L-7,-108H7L9,-94Z" fill="#b3243b" stroke="${INK}" stroke-width="1.5"/>`,
  scarf:`<path d="M-13,-80Q-15,-102 0,-102Q15,-102 13,-80Q8,-94 0,-95Q-8,-94 -13,-80Z" fill="${hatc||'#c9a24a'}" stroke="${INK}" stroke-width="1.5"/>`,
  turban:`<path d="M-13,-90Q-15,-108 0,-108Q15,-108 13,-90Z" fill="${hatc||'#e8e2d0'}" stroke="${INK}" stroke-width="1.5"/>`};
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"${k?` data-k="${k}"`:''}>`+
 (robe?`<path d="M-14,-72L-20,0H20L14,-72Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`:
  `<path d="M-10,0V-36H-1V0ZM1,0V-36H10V0Z" fill="${legs}" stroke="${INK}" stroke-width="2"/>`)+
 (rifle?`<path d="M18,-20L34,-118" stroke="#6b4a2e" stroke-width="5" stroke-linecap="round"/><path d="M33,-112L36,-130" stroke="#8a8f96" stroke-width="2.5"/>`:'')+
 `<path d="${ar[0]}M${ar[1].slice(1)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${ar[0]}M${ar[1].slice(1)}" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`+
 (robe?'':`<path d="M-15,-32L-12,-73H12L15,-32Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)+
 (sash?`<path d="M-12,-71L13,-38" stroke="${sash}" stroke-width="5"/>`:'')+
 (hair?`<circle cx="0" cy="-85" r="13.5" fill="${hair}"/>`:'')+
 `<circle cx="0" cy="-85" r="11" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`+
 (beard?`<path d="M-10,-84Q-9,-68 0,-66Q9,-68 10,-84Q0,-78 -10,-84Z" fill="${beard===true?'#6b4a2e':beard}" stroke="${INK}" stroke-width="1.2"/>`:'')+
 (mo?`<path d="M-9,-79Q-4,-83 0,-80Q4,-83 9,-79" fill="none" stroke="${mo===true?'#4a3a2a':mo}" stroke-width="3" stroke-linecap="round"/>`:'')+
 (specs?`<circle cx="-4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/><circle cx="4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/>`:'')+
 (H[hat]||'')+`</g>`};
const tommy=(x,y,s=1,o={})=>man(x,y,s,{coat:KHAKI,legs:'#6b6248',hat:'brodie',...o});
const poilu=(x,y,s=1,o={})=>man(x,y,s,{coat:HORIZON,legs:'#5d6f8a',hat:'adrian',...o});
const fritz=(x,y,s=1,o={})=>man(x,y,s,{coat:FIELDG,legs:'#4d5244',hat:'stahl',...o});
const crown=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,14L-30,-14L-14,0L0,-22L14,0L30,-14L26,14Z" fill="${GOLD}" stroke="#8a6512" stroke-width="3" stroke-linejoin="round"/><rect x="-26" y="14" width="52" height="8" fill="${BLUE}" stroke="#8a6512" stroke-width="2.5"/></g>`;
const sheet=(x,y,s=1,stamp=false,lines=5)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="15" fill="${RED}" stroke="#7d1f1b" stroke-width="2.5"/>`:''}</g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const arr=(d,c='#2f4f93',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const heads=`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2f4f93"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${RED}"/></marker><marker id="ahk" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#5b5346"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2e7d5b"/></marker></defs>`;
const paper=(w,h)=>heads+`<rect width="${w}" height="${h}" fill="${BG0}"/>`;
const card=(x,y,w,h,f='#f6f1e4',st='#b9ae98')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}" stroke="${st}" stroke-width="2.5"/>`;
const flag=(x,y,cs,w=90,h=60,vert=true)=>`<g transform="translate(${x},${y})"><path d="M0,0V${h+70}" stroke="#5b4a3a" stroke-width="5"/>${cs.map((c,i)=>vert?`<rect x="${i*w/cs.length}" y="0" width="${w/cs.length}" height="${h}" fill="${c}"/>`:`<rect x="0" y="${i*h/cs.length}" width="${w}" height="${h/cs.length}" fill="${c}"/>`).join('')}<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
/* rows of dots: n dots of colour c in a block starting at (x, y), cols per row */
const dots=(x,y,n,c,cols=10,g=18,r=6.5,cls='')=>Array.from({length:n},(_,i)=>`<circle class="${cls}" cx="${x+(i%cols)*g}" cy="${y+Math.floor(i/cols)*g}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('');
/* ships, facing right, their waterline at (x, y): 'dread' a dreadnought, 'old' an older battleship, 'cargo' a merchant ship, 'sub' a U-boat, 'cruiser' */
const ship=(x,y,s=1,kind='dread',c='#5b616b')=>{const K={
  dread:`<path d="M-120,0L-112,18H112L126,0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-60" y="-22" width="90" height="22" fill="${c}" stroke="${INK}" stroke-width="2"/><rect x="-20" y="-44" width="14" height="22" fill="#3a3a40"/><rect x="2" y="-40" width="14" height="18" fill="#3a3a40"/>`+
   [[-96,-8],[-72,-8],[44,-8],[70,-8],[96,-8]].map(([a,b])=>`<rect x="${a-11}" y="${b}" width="22" height="9" rx="3" fill="#4a4f58" stroke="${INK}" stroke-width="1.5"/><path d="M${a},${b+3}H${a+26}" stroke="${INK}" stroke-width="3"/>`).join('')+`<path d="M-30,-22V-66M-30,-58H-14" stroke="${INK}" stroke-width="2.5"/>`,
  old:`<path d="M-100,0L-92,16H92L104,0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-50" y="-20" width="80" height="20" fill="${c}" stroke="${INK}" stroke-width="2"/><rect x="-18" y="-46" width="12" height="26" fill="#3a3a40"/><rect x="2" y="-46" width="12" height="26" fill="#3a3a40"/>`+
   [[-74,-8],[66,-8]].map(([a,b])=>`<rect x="${a-11}" y="${b}" width="22" height="9" rx="3" fill="#4a4f58" stroke="${INK}" stroke-width="1.5"/><path d="M${a},${b+3}H${a+24}" stroke="${INK}" stroke-width="3"/>`).join('')+[-30,-10,10,30].map(a=>`<circle cx="${a}" cy="6" r="3" fill="${INK}"/>`).join(''),
  cargo:`<path d="M-90,-8L-80,16H84L96,-8Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-14" y="-30" width="42" height="22" fill="#e7dfcc" stroke="${INK}" stroke-width="2"/><rect x="2" y="-52" width="12" height="22" fill="#b3243b" stroke="${INK}" stroke-width="1.5"/><path d="M-60,-8V-46M60,-8V-46" stroke="${INK}" stroke-width="2.5"/>`,
  sub:`<path d="M-80,0Q-86,-12 -60,-12H64Q86,-12 82,0Q86,12 64,12H-60Q-86,12 -80,0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M-8,-12L-4,-30H18L22,-12Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M8,-30V-44H16" fill="none" stroke="${INK}" stroke-width="2.5"/>`,
  cruiser:`<path d="M-90,0L-84,14H84L96,0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-40" y="-16" width="64" height="16" fill="${c}" stroke="${INK}" stroke-width="2"/>${[-20,-6,8].map(a=>`<rect x="${a}" y="-36" width="9" height="20" fill="#3a3a40"/>`).join('')}`};
 return `<g transform="translate(${x},${y}) scale(${s})">${K[kind]}</g>`};
const waves=(y,w,c='#8fb3cc')=>`<rect x="0" y="${y}" width="${w}" height="2000" fill="${c}"/>`;
/* a biplane facing right, centred at (x, y) */
const plane=(x,y,s=1,c='#b8a07a')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-60,0Q-40,-8 30,-6Q48,-4 52,2Q46,8 30,8Q-40,8 -60,4Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M-66,-6L-58,-18M-66,4L-60,0" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-26" width="36" height="7" rx="2" fill="${c}" stroke="${INK}" stroke-width="2"/><rect x="-14" y="8" width="36" height="7" rx="2" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M-6,-19V8M14,-19V8" stroke="${INK}" stroke-width="2"/><path d="M54,-14V18" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="22" r="5" fill="${INK}"/><circle cx="0" cy="4" r="5" fill="#c0503c" stroke="${INK}" stroke-width="1.5"/></g>`;
/* a British Mark I tank, the rhomboid of 1916, facing right */
const tank=(x,y,s=1,c='#7d7552')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,-10Q-70,-46 -30,-46H40Q76,-46 86,-10L70,24H-66Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-70,-6Q-60,-34 -30,-34H40Q66,-34 74,-6L62,16H-58Z" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/><rect x="-14" y="-18" width="30" height="24" fill="#5f583e" stroke="${INK}" stroke-width="2"/><path d="M16,-8H40" stroke="${INK}" stroke-width="5"/></g>`;
/* a machine gun on a tripod, pointing right */
const mgun=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-30" y="-14" width="60" height="18" rx="4" fill="#4a4f58" stroke="${INK}" stroke-width="2.5"/><path d="M30,-6H72" stroke="${INK}" stroke-width="6"/><path d="M-6,4L-26,40M-6,4L14,40M-6,4V40" stroke="${INK}" stroke-width="4"/><rect x="-14" y="-34" width="22" height="20" fill="#6b6248" stroke="${INK}" stroke-width="2"/></g>`;
/* a field gun facing right */
const fgun=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-10,-14L70,-40" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-10,-14L70,-40" stroke="#5b616b" stroke-width="8" stroke-linecap="round"/><path d="M-10,-6L-70,18" stroke="${INK}" stroke-width="6"/><rect x="-26" y="-34" width="34" height="30" fill="#6b6248" stroke="${INK}" stroke-width="2"/><circle cx="-8" cy="6" r="22" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-8,-16V28M-30,6H14" stroke="${INK}" stroke-width="2"/></g>`;
/* a gas mask */
const mask=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,-30Q0,-48 30,-30Q40,10 0,34Q-40,10 -30,-30Z" fill="#8a8a6a" stroke="${INK}" stroke-width="3"/><circle cx="-13" cy="-12" r="10" fill="#cfe3ea" stroke="${INK}" stroke-width="3"/><circle cx="13" cy="-12" r="10" fill="#cfe3ea" stroke="${INK}" stroke-width="3"/><path d="M0,14V40Q0,56 18,60" fill="none" stroke="${INK}" stroke-width="9"/><path d="M0,14V40Q0,56 18,60" fill="none" stroke="#6b6b50" stroke-width="5"/><rect x="16" y="54" width="26" height="30" rx="5" fill="#6b6b50" stroke="${INK}" stroke-width="2.5"/></g>`;
/* barbed wire between x0 and x1 at height y */
const wire=(x0,x1,y)=>{let d='';for(let x=x0;x<x1;x+=22)d+=`M${x},${y-8}L${x+22},${y+8}M${x},${y+8}L${x+22},${y-8}`;return `<path d="${d}" stroke="#4a4038" stroke-width="2" fill="none"/><path d="M${x0},${y-8}H${x1}M${x0},${y+8}H${x1}" stroke="#4a4038" stroke-width="1.5"/>`};
/* a bar with a label: value v of max, at (x, y), width w */
const bar=(x,y,w,h,v,max,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#d8cfb8"/><rect x="${x}" y="${y}" width="${f1(w*v/max)}" height="${h}" rx="4" fill="${c}"/>`;
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- common views ---------- */
const EU=vE(15,49.5,1500,1060),WEST=vE(6,49.3,720,560),BALK=vE(22.2,42.2,560,440),ADR=vE(13.3,45.9,420,300),AHV=vE(18.6,47.0,640,450),MOR=vE(-5.2,33.2,800,560);
const capitals=(ks,a='r')=>ks.map(k=>M.mk(k[0],k[1],k[2]||a,'cap')).join('');

/* atoms of some groups but not of others: a region made by subtraction */
const rgx=(inc,exc,fill,cls='')=>{const ex=new Set([].concat(exc).flatMap(k=>E.G[k]));const as=[...new Set([].concat(inc).flatMap(k=>E.G[k]))].filter(a=>!ex.has(a));return `<path class="rgn ${cls}" d="${as.map(a=>E.A[a]).join('')}" style="fill:${fill}"/>`};
/* the Balkans in 1908-1912, before the Balkan Wars */
const S12=['rs12','me12','bg12','gr12','crete','ot12','ro12','ah','it','ru','dod'];
const C12={rs12:SR,me12:MN,bg12:BG,gr12:GR,crete:'#bcd8ec',ot12:OT,ro12:RO,ah:AH,it:IT,ru:RU,dod:ITC};
const BAL12=(o={})=>M.rg('tur',OT)+S12.map(k=>M.rg(k,o[k]||C12[k])).join('');
const BSEA=vb=>M.lab(vb,[16.6,42.6],'Adriatic Sea','sea')+M.lab(vb,[25.0,39.2],'Aegean Sea','sea')+M.lab(vb,[30.0,42.9],'Black Sea','sea');

/* ---------- the Western Front: views and lines (approximate) ---------- */
const WFV=vE(4.2,49.5,300,250),WFULL=vE(4.6,49.3,330,265),SOM=vE(2.79,50.0,21,17),VER=vE(5.42,49.2,24,19),VER2=vE(5.28,48.98,40,30);
const AISNE=[[4.85,49.08],[4.72,49.35],[4.37,49.51],[4.10,49.46],[3.90,49.40],[3.55,49.40],[3.32,49.38],[3.05,49.42],[2.83,49.42]];
/* the line of trenches, 1915 to 1917, from the North Sea to the Swiss border */
const FRONT15=[[2.75,51.13],[2.86,50.98],[2.97,50.88],[2.90,50.75],[2.88,50.68],[2.80,50.53],[2.79,50.37],[2.82,50.29],[2.70,50.12],[2.74,49.98],[2.80,49.82],[2.78,49.68],[2.95,49.53],[3.15,49.43],[3.45,49.44],[3.79,49.45],[4.00,49.32],[4.25,49.24],[4.55,49.20],[4.85,49.20],[5.10,49.25],[5.33,49.28],[5.55,49.18],[5.62,49.05],[5.54,48.91],[5.75,48.91],[6.05,48.90],[6.35,48.80],[6.65,48.62],[6.95,48.45],[7.08,48.20],[7.12,48.00],[7.17,47.86],[7.15,47.62],[7.13,47.50]];
const FRONT_N=FRONT15.slice(0,12);
const MARNE14=[[2.45,49.25],[2.85,49.02],[3.30,48.86],[3.72,48.73],[4.20,48.70],[4.60,48.73],[4.95,48.85],[5.20,49.02],[5.30,49.18],[5.55,49.20],[5.70,49.05],[5.95,48.95]];
const SPRING18=[[2.75,51.13],[2.86,50.98],[2.90,50.84],[2.70,50.76],[2.60,50.68],[2.68,50.55],[2.80,50.40],[2.75,50.25],[2.62,50.05],[2.50,49.88],[2.50,49.75],[2.60,49.62],[2.85,49.50],[3.05,49.40],[3.10,49.25],[3.25,49.10],[3.45,49.04],[3.70,49.08],[3.95,49.18],[4.08,49.27],[4.30,49.22],[4.55,49.20],[4.85,49.20],[5.10,49.25],[5.33,49.28],[5.55,49.18],[5.62,49.05],[5.54,48.91],[5.75,48.91],[6.05,48.90]];
const ARMIST=[[3.72,51.05],[3.85,50.70],[3.95,50.45],[4.20,50.20],[4.60,49.90],[4.85,49.73],[5.10,49.55],[5.30,49.40],[5.55,49.20],[5.80,49.05],[6.05,48.90]];
const HIND=[[2.82,50.29],[2.98,50.18],[3.10,50.10],[3.20,49.95],[3.29,49.85],[3.36,49.66],[3.45,49.48]];
const riv=(pts,w=2)=>`<path d="${route(M.P(...pts))}" fill="none" stroke="var(--riv)" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
const WFBASE=(o={})=>EU14({fr:FR,de:DE,be:BE,nl:NEU,lu:NEU,gb:GB,ch:NEU,...o})+riv(AISNE);

/* ---------- slide 1: the war at a glance ---------- */
{
const fig=$('#d1'),cap=$('#cap1'),W=720;
const AL=[['Great Britain','August 1914'],['France','August 1914'],['Russia','to December 1917'],['Serbia','July 1914'],['Belgium','August 1914'],['Japan','August 1914'],['Italy','from May 1915'],['Romania','from August 1916'],['United States','from April 1917']];
const CE=[['Germany','August 1914'],['Austria-Hungary','July 1914'],['Turkey','from November 1914'],['Bulgaria','from October 1915']];
const FIRST=[['gas','poison gas and gas masks'],['tank','tanks'],['helmet','steel helmets'],['sub','submarines'],['plane','aeroplanes'],['carrier','aircraft carriers']];
function show(v){
 let H,svg,lab;
 if(v==='sides'){H=600;
  svg=paper(W,H)+card(16,16,336,568,'#f6e4df','#d9a89c')+card(368,16,336,568,'#e3e6ec','#a7b0bf')+
   AL.map((r,j)=>`<rect x="34" y="${96+j*52}" width="300" height="42" rx="8" fill="#fbf2ef" stroke="#e0b8ad" stroke-width="1.5"/>`).join('')+
   CE.map((r,j)=>`<rect x="386" y="${96+j*52}" width="300" height="42" rx="8" fill="#f2f4f7" stroke="#b9c0ca" stroke-width="1.5"/>`).join('')+
   `<rect x="386" y="330" width="300" height="230" rx="10" fill="none" stroke="#a7b0bf" stroke-width="1.5" stroke-dasharray="6 5"/>`;
  lab=vb=>lbx(vb,[184,56],'The Allied Powers','yr red')+lbx(vb,[536,56],'The Central Powers','yr')+
   AL.map((r,j)=>`<span class="lbx l" style="${at(vb,[48,117+j*52])}">${r[0]} <small style="display:inline;margin-left:6px">${r[1]}</small></span>`).join('')+
   CE.map((r,j)=>`<span class="lbx l" style="${at(vb,[400,117+j*52])}">${r[0]} <small style="display:inline;margin-left:6px">${r[1]}</small></span>`).join('')+
   lbx(vb,[536,420],'Named after their place<br>in the middle of Europe','sm mute')+lbx(vb,[536,500],'Neutral: Spain, the Netherlands,<br>Switzerland, Scandinavia','sm mute');
  say(cap,{h:'The two sides',p:'The Allied Powers, led by Britain, France and Russia, were joined by Italy, Romania, the United States and others. The Central Powers were Germany and Austria-Hungary, joined by Turkey and Bulgaria. Russia left the war in December 1917.',w:'The war ended on 11 November 1918 with the defeat of the Central Powers.',wl:'In the end:'});
 }else if(v==='firsts'){H=560;
  const ic={gas:mask(0,-14,1.1),tank:tank(0,0,.82),helmet:tommy(0,62,1.2),sub:ship(0,6,.9,'sub','#5b616b'),plane:plane(0,0,1.2),carrier:`<g transform="translate(0,6)"><path d="M-100,-6L-92,16H92L104,-6Z" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/><rect x="-104" y="-14" width="208" height="8" fill="#8a7f6a" stroke="${INK}" stroke-width="2"/><rect x="40" y="-34" width="20" height="20" fill="#5b616b" stroke="${INK}" stroke-width="2"/></g>${plane(-40,-40,.5)}`};
  svg=paper(W,H)+FIRST.map((f,j)=>{const x=20+(j%3)*230,y=20+Math.floor(j/3)*270;return card(x,y,220,250,'#f6f1e4')+`<g transform="translate(${x+110},${y+110})">${ic[f[0]]}</g>`}).join('');
  lab=vb=>FIRST.map((f,j)=>lbx(vb,[130+(j%3)*230,240+Math.floor(j/3)*270],f[1],'sm')).join('');
  say(cap,{h:'A war of many firsts',p:'The war saw poison gas and gas masks, tanks, steel helmets and aircraft carriers for the first time, and submarines and aeroplanes used on a large scale. Wireless was used to send orders.',w:'Women were enlisted in great numbers too, as nurses near the front and in war factories at home.',wl:'And at home:'});
 }else{H=600;
  svg=paper(W,H)+card(16,16,688,568,'#f6f1e4')+dots(60,150,10,'#7a2a18',10,58,20)+dots(60,300,20,'#d98c6a',10,58,20)+
   [0,1,2,3].map(j=>crown(90+j*120,470,1.1)+cross(90+j*120,476,30,7)).join('');
  lab=vb=>lbx(vb,[360,90],'Soldiers killed: nearly 10 million','yr red')+lbx(vb,[360,240],'Wounded: about 20 million','yr')+lbx(vb,[360,400],'Empires that fell: four','yr')+
   lbx(vb,[90,530],'Russia','sm')+lbx(vb,[210,530],'Germany','sm')+lbx(vb,[330,530],'Austria-<br>Hungary','sm')+lbx(vb,[450,530],'Turkey','sm')+lbx(vb,[600,470],'one dot =<br>1 million people','sm mute');
  say(cap,{h:'The cost',p:'Nearly 10 million soldiers were killed and about 20 million wounded. Millions of civilians died of hunger and disease, and many more became refugees. Four empires fell.',w:'The war ‘to end all wars’ laid the ground for another one.',wl:'And after:'});
 }
 scene(fig,W,H,svg);fig.classList.add('dg');$('.ov',fig).innerHTML=lab([0,0,W,H]);
 $('#s1 .figt').textContent={sides:'Who fought whom, and when each joined',firsts:'New weapons of the war',cost:'The cost of the war, 1914 to 1918'}[v];
}
opts($('#v1'),show);show('sides');
}

/* ---------- slide 2: nationalism, a double-edged weapon ---------- */
{
const sl=$('#s2'),G=stage(2);
const steps=[
 {lab:'1871',ft:'By 1871: two new nation states, Italy and Germany',h:'Two unifications',p:'Italy was united between 1859 and 1870, and Germany in January 1871, both through war. Two new great powers now stood in the middle of Europe.',w:'Nationalism had shown it could remake the map.'},
 {lab:'Two edges',ft:'A double-edged weapon',h:'One feeling, two edges',p:'Inside a nation state such as Germany or Italy, nationalism bound people together across regions and classes. Between nations it bred rivalry, as each measured itself against the others. And in an empire of many nations, such as Russia, it pulled the peoples apart.',w:'The force that made nations also set them against each other.'},
 {lab:'Darwin',ft:'Social Darwinism: ‘the survival of the fittest’, applied to nations',h:'Social Darwinism',p:'Some writers took Darwin’s idea of the survival of the fittest, set out in 1859, and applied it to nations and races. Strong nations, they said, had a right to rule weaker ones, and war showed which were fittest.',w:'Such ideas made war look natural, even healthy.'},
 {lab:'1871',sm:'France',ft:'1871: Alsace-Lorraine taken from France',h:'The lost provinces',p:'By the Treaty of Frankfurt in May 1871, France gave Alsace and part of Lorraine, with Strasbourg and Metz, to the new German Empire, and paid it five billion francs.',w:'France had a grievance that no French government could forget.'},
 {lab:'Revenge',ft:'The spirit of revenge',h:'Revanche',p:'In Paris the statue that stands for Strasbourg, on the Place de la Concorde, was hung with black crepe. The hope of revanche, revenge, and of winning back the lost provinces lived on.',w:'France would look for allies against Germany, and Germany would try to stop it finding any.',wl:'What came next:'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){G.map(EU,EU14({all:PALE,it:IT,de:DE}),B14,SEA(EU)+M.lab(EU,[15.6,40.7],'Kingdom<br>of Italy','tag two')+M.lab(EU,[10.6,51.6],'German<br>Empire','tag two')+capitals([['rome','Rome','l'],['berlin','Berlin','t']]))}
 else if(i===1){const H=500;
  G.dia(W,H,paper(W,H)+`<g transform="translate(360,250) rotate(-30)"><path d="M-260,0L200,-22L250,0L200,22Z" fill="#c9ced6" stroke="${INK}" stroke-width="3"/><path d="M-260,0H200" stroke="${INK}" stroke-width="1.5"/><rect x="-300" y="-40" width="18" height="80" rx="5" fill="#8a6512" stroke="${INK}" stroke-width="2.5"/><rect x="-345" y="-9" width="48" height="18" rx="6" fill="#6b4a2e" stroke="${INK}" stroke-width="2"/></g>`+
   arr('M250,90Q300,140 330,190','#2e7d5b',5,'ahg')+arr('M470,420Q420,360 400,310','#b3243b',5,'ahr'),vb=>
   lbx(vb,[200,60],'one edge: it unites a people<br>within a country','yr grn')+lbx(vb,[520,450],'the other: it sets nations<br>against each other','yr red'));
 }else if(i===2){const H=520;
  G.dia(W,H,paper(W,H)+`<path d="M90,440H630" stroke="${INK}" stroke-width="4"/>`+[[150,1],[300,1.4],[450,1.9],[600,2.5]].map(([x,s],j)=>man(x,440,s,{coat:['#8a8070','#6b6248','#5b616b','#3b4a5c'][j],hat:j===3?'pick':''})).join('')+
   arr('M120,120H600','#b3243b',6,'ahr'),vb=>lbx(vb,[360,80],'the ‘fittest’ nations, it was said, should rule the rest','yr red')+lbx(vb,[360,480],'an idea from biology, wrongly applied to peoples','sm mute'));
 }else if(i===3){G.map(WEST,EU14({all:PALE,fr:FR,de:DE,al:'#c0503c'})+M.rg('al','#c0503c'),B14,M.lab(WEST,[7.2,47.95],'Alsace-<br>Lorraine','tag two')+capitals([['paris','Paris','b']])+M.mk('strasbourg','Strasbourg','r')+M.mk('metz','Metz','t')+M.lab(WEST,[1.6,46.6],'France','tag')+M.lab(WEST,[10.6,51.8],'German Empire','tag'))}
 else{const H=540;
  G.dia(W,H,paper(W,H)+`<rect x="240" y="330" width="240" height="160" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/><rect x="220" y="490" width="280" height="22" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/>`+
   `<path d="M300,330V220Q300,150 360,140Q420,150 420,220V330Z" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><circle cx="360" cy="120" r="34" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><path d="M326,108Q360,64 394,108Z" fill="#a8a08a" stroke="${INK}" stroke-width="2"/>`+
   `<path d="M286,150Q360,200 434,150L450,330H270Z" fill="#1d1d22" opacity=".82"/><path d="M320,96Q360,80 400,96" fill="none" stroke="#1d1d22" stroke-width="10" opacity=".8"/>`+[260,330,400,470].map(x=>`<circle cx="${x}" cy="350" r="20" fill="none" stroke="#3a5a2a" stroke-width="7"/>`).join(''),vb=>
   lbx(vb,[360,40],'Paris: the statue of Strasbourg in black','yr')+lbx(vb,[360,410],'STRASBOURG','dk')+lbx(vb,[600,260],'wreaths of<br>mourning','sm'));
 }
});
}

/* ---------- slide 3: the other edge, empires of many nations ---------- */
{
const sl=$('#s3'),G=stage(3);
const PEO=[['pGer','#e2c25c','Germans',[14.2,47.75]],['pCze','#d98080','Czechs',[15.3,49.75]],['pSlk','#8fb3e0','Slovaks',[19.4,48.75]],['pPol','#e8a0b0','Poles',[20.6,50.0]],['pUkr','#9cd0e8','Ukrainians',[24.7,49.2]],
 ['pRom','#c9a0d9','Romanians',[23.9,46.3]],['pHun','#a6d38a','Hungarians',[19.2,46.9]],['pCro','#e8b070','Croats',[16.7,45.15]],['pSlo','#b9e0b0','Slovenes',[14.6,46.35]],['pMix','#c8c0b0','Serbs, Croats<br>and Muslims',[18.0,44.05]],['pIta','#86c79a','Italians',[11.0,46.05]]];
const steps=[
 {lab:'Russia',ft:'The Russian Empire: many nations under the Tsar',h:'Russification',p:'Poles, Finns, Lithuanians, Latvians, Estonians and Ukrainians lived on Russia’s western edge, and many other peoples further east. From the 1880s the Tsars forced the Russian language and Russian ways on them, and they resented it.',w:'These peoples were a threat to the Tsar’s empire. In 1917 and 1918 most of those in the west broke away.'},
 {lab:'Austria',ft:'The peoples of Austria-Hungary about 1910',h:'An empire of many peoples',p:'Germans and Hungarians ruled Austria-Hungary, but together they were fewer than half of its people. Czechs, Slovaks, Poles, Ukrainians, Romanians, Croats, Serbs, Slovenes and Italians made up the rest.',w:'If every people won its own state, the empire would fall apart; so Austria fought every national movement.'},
 {lab:'Italians',ft:'‘Unredeemed Italy’: Trentino and Trieste, still Austrian',h:'Italia irredenta',p:'After 1870 Italians still lived under Austrian rule in the Trentino and around Trieste. Nationalists called these lands Italia irredenta, unredeemed Italy, and wanted a Greater Italy that included them.',w:'Italy would soon be Austria’s ally on paper, but it wanted Austrian land. In 1915 it would join the other side.'},
 {lab:'Balkans',ft:'Bosnians and Macedonians: peoples without states',h:'The Balkans',p:'In the Balkans many peoples lived mixed together, and some, like the Bosnians and Macedonians, had no state of their own. Every neighbouring state claimed them.',w:'The Balkans would decide the outbreak of the war.'},
 {lab:'Serbia',ft:'Serbia, and the South Slavs of Austria-Hungary',h:'Pan-Serbism',p:'Serbia, independent since 1878, dreamed of a Greater Serbia, joining to it the South Slavs, about seven million of them, who lived in Austria-Hungary: Serbs, Croats and Slovenes.',w:'For Austria, a Greater Serbia meant the loss of its southern lands, and perhaps the end of the empire. Russia, the great Slav power, stood behind the Slavs, so the Balkans set Russia and Austria against each other.'}];
chain(sl,steps,i=>{
 if(i===0){const v=vE(25,56,1150,950);G.map(v,EU14({all:PALE,ru:RU,de:DE,ah:AH})+M.rg('bl','#c0503c'),B14,M.lab(v,[26,62.8],'Finns','tag')+M.lab(v,[25.5,57.6],'Latvians, Estonians','tag')+M.lab(v,[24.1,55.3],'Lithuanians','tag')+M.lab(v,[20.4,52.3],'Poles','tag')+M.lab(v,[31,49.4],'Ukrainians','tag')+M.lab(v,[37.5,56],'Russia','tag')+capitals([['petrograd','St Petersburg','r']]))}
 else if(i===1)G.map(AHV,EU14({all:PALE})+PEO.map(([k,c])=>M.rg(k,c)).join(''),B14,PEO.map(([k,c,t,p])=>M.lab(AHV,p,t,'tag sm two')).join(''));
 else if(i===2)G.map(ADR,EU14({all:PALE,it:IT,ah:AH})+M.rg('tyr','#4f9a68'),B14,M.lab(ADR,[11.2,46.25],'Trentino','tag')+M.lab(ADR,[13.95,45.82],'Trieste','tag')+M.lab(ADR,[11.8,44.95],'Italy','tag')+M.lab(ADR,[15.2,46.7],'Austria-Hungary','tag'));
 else if(i===3)G.map(BALK,EU14({all:PALE,ah:AH,ot:OT,rs:SR,bg:BG,gr:GR})+M.rg('bos','#c0503c')+M.rg('mac','#c0503c'),B12,M.lab(BALK,[17.8,44.1],'Bosnians','tag')+M.lab(BALK,[22.0,41.35],'Macedonians','tag'));
 else{const v=vE(18,45,760,620);G.map(v,EU14({all:PALE,ah:AH,rs:'#e8d8c8',me:'#e8d8c8',ot:'#efe2cc'})+M.rg('rs12','#c0503c')+M.rg('ssl','#e8a090'),B12,M.lab(v,[21.0,43.35],'Serbia','tag')+M.lab(v,[15.6,45.6],'South Slavs<br>in Austria-Hungary','tag two')+capitals([['belgrade','Belgrade','r'],['vienna','Vienna','r']]))}
});
}

/* ---------- slide 4: Bismarck's web ---------- */
{
const sl=$('#s4'),G=stage(4);
const steps=[
 {lab:'1871',ft:'1871: France, beaten and alone',h:'Keep France alone',p:'Bismarck expected France to seek revenge, but France could not fight Germany without allies. ‘As long as it is without allies,’ he said, ‘France poses no danger to us.’',w:'Every treaty Bismarck made after 1871 had this aim.'},
 {lab:'1873',ft:'1873: the Three Emperors’ League',h:'Three emperors',p:'The emperors of Germany, Austria-Hungary and Russia agreed to work together for monarchy and the status quo, and against socialism. Austria and Russia were to keep to their own halves of the Balkans.',w:'France’s two possible allies in the east were both tied to Germany.'},
 {lab:'1879',ft:'1878–79: Russia leaves, and the Dual Alliance',h:'The Dual Alliance',p:'At the Congress of Berlin in 1878, Russia felt that Germany had sided with Austria, and the League broke up. In 1879 Germany and Austria-Hungary promised to help each other if Russia attacked either of them.',w:'The Dual Alliance with Austria became the fixed point of German policy until 1914.'},
 {lab:'1882',ft:'1881–82: Tunis, and the Triple Alliance',h:'The Triple Alliance',p:'In 1881 France made Tunis a protectorate, the land across the sea that Italy had wanted. An angry Italy joined Germany and Austria-Hungary in the Triple Alliance of 1882.',w:'France was still alone, and now had an enemy to its south-east as well.'},
 {lab:'1887',ft:'1887: the secret Reinsurance Treaty with Russia',h:'Reinsurance',p:'The Three Emperors’ League, revived in 1881, broke down again in 1887, when Russia and Austria quarrelled over Bulgaria. So Bismarck signed a secret treaty with Russia alone: each would stay neutral if the other went to war with a third power (unless Germany attacked France or Russia attacked Austria). Austria was not told.',w:'Germany was linked to everyone who mattered except Britain, and Britain kept apart. France was isolated.'},
 {lab:'1890',ft:'1890: Bismarck goes, and the treaty with Russia lapses',h:'The pilot leaves',p:'William II became Kaiser in 1888, aged twenty-nine, and soon disagreed with the old Chancellor. In March 1890 he forced Bismarck to resign, and that June the new government let the Reinsurance Treaty with Russia lapse.',w:'Russia was free to look for another friend, and France was waiting.',wl:'What came next:'}];
const caps=[['paris','Paris','l'],['berlin','Berlin','t'],['vienna','Vienna','b'],['petrograd','St Petersburg','r'],['rome','Rome','b'],['london','London','t']];
chain(sl,steps,i=>{
 const o={all:PALE,fr:FR},tri=ally('berlin','vienna','c')+ally('vienna','rome','c',.2)+ally('berlin','rome','c',-.2);
 let l='',u;
 if(i===0)u=EU14({...o,de:DE});
 if(i===1){u=EU14({...o,de:DE,ah:AH,ru:RU});l=ally('berlin','vienna','c')+ally('vienna','petrograd','c',-.15)+ally('berlin','petrograd','c')}
 if(i===2){u=EU14({...o,de:DE,ah:AH,ru:'#e8e0cc'});l=ally('berlin','vienna','c')+ally('berlin','petrograd','gone')+ally('vienna','petrograd','gone',-.15)}
 if(i===3){u=EU14({...o,de:DE,ah:AH,it:IT,naf:'#9fb4dc'});l=tri}
 if(i===4){u=EU14({...o,de:DE,ah:AH,it:IT,ru:RU});l=tri+ally('berlin','petrograd','c dash')}
 if(i===5){u=EU14({...o,de:DE,ah:AH,it:IT,ru:'#e8e0cc'});l=tri+ally('berlin','petrograd','gone')}
 G.map(EU,u,B14+l,SEA(EU)+capitals(caps)+(i===3?M.mk('tunis','Tunis, 1881','l','war'):'')+M.lab(EU,[1.2,45.6],'France','tag')+(i===4?M.lab(EU,[28.0,54.2],'secret','tag sm'):'')+(i===5?M.lab(EU,[28.0,54.2],'lapsed','tag sm'):''));
});
}

/* ---------- slide 5: France finds friends, and Britain takes fright ---------- */
{
const sl=$('#s5'),G=stage(5);
const ENT='#d0705e',TRI='#69768a';
const AFR=vW(-20,53,38,-36);
const RUL={GB:'#e09a9a',FR:'#7f9fd6',DE:'#69768a',IT:'#86c79a',PT:'#d9b38a',BE:'#ead46e',ES:'#e6d3a3',FREE:'#fffaf0'};
const R14={Egypt:'GB',Sudan:'GB','S. Sudan':'GB',Libya:'IT',Tunisia:'FR',Algeria:'FR',Morocco:'FR','W. Sahara':'ES',Mauritania:'FR',Senegal:'FR',Mali:'FR',Guinea:'FR',"Côte d'Ivoire":'FR','Burkina Faso':'FR',Niger:'FR',Benin:'FR',Chad:'FR','Central African Rep.':'FR',Congo:'FR',Gabon:'FR',
 Gambia:'GB','Sierra Leone':'GB',Ghana:'GB',Nigeria:'GB',Togo:'DE',Cameroon:'DE','Eq. Guinea':'ES','Guinea-Bissau':'PT',Liberia:'FREE',Ethiopia:'FREE',Eritrea:'IT',Djibouti:'FR',Somalia:'IT',Somaliland:'GB',Kenya:'GB',Uganda:'GB',Tanzania:'DE',Rwanda:'DE',Burundi:'DE',
 'Dem. Rep. Congo':'BE',Angola:'PT',Mozambique:'PT',Zambia:'GB',Zimbabwe:'GB',Malawi:'GB',Botswana:'GB',Namibia:'DE','South Africa':'GB',Lesotho:'GB',eSwatini:'GB',Madagascar:'FR',Comoros:'FR','São Tomé and Principe':'PT','Cabo Verde':'PT',Mauritius:'GB',Seychelles:'GB'};
const africa=k=>k in R14;
const caps=[['paris','Paris','b'],['berlin','Berlin','t'],['vienna','Vienna','b'],['petrograd','St Petersburg','r'],['rome','Rome','b'],['london','London','t']];
const tri=ally('berlin','vienna','c')+ally('vienna','rome','c',.2)+ally('berlin','rome','c',-.2);
const steps=[
 {lab:'1894',ft:'1894: France and Russia allied',h:'The Franco-Russian Alliance',p:'With the Reinsurance Treaty gone, Russia needed a friend. France offered friendship and loans, and in 1894 the two signed a military alliance.',w:'France’s isolation was over, and Germany now faced a possible war on two fronts.'},
 {lab:'Africa',ft:'By 1900: Africa shared out among seven European states',h:'The scramble for Africa',p:'In 1876 Europeans ruled only about a tenth of Africa: French Algeria, the British Cape Colony, and forts and trading posts on the coasts. By 1900 Britain, France, Germany, Belgium, Italy, Portugal and Spain had divided more than nine tenths of it between them, and by 1914 only Ethiopia and Liberia were free.',w:'Colonies were the ‘barometer’ of a nation’s status. To gain more, one power now had to take from another.'},
 {lab:'1897',ft:'Germany’s colonies: late, few and scattered',h:'A place in the sun',p:'Germany took its first colonies only in 1884 and 1885: Togo, Kamerun, South-West Africa and East Africa, and islands in the Pacific. In 1897 its foreign minister, Bernhard von Bülow, said that Germany too demanded ‘a place in the sun’.',w:'Germany looked for outlets in every direction, and each attempt caused a crisis.'},
 {lab:'Industry',ft:'Germany overtakes Britain in steel',h:'‘Made in Germany’',p:'From 1887 British law made German goods carry the label ‘Made in Germany’, as a warning to buyers. It became a mark of quality instead. By 1914 Germany made more than twice as much steel as Britain.',w:'Every German success in trade alarmed Britain.'},
 {lab:'Ships',ft:'Britain owned nearly half the world’s merchant ships',h:'Mistress of the seas',p:'Britain owned nearly half of the world’s merchant shipping, and its navy guarded the sea lanes of its empire. From 1898 Germany began to build a great battle fleet, and some German industrialists believed that Germany could master world trade only after a war with Britain.',w:'Britain began to look for friends in Europe.'},
 {lab:'1904',ft:'1904: the Entente Cordiale between Britain and France',h:'The Entente Cordiale',p:'Britain, alarmed by Germany’s navy, trade and colonies, settled its quarrels with France: France accepted Britain’s position in Egypt, Britain accepted France’s special place in Morocco, and they agreed on Nigeria and Siam.',w:'An agreement, not an alliance, but it ended Britain’s ‘splendid isolation’ in Europe.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0)G.map(EU,EU14({all:PALE,de:TRI,ah:TRI,it:TRI,ru:ENT,fr:ENT}),B14+tri+ally('paris','petrograd','a',-.12),SEA(EU)+capitals(caps));
 else if(i<=2){const fill=k=>!africa(k)?'':i===1?RUL[R14[k]]:(R14[k]==='DE'?'#4b5566':'#f3ece0');
  G.world(AFR,fill,'',i===1?WM.lab(AFR,[8,19],'French')+WM.lab(AFR,[29,13],'British')+WM.lab(AFR,[23,-2.5],'Belgian')+WM.lab(AFR,[17,-13],'Portuguese')+WM.lab(AFR,[39,9],'Ethiopia,<br>free','tag two ink')+WM.lab(AFR,[-9.5,7.5],'Liberia','tag ink')+WM.lab(AFR,[17,27],'Italian'):
   WM.lab(AFR,[1,8],'Togo')+WM.lab(AFR,[12.5,5.5],'Kamerun')+WM.lab(AFR,[17,-22],'South-West Africa')+WM.lab(AFR,[35,-6],'East Africa'));
 }else if(i===3){const H=500;
  G.dia(W,H,paper(W,H)+card(20,20,680,460,'#f6f1e4')+`<rect x="230" y="${320-f1(7.7*12.5)}" width="120" height="${f1(7.7*12.5)}" fill="#e09a9a" stroke="${INK}" stroke-width="2"/><rect x="400" y="${320-f1(17.6*12.5)}" width="120" height="${f1(17.6*12.5)}" fill="#69768a" stroke="${INK}" stroke-width="2"/><path d="M180,320H580" stroke="${INK}" stroke-width="3"/>`+
   `<rect x="270" y="380" width="180" height="56" rx="6" fill="#fbf6e8" stroke="${INK}" stroke-width="2.5"/>`,vb=>lbx(vb,[290,345],'Britain')+lbx(vb,[460,345],'Germany')+lbx(vb,[360,52],'Steel made in 1913','yr')+lbx(vb,[360,408],'MADE IN GERMANY','yr red'));
 }else if(i===4){const H=480;
  G.dia(W,H,paper(W,H)+waves(330,W)+[0,1,2,3].map(j=>ship(110+j*170,330,.75,'cargo',j<2?'#9a4a3a':'#5b616b')).join('')+`<path d="M360,180V440" stroke="${INK}" stroke-width="3" stroke-dasharray="8 6"/>`,vb=>
   lbx(vb,[190,140],'British ships:<br>half the world’s','yr red')+lbx(vb,[530,140],'everyone else','yr'));
 }else G.map(EU,EU14({all:PALE,de:TRI,ah:TRI,it:TRI,ru:ENT,fr:ENT,gb:ENT,eg:'#eecaca',naf:'#c3d0ea'}),B14+tri+ally('paris','petrograd','a',-.12)+ally('paris','london','a',.3),SEA(EU)+capitals(caps));
});
}

/* ---------- slide 6: Morocco, 1905-06 ---------- */
{
const sl=$('#s6'),G=stage(6);
const steps=[
 {lab:'1904',ft:'Morocco in 1904: free, but promised to France',h:'The last free land of North Africa',p:'Morocco was an independent sultanate beside French Algeria. In the Entente Cordiale of 1904 Britain had recognised it as France’s sphere of influence.',w:'France expected to take Morocco over step by step.'},
 {lab:'1905',ft:'31 March 1905: the Kaiser at Tangier',h:'The Kaiser lands at Tangier',p:'Kaiser William II landed at Tangier and declared his support for the Sultan’s independence. Germany demanded an international conference on Morocco.',w:'Germany hoped to show France that Britain would not stand by it, and so break the new Entente.'},
 {lab:'1906',ft:'1906: the Algeciras Conference',h:'The powers decide',p:'At Algeciras in Spain, Britain, Russia, Italy and Spain backed France’s special rights in Morocco, with an ‘Open Door’ for everyone’s trade. Only Austria-Hungary stood with Germany.',w:'Germany suffered a diplomatic defeat in front of all the powers.'},
 {lab:'Result',ft:'The result: a stronger Entente',h:'The opposite of what Germany wanted',p:'Instead of splitting Britain and France, the crisis pushed them closer: their soldiers and sailors began to talk about how they would fight together.',w:'Britain, now firmly at France’s side, turned next to settling its quarrels with Russia.',wl:'What came next:'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===2){const H=500,side=[['Britain','#e09a9a'],['Russia','#c9bb8f'],['Italy','#86c79a'],['Spain','#e6d3a3']];
  G.dia(W,H,paper(W,H)+`<ellipse cx="360" cy="260" rx="250" ry="120" fill="#a8743f" stroke="${INK}" stroke-width="3"/>`+
   side.map((s,j)=>`<circle cx="${140+j*90}" cy="${150+(j%2)*10}" r="34" fill="${s[1]}" stroke="${INK}" stroke-width="2.5"/>`).join('')+`<circle cx="560" cy="200" r="40" fill="${FR}" stroke="${INK}" stroke-width="3"/>`+
   `<circle cx="300" cy="380" r="40" fill="${DE}" stroke="${INK}" stroke-width="3"/><circle cx="410" cy="385" r="34" fill="${AH}" stroke="${INK}" stroke-width="2.5"/>`,vb=>
   side.map((s,j)=>lbx(vb,[140+j*90,150+(j%2)*10],s[0],'sm')).join('')+lbx(vb,[560,200],'France','sm')+lbx(vb,[300,380],'Germany','sm dk')+lbx(vb,[410,385],'Austria-<br>Hungary','sm')+lbx(vb,[360,40],'For France','yr red')+lbx(vb,[360,470],'For Germany','yr'));
 }else if(i===3){const H=460;
  G.dia(W,H,paper(W,H)+card(20,20,330,420,'#e3e6ec')+card(370,20,330,420,'#f6e4df')+man(185,380,2.2,{coat:'#5b616b',hat:'pick',mo:'#3a2a1a'})+man(475,380,2.0,{coat:'#3b4a5c',hat:'top',arms:'shake'})+man(600,380,2.0,{coat:HORIZON,hat:'kepi',flip:true,arms:'shake'}),vb=>
   lbx(vb,[185,60],'Germany: humiliated','yr')+lbx(vb,[535,60],'Britain and France: closer','yr red'));
 }else G.map(MOR,EU14({all:PALE,naf:FRC,es:NEU,gb:GB})+M.rg('mar',i===3?'#7f9fd6':'#f0d9a0'),B14,M.lab(MOR,[-6.2,31.8],'Morocco','tag')+M.lab(MOR,[0.6,32.9],'Algeria (French)','tag')+M.lab(MOR,[-3.8,38.3],'Spain','tag')+
   M.mk('fez','Fez','r')+(i>=1?M.mk('tangier','Tangier','l','war'):'')+(i>=2?M.mk('algeciras','Algeciras','r'):''));
});
}

/* ---------- slide 7: the Triple Entente, two armed camps ---------- */
{
const sl=$('#s7'),G=stage(7);
const ENT='#d0705e',TRI='#69768a';
const steps=[
 {lab:'1907',sm:'Asia',ft:'1907: Britain and Russia settle their quarrels in Asia',h:'The Anglo-Russian Convention',p:'Russia, beaten by Japan and shaken by the revolution of 1905, made a deal with Britain. Persia was split into a Russian north and a British south-east with a neutral middle; Afghanistan was left to Britain; both kept out of Tibet.',w:'The last link was in place: Britain, France and Russia were now friends.'},
 {lab:'1907',sm:'Europe',ft:'By 1907: two armed camps',h:'Triple Entente and Triple Alliance',p:'Europe was divided between the Triple Alliance of Germany, Austria-Hungary and Italy, and the Triple Entente of Britain, France and Russia.',w:'A quarrel between any two members could now drag in all the others.'},
 {lab:'Encircled',ft:'How Germany saw it: encirclement',h:'Encirclement',p:'Germans saw the Entente as a ring of enemies built to deny Germany its place as a world power. In truth it was a defensive grouping, held together by fear of Germany.',w:'Germany decided that Austria-Hungary was its only sure ally, and that it must back Austria whatever happened.'}];
chain(sl,steps,i=>{
 const W=720,caps=[['paris','Paris','b'],['berlin','Berlin','t'],['vienna','Vienna','b'],['petrograd','St Petersburg','r'],['rome','Rome','b'],['london','London','t']];
 const tri=ally('berlin','vienna','c')+ally('vienna','rome','c',.2)+ally('berlin','rome','c',-.2);
 if(i===0){const H=520;
  G.dia(W,H,paper(W,H)+card(16,16,220,488,'#f6f1e4')+card(250,16,220,488,'#f6f1e4')+card(484,16,220,488,'#f6f1e4')+
   `<g transform="translate(126,250)"><rect x="-80" y="-140" width="160" height="80" fill="${ENT}" opacity=".55"/><rect x="-80" y="-60" width="160" height="70" fill="#efe8d8"/><rect x="-80" y="10" width="160" height="80" fill="#e09a9a" opacity=".9"/><rect x="-80" y="-140" width="160" height="230" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`+
   `<g transform="translate(360,250)"><rect x="-80" y="-120" width="160" height="200" fill="#e09a9a" stroke="${INK}" stroke-width="2.5"/></g><g transform="translate(594,250)"><rect x="-80" y="-120" width="160" height="200" fill="#efe8d8" stroke="${INK}" stroke-width="2.5"/>${cross(0,0,40,6)}</g>`,vb=>
   lbx(vb,[126,56],'Persia','yr')+lbx(vb,[126,150],'Russian','sm')+lbx(vb,[126,225],'neutral','sm')+lbx(vb,[126,300],'British','sm')+lbx(vb,[360,56],'Afghanistan','yr')+lbx(vb,[360,250],'British sphere','sm')+lbx(vb,[594,56],'Tibet','yr')+lbx(vb,[594,410],'both to<br>keep out','sm'));
 }else if(i===2){const H=560;
  G.dia(W,H,paper(W,H)+`<circle cx="360" cy="280" r="96" fill="#69768a" stroke="${INK}" stroke-width="3"/><circle cx="360" cy="280" r="210" fill="none" stroke="#b3243b" stroke-width="5" stroke-dasharray="14 10"/>`+
   [[130,140],[600,170],[360,500]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="62" fill="${ENT}" stroke="${INK}" stroke-width="3"/>`).join('')+arr('M200,170L270,215','#b3243b',5,'ahr')+arr('M535,195L455,235','#b3243b',5,'ahr')+arr('M360,435V385','#b3243b',5,'ahr'),vb=>
   lbx(vb,[360,280],'Germany','dk')+lbx(vb,[130,140],'Britain','dk')+lbx(vb,[600,170],'Russia','dk')+lbx(vb,[360,500],'France','dk')+lbx(vb,[360,40],'a ring of enemies?','yr red'));
 }else G.map(EU,EU14({all:PALE,de:TRI,ah:TRI,it:TRI,ru:ENT,fr:ENT,gb:ENT}),B14+tri+ally('paris','petrograd','a',-.12)+ally('paris','london','a',.3)+ally('london','petrograd','a',-.1),SEA(EU)+capitals(caps)+M.lab(EU,[33,52],'Triple Entente','tag')+M.lab(EU,[9.0,50.4],'Triple Alliance','tag'));
});
}

/* ---------- slide 8: the arms race ---------- */
{
const sl=$('#s8'),G=stage(8);
const steps=[
 {lab:'Militarism',ft:'Militarism',h:'Glorifying military power',p:'Militarism means admiring military power and building up strong armed forces ready for war. Generals gained great influence, and each power drew up detailed war plans in peacetime.',w:'Without militarism and the alliances, war might have been avoided, or kept to Austria and Serbia.'},
 {lab:'Armies',ft:'Bigger armies, longer service',h:'Armies grow',p:'Germany greatly increased its standing army. In 1913 France lengthened compulsory military service from two years to three, and Russia expanded its army.',w:'Each increase made the neighbours feel less safe, so they increased theirs.'},
 {lab:'1906',ft:'1906: HMS Dreadnought makes every older battleship out of date',h:'The Dreadnought',p:'Britain launched HMS Dreadnought in 1906. With ten big 12-inch guns instead of four, and fast steam turbines, she could outfight any older battleship.',w:'Britain’s lead in old ships counted for little now: the race began again from nearly nothing.'},
 {lab:'Race',ft:'The naval race: ‘We want eight, and we won’t wait!’',h:'Britain against Germany',p:'Germany began to build its own dreadnoughts, and Britain spent more and more to stay ahead. In 1909 the British public demanded eight new dreadnoughts in a single year.',w:'The naval race turned Britain firmly against Germany.'},
 {lab:'Fear',ft:'Fear, suspicion and hostility',h:'An arms race',p:'The race for bigger armies and fleets bred fear, suspicion and hostility among the nations of Europe.',w:'When a crisis came, every power was armed and every plan was ready.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=480;G.dia(W,H,paper(W,H)+card(20,20,680,440,'#f6f1e4')+[0,1,2,3,4].map(j=>fritz(160+j*100,400,1.6,{hat:'pick',rifle:true})).join('')+flag(560,60,['#1d1d1d','#f6f1e4','#c8352b'],90,60,false),vb=>lbx(vb,[300,80],'admire the army; prepare for war','yr'))}
 else if(i===1){const H=500;
  G.dia(W,H,paper(W,H)+card(20,20,680,460,'#f6f1e4')+[0,1].map(j=>`<rect x="${120+j*110}" y="160" width="100" height="70" rx="6" fill="${FR}" stroke="${INK}" stroke-width="2"/>`).join('')+[0,1,2].map(j=>`<rect x="${120+j*110}" y="320" width="100" height="70" rx="6" fill="${FR}" stroke="${INK}" stroke-width="2"/>`).join('')+
   poilu(560,420,1.5,{hat:'kepi',rifle:true}),vb=>lbx(vb,[230,120],'France, before 1913: two years’ service','yr')+lbx(vb,[285,280],'from 1913: three years','yr red')+[1,2].map(j=>lbx(vb,[60+j*110,195],'year '+j,'dk')).join('')+[1,2,3].map(j=>lbx(vb,[60+j*110,355],'year '+j,'dk')).join(''));
 }else if(i===2){const H=500;
  G.dia(W,H,paper(W,H)+waves(400,W)+`<rect x="0" y="184" width="${W}" height="34" fill="#8fb3cc"/>`+ship(200,180,1.2,'old','#7a7f88')+ship(380,400,1.9,'dread','#5b616b'),vb=>lbx(vb,[200,90],'an older battleship: four big guns','yr')+lbx(vb,[380,470],'HMS Dreadnought, 1906: ten 12-inch guns, turbines','yr red'));
 }else if(i===3){const H=500;
  G.dia(W,H,paper(W,H)+card(20,20,330,460,'#f6e4df')+card(370,20,330,460,'#e3e6ec')+[0,1,2].map(j=>ship(185,170+j*110,.9,'dread','#7a5a50')).join('')+[0,1].map(j=>ship(535,170+j*110,.9,'dread','#5b616b')).join('')+
   `<path d="M100,470H270M450,470H620" stroke="${INK}" stroke-width="3"/>`,vb=>lbx(vb,[185,60],'Britain','yr red')+lbx(vb,[535,60],'Germany','yr')+lbx(vb,[185,440],'to stay ahead','sm')+lbx(vb,[535,440],'to catch up','sm'));
 }else{const H=480;
  G.dia(W,H,paper(W,H)+[[150,240],[360,120],[570,240],[360,380]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="58" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/>`).join('')+
   arr('M205,215L300,150','#b3243b',5,'ahr')+arr('M420,150L515,215','#b3243b',5,'ahr')+arr('M515,270L420,350','#b3243b',5,'ahr')+arr('M300,350L205,270','#b3243b',5,'ahr'),vb=>
   lbx(vb,[150,240],'more guns')+lbx(vb,[360,120],'fear')+lbx(vb,[570,240],'more guns')+lbx(vb,[360,380],'suspicion')+lbx(vb,[360,460],'each side’s arms made the other less safe','sm'));
 }
});
}

/* ---------- slide 9: the Bosnian Crisis ---------- */
{
const sl=$('#s9'),G=stage(9);
const steps=[
 {lab:'Powder keg',ft:'The Balkans in 1908: ‘the powder keg of Europe’',h:'The powder keg',p:'The Ottoman Empire still ruled a broad belt of the Balkans, from Albania to Constantinople. Around it were young states, Serbia, Montenegro, Greece, Bulgaria and Romania, each hoping to gather in its own people.',w:'Many peoples, old quarrels and two great powers, Austria and Russia, watching: one spark could set it off.'},
 {lab:'July 1908',ft:'July 1908: the Young Turk Revolution in Constantinople',h:'The Young Turks',p:'Reforming army officers, the Young Turks, forced Sultan Abdul Hamid II to bring back the constitution of 1876.',w:'While Turkey was busy with its revolution, its neighbours saw a chance to grab.'},
 {lab:'Oct 1908',ft:'6 October 1908: Austria-Hungary annexes Bosnia and Herzegovina',h:'Annexation',p:'Austria-Hungary had occupied and governed Bosnia and Herzegovina since 1878, though they still belonged to the Sultan. Now it annexed them outright.',w:'Serbs had hoped that Bosnia, with its many Serbs, would one day be part of a Greater Serbia.'},
 {lab:'1909',ft:'1909: Germany stands by Austria, and Russia backs down',h:'Russia gives way',p:'Russia protested and war seemed possible. But Germany declared it would support Austria, and Russia, still weak after its defeat by Japan in 1905, gave way in March 1909.',w:'A triumph for the Austro-German alliance, and a humiliation Russia would not forget.'},
 {lab:'Results',ft:'Two results that led towards war',h:'What the crisis left behind',p:'Serbia remained bitterly hostile to Austria. Russia began a great build-up of its army so that it would never be humiliated again, and drew closer to Serbia.',w:'Next time, Russia would not back down.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i<=2){const v=BALK;
  G.map(v,BAL12(i===2?{ah:AH}:{})+(i===2?M.rg('bos','#c0503c'):M.rg('bos','#ecd794')),B12+(i===0?'':''),BSEA(v)+M.lab(v,[20.7,43.9],'Serbia','tag')+M.lab(v,[24.6,42.85],'Bulgaria','tag')+M.lab(v,[21.0,41.2],'Ottoman Empire','tag')+M.lab(v,[22.0,39.4],'Greece','tag')+M.lab(v,[26.4,45.3],'Romania','tag')+
   M.lab(v,[17.4,44.55],i===2?'Bosnia:<br>annexed':'Bosnia','tag two sm')+M.mk('constantinople','Constantinople','b','cap')+M.mk('belgrade','Belgrade','r','cap'));
 }else if(i===3){const H=500;
  G.dia(W,H,paper(W,H)+card(16,16,688,468,'#f6f1e4')+`<path d="M120,320H600" stroke="#8a6512" stroke-width="10"/>`+man(150,400,2.2,{coat:'#5b6a3a',hat:'cap',beard:'#5b4a3a'})+man(540,400,2.2,{coat:'#3b4a5c',hat:'pick',flip:true,mo:true})+man(630,400,2.2,{coat:'#5b616b',hat:'pick',flip:true,mo:'#3a2a1a'})+
   arr('M330,200H230','#b3243b',6,'ahr'),vb=>lbx(vb,[150,90],'Russia','yr')+lbx(vb,[580,75],'Austria,<br>backed by Germany','yr')+lbx(vb,[290,250],'Russia gives way','sm'));
 }else{const H=480,R=[['Serbia','bitterly hostile to Austria'],['Russia','builds up its army'],['Serbia and Russia','drawn closer together']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*150,680,130,'#f3dcd6')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,65+j*150],r[0],'yr')+lbx(vb,[360,105+j*150],r[1])).join(''));
 }
});
}

/* ---------- slide 10: Agadir, 1911 ---------- */
{
const sl=$('#s10'),G=stage(10);
const steps=[
 {lab:'May 1911',ft:'May 1911: French troops in Fez',h:'France moves in',p:'In spite of the Algeciras settlement, French troops occupied Fez, the capital of Morocco, saying they had to put down a rebellion of tribesmen against the Sultan.',w:'France was taking Morocco over, and Germany wanted something in return.'},
 {lab:'July',ft:'1 July 1911: the gunboat Panther at Agadir',h:'The Panther’s leap',p:'Germany sent a gunboat, the Panther, to the Moroccan port of Agadir, to press France for land in the French Congo and to show that France could not decide Morocco’s fate alone.',w:'Both France and Germany prepared for war; Europe stood on the edge.'},
 {lab:'Britain',ft:'21 July 1911: Britain’s warning',h:'Britain stands by France',p:'Britain feared a German naval base on the Atlantic coast of Morocco, near its trade routes. Speaking for the government, David Lloyd George warned that Britain would not stand aside where her interests were vitally affected.',w:'Germany saw that Britain would back France, and did not want war over Morocco.'},
 {lab:'Nov 1911',ft:'November 1911: Morocco for France, a strip of the Congo for Germany',h:'The bargain',p:'Germany withdrew the gunboat and recognised a French protectorate over Morocco (set up in 1912). In return it received a stretch of the French Congo.',w:'Germany felt it had been cheated of what a world power deserved.'},
 {lab:'Results',ft:'A forecast of the war',h:'What Agadir left behind',p:'The Triple Entente grew stronger. The French hated and suspected the Germans more; the Germans now blamed the British, whose firm stand had forced them to give way.',w:'Each crisis left the two camps angrier, and readier to fight the next time.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i<=1)G.map(MOR,EU14({all:PALE,naf:FRC,es:NEU,gb:GB})+M.rg('mar','#f0d9a0'),B14,M.lab(MOR,[-5.8,32.2],'Morocco','tag')+M.lab(MOR,[0.6,32.9],'Algeria (French)','tag')+M.lab(MOR,[-3.8,38.3],'Spain','tag')+
   M.mk('fez','Fez','r',i===0?'war':'')+(i===1?M.mk('agadir','the Panther','l','ship'):M.mk('agadir','Agadir','l')));
 else if(i===2){const H=480;G.dia(W,H,paper(W,H)+card(16,16,688,448,'#f6f1e4')+man(180,420,2.6,{coat:'#2b2b30',hat:'',mo:'#e8e4dc',hair:'#e8e4dc'})+`<path d="M300,120H680V300H380L330,350V300H300Z" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>`,vb=>
  lbx(vb,[490,180],'Britain will not stand aside','yr red')+lbx(vb,[490,235],'where her interests are vitally affected','sm')+lbx(vb,[180,60],'David Lloyd George','yr'));}
 else if(i===3){const H=480;G.dia(W,H,paper(W,H)+card(16,16,330,448,'#dfe6f4')+card(374,16,330,448,'#e3e6ec')+`<path d="M120,180Q170,140 230,170Q260,230 220,300Q160,320 120,280Q90,230 120,180Z" fill="${FR}" stroke="${INK}" stroke-width="3"/>`+
   `<path d="M470,160L610,170L620,300L560,320L480,290Z" fill="#c9cfd8" stroke="${INK}" stroke-width="3"/><path d="M470,220L620,230" stroke="${DE}" stroke-width="26" opacity=".85"/>`,vb=>
   lbx(vb,[181,60],'France gets','yr')+lbx(vb,[175,240],'Morocco')+lbx(vb,[539,60],'Germany gets','yr')+lbx(vb,[545,380],'a strip of the<br>French Congo','sm'));}
 else{const H=520,R=[['The Entente','stronger'],['France','more hostile to Germany'],['Germany','angry with Britain'],['German leaders','feel cheated of their rights']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20+(j%2)*350,20+Math.floor(j/2)*250,330,230,j===0?'#f6e4df':'#f6f1e4')).join(''),vb=>R.map((r,j)=>lbx(vb,[185+(j%2)*350,110+Math.floor(j/2)*250],r[0],'yr')+lbx(vb,[185+(j%2)*350,160+Math.floor(j/2)*250],r[1],'sm')).join(''));}
});
}

/* ---------- slide 11: the First Balkan War ---------- */
{
const sl=$('#s11'),G=stage(11);
const LEAG='#c0503c';
const steps=[
 {lab:'1912',ft:'1912: the Ottoman lands in Europe',h:'A belt of Ottoman land',p:'The Ottoman Empire still held Albania, Kosovo, Macedonia, Thrace and the Sandžak, the strip between Serbia and Montenegro. The Balkan states wanted these lands, where many of their own people lived.',w:'Turkey was weak, and its harsh rule had made it hated.'},
 {lab:'League',ft:'1912: the Balkan League',h:'Four allies',p:'Bulgaria, Greece, Montenegro and Serbia formed the Balkan League in 1912, with Russia’s encouragement.',w:'For a few months, rivals worked together against a common enemy.'},
 {lab:'Oct 1912',ft:'October to December 1912: the Ottomans are driven back',h:'War',p:'Montenegro declared war in October 1912 and its allies followed. Serbian armies took Kosovo and Macedonia, the Greeks took Salonika, and the Bulgarians drove towards Constantinople.',w:'In a few weeks the Ottoman Empire lost almost all its lands in Europe.'},
 {lab:'1913',ft:'May 1913: the Treaty of London, and a new Albania',h:'The Treaty of London',p:'The Treaty of London divided the Ottoman lands in Europe among the Balkan states. Turkey kept only a strip of Thrace around Constantinople, and Albania became an independent state.',w:'How to share the conquered land was left for the victors to settle, and they could not agree.'},
 {lab:'Albania',ft:'Serbia shut out from the sea',h:'No port for Serbia',p:'Landlocked Serbia had hoped to take part of Albania and reach the Adriatic. Austria insisted on an independent Albania, to keep Serbia from growing stronger.',w:'To Serbs this was more proof of Austria’s hostility, after Bosnia in 1908.'}];
chain(sl,steps,i=>{
 const v=BALK;let u,o='';
 if(i===0)u=BAL12();
 if(i===1)u=BAL12({rs12:LEAG,me12:LEAG,bg12:LEAG,gr12:LEAG});
 if(i===2){u=BAL12({rs12:LEAG,me12:LEAG,bg12:LEAG,gr12:LEAG});o=go(G.m,['belgrade',[21.0,43.0],[21.6,42.1]],'',true,'a')+go(G.m,[[22.3,39.6],[22.5,40.2],'salonika'],'',true,'a')+go(G.m,['sofia',[25.6,42.3],[27.2,41.7],[28.2,41.25]],'',true,'a')+go(G.m,[[19.4,42.6],[19.5,42.15]],'',true,'a')}
 if(i>=3)u=BAL12({rs12:LEAG,me12:LEAG,bg12:LEAG,gr12:LEAG})+rgx('ot12',['ote','alb','tur'],'#efc9bd')+M.rg('alb',AL)+M.rg('ote',OT);
 if(i===4)o=go(G.m,['belgrade',[20.7,42.9],[20.0,41.9],[19.6,41.4]],'',true,'a');
 G.map(v,u,B12+o,BSEA(v)+(i===0?M.lab(v,[21.0,41.35],'Ottoman lands','tag')+M.lab(v,[20.0,43.15],'Sandžak','tag sm'):'')+(i>=1&&i<=2?M.lab(v,[20.8,44.0],'Serbia','tag')+M.lab(v,[24.6,42.95],'Bulgaria','tag')+M.lab(v,[22.0,39.4],'Greece','tag'):'')+
  (i>=3?M.lab(v,[20.3,40.55],'Albania','tag')+M.lab(v,[22.3,41.5],'conquered','tag sm'):'')+M.mk('constantinople','Constantinople','b','cap')+(i===2?M.mk('salonika','Salonika','b')+M.mk('adrianople','Adrianople','r','war'):'')+
  (i===4?M.mk('durazzo','Durazzo','l')+M.mk('belgrade','Belgrade','r','cap'):''));
});
}

/* ---------- slide 12: the Second Balkan War ---------- */
{
const sl=$('#s12'),G=stage(12);
const steps=[
 {lab:'June 1913',ft:'June 1913: Bulgaria attacks its allies',h:'A war over the spoils',p:'Bulgaria had hoped for Macedonia, but Serbia held most of it. In June 1913 Bulgaria attacked the Serbs and the Greeks.',w:'The Balkan League fell apart a few months after its victory.'},
 {lab:'July 1913',ft:'July 1913: Romania and Turkey join in against Bulgaria',h:'Bulgaria beaten',p:'Serbia and Greece held firm, Romania invaded from the north, and the Turks took back Adrianople.',w:'Bulgaria, alone, had to ask for peace.'},
 {lab:'Aug 1913',ft:'10 August 1913: the Treaty of Bucharest, and the Balkans of 1914',h:'The Treaty of Bucharest',p:'Bulgaria lost most of what it had won: Serbia and Greece kept Macedonia, Romania took southern Dobruja, and Turkey kept Adrianople. Serbia was now almost twice as large as before.',w:'Serbia was stronger and bolder; Bulgaria wanted revenge and drew closer to the Central Powers.'},
 {lab:'Four results',ft:'How the Second Balkan War brought the world war closer',h:'Four results',p:'Serbia was stronger and more confident. Austria’s patience with Serbia ran out. Serbian nationalists stepped up their campaign among the Serbs and Croats of Austria. And Russia, with no other friend left in the Balkans, vowed to back Serbia.',w:'The ingredients of an Austro-Serbian war were ready.'},
 {lab:'Linked',ft:'A local quarrel tied to the great powers',h:'Not a local war',p:'Behind Serbia stood Russia, and behind Russia, France. Behind Austria stood Germany. A war between Austria and Serbia was unlikely to stay local.',w:'The alliances turned any Balkan war into a possible world war.'}];
chain(sl,steps,i=>{
 const W=720,v=BALK;
 if(i<=1){const u=BAL12({rs12:SR,me12:MN,gr12:GR,bg12:BG})+rgx('ot12',['ote','alb','tur'],'#efe2cc')+M.rg('alb',AL)+M.rg('ote',OT);
  const o=(i===0?go(G.m,['sofia',[22.6,42.2],[22.0,41.9]],'',true,'c')+go(G.m,['plovdiv',[23.9,41.4],[23.4,41.0]],'',true,'c'):
   go(G.m,[[25.6,44.0],[24.8,43.4],[24.0,43.0]],'',true,'a')+go(G.m,['constantinople',[27.7,41.4],'adrianople'],'',true,'a')+go(G.m,['nis',[22.5,43.0]],'',true,'a'));
  G.map(v,u,B12+o,BSEA(v)+M.lab(v,[25.7,43.25],'Bulgaria','tag')+M.lab(v,[20.8,44.0],'Serbia','tag')+M.lab(v,[22.0,39.4],'Greece','tag')+(i===1?M.lab(v,[25.4,44.7],'Romania','tag')+M.mk('adrianople','Adrianople','t'):'')+M.mk('sofia','Sofia','b','cap'));
 }else if(i===2)G.map(v,EU14({ru:RU,it:IT})+M.rg('sdob','#b080b0')+rgx('rs',['rs12'],'#b07070')+rgx('gr',['gr12','crete'],'#6fa6cc'),B14,BSEA(v)+M.lab(v,[20.8,44.0],'Serbia','tag')+M.lab(v,[24.6,42.95],'Bulgaria','tag')+M.lab(v,[22.0,39.4],'Greece','tag')+M.lab(v,[26.9,43.95],'S. Dobruja','tag sm')+M.lab(v,[21.9,41.8],'won by Serbia','tag sm')+M.lab(v,[23.4,40.85],'won by Greece','tag sm')+M.mk('bucharest','Bucharest','l','cap'));
 else if(i===3){const H=560,R=[['Serbia','stronger and bolder'],['Austria','its patience runs out'],['Serb nationalists','campaign inside Austria'],['Russia','vows to back Serbia']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20+(j%2)*350,20+Math.floor(j/2)*270,330,250,j===1?'#f3dcd6':'#f6f1e4')).join(''),vb=>R.map((r,j)=>lbx(vb,[185+(j%2)*350,120+Math.floor(j/2)*270],r[0],'yr')+lbx(vb,[185+(j%2)*350,170+Math.floor(j/2)*270],r[1],'sm')).join(''));}
 else{const H=480,P=[['Serbia',140,330,SR],['Russia',140,150,RU],['France',360,90,FR],['Austria',580,330,AH],['Germany',580,150,DE]];
  G.dia(W,H,paper(W,H)+`<path d="M200,330H520" stroke="#b3243b" stroke-width="8" stroke-dasharray="14 8"/>`+[[140,330,140,150],[140,150,360,90],[580,330,580,150]].map(([a,b,c,d])=>`<path d="M${a},${b}L${c},${d}" stroke="${INK}" stroke-width="5"/>`).join('')+P.map(([t,x,y,c])=>`<circle cx="${x}" cy="${y}" r="58" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join(''),vb=>
   P.map(([t,x,y])=>lbx(vb,[x,y],t)).join('')+lbx(vb,[360,300],'a local quarrel','sm red')+lbx(vb,[360,440],'each power stood behind another','sm'));}
});
}

/* ---------- slide 13: Sarajevo ---------- */
{
const sl=$('#s13'),G=stage(13);
const W=720,H=520;
/* a plan of central Sarajevo, not to scale: the Miljacka river, Appel Quay on its north bank, two bridges and the Town Hall */
const plan=()=>paper(W,H)+`<rect width="${W}" height="${H}" fill="#e8e1cf"/><path d="M0,330C120,325 220,340 360,335C500,330 600,340 720,336V378C600,382 500,372 360,377C220,382 120,368 0,372Z" fill="#8fb3cc"/>`+
 `<path d="M0,300H720" stroke="#cfc5ac" stroke-width="26"/><path d="M0,300H720" stroke="#b9ae98" stroke-width="2" stroke-dasharray="10 8"/>`+
 `<path d="M300,300V60" stroke="#cfc5ac" stroke-width="20"/><rect x="282" y="314" width="36" height="66" fill="#b9ae98" stroke="${INK}" stroke-width="2"/><rect x="452" y="314" width="36" height="66" fill="#b9ae98" stroke="${INK}" stroke-width="2"/>`+
 `<rect x="610" y="200" width="90" height="80" fill="#d9b38a" stroke="${INK}" stroke-width="3"/>`+[[60,150],[150,200],[200,120],[390,140],[420,220],[520,160],[90,430],[250,450],[560,440]].map(([x,y])=>`<rect x="${x}" y="${y}" width="60" height="40" fill="#d8cfb8" stroke="#b9ae98" stroke-width="2"/>`).join('');
const car=(x,y,c='#2b2b30')=>`<g transform="translate(${x},${y})"><rect x="-26" y="-11" width="52" height="22" rx="5" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="-14" cy="12" r="5" fill="${INK}"/><circle cx="14" cy="12" r="5" fill="${INK}"/></g>`;
const lab=(vb,extra='')=>lbx(vb,[150,262],'Appel Quay','sm')+lbx(vb,[150,355],'Miljacka river','sm dk')+lbx(vb,[655,180],'Town Hall','sm')+lbx(vb,[300,40],'Franz Joseph St','sm')+lbx(vb,[470,400],'Ćumurija Bridge','sm')+lbx(vb,[300,400],'Latin Bridge','sm')+extra;
const steps=[
 {lab:'10:00',ft:'28 June 1914: the motorcade drives along Appel Quay',h:'The visit',p:'Archduke Francis Ferdinand and his wife Sophie drove in an open car along the river towards the Town Hall. Six young conspirators waited in the crowd along the quay.',w:'The visit fell on 28 June, a day of national meaning to Serbs, which made it look like a provocation.'},
 {lab:'10:10',ft:'About 10:10: a bomb at the Ćumurija Bridge',h:'The bomb',p:'One conspirator, Nedeljko Čabrinović, threw a bomb. It bounced off the Archduke’s car and exploded under the next one, wounding officers and people in the crowd.',w:'The plot seemed to have failed, and the visit went on.'},
 {lab:'10:20',ft:'The Town Hall',h:'A change of plan',p:'At the Town Hall the Archduke angrily protested to the mayor. Afterwards he decided to visit the wounded in hospital, but the drivers were not told the new route.',w:'The change of route set up the fatal mistake.'},
 {lab:'10:50',ft:'About 10:50: a wrong turn at the Latin Bridge',h:'The shots',p:'The cars turned off the quay into Franz Joseph Street by mistake. As the driver stopped to back up, Gavrilo Princip, a nineteen-year-old Bosnian Serb, stepped forward and shot the Archduke and Sophie. Both died within minutes.',w:'Austria blamed Serbia, and decided to use the murder as an excuse for war.'},
 {lab:'23 July',ft:'23 July 1914: Austria’s ultimatum to Serbia',h:'The ultimatum',p:'Assured of Germany’s ‘blank cheque’, Austria sent Serbia ten demands, to be met in forty-eight hours. One demanded that Austrian officials take part in the inquiry inside Serbia.',w:'The demands were made so harsh that Serbia could hardly accept them all.'},
 {lab:'25 July',ft:'25 July 1914: Serbia’s answer',h:'Serbia’s reply',p:'Serbia accepted most of the demands, refused to let Austrian officials act inside its courts, and offered to put the question to a conference of the great powers. Austria broke off relations at once.',w:'Austria had already decided on war (next slide).',wl:'What came next:'}];
chain(sl,steps,i=>{
 if(i<=3){let s=plan(),o='';
  if(i===0)s+=arr('M30,300H560','#b3243b',5,'ahr')+car(560,300)+[110,220,330,420,470,520].map(x=>`<circle cx="${x}" cy="272" r="7" fill="#b3243b"/>`).join('');
  if(i===1)s+=car(470,300)+car(400,300,'#5b616b')+`<circle cx="400" cy="300" r="34" fill="#f2b14a" opacity=".8"/><circle cx="470" cy="272" r="9" fill="#b3243b"/>`;
  if(i===2)s+=car(640,300)+`<circle cx="655" cy="240" r="40" fill="none" stroke="#b3243b" stroke-width="4"/>`;
  if(i===3)s+=arr('M600,300H330Q305,300 302,275L300,240','#b3243b',5,'ahr')+car(300,215).replace('translate(300,215)','translate(300,225) rotate(90)')+`<circle cx="335" cy="250" r="9" fill="#b3243b"/><path d="M335,250L310,232" stroke="#b3243b" stroke-width="3" stroke-dasharray="4 3"/>`;
  G.dia(W,H,s,vb=>lab(vb,i===0?lbx(vb,[440,240],'conspirators in the crowd','sm red'):i===1?lbx(vb,[520,245],'Čabrinović','sm red'):i===3?lbx(vb,[420,245],'Princip','sm red'):''));
 }else if(i===4){const H2=560;
  G.dia(W,H2,paper(W,H2)+sheet(200,290,3.6,true,7)+card(400,60,300,440,'#f6f1e4'),vb=>lbx(vb,[200,110],'10 demands','yr red')+lbx(vb,[550,120],'48 hours','yr')+lbx(vb,[550,220],'ban anti-Austrian<br>societies and papers','sm')+lbx(vb,[550,310],'dismiss officers<br>named by Austria','sm')+lbx(vb,[550,400],'Austrian officials<br>in the inquiry','sm red'));
 }else{const H2=520;
  G.dia(W,H2,paper(W,H2)+card(20,20,330,480,'#e3eedd')+card(370,20,330,480,'#f3dcd6')+tick(185,250,3)+cross(535,250,60,14),vb=>lbx(vb,[185,70],'accepted','yr grn')+lbx(vb,[185,400],'most of the demands','sm')+lbx(vb,[535,70],'refused','yr red')+lbx(vb,[535,400],'Austrian officials<br>in Serbian courts','sm'));}
});
}

/* ---------- slide 14: the July crisis ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'28 July',ft:'28 July 1914: Austria-Hungary declares war on Serbia',h:'Austria strikes',p:'Rejecting Serbia’s offer, Austria-Hungary declared war on Serbia, and its guns shelled Belgrade that night.',w:'The alliance system began its chain reaction.'},
 {lab:'30 July',ft:'30 July 1914: Russia mobilises',h:'Russia stands by Serbia',p:'Russia, the great Slav power, would not let Austria and Germany crush Serbia and dominate the Balkans on its border. After years of humiliation it would not back down again, and ordered general mobilisation.',w:'Russia’s troops gathered on the German border as well as the Austrian one.'},
 {lab:'1 Aug',ft:'1 August 1914: Germany declares war on Russia',h:'Germany joins in',p:'Bound to Austria, and alarmed by Russia’s mobilisation on its border, Germany mobilised and declared war on Russia.',w:'Germany’s only war plan meant attacking France first.'},
 {lab:'3 Aug',ft:'3 August 1914: Germany declares war on France',h:'France',p:'Expecting France to stand by its Russian ally, Germany declared war on France.',w:'The Schlieffen Plan now went into action.'},
 {lab:'4 Aug',ft:'3–4 August 1914: Germany invades Belgium, and Britain declares war',h:'Belgium and Britain',p:'To outflank the French border forts, the German army marched into neutral Belgium on the night of 3–4 August. Britain had guaranteed Belgian neutrality in 1839, and would not let a great power hold the coast across the Channel. On 4 August it declared war on Germany.',w:'‘The lamps are going out all over Europe’: in one week a Balkan quarrel had become a war of the great powers.'},
 {lab:'Mistakes',ft:'A ‘tragedy of miscalculations’',h:'What they got wrong',p:'Generals expected a short, decisive war. Germany gave Austria a ‘blank cheque’. Austria thought Russia would not back Serbia. Leaders in Russia and Germany thought mobilisation did not have to mean war.',w:'Each mistake made the next step more likely.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===5){const H=560,R=['the war will be short','the blank cheque to Austria','Russia will not back Serbia','mobilisation need not mean war'];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*135,680,115,'#f6f1e4')+cross(70,77+j*135,20,6)).join(''),vb=>R.map((r,j)=>lbx(vb,[390,77+j*135],r,'yr')).join(''));return}
 const AL1=['rs','me','ru','fr','be','gb'].slice(0,[2,3,3,4,6][i]),CE1=['ah','de'].slice(0,i>=2?2:1);
 const u=SIDES14(AL1,CE1);
 const o=[go(G.m,['vienna',[19.0,46.3],'belgrade'],'',true,'c'),'',go(G.m,['berlin',[22,56.5],'petrograd'],'',true,'c'),go(G.m,['berlin',[8.5,50.6],'paris'],'',true,'c'),go(G.m,['aachen','liege','brussels'],'',true,'c')+go(G.m,['london',[6.5,54.2],'berlin'],'',true,'a')][i];
 G.map(EU,u,B14+o,SEA(EU)+[['paris','Paris','l'],['berlin','Berlin','t'],['vienna','Vienna','b'],['petrograd','St Petersburg','r'],['london','London','t'],['belgrade','Belgrade','r']].map(k=>M.mk(k[0],k[1],k[2],'cap')).join('')+
  (i===1?M.lab(EU,[33,55.0],'mobilises','tag'):'')+(i===4?M.lab(EU,[4.6,50.6],'Belgium','tag sm'):''));
});
}

/* ---------- slide 15: the world takes sides ---------- */
{
const sl=$('#s15'),fig=$('#w15'),cap=$('#cap15'),ft=$('#s15 .figt');
const WV=vW(-128,180,73,-46);
const steps=[
 {lab:'Aug',sm:'1914',ft:'4 August 1914: Europe at war, with its empires',h:'The great powers go to war',p:'By 4 August Britain, France, Russia, Serbia, Montenegro and Belgium were at war with Germany and Austria-Hungary. The colonies and dominions of the empires, from Canada and India to French and British Africa, were at war too.',w:'From the first day it was a world war, because the empires spanned the world.',mk:[]},
 {lab:'1914',ft:'End of 1914: Japan and Turkey join in',h:'Japan and Turkey',p:'Japan declared war on Germany on 23 August, as Britain’s ally and to seize Germany’s possessions in the Far East. Ottoman Turkey entered the war on Germany’s side in November. Togo, Samoa and Germany’s islands in the Pacific had already fallen.',w:'The war reached Asia, the Pacific and the Middle East.',mk:['tokyo']},
 {lab:'1915',ft:'End of 1915: Italy and Bulgaria',h:'Italy changes sides',p:'Italy, a member of the Triple Alliance, had stayed neutral, saying Germany was not fighting a defensive war. In May 1915 it joined the Allies, hoping to win Austria’s Italian lands and the eastern shore of the Adriatic. Bulgaria joined the Central Powers in October.',w:'Each newcomer was bargaining for land.',mk:[]},
 {lab:'1916',ft:'End of 1916: Portugal and Romania',h:'Portugal and Romania',p:'Germany declared war on Portugal in March 1916, and Romania joined the Allies in August. Germany’s colonies of South-West Africa and Kamerun had now fallen.',w:'The Allies grew in number; the Central Powers stayed four.',mk:[]},
 {lab:'1917',ft:'End of 1917: the United States and many others',h:'America, and Russia out',p:'The United States declared war on Germany in April 1917, followed by Cuba, Panama, Greece, Siam, Liberia, China and Brazil. Peru, Uruguay, Bolivia and Ecuador broke off relations with Germany. Russia, after its revolutions, made an armistice in December.',w:'America’s entry outweighed Russia’s loss.',mk:['washington','riodejaneiro','beijing','bangkok']},
 {lab:'1918',ft:'11 November 1918: the sides at the armistice',h:'A world at war',p:'In 1918 Guatemala, Nicaragua, Costa Rica, Haiti and Honduras joined the Allies too. The war ended with the defeat of the Central Powers.',w:'Few parts of the world were untouched by the war.',mk:['guatemala']}];
const T=chain(sl,steps,i=>{
 WM.build(fig,WV,k=>SIDEC[W.side[k][i]]);
 $('.ov',fig).innerHTML=steps[i].mk.map(c=>WM.mk(c,'','r','new')).join('');WM.place($('.ov',fig),WV);
});
}

/* ---------- slide 16: war as celebration ---------- */
{
const fig=$('#d16'),cap=$('#cap16'),W=720,H=520;
function show(v){
 let svg=paper(W,H),lab;
 if(v==='hope'){
  svg+=`<rect width="${W}" height="${H}" fill="#e9e1cc"/>`+`<rect x="460" y="60" width="220" height="300" fill="#f3ead2" stroke="${INK}" stroke-width="4"/>`+man(570,345,1.55,{coat:'#3b4a5c',hat:'cap',mo:true,arms:'fwd'})+
   Array.from({length:18},(_,j)=>man(40+(j%9)*48+(j>8?22:0),400+(j>8?90:0),.95,{coat:['#6b4a2e','#3b4a5c','#4a5a3a','#7a3a2a','#5b616b'][j%5],hat:j%3?'cap':'top',hatc:'#4a4038',arms:j%2?'up':'one'})).join('')+
   flag(60,60,['#1d1d1d','#f6f1e4','#c8352b'],80,50,false)+flag(180,80,['#2f4f93','#f6f1e4','#c8352b'],80,50,true)+flag(300,60,['#c8352b','#f6f1e4','#2f4f93'],80,50,false);
  lab=vb=>lbx(vb,[570,95],'YOUR COUNTRY<br>NEEDS YOU','yr red')+lbx(vb,[230,200],'cheering crowds','yr')+lbx(vb,[230,240],'‘over by Christmas’','sm');
  say(cap,{h:'What they expected',p:'In August 1914 crowds cheered in Berlin, Paris, London and St Petersburg. Young men volunteered in huge numbers; in Britain, posters of Lord Kitchener told them their country needed them. Most people expected a short war of glory, over by Christmas.',w:'Patriotism and propaganda made the war feel like a great adventure.',wl:'Why:'});
 }else{
  svg+=`<rect width="${W}" height="${H}" fill="#9b9480"/><path d="M0,300Q180,280 360,300T720,300V520H0Z" fill="#6b5a44"/>`+wire(40,680,280)+[120,260,400,540].map(x=>`<path d="M${x},360V420M${x-18},378H${x+18}" stroke="#e8e1cf" stroke-width="6"/>`).join('')+
   [80,330,600].map(x=>`<ellipse cx="${x}" cy="470" rx="70" ry="18" fill="#4a3d2e"/>`).join('');
  lab=vb=>lbx(vb,[360,70],'four years and three months','yr wh')+lbx(vb,[360,130],'nearly 10 million soldiers dead','yr wh')+lbx(vb,[360,190],'mud, wire and trenches','sm wh');
  say(cap,{h:'What came',p:'The war was neither short nor glorious. It lasted four years and three months, and became a slaughter in the trenches that cost nearly 10 million soldiers’ lives.',w:'The enthusiasm of 1914 came from expecting a short, decisive and gallant war.',wl:'Why the shock:'});
 }
 scene(fig,W,H,svg);fig.classList.add('dg');$('.ov',fig).innerHTML=lab([0,0,W,H]);
 $('#s16 .figt').textContent=v==='hope'?'August 1914: the war as a great adventure':'1914 to 1918: what the war turned out to be';
}
opts($('#v16'),show);show('hope');
}

/* ---------- slide 17: the Schlieffen Plan and the Marne ---------- */
{
const sl=$('#s17'),G=stage(17);
const steps=[
 {lab:'The plan',ft:'The Schlieffen Plan: a great wheel through Belgium',h:'Beat France in six weeks',p:'Drawn up years earlier by General Alfred von Schlieffen, the plan sent most of the German army through Belgium in a great wheel, round the French border forts and past Paris, to take the French from behind. Then the army would go east to fight Russia.',w:'Everything depended on speed, and on going through Belgium.'},
 {lab:'August',ft:'August 1914: through Belgium into France',h:'The invasion',p:'The Belgians resisted bravely: the forts of Liège held out for days. But the Germans took Brussels on 20 August, beat the British at Mons on 23 August, and swept into France.',w:'Belgium’s resistance and the march of the British army cost Germany precious days.'},
 {lab:'5 Sept',ft:'Early September 1914: the Germans reach the Marne',h:'Forty miles from Paris',p:'By the first days of September the German armies had crossed the Marne east of Paris. The French government left for Bordeaux.',w:'It looked as if the plan would work.'},
 {lab:'The Marne',ft:'6–12 September 1914: the Battle of the Marne',h:'The miracle of the Marne',p:'The French, with the British, counter-attacked into a gap between two German armies. Reinforcements were even rushed from Paris in its taxis. After days of fighting the Germans fell back.',w:'Paris was saved, and the Schlieffen Plan was in ruins.'},
 {lab:'The Aisne',ft:'Mid-September 1914: the Germans dig in on the Aisne',h:'Back to the Aisne',p:'The Germans retreated north of the river Aisne and dug in on the high ground. The Allies could not drive them out.',w:'Germany now faced the war on two fronts it had never intended: west and east.'}];
chain(sl,steps,i=>{
 const v=WFV;let o='',lab=M.lab(v,[1.5,47.8],'France','tag')+M.lab(v,[7.6,50.2],'Germany','tag')+M.lab(v,[4.4,50.8],'Belgium','tag sm')+M.mk('paris','Paris','l','cap');
 if(i===0){o=go(G.m,['aachen',[4.6,50.75],[3.4,50.5],[2.2,49.8],[1.6,49.1],[2.0,48.5],[3.0,48.2]],'',true,'c')+go(G.m,[[7.0,49.4],[6.4,48.9]],'',true,'c');lab+=M.lab(v,[1.4,49.9],'the great wheel','tag sm')}
 if(i===1){o=go(G.m,['aachen','liege',[4.4,50.8],'brussels'],'',true,'c')+go(G.m,['brussels','mons',[3.4,49.9]],'',true,'c');lab=lab.replace(M.lab(v,[4.4,50.8],'Belgium','tag sm'),'')+M.mk('liege','Liège','r','war')+M.mk('brussels','Brussels','t')+M.mk('mons','Mons','l','war')}
 if(i===2){o=front(MARNE14,'de');lab+=M.mk('meaux','Meaux','b')+M.lab(v,[4.0,49.3],'German armies','tag sm')}
 if(i===3){o=front(MARNE14,'de old')+go(G.m,['paris',[2.7,49.05]],'',true,'a')+go(G.m,[[3.2,48.6],[3.5,48.95]],'',true,'a')+go(G.m,[[4.3,48.5],[4.4,48.85]],'',true,'a');lab+=M.lab(v,[2.0,49.3],'taxis from Paris','tag sm')}
 if(i===4){o=front(MARNE14,'de old')+front([[2.75,49.55],[3.0,49.45],[3.32,49.42],[3.79,49.45],[4.0,49.32],[4.55,49.20],[4.85,49.20],[5.33,49.28],[5.55,49.18],[5.62,49.05],[5.54,48.91],[6.05,48.90]],'de')+go(G.m,[[3.3,48.95],[3.35,49.3]],'',true,'c')+go(G.m,[[4.2,48.8],[4.3,49.15]],'',true,'c');lab+=M.lab(v,[3.6,49.62],'Aisne','tag sm')+M.mk('verdun','Verdun','r')}
 G.map(v,WFBASE()+M.rg('al',DE),B14+o,lab);
});
}

/* ---------- slide 18: the trenches ---------- */
{
const sl=$('#s18'),G=stage(18);
const steps=[
 {lab:'Autumn',ft:'September to November 1914: the race to the sea',h:'The race to the sea',p:'Each side tried to get round the other’s northern flank, and the fighting moved north to the Channel coast. The Germans took Antwerp in October, and the British held Ypres in fierce fighting in October and November.',w:'When the armies reached the sea there were no more flanks to turn.'},
 {lab:'Nov 1914',ft:'By November 1914: a line from the North Sea to Switzerland',h:'Deadlock',p:'Both sides dug in. A double line of trenches ran for more than 400 miles, from the Belgian coast to the Swiss border. For almost four years it barely moved.',w:'The war of movement became a war of attrition: each side tried to wear the other out.'},
 {lab:'Trenches',ft:'A cross-section of the trenches (not to scale)',h:'Life in the trenches',p:'Soldiers lived in deep, narrow trenches, behind sandbags and barbed wire, with a fire-step to shoot from and dugouts to shelter in. Communication trenches led back to support lines.',w:'Trenches protected their defenders far better than attackers could be protected.'},
 {lab:'No man’s land',ft:'No man’s land',h:'Between the lines',p:'Between the trenches lay no man’s land: mud, shell holes, wire and shattered trees. Men who went over the top to attack were cut down by machine guns and artillery.',w:'Attacks gained a few hundred yards at the cost of thousands of lives.'},
 {lab:'The novel',ft:'All Quiet on the Western Front, 1929',h:'Remembering the trenches',p:'Erich Maria Remarque, who had fought as a German soldier, published All Quiet on the Western Front in 1929. It tells the war through the eyes of a young soldier in the trenches.',w:'Its title became a phrase for a place where nothing seems to change.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const v=WFULL;G.map(v,WFBASE(),B14+front(FRONT15.slice(11),'de')+go(G.m,[[3.2,49.6],[2.9,50.1],[2.85,50.6],[2.85,51.0]],'',true,'c')+go(G.m,[[2.6,49.6],[2.5,50.1],[2.6,50.6],[2.7,51.0]],'',true,'a'),
   M.mk('antwerp','Antwerp','r','war')+M.mk('ypres','Ypres','l','war')+M.mk('paris','Paris','l','cap')+M.lab(v,[1.6,50.4],'north to the sea','tag sm'))}
 else if(i===1){const v=WFULL;G.map(v,WFBASE()+M.rg('al',DE)+area([...FRONT15,[7.6,47.55],[8.2,48.9],[6.4,49.45],[6.1,50.15],[6.05,50.75],[5.85,51.15],[5.0,51.45],[4.4,51.38],[3.4,51.33],[2.75,51.13]],'fill-de'),B14+front(FRONT15,'de'),M.mk('paris','Paris','l','cap')+M.mk('ypres','Ypres','l')+M.mk('verdun','Verdun','l')+M.lab(v,[2.3,51.35],'North Sea','sea')+M.lab(v,[7.6,47.25],'Switzerland','tag sm')+M.lab(v,[5.6,50.3],'held by Germany','tag sm'))}
 else if(i===2){const H=520;
  G.dia(W,H,paper(W,H)+`<rect width="${W}" height="200" fill="#cfd8de"/><path d="M0,200H720V520H0Z" fill="#8a7458"/>`+
   `<path d="M80,200V330H150V200" fill="#5f4d38" stroke="${INK}" stroke-width="3"/><path d="M118,280H150" stroke="#c9b98a" stroke-width="10"/>`+[0,1,2].map(j=>`<rect x="${150+j*16}" y="${186-j*0}" width="16" height="14" rx="3" fill="#c9b98a" stroke="${INK}" stroke-width="1.5"/>`).join('')+
   `<path d="M300,200V320H360V200" fill="#5f4d38" stroke="${INK}" stroke-width="3"/><rect x="40" y="360" width="80" height="50" fill="#3a2e22" stroke="${INK}" stroke-width="2"/><path d="M120,340L150,330" stroke="${INK}" stroke-width="2"/>`+
   wire(400,560,190)+`<path d="M560,200V320H620V200" fill="#5f4d38" stroke="${INK}" stroke-width="3"/>`+tommy(118,280,.65,{rifle:true})+fritz(590,320,.65,{flip:true,rifle:true}),vb=>
   lbx(vb,[330,115],'support trench','sm')+lbx(vb,[115,150],'front-line trench','sm')+lbx(vb,[90,440],'dugout','sm dk')+lbx(vb,[470,165],'barbed wire','sm')+lbx(vb,[470,260],'no man’s land','yr dk')+lbx(vb,[620,110],'enemy trench','sm')+lbx(vb,[150,355],'fire-step','sm dk'));
 }else if(i===3){const H=500;
  G.dia(W,H,paper(W,H)+`<rect width="${W}" height="${H}" fill="#a39a85"/><path d="M0,300Q180,270 360,300T720,300V500H0Z" fill="#6b5a44"/>`+[140,330,520].map(x=>`<ellipse cx="${x}" cy="380" rx="60" ry="16" fill="#4a3d2e"/>`).join('')+
   `<path d="M250,300V200M250,230L230,210M250,250L272,236M470,300V230M470,250L450,240" stroke="#3a2e22" stroke-width="6"/>`+wire(380,640,300)+mgun(660,300,.9).replace('scale(0.9)','scale(-0.9,0.9)')+[60,130,200].map(x=>tommy(x,330,.8,{rifle:true,arms:'fwd'})).join(''),vb=>lbx(vb,[150,70],'over the top','yr wh')+lbx(vb,[600,200],'machine guns','sm wh')+lbx(vb,[400,450],'mud, shell holes, wire','sm wh'));
 }else{const H=500;
  G.dia(W,H,paper(W,H)+`<rect x="230" y="40" width="260" height="380" rx="6" fill="#b3a27a" stroke="${INK}" stroke-width="4"/><rect x="250" y="60" width="220" height="340" fill="none" stroke="#7a6a48" stroke-width="2"/>`+fritz(360,350,1.6),vb=>
   lbx(vb,[360,100],'ALL QUIET ON THE<br>WESTERN FRONT','yr')+lbx(vb,[360,450],'Erich Maria Remarque, 1929','sm'));
 }
});
}

/* ---------- slide 19: the blockade ---------- */
{
const sl=$('#s19'),G=stage(19);
const NS=vE(3,56,640,560);
const steps=[
 {lab:'Aug 1914',ft:'From August 1914: Britain closes the North Sea',h:'The blockade',p:'The Royal Navy closed the Strait of Dover with mines and patrols, and patrolled the waters between Scotland and Norway. Ships bound for Germany were stopped and their cargoes seized.',w:'Germany was cut off from food and raw materials from overseas.'},
 {lab:'Raiders',ft:'1914: German cruisers hunted down on the oceans',h:'The raiders sunk',p:'German cruisers abroad sank merchant ships and won a battle off Coronel in Chile in November 1914, but in December a British squadron destroyed them off the Falkland Islands. Raiders such as the Emden were hunted down.',w:'By the end of 1914 Britain’s sea routes were nearly safe from German surface ships.'},
 {lab:'U-boats',ft:'Germany hits back: mines and submarines',h:'Mines and U-boats',p:'Germany answered with mines and submarines. In September 1914 one U-boat sank three British cruisers in a single morning.',w:'The submarine was Germany’s best weapon at sea, and would bring America into the war.'},
 {lab:'Effect',ft:'What the blockade cut off',h:'A slow strangling',p:'Germany could no longer import food, fertiliser, cotton, rubber or copper from overseas. Shortages grew year by year, and the winter of 1916–17 became known as the turnip winter.',w:'Hunger at home helped to break Germany in 1918.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const v=NS;G.map(v,EU14({de:DE,gb:GB,fr:FR,be:BE,nl:NEU,dk:NEU,no:NEU,se:NEU}),B14+`<path class="front" style="stroke:#c0503c;stroke-dasharray:6 4" d="${line(M.P([1.4,51.25],[1.9,50.95]))}"/><path class="front" style="stroke:#c0503c;stroke-dasharray:6 4" d="${line(M.P([-2.9,58.7],[-1.3,60.3],[4.8,61.6]))}"/>`,
   M.lab(v,[3.0,56.2],'North Sea','sea')+M.lab(v,[1.0,61.2],'British patrols','tag sm')+M.lab(v,[-1.2,50.6],'mines','tag sm')+M.mk('scapa','Scapa Flow','l')+M.mk('wilhelmshaven','Wilhelmshaven','b')+M.lab(v,[11.0,52.0],'Germany','tag'))}
 else if(i===1){const H=500,R=[['Coronel','Nov 1914','a German victory'],['the Falklands','Dec 1914','the German squadron sunk'],['the Emden','Nov 1914','a raider destroyed']];
  G.dia(W,H,paper(W,H)+waves(330,W)+R.map((r,j)=>ship(120+j*240,330,.8,'cruiser',j===0?'#5b616b':'#7a5a50')).join('')+cross(360,300,40,8)+cross(600,300,40,8),vb=>R.map((r,j)=>lbx(vb,[120+j*240,120],r[0],'yr')+lbx(vb,[120+j*240,160],r[1],'sm')+lbx(vb,[120+j*240,420],r[2],'sm dk')).join(''));}
 else if(i===2){const H=480;
  G.dia(W,H,paper(W,H)+waves(200,W)+ship(200,200,1,'cruiser','#7a5a50')+ship(460,200,1,'cruiser','#7a5a50')+ship(360,360,1.1,'sub','#4b5566')+`<circle cx="620" cy="300" r="22" fill="#2b2b30"/>${[0,1,2,3].map(a=>`<path transform="rotate(${a*45} 620 300)" d="M620,272V328" stroke="#2b2b30" stroke-width="4"/>`).join('')}`,vb=>lbx(vb,[360,120],'U-boats and mines','yr')+lbx(vb,[360,440],'a U-boat','sm dk')+lbx(vb,[620,350],'a mine','sm dk'));}
 else{const H=500,R=['food','fertiliser','cotton','rubber','copper'];
  G.dia(W,H,paper(W,H)+card(20,20,680,460,'#f6f1e4')+R.map((r,j)=>card(60,50+j*84,300,66,'#efe6d2')+cross(420,83+j*84,18,6)).join('')+`<rect x="470" y="60" width="200" height="380" rx="10" fill="#69768a" stroke="${INK}" stroke-width="3"/>`,vb=>R.map((r,j)=>lbx(vb,[210,83+j*84],r)).join('')+lbx(vb,[570,250],'Germany','yr wh')+lbx(vb,[570,300],'cut off','sm wh'));}
});
}

/* ---------- slide 20: colonies at war ---------- */
{
const sl=$('#s20'),G=stage(20);
const AFR=vW(-20,53,38,-36),PAC=vW(95,200,46,-22);
const DEC=new Set(['Togo','Cameroon','Namibia','Tanzania','Rwanda','Burundi']);
const steps=[
 {lab:'Africa',ft:'Germany’s colonies in Africa, and when they fell',h:'Africa',p:'British, French and South African forces took Togo in August 1914, South-West Africa in July 1915 and Kamerun early in 1916. In German East Africa, General von Lettow-Vorbeck fought on until after the armistice in November 1918.',w:'Germany’s empire in Africa was gone long before the war ended.'},
 {lab:'Asia',ft:'Germany’s possessions in China and the Pacific',h:'China and the Pacific',p:'Japan, Britain’s ally, took Germany’s islands north of the equator and, with British help, its port of Tsingtao in China in November 1914. New Zealand took Samoa and Australia took German New Guinea.',w:'Japan gained a foothold in China that would cause trouble after the war.'},
 {lab:'Soldiers',ft:'Soldiers and labourers from the colonies',h:'The empires’ armies',p:'More than a million men from India served overseas, in France, East Africa, Gallipoli and Mesopotamia. Soldiers from Senegal and the rest of French Africa, and from Algeria, fought in France; labourers came from Indochina, Egypt and South Africa to build roads and move supplies.',w:'The colonies gave men and goods to the war, and expected something in return.'}];
chain(sl,steps,i=>{
 if(i===0)G.world(AFR,k=>DEC.has(k)?'#69768a':(k in W.side&&W.side[k][0]==='a'?'#f2d6cf':''),'',WM.lab(AFR,[-3,12.5],'Togo: Aug 1914','tag sm')+WM.lab(AFR,[14,3.5],'Kamerun: 1916','tag sm')+WM.lab(AFR,[17,-21],'South-West Africa:<br>July 1915','tag sm two')+WM.lab(AFR,[35,-6],'East Africa:<br>held out<br>to Nov 1918','tag sm two'));
 else if(i===1)G.world(PAC,k=>['Micronesia','Marshall Is.','Palau','N. Mariana Is.','Samoa'].includes(k)?'#69768a':k==='Papua New Guinea'?'#b9c0ca':k==='Japan'||k==='South Korea'||k==='North Korea'||k==='Taiwan'?'#d0705e':'','',WM.mk('tsingtao','Tsingtao: Nov 1914','b','war')+WM.mk('saipan','German islands:<br>Japan, Oct 1914','r')+WM.mk('rabaul','German New Guinea:<br>Australia, Sept 1914','b')+WM.lab(PAC,[141,42.5],'Japan','tag'));
 else{const H=520,R=[['India','more than a million'],['French Africa','Senegal and beyond'],['Algeria','soldiers'],['Indochina','labourers'],['Egypt','labourers'],['South Africa','soldiers, labourers']];
  G.dia(720,H,paper(720,H)+R.map((r,j)=>card(20+(j%2)*350,20+Math.floor(j/2)*165,330,150,'#f6f1e4')+man(80+(j%2)*350,150+Math.floor(j/2)*165,.9,{coat:['#8a7d4f','#2f4f93','#2f4f93','#4a5a3a','#8a7d4f','#8a7d4f'][j],hat:['turban','fez','fez','cap','fez','brodie'][j],hatc:j===0?'#c9a24a':''})).join(''),vb=>R.map((r,j)=>lbx(vb,[220+(j%2)*350,80+Math.floor(j/2)*165],r[0],'yr')+lbx(vb,[220+(j%2)*350,120+Math.floor(j/2)*165],r[1],'sm')).join(''));}
});
}

/* ---------- slide 21: the Eastern Front and Serbia ---------- */
{
const sl=$('#s21'),G=stage(21);
const EV=vE(23.5,51.6,560,470);
const EAST15=[[23.0,57.1],[24.3,56.8],[25.5,56.45],[26.5,55.95],[26.6,55.5],[26.8,54.9],[26.2,54.0],[25.9,53.3],[25.8,52.6],[26.0,52.0],[25.5,51.4],[25.6,50.7],[25.5,50.0],[25.5,49.4],[25.7,48.8],[25.9,48.35],[26.6,48.25]];
const steps=[
 {lab:'Attack',sm:'1914',ft:'August 1914: Russia attacks East Prussia and Galicia',h:'Russia moves first',p:'Russia mobilised faster than Germany expected, but attacked Germany and Austria at the same time: two armies marched into East Prussia, and others into Austrian Galicia.',w:'The Germans had to send troops east while the Marne was being fought.'},
 {lab:'Prussia',sm:'Aug 1914',ft:'26–30 August 1914: Tannenberg',h:'Disaster at Tannenberg',p:'Under Hindenburg and Ludendorff the Germans surrounded one Russian army at Tannenberg and took tens of thousands of prisoners. In September they drove the second army out of East Prussia at the Masurian Lakes.',w:'Germany was safe in the east, and Hindenburg became a national hero.'},
 {lab:'Galicia',ft:'September 1914: the Russians take Galicia',h:'Victory over Austria',p:'Against Austria the Russians did well: they took Lemberg in September 1914 and besieged the fortress of Przemyśl.',w:'Austria-Hungary depended more and more on German help.'},
 {lab:'1915',ft:'1915: the Great Retreat',h:'Poland lost',p:'In May 1915 the Germans and Austrians broke through at Gorlice–Tarnów, drove the Russians out of Galicia, took Warsaw in August and the whole of Poland. The front ran far inside Russia.',w:'Russia lost millions of men and much of its industry, and its morale began to crack.'},
 {lab:'Serbia',sm:'1914',ft:'1914: Serbia holds out',h:'Serbia resists',p:'Serbia, whose dream of a Greater Serbia had lit the fuse, beat back two Austrian invasions in 1914 and retook Belgrade in December.',w:'Austria’s war to punish Serbia had gone badly wrong.'},
 {lab:'Oct 1915',ft:'October 1915: Serbia overrun',h:'Serbia falls',p:'In October 1915 German and Austrian armies attacked from the north and Bulgaria, now a Central Power, from the east. The Serbian army retreated through the mountains of Albania in winter, and the survivors were taken to Corfu.',w:'The Central Powers now held a land route from Berlin to Constantinople.'}];
chain(sl,steps,i=>{
 const v=EV,base=EU14({de:DE,ah:AH,ru:RU,ro:RO});
 if(i<=3){let o='',lab=M.lab(v,[30,53.5],'Russia','tag')+M.lab(v,[17.5,52.6],'Germany','tag')+M.lab(v,[19.3,48.3],'Austria-Hungary','tag');
  if(i===0)o=go(G.m,[[24.0,54.9],[22.3,54.5]],'',true,'a')+go(G.m,[[21.0,52.6],[20.4,53.3]],'',true,'a')+go(G.m,[[24.5,50.3],'lemberg'],'',true,'a');
  if(i===1){o=go(G.m,[[21.0,52.6],[20.4,53.3]],'',false,'a')+go(G.m,[[19.4,53.8],[20.1,53.55]],'',true,'c');lab+=M.mk('tannenberg','Tannenberg','l','war')+M.mk('lotzen','Masurian Lakes','r','war')}
  if(i===2){o=go(G.m,[[25.4,50.3],'lemberg',[23.2,49.9]],'',true,'a');lab+=M.mk('lemberg','Lemberg','r','war')+M.mk('przemysl','Przemyśl','l')}
  if(i===3){o=front(EAST15,'de')+go(G.m,['gorlice',[22.5,50.1],[24.2,50.3]],'',true,'c')+go(G.m,[[19.5,52.6],'warsaw',[23.0,52.4]],'',true,'c');lab+=M.mk('gorlice','Gorlice','l','war')+M.mk('warsaw','Warsaw','t','cap')+M.mk('riga','Riga','l')}
  G.map(v,base,B14+o,lab);
 }else{const bv=vE(20.6,43.3,330,290);let o='';
  if(i===4)o=go(G.m,[[19.6,44.6],[19.9,44.3]],'',true,'c')+go(G.m,[[20.0,44.1],[19.7,44.5]],'',true,'a');
  if(i===5)o=go(G.m,[[20.4,45.1],'belgrade',[20.8,44.2]],'',true,'c')+go(G.m,['sofia',[22.4,43.0],'nis'],'',true,'c')+go(G.m,[[21.0,43.0],[20.3,42.4],[19.7,41.9],[19.5,41.4]],'',true,'a');
  G.map(bv,EU14({ah:AH,bg:i===5?CENT:BG}),B14+o,M.mk('belgrade','Belgrade','r','cap')+M.lab(bv,[20.9,43.6],'Serbia','tag')+(i===5?M.lab(bv,[23.6,42.9],'Bulgaria','tag')+M.lab(bv,[19.8,40.9],'to the coast','tag sm'):''));
 }
});
}

/* ---------- slide 22: Turkey and Gallipoli ---------- */
{
const sl=$('#s22'),G=stage(22);
const BS=vE(31,42.5,620,440),GP=vE(26.38,40.22,52,46);
const steps=[
 {lab:'Oct 1914',ft:'29 October 1914: Turkish ships raid Russia’s Black Sea ports',h:'Turkey enters the war',p:'Germany had drawn Turkey to its side. On 29 October 1914 Turkish warships, led by two German cruisers, shelled Odessa, Sevastopol and Novorossiysk.',w:'Russia, Britain and France were now at war with the Ottoman Empire.'},
 {lab:'The Straits',ft:'The Dardanelles closed: Russia cut off',h:'Russia cut off',p:'Turkey closed the Dardanelles, the narrow strait between the Aegean and the Black Sea. Russia’s main route for trade and supplies from its allies was cut.',w:'Opening the Straits would help Russia and might knock Turkey out of the war.'},
 {lab:'March 1915',ft:'18 March 1915: the fleet fails to force the Narrows',h:'The naval attack',p:'A British and French fleet tried to force its way through the Narrows. Mines sank three battleships and badly damaged others, and the fleet turned back.',w:'The Allies decided that soldiers would have to take the peninsula.'},
 {lab:'25 April',ft:'25 April 1915: the landings',h:'The landings',p:'British, French, Australian and New Zealand troops landed on the beaches at Cape Helles and at Anzac Cove. The Turks, among them a young officer, Mustafa Kemal, held the heights above them.',w:'The Allies could not get off the beaches.'},
 {lab:'August',ft:'August 1915: a new landing at Suvla Bay',h:'Suvla',p:'A fresh landing at Suvla Bay in August was meant to break the deadlock. It too was stopped on the hills.',w:'Gallipoli had become another trench war.'},
 {lab:'Evacuation',ft:'December 1915 to January 1916: the evacuation',h:'Withdrawal',p:'The Allies withdrew from Anzac and Suvla in December 1915 and from Helles in January 1916, after more than 200,000 casualties.',w:'A great blow to Allied morale. For Australia and New Zealand, Anzac Day, 25 April, became a day of national remembrance.'}];
chain(sl,steps,i=>{
 if(i<=1){const v=BS;G.map(v,EU14({ru:RU,ot:CENT,bg:BG,ro:RO,gr:GR}),B14+(i===0?go(G.m,[[29.2,41.4],[30.5,45.5],'odessa'],'',true,'c')+go(G.m,[[29.4,41.3],[32.5,43.8],'sevastopol'],'',true,'c')+go(G.m,[[29.6,41.3],[35.5,43.3],'novorossiysk'],'',true,'c'):go(G.m,[[24.0,38.5],[25.8,39.9],[26.4,40.1]],'',true,'a')),
   M.mk('odessa','Odessa','r','war')+M.mk('sevastopol','Sevastopol','r','war')+M.mk('constantinople','Constantinople','b','cap')+M.lab(v,[34.0,43.4],'Black Sea','sea')+M.lab(v,[33.5,39.2],'Ottoman Empire','tag')+M.lab(v,[36,46.6],'Russia','tag')+(i===1?M.lab(v,[24.2,40.2],'Dardanelles<br>closed','tag two sm'):''))}
 else{const v=GP;let o='',lab=M.lab(v,[26.10,40.42],'Aegean Sea','sea')+M.lab(v,[26.50,40.33],'Gallipoli<br>peninsula','tag two sm')+M.mk('chanak','Chanak','r')+M.lab(v,[26.52,40.05],'Asia','tag sm');
  if(i===2){o=go(G.m,[[26.15,39.95],[26.25,40.03],[26.36,40.10]],'',true,'a');lab+=M.mk([26.33,40.08],'mines in the Narrows','l','war')}
  if(i>=3){lab+=M.mk('helles','Cape Helles','l','war')+M.mk('anzac','Anzac Cove','l','war')}
  if(i===4){lab+=M.mk('suvla','Suvla Bay','l','war')}
  if(i===5)o=go(G.m,[[26.30,40.24],[26.10,40.20]],'',true,'a')+go(G.m,[[26.18,40.05],[26.05,40.02]],'',true,'a');
  G.map(v,M.rg('ot','#e6c7a3'),o,lab);
 }
});
}

/* ---------- slide 23: new weapons ---------- */
{
const sl=$('#s23'),G=stage(23);
const steps=[
 {lab:'1914',ft:'Machine guns and heavy artillery',h:'Firepower',p:'A machine gun could fire hundreds of bullets a minute, and a few of them could stop an attacking battalion. Heavy guns fired shells from miles away.',w:'Firepower made defence much stronger than attack, and caused most of the deaths.'},
 {lab:'1915',ft:'22 April 1915: poison gas at Ypres',h:'Gas',p:'Germany first used chlorine gas on the Western Front at Ypres in April 1915. Both sides soon used gas, later phosgene and mustard gas, and soldiers were given gas masks.',w:'A terrible weapon, but masks soon blunted it.'},
 {lab:'Aircraft',ft:'Aeroplanes: eyes in the sky, then fighters',h:'War in the air',p:'Aeroplanes spotted for the armies from the first weeks of the war. From 1915 fighters armed with machine guns fought for control of the sky, and bombers attacked targets behind the lines.',w:'The air became a new battlefield.'},
 {lab:'1916',ft:'15 September 1916: tanks on the Somme',h:'Tanks',p:'British tanks went into action for the first time on the Somme in September 1916. Slow and unreliable at first, they could crush wire and cross trenches.',w:'A weapon that could, in time, break the deadlock.'},
 {lab:'Stalemate',ft:'More killing, no breakthrough',h:'No quick victory',p:'The new weapons killed more people more efficiently, but none brought a fast success. Defenders could bring up reserves by railway faster than attackers could advance on foot.',w:'Despite heroism and sacrifice, little land changed hands, and victory was nowhere in sight.'}];
chain(sl,steps,i=>{
 const W=720,H=460;let s=paper(W,H),lab;
 if(i===0){s+=card(20,20,330,420,'#f6f1e4')+card(370,20,330,420,'#f6f1e4')+mgun(170,260,1.8)+fgun(535,290,1.6);lab=vb=>lbx(vb,[185,60],'machine gun','yr')+lbx(vb,[535,60],'heavy artillery','yr')+lbx(vb,[185,400],'hundreds of bullets a minute','sm')+lbx(vb,[535,400],'shells from miles away','sm')}
 if(i===1){s+=`<rect width="${W}" height="${H}" fill="#d9dcb6"/><ellipse cx="300" cy="300" rx="320" ry="110" fill="#c8d06a" opacity=".55"/><ellipse cx="200" cy="330" rx="200" ry="70" fill="#b8c24a" opacity=".5"/>`+mask(560,220,2.2);lab=vb=>lbx(vb,[240,120],'chlorine gas drifts across','yr')+lbx(vb,[560,420],'a gas mask','sm')}
 if(i===2){s+=`<rect width="${W}" height="${H}" fill="#cfe0ec"/>`+plane(220,170,2)+plane(520,280,1.6,'#9aa0a8')+`<path d="M0,420H720" stroke="#8a7458" stroke-width="80"/>`;lab=vb=>lbx(vb,[220,60],'reconnaissance from 1914','yr')+lbx(vb,[520,380],'fighters from 1915','yr')}
 if(i===3){s+=`<rect width="${W}" height="${H}" fill="#a39a85"/><path d="M0,320H720V460H0Z" fill="#6b5a44"/>`+wire(420,700,300)+tank(300,290,2.2);lab=vb=>lbx(vb,[300,80],'a British Mark I tank, 1916','yr wh')+lbx(vb,[560,250],'crushing the wire','sm wh')}
 if(i===4){s+=card(20,20,680,420,'#f6f1e4')+arr('M120,330H330','#b3243b',8,'ahr')+arr('M640,120V300Q640,330 610,330H420','#2e7d5b',8,'ahg')+tommy(90,360,1,{rifle:true})+`<rect x="600" y="80" width="80" height="40" fill="#5b616b" stroke="${INK}" stroke-width="2"/>`;
  lab=vb=>lbx(vb,[220,290],'attackers on foot','sm red')+lbx(vb,[560,200],'reserves by railway','sm grn')+lbx(vb,[370,400],'the defence always caught up','yr')}
 G.dia(W,H,s,lab);
});
}

/* ---------- slide 24: West Asia and Sykes-Picot ---------- */
{
const sl=$('#s24'),G=stage(24);
const ME=vE(39,29.6,720,800);
const steps=[
 {lab:'1915',ft:'1914–1915: Turkey threatens Egypt; Britain lands at Basra',h:'War in West Asia',p:'In February 1915 a Turkish army tried to cross the Suez Canal, Britain’s route to India, and was driven back. British and Indian troops had landed at Basra in November 1914 to guard the oil of the Persian Gulf.',w:'Britain had to defend Egypt and the Gulf as well as fight in Europe.'},
 {lab:'May 1916',ft:'May 1916: the Sykes–Picot Agreement (approximate zones)',h:'A secret plan',p:'Mark Sykes for Britain and François Georges-Picot for France secretly agreed how to divide the Ottoman lands of West Asia. France would control or influence Syria, Lebanon and Cilicia, and Britain Mesopotamia and the lands east of the Jordan; Palestine would be international.',w:'The plan shaped the borders drawn after the war: Syria and Lebanon under France, Iraq and Palestine under Britain.'},
 {lab:'June 1916',ft:'June 1916 to 1918: the Arab revolt',h:'The Arab revolt',p:'Sharif Hussein of Mecca rose against the Turks in June 1916, encouraged by British promises of Arab independence. With the help of British officers such as T. E. Lawrence, the Arab forces took Aqaba in 1917 and entered Damascus in October 1918.',w:'Arab soldiers fought for independence, not for French or British rule.'},
 {lab:'Promises',ft:'Promises that did not fit together',h:'Three promises',p:'Britain had promised the Arabs independence, agreed with France to share the same lands, and in 1917, in the Balfour Declaration, promised support for a Jewish national home in Palestine.',w:'The clash of these promises shaped West Asia long after the war.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===3){const H=480,R=[['to the Arabs','independence, 1915–16'],['to France','the Sykes–Picot Agreement, 1916'],['to the Zionists','a Jewish national home in Palestine, 1917']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*150,680,130,'#f6f1e4')+sheet(90,85+j*150,.9)).join(''),vb=>R.map((r,j)=>lbx(vb,[400,65+j*150],r[0],'yr')+lbx(vb,[400,105+j*150],r[1],'sm')).join(''));return}
 const v=ME;let u=EU14({ot:OT,eg:GBC,arab:PALE,irn:PALE,kw:GBC,cy:GBC}),o='',lab=(i===1?'':M.mk('jerusalem','Jerusalem','l'))+M.mk('baghdad','Baghdad','r')+M.mk('damascus','Damascus','r');
 if(i===0){o=go(G.m,[[34.6,31.0],[33.3,30.8],'ismailia'],'',true,'c')+go(G.m,[[49.0,29.2],'basra'],'',true,'a');lab+=M.mk('suez','Suez Canal','r','war')+M.mk('basra','Basra','l','war')+M.lab(v,[30.5,27.5],'Egypt (British)','tag sm')}
 if(i===1){u+=M.h('spBlue','#3f6fc0')+M.h('spA','#9fb7e8')+M.h('spRed','#c0503c')+M.h('spB','#eaa898')+M.h('spBrown','#a8743f');
  lab+=M.lab(v,[35.4,37.4],'French','tag sm')+M.lab(v,[40.5,35.3],'French influence','tag sm')+M.lab(v,[39.0,31.0],'British influence','tag sm')+M.lab(v,[46.3,31.4],'British','tag sm')+M.lab(v,[33.6,31.9],'international','tag sm')}
 if(i===2){o=go(G.m,['mecca','medina',[37.0,27.5],'aqaba',[36.3,31.5],'damascus'],'',true,'a');lab+=M.mk('mecca','Mecca, June 1916','r','war')+M.mk('aqaba','Aqaba, 1917','r','war')+M.mk('medina','Medina','r')}
 G.map(v,u,B14+o,lab);
});
}

/* ---------- slide 25: Verdun ---------- */
{
const sl=$('#s25'),G=stage(25);
const V0=[[5.22,49.31],[5.33,49.31],[5.43,49.31],[5.50,49.27],[5.60,49.18],[5.66,49.08]],V1=[[5.22,49.25],[5.30,49.24],[5.38,49.225],[5.45,49.20],[5.49,49.18],[5.56,49.14],[5.66,49.08]];
const steps=[
 {lab:'Why Verdun',ft:'Verdun in 1916: a fortress city in a bulge of the front',h:'A place France could not give up',p:'Verdun, an ancient fortress city on the Meuse, stood in a bulge of the French line, ringed by forts and guarding a road to Paris. Germany’s commander, Falkenhayn, believed France would throw in every man it had rather than lose it.',w:'The aim was not to break through, but to ‘bleed France white’.'},
 {lab:'21 Feb',ft:'21 February 1916: the German attack',h:'The storm breaks',p:'After a bombardment of more than a million shells, the Germans attacked north of Verdun. On 25 February they took Fort Douaumont, the strongest of the forts.',w:'Verdun seemed about to fall.'},
 {lab:'The road',ft:'The ‘Sacred Way’: the one road into Verdun',h:'Holding on',p:'General Pétain took command. An endless stream of lorries carried men, food and shells up the single road from Bar-le-Duc, which the French came to call the Sacred Way, and French divisions took turns in the line.',w:'Almost the whole French army passed through Verdun.'},
 {lab:'Summer',ft:'June–July 1916: the Germans come closest',h:'‘They shall not pass’',p:'The Germans took Fort Vaux in June and came within a few miles of the city in July. Then the British attack on the Somme forced them to send men there.',w:'The French slogan ‘They shall not pass’ became a symbol of French determination.'},
 {lab:'Oct–Dec',ft:'October–December 1916: the French take back the forts',h:'Back to the start',p:'In October and November French counter-attacks retook Douaumont and Vaux. By December the line was almost where it had been in February.',w:'About 700,000 men were killed, wounded or missing on both sides, for almost no change.'}];
chain(sl,steps,i=>{
 const v=i===2?VER2:VER;let lab=M.mk('verdun','Verdun','l','cap')+M.lab(v,[5.33,49.08],'Meuse','sea');
 const a=area([...(i>=1&&i<=3?V1:V0),[5.9,49.0],[5.9,49.5],[5.1,49.5]],'fill-de');let o=front(i===0||i===4?V0:V1,'de')+(i===4?front(V1,'de old'):'');
 lab+=M.mk('douaumont','Douaumont','t',i===1?'war':'')+M.mk('vaux','Vaux','b',i===3?'war':'');
 if(i===1)o+=go(G.m,[[5.40,49.34],[5.42,49.25]],'',true,'c');
 if(i===2){o+=go(G.m,['barleduc',[5.25,48.95],[5.33,49.08],[5.37,49.14]],'',true,'a');lab+=M.mk('barleduc','Bar-le-Duc','r')+M.lab(v,[5.12,48.95],'the Sacred Way','tag sm')}
 if(i===3)o+=go(G.m,[[5.47,49.22],[5.42,49.18]],'',true,'c');
 if(i===4)o+=go(G.m,[[5.39,49.15],[5.43,49.215]],'',true,'a')+go(G.m,[[5.43,49.15],[5.47,49.195]],'',true,'a');
 G.map(v,M.rg('fr',FR)+M.rg('de',DE)+a,o,lab);
});
}

/* ---------- slide 26: Jutland ---------- */
{
const sl=$('#s26'),G=stage(26);
const JV=vE(3.5,56.5,560,470);
const steps=[
 {lab:'The fleets',ft:'May 1916: the two fleets and their bases',h:'The great fleets',p:'Britain’s Grand Fleet lay at Scapa Flow and Rosyth, and Germany’s High Seas Fleet at Wilhelmshaven. Germany hoped to lure part of the British fleet out and destroy it.',w:'About 250 ships would meet in the only great battle of the fleets.'},
 {lab:'Afternoon',ft:'31 May 1916, afternoon: the battlecruisers clash',h:'The battlecruisers',p:'Admiral Beatty’s battlecruisers met Admiral Hipper’s off the coast of Jutland in Denmark. Two British battlecruisers blew up. ‘There seems to be something wrong with our bloody ships today,’ said Beatty.',w:'Beatty turned north and led the Germans towards the British main fleet.'},
 {lab:'Evening',ft:'31 May, evening: the main fleets meet',h:'The main fleets',p:'Admiral Jellicoe’s Grand Fleet appeared across the path of the German fleet. Twice Admiral Scheer turned his ships away under the British guns.',w:'The German fleet was in danger of being destroyed.'},
 {lab:'Night',ft:'The night of 31 May: the Germans slip home',h:'Escape in the dark',p:'In the darkness the German fleet broke through behind the British and reached home on 1 June.',w:'Germany claimed a victory, but its fleet hardly put to sea again.'},
 {lab:'The cost',ft:'The losses at Jutland',h:'Who won?',p:'Britain lost 14 ships and about 6,100 men, Germany 11 ships and about 2,550 men. But Britain still ruled the North Sea.',w:'The balance of power at sea did not change, and the blockade went on.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===4){const H=500;
  G.dia(W,H,paper(W,H)+card(20,20,330,460,'#f6e4df')+card(370,20,330,460,'#e3e6ec')+dots(60,140,14,'#7a5a50',7,36,13)+dots(410,140,11,'#5b616b',7,36,13)+bar(60,310,250,26,6094,6100,'#b3243b')+bar(410,310,250,26,2551,6100,'#4b5566'),vb=>
   lbx(vb,[185,60],'Britain','yr red')+lbx(vb,[535,60],'Germany','yr')+lbx(vb,[185,240],'14 ships sunk','sm')+lbx(vb,[535,240],'11 ships sunk','sm')+lbx(vb,[185,370],'about 6,100 men killed','sm')+lbx(vb,[535,370],'about 2,550 men killed','sm')+lbx(vb,[360,440],'Britain still ruled the North Sea','yr'));return}
 const v=JV;let o='',lab=M.mk('scapa','Scapa Flow','l')+M.mk('rosyth','Rosyth','l')+M.mk('wilhelmshaven','Wilhelmshaven','b')+M.lab(v,[2.4,55.2],'North Sea','sea')+M.lab(v,[9.2,56.3],'Jutland','tag sm');
 if(i===0)lab+=M.lab(v,[-1.6,57.2],'Grand Fleet','tag sm')+M.lab(v,[5.6,54.2],'High Seas Fleet','tag sm');
 if(i>=1)o+=go(G.m,['rosyth',[1.5,56.7],[4.6,56.7],[5.6,56.75]],'',true,'a')+go(G.m,['wilhelmshaven',[7.3,55.0],[6.6,56.2],[5.9,56.7]],'',true,'c');
 if(i>=2)o+=go(G.m,['scapa',[2.0,57.8],[5.0,57.1],[5.8,56.9]],'',true,'a');
 if(i===3)o+=go(G.m,[[6.2,56.6],[7.0,55.8],[7.9,55.4],[8.0,54.3]],'',true,'c');
 lab+=i>=1?M.mk('jutland','the battle','r','war'):'';
 G.map(v,EU14({gb:GB,de:DE,dk:NEU,no:NEU,se:NEU,nl:NEU}),B14+o,lab);
});
}

/* ---------- slide 27: the Somme ---------- */
{
const sl=$('#s27'),G=stage(27);
const S0=[[2.64,50.15],[2.66,50.10],[2.66,50.075],[2.69,50.05],[2.70,50.02],[2.72,49.995],[2.75,49.99],[2.79,49.985],[2.80,49.96],[2.80,49.92],[2.78,49.86]],
 S1=[[2.64,50.15],[2.66,50.10],[2.68,50.09],[2.74,50.08],[2.79,50.07],[2.84,50.06],[2.87,50.05],[2.92,50.03],[2.93,49.99],[2.90,49.93],[2.87,49.86]];
const steps=[
 {lab:'June',ft:'24 June–1 July 1916: a week of shelling',h:'The bombardment',p:'To help the French at Verdun, the British and French planned a great attack astride the river Somme. For a week their guns fired about a million and a half shells at the German lines.',w:'The generals expected the shelling to destroy the wire and the defenders. It did not: the Germans waited in deep dugouts.'},
 {lab:'1 July',ft:'1 July 1916: the first day',h:'The worst day',p:'At 7.30 in the morning the British infantry climbed out of their trenches and advanced in lines. German machine-gunners came up from their dugouts and cut them down. By nightfall nearly 60,000 British soldiers had been killed, wounded or were missing.',w:'The heaviest loss in a single day in the history of the British army.'},
 {lab:'September',ft:'15 September 1916: tanks at Flers–Courcelette',h:'The first tanks',p:'The British sent tanks into battle for the first time. Many broke down, but some helped the infantry take the village of Flers.',w:'A glimpse of the weapon that would one day help end the deadlock.'},
 {lab:'November',ft:'November 1916: seven miles in five months',h:'The end of the battle',p:'When the battle ended in the mud of November, the Allies had advanced about seven miles. More than a million men had been killed or wounded on both sides.',w:'The Somme became a symbol of futile, wasteful slaughter.'},
 {lab:'Morale',ft:'What the Somme did to Germany',h:'A blow to Germany',p:'The Germans also lost heavily. They learned that Britain was now a great military power on land. And at home in Germany, the blockade was causing shortages of food and raw materials.',w:'The Somme wore Germany down, and relieved Verdun.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===1){const H=480;
  G.dia(W,H,paper(W,H)+`<rect width="${W}" height="${H}" fill="#b9b09a"/><path d="M0,300H720V480H0Z" fill="#7d6a50"/>`+wire(300,520,290)+[0,1,2,3,4,5].map(j=>tommy(60+j*45,320+(j%2)*12,.75,{rifle:true})).join('')+mgun(600,300,1.1).replace('scale(1.1)','scale(-1.1,1.1)'),vb=>
   lbx(vb,[170,80],'7.30 a.m.: the advance in lines','yr')+lbx(vb,[600,200],'machine guns','sm')+lbx(vb,[360,430],'nearly 60,000 British casualties in a day','yr wh'));return}
 if(i===4){const H=460,R=[['Germany','learns Britain is a military power'],['at home','hunger from the blockade'],['Verdun','pressure relieved']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*145,680,125,'#f6f1e4')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,62+j*145],r[0],'yr')+lbx(vb,[360,102+j*145],r[1],'sm')).join(''));return}
 const v=SOM,a=area([...(i===3?S1:S0),[3.3,49.8],[3.3,50.3],[2.5,50.3]],'fill-de');let o=front(i===3?S1:S0,'de')+(i===3?front(S0,'de old'):'');
 if(i===0)o+=[0,1,2,3].map(j=>go(G.m,[[2.58+j*.04,50.04-j*.02],[2.68+j*.04,50.06-j*.02]],'',true,'a')).join('');
 if(i===2)o+=go(G.m,[[2.78,50.02],[2.82,50.05]],'',true,'a');
 G.map(v,M.rg('fr',FR)+a,o,M.mk('albert','Albert','l','cap')+M.mk('bapaume','Bapaume','r')+M.mk('peronne','Péronne','r')+M.mk('thiepval','Thiepval','l')+(i===2?M.mk('flers','Flers','r','war'):'')+M.lab(v,[2.86,49.915],'Somme','sea')+(i===3?M.lab(v,[2.82,50.10],'7 miles','tag sm'):''));
});
}

/* ---------- slide 28: a total war ---------- */
{
const fig=$('#d28'),cap=$('#cap28'),W=720,H=640,cx=360,cy=330,r=220;
const P=[
 {lab:'No limits',h:'War without limits',p:'Total war has no limits on the weapons used, the lands fought over, who takes part or what it aims at. It seeks the total destruction of the enemy, its economy and its government, not just the defeat of its army.',w:'It can end only in the surrender of one side.'},
 {lab:'Civilians',h:'Civilians as targets',p:'Factories, cities and whole populations became targets, to break the enemy’s morale. German submarines sank merchant ships without warning, and from 1915 the Turkish government massacred up to 1.5 million Armenians.',w:'The line between soldier and civilian faded.'},
 {lab:'A people’s war',h:'A people’s war',p:'Earlier wars were fought mostly by professional armies. Now whole populations were mobilised: millions of men were called up, and thousands of women took their places in factories and shops, or nursed near the front.',w:'Every citizen was part of the war effort.'},
 {lab:'The economy',h:'The whole economy',p:'Governments printed money, borrowed abroad, raised taxes, rationed food, moved machines into vital industries and turned factories over to making munitions. Russia’s failure to produce enough helped to bring its defeat.',w:'Victory depended on what a nation could produce.'},
 {lab:'Science',h:'Science mobilised',p:'Scientists and engineers worked constantly to improve communications, aircraft and weapons: tanks, fighter aircraft, gas and more.',w:'Technology made killing faster and more impersonal.'},
 {lab:'Staying power',h:'Staying power',p:'In the end, a total war was decided not by military strength alone but by the staying power of the whole nation: its people, its economy and its morale.',w:'Germany and its allies broke at home as well as at the front.'}];
let svg=paper(W,H)+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#efe6d2" stroke="#b9ae98" stroke-width="3"/>`+P.map((p,i)=>{const a=-Math.PI/2+i*Math.PI/3;return `<path d="M${cx},${cy}L${f1(cx+r*Math.cos(a))},${f1(cy+r*Math.sin(a))}" stroke="#b9ae98" stroke-width="3"/>`}).join('')+`<circle cx="${cx}" cy="${cy}" r="86" fill="#56652f" stroke="${INK}" stroke-width="3"/>`;
const vb=scene(fig,W,H,svg);fig.classList.add('dg');
$('.ov',fig).innerHTML=lbx(vb,[cx,cy],'TOTAL<br>WAR','yr wh');
taps(fig,P.map((p,i)=>{const a=-Math.PI/2+i*Math.PI/3;return {...p,x:f1(cx+r*.98*Math.cos(a)),y:f1(cy+r*.98*Math.sin(a))}}),vb,p=>say(cap,p));
$('#s28 .figt').textContent='Six sides of a total war';
say(cap,{h:'Six sides of a total war',p:'Tap each side of the wheel to see how the First World War involved the whole of each nation.'});
}

/* ---------- slide 29: Russia, 1914 to March 1917 ---------- */
{
const sl=$('#s29'),G=stage(29);
const steps=[
 {lab:'1915',ft:'An army without enough rifles or shells',h:'Unready for a long war',p:'Russia had millions of men but too few factories. In 1915 there were not enough rifles, and some soldiers went to the front unarmed and had to pick up the rifles of the fallen. Shells ran short too.',w:'Russia had entered the war for its royal family’s imperial interests, without being ready for a long war.'},
 {lab:'Losses',ft:'By 1917: more than 5 million soldiers killed, wounded or captured',h:'Defeat after defeat',p:'Tannenberg, the retreat of 1915 and the costly offensive of 1916 cost Russia more than five million men.',w:'Morale sank in the army and at home.'},
 {lab:'The Tsar',ft:'1915–1916: the Tsar takes command',h:'The Tsar at the front',p:'In 1915 Nicholas II took personal command of the army. Government in Petrograd was left to the unpopular Tsarina and her adviser, the monk Rasputin, until he was murdered in December 1916.',w:'Every defeat was now blamed on the Tsar himself.'},
 {lab:'March 1917',ft:'March 1917 (February in Russia’s old calendar): revolution in Petrograd',h:'The Tsar falls',p:'Hungry women queuing for bread, striking workers and then soldiers filled the streets of Petrograd. The troops would not fire on the crowds. On 15 March Nicholas II gave up the throne.',w:'Three hundred years of Romanov rule ended.'},
 {lab:'Summer 1917',ft:'1917: a Provisional Government that kept on fighting',h:'The war goes on',p:'The new Provisional Government kept Russia in the war, to win credit at home and keep faith with its allies. Its offensive in July failed. Soldiers deserted in their thousands, and regions began to break away.',w:'The government lost authority, and the Bolsheviks waited for their chance.'}];
chain(sl,steps,i=>{
 const W=720,H=480;let s=paper(W,H),lab;
 if(i===0){s+=card(20,20,680,440,'#f6f1e4')+[0,1,2,3,4,5].map(j=>man(110+j*100,400,1.3,{coat:'#6b6a4a',hat:'cap',hatc:'#5b5a3a',rifle:j%3===0})).join('');lab=vb=>lbx(vb,[360,70],'one rifle for every few men','yr')+lbx(vb,[360,440],'few factories, few shells','sm')}
 if(i===1){s+=card(20,20,680,440,'#f6f1e4')+dots(110,180,5,'#7a2a18',5,120,42);lab=vb=>lbx(vb,[360,90],'more than 5 million soldiers','yr red')+lbx(vb,[360,300],'one dot = 1 million','sm mute')}
 if(i===2){s+=card(20,20,330,440,'#f6f1e4')+card(370,20,330,440,'#f6f1e4')+man(185,400,2.4,{coat:'#5b6a3a',hat:'cap',beard:'#6b4a2e'})+man(535,400,2.4,{coat:'#1d1d22',robe:true,beard:'#3a2a1a',hair:'#3a2a1a'});lab=vb=>lbx(vb,[185,60],'the Tsar at the front','yr')+lbx(vb,[535,60],'Rasputin at court','yr')}
 if(i===3){s+=`<rect width="${W}" height="${H}" fill="#d8cfb8"/><rect x="460" y="60" width="200" height="300" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><path d="M460,60H660" stroke="#b3243b" stroke-width="0"/>`+
   Array.from({length:10},(_,j)=>man(60+j*42,420,.9,{coat:['#6b4a2e','#3b4a5c','#7a3a2a','#4a5a3a'][j%4],hat:j<5?'scarf':'cap',hatc:j<5?'#b3243b':'#5b5a3a',arms:j>6?'up':'down'})).join('')+flag(520,90,['#c8352b'],90,60)+crown(560,280,1.2)+cross(560,280,40,8);lab=vb=>lbx(vb,[240,120],'bread queues, strikes,<br>soldiers join the crowds','yr')+lbx(vb,[560,360],'the Tsar abdicates','sm')}
 if(i===4){s+=card(20,20,680,440,'#f6f1e4')+[0,1,2].map(j=>man(140+j*70,380,1.2,{coat:'#6b6a4a',hat:'cap',hatc:'#5b5a3a',flip:true})).join('')+arr('M380,300H600','#b3243b',7,'ahr');lab=vb=>lbx(vb,[360,70],'the war goes on; soldiers desert','yr')+lbx(vb,[500,260],'going home','sm red')}
 G.dia(W,H,s,lab);
});
}

/* ---------- slide 30: unrestricted submarine warfare ---------- */
{
const sl=$('#s30'),G=stage(30);
const ZV=vE(-2,53,900,700),ZONE=[[-14,61.5],[4.5,62.2],[8.2,57.6],[8.6,55.2],[4.3,52.2],[1.6,50.4],[-1.5,48.7],[-4.5,47.0],[-3.0,44.5],[-14,44.5]];
const steps=[
 {lab:'Feb 1917',ft:'1 February 1917: the war zone round Britain and Ireland',h:'Sink on sight',p:'Germany declared the seas around Britain, Ireland and France a war zone: any ship entering it, enemy or neutral, could be sunk without warning. Its U-boats had been built up since Jutland.',w:'Germany knew this would bring America in, but expected to starve Britain first.'},
 {lab:'April 1917',ft:'April 1917: 430 ships sunk',h:'Britain near starving',p:'At its peak, in April 1917, the U-boats sank 430 ships, and Britain had only six weeks’ supply of corn left.',w:'For a few months Germany seemed close to winning the war at sea.'},
 {lab:'Convoys',ft:'From May 1917: the convoy system',h:'Safety in numbers',p:'Merchant ships began to sail in large groups, guarded by warships. A U-boat could no longer pick off lone ships, and attacking a convoy meant facing its escorts.',w:'Losses fell sharply.'},
 {lab:'Weapons',ft:'New weapons against the U-boat',h:'Hunting the hunters',p:'Depth charges exploded under water, hydrophones listened for the sound of a submarine’s engines, and aircraft spotted U-boats from the air.',w:'More and more U-boats were sunk.'},
 {lab:'Result',ft:'Why the war at sea mattered',h:'The war at sea',p:'There was no decisive fleet battle, but the navy protected Britain’s shores, the blockade damaged Germany, and the U-boat campaign failed while bringing the United States into the war.',w:'Many of its tactics, like the convoy, would be used again in the Second World War.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const v=ZV;G.map(v,EU14({gb:GB,fr:FR,de:DE,ie:GB}),`<path d="${line(M.P(...ZONE))}Z" fill="url(#hatch)" style="fill:#c0503c;fill-opacity:.22" stroke="#c0503c" stroke-width="2" stroke-dasharray="7 5" vector-effect="non-scaling-stroke"/><use href="#landE" class="land"/><g clip-path="url(#clipE)"><g class="rgns">${EU14({gb:GB,fr:FR,de:DE})}</g></g><use href="#landE" class="coast" style="stroke-width:1.2"/>`+B14,
  M.lab(v,[-9.5,55.5],'war zone','tag')+M.lab(v,[-11,49],'Atlantic Ocean','sea')+M.mk('london','London','r','cap'));return}
 const H=480;let s=paper(W,H),lab;
 if(i===1){s+=waves(300,W)+[0,1,2,3].map(j=>`<g transform="rotate(${-18+j*12} ${110+j*170} 310)">${ship(110+j*170,310,.7,'cargo','#7a5a50')}</g>`).join('')+`<rect x="560" y="60" width="120" height="150" rx="16" fill="#d8b96a" stroke="${INK}" stroke-width="3"/>`;lab=vb=>lbx(vb,[260,100],'430 ships sunk in April 1917','yr red')+lbx(vb,[620,135],'corn left:<br>6 weeks','sm')}
 if(i===2){s+=waves(120,W)+[[200,220],[320,220],[440,220],[200,320],[320,320],[440,320]].map(([x,y])=>ship(x,y,.55,'cargo','#7a5a50')).join('')+[[90,270],[560,180],[560,360],[320,420]].map(([x,y])=>ship(x,y,.45,'cruiser','#5b616b')).join('');lab=vb=>lbx(vb,[320,60],'merchant ships sail together, guarded by warships','yr')}
 if(i===3){s+=waves(140,W)+ship(200,140,.8,'cruiser','#5b616b')+ship(500,340,1,'sub','#4b5566')+plane(560,70,1)+`<circle cx="470" cy="300" r="14" fill="#2b2b30"/><circle cx="380" cy="250" r="26" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M200,160V230" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>`;lab=vb=>lbx(vb,[200,260],'hydrophone: listening','sm dk')+lbx(vb,[420,420],'depth charge','sm dk')+lbx(vb,[600,30],'aircraft','sm')}
 if(i===4){s+=card(20,20,680,440,'#f6f1e4')+[['Britain safe from raids',80],['the blockade bites',200],['U-boats bring in America',320]].map(([t,y])=>tick(70,y+20,1.4)).join('');lab=vb=>lbx(vb,[380,100],'Britain’s shores protected','yr')+lbx(vb,[380,220],'the blockade damages Germany','yr')+lbx(vb,[380,340],'the U-boats fail, and bring in America','yr')}
 G.dia(W,H,s,lab);
});
}

/* ---------- slide 31: America enters the war ---------- */
{
const sl=$('#s31'),G=stage(31);
const ZM=vW(-122,-72,42,12),ATL=vW(-82,10,58,31);
const steps=[
 {lab:'Why',ft:'The balance of power, and a bond with Britain',h:'America’s interest',p:'Americans believed their safety depended on a balance of power in Europe, kept by Britain’s navy. A German victory could upset it. Americans and the British also shared a language, an ancestry and democratic institutions.',w:'Wilson called it a war to make the world safe for democracy.'},
 {lab:'Feb',ft:'February 1917: the U-boats strike at neutral ships',h:'The direct cause',p:'American ships carried supplies to Britain. When Germany began unrestricted submarine warfare in February 1917, American ships and American lives were lost.',w:'The U-boats were the direct cause of American entry.'},
 {lab:'1 March',ft:'1 March 1917: the Zimmermann Telegram published',h:'The Zimmermann Telegram',p:'British code-breakers had read a telegram from Germany’s foreign secretary, Arthur Zimmermann, offering Mexico an alliance and help to win back Texas, New Mexico and Arizona. When it was published, Americans were outraged.',w:'Even Americans who had wanted to stay out turned against Germany.'},
 {lab:'15 March',ft:'15 March 1917: the Tsar falls',h:'No more autocrat',p:'The overthrow of the Tsar removed an obstacle: Americans no longer had to fight beside an autocracy.',w:'The Allies could now be presented as the side of democracy.'},
 {lab:'6 April',ft:'2–6 April 1917: the United States declares war',h:'War',p:'On 2 April President Woodrow Wilson asked Congress to declare war: ‘The world must be made safe for democracy.’ Congress voted for war, and on 6 April the United States declared war on Germany.',w:'The turning point of the war.'},
 {lab:'1918',ft:'1917–1918: Americans cross to France',h:'What America brought',p:'America brought money, food and arms, ships to replace those the U-boats sank, and soldiers: by November 1918 about two million American soldiers had reached France.',w:'Fresh American troops raised Allied morale and stopped Germany’s last bid for victory.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===2){G.world(ZM,k=>k==='Mexico'?'#e8c46a':k==='United States of America'?'#eab0a3':'','<clipPath id="clUS"><path d="'+D.w.cs['United States of America']+'"/></clipPath><path d="'+D.w.H.tnma+'" clip-path="url(#clUS)" fill="#c0503c" opacity=".75"/>',WM.lab(ZM,[-100,31.5],'Texas, New Mexico<br>and Arizona','tag two')+WM.lab(ZM,[-102,23.5],'Mexico','tag')+WM.mk('washington','Washington','l','cap')+WM.mk('mexicocity','Mexico City','r','cap'));return}
 if(i===5){G.world(ATL,k=>k==='United States of America'?'#d0705e':k==='France'?'#d0705e':'',go(G.m,[[-74.0,40.6],[-45,45],[-20,47.5],[-2.6,47.2]],'',true).replace(/d="[^"]*"/,`d="${route([llW(-74,40.6),llW(-45,45),llW(-20,47.5),llW(-2.6,47.2)])}"`),WM.mk('newyork','New York','b','cap')+WM.mk([-2.2,47.27],'Saint-Nazaire','t')+WM.lab(ATL,[-38,39.5],'about two million soldiers<br>by November 1918','tag sm two'));return}
 const H=480;let s=paper(W,H),lab;
 if(i===0){s+=card(20,20,680,440,'#f6f1e4')+`<path d="M360,120V380M200,160H520" stroke="${INK}" stroke-width="6"/><path d="M160,160L130,250H270L240,160M480,160L450,250H590L560,160" fill="none" stroke="${INK}" stroke-width="3"/><rect x="150" y="230" width="100" height="30" fill="${DE}"/><rect x="470" y="230" width="100" height="30" fill="${FR}"/><path d="M320,380H400" stroke="${INK}" stroke-width="8"/>`;lab=vb=>lbx(vb,[360,70],'a balance of power in Europe','yr')+lbx(vb,[200,290],'Germany','sm')+lbx(vb,[520,290],'the Allies','sm')+lbx(vb,[360,420],'kept by Britain’s navy','sm')}
 if(i===1){s+=waves(300,W)+`<g transform="rotate(-14 260 300)">${ship(260,300,1,'cargo','#7a5a50')}</g>`+ship(560,380,.9,'sub','#4b5566')+flag(240,150,['#c8352b','#f6f1e4','#2f4f93'],60,40,false);lab=vb=>lbx(vb,[360,60],'American ships sunk without warning','yr red')}
 if(i===3){s+=card(20,20,680,440,'#f6f1e4')+crown(360,200,2)+cross(360,205,80,12);lab=vb=>lbx(vb,[360,70],'the Tsar is gone','yr')+lbx(vb,[360,400],'the Allies: a side of democracies','sm')}
 if(i===4){s+=card(20,20,680,440,'#f6f1e4')+man(360,420,2.6,{coat:'#2b2b30',specs:true})+`<path d="M60,90H660" stroke="none"/>`;lab=vb=>lbx(vb,[360,70],'‘The world must be made<br>safe for democracy.’','yr')+lbx(vb,[360,450],'Woodrow Wilson, 2 April 1917','sm')}
 G.dia(W,H,s,lab);
});
}

/* ---------- slide 32: 1917 on the Western Front ---------- */
{
const sl=$('#s32'),G=stage(32);
const F17=[...FRONT15.slice(0,8),...HIND,...FRONT15.slice(15)];
const steps=[
 {lab:'March',ft:'March 1917: the Germans fall back to the Hindenburg Line',h:'A new line',p:'Early in 1917 the Germans pulled back to a shorter, stronger line of defences, the Hindenburg Line, laying waste the land they gave up.',w:'The Allies’ plans for 1917 had to attack even stronger defences.'},
 {lab:'April',ft:'16 April 1917: the Nivelle Offensive',h:'Nivelle’s promise',p:'General Nivelle promised to break through in two days on the Chemin des Dames ridge above the Aisne. The attack failed with enormous losses.',w:'The French army had reached breaking point.'},
 {lab:'May',ft:'May–June 1917: mutinies in the French army',h:'The mutinies',p:'Whole French units refused to attack again. General Pétain replaced Nivelle, improved food and leave, and promised no more hopeless attacks.',w:'For the rest of 1917 the British had to carry most of the fighting.'},
 {lab:'July',ft:'31 July–10 November 1917: Passchendaele',h:'Passchendaele',p:'The British attacked at Ypres, in the Third Battle of Ypres. Rain and shelling turned the ground into a swamp in which men and horses drowned. In three months they gained about five miles, to the village of Passchendaele.',w:'Its name became a byword for mud and pointless sacrifice.'},
 {lab:'November',ft:'20 November 1917: tanks at Cambrai',h:'Cambrai',p:'Hundreds of British tanks attacked together for the first time and broke deep into the German lines. But there were no reserves to follow up, and German counter-attacks took most of the ground back.',w:'The way to break the trench lines had been glimpsed. The only victor of 1917 was the war itself.'}];
chain(sl,steps,i=>{
 const v=WFULL;const a=area([...F17,[7.6,47.55],[8.2,48.9],[6.4,49.45],[6.1,50.15],[6.05,50.75],[5.85,51.15],[5.0,51.45],[4.4,51.38],[3.4,51.33],[2.75,51.13]],'fill-de');let o=front(F17,'de'),lab=M.mk('paris','Paris','l','cap');
 if(i===0){o+=front(FRONT15.slice(7,16),'de old');lab+=M.lab(v,[3.7,49.85],'Hindenburg Line','tag sm')}
 if(i===1){o+=go(G.m,[[3.3,49.15],[3.65,49.40]],'',true,'a')+go(G.m,[[3.75,49.2],[3.95,49.42]],'',true,'a');lab+=M.mk('craonne','Chemin des Dames','r','war')}
 if(i===2)lab+=M.lab(v,[4.6,48.3],'French army: mutinies','tag sm');
 if(i===3){o+=go(G.m,[[2.82,50.80],[3.02,50.90]],'',true,'a');lab+=M.mk('passchendaele','Passchendaele','r','war')+M.mk('ypres','Ypres','l')}
 if(i===4){o+=go(G.m,[[2.95,50.05],[3.15,50.15]],'',true,'a');lab+=M.mk('cambrai','Cambrai','r','war')}
 G.map(v,WFBASE()+a,B14+o,lab);
});
}

/* ---------- slide 33: the Bolsheviks and Brest-Litovsk ---------- */
{
const sl=$('#s33'),G=stage(33);
const BLV=vE(31,53.2,1250,1080);
const steps=[
 {lab:'Nov 1917',ft:'7 November 1917 (October in Russia): the Bolsheviks seize power',h:'Lenin’s revolution',p:'Lenin’s Bolshevik Party, promising ‘peace, land and bread’, overthrew the Provisional Government in Petrograd.',w:'The new government wanted peace at almost any price.'},
 {lab:'Dec 1917',ft:'December 1917: an armistice',h:'The guns fall silent in the east',p:'The Bolsheviks signed an armistice with Germany and its allies in December 1917, and peace talks began at Brest-Litovsk.',w:'Russia was out of the fighting.'},
 {lab:'March 1918',ft:'3 March 1918: the Treaty of Brest-Litovsk (approximate)',h:'A harsh peace',p:'Russia gave up its western lands: Poland, the Baltic provinces and Finland, and recognised the independence of Ukraine. Turkey took back Kars, Ardahan and Batum.',w:'Lands where many of Russia’s people, farms and factories were.'},
 {lab:'Losses',ft:'What Russia lost at Brest-Litovsk',h:'What Russia lost',p:'By the treaty Russia lost a third of its people and farmland, more than half its industry and nearly nine tenths of its coal mines.',w:'Germany gained huge resources, at least on paper.'},
 {lab:'Westward',ft:'1918: German troops move west',h:'One front at last',p:'With Russia out, Germany could move large numbers of troops to the Western Front.',w:'Germany now had a last chance to win in the west before the Americans arrived in force (next slide).',wl:'What came next:'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===3){const H=480,R=[['population',34],['farmland',32],['industry',54],['coal mines',89]];
  G.dia(W,H,paper(W,H)+card(20,20,680,440,'#f6f1e4')+R.map(([t,p],j)=>bar(230,95+j*90,420,40,p,100,'#c0503c')).join(''),vb=>R.map(([t,p],j)=>lbx(vb,[130,115+j*90],t)+lbx(vb,[230+420*p/100-40,115+j*90],p+'%','onbar')).join('')+lbx(vb,[360,440],'share of Russia’s total','sm mute'));return}
 const v=BLV;let u=EU14({ru:RU,de:DE,ah:AH,ot:OT}),o='',lab=M.mk('petrograd','Petrograd','r','cap')+M.mk('moscow','Moscow','r','cap')+M.mk('brestlitovsk','Brest-Litovsk','b');
  if(i>=2){u+=M.rg('bl','#c0503c')+M.rg('karsb','#c0503c');lab+=M.lab(v,[26,62],'Finland','tag sm')+M.lab(v,[24.5,57.0],'Baltic lands','tag sm')+M.lab(v,[20.5,52.5],'Poland','tag sm')+M.lab(v,[32.5,48.8],'Ukraine','tag sm')+M.lab(v,[42.6,41.3],'to Turkey','tag sm')}
 if(i===4)o=go(G.m,[[30,53],[20,52.8],[10,51],[5,50]],'',true,'c');
 G.map(v,u,B14+o,lab);
});
}

/* ---------- slide 34: the Spring Offensive ---------- */
{
const sl=$('#s34'),G=stage(34);
const F18=[...FRONT15.slice(0,8),...HIND,...FRONT15.slice(15)];
const MICHAEL=[...FRONT15.slice(0,7),[2.80,50.27],[2.65,50.05],[2.52,49.88],[2.50,49.72],[2.62,49.60],[2.92,49.52],[3.20,49.47],...FRONT15.slice(15)];
const LYS=[...FRONT15.slice(0,2),[2.90,50.84],[2.70,50.76],[2.60,50.68],[2.68,50.55],[2.80,50.40],...MICHAEL.slice(7)];
const steps=[
 {lab:'21 March',ft:'21 March 1918: Operation Michael on the Somme',h:'The great attack',p:'Strengthened by divisions from the east, the Germans attacked on the Somme with short, heavy bombardments and small groups of storm troops. They broke the British line and advanced about forty miles towards Amiens.',w:'The trench deadlock was broken at last, but by the Germans.'},
 {lab:'April',ft:'April 1918: the attack in Flanders',h:'Backs to the wall',p:'A second attack in Flanders drove the British back towards the Channel ports. Their commander, Haig, ordered his men to fight on ‘with our backs to the wall’.',w:'The Allies bent, but did not break.'},
 {lab:'May',ft:'27 May–June 1918: back to the Marne',h:'The Marne again',p:'In May the Germans broke through on the Aisne and reached the Marne at Château-Thierry, as in 1914. Paris was shelled by long-range guns. Fresh American troops helped to stop them near Château-Thierry.',w:'Paris seemed in danger once more.'},
 {lab:'July',ft:'15–18 July 1918: the last German attack fails',h:'The turn of the tide',p:'A last German attack near Reims was stopped, and on 18 July the French, with Americans, counter-attacked on the Marne.',w:'Germany never attacked again.'},
 {lab:'Why it failed',ft:'Why the German offensives ran out',h:'Too far, too fast',p:'The German soldiers were exhausted and short of food and shells. Every mile forward over shell-torn ground made supplies and reinforcements harder to bring up, while American troops and arms arrived in large numbers.',w:'Germany had used up its last reserves.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===4){const H=480,R=[['exhausted','and short of food and shells'],['supply lines','longer over shell-torn ground'],['the Americans','arriving in large numbers']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*150,680,130,j===2?'#e3eedd':'#f3dcd6')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,65+j*150],r[0],'yr')+lbx(vb,[360,105+j*150],r[1],'sm')).join(''));return}
 const v=WFULL,L=[MICHAEL,LYS,SPRING18,SPRING18][i];
 const a=area([...L,[7.6,47.55],[8.2,48.9],[6.4,49.45],[6.1,50.15],[6.05,50.75],[5.85,51.15],[5.0,51.45],[4.4,51.38],[3.4,51.33],[2.75,51.13]],'fill-de');let o=front(L,'de')+front(F18,'de old'),lab=M.mk('paris','Paris','l','cap')+M.mk('amiens','Amiens','l');
 if(i===0)o+=go(G.m,[[3.1,49.9],[2.65,49.8]],'',true,'c');
 if(i===1)o+=go(G.m,[[3.0,50.65],[2.65,50.65]],'',true,'c');
 if(i===2){o+=go(G.m,[[3.7,49.45],[3.45,49.1]],'',true,'c');lab+=M.mk('chateauthierry','Château-Thierry','r','war')}
 if(i===3){o+=go(G.m,[[3.1,49.05],[3.35,49.25]],'',true,'a');lab+=M.mk('reims','Reims','r')}
 G.map(v,WFBASE()+a,B14+o,lab);
});
}

/* ---------- slide 35: the Hundred Days and the armistices ---------- */
{
const sl=$('#s35'),G=stage(35);
const steps=[
 {lab:'Foch',ft:'1918: one commander for all the Allied armies',h:'Unity of command',p:'In the crisis of March 1918 the French general Ferdinand Foch was given command of all the Allied armies in France.',w:'British, French and American attacks could now be planned as one.'},
 {lab:'8 Aug',ft:'8 August 1918: the Battle of Amiens',h:'The black day',p:'British, Australian, Canadian and French troops, with hundreds of tanks, broke through near Amiens. Ludendorff called it ‘the black day of the German army’. The Hundred Days Offensive had begun.',w:'German soldiers began to surrender in large numbers.'},
 {lab:'Sept',ft:'Late September 1918: the Hindenburg Line broken',h:'The line breaks',p:'By the end of September the Allies had broken through the Hindenburg Line, and the Germans fell back across northern France and Belgium.',w:'Germany’s generals told the Kaiser that the war could not be won.'},
 {lab:'Allies quit',ft:'September–November 1918: Germany’s allies give up',h:'One by one',p:'Bulgaria signed an armistice at Salonika on 29 September, the Ottoman Empire at Mudros on 30 October, and Austria-Hungary at Villa Giusti on 3 November.',w:'Germany stood alone.'},
 {lab:'Revolt',ft:'November 1918: mutiny and revolution in Germany',h:'The Kaiser falls',p:'Sailors ordered out for a last battle mutinied, at Wilhelmshaven and then Kiel, and revolution spread across Germany. On 9 November the Kaiser’s abdication was announced and a republic was proclaimed. He fled to Holland.',w:'Hunger, defeat and war-weariness had broken Germany at home.'},
 {lab:'11 Nov',ft:'11 November 1918: the armistice',h:'The guns fall silent',p:'In a railway carriage in the forest of Compiègne, the new German republic signed the armistice. At 11 o’clock on 11 November 1918 the fighting stopped.',w:'The First World War was over.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=460;G.dia(W,H,paper(W,H)+card(20,20,680,420,'#f6f1e4')+man(360,300,2,{coat:HORIZON,hat:'kepi',mo:'#d8d0c0'})+tommy(160,400,1.3)+poilu(560,400,1.3)+man(270,400,1.3,{coat:'#7d7a4a',hat:'cap',hatc:'#6b6a4a'}),vb=>lbx(vb,[360,60],'Marshal Foch: one command','yr')+lbx(vb,[160,430],'British','sm')+lbx(vb,[270,430],'American','sm')+lbx(vb,[560,430],'French','sm'));return}
 if(i===3||i===4){const H=500,R=i===3?[['29 Sept','Bulgaria','Armistice of Salonika'],['30 Oct','Ottoman Empire','Armistice of Mudros'],['3 Nov','Austria-Hungary','Armistice of Villa Giusti']]:[['29 Oct','Wilhelmshaven','sailors refuse to sail'],['early Nov','Kiel','the mutiny spreads'],['9 Nov','Berlin','the Kaiser goes; a republic']];
  G.dia(W,H,paper(W,H)+`<path d="M120,60V440" stroke="${INK}" stroke-width="4"/>`+R.map((r,j)=>`<circle cx="120" cy="${100+j*150}" r="12" fill="#b3243b"/>`+card(170,50+j*150,530,110,'#f6f1e4')).join(''),vb=>R.map((r,j)=>lbx(vb,[60,100+j*150],r[0],'sm')+lbx(vb,[435,85+j*150],r[1],'yr')+lbx(vb,[435,125+j*150],r[2],'sm')).join(''));return}
 const v=WFULL,L=i===1?SPRING18:i===2?[...FRONT15.slice(0,5),[3.1,50.3],[3.35,50.1],[3.45,49.85],[3.70,49.60],[4.05,49.40],[4.55,49.30],[4.95,49.30],[5.33,49.30],...FRONT15.slice(22)]:ARMIST;
 const a=area([...L,[7.6,47.55],[8.2,48.9],[6.4,49.45],[6.1,50.15],[6.05,50.75],[5.85,51.15],[5.0,51.45],[4.4,51.38],[3.4,51.33],[2.75,51.13]],'fill-de');let o=front(L,'de'),lab=M.mk('paris','Paris','l','cap');
 if(i===1){o+=go(G.m,['amiens',[2.85,49.85]],'',true,'a');lab+=M.mk('amiens','Amiens','l','war')}
 if(i===2){o+=front(HIND,'de old')+go(G.m,[[3.0,49.95],[3.45,50.05]],'',true,'a');lab+=M.mk('stquentin','St Quentin','r')}
 if(i===5){o+=front(SPRING18,'de old');lab+=M.mk('compiegneA','Compiègne','r','war')+M.lab(v,[5.6,50.25],'the line on<br>11 November','tag sm two')}
 G.map(v,WFBASE()+a,B14+o,lab);
});
}

/* ---------- slide 36: why the Central Powers lost: the scales ---------- */
{
const fig=$('#d36'),cap=$('#cap36'),chips=$('#chips36'),W=720,H=520;
const R=[
 {k:'a',lab:'The Schlieffen Plan fails',side:'c',h:'The Schlieffen Plan fails',p:'Germany planned to beat France in six weeks and then turn on Russia. When the plan failed at the Marne, Germany had to fight on two fronts for four years.',w:'Germany lost the quick victory it needed.'},
 {k:'b',lab:'Allied sea power',side:'a',h:'Allied sea power',p:'The Royal Navy’s blockade brought food shortages and crippled Germany’s economy, while the Allies’ armies were kept fully supplied by sea.',w:'Germany was slowly strangled.'},
 {k:'c',lab:'The U-boat blunder',side:'c',h:'The submarine campaign',p:'Unrestricted submarine warfare first nearly starved Britain, then failed against the convoys, and brought the United States into the war.',w:'A great blunder: it added America to Germany’s enemies.'},
 {k:'d',lab:'America enters',side:'a',h:'The United States',p:'America brought money, food, ships, arms and fresh soldiers, and lifted Allied morale at the crucial moment in 1918.',w:'The turning point of the war.'},
 {k:'e',lab:'Better Allied leaders',side:'a',h:'Allied leadership',p:'Lloyd George in Britain brought in convoys and a Ministry of National Service; Clemenceau led France and Wilson the United States; from 1918 Foch commanded all the Allied armies.',w:'The Allies were better led and, at last, united.'},
 {k:'f',lab:'Weak allies of Germany',side:'c',h:'Germany’s weak allies',p:'Austria-Hungary, Bulgaria and Turkey kept needing German help, so Germany fought many battles alone and spread its forces thin.',w:'Germany carried its allies as well as itself.'}];
chips.innerHTML=R.map((r,i)=>`<button type="button" class="${r.side==='a'?'g':'c'}" aria-pressed="false" data-i="${i}">${r.lab}</button>`).join('');
const pan=(x,cls)=>`<g class="pan ${cls}" style="transition:transform .8s cubic-bezier(.4,1.4,.5,1)"><path d="M${x},140V250" stroke="${INK}" stroke-width="3"/><path d="M${x-110},250Q${x},320 ${x+110},250Z" fill="#c9b98a" stroke="${INK}" stroke-width="3"/><g class="toks"></g></g>`;
const svg=paper(W,H)+`<path d="M360,140V470M280,470H440" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`+`<g class="beam" style="transform-box:view-box;transform-origin:360px 140px"><path d="M150,140H570" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></g>`+pan(150,'pa')+pan(570,'pc')+`<circle cx="360" cy="140" r="14" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
const vb=scene(fig,W,H,svg);fig.classList.add('dg');
$('.ov',fig).innerHTML=lbx(vb,[150,360],'the Allies','yr red')+lbx(vb,[570,360],'the Central Powers','yr')+lbx(vb,[360,500],'add the reasons','sm mute');
const on=new Set();
function upd(){
 const a=1+[...on].filter(i=>R[i].side==='a').length,c=4-[...on].filter(i=>R[i].side==='c').length,ang=Math.max(-14,Math.min(14,(c-a)*4.5));
 $('.beam',fig).style.transform=`rotate(${ang}deg)`;
 const dy=Math.sin(ang*Math.PI/180)*210;
 $('.pa',fig).style.transform=`translateY(${f1(-dy)}px)`;$('.pc',fig).style.transform=`translateY(${f1(dy)}px)`;
 const tok=(x,n,c)=>Array.from({length:n},(_,j)=>`<rect class="tok" x="${x-75+j*38}" y="${226-(j%2)*4}" width="32" height="26" rx="5" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('');
 $('.pa .toks',fig).innerHTML=tok(150,a,'#d0705e');$('.pc .toks',fig).innerHTML=tok(570,c,'#69768a');
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;
 if(on.has(i)){on.delete(i);b.setAttribute('aria-pressed','false')}else{on.add(i);b.setAttribute('aria-pressed','true')}
 upd();const r=R[i];say(cap,{h:r.h,p:r.p,w:r.w,wl:r.side==='a'?'Weight for the Allies:':'Weight off Germany’s side:'});
 if(on.size===6)say(cap,{h:'All six reasons',p:'A failed plan, sea power, a blunder that brought in America, American resources, better leadership and weak allies: together they tipped the scales against the Central Powers.',w:'No single reason explains the defeat.',wl:'In the end:'});});
upd();
$('#s36 .figt').textContent='Weighing the two sides';
say(cap,{h:'Weighing the two sides',p:'In 1914 Germany’s army made the Central Powers look the stronger side. Tap each reason to add it to the scales: green ones add strength to the Allies, red ones take it from Germany’s side.'});
}

/* ---------- slide 37: new nations and fallen empires ---------- */
{
const m=$('#m37'),cap=$('#cap37'),v=vE(24,50.2,1100,940);
const NEW='#c75b5b',NEW2='#d98a7e',OTH='#e8d9b5';
const EMP={ru:'#b9a0c9',de:'#8b93a3',ah:'#e2c25c',ot:'#e0a46c'};
const P=[
 {lab:'Romanovs',x:36,y:56.5,h:'The Romanovs of Russia',p:'Nicholas II gave up the throne in March 1917, and in 1918 he and his family were killed by the Bolsheviks. Finland, Estonia, Latvia, Lithuania and much of Poland broke away.',w:'In place of the Tsar’s empire came Soviet Russia.'},
 {lab:'Hohenzollerns',x:11.5,y:51.5,h:'The Hohenzollerns of Germany',p:'Kaiser William II abdicated in November 1918 and went into exile in the Netherlands. Germany became a republic and lost Alsace-Lorraine to France, and lands in the east to a restored Poland.',w:'A beaten, resentful republic replaced the Empire.'},
 {lab:'Habsburgs',x:16.5,y:47.3,h:'The Habsburgs of Austria-Hungary',p:'The last emperor, Charles, gave up power in November 1918. His empire broke into Austria, Hungary, Czechoslovakia and parts of Poland, Romania, Italy and Yugoslavia.',w:'The ‘prison of nations’ was replaced by nation states.'},
 {lab:'Ottomans',x:33,y:39.4,h:'The Ottomans of Turkey',p:'The Ottoman Empire lost its Arab lands to British and French rule. The sultanate was abolished in 1922, and in 1923 Turkey became a republic.',w:'More than six centuries of Ottoman rule ended.'}];
let mode='14';
function draw(){
 const u=mode==='14'?S14.map(k=>M.rg(k,EMP[k]||'#efe8d8')).join(''):S23.map(k=>M.rg(k,['pl','cs','yu','lt2','lv','ee','fi'].includes(k)?NEW:['at','hu'].includes(k)?NEW2:OTH)).join('')+M.rg('al',mode==='23'?'#9fb4dc':'#efe8d8');
 M.build(m,v,u,mode==='14'?B14:B23);
 const lab=mode==='14'?'':[['Poland',[20,52.2]],['Czecho-<br>slovakia',[17.5,49.4]],['Yugoslavia',[19.6,44.1]],['Finland',[26,61.2]],['Estonia',[25.8,58.7]],['Latvia',[25.4,56.85]],['Lithuania',[23.9,55.2]],['Austria',[14.5,47.5]],['Hungary',[19.2,47.0]]].map(([t,p])=>M.lab(v,p,t,'tag sm two')).join('');
 $('.ov',m).innerHTML=lab;M.place($('.ov',m),v);
 if(mode==='14')taps(m,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),v,p=>say(cap,p));
}
opts($('#v37'),x=>{mode=x;draw();$('#s37 .figt').textContent=x==='14'?'1914: four empires ruled eastern and central Europe':'1923: new nations on the map';
 say(cap,x==='14'?{h:'Europe in 1914',p:'Four great empires ruled most of eastern and central Europe. Tap each one to see what became of it.'}:{h:'Europe in 1923',p:'Poland was restored; Czechoslovakia, Yugoslavia, Finland, Estonia, Latvia and Lithuania were new; Austria and Hungary became small separate states; Alsace-Lorraine returned to France.',w:'Nationalism, a cause of the war, triumphed in the peace.'})});
draw();$('#s37 .figt').textContent='1914: four empires ruled eastern and central Europe';
say(cap,{h:'Europe in 1914',p:'Four great empires ruled most of eastern and central Europe. Tap each one to see what became of it, then switch to 1923.'});
}

/* ---------- slide 38: five treaties and the League ---------- */
{
const fig=$('#d38'),cap=$('#cap38'),W=720,H=600;
const T=[
 {lab:'Versailles',x:150,y:105,h:'The Treaty of Versailles, with Germany',p:'Signed on 28 June 1919 in the Hall of Mirrors, where the German Empire had been proclaimed in 1871. Germany lost land and its colonies, had to disarm, accept the blame for the war and pay reparations.',w:'The harshest treaty, and the one most resented.'},
 {lab:'Saint-Germain',x:570,y:105,h:'The Treaty of Saint-Germain, with Austria',p:'Signed in September 1919. Austria became a small republic and was forbidden to unite with Germany.',w:'The Habsburg empire was dissolved into nation states.'},
 {lab:'Neuilly',x:110,y:315,h:'The Treaty of Neuilly, with Bulgaria',p:'Signed in November 1919. Bulgaria lost Western Thrace, and with it its coast on the Aegean.',w:'Bulgaria, like Germany, wanted the treaty undone.'},
 {lab:'Trianon',x:610,y:315,h:'The Treaty of Trianon, with Hungary',p:'Signed in June 1920. Hungary lost about two thirds of its land to its neighbours, and millions of Hungarians found themselves outside it.',w:'Hungarians called it a national tragedy.'},
 {lab:'Sèvres',x:360,y:465,h:'The Treaty of Sèvres, with Turkey',p:'Signed in August 1920. It divided the Ottoman lands, but Turkish nationalists under Mustafa Kemal fought it, and it was replaced by the Treaty of Lausanne in 1923.',w:'The only treaty the defeated side overturned.'},
 {lab:'The League',x:360,y:300,cls:'big',h:'The League of Nations',p:'The Covenant of the League was written into each of the five treaties. The League, with its home in Geneva, was to be a league of all nations, great and small, to keep the peace and promote cooperation. The United States, whose president Wilson had proposed it, never joined.',w:'The first world body for peace, forerunner of the United Nations.'}];
let svg=paper(W,H)+T.slice(0,5).map(t=>`<path d="M360,300L${t.x},${t.y}" stroke="#b9ae98" stroke-width="4"/>`).join('')+`<circle cx="360" cy="300" r="100" fill="#dfe6f4" stroke="${INK}" stroke-width="3"/>`+T.slice(0,5).map(t=>sheet(t.x,t.y,1,true)).join('');
const vb=scene(fig,W,H,svg);fig.classList.add('dg');
taps(fig,T.map(t=>({...t,y:t.lab==='The League'?t.y:t.y+64})),vb,p=>say(cap,p));
$('#s38 .figt').textContent='Five peace treaties, each with the League of Nations written in';
say(cap,{h:'The peace treaties',p:'The defeated powers each signed a separate treaty near Paris in 1919 and 1920. Tap a treaty, or the League in the middle.'});
}

/* ---------- slide 39: women, money and society ---------- */
{
const sl=$('#s39'),G=stage(39);
const steps=[
 {lab:'War work',ft:'Women at work in the war',h:'Women replace men',p:'With millions of men at the front, women worked in munitions factories, offices, transport and farms, and nursed the wounded.',w:'Their work strengthened their claim to equal rights.'},
 {lab:'The vote',ft:'Votes for women after the war',h:'The vote',p:'Russia gave women the vote in 1917; Britain gave it to women over 30 in 1918 and to all women in 1928; Germany and Poland in 1918; the United States and Czechoslovakia in 1920. Hungary followed too.',w:'The war speeded up the political emancipation of women.'},
 {lab:'The cost',ft:'$338 billion',h:'The money',p:'The war is estimated to have cost $338 billion, draining the treasuries of the warring nations, while homes, factories, farms and whole towns lay in ruins.',w:'Europe’s economy was devastated.'},
 {lab:'Debts',ft:'Europe in debt to the United States',h:'The debtors',p:'To pay for the war, the Allies borrowed heavily, above all from the United States. By the end of the war Europe was in debt to America, and America had become the world’s great industrial power.',w:'Europe’s long lead in industry was over.'},
 {lab:'‘Re-’',ft:'The words of the post-war years',h:'Rebuilding',p:'The war broke up a world economy that had taken decades to build. The words of the post-war years began with ‘re-’: reconstruction, recovery, the restoration of the gold standard.',w:'Rebuilding would take years, and would not last.'},
 {lab:'New industry',ft:'Factories outside Europe',h:'New industries',p:'Wartime demand, and the end of imports from Europe, encouraged businessmen in India, Japan and Latin America to build their own industries.',w:'Industry began to spread beyond Europe and North America.'},
 {lab:'Society',ft:'A society shaken',h:'Social change',p:'The war changed families and workplaces. It left severe economic hardship, millions of people displaced from their homes, and a mood of disillusion and demoralisation.',w:'The shock would be felt for a generation.'},
 {lab:'Despair',ft:'Art and literature of despair',h:'Faith in progress shaken',p:'Old beliefs in the blessings of science and the perfectibility of humanity gave way to insecurity and despair. Franz Kafka’s novels The Trial (1925) and The Castle (1926) show people trapped in threats they can neither understand nor escape, and the Dada artists saw life as absurd.',w:'The war made people ask how barbarous humans could become.'}];
chain(sl,steps,i=>{
 const W=720,H=480;let s=paper(W,H),lab;
 if(i===0){s+=card(20,20,680,440,'#f6f1e4')+[0,1,2].map(j=>man(140+j*220,380,1.6,{coat:['#8a7d4f','#3b4a5c','#f6f1e4'][j],robe:true,hat:'scarf',hatc:['#c9a24a','#7a3a2a','#fff'][j]})).join('')+`<rect x="70" y="390" width="140" height="40" fill="#5b616b"/>`+`<path d="M560,200H600M580,180V220" stroke="#b3243b" stroke-width="10"/>`;lab=vb=>lbx(vb,[140,70],'munitions','yr')+lbx(vb,[360,70],'offices and transport','yr')+lbx(vb,[580,70],'nursing','yr')}
 if(i===1){const T=[['1917','Russia'],['1918','Britain (over 30),<br>Germany, Poland'],['1920','United States,<br>Czechoslovakia'],['1928','Britain (all women)']];
  s+=`<path d="M60,240H660" stroke="${INK}" stroke-width="5"/>`+T.map((t,j)=>`<circle cx="${100+j*175}" cy="240" r="14" fill="#b3243b"/>`).join('');lab=vb=>T.map((t,j)=>lbx(vb,[100+j*175,190],t[0],'yr')+lbx(vb,[100+j*175,310],t[1],'sm')).join('')+lbx(vb,[360,80],'women win the vote','yr red')}
 if(i===2){s+=card(20,20,680,440,'#f6f1e4')+Array.from({length:9},(_,j)=>`<ellipse cx="360" cy="${380-j*22}" rx="90" ry="18" fill="${GOLD}" stroke="#8a6512" stroke-width="3"/>`).join('');lab=vb=>lbx(vb,[360,90],'$338 billion','big')}
 if(i===3){s+=[['Britain',130],['France',250],['Italy',370]].map(([t,y])=>card(20,y-45,220,90,'#f6f1e4')).join('')+card(480,150,220,200,'#e3eedd')+[130,250,370].map(y=>arr(`M250,${y}Q380,${y} 470,250`,'#b3243b',4,'ahr')).join('');lab=vb=>[['Britain',130],['France',250],['Italy',370]].map(([t,y])=>lbx(vb,[130,y],t)).join('')+lbx(vb,[590,250],'the United<br>States','yr grn')+lbx(vb,[360,40],'war debts','yr red')}
 if(i===4){s+=card(20,20,680,440,'#f6f1e4');lab=vb=>lbx(vb,[360,90],'RE-CONSTRUCTION','yr red')+lbx(vb,[360,190],'RE-COVERY','yr red')+lbx(vb,[360,290],'RE-STORATION of the gold standard','yr red')+lbx(vb,[360,400],'the words of the post-war years','sm')}
 if(i===5){s+=[0,1,2].map(j=>card(20+j*230,60,220,360,'#f6f1e4')+`<g transform="translate(${130+j*230},330)"><rect x="-60" y="-80" width="120" height="80" fill="#a8743f" stroke="${INK}" stroke-width="3"/><path d="M-60,-80L-30,-110V-80L0,-110V-80L30,-110V-80" fill="#a8743f" stroke="${INK}" stroke-width="3"/><rect x="30" y="-150" width="18" height="70" fill="#5b616b"/></g>`).join('');lab=vb=>lbx(vb,[130,110],'India','yr')+lbx(vb,[360,110],'Japan','yr')+lbx(vb,[590,110],'Latin America','yr')}
 if(i===6){s+=card(20,20,680,440,'#f6f1e4')+[0,1,2,3].map(j=>man(150+j*140,380,1.3,{coat:['#6b4a2e','#3b4a5c','#4a5a3a','#7a3a2a'][j],hat:j%2?'cap':'scarf',hatc:'#5b4a3a',flip:j%2===1})).join('');lab=vb=>lbx(vb,[360,80],'hardship, displacement, disillusion','yr')}
 if(i===7){s+=card(20,20,330,440,'#f6f1e4')+card(370,20,330,440,'#f6f1e4')+`<rect x="110" y="110" width="150" height="210" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><rect x="130" y="130" width="110" height="170" fill="none" stroke="#8a7f6a" stroke-width="2"/>`+
   `<g transform="translate(535,230)"><rect x="-80" y="-90" width="70" height="70" fill="#b3243b" transform="rotate(12)"/><circle cx="30" cy="-30" r="44" fill="#2f4f93"/><path d="M-90,60L80,10" stroke="${INK}" stroke-width="8"/><rect x="-20" y="40" width="60" height="60" fill="${GOLD}" transform="rotate(-20)"/></g>`;lab=vb=>lbx(vb,[185,215],'The Trial<br>The Castle','yr')+lbx(vb,[185,400],'Franz Kafka','sm')+lbx(vb,[535,400],'Dada: life as absurd','sm')}
 G.dia(W,H,s,lab);
});
}

/* ---------- slide 40: democracy, revolution and dictatorship ---------- */
{
const sl=$('#s40'),G=stage(40);
const v=vE(15,50,1500,1060);
const DEM='#7fb38f',DIC='#5a5560',SOV='#c0503c';
const DIC38=['su','it2','de2','pt','es','pl','lt2','lv','ee','at','hu','yu','ro2','bg2','gr2','alb','tur'];
const OUT=['eg','lby','naf','sah','irn','kw','arab','hejaz','frm','pal','jor','irq','cy','mt'];
const steps=[
 {lab:'1919',ft:'1919: revolutions inspired by Russia',h:'The Russian example',p:'The Bolshevik revolution inspired risings elsewhere: the Spartacists in Berlin in January 1919, a soviet republic in Munich in April, and a communist government in Hungary from March to August 1919. All were put down.',w:'Fear of communism pushed many people towards the Right: Europe was split between Left and Right.'},
 {lab:'1921',ft:'About 1921: parliaments across Europe',h:'The hope of democracy',p:'With the emperors gone, Germany, Austria, Poland, Czechoslovakia, the Baltic states and others set up parliamentary governments. Liberal democracy seemed to have won.',w:'In the colonies too, people such as the Indians demanded the democracy the war had been fought for.'},
 {lab:'Why',ft:'Why the new democracies failed',h:'From despair to dictators',p:'Many new democratic governments could not solve the problems of the post-war years: debts, inflation, unemployment and quarrels between nationalities. In despair, people turned to strong men. Fascism, Nazism and Bolshevism had different names but shared authoritarian rule, extreme nationalism and hatred of democracy.',w:'The war’s hopes for democracy proved fragile.'},
 {lab:'Fascism',ft:'Ex-soldiers and fascism',h:'Out of the trenches',p:'The war had weakened faith in liberal democracy and in parliaments. Young men who had grown up in combat, drawn to violence and longing for the excitement of battle, became ready followers of fascism. Mussolini and Hitler had both been soldiers in the war.',w:'Mussolini took power in Italy in 1922, and Hitler in Germany in 1933.'},
 {lab:'1930s',ft:'By the late 1930s: dictatorships across much of Europe',h:'Democracy in retreat',p:'Governments of one man or one party took power in Italy (1922), Poland, Portugal and Lithuania (1926), Yugoslavia (1929), Germany (1933), Austria, Estonia, Latvia and Bulgaria (1933 to 1934), Greece (1936) and Romania (1938), and in Spain after a civil war that ended in 1939. Russia was a one-party state from the start.',w:'Of the new states of central and eastern Europe, only Czechoslovakia and Finland were still democracies in 1938.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===2){const H=480;G.dia(W,H,paper(W,H)+[['debts and inflation',90],['unemployment',190],['quarrels of nationalities',290]].map(([t,y])=>card(20,y-40,300,80,'#f6f1e4')).join('')+arr('M330,190H420','#b3243b',8,'ahr')+card(440,60,260,360,'#e3e1e6')+man(570,370,2.2,{coat:'#2b2b30',hat:'cap',hatc:'#2b2b30',arms:'one'}),vb=>
  [['debts and inflation',90],['unemployment',190],['quarrels of nationalities',290]].map(([t,y])=>lbx(vb,[170,y],t)).join('')+lbx(vb,[170,390],'weak new democracies','sm red')+lbx(vb,[570,100],'the strong man','yr'));return}
 if(i===3){const H=480;G.dia(W,H,paper(W,H)+card(20,20,330,440,'#f6f1e4')+card(370,20,330,440,'#f6f1e4')+man(185,400,2.4,{coat:'#1d1d22',hat:''})+man(535,400,2.4,{coat:'#6b5a3a',mo:'#2a2a2a',hair:'#3a2a1a'}),vb=>
  lbx(vb,[185,60],'Mussolini','yr')+lbx(vb,[535,60],'Hitler','yr')+lbx(vb,[360,440],'both soldiers in the First World War','sm'));return}
 const k=i===4?2:i;
 const u=S23.map(c=>M.rg(c,k===0?(c==='su'?SOV:'#efe8d8'):k===1?(c==='su'?SOV:OUT.includes(c)?'#efe8d8':DEM):(c==='su'?SOV:DIC38.includes(c)?DIC:OUT.includes(c)?'#efe8d8':DEM))).join('');
 G.map(v,u,B23,(k===0?M.mk('berlin','Berlin, Jan 1919','r','war')+M.mk('munich','Munich, Apr 1919','l','war')+M.mk('budapest','Budapest, Mar 1919','r','war'):'')+M.lab(v,[38,56],'Soviet Russia','tag')+(k===2?M.lab(v,[2.3,46.7],'France','tag sm')+M.lab(v,[-2,53.2],'Britain','tag sm')+M.lab(v,[15.6,49.6],'Czecho-<br>slovakia','tag sm two'):''));
});
}

/* ---------- slide 41: the legacy ---------- */
{
const sl=$('#s41'),G=stage(41);
const steps=[
 {lab:'The dead',ft:'The human cost',h:'Death on a new scale',p:'About 10 million soldiers were killed and another 20 million wounded. Because it was a total war, countless civilians died too, of violence, hunger and disease.',w:'Every town and village had its memorial and its missing.'},
 {lab:'Another war',ft:'The road to the Second World War',h:'Another world war',p:'The war did not end militarism or nationalism; it made national hatreds worse. Germany wanted revenge, Italy felt cheated, and the peace treaties bred the anger and resentment that led to the Second World War in 1939.',w:'‘The war to end all wars’ did not.'}];
chain(sl,steps,i=>{
 const W=720,H=480;let s=paper(W,H),lab;
 if(i===0){s+=card(20,20,680,440,'#f6f1e4')+dots(80,120,10,'#7a2a18',10,62,22)+dots(80,260,20,'#d98c6a',10,62,22);lab=vb=>lbx(vb,[360,70],'soldiers killed: about 10 million','yr red')+lbx(vb,[360,220],'wounded: 20 million','yr')+lbx(vb,[360,420],'one dot = 1 million','sm mute')}
 else{s+=[['1914–18',100],['1919: the treaties',260],['resentment',420],['1939',580]].map(([t,x],j)=>`<circle cx="${x}" cy="240" r="68" fill="${j===3?'#7a2a18':'#e7dfcc'}" stroke="${INK}" stroke-width="3"/>`).join('')+[160,320,480].map(x=>arr(`M${x+4},240H${x+30}`,'#b3243b',6,'ahr')).join('');lab=vb=>[['1914–18',100],['the treaties',260],['resentment',420],['1939',580]].map(([t,x],j)=>lbx(vb,[x,240],t,j===3?'wh':'sm')).join('')+lbx(vb,[360,400],'another world war','yr red')}
 G.dia(W,H,s,lab);
});
}

/* ---------- the recall cards and the deck ---------- */
Story.start({slug:'the-first-world-war',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['Why is nationalism called a double-edged weapon?','It united peoples into nation states such as Germany and Italy, but it set nations against each other, as France against Germany, and threatened to tear apart empires of many nations such as Russia and Austria-Hungary.'],
 ['Name some of the nations inside the Russian Empire, and what they resented.','Poles, Finns, Lithuanians, Latvians, Estonians and Ukrainians, among others. They resented Russification, the forcing of the Russian language and ways on them.'],
 ['Why did Bismarck build a system of alliances after 1871?','To keep France isolated and friendless, so that it could not take revenge for the loss of Alsace-Lorraine, and to stop a war between Russia and Austria-Hungary.'],
 ['How did France break out of its isolation?','When the Reinsurance Treaty lapsed in 1890, France allied with Russia (1894); then it settled its colonial quarrels with Britain in the Entente Cordiale (1904).'],
 ['What did Britain and France agree in the Entente Cordiale of 1904?','They settled their colonial quarrels: France accepted Britain’s position in Egypt, and Britain France’s special place in Morocco.'],
 ['Which two armed camps divided Europe by 1907?','The Triple Alliance of Germany, Austria-Hungary and Italy, and the Triple Entente of Britain, France and Russia.'],
 ['What did Austria-Hungary do in 1908, and why did it matter?','It annexed Bosnia and Herzegovina. Serbia became bitterly hostile, and Russia, forced to back down, began to rearm.'],
 ['What happened in the Agadir Crisis of 1911?','Germany sent the gunboat Panther to Agadir; Britain backed France; Germany accepted a French protectorate over Morocco for a strip of the French Congo.'],
 ['Why did the First Balkan War leave Serbia angry with Austria?','Austria had Albania made independent, so Serbia could not reach the sea.'],
 ['Who was killed at Sarajevo on 28 June 1914, and by whom?','Archduke Francis Ferdinand and his wife Sophie, by Gavrilo Princip, a young Bosnian Serb armed by the Black Hand.'],
 ['What was Germany’s ‘blank cheque’?','Its promise to support Austria-Hungary whatever it did against Serbia.'],
 ['Why did Britain declare war on 4 August 1914?','Germany invaded Belgium, whose neutrality Britain had guaranteed in 1839.'],
 ['What was the Schlieffen Plan, and where did it fail?','To beat France in six weeks by marching through Belgium, then turn on Russia. It failed at the Battle of the Marne in September 1914.'],
 ['What was the Gallipoli Campaign of 1915?','An Allied attempt to open the Dardanelles to Russia; the troops could not get off the beaches and were withdrawn by January 1916.'],
 ['Why did Germany attack Verdun in 1916?','To ‘bleed France white’ by attacking a place the French would never give up.'],
 ['What was the result of the Battle of Jutland (1916)?','Britain lost more ships and men, but kept control of the North Sea, and the blockade went on.'],
 ['What is meant by ‘total war’?','A war that mobilises a whole nation’s people, economy and science, with no limits on weapons, places or targets, so that civilians are drawn in.'],
 ['Give two reasons why the United States entered the war in April 1917.','Germany’s unrestricted submarine warfare and the Zimmermann Telegram; also the balance of power and its ties with Britain.'],
 ['What did Russia lose by the Treaty of Brest-Litovsk (1918)?','Poland, the Baltic provinces, Finland and Ukraine: about a third of its people and farmland, half its industry and nine tenths of its coal mines.'],
 ['When and where was the armistice signed?','On 11 November 1918, in a railway carriage in the forest of Compiègne.'],
 ['Which four empires fell as a result of the war?','The Russian (Romanov), German (Hohenzollern), Austro-Hungarian (Habsburg) and Ottoman empires.'],
 ['Name the five peace treaties of 1919 and 1920.','Versailles (Germany), Saint-Germain (Austria), Neuilly (Bulgaria), Trianon (Hungary) and Sèvres (Turkey); each contained the Covenant of the League of Nations.'],
 ['Give two legacies of the war.','For example: about 10 million soldiers dead; a cost of $338 billion; art of despair such as Kafka’s and Dada; the rise of fascism; the resentment that led to the Second World War.']]});
}
