/* The League of Nations: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: D.e, Europe and West Asia in a Lambert conformal conic projection, with the states of the
   1920s built from today's units (A = region shapes, G = each state or group as a list of them, H = hand-drawn regions),
   and D.w, the world in Miller, with today's countries (cs), rivers and hand-drawn regions (H: Manchukuo, the Chaco). */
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
    svg.setAttribute('viewBox',vb.join(' '));svg.style.setProperty('--rw',f1(vb[2]/180));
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
   world(vb,fill,over,lab,mid=''){m.hidden=false;if(d)d.hidden=true;WM.build(m,vb,fill,over,mid);$('.ov',m).innerHTML=lab;WM.place($('.ov',m),vb);routes(m,[0],[0]);return vb},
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
  build(fig,vb,fill,over='',mid=''){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.classList.add('world');fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
    svg.setAttribute('viewBox',vb.join(' '));svg.style.setProperty('--rw',f1(vb[2]/180));
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker><clipPath id="cn${fig.id}"><path d="${W.cs.China}"/></clipPath></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/>`+Object.entries(W.cs).map(([k,d])=>`<path class="wc" data-c="${k}" d="${d}" style="fill:${fill(k)||'var(--land)'}"/>`).join('')+
     mid.replace(/url\(#CN\)/g,`url(#cn${fig.id})`)+`<path class="wriv" d="${W.rivers}"/>`+over;
    return svg;
  },
  /* a hand-drawn region (Manchukuo is clipped to China) */
  h:(k,fill,cls='')=>`<path class="hreg ${cls}" d="${W.H[k]}" style="fill:${fill}"${k==='manchukuo'?' clip-path="url(#CN)"':''}/>`,
  /* a route between world points that draws itself */
  go:(fig,pts,cls='',head=true)=>`<path class="route ${cls}" data-s="0" pathLength="1" d="${route(pts.map(WM.pt))}"${head?` style="${arrow(fig)}"`:''}/>`,
  pt:c=>typeof c==='string'?W.C[c]:llW(...c),
  mk:(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" data-p="${WM.pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='tag')=>`<span class="lb ${cls}" style="${at(vb,WM.pt(c))}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
const vW=(lon0,lon1,top,bot)=>{const [x0,y0]=llW(lon0,top),[x1,y1]=llW(lon1,bot);return [x0,y0,f1(x1-x0),f1(y1-y0)]};

/* Europe in the 1920s: every state pale, with the ones a slide is about in colour (o = {group: colour}; the Saar takes Germany's colour unless given its own) */
const PALE='#ece3cf',PALE2='#e2d8c0',LBLUE='#2e6da4',LB2='#8fb3d9',HOT='#c0503c',HOT2='#e6a594',GOLDF='#e2b648',GREY='#8b93a3',GREEN='#7fb08a',PURP='#a98fc4';
const S23=['pl','de2','lt2','memel','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','irn','kw','arab','hejaz','frm','pal','jor','irq','dod','saar'];
const EU=(o={},base=PALE)=>S23.map(k=>M.rg(k,o[k]||(k==='saar'&&o.de2?o.de2:k==='memel'&&o.lt2?o.lt2:base))).join('')+Object.keys(o).filter(k=>!S23.includes(k)&&o[k]).map(k=>M.rg(k,o[k])).join('');
const B23=M.bl('b23'),B36=M.bl('b36');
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
/* ---------- drawn things of the League's own ---------- */
/* a classical hall with columns, centred on x, its steps at y */
const hall=(x,y,s=1,c='#f1ebdd')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,-150L0,-196 110,-150Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-104" y="-150" width="208" height="16" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+
 [-84,-50,-16,18,52,86].map(a=>`<rect x="${a-8}" y="-134" width="16" height="112" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')+`<rect x="-114" y="-22" width="228" height="12" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-124" y="-10" width="248" height="10" fill="${c}" stroke="${INK}" stroke-width="2.5"/></g>`;
/* balance scales, foot at (x, y); t tilts the beam in degrees (positive: the right pan goes down) */
const scales=(x,y,s=1,t=0,l='',r='')=>{const a=t*Math.PI/180,dx=Math.cos(a)*110,dy=Math.sin(a)*110;
 const pan=(px,py,c)=>`<path d="M${px},${py}L${f1(px-34)},${f1(py+70)}M${px},${py}L${f1(px+34)},${f1(py+70)}" stroke="${INK}" stroke-width="2"/><path d="M${f1(px-46)},${f1(py+70)}H${f1(px+46)}Q${f1(px+40)},${f1(py+92)} ${px},${f1(py+94)}Q${f1(px-40)},${f1(py+92)} ${f1(px-46)},${f1(py+70)}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
 return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-46,0H46L26,-16H-26Z" fill="#8a6a3a" stroke="${INK}" stroke-width="2.5"/><path d="M0,-16V-200" stroke="${INK}" stroke-width="8"/><path d="M0,-16V-200" stroke="#b08a4a" stroke-width="4"/>`+
 `<path d="M${f1(-dx)},${f1(-200-dy)}L${f1(dx)},${f1(-200+dy)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${f1(-dx)},${f1(-200-dy)}L${f1(dx)},${f1(-200+dy)}" stroke="#b08a4a" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-200" r="9" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`+
 pan(+f1(-dx),+f1(-200-dy),l||'#e6dcc4')+pan(+f1(dx),+f1(-200+dy),r||'#e6dcc4')+`</g>`};
const panXY=(x,y,s,t,side)=>{const a=t*Math.PI/180,dx=Math.cos(a)*110,dy=Math.sin(a)*110;return side<0?[x-dx*s,y+(-200-dy+80)*s]:[x+dx*s,y+(-200+dy+80)*s]};
/* an open book at (x, y) */
const book=(x,y,s=1,c='#7a2a18')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-50Q-40,-64 -84,-54V40Q-40,30 0,44Q40,30 84,40V-54Q40,-64 0,-50Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M0,-44Q-36,-58 -76,-48V32Q-36,22 0,36Q36,22 76,32V-48Q36,-58 0,-44Z" fill="#fbf6e8" stroke="${INK}" stroke-width="2"/><path d="M0,-44V36" stroke="${INK}" stroke-width="2"/>`+
 [-30,-14,2,18].map(v=>`<path d="M-64,${v}Q-36,${v-8} -10,${v-2}M10,${v-2}Q36,${v-8} 64,${v}" fill="none" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')+`</g>`;
/* a ballot box with a paper going in */
const ballot=(x,y,s=1,c='#2e6da4')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-26" y="-74" width="36" height="46" fill="#fbf6e8" stroke="${INK}" stroke-width="2.5" transform="rotate(-8)"/><rect x="-56" y="-44" width="112" height="84" rx="6" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="-34" y="-46" width="68" height="8" fill="${INK}"/></g>`;
/* a round table seen from above with a seat of colour cs[i] for each member around it */
const seatXY=(x,y,r,n,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [+f1(x+Math.cos(a)*(r+30)),+f1(y+Math.sin(a)*(r+30))]};
const table=(x,y,r,cs)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#a8845a" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r-12}" fill="#b8956a"/>`+
 cs.map((c,i)=>{const [sx,sy]=seatXY(x,y,r,cs.length,i);return `<circle class="seat" data-i="${i}" cx="${sx}" cy="${sy}" r="22" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`}).join('');
/* a League armband: a white band edged in League blue */
const armband=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-60,-24Q0,-36 60,-24V24Q0,12 -60,24Z" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M-60,-24Q0,-36 60,-24" fill="none" stroke="#2e6da4" stroke-width="6"/><path d="M-60,24Q0,12 60,24" fill="none" stroke="#2e6da4" stroke-width="6"/></g>`;
/* an oil barrel, its foot at (x, y) */
const barrel=(x,y,s=1,c='#3a3f48')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-30" y="-80" width="60" height="80" rx="8" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-30,-54H30M-30,-26H30" stroke="#6b717c" stroke-width="4"/><ellipse cx="0" cy="-80" rx="30" ry="7" fill="#555b66" stroke="${INK}" stroke-width="2.5"/></g>`;
/* a factory with a smoking chimney, or closed (dead) */
const factory=(x,y,s=1,dead=false)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0V-60L-50,-80V-60L-20,-80V-60L10,-80V-60H40V-130H60V0Z" fill="${dead?'#9a9488':'#b5654a'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${dead?'':`<path d="M50,-136Q64,-160 48,-180Q36,-200 54,-222" fill="none" stroke="#8a8f96" stroke-width="10" stroke-linecap="round" opacity=".7"/>`}${[-62,-32,-2].map(a=>`<rect x="${a}" y="-40" width="16" height="16" fill="${dead?'#6b665c':'#f2d27a'}" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
/* a timeline axis from year a to b across x0..x1 at height y, with ticks every step years */
const axis=(a,b,x0,x1,y,step=5)=>{let o=`<path d="M${x0},${y}H${x1}" stroke="${INK}" stroke-width="3"/>`;for(let t=a;t<=b;t+=step){const x=x0+(x1-x0)*(t-a)/(b-a);o+=`<path d="M${f1(x)},${y-8}V${y+8}" stroke="${INK}" stroke-width="2.5"/>`}return o};
const yx=(t,a,b,x0,x1)=>+f1(x0+(x1-x0)*(t-a)/(b-a));

const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- slides 1 to 10: the idea, the plans and the Covenant ---------- */
const DW=720;
const flagJP=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-45" y="-30" width="90" height="60" fill="#fbf7ee" stroke="${INK}" stroke-width="2.5"/><circle r="17" fill="#b3243b"/></g>`;
const flagIT=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-45" y="-30" width="30" height="60" fill="#2f7a45"/><rect x="-15" y="-30" width="30" height="60" fill="#fbf7ee"/><rect x="15" y="-30" width="30" height="60" fill="#b3243b"/><rect x="-45" y="-30" width="90" height="60" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`;
const box=(x,y,w,h,t,f='#f6f1e4')=>card(x-w/2,y-h/2,w,h,f);
const redX=(x,y,r=40)=>cross(x,y,r,10);

/* ---------- slide 1: the League's life ---------- */
{
const sl=$('#s1'),G=stage(1);
const Y=[1920,1925,1931,1935,1939,1946];
const steps=[
 {lab:'1920',ft:'10 January 1920: the League is born',h:'A new kind of body',p:'The Covenant came into force with the Treaty of Versailles. The League settled in Geneva, in neutral Switzerland, and its first Assembly met there in November 1920.',w:'For the first time, states had a permanent body whose main purpose was to keep the peace.'},
 {lab:'1920s',ft:'The 1920s: quarrels settled',h:'A good first decade',p:'The League settled border quarrels over the Åland Islands, Upper Silesia, Albania and Mosul, and stopped a war between Greece and Bulgaria in 1925. Germany joined in 1926.',w:'Where no great power was the aggressor, the League worked.'},
 {lab:'1931',ft:'1931: Japan seizes Manchuria',h:'The first great test',p:'Japan, a permanent member of the Council, seized Manchuria from China. The League condemned it, and Japan walked out.',w:'Nobody would act against a great power.'},
 {lab:'1935',ft:'1935: Italy invades Abyssinia',h:'Sanctions that failed',p:'Italy invaded Abyssinia, a fellow member. The League imposed sanctions, but not on oil, and dropped them in 1936.',w:'Small states lost faith in the League; the dictators learned that aggression paid.'},
 {lab:'1939',ft:'1939: war again',h:'Silent in the storm',p:'The League was not even consulted over Germany’s demands on Czechoslovakia and Poland. War came in September 1939, and the League did not meet after December.',w:'It had failed in its main purpose: to prevent another world war.'},
 {lab:'1946',ft:'April 1946: the United Nations takes over',h:'Dissolved',p:'After 26 years the League was wound up, and the United Nations, set up in 1945, took over its buildings and much of its work.',w:'The League failed, but it was the first try, and the UN was built on what it learned.'}];
chain(sl,steps,i=>{
 const H=470,x0=70,x1=650;
 let s=paper(DW,H)+axis(1920,1946,x0,x1,96,2)+Y.map((y,j)=>`<circle cx="${yx(y,1920,1946,x0,x1)}" cy="96" r="${j===i?17:10}" fill="${j===i?'#b0381f':j<i?LBLUE:'#fbf7ee'}" stroke="${INK}" stroke-width="3"/>`).join('');
 let lab=vb=>Y.map((y,j)=>lbx(vb,[yx(y,1920,1946,x0,x1),j%2?150:44],steps[j].lab,'yr'+(j===i?' red':''))).join('');
 const L2=[];const add=(x,y,t,c='')=>L2.push([x,y,t,c]);
 s+=card(40,180,640,270,'#f6f1e4');
 if(i===0){s+=hall(360,430,1);add(360,205,'Geneva','yr')}
 if(i===1){s+=scales(360,430,1,0);add(250,362,'Åland, Silesia','sm');add(470,362,'Greece and Bulgaria','sm')}
 if(i===2){s+=flagJP(190,310,1.3)+arr('M270,310H430','#b0381f',7,'ahr')+box(560,310,180,90)+``;add(560,310,'Manchuria');add(190,380,'Japan','sm')}
 if(i===3){s+=flagIT(190,310,1.3)+arr('M270,310H430','#b0381f',7,'ahr')+box(560,310,180,90);add(560,310,'Abyssinia');add(190,380,'Italy','sm')}
 if(i===4){s+=hall(360,430,1,'#d9d2c3')+redX(360,340,70);add(360,205,'no meetings after December 1939','sm')}
 if(i===5){s+=hall(220,420,.8,'#d9d2c3')+arr('M330,330H410','#2e6da4',7)+hall(520,420,.8,'#dce8f5');add(220,212,'League','yr');add(520,212,'United Nations','yr')}
 const lab2=vb=>lab(vb)+L2.map(([x,y,t,c])=>lbx(vb,[x,y],t,c)).join('');
 G.dia(DW,H,s,lab2);
});
}

/* ---------- slide 2: Kant's league of peace ---------- */
{
const sl=$('#s2'),G=stage(2);
const steps=[
 {lab:'1795',ft:'1795: Kant writes Perpetual Peace',h:'A philosopher’s plan',p:'Immanuel Kant, the German philosopher, wrote Perpetual Peace in 1795, while the wars of the French Revolution were raging.',w:'Peace, he argued, could be planned and built, not just hoped for.'},
 {lab:'The idea',ft:'Kant’s idea: free states join a league of peace',h:'A league of peace',p:'Kant’s league would be a union of free, self-governing states that agreed to settle their quarrels by law instead of war.',w:'This is the root of the League of Nations: states keeping the peace together.'},
 {lab:'1918',ft:'January 1918: the fourteenth of Wilson’s Fourteen Points',h:'Wilson’s fourteenth point',p:'The last of President Wilson’s Fourteen Points called for ‘a general association of nations’ to guarantee the independence of great and small states alike.',w:'An old dream became a war aim of the United States.'}];
chain(sl,steps,i=>{
 const H=440;let s=paper(DW,H),L=[];
 if(i===0){s+=card(20,20,680,400)+man(210,380,2.4,{coat:'#4a3a5a',hair:'#eeeeee'})+book(500,250,1.6);L=[[210,60,'Kant','yr'],[500,90,'Perpetual Peace','yr']]}
 if(i===1){const cs=['#8fb3d9','#a3d3a3','#e8c46a','#d9a0a0','#c9b0e0','#9fd3d0'];s+=card(20,20,680,400)+table(360,210,90,cs);L=[[360,395,'a league of peace','yr']]}
 if(i===2){s+=card(20,20,680,400)+man(150,380,2.2,{coat:'#2a2a2e',specs:true})+Array.from({length:14},(_,j)=>`<rect x="${300+(j%2)*190}" y="${50+Math.floor(j/2)*48}" width="170" height="36" rx="6" fill="${j===13?'#2e6da4':'#e7dfcc'}" stroke="${INK}" stroke-width="2"/>`).join('');
  L=[[150,60,'Wilson','yr']].concat(Array.from({length:14},(_,j)=>[385+(j%2)*190,68+Math.floor(j/2)*48,j===13?'14: a league':String(j+1),j===13?'wh2':'sm']))}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c)).join(''));
});
}

/* ---------- slide 3: the Concert of Europe ---------- */
{
const sl=$('#s3'),G=stage(3);
const v=vE(15,51,1380,1000);
const CAP={london:['London','Britain'],vienna:['Vienna','Austria'],berlin:['Berlin','Prussia'],stpetersburg:['St Petersburg','Russia'],paris:['Paris','France'],turin:['Turin','Sardinia'],constantinople:['Constantinople','Ottoman Empire']};
const steps=[
 {lab:'1815',ft:'1814–1815: the Congress of Vienna',h:'After Napoleon',p:'When Napoleon was beaten, the victors met at Vienna to redraw the map of Europe. Britain, Austria, Prussia and Russia, the four great allies, led the Congress.',w:'Peace was to be settled by the great powers, together.'},
 {lab:'Concert',ft:'From 1815: the Concert of Europe',h:'A concert of the powers',p:'The four allies agreed to meet again whenever peace was in danger. Their meetings, joined later by France, came to be called the Concert of Europe.',w:'It was the first attempt at deciding crises together, but only the great powers had a say.'},
 {lab:'1853–56',ft:'1853–1856: the Crimean War',h:'The Concert breaks down',p:'Russia went to war with the Ottoman Empire, and Britain, France and Sardinia joined the Turks. The fighting centred on the siege of Sevastopol, in the Crimea.',w:'The great powers themselves were at war.'},
 {lab:'1856',ft:'1856: the Congress of Paris',h:'Peace made in congress',p:'Seven powers met at Paris to end the war, and pledged together to keep the Ottoman Empire whole and to preserve the peace.',w:'A war ended with a joint pledge: another step towards deciding things together.'}];
chain(sl,steps,i=>{
 let o='',lab='';const mk=(k,a='r',cls='')=>M.mk(k,CAP[k][0],a,cls);
 const four=['london','vienna','berlin','stpetersburg'];
 if(i===0){o=four.filter(k=>k!=='vienna').map(k=>go(G.m,[k,'vienna'])).join('');lab=mk('vienna','b','cap')+mk('london','l')+mk('berlin','t')+mk('stpetersburg','l')}
 if(i===1){o=[['london','vienna'],['vienna','berlin'],['berlin','stpetersburg'],['stpetersburg','vienna'],['london','berlin'],['london','stpetersburg']].map(([a,b])=>ally(a,b,'b',.08)).join('');lab=four.map((k,j)=>mk(k,['l','b','t','l'][j],'cap')).join('')+M.lab(v,[2.4,47.2],'France joins in 1818','tag sm')}
 if(i===2){o=go(G.m,['london',[-6,48],[-9,40],[-6,36.5],[12,37],[25,36],'constantinople','sevastopol'],'',true)+go(G.m,['paris',[4.5,45.5],[6.5,43],[15,38.5],[25,36.5],'constantinople'],'',false);lab=M.mk('sevastopol','Sevastopol','b','agg')+mk('london','l')+mk('paris','l')+mk('constantinople','b')+mk('stpetersburg','l')+mk('turin','b')+M.lab(v,[33.5,47],'Crimea','tag sm')}
 if(i===3){o=['london','vienna','berlin','stpetersburg','turin','constantinople'].map(k=>go(G.m,[k,'paris'])).join('');lab=Object.keys(CAP).map(k=>mk(k,{paris:'b',london:'l',turin:'b',constantinople:'b',stpetersburg:'l',berlin:'t',vienna:'r'}[k],k==='paris'?'cap':'')).join('')}
 G.map(v,'',o,lab);
});
}

/* ---------- slide 4: the Red Cross ---------- */
{
const sl=$('#s4'),G=stage(4);
const v=vE(9.2,45.9,300,190);
const RC=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-50" y="-50" width="100" height="100" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M-12,-38H12V-12H38V12H12V38H-12V12H-38V-12H-12Z" fill="#c8102e"/></g>`;
const steps=[
 {lab:'1859',ft:'24 June 1859: the Battle of Solferino',h:'Left to die',p:'Henry Dunant, a Swiss businessman, came upon the battlefield of Solferino in northern Italy, where France and Sardinia had beaten Austria. Thousands of wounded lay without care, and he organised local people to help them.',w:'What he saw made him ask how the wounded of every war could be cared for.'},
 {lab:'1862',ft:'1862: A Memory of Solferino',h:'Two proposals',p:'In his book A Memory of Solferino, Dunant proposed relief societies in every country, ready to care for the wounded in war, and a treaty by which states would respect them.',w:'One idea led to the Red Cross, the other to the Geneva Convention.'},
 {lab:'1863',ft:'1863: the International Committee of the Red Cross, Geneva',h:'The Red Cross',p:'Dunant and four other citizens of Geneva formed a committee in 1863, the start of the International Committee of the Red Cross.',w:'Geneva became the home of international humanitarian work.'},
 {lab:'1864',ft:'1864: the first Geneva Convention',h:'A treaty for the wounded',p:'Twelve states signed the first Geneva Convention in August 1864. The wounded, and the doctors and nurses who cared for them under the red cross, were to be treated as neutral.',w:'For the first time, states bound themselves by treaty to limit the cruelty of war.'},
 {lab:'1901',ft:'1901: the first Nobel Peace Prize',h:'A prize for Dunant',p:'The first Nobel Peace Prize was shared by Henry Dunant and Frédéric Passy, a founder of the Inter-Parliamentary Union.',w:'The humanitarian movement and the peace movement were honoured together.'},
 {lab:'Later',ft:'Later Geneva Conventions: who is protected',h:'Protection grows',p:'Later conventions extended the rules to the sick and wounded at sea, to prisoners of war and, after the Second World War, to civilians.',w:'The law of war grew out of Dunant’s idea.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(v,'',go(G.m,['solferino',[8.6,45.8],'geneva'],'',true),M.mk('solferino','Solferino','b','agg')+M.mk('geneva','Geneva','l','lon')+M.mk('venice','Venice','r')+M.lab(v,[12.0,46.8],'Austria','tag sm')+M.lab(v,[8.5,44.6],'Sardinia','tag sm'));return}
 if(i===2){G.map(v,'','',M.mk('geneva','Geneva','b','lon big')+M.lab(v,[7.6,46.65],'Switzerland','tag')+M.lab(v,[5.4,45.4],'France','tag sm'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===1){s+=book(200,230,1.6)+box(520,150,260,90)+box(520,310,260,90);L=[[200,90,'A Memory of Solferino','yr'],[520,150,'relief societies'],[520,310,'a treaty to protect them']]}
 if(i===3){s+=RC(130,200,.8)+man(300,380,2,{coat:'#6c7f9a',sash:'#fbf7ee'})+man(420,380,2,{coat:'#fbf7ee',sash:'#c8102e'})+`<rect x="480" y="340" width="200" height="30" rx="10" fill="#7d6a52" stroke="${INK}" stroke-width="2.5"/>`+`<g transform="translate(670,338) rotate(-90)">${man(0,0,1.2,{coat:'#6b6a4a'})}</g>`;L=[[130,310,'neutral','yr'],[580,395,'the wounded','sm'],[400,60,'12 states sign','yr']]}
 if(i===4){s+=man(240,380,2.2,{coat:'#2a2a2e',beard:'#d8d8d8'})+man(480,380,2.2,{coat:'#2a2a2e',beard:'#888'})+`<circle cx="360" cy="120" r="44" fill="${GOLD}" stroke="#8a6512" stroke-width="4"/>`;L=[[240,410,'Dunant','sm'],[480,410,'Passy','sm'],[360,120,'1901','yr']]}
 if(i===5){[['the wounded',150],['the shipwrecked',290],['prisoners of war',430],['civilians',570]].forEach(([t,x],j)=>{s+=man(x,300,1.5,{coat:['#6c7f9a','#2f4f93','#8a7d4f','#c9a24a'][j]})+RC(x,100,.45);L.push([x,j%2?390:345,t,'sm'])})}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 5: the IPU and The Hague ---------- */
{
const sl=$('#s5'),G=stage(5);
const v=vE(3.2,50.3,340,250);
const steps=[
 {lab:'1889',ft:'1889: the Inter-Parliamentary Union, Paris',h:'Parliaments meet',p:'William Randal Cremer, a British MP, and Frédéric Passy, a French one, brought members of parliaments together in Paris in 1889 to found the Inter-Parliamentary Union.',w:'Its yearly conferences pressed governments to settle disputes by arbitration.'},
 {lab:'1899',ft:'1899: the first Hague Conference',h:'Rules for war, and a court',p:'Called by the Russian tsar, Nicholas II, the conference at The Hague agreed rules on the conduct of war and set up the Permanent Court of Arbitration.',w:'States now had a standing place to take their disputes.'},
 {lab:'Arbitration',ft:'How arbitration works',h:'Judges instead of guns',p:'Two states in a dispute agree to let independent judges decide it, and promise to accept their award.',w:'It works only if both sides agree to go, and to obey.'},
 {lab:'1907',ft:'1907: the second Hague Conference',h:'More rules',p:'A second conference added more rules of war, on land and at sea. But no state would agree to limit its arms.',w:'Disarmament, the hardest problem, was left unsolved.'},
 {lab:'1914',ft:'1914–1918: the rules broken',h:'War breaks the rules',p:'In the First World War the Hague rules were broken again and again: poison gas, attacks on neutral Belgium and on merchant ships.',w:'Rules alone, with no one to enforce them, could not stop war.'},
 {lab:'Beyond',ft:'The League’s step beyond',h:'Something new',p:'The League would go further than all of these: permanent institutions, a system of law, and collective security, with all members bound to act against an aggressor.',w:'Its precedents had shown both the hope and the limits.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(v,'','',M.mk('paris','Paris','b','lon big')+M.mk('london','London','l')+M.mk('thehague','The Hague','r'));return}
 if(i===1||i===3){G.map(v,'','',M.mk('thehague','The Hague','r','lon big')+M.mk('paris','Paris','b')+M.mk('london','London','l')+M.mk('brussels','Brussels','r'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===2){s+=man(130,380,2,{coat:'#3d5a96',hat:'top'})+man(590,380,2,{coat:'#8a3a3a',hat:'top'})+hall(360,300,.8)+arr('M190,250Q260,200 290,200','#2e6da4',5)+arr('M530,250Q460,200 430,200','#2e6da4',5)+box(360,370,220,60);L=[[130,60,'state A','yr'],[590,60,'state B','yr'],[360,70,'judges','yr'],[360,370,'the award, obeyed']]}
 if(i===4){s+=mask(180,220,1.6)+ship(500,250,1.2,'cargo')+`<path d="M420,300L600,300" stroke="#8fb3cc" stroke-width="40"/>`+redX(500,200,50);L=[[180,370,'poison gas','sm'],[500,370,'ships sunk','sm']]}
 if(i===5){s+=hall(360,330,.9,'#dce8f5')+[['law',150],['institutions',360],['collective security',570]].map(([t,x])=>box(x,380,190,50)).join('');L=[[150,380,'law','sm w22'],[360,380,'institutions','sm w22'],[570,380,'collective security','sm w22'],[360,60,'the League','yr']]}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 6: the call for a League ---------- */
{
const sl=$('#s6'),G=stage(6);
const v=vW(-90,22,60,33);
const steps=[
 {lab:'1914',ft:'1914: ‘a League of Nations’, London',h:'A name for the idea',p:'Goldsworthy Lowes Dickinson, a Cambridge scholar, gave the idea its name in 1914 and drew up a scheme with the Bryce Group of liberals in London.',w:'The plans of the war years began here.'},
 {lab:'1915',ft:'June 1915: the League to Enforce Peace, Philadelphia',h:'Americans join in',p:'In the United States, the League to Enforce Peace was founded at Philadelphia in June 1915, with former President William Taft at its head.',w:'The idea now had powerful friends in America.'},
 {lab:'April 1915',ft:'April 1915: women meet at The Hague',h:'Women against the war',p:'More than a thousand women from both sides of the war met at The Hague in April 1915. From their congress came the Women’s International League for Peace and Freedom.',w:'Ordinary citizens demanded a way to end wars, not only to win them.'},
 {lab:'The aim',ft:'What they all asked for',h:'A neutral body',p:'Liberals, socialists such as the Fabians, feminists and peace societies all wanted a neutral body that could mediate between states before they went to war.',w:'Public opinion, not only governments, pushed for the League.'}];
chain(sl,steps,i=>{
 if(i<3){const k=['london','philadelphia','thehague'][i],t=['London','Philadelphia','The Hague'][i];
  G.world(v,c=>c==='United Kingdom'&&i===0||c==='United States of America'&&i===1||c==='Netherlands'&&i===2?LB2:'','',WM.mk(k,t,i===1?'b':i===2?'l':'r','lon big')+WM.lab(v,[-40,40],'Atlantic Ocean','sea'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 const G4=[['liberals',150,'#3d5a96'],['socialists',290,'#b3243b'],['feminists',430,'#8a5aa8'],['peace societies',570,'#2f7a45']];
 G4.forEach(([t,x,c],j)=>{s+=man(x,250,1.4,{coat:c})+arr(`M${x},270Q${x},310 ${360+(x-360)*.4},330`,'#2e6da4',4);L.push([x,j%2?80:50,t,'sm'])});
 s+=box(360,370,300,60,'#dce8f5');L.push([360,370,'a neutral mediating body']);
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 7: plans for a League ---------- */
{
const sl=$('#s7'),G=stage(7);
const steps=[
 {lab:'Statesmen',ft:'During the war: the statesmen agree',h:'Leaders take up the idea',p:'Lloyd George made a League one of Britain’s war aims; Balfour wanted a sanction that would stop the hardiest aggressor; Léon Bourgeois of France proposed a council and an international army.',w:'The idea moved from campaigners to governments.'},
 {lab:'1916',ft:'1916: Lord Robert Cecil’s memorandum',h:'Sanctions, even blockade',p:'Cecil asked the British cabinet for a way to settle disputes without war, backed by sanctions such as blockade against any country that refused.',w:'Pressure, not only persuasion, would make states keep the peace.'},
 {lab:'Jan 1918',ft:'8 January 1918: Wilson’s Fourteen Points',h:'An American war aim',p:'President Woodrow Wilson set out his peace terms to Congress. The fourteenth point was a general association of nations to guarantee great and small states alike.',w:'With American power behind it, the League became likely.'},
 {lab:'Nov 1918',ft:'November 1918: causes of the war, and the cures',h:'Never again',p:'When the war ended, people asked what had caused it, and looked for a cure for each cause.',w:'The League was designed as the answer to the causes of the First World War.'},
 {lab:'Dec 1918',ft:'December 1918: Smuts’s practical suggestion',h:'A council and mandates',p:'Jan Smuts of South Africa proposed a council of the great powers to lead the League, and mandates for the lands taken in the war.',w:'Both ideas went into the Covenant.'}];
chain(sl,steps,i=>{
 const H=460;let s=paper(DW,H),L=[];
 if(i===0){s+=card(20,20,680,420);[['Lloyd George',150,{coat:'#2a2a2e',mo:'#dddddd',hair:'#dddddd'}],['Balfour',360,{coat:'#3a3a40'}],['Bourgeois',570,{coat:'#3a3a40',beard:'#cccccc'}]].forEach(([t,x,o])=>{s+=man(x,330,1.8,o);L.push([x,370,t,'sm'])});L.push([570,410,'an international army','sm red']);L.push([360,60,'a League as a war aim','yr'])}
 if(i===1){s+=card(20,20,680,420)+sheet(200,230,2)+ship(500,280,1.2,'old','#5b616b')+ship(560,180,.8,'cargo','#8a7d4f')+arr('M430,170L470,170','#b0381f',5,'ahr');L=[[200,370,'Cecil’s memorandum','sm'],[520,380,'blockade','sm red']]}
 if(i===2){s+=card(20,20,680,420)+man(140,380,2.1,{coat:'#2a2a2e',specs:true})+Array.from({length:14},(_,j)=>`<rect x="${290+(j%2)*200}" y="${50+Math.floor(j/2)*52}" width="180" height="40" rx="6" fill="${j===13?'#2e6da4':'#e7dfcc'}" stroke="${INK}" stroke-width="2"/>`).join('');L=[[140,60,'Wilson','yr']].concat(Array.from({length:14},(_,j)=>[380+(j%2)*200,70+Math.floor(j/2)*52,j===13?'a league':String(j+1),j===13?'wh2 sm':'sm']))}
 if(i===3){const P=[['arms race','disarmament'],['secret diplomacy','open diplomacy'],['alliances','co-operation'],['right to make war','limits and penalties']];s+=P.map((_,j)=>card(20,20+j*108,300,90,'#f3dcd6')+card(400,20+j*108,300,90,'#dce8f5')+arr(`M330,${65+j*108}H385`,'#2e6da4',5)).join('');P.forEach(([a,b],j)=>{L.push([170,65+j*108,a]);L.push([550,65+j*108,b])})}
 if(i===4){s+=card(20,20,680,420)+man(130,380,2,{coat:'#5d6352',beard:'#bba070'})+table(430,190,70,['#d9a0a0','#8fb3d9','#a3d3a3','#e8c46a','#c9b0e0'])+box(430,380,300,60,'#dce8f5');L=[[130,60,'Smuts','yr'],[430,60,'a council of great powers','sm'],[430,380,'mandates for conquered lands','sm']]}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 8: the Covenant ---------- */
{
const sl=$('#s8'),G=stage(8);
const vP=vE(2.5,48.9,90,70),vG=vE(3.5,49,520,380);
const steps=[
 {lab:'Jan 1919',ft:'January 1919: the Peace Conference opens in Paris',h:'A commission for the Covenant',p:'The conference made the League its first task. A commission chaired by Wilson, with Cecil, Smuts and Bourgeois among its members, wrote the Covenant.',w:'The League was built into the peace from the start.'},
 {lab:'28 Apr',ft:'28 April 1919: the Covenant adopted',h:'Agreed by all',p:'After weeks of bargaining and compromise, the whole conference adopted the final text without a vote against.',w:'The world had a constitution for keeping the peace.'},
 {lab:'28 June',ft:'28 June 1919: the Treaty of Versailles signed',h:'Part I of the treaty',p:'The Covenant, 26 articles long, was Part I of the Treaty of Versailles and of the other peace treaties. Forty-four states signed it.',w:'Tying the League to the treaties meant it would have to defend them.'},
 {lab:'10 Jan 1920',ft:'10 January 1920: the Covenant in force',h:'The League begins',p:'The Covenant came into force on the same day as the Treaty of Versailles. The League’s first office was in London.',w:'The League now existed in law.'},
 {lab:'Nov 1920',ft:'November 1920: from London to Geneva',h:'Home in Geneva',p:'The League moved to Geneva, in neutral Switzerland, and its first Assembly met there on 15 November 1920.',w:'Geneva became the meeting place of the world.'},
 {lab:'1936',ft:'1920 to 1936: the Palais Wilson; from 1936, the Palais des Nations',h:'A palace for the League',p:'The League first worked in a lakeside hotel renamed the Palais Wilson. In 1936 it moved into the new Palais des Nations.',w:'The building still serves the United Nations.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vP,'','',M.mk('paris','Paris','r','lon big')+M.mk('versailles','Versailles','l'));return}
 if(i===4){G.map(vG,'',go(G.m,['london',[3,48.5],'geneva']),M.mk('london','London','l')+M.mk('geneva','Geneva','r','lon big')+M.mk('paris','Paris','l'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===1){[['Wilson',140,{coat:'#2a2a2e',specs:true}],['Cecil',270,{coat:'#3a3a40'}],['Smuts',400,{coat:'#5d6352',beard:'#bba070'}],['Bourgeois',530,{coat:'#3a3a40',beard:'#cccccc'}]].forEach(([t,x,o])=>{s+=man(x,330,1.5,o);L.push([x,365,t,'sm'])});s+=sheet(640,200,1.2,true)+tick(640,300,1.6);L.push([360,60,'the commission','yr'])}
 if(i===2){s+=`<rect x="200" y="60" width="320" height="320" rx="10" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/><rect x="220" y="80" width="280" height="90" rx="6" fill="#2e6da4" stroke="${INK}" stroke-width="2"/>`+[200,240,280,320].map(y=>`<path d="M240,${y}H480" stroke="#8a7f6a" stroke-width="5" stroke-linecap="round"/>`).join('');L=[[360,40,'Treaty of Versailles','yr'],[360,112,'Part I: the Covenant','wh2'],[360,145,'26 articles','wh2 sm'],[360,410,'signed by 44 states','sm']]}
 if(i===3){s+=hall(360,380,1.1,'#dce8f5');L=[[360,60,'10 January 1920','yr']]}
 if(i===5){s+=hall(200,380,.85)+arr('M320,300H400','#2e6da4',6)+hall(530,380,.95,'#dce8f5');L=[[200,90,'Palais Wilson','yr'],[530,80,'Palais des Nations','yr'],[200,410,'1920–1936','sm'],[530,410,'from 1936','sm']]}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 9: the aims and Articles 8, 10 and 16 ---------- */
{
const sl=$('#s9'),G=stage(9);
const steps=[
 {lab:'Aims',ft:'The two aims of the League',h:'Co-operation and peace',p:'The preamble set two aims: co-operation between nations, and peace and security, by promises not to go to war, open dealings, international law and respect for treaties.',w:'Peace would rest on rules everyone had agreed to.'},
 {lab:'Art. 8',ft:'Article 8: fewer arms',h:'Disarmament',p:'Members agreed that peace needed national armaments cut to the lowest point consistent with their safety.',w:'The arms race had helped to cause the war; cutting arms would remove a cause.'},
 {lab:'Art. 10',ft:'Article 10: every member guaranteed',h:'All guard each',p:'Every member promised to respect and preserve the borders and independence of all the others against attack. The Council would advise how.',w:'This was collective security: one for all, all for one.'},
 {lab:'Art. 16',ft:'Article 16: sanctions against an aggressor',h:'Cut off',p:'A member that went to war against the Covenant was at war with all the others. They would cut all trade and money and all contact with it.',w:'Economic sanctions were the League’s first weapon.'},
 {lab:'Forces',ft:'Article 16: and if sanctions fail, force',h:'Armed force, if each agrees',p:'The Council could recommend what forces members should send to protect the Covenant. But each government decided for itself.',w:'The League had no army of its own: here lay its great weakness.'}];
chain(sl,steps,i=>{
 const H=460;let s=paper(DW,H),L=[];
 if(i===0){s+=card(20,20,330,420,'#dce8f5')+card(370,20,330,420,'#f6f1e4');L=[[185,70,'co-operation','yr'],[535,70,'peace and security','yr']];['no resort to war','open relations','international law','treaties kept'].forEach((t,j)=>{s+=box(535,150+j*72,280,58);L.push([535,150+j*72,t,'sm'])});s+=dots(110,160,12,'#2e6da4',4,50,14);L.push([185,390,'economic and social problems','sm w30'])}
 if(i===1){s+=card(20,20,680,420)+mgun(150,240,1.3)+mgun(250,330,1.1)+mgun(260,170,1)+arr('M340,260H410','#2e6da4',7)+mgun(530,280,1);L=[[200,70,'before','yr'],[530,70,'after','yr'],[360,410,'to the lowest point consistent with safety','sm']]}
 if(i===2){const cs=['#8fb3d9','#a3d3a3','#e8c46a','#d9a0a0','#c9b0e0','#9fd3d0','#e6c19a','#b8c9a0'];s+=card(20,20,680,420)+cs.map((c,j)=>{const a=j*Math.PI/4,x=360+Math.cos(a)*170,y=230+Math.sin(a)*150;return arr(`M${f1(x)},${f1(y)}L${f1(360+Math.cos(a)*70)},${f1(230+Math.sin(a)*62)}`,'#2e6da4',4)+`<circle cx="${f1(x)}" cy="${f1(y)}" r="30" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`}).join('')+`<circle cx="360" cy="230" r="52" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/>`;L=[[360,230,'any member','sm']]}
 if(i===3){s+=card(20,20,680,420)+`<circle cx="360" cy="230" r="74" fill="#c0503c" stroke="${INK}" stroke-width="3"/>`+[0,1,2,3,4,5].map(j=>{const a=j*Math.PI/3,x=360+Math.cos(a)*200,y=230+Math.sin(a)*160;return `<circle cx="${f1(x)}" cy="${f1(y)}" r="30" fill="#8fb3d9" stroke="${INK}" stroke-width="2.5"/>`+cross(f1((x+360)/2),f1((y+230)/2),14,6)}).join('');L=[[360,230,'aggressor','wh2 sm'],[360,415,'no trade, no money, no contact','sm']]}
 if(i===4){s+=card(20,20,680,420)+[150,290,430,570].map((x,j)=>man(x,330,1.5,{coat:'#6b6a4a',hat:'brodie'})+(j%2?redX(x,230,26):tick(x,230,1.6))).join('');L=[[360,70,'each government decides','yr'],[360,400,'no army of the League’s own','sm red']]}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slide 10: America stays out ---------- */
{
const sl=$('#s10'),G=stage(10);
const steps=[
 {lab:'1919',ft:'1919: Wilson signs and campaigns',h:'Wilson’s League',p:'Wilson signed the Treaty of Versailles, with the Covenant in it, and toured the country to win support. In October 1919 he suffered a stroke.',w:'The League’s chief champion could no longer lead the fight for it.'},
 {lab:'Article X',ft:'The Senate’s fear: Article X',h:'Whose wars?',p:'Senator Henry Cabot Lodge and the isolationists feared that Article X would oblige the United States to go to war to defend other members, without Congress deciding.',w:'They saw the League as a threat to America’s right to decide for itself.'},
 {lab:'Nov 1919',ft:'19 November 1919: the Senate votes the treaty down',h:'Rejected',p:'A treaty needs two-thirds of the Senate. Wilson would not accept Lodge’s reservations, and the treaty failed with and without them.',w:'The United States would not ratify the treaty or join the League.'},
 {lab:'Mar 1920',ft:'19 March 1920: the last vote',h:'Seven votes short',p:'In a final vote, 49 senators voted for the treaty with reservations and 35 against: seven short of a two-thirds majority.',w:'The United States never joined the League.'},
 {lab:'After',ft:'A League without America',h:'What was lost',p:'The richest and strongest power in the world stayed outside. Any sanctions the League imposed could be undone by trade with the United States.',w:'The League would always depend on Britain and France.'}];
chain(sl,steps,i=>{
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=man(200,380,2.4,{coat:'#2a2a2e',specs:true})+sheet(500,230,2.1,true);L=[[200,60,'Wilson','yr'],[500,60,'the treaty','yr']]}
 if(i===1){s+=man(170,380,2.4,{coat:'#3a3a40',beard:'#cccccc'})+box(480,230,330,160,'#f3dcd6');L=[[170,60,'Lodge','yr'],[480,190,'Article X','yr'],[480,250,'war without Congress?','sm']]}
 if(i===2||i===3){const yes=i===2?39:49,no=i===2?55:35,n=yes+no,need=Math.ceil(n*2/3);s+=dots(80,110,yes,'#2e6da4',14,40,14)+dots(80,110+Math.ceil(yes/14)*40+20,no,'#c0503c',14,40,14);L=[[360,50,i===2?'with reservations: 39 for, 55 against':'49 for, 35 against: two-thirds needed '+need,'sm']]}
 if(i===4){s+=hall(250,380,1,'#dce8f5')+man(560,380,2.2,{coat:'#2a2a2e',hat:'top'})+redX(560,230,60);L=[[250,70,'the League','yr'],[560,70,'the United States','yr']]}
 G.dia(DW,H,s,vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join(''));
});
}

/* ---------- slides 11 to 16: how the League worked ---------- */
const labs=L=>vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join('');

/* ---------- slide 11: the parts of the League ---------- */
{
const fig=$('#d11'),cap=$('#cap11'),H=560;
$('#s11 .figt').textContent='The parts of the League';
const B=[['asm',30,30,320,150,'#dce8f5'],['cou',370,30,320,150,'#dce8f5'],['sec',190,215,340,120,'#f6f1e4'],['court',30,370,210,160,'#efe6d2'],['ilo',255,370,210,160,'#efe6d2'],['oth',480,370,210,160,'#efe6d2']];
let s=paper(DW,H)+B.map(([k,x,y,w,h,f])=>`<g data-k="${k}">${card(x,y,w,h,f)}</g>`).join('')+
 arr('M350,105H362','#2e6da4',4)+arr('M190,182L250,212','#5b5346',3,'ahk')+arr('M530,182L470,212','#5b5346',3,'ahk')+arr('M360,338V362','#5b5346',3,'ahk');
const vb=scene(fig,DW,H,s);
const P=[
 {k:'asm',x:190,y:78,lab:'Assembly',sub:'all members',h:'The Assembly',p:'Every member state sent up to three representatives and had one vote. It met once a year in Geneva, admitted new members, elected the Council’s non-permanent members and the judges, and controlled the budget.',w:'The world’s first parliament of states, great and small.'},
 {k:'cou',x:530,y:78,lab:'Council',sub:'great powers',h:'The Council',p:'A smaller body of permanent great-power members and members elected by the Assembly. It met at least three times a year and dealt with crises.',w:'The Council was where the great powers had to act.'},
 {k:'sec',x:360,y:252,lab:'Secretariat',sub:'civil servants',h:'The Secretariat',p:'Experts from many countries under a Secretary-General prepared the meetings, wrote the reports and registered treaties.',w:'The backbone of the League: the first international civil service.'},
 {k:'court',x:135,y:420,lab:'World Court',sub:'The Hague',h:'The Permanent Court of International Justice',p:'Its judges, at The Hague, decided disputes that states brought to it and gave opinions when asked.',w:'Law instead of war, for those willing to use it.'},
 {k:'ilo',x:360,y:420,lab:'ILO',sub:'labour',h:'The International Labour Organisation',p:'An organisation of its own, linked to the League, for fair and humane working conditions, with workers and employers beside governments.',w:'It still exists, as part of the United Nations.'},
 {k:'oth',x:585,y:420,lab:'Commissions',sub:'health, refugees…',h:'Commissions and committees',p:'Bodies for health, refugees, slavery, mandates, disarmament and much more.',w:'Much of the League’s lasting work was done here.'}];
$('.ov',fig).innerHTML=P.map(p=>lbx(vb,[p.x,p.y+52],p.sub,'sm')).join('');
taps(fig,P,vb,p=>{focus(fig,p.k);say(cap,p)});
}

/* ---------- slide 12: the Council by year ---------- */
{
const fig=$('#d12'),cap=$('#cap12'),ft=$('#s12 .figt'),H=520;
const Y={
 1920:{perm:['Britain','France','Italy','Japan'],el:4,ft:'1920: four permanent and four elected members',h:'Eight seats',p:'Four permanent members, Britain, France, Italy and Japan, and four elected by the Assembly: Belgium, Brazil, Greece and Spain.',w:'Every decision needed all of them to agree.'},
 1922:{perm:['Britain','France','Italy','Japan'],el:6,ft:'1922: six elected members',h:'More room for small states',p:'The Assembly added two elected seats, so that more of the smaller states could take a turn on the Council.',w:'Small states wanted a bigger voice.'},
 1926:{perm:['Britain','France','Italy','Japan','Germany'],el:9,ft:'1926: Germany takes a permanent seat',h:'Germany joins',p:'Germany joined the League with a permanent seat, and the elected seats rose to nine. Brazil, refused a permanent seat of its own, left the League.',w:'The defeated enemy of 1918 was now one of the League’s leaders.'},
 1936:{perm:['Britain','France','Italy','Soviet Union'],el:11,ft:'1936: the Soviet Union in place of Germany and Japan',h:'Great powers come and go',p:'Germany and Japan had left. The Soviet Union joined in 1934 with a permanent seat, and the elected seats rose to eleven in 1936.',w:'The Council was bigger, but the great powers that mattered most were outside it.'}};
const draw=y=>{const o=Y[y],n=o.perm.length+o.el,cs=o.perm.map(()=>LBLUE).concat(Array(o.el).fill('#c9bfa8'));
 const s=paper(DW,H)+table(360,210,110,cs);
 const vb=scene(fig,DW,H,s);
 $('.ov',fig).innerHTML=o.perm.map((t,j)=>{const [x,yy]=seatXY(360,210,110,n,j);return lbx(vb,[x,yy],String(j+1),'wh2 sm')}).join('')+
  lbx(vb,[360,210],`${o.perm.length} + ${o.el}`,'yr wh2')+lbx(vb,[360,410],'permanent: '+o.perm.map((t,j)=>(j+1)+' '+t).join(', '),'sm blue')+lbx(vb,[360,450],o.el+' elected by the Assembly','sm mute')+lbx(vb,[360,490],'each member can block a decision','sm red');
 ft.textContent=o.ft;say(cap,o)};
opts($('#v12'),draw);draw(1920);
}

/* ---------- slide 13: the Secretariat, the Court and the ILO ---------- */
{
const fig=$('#d13'),cap=$('#cap13'),ft=$('#s13 .figt'),H=500;
const V={
 sec:{ft:'The Secretariat in Geneva',h:'An international civil service',p:'Under the Secretary-General, the first of whom was Sir Eric Drummond of Britain, the Secretariat was divided into sections such as Political, Financial and Economic, Mandates, Disarmament and Legal. From 1932 it ran its own radio station, Radio Nations.',w:'Its staff served the League, not their own governments.'},
 court:{ft:'The Permanent Court of International Justice, The Hague',h:'The World Court',p:'Its judges, of different nationalities, were elected by the Council and the Assembly: eleven at first, fifteen from 1930. It decided disputes states brought to it, and gave advice when asked.',w:'In 1946 it became the International Court of Justice of the United Nations.'},
 ilo:{ft:'The International Labour Organisation',h:'Three voices',p:'Each country sent two delegates for its government, one for employers and one for workers to the ILO’s conference.',w:'Workers had a voice in an international body for the first time.'}};
const draw=k=>{let s=paper(DW,H)+card(20,20,680,460),L=[];
 if(k==='sec'){s+=man(360,200,1.2,{coat:'#2a2a2e'});['Political','Finance','Mandates','Disarmament','Legal','and six more'].forEach((t,j)=>{const x=135+(j%3)*225,y=300+Math.floor(j/3)*95;s+=card(x-100,y-33,200,66,j===5?'#efe6d2':'#dce8f5')+`<path d="M360,205L${x},${y-33}" stroke="#8a7f6a" stroke-width="2"/>`;L.push([x,y,t,'sm'])});L.push([360,45,'Secretary-General','yr'])}
 if(k==='court'){s+=hall(360,250,1);for(let j=0;j<15;j++)s+=`<circle cx="${110+j*36}" cy="330" r="14" fill="${j<11?'#2e6da4':'#e2b648'}" stroke="${INK}" stroke-width="2"/>`;L=[[360,40,'The Hague','yr'],[290,380,'11 judges at first','sm blue'],[560,380,'15 from 1930','sm'],[360,440,'disputes and advice','sm']]}
 if(k==='ilo'){[['government',130,'#2e6da4'],['government',290,'#2e6da4'],['employers',450,'#8a5a3a'],['workers',600,'#b3243b']].forEach(([t,x,c],j)=>{s+=man(x,380,1.8,{coat:c,hat:j===2?'top':j===3?'cap':''});L.push([x,420,t,'sm'])});L.push([360,50,'one country’s delegates','yr'])}
 const vb=scene(fig,DW,H,s);$('.ov',fig).innerHTML=labs(L)(vb);ft.textContent=V[k].ft;say(cap,V[k])};
opts($('#v13'),draw);draw('sec');
}

/* ---------- slide 14: the League's bodies and the United Nations ---------- */
{
const fig=$('#d14'),cap=$('#cap14'),ft=$('#s14 .figt'),H=560;
const R=[['ILO','ILO, 1946'],['World Court','Court of Justice, 1946'],['Health Organisation','WHO, 1948'],['Intellectual Co-operation','UNESCO, 1945'],['Disarmament Commission',''],['Mandates Commission',''],['Commission for Refugees',''],['Slavery Commission','']];
const draw=k=>{const un=k==='un';let s=paper(DW,H),L=[];
 R.forEach(([a,b],j)=>{const y=30+j*65;s+=card(20,y,300,52,un&&!b?'#e6e1d6':'#dce8f5');L.push([170,y+26,a,'sm'+(un&&!b?' mute':'')]);
  if(un&&b){s+=arr(`M325,${y+26}H385`,'#2e6da4',5)+card(400,y,300,52,'#d6ead9');L.push([550,y+26,b,'sm'])}});
 const vb=scene(fig,DW,H,s);$('.ov',fig).innerHTML=labs(L)(vb);
 ft.textContent=un?'After 1945: what the United Nations took over':'The League’s commissions and organisations';
 say(cap,un?{h:'Passed on',p:'Three bodies were transferred to the United Nations: the ILO, the World Court, renamed the International Court of Justice, and the Health Organisation, which became the World Health Organisation. The Commission on Intellectual Co-operation was a forerunner of UNESCO.',w:'The League’s work for health, labour and law outlived it.'}:{h:'Help for a troubled world',p:'Besides its main organs, the League set up technical organisations and advisory committees: for health, transit, finance, disarmament, mandates, refugees, slavery, and the trade in women and children.',w:'They took up problems that no state could solve alone.'})};
opts($('#v14'),draw);draw('lon');
}

/* ---------- slide 15: the mandates ---------- */
{
const sl=$('#s15'),G=stage(15);
const vA=vE(38,32,560,420),vAf=vW(-20,55,24,-36),vPa=vW(120,180,25,-20);
const BM='#c0503c',FM='#2e6da4',OM='#e2b648';
const steps=[
 {lab:'Article 22',ft:'Article 22: a ‘sacred trust of civilisation’',h:'Not colonies, in name',p:'The lands taken from Germany and the Ottoman Empire were not to be annexed. They were handed to victorious powers to govern ‘for the benefit of’ their people, as mandates of the League.',w:'In practice the victors shared out the spoils, but they had to answer to the League for how they ruled.'},
 {lab:'A',ft:'Class A mandates: the Arab lands of the Ottoman Empire',h:'Nearly ready to stand alone',p:'Syria and Lebanon went to France; Palestine, Transjordan and Iraq to Britain. They were to be guided towards independence. Iraq became independent and joined the League in 1932.',w:'The borders drawn here still shape the Middle East.'},
 {lab:'B',ft:'Class B mandates: Germany’s colonies in Africa',h:'Ruled by the mandatory power',p:'Tanganyika went to Britain, Ruanda-Urundi to Belgium; Togoland and the Cameroons were divided between Britain and France. South West Africa went to South Africa as a class C mandate.',w:'Germany’s African empire passed to the victors.'},
 {lab:'C',ft:'Class C mandates: the Pacific islands',h:'Ruled as part of the mandatory',p:'Germany’s Pacific islands north of the equator went to Japan; New Guinea to Australia; Western Samoa to New Zealand; Nauru to the British Empire.',w:'Japan’s mandated islands later became its bases in the Pacific.'},
 {lab:'Commission',ft:'The Permanent Mandates Commission, Geneva',h:'Watching the mandatory powers',p:'Each year the powers sent reports to the Commission, and the people of a mandate could send petitions. The Commission questioned the powers but could not order them.',w:'For the first time a colonial power had to explain its rule to an international body.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vA,EU({frm:FM,pal:BM,jor:BM,irq:BM,tur:PALE2,eg:PALE2}),B23,M.lab(vA,[38.4,35.3],'Syria','tag')+M.lab(vA,[35.4,34.0],'Lebanon','tag sm')+M.lab(vA,[34.3,31.5],'Palestine','tag sm')+M.lab(vA,[37.4,30.0],'Transjordan','tag sm')+M.lab(vA,[44.0,33.2],'Iraq','tag')+M.lab(vA,[37.5,36.95],'Turkey','tag sm')+M.lab(vA,[38.8,27.6],'French: blue · British: red','tag sm'));return}
 if(i===2){const F={Tanzania:BM,Rwanda:'#a98fc4',Burundi:'#a98fc4',Togo:FM,Cameroon:FM,Namibia:OM};G.world(vAf,c=>F[c]||'',' ',WM.lab(vAf,[35,-6],'Tanganyika','tag sm')+WM.lab(vAf,[17,-22],'South West Africa','tag sm')+WM.lab(vAf,[12,5],'Cameroons','tag sm')+WM.lab(vAf,[1,9],'Togoland','tag sm')+WM.lab(vAf,[30,-2],'Ruanda-Urundi','tag sm'));return}
 if(i===3){const F={Micronesia:'#e86a5a','Marshall Is.':'#e86a5a',Palau:'#e86a5a','N. Mariana Is.':'#e86a5a','Papua New Guinea':OM,Nauru:BM};G.world(vPa,c=>F[c]||'','',WM.lab(vPa,[148,12],'to Japan','tag sm')+WM.lab(vPa,[145,-3],'New Guinea','tag sm')+WM.mk('rabaul','Rabaul','b')+WM.mk('saipan','Saipan','r'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=man(160,370,2,{coat:'#3a3a40',hat:'top'})+arr('M240,260H340','#2e6da4',6)+[420,500,580].map(x=>man(x,370,1.6,{coat:'#c9a24a'})).join('')+hall(360,140,.35,'#dce8f5');L=[[160,60,'mandatory power','yr'],[500,60,'the people','yr'],[360,175,'the League watches','sm']]}
 if(i===4){s+=hall(200,380,.9,'#dce8f5')+sheet(450,200,1.3)+sheet(560,240,1.3)+arr('M400,300L300,330','#2e6da4',5);L=[[200,70,'Geneva','yr'],[505,370,'reports and petitions','sm']]}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 16: workers, health and refugees ---------- */
{
const sl=$('#s16'),G=stage(16);
const vR=vE(27,53.8,900,600),vT=vE(28,39.5,420,300);
const steps=[
 {lab:'1919',ft:'From 1919: the ILO’s conventions',h:'Rules for work',p:'The ILO drew up conventions for governments to sign: an eight-hour day and a 48-hour week, a minimum age for factory work, minimum wages and old-age pensions. It also collected statistics on labour across the world.',w:'Countries that signed made these rules their own law.'},
 {lab:'Health',ft:'The Health Organisation',h:'Disease has no borders',p:'The Health Organisation fought leprosy, malaria and yellow fever, and worked with the Soviet government against a great typhus epidemic.',w:'It was the forerunner of the World Health Organisation.'},
 {lab:'1920–22',ft:'1920 to 1922: prisoners of war go home',h:'Home at last',p:'Hundreds of thousands of prisoners of war were still stranded in Russia. The League, through its High Commissioner, Fridtjof Nansen, brought them home.',w:'The League could act where governments would not deal with each other.'},
 {lab:'1922',ft:'1922: refugees in Turkey',h:'Camps against hunger and disease',p:'War between Greece and Turkey drove great numbers of people from their homes. The League set up camps in Turkey to keep them from hunger and disease.',w:'It was the start of the international care of refugees.'},
 {lab:'Passport',ft:'1922: the Nansen passport',h:'Papers for the stateless',p:'Many refugees, above all from Russia, belonged to no state and had no papers. The Nansen passport gave them an identity document recognised by many governments, so that they could travel and work.',w:'Nansen won the Nobel Peace Prize in 1922.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vR,EU({su:'#d8cbb0'}),B23+go(G.m,['moscow',[30,56],'riga',[18,55],'berlin'])+go(G.m,['kiev',[24,50],'vienna'])+go(G.m,['petrograd',[27,59.6],'tallinn',[20,58],'stockholm'],'',true),M.mk('moscow','Moscow','r')+M.mk('petrograd','Petrograd','r')+M.mk('berlin','Berlin','b')+M.mk('vienna','Vienna','r')+M.lab(vR,[42,54],'Soviet Russia','tag'));return}
 if(i===3){G.map(vT,EU({tur:'#e7c9a0',gr2:'#cbb8e0'}),B23+go(G.m,['smyrna',[26.5,39.5],[26.2,40.6],'constantinople'],'',true),M.mk('smyrna','Smyrna','r','agg')+M.mk('constantinople','Constantinople','r','lon')+M.mk('athens','Athens','l')+M.lab(vT,[32.5,39.3],'Turkey','tag')+M.lab(vT,[22.0,39.4],'Greece','tag'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=[0,1,2,3,4,5].map(j=>`<g transform="translate(${110+j*100},150)"><circle r="40" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M0,0V-28M0,0L18,14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`).join('')+man(220,390,1.2,{coat:'#5d6352'})+man(500,390,.8,{coat:'#8a5a3a'})+redX(500,330,30);L=[[360,215,'8 hours × 6 days = 48 hours','sm'],[220,410,'workers','sm'],[500,410,'no child labour','sm']]}
 if(i===1){s+=[['leprosy',150],['malaria',290],['yellow fever',430],['typhus',570]].map(([t,x])=>`<circle cx="${x}" cy="200" r="54" fill="#f3dcd6" stroke="${INK}" stroke-width="3"/>`+`<path transform="translate(${x},200) scale(.8)" d="M-12,-38H12V-12H38V12H12V38H-12V12H-38V-12H-12Z" fill="#c8102e"/>`).join('');L=[[150,290,'leprosy','sm'],[290,290,'malaria','sm'],[430,290,'yellow fever','sm'],[570,290,'typhus','sm'],[360,370,'the Health Organisation','yr']]}
 if(i===4){s+=`<rect x="250" y="70" width="220" height="300" rx="12" fill="#6b3a2a" stroke="${INK}" stroke-width="3"/><rect x="270" y="90" width="180" height="260" rx="6" fill="#efe1c6"/><circle cx="360" cy="170" r="44" fill="none" stroke="#6b3a2a" stroke-width="5"/>`+[260,290,320].map(y=>`<path d="M300,${y}H420" stroke="#8a7f6a" stroke-width="5" stroke-linecap="round"/>`).join('');L=[[360,170,'Nansen','sm'],[360,400,'an identity for the stateless','sm']]}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slides 17 to 25: the disputes of the 1920s and early 1930s ---------- */

/* ---------- slide 17: 1921, three borders ---------- */
{
const sl=$('#s17'),G=stage(17);
const vAl=vE(21.2,60.3,300,200),vSi=vE(18.45,50.45,96,72),vAb=vE(20.4,41.1,190,150);
const DEc='#9aa3b5',PLc='#e6a594';
const steps=[
 {lab:'1920',ft:'1920: the Åland Islands, between Sweden and Finland',h:'Islands claimed by two states',p:'The islands had belonged to Finland under Russian rule. When Finland became independent in 1917, the islanders, who speak Swedish, asked to join Sweden. Sweden and Finland took the quarrel to the League.',w:'A test of whether the League could settle a border quarrel between two small states.'},
 {lab:'Mar 1921',ft:'March 1921: the vote in Upper Silesia',h:'A plebiscite',p:'The peace treaty let the people of Upper Silesia, a rich region of coal mines and iron works, vote on whether to stay German or join Poland. About six in ten voted for Germany, but whole districts voted for Poland.',w:'The vote did not draw a line by itself: someone had to.'},
 {lab:'June 1921',ft:'June 1921: the Åland Islands stay with Finland',h:'The League’s verdict',p:'The League gave the islands to Finland, but the islanders kept their Swedish language and their own government, and the islands were to have no forts or troops. Sweden accepted.',w:'The settlement has lasted to this day.'},
 {lab:'Oct 1921',ft:'October 1921: Upper Silesia divided',h:'A line through the coalfield',p:'On the League’s advice the region was divided. Germany kept most of the land, but Poland got most of the mines and industry, around Katowice. Bytom, Zabrze and Gliwice stayed German.',w:'Both sides grumbled, but both accepted.'},
 {lab:'Nov 1921',ft:'November 1921: Albania’s borders',h:'Albania’s borders confirmed',p:'Greek troops in the south and Yugoslav troops in the north had moved into Albania. In November 1921 its borders were fixed as they had been drawn in 1913, and the Yugoslav troops withdrew.',w:'A small new member was protected against its neighbours.'}];
chain(sl,steps,i=>{
 if(i===0||i===2){G.map(vAl,EU({se:i===0?'#e8d49a':PALE2,fi:'#a7d1b0',aland:i===0?'#e8d49a':'#a7d1b0'}),B23,M.mk('stockholm','Stockholm','l','cap')+M.mk('helsinki','Helsinki','b','cap')+M.mk('mariehamn','Åland Islands','b','lon')+M.lab(vAl,[16.6,61.2],'Sweden','tag')+M.lab(vAl,[25.2,61.6],'Finland','tag')+M.lab(vAl,[20.6,59.0],'Baltic Sea','sea'));return}
 if(i===1){G.map(vSi,EU({de2:'#d6dae2',pl:'#f2dccf',upsil:'#c9b0e0',cs:PALE2}),B23,M.mk('opole','Opole','b')+M.mk('katowice','Katowice','r')+M.mk('gliwice','Gliwice','b')+M.mk('bytom','Bytom','t')+M.mk('raciborz','Racibórz','l')+M.lab(vSi,[17.6,50.95],'Germany','tag')+M.lab(vSi,[19.5,50.75],'Poland','tag'));return}
 if(i===3){G.map(vSi,EU({de2:DEc,pl:'#f2dccf',upPL:PLc,cs:PALE2}),B23,M.mk('opole','Opole','b')+M.mk('katowice','Katowice','r')+M.mk('gliwice','Gliwice','b')+M.mk('bytom','Bytom','t')+M.mk('raciborz','Racibórz','l')+M.lab(vSi,[17.6,50.95],'Germany','tag')+M.lab(vSi,[19.5,50.75],'Poland','tag'));return}
 if(i===4){G.map(vAb,EU({alb:'#e6a594',yu:'#d6dae2',gr2:'#cbb8e0',it2:PALE2}),B23+go(G.m,[[21.3,42.3],[20.6,42.1]],'',true)+go(G.m,[[21.3,39.6],[20.4,40.2]],'',true),M.mk('tirana','Tirana','r','cap')+M.mk('durres','Durrës','l')+M.lab(vAb,[20.1,41.0],'Albania','tag')+M.lab(vAb,[21.6,42.6],'Yugoslavia','tag sm')+M.lab(vAb,[22.0,39.8],'Greece','tag sm'))}
});
}

/* ---------- slide 18: Corfu, 1923 ---------- */
{
const sl=$('#s18'),G=stage(18);
const v=vE(19.9,40.1,190,140);
const steps=[
 {lab:'27 Aug 1923',ft:'27 August 1923: General Tellini murdered',h:'Murder on the border',p:'An Italian general, Enrico Tellini, and members of his staff, marking the new border between Greece and Albania for the Conference of Ambassadors, were murdered on Greek soil. The killers were never found.',w:'Mussolini blamed Greece and saw his chance.'},
 {lab:'31 Aug',ft:'31 August 1923: Italy bombards and occupies Corfu',h:'Corfu seized',p:'Mussolini demanded an apology and 50 million lire. When Greece would not accept every demand, Italian ships bombarded the Greek island of Corfu, killing refugees sheltering in its old fortress, and Italian troops occupied it.',w:'A permanent member of the Council attacked a fellow member.'},
 {lab:'Sept 1923',ft:'September 1923: Greece appeals; Mussolini threatens',h:'Defying the League',p:'Greece appealed to the League. Mussolini threatened to leave it if it judged the matter, and insisted that the Conference of Ambassadors decide.',w:'The League stepped aside for a great power.'},
 {lab:'Ambassadors',ft:'The Conference of Ambassadors, Paris',h:'Who decided',p:'The ambassadors in Paris of Britain, Italy and Japan, with the French foreign minister, made the decision. Italy itself was one of them.',w:'The judges included the aggressor.'},
 {lab:'27 Sept',ft:'27 September 1923: Italy leaves Corfu; Greece pays',h:'The weaker side pays',p:'Greece had to pay Italy 50 million lire, though Tellini’s killers were never identified. Only then did Italian troops leave Corfu.',w:'The first major test of the League ended in its failure.'}];
chain(sl,steps,i=>{
 const base=EU({gr2:'#cbb8e0',alb:'#e6a594',it2:'#a7d1b0'});
 if(i===0){G.map(v,base,B23,M.mk('kakavia','Tellini killed','r','agg')+M.mk('janina','Janina','r')+M.mk('corfu','Corfu','l')+M.lab(v,[20.1,40.65],'Albania','tag sm')+M.lab(v,[21.3,39.3],'Greece','tag sm'));return}
 if(i===1||i===4){G.map(v,base+(i===1?'':''),B23+(i===1?go(G.m,[[18.6,40.6],[19.3,39.9],'corfu'],'',true):''),M.mk('corfu',i===1?'Corfu occupied':'Corfu','r',i===1?'agg big':'lon')+M.mk('kakavia','','r')+M.lab(v,[18.8,40.95],'from Italy','tag sm')+M.lab(v,[21.3,39.3],'Greece','tag sm'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===2){s+=hall(200,370,.85,'#dce8f5')+man(520,370,2.2,{coat:'#1d1d22'})+arr('M450,220Q370,170 300,220','#b0381f',5,'ahr');L=[[200,80,'the League','yr'],[520,60,'Mussolini','yr'],[370,150,'‘I will leave the League’','sm red']]}
 if(i===3){[['Britain',140],['Italy',290],['Japan',440],['France',590]].forEach(([t,x],j)=>{s+=man(x,350,1.7,{coat:'#2a2a2e',hat:j===3?'':'top'});L.push([x,385,t,j===1?'sm red':'sm'])});L.push([360,60,'the Conference of Ambassadors','yr'])}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 19: Petrich and Mosul ---------- */
{
const sl=$('#s19'),G=stage(19);
const vP=vE(23.2,41.3,110,80),vM=vE(43.3,35.3,330,240);
const steps=[
 {lab:'Oct 1925',ft:'October 1925: shots on the Greek–Bulgarian border',h:'A border incident',p:'A Greek officer and a sentry were killed in a clash with Bulgarian soldiers on the border near the Bulgarian town of Petrich.',w:'It could have started a Balkan war.'},
 {lab:'Invasion',ft:'October 1925: Greece invades Bulgaria',h:'Into Bulgaria',p:'Greek troops crossed the border towards Petrich. Bulgaria appealed to the League and told its forces to offer only token resistance.',w:'The League was asked to act at once.'},
 {lab:'Ceasefire',ft:'Within days: the League orders a ceasefire',h:'Out, and pay',p:'The Council ordered a ceasefire and the withdrawal of the Greek troops, and Greece obeyed. A commission found Greece in the wrong, and Greece paid Bulgaria £45,000.',w:'Quick action stopped a war: the League at its best.'},
 {lab:'1924',ft:'1924: Mosul, between Turkey and Iraq',h:'A province claimed by two states',p:'Turkey claimed the old Ottoman province of Mosul, rich in oil and peopled largely by Kurds. Iraq, under a British mandate, held it. The question was referred to the League.',w:'Britain, a great power, was involved too, as Iraq’s mandatory.'},
 {lab:'Dec 1925',ft:'December 1925: Mosul goes to Iraq',h:'The League decides',p:'A commission of inquiry visited the province. On its report the Council gave Mosul to Iraq, with protection for the Kurds. In 1926 Turkey accepted the decision by a treaty.',w:'The border it drew is still Iraq’s northern border.'}];
chain(sl,steps,i=>{
 if(i<3){G.map(vP,EU({bg2:'#a7d1b0',gr2:'#cbb8e0',yu:PALE2}),B23+(i>0?go(G.m,[[23.45,41.05],[23.3,41.3]],'',true):''),M.mk('petrich','Petrich','r',i===0?'agg':'')+M.lab(vP,[23.9,41.75],'Bulgaria','tag')+M.lab(vP,[23.8,40.9],'Greece','tag')+(i===2?M.lab(vP,[22.6,41.75],'ceasefire','tag sm'):''));return}
 G.map(vM,EU({tur:'#e7c9a0',irq:i===3?'#f2dccf':'#e6a594',mosul:i===3?'#c9b0e0':'#e6a594',syr:PALE2,irn:PALE2}),B23,M.mk('mosul','Mosul','l')+M.mk('kirkuk','Kirkuk','r')+M.mk('erbil','Erbil','r')+M.mk('baghdad','Baghdad','r','cap')+M.mk('ankara','','r')+M.lab(vM,[40.6,37.9],'Turkey','tag')+M.lab(vM,[43.5,33.0],'Iraq','tag'));
});
}

/* ---------- slide 20: Germany joins ---------- */
{
const sl=$('#s20'),G=stage(20);
const v=vE(8,49,560,420);
const steps=[
 {lab:'Oct 1925',ft:'October 1925: the treaties of Locarno',h:'The spirit of Locarno',p:'At Locarno, in Switzerland, Germany, France and Belgium accepted their borders in the west, with Britain and Italy as guarantors. Germany was to enter the League.',w:'The former enemies began to trust each other.'},
 {lab:'Sept 1926',ft:'September 1926: Germany joins the League',h:'A permanent seat for Germany',p:'Germany was admitted to the League and given a permanent seat on the Council, as the fifth great power.',w:'The League was no longer just a club of the victors.'},
 {lab:'Geneva',ft:'Geneva in the late 1920s: the foreign ministers meet',h:'Talking at Geneva',p:'Austen Chamberlain of Britain, Aristide Briand of France and Gustav Stresemann of Germany came to the League’s meetings themselves and settled many questions there. Chamberlain won the Nobel Peace Prize for 1925, and Briand and Stresemann shared it for 1926.',w:'For a few years Geneva was the centre of the world’s diplomacy.'}];
chain(sl,steps,i=>{
 if(i<2){G.map(v,EU({de2:i===1?'#2e6da4':'#d6dae2',fr2:'#e6d1a8',be:'#e6d1a8'}),B23,M.mk('locarno','Locarno','b','lon')+M.mk('geneva','Geneva','l','lon')+M.mk('berlin','Berlin','r','cap')+M.mk('paris','Paris','l','cap')+M.mk('brussels','Brussels','t')+M.lab(v,[10.5,51.2],'Germany','tag'+(i===1?' wh':''))+M.lab(v,[2.5,47.3],'France','tag'));return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400)+table(360,240,80,['#e09a9a','#8fb3d9','#9aa3b5']);
 const Sx=[0,1,2].map(j=>seatXY(360,240,80,3,j));const L=[[360,240,'Geneva','wh2'],[360,50,'the foreign ministers','yr'],[Sx[0][0],Sx[0][1]-44,'Chamberlain, Britain','sm'],[Sx[1][0]+40,Sx[1][1]+46,'Briand, France','sm'],[Sx[2][0]-40,Sx[2][1]+46,'Stresemann, Germany','sm']];
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 21: slavery ---------- */
{
const sl=$('#s21'),G=stage(21);
const v=vW(36,92,42,18);
const S=[['Afghanistan',1923],['Nepal',1926],['Iran',1929],['Bahrain',1937]];
const steps=[
 {lab:'1923',ft:'1923: Afghanistan abolishes slavery',h:'Afghanistan',p:'Afghanistan abolished slavery in 1923. The next year the League set up a commission on slavery to gather the facts.',w:'The League made slavery a question for the whole world.'},
 {lab:'1926',ft:'1926: the Slavery Convention, and Nepal',h:'A treaty against slavery',p:'In 1926 the League’s members signed a Slavery Convention, promising to end slavery and the slave trade. The same year Nepal abolished slavery.',w:'States now bound themselves by treaty to end slavery.'},
 {lab:'1929',ft:'1929: Persia',h:'Persia',p:'Persia abolished slavery in 1929.',w:'One by one, the last slave-holding countries gave it up.'},
 {lab:'1937',ft:'1937: Bahrain',h:'Bahrain',p:'Bahrain, then under British protection, abolished slavery in 1937.',w:'The League’s campaign went on until its last years.'}];
chain(sl,steps,i=>{
 const done=S.filter(([,y])=>y<=+steps[i].lab).map(([c])=>c);
 G.world(v,c=>done.includes(c)?(c===S[i][0]?'#2e6da4':'#8fb3d9'):'','',S.filter(([c])=>done.includes(c)).map(([c,y])=>WM.mk({Afghanistan:'kabul',Nepal:'kathmandu',Iran:'tehran',Bahrain:'manama'}[c],({Iran:'Persia'}[c]||c)+', '+y,{Afghanistan:'t',Nepal:'b',Iran:'t',Bahrain:'b'}[c],c===S[i][0]?'lon':'')).join(''));
});
}

/* ---------- slide 22: Manchuria ---------- */
{
const sl=$('#s22'),G=stage(22);
const v=vW(112,145,53,33);
const JP='#9aa3b5',MK='#e6a594',CN='#efd9a8';
const SMR=['dairen','portarthur','mukden','hsinking'];
const steps=[
 {lab:'1905',ft:'From 1905: Japan in southern Manchuria',h:'Japan’s railway',p:'After its wars with China (1894–95) and Russia (1904–05), Japan held a leased territory at the tip of Manchuria and the South Manchuria Railway, guarded by its own soldiers. Korea next door was Japanese from 1910.',w:'Japan’s army had a foothold in China’s richest north-eastern province.'},
 {lab:'18 Sept 1931',ft:'18 September 1931: the Mukden incident',h:'An explosion on the line',p:'Japanese officers set off an explosion on the railway near Mukden and blamed Chinese soldiers.',w:'The army in Manchuria acted without the Japanese government’s permission.'},
 {lab:'1931–33',ft:'1931 to 1933: Japan takes Manchuria',h:'Manchukuo',p:'The Japanese army occupied all of Manchuria and in 1932 made it a puppet state, Manchukuo, with China’s last emperor, Puyi, at its head. In 1933 it added the province of Jehol.',w:'A member of the League had seized the territory of another.'},
 {lab:'Lytton',ft:'1932: the Lytton Commission',h:'The League investigates',p:'The League sent a commission under Lord Lytton to Manchuria. Its report found that Japan’s action was not self-defence and that Manchukuo was not a real independent state.',w:'The League had the facts. The question was what it would do.'},
 {lab:'Feb 1933',ft:'24 February 1933: the Assembly votes 42 to 1',h:'Japan condemned',p:'The Assembly adopted the report by 42 votes to 1. Only Japan voted against; Siam abstained. Manchuria was to be returned to China.',w:'The League condemned the aggressor, but did nothing more.'},
 {lab:'Mar 1933',ft:'March 1933: Japan leaves the League',h:'Walking out',p:'Japan announced that it was leaving the League, and kept Manchuria until 1945. No sanctions were imposed.',w:'The first great test of collective security had failed.'}];
chain(sl,steps,i=>{
 if(i===3||i===4){const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
  if(i===3){s+=[150,260,370].map((x,j)=>man(x,370,1.6,{coat:'#3a3a40',hat:'top'})).join('')+sheet(560,230,2.1,true);L=[[260,60,'the Lytton Commission','yr'],[560,370,'not self-defence','sm red']]}
  else{s+=dots(110,130,42,'#2e6da4',14,36,13)+dots(110,280,1,'#c0503c')+dots(110,330,1,'#e2b648');L=[[360,60,'the Assembly’s vote','yr'],[260,280,'Japan: against','sm red'],[260,330,'Siam: abstained','sm']]}
  G.dia(DW,H,s,labs(L));return}
 const fill=c=>c==='Japan'||c==='North Korea'||c==='South Korea'||c==='Taiwan'?(i===5?'#6b7383':JP):c==='China'?CN:'';
 const mid=i>=2?WM.h('manchukuo',MK,'solid'):'';
 const smr=`<path d="${line(SMR.map(WM.pt))}" fill="none" stroke="#7a2a18" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-dasharray="${i===0?'':'5 4'}"/>`;
 let lab=WM.mk('mukden','Mukden','r',i===1?'agg big':'')+WM.mk('portarthur','Port Arthur','l')+WM.mk('hsinking',i>=2?'Hsinking':'Changchun','r')+WM.mk('tokyo','Tokyo','b','cap')+WM.lab(v,[127.5,37.2],'Korea','tag sm')+WM.lab(v,[136.5,36.0],'Japan','tag sm')+WM.lab(v,[116,37],'China','tag');
 if(i===0)lab+=WM.lab(v,[119.4,42.4],'the railway','tag sm');
 if(i>=2)lab+=WM.lab(v,[126.5,47.2],'Manchukuo','tag');
 G.world(v,fill,smr,lab,mid);
});
}

/* ---------- slide 23: disarmament ---------- */
{
const sl=$('#s23'),G=stage(23);
const steps=[
 {lab:'1926',ft:'1926: a commission to prepare disarmament',h:'Preparing the ground',p:'Article 8 asked the League to cut armaments. In 1926 it set up a special commission to draw up plans.',w:'It took six years to bring the conference together.'},
 {lab:'Feb 1932',ft:'February 1932: the World Disarmament Conference opens',h:'Sixty states in Geneva',p:'Representatives of 60 states met in Geneva, including the United States and the Soviet Union, which were not members of the League.',w:'The greatest attempt yet to cut the world’s arms.'},
 {lab:'Equality',ft:'Germany’s demand against France’s fear',h:'Equality or security?',p:'Germany, disarmed by the Treaty of Versailles, demanded the same arms as France. France would not disarm without guarantees of its safety, which Britain and the United States would not give.',w:'Neither side would move first.'},
 {lab:'Oct 1933',ft:'October 1933: Germany walks out',h:'Hitler leaves',p:'Hitler, Chancellor since January 1933, used France’s refusal as his excuse: Germany left the conference and the League.',w:'The conference never recovered, and the arms race began again.'},
 {lab:'Refugees',ft:'From 1933: refugees from Germany',h:'Fleeing the Nazis',p:'Jews and political opponents began to flee Nazi Germany. A League high commissioner was appointed to help them.',w:'The League helped thousands, but could not change Germany’s policy.'},
 {lab:'Rearming',ft:'After 1933: Germany rearms',h:'The army grows',p:'Hitler built up the army and air force, sent troops into the Rhineland in 1936 and took the Sudetenland in 1938.',w:'Disarmament had given way to a new arms race.'}];
chain(sl,steps,i=>{
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=table(360,220,80,Array(8).fill('#c9bfa8'));L=[[360,220,'plans','wh2'],[360,400,'the special commission','sm']]}
 if(i===1){s+=dots(140,110,60,'#2e6da4',15,30,11);L=[[360,60,'60 states','yr'],[360,330,'Geneva, 1932','sm']]}
 if(i===2){s+=scales(360,400,1,-14,'#9aa3b5','#e6d1a8');L=[[150,60,'Germany: equality','sm'],[570,60,'France: security first','sm']]}
 if(i===3){s+=hall(220,380,.9,'#dce8f5')+man(500,380,2.2,{coat:'#5d6352',mo:'#2a2a2a'})+arr('M580,300H680','#b0381f',6,'ahr');L=[[220,70,'the conference','yr'],[500,60,'Hitler','yr']]}
 if(i===4){s+=[160,240,320,400].map((x,j)=>man(x,370,1.5,{coat:['#5d6352','#6b5a3a','#3a4a5c','#7a3a3a'][j],flip:false})).join('')+arr('M460,290H620','#2e6da4',6);L=[[280,60,'leaving Germany','yr'],[560,270,'to safety','sm']]}
 if(i===5){s+=[[120,1],[260,2],[400,3],[540,4]].map(([x,n])=>`<g>${Array.from({length:n},(_,k)=>mgun(x,360-k*50,.7)).join('')}</g>`).join('');L=[[120,400,'1933','sm'],[260,400,'1935','sm'],[400,400,'1936','sm'],[540,400,'1938','sm'],[360,60,'Germany rearms','yr']]}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 24: the Chaco War ---------- */
{
const sl=$('#s24'),G=stage(24);
const v=vW(-70,-52,-13,-36);
const BO='#e8d49a',PY='#a7d1b0',CH='#c0503c';
const steps=[
 {lab:'The Chaco',ft:'The Gran Chaco: claimed by Bolivia and by Paraguay',h:'A dry plain between two states',p:'The northern Chaco, between the Pilcomayo and the Paraguay River, was hot, dry and nearly empty, but both Bolivia and Paraguay claimed it. Clashes on the border went on through the 1920s.',w:'The League failed to stop the clashes from turning into war.'},
 {lab:'Why',ft:'Why it mattered: a way to the sea, and oil',h:'A river to the Atlantic',p:'Both countries are landlocked. The Paraguay River leads down to the Paraná and the Atlantic, and Bolivia wanted a port on it. There were also hopes of oil under the Chaco.',w:'Trade and oil made the empty plain worth a war.'},
 {lab:'1932',ft:'June 1932: war',h:'Bolivia attacks',p:'Fighting broke out in 1932 when Bolivian troops attacked a Paraguayan fort. Paraguay appealed to the League.',w:'Two members of the League were at war.'},
 {lab:'1933–35',ft:'1933 to 1935: slow and far away',h:'The League too slow',p:'The League sent a commission and, in 1934, its members agreed an arms embargo. When the embargo was lifted for Bolivia alone, Paraguay left the League. The neighbouring American states, not the League, made the peace.',w:'The League could do little in a war so far from Geneva.'},
 {lab:'1935',ft:'June 1935: ceasefire',h:'Paraguay wins',p:'After three years of war, in which many tens of thousands died of wounds, thirst and disease, a ceasefire was signed. Paraguay held most of the Chaco.',w:'The war ruined both countries.'},
 {lab:'1938',ft:'1938: the Chaco Treaty',h:'The border of today',p:'The Chaco Treaty, signed in Buenos Aires, gave Paraguay most of the disputed region. Bolivia was given a corridor to the Paraguay River and the use of a port, Puerto Casado.',w:'The border it drew is the border of today.'}];
chain(sl,steps,i=>{
 const fill=c=>c==='Bolivia'?BO:c==='Paraguay'?PY:'';
 const mid=i===0||i===1||i===2||i===3?WM.h('chaco',CH+'66'):i===4?WM.h('chaco',PY+'aa'):'';
 let o='',lab=WM.mk('asuncion','Asunción','r','cap')+WM.mk('lapaz','La Paz','r','cap')+WM.lab(v,[-64,-18.6],'Bolivia','tag')+WM.lab(v,[-56.2,-23.6],'Paraguay','tag');
 if(i===0)lab+=WM.lab(v,[-60.3,-21.6],'the Chaco','tag');
 if(i===1){o=WM.go(G.m,['bahianegra','puertocasado','asuncion',[-58.5,-27.5],[-59.5,-31],'buenosaires']);lab+=WM.mk('buenosaires','Buenos Aires','l')+WM.lab(v,[-55.5,-34.5],'Atlantic','sea')}
 if(i===2){o=WM.go(G.m,[[-62.3,-20.2],[-61.0,-20.4]]);lab+=WM.lab(v,[-60.3,-21.6],'war','tag sm')}
 if(i===3)lab+=WM.lab(v,[-60.3,-21.6],'arms embargo, 1934','tag sm');
 if(i===5){lab+=WM.mk('puertocasado','Puerto Casado','r','lon');o=WM.go(G.m,['santacruz',[-61,-19.6],'puertocasado'],'',true)}
 G.world(v,fill,o,lab,mid);
});
}

/* ---------- slide 25: Leticia ---------- */
{
const sl=$('#s25'),G=stage(25);
const v=vW(-80,-60,6,-9);
const CO='#e8d49a',PE='#e6a594',BR='#a7d1b0';
const steps=[
 {lab:'1922',ft:'1922: Leticia goes to Colombia',h:'A town on the Amazon',p:'By a treaty of 1922 Peru ceded Leticia and a strip of land to Colombia, giving Colombia a port on the Amazon.',w:'Many Peruvians resented the loss.'},
 {lab:'Sept 1932',ft:'September 1932: Peruvians seize Leticia',h:'Seized',p:'An armed band of Peruvian civilians captured Leticia and drove out the Colombians. The Peruvian government backed them, and fighting broke out.',w:'Two members of the League came to blows.'},
 {lab:'1933–34',ft:'1933 to 1934: the League governs Leticia',h:'Under the League’s flag',p:'The League mediated. For a year a League commission ran Leticia, and the soldiers who kept order, Colombians, wore the League’s armband.',w:'It let the Peruvians leave without seeming to give in to Colombia.'},
 {lab:'May 1934',ft:'May 1934: peace',h:'A settlement',p:'Peru apologised, Leticia went back to Colombia, the area was demilitarised, both countries could navigate the Amazon and the Putumayo freely, and each promised not to attack the other.',w:'A small success, and the model for UN peacekeeping decades later.'}];
chain(sl,steps,i=>{
 if(i===2){const H=440;let s=paper(DW,H)+card(20,20,680,400)+man(220,380,2.2,{coat:'#8a7d4f',hat:'cap'})+armband(222,262,.32)+hall(500,380,.7,'#dce8f5');G.dia(DW,H,s,labs([[220,60,'a soldier','yr'],[500,90,'League commission','yr'],[360,410,'the League’s armband: the first peacekeepers','sm']]));return}
 const fill=c=>c==='Colombia'?CO:c==='Peru'?PE:c==='Brazil'?BR:c==='Ecuador'?PALE2:'';
 let o='',lab=WM.mk('leticia','Leticia','r',i===1?'agg big':'lon big')+WM.mk('iquitos','Iquitos','l')+WM.mk('bogota','Bogotá','r','cap')+WM.lab(v,[-73,1],'Colombia','tag')+WM.lab(v,[-75,-7],'Peru','tag')+WM.lab(v,[-65,-6],'Brazil','tag')+WM.lab(v,[-70.6,-3.2],'Amazon','tag sm');
 if(i===1)o=WM.go(G.m,['iquitos',[-71.8,-3.6],'leticia']);
 if(i===3)lab+=WM.lab(v,[-72.6,-1.6],'Putumayo','tag sm');
 G.world(v,fill,o,lab);
});
}

/* ---------- slides 26 to 32: the 1930s ---------- */

/* ---------- slide 26: the League at its largest (today's countries stand for the states of 1934, so the borders are approximate) ---------- */
{
const sl=$('#s26'),G=stage(26);
const v=vW(-168,190,74,-50);
const SOV=['Russia','Ukraine','Belarus','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Georgia','Armenia','Azerbaijan'];
const MEM=SOV.concat(['Afghanistan','Albania','Argentina','Australia','Austria','Belgium','Bolivia','Bulgaria','Canada','Chile','China','Colombia','Cuba','Czechia','Slovakia','Denmark','Dominican Rep.',
 'Ecuador','Estonia','Ethiopia','Finland','Åland','France','Greece','Guatemala','Haiti','Honduras','Hungary','India','Pakistan','Bangladesh','Myanmar','Iraq','Ireland','Italy','Latvia','Liberia','Lithuania',
 'Luxembourg','Mexico','Netherlands','New Zealand','Nicaragua','Norway','Panama','Paraguay','Iran','Peru','Poland','Portugal','Romania','Moldova','El Salvador','Thailand','South Africa','Spain','Sweden',
 'Switzerland','Turkey','United Kingdom','Uruguay','Venezuela','Serbia','Croatia','Slovenia','Bosnia and Herz.','Montenegro','Macedonia','Kosovo']);
const BIG=['United States of America','Germany','Japan','Brazil','Costa Rica'],OUT=BIG.concat(['Saudi Arabia','Yemen','Egypt','Nepal','Bhutan','Iceland','Liechtenstein','Monaco','San Marino','Vatican','Andorra']);
const steps=[
 {lab:'Sept 1934',ft:'September 1934: the Soviet Union joins',h:'A new great power',p:'The Soviet Union, long hostile to the League, joined in September 1934 and took a permanent seat on the Council.',w:'With Hitler in power, Moscow wanted allies and collective security.'},
 {lab:'1934–35',ft:'1934 to 1935: 58 members',h:'The League at its largest',p:'From September 1934 to February 1935 the League had 58 members, from every continent. Colonies were not members, though the British dominions and India were.',w:'The most the League ever had, and already losing great powers.'},
 {lab:'Outside',ft:'Outside: never joined, or leaving',h:'The empty chairs',p:'The United States had never joined. Germany and Japan had given notice in 1933 and left in 1935. Brazil and Costa Rica had already gone.',w:'Three of the world’s strongest powers were outside the League.'}];
chain(sl,steps,i=>{
 const fill=c=>{if(i===0)return SOV.includes(c)?'#2e6da4':MEM.includes(c)?'#b9d0e8':'';if(i===1)return MEM.includes(c)?'#2e6da4':'';return BIG.includes(c)?'#c0503c':OUT.includes(c)?'#e6a594':MEM.includes(c)?'#b9d0e8':''};
 let lab='';
 if(i===0)lab=WM.lab(v,[80,60],'Soviet Union','tag wh');
 if(i===1)lab=WM.lab(v,[-5,-22],'58 members','tag');
 if(i===2)lab=WM.lab(v,[-100,40],'United States','tag wh')+WM.lab(v,[11,51],'Germany','tag sm')+WM.lab(v,[150,38],'Japan','tag sm')+WM.lab(v,[-52,-10],'Brazil','tag wh');
 G.world(v,fill,'',lab);
});
}

/* ---------- slide 27: the Saar ---------- */
{
const sl=$('#s27'),G=stage(27);
const v=vE(7.0,49.35,120,86);
const steps=[
 {lab:'1920',ft:'1920: the Saar under the League',h:'Fifteen years apart',p:'By the Treaty of Versailles the Saar, a German coal-mining region on the French border, was taken from German rule for fifteen years and governed by the League. France owned its coal mines, in return for the French mines Germany had wrecked.',w:'A small territory governed by an international body.'},
 {lab:'1920–35',ft:'1920 to 1935: a League governing commission',h:'Governed by the League',p:'A commission of five, appointed by the League’s Council, governed the Saar.',w:'The League showed it could run a territory.'},
 {lab:'13 Jan 1935',ft:'13 January 1935: the vote',h:'Nine in ten for Germany',p:'The people voted, under League supervision, on whether to join Germany, join France or stay under the League. Over 90 per cent chose Germany, even though Hitler now ruled it.',w:'The vote was free and fair, and the result was respected.'},
 {lab:'1 Mar 1935',ft:'1 March 1935: the Saar returns to Germany',h:'Back to Germany',p:'The League’s Council handed the Saar back to Germany.',w:'Hitler’s first gain of territory, won by the rules.'}];
chain(sl,steps,i=>{
 if(i===1||i===2){const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
  if(i===1){s+=table(360,220,80,['#2e6da4','#2e6da4','#2e6da4','#2e6da4','#2e6da4']);L=[[360,220,'Saar','wh2'],[360,400,'a commission of five','sm']]}
  else{const R=[['Germany',90.7,'#8b93a3'],['the League',8.9,'#2e6da4'],['France',0.4,'#7f9fd6']];s+=R.map(([t,p,c],j)=>bar(240,90+j*100,420,50,p,100,c)).join('')+ballot(110,250,1);L=R.map(([t,p],j)=>[460,170+j*100,t+': '+p+'%','sm'])}
  G.dia(DW,H,s,labs(L));return}
 G.map(v,EU({saar:i===3?'#9aa3b5':'#2e6da4',de2:'#9aa3b5',fr2:'#e6d1a8',lu:PALE2}),i===3?B36:B23,M.mk('saarbrucken','Saarbrücken','r','cap')+M.lab(v,[6.6,49.95],'Luxembourg','tag sm')+M.lab(v,[7.75,49.75],'Germany','tag')+M.lab(v,[6.4,48.95],'France','tag')+(i===0?M.lab(v,[6.95,49.48],'Saar','tag wh'):''));
});
}

/* ---------- slide 28: Abyssinia, the war ---------- */
{
const sl=$('#s28'),G=stage(28);
const v=vW(31,52,18,-2);
const ITc='#e6a594',ETc='#a7d1b0',GBc='#e2d8c0',FRc='#cfd9ec';
const steps=[
 {lab:'1896',ft:'1896: Italy defeated at Adwa',h:'A humiliation',p:'Italy, which held Eritrea on the Red Sea, invaded Ethiopia in 1896 and was routed at Adwa by the army of Emperor Menelik II.',w:'Ethiopia stayed independent; Italy wanted revenge.'},
 {lab:'Why',ft:'Why Mussolini wanted Ethiopia',h:'An empire in Africa',p:'Ethiopia lay between Italy’s two colonies, Eritrea and Italian Somaliland. It had fertile highlands and raw materials, and lay on the way to Sudan and the Suez Canal.',w:'Conquest would give Italy an empire and avenge 1896.'},
 {lab:'1930',ft:'1930: an Italian fort at Walwal',h:'An unmarked border',p:'The border between Ethiopia and Italian Somaliland had never been marked. Italy built a fort at the wells of Walwal, in the borderlands.',w:'A border nobody had drawn became the pretext for war.'},
 {lab:'Dec 1934',ft:'December 1934: the clash at Walwal',h:'Shots at the wells',p:'Ethiopian and Italian troops clashed at Walwal. Haile Selassie appealed to the League for arbitration. In September 1935 the arbitrators blamed neither side, since each had believed Walwal to be its own.',w:'The League’s answer settled nothing.'},
 {lab:'3 Oct 1935',ft:'3 October 1935: Italy invades',h:'Invasion from two sides',p:'Italian armies invaded from Eritrea in the north and from Italian Somaliland in the south-east, with aircraft, tanks and artillery against a poorly armed army.',w:'One member of the League had attacked another.'},
 {lab:'May 1936',ft:'May 1936: Addis Ababa falls',h:'An empire for Italy',p:'The Italians took Addis Ababa on 5 May 1936. Haile Selassie went into exile, and Victor Emmanuel III was proclaimed Emperor of Ethiopia.',w:'The aggressor had won.'}];
chain(sl,steps,i=>{
 const it=i===5?['Eritrea','Somalia','Ethiopia']:['Eritrea','Somalia'];
 const fill=c=>it.includes(c)?ITc:c==='Ethiopia'?ETc:['Sudan','Kenya','Somaliland','S. Sudan','Uganda','Egypt'].includes(c)?GBc:c==='Djibouti'?FRc:'';
 let o='',lab=WM.mk('addisababa','Addis Ababa','r','cap')+WM.lab(v,[38.3,16.4],'Eritrea','tag sm')+WM.lab(v,[43.6,3.5],'Italian Somaliland','tag sm')+WM.lab(v,[38.8,7.3],'Ethiopia','tag');
 if(i===0){lab+=WM.mk('adwa','Adwa, 1896','l','agg');o=WM.go(G.m,['asmara','adwa'])}
 if(i===1){lab+=WM.lab(v,[33.6,16.6],'to Suez','tag sm')+WM.lab(v,[32.6,12.8],'Sudan','tag sm')}
 if(i===2||i===3)lab+=WM.mk('walwal','Walwal','r',i===3?'agg big':'');
 if(i===4)o=WM.go(G.m,['asmara',[39.0,12.5],[38.9,10.2]])+WM.go(G.m,[[45.0,4.8],[42.8,6.6],[41.0,8.2]]);
 if(i===5)lab+=WM.mk('djibouti','into exile','r');
 G.world(v,fill,o,lab);
});
}

/* ---------- slide 29: Abyssinia, the League ---------- */
{
const sl=$('#s29'),G=stage(29);
const steps=[
 {lab:'Nov 1935',ft:'November 1935: sanctions, but not the ones that mattered',h:'Half-hearted sanctions',p:'The League declared Italy the aggressor and its members stopped selling it arms, lending it money and buying its goods. But oil was not banned, and Britain kept the Suez Canal open to Italian ships.',w:'Italy’s war machine ran on oil and was supplied through the canal.'},
 {lab:'Weapons',ft:'Italy’s weapons: gas, dumdum bullets and bombs',h:'Breaking the rules of war',p:'Italy used poison gas, bullets banned by the Hague rules, and bombed Red Cross units and villages.',w:'Even this did not make the League harden its sanctions.'},
 {lab:'Dec 1935',ft:'December 1935: Britain and France try a deal',h:'Appeasing Italy',p:'France needed Italy against Germany, and Britain followed France’s lead. Their foreign ministers, Hoare and Laval, drew up a plan to give Italy much of Ethiopia. When it leaked, there was an outcry and it was dropped.',w:'The League’s leading members were bargaining with the aggressor.'},
 {lab:'June 1936',ft:'30 June 1936: Haile Selassie speaks to the Assembly',h:'‘It is us today’',p:'The Emperor came to Geneva himself, the first head of state to address the Assembly, and condemned the world for standing by. His call to refuse to recognise the conquest was defeated.',w:'The small states saw what the League’s promises were worth.'},
 {lab:'July 1936',ft:'July 1936: sanctions lifted',h:'Giving up',p:'In July 1936 the League voted to end the sanctions.',w:'Collective security had failed its second great test.'},
 {lab:'After',ft:'What followed',h:'The dictators draw together',p:'Hitler sent troops into the Rhineland in March 1936, while the world watched Ethiopia. Mussolini, angry at the sanctions, moved towards Hitler: the Rome–Berlin Axis followed in 1936, and Italy left the League in 1937.',w:'The Abyssinian crisis discredited the League and pushed Italy to Germany.'}];
chain(sl,steps,i=>{
 const H=460;let s=paper(DW,H),L=[];
 if(i===0){s+=card(20,20,330,420,'#d6ead9')+card(370,20,330,420,'#f3dcd6');['arms','loans','Italian goods'].forEach((t,j)=>{s+=tick(70,110+j*90,1.4);L.push([210,110+j*90,t])});s+=barrel(470,200,1.2)+ship(560,340,.9,'cargo');L=L.concat([[185,50,'banned','yr'],[535,50,'not banned','yr'],[470,230,'oil','sm'],[560,400,'the Suez Canal open','sm']])}
 if(i===1){s+=card(20,20,680,420)+mask(160,220,1.5)+plane(380,150,1.4)+`<g transform="translate(580,280)"><rect x="-60" y="-40" width="120" height="80" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M-9,-30H9V-9H30V9H9V30H-9V9H-30V-9H-9Z" fill="#c8102e"/></g>`;L=[[160,370,'poison gas','sm'],[380,250,'bombing','sm'],[580,370,'Red Cross units hit','sm']]}
 if(i===2){s+=card(20,20,680,420)+man(160,380,2,{coat:'#2a2a2e'})+man(330,380,2,{coat:'#2a2a2e',mo:'#3a3a3a'})+box(560,230,240,160,'#f3dcd6');L=[[160,60,'Hoare','yr'],[330,60,'Laval','yr'],[560,200,'much of Ethiopia','sm'],[560,250,'to Italy','sm red']]}
 if(i===3){s+=card(20,20,680,420)+man(300,400,2.6,{coat:'#3a3a40',beard:'#2a2a2a',robe:true})+hall(560,330,.6,'#dce8f5');L=[[360,40,'Geneva, June 1936','yr'],[300,420,'Haile Selassie','sm'],[560,360,'the Assembly','sm']]}
 if(i===4){s+=card(20,20,680,420)+sheet(360,230,2.2,true)+redX(360,230,90);L=[[360,410,'sanctions ended','sm']]}
 if(i===5){s+=card(20,20,680,420)+man(200,380,2.2,{coat:'#1d1d22'})+man(520,380,2.2,{coat:'#5d6352',mo:'#2a2a2a'})+`<path d="M270,220Q360,180 450,220" fill="none" stroke="${INK}" stroke-width="6"/>`;L=[[200,60,'Mussolini','yr'],[520,60,'Hitler','yr'],[360,170,'the Axis, 1936','sm red']]}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 30: Spain ---------- */
{
const sl=$('#s30'),G=stage(30);
const vS=vE(-3.6,39.6,460,360),vH=vE(10,44,1100,640);
const steps=[
 {lab:'July 1936',ft:'July 1936: the generals’ rising',h:'A coup that became a war',p:'Army officers rose against the elected left-wing government of the Republic. General Franco’s army was flown from Morocco to Spain in German and Italian aircraft.',w:'Spain split in two, and a long civil war began.'},
 {lab:'Two sides',ft:'Two Spains',h:'Republicans and Nationalists',p:'The Republic was backed by the left, many workers and intellectuals. The Nationalists were backed by most of the army, the Right and the Catholic Church, who saw them as a defence against communism.',w:'To the rest of Europe it looked like a war of fascism against communism.'},
 {lab:'Sept 1936',ft:'September 1936: the Non-Intervention Committee, London',h:'Non-intervention',p:'Britain and France, afraid that the war would spread, persuaded the European powers to agree not to send arms. A committee met in London to oversee it, outside the League.',w:'Germany, Italy and the Soviet Union signed, and went on sending help.'},
 {lab:'Help',ft:'1936 to 1939: help from abroad',h:'Foreign help',p:'Germany and Italy sent aircraft, tanks and tens of thousands of troops to Franco. The Soviet Union sent arms and advisers to the Republic, and volunteers came from many countries.',w:'Non-intervention hurt only the Republic.'},
 {lab:'1937',ft:'April 1937: Guernica',h:'Bombing a town',p:'German aircraft of the Condor Legion bombed the Basque town of Guernica on market day.',w:'A warning of what the next war would bring to cities.'},
 {lab:'1939',ft:'April 1939: Franco wins',h:'A dictatorship',p:'Madrid fell in March 1939 and Franco declared the war over on 1 April. He ruled Spain as a dictator until his death in 1975. Spain left the League in 1939.',w:'Another democracy had fallen, with the help of Hitler and Mussolini.'}];
chain(sl,steps,i=>{
 if(i===1||i===2){const H=440;let s=paper(DW,H)+card(20,20,330,400,'#f3dcd6')+card(370,20,330,400,'#e3e6ec'),L=[];
  if(i===1){s+=man(110,300,1.4,{coat:'#8a3a3a'})+man(250,300,1.4,{coat:'#5d6352',hat:'cap'})+man(460,300,1.4,{coat:'#4a4f58',hat:'cap',mo:true})+man(600,300,1.4,{coat:'#1d1d22'});L=[[185,50,'Republicans','yr'],[535,50,'Nationalists','yr'],[185,360,'left · workers · intellectuals','sm'],[535,360,'army · the Right · Church','sm']]}
  else{s+=hall(360,330,.6,'#f6f1e4')+redX(185,200,40)+redX(535,200,40);L=[[360,60,'London: no arms for Spain','yr'],[185,330,'help still came','sm red'],[535,330,'help still came','sm red']]}
  G.dia(DW,H,s,labs(L));return}
 if(i===3){G.map(vH,EU({es:'#e6d1a8',it2:'#a7d1b0',de2:'#9aa3b5',su:'#e6a594'}),B23+go(G.m,['berlin',[9,47],[4,42.5],'burgos'],'',true,'c')+go(G.m,['rome',[8,40],[1,39],'seville'],'',true,'c')+go(G.m,['sevastopol',[25,36],[8,37.5],'valencia']),M.mk('burgos','Burgos','r')+M.mk('valencia','Valencia','b')+M.mk('madrid','Madrid','b','cap')+M.lab(vH,[11,50.6],'Germany','tag sm')+M.lab(vH,[13,42.8],'Italy','tag sm')+M.lab(vH,[23.5,38.6],'Soviet ships','tag sm'));return}
 const nat=i===5;
 G.map(vS,EU({es:nat?'#9aa3b5':'#e6d1a8',pt:PALE2,fr2:PALE2,naf:PALE2}),B23+(i===0?go(G.m,['tetouan',[-5.6,36.6],'seville'],'',true):''),M.mk('madrid','Madrid','r','cap')+M.mk('barcelona','Barcelona','b')+M.mk('burgos','Burgos','r')+M.mk('seville','Seville','l')+(i===0?M.mk('tetouan','Morocco','b'):'')+(i===4?M.mk('guernica','Guernica','t','agg big'):'')+(nat?M.lab(vS,[-4.2,39.3],'Franco’s Spain','tag'):''));
});
}

/* ---------- slide 31: China, 1937 ---------- */
{
const sl=$('#s31'),G=stage(31);
const v=vW(102,141,44,20);
const JP='#9aa3b5',MK='#e6a594',CN='#efd9a8';
const steps=[
 {lab:'July 1937',ft:'7 July 1937: the Marco Polo Bridge',h:'A clash near Beijing',p:'Chinese and Japanese troops clashed at the Marco Polo Bridge near Beijing. Japan answered with a full-scale war on China.',w:'The war in Asia began two years before the war in Europe.'},
 {lab:'Aug 1937',ft:'August to November 1937: Shanghai',h:'Shanghai',p:'Japan attacked Shanghai, China’s greatest port. The Chinese army fought for three months before it was driven back.',w:'China fought, but alone.'},
 {lab:'Dec 1937',ft:'December 1937: Nanjing',h:'The capital falls',p:'Japanese troops took Nanjing, the capital, and massacred a great number of its people.',w:'The atrocity shocked the world, which still did nothing.'},
 {lab:'Appeal',ft:'China appeals; the League passes it on',h:'Nothing from Geneva',p:'China appealed to the League, which referred the matter to a conference of the powers that had signed the Nine-Power Treaty, led by the United States. It met in Brussels in November 1937; Japan refused to attend.',w:'Japan had left the League; the League could only pass the problem on.'},
 {lab:'1938',ft:'1938: Japan holds the coast',h:'War without end',p:'By the end of 1938 Japan held northern China, the coast and the great cities, and the Chinese government had moved inland to Chongqing.',w:'The war merged with the Second World War and lasted until 1945.'}];
chain(sl,steps,i=>{
 const held=[[],['lugouqiao'],['lugouqiao','shanghai'],['lugouqiao','shanghai','nanking'],['lugouqiao','shanghai','nanking'],['lugouqiao','shanghai','nanking','wuhan','canton']][i+1]||[];
 const fill=c=>c==='Japan'||c==='North Korea'||c==='South Korea'||c==='Taiwan'?JP:c==='China'?CN:'';
 let o='',lab=(i===0?'':WM.mk('beijing','Beijing','r'))+WM.mk('chongqing','Chongqing','b',i===4?'cap':'')+WM.lab(v,[124.5,42.4],'Manchukuo','tag sm')+WM.lab(v,[137.5,36.4],'Japan','tag sm');
 if(i===0){lab+=WM.mk('lugouqiao','Marco Polo Bridge','b','agg');o=WM.go(G.m,[[121,41.4],[118,40.3],[116.4,39.95]])}
 if(i===1){lab+=WM.mk('shanghai','Shanghai','r','agg big');o=WM.go(G.m,[[127,32],[123.5,31.4],'shanghai'])}
 if(i>=2)lab+=WM.mk('nanking','Nanjing','b',i===2?'agg big':'agg')+WM.mk('shanghai','Shanghai','r','agg');
 if(i===3)lab+=WM.lab(v,[110,25],'appeal to Geneva','tag sm');
 if(i===4){lab+=WM.mk('wuhan','Wuhan','b','agg')+WM.mk('canton','Canton','b','agg');o=WM.go(G.m,['nanking',[115.5,30.8],'wuhan'])}
 G.world(v,fill,o,lab,WM.h('manchukuo',MK,'solid'));
});
}

/* ---------- slide 32: the League empties ---------- */
{
const sl=$('#s32'),G=stage(32);
const vF=vE(30,61.5,420,300);
const SEATS={1937:['Britain','France','Italy','Soviet Union'],1938:['Britain','France','Italy','Soviet Union'],1939:['Britain','France','Soviet Union'],1940:['Britain','France']};
const steps=[
 {lab:'Dec 1937',ft:'December 1937: Italy gives notice',h:'Italy leaves',p:'Mussolini announced that Italy was leaving the League, two years after the sanctions.',w:'A founding member and permanent member walked out.'},
 {lab:'1938',ft:'1938: four permanent and eleven elected members',h:'A Council of fifteen',p:'The Council still had four permanent members and eleven elected ones. But the crises of 1938, Austria and Czechoslovakia, were settled at Munich and elsewhere, not at Geneva.',w:'The League was no longer where the great questions were decided.'},
 {lab:'Nov 1939',ft:'30 November 1939: the Soviet Union attacks Finland',h:'The Winter War',p:'After the Second World War had begun, the Soviet Union demanded land from Finland and, when Finland refused, invaded it.',w:'A permanent member of the Council attacked a small neighbour.'},
 {lab:'Dec 1939',ft:'14 December 1939: the Soviet Union expelled',h:'Expelled',p:'The League expelled the Soviet Union, the only member it ever expelled. It was the League’s last important act; it did not meet again after December 1939.',w:'A brave gesture, but it could do nothing for Finland.'},
 {lab:'1940',ft:'1940: only Britain and France left',h:'Two great powers left',p:'With the Soviet Union expelled and Italy gone, only Britain and France were left of the permanent members, and both were at war with Germany.',w:'The League was little more than a name.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vF,EU({fi:'#a7d1b0',su:'#e6a594',se:PALE2,ee:PALE2}),B23+go(G.m,[[30.3,59.95],[29.5,60.4],'vyborg'])+go(G.m,[[33,64],[30.5,64.2]]),M.mk('helsinki','Helsinki','b','cap')+M.mk('vyborg','Vyborg','r','agg')+M.mk('petrograd','Leningrad','r')+M.lab(vF,[26,63.3],'Finland','tag')+M.lab(vF,[36,61],'Soviet Union','tag'));return}
 const y=[1937,1938,1939,1939,1940][i],P=SEATS[y],H=470,el=i<=1?11:0,cs=P.map(()=>LBLUE).concat(Array(el).fill('#c9bfa8'));
 let s=paper(DW,H)+table(360,200,100,cs);
 const n=cs.length,L=P.map((t,j)=>{const [x,yy]=seatXY(360,200,100,n,j);return [x,yy,String(j+1),'wh2 sm']}).concat([[360,200,y,'yr wh2'],[360,400,'permanent: '+P.map((t,j)=>(j+1)+' '+t).join(', '),'sm blue']]);
 if(i===0)L.push([360,430,'Italy leaving','sm red']);
 if(i===3)L.push([360,430,'Soviet Union expelled','sm red']);
 if(i>=3)L.push([360,455,'and the elected members','sm mute']);
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slides 33 to 38: why the League failed, and its legacy ---------- */

/* ---------- slide 33: a League of victors ---------- */
{
const fig=$('#d33'),cap=$('#cap33'),H=480;
$('#s33 .figt').textContent='The peace settlement the League had to defend';
const s=paper(DW,H)+card(20,20,680,440)+sheet(360,150,1.4,true)+
 `<g data-k="de">${man(150,420,1.8,{coat:'#5d6352'})}</g><g data-k="it">${man(360,420,1.8,{coat:'#2f7a45'})}</g><g data-k="fr">${man(570,420,1.8,{coat:'#3d5a96'})}</g>`+
 arr('M180,250Q230,190 300,165','#8a7f6a',3,'ahk')+arr('M360,262V230','#8a7f6a',3,'ahk')+arr('M540,250Q490,190 420,165','#8a7f6a',3,'ahk');
const vb=scene(fig,DW,H,s);
$('.ov',fig).innerHTML=lbx(vb,[360,48],'the treaties of 1919','yr');
const P=[
 {k:'de',x:150,y:300,lab:'Germany',h:'Germany: humiliated',p:'Germany had lost land, colonies and most of its army, and had to accept the blame for the war and pay reparations. It called the treaty a dictated peace, and the League its guardian.',w:'From the start, the League was defending a settlement that a great power wanted to overturn.'},
 {k:'it',x:360,y:300,lab:'Italy',h:'Italy: disappointed',p:'Italy had fought on the winning side but did not get all the land it had been promised. Italians spoke of a ‘mutilated victory’.',w:'A victor with unmet hopes became, under Mussolini, an aggressor.'},
 {k:'fr',x:570,y:300,lab:'France',h:'France: vindictive',p:'France wanted Germany kept weak, and saw the League as a way to hold Germany down rather than to reconcile it.',w:'The League looked to the defeated like a League of victors.'}];
taps(fig,P,vb,p=>{focus(fig,p.k);say(cap,p)});
}

/* ---------- slide 34: the great powers in and out ---------- */
{
const fig=$('#d34'),cap=$('#cap34'),H=520,x0=200,x1=690;
$('#s34 .figt').textContent='When each great power was a member, 1920 to 1946';
const R=[['us','United States',[],'#8b93a3'],['gb','Britain',[[1920,1946]],'#2e6da4'],['fr','France',[[1920,1946]],'#2e6da4'],['it','Italy',[[1920,1937]],'#2f7a45'],['jp','Japan',[[1920,1933]],'#c0503c'],['de','Germany',[[1926,1933]],'#5d6352'],['su','Soviet Union',[[1934,1939]],'#b3312c']];
let s=paper(DW,H)+axis(1920,1946,x0,x1,470,2);
R.forEach(([k,t,ps,c],j)=>{const y=40+j*60;s+=`<g data-k="${k}"><rect x="${x0}" y="${y}" width="${x1-x0}" height="36" rx="6" fill="#e6e1d6"/>`+ps.map(([a,b])=>`<rect x="${yx(a,1920,1946,x0,x1)}" y="${y}" width="${f1(yx(b,1920,1946,x0,x1)-yx(a,1920,1946,x0,x1))}" height="36" rx="6" fill="${c}"/>`).join('')+'</g>'});
const vb=scene(fig,DW,H,s);
$('.ov',fig).innerHTML=[1920,1930,1940].map(y=>lbx(vb,[yx(y,1920,1946,x0,x1),498],y,'sm')).join('')+lbx(vb,[445,78],'never joined','sm mute');
const P=[
 {k:'us',x:100,y:58,lab:'United States',h:'The United States: never',p:'Its President proposed the League, but the Senate refused to ratify the treaty, and the United States never joined.',w:'The League lost the world’s strongest economy, and its money.'},
 {k:'gb',x:100,y:118,lab:'Britain',h:'Britain: 1920 to 1946',p:'A member throughout, and with France the League’s leader. But it would not risk war for distant quarrels.',w:'It acted only where its own interests were at stake.'},
 {k:'fr',x:100,y:178,lab:'France',h:'France: 1920 to 1946',p:'A member throughout, it wanted the League to keep Germany in check, and from 1935 put its friendship with Italy first.',w:'The League became very much a French and British affair.'},
 {k:'it',x:100,y:238,lab:'Italy',h:'Italy: 1920 to 1937',p:'A founder and permanent member, it defied the League over Corfu in 1923, invaded Abyssinia in 1935 and left in 1937.',w:'A permanent member became an aggressor.'},
 {k:'jp',x:100,y:298,lab:'Japan',h:'Japan: 1920 to 1933',p:'A founder and permanent member, it seized Manchuria in 1931 and left when the League condemned it in 1933.',w:'The first great power to walk out.'},
 {k:'de',x:100,y:358,lab:'Germany',h:'Germany: 1926 to 1933',p:'Kept out at first, it joined in 1926 with a permanent seat. Hitler took it out in 1933.',w:'Only seven years inside.'},
 {k:'su',x:100,y:418,lab:'Soviet Union',h:'The Soviet Union: 1934 to 1939',p:'Kept out at first, it joined in 1934 and was expelled in 1939 for attacking Finland.',w:'In the League for only five years.'}];
taps(fig,P,vb,p=>{focus(fig,p.k);say(cap,p)});
}

/* ---------- slide 35: a Covenant without teeth ---------- */
{
const sl=$('#s35'),G=stage(35);
const steps=[
 {lab:'No army',ft:'No army of its own',h:'Lacking teeth',p:'Article 16 asked members to supply troops if needed, but each decided for itself. Changing the Covenant to make the League stronger needed a unanimous vote, so it never happened.',w:'The League could condemn an aggressor, but not stop one.'},
 {lab:'Self-interest',ft:'Collective security against national interest',h:'Friends and enemies',p:'Collective security asked members to act even against a friend, and to defend states they cared little about. Over Abyssinia, Britain and France needed Italy against Germany, so they would not act hard against it.',w:'The League is only as strong as its leading members’ will to resist aggression.'},
 {lab:'Appeasement',ft:'Facing Hitler: appeasement',h:'Giving way',p:'As Germany rearmed, Britain and France gave up collective security for appeasement, giving way to Hitler’s demands to protect their own interests.',w:'The League was left aside in the crises that led to war.'},
 {lab:'Disarm?',ft:'Disarmament against collective security',h:'A contradiction',p:'The League asked members to disarm, yet relied on their armed forces to stop an aggressor.',w:'Disarmament took away the only force that could uphold the League.'},
 {lab:'Pacifism',ft:'‘Peace at any price’',h:'Never again',p:'Haunted by the horrors of the First World War, many people and governments would accept almost anything rather than fight again.',w:'No one would risk a war to punish an aggressor.'}];
chain(sl,steps,i=>{
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=hall(200,380,.8,'#dce8f5')+[420,520,620].map((x,j)=>man(x,380,1.5,{coat:'#6b6a4a',hat:'brodie'})+(j===1?tick(x,230,1.3):redX(x,230,22))).join('');L=[[200,90,'the League','yr'],[520,60,'each member decides','yr']]}
 if(i===1){s+=scales(360,400,1,14,'#dce8f5','#a7d1b0');L=[[170,80,'protect Abyssinia','sm'],[550,80,'keep Italy as a friend','sm']]}
 if(i===2){s+=man(200,380,2.2,{coat:'#3a3a40',hat:'top',mo:true})+man(500,380,2.2,{coat:'#5d6352',mo:'#2a2a2a'})+arr('M290,250H420','#2e6da4',6);L=[[200,60,'Britain and France','yr'],[500,60,'Hitler','yr'],[355,220,'give way','sm']]}
 if(i===3){s+=mgun(200,240,1.2)+arr('M290,240H340','#2e6da4',6)+redX(200,240,50)+hall(520,380,.8,'#dce8f5');L=[[200,370,'disarm','sm'],[520,90,'who defends the League?','sm red']]}
 if(i===4){s+=[140,240,340,440,540].map((x,j)=>man(x,370,1.5,{coat:['#6b5a3a','#3a4a5c','#7a3a3a','#5d6352','#4a3a5a'][j],arms:j===2?'up':'down'})).join('');L=[[360,60,'peace at any price','yr']]}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 36: the Depression and the dictators ---------- */
{
const sl=$('#s36'),G=stage(36);
const vEu=vE(13,49.5,620,440),vAs=vW(112,145,53,33);
const steps=[
 {lab:'1929',ft:'1929: the Great Depression',h:'The crash',p:'The world economic crisis that began in 1929 brought unemployment and falling living standards across the world.',w:'Hard times made people turn to extremists.'},
 {lab:'Dictators',ft:'The 1930s: democracies fail',h:'Dictators',p:'Democracy failed in many countries, and extreme right-wing governments took power, promising work, order and national greatness through conquest.',w:'These were the powers that would break the treaties.'},
 {lab:'1931',ft:'1931: Manchuria',h:'The first seizure',p:'Japan seized Manchuria.',w:'The first breach of the peace by a great power.'},
 {lab:'1936',ft:'March 1936: the Rhineland',h:'Troops on the Rhine',p:'Hitler sent troops into the Rhineland, which the Treaty of Versailles had made a demilitarised zone.',w:'Britain and France did nothing.'},
 {lab:'Mar 1938',ft:'March 1938: Austria',h:'The Anschluss',p:'German troops marched into Austria, and Hitler annexed it to Germany, which the peace treaties forbade.',w:'Another treaty broken, without resistance.'},
 {lab:'Oct 1938',ft:'October 1938: the Sudetenland',h:'Munich',p:'At Munich, Britain and France agreed that Germany should take the Sudetenland, the German-speaking borderlands of Czechoslovakia. The League was not even consulted.',w:'Appeasement reached its height, outside the League.'},
 {lab:'1939',ft:'September 1939: war',h:'The League’s purpose fails',p:'When Germany invaded Poland in September 1939, Britain and France declared war. The League had failed to prevent another world war.',w:'Its primary purpose had failed.'},
 {lab:'In short',ft:'Why the League failed, in short',h:'Unwilling powers, fallen democracies',p:'The League failed not only because the United States stayed out or because its Covenant was weak, but because the great powers would not apply sanctions except where it suited them, and because democracy, on which it was built, collapsed in half the world within a decade.',w:'An international body is only as strong as its members’ will.'}];
chain(sl,steps,i=>{
 if(i===2){G.world(vAs,c=>c==='Japan'||c==='North Korea'||c==='South Korea'?'#9aa3b5':c==='China'?'#efd9a8':'','',WM.mk('mukden','Mukden','r','agg')+WM.lab(vAs,[126.5,47.2],'Manchuria','tag')+WM.lab(vAs,[136.5,36],'Japan','tag sm'),WM.h('manchukuo','#e6a594','solid'));return}
 if(i>=3&&i<=6){const D3='#9aa3b5';const o={de2:D3,saar:D3,fr2:'#cfd9ec',cs:i>=5?'#e6d1a8':'#e6d1a8',pl:i===6?'#e6d1a8':PALE,at:i>=4?D3:'#e6d1a8',sudet:i>=5?D3:''};if(!o.sudet)delete o.sudet;
  let over=B36+(i===3?`<path class="hreg" d="${E.H.rhine}" style="fill:#c0503c;opacity:.55"/>`:''),lab=M.mk('berlin','Berlin','r','cap')+M.lab(vEu,[10.4,51.4],'Germany','tag');
  if(i===3)lab+=M.lab(vEu,[6.3,50.4],'Rhineland','tag sm');
  if(i===4){lab+=M.mk('vienna','Vienna','r','agg');over+=go(G.m,['munich',[13.5,48.25],'vienna'])}
  if(i===5){lab+=M.mk('munich','Munich','b')+M.mk('prague','Prague','b')+M.lab(vEu,[13.6,50.78],'Sudetenland','tag sm')}
  if(i===6){lab+=M.mk('warsaw','Warsaw','b','agg');over+=go(G.m,['berlin',[17,52.4],'warsaw'])+go(G.m,[[18.5,50.3],[20.4,51.2],'warsaw'])}
  G.map(vEu,EU(o),over,lab);return}
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){s+=factory(170,380,1.2,true)+[380,450,520,590].map((x,j)=>man(x,380,1.5,{coat:['#5d6352','#6b5a3a','#3a4a5c','#7a3a3a'][j],hat:'cap'})).join('');L=[[170,60,'factories closed','yr'],[485,60,'the unemployed','yr']]}
 if(i===1){s+=[[150,'#5d6352'],[290,'#1d1d22'],[430,'#4a4f58'],[570,'#6b5a3a']].map(([x,c])=>man(x,380,1.8,{coat:c,hat:'cap'})).join('')+sheet(360,130,.9,true);L=[[360,410,'extreme right-wing governments','sm']]}
 if(i===7){[['great powers unwilling',185,110],['democracy collapsed',535,110],['the United States absent',185,300],['a weak Covenant',535,300]].forEach(([t,x,y],j)=>{s+=card(x-155,y-60,310,120,j<2?'#f3dcd6':'#efe6d2');L.push([x,y,t,j<2?'':'sm'])})}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- slide 37: from the League to the United Nations ---------- */
{
const sl=$('#s37'),G=stage(37);
const steps=[
 {lab:'1943',ft:'1943: the Tehran Conference',h:'A new body',p:'In the middle of the war, Roosevelt, Churchill and Stalin agreed at Tehran to create a new body, the United Nations, to replace the League and to be more effective.',w:'The Allies chose to start again rather than revive the League.'},
 {lab:'1945',ft:'1945: the United Nations is founded',h:'The Charter',p:'The Charter of the United Nations was signed at San Francisco in June 1945, and the UN came into being in October 1945.',w:'This time the United States and the Soviet Union were members from the start.'},
 {lab:'April 1946',ft:'April 1946: the League’s last Assembly, Geneva',h:'The League dissolved',p:'The League’s Assembly met for the last time in Geneva in April 1946 and dissolved the League. Its buildings, money and work passed to the United Nations; the Palais des Nations became the UN’s office in Geneva.',w:'The League ended, but its work went on.'},
 {lab:'Compare',ft:'The League and the UN compared',h:'Lessons learned',p:'In the League, decisions needed unanimity, and nothing bound the members. In the UN, decisions of the Security Council bind all members, and need no unanimity, though its five permanent members each have a veto.',w:'The UN was designed to avoid the League’s weaknesses.'},
 {lab:'Legacy',ft:'What the League left behind',h:'A rich legacy',p:'The League made international affairs a matter of permanent institutions. It fought opium trafficking, epidemics, slavery and child labour, found homes for refugees, ran plebiscites, supervised colonial powers in the mandates, and gave a voice to small nations.',w:'It failed in its first purpose, but it changed how the world works together.'}];
chain(sl,steps,i=>{
 const H=440;let s=paper(DW,H)+card(20,20,680,400),L=[];
 if(i===0){[['Roosevelt',180,{coat:'#3a3a40',specs:true}],['Churchill',360,{coat:'#2a2a2e',hat:''}],['Stalin',540,{coat:'#8a8a6a',mo:'#2a2a2a',hair:'#3a3a3a'}]].forEach(([t,x,o])=>{s+=man(x,370,1.8,o);L.push([x,400,t,'sm'])});L.push([360,60,'Tehran, 1943','yr'])}
 if(i===1){s+=sheet(360,220,2.3,true);L=[[360,60,'the United Nations Charter','yr'],[360,410,'San Francisco, June 1945','sm']]}
 if(i===2){s+=hall(200,380,.85,'#d9d2c3')+arr('M310,300H400','#2e6da4',7)+hall(520,380,.85,'#dce8f5');L=[[200,90,'League of Nations','yr'],[520,90,'United Nations','yr'],[360,410,'the Palais des Nations passes on','sm']]}
 if(i===3){s=paper(DW,H)+card(20,20,330,400,'#efe6d2')+card(370,20,330,400,'#dce8f5');L=[[185,60,'League','yr'],[535,60,'United Nations','yr'],[185,170,'unanimity needed','sm'],[185,250,'no one bound','sm'],[185,330,'no army','sm'],[535,170,'majority decides','sm'],[535,250,'Security Council binds all','sm'],[535,330,'five vetoes','sm']]}
 if(i===4){['institutions','health','refugees','slavery','mandates','small nations'].forEach((t,j)=>{const x=135+(j%3)*225,y=130+Math.floor(j/3)*160;s+=card(x-95,y-55,190,110,'#dce8f5');L.push([x,y,t,'sm'])})}
 G.dia(DW,H,s,labs(L));
});
}

/* ---------- the recall cards and the deck ---------- */
Story.start({slug:'the-league-of-nations',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['When was the League of Nations established, and where was it based?','On 10 January 1920, in Geneva, Switzerland.'],
 ['How was the League created?','By its Covenant, 26 articles long, which was Part I of the Treaty of Versailles.'],
 ['Who proposed a ‘league of peace’ in 1795?','Immanuel Kant, in his essay Perpetual Peace.'],
 ['What did the Hague Conventions of 1899 and 1907 do?','They set out laws of war and war crimes, the first multilateral treaties on the conduct of war, and set up the Permanent Court of Arbitration.'],
 ['Who coined the term ‘League of Nations’?','Goldsworthy Lowes Dickinson, a British political scientist, in 1914.'],
 ['What did Articles 10 and 16 of the Covenant provide?','Article 10: members would respect and preserve each other’s borders and independence against attack. Article 16: a member that went to war against the Covenant was at war with all, and faced sanctions.'],
 ['Why did the United States never join the League?','The Senate, led by isolationists under Henry Cabot Lodge, refused to ratify the treaty, fearing that Article X would drag America into foreign wars.'],
 ['What were the League’s main organs?','The Assembly, the Council and the Secretariat, with the Permanent Court of International Justice and the International Labour Organisation.'],
 ['Who were the first permanent members of the Council?','Britain, France, Italy and Japan.'],
 ['How was the Åland Islands dispute settled in 1921?','The islands stayed with Finland, with protection for the Swedish-speaking islanders and no troops or forts.'],
 ['What happened in the Corfu Incident of 1923?','Italy occupied Corfu after General Tellini was murdered; the Conference of Ambassadors, not the League, decided, and Greece paid 50 million lire.'],
 ['How did the League deal with the Greek invasion of Bulgaria in 1925?','It ordered a ceasefire and withdrawal, and Greece paid Bulgaria £45,000.'],
 ['What did the Lytton Commission find, and what followed?','That Japan’s seizure of Manchuria was not self-defence. The Assembly adopted its report by 42 to 1 in 1933, and Japan left the League.'],
 ['Why did the sanctions against Italy fail in 1935–36?','Oil was not banned and the Suez Canal stayed open; Britain and France wanted Italy as a friend against Germany; the sanctions were lifted in July 1936.'],
 ['What was the Nansen passport?','An identity document, recognised by many governments, for stateless refugees.'],
 ['What was the result of the Saar plebiscite of 1935?','About nine in ten voters chose Germany, and the Saar was returned to Germany on 1 March 1935.'],
 ['Which country was expelled from the League, and why?','The Soviet Union, in December 1939, for invading Finland.'],
 ['Where were the first UN-style peacekeepers seen?','At Leticia, in 1933–34, where soldiers wore the League’s armband.'],
 ['Give four reasons why the League failed.','It was a ‘League of Victors’ defending the peace treaties; unanimity and the absence of great powers; a Covenant without an army; and the world economic crisis, which brought dictators to power.'],
 ['Which League bodies passed to the United Nations?','The ILO, the Permanent Court of International Justice (as the International Court of Justice) and the Health Organisation (as the World Health Organisation).']]});
}
