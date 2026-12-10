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

/* ---------- Nazism in Germany: colours, views and places ---------- */
const DEC='#cdbfae',NAZC='#a49aae',LOSTC='#e6a594',ALLC='#d3dec4',POLC='#e8d49a',SOVC='#e6a58c',CZC='#cfe0b8',ATC='#e3cfa3',ITC='#d9b48a',NEUC='#e3dccb',GRC='#b9cfe0';
const S23L=['pl','de2','lt2','memel','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','dod','saar','syr','lbn','frm','pal','jor','irq'];
const EU23=(o={})=>ERA(S23L)(o);
const vDE=vE(13.2,51.3,520,420),vNG=vE(10.5,53.2,230,170),vCE=vE(16,50.3,700,520),vEU=vE(12,51,1500,1150);
const NP={kiel:[10.14,54.32],wilhelmshaven:[8.12,53.53],hamburg:[9.99,53.55],bremen:[8.80,53.08],munich:[11.58,48.14],weimar:[11.33,50.98],dresden:[13.74,51.05],stuttgart:[9.18,48.78],
 eijsden:[5.72,50.78],amerongen:[5.46,51.99],braunau:[13.03,48.26],linz2:[14.29,48.31],landsberg:[10.88,48.05],pasewalk:[13.98,53.51],essen2:[7.01,51.46],dusseldorf:[6.78,51.23],dortmund:[7.47,51.51],
 nuremberg:[11.08,49.45],dachau:[11.47,48.27],sachsenhausen:[13.26,52.77],buchenwald:[11.25,51.02],flossenburg:[12.35,49.73],mauthausen:[14.51,48.26],ravensbruck:[13.17,53.19],
 auschwitz:[19.20,50.03],treblinka:[22.05,52.63],sobibor:[23.59,51.45],belzec:[23.46,50.37],chelmno:[18.73,52.15],majdanek:[22.60,51.22],lodz:[19.46,51.76],babiyar:[30.45,50.47],
 narvik:[17.43,68.44],vichy:[3.43,46.13],leningrad:[30.31,59.94],stalingrad2:[44.51,48.71],kursk2:[36.19,51.73],rostov2:[39.70,47.24],normandy:[-0.6,49.3],torgau:[13.0,51.56],kharkov2:[36.23,49.99],
 guernica2:[-2.68,43.31],godesberg:[7.16,50.68],berchtesgaden2:[13.0,47.63],kaunas2:[23.9,54.9],bratislava2:[17.11,48.15],sevastopol3:[33.52,44.60],warsaw2:[21.01,52.23],belgrade2:[20.46,44.82],athens3:[23.73,37.98]};
const Q=k=>NP[k]||k;
const mkN=(k,t,a='r',cls='')=>M.mk(Q(k),t,a,cls);
const ruins=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0V-70L-100,-90L-90,-60L-70,-110L-50,-80V0ZM-30,0V-120L-10,-100L0,-140L20,-90L30,-110V0ZM50,0V-60L70,-80L80,-50L100,-90L120,-60V0Z" fill="#9a9488" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[-90,-10,80].map(a=>`<rect x="${a}" y="-40" width="14" height="18" fill="#3a3a40"/>`).join('')}</g>`;
const kaiser=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3b4a5c',legs:'#2a2a2e',hat:'pick',mo:'#4a3a2a',sash:'#e2b648',...o});
const press=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-120" width="160" height="120" rx="6" fill="#5b616b" stroke="${INK}" stroke-width="3"/><circle cx="-36" cy="-60" r="30" fill="#8a8f96" stroke="${INK}" stroke-width="3"/><circle cx="36" cy="-60" r="30" fill="#8a8f96" stroke="${INK}" stroke-width="3"/><path d="M-36,-60L-16,-80M36,-60L56,-80" stroke="${INK}" stroke-width="4"/></g>`;
const chair=(x,y,c='#a8754a')=>`<path d="M${x-14},${y}V${y-40}H${x+14}V${y-20}H${x-14}M${x+14},${y-20}V${y}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;

/* ---------- slide 1: 1871 to 1945 ---------- */
{
const sl=$('#s1'),G=stage(1);
const steps=[
 {lab:'1871',ft:'1871: the German Empire',h:'The Second Reich',p:'The German states were united in 1871 as the German Empire, ruled by the Kaiser. It was called the Second Reich: the Holy Roman Empire of the Middle Ages counted as the first.',w:'Germany became the strongest industrial and military power in Europe.',x:1871},
 {lab:'1918',ft:'1918: defeat and revolution',h:'The Empire falls',p:'Defeat in the First World War brought revolution. In November 1918 the Kaiser abdicated and fled to Holland.',w:'The German Empire was over.',x:1918},
 {lab:'1919',ft:'1919: the Weimar Republic',h:'Germany’s first democracy',p:'A National Assembly, meeting at Weimar, gave Germany a democratic constitution. The new state became known as the Weimar Republic.',w:'It had to begin by signing the Treaty of Versailles.',x:1919},
 {lab:'1923',ft:'1923: the year of crisis',h:'The worst year',p:'In 1923 France occupied the Ruhr, money became worthless, and Hitler tried to seize power in Munich.',w:'The republic survived, but many Germans never forgave it.',x:1923},
 {lab:'1924',ft:'1924 to 1929: the golden years',h:'Recovery',p:'Under Gustav Stresemann, a new currency, American loans and successes abroad brought recovery and hope.',w:'The prosperity rested on borrowed money.',x:1926},
 {lab:'1929',ft:'1929 to 1933: the Depression',h:'Crisis',p:'The Great Depression threw millions of Germans out of work, and in 1932 the Nazis became the largest party in the Reichstag.',w:'Despair made Hitler’s promises attractive.',x:1931},
 {lab:'1933',ft:'1933: the Third Reich',h:'Hitler in power',p:'Hitler was made Chancellor in January 1933, and within months he had made himself dictator of what he called the Third Reich.',w:'Democracy in Germany was destroyed in a few months.',x:1933},
 {lab:'1939',ft:'1939: war',h:'The Second World War',p:'Hitler’s invasion of Poland on 1 September 1939 began the Second World War.',w:'His aggressive foreign policy was its main cause.',x:1939},
 {lab:'1945',ft:'1945: defeat',h:'The end of the Reich',p:'In April 1945, with Soviet troops in Berlin, Hitler killed himself. Germany surrendered in May.',w:'The Reich that was meant to last a thousand years had lasted twelve.',x:1945}];
chain(sl,steps,i=>{
 const x0=70,x1=650,y=118,X=t=>yx(t,1871,1945,x0,x1);
 let s=sheetD(),L=[];
 [[1871,1918,'#d8cfc0','Empire',''],[1918,1933,'#9aa7b8','Republic','dk'],[1933,1945,'#584a5e','Reich','dk']].forEach(([a,b,c,t,k])=>{s+=`<rect x="${X(a)}" y="${y-24}" width="${X(b)-X(a)}" height="48" fill="${c}" stroke="${INK}" stroke-width="2"/>`;L.push([(X(a)+X(b))/2,y,t,'sm '+k])});
 s+=`<path d="M${x0},${y+40}H${x1}" stroke="${INK}" stroke-width="3"/>`;
 [1880,1900,1920,1940].forEach(t=>{s+=`<path d="M${X(t)},${y+32}V${y+48}" stroke="${INK}" stroke-width="2.5"/>`;L.push([X(t),y+64,''+t,'sm'])});
 const xx=X(steps[i].x);s+=`<path d="M${xx},${y+24}V${y+84}" stroke="#9b2c12" stroke-width="4"/><circle cx="${xx}" cy="${y+86}" r="7" fill="#9b2c12"/>`;
 if(i===0){s+=kaiser(360,395,1.6);L.push([360,412,'The Kaiser','sm'])}
 else if(i===1){s+=kaiser(250,395,1.4,{flip:true})+sailor(440,395,1.4,{arms:'up'})+redflag(500,240,.7);L.push([250,412,'The Kaiser goes','sm'],[460,412,'Sailors mutiny','sm'])}
 else if(i===2){s+=bearded(300,395,1.5)+sheet(460,320,1.1);L.push([300,412,'Friedrich Ebert','sm'],[460,390,'The constitution','sm'])}
 else if(i===3){s+=barrow(200,360,1.2)+brownshirt(540,395,1.4,{arms:'one'});L.push([190,412,'Worthless money','sm'],[540,412,'A putsch in Munich','sm'])}
 else if(i===4){s+=suit(300,395,1.5)+factory(480,390,1.0);L.push([300,412,'Stresemann','sm'])}
 else if(i===5){s+=march(200,520,395,(x,y,k)=>man(x,y,k,{coat:'#6b6b6b'}),1.1)+factory(610,390,.8,true);L.push([360,412,'Millions out of work','sm'])}
 else if(i===6){s+=hitler(360,395,1.6);L.push([360,412,'Hitler','sm'])}
 else if(i===7){s+=tank2(330,380,1.4)+plane2(520,230,1.2);L.push([360,412,'War','sm'])}
 else{s+=ruins(360,395,1.4);L.push([360,412,'Germany in ruins','sm'])}
 L.push([xx,y-44,steps[i].lab,'yr red']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 2: November 1918 ---------- */
{
const sl=$('#s2'),G=stage(2);
const vW18=vE(6.3,50.0,420,330);
const F18=[[3.80,51.25],[3.72,51.05],[3.85,50.62],[3.95,50.45],[4.40,50.10],[4.72,49.77],[4.94,49.70],[5.30,49.45],[5.38,49.28],[5.90,48.95],[6.05,48.90],[6.80,48.60],[7.10,48.00],[7.20,47.50]];
const steps=[
 {lab:'1871',ft:'The German Empire, 1871 to 1918',h:'The Second Reich',p:'The German Empire, founded in 1871 when the German states were united, was ruled by the Kaiser and a powerful army and nobility.',w:'Its elites led Germany into the First World War.'},
 {lab:'Sept 1918',ft:'November 1918: where the armies stood',h:'A lost war',p:'By the autumn of 1918 Germany was losing. On 29 September its army leaders, Hindenburg and Ludendorff, told the Kaiser the war was lost and asked for an armistice. Yet German troops still stood in France and Belgium.',w:'Many Germans would never believe their army had been beaten.'},
 {lab:'3 Nov',ft:'3 November 1918: Kiel',h:'The sailors mutiny',p:'Ordered out to sea for a last, hopeless battle against the British navy, sailors of the German fleet refused. At Kiel on 3 November the mutiny became a revolt.',w:'The German Revolution had begun.'},
 {lab:'4–8 Nov',ft:'4 to 8 November: the revolution spreads',h:'Councils everywhere',p:'Councils of workers and soldiers, like the soviets in Russia, took over in city after city. In Munich a republic was proclaimed in Bavaria on 8 November.',w:'The old order collapsed in a few days.'},
 {lab:'9 Nov',ft:'9 and 10 November: the Kaiser goes',h:'A republic',p:'On 9 November the Kaiser’s abdication was announced and a republic was proclaimed in Berlin, with the Social Democrat Friedrich Ebert at the head of the government. The next day the Kaiser crossed into the Netherlands.',w:'Germany’s monarchy was gone for good.'},
 {lab:'11 Nov',ft:'11 November 1918: the armistice',h:'The armistice',p:'Two days later a civilian minister, Matthias Erzberger, signed the armistice with the Allies in a railway carriage at Compiègne.',w:'The new republic, not the generals, took the blame for the defeat.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vCE,E14({de:DEC}),M.bl('b14'),M.mk('berlin','Berlin','r','cap big')+M.lab(vCE,[10.5,51.6],'German Empire','tag')+M.mk('vienna','Vienna','r','cap'));return}
 if(i===1){G.map(vW18,E14({de:DEC})+clipTo(['fr','be','lu'],zone(F18.concat([[9,47.5],[9,51.5]]),'#b9ad9a')),front(F18),M.lab(vW18,[3.0,49.2],'France','tag')+M.lab(vW18,[8.6,50.6],'Germany','tag')+M.lab(vW18,[4.6,50.65],'Belgium','tag sm')+M.lab(vW18,[5.0,48.6],'Front line','tag sm'));return}
 if(i===2){G.map(vNG,E14({de:DEC}),'',mkN('kiel','Kiel','r','big war')+mkN('wilhelmshaven','Wilhelmshaven','b')+mkN('hamburg','Hamburg','r')+M.lab(vNG,[7.6,54.6],'North Sea','sea')+M.lab(vNG,[12.6,54.8],'Baltic Sea','sea'));return}
 if(i===3){G.map(vDE,E14({de:DEC}),M.bl('b14')+go(G.m,[Q('kiel'),Q('hamburg')])+go(G.m,[Q('kiel'),Q('bremen')])+go(G.m,[Q('kiel'),[12.2,53.2],'berlin'])+go(G.m,[Q('kiel'),[10.6,51],Q('munich')]),
  mkN('kiel','Kiel','r','big')+mkN('hamburg','Hamburg','r')+mkN('bremen','Bremen','l')+M.mk('berlin','Berlin','r','cap')+mkN('munich','Munich','r','big'));return}
 if(i===4){G.map(vW18,E14({de:DEC,nl:'#e9dccb'}),go(G.m,['spa',Q('eijsden'),Q('amerongen')]),M.mk('spa','Spa','r')+mkN('amerongen','Amerongen','r')+M.lab(vW18,[6.3,52.75],'Netherlands','tag sm')+M.lab(vW18,[8.9,51.7],'Germany','tag'));return}
 let s=sheetD(),L=[];
 s+=train(330,330,1.3)+bearded(560,380,1.2,{beard:false,specs:true})+man(170,380,1.2,{coat:'#5b6a8a',hat:'kepi',flip:true});L.push([330,360,'Compiègne','sm'],[560,410,'Erzberger signs','sm'],[170,410,'The Allies','sm'])
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 3: a ruined country ---------- */
{
const sl=$('#s3'),G=stage(3);
const steps=[
 {lab:'Industry',ft:'Industrial production, before the war = 100',h:'Industry in ruins',p:'Industrial production had fallen to about two-fifths of its pre-war level. The blockade had cut off raw materials, the colonies were lost, and war orders had stopped.',w:'Factories closed and workers lost their jobs.'},
 {lab:'Food',ft:'Grain harvest, before the war = 100',h:'Hunger',p:'Grain production was less than half what it had been before the war, and the Allied naval blockade went on until July 1919.',w:'Hunger made people desperate.'},
 {lab:'Deaths',ft:'Deaths from hunger, 1918 to 1919',h:'Starvation',p:'Around 750,000 Germans died of starvation and malnutrition, and the influenza epidemic of 1918 and 1919 killed many more.',w:'Civilians paid for the war as well as soldiers.'},
 {lab:'Soldiers',ft:'Germany’s soldiers: dead and wounded',h:'Seven million casualties',p:'About 2 million German soldiers had been killed and 5 million wounded. After four years of war, morale was at its lowest.',w:'Many returning soldiers were bitter and could not settle back into civilian life.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 const b=(x,v,t,c)=>{const h=v*2.6;s+=`<rect x="${x}" y="${370-h}" width="130" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+65,360-h,v+'','yr'],[x+65,398,t,'sm'])};
 if(i===0){b(150,100,'1913','#8a8f96');b(400,40,'1919','#8a8f96');s+=factory(620,380,.7,true)}
 else if(i===1){b(150,100,'Before the war',GOLD);b(400,45,'1919',GOLD);s+=wheat(640,380,1.1)}
 else if(i===2){s+=dots(150,110,75,'#6b6b6b',15,28,9);L.push([360,80,'About 750,000 dead','yr'],[360,400,'Each dot: 10,000 people','sm mute'])}
 else{s+=dots(70,120,20,'#4a3a2a',5,30,10)+dots(300,120,50,'#c9a24a',10,30,10);L.push([130,85,'2 million dead','yr'],[440,85,'5 million wounded','yr'],[360,400,'Each dot: 100,000 soldiers','sm mute'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 4: the Spartacists and Weimar ---------- */
{
const sl=$('#s4'),G=stage(4);
const steps=[
 {lab:'Spartacists',ft:'The Spartacists',h:'Communists want a revolution',p:'The Spartacists, led by Rosa Luxemburg and Karl Liebknecht, founded the German Communist Party at the turn of 1918 and 1919. They wanted a revolution like Lenin’s in Russia.',w:'The Social Democrats in government were determined to stop them.'},
 {lab:'Jan 1919',ft:'January 1919: the rising in Berlin',h:'The Spartacist Rising',p:'In January 1919 the communists took to the streets of Berlin, seized newspaper offices and declared Ebert’s government deposed.',w:'Germany seemed on the edge of civil war.'},
 {lab:'15 Jan',ft:'Crushed by the Freikorps',h:'The rising crushed',p:'Ebert called in the army and the Freikorps, bands of ex-soldiers, who crushed the rising. On 15 January they murdered Luxemburg and Liebknecht.',w:'The republic now depended on private armies of the right.'},
 {lab:'19 Jan',ft:'The National Assembly elected on 19 January 1919 (423 seats)',h:'An election',p:'A National Assembly was elected by secret ballot, with women voting for the first time. The Social Democrats became the largest party.',w:'Most Germans had voted for parties that backed a democratic republic.'},
 {lab:'Feb 1919',ft:'February 1919: Weimar',h:'Away from Berlin',p:'Berlin was too unsafe, so the Assembly met at Weimar, the small town of the poets Goethe and Schiller. It chose Ebert as the first President of the Republic.',w:'The new state took its name from the town.'},
 {lab:'Aug 1919',ft:'11 August 1919: the constitution',h:'A constitution',p:'The constitution drawn up at Weimar was signed into law on 11 August 1919. It lasted until 1933.',w:'Germany became a democratic, federal republic.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vDE,EU23({de2:DEC,saar:'url(#hatch)'}),M.bl('b23'),M.mk('berlin','Berlin: unsafe','r','cap')+mkN('weimar','Weimar','l','cap big')+M.lab(vDE,[9.5,52.3],'Germany','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=woman(180,380,1.4,{coat:'#3a3a40'})+bearded(440,380,1.4,{beard:false,mo:true,specs:true})+redflag(560,180,1);L.push([180,410,'Rosa Luxemburg','sm'],[440,410,'Karl Liebknecht','sm'])}
 else if(i===1){s+=reichstag(500,330,.8)+worker(170,380,1.2,{arms:'up'})+worker(240,380,1.2,{rifle:true})+redflag(110,200,.7);L.push([500,360,'Berlin','sm'],[200,410,'The rising','sm'])}
 else if(i===2){s+=freikorps(230,380,1.3)+freikorps(310,380,1.3)+worker(520,380,1.3,{flip:true,arms:'up'})+worker(590,380,1.2,{flip:true,arms:'up'});L.push([270,410,'Freikorps','sm'],[555,410,'Spartacists','sm'])}
 else if(i===3){s+=hemi(360,318,230,[[22,'#8a1f1f'],[165,PC.spd],[75,'#e2b648'],[91,PC.zen],[19,'#d58f3a'],[44,PC.dnvp],[7,PC.oth]]);L.push(...keyL([[PC.spd,'Social Democrats 165'],[PC.zen,'Centre 91'],['#e2b648','Democrats 75'],[PC.dnvp,'Others 92']],352))}
 else{s+=sheet(360,230,1.8)+bearded(180,380,1.2);L.push([360,380,'The Weimar constitution','sm'],[180,410,'Ebert','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 5: Versailles ---------- */
{
const sl=$('#s5'),G=stage(5);
const steps=[
 {lab:'28 June',ft:'28 June 1919: the Hall of Mirrors',h:'A dictated peace',p:'The treaty was signed in the Hall of Mirrors at Versailles. Germany had not been allowed to take part in drawing it up, so Germans called it a Diktat, a dictated peace.',w:'It was the republic, not the Kaiser, that had to sign it.'},
 {lab:'Land',ft:'What Germany lost in Europe',h:'Land',p:'Germany lost about 13 per cent of its land in Europe: Alsace-Lorraine to France, Posen and West Prussia to Poland, small areas to Belgium and Denmark, and Memel and Danzig, which were taken from it. It lost all its colonies.',w:'Millions of Germans now lived under foreign rule.'},
 {lab:'Rhineland',ft:'The Rhineland and the Saar',h:'Occupied and disarmed',p:'Allied troops were to occupy the Rhineland for up to fifteen years, and it was to be demilitarised for ever. The Saar, with its coal mines, was put under the League of Nations for fifteen years.',w:'Germany’s western border lay open to France.'},
 {lab:'Army',ft:'The armed forces',h:'Disarmed',p:'The army was limited to 100,000 men, with no tanks, no air force and no submarines, and the navy to six battleships.',w:'A great power was left almost defenceless.'},
 {lab:'Guilt',ft:'War guilt and reparations',h:'Guilt and payment',p:'Germany had to accept the guilt for the war, and to pay reparations for the damage. In 1921 the bill was fixed at 132 billion gold marks (£6,600 million).',w:'Germans felt the treaty was a humiliation and a form of slavery.'},
 {lab:'The myth',ft:'The ‘stab in the back’',h:'A myth',p:'Nationalists claimed the army had been ‘stabbed in the back’ by the democrats, socialists and Jews who made the peace. In fact the army leaders themselves had asked for the armistice.',w:'The myth turned anger at defeat against the republic.'},
 {lab:'No democrats',ft:'A democracy without democrats',h:'Without democrats',p:'Industrialists, landowners, judges, senior civil servants and army officers despised democracy and looked to the old elites as Germany’s rightful leaders.',w:'The republic’s own servants did not believe in it.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vCE,EU23({de2:DEC,saar:'url(#hatch)'})+M.rg('de',LOSTC)+M.rg('de2',DEC)+M.rg('saar','url(#hatch)'),M.bl('b23'),
  M.lab(vCE,[10.2,51.6],'Germany','tag')+M.lab(vCE,[6.0,48.4],'To France','tag sm')+M.lab(vCE,[17.6,52.4],'To Poland','tag sm')+M.lab(vCE,[9.6,55.5],'To Denmark','tag sm')+M.mk('danzig','Danzig','r')+M.mk('memel','Memel','r'));return}
 if(i===2){G.map(vDE,EU23({de2:DEC,saar:'#b9ad9a'})+clipTo(['de2','saar'],zone(RHINE,'url(#hatch)')),M.bl('b23')+zline(RHINE),M.lab(vDE,[7.0,50.9],'Rhineland','tag sm')+M.lab(vDE,[6.0,49.0],'Saar','tag sm')+M.mk('berlin','Berlin','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=hall(360,330,1.4,'#f1e6c8')+sheet(360,260,.7,true);L.push([360,370,'Versailles','sm'])}
 else if(i===3){s+=dots(80,130,10,'#6f7563',10,40,14);L.push([180,100,'100,000 men','yr']);s+=tank2(470,220,.8)+cross(470,190,40,8)+plane2(470,330,.8)+cross(470,330,40,8);L.push([470,260,'No tanks','sm'],[470,390,'No air force','sm'])}
 else if(i===4){s+=sheet(200,230,1.3)+coins(470,330,10);L.push([200,330,'Article 231: war guilt','sm'],[470,370,'132 billion gold marks','sm'])}
 else if(i===5){s+=card(40,60,300,320,'#f3d6d0')+card(380,60,300,320,'#e3ecd8');L.push([190,90,'The claim','yr'],[530,90,'The facts','yr'],[190,330,'Betrayed at home','sm'],[530,330,'Generals asked for peace','sm']);s+=fritz(190,300,1.1)+hinden(530,300,1.1)}
 else{s+=man(130,380,1.1,{coat:'#1d1d22',robe:true})+man(260,380,1.1,{coat:'#6f7563',hat:'pick'})+suit(390,380,1.1)+suit(520,380,1.1,{hat:'top'})+reichstag(650,380,.35);L.push([130,410,'Judges','sm'],[260,410,'Officers','sm'],[390,410,'Officials','sm'],[520,410,'Industrialists','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 6: the Weimar Republic and its stages ---------- */
{
const sl=$('#s6'),G=stage(6);
const ST=[[1919,1923,'#e6a594','Survival'],[1923,1929,'#b8cfa0','Golden years'],[1929,1933,'#9a9488','Crisis']];
const EV=[[[1919,'Spartacists'],[1920,'Kapp Putsch'],[1923,'Ruhr, inflation, Munich']],[[1924,'New currency, Dawes Plan'],[1925,'Locarno'],[1926,'League of Nations']],[[1929,'Wall Street Crash'],[1930,'Nazis second'],[1932,'Nazis first']]];
const steps=[
 {lab:'Weimar',ft:'Germany in 1919',h:'The Weimar Republic',p:'The new state was named after Weimar, where its constitution was made while Berlin was in turmoil. It went through three stages in its fourteen years.',w:'A small German republic, much reduced in size.'},
 {lab:'1919–23',ft:'1919 to 1923: the struggle to survive',h:'Infancy',p:'In its first years the republic fought for survival against rebellions from the left and the right, and against economic collapse.',w:'It survived, but was weakened.',k:0},
 {lab:'1923–29',ft:'1923 to 1929: the golden years',h:'The Golden Era',p:'Under Gustav Stresemann the republic recovered: the economy grew, Germany won successes abroad, and its culture flowered.',w:'For a few years democracy seemed to work.',k:1},
 {lab:'1929–33',ft:'1929 to 1933: crisis',h:'Crisis',p:'The Great Depression brought mass unemployment. Hitler blamed the government for every ill and promised solutions, and in January 1933 he was made Chancellor.',w:'He put an end to the republic and made himself dictator.',k:2}];
chain(sl,steps,i=>{
 if(i===0){G.map(vDE,EU23({de2:DEC,saar:'url(#hatch)'}),M.bl('b23'),M.mk('berlin','Berlin','r','cap big')+mkN('weimar','Weimar','l','cap big')+M.lab(vDE,[9.5,52.3],'Germany','tag')+M.lab(vDE,[21.0,54.0],'East Prussia','tag sm'));return}
 const k=steps[i].k,x0=60,x1=660,X=t=>yx(t,1919,1933,x0,x1);let s=sheetD(),L=[];
 ST.forEach(([a,b,c,t],j)=>{s+=`<rect x="${X(a)}" y="70" width="${X(b)-X(a)}" height="60" fill="${c}" opacity="${j===k?1:.35}" stroke="${INK}" stroke-width="2"/>`;L.push([(X(a)+X(b))/2,100,t,j===k?'':'mute'])});
 [1919,1923,1929,1933].forEach(t=>L.push([X(t),150,''+t,'sm']));
 EV[k].forEach(([t,e],j)=>{s+=`<circle cx="120" cy="${215+j*70}" r="10" fill="#9b2c12"/>`;L.push([140,215+j*70,`<b>${t}</b> · ${e}`,'lft'])});
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 7: the Weimar constitution ---------- */
{
const sl=$('#s7'),G=stage(7);
const BX={people:[360,380,300,'The people'],rt:[230,230,200,'Reichstag'],rr:[530,230,200,'Reichsrat'],pres:[230,90,200,'President'],chan:[530,90,200,'Chancellor']};
const steps=[
 {lab:'Federal',ft:'A federal state',h:'Reich and states',p:'Germany stayed a federal state of Länder (states), but with more power at the centre than under the Empire.',w:'The Reich government could overrule the states.',hl:['rr']},
 {lab:'People',ft:'The people',h:'Power from the people',p:'The preamble declared the German people the authors of the constitution. All men and women aged 20 and over could vote, by secret ballot.',w:'Women had the vote earlier than in many democracies.',hl:['people']},
 {lab:'President',ft:'The President',h:'A strong President',p:'The President was elected by the people for seven years. He could dissolve the Reichstag, put any law to a referendum and, in an emergency, suspend civil liberties.',w:'A President with some of the powers of a monarch.',hl:['pres']},
 {lab:'Chancellor',ft:'The Chancellor and ministers',h:'A parliamentary government',p:'The President acted on the advice of ministers headed by a Chancellor, who was responsible to the Reichstag.',w:'The government needed a majority in the Reichstag.',hl:['chan','rt']},
 {lab:'Parliament',ft:'Two houses',h:'The Reichstag and the Reichsrat',p:'The Reichstag was elected by proportional representation. The Reichsrat represented the states in making laws and in administration.',w:'Every party won seats in proportion to its votes.',hl:['rt','rr']},
 {lab:'Rights',ft:'Rights and freedoms',h:'Rights',p:'Germans were guaranteed equality before the law, equality of the sexes, education, freedom of belief, with no state church, and the right to property. Officials and soldiers swore an oath to the constitution.',w:'On paper, an almost flawless democracy.',hl:['people']},
 {lab:'Referendum',ft:'Initiative, referendum and recall',h:'Direct democracy',p:'The people could propose laws, vote on them in referendums, and recall the President.',w:'The people could act directly, not only through parliament.',hl:['people']}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];const hl=steps[i].hl;
 s+=arr('M300,352L250,262','#2f4f93',4)+arr('M215,380Q70,330 110,100H124','#2f4f93',4)+arr('M330,90H420','#2f4f93',4)+arr('M530,120V196','#9b2c12',4,'ahr');
 Object.entries(BX).forEach(([k,[x,y,w,t]])=>{const on=hl.includes(k);s+=`<rect x="${x-w/2}" y="${y-28}" width="${w}" height="56" rx="10" fill="${on?'#584a5e':'#ebe5d8'}" stroke="${INK}" stroke-width="${on?3.5:2}"/>`;L.push([x,y,t,on?'dk':''])});
 L.push([300,305,'elects','sm mute'],[62,230,'elects','sm mute'],[375,70,'appoints','sm mute'],[600,160,'answers to','sm mute'],[530,268,'the states','sm mute']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 8: flaws in the constitution ---------- */
{
const sl=$('#s8'),G=stage(8);
const steps=[
 {lab:'Emergency',ft:'Article 48: emergency powers',h:'Rule by decree',p:'The President could govern by emergency decree and suspend civil liberties. In 1933 Hitler used this power, after the Reichstag fire, to crush the communists.',w:'A door through which democracy could be ended legally.'},
 {lab:'Chancellors',ft:'The President makes and unmakes Chancellors',h:'Chancellors without a majority',p:'The President could dismiss a Chancellor who had the Reichstag’s confidence, and appoint one who did not. In 1933 he appointed Hitler, whose party had no majority.',w:'A few people around the President could decide who governed.'},
 {lab:'Parties',ft:'The Reichstag elected in May 1928 (491 seats)',h:'Many parties',p:'Proportional representation gave seats to many small parties, from the extreme left to the extreme right. No party ever won a majority.',w:'Every government had to be a coalition.'},
 {lab:'Coalitions',ft:'Twenty cabinets in fourteen years',h:'Deadlock',p:'One coalition followed another; none could carry out its programme. Germany had twenty cabinets between 1919 and 1933.',w:'Germans lost what little confidence they had in democracy.'},
 {lab:'Circumstances',ft:'A constitution in hard times',h:'Not only the constitution',p:'The constitution was no worse than most others. It failed above all because of the times: defeat, a hated treaty, inflation and the Depression.',w:'In calmer years its flaws might not have mattered.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=hinden(170,380,1.4)+sheet(360,220,1.2,true)+arr('M420,220H520','#9b2c12',6,'ahr')+book(600,230,.8)+cross(600,230,40,9);L.push([360,320,'Emergency decree','sm'],[600,320,'Civil liberties','sm'],[170,410,'The President','sm'])}
 else if(i===1){s+=hinden(170,380,1.4)+chair(420,320)+chair(520,320)+chair(620,320)+arr('M240,250Q400,160 520,260','#9b2c12',5,'ahr');L.push([520,350,'Chancellors','sm'],[170,410,'The President','sm'])}
 else if(i===2){s+=hemi(360,300,215,[[54,PC.kpd],[153,PC.spd],[25,'#e2b648'],[77,PC.zen],[45,'#d58f3a'],[52,'#b7a98f'],[73,PC.dnvp],[12,PC.nsdap]]);L.push(...keyL([[PC.spd,'Social Democrats 153'],[PC.dnvp,'Nationalists 73'],[PC.zen,'Centre 77'],[PC.kpd,'Communists 54']],332),[360,392,'and more than ten smaller parties','sm mute'])}
 else if(i===3){for(let j=0;j<20;j++){const x=100+(j%10)*58,y=j<10?200:330;s+=chair(x,y,j%2?'#8a6a3a':'#5b4a6b')}L.push([360,90,'20 cabinets, 1919 to 1933','yr'])}
 else{s+=scales(360,380,1,14,'#ebe5d8','#e6a594');L.push([250,330,'The constitution','sm'],[470,360,'Defeat, inflation,<br>the Depression','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 9: the Kapp Putsch ---------- */
{
const sl=$('#s9'),G=stage(9);
const steps=[
 {lab:'Disband',ft:'March 1920: the Freikorps told to disband',h:'Ordered to disband',p:'The Treaty of Versailles limited the army to 100,000 men, so in March 1920 the government ordered the Freikorps to disband. Instead, some of them marched on Berlin.',w:'The government’s own former allies turned against it.'},
 {lab:'13 March',ft:'13 March 1920: Berlin',h:'The Kapp Putsch',p:'Freikorps troops occupied Berlin and declared Wolfgang Kapp, a nationalist politician, Chancellor. The army, many of whose generals sympathised, refused to fire on them.',w:'The army would not defend the republic.'},
 {lab:'Flight',ft:'The government flees',h:'The government flees',p:'The republican cabinet fled from Berlin to Dresden, and then to Stuttgart.',w:'The republic seemed about to fall.'},
 {lab:'Strike',ft:'The general strike',h:'The workers save the republic',p:'The workers of Berlin called a general strike. With no electricity, water or transport, Kapp could not govern, and the putsch collapsed after four days.',w:'It was the workers, not the army, who saved democracy.'},
 {lab:'Murders',ft:'1919 to 1922: political murders',h:'Assassinations',p:'Right-wing assassins murdered politicians who had signed or upheld the peace, among them Matthias Erzberger in 1921 and the Foreign Minister Walther Rathenau in 1922. Judges often let the killers off lightly.',w:'Many Germans began to long for a strong government that would restore order.'}];
chain(sl,steps,i=>{
 if(i===1||i===2){G.map(vDE,EU23({de2:DEC,saar:'url(#hatch)'}),M.bl('b23')+(i===2?go(G.m,['berlin',Q('dresden'),Q('stuttgart')]):''),M.mk('berlin',i===1?'Berlin: Kapp proclaimed':'Berlin','r','cap big')+(i===2?mkN('dresden','Dresden','r')+mkN('stuttgart','Stuttgart','l'):'')+M.lab(vDE,[9.5,52.3],'Germany','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=freikorps(200,380,1.3)+freikorps(280,380,1.3)+freikorps(360,380,1.3)+sheet(560,240,1.2)+cross(560,240,40,9);L.push([280,410,'Freikorps','sm'],[560,330,'Disband!','sm red'])}
 else if(i===3){s+=factory(170,380,1,true)+worker(380,380,1.3)+worker(450,380,1.3,{flip:true})+train(610,360,.6)+cross(610,330,36,8);L.push([410,410,'Berlin on strike','sm'],[610,410,'No transport','sm'])}
 else{s+=suit(250,380,1.3,{mo:true})+suit(450,380,1.3,{mo:true})+cross(250,230,36,8)+cross(450,230,36,8);L.push([250,410,'Erzberger, 1921','sm'],[450,410,'Rathenau, 1922','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 10: inflation and the Ruhr ---------- */
{
const sl=$('#s10'),G=stage(10);
const vR=vE(7.3,51.0,220,170);
const steps=[
 {lab:'Printing',ft:'Paying with printed money',h:'Printing money',p:'The war had nearly bankrupted Germany. To cover its deficits, the government printed more and more money, and the mark lost its value.',w:'Prices began to race ahead of wages.'},
 {lab:'The mark',ft:'Marks to one US dollar (each line on the scale is a thousand times the one below)',h:'From 8.9 to 4.2 trillion',p:'In 1919 a dollar cost 8.9 marks. By November 1923 it cost 4.2 trillion: 4,200,000,000,000 marks.',w:'Money became worthless, and people were paid twice a day.'},
 {lab:'1921',ft:'1921: reparations',h:'Reparations',p:'In August 1921, after paying its first instalment of £50 million, Germany asked to suspend payments until its economy recovered. France bluntly refused.',w:'France was determined to make Germany pay.'},
 {lab:'Jan 1923',ft:'January 1923: the Ruhr occupied',h:'The Ruhr',p:'When Germany fell behind with its payments, the French premier Raymond Poincaré sent French and Belgian troops to occupy the Ruhr, the heart of Germany’s coal and iron industry.',w:'Germans were outraged by the foreign invasion.'},
 {lab:'Resistance',ft:'Passive resistance',h:'Passive resistance',p:'The Ruhr’s workers went on strike rather than work for the French. The strike defeated the French aim, but the government printed money to support the strikers, and inflation galloped.',w:'German industry was ruined.'},
 {lab:'Savings',ft:'Savings wiped out',h:'The middle class ruined',p:'Wages could not keep up with prices, and the middle classes lost their savings, bonds and pensions. Many turned against the republic and towards the right.',w:'People looked for a government that would protect them.'}];
chain(sl,steps,i=>{
 if(i===3){G.map(vR,EU23({de2:DEC,fr2:ALLC,be:ALLC,saar:'url(#hatch)'})+clipTo('de2',zone(RUHR,'#c0503c')),M.bl('b23')+go(G.m,[[5.6,50.4],[6.6,51.25]])+go(G.m,[[4.8,50.9],[6.7,51.45]]),
  mkN('essen2','','r')+mkN('dortmund','Dortmund','r')+mkN('dusseldorf','Düsseldorf','l')+M.lab(vR,[7.25,51.85],'The Ruhr','tag')+M.lab(vR,[4.7,50.3],'Belgium','tag sm')+M.mk('cologne','Cologne','r'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=press(230,340,1.2)+note(470,200,1)+note(510,250,1)+note(550,300,1)+arr('M310,270H400','#9b2c12',5,'ahr');L.push([230,380,'The government prints','sm'],[510,370,'More and more notes','sm'])}
 else if(i===1){const lg=v=>Math.log10(v);const b=(x,v,t,c)=>{const h=lg(v)*21+12;s+=`<rect x="${x}" y="${370-h}" width="150" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+75,398,t,'sm'])};
  [[0,'1'],[3,'1,000'],[6,'1 million'],[9,'1 billion'],[12,'1 trillion']].forEach(([k,t])=>{const y=370-(k*21+12);s+=`<path d="M165,${y}H640" stroke="#b9ae98" stroke-width="1.5" stroke-dasharray="5 5"/>`;L.push([158,y,t,'sm l2 mute'])});
  b(200,8.9,'1919','#8a8f96');b(450,4.2e12,'November 1923','#c0503c');L.push([275,330,'8.9 marks','yr'],[525,70,'4.2 trillion marks','yr red'])}
 else if(i===2){s+=coins(200,330,5)+arr('M260,250H420','#2f4f93',5)+man(560,380,1.3,{coat:'#5b6a8a',hat:'kepi',flip:true}); L.push([200,380,'£50 million paid','sm'],[560,410,'France: no delay','sm red'])}
 else if(i===4){s+=factory(190,380,1,true)+worker(390,380,1.3,{arms:'one'})+worker(460,380,1.3)+press(610,380,.8);L.push([190,410,'Mines and mills idle','sm'],[610,410,'More printing','sm'])}
 else{s+=barrow(260,360,1.4)+suit(520,380,1.3,{hat:'top',arms:'up'});L.push([260,410,'Worthless money','sm'],[520,410,'Savings gone','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 11: Hitler to 1921 ---------- */
{
const sl=$('#s11'),G=stage(11);
const vB=vE(13.3,48.6,330,240);
const steps=[
 {lab:'1889',ft:'1889: Braunau am Inn',h:'An Austrian',p:'Adolf Hitler was born in 1889 at Braunau am Inn, an Austrian town on the border with Germany, the son of a customs official.',w:'He grew up a German nationalist in the Austrian Empire.'},
 {lab:'1907',ft:'1907 to 1913: Vienna',h:'Vienna',p:'In 1907 Hitler moved to Vienna, hoping to become an artist, but the Academy of Fine Arts rejected him twice. He lived poorly, and took in the pan-German nationalism and the hatred of Jews that ran through the city’s politics.',w:'His hatred of Jews, democracy and Marxism took shape here.'},
 {lab:'1914',ft:'1914 to 1918: a soldier',h:'A corporal at the front',p:'Hitler moved to Munich in 1913. In 1914 he volunteered for the Bavarian army and served as a messenger on the Western Front, where he won the Iron Cross. In October 1918 he was temporarily blinded by gas.',w:'The war gave his life a purpose, and taught him discipline and ruthlessness.'},
 {lab:'Nov 1918',ft:'November 1918: the news of defeat',h:'‘Stabbed in the back’',p:'In hospital, Hitler learned of the revolution and the armistice. He came to believe that the army, ‘undefeated in the field’, had been stabbed in the back by the civilians at home.',w:'He decided to go into politics.'},
 {lab:'1919',ft:'1919 to 1921: Munich',h:'The Nazi party',p:'In 1919 Hitler joined the small German Workers’ Party in Munich. In 1920 it was renamed the National Socialist German Workers’ Party, the Nazi party, and its programme demanded the union of all Germans, the end of the Treaty of Versailles and citizenship for Germans of ‘German blood’ only.',w:'In 1921 Hitler became its leader.'},
 {lab:'1921',ft:'1921: the SA',h:'A private army',p:'The party set up the SA, the storm detachment, to protect Nazi speakers at rallies and to break up the meetings of socialists and communists.',w:'Violence was part of Nazism from the start.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vB,E14({ah:'#e3dccb',de:DEC}),M.bl('b14'),mkN('braunau','Braunau am Inn','t','big')+mkN('munich','Munich','l')+M.mk('vienna','Vienna','r','cap')+M.lab(vB,[11.0,49.4],'Germany','tag')+M.lab(vB,[15.2,47.6],'Austria-Hungary','tag'));return}
 if(i===1){G.map(vB,E14({ah:'#e3dccb',de:DEC}),M.bl('b14'),M.mk('vienna','Vienna','r','cap big')+mkN('braunau','Braunau','l')+M.lab(vB,[11.0,49.4],'Germany','tag')+M.lab(vB,[15.2,47.6],'Austria-Hungary','tag'));return}
 if(i===4){G.map(vB,EU23({de2:DEC,at:'#e3dccb',saar:'url(#hatch)'}),M.bl('b23'),mkN('munich','Munich','r','cap big')+M.lab(vB,[11.0,49.4],'Germany','tag')+M.lab(vB,[15.0,47.5],'Austria','tag'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=fritz(300,380,1.6)+`<path d="M285,300h14v14h-14z" fill="#1d1d22" stroke="#e8e2d0" stroke-width="2"/>`+boom(520,220,40);L.push([300,410,'Corporal Hitler','sm'],[520,300,'Gassed, 1918','sm'])}
 else if(i===3){s+=`<rect x="160" y="300" width="300" height="40" rx="6" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/><path d="M170,340V380M450,340V380" stroke="${INK}" stroke-width="5"/>`+news(560,250,1);L.push([310,380,'In hospital','sm'],[560,340,'Armistice!','sm red'])}
 else{s+=march(160,560,380,(x,y,k)=>brownshirt(x,y,k),1.0);L.push([360,410,'The SA, the ‘Brownshirts’','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 12: the Beer Hall Putsch ---------- */
{
const sl=$('#s12'),G=stage(12);
const vM=vE(11.3,48.1,110,80);
const steps=[
 {lab:'1923',ft:'Autumn 1923: Germany in crisis',h:'A chance',p:'In the autumn of 1923, with the Ruhr occupied and money worthless, Hitler believed the republic was ready to fall. He planned to seize power in Bavaria, then march on Berlin, as Mussolini had marched on Rome.',w:'He meant to copy the March on Rome.'},
 {lab:'8 Nov',ft:'8 November: the beer hall',h:'In a beer hall',p:'On the evening of 8 November Hitler burst into a meeting of Bavaria’s leaders in a Munich beer hall with armed storm troopers, fired a shot into the ceiling and proclaimed a ‘national revolution’. Ludendorff, the wartime general, backed him.',w:'The Bavarian leaders pretended to agree, then slipped away.'},
 {lab:'9 Nov',ft:'9 November: the march',h:'Shots in the street',p:'Next day Hitler and Ludendorff led some 2,000 Nazis into the centre of Munich. The police opened fire; sixteen Nazis and four policemen were killed. Hitler fled, and was arrested two days later.',w:'The putsch had failed.'},
 {lab:'1924',ft:'1924: the trial',h:'A trial as a stage',p:'At his trial for treason Hitler made long speeches that newspapers reported all over Germany. He was sentenced to five years in prison; Ludendorff was acquitted.',w:'The trial made Hitler a national figure.'},
 {lab:'Landsberg',ft:'1924: Landsberg prison',h:'Mein Kampf',p:'In Landsberg prison, west of Munich, Hitler dictated Mein Kampf. He was released after nine months, in December 1924, and decided to win power through elections instead of force.',w:'He would destroy democracy by its own rules.'},
 {lab:'Ideas',ft:'Mein Kampf: race and ‘living space’',h:'His ideas',p:'Mein Kampf set out Hitler’s world view: a false theory of a struggle between races, with the ‘Aryans’ as superior and the Jews as the enemy, and the conquest of ‘living space’ in the East at the expense of the Slavs and communist Russia.',w:'A programme for persecution and war, published in 1925 for all to read.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vM,EU23({de2:DEC,at:'#e3dccb'}),go(G.m,[Q('munich'),Q('landsberg')]),mkN('munich','Munich','r','cap big')+mkN('landsberg','Landsberg prison','l','big')+M.lab(vM,[11.6,47.65],'Bavaria','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=barrow(200,360,1.1)+hitler(400,380,1.4,{arms:'one'})+arr('M470,250H620','#9b2c12',6,'ahr');L.push([200,410,'Money worthless','sm'],[545,225,'To Berlin?','sm red'])}
 else if(i===1){s+=`<rect x="60" y="80" width="600" height="300" rx="12" fill="#d9c49a" stroke="${INK}" stroke-width="3"/>`+desk(220,330,200)+desk(500,330,200)+hitler(360,380,1.3,{arms:'up'})+brownshirt(250,380,1.1,{rifle:true})+brownshirt(470,380,1.1,{rifle:true,flip:true})+hinden(600,380,1.1,{hat:'pick',mo:'#e8e2d0'});L.push([360,110,'Munich, a beer hall','sm'],[600,410,'Ludendorff','sm'])}
 else if(i===2){s+=march(120,380,380,(x,y,k)=>brownshirt(x,y,k),.85)+man(560,380,1.2,{coat:'#2f5a3a',hat:'cap',hatc:'#2f5a3a',rifle:true,flip:true})+man(630,380,1.2,{coat:'#2f5a3a',hat:'cap',hatc:'#2f5a3a',rifle:true,flip:true});L.push([250,410,'The Nazis','sm'],[595,410,'The police','sm'])}
 else if(i===3){s+=desk(360,300,360)+man(360,290,1.1,{coat:'#1d1d22',robe:true})+hitler(200,390,1.3,{arms:'one'})+news(560,300,1);L.push([360,140,'The judges','sm'],[200,412,'Hitler speaks','sm'],[560,390,'In every newspaper','sm'])}
 else{s+=book(200,230,1.1,'#5b4a3a')+arr('M310,200Q420,140 560,190','#9b2c12',6,'ahr')+arr('M310,270Q420,320 560,300','#9b2c12',6,'ahr');L.push([200,320,'Mein Kampf','sm'],[590,170,'Race hatred','sm red'],[590,320,'Conquest in the East','sm red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 13: Stresemann ---------- */
{
const sl=$('#s13'),G=stage(13);
const steps=[
 {lab:'1923',ft:'1923: Chancellor for a hundred days',h:'Fulfilment',p:'Gustav Stresemann was Chancellor from August to November 1923 and Foreign Minister until 1929. He believed Germany must fulfil its treaty obligations to win back trust: he called off passive resistance in the Ruhr and resumed reparations.',w:'His aim was to restore Germany as a leading nation.'},
 {lab:'Nov 1923',ft:'November 1923: a new currency',h:'The Rentenmark',p:'A new currency, the Rentenmark, backed by a mortgage on German land, replaced the worthless mark: one Rentenmark for a trillion old marks.',w:'Inflation stopped, and confidence slowly returned.'},
 {lab:'1924',ft:'1924: the Dawes Plan',h:'A circle of money',p:'Under the Dawes Plan, reparations were spread out, and Germany received large loans, above all from the United States. It used them to pay reparations to Britain and France, who repaid their war debts to America.',w:'The whole recovery depended on American money.'},
 {lab:'Boom',ft:'1924 to 1929: recovery',h:'Prosperity',p:'High interest rates and cheap labour drew foreign investment. Production of iron, steel, coal and chemicals passed its pre-war level, and Germany paid its reparations.',w:'Unemployment fell and wages rose.'},
 {lab:'Abroad',ft:'1925 to 1926: successes abroad',h:'Respect again',p:'At Locarno in 1925 Germany accepted its western borders, and in 1926 it joined the League of Nations. Stresemann shared the Nobel Peace Prize with the French Foreign Minister, Aristide Briand.',w:'Germany was a great power again, by peaceful means.'},
 {lab:'Culture',ft:'A golden age of culture',h:'Weimar culture',p:'The 1920s were a golden age of German culture: of the Bauhaus school of design, of cinema, theatre and music, and of science.',w:'Berlin became one of the liveliest cities in Europe.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=suit(220,380,1.5)+factory(480,380,1)+tick(480,190,2);L.push([220,410,'Stresemann','sm'],[480,410,'Back to work in the Ruhr','sm'])}
 else if(i===1){s+=note(200,220,1.4,'#c9b38a')+note(520,220,1.4,'#b8c9a6');L.push([200,300,'1 Rentenmark','sm'],[520,300,'1,000,000,000,000 old marks','sm'],[360,220,'=','big'])}
 else if(i===2){const P=[[360,90,'United States'],[590,300,'Britain, France'],[130,300,'Germany']];P.forEach(([x,y,t])=>{s+=`<circle cx="${x}" cy="${y}" r="66" fill="#ebe5d8" stroke="${INK}" stroke-width="3"/>`;L.push([x,y,t,'sm'])});
  s+=arr('M310,130L170,250','#2e7d5b',5,'ahg')+arr('M180,320H540','#9b2c12',5,'ahr')+arr('M560,250L410,130','#2f4f93',5);L.push([200,175,'Loans','sm'],[360,345,'Reparations','sm'],[530,175,'War debts','sm'])}
 else if(i===3){const b=(x,v,t)=>{const h=v*2.4;s+=`<rect x="${x}" y="${370-h}" width="120" height="${h}" fill="#8a8f96" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+60,398,t,'sm'])};b(110,100,'1913');b(270,40,'1919');b(430,110,'1929');s+=factory(630,380,.7);L.push([360,90,'Industrial production','yr'])}
 else if(i===4){s+=table(360,230,90,['#584a5e','#e9dccb','#e9dccb','#e9dccb','#e9dccb']);L.push([360,230,'Locarno','dk'],[360,380,'1926: Germany joins the League','sm'])}
 else{s+=`<rect x="130" y="150" width="200" height="140" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><rect x="150" y="170" width="70" height="70" fill="#c4271c"/><circle cx="280" cy="250" r="26" fill="#2f4f93"/><path d="M230,190H310" stroke="#e2b648" stroke-width="16"/>`+`<rect x="420" y="160" width="180" height="120" fill="#2a2620" stroke="${INK}" stroke-width="3"/><rect x="436" y="176" width="148" height="88" fill="#d8cfb8"/>`+man(510,262,.6,{coat:'#3a3a40',hat:'top'});L.push([230,320,'Bauhaus design','sm'],[510,320,'Cinema','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 14: the Depression ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'Volcano',ft:'‘Dancing on a volcano’',h:'Borrowed prosperity',p:'Germany’s recovery rested on short-term foreign loans. Stresemann himself said that Germany was ‘dancing on a volcano’.',w:'If the loans stopped, everything would collapse.'},
 {lab:'Oct 1929',ft:'October 1929',h:'Two blows',p:'Stresemann, the politician best able to handle a crisis, died on 3 October 1929. Later that month the Wall Street Crash in New York began the Great Depression.',w:'Germany lost its best statesman just as the storm broke.'},
 {lab:'Loans',ft:'The loans are called in',h:'The money stops',p:'American banks stopped lending and demanded the repayment of their short-term loans to Germany. Demand fell, exports collapsed and factories closed.',w:'The crisis hit Germany harder than almost any other country.'},
 {lab:'Jobless',ft:'Unemployed in Germany, yearly average, in millions',h:'Mass unemployment',p:'Unemployment rose year after year, and by 1932 an average of more than five million Germans were out of work.',w:'Every family felt the crisis.'},
 {lab:'Brüning',ft:'1930 to 1932: Chancellor Brüning',h:'Cuts and decrees',p:'Chancellor Heinrich Brüning cut the salaries and pensions of officials, raised tariffs, bought shares in failing firms and stopped reparations. Without a majority, he governed by the President’s emergency decrees.',w:'Things only got worse, and parliament was already being bypassed.'},
 {lab:'Despair',ft:'From despair to extremes',h:'The Nazi chance',p:'The weak republic could not cope. Desperate voters turned to the extremes: the Communists, and above all the Nazis.',w:'The Depression was the indispensable condition for the Nazis’ rise.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=`<path d="M160,400L300,180H420L560,400Z" fill="#8a6a4a" stroke="${INK}" stroke-width="3"/><path d="M300,180Q360,120 420,180" fill="#e8732a"/>`+man(330,180,.7,{arms:'up'})+man(390,180,.7,{arms:'up',flip:true});L.push([360,410,'Built on short-term loans','sm'])}
 else if(i===1){s+=suit(220,380,1.4)+cross(220,170,30,7)+news(480,280,1.3);L.push([220,410,'Stresemann dies, 3 October','sm'],[480,380,'Wall Street Crash','sm red'])}
 else if(i===2){s+=coins(160,330,6)+arr('M230,280H420','#9b2c12',6,'ahr')+factory(560,380,1.1,true);L.push([160,380,'Loans called in','sm'],[560,410,'Factories close','sm'])}
 else if(i===3){[[1928,1.4],[1929,1.9],[1930,3.1],[1931,4.5],[1932,5.6]].forEach(([t,v],j)=>{const x=110+j*110,h=v*48;s+=`<rect x="${x}" y="${370-h}" width="80" height="${h}" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+40,398,''+t,'sm'],[x+40,355-h,'about '+v,'sm'])})}
 else if(i===4){s+=suit(220,380,1.4,{specs:true})+sheet(420,230,1.1,true)+hinden(600,380,1.2);L.push([220,410,'Brüning','sm'],[420,320,'Emergency decrees','sm'],[600,410,'Hindenburg','sm'])}
 else{s+=march(120,400,380,(x,y,k)=>man(x,y,k,{coat:'#6b6b6b'}),.95)+arr('M450,300L560,240','#9b2c12',6,'ahr')+brownshirt(620,380,1.2,{flip:true});L.push([260,410,'The unemployed','sm'],[620,410,'The Nazis','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 15: the Nazi alternative ---------- */
{
const sl=$('#s15'),G=stage(15);
const steps=[
 {lab:'Promises',ft:'What the Nazis promised',h:'Work, bread, honour',p:'To a desperate people the Nazis promised jobs, a currency worth something, safety and the honour of the nation.',w:'Hitler seemed to understand what Germans felt.'},
 {lab:'Blame',ft:'Whom the Nazis blamed',h:'Scapegoats',p:'The Nazis blamed Germany’s troubles on the ‘November criminals’ who had signed the armistice, and on the Jews and the Bolsheviks, whom they called conspirators against Germany.',w:'Hatred was a central part of their message.'},
 {lab:'Versailles',ft:'A Third Reich for all Germans',h:'Tear up the treaty',p:'They promised to overthrow the Treaty of Versailles and to unite all Germans, in Germany, Austria, Czechoslovakia and Poland, in a Third Reich.',w:'National pride was to be restored.'},
 {lab:'Money',ft:'Money from the rich',h:'Against communism',p:'Industrialists and landowners, afraid of a Bolshevik revolution, liked Nazi hostility to communism, and gave the party money.',w:'The funds paid for the campaigns and the rallies.'},
 {lab:'SA',ft:'The SA',h:'A uniform and a wage',p:'For young men without work, the SA, the Brownshirts, offered a uniform, a small wage and a sense of belonging.',w:'By 1932 the SA had hundreds of thousands of members.'},
 {lab:'Propaganda',ft:'Propaganda and the speaker',h:'Feelings, not facts',p:'The Nazis believed that the masses are moved by feelings, not by facts, and used propaganda to stir them. Hitler’s furious speeches held crowds spellbound; in 1932 he flew from city to city to speak.',w:'Modern methods for an age of mass votes and a popular press.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){[[130,'Work'],[290,'Bread'],[450,'Order'],[600,'Honour']].forEach(([x,t])=>{s+=`<circle cx="${x}" cy="200" r="62" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`;L.push([x,200,t,'yr'])});s+=hitler(360,400,.9,{arms:'one'})}
 else if(i===1){s+=hitler(170,380,1.4,{arms:'fwd'})+arr('M260,250H420','#9b2c12',6,'ahr');L.push([540,180,'‘November criminals’','sm'],[540,240,'Jews','sm'],[540,300,'Bolsheviks','sm'],[360,410,'Blamed for Germany’s troubles','sm red'])}
 else if(i===2){s+=sheet(200,230,1.3)+cross(200,230,50,10)+arr('M300,230H430','#9b2c12',6,'ahr');L.push([200,330,'Versailles','sm'],[540,230,'A Third Reich<br>of all Germans','yr'])}
 else if(i===3){s+=suit(200,380,1.3,{hat:'top'})+suit(290,380,1.3,{hat:'top',coat:'#4a4a5a'})+coins(430,340,6)+arr('M480,300H560','#9b2c12',5,'ahr')+hitler(620,380,1.2);L.push([245,410,'Industrialists, landowners','sm'])}
 else if(i===4){s+=man(200,380,1.3,{coat:'#6b6b6b'})+arr('M260,300H380','#9b2c12',5,'ahr')+brownshirt(460,380,1.3)+brownshirt(540,380,1.3);L.push([200,410,'Unemployed','sm'],[500,410,'In the SA','sm'])}
 else{s+=plane2(200,120,1)+mic(360,380,1)+hitler(360,300,1)+march(150,600,400,(x,y,k)=>man(x,y,k,{coat:['#5b6a8a','#6b5a4a','#5a6b4a'][Math.round(x)%3]}),.5);L.push([200,170,'Flying from city to city','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 16: the Nazi vote ---------- */
{
const sl=$('#s16'),G=stage(16);
const EL={1928:[[54,PC.kpd],[153,PC.spd],[77,PC.zen],[122,PC.oth],[73,PC.dnvp],[12,PC.nsdap]],1930:[[77,PC.kpd],[143,PC.spd],[87,PC.zen],[122,PC.oth],[41,PC.dnvp],[107,PC.nsdap]],1932:[[89,PC.kpd],[133,PC.spd],[97,PC.zen],[22,PC.oth],[37,PC.dnvp],[230,PC.nsdap]]};
const steps=[
 {lab:'1928',ft:'The Reichstag elected in May 1928 (491 seats)',h:'A fringe party',p:'In 1928, in the good years, the Nazis won only 2.6 per cent of the votes and 12 seats.',w:'Few Germans took them seriously.',y:1928,n:'12 seats, 2.6%'},
 {lab:'1930',ft:'The Reichstag elected in September 1930 (577 seats)',h:'The breakthrough',p:'In 1930, with the Depression biting, the Nazis won 18 per cent of the votes and 107 seats, and became the second largest party.',w:'Hitler promised Germany’s greatness and an end to its economic woes.',y:1930,n:'107 seats, 18%'},
 {lab:'Who?',ft:'Who voted Nazi',h:'A party of every class',p:'The Nazis drew followers from every class and group: industrialists and landowners frightened by communism, war veterans, romantic nationalists, intellectuals, the unemployed and young people voting for the first time.',w:'This made Nazism a truly national party, unique in the Germany of the time.'},
 {lab:'July 1932',ft:'The Reichstag elected in July 1932 (608 seats)',h:'The largest party',p:'In July 1932 the Nazis won 37.3 per cent of the votes and 230 seats: the largest party, but still short of a majority of the 608.',w:'No government could rule without the Nazis, or with them.',y:1932,n:'230 seats, 37.3%'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];const st=steps[i];
 if(st.y){s+=hemi(360,330,230,EL[st.y]);L.push([360,58,st.n,'yr'],...keyL([[PC.nsdap,'Nazis'],[PC.kpd,'Communists'],[PC.spd,'Social Democrats'],[PC.dnvp,'Nationalists']],362))}
 else{s+=suit(110,380,1,{hat:'top'})+peasant(200,380,1,{hat:'top',coat:'#6b5a3a'})+fritz(290,380,1)+suit(380,380,1,{specs:true})+man(470,380,1,{coat:'#6b6b6b'})+man(560,380,.9,{coat:'#5a6b4a'})+woman(640,380,.95);L.push([360,410,'Rich and poor, old and young, town and country','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 17: Hitler made Chancellor ---------- */
{
const sl=$('#s17'),G=stage(17);
const steps=[
 {lab:'1932',ft:'1932: Chancellors without a majority',h:'Crisis again',p:'No Chancellor could keep a majority in the Reichstag. Brüning was dismissed in May 1932; Franz von Papen and then General Kurt von Schleicher followed. In November 1932 the Nazi vote fell, but they stayed the largest party.',w:'Government by decree had become normal.'},
 {lab:'The clique',ft:'A few men around the President',h:'A deal behind closed doors',p:'A small group of right-wing politicians, among them von Papen, backed by industrialists and landowners, persuaded the aged President Hindenburg to appoint Hitler.',w:'The voters did not make Hitler Chancellor; a few men did.'},
 {lab:'Why 1, 2',ft:'Why they did it: fear and control',h:'To tame him',p:'They feared a Nazi putsch, which would end their hopes of bringing back the monarchy, and believed Hitler could be controlled better inside the government than outside it.',w:'They thought they were using him.'},
 {lab:'Why 3, 4',ft:'Why they did it: a majority and a weapon',h:'A useful tool',p:'They thought only Hitler could build a coalition with a majority, and saw him as a tool to fight communism, destroy the trade unions and rebuild the arms industry.',w:'Their own aims matched his.'},
 {lab:'30 Jan',ft:'30 January 1933: Hitler’s first cabinet (11 ministers)',h:'Chancellor Hitler',p:'On 30 January 1933 Hitler became Chancellor of a coalition of the Nazis and the Nationalist Party. Only three of the eleven ministers were Nazis; von Papen was Vice-Chancellor.',w:'Papen boasted they had hired Hitler. Within months Hitler held all the power.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){[['Brüning','to May'],['Papen','June to Nov'],['Schleicher','Dec to Jan'],['Hitler','30 Jan 1933']].forEach(([n,d],j)=>{const x=130+j*155;s+=(j===3?hitler(x,330,1.1):suit(x,330,1.1,{specs:j===0}));L.push([x,355,n,'sm'],[x,378,d,'sm mute'])});s+=arr('M90,110H640','#9b2c12',5,'ahr');L.push([360,85,'1932 → 1933','yr red'])}
 else if(i===1){s+=hinden(210,380,1.5)+suit(420,380,1.2,{hat:'top'})+suit(500,380,1.2)+suit(580,380,1.2,{coat:'#4a4a5a'});L.push([210,410,'Hindenburg','sm'],[500,410,'Papen and his allies','sm'])}
 else if(i===2){s+=hitler(260,380,1.3)+`<rect x="160" y="140" width="200" height="270" fill="none" stroke="#2f4f93" stroke-width="5" stroke-dasharray="10 8"/>`+suit(500,380,1.2)+suit(580,380,1.2,{hat:'top'});L.push([260,120,'‘Boxed in’ by the cabinet','sm'],[540,410,'The conservatives','sm'])}
 else if(i===3){s+=hitler(200,380,1.3)+arr('M260,250H380','#9b2c12',5,'ahr');L.push([520,180,'Against communism','sm'],[520,240,'Against the unions','sm'],[520,300,'For rearmament','sm'])}
 else{const cs=Array.from({length:11},(_,j)=>j<3?PC.nsdap:'#d8cfb8');s+=table(360,215,95,cs);L.push(...keyL([[PC.nsdap,'Nazis 3'],['#d8cfb8','Others 8']],395))}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 18: the Reichstag fire and the Enabling Act ---------- */
{
const sl=$('#s18'),G=stage(18);
const steps=[
 {lab:'27 Feb',ft:'27 February 1933: the Reichstag burns',h:'The fire',p:'The Reichstag building was set on fire, and a young Dutch communist was arrested in the building. Hitler proclaimed that it was the start of a communist uprising.',w:'The fire gave Hitler the excuse he wanted.'},
 {lab:'28 Feb',ft:'28 February 1933: the Reichstag Fire Decree',h:'Freedoms suspended',p:'Hindenburg signed an emergency decree suspending civil rights and the freedom of the press. Thousands of Communists and Social Democrats were arrested.',w:'The emergency powers of the constitution were turned against democracy.'},
 {lab:'5 March',ft:'The Reichstag elected on 5 March 1933 (647 seats)',h:'Still no majority',p:'Even after a brutal campaign of violence and intimidation, the Nazis won only 44 per cent of the votes and 288 seats, 36 short of a majority.',w:'With the Nationalists they had a majority, but not the two-thirds needed to change the constitution.'},
 {lab:'23 March',ft:'23 March 1933: the vote',h:'Deputies surrounded',p:'The Communist deputies were arrested or kept out. The Centre Party was won over by promises and threats, and storm troopers surrounded the other deputies inside the hall.',w:'Parliament voted under intimidation.'},
 {lab:'444 to 94',ft:'The vote on the Enabling Act',h:'The Enabling Act',p:'The Enabling Act passed by 444 votes to 94; only the Social Democrats voted against. It let the Chancellor make laws without the Reichstag for four years.',w:'It became the legal foundation of the Nazi dictatorship.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=reichstag(360,380,1.3)+flame(360,170,1.1)+flame(300,190,.7)+flame(430,190,.8);L.push([360,410,'The Reichstag, Berlin','sm'])}
 else if(i===1){s+=hinden(170,380,1.3)+sheet(360,230,1.1,true)+arr('M420,230H500','#9b2c12',6,'ahr')+worker(560,380,1.1,{arms:'up'})+brownshirt(630,380,1.1,{flip:true});L.push([360,320,'Emergency decree','sm'],[595,410,'Arrests','sm'])}
 else if(i===2){s+=hemi(360,330,230,[[81,PC.kpd],[120,PC.spd],[92,PC.zen],[14,PC.oth],[52,PC.dnvp],[288,PC.nsdap]]);L.push([360,58,'288 seats, 44%','yr'],...keyL([[PC.nsdap,'Nazis 288'],[PC.dnvp,'Nationalists 52'],[PC.spd,'Social Democrats 120'],[PC.kpd,'Communists 81']],362))}
 else if(i===3){s+=`<rect x="160" y="110" width="400" height="210" rx="10" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`+dots(215,180,40,'#5b616b',10,32,9)+march(70,640,400,(x,y,k)=>brownshirt(x,y,k),.55);L.push([360,138,'The deputies','sm'],[360,70,'Storm troopers all round','sm red'])}
 else{s+=hemi(360,318,230,[[94,PC.no],[109,PC.abs],[444,PC.yes]]);L.push(...keyL([[PC.yes,'For 444'],[PC.no,'Against 94'],[PC.abs,'Absent or barred 109']],352))}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 19: bringing everything into line ---------- */
{
const sl=$('#s19'),G=stage(19);
const BXS=[['Trade unions','May 1933'],['Other parties','June–July 1933'],['The states','January 1934'],['The Reichsrat','February 1934'],['Civil service','From April 1933']];
const steps=[
 {lab:'Into line',ft:'Gleichschaltung: forcible co-ordination',h:'Bringing into line',p:'Hitler set out to bring every part of German life, political, economic and cultural, under the control of the party.',w:'Germany was to become a totalitarian state.',k:-1},
 {lab:'Unions',ft:'May 1933: the trade unions',h:'No unions, no strikes',p:'Strikes were banned, the trade unions abolished, their funds seized and their leaders arrested. The German Labour Front, for workers and employers together, took their place.',w:'Workers lost their own organisations.',k:0},
 {lab:'Parties',ft:'June and July 1933: one party',h:'A one-party state',p:'In June 1933 the Social Democratic Party was banned. The other parties dissolved themselves rather than face arrest and the concentration camps. The Nazis became the only legal party.',w:'There was no longer any legal opposition.',k:1},
 {lab:'States',ft:'1934: the states',h:'The states abolished in all but name',p:'In 1934 the parliaments of the states lost their powers, and commissioners appointed from Berlin took over. Local elections ended.',w:'Germany was more centralised than ever before.',k:2},
 {lab:'Reichsrat',ft:'February 1934: the Reichsrat',h:'The upper house abolished',p:'The Reichsrat, the upper house in which the states were represented, was abolished in February 1934.',w:'The federal structure of Germany was gone.',k:3},
 {lab:'Officials',ft:'The civil service purged',h:'Purged',p:'Jews and opponents, such as Communists, were driven out of the civil service, which was to be ‘national’ and ‘professional’.',w:'The state itself was made Nazi.',k:4}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];const k=steps[i].k;
 s+=`<rect x="250" y="170" width="220" height="90" rx="12" fill="#584a5e" stroke="${INK}" stroke-width="3"/>`;L.push([360,215,'The Nazi party','dk']);
 BXS.forEach(([t,d],j)=>{const xx=[130,360,590,200,520][j],yy=[80,80,80,360,360][j];
  const on=k===-1||j===k,done=k>j;s+=`<rect x="${xx-95}" y="${yy-30}" width="190" height="60" rx="10" fill="${on?'#e9c58f':done?'#cfc5b0':'#f1ebdd'}" stroke="${INK}" stroke-width="2"/>`;
  L.push([xx,yy-8,t,'sm'+(on||done?'':' mute')],[xx,yy+14,d,'sm mute']);if(on||done)s+=arr(`M${xx},${yy+(yy<200?32:-32)}L${360+(xx-360)*.35},${215+(yy<200?-40:40)}`,'#584a5e',4)});
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 20: the Führer ---------- */
{
const sl=$('#s20'),G=stage(20);
const steps=[
 {lab:'Leader',ft:'The leader state',h:'‘Work towards the Führer’',p:'In the leader state the Führer embodied the will of the whole people. Everyone below him owed absolute obedience and was expected to ‘work towards the Führer’, acting as he would wish.',w:'‘The Führer is always right’, said the slogans.'},
 {lab:'The SA',ft:'1934: the SA against the army',h:'A threat from his own side',p:'The SA, by now millions strong, wanted to swallow up the army, and its leader Ernst Röhm talked of a ‘second revolution’. The generals, whose support Hitler needed, were alarmed.',w:'Hitler had to choose between his storm troopers and the army.'},
 {lab:'30 June',ft:'30 June 1934: the Night of the Long Knives',h:'The purge',p:'On 30 June 1934 the SS arrested and shot Röhm and other SA leaders, along with old enemies of Hitler such as the former Chancellor Schleicher. At least 85 people, perhaps several hundred, were killed.',w:'Murder had become an instrument of government.'},
 {lab:'2 Aug',ft:'2 August 1934: Hindenburg dies',h:'Führer and Reich Chancellor',p:'When Hindenburg died, Hitler merged the offices of President and Chancellor and took command of the armed forces. Every soldier now swore an oath of loyalty to Hitler himself.',w:'He was head of state and head of government at once.'},
 {lab:'19 Aug',ft:'19 August 1934: the plebiscite',h:'The people’s approval',p:'A plebiscite gave the change an air of popular approval: 88 per cent voted yes.',w:'Within a year and a half of taking office, Hitler was dictator.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=pyramid(360,90,420,300,[1,2,3],['#584a5e','#a49aae','#e3dccb'])+hitler(360,170,.6);L.push([360,240,'The party','sm'],[360,340,'The people','sm'],[360,70,'The Führer','yr'])}
 else if(i===1){s+=dots(80,150,30,PC.nsdap,6,26,10)+dots(510,230,1,'#6f7563',1,30,12);L.push([150,110,'The SA: millions','yr'],[510,190,'The army: 100,000','yr'],[150,380,'Each dot: 100,000','sm mute'])}
 else if(i===2){s+=ssman(220,380,1.3,{rifle:true})+ssman(300,380,1.3,{rifle:true})+brownshirt(500,380,1.3,{flip:true,arms:'up'})+cross(500,200,40,9);L.push([260,410,'The SS','sm'],[500,410,'The SA leaders','sm'])}
 else if(i===3){s+=chair(230,230,'#584a5e')+chair(490,230,'#584a5e')+arr('M270,180Q360,120 450,180','#9b2c12',5,'ahr')+hitler(360,400,1);L.push([230,262,'President','sm'],[490,262,'Chancellor','sm'],[360,90,'One man: the Führer','yr'])}
 else{const pie=(cx,cy,r,f,c)=>{const a=f*2*Math.PI-Math.PI/2;return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d8cfb8" stroke="${INK}" stroke-width="2.5"/><path d="M${cx},${cy}L${cx},${cy-r}A${r},${r} 0 ${f>.5?1:0} 1 ${f1(cx+Math.cos(a)*r)},${f1(cy+Math.sin(a)*r)}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`};
  s+=pie(360,220,130,.88,'#584a5e');L.push([360,380,'88% voted yes','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 21: the police state ---------- */
{
const sl=$('#s21'),G=stage(21);
const steps=[
 {lab:'SA',ft:'The SA',h:'The Brownshirts',p:'Besides the regular police, the Nazis had two forces of their own. The SA, the Brownshirts, beat and arrested opponents in the first months of the regime.',w:'Terror on the streets.'},
 {lab:'SS',ft:'The SS',h:'The Blackshirts',p:'The SS, the protection squad in black uniforms under Heinrich Himmler, grew into the most powerful force in the state, in charge of the police and the camps.',w:'Its men were taught to harden their hearts to human suffering.'},
 {lab:'Gestapo',ft:'The Gestapo',h:'The secret police',p:'The Gestapo, the secret state police, watched for any sign of opposition, helped by informers in every street.',w:'People learned to fear what they said, even at home.'},
 {lab:'Enemies',ft:'The ‘enemies of the state’',h:'Who was persecuted',p:'The ‘enemies of the state’ were political opponents, such as Communists and Social Democrats; minorities and dissenters, such as Catholic priests and the Roma (‘Gypsies’); homosexuals and others accused of ‘deviant’ behaviour; and above all the Jews.',w:'No law protected them.'},
 {lab:'Camps',ft:'Concentration camps, 1933 to 1939',h:'The camps',p:'From 1933 concentration camps were opened, beginning with Dachau near Munich. ‘Enemies of the Reich’ were held there without trial; many were worked to death or killed.',w:'By 1939 a network of camps covered Germany and Austria.'}];
chain(sl,steps,i=>{
 if(i===4){const C=[['dachau','Dachau 1933','l'],['sachsenhausen','Sachsenhausen 1936','r'],['buchenwald','Buchenwald 1937','l'],['flossenburg','Flossenbürg 1938','r'],['mauthausen','Mauthausen 1938','r'],['ravensbruck','Ravensbrück 1939','l']];
  G.map(vDE,EU23({de2:NAZC,at:NAZC,saar:NAZC}),M.bl('b23'),C.map(([k,t,a])=>mkN(k,t,a,'camp')).join('')+M.mk('berlin','Berlin','b','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=march(180,540,380,(x,y,k)=>brownshirt(x,y,k),1.2);L.push([360,410,'The SA, in brown','sm'])}
 else if(i===1){s+=march(180,540,380,(x,y,k)=>ssman(x,y,k),1.2);L.push([360,410,'The SS, in black','sm'])}
 else if(i===2){s+=man(250,380,1.4,{coat:'#3a3a40',hat:'top',hatc:'#3a3a40'})+man(470,380,1.2,{coat:'#5b6a8a',flip:true})+man(540,380,1.2,{coat:'#7a5a8a',robe:true,flip:true});L.push([250,410,'Gestapo','sm'],[505,410,'Watched','sm'])}
 else{[['Communists, Social Democrats',130],['Priests and pastors',190],['The Roma',250],['Homosexuals',310],['Above all, the Jews',370]].forEach(([t,y])=>L.push([360,y,t,'yr']))}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 22: racism and persecution ---------- */
{
const sl=$('#s22'),G=stage(22);
const steps=[
 {lab:'Ideas',ft:'A false theory of race',h:'Racial nationalism',p:'At the heart of Nazism was a false theory of race. It held that the Germans were the purest ‘Aryans’, a superior people, and placed the Jews at the bottom, blaming them for Versailles, the Depression and communism.',w:'Modern science shows there is no such thing as an ‘Aryan race’; all people belong to one human species.'},
 {lab:'1933',ft:'1933: ‘breeding’ the nation',h:'Loans and sterilisation',p:'Marriage loans encouraged ‘Aryan’ couples to have many children. The Sterilisation Law forced people with hereditary illnesses or disabilities to be sterilised; about 400,000 were sterilised under it.',w:'The state claimed the power to decide who might have children.'},
 {lab:'1939',ft:'1939: the T4 programme',h:'Murder of the disabled',p:'In 1939 the regime began the ‘euthanasia’ programme known as T4: the murder of disabled Germans, children and adults, in hospitals and gas chambers.',w:'Its methods and staff were later used in the death camps.'},
 {lab:'April 1933',ft:'1933: boycott and dismissal',h:'Driven from their jobs',p:'In April 1933 the Nazis organised a boycott of Jewish shops and businesses, and Jews were banned from government jobs. Thousands of Jewish doctors, teachers, professors, judges and lawyers lost their work.',w:'Persecution began within weeks of Hitler taking power.'},
 {lab:'1935',ft:'1935: the Nuremberg Laws',h:'No longer citizens',p:'The Nuremberg Laws took away the citizenship of German Jews, who could no longer vote or hold public office, and forbade marriage and relationships between Jews and non-Jews.',w:'Jews were made outcasts in their own country.'},
 {lab:'Exile',ft:'Jews in Germany, 1933 and 1939 (each figure: 10,000 people)',h:'Emigration',p:'About half of Germany’s Jews emigrated, to the United States, Britain, Palestine and other countries. Many who stayed had no country willing to take them.',w:'Germany lost many of its scientists, writers and artists, among them Albert Einstein.'},
 {lab:'Nov 1938',ft:'9 and 10 November 1938: Kristallnacht',h:'The night of broken glass',p:'After a German diplomat in Paris was shot by a young Jew, the Nazis organised a pogrom across Germany. Synagogues were burned and Jewish shops and homes wrecked; Jews were murdered, and about 30,000 Jewish men were sent to concentration camps.',w:'Persecution had become open, organised violence.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=card(40,60,300,320,'#f3d6d0')+card(380,60,300,320,'#e3ecd8');L.push([190,95,'The Nazi myth','yr'],[530,95,'The facts','yr'],[190,200,'‘Superior’ and<br>‘inferior’ races','sm'],[530,200,'One human species','sm'],[190,300,'Jews to blame','sm'],[530,300,'A lie used to<br>win and keep power','sm'])}
 else if(i===1){s+=man(170,380,1.2)+woman(240,380,1.15)+coins(320,350,3)+book(530,250,.8)+cross(530,250,40,8);L.push([220,410,'Marriage loans','sm'],[530,340,'Forced sterilisation','sm'])}
 else if(i===2){s+=`<rect x="200" y="130" width="320" height="220" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/>`+[250,330,410,470].map(x=>`<rect x="${x}" y="170" width="40" height="50" fill="#8a8f96" stroke="${INK}" stroke-width="2"/>`).join('');L.push([360,380,'Hospitals became places of murder','sm'])}
 else if(i===3){s+=`<rect x="120" y="140" width="220" height="200" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/><rect x="150" y="230" width="70" height="110" fill="#8a6a4a"/><rect x="240" y="180" width="80" height="70" fill="#cfe3ea" stroke="${INK}" stroke-width="2"/>`+brownshirt(420,380,1.3,{flip:true,arms:'one'})+suit(580,380,1.2,{specs:true});L.push([230,120,'Boycott','sm red'],[580,410,'Dismissed','sm'])}
 else if(i===4){s+=sheet(220,230,1.4,true)+cross(220,230,50,10)+ballot(500,330,1,'#8a8f96')+cross(500,280,40,9);L.push([220,350,'Citizenship','sm'],[500,410,'No vote','sm'])}
 else if(i===5){s+=dots(80,120,50,'#584a5e',10,28,9)+dots(400,120,25,'#584a5e',10,28,9)+dots(400,190,25,'#d8cfb8',10,28,9);L.push([206,90,'1933: about 500,000','yr'],[526,90,'By 1939: about half had left','yr'],...keyL([['#584a5e','Stayed'],['#d8cfb8','Emigrated']],330))}
 else{s+=`<path d="M220,380V200L300,140L380,200V380Z" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/>`+flame(300,200,1.1)+`<rect x="450" y="230" width="180" height="150" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/><path d="M470,260L520,320M560,250L600,330M480,330L540,270" stroke="#8a8f96" stroke-width="3"/>`;L.push([300,410,'Synagogues burned','sm'],[540,410,'Shops wrecked','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 23: the churches ---------- */
{
const sl=$('#s23'),G=stage(23);
const steps=[
 {lab:'July 1933',ft:'July 1933: the Concordat',h:'A treaty with the Pope',p:'Hitler signed a Concordat with Pope Pius XI, promising not to interfere with German Catholics. In return the Catholic Centre Party was ended, and priests had to keep out of politics.',w:'It gave the new regime respectability abroad.'},
 {lab:'Broken',ft:'The Concordat broken',h:'Promises broken',p:'The Sterilisation Law and the closing of the Catholic Youth League soon strained relations. When Catholics protested, church schools and the Catholic press were closed, and many priests, nuns and lay leaders were sent to concentration camps.',w:'The Church was to have no influence the party did not control.'},
 {lab:'1937',ft:'1937: the Pope protests',h:'‘With burning concern’',p:'In 1937 Pope Pius XI condemned the Nazis’ breaches of the Concordat and their racial ideas in a letter that was secretly printed and read from the pulpits of German churches.',w:'The regime answered with more arrests.'},
 {lab:'Reich Church',ft:'The Protestants: a ‘Reich Church’',h:'A Nazi church',p:'Hitler tried to bring the Protestant churches together in a single Reich Church, under a Reich Bishop, that would bend Christian teaching to Nazi ideas.',w:'He thought the Protestants would be easier to win over.'},
 {lab:'Resistance',ft:'The pastors who resisted',h:'The Confessing Church',p:'Many pastors protested against interference in their churches and against the treatment of the Jews, and formed the Confessing Church. Hundreds were arrested; Pastor Martin Niemöller spent the years 1938 to 1945 in concentration camps.',w:'Some Christians resisted; most kept quiet.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=hitler(200,380,1.3)+sheet(360,250,1.1,true)+pope(520,380,1.3);L.push([200,410,'Hitler','sm'],[520,410,'Pius XI','sm'],[360,340,'The Concordat','sm'])}
 else if(i===1){s+=church(220,380,1.1)+cross(220,250,60,10)+fence(400,640,380)+priest(470,360,.9)+man(560,360,.9,{coat:'#2a2a2e',robe:true,hat:'scarf',hatc:'#fbf7ee'});L.push([220,410,'Schools closed','sm'],[520,410,'Clergy to the camps','sm'])}
 else if(i===2){s+=pope(200,380,1.3)+sheet(360,230,1.1)+church(550,380,1.1);L.push([360,330,'1937 letter','sm'],[550,410,'Read from the pulpits','sm'])}
 else if(i===3){s+=church(360,380,1.3)+suit(170,380,1.2)+suit(560,380,1.2,{coat:'#8a6a45'});L.push([360,410,'One Reich Church','sm'])}
 else{s+=priest(220,380,1.3,{beard:false})+fence(380,640,380)+man(510,360,1,{coat:'#5b616b',beard:false});L.push([220,410,'Pastors protest','sm'],[510,410,'Niemöller, 1938 to 1945','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 24: schools and propaganda ---------- */
{
const sl=$('#s24'),G=stage(24);
const steps=[
 {lab:'Schools',ft:'Schools',h:'Indoctrination',p:'Schools were closely watched. Textbooks were rewritten to fit Nazi ideas of politics and race, and history was taught to glorify Germany.',w:'Children were taught what to think.'},
 {lab:'Youth',ft:'The Hitler Youth and the League of German Maidens',h:'Youth organisations',p:'Membership of the Hitler Youth, for boys, and the League of German Maidens, for girls, became compulsory. They drilled the young in Nazi ideas, sport and obedience.',w:'The party reached into every family.'},
 {lab:'Goebbels',ft:'1933: the Ministry of Propaganda',h:'Goebbels’ ministry',p:'The Ministry of Public Enlightenment and Propaganda under Joseph Goebbels controlled the news, books, theatre, films and the arts. Newspapers were censored and radio regulated; films glorifying war and attacking the Jews were encouraged.',w:'Germans heard only what the regime wanted them to hear.'},
 {lab:'May 1933',ft:'10 May 1933: the burning of books',h:'Books burned',p:'Nazi students burned books by Jewish, left-wing and other ‘un-German’ writers in public squares across Germany.',w:'Ideas themselves had become enemies of the state.'},
 {lab:'The leader',ft:'Posters and radio',h:'The cult of the Führer',p:'Propaganda centred on the myth of race and the infallibility of the Führer. Posters of Hitler as the saviour of Germany were everywhere, and cheap radio sets carried his voice into millions of homes.',w:'It aimed to win feelings, not to convince the mind.'},
 {lab:'Nuremberg',ft:'The Nuremberg Rallies',h:'The rallies',p:'Each year huge rallies at Nuremberg, with tens of thousands marching to music and torches, showed the unity of the people and the party.',w:'They displayed a disciplined Germany to the world.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=desk(360,330,320)+book(280,290,.8)+man(470,316,1.2,{arms:'one'})+child(170,380)+child(230,380);L.push([280,200,'Rewritten textbooks','sm'],[470,410,'Teachers watched','sm'])}
 else if(i===1){s+=march(140,580,380,(x,y,k)=>child(x,y,.85,{coat:'#8a6a45'}),.85);L.push([360,410,'The Hitler Youth','sm'])}
 else if(i===2){s+=suit(160,380,1.3)+news(330,260,1)+radio(470,330,1)+`<rect x="540" y="180" width="140" height="110" fill="#2a2620" stroke="${INK}" stroke-width="3"/><rect x="554" y="194" width="112" height="82" fill="#d8cfb8"/>`;L.push([160,410,'Goebbels','sm'],[330,350,'Press','sm'],[470,360,'Radio','sm'],[610,320,'Film','sm'])}
 else if(i===3){s+=book(240,330,.7)+book(330,345,.7)+flame(290,300,1.4)+man(520,380,1.2,{coat:'#8a6a45'});L.push([300,410,'Books burned','sm'])}
 else if(i===4){s+=`<rect x="140" y="90" width="200" height="270" fill="#e9dccb" stroke="${INK}" stroke-width="3"/>`+hitler(240,320,1.6)+radio(500,340,1.3);L.push([240,385,'Posters','sm'],[500,385,'The People’s Receiver','sm'])}
 else{s+=march(80,640,380,(x,y,k)=>brownshirt(x,y,k),.45)+march(110,620,300,(x,y,k)=>brownshirt(x,y,k),.38);L.push([360,410,'Nuremberg','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 25: the Nazi economy ---------- */
{
const sl=$('#s25'),G=stage(25);
const steps=[
 {lab:'Control',ft:'A controlled economy',h:'Controls, not socialism',p:'The state controlled food prices and rents, forced firms into cartels, told industry what to produce and banned strikes and lockouts. But there was no nationalisation and no sharing of wealth.',w:'The ‘socialism’ in the party’s name was misleading.'},
 {lab:'Autarky',ft:'Self-sufficiency',h:'Autarky',p:'Imports were discouraged, exports encouraged and raw materials rationed. Chemists made substitutes for rubber, textiles and oil, the last of them from coal.',w:'Germany was to be able to fight a long war without imports.'},
 {lab:'Farmers',ft:'‘Blood and Soil’',h:'The peasants',p:'Farmers were paid subsidies to produce more, so less food had to be imported. Nazi ‘Blood and Soil’ ideas honoured the peasants and the homeland.',w:'Peasants were praised as the heart of the race.'},
 {lab:'Jobs',ft:'Public works',h:'Work for all',p:'Public works employed huge numbers: schools, hospitals, motorways (autobahns), forests, land improvement, and the stadium for the Berlin Olympics of 1936. Jobs taken from sacked Jews went to non-Jews.',w:'‘Work’ itself was praised as good.'},
 {lab:'Arms',ft:'Rearmament',h:'Guns',p:'Rearmament grew much faster than the civilian programmes and created the most jobs. By 1944 military spending took 75 per cent of the national income.',w:'The economy was being prepared for war.'},
 {lab:'Results',ft:'Unemployed in Germany, yearly average, in millions',h:'From unemployment to shortage',p:'Mass unemployment gave way to a shortage of workers by the late 1930s.',w:'For many Germans, a job mattered more than lost freedoms.'},
 {lab:'Private',ft:'Private firms',h:'Private ownership',p:'The Nazis kept private ownership wherever possible, and even sold state banks, railway and shipping lines back to private owners, under increasing state control. It raised money, tied business to the state, and fitted Nazi ideas of competition.',w:'Big business did well under Hitler.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=factory(200,380,1)+man(400,380,1.2,{coat:'#584a5e'})+sheet(560,240,1)+arr('M450,250H500','#584a5e',4);L.push([200,410,'Industry','sm'],[400,410,'The state decides','sm'])}
 else if(i===1){s+=barrel(200,380,1.2)+arr('M260,320H340','#2e7d5b',5,'ahg')+factory(460,380,1);L.push([200,410,'Oil from coal','sm'],[460,410,'Made in Germany','sm'])}
 else if(i===2){s+=peasant(240,380,1.4)+wheat(400,380,1.2)+wheat(470,380,1.1);L.push([360,410,'Blood and Soil','sm'])}
 else if(i===3){s+=`<path d="M60,360L300,250H420L660,360Z" fill="#9a9488" stroke="${INK}" stroke-width="3"/><path d="M360,252V360" stroke="#fbf7ee" stroke-width="5" stroke-dasharray="18 14"/>`+worker(150,380,1)+worker(580,380,1);L.push([360,410,'The autobahns','sm'])}
 else if(i===4){s+=tank2(220,360,1.2)+plane2(500,200,1.2)+ship(500,380,.7,'cruiser');L.push([360,410,'Rearmament','sm'])}
 else if(i===5){[[1932,5.6],[1934,2.7],[1936,1.6],[1938,0.4]].forEach(([t,v],j)=>{const x=130+j*130,h=v*48;s+=`<rect x="${x}" y="${370-h}" width="90" height="${h}" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+45,398,''+t,'sm'],[x+45,355-h,'about '+v,'sm'])})}
 else{s+=`<rect x="150" y="160" width="180" height="180" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/>`+train(520,360,.8)+suit(240,380,1,{hat:'top'});L.push([240,150,'Banks','sm'],[520,410,'Railways','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 26: popular? and a comparison ---------- */
{
const sl=$('#s26'),G=stage(26);
const steps=[
 {lab:'Decisive',ft:'Why many Germans backed Hitler',h:'Action, and legality',p:'Hitler’s decisive actions were a contrast to the weak governments of the republic. He kept the appearance of legality: the constitution was never repealed and the Reichstag never abolished.',w:'Many Germans believed the regime was lawful.'},
 {lab:'Jobs',ft:'Work and leisure',h:'Jobs and holidays',p:'Hitler had ended mass unemployment, and the workers were given cheap holidays and entertainment.',w:'For many, life seemed better than in the Depression.'},
 {lab:'Army',ft:'Pride restored',h:'The army reborn',p:'Rearmament and Germany’s new standing abroad delighted many, above all the officers. Hitler seemed to have led Germany out of defeat and depression.',w:'Only small groups, such as Social Democrats and Communists, went on opposing him.'},
 {lab:'Alike',ft:'Fascism and Nazism: alike',h:'Similarities',p:'Both aimed at a totalitarian state built on extreme nationalism, self-sufficiency, militarism and hatred of communism.',w:'Hitler admired and copied Mussolini.'},
 {lab:'Different',ft:'Fascism and Nazism: different',h:'Differences',p:'Nazism was deeper, stronger and far more brutal, above all in its racism. Mussolini ruled under a king, and in Italy the Church and the army were never fully controlled. Life in Italy was less regimented and less frightening: the Pope could criticise Mussolini’s persecution of the Jews.',w:'Hitler alone was the supreme ruler of his state.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=hitler(200,380,1.4,{arms:'one'})+reichstag(500,380,.8)+sheet(500,170,.7);L.push([500,410,'Constitution and Reichstag kept','sm'])}
 else if(i===1){s+=worker(200,380,1.3)+woman(270,380,1.2)+train(500,370,.8);L.push([240,410,'Work','sm'],[500,410,'Cheap holidays','sm'])}
 else if(i===2){s+=march(150,560,380,(x,y,k)=>fritz(x,y,k),1.1);L.push([360,410,'The army reborn','sm'])}
 else{const sim=i===3;s+=card(40,60,300,330,'#e9dccb')+card(380,60,300,330,'#ddd6e2');L.push([190,90,'Fascist Italy','yr'],[530,90,'Nazi Germany','yr']);
  const R=sim?[['Totalitarian','Totalitarian'],['Extreme nationalism','Extreme nationalism'],['Self-sufficiency','Self-sufficiency'],['Militarism','Militarism'],['Anti-communist','Anti-communist']]:[['A king above Mussolini','Hitler supreme'],['Church not controlled','Churches persecuted'],['Army not controlled','Army sworn to Hitler'],['Less regimented','Police terror'],['Racism later, milder','Racism at its core']];
  R.forEach(([a,b],j)=>L.push([190,140+j*52,a,'sm'],[530,140+j*52,b,'sm']))}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 27: Hitler's aims abroad ---------- */
{
const sl=$('#s27'),G=stage(27);
const steps=[
 {lab:'Honour',ft:'Honour and power',h:'A great power again',p:'Hitler wanted Germany to have again the honour, power and importance it had enjoyed before the First World War.',w:'That meant undoing the defeat of 1918.'},
 {lab:'Germans',ft:'Germans outside the Reich in 1933',h:'One Reich for all Germans',p:'His greatest ambition was to unite all Germans in one Reich, absorbing the German-speaking regions of Austria, Czechoslovakia and Poland.',w:'Each of these lands belonged to another state.'},
 {lab:'East',ft:'‘Living space’ in the East',h:'Lebensraum',p:'Hitler wanted ‘living space’ for Germans by conquering Eastern Europe, as far as Russia, to provide food and land for settlers. The Poles, Ukrainians, Czechs, Russians and other Slavs who lived there were, in Nazi eyes, racially inferior, to be driven out, enslaved or killed.',w:'A plan for a war of conquest and extermination.'},
 {lab:'Versailles',ft:'Versailles first',h:'Tear up the treaty, rearm',p:'To reach these goals, the Treaty of Versailles had to be destroyed and Germany rearmed, since such a policy would lead to war.',w:'Each step broke the treaty a little further.'},
 {lab:'Propaganda',ft:'Propaganda abroad',h:'A man of peace?',p:'Nazi propaganda spread anti-Semitism abroad, and presented Hitler as the defender of Europe against Bolshevism and as a man of peace who only wanted to correct the injustices of Versailles.',w:'Until 1939 his foreign policy brought one success after another.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vCE,EU23({de2:NAZC,saar:NAZC})+M.rg('at','#cdb6d8')+clipTo('cz',band(BOHBOX,CZCORE,'#cdb6d8'))+zone(DANZIG,'#cdb6d8')+M.rg('memel','#cdb6d8'),M.bl('b23'),
  M.lab(vCE,[14.6,47.5],'Austria','tag sm')+M.lab(vCE,[13.5,51.0],'Sudetenland','tag sm')+M.mk('danzig','Danzig','r')+M.mk('memel','Memel','r')+M.lab(vCE,[9.0,52.4],'Germany','tag'));return}
 if(i===2){G.map(vEU,EU23({de2:NAZC,saar:NAZC,pl:'#e6c9b8',su:'#e6c9b8',lt2:'#e6c9b8',lv:'#e6c9b8',ee:'#e6c9b8',cs:'#e6c9b8'}),M.bl('b23')+go(G.m,[[14,52],[24,52.5],[34,53.5]])+go(G.m,[[14,50.5],[24,49.5],[34,48.5]]),M.lab(vEU,[30,51],'‘Living space’','tag')+M.lab(vEU,[10,51.6],'Germany','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=hitler(220,380,1.4,{arms:'one'})+globe(500,230,100);L.push([500,370,'A world power again','sm'])}
 else if(i===3){s+=sheet(200,230,1.3)+cross(200,230,50,10)+tank2(500,300,1.1)+plane2(500,170,.9);L.push([200,330,'Versailles','sm'],[500,380,'Rearm','sm'])}
 else{s+=hitler(200,380,1.4)+news(420,260,1)+globe(580,250,70);L.push([360,410,'‘A man of peace’','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 28: the first steps ---------- */
{
const sl=$('#s28'),G=stage(28);
const steps=[
 {lab:'Oct 1933',ft:'October 1933: out of Geneva',h:'Out of the League',p:'In October 1933 Hitler took Germany out of the League of Nations and the World Disarmament Conference.',w:'He was free of the League’s rules.'},
 {lab:'Jan 1934',ft:'January 1934: a pact with Poland',h:'Peace with Poland, for now',p:'Germany and Poland promised not to attack each other for ten years and to settle disputes by talks.',w:'It bought Hitler time to rearm, and made him look peaceful.'},
 {lab:'Jan 1935',ft:'January 1935: the Saar',h:'The Saar votes for Germany',p:'In a plebiscite held under the League, over 90 per cent of the Saar’s voters chose to return to Germany. Hitler declared that he now had no more quarrels with France.',w:'A peaceful, popular victory.'},
 {lab:'Mar 1935',ft:'March 1935: conscription (soldiers in peacetime)',h:'Conscription',p:'Hitler openly broke the disarmament terms of Versailles. He brought back conscription to build an army of 600,000, six times the size allowed, and began to build an air force.',w:'Britain, France and Italy protested, but did nothing.'},
 {lab:'June 1935',ft:'June 1935: the Anglo-German Naval Agreement',h:'Britain agrees',p:'Britain agreed that Germany could build a navy up to 35 per cent of the size of Britain’s, and submarines up to 45 per cent.',w:'Britain itself had accepted that the treaty could be broken.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vDE,EU23({de2:NAZC,saar:'#8a5a2b',fr2:ALLC}),M.bl('b23'),M.lab(vDE,[7.0,49.25],'Saar','tag')+M.mk('berlin','Berlin','r','cap')+M.lab(vDE,[9.5,52.3],'Germany','tag')+M.lab(vDE,[4.6,48.0],'France','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=hall(250,370,1.1)+hitler(510,380,1.3,{flip:true})+arr('M450,300H620','#9b2c12',5,'ahr');L.push([250,405,'Geneva: the League','sm'],[540,270,'Germany walks out','sm red'])}
 else if(i===1){s+=hitler(250,380,1.3,{arms:'fwd'})+man(470,380,1.3,{coat:'#6f7563',hat:'cap',hatc:'#6f7563',flip:true,arms:'fwd'})+sheet(360,200,.9);L.push([250,410,'Germany','sm'],[470,410,'Poland','sm'],[360,280,'Ten years','sm'])}
 else if(i===3){const b=(x,v,t,c)=>{const h=v/600000*260;s+=`<rect x="${x}" y="${370-h}" width="140" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+70,398,t,'sm'],[x+70,355-h,v.toLocaleString('en-GB'),'yr'])};b(150,100000,'Allowed at Versailles','#b9ae98');b(420,600000,'Planned, 1935','#584a5e')}
 else{const b=(x,v,t,c)=>{const h=v*2.6;s+=`<rect x="${x}" y="${370-h}" width="120" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+60,398,t,'sm'],[x+60,355-h,v+'%','yr'])};b(100,100,'Britain','#8fa3b8');b(300,35,'German ships','#584a5e');b(500,45,'German U-boats','#584a5e')}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- the war years: shared views ---------- */
const vPL=vE(20.5,51.8,520,420),vWE=vE(4.2,50.0,500,400),vNO=vE(13,61,640,780),vBB=vE(0.5,51.2,440,340),vEA=vE(33,52.5,1250,900),vBK=vE(21,42.5,560,440);
const S39=S23L.filter(k=>!['pl','de2','at','cs','memel','saar'].includes(k)).concat(['pl39g','pl39s','de39','sk']);
const EU39=(o={})=>ERA(S39)(o);
const AXC=NAZC,OCCC='#c9c0d2',SOVL='#f0c9b8';

/* ---------- slide 29: the Rhineland, Spain and the Axis ---------- */
{
const sl=$('#s29'),G=stage(29);
const vWorld=vW(-20,150,66,4);
const steps=[
 {lab:'Mar 1936',ft:'7 March 1936: the Rhineland',h:'Troops into the Rhineland',p:'German troops marched into the Rhineland, which the Treaty of Versailles had demilitarised for ever. Hitler also broke the Locarno treaties that Germany had signed. France and Britain did nothing.',w:'Germany’s western border was now defended, and Hitler’s gamble had paid off.'},
 {lab:'Plan',ft:'1936: the Four Year Plan',h:'Ready for war in four years',p:'A Four Year Plan, run by Hermann Göring, was to make Germany self-sufficient and its armed forces ready for war by 1940.',w:'The economy was turned towards war.'},
 {lab:'Spain',ft:'1936 to 1939: the Spanish Civil War',h:'A dress rehearsal',p:'Hitler sent aircraft and men to help General Franco. German bombers destroyed the town of Guernica in 1937. Spain was a ‘dress rehearsal’ for German weapons and tactics.',w:'It convinced Hitler that France and Britain lacked the will to fight fascism.'},
 {lab:'Oct 1936',ft:'October 1936: the Rome–Berlin Axis',h:'Friends with Mussolini',p:'Hitler and Mussolini signed a treaty of friendship, the Rome–Berlin Axis. Ethiopia had pulled Italy away from Britain and France, Spain gave the two dictators a common cause, and both loathed Bolshevism.',w:'The two fascist powers stood together.'},
 {lab:'Nov 1936',ft:'November 1936: the Anti-Comintern Pact',h:'Against communism, with Japan',p:'Germany and Japan signed the Anti-Comintern Pact against Russian communism. Hitler admired Japan’s conquest of Manchuria, and later recognised its puppet state, Manchukuo.',w:'Germany now had a partner in Asia.'},
 {lab:'1937',ft:'1937: the Rome–Berlin–Tokyo Axis',h:'Three powers',p:'Italy joined the pact in November 1937, forming the Rome–Berlin–Tokyo Axis. All three had left the League of Nations: Japan and Germany in 1933, Italy in 1937.',w:'A new balance of power in world politics.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vDE,EU23({de2:NAZC,saar:NAZC,fr2:ALLC})+clipTo(['de2','saar'],zone(RHINE,'#8a5a2b')),M.bl('b23')+go(G.m,[[9.6,50.3],[7.6,50.3]])+go(G.m,[[9.4,51.5],[7.4,51.4]]),M.lab(vDE,[7.0,50.9],'Rhineland','tag')+M.mk('berlin','Berlin','r','cap')+M.lab(vDE,[4.6,48.6],'France','tag'));return}
 if(i===2){const v=vE(-3,41.5,480,360);G.map(v,EU23({es:'#e6a594',de2:NAZC,saar:NAZC,it2:ITC,fr2:ALLC}),M.bl('b23'),M.mk('madrid','Madrid','r','cap')+mkN('guernica2','Guernica, 1937','r','war')+M.lab(v,[-4.2,39.4],'Spain','tag'));return}
 if(i===3){G.map(vEU,EU23({de2:NAZC,saar:NAZC,it2:ITC}),M.bl('b23')+ally('berlin','rome','b',.12),M.mk('berlin','Berlin','r','cap')+M.mk('rome','Rome','r','cap')+M.lab(vEU,[9.6,50.4],'Germany','tag')+M.lab(vEU,[11.0,44.2],'Italy','tag'));return}
 if(i>=4){const f=k=>k==='Germany'?NAZC:k==='Japan'?NAZC:(i===5&&k==='Italy')?ITC:'';G.world(vWorld,f,`<path class="ally b" d="M${WM.pt('berlin')}Q${f1((WM.pt('berlin')[0]+WM.pt('tokyo')[0])/2)},${f1(WM.pt('berlin')[1]-160)} ${WM.pt('tokyo')}"/>`+(i===5?`<path class="ally b" d="M${WM.pt('berlin')}L${WM.pt('rome')}"/>`:''),
  WM.mk('berlin','Berlin','l','cap')+WM.mk('tokyo','Tokyo','b','cap')+(i===5?WM.mk('rome','Rome','b','cap'):'')+WM.lab(vWorld,[125,46],'Manchukuo','tag sm'),WM.h('manchukuo','#c9b9d6'));return}
 let s=sheetD(),L=[];
 s+=man(200,380,1.5,{coat:'#8a8f96',legs:'#4d5244'})+factory(420,380,.9)+tank2(580,370,.8);L.push([200,410,'Göring','sm'],[500,410,'Self-sufficient, armed, by 1940','sm'])
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 30: Austria and Munich ---------- */
{
const sl=$('#s30'),G=stage(30);
const SUD=clipTo('cz',band(BOHBOX,CZCORE,'#8a5a2b'));
const steps=[
 {lab:'Targets',ft:'Austria and Czechoslovakia',h:'The next targets',p:'By late 1937 Hitler believed that Germany’s economic problems could only be solved by aggression against Austria and Czechoslovakia. Encouraged by his intervention in Spain and his new friendship with Mussolini, he moved in 1938.',w:'Two neighbours with millions of German speakers.'},
 {lab:'Mar 1938',ft:'12 and 13 March 1938: the Anschluss',h:'Austria annexed',p:'After riots by Austrian Nazis in Vienna and Linz, German troops marched into Austria, claiming to prevent violence, and on 13 March Austria was annexed. A union forbidden at Versailles added six million Germans to the Reich.',w:'Britain and France did nothing, which made Hitler bolder.'},
 {lab:'Surrounded',ft:'Czechoslovakia surrounded',h:'In Germany’s jaws',p:'Czechoslovakia, a new state made by the peace treaties, was now almost surrounded by Germany, which could attack it from the north, the west and the south.',w:'Its strong frontier defences lay in the German-speaking border regions.'},
 {lab:'Sudetenland',ft:'The Sudetenland',h:'Three million Sudeten Germans',p:'About three million Germans lived in the Sudetenland, the border regions of Bohemia and Moravia. Hitler declared it a natural part of the Reich; Czechoslovakia refused to give it up, and war seemed close.',w:'He also hated Czechoslovakia as a democracy and a creation of Versailles.'},
 {lab:'Munich',ft:'29 September 1938: the Munich conference',h:'The Munich Agreement',p:'To avoid war, Britain and France negotiated. At Munich, Hitler, Mussolini, the British Prime Minister Neville Chamberlain and the French Premier Édouard Daladier agreed that Germany should take the Sudetenland. Neither Czechoslovakia nor the Soviet Union, its ally, was invited.',w:'This was appeasement: giving way to a dictator to keep the peace.'},
 {lab:'Oct 1938',ft:'October 1938: the Sudetenland occupied',h:'Occupied',p:'German troops occupied the Sudetenland. The rest of Czechoslovakia was guaranteed by the four powers.',w:'Czechoslovakia lost its defences, and much of its industry.'}];
chain(sl,steps,i=>{
 if(i===4){let s=sheetD(),L=[];s+=table(360,210,90,['#584a5e',ITC,'#8fa3b8','#a7c4a0']);s+=hitler(100,395,.9)+man(235,395,.9,{coat:'#1d1d22'})+suit(485,395,.9,{mo:true})+suit(620,395,.9);
  L.push([100,412,'Hitler','sm'],[235,412,'Mussolini','sm'],[485,412,'Chamberlain','sm'],[620,412,'Daladier','sm'],[360,210,'Munich','dk'],[360,60,'Not invited: Czechoslovakia, the USSR','sm red']);G.dia(DW,DH,s,labs(L));return}
 const de={de2:NAZC,saar:NAZC};if(i>=1)de.at=NAZC;
 let rg=EU23(Object.assign(de,{cs:i===0||i===2?'#e6c9b8':CZC,at:i===0?'#e6c9b8':de.at||'#e3dccb'}));
 if(i===3)rg+=clipTo('cz',band(BOHBOX,CZCORE,'#e6a594'));
 if(i===5)rg+=clipTo('cz',band(BOHBOX,CZCORE,NAZC));
 let over=M.bl('b23'),lab=M.mk('prague','Prague','b','cap')+M.mk('vienna','Vienna','r','cap')+M.mk('berlin','Berlin','r','cap');
 if(i===1)over+=go(G.m,[Q('munich'),Q('linz2'),'vienna']);
 if(i===2)over+=go(G.m,[[13.2,52.2],[14.6,51.0]])+go(G.m,[[11.4,49.4],[13.0,49.6]])+go(G.m,[[15.4,48.0],[15.6,48.9]]);
 if(i===3||i===5)lab+=M.lab(vCE,[13.2,50.75],'Sudetenland','tag sm');
 if(i===0)lab+=M.lab(vCE,[14.6,47.4],'Austria','tag sm')+M.lab(vCE,[20.6,49.6],'Czechoslovakia','tag sm');
 G.map(vCE,rg,over,lab+M.lab(vCE,[10.2,51.6],'Germany','tag'));
});
}

/* ---------- slide 31: Prague, the Pact of Steel and Danzig ---------- */
{
const sl=$('#s31'),G=stage(31);
const steps=[
 {lab:'Mar 1939',ft:'15 March 1939: Prague',h:'The rest of Czechoslovakia',p:'Hitler encouraged the Slovaks to demand independence, then sent his troops into the rest of Czechoslovakia. Bohemia and Moravia became a German ‘protectorate’, and Slovakia a puppet state.',w:'For the first time Hitler had seized land where few Germans lived. Appeasement was dead.'},
 {lab:'Memel',ft:'March 1939: Memel',h:'Memel',p:'A week later Lithuania was forced to hand Memel back to Germany.',w:'Hitler went on taking land without a fight.'},
 {lab:'Guarantee',ft:'31 March 1939: a promise to Poland',h:'Britain and France promise help',p:'Britain and France promised to support Poland ‘in the event of any action which clearly threatened Polish independence’.',w:'The next German attack would mean war with Britain and France.'},
 {lab:'May 1939',ft:'22 May 1939: the Pact of Steel',h:'A full alliance',p:'Hitler turned the Rome–Berlin Axis into a full alliance, the Pact of Steel, in which Germany and Italy promised to help each other militarily, economically and in every other way.',w:'Hitler felt sure of his partner in the south.'},
 {lab:'Danzig',ft:'Danzig and the Polish Corridor',h:'Hitler’s demand',p:'Hitler had long resented the loss of Danzig, made a free city, and the Polish Corridor that cut East Prussia off from the rest of Germany. He demanded both. Poland refused, and in April 1939 Hitler tore up the German–Polish pact of 1934.',w:'Poland was to be his main target in 1939.'}];
chain(sl,steps,i=>{
 if(i===3){let s=sheetD(),L=[];s+=hitler(220,380,1.3,{arms:'fwd'})+duce(500,380,1.3,{arms:'fwd',flip:true})+sheet(360,180,.9,true);L.push([220,410,'Germany','sm'],[500,410,'Italy','sm'],[360,260,'The Pact of Steel','sm'],[360,60,'Signed in Berlin by their foreign ministers','sm mute'])
  G.dia(DW,DH,s,labs(L));return}
 const o={de2:NAZC,saar:NAZC,at:NAZC};let rg,over=M.bl('b23'),lab=M.mk('berlin','Berlin','r','cap');
 if(i===0){rg=EU23(Object.assign(o,{cs:'#e3dccb'}))+clipTo('cz',band(BOHBOX,CZCORE,NAZC))+M.rg('cz','#b8aec4')+M.rg('sk','#d8cfe0');lab+=M.mk('prague','Prague','l','cap')+M.lab(vCE,[21.3,48.55],'Slovakia','tag sm')+M.lab(vCE,[16.3,49.3],'Protectorate','tag sm')}
 else{rg=EU23(Object.assign(o,{cs:'#e3dccb',memel:i>=1?NAZC:'',pl:i===2?ALLC:POLC}))+M.rg('cz',NAZC)+M.rg('sk','#d8cfe0');if(i===1)lab+=M.mk('memel','Memel','r','big');if(i===2)lab+=M.lab(vCE,[19.5,51.9],'Poland','tag')+M.mk('warsaw','Warsaw','r','cap')}
 if(i===4){rg+=clipTo('pl',zone(CORBOX,'#e6a594'))+zone(DANZIG,'#c0503c');lab+=M.mk('danzig','Danzig','l','big')+M.lab(vCE,[16.9,53.5],'Corridor','tag sm')+M.lab(vCE,[22.6,53.6],'East Prussia','tag sm')}
 G.map(vCE,rg,over,lab+M.lab(vCE,[10.2,51.6],'Germany','tag'));
});
}

/* ---------- slide 32: the Nazi-Soviet Pact ---------- */
{
const sl=$('#s32'),G=stage(32);
const vS=vE(24,55,1000,820);
const steps=[
 {lab:'23 Aug',ft:'23 August 1939: Moscow',h:'The Nazi–Soviet Pact',p:'The German and Soviet foreign ministers, Ribbentrop and Molotov, signed a pact in Moscow, with Stalin looking on. The two countries agreed not to attack each other, nor to help any enemy of the other.',w:'The world was astonished: the arch-enemies were now partners.'},
 {lab:'Secret',ft:'The secret protocol: spheres of influence',h:'Dividing Eastern Europe',p:'A secret protocol divided Poland between Germany and the Soviet Union, and split Eastern Europe into German and Soviet spheres: Finland, Estonia, Latvia and Bessarabia fell to the Soviet side.',w:'Poland’s fate was sealed before the war began.'},
 {lab:'Hitler',ft:'Why Hitler made the pact',h:'No war on two fronts',p:'Hitler hated the Soviet Union for its communism and, as he saw it, ‘Jewish Bolshevism’; in Spain the two had backed opposite sides. But the pact meant he could attack Poland without fighting the Soviet Union too, and it stopped Britain, France and Russia reviving their alliance of 1914.',w:'A brilliant diplomatic coup for Hitler.'},
 {lab:'Stalin',ft:'Why Stalin made the pact',h:'Distrust of the West',p:'Stalin had failed to agree an alliance with Britain and France, who distrusted communism. He feared they would turn Hitler eastwards, resented being left out at Munich, and wanted territory: land lost to Poland in 1920, and a share of the Baltic states.',w:'He also gained time to prepare for war.'},
 {lab:'‘Worms’',ft:'Hitler’s calculation',h:'‘Little worms’',p:'With the Soviet Union on his side, Hitler expected Britain and France to back down, as they had at Munich. ‘Our opponents are little worms,’ he said. ‘I saw them in Munich.’',w:'This time he was wrong.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vS,ERA(S23L)({de2:NAZC,saar:NAZC,at:NAZC,lt2:'#ddd2e6',pl:'#e3dccb',su:SOVC,fi:SOVL,ee:SOVL,lv:SOVL})+M.rg('cz',NAZC)+M.rg('pl39g','#ddd2e6')+M.rg('pl39s',SOVL)+M.rg('bess',SOVL),M.bl('b23'),
  M.lab(vS,[26,58.6],'Soviet sphere','tag')+M.lab(vS,[17.5,51.2],'German sphere','tag sm')+M.mk('moscow','Moscow','r','cap')+M.mk('berlin','Berlin','r','cap')+M.mk('warsaw','Warsaw','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=desk(360,330,300)+suit(260,320,1.1)+suit(460,320,1.1,{specs:true})+stalin(600,380,1.2);L.push([260,345,'Ribbentrop','sm'],[460,345,'Molotov','sm'],[600,410,'Stalin','sm'])}
 else if(i===2){s+=hitler(360,380,1.4)+arr('M300,250H140','#2f4f93',5)+arr('M420,250H580','#2f4f93',5)+cross(600,250,30,8);L.push([120,220,'Attack Poland','sm'],[600,200,'No second front','sm'])}
 else if(i===3){s+=stalin(200,380,1.4);[['The West distrusts communism',110],['Left out at Munich',170],['Time to prepare',230],['Land in Poland and the Baltic',290]].forEach(([t,y])=>L.push([470,y,t,'sm']));L.push([200,410,'Stalin','sm'])}
 else{s+=hitler(220,380,1.5,{arms:'one'})+suit(500,380,.6,{mo:true})+suit(570,380,.6);L.push([220,410,'Hitler','sm'],[535,410,'Britain and France?','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 33: the invasion of Poland ---------- */
{
const sl=$('#s33'),G=stage(33);
const base39=(o={})=>ERA(S23L)(Object.assign({de2:NAZC,saar:NAZC,at:NAZC,memel:NAZC,pl:POLC,su:SOVC},o))+M.rg('cz',NAZC)+M.rg('sk','#d8cfe0');
const steps=[
 {lab:'1 Sept',ft:'1 September 1939: the invasion',h:'Germany invades Poland',p:'At dawn on 1 September 1939 German armies invaded Poland from Germany, East Prussia and Slovakia.',w:'Hitler’s aggressive foreign policy was the main cause of the Second World War.'},
 {lab:'3 Sept',ft:'3 September 1939: war',h:'Britain and France declare war',p:'Britain and France, keeping their promise to Poland, declared war on Germany on 3 September. The Second World War had begun.',w:'Appeasement had failed.'},
 {lab:'Blitzkrieg',ft:'Blitzkrieg: ‘lightning war’',h:'A new way of war',p:'The Germans used a new method, Blitzkrieg: tanks and motorised troops broke through and raced ahead, while dive-bombers attacked roads, railways and towns.',w:'Poland’s brave but old-fashioned army was overwhelmed.'},
 {lab:'17 Sept',ft:'17 September 1939: the Soviet invasion',h:'Stalin attacks from the east',p:'Using the secret protocol, Stalin’s Red Army invaded Poland from the east.',w:'Poland was caught between two invaders.'},
 {lab:'27 Sept',ft:'27 September 1939: Warsaw falls',h:'Poland falls',p:'Warsaw, bombed and shelled, surrendered on 27 September.',w:'Poland was defeated in less than a month.'},
 {lab:'Divided',ft:'Poland divided',h:'Poland divided',p:'Hitler and Stalin divided Poland between them, Germany taking the west and the Soviet Union the east.',w:'Poland vanished from the map, and its people suffered terribly under both occupiers.'}];
chain(sl,steps,i=>{
 if(i===2){let s=sheetD(),L=[];s+=tank2(200,370,1.2)+tank2(400,350,1)+plane2(300,150,1)+plane2(520,110,.8)+bomb(560,220,.8);L.push([300,410,'Tanks and dive-bombers together','sm']);G.dia(DW,DH,s,labs(L));return}
 if(i===1){G.map(vEU,ERA(S23L)({de2:NAZC,saar:NAZC,at:NAZC,memel:NAZC,gb2:ALLC,fr2:ALLC,pl:POLC})+M.rg('cz',NAZC),M.bl('b23'),M.mk('london','London','l','cap')+M.mk('paris','Paris','l','cap')+M.mk('berlin','Berlin','l','cap')+M.mk('warsaw','Warsaw','r','cap')+M.lab(vEU,[19.5,50.8],'Poland','tag sm'));return}
 let rg=i===5?ERA(S39)({de39:NAZC,pl39g:'#b8aec4',pl39s:SOVC,su:SOVC,sk:'#d8cfe0'}):base39(),over=M.bl('b23'),lab=M.mk('warsaw','Warsaw','r','cap')+M.mk('berlin','Berlin','r','cap');
 if(i===0||i>=3)over+=go(G.m,[[16.2,53.6],[18.6,53.0],[20.6,52.4]])+go(G.m,[[21.0,53.9],[21.0,52.6]])+go(G.m,[[18.2,50.6],[19.9,50.1],[23.5,49.9]])+go(G.m,[[20.6,49.2],[21.8,50.0]]);
 if(i>=3&&i<5)over+=go(G.m,[[28.5,53.6],[24.2,52.6]],'su')+go(G.m,[[28.0,50.2],[24.6,49.9]],'su');
 if(i===5)lab+=M.lab(vPL,[17.2,51.4],'German','tag sm')+M.lab(vPL,[26.5,52.7],'Soviet','tag sm');
 G.map(vPL,rg,over,lab+(i<5?M.lab(vPL,[20.6,51.0],'Poland','tag'):''));
});
}

/* ---------- slide 34: 1940 ---------- */
{
const sl=$('#s34'),G=stage(34);
const B40=(o={})=>ERA(S39)(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,sk:'#d8cfe0',gb2:ALLC,it2:ITC},o));
const steps=[
 {lab:'April',ft:'9 April 1940: Denmark and Norway',h:'North to Norway',p:'Germany attacked Denmark and Norway, to secure the route of the Swedish iron ore its war industry needed, shipped through the Norwegian port of Narvik.',w:'Denmark fell in a day; Norway in two months.'},
 {lab:'10 May',ft:'10 May 1940: the attack in the West',h:'Through the Ardennes',p:'On 10 May Germany invaded the Netherlands, Belgium and Luxembourg. The main German tank force drove through the hilly, wooded Ardennes, broke through at Sedan and raced to the Channel coast.',w:'The Allied armies in Belgium were cut off.'},
 {lab:'Dunkirk',ft:'May and June 1940: Dunkirk',h:'Escape by sea',p:'From the beaches and harbour of Dunkirk, about 338,000 British and French soldiers were taken off to England by warships and small boats.',w:'The army was saved, though it left its weapons behind.'},
 {lab:'22 June',ft:'22 June 1940: the armistice',h:'France signs',p:'Paris fell on 14 June, and on 22 June France signed an armistice, in the same railway carriage at Compiègne in which Germany had signed the armistice of 1918. Hitler gloried in his revenge.',w:'In six weeks France was beaten.'},
 {lab:'Divided',ft:'France in 1940',h:'France divided',p:'Germany occupied northern France and the Atlantic coast, with its naval bases. The south was left to a French government at Vichy that worked with the Germans.',w:'Britain now fought on alone.'},
 {lab:'Britain',ft:'1940 to 1941: the Battle of Britain and the Blitz',h:'The Battle of Britain',p:'Britain rejected Hitler’s offers of peace. From the summer of 1940 the German air force attacked British ports, airfields, factories and cities to prepare for an invasion, but the Royal Air Force held out.',w:'Hitler put off the invasion in September 1940, and the bombing ended in May 1941.'},
 {lab:'Sept 1940',ft:'27 September 1940: the Tripartite Pact',h:'Germany, Italy and Japan',p:'Germany, Italy and Japan signed the Tripartite Pact, promising to help one another by every means, above all to keep the United States out of the war.',w:'The Axis became a military alliance across the world.'}];
chain(sl,steps,i=>{
 if(i===3){let s=sheetD(),L=[];s+=train(360,330,1.3)+hitler(170,380,1.2)+man(560,380,1.2,{coat:'#5b6a8a',hat:'kepi',flip:true});L.push([360,360,'Compiègne','sm'],[170,410,'Hitler','sm'],[560,410,'France signs','sm']);G.dia(DW,DH,s,labs(L));return}
 if(i===6){const v=vW(-20,150,66,4);G.world(v,k=>['Germany','Japan','Italy','Austria','Czechia'].includes(k)?NAZC:'',`<path class="ally b" d="M${WM.pt('berlin')}Q${f1((WM.pt('berlin')[0]+WM.pt('tokyo')[0])/2)},${f1(WM.pt('berlin')[1]-160)} ${WM.pt('tokyo')}"/><path class="ally b" d="M${WM.pt('berlin')}L${WM.pt('rome')}"/>`,WM.mk('berlin','Berlin','l','cap')+WM.mk('rome','Rome','b','cap')+WM.mk('tokyo','Tokyo','b','cap'));return}
 if(i===0){G.map(vNO,B40({dk2:OCCC,no:OCCC,se:NEUC,fi:NEUC}),M.bl('b23')+go(G.m,[Q('kiel'),'kristiania'])+go(G.m,[Q('kiel'),[6.5,58.0],'bergen'])+go(G.m,[[8.5,55.5],[6.0,62],[14.5,68.0],Q('narvik')])+`<path class="ally gone" d="${line(M.P([20.22,67.86],Q('narvik')))}"/>`,
  mkN('narvik','Narvik','l','big')+M.mk('kristiania','Oslo','r','cap')+M.mk('copenhagen','Copenhagen','r','cap')+M.lab(vNO,[16.5,64.0],'Sweden','tag sm')+M.lab(vNO,[21.0,67.2],'Iron ore','tag sm'));return}
 if(i===5){G.map(vBB,B40({fr2:OCCC,be:OCCC,nl:OCCC,lu:OCCC}),M.bl('b23')+go(G.m,[[2.0,50.3],'london'])+go(G.m,[[3.5,51.0],[0.0,52.6]])+go(G.m,[[-1.0,49.4],'portsmouth']),M.mk('london','London','r','cap big')+M.mk('portsmouth','Portsmouth','l')+M.lab(vBB,[-2.0,52.4],'Britain','tag'));return}
 let rg,over=M.bl('b23'),lab='',v=vWE;
 if(i===1){rg=B40({nl:'#e3dccb',be:'#e3dccb',lu:'#e3dccb',fr2:ALLC});over+=go(G.m,[[7.0,51.8],[5.0,52.0]])+go(G.m,[[6.6,50.9],[4.5,50.8]])+go(G.m,[[6.3,50.1],'sedan',[2.8,50.0],[1.6,50.2]]);lab=M.mk('sedan','Sedan','l','war')+M.lab(v,[5.7,50.2],'Ardennes','tag sm')+M.mk('paris','Paris','r','cap')}
 if(i===2){rg=B40({nl:OCCC,be:OCCC,lu:OCCC,fr2:ALLC});over+=`<path class="route on" pathLength="1" d="${route(M.P('dunkirk','dover'))}"/>`;lab=M.mk('dunkirk','Dunkirk','r','big')+M.mk('dover','Dover','l')+M.mk('paris','Paris','r','cap')}
 if(i===4){v=vE(2.5,46.8,540,520);rg=B40({nl:OCCC,be:OCCC,lu:OCCC,fr2:'#e3dccb',es:NEUC,ch:NEUC})+clipTo('fr2',zone(OCC40,OCCC));lab=M.mk('paris','Paris','r','cap')+mkN('vichy','Vichy','r','cap')+M.lab(v,[0.6,48.6],'Occupied','tag sm')+M.lab(v,[3.6,44.4],'Vichy France','tag sm')}
 G.map(v,rg,over,lab);
});
}

/* ---------- slide 35: Barbarossa and Stalingrad ---------- */
{
const sl=$('#s35'),G=stage(35);
const B41=(o={})=>ERA(S39)(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,sk:AXC,hu:AXC,ro2:AXC,fi:AXC,bg2:AXC,it2:ITC,yu:OCCC,gr2:OCCC,alb:ITC,tur:NEUC,se:NEUC},o));
const OCC=f=>clipTo(SU41,zone(westOf(f),'#c9b9b3'));
const steps=[
 {lab:'Aims',ft:'Why Hitler attacked the Soviet Union',h:'Living space and Bolshevism',p:'Destroying Bolshevism and conquering and colonising Russia had always been Hitler’s central aim. He believed its vast resources would make Germany invulnerable, and dreamed of settling millions of Germans west of the Urals after murdering the Jews and enslaving the Slavs.',w:'This was to be a war of extermination.'},
 {lab:'Apr 1941',ft:'April 1941: Yugoslavia and Greece',h:'Securing the Balkans',p:'To secure his southern flank, Hitler first conquered Yugoslavia and Greece in April 1941.',w:'The whole of south-eastern Europe was now under the Axis.'},
 {lab:'22 June',ft:'22 June 1941: Operation Barbarossa',h:'The invasion',p:'Despite the pact of 1939, Germany attacked the Soviet Union. About three million men, with tanks and aircraft, advanced on a front more than 3,000 km long, from the Baltic to the Black Sea, in three great army groups.',w:'The Russians retreated, burning everything the invaders might use.'},
 {lab:'Dec 1941',ft:'December 1941: before Moscow',h:'Winter',p:'Within months the Germans were near Leningrad and Moscow. But autumn rains and an early, severe winter slowed them, and in December a Soviet counter-attack drove them back from Moscow.',w:'Hitler’s hope of winning before winter had failed.'},
 {lab:'Leningrad',ft:'September 1941 to January 1944: Leningrad',h:'The siege of Leningrad',p:'Leningrad was cut off and besieged for almost 900 days. Around a million of its people died, most of them of hunger.',w:'The city never surrendered.'},
 {lab:'1942',ft:'Summer 1942: towards Stalingrad',h:'Stalingrad and the Caucasus',p:'In July 1942 Hitler turned south, towards Stalingrad on the Volga and the oil of the Caucasus. By November the Germans had reached Stalingrad and fought in its streets.',w:'Stalingrad, bearing Stalin’s name, became a test of will.'},
 {lab:'Feb 1943',ft:'November 1942 to February 1943: encircled',h:'The surrender',p:'In November the Red Army encircled the German forces at Stalingrad. Cut off, starving and short of ammunition, the survivors surrendered in February 1943 under their commander, Friedrich Paulus.',w:'The turning point of the war in Europe.'}];
chain(sl,steps,i=>{
 if(i===0){let s=sheetD(),L=[];s+=hitler(130,380,1.2)+arr('M190,250H300','#9b2c12',5,'ahr')+wheat(360,300,1)+barrel(470,300,.9)+factory(580,300,.7);L.push([360,330,'Grain','sm'],[470,330,'Oil','sm'],[580,330,'Industry','sm'],[470,400,'and ‘living space’ for German settlers','sm'])
  G.dia(DW,DH,s,labs(L));return}
 if(i===1){G.map(vBK,B41({yu:'#e3dccb',gr2:GRC}),M.bl('b23')+go(G.m,[[15.8,46.6],[20.4,44.8]])+go(G.m,[[23.3,42.4],[21.6,41.3],[22.8,39.4],[23.7,38.0]]),M.mk('belgrade','Belgrade','r','cap')+M.mk('athens','Athens','r','cap')+M.lab(vBK,[18.8,43.8],'Yugoslavia','tag sm')+M.lab(vBK,[22.0,39.4],'Greece','tag sm'));return}
 if(i===6){const v=vE(43.5,48.8,260,200);G.map(v,B41()+OCC(F42),front(F42)+go(G.m,[[42.0,50.0],[43.4,49.0],[44.0,48.4]],'su')+go(G.m,[[44.9,47.6],[44.2,48.2]],'su'),mkN('stalingrad2','Stalingrad','r','big war')+M.lab(v,[45.5,49.6],'Volga','sea')+M.lab(v,[41.8,48.2],'Don','sea'));return}
 let rg=B41(),over=M.bl('b23'),lab=M.mk('moscow','Moscow','r','cap')+mkN('leningrad','Leningrad','r','cap');
 if(i===2)over+=go(G.m,[[22,55.5],[28,57.5],[30.0,59.2]])+go(G.m,[[23.5,52.5],[30,54.2],[36.5,55.5]])+go(G.m,[[24,50.2],[30.5,50.4]]);
 if(i===3){rg+=OCC(F41);over+=front(F41)+go(G.m,[[39.5,55.9],[36.8,55.6]],'su')}
 if(i===4){rg+=OCC(F41);over+=front(F41)}
 if(i===5){rg+=OCC(F42);over+=front(F42);lab+=mkN('stalingrad2','Stalingrad','r','war')+M.lab(vEA,[44.2,43.2],'Caucasus','tag sm')}
 if(i>=2)lab+=M.mk('kiev','Kiev','l');
 G.map(vEA,rg,over,lab+M.lab(vEA,[47,51.5],'Soviet Union','tag'));
});
}

/* ---------- slide 36: the Holocaust ---------- */
{
const sl=$('#s36'),G=stage(36);
const CAMPS=[['auschwitz','Auschwitz-Birkenau','l'],['treblinka','Treblinka','r'],['sobibor','Sobibor','r'],['belzec','Belzec','b'],['chelmno','Chelmno','b'],['majdanek','Majdanek','b']];
const B42=()=>ERA(S39)({de39:NAZC,pl39g:'#c9b9b3',pl39s:'#c9b9b3',su:SOVC,sk:'#d8cfe0',hu:'#e3dccb',lt2:'#c9b9b3',lv:'#c9b9b3',ee:'#c9b9b3'});
const steps=[
 {lab:'Ghettos',ft:'1939 to 1941: the ghettos',h:'The ghettos',p:'In occupied Poland, Jews were forced into sealed ghettos in the cities, such as Warsaw and Łódź, where many died of hunger and disease.',w:'The war gave the Nazis millions more Jews in their power.'},
 {lab:'Shootings',ft:'1941: mass shootings in the East',h:'Murder by bullets',p:'Behind the armies invading the Soviet Union, SS killing squads shot Jews in their hundreds of thousands. At Babi Yar, outside Kiev, more than 33,000 were shot in two days in September 1941.',w:'Persecution had become the murder of a whole people.'},
 {lab:'Star',ft:'1941: the yellow star',h:'Marked',p:'From September 1941 Jews in Germany had to wear a yellow star on their clothes in public; in occupied Poland they had been marked since 1939.',w:'Marked, they could be found and deported.'},
 {lab:'Jan 1942',ft:'January 1942: Wannsee',h:'The ‘Final Solution’',p:'At a meeting at Wannsee, in Berlin, senior Nazi officials organised the deportation and murder of all the Jews of Europe, which they called the ‘Final Solution’.',w:'Genocide became the planned work of the state.'},
 {lab:'Camps',ft:'1942 to 1944: the death camps in occupied Poland',h:'The death camps',p:'Jews from all over Europe were deported by train to death camps such as Auschwitz-Birkenau, Treblinka and Sobibor, where most were murdered in gas chambers on arrival.',w:'The most brutal crime against humanity in history.'},
 {lab:'6 million',ft:'The Jews murdered in the Holocaust (each dot: 100,000 people)',h:'Six million',p:'About six million Jews were murdered, two-thirds of the Jews of Europe. The Nazis also killed Roma, disabled people, Soviet prisoners of war, Poles and many others.',w:'When the camps were freed in 1945, the world saw what had been done.'},
 {lab:'Levi',ft:'A survivor’s testimony',h:'Primo Levi',p:'Primo Levi, a young Italian Jewish chemist, was deported to Auschwitz in 1944 and survived until the camp was freed in January 1945. His book is one of the most important records of the Holocaust.',w:'Survivors bore witness so that it would never be forgotten.'}];
chain(sl,steps,i=>{
 if(i===0||i===4){G.map(vPL,B42(),M.bl('b23'),M.mk('warsaw','Warsaw','t','cap')+(i===0?mkN('lodz','Łódź','l','camp'):CAMPS.map(([k,t,a])=>mkN(k,t,a,'camp')).join('')));return}
 if(i===1){G.map(vEA,ERA(S39)({de39:NAZC,pl39g:NAZC,pl39s:'#c9b9b3',su:SOVC,lt2:'#c9b9b3',lv:'#c9b9b3',ee:'#c9b9b3',bess:'#c9b9b3'})+OCC41(),front(F41),mkN('babiyar','Babi Yar, Kiev','r','camp')+M.mk('moscow','Moscow','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=badge(360,200,70);L.push([360,330,'The yellow star','sm'])}
 else if(i===3){s+=table(360,200,100,Array(14).fill('#5b616b'));L.push([360,395,'Wannsee, 20 January 1942','sm'])}
 else if(i===5){s+=dots(95,110,60,'#2a2620',15,36,12);L.push([360,80,'About 6,000,000 Jews','yr'])}
 else{s+=book(240,240,1,'#3a3a40')+man(500,380,1.4,{coat:'#5b616b',specs:true});L.push([240,330,'If This Is a Man, 1947','sm'],[500,410,'Primo Levi','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}
function OCC41(){return clipTo(SU41,zone(westOf(F41),'#c9b9b3'))}

/* ---------- slide 37: defeat ---------- */
{
const sl=$('#s37'),G=stage(37);
const vEND=vE(18,52.5,1500,1050);
const B43=(o={})=>ERA(S39)(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,gb2:ALLC,fr2:OCCC,be:OCCC,nl:OCCC,lu:OCCC,dk2:OCCC,no:OCCC,it2:ITC,yu:OCCC,gr2:OCCC,hu:AXC,ro2:AXC,sk:AXC,bg2:AXC,fi:AXC},o));
const steps=[
 {lab:'July 1943',ft:'July 1943: Kursk',h:'The last German offensive',p:'After Stalingrad the Soviet army went on the attack. At Kursk in July 1943 the Germans launched their last great offensive in the East, and were defeated in the largest tank battle in history.',w:'From now on the Germans were always retreating in the East.'},
 {lab:'Jan 1944',ft:'January 1944: Leningrad freed',h:'The siege lifted',p:'In January 1944 the Soviet army forced the Germans to abandon the siege of Leningrad.',w:'The Soviet army began to drive the Germans out of the Soviet republics.'},
 {lab:'June 1944',ft:'June 1944: two fronts',h:'D-Day and Bagration',p:'On 6 June 1944 British, American and Canadian forces landed in Normandy. Later that month a huge Soviet offensive destroyed a German army group in Belarus.',w:'Germany was now caught between two great advances.'},
 {lab:'1945',ft:'Early 1945: into Germany',h:'Into Germany',p:'In early 1945 the Soviet army advanced through Poland to the Oder, less than a hundred kilometres from Berlin, while the Western Allies crossed the Rhine.',w:'The war had come home to Germany.'},
 {lab:'April 1945',ft:'April 1945: Berlin',h:'The end in Berlin',p:'Soviet troops surrounded Berlin, and American and Soviet troops met on the Elbe. On 30 April, as the Soviet army neared his headquarters in the Reich Chancellery, Hitler shot himself.',w:'With him ended the Nazi regime.'},
 {lab:'8 May',ft:'8 May 1945: surrender',h:'Total defeat',p:'Germany surrendered unconditionally, and the war in Europe ended on 8 May 1945. A total war had ended in total defeat.',w:'An ideology gravely immoral to the civilised world had caused unparalleled suffering and destruction.'}];
chain(sl,steps,i=>{
 if(i===5){let s=sheetD(),L=[];s+=ruins(300,380,1.4)+sheet(590,160,.7,true);L.push([300,410,'Germany in ruins','sm'],[590,235,'Surrender, 8 May','sm']);G.dia(DW,DH,s,labs(L));return}
 let rg=B43(),over=M.bl('b23'),lab=M.mk('berlin','Berlin','r','cap')+M.mk('moscow','Moscow','r','cap');
 if(i===0){rg+=OCC(F42.slice(0,13).concat([[35.6,52.5],[34.8,51.8],[35.5,51.0],[36.6,50.6],[37.8,49.5],[38.5,48.3],[38.9,47.2]]));lab+=mkN('kursk2','Kursk','r','war')}
 if(i===1){lab+=mkN('leningrad','Leningrad','r','war')}
 if(i===2){over+=go(G.m,[[-1.5,50.6],[-0.6,49.3]],'al')+go(G.m,[[33,54.5],[27.6,53.9],[24.5,53.4]],'su');lab+=mkN('normandy','Normandy','r','war')+M.mk('minsk','Minsk','r')}
 if(i===3){over+=go(G.m,[[21.0,52.2],[17.0,52.4],[14.6,52.4]],'su')+go(G.m,[[5.5,51.5],[7.5,51.6]],'al')}
 if(i===4){over+=go(G.m,[[15.0,52.4],[13.6,52.5]],'su')+go(G.m,[[9.0,51.5],[12.6,51.6]],'al');lab+=mkN('torgau','Torgau: the armies meet','b')}
 G.map(vEND,rg,over,lab);
 function OCC(f){return clipTo(SU41,zone(westOf(f),'#c9b9b3'))}
});
}

Story.start({slug:'nazism-in-germany',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['What were the three periods of German history from 1871 to 1945?','The German Empire (1871 to 1918), the Weimar Republic (1919 to 1933) and the Third Reich (1933 to 1945).'],
 ['How did the German Empire end?','With the sailors’ mutiny at Kiel in November 1918; revolution spread, and the Kaiser abdicated on 9 November and fled to Holland.'],
 ['Who were the Spartacists?','German communists led by Rosa Luxemburg and Karl Liebknecht; their rising in Berlin in January 1919 was crushed by the army and the Freikorps.'],
 ['Why was it called the Weimar Republic?','Its constitution was drawn up at Weimar in 1919, because Berlin was in turmoil.'],
 ['Name three weaknesses of the Weimar constitution.','The President’s emergency powers, his power to appoint a Chancellor without a majority, and proportional representation, which produced many small parties and unstable coalitions.'],
 ['What was the ‘stab in the back’?','The myth that the undefeated German army had been betrayed at home by democrats, socialists and Jews.'],
 ['What was the Kapp Putsch?','An attempt by the Freikorps to seize power in Berlin in March 1920; a general strike defeated it.'],
 ['Why did France occupy the Ruhr in 1923?','To make Germany pay the reparations it had fallen behind with.'],
 ['How bad was the inflation of 1923?','By November 1923 a dollar cost 4.2 trillion marks; savings were wiped out.'],
 ['What was the Beer Hall Putsch?','Hitler’s failed attempt to seize power in Munich in November 1923; in prison afterwards he wrote Mein Kampf.'],
 ['What did Stresemann achieve?','He ended passive resistance, brought in the Rentenmark, accepted the Dawes Plan, and won Locarno and entry to the League: the golden years of 1924 to 1929.'],
 ['Why was the Depression vital to the Nazis’ rise?','American loans were recalled, millions lost their jobs, and desperate voters turned to the Nazis, who won 230 seats in July 1932.'],
 ['Why was Hitler made Chancellor in January 1933?','Conservatives around Hindenburg thought they could control him and use him against communism and the unions, and that only he could command a majority.'],
 ['What did the Enabling Act do?','It let the Chancellor make laws without the Reichstag for four years; it passed in March 1933 by 444 votes to 94.'],
 ['What was Gleichschaltung?','The forcible ‘bringing into line’ of every part of German life under the Nazi party.'],
 ['What was the Night of the Long Knives?','The purge of 30 June 1934, in which the SS murdered Röhm and other SA leaders and some of Hitler’s old enemies.'],
 ['What were the Nuremberg Laws?','The laws of 1935 that took away the citizenship of German Jews and banned marriage between Jews and non-Jews.'],
 ['What was Kristallnacht?','The pogrom of 9 and 10 November 1938: synagogues burned, Jewish shops wrecked, Jews murdered and 30,000 sent to camps.'],
 ['What was Lebensraum?','‘Living space’: land in Eastern Europe that Hitler meant to conquer and settle with Germans.'],
 ['What was agreed at Munich in September 1938?','Britain, France and Italy agreed that Germany could take the Sudetenland from Czechoslovakia.'],
 ['What did the secret protocol of the Nazi–Soviet Pact do?','It divided Poland, and Eastern Europe, into German and Soviet spheres.'],
 ['What was Operation Barbarossa?','The German invasion of the Soviet Union on 22 June 1941.'],
 ['Why was Stalingrad a turning point?','The German army there was encircled and surrendered in February 1943; after it the Soviet army advanced all the way to Berlin.'],
 ['What was the Holocaust?','The murder of about six million Jews by the Nazis, many in death camps such as Auschwitz, Sobibor and Treblinka.']]});
}
