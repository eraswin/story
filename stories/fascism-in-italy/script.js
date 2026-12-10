/* Fascism in Italy and Nazism in Germany: the pictures on each slide and what tapping them does (the two stories share this kit).
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: D.e, Europe, North Africa and West Asia in a Lambert conformal conic projection, with the states of
   1914, 1923, 1939 and the Cold War built from today's units (A = region shapes, G = each state or group as a list of them, L = border lines
   of each era, stored once with a mask of the eras they belong to), and D.w, the world in Miller. Smaller regions (the Rhineland, the
   Sudetenland, the zones of 1940, the fronts) are drawn here in longitude and latitude and clipped to the states they lie in. */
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
  fezb:`<path d="M-9,-94L-7,-108H7L9,-94Z" fill="#1d1d22" stroke="${INK}" stroke-width="1.5"/><path d="M6,-106Q14,-100 12,-90" fill="none" stroke="#1d1d22" stroke-width="2.5"/>`,
  zuc:`<path d="M-9,-93Q0,-102 9,-93Z" fill="#fbf7ee" stroke="${INK}" stroke-width="1.5"/>`,
  kepi2:`<path d="M-12,-92L-11,-104H11L12,-92Z" fill="${hatc||'#8a6a3a'}" stroke="${INK}" stroke-width="1.5"/><path d="M-13,-92H17" stroke="#1d1d22" stroke-width="3.5"/>`,
  peak:`<path d="M-15,-94Q-14,-108 0,-108Q14,-108 15,-94Z" fill="${hatc||'#1d1d22'}" stroke="${INK}" stroke-width="1.5"/><path d="M-14,-94H14" stroke="${hatc==='#fbf7ee'?'#8a8070':'#6b6b6b'}" stroke-width="2"/><path d="M-4,-93H19" stroke="#1d1d22" stroke-width="3.5"/>`,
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
 (mo==='tb'?`<rect x="-3.2" y="-81.5" width="6.4" height="3.6" fill="#2a2620"/>`:'')+(mo&&mo!=='tb'?`<path d="M-9,-79Q-4,-83 0,-80Q4,-83 9,-79" fill="none" stroke="${mo===true?'#4a3a2a':mo}" stroke-width="3" stroke-linecap="round"/>`:'')+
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


/* ---------- the two stories' own kit ---------- */
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));
const DH=440;
/* a diagram on paper with a card behind */
const sheetD=(H=DH,f='#f6f1e4')=>paper(DW,H)+card(20,20,DW-40,H-40,f);
const chainArrow=(x1,y,x2,c='#9b2c12')=>arr(`M${x1},${y}H${x2}`,c,6,c==='#9b2c12'?'ahr':'ahd');
/* draw inner clipped to the shape of one or more states (groups of D.e) */
let CLIPN=0;
const clipTo=(keys,inner)=>{const id='ct'+(CLIPN++);return `<clipPath id="${id}"><path d="${[].concat(keys).map(gp).join('')}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`};
/* a region drawn by hand in longitude and latitude, filled (it sits in the regions group, so it is clipped to land) */
const zone=(pts,fill,cls='')=>`<path class="rgn ${cls}" d="${line(M.P(...pts))}Z" style="fill:${fill}"/>`;
/* a band between an outer and an inner ring of points */
const band=(outer,inner,fill,cls='')=>`<path class="rgn ${cls}" d="${line(M.P(...outer))}Z${line(M.P(...inner))}Z" style="fill:${fill}"/>`;
/* the outline of a hand-drawn region, over the map */
const zline=(pts,cls='zl')=>`<path class="${cls}" d="${line(M.P(...pts))}Z"/>`;

/* ---------- hand-drawn regions, all approximate ---------- */
/* the demilitarised Rhineland: the left bank of the Rhine and a strip 50 km wide on the right bank */
const RHINE=[[6.12,51.85],[6.75,51.98],[7.30,51.85],[7.50,51.50],[7.70,51.15],[7.85,50.85],[8.25,50.55],[8.95,50.20],[9.15,49.75],[9.10,49.30],[8.90,48.95],[8.55,48.55],[8.35,48.10],[8.30,47.66],[7.62,47.62],[7.56,47.85],[7.62,48.25],[7.82,48.58],[8.10,48.80],[8.22,48.97],[7.60,49.07],[7.05,49.13],[6.73,49.17],[6.56,49.33],[6.38,49.47],[6.48,49.75],[6.20,50.08],[6.32,50.35],[6.20,50.55],[6.08,50.72],[6.12,50.95],[6.17,51.20],[6.25,51.50]];
/* the Ruhr, occupied by France and Belgium in 1923 */
const RUHR=[[6.55,51.62],[7.00,51.75],[7.45,51.72],[7.85,51.62],[7.85,51.38],[7.45,51.25],[7.00,51.18],[6.70,51.22],[6.52,51.40]];
/* Bohemia and Moravia: a box round them, and the mainly Czech core left after Munich (the Sudetenland is the band between) */
const BOHBOX=[[11.6,48.2],[19.8,48.2],[19.8,51.4],[11.6,51.4]];
const CZCORE=[[13.25,49.62],[13.55,50.08],[13.95,50.30],[14.55,50.40],[15.05,50.52],[15.55,50.40],[16.05,50.18],[16.50,49.95],[17.20,49.78],[17.75,49.88],[18.30,49.80],[19.6,49.6],[19.6,48.4],[17.40,48.80],[16.75,49.00],[15.85,49.02],[15.05,48.98],[14.45,49.02],[13.95,49.18],[13.45,49.38]];
/* the Free City of Danzig, and a box for the Polish Corridor (clipped to Poland) */
const DANZIG=[[18.43,54.47],[18.60,54.44],[18.95,54.37],[19.40,54.36],[19.30,54.25],[19.15,54.12],[18.85,54.02],[18.60,54.08],[18.45,54.22]];
const CORBOX=[[16.9,55.2],[19.7,55.2],[19.7,53.25],[16.9,53.25]];
/* France in 1940: the occupied zone, north and west of the demarcation line (clipped to France) */
const OCC40=[[6.15,46.2],[5.50,47.05],[4.85,46.75],[4.10,46.45],[3.35,46.55],[2.10,47.20],[1.00,47.10],[0.75,46.50],[0.60,46.00],[0.20,45.55],[0.05,45.10],[-0.15,44.80],[-0.35,44.30],[-0.45,43.85],[-0.75,43.45],[-1.25,43.10],[-3.0,43.2],[-6.5,48.5],[1.5,51.8],[8.6,49.6],[8.4,47.6],[7.0,47.3]];
/* Italy, September 1943: occupied by the Germans north of the Gustav Line (clipped to Italy) */
const ITN43=[[13.70,41.20],[13.85,41.50],[14.10,41.90],[14.45,42.37],[15.2,42.6],[14.5,45.2],[14.2,46.9],[10.5,47.4],[6.4,46.2],[6.6,43.8],[8.6,43.9],[9.8,43.5],[11.2,42.0],[12.6,41.3]];
/* Italy, autumn 1944: north of the Gothic Line */
const ITN44=[[10.05,44.00],[10.60,44.12],[11.20,44.14],[11.70,44.08],[12.30,43.93],[12.95,43.92],[13.6,44.2],[14.5,45.2],[14.2,46.9],[10.5,47.4],[6.4,46.2],[6.6,43.8],[8.6,43.9],[9.7,43.95]];
/* the Papal States before 1860 and in 1860 to 1870 (Lazio), clipped to Italy */
const PAPAL=[[11.45,42.45],[11.9,42.9],[12.2,42.95],[12.6,42.85],[13.2,42.75],[13.4,42.4],[13.9,41.65],[13.9,41.2],[13.6,41.15],[12.5,41.4],[11.5,42.1]];
/* the eastern front: the furthest German advance in December 1941 and in November 1942 */
const F41=[[29.9,59.85],[30.3,59.76],[30.8,59.74],[31.05,59.93],[31.4,59.6],[32.5,59.5],[33.4,59.55],[32.1,58.6],[31.4,58.2],[32.8,57.3],[34.6,56.7],[35.9,56.8],[36.8,56.3],[37.0,55.8],[36.6,55.3],[37.2,54.5],[37.8,54.0],[37.2,53.0],[36.6,52.0],[37.0,51.0],[37.3,50.0],[38.0,49.0],[38.6,48.0],[39.3,47.2]];
const F42=[[29.9,59.85],[30.3,59.76],[30.8,59.74],[31.05,59.93],[31.4,59.6],[33.0,59.4],[31.5,58.2],[32.5,57.3],[34.0,56.6],[34.6,55.9],[35.0,55.2],[35.6,54.3],[36.5,53.2],[37.2,52.4],[38.8,52.0],[39.3,51.6],[40.2,50.5],[41.5,49.9],[43.0,49.4],[44.5,48.8],[44.6,48.5],[44.3,47.5],[44.3,46.3],[45.0,45.0],[44.6,43.7],[43.6,43.5],[41.5,43.9],[39.0,44.4],[37.8,44.75]];
/* the German-held side of each front (west of it), clipped to the Soviet Union of 1941 */
const westOf=(f)=>f.concat([[39.0,44.0],[30,44],[20,50],[20,59.5],[29.5,59.75]]);
/* the Soviet Union as it was in June 1941 */
const SU41=['su','pl39s','bess','lt2','lv','ee'];

/* ---------- a parliament as a half circle of seats ---------- */
/* parts = [[seats, colour], ...] from left to right; centre (cx, cy) at the foot, outer radius r */
const hemi=(cx,cy,r,parts,rows)=>{
 const N=parts.reduce((a,p)=>a+p[0],0);rows=rows||Math.max(4,Math.round(Math.sqrt(N/2.6)));
 const r0=r*.36,dr=(r-r0)/(rows-1);
 const radii=Array.from({length:rows},(_,i)=>r0+i*dr),tot=radii.reduce((a,b)=>a+b,0);
 const counts=radii.map(x=>Math.floor(N*x/tot));let left=N-counts.reduce((a,b)=>a+b,0);
 for(let i=rows-1;left>0;i=(i-1+rows)%rows){counts[i]++;left--}
 const seats=[];radii.forEach((R,i)=>{const n=counts[i];for(let j=0;j<n;j++){const a=Math.PI*(n>1?j/(n-1):.5);seats.push([a,cx-Math.cos(a)*R,cy-Math.sin(a)*R])}});
 seats.sort((p,q)=>p[0]-q[0]);
 const sr=Math.min(dr*.44,Math.PI*r0/Math.max(1,counts[0]-1)*.44);
 let k=0,out='';parts.forEach(([n,c])=>{for(let j=0;j<n;j++){const s=seats[k++];out+=`<circle cx="${f1(s[1])}" cy="${f1(s[2])}" r="${f1(sr)}" fill="${c}"/>`}});
 return out};

/* ---------- people ---------- */
const blackshirt=(x,y,s=1,o={})=>man(x,y,s,{coat:'#1d1d22',legs:'#2a2a2e',hat:'fezb',...o});
const duce=(x,y,s=1,o={})=>man(x,y,s,{coat:'#1d1d22',legs:'#2a2a2e',...o});
const king=(x,y,s=.86,o={})=>man(x,y,s,{coat:'#5d6352',legs:'#3a3a40',hat:'cap',hatc:'#5d6352',mo:'#8a8a8a',...o});
const pope=(x,y,s=1,o={})=>man(x,y,s,{coat:'#fbf7ee',robe:true,hat:'zuc',specs:true,...o});
const hitler=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8a6a45',legs:'#3a3a40',hair:'#2a2620',mo:'tb',...o});
const brownshirt=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8a6a45',legs:'#3a3a40',hat:'kepi2',hatc:'#8a6a45',...o});
const ssman=(x,y,s=1,o={})=>man(x,y,s,{coat:'#1d1d22',legs:'#1d1d22',hat:'peak',hatc:'#1d1d22',...o});
const hinden=(x,y,s=1,o={})=>man(x,y,s,{coat:'#6f7563',legs:'#4d5244',hat:'pick',mo:'#e8e2d0',...o});
const bearded=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3a3a40',legs:'#2a2a2e',beard:'#4a3a2a',mo:'#4a3a2a',...o});
const freikorps=(x,y,s=1,o={})=>man(x,y,s,{coat:FIELDG,legs:'#4d5244',hat:'stahl',rifle:true,...o});
const gi=(x,y,s=1,o={})=>man(x,y,s,{coat:'#7d7552',legs:'#6b6248',hat:'brodie',hatc:'#5d6340',rifle:true,...o});
const redarmy=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8a8a6a',legs:'#6b6248',hat:'cap',hatc:'#6b6b50',rifle:true,...o});
const woman=(x,y,s=1,o={})=>man(x,y,s,{coat:'#7a5a8a',robe:true,hair:'#6b4a2e',...o});
const child=(x,y,s=.62,o={})=>man(x,y,s,{coat:'#8a6a45',legs:'#3a3a40',...o});

/* ---------- things ---------- */
/* the fasces: a bundle of rods tied round an axe, the ancient Roman sign of authority */
const fasces=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M14,-150Q48,-168 50,-138Q48,-112 14,-124Z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5"/><path d="M0,-170V-138" stroke="${INK}" stroke-width="5"/><rect x="-18" y="-140" width="36" height="140" rx="6" fill="#b08a4a" stroke="${INK}" stroke-width="3"/>`+
 [-9,0,9].map(a=>`<path d="M${a},-136V-4" stroke="#7a5a2a" stroke-width="2"/>`).join('')+[-112,-66,-20].map(v=>`<rect x="-20" y="${v}" width="40" height="8" fill="#b3243b" stroke="${INK}" stroke-width="1.5"/>`).join('')+`</g>`;
/* a radio set */
const radio=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-50" y="-80" width="100" height="80" rx="10" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-46" r="24" fill="#3a2a20" stroke="${INK}" stroke-width="2"/>${[-56,-46,-36].map(v=>`<path d="M-18,${v}H18" stroke="#8a6a4a" stroke-width="2"/>`).join('')}<circle cx="-30" cy="-12" r="5" fill="#e2b648"/><circle cx="30" cy="-12" r="5" fill="#e2b648"/></g>`;
/* a banknote with a value */
const note=(x,y,s=1,c='#b8c9a6')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-60" y="-32" width="120" height="64" rx="4" fill="${c}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="-26" cy="0" rx="18" ry="22" fill="none" stroke="#5b6a4a" stroke-width="2"/><path d="M4,-12H46M4,0H46M4,12H34" stroke="#5b6a4a" stroke-width="3"/></g>`;
/* a fire */
const flame=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0Q-40,-10 -30,-60Q-24,-40 -12,-40Q-26,-90 6,-120Q4,-80 24,-70Q30,-90 26,-100Q50,-70 36,-20Q30,0 0,0Z" fill="#e8732a" stroke="${INK}" stroke-width="2.5"/><path d="M0,-6Q-20,-12 -14,-40Q-4,-26 2,-30Q-6,-60 12,-76Q14,-50 22,-44Q30,-24 18,-8Z" fill="#f2c84a"/></g>`;
/* a building with a dome: the Reichstag */
const reichstag=(x,y,s=1,c='#e9e2d0')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-110" width="300" height="110" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="-170" y="-130" width="50" height="130" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="120" y="-130" width="50" height="130" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-60,-110Q-60,-190 0,-196Q60,-190 60,-110Z" fill="#b9c6c9" stroke="${INK}" stroke-width="3"/><path d="M-70,-110L0,-150L70,-110Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`+
 [-52,-26,0,26,52].map(a=>`<rect x="${a-7}" y="-104" width="14" height="80" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')+`<rect x="-80" y="-24" width="160" height="10" fill="${c}" stroke="${INK}" stroke-width="2"/></g>`;
/* a tank of the 1940s, facing right */
const tank2=(x,y,s=1,c='#6b7058')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-22" width="160" height="30" rx="14" fill="#3a3a40" stroke="${INK}" stroke-width="3"/>${[-56,-28,0,28,56].map(a=>`<circle cx="${a}" cy="-7" r="10" fill="#6b6b6b" stroke="${INK}" stroke-width="2"/>`).join('')}<path d="M-74,-22L-64,-46H64L78,-22Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-30,-46L-24,-70H30L36,-46Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M34,-60H100" stroke="${INK}" stroke-width="7"/></g>`;
/* a monoplane of the 1940s, facing right */
const plane2=(x,y,s=1,c='#8a8f96')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-2Q-40,-12 40,-8Q66,-4 70,2Q64,10 40,10Q-40,10 -70,4Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M-10,2L-30,34H-8L20,2Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M-62,-2L-74,-24H-60L-46,-4Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><circle cx="46" cy="-2" r="4" fill="#cfe3ea" stroke="${INK}" stroke-width="1.5"/></g>`;
/* a bomb falling */
const bomb=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-30Q12,-30 12,0Q12,22 0,30Q-12,22 -12,0Q-12,-30 0,-30Z" fill="#3a3f48" stroke="${INK}" stroke-width="2"/><path d="M-10,-30L-14,-44H14L10,-30" fill="#5b616b" stroke="${INK}" stroke-width="2"/></g>`;
/* a six-pointed star badge, as Jews were forced to wear */
const badge=(x,y,r=26)=>{const t=(a)=>Array.from({length:3},(_,i)=>{const q=a+i*2*Math.PI/3;return (i?'L':'M')+f1(x+Math.cos(q)*r)+','+f1(y+Math.sin(q)*r)}).join('')+'Z';return `<path d="${t(-Math.PI/2)}${t(Math.PI/2)}" fill="#f2c84a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`};
/* a fence of barbed wire on posts, from x0 to x1, its foot at y */
const fence=(x0,x1,y,h=110)=>{let o='';for(let x=x0;x<=x1;x+=60)o+=`<path d="M${x},${y}V${y-h}" stroke="#5b4a3a" stroke-width="6"/>`;for(let k=1;k<=4;k++)o+=`<path d="M${x0},${y-k*h/4.6}H${x1}" stroke="#4a4038" stroke-width="2"/>`;return o};
/* a microphone on a stand */
const mic=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V-90M-22,0H22" stroke="${INK}" stroke-width="5"/><rect x="-10" y="-120" width="20" height="34" rx="9" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/></g>`;
/* a loaf, a pile of notes and so on come from the shared kit (bread, coins, news, book, sheet, factory, wheat, tractor) */
/* a wheelbarrow of banknotes */
const barrow=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,-60H60L40,-10H-60Z" fill="#8a6a4a" stroke="${INK}" stroke-width="3"/>${[-50,-20,10,40].map((a,i)=>`<rect x="${a-6}" y="${-92+(i%2)*8}" width="44" height="30" rx="3" fill="#b8c9a6" stroke="${INK}" stroke-width="2" transform="rotate(${i*7-10} ${a+16} -76)"/>`).join('')}<circle cx="44" cy="0" r="16" fill="#3a3a40" stroke="${INK}" stroke-width="3"/><path d="M-80,-60L-120,-40M-60,-10L-70,10" stroke="${INK}" stroke-width="5"/></g>`;
/* a ship of the 1940s for the Battle of Britain and Dunkirk come from ship() */
/* a column of marchers with flags, from x0 to x1 at y (s = size) */
const march=(x0,x1,y,f,s=.55)=>{let o='';for(let x=x0;x<=x1;x+=46*s/.55)o+=f(x,y,s);return o};
/* party colours */
const PC={nsdap:'#8a5a2b',kpd:'#b3243b',spd:'#e0675a',zen:'#3a3a40',dnvp:'#4a6fa5',oth:'#c9bfa8',psi:'#c4271c',pcd:'#7a1712',ppi:'#7fa6c9',fas:'#1d1d22',lib:'#e2b648',yes:'#6b7c4a',no:'#c4271c',abs:'#d8cfb8'};
/* a key of coloured dots under a diagram, as labels: items [[colour, text], ...] at y, spread from x0 to x1 */
const keyL=(items,y)=>items.map(([c,t],i)=>{const n=items.length,x=n===1?360:[200,520][i%2],yy=y+Math.floor(i/2)*26;return [x,yy,`<i class="kd" style="background:${c}"></i>${t}`,'sm']});
/* a timeline: years a to b from x0 to x1 at y, with the given ticks labelled */
const tline=(a,b,x0,x1,y,ticks)=>{let s=`<path d="M${x0},${y}H${x1}" stroke="${INK}" stroke-width="3"/>`,L=[];ticks.forEach(t=>{const x=yx(t,a,b,x0,x1);s+=`<path d="M${x},${y-8}V${y+8}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x,y+24,''+t,'sm'])});return [s,L]};

/* ---------- Fascism in Italy: colours and places ---------- */
const ITC='#d9b48a',ITD='#a8754a',AHC='#cfc5ad',GAINC='#e2b648',DENYC='#c0503c',YUC='#c9d3b0',GERC='#98a0ae',ALLC='#a7c4a0',GRC='#b9cfe0';
const vIT=vE(12.6,41.9,520,470),vADR=vE(14.4,45.0,420,330),vMED=vE(21,40.2,900,560),vNIT=vE(10.6,45.0,360,250);
const TRENT=[[10.45,46.55],[10.5,46.95],[11.0,46.80],[11.6,47.05],[12.2,47.12],[12.5,46.80],[12.15,46.55],[11.65,46.00],[11.2,45.75],[10.85,45.70],[10.5,45.85],[10.6,46.2]];
const ISTRIA=[[13.35,46.50],[13.75,46.40],[14.25,45.95],[14.50,45.50],[14.30,45.15],[14.0,44.75],[13.55,45.0],[13.45,45.6],[13.40,46.0]];
const DALM=[[15.05,44.65],[15.7,44.45],[16.35,43.95],[16.05,43.45],[15.3,43.65],[14.85,44.2]];
const ADALIA=[[29.4,37.4],[31.5,37.7],[32.6,37.1],[32.3,36.25],[31.0,36.6],[30.2,36.15],[29.2,36.3]];
const PLC={predappio:[11.98,44.10],milan:[9.19,45.46],turin:[7.69,45.07],genoa:[8.93,44.41],bologna:[11.34,44.49],ferrara:[11.62,44.84],livorno:[10.31,43.55],naples:[14.27,40.85],perugia:[12.39,43.11],
 smarinella:[11.85,42.03],monterotondo:[12.62,42.05],tivoli:[12.80,41.96],trento:[11.12,46.07],trieste:[13.77,45.65],fiume:[14.44,45.33],zara:[15.23,44.12],valona:[19.49,40.47],corfu:[19.92,39.62],
 kakavia:[20.33,39.92],latina:[12.90,41.47],salo:[10.52,45.61],dongo:[9.28,46.12],gransasso:[13.56,42.44],brindisi:[17.94,40.63],salerno:[14.77,40.68],anzio:[12.63,41.45],cassino:[13.83,41.49],
 palermo:[13.36,38.12],syracuse:[15.29,37.08],messina:[15.55,38.19],tunis:[10.18,36.81],tobruk:[23.96,32.08],benghazi:[20.07,32.12],alamein:[28.95,30.84],tripoli2:[13.19,32.89],tirana2:[19.82,41.33],
 brenner:[11.51,47.0],pesaro:[12.91,43.91],massa:[10.14,44.03],rhodes:[28.22,36.43],antalya:[30.71,36.89],berchtesgaden:[13.0,47.63],munich3:[11.58,48.14],berlin2:[13.40,52.52],vienna2:[16.37,48.21],
 madrid2:[-3.70,40.42],guadalajara:[-3.17,40.63],burgos2:[-3.70,42.34],athens2:[23.73,37.98],alexandria:[29.92,31.20]};
const P=k=>PLC[k]||k;
const mkI=(k,t,a='r',cls='')=>M.mk(P(k),t,a,cls);

/* ---------- slide 1: 1914 to 1945 ---------- */
{
const sl=$('#s1'),G=stage(1);
const steps=[
 {lab:'1914',ft:'1914: the first fasci',h:'Bands for war',p:'In 1914 groups called fasci, ‘bands’, were formed to campaign for Italy to join the First World War. Italy entered the war in May 1915, on the Allied side.',w:'The word fascism comes from these fasci, and from the fasces, the ancient Roman sign of authority.',x:1914},
 {lab:'1919',ft:'1919: the Fasci of Combat',h:'A new movement',p:'In March 1919 Mussolini founded the Italian Fasci of Combat in Milan. In the elections that November they did not win a single seat.',w:'A tiny movement, in a country full of discontent.',x:1919},
 {lab:'1921',ft:'1921: a party',h:'The National Fascist Party',p:'In November 1921 the movement became the National Fascist Party, a disciplined party instead of a collection of armed squads.',w:'Fascism was ready to bid for power.',x:1921},
 {lab:'1922',ft:'1922: the March on Rome',h:'Mussolini in power',p:'In October 1922, as fascist squads converged on Rome, the King made Mussolini Prime Minister: the first fascist premier in history.',w:'Power was handed to him; he did not have to seize it.',x:1922},
 {lab:'1925',ft:'1925 to 1929: the dictatorship',h:'A one-party state',p:'From 1925 Mussolini answered only to the King. He ruled by decree, banned the other parties and made peace with the Pope in 1929.',w:'Parliament remained, but power lay with the Duce.',x:1925},
 {lab:'1935',ft:'1935 to 1939: empire and the Axis',h:'War and alliances',p:'Italy conquered Ethiopia in 1935 to 1936, sent troops to Spain and joined Hitler in the Rome–Berlin Axis of 1936 and the Pact of Steel of 1939.',w:'Fascist Italy tied its fate to Nazi Germany.',x:1935},
 {lab:'1940',ft:'1940 to 1943: war and defeat',h:'The fall',p:'Italy entered the Second World War in June 1940. Defeat followed defeat, and in July 1943 the King dismissed Mussolini.',w:'The war destroyed the regime that had glorified war.',x:1940},
 {lab:'1945',ft:'1943 to 1945: the end',h:'Salò and death',p:'Rescued by the Germans, Mussolini ruled northern Italy as their puppet until April 1945, when Italian partisans caught and shot him.',w:'Italian fascism ended with its founder.',x:1945}];
chain(sl,steps,i=>{
 const x0=70,x1=650,y=118,X=t=>yx(t,1914,1945,x0,x1);
 let s=sheetD(),L=[];
 [[1914,1922,'#e9dccb'],[1922,1943,'#a8754a'],[1943,1945,'#6b6b6b']].forEach(([a,b,c])=>{s+=`<rect x="${X(a)}" y="${y-24}" width="${X(b)-X(a)}" height="48" fill="${c}" stroke="${INK}" stroke-width="2"/>`});
 L.push([X(1918),y,'The rise','sm'],[X(1932.5),y,'In power','sm dk']);
 s+=`<path d="M${x0},${y+40}H${x1}" stroke="${INK}" stroke-width="3"/>`;
 [1915,1920,1925,1930,1935,1940,1945].forEach(t=>{s+=`<path d="M${X(t)},${y+32}V${y+48}" stroke="${INK}" stroke-width="2.5"/>`;L.push([X(t),y+64,''+t,'sm'])});
 const xx=X(steps[i].x);s+=`<path d="M${xx},${y+24}V${y+84}" stroke="#9b2c12" stroke-width="4"/><circle cx="${xx}" cy="${y+86}" r="7" fill="#9b2c12"/>`;
 if(i===0){s+=fasces(250,400,1.25)+man(470,395,1.5,{coat:'#6b6248',legs:'#5a4a3a',arms:'one'});L.push([470,412,'Campaigning for war','sm'])}
 else if(i===1){s+=blackshirt(300,395,1.4)+blackshirt(400,395,1.4,{flip:true})+duce(520,395,1.5,{arms:'one'});L.push([520,412,'Mussolini','sm'])}
 else if(i===2){s+=fasces(240,400,1.25);s+=march(330,600,395,(x,y,k)=>blackshirt(x,y,k),.7)}
 else if(i===3){s+=king(260,395,1.45)+duce(420,395,1.55);L.push([260,412,'The King','sm'],[420,412,'Mussolini','sm'])}
 else if(i===4){s+=duce(240,395,1.5,{arms:'one'})+pope(470,395,1.5);L.push([240,412,'The Duce','sm'],[470,412,'Pope Pius XI','sm'])}
 else if(i===5){s+=duce(270,395,1.5)+hitler(450,395,1.5);L.push([270,412,'Mussolini','sm'],[450,412,'Hitler','sm'])}
 else if(i===6){s+=tommy(260,395,1.4)+man(450,395,1.4,{coat:'#6b7058',legs:'#4d5244',hat:'stahl',hatc:'#6b7058',arms:'up'});L.push([450,412,'Defeat after defeat','sm'])}
 else{s+=man(300,395,1.5,{coat:'#4a5a3a',legs:'#3a3a30',rifle:true,sash:'#b3243b'})+man(440,395,1.5,{coat:'#4a5a3a',legs:'#3a3a30',rifle:true,sash:'#b3243b',flip:true});L.push([370,412,'Italian partisans','sm'])}
 L.push([xx,y-44,steps[i].lab,'yr red']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 2: Mussolini to 1917 ---------- */
{
const sl=$('#s2'),G=stage(2);
const steps=[
 {lab:'1883',ft:'1883: Predappio, in Romagna',h:'A blacksmith’s son',p:'Benito Mussolini was born in 1883 at Predappio, a village in Romagna, the son of a blacksmith who was a socialist and a mother who was a schoolteacher. He trained as a teacher himself.',w:'He grew up a socialist, in a region of strong left-wing politics.'},
 {lab:'1912',ft:'1912: editor of Avanti!',h:'A socialist journalist',p:'In 1912 Mussolini became editor of Avanti! (‘Forward!’), the Socialist Party’s newspaper. Like his party, he was against nationalism, militarism and empire, and against war.',w:'He learned to move a mass audience with words.'},
 {lab:'1914',ft:'1914: Italians under Austrian rule',h:'Neutral Italy',p:'When war broke out in August 1914, Italy stayed neutral. Many Italians wanted to join the Allies and win Trento and Trieste, cities with many Italians that were still ruled by Austria-Hungary.',w:'Mussolini came to see the war as the way to complete the Risorgimento.'},
 {lab:'Nov 1914',ft:'November 1914: expelled',h:'From socialist to nationalist',p:'In October 1914 Mussolini came out for war. The Socialist Party, which opposed the war, expelled him in November, and he started a newspaper of his own, Il Popolo d’Italia.',w:'The break made him a nationalist, and a leader without a party.'},
 {lab:'1915',ft:'1915 to 1917: a soldier',h:'War and a wound',p:'Italy joined the Allies in May 1915. Mussolini served as a soldier and was badly wounded in 1917, when a mortar exploded during training. He returned home to his newspaper.',w:'Like millions of ex-soldiers, he came home believing the war had made the nation.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vIT,E14({it:ITC}),'',mkI('predappio','Predappio, Romagna','r','cap big')+mkI('milan','Milan','l')+M.mk('rome','Rome','r','cap')+M.lab(vIT,[11.5,39.4],'Tyrrhenian Sea','sea')+M.lab(vIT,[15.6,43.0],'Adriatic Sea','sea'));return}
 if(i===2){G.map(vADR,E14({it:ITC,ah:AHC})+clipTo('ah',zone(TRENT,GAINC)+zone(ISTRIA,GAINC)),'',mkI('trento','Trento','l','big')+mkI('trieste','Trieste','r','big')+M.mk('vienna','Vienna','r','cap')+M.mk('rome','Rome','r','cap')+M.lab(vADR,[13.3,47.6],'Austria-Hungary','tag')+M.lab(vADR,[11.4,43.4],'Italy','tag'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=desk(360,330,300)+duce(300,316,1.35,{arms:'fwd'})+news(470,270,1.1);L.push([470,190,'Avanti!','yr'],[360,410,'Against war, against empire','sm'])}
 else if(i===3){s+=card(60,80,240,260,'#f3d6d0')+card(420,80,240,260,'#e9dcc4');L.push([180,110,'Socialist Party','yr'],[540,110,'Nationalists','yr'],[180,370,'Against the war','sm'],[540,370,'For the war','sm']);
  s+=worker(150,330,1.1)+worker(215,330,1.1,{flip:true})+duce(540,330,1.3,{arms:'one'})+arr('M250,230 Q360,170 470,230','#9b2c12',5,'ahr');L.push([360,175,'Mussolini changes sides','sm'])}
 else{s+=man(260,390,1.5,{coat:'#6b7058',legs:'#4d5244',hat:'cap',hatc:'#6b7058',rifle:true})+boom(480,230,46);L.push([260,412,'Mussolini at the front','sm'],[480,310,'Wounded, 1917','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 3: the mutilated victory ---------- */
{
const sl=$('#s3'),G=stage(3);
const steps=[
 {lab:'1915',ft:'1915: what Italy was promised next door',h:'The Treaty of London',p:'In the secret Treaty of London of April 1915, Britain, France and Russia promised Italy Trentino and South Tyrol, Trieste and Istria, and northern Dalmatia on the far side of the Adriatic, if it joined the war.',w:'These promises brought Italy into the war in May 1915.'},
 {lab:'…and more',ft:'1915: what Italy was promised further away',h:'Albania, the islands and Adalia',p:'Italy was also to keep the Dodecanese islands, which it had held since 1912, to have a protectorate over Albania and the port of Valona, a share of Turkey around Adalia, and a share of any German colonies.',w:'The promises went far beyond the lands where Italians lived.'},
 {lab:'The cost',ft:'1915 to 1918: what the war cost Italy',h:'A heavy price',p:'Italy fought Austria-Hungary for three and a half years in the Alps and on the Isonzo. Close to 700,000 Italians were killed and about a million wounded.',w:'After such losses, Italians expected a great reward.'},
 {lab:'1919',ft:'1919 to 1920: what Italy received',h:'The peace treaties',p:'At the peace Italy received Trentino, South Tyrol, Trieste and Istria, and the town of Zara. But northern Dalmatia went to the new Yugoslavia.',w:'Italy gained a great deal, yet less than it had been promised.'},
 {lab:'Denied',ft:'What Italy did not get',h:'Promises broken',p:'Albania became independent, the Turks kept Adalia, and the German colonies went to Britain and France as mandates. Only the Dodecanese remained Italian.',w:'Many Italians called it a ‘mutilated victory’.'},
 {lab:'Fiume',ft:'1919 to 1920: Fiume',h:'D’Annunzio seizes Fiume',p:'The peacemakers would not give Italy the port of Fiume. In September 1919 the poet Gabriele D’Annunzio seized it with about 2,500 volunteers and held it for over a year. In November 1920 Italy and Yugoslavia made it a free state.',w:'D’Annunzio’s black-shirted followers, salutes and balcony speeches were soon copied by the fascists.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vADR,E14({it:ITC,ah:AHC})+clipTo('ah',zone(TRENT,GAINC)+zone(ISTRIA,GAINC)+zone(DALM,GAINC)),'',
  M.lab(vADR,[11.6,46.55],'Trentino and<br>South Tyrol','tag sm two')+M.lab(vADR,[14.55,45.95],'Trieste and Istria','tag sm')+M.lab(vADR,[16.0,44.55],'Northern<br>Dalmatia','tag sm two')+M.lab(vADR,[11.4,43.4],'Italy','tag')+M.lab(vADR,[17.6,46.6],'Austria-Hungary','tag')+M.mk('rome','Rome','r','cap'));return}
 if(i===1){G.map(vMED,E14({it:ITC,alb:GAINC,dod:GAINC,ah:AHC})+clipTo('ot',zone(ADALIA,GAINC)),'',
  M.lab(vMED,[20.1,41.6],'Albania','tag sm')+mkI('valona','Valona','l')+M.lab(vMED,[27.0,35.7],'Dodecanese','tag sm')+M.lab(vMED,[31.2,37.9],'Adalia','tag sm')+M.lab(vMED,[12.6,42.6],'Italy','tag')+M.lab(vMED,[31.5,39.6],'Ottoman Empire','tag sm')+M.lab(vMED,[18,36.3],'Mediterranean Sea','sea'));return}
 if(i===3){G.map(vADR,ERA(['it2','yu','at','hu','ch','fr2','de2','cs','alb','gr2','bg2','ro2'])({it2:ITC,yu:YUC})+clipTo('it2',zone(TRENT,'#7fb08a')+zone(ISTRIA,'#7fb08a'))+clipTo('yu',zone(DALM,'url(#hatch)')),M.bl('b23'),
  M.lab(vADR,[11.6,46.55],'Trentino and<br>South Tyrol','tag sm two')+M.lab(vADR,[14.0,45.85],'Trieste, Istria','tag sm')+mkI('zara','Zara','l')+M.lab(vADR,[16.6,44.2],'Dalmatia to<br>Yugoslavia','tag sm two')+M.lab(vADR,[11.4,43.4],'Italy','tag')+M.lab(vADR,[18.4,45.3],'Yugoslavia','tag'));return}
 if(i===4){G.map(vMED,ERA(['it2','yu','at','hu','alb','gr2','bg2','ro2','tur','dod','fr2','ch','de2','cs','syr','lbn','frm','cy','eg','lby','naf'])({it2:ITC,dod:GAINC,alb:'#a7c4a0',tur:'#d8cfb8'})+clipTo('tur',zone(ADALIA,'url(#hatch)')),M.bl('b23'),
  M.lab(vMED,[20.1,41.6],'Albania: independent','tag sm')+M.lab(vMED,[27.0,35.7],'Dodecanese: kept','tag sm')+M.lab(vMED,[31.2,38.1],'Adalia: Turkish','tag sm')+M.lab(vMED,[12.6,42.6],'Italy','tag')+M.lab(vMED,[18,36.3],'Mediterranean Sea','sea'));return}
 if(i===5){G.map(vADR,ERA(['it2','yu','at','hu','ch','fr2','de2','cs'])({it2:ITC,yu:YUC}),M.bl('b23'),mkI('fiume','Fiume','r','big')+mkI('trieste','Trieste','l')+mkI('zara','Zara','l')+M.lab(vADR,[11.4,43.4],'Italy','tag')+M.lab(vADR,[18.4,45.3],'Yugoslavia','tag'));return}
 let s=sheetD(),L=[];
 s+=dots(80,130,70,'#6b4a2e',10,24,8.5)+dots(400,130,100,'#c9a24a',10,24,8.5);
 L.push([188,85,'700,000 dead','yr'],[508,85,'1,000,000 wounded','yr'],[360,405,'Each dot: 10,000 people','sm mute']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 4: the economic effects of the war ---------- */
{
const sl=$('#s4'),G=stage(4);
const steps=[
 {lab:'Debts',ft:'Italy’s national debt, in billions of lire',h:'A mountain of debt',p:'Italy had paid for the war largely with borrowed money, much of it from the United States. Its national debt rose from 16 billion lire to 85 billion.',w:'The debts had to be repaid, from a poor country’s taxes.'},
 {lab:'Prices',ft:'The cost of living, 1914 and after the war',h:'Prices five times higher',p:'The lira lost value and prices soared. The cost of living rose to about five times its level before the war, while wages lagged behind.',w:'Workers and people on fixed incomes grew poorer every month.'},
 {lab:'Food',ft:'Hunger and strikes',h:'Food shortages',p:'Food was short. Hungry crowds rioted and raided shops, and strikes, many of them violent, spread across the country.',w:'Disorder was everywhere, and the government seemed unable to stop it.'},
 {lab:'Jobs',ft:'Factories cut back, soldiers come home',h:'Unemployment',p:'When the war ended, factories cut production back to pre-war levels and foreign markets were closed. Returning soldiers found no work.',w:'Men who had fought for Italy now felt abandoned by it.'},
 {lab:'Revolution?',ft:'Workers take the factories, peasants the land',h:'Socialist ideas spread',p:'Socialist ideas spread fast. Workers occupied factories, and peasants squatted on uncultivated estates or drove out the landlords and took their property.',w:'Italy seemed to be on the edge of a social revolution.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){const b=(x,v,t)=>{const h=v*3.4;s+=`<rect x="${x}" y="${380-h}" width="140" height="${h}" fill="#a8754a" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+70,370-h,v+' billion lire','yr'],[x+70,400,t,'sm'])};b(170,16,'1914');b(410,85,'1919')}
 else if(i===1){const b=(x,v,t)=>{const h=v*56;s+=`<rect x="${x}" y="${380-h}" width="140" height="${h}" fill="#c0503c" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+70,370-h,'×'+v,'yr'],[x+70,400,t,'sm'])};b(170,1,'1914');b(410,5,'After the war')}
 else if(i===2){s+=bread(200,250,1.3)+cross(200,232,50,10)+worker(420,380,1.4,{arms:'up'})+worker(520,380,1.3,{arms:'up',flip:true})+baba(620,380,1.2);L.push([200,330,'Not enough food','sm'],[520,410,'Strikes and riots','sm'])}
 else if(i===3){s+=factory(220,330,1.3,true)+soldier(470,380,1.4)+soldier(570,380,1.3,{flip:true});L.push([210,360,'Production cut','sm'],[520,410,'Soldiers home, no work','sm'])}
 else{s+=factory(200,300,1.2)+redflag(150,120,.8)+worker(330,380,1.2,{arms:'up'})+wheat(500,300,1.3)+peasant(600,380,1.3,{arms:'up'})+redflag(560,150,.7);L.push([250,410,'Factories occupied','sm'],[560,410,'Estates seized','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 5: weak governments ---------- */
{
const sl=$('#s5'),G=stage(5);
const PMS=[['Orlando','to 1919'],['Nitti','1919–20'],['Giolitti','1920–21'],['Bonomi','1921–22'],['Facta','1922']];
const steps=[
 {lab:'Votes',ft:'Votes for all men, seats for many parties',h:'A new kind of parliament',p:'By 1919 almost all Italian men could vote, and a new system of proportional representation gave seats to every party in proportion to its votes.',w:'Many parties won seats; none could win a majority alone.'},
 {lab:'1919',ft:'The Chamber of Deputies elected in November 1919 (508 seats)',h:'A hung parliament',p:'In November 1919 the Socialists won 156 seats and the new Catholic People’s Party 100. The liberals and their allies, who had ruled Italy for decades, were split into groups.',w:'Every government needed a coalition, and coalitions kept breaking up.'},
 {lab:'1919–22',ft:'Five prime ministers in four years',h:'Governments come and go',p:'Between 1919 and 1922 Italy had five prime ministers. None had a stable majority, so no consistent policy was possible.',w:'Just when Italy needed strong government, it had none.'},
 {lab:'Contempt',ft:'Turning away from parliament',h:'Contempt for parliament',p:'Bold leadership might have saved Italy, but it never came. Many Italians lost faith in parliament itself and looked to radical movements on the left and the right.',w:'The fascists promised what parliament could not: firm government.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=ballot(200,320,1.3,'#a8754a')+man(330,380,1.2)+man(400,380,1.2,{coat:'#5a6b4a'})+man(470,380,1.2,{coat:'#6b4a3a'})+man(540,380,1.2,{coat:'#4a4a6b'});L.push([200,400,'Votes for all men','sm'],[435,410,'Many parties','sm'])}
 else if(i===1){s+=hemi(360,318,230,[[156,PC.psi],[100,PC.ppi],[252,PC.lib]]);L.push(...keyL([[PC.psi,'Socialists 156'],[PC.ppi,'People’s Party 100'],[PC.lib,'Liberals and others 252']],352))}
 else if(i===2){PMS.forEach(([n,d],j)=>{const x=110+j*125;s+=suit(x,330,1.05,{mo:j!==3,beard:j===0?'#e8e2d0':false});L.push([x,355,n,'sm'],[x,378,d,'sm mute'])});s+=arr('M80,120H640','#9b2c12',5,'ahr');L.push([360,95,'1919 → 1922','yr red'])}
 else{s+=hall(260,370,1.1)+man(470,380,1.2,{flip:true})+man(540,380,1.2,{flip:true})+blackshirt(640,380,1.2,{flip:true,arms:'one'});L.push([260,405,'Parliament','sm'],[540,410,'People look elsewhere','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 6: the two red years ---------- */
{
const sl=$('#s6'),G=stage(6);
const steps=[
 {lab:'1919',ft:'1919: the industrial north',h:'A wave of strikes',p:'In 1919 and 1920 Italy had more strikes than ever before. They were strongest in the industrial triangle of Milan, Turin and Genoa.',w:'Industrialists feared for their factories.'},
 {lab:'Sept 1920',ft:'September 1920: the factories occupied',h:'Workers take over',p:'In September 1920 some 400,000 workers occupied their factories, above all in Milan and Turin, and ran them for the benefit of the workers. The government did not intervene, and the occupations ended after a few weeks.',w:'To the owners, the state had failed to protect their property.'},
 {lab:'Red Leagues',ft:'The countryside of the Po valley',h:'Red Leagues',p:'In the countryside, socialist Red Leagues of farm workers took over landlords’ property and set up co-operatives, above all in the rich Po valley around Bologna and Ferrara.',w:'Landowners feared they would lose everything.'},
 {lab:'Votes',ft:'1919: the Socialists win a third of the seats',h:'The Socialists in parliament',p:'In the elections of 1919 the Socialists won about a third of the seats in the Chamber of Deputies, and in 1921 the Italian Communist Party was founded.',w:'A revolution like Russia’s seemed possible to many.'},
 {lab:'Fear',ft:'Who feared a revolution',h:'Ready to accept a dictator',p:'Industrialists, landowners and the middle class, hit by new taxes, all feared a Russian-type revolution, and despised a government that could not keep order.',w:'Out of these fears came support for the fascists.'}];
chain(sl,steps,i=>{
 if(i<3){const hl=i===2?mkI('bologna','Bologna','l','big')+mkI('ferrara','Ferrara','r','big'):mkI('milan','Milan','r','big')+mkI('turin','Turin','l','big')+mkI('genoa','Genoa','l','big');
  G.map(vNIT,ERA(['it2','fr2','ch','at','yu','de2'])({it2:ITC})+(i===2?zone([[9.6,45.2],[12.4,45.15],[12.6,44.6],[12.2,44.2],[10.5,44.6],[9.7,44.9]],'#e6a594'):zone([[7.3,45.4],[9.6,45.75],[9.5,45.0],[8.8,44.3],[7.5,44.8]],'#e6a594')),'',
   hl+(i===2?M.lab(vNIT,[10.5,45.45],'Po valley','tag sm'):'')+M.lab(vNIT,[8.4,43.4],'Ligurian Sea','sea')+M.lab(vNIT,[13.6,43.9],'Adriatic','sea'));return}
 let s=sheetD(),L=[];
 if(i===3){s+=hemi(360,318,230,[[156,PC.psi],[352,'#d8cfb8']]);L.push([360,58,'About a third','yr red'],...keyL([[PC.psi,'Socialists'],['#d8cfb8','All other parties']],362))}
 else{s+=factory(110,300,.8)+suit(150,380,1.2,{hat:'top'})+peasant(360,380,1.2,{coat:'#6b5a3a',hat:'top'})+suit(570,380,1.2,{coat:'#5a5a6b'})+coins(640,330,4)+redflag(560,70,.6)+cross(595,95,28,8);
  L.push([140,410,'Industrialists','sm'],[360,410,'Landowners','sm'],[580,410,'The middle class','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 7: the Fasci of Combat ---------- */
{
const sl=$('#s7'),G=stage(7);
const steps=[
 {lab:'March 1919',ft:'23 March 1919: Milan',h:'The Fasci of Combat',p:'Mussolini founded the Italian Fasci of Combat at a meeting in Milan of about 200 people: discontented socialists, revolutionaries, and ex-soldiers, many of them from the army’s storm troops, the arditi.',w:'A movement of the angry and the restless, not yet a party.'},
 {lab:'Symbol',ft:'The fasces',h:'An ancient Roman symbol',p:'The fasces, a bundle of rods tied round an axe, was carried before the magistrates of ancient Rome as a sign of their power to punish. The fascists made it their symbol.',w:'It joined the movement to the glory of ancient Rome.'},
 {lab:'Black shirts',ft:'The blackshirts',h:'A uniform and parades',p:'The fascists wore black shirts, like the arditi, and paraded through the streets in military formation.',w:'Uniforms and drill made a small movement look like an army.'},
 {lab:'Squads',ft:'Squads against the socialists',h:'Raids and burnings',p:'Fascist squads raided and burned down the offices of socialists, trade unions and their newspapers, above all in the Po valley from late 1920.',w:'Violence was the fascists’ main weapon.'},
 {lab:'Battle',ft:'A battleground',h:'Street war',p:'The socialists answered violence with violence, and Italy became a battleground between fascists and socialists. The government and the police often looked the other way when the fascists attacked.',w:'Many people of property came to see the fascists as their protectors.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vNIT,ERA(['it2','fr2','ch','at','yu','de2'])({it2:ITC}),'',mkI('milan','Milan','r','cap big')+mkI('turin','Turin','l')+mkI('genoa','Genoa','l')+mkI('bologna','Bologna','r')+M.lab(vNIT,[8.4,43.4],'Ligurian Sea','sea'));return}
 if(i===3){G.map(vNIT,ERA(['it2','fr2','ch','at','yu','de2'])({it2:ITC})+zone([[9.6,45.2],[12.4,45.15],[12.6,44.6],[12.2,44.2],[10.5,44.6],[9.7,44.9]],'#9b9b9b'),'',mkI('bologna','Bologna','l','big')+mkI('ferrara','Ferrara','r','big')+mkI('milan','Milan','l')+M.lab(vNIT,[10.5,45.45],'Po valley','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=fasces(360,400,1.9);L.push([520,170,'The axe','sm'],[470,330,'The rods','sm'])}
 else if(i===2){s+=march(150,600,380,(x,y,k)=>blackshirt(x,y,k),1.0);L.push([360,410,'Black shirts and black fezzes','sm'])}
 else{s+=blackshirt(220,380,1.4,{arms:'one'})+blackshirt(300,380,1.3)+worker(470,380,1.4,{flip:true,arms:'one'})+worker(550,380,1.3,{flip:true})+boom(380,200,40);L.push([260,410,'Fascists','sm'],[510,410,'Socialists','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 8: who backed the fascists ---------- */
{
const sl=$('#s8'),G=stage(8);
const GR=[['Veterans','a, b'],['The propertied','c, d'],['Students, officers','e, f'],['The public','g, h'],['The Church','i'],['The King','j']];
const steps=[
 {lab:'a, b',ft:'Veterans and patriots',h:'The soldiers’ party',p:'Battle-hardened veterans and ardent patriots believed Mussolini would win Italy its rightful place in the world. The fascists made up for their small numbers by discipline and aggression against the ‘internal enemies’ who had opposed the war.',w:'The war generation gave fascism its fighters.',g:0},
 {lab:'c, d',ft:'The propertied classes',h:'Money against the ‘reds’',p:'After the ‘two red years’, conservatives saw the fascists as the saviours of Italy from communism. Industrialists and landowners gave the party large sums, and the lower middle class backed it to protect their property and standing.',w:'Fascism was paid for by those who feared revolution.',g:1},
 {lab:'e, f',ft:'Students and army officers',h:'Adventure and empire',p:'Students looking for adventure and an ideal found one in fascism. Army officers, dreaming of an Italian empire, shared its vision.',w:'Young men and the army looked to Mussolini.',g:2},
 {lab:'g, h',ft:'A people tired of parliament',h:'The cult of the leader',p:'Many Italians, disgusted with parliament, longed for strong government and even for dictatorship. Rallies, propaganda and Mussolini’s staccato oratory built a cult around him.',w:'Mussolini himself became fascism’s chief attraction.',g:3},
 {lab:'i',ft:'The Church',h:'The Pope comes round',p:'Mussolini, once a critic of the Church, now made conciliatory speeches. Catholics under Pope Pius XI, elected in 1922, came to see him as the best defence against communism.',w:'Fascism gained respectability.',g:4},
 {lab:'j',ft:'The King',h:'The monarchy comes round',p:'By 1922 Mussolini had dropped his republican ideas, and the King and his supporters began to back the fascists.',w:'The way to power through the King lay open.',g:5}];
const F=[(x,y)=>soldier(x,y,.95),(x,y)=>suit(x-26,y,.9,{hat:'top'})+peasant(x+26,y,.9,{hat:'top',coat:'#6b5a3a'}),(x,y)=>man(x-24,y,.9,{coat:'#5a6b4a'})+man(x+26,y,.9,{coat:'#6f7563',hat:'cap',hatc:'#6f7563'}),(x,y)=>man(x-24,y,.9,{coat:'#6b5a4a'})+woman(x+24,y,.88),(x,y)=>pope(x,y,.95),(x,y)=>king(x,y,.86)];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 GR.forEach(([t,c],j)=>{const x=135+(j%3)*225,y=j<3?40:230,on=j===steps[i].g;s+=card(x-100,y,200,170,on?'#e9c58f':'#f1ebdd',on?'#8a5a2b':'#cfc5b0');s+=`<g opacity="${on?1:.35}">`+F[j](x,y+128)+`</g>`;L.push([x,y+150,t,'sm'+(on?'':' mute')])});
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 9: a divided opposition ---------- */
{
const sl=$('#s9'),G=stage(9);
const steps=[
 {lab:'1921',ft:'The Chamber of Deputies elected in May 1921 (535 seats)',h:'The election of 1921',p:'In May 1921 the Socialists won 123 seats and the fascists only 35, elected on the lists of Prime Minister Giolitti, who hoped to tame them. The new Communist Party won 15.',w:'The fascists entered parliament as Giolitti’s allies.'},
 {lab:'Divided',ft:'Three oppositions that would not unite',h:'No common front',p:'Liberals, Socialists and Communists refused to co-operate. The Socialists would not support Giolitti’s Liberal government, which could have given Italy stable government and checked the fascists.',w:'Divided, the opponents of fascism could not stop it.'},
 {lab:'Nov 1921',ft:'November 1921: the National Fascist Party',h:'From squads to a party',p:'In November 1921 Mussolini turned his movement into the National Fascist Party, a more coherent political group, though its squads went on fighting.',w:'A party that could govern, and an army that could threaten.'},
 {lab:'Aug 1922',ft:'Summer 1922: the general strike',h:'A strike that failed',p:'In the summer of 1922 the Socialists called a general strike. Mussolini declared that the fascists would break it if the government did not. Fascist squads attacked the strikers and kept services running, and the strike collapsed.',w:'Mussolini posed as the saviour of the nation from communism.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=hemi(360,292,210,[[15,PC.pcd],[123,PC.psi],[108,PC.ppi],[254,PC.lib],[35,PC.fas]]);L.push(...keyL([[PC.pcd,'Communists 15'],[PC.psi,'Socialists 123'],[PC.ppi,'People’s Party 108'],[PC.lib,'Liberals, others 254'],[PC.fas,'Fascists 35']],330))}
 else if(i===1){[[150,'Liberals',PC.lib],[360,'Socialists',PC.psi],[570,'Communists',PC.pcd]].forEach(([x,t,c])=>{s+=`<circle cx="${x}" cy="200" r="80" fill="${c}" opacity=".85" stroke="${INK}" stroke-width="3"/>`;L.push([x,200,t,'dk'])});
  s+=cross(255,200,18,7)+cross(465,200,18,7)+blackshirt(360,418,.85);L.push([360,312,'… while the fascists grow','sm'])}
 else if(i===2){s+=fasces(220,380,1.2)+card(330,130,300,180,'#efe6d6');L.push([480,180,'National Fascist Party','yr'],[480,230,'Founded November 1921','sm']);s+=march(360,600,380,(x,y,k)=>blackshirt(x,y,k),.55)}
 else{s+=worker(170,380,1.2,{arms:'up'})+worker(240,380,1.1)+blackshirt(430,380,1.3,{flip:true,arms:'fwd'})+blackshirt(510,380,1.3,{flip:true})+train(600,330,.7)+cross(205,190,40,9);L.push([205,410,'The strike fails','sm'],[480,410,'Fascists break it','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 10: the March on Rome ---------- */
{
const sl=$('#s10'),G=stage(10);
const vR=vE(12.35,42.45,110,100);
const steps=[
 {lab:'24 Oct',ft:'24 October 1922: the congress at Naples',h:'‘We shall take it’',p:'At a fascist congress in Naples, Mussolini declared that either the government would be given to them, or they would take it by descending on Rome.',w:'An open threat of force against the state.'},
 {lab:'27–28 Oct',ft:'27 and 28 October: the squads close in',h:'Converging on Rome',p:'From all over Italy fascist squads gathered at three points outside Rome, while their leaders waited at Perugia. Many were poorly armed and it rained hard.',w:'The army could easily have scattered them.'},
 {lab:'28 Oct',ft:'28 October: the King’s choice',h:'The King refuses',p:'Prime Minister Facta asked King Victor Emmanuel III to declare martial law so the army could stop the squads. The King refused to sign.',w:'He feared civil war, and for his throne.'},
 {lab:'29 Oct',ft:'29 October: Mussolini is called',h:'The first fascist premier',p:'The King invited Mussolini, who was waiting in Milan, to form a government. He came to Rome by train and was appointed Prime Minister; his blackshirts then paraded through the capital.',w:'Fascism came to power legally, by the King’s choice, under the threat of force.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vIT,ERA(['it2','fr2','ch','at','yu','alb'])({it2:ITC}),'',mkI('naples','Naples','r','big')+M.mk('rome','Rome','r','cap')+mkI('milan','Milan','l')+M.lab(vIT,[11.5,39.4],'Tyrrhenian Sea','sea'));return}
 if(i===1){const R=M.pt('rome');G.map(vR,ERA(['it2'])({it2:ITC}),go(G.m,[P('smarinella'),[12.2,41.95]])+go(G.m,[P('monterotondo'),[12.53,41.95]])+go(G.m,[P('tivoli'),[12.58,41.91]]),
  M.mk('rome','Rome','b','cap big')+mkI('smarinella','Santa Marinella','l')+mkI('monterotondo','Monterotondo','t')+mkI('tivoli','Tivoli','r')+mkI('perugia','Perugia: the leaders','r')+M.lab(vR,[11.3,41.65],'Tyrrhenian Sea','sea'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=king(330,380,1.5)+sheet(130,200,1.1)+cross(130,200,40,9)+soldier(560,380,1.2)+soldier(630,380,1.2);L.push([130,290,'Martial law:<br>not signed','sm'],[595,410,'The army: not used','sm'],[330,410,'The King','sm'])}
 else{s+=king(200,380,1.5)+duce(400,380,1.6)+train(600,350,.6);L.push([200,410,'The King','sm'],[400,410,'Mussolini','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 11: into power ---------- */
{
const sl=$('#s11'),G=stage(11);
const steps=[
 {lab:'1922',ft:'October 1922: a coalition cabinet',h:'A minority of fascists',p:'Mussolini’s first cabinet was a coalition: only four of its twelve ministers were fascists. In parliament the fascists still had only 35 seats.',w:'At first Mussolini had to rule with others.'},
 {lab:'Order',ft:'What Italians wanted',h:'Order before liberty',p:'Many Italians wanted strong and stable government after years of weak ones, and were ready to give up political liberty for an end to disorder.',w:'Mussolini met little resistance.'},
 {lab:'Force',ft:'Violence and intimidation',h:'Divide and frighten',p:'The fascists used violence and intimidation to divide and silence their opponents.',w:'Opponents were beaten, threatened or worse.'},
 {lab:'Nov 1923',ft:'The Acerbo Law, November 1923',h:'A law to win a majority',p:'The Acerbo Law gave the party or group of parties with the most votes, if it won at least a quarter of them, two-thirds of the seats in parliament.',w:'A minority could now win a majority by law.'},
 {lab:'Apr 1924',ft:'The Chamber of Deputies elected in April 1924 (535 seats)',h:'A landslide',p:'In the general election of April 1924, held amid violence, the fascists and their right-wing allies won 404 of the 535 seats.',w:'From 35 seats to a huge majority in three years.'},
 {lab:'Jun 1924',ft:'June 1924: Matteotti',h:'The murder of Matteotti',p:'The Socialist deputy Giacomo Matteotti denounced the violence of the election in parliament. In June 1924 fascist thugs kidnapped and murdered him. Opposition deputies walked out of parliament in protest, but the King did nothing.',w:'In January 1925 Mussolini took responsibility in a speech, and began to rule as a dictator.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){const cs=Array.from({length:12},(_,j)=>j<4?PC.fas:'#d8cfb8');s+=table(360,230,110,cs);L.push(...keyL([[PC.fas,'Fascists 4'],['#d8cfb8','Others 8']],400))}
 else if(i===1){s+=hall(220,370,1)+arr('M340,260H420','#9b2c12',6,'ahr')+man(500,380,1.2)+man(570,380,1.2,{coat:'#6b5a4a'})+man(640,380,1.1,{coat:'#5a6b4a'});L.push([220,405,'Weak governments','sm'],[570,410,'Longing for order','sm'])}
 else if(i===2){s+=blackshirt(260,380,1.5,{arms:'fwd'})+man(460,380,1.4,{flip:true,arms:'up'})+boom(360,200,36);L.push([360,410,'Opponents beaten and threatened','sm'])}
 else if(i===3){const pie=(cx,cy,r,f,c)=>{const a=f*2*Math.PI-Math.PI/2;return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d8cfb8" stroke="${INK}" stroke-width="2.5"/><path d="M${cx},${cy}L${cx},${cy-r}A${r},${r} 0 ${f>.5?1:0} 1 ${f1(cx+Math.cos(a)*r)},${f1(cy+Math.sin(a)*r)}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`};
  s+=pie(190,220,110,.25,PC.fas)+pie(530,220,110,2/3,PC.fas)+arr('M330,220H390','#9b2c12',7,'ahr');L.push([190,370,'At least a quarter of the votes…','sm'],[530,370,'… two-thirds of the seats','sm'])}
 else if(i===4){s+=hemi(360,318,230,[[131,'#d8cfb8'],[404,PC.fas]]);L.push(...keyL([['#d8cfb8','All others 131'],[PC.fas,'Fascists and allies 404']],362))}
 else{s+=hall(220,370,1)+man(430,380,1.2,{flip:true})+man(500,380,1.2,{flip:true})+man(570,380,1.2,{flip:true})+arr('M380,300H660','#9b2c12',5,'ahr');L.push([220,405,'Parliament','sm'],[500,410,'The opposition walks out','sm'],[500,230,'Matteotti, murdered','sm red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 12: the five principles ---------- */
{
const sl=$('#s12'),G=stage(12);
const PR=['Nation','State','Party','Autarchy','War'];
const steps=[
 {lab:'Nation',ft:'1. Extreme nationalism',h:'The nation above all',p:'The nation was the highest form of society. Fascism claimed to be a spiritual movement to revive the Italian soul, which had lived in the grandeur of ancient Rome.',w:'Individuals counted only as parts of the nation.'},
 {lab:'State',ft:'2. A totalitarian state',h:'Everything within the state',p:'The state was to arouse, mobilise and control the mass of the people for its own greatness. Elected local councils were replaced by officials appointed from Rome.',w:'Mussolini called it the completion of the Risorgimento.'},
 {lab:'Party',ft:'3. One party',h:'No democracy',p:'Fascism rejected democracy. Mussolini removed non-fascists from his cabinet, dissolved the opposition parties and the trade unions, closed opposition newspapers and set up a secret police.',w:'There was to be no organised opposition at all.'},
 {lab:'Autarchy',ft:'4. Autarchy: self-sufficiency',h:'Italy to feed and supply itself',p:'The state was to direct the economy and make Italy self-sufficient, cutting imports. Farming was protected, and in 1933 the Institute for Industrial Reconstruction (IRI) took over failing firms.',w:'Mussolini called it ‘state capitalism’ and ‘state socialism’.'},
 {lab:'War',ft:'5. Militarism',h:'War ennobles',p:'Fascism glorified war as noble, and held that nations which did not expand would wither away. It dreamed of an empire, a ‘Third Rome’.',w:'This belief led Italy to Ethiopia, Spain and the Second World War.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 PR.forEach((t,j)=>{const x=100+j*130,on=j===i;s+=`<rect x="${x-52}" y="${on?70:90}" width="104" height="${on?84:64}" rx="10" fill="${on?'#a8754a':'#e9dccb'}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x,on?112:122,(j+1)+'','yr'+(on?' wh':'')],[x,on?172:168,t,'sm'+(on?'':' mute')])});
 if(i===0){s+=flag(250,230,['#3f8a4a','#fbf7ee','#c4271c'],120,80)+hall(480,400,.8,'#efe6d6');L.push([480,415,'The grandeur of Rome','sm'])}
 else if(i===1){s+=pyramid(360,220,400,180,[1,2,3],['#a8754a','#cfa77a','#e9dccb']);L.push([360,250,'The state','sm dk'],[360,310,'The party','sm'],[360,370,'The people','sm'])}
 else if(i===2){s+=ballot(260,350,1.1,'#1d1d22')+news(460,300,.8)+cross(460,300,40,9);L.push([260,410,'One party','sm'],[460,410,'No opposition','sm'])}
 else if(i===3){s+=wheat(240,390,1.4)+factory(470,390,1.0)+`<path d="M120,395H620" stroke="${INK}" stroke-width="3"/>`;L.push([360,420,'Made in Italy','sm'])}
 else{s+=soldier(250,390,1.3)+soldier(330,390,1.3)+soldier(410,390,1.3)+fasces(540,390,.95);L.push([330,420,'An army for a new empire','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 13: dictatorship by law ---------- */
{
const sl=$('#s13'),G=stage(13);
const steps=[
 {lab:'1923',ft:'1923: a law and a militia',h:'The Acerbo Law and the Militia',p:'The Acerbo Law guaranteed the fascists two-thirds of the seats, and the National Security Militia turned the fascist squads into a force paid by the state.',w:'The party’s own army became part of the state.'},
 {lab:'1925',ft:'1925: answerable only to the King',h:'Head of Government',p:'The Prime Minister was made responsible only to the King, not to parliament. Mussolini took the title Head of Government, and his ministers answered to him.',w:'Parliament could no longer remove him.'},
 {lab:'1926',ft:'1926: rule by decree',h:'Laws without parliament',p:'Mussolini was given power to rule by decree. Parliament was not abolished, but it became an advisory council. Elected town councils were abolished and officials appointed in their place.',w:'Law-making passed to one man.'},
 {lab:'1927',ft:'1927: the OVRA',h:'A secret police',p:'The OVRA, the Organisation for Vigilance and Repression of Anti-Fascism, was set up to hunt down opponents.',w:'Opposition was now a crime, watched for everywhere.'},
 {lab:'1928',ft:'1928: the Grand Council, and fewer voters',h:'The Grand Council',p:'The Fascist Grand Council became the decision-making body of the country, with Mussolini its undisputed leader. The electorate was cut from 10 million to 3 million of the wealthiest.',w:'The forms of the old state remained, emptied of power.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 const B=(x,y,w,t,c,on)=>{s+=`<rect x="${x-w/2}" y="${y-30}" width="${w}" height="60" rx="10" fill="${c}" stroke="${INK}" stroke-width="${on?4:2.5}"/>`;L.push([x,y,t,c===PC.fas||c==='#7a5230'?'dk':''])};
 B(130,90,180,'The King','#e2b648',i===1);B(360,220,220,'Mussolini','#7a5230',true);B(130,350,200,'Parliament',i>=2?'#d8cfb8':'#e9dccb',i===2);B(590,90,200,'The people',i>=4?'#d8cfb8':'#e9dccb',i===4);
 if(i===0){B(590,350,200,'The Militia',PC.fas,true);s+=arr('M490,350L410,260','#1d1d22',5)}
 if(i>=1)s+=arr('M190,124L300,186','#9b2c12',5,'ahr');
 s+=i>=1?`<path d="M190,330L300,256" stroke="#8a8070" stroke-width="4" stroke-dasharray="7 6"/>`:arr('M190,320L300,250','#2f4f93',5);
 if(i===2)L.push([180,410,'Advisory only','sm red']);
 if(i===3){B(590,350,160,'OVRA',PC.fas,true);L.push([590,405,'Secret police','sm']);s+=arr('M490,350L410,260','#1d1d22',5)}
 if(i===4){B(590,350,220,'Grand Council',PC.fas,true);s+=arr('M480,330L420,260','#1d1d22',5);L.push([590,140,'10 → 3 million voters','sm red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 14: censorship and propaganda ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'Press',ft:'Press, radio and film',h:'Censorship',p:'The press, radio and films were strictly censored, and anti-fascist newspapers were banned. They were told to show an ideal life under fascism, free of poverty, crime and conflict.',w:'Italians heard only one voice.'},
 {lab:'Schools',ft:'Schools and textbooks',h:'Teaching obedience',p:'The state supervised education to teach discipline, obedience and nationalism. Textbooks were rewritten to glorify fascism, and teachers and university professors had to swear loyalty to it.',w:'In 1931 only a handful of Italy’s professors refused the oath.'},
 {lab:'Youth',ft:'‘Believe! Obey! Fight!’',h:'Youth organisations',p:'Children and young people had to join fascist youth organisations, which trained them under the motto ‘Believe! Obey! Fight!’ and drilled them in patriotic ceremonies.',w:'The individual was to be lost in the group.'},
 {lab:'Prison',ft:'Prison and exile',h:'Opponents silenced',p:'Critics and ‘subversives’ were imprisoned or exiled to remote islands. Antonio Gramsci, a founder of the Communist Party, was sentenced in 1928 and died in 1937, soon after his release.',w:'Fear kept the rest quiet.'},
 {lab:'Leisure',ft:'1925: after-work clubs (OND)',h:'Clubs and holidays',p:'From 1925 a national network of clubs, libraries and sports grounds offered cheap sport, outings and holidays.',w:'Fascism tried to win hearts as well as silence mouths.'},
 {lab:'Duce',ft:'The cult of the Duce',h:'A new Caesar',p:'Posters, radio and newsreels showed Mussolini as a youthful, energetic expert in everything. Writers and artists presented fascism as a return to the greatness of ancient Rome, and Mussolini as a new Caesar.',w:'The ‘Romanità’ movement promised the rebirth of the empire and a ‘New Man’.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=news(200,230,1.4,true)+radio(380,300,1.2)+`<rect x="480" y="150" width="160" height="120" fill="#2a2620" stroke="${INK}" stroke-width="3"/><rect x="496" y="166" width="128" height="88" fill="#d8cfb8"/>`+duce(560,262,.7);L.push([200,330,'Banned','sm red'],[380,330,'Radio','sm'],[560,300,'Newsreels','sm'])}
 else if(i===1){s+=desk(360,330,320)+book(250,290,.9)+man(470,316,1.2,{arms:'one',specs:true})+child(180,380)+child(240,380);L.push([250,195,'Rewritten textbooks','sm'],[470,410,'An oath of loyalty','sm'])}
 else if(i===2){s+=march(140,580,380,(x,y,k)=>child(x,y,.85,{coat:'#1d1d22',hat:'fezb'}),.85);L.push([360,130,'Believe! Obey! Fight!','yr red'])}
 else if(i===3){s+=waves(330,DW,'#8fb3cc')+`<path d="M420,330Q470,280 540,290Q600,300 620,330Z" fill="#d8c79a" stroke="${INK}" stroke-width="2.5"/>`+man(530,300,.8,{flip:true})+man(220,330,1.3,{coat:'#6b6b6b',specs:true});L.push([530,370,'Exiled to an island','sm'],[220,355,'Antonio Gramsci','sm'])}
 else if(i===4){s+=man(200,380,1.2,{coat:'#5a6b8a'})+woman(270,380,1.15)+child(320,380)+`<circle cx="500" cy="250" r="44" fill="#e9dccb" stroke="${INK}" stroke-width="3"/><path d="M456,250H544M500,206V294" stroke="${INK}" stroke-width="2"/>`+train(520,380,.5);L.push([270,410,'Cheap outings and holidays','sm'],[500,320,'Sport','sm'])}
 else{s+=duce(360,360,1.7,{arms:'one'})+hall(150,380,.55,'#efe6d6')+hall(570,380,.55,'#efe6d6');L.push([360,405,'Mussolini as a new Caesar','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 15: the Corporate State ---------- */
{
const sl=$('#s15'),G=stage(15);
const steps=[
 {lab:'Idea',ft:'Neither liberalism nor socialism',h:'An end to class conflict',p:'Mussolini preached an end to class conflict. He denounced liberalism for promoting self-interest and socialism for setting workers against capitalists.',w:'Fascism claimed a ‘third way’ between capitalism and communism.'},
 {lab:'Syndicates',ft:'Unions and employers organised',h:'Syndicates',p:'Workers’ unions and employers’ associations, the syndicates, were organised by the state, which acted as arbitrator in disputes. From 1926 only the fascist unions were recognised.',w:'Workers lost the right to organise freely.'},
 {lab:'22',ft:'22 corporations',h:'The Corporate State',p:'The economy was placed under 22 corporations, one for each major branch of industry, with representatives of the unions, the employers and the government. They set working conditions, wages and prices, and settled disputes. A National Council of Corporations was set up in 1930.',w:'In practice the employers and the state had the stronger voice.'},
 {lab:'No strikes',ft:'Strikes and lockouts banned',h:'For the nation',p:'Strikes and lockouts were banned as harmful to the nation. Foreign trade was discouraged and protection favoured, since too much trade was thought to make a nation weak.',w:'Workers could no longer press for higher wages.'},
 {lab:'After work',ft:'After-work clubs (Dopolavoro)',h:'Compensation',p:'To make up for their regimented lives, workers were given after-work clubs, paid holidays, social security, and cheap theatre and tours.',w:'Order and leisure in place of freedom.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=card(40,90,200,240,'#e9dcc4')+card(260,90,200,240,'#a8754a')+card(480,90,200,240,'#f3d6d0');L.push([140,120,'Capitalism','yr'],[360,120,'Fascism','yr wh'],[580,120,'Communism','yr'],[140,300,'Self-interest','sm'],[360,300,'The ‘third way’','sm dk'],[580,300,'Class war','sm']);s+=suit(140,270,.9,{hat:'top'})+worker(580,270,.9)+suit(330,270,.8,{hat:'top'})+worker(390,270,.8)}
 else if(i===1){s+=worker(170,380,1.3)+suit(550,380,1.3,{hat:'top'})+man(360,300,1.1,{coat:'#7a5230'})+arr('M230,330L300,290','#2f4f93',4)+arr('M490,330L420,290','#2f4f93',4);L.push([170,410,'Workers’ syndicate','sm'],[550,410,'Employers’ syndicate','sm'],[360,320,'The state decides','sm'])}
 else if(i===2){const cs=Array.from({length:22},(_,j)=>'#cfa77a');s+=table(360,215,100,cs);s+=worker(150,390,.9)+suit(250,390,.9,{hat:'top'})+man(470,390,.9,{coat:'#7a5230'});L.push([360,215,'22 corporations','dk'],[250,415,'Unions · employers · government','sm'])}
 else if(i===3){s+=worker(250,380,1.4,{arms:'up'})+cross(250,230,46,10)+factory(500,380,1.0)+cross(500,220,40,9);L.push([250,410,'No strikes','sm'],[500,410,'No lockouts','sm'])}
 else{s+=worker(200,380,1.3)+woman(270,380,1.2)+train(500,360,.7)+`<rect x="420" y="160" width="160" height="90" fill="#e9dccb" stroke="${INK}" stroke-width="2.5"/>`;L.push([500,205,'Theatre and tours','sm'],[240,410,'Paid holidays','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 16: land, lira and grain ---------- */
{
const sl=$('#s16'),G=stage(16);
const vP=vE(12.85,41.6,72,58);
const steps=[
 {lab:'Tariffs',ft:'Tariffs and trade barriers',h:'Self-sufficiency',p:'To make Italy self-sufficient, the regime put tariffs and other barriers on imports, and launched three ‘battles’: for grain, for the lira and for land.',w:'Each was presented as a campaign in a war.'},
 {lab:'Grain',ft:'From 1925: the Battle for Grain',h:'Bread from Italian wheat',p:'Farmers were urged to grow wheat so that Italy could feed itself. By 1935 wheat imports had been cut by three-quarters.',w:'But fruit, vegetables and livestock were neglected, and farm output fell overall.'},
 {lab:'Lira',ft:'1926 to 1927: the Battle for the Lira',h:'A strong lira',p:'Believing that a powerful nation could not have a weak currency, Mussolini raised the value of the lira in 1927, to 90 lire to the pound.',w:'Italian exports became dearer, and harder to sell abroad.'},
 {lab:'Land',ft:'The Battle for Land: the Pontine Marshes',h:'Draining the marshes',p:'Marshes were drained and poor land brought under cultivation. The largest scheme, the Pontine Marshes south of Rome, employed many thousands of men, and new towns such as Littoria (now Latina), founded in 1932, were built there.',w:'A showpiece that created jobs and farms.'}];
chain(sl,steps,i=>{
 if(i===3){G.map(vP,ERA(['it2'])({it2:ITC})+zone([[12.55,41.55],[12.85,41.62],[13.2,41.45],[13.15,41.3],[12.9,41.25],[12.6,41.38]],'#a7c4a0'),'',M.mk('rome','Rome','r','cap big')+mkI('latina','Littoria (Latina)','r','big')+mkI('anzio','Anzio','l')+M.lab(vP,[13.25,41.22],'Pontine Marshes','tag sm')+M.lab(vP,[12.35,41.15],'Tyrrhenian Sea','sea'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=`<path d="M360,60V400" stroke="${INK}" stroke-width="10"/>`+ship(170,300,.9,'cargo','#8a8070')+arr('M260,260H330','#9b2c12',6,'ahr')+cross(360,200,30,8)+wheat(490,370,1.1)+factory(620,370,.8);L.push([170,340,'Imports','sm'],[540,410,'Italy’s own goods','sm'])}
 else if(i===1){const b=(x,v,t,c)=>{const h=v*2.6;s+=`<rect x="${x}" y="${370-h}" width="120" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+60,400,t,'sm'])};b(110,100,'Before',GOLD);b(270,25,'1935',GOLD);L.push([250,80,'Wheat imports','yr']);s+=wheat(520,380,1.6);L.push([330,280,'−75%','yr red'])}
 else{s+=coins(230,330,8)+arr('M300,300L420,200','#9b2c12',6,'ahr')+ship(540,340,.8,'cargo','#8a8070');L.push([230,380,'90 lire to the pound','sm'],[540,390,'Exports dearer','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 17: the Lateran Treaty ---------- */
{
const sl=$('#s17'),G=stage(17);
const steps=[
 {lab:'1870',ft:'1870: Rome joins Italy',h:'The Roman Question',p:'In 1870 Italian troops took Rome, the last of the Papal States, and made it the capital of Italy. The Pope refused to accept it, and for almost sixty years the Popes stayed inside the Vatican, hostile to the Italian state.',w:'Catholics were torn between their Church and their country.'},
 {lab:'1929',ft:'11 February 1929: the Lateran Treaty',h:'A treaty with Pius XI',p:'Mussolini and the Pope settled the Roman Question. Vatican City became an independent state, with the Pope as its head; in return the Pope recognised the Kingdom of Italy, with Rome as its capital.',w:'The quarrel between Church and state was over.'},
 {lab:'Concordat',ft:'The Concordat',h:'The Church’s rights',p:'Catholicism became the state religion, and religious teaching compulsory in all schools. The Pope appointed all bishops in Italy, the state paid the clergy, and Italy paid a large sum in compensation and repealed many laws against the Church.',w:'The Church gained more than it had held for decades.'},
 {lab:'Support',ft:'What each side gained',h:'Pragmatism and expediency',p:'The Pope saw Mussolini as the best defence against communism. Mussolini gained the support of the Church, a force for stability, and a better image among Catholics. The Church backed him through the wars in Ethiopia and Spain.',w:'Many see the settlement as Mussolini’s most lasting achievement.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vIT,E14({it:ITC})+clipTo('it',zone(PAPAL,'#a98fc4')),'',M.mk('rome','Rome','b','cap big')+M.lab(vIT,[14.6,43.4],'Papal States<br>until 1870','tag sm two')+M.lab(vIT,[11.5,39.4],'Tyrrhenian Sea','sea'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=`<circle cx="360" cy="220" r="160" fill="#e9dccb" stroke="${INK}" stroke-width="3"/><path d="M330,190L380,180L400,220L370,250L320,240Z" fill="#e2b648" stroke="${INK}" stroke-width="3"/>`+duce(170,400,1.1)+pope(560,400,1.1);L.push([360,120,'Rome, capital of Italy','sm'],[360,275,'Vatican City','sm'],[170,420,'Mussolini','sm'],[560,420,'Pius XI','sm'])}
 else if(i===2){s+=church(200,360,1.1)+book(400,260,.8)+child(370,390)+child(430,390)+coins(580,340,6);L.push([200,390,'State religion','sm'],[400,410,'Religion in schools','sm'],[580,390,'Compensation','sm'])}
 else{s+=duce(230,380,1.3)+pope(490,380,1.3)+arr('M290,240H430','#2f4f93',5)+arr('M430,280H290','#2f4f93',5);L.push([360,220,'Support','sm'],[360,305,'Rights and money','sm'],[230,410,'The regime','sm'],[490,410,'The Church','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 18: foreign policy to 1924 ---------- */
{
const sl=$('#s18'),G=stage(18);
const vCO=vE(20.0,40.15,170,140);
const steps=[
 {lab:'Aims',ft:'A new Roman Empire',h:'Mussolini’s aims',p:'Mussolini wanted to put right the ‘mutilated victory’ and win Italy the status of a world power, with a new Roman Empire in Africa and the Mediterranean, which he called ‘our sea’.',w:'Such aims could only be reached by force.'},
 {lab:'Corfu',ft:'August 1923: Corfu',h:'The bombardment of Corfu',p:'In August 1923 an Italian general and his staff, marking the border between Greece and Albania for the Allies, were murdered on Greek soil. Mussolini demanded compensation, then bombarded and occupied the Greek island of Corfu.',w:'Greece had to pay, and Italy withdrew: force had paid off.'},
 {lab:'Fiume',ft:'January 1924: Fiume',h:'Fiume annexed',p:'By a treaty with Yugoslavia in January 1924, Italy annexed the Free State of Fiume.',w:'A popular success for the new regime.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vE(19,38.6,1000,720),ERA(['it2','yu','at','hu','alb','gr2','bg2','ro2','tur','dod','fr2','ch','de2','cs','syr','lbn','frm','cy','eg','lby','naf','es','pt','mt','pal','jor'])({it2:ITC,lby:'#e6c9a0',dod:'#e6c9a0'}),M.bl('b23'),M.lab(vE(19,38.6,1000,720),[11.2,44.0],'Italy','tag')+M.lab(vE(19,38.6,1000,720),[17.5,30.3],'Libya','tag sm')+M.lab(vE(19,38.6,1000,720),[19,36.3],'‘Our sea’','sea')+M.mk('rome','Rome','b','cap'));return}
 if(i===1){G.map(vCO,ERA(['alb','gr2','yu','it2'])({gr2:GRC,alb:'#a7c4a0'})+'',go(G.m,[[18.2,40.9],[19.5,40.2],P('corfu')]),mkI('corfu','Corfu','l','big')+mkI('kakavia','Officers murdered','r')+M.lab(vCO,[20.2,41.2],'Albania','tag sm')+M.lab(vCO,[21.3,39.3],'Greece','tag sm')+M.lab(vCO,[18.3,39.6],'Ionian Sea','sea'));return}
 G.map(vADR,ERA(['it2','yu','at','hu','ch','fr2','de2','cs'])({it2:ITC,yu:YUC}),M.bl('b23'),mkI('fiume','Fiume','r','big')+mkI('trieste','Trieste','l')+M.lab(vADR,[11.4,43.4],'Italy','tag')+M.lab(vADR,[18.6,44.4],'Yugoslavia','tag'));
});
}

/* ---------- slide 19: Ethiopia ---------- */
{
const sl=$('#s19'),G=stage(19);
const vA=vW(8,54,36,-4);
const COL={Libya:'#e6c9a0',Eritrea:'#e6c9a0',Somalia:'#e6c9a0',Ethiopia:'#a7c4a0'};
const OTH={Egypt:'#e9dccb',Sudan:'#e9dccb',Kenya:'#e9dccb',Somaliland:'#e9dccb',Djibouti:'#d8d0e0',Italy:ITC};
const steps=[
 {lab:'Before',ft:'Italy’s colonies in Africa before 1935',h:'A small empire',p:'Before 1935 Italy held Libya, Eritrea and Italian Somaliland. Between Eritrea and Somaliland lay Ethiopia, which had never been colonised.',w:'Ethiopia was the obvious target for a new empire.',f:k=>COL[k]&&k!=='Ethiopia'?COL[k]:k==='Ethiopia'?'#a7c4a0':OTH[k]},
 {lab:'1896',ft:'1896: Adwa',h:'An old defeat',p:'In 1896 an Ethiopian army under Emperor Menelik II had defeated an Italian army at Adwa.',w:'Fascists wanted to avenge Adwa.',f:k=>COL[k]&&k!=='Ethiopia'?COL[k]:k==='Ethiopia'?'#a7c4a0':OTH[k]},
 {lab:'1934',ft:'December 1934: Walwal',h:'An excuse',p:'In December 1934 Italian and Ethiopian troops clashed at Walwal, an oasis near the border of Italian Somaliland. Mussolini demanded compensation, and prepared for war.',w:'Ethiopia appealed to the League of Nations.',f:k=>COL[k]&&k!=='Ethiopia'?COL[k]:k==='Ethiopia'?'#a7c4a0':OTH[k]},
 {lab:'Oct 1935',ft:'October 1935: the invasion',h:'Two armies invade',p:'In October 1935 Italian armies invaded from Eritrea in the north and Somaliland in the south. They used aircraft, tanks and poison gas against Ethiopians who had few modern weapons.',w:'One of only two African countries never colonised was attacked by a member of the League.',f:k=>COL[k]&&k!=='Ethiopia'?COL[k]:k==='Ethiopia'?'#a7c4a0':OTH[k]},
 {lab:'Sanctions',ft:'The League’s sanctions',h:'Sanctions defied',p:'The League of Nations condemned Italy and imposed sanctions, but they did not include oil, and Britain kept the Suez Canal open to Italian ships.',w:'Mussolini defied the League, and the sanctions failed.',f:k=>COL[k]&&k!=='Ethiopia'?COL[k]:k==='Ethiopia'?'#a7c4a0':OTH[k]},
 {lab:'May 1936',ft:'May 1936: Italian East Africa',h:'An emperor in Rome',p:'Addis Ababa fell in May 1936, and the Emperor Haile Selassie went into exile. Ethiopia, Eritrea and Somaliland were joined as Italian East Africa, and King Victor Emmanuel was proclaimed Emperor of Ethiopia.',w:'The triumph of Mussolini’s career, and a turning towards Hitler.',f:k=>['Ethiopia','Eritrea','Somalia','Libya'].includes(k)?'#d9a066':OTH[k]}];
chain(sl,steps,i=>{
 const s=steps[i];let lab=WM.lab(vA,[17,26],'Libya','tag sm')+WM.lab(vA,[37.2,6.8],'Ethiopia','tag')+WM.lab(vA,[38.4,16.6],'Eritrea','tag sm')+WM.lab(vA,[46.5,4.2],'Italian<br>Somaliland','tag sm two')+WM.lab(vA,[30,23],'Egypt','tag sm')+WM.lab(vA,[27,12.5],'Sudan','tag sm');
 let over='';
 if(i===1)lab+=WM.mk('adwa','Adwa, 1896','r','war');
 if(i===2)lab+=WM.mk('walwal','Walwal','r','war');
 if(i===3)over=WM.go(G.m,['asmara',[39.0,12.5],[39.3,10.0]])+WM.go(G.m,['mogadishu',[44.5,5.5],[42.5,8.5]]);
 if(i===4)lab+=WM.mk('suez','Suez Canal: kept open','r');
 if(i>=3)lab+=WM.mk('addisababa','Addis Ababa','r','cap');
 G.world(vA,s.f,over,lab);
});
}

/* ---------- slide 20: Spain, the Axis and the Pact of Steel ---------- */
{
const sl=$('#s20'),G=stage(20);
const vEU=vE(7,45.5,1250,880);
const S23L=['pl','de2','lt2','memel','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','dod','saar'];
const base=(o)=>ERA(S23L)(Object.assign({it2:ITC,lby:'#e6c9a0',dod:'#e6c9a0'},o));
const steps=[
 {lab:'1936',ft:'1936 to 1939: the Spanish Civil War',h:'Troops for Franco',p:'From 1936 Italy sent tens of thousands of troops, with aircraft and arms, to help General Franco’s Nationalists win the Spanish Civil War.',w:'Italy and Germany fought side by side in Spain.'},
 {lab:'Oct 1936',ft:'October 1936: the Rome–Berlin Axis',h:'The Axis',p:'Estranged from Britain and France by Ethiopia and Spain, Italy moved closer to Hitler and formed the Rome–Berlin Axis in October 1936.',w:'Mussolini hoped German support would frighten Britain and France into concessions.'},
 {lab:'1937',ft:'1937: the Anti-Comintern Pact',h:'Against communism, out of the League',p:'In November 1937 Italy joined Germany and Japan in the Anti-Comintern Pact, and in December it left the League of Nations.',w:'The three aggressors stood together.'},
 {lab:'1938',ft:'March 1938: Austria',h:'Austria swallowed',p:'In March 1938 Italy accepted Germany’s annexation of Austria. In 1934 Mussolini had moved troops to the border to stop it.',w:'Germany now stood on Italy’s northern frontier.'},
 {lab:'Apr 1939',ft:'April 1939: Albania',h:'Albania annexed',p:'In April 1939 Italy invaded and annexed Albania.',w:'Mussolini copied Hitler’s seizure of Prague a month before.'},
 {lab:'May 1939',ft:'May 1939: the Pact of Steel',h:'A full military alliance',p:'In May 1939 the Pact of Steel bound Fascist Italy and Nazi Germany in a full military alliance.',w:'Italy was now Germany’s junior partner.'},
 {lab:'June 1940',ft:'10 June 1940: Italy goes to war',h:'Into the war',p:'Italy stayed out of the war when it began in September 1939. In June 1940, with France collapsing, Mussolini declared war on Britain and France.',w:'He expected a short war and easy gains.'}];
chain(sl,steps,i=>{
 const de=i>=3?{de2:GERC,at:GERC,saar:GERC}:{de2:GERC,saar:GERC};
 let o=Object.assign({},de),over='',lab=M.mk('rome','Rome','b','cap')+M.mk('berlin','Berlin','r','cap');
 if(i===0){o.es='#e6a594';lab+=M.lab(vEU,[-4.6,38.2],'Spain','tag')+M.mk('madrid','Madrid','r','cap');over=go(G.m,[[12.0,41.5],[6,40],[0.5,39.5]])}
 if(i===1)over=ally('rome','berlin','b',.12);
 if(i===2){over=ally('rome','berlin','b',.12);lab+=M.mk('geneva','Geneva','l')}
 if(i===3){over=ally('rome','berlin','b',.12);lab+=M.mk('vienna','Vienna','r','cap')}
 if(i===4){o.alb=ITC;over=go(G.m,[[16.8,41.0],[19.4,41.3]]);lab+=M.mk('tirana','Tirana','r','cap')}
 if(i>=5){over=ally('rome','berlin','b',.12);o.alb=ITC;o.cz=GERC}
 if(i===6){o.fr2='#c9d3e0';lab+=M.mk('paris','Paris','l','cap')}
 G.map(vEU,base(o),M.bl('b23')+over,lab+M.lab(vEU,[11.0,44.2],'Italy','tag')+M.lab(vEU,[9.6,50.4],'Germany','tag'));
});
}

/* ---------- slide 21: war, defeat and the fall of Mussolini ---------- */
{
const sl=$('#s21'),G=stage(21);
const S23L=['pl','de2','lt2','memel','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','dod','saar','syr','lbn','frm','pal','jor','irq'];
const base=(o)=>ERA(S23L)(Object.assign({it2:ITC,lby:'#e6c9a0',dod:'#e6c9a0',alb:ITC,de2:GERC,at:GERC,cs:GERC,saar:GERC},o));
const vW2=vE(20,37.5,1000,640);
const steps=[
 {lab:'June 1940',ft:'June 1940: the attack on France',h:'War on Britain and France',p:'Italy declared war on 10 June 1940. Its attack on France through the Alps gained little before France surrendered. Mussolini’s aim was to take colonies in North Africa from Britain and France.',w:'Italy entered a war it was not ready for.'},
 {lab:'Africa',ft:'1940 to 1941: North Africa',h:'Defeat in the desert',p:'In September 1940 Italian forces in Libya invaded Egypt. A British counter-attack that winter drove them back deep into Libya and took about 130,000 prisoners, and Germany had to send troops to help.',w:'Italy needed Germany to rescue it.'},
 {lab:'Greece',ft:'October 1940: Greece',h:'Defeat in Greece',p:'In October 1940 Mussolini invaded Greece from Albania. The Greeks drove the Italians back into Albania, and Germany had to conquer Greece in April 1941.',w:'A humiliation that showed how weak the Italian army was.'},
 {lab:'Home',ft:'The home front',h:'Hardship at home',p:'Italians suffered inflation, falling wages, rationing, higher taxes and Allied bombing of their cities. In March 1943 workers in Turin and Milan went on strike, the first strikes since 1922.',w:'The people turned against the war and the regime.'},
 {lab:'May 1943',ft:'May 1943: Tunisia',h:'Africa lost',p:'In May 1943 the last Italian and German armies in North Africa surrendered in Tunisia. Ethiopia had already been lost in 1941.',w:'The African empire was gone.'},
 {lab:'July 1943',ft:'July 1943: Sicily, and the fall',h:'Mussolini dismissed',p:'On 10 July 1943 the Allies invaded Sicily. Mussolini refused to make peace. On 24 and 25 July the Fascist Grand Council voted against him, and the King dismissed him and had him arrested.',w:'Twenty years of fascist rule ended without resistance.'}];
chain(sl,steps,i=>{
 if(i===3){let s=sheetD(),L=[];s+=coins(120,330,3)+bread(240,330,1)+plane2(470,140,1.1)+bomb(470,230,.9)+factory(590,380,.9)+worker(380,380,1.2,{arms:'up'})+worker(440,380,1.1,{arms:'up',flip:true});
  L.push([180,380,'Prices up, rations down','sm'],[470,90,'Allied bombing','sm'],[410,410,'Strikes, March 1943','sm']);G.dia(DW,DH,s,labs(L));return}
 let o={},over='',lab=i===0||i===2?M.mk('rome','Rome','b','cap'):'',v=vW2,sea=[18,35];
 if(i===0){v=vE(9.5,44.8,560,400);sea=[6.5,42.6];o.fr2='#c9d3e0';over=go(G.m,[[7.7,44.6],[7.1,43.9]]);lab+=M.lab(v,[3.6,46.4],'France','tag');}
 if(i===1){v=vE(22,31.6,760,420);sea=[18,34.2];over=go(G.m,[P('benghazi'),P('tobruk'),[26.0,31.5]])+go(G.m,[[26.5,31.3],P('tobruk'),P('benghazi'),[19.5,30.6]],'alt');lab+=mkI('tobruk','Tobruk','b')+M.lab(v,[17,28.6],'Libya','tag sm')+M.lab(v,[29.5,28.0],'Egypt','tag sm')}
 if(i===2){v=vE(20,40.4,520,380);sea=[18.0,38.2];o.gr2=GRC;over=go(G.m,[[20.3,40.7],[21.3,39.7]])+go(G.m,[[21.5,39.6],[20.4,40.6],[20.0,40.9]],'alt');lab+=M.lab(v,[22.4,38.8],'Greece','tag sm')+M.lab(v,[20.5,41.9],'Albania','tag sm')}
 if(i===4){v=vE(12,37,640,440);sea=[14.5,35.2];o.naf='#e9dccb';lab+=mkI('tunis','Tunis','l','war')}
 if(i===5){v=vE(14.2,38.8,420,330);sea=[12.2,36.6];over=go(G.m,[[11.5,36.0],[14.0,37.0]])+go(G.m,[[16.5,35.5],[15.2,36.85]]);lab+=mkI('palermo','Palermo','t')+M.lab(v,[14.1,37.6],'Sicily','tag sm')}
 G.map(v,base(o),M.bl('b23')+over,lab+(i===0?M.lab(v,[12.2,43.2],'Italy','tag'):'')+M.lab(v,sea,'Mediterranean Sea','sea'));
});
}

/* ---------- slide 22: Salò and the end ---------- */
{
const sl=$('#s22'),G=stage(22);
const vI=vE(12.4,42.3,520,500);
const ITL=['it2','fr2','ch','at','yu','alb','de2','hu'];
const steps=[
 {lab:'Sept 1943',ft:'September 1943: Italy divided',h:'The armistice',p:'Marshal Pietro Badoglio’s government made an armistice with the Allies, announced on 8 September 1943. German troops at once occupied the north and centre of Italy, and the King and Badoglio fled south to Brindisi. The Allies landed at Salerno.',w:'Italy became a battlefield between the Allies and the Germans.'},
 {lab:'Salò',ft:'September 1943: the Italian Social Republic',h:'Mussolini rescued',p:'On 12 September German commandos rescued Mussolini from a mountain hotel on the Gran Sasso. He set up the Italian Social Republic in the north, governed from Salò on Lake Garda.',w:'A fascist state again, but a German puppet.'},
 {lab:'1944',ft:'1943 to 1944: the Allies advance',h:'Rome freed',p:'The Allies fought their way north, through Naples, Anzio and Monte Cassino. They entered Rome on 4 June 1944, with the help of Italian royalist forces.',w:'Italian partisans fought the Germans and the fascists in the north.'},
 {lab:'Gothic Line',ft:'Autumn 1944: the Gothic Line',h:'The last German line',p:'The Germans held the Gothic Line, along the summits of the northern Apennines, through the winter of 1944.',w:'The north suffered another winter of occupation and civil war.'},
 {lab:'April 1945',ft:'April 1945: the end',h:'The end of Mussolini',p:'In April 1945 the Allies broke through the Gothic Line. Mussolini, fleeing towards Switzerland disguised as a German soldier, was caught by partisans at Dongo on Lake Como and shot on 28 April. The German and fascist forces in Italy surrendered in May.',w:'Two days later, Hitler killed himself in Berlin.'}];
chain(sl,steps,i=>{
 let rg=ERA(ITL)({it2:ALLC,de2:GERC,at:GERC}),lab='',over='';
 if(i<=2)rg+=clipTo('it2',zone(i===2?ITN44.map((p,j)=>j<6?[p[0]+0.6,p[1]-0.9]:p):ITN43,GERC));
 else rg+=clipTo('it2',zone(ITN44,GERC));
 if(i===0){over=go(G.m,[[14.2,39.0],[14.8,40.5]]);lab=mkI('salerno','Salerno','b')+mkI('brindisi','Brindisi: the King','t')}
 if(i===1){lab=mkI('gransasso','Gran Sasso','r')+mkI('salo','Salò','l','cap big')}
 if(i===2){over=go(G.m,[P('naples'),P('cassino'),'rome']);lab=mkI('naples','Naples','r')+mkI('cassino','Monte Cassino','r')}
 if(i===3){over=front([P('massa'),[10.6,44.12],[11.2,44.14],[11.7,44.08],[12.3,43.93],P('pesaro')],'go');lab=M.lab(vI,[11.3,43.75],'Gothic Line','tag sm')+mkI('salo','Salò','l')}
 if(i===4){over=go(G.m,[[11.2,43.9],[11.3,44.5],[11.0,45.2]]);lab=mkI('dongo','Dongo','l','war')+mkI('milan','Milan','l')}
 G.map(vI,rg,M.bl('b23')+over,lab+M.mk('rome','Rome',i===2?'l':'b','cap')+M.lab(vI,[12.0,44.55],'German-held','tag sm')+M.lab(vI,[16.5,38.95],'Allied-held','tag sm')+M.lab(vI,[11.5,39.4],'Tyrrhenian Sea','sea'));
});
}

/* ---------- slide 23: a verdict ---------- */
{
const sl=$('#s23'),G=stage(23);
const GA=['Order restored','Efficient government','More industry','Public works','Shipping and tourism'],CO=['Less food overall','Higher prices','No political liberty','Dragged into war'];
const steps=[
 {lab:'Order',ft:'Gains: order',h:'Order and efficiency',p:'The regime ended the disorder of the years after the First World War, made government more efficient and encouraged self-sufficiency.',w:'Many Italians valued order above all.',g:[0,1]},
 {lab:'Industry',ft:'Gains: industry and public works',h:'Industry and building',p:'Iron and steel production and hydroelectric power grew, and the regime built roads, railways, bridges, stadiums and schools. Italy’s share of world shipping and of tourists rose.',w:'Visible achievements that the propaganda celebrated.',g:[2,3,4]},
 {lab:'Food',ft:'Costs: the economy',h:'Drawbacks',p:'Success in the Battle for Grain cut fruit-growing and livestock, so farm output fell overall. Limits on imports made consumer goods dearer.',w:'Ordinary Italians gained little.',c:[0,1]},
 {lab:'Liberty',ft:'Costs: liberty and war',h:'At a heavy price',p:'Every achievement was bought with political liberty, and a democratic government might have achieved as much. The alliance with Nazi Germany dragged Italy into the Second World War and its destruction.',w:'The final cost of fascism was war and ruin.',c:[2,3]}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];const st=steps[i];
 s+=card(40,60,310,350,'#e3ecd8')+card(370,60,310,350,'#f3d6d0');L.push([195,90,'Gains','yr'],[525,90,'Costs','yr']);
 GA.forEach((t,j)=>{const on=st.g&&st.g.includes(j);L.push([195,140+j*52,t,on?'':'mute'])});
 CO.forEach((t,j)=>{const on=st.c&&st.c.includes(j);L.push([525,140+j*60,t,on?'':'mute'])});
 G.dia(DW,DH,s,labs(L));
});
}

Story.start({slug:'fascism-in-italy',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['What was the ‘mutilated victory’?','The feeling in Italy that, despite some 700,000 dead, it had been robbed of its reward in 1919: Dalmatia, Fiume, Albania, Adalia and colonies were denied.'],
 ['Give four causes of the rise of fascism in Italy.','Disappointment with the peace, the economic effects of the war, weak and short-lived governments, and fear of a socialist revolution.'],
 ['What were the ‘two red years’?','1919 and 1920: waves of strikes, occupied factories and seized estates, and large Socialist gains in elections.'],
 ['When and where did Mussolini found the Fasci of Combat?','In Milan, in March 1919.'],
 ['What happened in the March on Rome?','In October 1922 fascist squads converged on Rome; the King refused to declare martial law and made Mussolini Prime Minister.'],
 ['What did the Acerbo Law of 1923 do?','It gave two-thirds of the seats to the party with the most votes, if it won at least a quarter of them.'],
 ['Who was Giacomo Matteotti?','A Socialist deputy who denounced the violence of the 1924 election and was murdered by fascists.'],
 ['What was the OVRA?','The fascist secret police, set up in 1927 to hunt down opponents.'],
 ['What was the Corporate State?','Fascism’s ‘third way’: 22 corporations of workers, employers and government set wages, prices and conditions, and strikes were banned.'],
 ['Name the three economic ‘battles’.','The battles for grain, for the lira and for land.'],
 ['What did the Lateran Treaty of 1929 settle?','The Roman Question: Vatican City became a sovereign state, the Pope recognised Italy with Rome as capital, and Catholicism became the state religion.'],
 ['Why did Italy bombard Corfu in 1923?','To force Greece to pay for the murder of Italian officers marking the Greek–Albanian border.'],
 ['When did Italy conquer Ethiopia?','It invaded in October 1935 and took Addis Ababa in May 1936, defying the League’s sanctions.'],
 ['What was the Pact of Steel?','The full military alliance of Fascist Italy and Nazi Germany, signed in May 1939.'],
 ['Why did Mussolini fall in July 1943?','Defeats in Greece and Africa, hardship at home and the Allied invasion of Sicily; the Grand Council voted against him and the King dismissed him.'],
 ['What was the Italian Social Republic?','The fascist state Mussolini ran in northern Italy, under German protection, from 1943 to 1945.'],
 ['How did Mussolini’s life end?','Partisans caught him fleeing towards Switzerland and shot him on 28 April 1945.']]});
}
