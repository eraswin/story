/* The Russian Revolution and the Soviet Union: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: D.e, Europe and West Asia in a Lambert conformal conic projection, with the states of 1853,
   1914, 1923, 1939, the Cold War and 1991 built from today's units (A = region shapes, G = each state or group as a list of them,
   L = border lines of each era, stored once with a mask of the eras they belong to); D.r, northern Eurasia in its own Lambert
   projection, with the Russian Empire, the Soviet Union of 1922 and the fifteen republics; and D.w, the world in Miller. */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const E=D.e,W=D.w,RR=D.r;
/* the projections of map-data.js: a longitude and latitude to x, y */
const llE=(lon,lat)=>{const t=E.n*(lon-E.L0)*Math.PI/180,r=E.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),E.n);return [f1(E.R*r*Math.sin(t)+E.xo),f1(E.R*(r*Math.cos(t)-E.rt))]};
const llR=(lon,lat)=>{const t=RR.n*(lon-RR.L0)*Math.PI/180,r=RR.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),RR.n);return [f1(RR.R*r*Math.sin(t)+RR.xo),f1(RR.R*(r*Math.cos(t)-RR.rt))]};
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
  /* border lines of an era: b14, b23, bcw (the Cold War) or b91 (1991) */
  bl:(k,cls='sline')=>{const i=E.LE.indexOf(k);return `<path class="${cls}" d="${Object.keys(E.L).filter(m=>m[i]==='1').map(m=>E.L[m]).join('')}"/>`},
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
   rus(vb,under,over,lab){m.hidden=false;if(d)d.hidden=true;RU.build(m,vb,under,over);$('.ov',m).innerHTML=lab;RU.place($('.ov',m),vb);routes(m,[0],[0]);return vb},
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
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/>`+Object.entries(W.cs).map(([k,d])=>`<path class="wc" data-c="${k}" d="${d}" style="fill:${fill(k)||'var(--land)'}"/>`).join('')+
     mid+over;
    return svg;
  },
  /* a hand-drawn region (Manchukuo is clipped to China) */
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
const B14=M.bl('b14'),B23=M.bl('b23'),BCW=M.bl('bcw'),B91=M.bl('b91');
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



/* ---------- maps of northern Eurasia (frame r) ---------- */
$('#landR').setAttribute('d',RR.land);
const rpt=c=>typeof c==='string'?RR.C[c]:llR(...c);
const rgp=k=>RR.G[k].map(a=>RR.A[a]).join('');
const RU={
  pt:rpt,P:(...a)=>a.map(rpt),
  build(fig,vb,under='',over=''){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
    svg.setAttribute('viewBox',vb.join(' '));svg.style.setProperty('--rw',f1(vb[2]/180));
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker>`+
     `<marker id="${ah}c" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#4b5566"/></marker>`+
     `<marker id="${ah}a" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#2f6b3a"/></marker></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/><use href="#landR" class="land"/><g clip-path="url(#clipR)"><g class="rgns">${under}</g></g><path class="lake" d="${RR.lakes}"/><path class="riv" d="${RR.rivers}"/><use href="#landR" class="coast" style="stroke-width:${(vb[2]/750).toFixed(3)}"/>${over}`;
    return svg;
  },
  rg:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${[].concat(k).map(rgp).join('')}" style="fill:${fill}"/>`,
  h:(k,fill,cls='')=>`<path class="rgn ${cls}" d="${RR.H[k]}" style="fill:${fill}"/>`,
  bl:(k='b91',cls='sline')=>`<path class="${cls}" d="${RR.L[k]}"/>`,
  mk:(c,t,a='r',cls='',k='')=>`<span class="mk ${cls} a-${a}"${k?` data-k="${k}"`:''} data-p="${rpt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='sea',k='')=>`<span class="lb ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,rpt(c))}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
/* a view of frame r: a box of w by h units centred on a longitude and latitude (1° of latitude = 12 units) */
const vR=(lon,lat,w,h)=>{const [x,y]=llR(lon,lat);return [f1(x-w/2),f1(y-h/2),w,h]};
const goR=(fig,pts,cls='',head=true,c='')=>`<path class="route ${cls}" data-s="0" pathLength="1" d="${route(RU.P(...pts))}"${head?` style="${arrow(fig,c)}"`:''}/>`;
const RAIL=(...ks)=>ks.map(k=>`<path class="rail" d="${RR.L[k]}"/>`).join('');
const VUSSR=[245,-60,945,640];
/* the fifteen republics, each in its own shade */
const SOV15=['rus','ukr','blr','mda','ltu','lva','est','geo','arm','aze','kaz','uzb','tkm','kgz','tjk'];
const NB=['fin','pol','mng','chn','prk','kor','jpn','afg','irn','tur','pak','ind','npl','nor','swe','rou','irq','syr','svk','hun','bgr'];
const RNB=(o={},base=PALE)=>NB.map(k=>RU.rg(k,o[k]||base)).join('');

/* ---------- Europe of each era: every state pale, the ones a step is about in colour ---------- */
const S14=['fr','de','ah','ru','it','gb','es','pt','ch','nl','be','lu','dk','no','se','ro','bg','rs','me','alb','gr','dod','ot','cy','mt','eg','lby','naf','sah','irn','kw','arab'];
const CW=['gdr','frg','pol','cssr','hun','rou','bgr','alb','aut','yug','su45','grc','tur','ita','fi','se','no','dk2','gb2','ie','fr2','es','pt','ch','nl','be','lu','cy','mt','eg','lby','naf','sah','irn','kw','sau','syr','lbn','pal','jor','irq'];
const M91=CW.filter(k=>!['gdr','frg','cssr','yug','su45'].includes(k)).concat(['de90','cz','sk','svn','hrv','bih','srb','mne','mkd','ru91','ua91','by','md','lt','lv','ee','geo','arm','aze','kaz']);
const ERA=(list)=>(o={},base=PALE)=>list.map(k=>M.rg(k,o[k]||base)).join('')+Object.keys(o).filter(k=>!list.includes(k)&&o[k]).map(k=>M.rg(k,o[k])).join('');
const E14=ERA(S14),ECW=ERA(CW),E91=ERA(M91);
/* colours of the story's maps */
const FOCUS='#e9b44c',FREE='#8cc49a';
const RUSF='#e6a58c',RUS2='#f3cdbd',SATF='#f5dccb',WESTF='#d3dec4',WHITEF='#b8bfcc',GERF='#98a0ae',YUGF='#e8d49a',NEUF='#d9d2bf',GREENF='#a7d1b0',LILAC='#cbb8e0';
/* the Cold War: the Soviet Union, its satellites, the West and the rest */
const SATS=['gdr','pol','cssr','hun','rou','bgr'];
const WEST=['frg','fr2','gb2','ita','nl','be','lu','dk2','no','pt','grc','tur'];
const COLD=(o={})=>{const c={su45:RUSF};SATS.forEach(k=>c[k]=SATF);WEST.forEach(k=>c[k]=WESTF);c.yug=YUGF;c.alb=YUGF;return ECW(Object.assign(c,o))};

/* ---------- drawn things for the diagrams ---------- */
const DW=720;
const labs=L=>vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join('');
const box=(x,y,w,h,f='#f6f1e4')=>card(x-w/2,y-h/2,w,h,f);
const RDF='#c4271c';
/* people: the Tsar, a noble, a priest, a peasant, a worker, a soldier, a sailor, and the leaders */
const tsar=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3b4a5c',legs:'#2a2a2e',hat:'crown',beard:'#7a5a3a',mo:'#7a5a3a',sash:'#b3243b',...o});
const noble=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2a2a2e',legs:'#2a2a2e',hat:'top',mo:true,...o});
const priest=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2a2a2e',robe:true,beard:'#6b6b6b',hat:'scarf',hatc:'#2a2a2e',...o});
const peasant=(x,y,s=1,o={})=>man(x,y,s,{coat:'#9a7a52',legs:'#5a4a3a',beard:'#7a5a3a',hat:'cap',hatc:'#5a4a3a',...o});
const baba=(x,y,s=1,o={})=>man(x,y,s,{coat:'#b3243b',robe:true,hat:'scarf',hatc:'#e2b648',...o});
const worker=(x,y,s=1,o={})=>man(x,y,s,{coat:'#4a5560',legs:'#33383f',hat:'cap',hatc:'#33383f',mo:true,...o});
const soldier=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8a8a6a',legs:'#6b6248',hat:'cap',hatc:'#6b6b50',rifle:true,...o});
const sailor=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2b3a5c',legs:'#1d1d22',hat:'cap',hatc:'#1d1d22',rifle:true,...o});
const lenin=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3a3a40',legs:'#2a2a2e',hat:'cap',hatc:'#2a2a2e',beard:'#8a5a3a',mo:'#8a5a3a',...o});
const stalin=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8a8a6a',legs:'#6b6248',mo:'#2a2a2a',hair:'#3a3a3a',...o});
const trotsky=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3a3a40',legs:'#2a2a2e',specs:true,beard:'#2a2a2a',hair:'#2a2a2a',...o});
const suit=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3a3a40',legs:'#2a2a2e',...o});
/* buildings and things */
const star=(x,y,r=20,c=GOLD)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;return (i?'L':'M')+f1(x+Math.cos(a)*q)+','+f1(y+Math.sin(a)*q)}).join('')}Z" fill="${c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
const redflag=(x,y,s=1,w=110,h=70)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V${h+90}" stroke="#5b4a3a" stroke-width="5"/><path d="M0,0Q${w/2},${-10} ${w},4V${h+4}Q${w/2},${h-6} 0,${h}Z" fill="${RDF}" stroke="${INK}" stroke-width="2"/>${star(24,22,13)}</g>`;
const church=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-44" y="-92" width="88" height="92" fill="#f1ebdd" stroke="${INK}" stroke-width="3"/><path d="M-14,0V-34Q0,-48 14,-34V0Z" fill="#8a6a4a" stroke="${INK}" stroke-width="2"/><rect x="-18" y="-132" width="36" height="40" fill="#f1ebdd" stroke="${INK}" stroke-width="3"/><path d="M-22,-132Q-28,-154 0,-176Q28,-154 22,-132Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><path d="M0,-176V-202M-10,-192H10M-7,-184L7,-181" stroke="${INK}" stroke-width="3"/></g>`;
const kremlin=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-90" y="-60" width="180" height="60" fill="#b5523a" stroke="${INK}" stroke-width="3"/>${[-80,-56,-32,-8,16,40,64].map(a=>`<path d="M${a},-60V-72L${a+8},-66L${a+16},-72V-60" fill="#b5523a" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="-20" y="-130" width="40" height="70" fill="#b5523a" stroke="${INK}" stroke-width="3"/><path d="M-24,-130L0,-188L24,-130Z" fill="#3f6b4a" stroke="${INK}" stroke-width="3"/><path d="M0,-188V-198" stroke="${INK}" stroke-width="2"/>${star(0,-208,13,RDF)}<path d="M-10,-60V-80Q0,-92 10,-80V-60" fill="#3a2a20"/></g>`;
const palace=(x,y,s=1,c='#7fae96')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-90" width="300" height="90" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="-150" y="-100" width="300" height="10" fill="#f1ebdd" stroke="${INK}" stroke-width="2"/>${Array.from({length:13},(_,i)=>`<rect x="${-140+i*23}" y="-80" width="10" height="${i%2?28:30}" fill="#f1ebdd" stroke="${INK}" stroke-width="1.2"/><rect x="${-140+i*23}" y="-40" width="10" height="26" fill="#f1ebdd" stroke="${INK}" stroke-width="1.2"/>`).join('')}<path d="M-30,0V-24Q0,-40 30,-24V0" fill="#3a2a20"/></g>`;
const train=(x,y,s=1,c='#3a3f48')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0V-40H-60V-70H-30V-40H0V0Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-110,-40V-62H-86V-40" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="-56" width="110" height="56" rx="4" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/>${[28,58,88].map(a=>`<rect x="${a}" y="-46" width="20" height="16" fill="#f2d27a" stroke="${INK}" stroke-width="2"/>`).join('')}${[-100,-70,-30,30,100].map(a=>`<circle cx="${a}" cy="4" r="11" fill="#2a2620" stroke="#8a8f96" stroke-width="3"/>`).join('')}<path d="M-102,-66Q-96,-88 -110,-100" fill="none" stroke="#8a8f96" stroke-width="9" stroke-linecap="round" opacity=".7"/></g>`;
const tractor=(x,y,s=1,c='#b5523a')=>`<g transform="translate(${x},${y}) scale(${s})"><circle cx="-40" cy="-30" r="30" fill="#2a2620" stroke="#6b6b6b" stroke-width="5"/><circle cx="40" cy="-14" r="14" fill="#2a2620" stroke="#6b6b6b" stroke-width="4"/><path d="M-50,-50H50V-28H-50Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-36,-50V-86H-6V-50" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M30,-50V-72" stroke="${INK}" stroke-width="6"/></g>`;
const wheat=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})">${[-14,-7,0,7,14].map((a,i)=>`<path d="M${a*.3},0Q${a*.6},-40 ${a*1.6},-70" fill="none" stroke="#a8841a" stroke-width="3"/><ellipse cx="${a*1.6}" cy="-80" rx="6" ry="14" transform="rotate(${a*2} ${a*1.6} -80)" fill="${GOLD}" stroke="#8a6512" stroke-width="1.5"/>`).join('')}<path d="M-12,-24H12" stroke="#8a6512" stroke-width="5"/></g>`;
const tower=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,0L-16,-120M26,0L16,-120M-22,-40H22M-19,-80H19M-26,0L19,-80M26,0L-19,-80" stroke="#5b4a3a" stroke-width="5" fill="none"/><rect x="-30" y="-150" width="60" height="30" fill="#7a6a52" stroke="${INK}" stroke-width="3"/><path d="M-36,-150L0,-172L36,-150Z" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/><path d="M30,-140L80,-100" stroke="#f2d27a" stroke-width="7" opacity=".7"/></g>`;
const missile=(x,y,s=1,c='#c9ced6')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0V-120Q0,-160 14,-120V0Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-14,-20L-30,0H-14ZM14,-20L30,0H14Z" fill="#8a8f96" stroke="${INK}" stroke-width="2.5"/><path d="M-14,-96H14" stroke="${RDF}" stroke-width="6"/></g>`;
const wallB=(x0,x1,y,h=80)=>{let o=`<rect x="${x0}" y="${y-h}" width="${x1-x0}" height="${h}" fill="#b9b4a8" stroke="${INK}" stroke-width="3"/>`;for(let x=x0+40;x<x1;x+=40)o+=`<path d="M${x},${y-h}V${y}" stroke="#8a857a" stroke-width="2"/>`;return o+`<path d="M${x0},${y-h}H${x1}" stroke="#8a857a" stroke-width="12" stroke-linecap="round"/>`};
const bread=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-50,0Q-56,-40 0,-44Q56,-40 50,0Z" fill="#c98a3a" stroke="${INK}" stroke-width="3"/><path d="M-24,-30L-14,-16M-2,-34L8,-20M20,-30L30,-16" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/></g>`;
const news=(x,y,s=1,stamp='')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-44" y="-58" width="88" height="116" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/><rect x="-36" y="-50" width="72" height="18" fill="${INK}"/>${[-20,-8,4,16,28,40].map(v=>`<path d="M-34,${v}H${v%24?34:6}" stroke="#8a7f6a" stroke-width="3"/>`).join('')}${stamp?`<path d="M-50,40L50,-40" stroke="${RDF}" stroke-width="10" opacity=".85"/>`:''}</g>`;
const reactor=(x,y,s=1,broken=false)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-90" y="-80" width="180" height="80" fill="#c9c4b8" stroke="${INK}" stroke-width="3"/><rect x="20" y="-170" width="28" height="90" fill="#e8e2d0" stroke="${INK}" stroke-width="3"/><path d="M20,-150H48M20,-120H48" stroke="${RDF}" stroke-width="6"/>${broken?`<path d="M-90,-80L-60,-104L-40,-86L-20,-112L0,-80Z" fill="#6b665c" stroke="${INK}" stroke-width="2.5"/><path d="M-50,-110Q-80,-160 -40,-190Q-10,-220 -30,-250" fill="none" stroke="#8a8f96" stroke-width="22" stroke-linecap="round" opacity=".6"/>`:''}</g>`;
const boom=(x,y,r=40,c='#e8732a')=>`<path d="${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,q=i%2?r*.5:r;return (i?'L':'M')+f1(x+Math.cos(a)*q)+','+f1(y+Math.sin(a)*q)}).join('')}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r*.3}" fill="${GOLD}"/>`;
const coins=(x,y,n,c=GOLD)=>Array.from({length:n},(_,i)=>`<ellipse cx="${x}" cy="${y-i*9}" rx="26" ry="8" fill="${c}" stroke="#8a6512" stroke-width="2"/>`).join('');
const globe=(x,y,r=60,c='#b5cbd9')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${r*.45}" ry="${r}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x-r},${y}H${x+r}M${x-r*.87},${y-r/2}H${x+r*.87}M${x-r*.87},${y+r/2}H${x+r*.87}" stroke="${INK}" stroke-width="2"/>`;
const desk=(x,y,w=260)=>`<rect x="${x-w/2}" y="${y-14}" width="${w}" height="14" fill="#8a6a4a" stroke="${INK}" stroke-width="2.5"/><path d="M${x-w/2+16},${y}V${y+50}M${x+w/2-16},${y}V${y+50}" stroke="#5b4a3a" stroke-width="7"/>`;
const pyramid=(x,y,w,h,rows,cols)=>rows.map((t,i)=>{const ww=w*(i+1)/rows.length,yy=y+i*h/rows.length;return `<path d="M${x-ww/2},${yy+h/rows.length}H${x+ww/2}L${x+ww/2-w/rows.length/2},${yy}H${x-ww/2+w/rows.length/2}Z" fill="${cols[i]}" stroke="${INK}" stroke-width="2.5"/>`}).join('');
/* a horizontal bar chart: rows of [label, value, colour]; returns svg and labels */
const hbars=(x0,y0,w,rows,max,rowh=54)=>{let s='',L=[];rows.forEach(([t,v,c],i)=>{const y=y0+i*rowh;s+=bar(x0,y,w,rowh*.5,v,max,c);L.push([x0-12,y+rowh*.25,t,'sm l2'])});return [s,L]};
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- slides 1 to 8: old Russia and the causes of the revolution ---------- */
const DH=440;
const khrush=(x,y,s=1,o={})=>suit(x,y,s,{coat:'#4a4a50',...o});
const brezh=(x,y,s=1,o={})=>suit(x,y,s,{coat:'#2a2a2e',hair:'#3a3a3a',...o});
const gorby=(x,y,s=1,o={})=>suit(x,y,s,{coat:'#3a3a40',...o});
/* a diagram on paper with a card behind: draw(s) adds to the svg, L collects labels */
const sheetD=(H=DH,f='#f6f1e4')=>paper(DW,H)+card(20,20,DW-40,H-40,f);
const chainArrow=(x1,y,x2,c='#9b2c12')=>arr(`M${x1},${y}H${x2}`,c,6,c==='#9b2c12'?'ahr':'ahd');

/* ---------- slide 1: 1917 to 1939 ---------- */
{
const sl=$('#s1'),G=stage(1);
const ERAS=[[1917,1924,'Lenin, 1917 to 1924',lenin],[1924,1939,'Stalin, from 1924',stalin]];
const steps=[
 {lab:'1917',ft:'1917: two revolutions',h:'The Tsar falls, then the liberals',p:'In March 1917 the Tsar was overthrown and a liberal Provisional Government took over. In November the Bolsheviks, led by Lenin, overthrew it in turn.',w:'The first communist state in the world was born.',e:0},
 {lab:'1922',ft:'1922: the Soviet Union',h:'A union of republics',p:'After three years of civil war, the Bolsheviks founded the Union of Soviet Socialist Republics in December 1922. One party, the Communist Party, ruled it.',w:'A new kind of state, ruled in the name of the workers.',e:0},
 {lab:'1924',ft:'1924 to 1939: Stalin',h:'Stalin’s dictatorship',p:'After Lenin’s death in 1924, Stalin won the struggle to succeed him. He industrialised the country by force, collectivised farming and purged millions. In August 1939, on the eve of the Second World War, he made a pact with Hitler.',w:'By 1939 the Soviet Union was an industrial power, built at a terrible cost.',e:1}];
chain(sl,steps,i=>{
 const x0=60,x1=660,y=110,X=t=>yx(t,1917,1939,x0,x1);
 let s=sheetD(),L=[];
 ERAS.forEach(([a,b,t],j)=>{s+=`<rect x="${X(a)}" y="${y-26}" width="${X(b)-X(a)}" height="52" fill="${j===steps[i].e?'#c4451c':'#e9dccb'}" stroke="${INK}" stroke-width="2"/>`;});
 s+=`<path d="M${x0},${y+40}H${x1}" stroke="${INK}" stroke-width="3"/>`;
 [1920,1925,1930,1935].forEach(t=>{s+=`<path d="M${X(t)},${y+32}V${y+48}" stroke="${INK}" stroke-width="2.5"/>`;L.push([X(t),y+66,''+t,'sm'])});
 const c=steps[i];const xx=X(+c.lab);s+=`<path d="M${xx},${y+30}V${y+90}" stroke="#9b2c12" stroke-width="4"/>`;
 if(i===0){s+=redflag(280,240,1.3)+lenin(470,400,1.6);L.push([470,420,'Lenin','sm'])}
 else if(i===1){s+=redflag(240,240,1.1)+star(470,320,60,RDF)}
 else{const [a,b,t,f]=ERAS[c.e];s+=f(360,400,1.8);L.push([360,420,t,'sm'])}
 L.push([X(+c.lab),y-46,c.lab,'yr red']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 2: from Kievan Rus' to the Romanovs ---------- */
{
const sl=$('#s2'),G=stage(2);
const vK=vE(31,50,1000,900);
const steps=[
 {lab:'800s',ft:'The 800s: Kievan Rus’',h:'The first Russian state',p:'The first Russian state grew up in the 800s around Kiev, on the rivers that linked the Baltic Sea to the Black Sea and to Byzantium. Its people were East Slavs and Finnic peoples.',w:'Its trade and its faith came from the south, from Byzantium.'},
 {lab:'988',ft:'988: Prince Vladimir is baptised',h:'Christianity from Byzantium',p:'Prince Vladimir the Great of Kiev was baptised and made Eastern Orthodox Christianity, the faith of Byzantium, the faith of his people.',w:'From then on, Church and state in Russia were closely bound together.'},
 {lab:'Tsar',ft:'Caesar becomes ‘tsar’',h:'The Tsar',p:'The rulers of Moscow took the title tsar, the Russian form of the Latin Caesar. Ivan IV was the first to be crowned Tsar, in 1547. The Tsar headed both the state and the Russian Orthodox Church.',w:'Nothing in Russia could check the Tsar’s power.'},
 {lab:'1613',ft:'1613: the Romanovs',h:'The last dynasty',p:'In 1613 the Romanov family came to the throne. It ruled Russia for more than three hundred years, until the revolution of 1917.',w:'The dynasty that the revolution would overthrow.'},
 {lab:'1914',ft:'The Russian Empire in 1914',h:'A sixth of the world’s land',p:'By 1914 the Tsars ruled from Poland and Finland to the Pacific: about a sixth of the land of the world. Some 165 million people lived there, of more than a hundred nationalities.',w:'A vast empire, the most conservative of the great powers of Europe.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vK,E14({ru:RUS2}),go(G.m,['novgorod','kiev',[31.5,46.6],'constantinople']),M.mk('kiev','Kiev','r','cap big')+M.mk('novgorod','Novgorod','r')+M.mk('constantinople','Constantinople (Byzantium)','r')+M.lab(vK,[20,57.5],'Baltic Sea','sea')+M.lab(vK,[34.5,43.3],'Black Sea','sea'));return}
 if(i===4){G.rus(VUSSR,RU.rg('ru14',RUSF)+RNB({}),RU.bl(),RU.mk('petrograd','St Petersburg','r','cap')+RU.mk('moscow','Moscow','b')+RU.mk('vladivostok','Vladivostok','l')+RU.lab(VUSSR,[95,62],'Russian Empire','tag')+RU.lab(VUSSR,[100,43],'China','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=church(520,380,1.3)+man(240,390,1.9,{coat:'#8a2a2a',hat:'crown',beard:'#8a6a3a',robe:true})+arr('M330,300Q420,250 440,300','#2f4f93',5);L=[[240,90,'Prince Vladimir','yr'],[520,90,'the Orthodox Church','yr'],[380,410,'Kiev, 988','sm']]}
 if(i===2){s+=tsar(360,400,2)+church(570,400,1)+crown(150,300,1.6);L=[[360,70,'the Tsar','yr'],[150,370,'head of the state','sm'],[570,90,'head of the Church','sm']]}
 if(i===3){s+=crown(360,220,3);L=[[360,340,'Romanov Tsars','yr'],[360,380,'1613 to 1917','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 3: the Decembrists, Nicholas I and the Crimean War ---------- */
{
const sl=$('#s3'),G=stage(3);
const vC=vE(31.5,44.2,700,520);
const steps=[
 {lab:'1812–15',ft:'1812 to 1815: the army sees the West',h:'Officers who saw Paris',p:'Russian officers who chased Napoleon’s armies back to Paris saw the freer life of the West, with its constitutions and its law courts.',w:'They came home wanting the same for Russia.'},
 {lab:'Dec 1825',ft:'December 1825: the Decembrists',h:'A revolt for a constitution',p:'When Alexander I died, young noble officers led about 3,000 soldiers into Senate Square in St Petersburg, demanding a constitution. Nicholas I’s cannon broke them up. Five leaders were hanged and more than a hundred sent to Siberia.',w:'The first open revolt against autocracy.'},
 {lab:'1833',ft:'Official nationality: three loyalties',h:'Orthodoxy, Autocracy, Nationality',p:'Nicholas I taught his subjects three loyalties: to the Orthodox Church, to the Tsar’s absolute rule and to Russian nationality and culture, held to be better than the West’s.',w:'Russia’s answer to the ideas of the West was obedience.'},
 {lab:'Police',ft:'The Third Section: a secret police',h:'Spies everywhere',p:'A secret police, the Third Section of the Tsar’s own chancellery, set up in 1826, spied on suspects and enforced the Tsar’s will.',w:'Repression became part of the system of government.'},
 {lab:'1853–56',ft:'1853 to 1856: the Crimean War',h:'Defeat in the Crimea',p:'Russia went to war with the Ottoman Empire, and Britain, France and Sardinia joined the Ottomans. Their armies besieged the naval base of Sevastopol, in the Crimea, which fell in 1855. Nicholas I died during the war.',w:'Defeat showed how far Russia lagged behind the West.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vC,E14({ru53:RUSF,ot53:'#e8d49a'}),go(G.m,['constantinople',[31.0,43.6],[33.2,44.5]]),M.mk('sevastopol','Sevastopol','l','agg big')+M.mk('constantinople','Constantinople','b')+M.mk('balaklava','','r')+M.lab(vC,[37.5,47.8],'Russia','tag')+M.lab(vC,[35.5,39.4],'Ottoman Empire','tag')+M.lab(vC,[34.0,43.4],'Black Sea','sea'));return}
 let s=sheetD(),L=[];
 if(i===0){[150,250,350,450].forEach((x,j)=>s+=soldier(x,390,1.4,{flip:false}));s+=arr('M520,300H620','#2f4f93',6);L=[[300,80,'Russian officers in Paris, 1814','yr'],[600,250,'home','sm']]}
 if(i===1){[120,180,240,300,360].forEach(x=>s+=soldier(x,390,1.3));s+=fgun(560,370,1.2)+boom(470,300,26);L=[[240,80,'Decembrists','yr'],[560,80,'Nicholas I’s guns','yr'],[360,130,'Senate Square, St Petersburg','sm']]}
 if(i===2){[[180,'Orthodoxy',church(0,0,.55)],[360,'Autocracy',crown(0,0,1.1)],[540,'Nationality',`<g transform="scale(.8)">${flag(-45,-70,['#fbf7ee','#2f4f93','#b3243b'],90,60,false)}</g>`]].forEach(([x,t,g])=>{s+=`<rect x="${x-60}" y="150" width="120" height="240" fill="#e9dccb" stroke="${INK}" stroke-width="3"/><g transform="translate(${x},140)">${g}</g>`;L.push([x,300,t,'sm'])});L.push([360,415,'‘For Faith, Tsar and Fatherland’','sm'])}
 if(i===3){s+=suit(240,390,1.8,{coat:'#2f3a4a'})+suit(480,390,1.8,{coat:'#5a4a3a',flip:true})+`<circle cx="330" cy="210" r="34" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><circle cx="330" cy="210" r="13" fill="${INK}"/>`;L=[[240,80,'the Third Section','yr'],[480,80,'a suspect','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 4: Alexander II ---------- */
{
const sl=$('#s4'),G=stage(4);
const steps=[
 {lab:'1861',ft:'1861: the serfs are freed',h:'Emancipation',p:'Alexander II freed more than 22 million serfs from bondage to the nobles. They gained legal rights and some land, which they had to pay for over many years.',w:'The greatest reform in Russia’s history, but the peasants stayed poor.'},
 {lab:'1864',ft:'1864: zemstvos and juries',h:'A first taste of self-government',p:'Elected provincial councils, the zemstvos, ran schools, roads and health care, and trial by jury came to the law courts. Railways were built, and Western goods and capital let in.',w:'People began to debate politics.'},
 {lab:'1860s',ft:'The 1860s: novels that awakened a generation',h:'A revolution in ideas',p:'Turgenev’s Fathers and Sons (1862), Dostoyevsky’s Crime and Punishment (1866) and Tolstoy’s War and Peace (1869) were read eagerly by the educated, the intelligentsia.',w:'Russia’s young began to dream of a different future.'},
 {lab:'1866',ft:'From 1866: reform halted',h:'Censorship returns',p:'Fearing liberalism, above all after an attempt on his life in 1866, Alexander II halted reform. The press and the universities were censored, and the zemstvos barred from politics.',w:'Hopes raised and then dashed turned many young people to revolution.'},
 {lab:'Terror',ft:'The 1870s: ‘propaganda of the deed’',h:'Revolutionaries turn to terror',p:'Radicals inspired by the anarchist Bakunin decided that only violence could shake the state, and began to kill its officials.',w:'Terror became a way of doing politics.'},
 {lab:'1881',ft:'March 1881: the Tsar assassinated',h:'The Liberator killed',p:'In March 1881 revolutionaries killed Alexander II with a bomb thrown at his carriage in St Petersburg.',w:'His son answered with twenty years of reaction.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=peasant(250,390,2)+`<path d="M330,300L380,280M400,276L450,256" stroke="#5b616b" stroke-width="9" stroke-linecap="round"/>`+peasant(560,390,2,{arms:'up'});L=[[250,80,'serf','yr'],[560,80,'free peasant','yr'],[400,410,'1861','sm red']]}
 if(i===1){s+=hall(220,390,.95,'#f1ebdd')+scales(520,390,.9,0);L=[[220,90,'zemstvo','yr'],[520,90,'jury','yr']]}
 if(i===2){[[150,'Fathers and Sons','1862','#2f4f93'],[360,'Crime and Punishment','1866','#7a2a18'],[570,'War and Peace','1869','#2f6b3a']].forEach(([x,t,y,c])=>{s+=book(x,260,1.2,c);L.push([x,350,t,'sm']);L.push([x,380,y,'sm red'])});L.push([360,80,'read by the intelligentsia','yr'])}
 if(i===3){s+=tsar(220,390,1.9)+news(500,260,1.6,1);L=[[220,80,'Alexander II','yr'],[500,80,'censored','yr']]}
 if(i===4){s+=boom(360,230,90)+man(170,390,1.6,{coat:'#2a2a2e'});L=[[360,80,'bombs and pistols','yr']]}
 if(i===5){s+=crown(360,200,1.6)+boom(360,300,70);L=[[360,80,'13 March 1881','yr red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 5: Alexander III ---------- */
{
const sl=$('#s5'),G=stage(5);
const vR5=vE(30,55,1500,1100);
const steps=[
 {lab:'1881',ft:'1881: reform reversed',h:'Back to autocracy',p:'Alexander III blamed his father’s reforms for his murder, and set out to undo them and strengthen autocracy.',w:'Reaction became the policy of the state.'},
 {lab:'Police',ft:'The police state perfected',h:'Control from above',p:'Censorship and the police grew stronger and the zemstvos lost powers. From 1889, land captains, nobles appointed by the state, governed the villages.',w:'The peasants were put back under the nobles.'},
 {lab:'Russian',ft:'Russification: one language, one Church',h:'Russification',p:'Russian was forced on schools and offices across the empire, Polish was banned in Polish schools, and the Orthodox Church was favoured over all others.',w:'The empire’s minorities, nearly half its people, were turned against it.'},
 {lab:'Pogroms',ft:'From 1881: pogroms',h:'Attacks on the Jews',p:'From 1881 waves of pogroms, mob attacks on Jews, swept the south-west of the empire. Most Jews had to live in the Pale of Settlement, in the west of the empire, and new laws limited where they could live and study.',w:'Many Jews left for America; many young Jews joined the revolutionaries.'},
 {lab:'Siberia',ft:'Exile to Siberia, or abroad',h:'Exile',p:'Political prisoners were sent to Siberia. Many intellectuals fled abroad, to Switzerland and elsewhere, and organised from there.',w:'Exile did not end the revolutionaries’ work.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vR5,E14({ru:RUSF,cpol:'#e6c0e0',fi:'#a7d1b0'}),B14,M.mk('warsaw','Warsaw','r','cap')+M.mk('petrograd','St Petersburg','r')+M.lab(vR5,[20.2,50.3],'Poles','tag')+M.lab(vR5,[26.5,64.0],'Finns','tag')+M.lab(vR5,[40,53],'Russians','tag'));return}
 if(i===3){G.map(vR5,E14({ru:RUSF}),B14+M.h('pale','#c9b0e0'),M.mk('odessa','Odessa','r')+M.mk('vilna','Vilna','r')+M.lab(vR5,[27.0,48.4],'the Pale','tag'));return}
 if(i===4){G.rus(VUSSR,RU.rg('ru14',RUS2)+RNB({}),RU.bl()+['tobolsk','irkutsk','yakutsk'].map(k=>goR(G.m,['petrograd',k])).join(''),RU.mk('petrograd','St Petersburg','r','cap')+RU.mk('tobolsk','','r')+RU.mk('irkutsk','','r')+RU.mk('yakutsk','','r')+RU.lab(VUSSR,[100,64],'Siberia','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=tsar(200,390,1.9,{beard:'#5a4a3a',mo:'#5a4a3a'})+arr('M560,230H380','#9b2c12',8,'ahr')+hall(560,390,.7,'#d9d2c3')+cross(560,300,40,9);L=[[200,80,'Alexander III','yr'],[560,90,'reforms undone','yr']]}
 if(i===1){s+=noble(250,390,1.9)+peasant(450,390,1.5)+peasant(540,390,1.5)+peasant(630,390,1.5);L=[[250,80,'land captain','yr'],[540,110,'villages','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 6: Russia around 1900 ---------- */
{
const sl=$('#s6'),G=stage(6);
const LAY=[['Tsar and nobles','#c4451c'],['middle class','#e2b648'],['workers','#8b93a3'],['peasants','#9a7a52']];
const steps=[
 {lab:'1863–1900',ft:'1863 to 1900: factories multiply',h:'Industry grows',p:'Between 1863 and 1900 the number of factories in Russia more than doubled. Railways, mines and iron works spread, and the towns filled with workers.',w:'A new class appeared: the industrial workers.',k:-1},
 {lab:'Nobles',ft:'The nobles: land and office',h:'The privileged few',p:'The nobility owned vast estates and the best land, held most of the offices of state and lived in luxury.',w:'A tiny class held most of the wealth and power.',k:0},
 {lab:'Peasants',ft:'The peasants: nine in ten Russians',h:'Poor and illiterate',p:'Almost nine in ten Russians were peasants. Most were poor and illiterate, farmed with old methods on the worst land, and paid heavy taxes and redemption payments for the land they had received in 1861.',w:'A huge class ready to join any movement that promised land.',k:3},
 {lab:'Workers',ft:'The workers: long hours, low pay',h:'The proletariat',p:'Workers toiled up to 15 hours a day in unsafe factories and crowded towns, while their families in the villages paid the land tax. They learned to read, met Western ideas and grew aware of themselves as a class.',w:'A class that was small, but concentrated in the cities.',k:2},
 {lab:'Middle class',ft:'The middle class: liberals',h:'The bourgeoisie',p:'Factory owners, businessmen and professionals believed in liberalism. They wanted a constitution and a parliament on Western lines.',w:'Even the wealthy wanted change.',k:1},
 {lab:'Every class',ft:'Every class has reasons for change',h:'Fertile ground',p:'Liberal, socialist and revolutionary ideas found a following in every discontented class.',w:'Together they gave the revolution its force.',k:9}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){[[120,.7,1],[260,.85,1],[420,1,0],[580,1.1,0]].forEach(([x,sc,dead],j)=>s+=factory(x,380,sc));s+=arr('M120,120H600','#9b2c12',5,'ahr');L=[[360,90,'more than twice as many factories by 1900','yr']];G.dia(DW,DH,s,labs(L));return}
 const k=steps[i].k,rows=[[60,'#c4451c'],[60,'#e2b648'],[60,'#8b93a3'],[160,'#9a7a52']];
 let y=60;const ws=[170,230,330,620];
 LAY.forEach(([t,c],j)=>{const h=[50,60,60,170][j],w=ws[j];const on=k===9||k===j;s+=`<rect x="${360-w/2}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on?c:'#e9dccb'}" stroke="${INK}" stroke-width="2.5"/>`;L.push([360,y+h/2,t,on?'yr':'sm']);y+=h+8});
 if(k===3)s+=peasant(150,395,1.1)+peasant(570,395,1.1);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 7: Lenin and his ideas ---------- */
{
const sl=$('#s7'),G=stage(7);
const steps=[
 {lab:'1870',ft:'1870: Vladimir Ulyanov is born',h:'A comfortable family',p:'Vladimir Ilyich Ulyanov, later known as Lenin, was born in 1870 at Simbirsk on the Volga. In 1887 his elder brother was hanged for plotting to kill Alexander III.',w:'He became a revolutionary Marxist while still young.'},
 {lab:'1897',ft:'1897: exile to Siberia',h:'Exiled',p:'Arrested for sedition, Lenin was exiled to Siberia in 1897.',w:'Exile gave him time to write.'},
 {lab:'1900',ft:'1900: to Western Europe',h:'Working from abroad',p:'From 1900 Lenin lived in Western Europe, working for the overthrow of capitalism and the coming of socialism, and helping to run a revolutionary newspaper, Iskra (The Spark), smuggled into Russia.',w:'A revolutionary in exile, often in Switzerland.'},
 {lab:'1902',ft:'1902: ‘What Is To Be Done?’',h:'A vanguard party',p:'In his pamphlet What Is To Be Done? Lenin argued for a party of dedicated, professional revolutionaries, a ‘vanguard’, to spread Marxism and lead the workers.',w:'The idea that would shape the Bolshevik party.'},
 {lab:'Where',ft:'Marx and Lenin: where the revolution comes',h:'Not in the richest country',p:'Marx expected the revolution in a rich, highly industrial country with a huge working class. Lenin saw it coming in Russia, one of the least industrial countries in Europe.',w:'Marxism adapted to Russian conditions: Marxism-Leninism.'},
 {lab:'When',ft:'Marx and Lenin: when it comes',h:'Skipping a stage',p:'Marx thought capitalism had to come first and would collapse from its own contradictions. Lenin held that Russia could go straight from feudalism to socialism.',w:'There was no need to wait.'},
 {lab:'Who rules',ft:'Marx and Lenin: who rules after it',h:'A party, not a class',p:'Marx imagined the whole working class ruling democratically. Lenin insisted on a small, disciplined party elite, the ‘vanguard of the proletariat’, to rule in its name.',w:'The seed of a one-party dictatorship.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i<4){
  if(i===0)s+=lenin(360,400,2.1,{hat:'',beard:false,mo:false,hair:'#8a5a3a'});
  if(i===1)s+=lenin(250,400,1.8)+`<path d="M420,390L470,250L520,390ZM500,390L560,210L620,390Z" fill="#3f6b4a" stroke="${INK}" stroke-width="3"/>`;
  if(i===2)s+=lenin(220,400,1.8)+news(480,250,1.7);
  if(i===3){s+=lenin(160,400,1.5);[300,350,400].forEach(x=>s+=worker(x,330,.9,{coat:'#c4451c'}));for(let j=0;j<6;j++)s+=worker(460+j*40,400,.9);s+=arr('M300,200H600','#9b2c12',5,'ahr')}
  L=[[360,70,['Simbirsk, 1870','Siberia, 1897 to 1900','Iskra, The Spark','What Is To Be Done?, 1902'][i],'yr']];
  if(i===3)L.push([350,380,'vanguard','sm']);
  G.dia(DW,DH,s,labs(L));return}
 s=paper(DW,DH)+card(20,20,330,400,'#efe6d2')+card(370,20,330,400,'#f6dcd2');
 L=[[185,60,'Marx','yr'],[535,60,'Lenin','yr']];
 if(i===4){s+=factory(185,300,1.2)+factory(140,300,.8)+peasant(535,320,1.5);L.push([185,350,'a rich industrial country','sm'],[535,350,'agrarian Russia','sm'])}
 if(i===5){[['feudalism',130],['capitalism',220],['socialism',310]].forEach(([t,y],j)=>{s+=box(185,y,220,60,j===1?'#e9dccb':'#fbf7ee');L.push([185,y,t,'sm'])});s+=arr('M185,160V185','#2f4f93',4)+arr('M185,250V275','#2f4f93',4);
  [['feudalism',130],['socialism',310]].forEach(([t,y])=>{s+=box(535,y,220,60,'#fbf7ee');L.push([535,y,t,'sm'])});s+=arr('M535,160V275','#9b2c12',5,'ahr')}
 if(i===6){for(let j=0;j<8;j++)s+=worker(80+(j%4)*60,j<4?250:370,.9);[470,535,600].forEach(x=>s+=worker(x,250,1,{coat:'#c4451c'}));for(let j=0;j<4;j++)s+=worker(440+j*55,380,.8);L.push([185,400,'the whole class rules','sm'],[535,400,'a party rules for it','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 8: Nicholas II and the parties ---------- */
{
const sl=$('#s8'),G=stage(8);
const steps=[
 {lab:'1894',ft:'1894: Nicholas II',h:'A new Tsar, the old ways',p:'Nicholas II came to the throne in 1894 determined to keep his power whole. In 1895 he dismissed hopes of a say in government as ‘senseless dreams’.',w:'Change could not come from above.'},
 {lab:'1898',ft:'1898: the Social Democrats',h:'A Marxist party',p:'Marxists founded the Russian Social Democratic Labour Party at a secret meeting in Minsk in 1898, to lead the factory workers.',w:'The party of the workers, from which the Bolsheviks came.'},
 {lab:'1901',ft:'1901: the Socialist Revolutionaries',h:'A party for the peasants',p:'Peasant socialists founded the Socialist Revolutionary Party, which wanted the nobles’ estates taken and shared out among the peasants.',w:'The largest party among the peasants in 1917.'},
 {lab:'1903',ft:'1903: the Social Democrats split',h:'Bolsheviks and Mensheviks',p:'At its congress of 1903, held in Brussels and London, the party split over who could be a member and how the party should be run. Lenin’s followers won the votes for the leading bodies and called themselves Bolsheviks, ‘the majority’.',w:'Two parties with one name, until 1912.'},
 {lab:'Two paths',ft:'Bolsheviks and Mensheviks compared',h:'Two paths to socialism',p:'The Bolsheviks wanted a small, centralised party of professional revolutionaries, no deals with the middle class, and a dictatorship of the proletariat. The Mensheviks wanted a broad party, gradual progress and cooperation with other classes against autocracy.',w:'Lenin’s way would win in 1917.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=tsar(360,400,2.1);L=[[360,70,'Nicholas II','yr']]}
 if(i>0&&i<3){const p=[['RSDLP','Minsk, 1898',worker],['SRs','1901',peasant]][i-1];s+=p[2](360,400,2);L=[[360,70,p[0],'yr'],[360,105,p[1],'sm']]}
 if(i===3){s+=worker(360,250,1.3)+arr('M330,280L200,340','#9b2c12',5,'ahr')+arr('M390,280L520,340','#2f4f93',5);s+=lenin(170,420,1.3)+man(560,420,1.3,{coat:'#3a3a40',beard:'#2a2a2a',specs:true});L=[[360,70,'the Social Democrats','yr'],[170,240,'Bolsheviks','yr red'],[560,240,'Mensheviks','yr']]}
 if(i===4){s=paper(DW,DH)+card(20,20,330,400,'#f6dcd2')+card(370,20,330,400,'#efe6d2');[[90,'#c4451c'],[140,'#c4451c'],[190,'#c4451c']].forEach(([x,c])=>s+=worker(x,250,1.1,{coat:c}));for(let j=0;j<9;j++)s+=worker(420+(j%5)*55,j<5?250:370,.85,{coat:j%3?'#4a5560':'#e2b648'});
  L=[[185,60,'Bolsheviks','yr red'],[535,60,'Mensheviks','yr'],[185,320,'a few, disciplined','sm'],[185,360,'revolution now','sm'],[535,410,'broad, gradual','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slides 9 to 16: 1905, the war and the revolutions of 1917 ---------- */
/* a schematic plan of Petrograd: the Neva, the Winter Palace, Smolny, the Fortress, the Finland Station (not to scale) */
const PETRO={wp:[230,300,'Winter Palace'],pp:[220,118,'Fortress'],sm:[640,282,'Smolny'],fs:[520,118,'Finland Station'],tp:[520,372,'Tauride Palace'],au:[390,226,'Aurora'],ny:[330,392,'Nevsky Prospekt']};
const petro=(hi=[])=>{let s=paper(DW,DH)+`<rect x="20" y="20" width="680" height="400" rx="14" fill="#efe8d8" stroke="#b9ae98" stroke-width="2.5"/>`+
 `<path d="M20,180C140,200 200,215 330,222S520,232 600,210S680,120 700,60" fill="none" stroke="#b5cbd9" stroke-width="46" stroke-linecap="round"/>`+
 `<path d="M240,322L430,418" stroke="#d9cdb4" stroke-width="12"/>`;
 const L=[];Object.entries(PETRO).forEach(([k,[x,y,t]])=>{const on=hi.includes(k);if(k==='au'){s+=ship(x,y,.45,'dread','#5b616b')}else if(k!=='ny')s+=`<rect x="${x-26}" y="${y-18}" width="52" height="36" rx="4" fill="${on?'#c4451c':'#d9cdb4'}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x,k==='au'?y+30:k==='ny'?y:y+34,t,'sm'+(on?' red':'')])});
 return [s,L]};

/* ---------- slide 9: 1904 to 1905 ---------- */
{
const sl=$('#s9'),G=stage(9);
const vF=vW(110,146,55.5,30);
const FE=(k,j)=>k==='Japan'?(j?'#a98fc4':LILAC):k==='Russia'?RUS2:k==='China'?PALE2:(k==='South Korea'||k==='North Korea')?(j?LILAC:PALE):'';
const steps=[
 {lab:'Feb 1904',ft:'February 1904: war with Japan',h:'Rivals in Manchuria and Korea',p:'Russia and Japan were rivals for Manchuria and Korea. In February 1904 Japan attacked the Russian fleet at Port Arthur, Russia’s naval base in Manchuria.',w:'Russia expected an easy victory over an Asian power.'},
 {lab:'Jan 1905',ft:'January to March 1905: Port Arthur and Mukden',h:'Defeat on land',p:'After a siege of five months, Port Arthur surrendered in January 1905. In March the Russian army lost the great battle of Mukden.',w:'Defeat followed defeat.'},
 {lab:'22 Jan 1905',ft:'22 January 1905: Bloody Sunday',h:'Bloody Sunday',p:'A peaceful crowd of workers and their families, led by a priest, Father Gapon, marched to the Winter Palace in St Petersburg with a petition to the Tsar. Soldiers opened fire, and hundreds were killed.',w:'Many Russians lost their faith in the Tsar as their ‘little father’.'},
 {lab:'May 1905',ft:'May 1905: Tsushima',h:'A fleet destroyed',p:'Russia’s Baltic Fleet sailed halfway around the world, only to be destroyed by the Japanese navy in the Tsushima Strait in May 1905.',w:'Russia had to make peace.'},
 {lab:'Sept 1905',ft:'September 1905: the Treaty of Portsmouth',h:'Peace, and humiliation',p:'At Portsmouth, in the United States, Russia gave Japan its lease of Port Arthur and the south of Sakhalin, and left Korea to Japan.',w:'An Asian power had beaten a European empire: a shock to Russia and the world.'},
 {lab:'Oct 1905',ft:'October 1905: the Soviet and the Manifesto',h:'The Tsar gives way',p:'A general strike paralysed the country, and the workers of St Petersburg elected a soviet, a council of deputies, with Trotsky among its leaders. The Tsar issued the October Manifesto, promising civil rights and an elected parliament, the Duma.',w:'The opposition split, the army stayed loyal, and the Tsar survived.'},
 {lab:'1906',ft:'1906: the Kadets and the Duma',h:'A parliament in name',p:'Liberals founded the Constitutional Democratic Party, the Kadets, in October 1905. The first Duma met in 1906, but the Tsar dissolved it within weeks, and the Duma was kept a consultative body.',w:'Russia had a parliament, but the Tsar still ruled.'}];
chain(sl,steps,i=>{
 if([0,1,3,4].includes(i)){
  const j=i===4,ov=i===0?WM.go(G.m,['tokyo','tsushima','portarthur']):i===3?WM.go(G.m,[[110,8],[121,22],[126,30],'tsushima']):'';
  G.world(vF,k=>FE(k,j),ov,WM.mk('portarthur','Port Arthur','b',i<2?'agg big':'')+(i===1?WM.mk('mukden','Mukden','r','agg'):'')+WM.mk('vladivostok','Vladivostok','r')+(i===3?WM.mk('tsushima','Tsushima','r','agg big'):'')+(i===4?WM.lab(vF,[139.6,48.0],'south Sakhalin','tag sm'):WM.mk('tokyo','Tokyo','r'))+WM.lab(vF,[126,47],'Manchuria','tag')+WM.lab(vF,[136.5,37.8],'Japan','tag')+WM.lab(vF,[134,50.5],'Russia','tag'));return}
 let s=sheetD(),L=[];
 if(i===2){[[200,"baba"],[260,"worker"],[320,"worker"],[380,"baba"]].forEach(([x,f])=>s+=(f==='baba'?baba:worker)(x,390,1.1));s+=priest(130,390,1.3)+palace(560,300,.55)+soldier(560,400,1.1,{flip:true})+soldier(620,400,1.1,{flip:true})+boom(470,330,22);L=[[260,90,'a petition to the Tsar','yr'],[560,90,'the Winter Palace','yr']]}
 if(i===5){[[100,worker],[160,worker],[220,worker]].forEach(([x,f])=>s+=f(x,390,1.2));s+=hall(380,390,.6,'#f6dcd2')+sheet(590,270,1.3,true);L=[[160,90,'general strike','yr'],[380,90,'the Soviet','yr'],[590,90,'the Manifesto','yr']]}
 if(i===6){s+=hall(250,390,1,'#e9dccb')+tsar(560,390,1.8)+arr('M480,250H380','#9b2c12',6,'ahr');L=[[250,90,'the Duma','yr'],[560,80,'the Tsar','yr'],[430,215,'dissolved','sm red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 10: the First World War ---------- */
{
const sl=$('#s10'),G=stage(10);
const vEF=vE(25,53,1000,820),vEP=vE(20.6,53.8,330,250);
const F15=[[23.9,57.0],[24.6,56.8],[26.5,55.9],[26.6,55.0],[26.2,54.3],[26.0,53.1],[26.0,52.2],[25.6,51.2],[25.4,50.4],[25.3,49.6],[25.6,48.9],[25.9,48.3]];
const WAR={ru:RUSF,de:GERF,ah:'#c9b98a'};
const steps=[
 {lab:'Aug 1914',ft:'August 1914: Russia goes to war',h:'Unprepared',p:'Russia went to war against Germany and Austria-Hungary in August 1914, without the arms, railways or industry such a war needed.',w:'It could not bear the military and economic cost.'},
 {lab:'Tannenberg',ft:'August and September 1914: Tannenberg',h:'Two armies destroyed',p:'Two Russian armies invaded East Prussia, and were destroyed by the Germans at Tannenberg and the Masurian Lakes.',w:'The first of many defeats.'},
 {lab:'End 1914',ft:'By the end of 1914: the losses',h:'Five months of war',p:'By the end of 1914, five months into the war, almost 400,000 Russians had been killed and a million wounded. Soldiers went short of boots, food, rifles and shells.',w:'The army’s morale began to collapse.'},
 {lab:'1915',ft:'1915: the Great Retreat',h:'Poland lost',p:'In 1915 German and Austrian armies drove the Russians out of Poland and Lithuania. Millions of soldiers were killed, wounded or taken prisoner.',w:'Defeat after defeat turned the people against the Romanovs.'},
 {lab:'Sept 1915',ft:'September 1915: the Tsar takes command',h:'The Tsar goes to the front',p:'Nicholas II took personal command of the army, leaving the government at home to the Tsarina, who was German-born, and her adviser Rasputin. Ministers came and went at their whim.',w:'The Tsar was now blamed for every defeat, and the court for corruption.'},
 {lab:'1916',ft:'1916: hunger and soaring prices',h:'The home front breaks down',p:'The railways could not carry both the army’s supplies and food and fuel for the towns. The government printed millions of roubles to pay for the war, and prices soared.',w:'Peasants rioted, workers struck and soldiers deserted.'},
 {lab:'Dec 1916',ft:'December 1916: Rasputin murdered',h:'Rasputin killed',p:'In December 1916 a group of nobles, led by Prince Felix Yusupov, murdered Rasputin, hoping to save the monarchy.',w:'Too late: by early 1917 people of every class wanted change and an end to the war.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vEF,E14(WAR),B14+go(G.m,[[23.5,54.2],[21.2,54.0]])+go(G.m,[[25.5,50.6],[23.6,50.0]]),M.mk('petrograd','Petrograd','l','cap')+M.mk('berlin','Berlin','r','cap')+M.lab(vEF,[32,54.5],'Russia','tag')+M.lab(vEF,[10.8,50.3],'Germany','tag')+M.lab(vEF,[19.5,47.4],'Austria-Hungary','tag'));return}
 if(i===1){G.map(vEP,E14(WAR),B14+go(G.m,[[22.6,54.9],[21.6,54.4]])+go(G.m,[[21.5,52.8],[20.4,53.4]]),M.mk('tannenberg','Tannenberg','l','agg big')+M.mk('masurian','Masurian Lakes','r','agg')+M.mk('konigsberg','Königsberg','l')+M.lab(vEP,[19.2,54.3],'East Prussia','tag'));return}
 if(i===3){G.map(vEF,E14({...WAR,cpol:'#d9a08c'}),B14+frontS(F15),M.mk('petrograd','Petrograd','l','cap')+M.lab(vEF,[20.8,52.4],'Poland, lost in 1915','tag sm')+M.lab(vEF,[33,54.5],'Russia','tag')+M.lab(vEF,[29.3,57.2],'front, end of 1915','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=dots(80,120,20,'#3a3a40',10,26,9)+dots(80,240,50,'#c9a24a',10,26,9);L=[[480,135,'killed: almost 400,000','sm l'],[480,280,'wounded: a million','sm l'],[360,400,'each dot: 20,000 men','sm']]}
 if(i===4){s+=tsar(170,390,1.7,{hat:'cap',hatc:'#5d6352',coat:'#6b6b50'})+man(470,390,1.7,{robe:true,coat:'#5a3a6a',hat:'scarf',hatc:'#e8e2d0'})+man(600,390,1.7,{coat:'#2a2a2e',robe:true,beard:'#3a2a1a',hair:'#3a2a1a'});L=[[170,80,'the Tsar, at the front','yr'],[535,80,'the Tsarina and Rasputin','yr']]}
 if(i===5){s+=train(200,330,1.1,'#6b665c')+cross(200,250,40,9)+bread(470,340,1.3)+coins(620,380,7,'#d9c27a');L=[[200,90,'railways break down','yr'],[470,90,'bread','yr'],[620,90,'prices soar','yr']]}
 if(i===6){s+=man(360,390,2,{coat:'#2a2a2e',robe:true,beard:'#3a2a1a',hair:'#3a2a1a'})+cross(360,250,70,12);L=[[360,80,'Rasputin, killed December 1916','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 11: the March Revolution ---------- */
{
const sl=$('#s11'),G=stage(11);
const steps=[
 {lab:'8 March',ft:'8 March 1917: bread queues and strikes',h:'Women march for bread',p:'On International Women’s Day, 8 March 1917, women who had queued for hours for bread marched through Petrograd, and strikers from the factories joined them.',w:'A protest over bread became a protest against the Tsar.'},
 {lab:'10 March',ft:'10 to 11 March: a general strike',h:'The city stops',p:'Within days most of the city was on strike. From army headquarters, the Tsar ordered the troops to restore order.',w:'Everything now depended on the soldiers.'},
 {lab:'12 March',ft:'12 March: the soldiers mutiny',h:'The army changes sides',p:'Regiment after regiment refused to fire on the crowds, turned on their officers and joined the people.',w:'The Tsar had lost his last support.'},
 {lab:'12 March',ft:'12 March: the Duma and the Soviet',h:'Two new powers',p:'Members of the Duma, which the Tsar had tried to suspend, formed a committee that became the Provisional Government. In the same building, the Tauride Palace, workers and soldiers set up the Petrograd Soviet.',w:'Two bodies now claimed to speak for the revolution.'},
 {lab:'15 March',ft:'15 March 1917: the Tsar abdicates',h:'The end of the Romanovs',p:'Nicholas II abdicated on 15 March in favour of his brother Michael, who refused the crown the next day.',w:'Three hundred years of Romanov rule were over.'},
 {lab:'Calendars',ft:'Two calendars: February or March?',h:'Thirteen days apart',p:'Russia still used the old Julian calendar, thirteen days behind the Gregorian calendar of the West. So the revolutions of March and November 1917 are also called the February and October Revolutions.',w:'Soviet Russia adopted the Western calendar in 1918.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){[[140,baba],[200,baba],[260,baba],[320,baba]].forEach(([x,f])=>s+=f(x,390,1.15));s+=bread(470,330,1.2)+factory(610,380,.8);L=[[230,90,'women in the bread queues','yr'],[610,90,'strikers','yr']]}
 if(i===1){for(let j=0;j<9;j++)s+=worker(90+j*66,390,1.05);s+=factory(150,250,.6,true)+factory(560,250,.6,true);L=[[360,80,'Petrograd on strike','yr']]}
 if(i===2){s+=soldier(200,390,1.6,{arms:'up',rifle:false})+soldier(300,390,1.6,{arms:'up',rifle:false})+worker(460,390,1.6,{arms:'up'})+baba(560,390,1.6);L=[[250,80,'soldiers','yr'],[510,80,'the people','yr']]}
 if(i===3){s+=palace(360,250,.95,'#e9dccb')+suit(220,390,1.3)+suit(280,390,1.3)+worker(450,390,1.3)+soldier(520,390,1.3);L=[[360,80,'the Tauride Palace','yr'],[250,420,'Duma committee','sm'],[485,420,'Petrograd Soviet','sm']]}
 if(i===4){s+=tsar(220,390,1.8)+crown(480,300,1.4)+cross(480,300,60,10);L=[[220,80,'Nicholas II','yr'],[480,80,'15 March 1917','yr red']]}
 if(i===5){[[200,'Julian (old)','23 February','25 October'],[520,'Gregorian (new)','8 March','7 November']].forEach(([x,t,a,b])=>{s+=box(x,250,250,260,'#fbf7ee');L.push([x,110,t,'yr'],[x,200,a,'sm'],[x,300,b,'sm'])});s+=arr('M330,200H390','#9b2c12',5,'ahr')+arr('M330,300H390','#9b2c12',5,'ahr');L.push([360,410,'+ 13 days','sm red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 12: the Provisional Government ---------- */
{
const sl=$('#s12'),G=stage(12);
const steps=[
 {lab:'March 1917',ft:'March 1917: dual power',h:'Two powers',p:'The Provisional Government, first under Prince Lvov, then under Kerensky, ruled in name. But the Petrograd Soviet told soldiers to obey only those orders it approved.',w:'Power was split from the start.'},
 {lab:'Freedoms',ft:'Liberal reforms',h:'Freedom, but not bread',p:'The government granted freedom of speech, of association and of religion, and released thousands of political prisoners.',w:'Freedoms meant little to masses who had never known them.'},
 {lab:'Land waits',ft:'Land and bread must wait',h:'Postponed',p:'The government promised a Constituent Assembly to decide Russia’s future, and said land reform must wait for it. The masses wanted peace, land and bread now.',w:'Workers, peasants and soldiers set up their own soviets.'},
 {lab:'The war',ft:'The war goes on',h:'Still fighting',p:'The government kept Russia in the war on the side of the Allies. Its offensive of July 1917 failed, and soldiers deserted in their hundreds of thousands, fraternising with the Germans across the trenches.',w:'It was losing its army.'},
 {lab:'Nations',ft:'The nations want their freedom',h:'An empire coming apart',p:'The liberals wanted Russia to stay undivided, but Finns, Poles, Ukrainians, Georgians and others wanted to decide their own future.',w:'The minorities turned against the government.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=hall(200,380,.85,'#e9dccb')+hall(520,380,.85,'#f6dcd2')+`<path d="M310,250H410" stroke="${INK}" stroke-width="5" stroke-dasharray="10 8"/>`;L=[[200,90,'Provisional Government','yr'],[520,90,'Petrograd Soviet','yr red'],[200,410,'ministers','sm'],[520,410,'workers and soldiers','sm']]}
 if(i===1){s+=news(200,250,1.6)+church(360,380,.9)+wire(470,650,260).replace(/#4a4038/g,'#8a8f96')+man(560,390,1.4,{arms:'up'});L=[[200,90,'speech','yr'],[360,90,'religion','yr'],[560,90,'prisoners freed','yr']]}
 if(i===2){s+=hall(180,380,.75,'#e9dccb')+arr('M300,250H380','#9b2c12',6,'ahr')+peasant(470,390,1.4)+worker(560,390,1.4)+soldier(640,390,1.4);L=[[180,90,'‘wait for the Assembly’','yr'],[555,90,'peace, land, bread now','yr red']]}
 if(i===3){s+=soldier(200,390,1.6)+soldier(300,390,1.6,{flip:true,rifle:false})+arr('M380,300H560','#9b2c12',6,'ahr');L=[[250,80,'July 1917 offensive fails','yr'],[560,350,'deserters','sm red']]}
 if(i===4){['Finns','Poles','Ukrainians','Georgians'].forEach((t,j)=>{s+=flag(110+j*150,160,['#fbf7ee'],80,50);L.push([150+j*150,320,t,'sm'])});L.push([360,90,'self-determination','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 13: Lenin returns ---------- */
{
const sl=$('#s13'),G=stage(13);
const vL=vE(17,56,1500,1150);
const steps=[
 {lab:'April 1917',ft:'April 1917: the journey home',h:'The sealed train',p:'Germany let Lenin and other exiles cross from Switzerland in a sealed train, hoping they would take Russia out of the war. They went on by ferry and train through Sweden and Finland, and reached Petrograd’s Finland Station on 16 April 1917.',w:'Germany sent Lenin into Russia like a weapon.'},
 {lab:'April Theses',ft:'The April Theses',h:'Ten directives',p:'Lenin’s April Theses told the Bolsheviks to give no support to the Provisional Government, to end the ‘predatory imperialist war’, to take the land for the peasants, and to give all power to the soviets.',w:'The Bolsheviks alone refused to back the government.'},
 {lab:'Slogan',ft:'‘Peace, land and bread’',h:'A simple promise',p:'Lenin promised what the masses wanted most: peace, land and bread.',w:'Easy to understand, and hard for the government to match.'},
 {lab:'Soviets',ft:'The soviets',h:'People’s parliaments',p:'Soviets, councils of deputies elected in the factories, the workshops and the barracks, sprang up across Russia. The Bolsheviks set out to win their support.',w:'Whoever won the soviets could claim to rule in the people’s name.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vL,E14({de:GERF,ru:RUS2,se:'#e8d49a',ch:'#a7d1b0'}),B14+go(G.m,['zurich','frankfurt','berlin','sassnitz','trelleborg','stockholm','haparanda',[25.5,64.9],[27.0,61.5],'petrograd']),M.mk('zurich','Zurich','l')+M.mk('berlin','Berlin','r')+M.mk('stockholm','Stockholm','l')+M.mk('petrograd','Petrograd','b','cap big'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=lenin(160,400,1.8,{arms:'one'})+box(470,260,360,240,'#fbf7ee');L=[[160,80,'Lenin','yr'],[470,70,'the April Theses','yr'],[470,170,'no support for the government','sm'],[470,230,'end the war','sm'],[470,290,'land to the peasants','sm'],[470,350,'all power to the soviets','sm red']]}
 if(i===2){s+=redflag(80,150,.9)+`<g transform="translate(200,300)">${star(0,-40,50,'#fbf7ee')}</g>`+wheat(380,360,1.6)+bread(560,320,1.5);L=[[200,380,'peace','yr'],[380,380,'land','yr'],[560,380,'bread','yr']]}
 if(i===3){s+=hall(360,250,.7,'#f6dcd2');[[120,worker],[220,soldier],[500,peasant],[600,worker]].forEach(([x,f])=>s+=f(x,400,1.2));s+=arr('M160,320L290,240','#9b2c12',4,'ahr')+arr('M560,320L430,240','#9b2c12',4,'ahr');L=[[360,60,'a soviet','yr'],[360,100,'deputies elected in factories and barracks','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 14: the government fails ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'Summer',ft:'Summer 1917: hunger and land seizures',h:'Chaos in town and country',p:'Prices soared, food grew scarce and famine threatened. Peasants seized the nobles’ estates, workers struck for higher wages and shorter hours, and soldiers refused to obey orders.',w:'The government could govern nothing.'},
 {lab:'July 1917',ft:'July 1917: the July Days',h:'The Bolsheviks blamed',p:'Armed workers and soldiers demonstrated in Petrograd against the government. It blamed the Bolsheviks, the one socialist group that had not joined it, ordered their leaders arrested, and Lenin fled to Finland. Kerensky became prime minister.',w:'For a moment the Bolsheviks seemed beaten.'},
 {lab:'Sept 1917',ft:'September 1917: Kornilov’s coup',h:'A general marches on Petrograd',p:'General Kornilov, the Commander-in-Chief, sent troops towards Petrograd to set up a military dictatorship. Kerensky turned to the soviets for help; railway workers and armed Red Guards stopped the troops.',w:'The Bolsheviks were armed and back in favour; Kerensky was discredited.'},
 {lab:'Autumn',ft:'Autumn 1917: the Bolsheviks win the soviets',h:'A Bolshevik majority',p:'By the autumn the Bolsheviks had won majorities in the Petrograd and Moscow soviets, and Trotsky, now a Bolshevik, chaired the Petrograd Soviet.',w:'Lenin decided the time had come to take power.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=peasant(140,390,1.4,{arms:'up'})+noble(240,390,1.2,{flip:true})+worker(410,390,1.4,{arms:'up'})+soldier(590,390,1.4,{flip:true});L=[[190,80,'land seized','yr'],[410,80,'strikes','yr'],[590,80,'mutinies','yr']]}
 if(i===1){for(let j=0;j<5;j++)s+=(j%2?soldier:worker)(110+j*70,390,1.2);s+=hall(560,380,.7,'#e9dccb')+arr('M470,240H400','#9b2c12',5,'ahr');L=[[250,80,'armed demonstrators','yr'],[560,80,'the government','yr'],[560,410,'arrests','sm red']]}
 if(i===2){s+=man(170,390,1.6,{coat:'#6b6b50',hat:'cap',hatc:'#5d6352',mo:true})+arr('M260,280H380','#9b2c12',6,'ahr')+worker(450,390,1.3,{rifle:true,sash:'#c4271c'})+worker(530,390,1.3,{rifle:true,sash:'#c4271c'})+cross(320,280,30,8);L=[[170,80,'Kornilov','yr'],[490,80,'Red Guards and railwaymen','yr']]}
 if(i===3){s+=hall(360,330,.75,'#f6dcd2');for(let j=0;j<10;j++)s+=`<circle cx="${210+j*33}" cy="380" r="12" fill="${j<6?'#c4271c':'#c9c0a8'}" stroke="${INK}" stroke-width="2"/>`;L=[[360,70,'the Petrograd Soviet','yr'],[360,415,'a Bolshevik majority','sm red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 15: the Bolshevik Revolution ---------- */
{
const sl=$('#s15'),G=stage(15);
const steps=[
 {lab:'6 Nov',ft:'6 November 1917: ‘a death blow at all costs’',h:'The order to rise',p:'Lenin urged the party to strike at once. The Soviet’s Military Revolutionary Committee, led by Trotsky from Smolny, directed the rising.',w:'The rising was planned to coincide with the Congress of Soviets.',hi:['sm']},
 {lab:'7 Nov',ft:'7 November: the key points of the city',h:'Bridges, stations, telegraph',p:'Red Guards, soldiers and sailors took the bridges, the railway stations, the telegraph office and the power stations, almost without a fight.',w:'The city passed to the Bolsheviks in a day.',hi:['fs','ny']},
 {lab:'Night',ft:'Night of 7 to 8 November: the Winter Palace',h:'The ministers arrested',p:'The cruiser Aurora fired a blank shot as a signal. Red Guards entered the Winter Palace, where the Provisional Government sat, and arrested its ministers in the early hours of 8 November. Kerensky had already fled.',w:'The Provisional Government was gone.',hi:['wp','au']},
 {lab:'8 Nov',ft:'8 November: the Congress of Soviets',h:'A new government',p:'At Smolny, the Congress of Soviets approved the new government, the Council of People’s Commissars, with Lenin at its head.',w:'Lenin’s judgement of the moment, and of the peasants, had won.',hi:['sm']},
 {lab:'Ten Days',ft:'Ten Days that Shook the World',h:'An eyewitness',p:'The American journalist John Reed saw the revolution and described it in Ten Days that Shook the World (1919).',w:'Under Stalin the book was banned, because it showed Trotsky, not Stalin, beside Lenin.',hi:[]}];
chain(sl,steps,i=>{
 if(i===4){let s=sheetD()+book(250,250,1.6,'#7a2a18')+man(520,390,1.8,{coat:'#3a3a40',hat:'cap',hatc:'#2a2a2e'});G.dia(DW,DH,s,labs([[250,90,'Ten Days that Shook the World','yr'],[250,360,'1919','sm'],[520,80,'John Reed','yr']]));return}
 let [s,L]=petro(steps[i].hi);
 if(i===0){s+=lenin(670,262,.7)}
 if(i===2){s+=boom(330,200,14)}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 16: the decrees and Brest-Litovsk ---------- */
{
const sl=$('#s16'),G=stage(16);
const vB=vE(29,55,1500,1150);
const steps=[
 {lab:'Peace',ft:'November 1917: the Decree on Peace',h:'Out of the war',p:'The Decree on Peace called on all the warring powers to make peace at once, without annexations.',w:'Russia’s soldiers were promised an end to the war.'},
 {lab:'Land',ft:'November 1917: the Decree on Land',h:'Land to the peasants',p:'The Decree on Land gave the estates of the nobles, the Church and the Crown to the peasants, without compensation to the former owners.',w:'The peasants now had a reason to defend the revolution.'},
 {lab:'Workers',ft:'Workers’ control and the banks',h:'Factories and banks',p:'Workers’ committees were given control of the factories. The banks were nationalised and private accounts and property confiscated; labour was made compulsory for all.',w:'The end of private capital in Russia had begun.'},
 {lab:'Society',ft:'A new society',h:'Ranks, titles and the Church',p:'Ranks, titles and decorations were abolished, women were given equal rights with men, the Orthodox Church was separated from the state, and local government passed to a hierarchy of soviets.',w:'The old order was swept away by decree.'},
 {lab:'March 1918',ft:'March 1918: the Treaty of Brest-Litovsk',h:'Peace at any price',p:'At Brest-Litovsk the Bolsheviks signed a peace with Germany and its allies. Russia gave up Finland, the Baltic lands, Poland and Ukraine.',w:'Lenin accepted it, believing a world revolution would soon undo it.'},
 {lab:'The cost',ft:'What Russia lost',h:'A quarter of the people',p:'By the treaty, Russia lost a quarter of its pre-war population and three-quarters of its iron and steel. Germany could move a million soldiers to the Western Front.',w:'The Allies saw it as a betrayal. When Germany lost the war in November 1918, the treaty was annulled.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vB,E14({ru:RUSF,de:GERF,ah:'#c9b98a',bl:'#d6dae2'}),B14,M.mk('brestlitovsk','Brest-Litovsk','l','agg big')+M.mk('petrograd','Petrograd','l','cap')+M.mk('moscow','Moscow','r','cap')+M.mk('kiev','Kiev','r')+M.lab(vB,[26,63.8],'Finland','tag')+M.lab(vB,[30.5,48.6],'Ukraine','tag')+M.lab(vB,[42,58.5],'Russia','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=soldier(200,390,1.7,{rifle:false,arms:'up'})+sheet(480,240,2,true);L=[[200,80,'soldiers','yr'],[480,80,'Decree on Peace','yr']]}
 if(i===1){s+=noble(150,390,1.5)+arr('M230,300H330','#9b2c12',6,'ahr')+peasant(420,390,1.5)+peasant(500,390,1.5)+wheat(620,380,1.3);L=[[150,80,'estates','yr'],[500,80,'to the peasants','yr']]}
 if(i===2){s+=factory(200,380,1.2)+worker(340,390,1.4,{sash:'#c4271c'})+hall(560,380,.7,'#e9dccb');L=[[220,80,'workers’ control','yr'],[560,80,'banks nationalised','yr']]}
 if(i===3){s+=crown(130,260,1)+cross(130,260,45,8)+baba(310,390,1.5)+church(480,390,.8)+cross(480,300,45,8)+hall(630,380,.45,'#f6dcd2');L=[[130,80,'titles','yr'],[310,80,'equal rights','yr'],[480,80,'Church','yr'],[630,80,'soviets','yr']]}
 if(i===5){const R=[['population',25],['iron and steel',75]];R.forEach(([t,v],j)=>{s+=bar(260,130+j*130,380,56,v,100,'#c4451c');L.push([240,158+j*130,t,'sm l2']);L.push([660,158+j*130,v===25?'a quarter':'three-quarters','sm l2'])});L.push([360,70,'lost by Russia in 1918','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slides 17 to 24: civil war, Lenin's state and Stalin's rise ---------- */

/* ---------- slide 17: civil war and intervention ---------- */
{
const sl=$('#s17'),G=stage(17);
const steps=[
 {lab:'July 1918',ft:'July 1918: the Romanovs are shot',h:'The royal family killed',p:'Nicholas II, the Tsarina Alexandra and their five children, held prisoner at Yekaterinburg in the Urals, were shot by their guards in July 1918.',w:'Many Russians were outraged, moderates and reactionaries alike.'},
 {lab:'Discontent',ft:'1918: why many turned against the Bolsheviks',h:'Enemies on every side',p:'Landlords and capitalists had lost their property; many were angry at the humiliating peace of Brest-Litovsk; and workers and soldiers resented the commissars sent from Moscow to run the local soviets and industry.',w:'Russia plunged into civil war.'},
 {lab:'Reds, Whites',ft:'The Reds and the Whites',h:'Two sides',p:'The Reds fought for the Bolsheviks. The Whites were army officers, Cossacks, Mensheviks, monarchists and supporters of the Provisional Government, from moderate socialists to reactionaries.',w:'Only the wish to defeat the Bolsheviks united the Whites.'},
 {lab:'Intervention',ft:'1918 to 1920: foreign troops land',h:'The Allies intervene',p:'Britain, France, the United States and Japan sent troops, landing at Murmansk and Archangel in the north, Odessa in the south and Vladivostok in the far east, to stop the communist call for world revolution at its source.',w:'The Bolsheviks could present the war as a fight against foreigners.'},
 {lab:'Nations',ft:'1918 to 1920: the nations break away',h:'The empire falls apart',p:'Independence movements rose in the lands of the former empire: in Ukraine, Finland, the Caucasus and the Baltic.',w:'Finland, Estonia, Latvia, Lithuania and Poland kept their independence.'},
 {lab:'1919',ft:'1919: Russia is kept out of the peace',h:'Not invited',p:'Soviet Russia was kept out of the Paris Peace Conference of 1919. The Bolsheviks’ attempts to spread revolution to Germany, Austria and Hungary had soured relations with the West.',w:'Russia and the West began as enemies.'}];
chain(sl,steps,i=>{
 const NAT={fin:GREENF,est:GREENF,lva:GREENF,ltu:GREENF,pol:GREENF,ukr:LILAC,geo:LILAC,arm:LILAC,aze:LILAC};
 if(i===0){G.rus(VUSSR,RU.rg('su22',RUS2)+RNB({}),RU.bl(),RU.mk('ekaterinburg','Yekaterinburg','r','agg big')+RU.mk('moscow','Moscow','r','cap')+RU.lab(VUSSR,[112,67],'Soviet Russia','tag'));return}
 if(i===3){G.rus(VUSSR,RU.rg('su22',RUS2)+RNB({}),RU.bl()+goR(G.m,[[20,72],'murmansk'])+goR(G.m,[[30,74],'archangel'])+goR(G.m,[[28,41.5],'odessa'])+goR(G.m,[[150,37],'vladivostok']),RU.mk('murmansk','Murmansk','r')+RU.mk('archangel','Archangel','r')+RU.mk('odessa','','r')+RU.lab(VUSSR,[37.5,45.2],'Odessa','tag sm')+RU.mk('vladivostok','Vladivostok','l')+RU.mk('moscow','Moscow','r','cap'));return}
 if(i===4){const v=vR(36,54,440,340);G.rus(v,RU.rg('su45',RUS2)+RNB({})+Object.entries(NAT).map(([k,c])=>RU.rg(k,c)).join(''),RU.bl(),RU.lab(v,[26,63],'Finland','tag sm')+RU.lab(v,[24.5,57.5],'Baltic states','tag sm')+RU.lab(v,[20,52],'Poland','tag sm')+RU.lab(v,[31,48.6],'Ukraine','tag sm')+RU.lab(v,[44.5,41.2],'Caucasus','tag sm')+RU.mk('moscow','Moscow','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=noble(130,390,1.4)+suit(230,390,1.4)+sheet(380,260,1.2)+cross(380,260,45,8)+soldier(540,390,1.4)+worker(630,390,1.4);L=[[180,80,'owners','yr'],[380,80,'the peace','yr'],[585,80,'the commissars','yr']]}
 if(i===2){s=paper(DW,DH)+card(20,20,330,400,'#f6dcd2')+card(370,20,330,400,'#e6e8ee');s+=redflag(80,90,.6)+soldier(190,390,1.4)+worker(270,390,1.4,{rifle:true,sash:'#c4271c'});[[430,'#5a5a6a'],[505,'#3a3a40'],[580,'#6b6b50'],[655,'#2a2a2e']].forEach(([x,c],j)=>s+=man(x,390,1.2,{coat:c,hat:j===2?'fez':'cap',hatc:j===2?'#2a2a2e':'#3a3a40',mo:true}));L=[[185,60,'the Reds','yr red'],[535,60,'the Whites','yr'],[185,410,'Bolsheviks','sm'],[540,410,'officers, Cossacks, liberals','sm']]}
 if(i===5){s+=`<ellipse cx="360" cy="260" rx="200" ry="70" fill="#a8845a" stroke="${INK}" stroke-width="3"/>`;[[220,'#2f4f93'],[300,'#b3243b'],[420,'#3a3a40'],[500,'#2f6b3a']].forEach(([x,c])=>s+=suit(x,240,1.1,{coat:c}));s+=suit(640,390,1.3,{coat:'#c4271c'})+cross(640,320,40,8);L=[[360,70,'Paris, 1919','yr'],[640,420,'Soviet Russia','sm red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 18: the Comintern ---------- */
{
const sl=$('#s18'),G=stage(18);
const vG=vW(-125,155,72,-42),vEu=vW(-12,42,64,34);
const C1=k=>({Russia:RUSF,Ukraine:RUSF,Belarus:RUSF}[k]||'');
const steps=[
 {lab:'March 1919',ft:'March 1919: the Communist International',h:'The Comintern',p:'In March 1919 representatives of communist parties from many countries met in Moscow and founded the Communist International, or Comintern. It rejected any cooperation with capitalist states and worked for their overthrow.',w:'Moscow became the headquarters of a world movement.',v:0},
 {lab:'1918–19',ft:'1918 to 1919: risings in Europe',h:'Revolution spreads',p:'The Russian example inspired revolutionary risings in 1918 and 1919: communists rose in Germany, a Soviet Republic ruled Hungary for four months in 1919, and Spain saw years of strikes and peasant risings.',w:'All were defeated, and the revolution stayed in Russia.',v:1},
 {lab:'Americas',ft:'Beyond Europe: the Americas',h:'Soviets and students',p:'Tobacco workers in Cuba formed ‘soviets’, and students in Argentina and Mexico formed revolutionary organisations.',w:'The revolution’s ideas crossed the oceans.',v:0},
 {lab:'Asia',ft:'Beyond Europe: China and India',h:'Students and nationalists',p:'Students in China formed revolutionary organisations; the Communist Party of China was founded in 1921. In colonies such as India, the revolution lifted the morale of those fighting colonial rule.',w:'Anti-colonial movements found an ally in Moscow.',v:0},
 {lab:'1930s',ft:'By the 1930s: communist parties in sixty countries',h:'A tool of Moscow',p:'By the 1930s more than sixty countries had communist parties, often strong among the workers. But the Comintern achieved little as a tool of world revolution, and others saw it as an instrument of Soviet foreign policy.',w:'Soviet Russia stood as the communist alternative to the capitalist West.',v:0}];
chain(sl,steps,i=>{
 const st=steps[i];
 if(st.v===1){G.world(vEu,k=>C1(k)||({Germany:HOT2,Hungary:HOT2,Spain:HOT2}[k]||''),'',WM.mk('moscow','Moscow','l','cap big')+WM.mk('berlin','Berlin','r','agg')+WM.mk('budapest','Budapest','r','agg')+WM.mk('barcelona','Barcelona','r','agg'));return}
 const HI=[[],[],['Cuba','Argentina','Mexico'],['China','India'],[]][i];
 const ov=i===0?['berlin','madrid','delhi','beijing','buenosaires','mexicocity'].map(k=>WM.go(G.m,['moscow',k],'',true)).join(''):'';
 G.world(vG,k=>C1(k)||(HI.includes(k)?HOT2:(i===4&&k!=='Antarctica'&&!C1(k)&&['China','India','Germany','France','United Kingdom','Italy','Spain','United States of America','Mexico','Cuba','Brazil','Argentina','Chile','Japan','Poland','Czechia','Indonesia','Vietnam','Greece','Bulgaria','Canada','Australia','South Africa','Iran','Turkey','Egypt','Peru','Colombia','Uruguay','Sweden','Norway','Finland','Hungary','Romania','Yugoslavia','Austria','Netherlands','Belgium','Switzerland','Portugal'].includes(k)?'#f0d6c8':'')),
  ov,WM.mk('moscow','Moscow','r','cap big')+(i===2?WM.mk('havana','Cuba','r')+WM.mk('cordoba','Argentina','r')+WM.mk('mexicocity','Mexico','b'):'')+(i===3?WM.mk('beijing','China','b')+WM.mk('delhi','India','l'):''));
});
}

/* ---------- slide 19: why the Reds won ---------- */
{
const sl=$('#s19'),G=stage(19);
const vC=vE(35.5,55,880,780);
const steps=[
 {lab:'1919',ft:'October 1919: the Whites close in',h:'Attacks from every side',p:'In 1919 White armies attacked from Siberia under Kolchak, from the south under Denikin, who reached Orel, and from Estonia under Yudenich, who reached the outskirts of Petrograd. The Reds held the centre, with Moscow and the railways.',w:'The Whites never joined forces.'},
 {lab:'Red Army',ft:'The Red Army',h:'Discipline and numbers',p:'The Red Army had more troops, conscripted by law and held by strict discipline, and was led by Trotsky, who toured the fronts in an armoured train. Control of the industrial centre gave it more weapons.',w:'Organisation beat courage.'},
 {lab:'Peasants',ft:'The peasants',h:'Land, not landlords',p:'The peasants disliked the Reds’ grain seizures, but feared that a White victory would bring back the landlords and take away their new land.',w:'In the end most backed the Reds.'},
 {lab:'Whites',ft:'The Whites',h:'Divided and discredited',p:'The Whites were loosely knit and divided among themselves, tainted by their links with the Tsar’s regime and with foreign powers. Lenin could present the war as a fight between a national government and foreigners.',w:'The intervention, half-hearted and war-weary, soon ended.'},
 {lab:'1920',ft:'1920 to 1922: victory',h:'The Reds win',p:'The Red Army defeated most of the anti-Bolshevik forces and brought most of the former empire under communist rule, which became the USSR in December 1922. The Bolsheviks had renamed their party the Communist Party.',w:'The revolution survived, as a one-party state.'},
 {lab:'The cost',ft:'The cost of the civil war',h:'A ruined country',p:'An estimated 7 to 12 million people died, most of them civilians; about two million emigrated. Machines, factories and bridges were destroyed, and in 1920 industry produced only 13 per cent of its output of 1913.',w:'Famine followed in 1921 to 1922 and killed millions.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vC,EU({su:WHITEF})+M.h('reds19',RUSF),B23+go(G.m,[[49,55.5],[45,56]],'',true)+go(G.m,[[39.6,47.2],[37,51.8]],'',true)+go(G.m,[[27.2,58.6],[29.6,59.6]],'',true)+go(G.m,[[40.5,66.5],[40,62.5]],'',true),M.mk('moscow','Moscow','r','cap big')+M.mk('petrograd','Petrograd','r')+M.mk('orel','Orel','l','agg')+M.lab(vC,[47.5,54.0],'Kolchak','tag')+M.lab(vC,[40.5,46.6],'Denikin','tag')+M.lab(vC,[25.4,59.9],'Yudenich','tag')+M.lab(vC,[43.5,58.6],'Reds','tag')+M.lab(vC,[43,62.6],'British','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=train(220,330,1.2,'#5b616b')+redflag(150,150,.5)+trotsky(530,390,1.8);L=[[220,80,'the armoured train','yr'],[530,80,'Trotsky','yr']]}
 if(i===2){s+=peasant(200,390,1.7)+wheat(300,390,1.3)+noble(560,390,1.5)+cross(560,260,50,9);L=[[250,80,'their new land','yr'],[560,80,'the landlords back?','yr']]}
 if(i===3){[[130,'#5a5a6a'],[230,'#3a3a40'],[330,'#6b6b50']].forEach(([x,c])=>s+=man(x,390,1.3,{coat:c,hat:'cap',hatc:'#3a3a40',mo:true,flip:x>200}));s+=`<path d="M175,200L185,330M275,200L285,330" stroke="${INK}" stroke-width="3" stroke-dasharray="8 6"/>`+flag(470,170,['#fbf7ee','#2f4f93','#b3243b'],70,45,false)+flag(570,170,['#2f4f93','#fbf7ee','#b3243b'],70,45)+flag(470,280,['#fbf7ee','#b3243b'],70,45,false);L=[[230,80,'divided','yr'],[540,80,'foreign links','yr']]}
 if(i===4){s+=redflag(260,150,1.3)+star(500,280,80,RDF);L=[[360,80,'the Communist Party','yr red'],[360,410,'USSR, December 1922','sm']]}
 if(i===5){[['deaths','7 to 12 million',0.75],['emigrants','about 2 million',0.17],['industry in 1920','13% of 1913',0.13]].forEach(([t,v,f],j)=>{s+=bar(250,110+j*100,280,50,f,1,j===2?'#8b93a3':'#c4451c');L.push([235,135+j*100,t,'sm l2'],[250+280*f+10,135+j*100,v,'sm l'])});L.push([360,60,'the cost of the civil war','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 20: War Communism to the NEP ---------- */
{
const sl=$('#s20'),G=stage(20);
const steps=[
 {lab:'1918',ft:'1918: War Communism',h:'The state takes everything',p:'To feed the Red Army and the cities, the state nationalised all industry, ran it from the centre, banned strikes, conscripted labour, seized the peasants’ grain and rationed food.',w:'It won the war, but strangled the economy.'},
 {lab:'1920–21',ft:'1920 to 1921: famine and revolt',h:'The regime’s own supporters turn',p:'War Communism ruined the economy further and emptied the cities. As famine came, workers went on strike and peasants rose in revolt across Russia.',w:'The workers and peasants turned against the regime.'},
 {lab:'March 1921',ft:'March 1921: Kronstadt',h:'The sailors rise',p:'The sailors of the Kronstadt naval base, once heroes of the revolution, rose against the regime. The Red Army crushed them.',w:'A turning point: the same year the party ended War Communism.'},
 {lab:'1921',ft:'1921: the New Economic Policy',h:'A step back',p:'Under the NEP the state kept the ‘commanding heights’ of finance, industry and transport, but allowed small private firms and trade, paid wages again, ended grain seizures and let peasants sell their surplus after paying a tax.',w:'A small-scale return to capitalism.'},
 {lab:'1928',ft:'By 1928: recovery',h:'Back to pre-war levels',p:'Farm output rose past pre-revolution levels and electrification spread. By 1928 Russia’s farms and factories had reached their production of before the war.',w:'In 1928 Stalin ended the NEP and began the first Five Year Plan.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=factory(150,380,1)+star(150,190,22,RDF)+peasant(360,390,1.5)+soldier(450,390,1.5,{flip:true})+wheat(560,390,1.2)+arr('M520,300H420','#9b2c12',5,'ahr');L=[[150,80,'nationalised','yr'],[450,80,'grain seized','yr']]}
 if(i===1){s+=factory(150,380,.9,true)+worker(320,390,1.4,{arms:'up'})+peasant(450,390,1.4,{arms:'up'})+bread(600,330,1)+cross(600,320,40,8);L=[[150,80,'idle factories','yr'],[385,80,'strikes and revolts','yr'],[600,80,'famine','yr']]}
 if(i===2){s+=ship(220,300,1,'dread','#5b616b')+sailor(450,390,1.5)+sailor(530,390,1.5)+soldier(640,390,1.4,{flip:true});L=[[220,80,'Kronstadt','yr'],[490,80,'sailors','yr'],[640,80,'Red Army','yr']]}
 if(i===3){s=paper(DW,DH)+card(20,20,330,400,'#f6dcd2')+card(370,20,330,400,'#efe6d2');s+=factory(130,250,.9)+train(260,330,.6)+coins(130,370,4);s+=peasant(450,390,1.3)+wheat(530,390,1)+`<rect x="580" y="230" width="90" height="70" fill="#e8d49a" stroke="${INK}" stroke-width="3"/>`;L=[[185,60,'the state','yr red'],[185,100,'‘commanding heights’','sm'],[535,60,'private','yr'],[535,100,'peasants and small traders','sm']]}
 if(i===4){[['1913',100],['1920',13],['1928',100]].forEach(([t,v],j)=>{s+=bar(220,110+j*95,420,48,v,100,j===1?'#8b93a3':'#c4451c');L.push([200,134+j*95,t,'sm l2'])});L.push([360,60,'industrial output (1913 = 100)','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 21: one party ---------- */
{
const sl=$('#s21'),G=stage(21);
const steps=[
 {lab:'1917',ft:'1917: soviets of many parties',h:'Democratic councils',p:'In the soviets of 1917 many parties met and argued: liberals, Mensheviks, Socialist Revolutionaries and Bolsheviks. Masses of people took part in decisions.',w:'For a moment, Russia’s politics were open.'},
 {lab:'1918–20',ft:'1918 to 1920: the other parties eliminated',h:'Opposition crushed',p:'In January 1918 the Bolsheviks dissolved the elected Constituent Assembly, in which they were a minority. During the civil war the opposition parties were driven from political life: terrorised, exiled to Siberia or forced abroad.',w:'By 1921 only one party was left.'},
 {lab:'The party',ft:'The party directs the state',h:'One party',p:'The Communist Party was the only party. Its Central Committee directed both the government and politics, it controlled every public agency, and its leaders held the chief posts in the government.',w:'Party and state became one.'},
 {lab:'Politburo',ft:'From the congress to the Politburo',h:'Power at the top',p:'On paper the party was democratic: members elected delegates to a congress, which elected the Central Committee. In practice power passed to a small group of leaders, the Politburo, including Lenin, Trotsky and Stalin.',w:'A few men decided policy and appointed officials.'},
 {lab:'1921',ft:'1921: factions banned',h:'No more debate',p:'In 1921 Lenin banned factions in the party: once a decision was taken, every member had to obey it. Dissenters were disciplined or expelled, and about a quarter of the members were expelled in a purge that year.',w:'The party lost its inner democracy too.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0||i===1){const C=['#2f4f93','#e2b648','#2f6b3a','#c4271c','#8a63a8','#c4271c','#2f4f93','#2f6b3a','#c4271c'];s+=hall(360,250,.7,'#f6dcd2');C.forEach((c,j)=>{const gone=i===1&&c!=='#c4271c';s+=`<circle cx="${130+j*58}" cy="350" r="20" fill="${gone?'#ddd5c5':c}" stroke="${INK}" stroke-width="2.5"${gone?' stroke-dasharray="4 4"':''}/>`});L=[[360,60,i?'only the Bolsheviks remain':'a soviet of many parties','yr'],[360,410,i?'January 1918: the Constituent Assembly dissolved':'liberals, Mensheviks, SRs, Bolsheviks','sm']]}
 if(i===2){s+=redflag(150,120,.8)+arr('M260,240H380','#9b2c12',6,'ahr')+hall(520,380,.9,'#e9dccb');L=[[200,80,'the Communist Party','yr red'],[520,80,'the government','yr']]}
 if(i>=3){s+=pyramid(360,70,560,330,[1,2,3,4],['#c4451c','#e6a58c','#f0cdbd','#f6e3da']);L=[[360,120,'Politburo','sm wt'],[360,200,'Central Committee','sm'],[360,280,'congress','sm'],[360,360,'party members','sm']];if(i===4)L.push([600,90,'no factions','yr red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 22: the Cheka and control ---------- */
{
const sl=$('#s22'),G=stage(22);
const steps=[
 {lab:'Dec 1917',ft:'December 1917: the Cheka',h:'The secret police',p:'The Cheka, the new secret police, was set up in December 1917 under Felix Dzerzhinsky. It set up forced labour camps and used terror not only against enemies of the regime but against ordinary people.',w:'The opposite of the human values Marx took from the Enlightenment.'},
 {lab:'Unions',ft:'Trade unions as agents of the state',h:'‘Iron discipline’',p:'The trade unions were made agents of the regime. Workers were told that their main duty was to produce more, with ‘iron discipline at work’ and ‘unquestioning obedience’ to the party.',w:'The workers’ state gave the workers no voice.'},
 {lab:'Minds',ft:'Education, the arts, the press and radio',h:'One truth',p:'To create the right ‘consciousness’, the party controlled education, the arts and literature, the press and radio. They praised communism and taught Marxism-Leninism as the only truth.',w:'A rule harsher than the Tsars’.'},
 {lab:'Religion',ft:'Religion under watch',h:'The Church broken',p:'The power of the Orthodox Church was abolished, other religions were watched by the state, and ideas from outside, above all from the capitalist world, were kept out.',w:'Every other creed was to give way to communism.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=suit(200,390,1.8,{coat:'#2a2a2e',hat:'cap',hatc:'#2a2a2e',beard:'#4a3a2a'})+tower(470,400,1.3)+wire(380,690,380);L=[[200,80,'the Cheka','yr'],[500,80,'labour camps','yr']]}
 if(i===1){s+=hall(180,380,.7,'#e9dccb')+arr('M290,280H380','#9b2c12',6,'ahr');for(let j=0;j<4;j++)s+=worker(440+j*60,390,1.2);L=[[180,80,'trade union','yr'],[530,80,'produce more','yr']]}
 if(i===2){s+=book(150,270,1.1,'#7a2a18')+news(330,260,1.2)+`<g transform="translate(500,250)"><rect x="-50" y="-36" width="100" height="72" rx="8" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/><circle cx="-18" cy="0" r="20" fill="#d9cdb4" stroke="${INK}" stroke-width="2"/><path d="M12,-18H38M12,-4H38M12,10H38" stroke="#d9cdb4" stroke-width="4"/></g>`+redflag(590,120,.5);L=[[150,370,'schools','sm'],[330,370,'press','sm'],[500,370,'radio','sm'],[360,80,'Marxism-Leninism, the only truth','yr']]}
 if(i===3){s+=church(220,390,1.2)+cross(220,280,60,10)+globe(590,260,70)+`<path d="M470,140V390" stroke="${RDF}" stroke-width="10" stroke-linecap="round"/>`+arr('M520,260H480','#9b2c12',5,'ahr')+cross(430,260,22,6);L=[[250,80,'the Church','yr'],[540,80,'ideas from outside','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 23: the USSR ---------- */
{
const sl=$('#s23'),G=stage(23);
const R22={rsfsr22:RUSF,ukr22:'#e8d49a',blr22:GREENF,tsfsr:LILAC};
const steps=[
 {lab:'Dec 1922',ft:'December 1922: four republics form a union',h:'The Soviet Union',p:'In December 1922 four Soviet republics joined to form the Union of Soviet Socialist Republics: Russia, Ukraine, Belorussia and the Transcaucasian republic of Georgia, Armenia and Azerbaijan.',w:'A union, not an empire: that was the claim.'},
 {lab:'1924',ft:'1924: the constitution',h:'Rights on paper',p:'The constitution of 1924 gave each nationality the right to promote its own language and culture, and even the right to leave the union.',w:'On paper, the most generous treatment of nations in Europe.'},
 {lab:'In practice',ft:'One party rules every republic',h:'Moscow decides',p:'In practice the Communist Party directed politics and government in the union and in every republic.',w:'The right to leave could never be used, until 1991.'},
 {lab:'1924–40',ft:'1924 to 1940: more republics',h:'Fifteen republics',p:'New republics were created in Central Asia from 1924, the Transcaucasian republic was split in three in 1936, and in 1940 the Baltic states and Moldavia were annexed. By 1940 there were sixteen; in 1956 the Karelo-Finnish republic was merged into Russia, leaving fifteen.',w:'These fifteen became independent states in 1991.'}];
chain(sl,steps,i=>{
 if(i<3){const v=i===2?VUSSR:vR(46,50,470,360),fill=Object.entries(R22).map(([k,c])=>RU.rg(k,i===2?RUSF:c)).join('');G.rus(v,fill+RNB({}),RU.bl(),RU.mk('moscow','Moscow','r','cap')+(i===2?RU.lab(v,[95,62],'one party','tag'):RU.lab(v,[55,58],'Russia','tag')+RU.lab(v,[33.5,48.4],'Ukraine','tag sm')+RU.lab(v,[28.5,53.3],'Belorussia','tag sm')+RU.lab(v,[45.5,41.2],'Transcaucasia','tag sm')));return}
 const C=['#e6a58c','#e8d49a','#a7d1b0','#cbb8e0','#f0c9a8','#c9d6a0','#e0b8c8','#d6c29a','#b8d0c0','#e8c4a0','#d0b0d8','#f2d6a8','#b9c6a5','#e6b7a5','#c8c0e0'];
 G.rus(VUSSR,SOV15.map((k,j)=>RU.rg(k,C[j])).join('')+RNB({}),RU.bl(),RU.mk('moscow','Moscow','r','cap')+RU.lab(VUSSR,[95,62],'Russia','tag')+RU.lab(VUSSR,[67,48],'Kazakhstan','tag sm'));
});
}

/* ---------- slide 24: Stalin against Trotsky ---------- */
{
const sl=$('#s24'),G=stage(24);
const vT=vW(-118,112,70,8);
const steps=[
 {lab:'1922',ft:'April 1922: Stalin becomes General Secretary',h:'The man of steel',p:'Joseph Dzhugashvili, born in Georgia, took the name Stalin, ‘man of steel’. In 1922 he became General Secretary of the party, and used the post to fill the government and the party with men loyal to him, the apparatchiki.',w:'He controlled appointments, and so the party.'},
 {lab:'1923',ft:'1923: Lenin’s warning',h:'‘Rude’',p:'Lenin, ill after strokes, called Stalin stubborn and rude, and in his testament suggested removing him as General Secretary.',w:'The warning was never acted on.'},
 {lab:'Jan 1924',ft:'January 1924: Lenin dies',h:'Who will succeed him?',p:'Lenin died in January 1924, aged 53. Trotsky, the brilliant organiser of the Red Army and a member of the Politburo, seemed the obvious successor.',w:'Instead the struggle was won by the organiser of the party.'},
 {lab:'1925–27',ft:'1925 to 1927: Trotsky removed step by step',h:'Removed',p:'Stalin had Trotsky removed as Commissar for War in 1925, from the Politburo in 1926 and from the Central Committee in October 1927, and expelled from the party in November 1927.',w:'Stalin stood alone at the top.'},
 {lab:'1929–40',ft:'1929 to 1940: exile and murder',h:'Hunted',p:'Trotsky was deported from the Soviet Union in 1929. He lived in Turkey, France and Norway, then in Mexico, where Stalin’s agent killed him in 1940.',w:'No rival was allowed to live.'}];
chain(sl,steps,i=>{
 if(i===4){G.world(vT,k=>({Russia:RUSF,Kazakhstan:RUSF,Turkey:'#f0d6c8',France:'#f0d6c8',Norway:'#f0d6c8',Mexico:HOT2}[k]||''),WM.go(G.m,['almaty','istanbul','paris','oslo','mexicocity']),WM.mk('almaty','Alma-Ata, 1928','t')+WM.mk('istanbul','Turkey, 1929','b')+WM.mk('oslo','Norway','l')+WM.mk('mexicocity','Mexico, 1940','r','agg big'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=stalin(220,390,1.9)+`<rect x="420" y="160" width="220" height="220" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`;for(let j=0;j<12;j++)s+=`<rect x="${436+(j%4)*50}" y="${176+Math.floor(j/4)*66}" width="38" height="50" fill="#fbf6e8" stroke="${INK}" stroke-width="2"/><circle cx="${455+(j%4)*50}" cy="${196+Math.floor(j/4)*66}" r="8" fill="#8a8a6a"/>`;L=[[220,80,'Stalin','yr'],[530,80,'his men in every post','yr']]}
 if(i===1){s+=lenin(200,390,1.7,{hat:''})+sheet(470,250,1.7);L=[[200,80,'Lenin','yr'],[470,80,'his testament','yr'],[470,380,'‘remove Stalin’','sm red']]}
 if(i===2){s+=stalin(200,390,1.7)+trotsky(520,390,1.7);L=[[200,80,'Stalin','yr'],[520,80,'Trotsky','yr'],[360,250,'?','yr red']]}
 if(i===3){[['1925','War'],['1926','Politburo'],['1927','Central Committee'],['1927','party']].forEach(([y,t],j)=>{const x=110+j*165;s+=box(x,250,140,90,'#fbf7ee')+cross(x,250,30,6);L.push([x,160,y,'yr red'],[x,320,t,'sm'])});L.push([360,400,'Trotsky removed','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slides 25 to 31: Stalin’s Soviet Union, to 1939 ---------- */
const eye=(x,y,r=40)=>`<path d="M${x-r},${y}Q${x},${y-r*.9} ${x+r},${y}Q${x},${y+r*.9} ${x-r},${y}Z" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r*.35}" fill="${INK}"/>`;

/* ---------- slide 25: Stalin's state ---------- */
{
const sl=$('#s25'),G=stage(25);
const steps=[
 {lab:'Lenin',ft:'Lenin’s foundations',h:'The base Stalin built on',p:'Soon after the revolution Lenin had laid the foundations of an authoritarian state: rival parties attacked, and opposition silenced by censorship and the secret police.',w:'Stalin did not have to start from nothing.'},
 {lab:'Stalin',ft:'Stalin perfects the system',h:'Total control',p:'Stalin extended the control of the party and the government to virtually every part of Soviet life, to build what he saw as a perfect communist state.',w:'The Soviet Union became a totalitarian state.'},
 {lab:'1930',ft:'1930: a party of the few',h:'A dictatorship within a dictatorship',p:'In 1930 the party had only about a million members, in a country of 150 million. It was the dictatorship of a party and then, through Stalin’s hold on the party, of one man.',w:'Not the dictatorship of the proletariat that had been promised.'},
 {lab:'One country',ft:'Socialism in one country',h:'The Soviet state first',p:'Stalin put the interests of the Soviet Union above world revolution. The Comintern was to defend the Soviet state, whose success would be the best advertisement for communism.',w:'World revolution could wait.'},
 {lab:'Self-reliance',ft:'Self-reliance, patriotism and a bigger army',h:'A fortress',p:'The Soviet Union sought economic self-sufficiency, and peace with the West for the sake of the Five Year Plans. Patriotism replaced the internationalism of the early years, and the army was doubled in size and reorganised on Western lines.',w:'Russia was to be strong enough to stand alone.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=lenin(200,390,1.7,{hat:''});['censorship','police','one party'].forEach((t,j)=>{s+=`<rect x="360" y="${300-j*80}" width="260" height="70" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`;L.push([490,335-j*80,t,'sm'])});L.push([200,80,'Lenin','yr'])}
 if(i===1){s+=stalin(200,390,1.8)+eye(500,200,70);['work','school','art','church'].forEach((t,j)=>{s+=box(380+j*80,350,70,50,'#fbf7ee');L.push([380+j*80,350,t,'sm'])});L.push([200,80,'Stalin','yr'])}
 if(i===2){s+=dots(150,120,150,'#d9cdb4',15,26,9).replace(/r="9"/,'r="9"');s+=`<circle cx="150" cy="120" r="10" fill="${RDF}" stroke="${INK}" stroke-width="1.5"/>`;L=[[605,130,'1 party member','sm red'],[605,240,'for every','sm'],[605,300,'150 people','sm']]}
 if(i===3){s+=globe(200,250,90)+cross(200,250,70,10)+star(500,250,100,RDF);L=[[200,80,'world revolution','yr'],[500,80,'the Soviet state','yr red']]}
 if(i===4){s+=factory(150,380,1)+soldier(330,390,1.3)+soldier(400,390,1.3)+soldier(470,390,1.3)+flag(560,160,[RDF],100,64);L=[[150,80,'self-sufficiency','yr'],[400,80,'a bigger army','yr'],[600,80,'patriotism','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 26: the Five Year Plans ---------- */
{
const sl=$('#s26'),G=stage(26);
const steps=[
 {lab:'Why',ft:'Why industrialise so fast?',h:'‘Or they will crush us’',p:'Stalin expected the capitalist powers to attack sooner or later, and believed only heavy industry could prepare the country. In 1931 he said the Soviet Union was fifty or a hundred years behind the advanced countries, and must make good the distance in ten years.',w:'Industry would also win the workers’ support and Bolshevik pride.'},
 {lab:'1928',ft:'1928: the first Five Year Plan',h:'Heavy industry',p:'In 1928 the NEP was ended and the first Five Year Plan (1928 to 1932) began: coal, iron, steel and machinery, railways, power stations and arms, with collective farms in the countryside to feed the towns.',w:'Two more plans followed before the war.'},
 {lab:'Gosplan',ft:'A command economy',h:'The planners decide',p:'Planners in Moscow, the State Planning Committee, Gosplan, set prices, wages and the output of every product, and a vast machinery of officials checked the details. Supply and demand had no part.',w:'Every decision came from the centre.'},
 {lab:'Consumers',ft:'Heavy industry first, consumers last',h:'Empty shops',p:'Production of consumer goods was cut to pay for heavy industry; the later plans allowed a little more.',w:'Ordinary people paid for the steel with shortages.'},
 {lab:'No private',ft:'The end of private business',h:'The state owns everything',p:'The small private businesses of the NEP were taken over by the state, and private ownership of industry and trade disappeared.',w:'The plans’ aims: no private capitalism, and self-sufficiency.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=stalin(170,390,1.7)+`<path d="M300,300H660" stroke="${INK}" stroke-width="4"/>`+factory(360,300,.6)+factory(620,300,1.1)+arr('M400,180H580','#9b2c12',6,'ahr');L=[[170,80,'Stalin, 1931','yr'],[480,140,'50 to 100 years behind','sm'],[480,360,'ten years to catch up','sm red']]}
 if(i===1){[['coal',140],['steel',260],['machines',380],['power',500],['arms',620]].forEach(([t,x])=>{s+=box(x,250,100,100,'#e9dccb');L.push([x,250,t,'sm'])});L.push([360,90,'1928 to 1932','yr red'],[360,370,'the first plan','sm'])}
 if(i===2){s+=suit(150,390,1.3)+suit(220,390,1.3)+desk(185,330,200)+sheet(185,230,1)+arr('M300,250H420','#9b2c12',6,'ahr');[480,560,640].forEach(x=>s+=factory(x,380,.6));L=[[185,80,'Gosplan','yr'],[560,80,'every factory','yr'],[185,120,'prices, wages, output','sm']]}
 if(i===3){s+=bar(220,140,420,56,90,100,'#c4451c')+bar(220,260,420,56,25,100,'#8b93a3');L=[[200,168,'heavy industry','sm l2'],[200,288,'consumer goods','sm l2'],[360,80,'priorities of the plans','yr']]}
 if(i===4){s+=`<rect x="140" y="200" width="160" height="120" fill="#e8d49a" stroke="${INK}" stroke-width="3"/>`+cross(220,260,50,9)+arr('M330,260H430','#9b2c12',6,'ahr')+star(540,260,80,RDF);L=[[220,80,'private shops','yr'],[540,80,'the state','yr red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 27: industrialisation and women ---------- */
{
const sl=$('#s27'),G=stage(27);
const vI=vR(64,50,540,400);
const steps=[
 {lab:'Money',ft:'Paid for at home',h:'Where the money came from',p:'The money for industry came almost entirely from inside the Soviet Union: profits ploughed back, strict discipline on the workers, and grain sold abroad. Foreign technicians were hired, and education was expanded to train Soviet ones.',w:'Foreigners would not invest in a communist state.'},
 {lab:'Workers',ft:'Medals and labour camps',h:'Rewards and punishments',p:'The best workers won medals: in 1935 the miner Alexei Stakhanov became a national hero for cutting a record amount of coal. Bad work could mean a spell in a forced labour camp.',w:'The plans were driven by reward and fear.'},
 {lab:'New towns',ft:'New industrial towns, many east of the Urals',h:'Built from nothing',p:'Hundreds of factories and new industrial towns were built, many east of the Ural Mountains, safer from invasion: steel at Magnitogorsk, coal and steel at Kuznetsk, a great dam on the Dnieper, and oil at Baku.',w:'In 1941 these towns kept the Soviet Union fighting.'},
 {lab:'1940',ft:'By 1940: more steel than Britain',h:'An industrial power',p:'Soviet steel output rose from about 4 million tonnes in 1928 to about 18 million in 1940, more than Britain’s; Soviet industry rivalled Germany’s.',w:'The Soviet Union industrialised at an astonishing pace.'},
 {lab:'The cost',ft:'The cost: ‘thousands of wills subordinated to one’',h:'At the workers’ expense',p:'The achievement was paid for with the toil and suffering of the workers, the will of one party and one leader, and a lack of consumer goods.',w:'Material hardship for the many.'},
 {lab:'1917',ft:'1917: women declared equal',h:'Equal, on paper',p:'The revolution declared women equal to men. The Bolsheviks expected public kitchens, dining rooms and kindergartens to free women from ‘domestic slavery’.',w:'A promise that was only partly kept.'},
 {lab:'1950',ft:'Women at work',h:'Into the factories and professions',p:'Under the plans, millions of women worked in factories and on farms, and many trained as engineers and scientists. By 1950 more than three-quarters of Soviet doctors were women.',w:'Most women also kept all the housework.'}];
chain(sl,steps,i=>{
 if(i===2){G.rus(vI,RU.rg('su45',RUS2)+RNB({}),RU.bl(),['magnitogorsk','kuznetsk','zaporozhye','baku','karaganda'].map((k,j)=>RU.mk(k,{magnitogorsk:'Magnitogorsk',kuznetsk:'Kuznetsk',zaporozhye:'Dnieper dam',baku:'Baku oil',karaganda:'Karaganda'}[k],k==='kuznetsk'?'l':k==='zaporozhye'||k==='baku'?'r':'b','red')).join('')+RU.mk('moscow','Moscow','r','cap')+RU.lab(vI,[61,59],'Urals','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=wheat(130,390,1.5)+arr('M200,300H280','#9b2c12',5,'ahr')+coins(340,380,6)+arr('M400,300H480','#9b2c12',5,'ahr')+factory(590,380,1.1);L=[[130,80,'grain exports','yr'],[340,80,'profits','yr'],[590,80,'industry','yr']]}
 if(i===1){s+=worker(200,390,1.8,{hat:'cap',hatc:'#3a3a40'})+star(250,260,18,GOLD)+tower(520,400,1.2)+wire(430,640,380);L=[[200,80,'a Stakhanovite','yr'],[520,80,'a labour camp','yr']]}
 if(i===3){[['1928',4,'#c4451c'],['1940',18,'#c4451c'],['Britain, 1940',13,'#8b93a3']].forEach(([t,v,c],j)=>{s+=bar(240,110+j*95,300,50,v,20,c);L.push([225,135+j*95,t,'sm l2'],[240+300*v/20+10,135+j*95,'about '+v+' m','sm l'])});L.push([360,60,'steel, million tonnes','yr'])}
 if(i===4){for(let j=0;j<6;j++)s+=worker(110+j*60,390,1.1);s+=arr('M470,300H540','#9b2c12',5,'ahr')+stalin(620,390,1.5);L=[[260,80,'thousands of wills','yr'],[620,80,'one will','yr']]}
 if(i===5){s+=baba(170,390,1.7)+`<rect x="320" y="200" width="320" height="180" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`;['kitchens','dining rooms','kindergartens'].forEach((t,j)=>L.push([480,240+j*50,t,'sm']));L.push([170,80,'equal rights','yr'],[480,80,'to free women from housework','yr'])}
 if(i===6){s+=baba(150,390,1.5,{coat:'#4a5560'})+man(330,390,1.5,{robe:true,coat:'#fbf7ee',hat:'scarf',hatc:'#e8e2d0'})+tractor(540,390,1);for(let j=0;j<4;j++)s+=`<circle cx="${160+j*120}" cy="140" r="${j<3?16:16}" fill="${j<3?'#c4451c':'#d9cdb4'}" stroke="${INK}" stroke-width="2"/>`;L=[[300,100,'doctors in 1950: three in four were women','sm'],[150,420,'factories','sm'],[330,420,'medicine','sm'],[540,420,'farms','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 28: collectivisation ---------- */
{
const sl=$('#s28'),G=stage(28);
const vF=vR(48,47,420,320);
const steps=[
 {lab:'1929',ft:'From 1929: collective farms',h:'The kolkhoz',p:'From 1929 the peasants’ small holdings, animals and tools were merged into collective farms of thousands of acres, to be worked with machines and tractors. The state seized over 25 million private farms.',w:'The peasants were to be part of the planned economy.'},
 {lab:'Kulaks',ft:'The kulaks resist',h:'Resistance',p:'The peasants resisted, the better-off kulaks above all: they slaughtered their cattle and burned their crops rather than hand them over.',w:'Stalin declared war on the countryside.'},
 {lab:'Terror',ft:'‘Liquidated as a class’',h:'Shot or deported',p:'The kulaks were ‘liquidated as a class’: shot, or deported to labour camps. Poorer peasants were herded onto the collective farms at bayonet point.',w:'A second terror, in the villages.'},
 {lab:'1929–33',ft:'1929 to 1933: the herds halve',h:'A disaster for farming',p:'Between 1929 and 1933 the number of horses, vital for transport in the countryside, fell from about 34 million to 16 million, and of cattle from 68 million to under 39 million. Grain output did not rise.',w:'Farming took decades to recover.'},
 {lab:'1932–33',ft:'1932 to 1933: famine',h:'Famine',p:'Yet grain was exported to pay for machinery. In 1932 and 1933 famine struck Ukraine, the Kuban, the Volga and Kazakhstan, and millions starved. In Ukraine it is remembered as the Holodomor.',w:'One of the worst famines of the century, made by policy.'},
 {lab:'Why',ft:'What collectivisation was for',h:'Stalin’s aims',p:'By 1939 more than nine in ten peasants lived on collective farms. Collectivisation delivered planned crops for the plans, sent twenty million peasants into the towns, paid for machinery with grain exports, and put the peasants under the party’s control.',w:'A brutal means to Stalin’s ends.'}];
chain(sl,steps,i=>{
 if(i===4){G.rus(vF,RU.rg('su45',RUS2)+RU.rg('famine','#c98f8f')+RNB({}),RU.bl(),RU.mk('kiev','Kiev','r')+RU.mk('moscow','Moscow','r','cap')+RU.lab(vF,[33,48.4],'Ukraine','tag sm')+RU.lab(vF,[68,48],'Kazakhstan','tag sm')+RU.lab(vF,[47.5,51.5],'Volga','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){for(let j=0;j<12;j++)s+=`<rect x="${60+(j%4)*55}" y="${150+Math.floor(j/4)*65}" width="48" height="58" fill="${['#c9b06a','#a7c48a','#d8c08a'][j%3]}" stroke="${INK}" stroke-width="2"/>`;s+=arr('M300,250H380','#9b2c12',6,'ahr')+`<rect x="400" y="150" width="270" height="190" fill="#c9b06a" stroke="${INK}" stroke-width="3"/>`+tractor(540,330,.9);L=[[170,100,'small farms','yr'],[535,100,'a collective farm','yr']]}
 if(i===1){s+=peasant(200,390,1.8,{beard:'#3a2a1a'})+boom(470,300,50,'#e8732a')+wheat(470,390,1.1);L=[[200,80,'a kulak','yr'],[470,80,'burned rather than given up','yr']]}
 if(i===2){s+=soldier(170,390,1.5,{flip:true})+peasant(300,390,1.4)+peasant(370,390,1.4)+train(570,350,1,'#5b616b');L=[[300,80,'at bayonet point','yr'],[570,80,'deported','yr']]}
 if(i===3){[['horses, 1929',34],['horses, 1933',16],['cattle, 1929',68],['cattle, 1933',38.6]].forEach(([t,v],j)=>{s+=bar(260,90+j*80,360,44,v,70,j%2?'#8b93a3':'#9a7a52');L.push([245,112+j*80,t,'sm l2'],[260+360*v/70+8,112+j*80,(j===3?'under 39':v)+' m','sm l'])})}
 if(i===5){[['planned crops',''],['20 million to the towns',''],['grain sold for machines',''],['kulaks destroyed',''],['peasants under the party','']].forEach(([t],j)=>{s+=box(360,90+j*66,420,52,'#fbf7ee');L.push([360,90+j*66,t,'sm'])})}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 29: the purges ---------- */
{
const sl=$('#s29'),G=stage(29);
const steps=[
 {lab:'1932',ft:'1932: the Ryutin Platform',h:'‘The gravedigger of the Revolution’',p:'Martemyan Ryutin, an Old Bolshevik, and his circle called for slower industrialisation, an end to forced collectivisation and Stalin’s removal. They were punished, and leaders who had read their platform were expelled and banished from Moscow.',w:'Stalin began with the Old Bolsheviks, the most independent-minded.'},
 {lab:'Dec 1934',ft:'December 1934: Kirov shot',h:'A pretext',p:'Sergei Kirov, a popular member of the Politburo, was shot in Leningrad in December 1934. The murder was blamed on Stalin’s critics and used to launch the purges.',w:'Anyone could now be accused.'},
 {lab:'1936–38',ft:'1936 to 1938: the show trials',h:'Confessions',p:'In three great show trials in Moscow, leading Old Bolsheviks, among them Zinoviev, Kamenev and Bukharin, confessed to crimes they had not committed, and were shot.',w:'The founders of the party were destroyed by it.'},
 {lab:'1937–38',ft:'1937 to 1938: the Great Terror',h:'Every walk of life',p:'The purge reached the army, where Marshal Tukhachevsky and many commanders were shot, and every walk of life: officials, scholars, artists, engineers, scientists, kulaks and whole national minorities.',w:'Millions were arrested, shot or sent to the camps.'},
 {lab:'Gulag',ft:'The Gulag',h:'The camps',p:'The prisoners filled forced labour camps, the Gulag, many in the far north and Siberia, where they mined gold and coal and built canals and railways.',w:'Slave labour was part of the economy.'},
 {lab:'To 1953',ft:'1938 to 1953: the terror goes on',h:'Fear',p:'The Great Purge officially ended in 1938, but the secret police, the NKVD, went on arresting men, women and even children until Stalin’s death in 1953.',w:'Stalin had no rivals left, and the people were cowed, but the country lost many of its best minds.'}];
chain(sl,steps,i=>{
 if(i===4){G.rus(VUSSR,RU.rg('su45',RUS2)+RNB({}),RU.bl(),['kolyma','vorkuta','norilsk','karaganda','solovki','magadan'].map(k=>RU.mk(k,{kolyma:'Kolyma',vorkuta:'Vorkuta',norilsk:'Norilsk',karaganda:'Karaganda',solovki:'Solovki',magadan:''}[k],k==='vorkuta'?'b':k==='solovki'?'l':'r','agg')).join('')+RU.mk('moscow','Moscow','b','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=man(200,390,1.7,{coat:'#3a3a40',mo:true,hair:'#3a3a3a'})+sheet(450,250,1.6);L=[[200,80,'Ryutin','yr'],[450,80,'his platform','yr'],[450,380,'‘remove Stalin’','sm red']]}
 if(i===1){s+=suit(360,390,1.9,{coat:'#3a3a40'})+boom(470,220,30);L=[[360,80,'Kirov, Leningrad','yr']]}
 if(i===2){s+=desk(360,300,360);[[250,'Zinoviev'],[360,'Kamenev'],[470,'Bukharin']].forEach(([x,t])=>{s+=suit(x,280,1.1);L.push([x,380,t,'sm'])});L.push([360,80,'Moscow show trials','yr'])}
 if(i===3){s+=man(130,390,1.4,{coat:'#6b6b50',hat:'cap',hatc:'#5d6352'})+suit(240,390,1.4)+man(350,390,1.4,{coat:'#fbf7ee',specs:true})+peasant(460,390,1.4)+baba(570,390,1.4);L=[[360,80,'army, officials, scientists, peasants, minorities','yr']]}
 if(i===5){s+=tower(220,400,1.3)+wire(100,340,380)+suit(500,390,1.5,{coat:'#2a2a2e',hat:'cap',hatc:'#2a2a2e'});L=[[220,80,'the camps','yr'],[500,80,'the NKVD','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 30: minds under control ---------- */
{
const sl=$('#s30'),G=stage(30);
const steps=[
 {lab:'New man',ft:'‘A new man’ and socialist realism',h:'Shaping minds',p:'Stalin called for ‘a new man’, a disciplined builder of socialism. Education, culture and religion came under the state, and art had to follow socialist realism: showing the world as the party saw it or hoped to make it.',w:'Even private thoughts were to be shaped.'},
 {lab:'Press',ft:'The press, cinema and radio',h:'Censorship',p:'Newspapers, films and radio were strictly censored. They could print nothing against the state, and had to praise communism and Stalin’s achievements.',w:'Only one voice could be heard.'},
 {lab:'Schools',ft:'Schools and youth organisations',h:'Loyal citizens',p:'From nursery to university, schools trained dutiful citizens and taught the virtues of the party and its leader. State youth organisations prepared future party members. Russian was made compulsory in schools and offices.',w:'The minorities resented the Russian language being forced on them.'},
 {lab:'Artists',ft:'Writers, artists and musicians',h:'Conform or suffer',p:'Writers, artists, musicians and actors had to glorify the Soviet achievement and ideology. Those who did not conform were persecuted.',w:'Many of the best fell silent, or died in the camps.'},
 {lab:'1931',ft:'Religion: the cathedral destroyed, 1931',h:'Atheism by the state',p:'Atheism was promoted by the state. The Orthodox Church was subordinated, most churches, synagogues and monasteries were closed and priests persecuted. In 1931 Moscow’s Cathedral of Christ the Saviour was blown up.',w:'Communism was to replace faith.'},
 {lab:'1936',ft:'1936: a democratic constitution, on paper',h:'An illusion',p:'The constitution of 1936 promised universal suffrage, secret ballots, and freedom of speech and religion.',w:'It meant nothing while the party and Stalin decided everything.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=worker(250,390,1.8)+`<rect x="400" y="150" width="200" height="230" fill="#fbf6e8" stroke="#7a5a3a" stroke-width="10"/>`+worker(500,350,1.2,{arms:'up'})+factory(470,340,.4);L=[[250,80,'a new man','yr'],[500,80,'socialist realism','yr']]}
 if(i===1){s+=news(200,250,1.7,1)+news(370,250,1.7)+`<g transform="translate(540,250)"><rect x="-60" y="-50" width="120" height="100" rx="10" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/><circle cx="-20" cy="0" r="28" fill="#d9cdb4" stroke="${INK}" stroke-width="2"/></g>`;L=[[200,80,'censored','yr'],[370,80,'praise','yr'],[540,80,'radio','yr']]}
 if(i===2){s+=suit(160,390,1.5)+desk(160,330,180);[340,410,480,550,620].forEach(x=>s+=man(x,390,1,{coat:'#4a5560',sash:'#c4271c'}));L=[[160,80,'school','yr'],[480,80,'Pioneers','yr'],[480,420,'red scarves','sm']]}
 if(i===3){s+=book(200,270,1.2,'#7a2a18')+man(470,390,1.6,{coat:'#3a3a40',specs:true})+cross(470,260,50,9);L=[[200,80,'praise','yr'],[470,80,'or persecution','yr']]}
 if(i===4){s+=church(360,410,1.45)+boom(360,270,70,'#8a8f96');L=[[360,60,'Cathedral of Christ the Saviour, 1931','yr']]}
 if(i===5){s+=sheet(220,250,1.8)+ballot(220,390,.6)+stalin(520,390,1.7);L=[[220,80,'the constitution','yr'],[520,80,'the reality','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 31: from the League to the pact with Hitler ---------- */
{
const sl=$('#s31'),G=stage(31);
const vEu=vE(19,51,1500,1150),vEE=vE(24,53,1050,850);
const steps=[
 {lab:'1934',ft:'September 1934: joining the League',h:'Collective security',p:'As Hitler’s Germany grew stronger, Stalin turned to cooperation with the Western powers. In September 1934 the Soviet Union joined the League of Nations.',w:'The communist state joined the ‘League of victors’ it had once despised.'},
 {lab:'1935',ft:'May 1935: a pact with France',h:'An ally in the West',p:'In May 1935 the Soviet Union signed a pact of mutual assistance with France.',w:'Germany now faced the old nightmare of enemies on two fronts.'},
 {lab:'1936',ft:'1936: the Spanish Civil War',h:'Help for the Republic',p:'When civil war broke out in Spain in 1936, Stalin sent arms and advisers to the socialist-led Republic, against the Nationalists, who were backed by Hitler and Mussolini.',w:'The Republic lost in 1939.'},
 {lab:'Aug 1939',ft:'August 1939: the Nazi-Soviet Pact',h:'A deal with Hitler',p:'Stalin came to believe the West wanted Hitler to turn east and destroy the Soviet Union. In August 1939 he signed a pact with Hitler: neither would attack the other, and a secret protocol divided Eastern Europe into spheres of influence.',w:'A week later Hitler invaded Poland, and the Second World War began.'}];
chain(sl,steps,i=>{
 if(i===0||i===1){G.map(vEu,EU({su:RUSF,fr2:i?GREENF:PALE}),B23+(i?go(G.m,['moscow','paris']):go(G.m,['moscow','geneva'])),M.mk('moscow','Moscow','r','cap')+(i?M.mk('paris','Paris','l'):M.mk('geneva','Geneva','l','big'))+M.lab(vEu,[40,60.5],'Soviet Union','tag'));return}
 if(i===2){G.map(vEu,EU({su:RUSF,es:'#e6c0c0'}),B23+go(G.m,['moscow',[22,45],[5,40],'madrid']),M.mk('moscow','Moscow','r','cap')+M.mk('madrid','Madrid','r','big')+M.lab(vEu,[-4,42.5],'Spain','tag'));return}
 if(i===3){G.map(vEE,EU({su:RUSF,fi:RUS2,ee:RUS2,lv:RUS2,pl39s:RUS2,bess:RUS2,pl39g:'#c9ccd4',lt2:'#c9ccd4',de2:GERF,de39:GERF}),B23,M.mk('moscow','Moscow','r','cap')+M.mk('berlin','Berlin','r','cap')+M.lab(vEE,[37,60],'Soviet sphere','tag')+M.lab(vEE,[10.5,49.6],'German sphere','tag'));return}
});
}

/* ---------- slide 32: the legacy of the revolution ---------- */
{
const sl=$('#s32'),G=stage(32);
const steps=[
 {lab:'1789',ft:'Heir to the French Revolution',h:'The revolution moves east',p:'The Russian Revolution has been seen as the eastward advance of the French Revolution of 1789: it smashed autocracy, gave land to the peasants and freed the oppressed nationalities.',w:'One of the most significant events of the twentieth century.'},
 {lab:'New order',ft:'A radical new order',h:'Firsts',p:'It overthrew the last absolute monarchy in Europe and founded a state on the ideals of Marxian socialism, with workers’ control of industry, compulsory labour and equality of the sexes.',w:'Many developments of the century flowed from it.'},
 {lab:'Welfare',ft:'Work, bread and schooling for all',h:'Narrowing the gap',p:'There was no unemployment and no hard-core poverty; food, housing and transport were subsidised, and health care and education were free.',w:'The gap between rich and poor narrowed greatly.'},
 {lab:'Power',ft:'From rural backwater to world power',h:'A superpower',p:'The Soviet Union was quickly transformed from a rural, undeveloped country into a major economic, military and political power; by official figures, more than 70 per cent of its national product came from industry by 1932.',w:'A model, for a time, for many developing countries.'},
 {lab:'The cost',ft:'The cost in lives and freedom',h:'A new autocracy',p:'The Tsar’s autocracy was replaced by the Bolsheviks’ authoritarian rule, above all under Stalin: the dictatorship not of the proletariat but of the Communist Party. The civil war, collectivisation, the labour camps, the purges and the famines took millions of lives; freedom of expression and of religion were lost.',w:'The achievements came at a terrible human cost.'},
 {lab:'The irony',ft:'The irony of history',h:'A heavier tyranny',p:'Within twenty years of ending the tyranny of the Tsars, the revolution had imposed a heavier and more brutal one. Its internationalism gave way to suspicion of foreigners, an iron curtain divided Europe, and the world entered the Cold War.',w:'A revolution for freedom ended in a new kind of empire, which fell in 1991.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=flag(110,150,['#2f4f93','#fbf7ee','#b3243b'],110,70)+arr('M260,220H420','#9b2c12',7,'ahr')+redflag(500,150,1);L=[[165,80,'France, 1789','yr'],[555,80,'Russia, 1917','yr']]}
 if(i===1){s+=crown(160,250,1.3)+cross(160,250,55,9)+factory(360,380,.9)+baba(560,390,1.6);L=[[150,80,'no monarchy','yr'],[360,80,'workers’ control','yr'],[580,80,'equal rights','yr']]}
 if(i===2){[['work',110],['food',240],['housing',370],['health',500],['school',630]].forEach(([t,x])=>{s+=box(x,250,110,110,'#e8f0dc');L.push([x,250,t,'sm'])});L.push([360,80,'for everyone','yr'])}
 if(i===3){s+=`<rect x="100" y="250" width="160" height="120" fill="#c9b06a" stroke="${INK}" stroke-width="3"/>`+peasant(180,370,.9)+arr('M290,300H400','#9b2c12',7,'ahr')+factory(520,380,1.1)+missile(650,390,.8);L=[[180,80,'rural','yr'],[540,80,'industrial power','yr']]}
 if(i===4){s+=tower(130,400,1.1)+wire(40,240,380)+news(360,250,1.4,1)+church(590,390,.8)+cross(590,300,45,8);L=[[130,80,'camps','yr'],[360,80,'censorship','yr'],[590,80,'no free faith','yr']]}
 if(i===5){s+=tsar(170,390,1.6)+arr('M260,260H360','#9b2c12',6,'ahr')+stalin(440,390,1.6)+wallB(520,690,390,110);L=[[170,80,'the Tsars','yr'],[440,80,'Stalin','yr'],[605,80,'iron curtain','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- the recall cards and the deck ---------- */
Story.start({slug:'the-russian-revolution',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['When did the two Russian revolutions of 1917 take place?','In March and November 1917: the February and October Revolutions by Russia’s old calendar.'],
 ['What were the three parts of Nicholas I’s ‘official nationality’?','Orthodoxy, Autocracy and Nationality.'],
 ['What did Alexander II do in 1861?','He freed more than 22 million serfs from bondage to the nobles.'],
 ['What was Russification?','Forcing the Russian language, the Orthodox faith and Russian culture on all the Tsar’s subjects, especially Poles, Finns and Jews, with repression and pogroms.'],
 ['When did the Social Democrats split, and into what?','In 1903, into the Bolsheviks, led by Lenin, and the Mensheviks.'],
 ['What happened on Bloody Sunday?','On 22 January 1905 soldiers fired on a peaceful crowd at the Winter Palace in St Petersburg, killing hundreds.'],
 ['What did the October Manifesto of 1905 promise?','Civil rights and an elected parliament, the Duma.'],
 ['Give three reasons why the Provisional Government failed.','It postponed land reform, kept Russia in the war, opposed independence for the minorities; prices soared; power was shared with the soviets; the Kornilov affair discredited it; the Bolsheviks promised peace and land.'],
 ['What were the April Theses?','Lenin’s ten directives of April 1917: no support for the Provisional Government, an end to the war, land to the peasants and ‘all power to the soviets’.'],
 ['What did Russia lose at Brest-Litovsk in 1918?','Finland, the Baltic lands, Poland and Ukraine: a quarter of its population and three-quarters of its iron and steel.'],
 ['Why did the Reds win the civil war?','A disciplined Red Army led by Trotsky, control of the centre and its industry, the peasants’ support, War Communism, and divided Whites tainted by foreign links.'],
 ['What was the New Economic Policy?','Lenin’s policy of 1921: the state kept the ‘commanding heights’, while small private trade returned and peasants could sell their surplus after a tax.'],
 ['What was ‘socialism in one country’?','Stalin’s policy of putting the interests of the Soviet state above world revolution.'],
 ['What were the Five Year Plans?','Plans from 1928 for rapid industrialisation, above all heavy industry, in a command economy run by Gosplan.'],
 ['What was collectivisation, and what did it cost?','From 1929 peasant farms were merged into collective farms; the kulaks were ‘liquidated’, herds halved and famine killed millions in 1932 and 1933.'],
 ['What was the Great Purge?','Stalin’s terror of 1934 to 1938, set off by Kirov’s murder: show trials, executions and labour camps for millions.'],
 ['Why did Stalin make a pact with Hitler in August 1939?','He came to believe the West wanted Hitler to turn east and destroy the Soviet Union. Neither side was to attack the other, and a secret protocol divided Eastern Europe into spheres of influence.']]});
}
