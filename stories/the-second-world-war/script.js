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

/* ---------- The Second World War: colours, views, places ---------- */
const DEC='#cdbfae',NAZC='#a49aae',LOSTC='#e6a594',ALLC='#b9cfa6',POLC='#e8d49a',SOVC='#e6a58c',SOVL='#f0c9b8',CZC='#cfe0b8',ITC='#d9b48a',NEUC='#e3dccb',GRC='#b9cfe0',JPC='#d9a0a0',JPL='#efcfcf',OCCC='#c9c0d2',USC='#b9cfa6',CNC='#e9d9a6';
const S23L=['pl','de2','lt2','memel','lv','ee','fi','cs','at','hu','yu','it2','ro2','bg2','gr2','su','dk2','fr2','gb2','ie','es','pt','ch','nl','be','lu','no','se','alb','tur','cy','mt','eg','lby','naf','sah','dod','saar','syr','lbn','frm','pal','jor','irq'];
const EU23=(o={})=>ERA(S23L)(o);
const S39=S23L.filter(k=>!['pl','de2','at','cs','memel','saar'].includes(k)).concat(['pl39g','pl39s','de39','sk']);
const EU39=(o={})=>ERA(S39)(o);
const vDE=vE(13.2,51.3,520,420),vCE=vE(16,50.3,700,520),vEU=vE(12,51,1500,1150),vPL=vE(20.5,51.8,520,420),vWE=vE(4.2,50.0,500,400),vNO=vE(13,61,640,780),vBB=vE(0.5,51.2,440,340),vEA=vE(33,52.5,1250,900),vBK=vE(21,42.5,560,440),vMED=vE(18,35.5,1100,640),vES=vE(-3.6,40.2,440,340);
const NP={kiel:[10.14,54.32],munich:[11.58,48.14],dresden:[13.74,51.05],essen2:[7.01,51.46],dusseldorf:[6.78,51.23],dortmund:[7.47,51.51],saarbr:[6.99,49.24],linz2:[14.29,48.31],
 narvik:[17.43,68.44],vichy:[3.43,46.13],leningrad:[30.31,59.94],stalingrad2:[44.51,48.71],kursk2:[36.19,51.73],normandy:[-0.6,49.3],torgau:[13.0,51.56],riga2:[24.11,56.95],
 guernica2:[-2.68,43.31],auschwitz:[19.20,50.03],treblinka:[22.05,52.63],sobibor:[23.59,51.45],belzec:[23.46,50.37],chelmno:[18.73,52.15],majdanek:[22.60,51.22],lodz:[19.46,51.76],buchenwald:[11.25,51.02],dachau:[11.47,48.27],
 alamein:[28.95,30.84],tobruk:[23.96,32.08],benghazi:[20.07,32.12],sidibarrani:[25.9,31.6],tunis:[10.18,36.81],casablanca2:[-7.6,33.57],oran:[-0.64,35.7],algiers2:[3.06,36.75],
 palermo:[13.36,38.12],salerno:[14.77,40.68],naples:[14.27,40.85],salo:[10.52,45.61],coventry:[-1.51,52.41],liverpool2:[-2.98,53.41],plymouth2:[-4.14,50.37],
 omaha:[-0.87,49.37],cherbourg:[-1.62,49.64],caen:[-0.37,49.18],budapest2:[19.04,47.50],helsinki2:[24.94,60.17],viipuri:[28.73,60.71],placentia:[-54.0,47.2]};
const Q=k=>NP[k]||k;
const mkN=(k,t,a='r',cls='')=>M.mk(Q(k),t,a,cls);
const ruins=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0V-70L-100,-90L-90,-60L-70,-110L-50,-80V0ZM-30,0V-120L-10,-100L0,-140L20,-90L30,-110V0ZM50,0V-60L70,-80L80,-50L100,-90L120,-60V0Z" fill="#9a9488" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[-90,-10,80].map(a=>`<rect x="${a}" y="-40" width="14" height="18" fill="#3a3a40"/>`).join('')}</g>`;
const churchill=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2a2a2e',legs:'#2a2a2e',hat:'top',...o});
const chamberlain=(x,y,s=1,o={})=>man(x,y,s,{coat:'#3a3a40',legs:'#2a2a2e',mo:true,...o});
const umbrella=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V-70" stroke="${INK}" stroke-width="4"/><path d="M0,0Q0,10 -10,8" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-50,-60Q0,-110 50,-60Q38,-68 25,-60Q12,-70 0,-60Q-12,-70 -25,-60Q-38,-68 -50,-60Z" fill="#1d1d22"/></g>`;
const mushroom=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,0Q-14,-60 -12,-120H12Q14,-60 22,0Z" fill="#c9c0b0" stroke="${INK}" stroke-width="2.5"/><path d="M-90,-130Q-100,-200 -40,-210Q0,-250 40,-210Q100,-200 90,-130Q60,-110 0,-118Q-60,-110 -90,-130Z" fill="#e0d6c4" stroke="${INK}" stroke-width="2.5"/><path d="M-60,-160Q0,-140 60,-160" fill="none" stroke="#b5a990" stroke-width="3"/></g>`;
const carrier=(x,y,s=1,c='#6b7078')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0L-110,16H110L124,0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-130" y="-10" width="260" height="10" fill="#8a8f96" stroke="${INK}" stroke-width="2"/><rect x="60" y="-36" width="22" height="26" fill="${c}" stroke="${INK}" stroke-width="2"/>${plane2(-60,-24,.35)+plane2(-10,-24,.35)}</g>`;
const radar=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,0L-12,-150M26,0L12,-150M-22,-40H22M-18,-80H18M-15,-120H15M-26,0L18,-80M26,0L-18,-80" stroke="#5b4a3a" stroke-width="4" fill="none"/><path d="M0,-150V-170M-30,-160H30" stroke="${INK}" stroke-width="4"/></g>`;
const canvas=(x,y,w,h)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" fill="#d8d4cc" stroke="#6b5a3a" stroke-width="8"/><path d="M${x-w/2+20},${y+h/2-20}L${x-w/6},${y-h/4}L${x},${y+h/6}L${x+w/5},${y-h/3}L${x+w/2-20},${y+h/2-30}" fill="none" stroke="#5b5b5b" stroke-width="6"/><circle cx="${x+w/4}" cy="${y-h/4}" r="${h/10}" fill="#f1f1ea" stroke="#5b5b5b" stroke-width="4"/>`;
/* the world drawn twice, side by side, so that a view can cross the 180° meridian (the Pacific) */
function wrapWorld(G){const svg=$('svg',G.m),wcs=[...svg.querySelectorAll('path.wc')];if(!wcs.length)return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',`translate(${f1(360*W.K)},0)`);wcs.forEach(p=>g.appendChild(p.cloneNode(true)));wcs[wcs.length-1].after(g)}
const wp=(lon,lat)=>[lon<0?lon+360:lon,lat];
/* Japan's empire at its height in 1942 (today's countries, approximate) */
const JP42=['Japan','North Korea','South Korea','Taiwan','Philippines','Indonesia','Malaysia','Myanmar','Vietnam','Laos','Cambodia','Brunei','Timor-Leste','Papua New Guinea','Solomon Is.'];
const OCCCN=[[124.5,40.2],[117.5,41.5],[113,40.6],[110.6,36.6],[111.2,33.2],[113.2,30.6],[112.6,28.0],[113.6,24.6],[109.6,21.5],[108.0,20.5],[122.5,21],[123,30],[123.5,38.5]];
const cnZone=(c)=>`<path class="hreg solid" d="${line(OCCCN.map(p=>WM.pt(p)))}Z" style="fill:${c}" clip-path="url(#CN)"/>`;

/* ---------- slide 1: a second world war ---------- */
{
const sl=$('#s1'),G=stage(1);
const vWo=vW(-130,160,72,-42);
const AL39=['United Kingdom','France','Poland','India','Canada','Australia','New Zealand','South Africa','Pakistan','Bangladesh','Ireland'].filter(k=>k!=='Ireland');
const AL41=AL39.concat(['Russia','Ukraine','Belarus','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Georgia','Armenia','Azerbaijan','Moldova','Lithuania','Latvia','Estonia','United States of America','China','Mongolia']);
const AX=['Germany','Italy','Japan','Austria','Czechia','Hungary','Romania','Bulgaria','Finland','Slovakia'];
const steps=[
 {lab:'1919',ft:'1919: ‘an armistice for twenty years’',h:'A peace that was not a peace',p:'Neither Wilson’s ideals nor the League of Nations prevented a second catastrophe. Marshal Foch had warned in 1919 that the Treaty of Versailles was not a peace but ‘an armistice for twenty years’. The new war began twenty years later.',w:'In many ways the Second World War continued the First.'},
 {lab:'1939',ft:'September 1939: the Allies',h:'The Allies',p:'When the war began, the Allies were Britain, France and Poland, with their empires, such as India, and the dominions of the Commonwealth: Canada, Australia, New Zealand and South Africa.',w:'Britain and France fought with the resources of their empires.'},
 {lab:'1941',ft:'December 1941: Allies and Axis',h:'Two great alliances',p:'The Soviet Union joined the Allies in June 1941, China officially the same year, and the United States in December. Against them stood the Axis: Italy, Germany and Japan, the Rome–Berlin–Tokyo Axis, with their allies.',w:'The war became truly global.'},
 {lab:'Fronts',ft:'A war fought across the globe',h:'Every continent and ocean',p:'Battles were fought on the coasts of Western Europe, the plains of Russia, the deserts of Africa, the rugged lands of China and the waters of the Pacific.',w:'Images of bloodshed, suffering, sacrifice and heroism.'},
 {lab:'Total war',ft:'Total war, and the atomic bomb',h:'Total war',p:'It was a total war, in which nations turned all their resources and activities to fighting. It ended only when nuclear bombs were used in 1945.',w:'The most destructive war in history.'}];
chain(sl,steps,i=>{
 if(i>=1&&i<=3){const f=k=>i===1?(AL39.includes(k)?ALLC:k==='Germany'?NAZC:''):(AL41.includes(k)?ALLC:AX.includes(k)?NAZC:'');
  let lab='';if(i===3)lab=WM.lab(vWo,[-6,43],'Western Europe','tag sm')+WM.lab(vWo,[58,58],'Plains of Russia','tag sm')+WM.lab(vWo,[20,24],'Deserts of Africa','tag sm')+WM.lab(vWo,[105,31],'China','tag sm')+WM.lab(vWo,[-98,-2],'The Pacific','tag sm');
  else lab=WM.lab(vWo,[-100,42],i===1?'':'Allies','tag sm')+WM.lab(vWo,[10,49],i===1?'Germany':'Axis','tag sm');
  G.world(vWo,f,'',lab);return}
 let s=sheetD(),L=[];
 if(i===0){s+=sheet(170,220,1.4)+arr('M260,220H470','#9b2c12',6,'ahr')+tank2(580,260,.9);L.push([170,320,'Versailles, 1919','sm'],[365,190,'Twenty years','sm red'],[580,320,'War, 1939','sm'])}
 else{s+=factory(170,380,1)+march(300,470,380,(x,y,k)=>fritz(x,y,k),.9)+mushroom(600,390,1);L.push([170,410,'Factories','sm'],[385,410,'Armies','sm'],[600,410,'The atomic bomb','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 2: a peace to end peace ---------- */
{
const sl=$('#s2'),G=stage(2);
const steps=[
 {lab:'1914',ft:'1914: ‘the war that will end war’',h:'The war to end all wars',p:'The writer H. G. Wells called the First World War ‘the war that will end war’ in a book of 1914. Neither that war nor the peace that followed prevented another.',w:'Hopes of lasting peace were soon disappointed.'},
 {lab:'France',ft:'1919: France’s fear',h:'Weak and afraid',p:'The war had greatly weakened France. Afraid of Germany, it wanted Germany isolated and punished, and the other victors tacitly agreed. At France’s insistence the terms were made harsh, to prevent another war.',w:'The peace was shaped by fear and revenge.'},
 {lab:'Terms',ft:'What Germany lost in 1919',h:'Harsh terms',p:'Germany lost land, its colonies and much of its wealth, had to pay reparations, and was saddled with the ‘war guilt’. It was also denied its rightful share in international affairs.',w:'Germans saw it as a humiliation, meant to keep them weak.'},
 {lab:'Stalemate',ft:'How Germans saw the end of the war',h:'Not beaten?',p:'To many Germans the war had ended not in defeat but in stalemate. They would not accept their defeat as final, and the treaty fed old hatreds and a desire for revenge, ‘revanchism’.',w:'The resentment helped the Nazis win votes.'},
 {lab:'Hitler',ft:'Hitler and the treaty',h:'The most important factor',p:'Hitler prepared the German people psychologically for another war, and his disregard for the treaty became the most important cause of the Second World War.',w:'Twenty years of crisis followed the peace.'},
 {lab:'Wavell',ft:'A soldier’s verdict',h:'‘A peace to end peace’',p:'A British staff officer, Archibald Wavell, later Viceroy of India, said that after ‘the war to end war’ the peacemakers in Paris seemed to be making ‘the peace to end peace’.',w:'The settlement created more problems than it solved.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vCE,EU23({de2:DEC,saar:'url(#hatch)'})+M.rg('de',LOSTC)+M.rg('de2',DEC)+M.rg('saar','url(#hatch)'),M.bl('b23'),M.lab(vCE,[10.2,51.6],'Germany','tag')+M.lab(vCE,[6.0,48.4],'To France','tag sm')+M.lab(vCE,[17.6,52.4],'To Poland','tag sm')+M.mk('danzig','Danzig','r')+M.mk('memel','Memel','r'));return}
 let s=sheetD(),L=[];
 if(i===0)s+=book(250,230,1.1,'#5b4a3a')+tommy(470,380,1.3)+fritz(560,380,1.3,{flip:true}),L.push([250,330,'H. G. Wells, 1914','sm'],[515,410,'1914 to 1918','sm']);
 else if(i===1)s+=poilu(220,380,1.5)+arr('M300,250H420','#9b2c12',6,'ahr')+fritz(500,380,1.3,{flip:true,arms:'up'}),L.push([220,410,'France','sm'],[500,410,'Germany, to be kept down','sm']);
 else if(i===3)s+=fritz(220,380,1.5)+card(380,110,280,160,'#f3d6d0'),L.push([520,150,'Defeated?','yr'],[520,210,'No: a stalemate,<br>then betrayal','sm']);
 else if(i===4)s+=hitler(220,380,1.5,{arms:'one'})+sheet(460,220,1.2)+cross(460,220,50,10),L.push([460,320,'The Treaty of Versailles','sm']);
 else s+=man(240,380,1.5,{coat:'#6b6248',hat:'cap',hatc:'#6b6248',mo:true})+sheet(470,230,1.2,true),L.push([240,410,'Archibald Wavell','sm'],[470,330,'‘The peace to end peace’','sm']);
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 3: the League and power politics ---------- */
{
const sl=$('#s3'),G=stage(3);
const steps=[
 {lab:'League',ft:'1920: the League of Nations',h:'A new diplomacy',p:'The League of Nations, a ‘government of governments’, was to settle disputes openly and by law. Open covenants were to replace the old balance of power, with its great armies and secret treaties.',w:'A fundamental change in the way states dealt with each other.'},
 {lab:'Distrust',ft:'The defeated and the League',h:'A club of the victors?',p:'But power politics returned soon after the peace. The defeated powers saw the League as an alliance of the victors to serve their own interests, and did not take it seriously.',w:'The League had enemies from the start.'},
 {lab:'1920–21',ft:'France’s ring of alliances',h:'Encircling Germany',p:'France kept the largest army in Europe and built a ring of alliances round Germany: with Belgium and Poland, and backing for the Little Entente of Czechoslovakia, Rumania and Yugoslavia.',w:'Germany felt surrounded.'},
 {lab:'Buffer',ft:'A buffer zone against Soviet Russia',h:'Against Russia',p:'A buffer zone of the Baltic states, Poland and Rumania was created against Soviet Russia.',w:'Russia, too, felt shut out.'},
 {lab:'1922',ft:'1922 and 1926: Rapallo and Berlin',h:'The two outcasts',p:'Germany and Soviet Russia, the two outcasts of Europe, signed the Treaty of Rapallo in 1922: they restored relations, traded, and gave up all claims on each other. Secretly they co-operated militarily. In 1926 the Treaty of Berlin pledged neutrality if either were attacked.',w:'The victors’ alliances pushed their enemies together.'},
 {lab:'1928',ft:'1928: the Kellogg–Briand Pact',h:'War renounced',p:'Neither the League nor diplomacy, such as the Kellogg–Briand Pact of 1928 by which states renounced war, could remove the fears or end the struggle for power.',w:'Mutual suspicion returned to Europe.'}];
const FR={fr2:ALLC,be:ALLC,pl:'#d6e6c6',cs:'#e6edc0',ro2:'#e6edc0',yu:'#e6edc0',de2:DEC,saar:DEC,su:SOVC};
chain(sl,steps,i=>{
 if(i===2){G.map(vEU,EU23(FR),M.bl('b23')+ally('paris','warsaw','a',.1)+ally('paris','prague','a',.12)+ally('paris','brussels','a',.3),M.mk('paris','Paris','l','cap')+M.lab(vEU,[10.4,51.4],'Germany','tag sm')+M.lab(vEU,[19.5,48.3],'Little Entente','tag sm')+M.lab(vEU,[20,52.6],'Poland','tag sm'));return}
 if(i===3){G.map(vEU,EU23({pl:ALLC,lv:ALLC,ee:ALLC,lt2:ALLC,ro2:ALLC,fi:ALLC,su:SOVC,de2:DEC,saar:DEC}),M.bl('b23'),M.lab(vEU,[38,55],'Soviet Russia','tag')+M.lab(vEU,[22,51],'Buffer states','tag sm'));return}
 if(i===4){G.map(vEU,EU23({de2:DEC,saar:DEC,su:SOVC}),M.bl('b23')+ally('berlin','moscow','b',.12),M.mk('berlin','Berlin','l','cap')+M.mk('moscow','Moscow','l','cap')+M.lab(vEU,[8.8,44.4],'Rapallo','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=hall(260,380,1.2)+sheet(520,220,1);L.push([260,410,'Geneva: the League','sm'],[520,310,'Open covenants','sm'])}
 else if(i===1){s+=hall(240,380,1)+fritz(470,380,1.2,{flip:true})+man(560,380,1.2,{coat:'#6b5a4a',flip:true});L.push([240,410,'‘A club of the victors’','sm'],[515,410,'The defeated','sm'])}
 else{s+=sheet(190,220,1.3,true)+dots(440,150,15,'#8a8f96',5,40,12);L.push([190,320,'War renounced, 1928','sm'],[520,320,'Signed by many states','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 4: reparations, inflation and Hitler ---------- */
{
const sl=$('#s4'),G=stage(4);
const vR=vE(7.0,50.4,300,230);
const steps=[
 {lab:'Two blows',ft:'Two economic blows',h:'Two economic causes',p:'Two great economic events of the years after 1918 led directly to the war: the collapse of the German economy, and the Great Depression.',w:'Both helped bring Hitler to power.'},
 {lab:'Saar, Ruhr',ft:'The Saar and the Ruhr',h:'Coal taken, the Ruhr occupied',p:'France took the coal mines of the Saar and, in 1923 to 1925, occupied the Ruhr, Germany’s coal and industrial region, when reparations were not paid.',w:'The German economy was pushed to the edge of collapse.'},
 {lab:'Inflation',ft:'Printing money',h:'Trillions of marks',p:'With huge reparations to pay, lost industrial lands and a ruined country to rebuild, the Weimar Republic printed trillions of marks. Recovery was held back and prices soared.',w:'Savings were wiped out.'},
 {lab:'1923',ft:'1923: the Beer Hall Putsch',h:'A failed coup, a famous name',p:'Hardship and national humiliation discredited the Weimar Republic. Hitler’s attempted coup of 1923 failed, but it made him a national figure and laid the foundations of the Nazi party’s rise.',w:'Germans began to look for a leader to take them out of the chaos.'},
 {lab:'1933',ft:'1933: Hitler in power',h:'Hitler takes power',p:'In 1933 Hitler came to power, determined to overthrow the hated Versailles settlement and to restore Germany’s strength in every sphere.',w:'The road to war had begun.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vR,EU23({de2:DEC,fr2:ALLC,be:ALLC,saar:'#e6a594'})+clipTo('de2',zone(RUHR,'#c0503c')),M.bl('b23'),M.lab(vR,[7.0,49.55],'Saar: its mines to France','tag sm')+M.lab(vR,[7.5,51.85],'Ruhr: occupied 1923 to 1925','tag sm')+M.mk('cologne','Cologne','r'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=barrow(220,360,1.1)+factory(500,380,1,true);L.push([220,410,'Collapse in Germany','sm'],[500,410,'The Great Depression','sm'])}
 else if(i===2){s+=note(200,200,1)+note(240,240,1)+note(280,280,1)+barrow(520,370,1.1);L.push([240,350,'Trillions of marks','sm'],[520,410,'Money worthless','sm'])}
 else if(i===3){s+=brownshirt(240,380,1.4,{arms:'one'})+news(480,260,1.1);L.push([240,410,'Munich, 1923','sm'],[480,350,'A national hero to some','sm'])}
 else{s+=hitler(240,380,1.5,{arms:'one'})+sheet(480,220,1.1)+cross(480,220,46,9);L.push([240,410,'Hitler, 1933','sm'],[480,310,'Versailles to be overthrown','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 5: the first phase of appeasement ---------- */
{
const sl=$('#s5'),G=stage(5);
const steps=[
 {lab:'Two phases',ft:'Appeasement, from the 1920s to 1939',h:'Two phases',p:'Appeasement began in the 1920s and ended in March 1939. In the first phase, to 1937, the British Prime Ministers Ramsay MacDonald and Stanley Baldwin avoided conflict by taking no action when the fascist powers broke the Treaty of Versailles.',w:'The second phase, under Chamberlain, went further.',k:0},
 {lab:'1924',ft:'1924: the Dawes Plan',h:'Easing reparations',p:'The Dawes Plan of 1924 spread out Germany’s reparations and brought it American loans.',w:'Britain hoped a prosperous Germany would be a peaceful one.',k:0},
 {lab:'1925',ft:'1925: the Locarno Treaties',h:'Locarno',p:'At Locarno in 1925 Germany accepted its western borders and the demilitarised Rhineland, and was welcomed back among the powers.',w:'A ‘spirit of Locarno’ seemed to promise peace.',k:0},
 {lab:'1929',ft:'1929: the Young Plan',h:'Reparations reduced',p:'The Young Plan of 1929 reduced Germany’s reparations further.',w:'Britain tried to conciliate Germany step by step.',k:0}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=card(40,60,300,250,'#d6e6c6')+card(380,60,300,250,'#b9cfa6')+umbrella(360,410,1.1);L.push([190,95,'To 1937','yr'],[190,150,'MacDonald and Baldwin','sm'],[190,220,'Do nothing when<br>treaties are broken','sm'],[530,95,'1937 to 1939','yr'],[530,150,'Chamberlain','sm'],[530,220,'Negotiate and<br>give way','sm'])}
 else if(i===1){const P=[[360,90,'United States'],[590,300,'Britain, France'],[130,300,'Germany']];P.forEach(([x,y,t])=>{s+=`<circle cx="${x}" cy="${y}" r="66" fill="#ebe5d8" stroke="${INK}" stroke-width="3"/>`;L.push([x,y,t,'sm'])});
  s+=arr('M310,130L170,250','#2e7d5b',5,'ahg')+arr('M190,320H530','#9b2c12',5,'ahr')+arr('M560,250L410,130','#2f4f93',5);L.push([200,175,'Loans','sm'],[360,345,'Reparations','sm'],[530,175,'War debts','sm'])}
 else if(i===2){s+=table(360,220,90,['#a49aae','#b9cfa6','#b9cfa6','#d9b48a','#e9dccb']);L.push([360,220,'Locarno','dk'],[360,390,'Germany, France, Britain, Italy, Belgium','sm'])}
 else{const b=(x,v,t)=>{const h=v*2.4;s+=`<rect x="${x}" y="${370-h}" width="140" height="${h}" fill="#c0503c" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+70,398,t,'sm'])};b(160,100,'1921 bill');b(420,85,'Young Plan');L.push([360,80,'Reparations cut','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 6: the Great Depression ---------- */
{
const sl=$('#s6'),G=stage(6);
const steps=[
 {lab:'1929',ft:'1929: the Great Depression',h:'A worldwide slump',p:'The Great Depression began in the United States in 1929 and spread across the world in the 1930s.',w:'In many ways it led towards war.'},
 {lab:'Germany',ft:'1. In Germany',h:'Germany',p:'It halted Germany’s recovery and caused mass unemployment, exposing the weakness of the Weimar Republic and helping Hitler’s Nazis to rise.',w:'Without the Depression, Hitler might never have come to power.'},
 {lab:'Tariffs',ft:'2. Economic nationalism',h:'High tariffs',p:'To protect their industries and jobs, nations put up high tariffs and kept their home markets for their own producers.',w:'Trade shrank, and rivalry grew.'},
 {lab:'Arms',ft:'3. Arms for jobs',h:'Rearmament',p:'Nations built arms to reduce unemployment. Germany did so first and on the largest scale, and cut its unemployment sharply; others followed, partly to meet the threat of a rearmed Germany.',w:'An arms race began.'},
 {lab:'Conquest',ft:'4. Expansion as a cure',h:'Militant expansion',p:'Nations turned to conquest to solve their economic crises: Japan in Manchuria, Italy in Ethiopia and Albania, Germany in the Rhineland, Austria and Czechoslovakia.',w:'Each was a stepping stone to the Second World War.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=news(220,260,1.3)+factory(480,380,1.1,true);L.push([220,370,'Wall Street, 1929','sm red'],[480,410,'Factories close worldwide','sm'])}
 else if(i===1){s+=march(150,420,380,(x,y,k)=>man(x,y,k,{coat:'#6b6b6b'}),1.0)+arr('M450,300L540,240','#9b2c12',5,'ahr')+brownshirt(600,380,1.2,{flip:true});L.push([290,410,'Unemployed','sm'],[600,410,'The Nazis','sm'])}
 else if(i===2){s+=`<path d="M360,80V400" stroke="${INK}" stroke-width="12"/>`+ship(180,320,.9,'cargo','#8a8070')+cross(360,220,30,8)+factory(560,380,.9);L.push([180,360,'Imports','sm'],[560,410,'Home producers','sm'])}
 else if(i===3){s+=factory(200,380,1)+arr('M270,300H360','#9b2c12',5,'ahr')+tank2(500,340,1.1)+worker(620,380,1);L.push([200,410,'Arms factories','sm'],[500,410,'Jobs, and weapons','sm'])}
 else{[['1931','Manchuria'],['1935','Ethiopia'],['1936','Rhineland'],['1938','Austria, Sudetenland'],['1939','Albania']].forEach(([y,t],j)=>{const yy=100+j*60;s+=`<circle cx="160" cy="${yy}" r="10" fill="#9b2c12"/>`;L.push([180,yy,`<b>${y}</b> · ${t}`,'lft'])});s+=tank2(560,300,1)}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 7: Manchuria ---------- */
{
const sl=$('#s7'),G=stage(7);
const vM=vW(98,148,54,17);
const steps=[
 {lab:'1931',ft:'September 1931: Japan invades Manchuria',h:'Manchuria seized',p:'In September 1931 Japan invaded Manchuria, in north-east China, to secure a market for its goods and supplies of coal, iron and other minerals.',w:'Manchuria was also a base for expansion into the rest of China.',z:1},
 {lab:'1932',ft:'1932: Manchukuo',h:'A puppet state',p:'Japan turned Manchuria into a puppet state, Manchukuo, in 1932.',w:'A new state, controlled from Tokyo.',z:2},
 {lab:'1933',ft:'1933: the League condemns Japan',h:'Japan leaves the League',p:'The League of Nations condemned the aggression and told Japan to withdraw. Instead Japan left the League and pressed on into China. Neither the League nor the Western democracies did anything.',w:'Their inaction encouraged aggressors in Europe to defy them too.',z:2},
 {lab:'Failure',ft:'The League fails',h:'Why the League failed',p:'The League needed unanimity, had no army of its own, and served the interests of its leading members. It failed in Manchuria and in Abyssinia.',w:'Those failures proved fatal when war came in 1939.',z:2}];
chain(sl,steps,i=>{
 const z=steps[i].z,f=k=>['Japan','North Korea','South Korea'].includes(k)?JPC:k==='China'?CNC:'';
 const mid=WM.h('manchukuo',z===2?JPL:'#f1e6c3');
 let over=i===0?WM.go(G.m,[[129.5,37.5],[126,41],[124,44.5]]):'';
 if(i===3)over+=WM.go(G.m,[[121,41],[117,38.5]]);
 G.world(vM,f,over,WM.lab(vM,[125,46],z===2?'Manchukuo':'Manchuria','tag')+WM.lab(vM,[137,37.6],'Japan','tag sm')+WM.lab(vM,[112,31],'China','tag')+WM.lab(vM,[127.5,39.5],'Korea','tag sm')+WM.mk('tokyo','Tokyo','b','cap')+WM.mk('beijing','Beijing','l','cap'),mid);
});
}

/* ---------- slide 8: Germany rearms ---------- */
{
const sl=$('#s8'),G=stage(8);
const steps=[
 {lab:'Rearming',ft:'Germany rearms',h:'Rearmament unopposed',p:'Britain did not oppose Germany’s rearmament, though it broke the Treaty of Versailles.',w:'Germany rebuilt its army and air force openly from 1935.'},
 {lab:'1935',ft:'June 1935: the Anglo-German Naval Agreement',h:'A navy beyond the treaty',p:'London and Berlin agreed that Germany’s navy could reach 35 per cent of the tonnage of the Royal Navy. Germany was allowed to build a navy beyond the limits set at Versailles.',w:'Britain itself had set aside the treaty.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=fritz(170,380,1.2)+fritz(240,380,1.2)+tank2(450,360,1)+plane2(500,170,1);L.push([205,410,'Soldiers','sm'],[450,410,'Tanks and aircraft','sm'])}
 else{const b=(x,v,t,c)=>{const h=v*2.6;s+=`<rect x="${x}" y="${370-h}" width="150" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+75,398,t,'sm'],[x+75,355-h,v+'%','yr'])};b(150,100,'Royal Navy','#8fa3b8');b(420,35,'German navy','#a49aae')}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 9: the Nazis turn on the Jews ---------- */
{
const sl=$('#s9'),G=stage(9);
const steps=[
 {lab:'The word',ft:'Holocaust: ‘whole’ and ‘burned’',h:'The Holocaust',p:'The Holocaust was the systematic killing of the Jews and of other peoples the Nazis judged inferior. The word comes from the Greek holos, ‘whole’, and kaustos, ‘burned’.',w:'It was the terrible fulfilment of Nazi racial theories.'},
 {lab:'The myth',ft:'The Nazi myth of race',h:'A ‘master race’',p:'The Nazis called the Germanic peoples a ‘master race’ of ‘Aryans’, and most of humanity inferior: Jews, Poles, Russians, Roma, homosexuals, the mentally ill and the sick, who were to be exterminated or enslaved.',w:'There is no such thing as a master race: the theory was a lie.'},
 {lab:'Blame',ft:'Propaganda',h:'Scapegoats',p:'Nazi propaganda blamed the Jews for Germany’s defeat in 1918, for the Treaty of Versailles and for its economic problems.',w:'Hatred was taught as truth.'},
 {lab:'Laws',ft:'1933 to 1939: laws against the Jews',h:'Persecution by law',p:'Once the Nazis were in power, persecution of the Jews became government policy. The Nuremberg Laws and others took away their German citizenship and placed many restrictions on them.',w:'Thousands were forced to emigrate, to France, Britain and the United States.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=card(70,140,250,150,'#e9e2d0')+card(400,140,250,150,'#e9e2d0');L.push([195,190,'holos','big'],[195,250,'‘whole’','sm'],[525,190,'kaustos','big'],[525,250,'‘burned’','sm'])}
 else if(i===1){s+=card(40,60,300,320,'#f3d6d0')+card(380,60,300,320,'#e3ecd8');L.push([190,95,'The Nazi myth','yr'],[530,95,'The facts','yr'],[190,220,'A ‘master race’<br>and ‘inferior’ peoples','sm'],[530,220,'One human species','sm'])}
 else if(i===2){s+=news(220,250,1.2)+arr('M300,250H420','#9b2c12',6,'ahr');L.push([540,180,'Defeat in 1918','sm'],[540,240,'Versailles','sm'],[540,300,'Economic problems','sm'],[360,400,'All blamed on the Jews','sm red'])}
 else{s+=sheet(200,230,1.3,true)+cross(200,230,50,10)+suit(450,380,1.1)+woman(510,380,1.05)+child(560,380)+arr('M600,300H680','#2f4f93',5);L.push([200,330,'Citizenship taken','sm'],[510,410,'Forced to emigrate','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 10: Abyssinia ---------- */
{
const sl=$('#s10'),G=stage(10);
const vA=vW(8,54,36,-4);
const OTH={Egypt:'#e9dccb',Sudan:'#e9dccb',Kenya:'#e9dccb',Somaliland:'#e9dccb',Djibouti:'#e9dccb',Italy:ITC};
const steps=[
 {lab:'Colonies',ft:'Italy’s colonies in Africa',h:'Eritrea and Somalia',p:'Mussolini wanted an empire. Italy already held Eritrea and Somalia in Africa, and Libya, and was waiting for a chance to conquer Abyssinia (Ethiopia).',w:'The Depression gave him a reason: a war would distract Italians from hard times.',e:'#a7c4a0'},
 {lab:'Oct 1935',ft:'October 1935: the invasion',h:'The invasion',p:'Using a border skirmish near Somaliland as an excuse, Mussolini attacked Abyssinia in October 1935.',w:'A member of the League attacked another member.',e:'#a7c4a0'},
 {lab:'Sanctions',ft:'The League’s sanctions',h:'Half-hearted sanctions',p:'The League declared Italy the aggressor and imposed sanctions, but they were ineffective. Britain did little more than send a fleet into the Mediterranean.',w:'Collective security had failed its greatest test.',e:'#a7c4a0'},
 {lab:'1936',ft:'May 1936: an emperor in Rome',h:'Annexed',p:'Italy captured Addis Ababa, annexed Abyssinia, and proclaimed King Victor Emmanuel III Emperor of Ethiopia.',w:'Aggression had paid.',e:'#d9a066'}];
chain(sl,steps,i=>{
 const st=steps[i],f=k=>['Eritrea','Somalia','Libya'].includes(k)?(i===3?'#d9a066':'#e6c9a0'):k==='Ethiopia'?st.e:OTH[k];
 let over='',lab=WM.lab(vA,[17,26],'Libya','tag sm')+WM.lab(vA,[37.2,6.8],'Abyssinia','tag')+WM.lab(vA,[38.4,16.6],'Eritrea','tag sm')+WM.lab(vA,[45.2,1.8],'Somalia','tag sm');
 if(i===1){over=WM.go(G.m,['asmara',[39.0,12.5],[39.3,10.0]])+WM.go(G.m,['mogadishu',[44.5,5.5],[42.5,8.5]]);lab+=WM.mk('walwal','Walwal','b','war')}
 if(i===2)lab+=WM.mk('suez','Suez Canal','r');
 if(i>=1)lab+=WM.mk('addisababa','Addis Ababa','r','cap');
 G.world(vA,f,over,lab);
});
}

/* ---------- slide 11: the Rhineland ---------- */
{
const sl=$('#s11'),G=stage(11);
const steps=[
 {lab:'1919',ft:'The demilitarised Rhineland',h:'A zone without soldiers',p:'The Treaty of Versailles had demilitarised the Rhineland, and Germany had confirmed it in the Locarno Treaties of 1925.',w:'France’s border with Germany was protected by a zone without German troops.'},
 {lab:'Mar 1936',ft:'7 March 1936: the troops march in',h:'The Rhineland remilitarised',p:'Hitler rejected Locarno and sent German troops into the Rhineland in March 1936.',w:'He broke two treaties at once.'},
 {lab:'Reaction',ft:'Britain and France do nothing',h:'‘Their own back yard’',p:'France protested to the League but would not mobilise without British support. The Prime Minister, Stanley Baldwin, said Britain lacked the forces to help, and many Britons felt the Germans were only walking into ‘their own back yard’.',w:'Hitler’s gamble succeeded.'},
 {lab:'Why',ft:'Why Hitler did it',h:'A success to win support',p:'Economic problems at home made a foreign success necessary to restore the Nazi regime’s popularity, and the Rhineland was the easy way to get one.',w:'Each success made the next step easier.'}];
chain(sl,steps,i=>{
 const z=i===0?'url(#hatch)':'#8a5a2b';
 let over=M.bl('b23')+zline(RHINE),lab=M.lab(vDE,[7.0,50.9],'Rhineland','tag')+M.mk('berlin','Berlin','r','cap')+M.lab(vDE,[4.6,48.6],'France','tag');
 if(i===1)over+=go(G.m,[[9.6,50.3],[7.6,50.3]])+go(G.m,[[9.4,51.5],[7.4,51.4]]);
 
 G.map(vDE,EU23({de2:NAZC,saar:NAZC,fr2:ALLC,be:ALLC})+clipTo(['de2','saar'],zone(RHINE,z)),over,lab);
});
}

/* ---------- slide 12: Spain, a republic and a civil war ---------- */
{
const sl=$('#s12'),G=stage(12);
const NAT36=[[-9.6,44.0],[-1.8,43.5],[-1.2,42.7],[-0.4,41.6],[-1.9,41.0],[-3.9,40.6],[-5.7,40.1],[-6.6,38.9],[-6.5,37.8],[-5.4,37.4],[-5.0,36.4],[-6.2,35.8],[-7.6,37.2],[-7.2,38.8],[-7.1,40.3],[-9.2,41.9]];
const steps=[
 {lab:'1931',ft:'1931: the Spanish Republic',h:'A republic',p:'Spain became a republic in 1931.',w:'Old Spain of the Church, the army and the great landowners faced a new democracy.'},
 {lab:'Feb 1936',ft:'1936: the Popular Front',h:'Reforms',p:'In the elections of 1936 the Popular Front, a coalition of the left, defeated the right. Manuel Azaña became President. The government restored political liberties, broke up great estates to give land to the peasants, and improved the lot of industrial workers and miners.',w:'The right and the Falangists, Spain’s fascists, planned its overthrow.'},
 {lab:'July 1936',ft:'July 1936: the generals rebel',h:'The army rebels',p:'In July 1936 the Nationalists, with most of the army and led by General Franco, rose against the government. Spain was split in two.',w:'Three years of brutal civil war followed.'},
 {lab:'Two sides',ft:'Two sides',h:'Democracy against fascism?',p:'The war was seen as a struggle between democracy and fascism, or between revolution and counter-revolution. The right and the Catholics backed the Nationalists to stop communism; the left, intellectuals and trade unions backed the Republic to stop fascism.',w:'It exposed the divisions of all Europe.'},
 {lab:'1939',ft:'1939: Franco wins',h:'A dictatorship',p:'The war ended in 1939 with the victory of the Nationalists and a dictatorship under General Franco.',w:'Fascism had won another victory.'}];
chain(sl,steps,i=>{
 if(i===2||i===4){G.map(vES,EU23({es:'#e9c9b6',pt:NEUC,fr2:'#e3dccb'})+(i===2?clipTo('es',zone(NAT36,'#8a7d4f')):M.rg('es','#8a7d4f')),'',M.mk('madrid','Madrid','r','cap')+M.mk('burgos','Burgos','r')+M.mk('seville','Seville','r')+M.mk('barcelona','Barcelona','l')+(i===2?M.lab(vES,[-6.0,41.6],'Nationalists','tag sm')+M.lab(vES,[-1.6,39.0],'Republic','tag sm'):M.lab(vES,[-3.6,39.0],'Franco’s Spain','tag')));return}
 let s=sheetD(),L=[];
 if(i===0){s+=flag(200,150,['#c4271c','#e2b648','#7a3a8a'],150,96,false)+ballot(470,340,1.2,'#7a3a8a');L.push([275,330,'The Republic','sm'],[470,410,'Elections','sm'])}
 else if(i===1){s+=ballot(150,340,1)+peasant(320,380,1.2)+wheat(390,380,.9)+worker(540,380,1.2);L.push([150,410,'Popular Front wins','sm'],[350,410,'Land','sm'],[540,410,'Workers’ rights','sm'])}
 else{s+=card(40,60,300,330,'#f3d6d0')+card(380,60,300,330,'#e3e0cf');L.push([190,90,'Republicans','yr'],[530,90,'Nationalists','yr'],[190,330,'The left, unions,<br>Soviet help','sm'],[530,330,'Army, Church, Falange,<br>German and Italian help','sm']);s+=worker(190,280,1.1,{rifle:true})+soldier(530,280,1.1)}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 13: Spain, a dress rehearsal ---------- */
{
const sl=$('#s13'),G=stage(13);
const vS=vE(2,44,1050,760);
const steps=[
 {lab:'Help',ft:'Help for Franco',h:'Germany, Italy and Portugal',p:'Germany, Italy and Portugal sent men and weapons to the Nationalists. Germany sent soldiers, air and tank units and its navy; Italy’s navy helped blockade the Republic, and Italy supplied guns, aircraft and tanks.',w:'The fascist powers fought openly for Franco.'},
 {lab:'Testing',ft:'Weapons tested',h:'A testing ground',p:'The war gave the German forces combat experience. They tried out their tank tactics and new weapons, such as the Stuka dive-bombers.',w:'Spain was a ‘dress rehearsal’ for the Second World War.'},
 {lab:'Brigades',ft:'Help for the Republic',h:'The International Brigades',p:'The Soviet Union sent arms, advisers and volunteers to the Republic, and had communist parties recruit the International Brigades of volunteers from many countries. Mexico gave the Republic diplomatic support and shelter for refugees.',w:'Spain became a proxy war.'},
 {lab:'Non-intervention',ft:'Britain and France stay out',h:'Non-intervention',p:'Britain and France followed a policy of non-intervention, to stop the war spreading. In effect it cut the Republic off, while German and Italian help to the rebels went on unchecked. George Orwell wrote that the war was ‘settled in London, Paris, Rome, Berlin – at any rate not in Spain’.',w:'Non-intervention was part of appeasement.'},
 {lab:'Guernica',ft:'Terror and Guernica',h:'Atrocities on both sides',p:'Franco’s forces purged their territory of ‘leftists’, killing trade unionists, intellectuals and voters of the Popular Front; Republican militias killed priests, shopkeepers and industrialists. Towns were bombed from the air, most infamously Guernica.',w:'The bombing of civilians was another rehearsal for the world war.'},
 {lab:'Picasso',ft:'1937: Picasso’s Guernica',h:'A painting against war',p:'Pablo Picasso, the Spanish painter and a founder of Cubism, painted Guernica in 1937. It showed the horror of the bombing to the whole world.',w:'One of the most famous images of war ever made.'}];
chain(sl,steps,i=>{
 if(i===0||i===2){const o=i===0?{de2:NAZC,saar:NAZC,it2:ITC,pt:'#c9b98a',es:'#e9c9b6'}:{su:SOVC,es:'#e9c9b6'};
  const over=i===0?go(G.m,['berlin',[4,47],[-2.0,41.5]])+go(G.m,['rome',[5,40],[-1,39.8]])+go(G.m,['lisbon',[-5.8,40.2]]):go(G.m,['odessa',[25,38],[8,38],[0,39.4]]);
  G.map(vS,EU23(o),M.bl('b23')+over,M.lab(vS,[-3.6,39.6],'Spain','tag')+(i===0?M.mk('berlin','Berlin','r','cap')+M.mk('rome','Rome','r','cap')+M.mk('lisbon','Lisbon','b','cap'):M.lab(vS,[14,36.6],'Soviet aid by sea','tag sm')));return}
 if(i===4){G.map(vES,EU23({es:'#e9c9b6',pt:NEUC,fr2:'#e3dccb'}),'',mkN('guernica2','Guernica, April 1937','b','war big')+M.mk('madrid','Madrid','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=plane2(250,160,1.3)+bomb(300,250,.8)+tank2(480,360,1.1);L.push([250,110,'Dive-bombers','sm'],[480,410,'Tank tactics','sm'])}
 else if(i===3){s+=chamberlain(150,380,1.2)+poilu(230,380,1.2)+`<path d="M300,120V400" stroke="#8a8070" stroke-width="8" stroke-dasharray="14 10"/>`+arr('M620,200H330','#9b2c12',6,'ahr')+cross(450,320,30,8);L.push([190,410,'Britain, France','sm'],[480,170,'Help for Franco gets through','sm red'],[450,380,'The Republic is cut off','sm'])}
 else{s+=canvas(360,230,420,260);L.push([360,400,'Guernica, 1937: Picasso’s protest','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 14: appeasement ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'What',ft:'What appeasement was',h:'Concessions to avoid war',p:'Appeasement was the British, and later French, policy of giving political or material concessions to Germany, Italy and Japan to avoid war, in the hope that the dictators would at last be satisfied.',w:'In the end it was surrender to blackmail, and it failed.'},
 {lab:'1, 3',ft:'1 and 3: no more war',h:'Fear of war',p:'With the First World War fresh in mind, the democracies wanted to avoid another at almost any cost. Public opinion in Britain was strongly pacifist: in 1933 the Oxford Union voted that it would not fight for ‘King and Country’.',w:'Voters would not support a war.'},
 {lab:'2, 9',ft:'2 and 9: Britain could not afford it',h:'Overstretched',p:'British leaders believed they could not afford to rearm on a large scale. The British Empire was overstretched and unready to fight Japan in Asia, Italy in the Mediterranean and Germany in Europe all at once.',w:'Chamberlain appeased, while speeding up rearmament.'},
 {lab:'4, 5',ft:'4 and 5: Germany had a case',h:'A harsh treaty',p:'Many in Britain believed Versailles had been too harsh, that Germany’s grievances were genuine and that Italy had been cheated. Economic co-operation with Germany, they thought, would help both countries and calm German humiliation.',w:'Concessions seemed fair, not weak.'},
 {lab:'6',ft:'6: the League had failed',h:'Personal diplomacy',p:'Collective security, disarmament and sanctions had all failed. Chamberlain believed that by meeting the dictators in person he could control and ‘civilise’ them.',w:'Talks between leaders replaced the League.'},
 {lab:'7, 8',ft:'7 and 8: America, and communism',h:'No help, and a worse enemy',p:'The United States, busy with the Depression, stood aside. And many in the democracies saw fascism as a healthy barrier to communism; some Conservatives feared Stalin more than Hitler, and Japan was seen as a counterweight to Russia.',w:'A strong Germany might stop communism spreading west.'},
 {lab:'1937',ft:'1937 to 1939: Chamberlain',h:'The second phase',p:'From May 1937 the new Prime Minister, Neville Chamberlain, took the initiative, negotiating to find out Hitler’s ‘reasonable claims’ while rearming to deter him. Appeasement reached its climax at Munich and ended in 1939, when Hitler seized Czechoslovakia.',w:'Then Chamberlain turned from appeasement to resistance.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=chamberlain(200,380,1.4)+umbrella(260,300,.9)+arr('M290,260H430','#2f4f93',5)+hitler(530,380,1.4,{flip:true});L.push([360,230,'Concessions','sm'],[200,410,'Chamberlain','sm'],[530,410,'The dictators','sm'])}
 else if(i===1){s+=ruins(180,380,.9)+march(410,620,380,(x,y,k)=>man(x,y,k,{coat:'#5b4a6b'}),1.0);L.push([180,410,'Memories of 1914 to 1918','sm'],[510,410,'‘Not for King and Country’','sm'])}
 else if(i===2){s+=globe(220,230,110,'#b5cbd9');s+=coins(500,330,3)+cross(500,260,40,9);L.push([220,380,'An overstretched empire','sm'],[510,380,'No money to rearm','sm'])}
 else if(i===3){s+=sheet(200,230,1.3)+scales(500,380,.9,-10,'#e6a594','#e9dccb');L.push([200,330,'Versailles: too harsh?','sm'],[500,410,'German grievances','sm'])}
 else if(i===4){s+=hall(180,380,.9)+cross(180,250,50,10)+chamberlain(440,380,1.2)+hitler(560,380,1.2,{flip:true});L.push([180,410,'The League','sm'],[500,410,'Leaders meet in person','sm'])}
 else if(i===5){s+=globe(170,230,80)+cross(170,230,50,9)+hitler(430,380,1.2)+arr('M480,250H580','#9b2c12',5,'ahr')+star(620,240,30,RDF);L.push([170,350,'America stays out','sm'],[520,410,'A barrier to communism?','sm'])}
 else{const X=t=>yx(t,1937,1939.3,100,620);s+=`<path d="M100,230H620" stroke="${INK}" stroke-width="3"/>`;[[1937.4,'May 1937<br>Chamberlain'],[1938.2,'March 1938<br>Austria'],[1938.75,'Sept 1938<br>Munich'],[1939.2,'March 1939<br>Prague']].forEach(([t,e],j)=>{s+=`<circle cx="${X(t)}" cy="230" r="9" fill="#9b2c12"/>`;L.push([X(t),j%2?290:170,e,'sm'])});s+=chamberlain(360,420,.8)}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 15: the Anschluss ---------- */
{
const sl=$('#s15'),G=stage(15);
const steps=[
 {lab:'1919',ft:'1919: union forbidden',h:'Two German states',p:'The Treaties of Versailles and Saint-Germain forbade any political union of Germany and Austria.',w:'Yet many Austrians and Germans wanted union, the Anschluss.'},
 {lab:'Austrian Nazis',ft:'1934 to 1938: Austria under pressure',h:'A plebiscite',p:'Austrian Nazis held huge demonstrations demanding union, and had attempted a putsch in 1934. To forestall Hitler, the Austrian Chancellor Schuschnigg called a plebiscite on independence for 13 March 1938.',w:'Hitler feared the vote would go against him.'},
 {lab:'12 March',ft:'12 March 1938: the troops march in',h:'Austria annexed',p:'Hitler sent German troops into Austria on 12 March, ‘to help the brother Germans in distress’, and annexed it. Economic motives played a part: Austria’s resources were to be used for Germany.',w:'His greatest success so far, without a shot fired.'},
 {lab:'Reaction',ft:'The world looks on',h:'Only protests',p:'Britain and France only protested. Chamberlain told Parliament that nothing could have stopped it without the use of force. Many in Britain saw it as a natural union of Germans.',w:'Hitler concluded he could be more aggressive still.'}];
chain(sl,steps,i=>{
 const o={de2:NAZC,saar:NAZC,at:i>=2?NAZC:'#e3cfa3',cs:CZC};
 let over=M.bl('b23'),lab=M.mk('vienna','Vienna','r','cap big')+M.mk('berlin','Berlin','r','cap')+M.lab(vCE,[10.2,51.6],'Germany','tag')+M.lab(vCE,[14.6,47.4],'Austria','tag sm');
 if(i===2)over+=go(G.m,[Q('munich'),Q('linz2'),'vienna']);
 G.map(vCE,EU23(o),over,lab);
});
}

/* ---------- slide 16: the Sudeten crisis ---------- */
{
const sl=$('#s16'),G=stage(16);
const HUNS=[[17.0,47.7],[22.6,48.1],[22.6,48.55],[20.0,48.6],[18.4,48.25],[17.2,48.1]];
const RUTH=[[22.1,47.8],[24.8,47.8],[24.8,49.2],[22.1,49.2]];
const TESC=[[18.3,49.55],[18.95,49.55],[18.95,49.95],[18.3,49.95]];
const steps=[
 {lab:'Peoples',ft:'The peoples of Czechoslovakia',h:'A state of many nations',p:'The peace settlements left many minorities in the wrong states. Czechoslovakia, made from the old Austria-Hungary, held Czechs, Slovaks, Germans, Hungarians, Poles and Ruthenians.',w:'In an age of ethnic nationalism, such a state was bound to be unstable.'},
 {lab:'Surrounded',ft:'1938: almost surrounded',h:'Next in line',p:'With Austria part of Germany, Czechoslovakia was almost surrounded, and could be attacked from the west, north and south. Hitler wanted it for his Reich and its living space, and hated it as a democracy and a product of Versailles.',w:'He began with the Sudetenland.'},
 {lab:'Sudetenland',ft:'The Sudetenland',h:'The Sudeten crisis',p:'The Sudetenland had a large German population and much of the country’s industry. Encouraged by Germany, the Sudeten Nazis under Konrad Henlein accused the Czech government of persecution and demanded autonomy; Hitler demanded the Sudetenland for the Reich.',w:'Clashes between Germans and Czechs brought Europe to the edge of war.'},
 {lab:'France',ft:'France’s promise',h:'An ally that could not help',p:'France had promised Czechoslovakia support against Germany in 1924, but, divided and in economic trouble, it was in no state to fight.',w:'The alliance proved worthless.'},
 {lab:'Britain',ft:'Britain: ‘a faraway country’',h:'Not worth a war',p:'Britain had no treaty with Czechoslovakia, and its forces were not ready. Chamberlain asked on the radio why Britain should be digging trenches and trying on gas masks ‘because of a quarrel in a faraway country between people of whom we know nothing’.',w:'Many thought Hitler only wanted self-determination for the Germans.'}];
chain(sl,steps,i=>{
 if(i>=3){let s=sheetD(),L=[];
  if(i===3){s+=poilu(220,380,1.4)+sheet(400,220,1,true)+cross(400,220,44,9)+man(560,380,1.2,{coat:'#6f7563',hat:'cap',hatc:'#6f7563',flip:true});L.push([220,410,'France','sm'],[400,310,'Treaty of 1924','sm'],[560,410,'Czechoslovakia','sm'])}
  else{s+=chamberlain(200,380,1.4)+radio(330,380,.9)+mask(520,240,1.2)+`<path d="M440,400H640" stroke="#8a6a4a" stroke-width="16"/>`;L.push([200,410,'Chamberlain’s broadcast','sm'],[540,410,'Trenches and gas masks','sm'])}
  G.dia(DW,DH,s,labs(L));return}
 const o={de2:NAZC,saar:NAZC,at:NAZC,cs:'#dfe9c9'};
 let rg=EU23(o),lab=M.mk('prague','Prague','b','cap')+M.mk('berlin','Berlin','r','cap')+M.mk('vienna','Vienna','r','cap');
 if(i===0){rg+=clipTo('cz',band(BOHBOX,CZCORE,'#e6a594'))+clipTo('cs',zone(HUNS,'#e3cfa3')+zone(RUTH,'#d0c3e0')+zone(TESC,'#e8d49a'));lab=M.lab(vCE,[13.3,50.8],'Germans','tag sm')+M.lab(vCE,[14.6,49.65],'Czechs','tag sm')+M.lab(vCE,[19.0,49.15],'Slovaks','tag sm')+M.lab(vCE,[18.6,48.0],'Hungarians','tag sm')+M.lab(vCE,[24.2,48.4],'Ruthenians','tag sm')}
 if(i===1)lab+=M.lab(vCE,[10.2,51.6],'Germany','tag');
 if(i===2){rg+=clipTo('cz',band(BOHBOX,CZCORE,'#e6a594'));lab+=M.lab(vCE,[13.2,50.75],'Sudetenland','tag sm')}
 G.map(vCE,rg,M.bl('b23'),lab);
});
}

/* ---------- slide 17: Munich ---------- */
{
const sl=$('#s17'),G=stage(17);
const steps=[
 {lab:'29 Sept',ft:'29 September 1938: the Munich Conference',h:'Four powers decide',p:'Facing war, Chamberlain negotiated with Hitler, who agreed to a four-power conference. At Munich, Hitler, Mussolini, Chamberlain and the French Prime Minister Daladier decided to hand the Sudetenland to Germany, and guaranteed the rest of Czechoslovakia.',w:'Another capitulation by Britain and France.'},
 {lab:'Betrayal',ft:'The ‘Munich betrayal’',h:'Not even invited',p:'Czechoslovakia was not invited; its representatives waited outside to hear their fate. They were told that if they refused, Britain and France would not help them. The Czechs accepted under protest.',w:'The Czechs called it the Munich betrayal.'},
 {lab:'Losses',ft:'What Czechoslovakia lost',h:'Defenceless',p:'Czechoslovakia lost its defensible border with Germany and its fortifications, 70 per cent of its iron and steel industry, 70 per cent of its electric power, and more than 3 million people.',w:'What was left could not defend itself.'},
 {lab:'‘Peace’',ft:'‘Peace for our time’',h:'A hero’s welcome',p:'Chamberlain returned claiming ‘peace for our time’, to a rapturous welcome. Britain gained time to rearm. Hitler concluded that the democracies would never oppose him: ‘they are little worms,’ he later told his commanders, ‘I saw them in Munich.’',w:'Munich became a byword for the futility of appeasing dictators.'},
 {lab:'Churchill',ft:'Winston Churchill’s verdict',h:'‘War and dishonour’',p:'Winston Churchill called Munich ‘a total and unmitigated defeat’, and told Chamberlain: ‘You were given the choice between war and dishonour. You chose dishonour and you will have war.’ Critics argue it would have been better to fight in 1938, when the Czechs had a modern army and were ready to fight.',w:'The prophecy soon came true.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vCE,EU23({de2:NAZC,saar:NAZC,at:NAZC,cs:CZC})+clipTo('cz',band(BOHBOX,CZCORE,NAZC)),M.bl('b23'),M.mk('prague','Prague','b','cap')+M.lab(vCE,[12.6,51.15],'Sudetenland to Germany','tag sm')+M.lab(vCE,[20.8,48.85],'What was left','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=table(360,210,90,['#584a5e',ITC,'#8fa3b8','#a7c4a0']);s+=hitler(100,395,.9)+man(235,395,.9,{coat:'#1d1d22'})+chamberlain(485,395,.9)+suit(620,395,.9);L.push([100,412,'Hitler','sm'],[235,412,'Mussolini','sm'],[485,412,'Chamberlain','sm'],[620,412,'Daladier','sm'],[360,210,'Munich','dk'])}
 else if(i===1){s+=`<rect x="80" y="100" width="300" height="240" rx="8" fill="#e9dccb" stroke="${INK}" stroke-width="3"/><rect x="330" y="200" width="20" height="140" fill="#8a6a4a"/>`+suit(160,320,.8)+suit(230,320,.8)+suit(300,320,.8)+man(500,380,1.2,{coat:'#6f7563'})+man(570,380,1.2,{coat:'#6f7563'});L.push([230,90,'The conference','sm'],[535,410,'The Czechs, outside','sm'])}
 else if(i===3){s+=chamberlain(220,380,1.5,{arms:'one'})+sheet(270,150,.5)+march(400,620,380,(x,y,k)=>man(x,y,k,{arms:'up',coat:['#5b6a8a','#6b5a4a','#5a6b4a'][Math.round(x)%3]}),.8);L.push([220,410,'‘Peace for our time’','sm'],[510,410,'A rapturous welcome','sm'])}
 else{s+=churchill(220,380,1.5)+sheet(460,230,1.1)+cross(460,230,46,9);L.push([220,410,'Churchill','sm'],[460,330,'‘Total and unmitigated defeat’','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 18: from Prague to the pact ---------- */
{
const sl=$('#s18'),G=stage(18);
const vS=vE(22,54,1000,800);
const steps=[
 {lab:'Mar 1939',ft:'March 1939: Prague',h:'Czechoslovakia seized',p:'Hitler encouraged the Slovaks to demand independence and pressed the Czech President, Hácha, to ask for German help ‘to restore order’. In March 1939 German troops occupied the rest of Czechoslovakia.',w:'Hitler had broken his promise at Munich.'},
 {lab:'Resistance',ft:'The end of appeasement',h:'No longer self-determination',p:'This time Hitler could not claim to be uniting Germans: he wanted to dominate Europe. Chamberlain turned from appeasement to resistance, and France agreed.',w:'Europe’s statesmen now saw his real aims.'},
 {lab:'Memel',ft:'March 1939: Memel',h:'Memel',p:'Hitler next took the Lithuanian port of Memel, with its large German population, by an ultimatum that Lithuania accepted as a ‘necessary evil’.',w:'Danzig and the Polish Corridor were the obvious next targets.'},
 {lab:'Poland',ft:'Danzig, the Corridor and the guarantee',h:'Britain stands by Poland',p:'In April 1939 Hitler demanded Danzig and the Polish Corridor. Britain promised to support Poland, and Britain, France and Poland formally guaranteed one another’s independence.',w:'War was now on the horizon.'},
 {lab:'23 Aug',ft:'23 August 1939: the Nazi–Soviet Pact',h:'Hitler and Stalin',p:'Germany and Russia signed a non-aggression pact in Moscow. A secret section divided Poland between them and gave Russia control of Finland and the Baltic states. Stalin gained time, distrusted Britain and France after Munich, and feared they would turn Hitler east.',w:'Hitler was free to attack Poland.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vS,EU23({de2:NAZC,saar:NAZC,at:NAZC,lt2:SOVL,pl:'#e3dccb',su:SOVC,fi:SOVL,ee:SOVL,lv:SOVL})+M.rg('cz',NAZC)+M.rg('pl39g','#ddd2e6')+M.rg('pl39s',SOVL)+M.rg('bess',SOVL),M.bl('b23'),M.lab(vS,[26,58.6],'Soviet sphere','tag')+M.lab(vS,[16.5,51.2],'German sphere','tag sm')+M.mk('moscow','Moscow','l','cap')+M.mk('berlin','Berlin','l','cap'));return}
 const o={de2:NAZC,saar:NAZC,at:NAZC,cs:'#e3dccb',memel:i>=2?NAZC:'',pl:i>=3?ALLC:POLC,gb2:i===1||i===3?ALLC:'',fr2:i===1||i===3?ALLC:''};
 let rg=EU23(o)+M.rg('cz',NAZC)+M.rg('sk','#d8cfe0'),lab=M.mk('berlin','Berlin','l','cap');
 if(i===0)lab+=M.mk('prague','Prague','r','cap big');
 if(i===2)lab+=M.mk('memel','Memel','r','big');
 if(i===3){rg+=zone(DANZIG,'#c0503c');lab+=M.mk('danzig','Danzig','r','big')+M.mk('warsaw','Warsaw','r','cap')}
 G.map(i===1?vEU:vS,rg,M.bl('b23'),lab+(i===1?M.mk('london','London','l','cap')+M.mk('paris','Paris','l','cap'):''));
});
}

/* ---------- slide 19: Poland, the phoney war and Finland ---------- */
{
const sl=$('#s19'),G=stage(19);
const MAG=[[7.6,47.6],[7.8,48.3],[8.2,48.97],[7.4,49.15],[6.8,49.15],[6.4,49.47],[5.8,49.55]];
const SIEG=[[7.7,47.7],[8.0,48.4],[8.4,49.0],[7.6,49.25],[6.95,49.35],[6.5,49.8],[6.35,50.3],[6.1,50.8],[6.05,51.4],[6.15,51.85]];
const vF=vE(28,61,520,520);
const steps=[
 {lab:'1 Sept',ft:'1 September 1939: Poland invaded',h:'The invasion',p:'Sure that Britain and France would not intervene and that Russia was neutral, Hitler expected Poland to give in. Poland refused to negotiate, and on 1 September German tanks crossed the Polish border.',w:'The immediate cause of the Second World War.'},
 {lab:'September',ft:'September 1939: Poland divided',h:'War, and a lightning conquest',p:'Britain and France declared war on 3 September. Using Blitzkrieg, Hitler conquered Poland within a month, and on 29 September it was divided between Germany and the Soviet Union, as agreed in the pact.',w:'Poland disappeared from the map.'},
 {lab:'Phoney war',ft:'The Maginot and Siegfried Lines',h:'The ‘phoney war’',p:'For about six months there was no large-scale fighting in the west. The French sat behind their Maginot Line and the Germans behind their Siegfried Line, each waiting for the other to attack.',w:'The Germans called it the Sitzkrieg, the ‘sitting war’.'},
 {lab:'Finland',ft:'1939 to 1940: the Winter War',h:'The Winter War',p:'Stalin turned on the countries north of Poland. The Baltic states had to accept Soviet bases and were annexed in 1940. Finland fought hard, but in March 1940 had to make peace and give up territory.',w:'The Red Army’s heavy losses made Hitler think it weak.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vWE,EU23({de2:NAZC,saar:NAZC,fr2:ALLC,be:NEUC,nl:NEUC,lu:NEUC}),M.bl('b23')+`<path class="front al" d="${line(M.P(...MAG))}"/><path class="front de" d="${line(M.P(...SIEG))}"/>`,M.lab(vWE,[4.4,48.7],'Maginot Line','tag sm')+M.lab(vWE,[8.4,50.6],'Siegfried Line','tag sm'));return}
 if(i===3){G.map(vF,EU23({fi:'#d6e6c6',su:SOVC,ee:SOVL,lv:SOVL,lt2:SOVL,se:NEUC}),M.bl('b23')+go(G.m,[[30.3,59.9],[29.0,60.6]],'su')+go(G.m,[[33.5,63.5],[29.5,64.2]],'su'),M.mk('helsinki','Helsinki','l','cap')+mkN('leningrad','Leningrad','r','cap')+M.lab(vF,[26,63],'Finland','tag')+M.lab(vF,[25,57.6],'Baltic states','tag sm'));return}
 let rg=i===1?EU39({de39:NAZC,pl39g:'#b8aec4',pl39s:SOVC,su:SOVC,sk:'#d8cfe0'}):EU23({de2:NAZC,saar:NAZC,at:NAZC,memel:NAZC,pl:POLC,su:SOVC})+M.rg('cz',NAZC)+M.rg('sk','#d8cfe0'),over=M.bl('b23');
 over+=go(G.m,[[16.2,53.6],[18.6,53.0],[20.6,52.4]])+go(G.m,[[21.0,53.9],[21.0,52.6]])+go(G.m,[[18.2,50.6],[19.9,50.1],[23.5,49.9]]);
 if(i===1)over+=go(G.m,[[28.5,53.6],[24.2,52.6]],'su');
 G.map(vPL,rg,over,M.mk('warsaw','Warsaw','r','cap')+M.mk('berlin','Berlin','r','cap')+(i===1?M.lab(vPL,[17.2,51.4],'German','tag sm')+M.lab(vPL,[26.5,52.7],'Soviet','tag sm'):M.lab(vPL,[20.6,51.0],'Poland','tag')));
});
}

/* ---------- slide 20: Norway, Dunkirk and the fall of France ---------- */
{
const sl=$('#s20'),G=stage(20);
const B40=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,sk:'#d8cfe0',gb2:ALLC,it2:ITC},o));
const steps=[
 {lab:'9 April',ft:'9 April 1940: Denmark and Norway',h:'Blitzkrieg again',p:'On 9 April 1940 Hitler started the Blitzkrieg again and conquered Denmark and Norway.',w:'Germany secured the North Sea coast and the route of Swedish iron ore.'},
 {lab:'May',ft:'May 1940: through the Ardennes',h:'The attack in the West',p:'In May the Germans attacked Holland, Belgium and Luxembourg, came through the dense Ardennes forest into France, and raced across northern France to the sea, trapping the Allied armies at Dunkirk.',w:'The Allies had expected the attack further north.'},
 {lab:'Dunkirk',ft:'Late May and June 1940: Dunkirk',h:'The Dunkirk rescue',p:'Under constant German air attack, some 338,000 British and French troops were ferried across the Channel to safety. Churchill spoke of the ‘Dunkirk spirit’.',w:'An army was saved to fight again.'},
 {lab:'June',ft:'June 1940: France falls',h:'France signs',p:'The Germans swept south and took Paris on 14 June. On 22 June France signed an armistice at Compiègne, in the railway carriage of the armistice of 1918. Germany occupied the north and the coast; in the south a puppet government at Vichy under Marshal Pétain collaborated with the Germans.',w:'In six weeks France was beaten.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vNO,B40({dk2:OCCC,no:OCCC,se:NEUC,fi:NEUC}),M.bl('b23')+go(G.m,[Q('kiel'),'kristiania'])+go(G.m,[Q('kiel'),[6.5,58.0],'bergen'])+go(G.m,[[8.5,55.5],[6.0,62],[14.5,68.0],Q('narvik')]),mkN('narvik','Narvik','l','big')+M.mk('kristiania','Oslo','r','cap')+M.mk('copenhagen','Copenhagen','r','cap')+M.lab(vNO,[16.5,64.0],'Sweden','tag sm'));return}
 let rg,over=M.bl('b23'),lab='',v=vWE;
 if(i===1){rg=B40({nl:'#e3dccb',be:'#e3dccb',lu:'#e3dccb',fr2:ALLC});over+=go(G.m,[[7.0,51.8],[5.0,52.0]])+go(G.m,[[6.6,50.9],[4.5,50.8]])+go(G.m,[[6.3,50.1],'sedan',[2.8,50.0],[1.6,50.2]]);lab=M.mk('sedan','Sedan','l','war')+M.lab(v,[5.7,50.2],'Ardennes','tag sm')+M.mk('paris','Paris','r','cap')}
 if(i===2){rg=B40({nl:OCCC,be:OCCC,lu:OCCC,fr2:ALLC});over+=`<path class="route on" pathLength="1" d="${route(M.P('dunkirk','dover'))}"/>`;lab=M.mk('dunkirk','Dunkirk','r','big')+M.mk('dover','Dover','l')+M.mk('paris','Paris','r','cap')}
 if(i===3){v=vE(2.5,46.8,540,520);rg=B40({nl:OCCC,be:OCCC,lu:OCCC,fr2:'#e3dccb',es:NEUC,ch:NEUC})+clipTo('fr2',zone(OCC40,OCCC));lab=M.mk('paris','Paris','r','cap')+mkN('vichy','Vichy','r','cap')+M.lab(v,[0.6,48.6],'Occupied','tag sm')+M.lab(v,[3.6,44.4],'Vichy France','tag sm')}
 G.map(v,rg,over,lab);
});
}

/* ---------- slide 21: why France fell ---------- */
{
const sl=$('#s21'),G=stage(21);
const steps=[
 {lab:'Divided',ft:'A divided nation',h:'Right against left',p:'France was bitterly divided between right and left. Parts of the right admired Hitler as a man of destiny and wanted an agreement with him; the communists opposed the war because of the pact between Hitler and Stalin.',w:'Political quarrels had destroyed the will to fight.'},
 {lab:'Maginot',ft:'Behind the Maginot Line',h:'Waiting behind a wall',p:'The French command was content to sit behind the Maginot Line, and did not move troops to block the Germans on the River Meuse.',w:'The Germans went round the end of the line.'},
 {lab:'Command',ft:'Equal in arms, not in command',h:'A new kind of war',p:'France had as many aircraft and tanks as Germany, but its commanders did not match the Germans, who had mastered the psychology and the technology of motorised warfare.',w:'Speed and concentration beat numbers.'},
 {lab:'De Gaulle',ft:'Charles de Gaulle and Free France',h:'Free France',p:'General Charles de Gaulle escaped to London, set up a government in exile and led the Free French forces until France was liberated in 1944.',w:'France fought on outside France.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=card(40,60,300,320,'#e9dccb')+card(380,60,300,320,'#f3d6d0')+suit(190,300,1.2,{hat:'top'})+worker(530,300,1.2);L.push([190,95,'The right','yr'],[530,95,'The communists','yr'],[190,350,'Admired Hitler','sm'],[530,350,'Followed the pact','sm'])}
 else if(i===1){s+=`<rect x="300" y="90" width="40" height="190" fill="#8a8f96" stroke="${INK}" stroke-width="3"/>`+poilu(430,280,1)+poilu(490,280,1)+arr('M200,320Q320,370 460,330','#9b2c12',6,'ahr')+tank2(150,300,.7);L.push([320,70,'Maginot Line','sm'],[460,305,'The French wait','sm'],[320,395,'… the Germans go round','sm red'])}
 else if(i===2){const b=(x,v,t,c)=>{const h=v*2.2;s+=`<rect x="${x}" y="${360-h}" width="110" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+55,385,t,'sm'])};b(90,100,'France','#8fa3b8');b(280,100,'Germany','#a49aae');L.push([235,95,'Tanks','yr']);s+=tank2(560,260,.9)+plane2(570,150,.8);L.push([560,330,'Speed and surprise','sm'])}
 else{s+=man(240,380,1.6,{coat:'#6b6248',hat:'kepi'})+flag(420,150,['#2f4f93','#fbf7ee','#c4271c'],140,90);L.push([240,410,'De Gaulle in London','sm'],[490,340,'Free French','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 22: Churchill ---------- */
{
const sl=$('#s22'),G=stage(22);
const steps=[
 {lab:'Alone',ft:'Summer 1940: Britain alone',h:'Alone',p:'With France defeated, Britain was the only country still at war with the Nazis, and Hitler expected it to surrender.',w:'Its new Prime Minister refused.'},
 {lab:'Speeches',ft:'‘We shall never surrender’',h:'Churchill’s speeches',p:'Winston Churchill declared that the British would fight on the beaches, on the landing grounds, in the fields and in the streets, and would never surrender. He called Nazism ‘a monstrous tyranny, never surpassed in the dark, lamentable catalogue of human crime’.',w:'His words held the nation together.'},
 {lab:'The man',ft:'Winston Churchill (1874 to 1965)',h:'An opponent of appeasement',p:'Churchill, a Conservative who had served as a Liberal in the government of the First World War, had opposed appeasement and called for rearmament in the 1930s. He replaced Chamberlain as Prime Minister in May 1940.',w:'He had been right about Hitler.'},
 {lab:'Coalition',ft:'A national government',h:'All parties together',p:'He led a national government of Conservatives, Liberals and Labour. Though he had a speech defect as a boy, he became a compelling orator and used the radio to speak to his people.',w:'The whole nation was united for the war.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=waves(200,DW,'#b5cbd9')+`<path d="M150,160Q200,90 250,130Q300,200 260,260Q200,300 170,240Z" fill="#b9cfa6" stroke="${INK}" stroke-width="3"/><path d="M400,120H700V420H360Q380,260 400,120Z" fill="#a49aae" stroke="${INK}" stroke-width="3"/>`;L.push([210,200,'Britain','sm'],[540,260,'Occupied Europe','sm'])}
 else if(i===1){s+=churchill(220,380,1.5,{arms:'one'})+mic(330,380,1.1)+radio(520,360,1.1);L.push([220,410,'Churchill','sm'],[520,400,'Heard in every home','sm'])}
 else if(i===2){s+=churchill(200,380,1.5)+chamberlain(470,380,1.3)+arr('M300,250H400','#2f4f93',5);L.push([200,410,'Churchill','sm'],[470,410,'Chamberlain, replaced','sm'])}
 else{s+=churchill(360,380,1.3)+man(170,380,1.2,{coat:'#c49a3a'})+man(550,380,1.2,{coat:'#c4271c'});L.push([170,410,'Liberals','sm'],[360,410,'Conservatives','sm'],[550,410,'Labour','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 23: the Battle of Britain ---------- */
{
const sl=$('#s23'),G=stage(23);
const vB=vE(0.5,51.6,480,400);
const B40=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,gb2:ALLC,fr2:OCCC,be:OCCC,nl:OCCC,lu:OCCC,ie:NEUC},o));
const steps=[
 {lab:'Sea Lion',ft:'Operation Sea Lion',h:'Invasion planned',p:'Hitler planned to land more than 250,000 soldiers in England, an operation code-named Sea Lion. First he had to control the Channel by destroying the British air force and navy.',w:'The battle would be fought in the air.'},
 {lab:'Airfields',ft:'Summer 1940: the airfields',h:'The air battle',p:'German bombers attacked British airfields, aircraft factories and naval bases. British fighter pilots fought back in ‘dogfights’ with hundreds of aircraft above southern England.',w:'The Royal Air Force had to survive to stop an invasion.'},
 {lab:'The Blitz',ft:'From September 1940: the cities',h:'The Blitz',p:'From September 1940 the German air force bombed London and other cities, to break British morale.',w:'The cities suffered, but the RAF recovered.'},
 {lab:'Losses',ft:'Aircraft lost in the Battle of Britain',h:'Heavy German losses',p:'Britain lost 792 aircraft, the Germans 1,389. Hitler postponed the invasion in September 1940 and turned to the Mediterranean and Eastern Europe.',w:'Hitler’s first defeat.'},
 {lab:'Radar',ft:'Radar and codes',h:'Technology',p:'A network of radar stations warned the British of German aircraft on their way, and the Enigma code machine, smuggled into Britain, helped them read German messages. German fighters could stay in the air only about 90 minutes, so they had little time over England.',w:'Technology and skill beat numbers.'},
 {lab:'The few',ft:'‘So much owed by so many to so few’',h:'The few',p:'The skill and courage of the fighter pilots, and Churchill’s leadership, carried Britain through. In August 1940 Churchill said: ‘Never in the field of human conflict was so much owed by so many to so few.’',w:'A tribute to the pilots of the RAF.'}];
chain(sl,steps,i=>{
 if(i<3){let over=M.bl('b23'),lab=M.mk('london','London','r','cap big');
  if(i===0)over+=`<path class="route dash on" d="${route(M.P([1.6,50.7],[0.5,50.85]))}"/><path class="route dash on" d="${route(M.P([2.4,51.0],[1.3,51.2]))}"/><path class="route dash on" d="${route(M.P([-1.0,49.6],[-0.8,50.7]))}"/>`;
  if(i===1){over+=go(G.m,[[2.5,50.4],[0.2,51.2]])+go(G.m,[[3.0,50.9],[0.9,51.5]]);lab+=M.lab(vB,[-1.0,51.0],'Airfields','tag sm')}
  if(i===2){over+=go(G.m,[[2.5,50.4],'london'])+go(G.m,[[1.0,49.6],Q('coventry')])+go(G.m,[[-2.0,48.8],Q('plymouth2')]);lab+=mkN('coventry','Coventry','r')+mkN('liverpool2','Liverpool','l')+mkN('plymouth2','Plymouth','l')}
  G.map(vB,B40(),over,lab+M.lab(vB,[-2.2,52.6],'Britain','tag')+M.lab(vB,[2.8,49.3],'Occupied France','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===3){const b=(x,v,t,c)=>{const h=v/1389*270;s+=`<rect x="${x}" y="${370-h}" width="150" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+75,398,t,'sm'],[x+75,355-h,v.toLocaleString('en-GB'),'yr'])};b(150,792,'British aircraft lost',ALLC);b(420,1389,'German aircraft lost',NAZC)}
 else if(i===4){s+=radar(200,380,1.4)+`<path d="M240,190Q330,160 420,190" fill="none" stroke="#2e7d5b" stroke-width="4" stroke-dasharray="8 6"/>`+plane2(500,180,.8)+`<rect x="440" y="290" width="160" height="90" rx="6" fill="#6b5a3a" stroke="${INK}" stroke-width="3"/>`+[0,1,2].map(j=>`<circle cx="${480+j*40}" cy="320" r="12" fill="#d8cfb8" stroke="${INK}" stroke-width="2"/>`).join('');L.push([200,410,'Radar station','sm'],[520,410,'Enigma, read in secret','sm'])}
 else{s+=plane2(200,150,1.2,'#8fa3b8')+plane2(380,110,1,'#8fa3b8')+plane2(520,180,1.1,'#8fa3b8')+man(360,380,1.2,{coat:'#5b6a8a',hat:'cap',hatc:'#5b6a8a'});L.push([360,410,'An RAF pilot','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 24: Italy enters the war ---------- */
{
const sl=$('#s24'),G=stage(24);
const vN=vE(20,33.5,900,520);
const B=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,it2:ITC,lby:'#e6c9a0',alb:ITC,dod:'#e6c9a0',eg:ALLC,gb2:ALLC,fr2:OCCC,naf:'#e3dccb'},o));
const steps=[
 {lab:'June 1940',ft:'June 1940: Italy declares war',h:'Mussolini joins in',p:'Mussolini, Hitler’s ally, had stayed neutral. When France was falling, not wanting to be outdone, he declared war on Britain and France.',w:'He hoped for easy gains.'},
 {lab:'Sept 1940',ft:'September 1940: into Egypt',h:'Into Egypt',p:'In September 1940 an Italian army from Libya pushed 60 miles into British-held Egypt.',w:'The Suez Canal seemed under threat.'},
 {lab:'Winter',ft:'Winter 1940 to 1941: driven back',h:'Defeat',p:'The British soon drove the Italians out of Egypt and back into Libya, taking more than 130,000 prisoners. Mussolini became an embarrassing ally.',w:'Hitler had to rescue his partner.'},
 {lab:'Rommel',ft:'1941: the Afrika Korps',h:'Rommel',p:'Hitler sent a crack tank force, the Afrika Korps under General Erwin Rommel, which drove the British back out of Libya.',w:'The desert war went on for two more years.'}];
chain(sl,steps,i=>{
 let over=M.bl('b23'),lab=M.lab(vN,[17,29.5],'Libya','tag sm')+M.lab(vN,[29.5,28.0],'Egypt','tag sm');
 if(i===1)over+=go(G.m,[Q('tobruk'),Q('sidibarrani')]);
 if(i===2)over+=go(G.m,[Q('sidibarrani'),Q('tobruk'),Q('benghazi'),[19.5,30.6]],'al');
 if(i===3)over+=go(G.m,[[19.5,30.6],Q('benghazi'),[24.8,31.6]]);
 if(i>=1)lab+=mkN('tobruk','Tobruk','b')+(i===1?mkN('sidibarrani','Sidi Barrani','t','war'):'');
 G.map(vN,B(),over,lab+M.lab(vN,[17,34.8],'Mediterranean Sea','sea'));
});
}

/* ---------- slide 25: why Hitler attacked the Soviet Union ---------- */
{
const sl=$('#s25'),G=stage(25);
const B41=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,sk:NAZC,hu:'#c4b9cc',ro2:'#c4b9cc',bg2:'#c4b9cc',it2:ITC,yu:'#e3dccb',gr2:GRC,alb:ITC,tur:NEUC},o));
const steps=[
 {lab:'1, 2',ft:'1 and 2: living space and race',h:'Lebensraum',p:'Hitler had always meant to build his thousand-year Reich on the land between the Vistula and the Urals, conquered and colonised by the German ‘master race’, with the Jews exterminated and the Slavs enslaved.',w:'This was the core of Nazi ideology.'},
 {lab:'3',ft:'3: resources',h:'Russia’s riches',p:'He believed Russia’s vast resources would make Germany invulnerable, able to ‘wage wars against whole continents’.',w:'Grain from Ukraine and oil from the Caucasus.'},
 {lab:'4, 5',ft:'4 and 5: communism and fear',h:'Communism, and fear of attack',p:'He hated communism and wanted to destroy it, and he feared a Russian attack while Germany was still fighting in the west. Many historians see the invasion as Hitler’s greatest mistake.',w:'For Hitler, the war in Russia was ‘the be-all and end-all of Nazism’.'},
 {lab:'Balkans',ft:'Early 1941: securing the Balkans',h:'The Balkan flank',p:'By early 1941, by threats of force, Hitler had brought Bulgaria, Romania and Hungary into the Axis. In April 1941 he attacked and defeated Greece and Yugoslavia. In Yugoslavia, resistance fighters led by Josip Broz Tito fought the occupiers for the rest of the war.',w:'His southern flank was secure for the invasion.'}];
chain(sl,steps,i=>{
 if(i===3){G.map(vBK,B41(),M.bl('b23')+go(G.m,[[15.8,46.6],[20.4,44.8]])+go(G.m,[[23.3,42.4],[21.6,41.3],[22.8,39.4],[23.7,38.0]]),M.mk('belgrade','Belgrade','r','cap')+M.mk('athens','Athens','r','cap')+M.lab(vBK,[18.6,43.8],'Yugoslavia','tag sm')+M.lab(vBK,[22.0,39.4],'Greece','tag sm')+M.lab(vBK,[25.0,45.8],'Romania','tag sm')+M.lab(vBK,[25.3,42.8],'Bulgaria','tag sm')+M.lab(vBK,[19.3,47.0],'Hungary','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=hitler(130,380,1.2)+arr('M200,250H330','#9b2c12',5,'ahr')+march(400,620,380,(x,y,k)=>peasant(x,y,k),.8);L.push([450,410,'German settlers, Vistula to Urals','sm'])}
 else if(i===1){s+=wheat(240,380,1.4)+barrel(450,380,1.2)+factory(600,380,.7);L.push([240,410,'Grain','sm'],[450,410,'Oil','sm'],[600,410,'Industry','sm'])}
 else{s+=hitler(200,380,1.3)+star(470,220,60,RDF)+cross(470,220,60,10);L.push([470,340,'Destroy communism','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 26: Barbarossa ---------- */
{
const sl=$('#s26'),G=stage(26);
const B41=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,sk:'#c4b9cc',hu:'#c4b9cc',ro2:'#c4b9cc',fi:'#c4b9cc',bg2:'#c4b9cc',it2:ITC,yu:OCCC,gr2:OCCC,alb:ITC,tur:NEUC,se:NEUC},o));
const OCC=f=>clipTo(SU41,zone(westOf(f),'#c9b9b3'));
const steps=[
 {lab:'22 June',ft:'22 June 1941: Operation Barbarossa',h:'The invasion',p:'Hitler massed more than 3 million men, 3,300 tanks and 5,000 aircraft along a front of some 2,000 miles. Another Blitzkrieg drove deep into Russia, encircling the Red Army, which was still re-equipping after Stalin’s purges.',w:'The largest invasion in history.'},
 {lab:'Losses',ft:'The first months',h:'Terrible losses',p:'On the first day the German air force destroyed more than 1,200 Soviet aircraft. Within three months more than 2.5 million Soviet soldiers had been killed, wounded or captured, and the Germans had taken Riga and Kiev.',w:'Yet the Soviet reserves were far greater than the Germans had thought.'},
 {lab:'Scorched earth',ft:'Scorched earth',h:'No surrender',p:'As they retreated, the Soviets burned and destroyed everything in the invaders’ path. By the end of 1941 the Germans held vast lands but had not taken Leningrad or Moscow, or brought Stalin to submission.',w:'Hitler’s plan to win before winter was failing.'},
 {lab:'Leningrad',ft:'September 1941: Leningrad besieged',h:'The siege of Leningrad',p:'From September 1941 the Germans besieged Leningrad to starve it into surrender. Nearly a million people died there in the winter of 1941 to 1942, but the city did not surrender.',w:'Its resistance became a legend.'},
 {lab:'Moscow',ft:'December 1941: before Moscow',h:'Stopped at Moscow',p:'By December 1941 the Germans were within 25 miles of Moscow, but a Red Army counter-attack stopped them. Rain, mud and a winter of 40 degrees below zero froze their equipment, and soldiers far from their supplies fought in summer uniforms.',w:'The Blitzkrieg had failed.'}];
chain(sl,steps,i=>{
 if(i===1){let s=sheetD(),L=[];s+=plane2(200,170,1.1)+cross(200,170,50,9)+dots(390,110,25,'#6b6b6b',5,40,13);L.push([200,260,'1,200 aircraft on day one','sm'],[470,330,'2.5 million soldiers in three months','sm'],[470,360,'(each dot: 100,000)','sm mute']);G.dia(DW,DH,s,labs(L));return}
 let rg=B41(),over=M.bl('b23'),lab=M.mk('moscow','Moscow','r','cap')+mkN('leningrad','Leningrad','r','cap')+M.mk('kiev','Kiev','l');
 if(i===0)over+=go(G.m,[[22,55.5],[28,57.5],[30.0,59.2]])+go(G.m,[[23.5,52.5],[30,54.2],[36.5,55.5]])+go(G.m,[[24,50.2],[30.5,50.4]]);
 if(i>=2){rg+=OCC(F41);over+=front(F41);lab+=mkN('riga2','Riga','l')}
 if(i===4)over+=go(G.m,[[39.5,55.9],[36.8,55.6]],'su');
 G.map(vEA,rg,over,lab+M.lab(vEA,[47,51.5],'Soviet Union','tag'));
});
}

/* ---------- slide 27: the New Order and the Holocaust ---------- */
{
const sl=$('#s27'),G=stage(27);
const B42=()=>EU39({de39:NAZC,pl39g:'#c9b9b3',pl39s:'#c9b9b3',su:SOVC,sk:'#d8cfe0',hu:'#e3dccb',lt2:'#c9b9b3',lv:'#c9b9b3',ee:'#c9b9b3'});
const CAMPS=[['auschwitz','Auschwitz','l'],['treblinka','Treblinka','r'],['sobibor','Sobibor','r'],['belzec','Belzec','b']];
const steps=[
 {lab:'Ghettos',ft:'1939 to 1941: the ghettos',h:'Ghettos',p:'When forced emigration did not work, Jews were herded into ghettos, sealed districts of cities behind barbed wire and stone walls, where they lived in terrible conditions.',w:'In occupied Poland the ghettos held hundreds of thousands.'},
 {lab:'Shootings',ft:'1941: the ‘Final Solution’ begins',h:'Murder by shooting',p:'During the war came the ‘Final Solution’: the planned destruction of the Jewish people. Under Heinrich Himmler, head of the SS, German forces rounded up Jewish men, women and children in the occupied lands and shot them with machine guns.',w:'Genocide began with the invasion of the Soviet Union.'},
 {lab:'New Order',ft:'The New Order: loot and slave labour',h:'Exploiting Europe',p:'Hitler’s New Order exploited the peoples and resources of conquered Europe for Germany. More than seven million people were taken to Germany as slave labourers, to work for firms such as Krupp, Siemens and IG Farben.',w:'Europe’s wealth and people were put to work for the German war.'},
 {lab:'Death camps',ft:'The death camps, in occupied Poland',h:'The camps',p:'Death camps were built for mass murder. Jews from all over Europe were taken there by train; those unfit for work, women, children, the old and the sick, were killed in gas chambers on arrival. Others were worked to death, or used for medical experiments.',w:'Murder on an industrial scale.'},
 {lab:'6 million',ft:'The Jews murdered in the Holocaust (each dot: 100,000 people)',h:'Six million',p:'About six million Jews, two-thirds of the Jews of Europe, were murdered, among them 1.5 million children. Centuries of Jewish life were wiped out across much of Europe.',w:'A wound to the human conscience that can never fully heal.'}];
chain(sl,steps,i=>{
 if(i===0||i===3){G.map(vPL,B42(),M.bl('b23'),M.mk('warsaw','Warsaw','t','cap')+(i===0?mkN('lodz','Łódź','l','camp'):CAMPS.map(([k,t,a])=>mkN(k,t,a,'camp')).join('')));return}
 let s=sheetD(),L=[];
 if(i===1){s+=fence(140,580,380)+ssman(620,380,1.2,{rifle:true,flip:true});L.push([360,410,'The SS, under Himmler','sm'])}
 else if(i===2){s+=train(220,360,1)+arr('M340,300H440','#9b2c12',5,'ahr')+factory(560,380,1);L.push([220,410,'Taken to Germany','sm'],[560,410,'Slave labour','sm'],[360,100,'More than 7 million people','yr'])}
 else{s+=dots(95,110,60,'#2a2620',15,36,12);L.push([360,80,'About 6,000,000 Jews','yr'],[360,380,'1.5 million of them children','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 28: Japan's road to war ---------- */
{
const sl=$('#s28'),G=stage(28);
const vAs=vW(88,160,52,-12),vWo=vW(-20,160,66,0);
const SEAC={Vietnam:'#d8cfe0',Laos:'#d8cfe0',Cambodia:'#d8cfe0',Myanmar:'#e9dccb',Malaysia:'#e9dccb',Indonesia:'#f3e0b0',Philippines:'#cfe0f0'};
const steps=[
 {lab:'1931',ft:'1931 to 1932: Manchuria',h:'Manchukuo',p:'Japan began its expansion in 1931 by seizing Manchuria, in north-east China, and set up the puppet state of Manchukuo in 1932.',w:'The first step towards an empire in Asia.'},
 {lab:'1937',ft:'1937: Japan invades China',h:'War in China',p:'In 1937 the Japanese army swept into the heartland of China, inflicting heavy losses on the poorly organised Chinese forces and capturing its cities and main ports.',w:'A long, brutal war that Japan could not end.'},
 {lab:'1940',ft:'September 1940: the Tripartite Pact',h:'An alliance with Europe’s dictators',p:'In September 1940 Germany, Italy and Japan pledged to support one another. The pact recognised Japan’s plan for a ‘Greater East Asia Co-Prosperity Sphere’, and Japan recognised German and Italian supremacy in Europe.',w:'Japan joined the Axis.'},
 {lab:'Colonies',ft:'Europe’s colonies in Southeast Asia',h:'Oil, rubber, tin and food',p:'Japan now eyed the European colonies in Southeast Asia, French Indochina, British Burma and Malaya and the Dutch East Indies, for their oil, rubber, tin and food. Europe’s powers, fighting for their lives at home, seemed unable to defend them.',w:'Japan needed the resources to fight on in China.'},
 {lab:'1941',ft:'1941: America in the way',h:'A dagger at Japan’s throat',p:'Japan saw the American fleet in the Pacific as ‘a dagger pointed at Japan’s throat’, and General Hideki Tojo became Prime Minister in October 1941. America, worried for the Philippines and Guam, was sending aid to China.',w:'Japan decided to strike first.'}];
chain(sl,steps,i=>{
 if(i===2){G.world(vWo,k=>['Germany','Italy','Japan'].includes(k)?NAZC:'',`<path class="ally b" d="M${WM.pt('berlin')}Q${f1((WM.pt('berlin')[0]+WM.pt('tokyo')[0])/2)},${f1(WM.pt('berlin')[1]-160)} ${WM.pt('tokyo')}"/><path class="ally b" d="M${WM.pt('berlin')}L${WM.pt('rome')}"/>`,WM.mk('berlin','Berlin','l','cap')+WM.mk('rome','Rome','b','cap')+WM.mk('tokyo','Tokyo','b','cap'));return}
 const f=k=>['Japan','North Korea','South Korea','Taiwan'].includes(k)?JPC:k==='China'?CNC:i>=3&&SEAC[k]?SEAC[k]:'';
 const mid=WM.h('manchukuo',JPL)+(i>=1?cnZone(JPL):'');
 let lab=WM.lab(vAs,[125,46],'Manchukuo','tag sm')+WM.lab(vAs,[104,33],'China','tag')+WM.mk('tokyo','Tokyo','b','cap'),over='';
 if(i===1)over=WM.go(G.m,[[121,39],[117,36],[115,31]]);
 if(i===3)lab+=WM.lab(vAs,[106,15],'Indochina','tag sm')+WM.lab(vAs,[96,21],'Burma','tag sm')+WM.lab(vAs,[102,4],'Malaya','tag sm')+WM.lab(vAs,[115,-3],'Dutch East Indies','tag sm');
 if(i===4)lab+=WM.mk([121,14.6],'Philippines','r')+WM.mk([144.8,13.4],'Guam','r');
 G.world(vAs,f,over,lab,mid);
});
}

/* ---------- slide 29: America before Pearl Harbor ---------- */
{
const sl=$('#s29'),G=stage(29);
const vAt=vW(-100,45,68,10);
const steps=[
 {lab:'Neutral',ft:'1939: America neutral',h:'Sympathy, but no war',p:'At first the United States was neutral. Many Americans sympathised with Britain but opposed joining the war. The Allies could buy arms from America on a ‘cash and carry’ basis.',w:'America stayed out, but took sides.'},
 {lab:'Lend-Lease',ft:'March 1941: Lend-Lease',h:'The arsenal of democracy',p:'In March 1941 Congress passed the Lend-Lease Act, letting the President lend or lease arms to any country ‘vital to the United States’. American warships began to escort British ships carrying American arms.',w:'America was at war in all but name.'},
 {lab:'Aug 1941',ft:'August 1941: the Atlantic Charter',h:'The Atlantic Charter',p:'President Roosevelt and Prime Minister Churchill issued a joint declaration of war aims, the Atlantic Charter, though the United States was not yet at war.',w:'Its principles later shaped the United Nations.'}];
chain(sl,steps,i=>{
 if(i===0){let s=sheetD(),L=[];s+=coins(180,330,5)+ship(400,330,.9,'cargo','#8a8070')+arr('M500,300H620','#2f4f93',5);L.push([180,380,'Cash','sm'],[400,380,'and carry','sm'],[560,270,'to Britain','sm']);G.dia(DW,DH,s,labs(L));return}
 const f=k=>k==='United States of America'?USC:['United Kingdom','Canada'].includes(k)?ALLC:['Germany','Italy','France','Netherlands','Belgium','Norway','Denmark','Poland','Czechia','Austria'].includes(k)?NAZC:'';
 let over='',lab=WM.mk('washington','Washington','b','cap')+WM.mk('london','London','r','cap');
 if(i===1)over=WM.go(G.m,['newyork',[-40,48],[-8,53]])+WM.go(G.m,[[-60,44],[-30,58],[-10,58]]);
 if(i===2)lab+=WM.mk(Q('placentia'),'Placentia Bay, Newfoundland','r','big');
 G.world(vAt,f,over,lab);
});
}

/* ---------- slide 30: Pearl Harbor ---------- */
{
const sl=$('#s30'),G=stage(30);
const vP=vW(95,215,55,-15);
const steps=[
 {lab:'7 Dec',ft:'7 December 1941: Pearl Harbor',h:'The attack',p:'On 7 December 1941 Japanese aircraft from a fleet of carriers attacked the American naval base at Pearl Harbor in Hawaii.',w:'A surprise attack, without a declaration of war.'},
 {lab:'Losses',ft:'The American losses',h:'A disaster for America',p:'188 American aircraft were destroyed, 8 battleships and other ships were sunk or damaged, and more than 2,300 Americans were killed. Japan’s losses were small.',w:'But America’s aircraft carriers were at sea and escaped.'},
 {lab:'8–11 Dec',ft:'8 to 11 December 1941: a world war',h:'America at war',p:'President Roosevelt called 7 December ‘a date which will live in infamy’, and America declared war on Japan the next day. On 11 December Germany and Italy declared war on the United States.',w:'The war became truly global.'},
 {lab:'1942',ft:'Japan’s empire at its height, mid-1942',h:'A Pacific empire',p:'Japan bombed Hong Kong, Guam and Wake Island, and by mid-1942 had taken the Philippines, Indonesia, Burma, Malaya and Singapore, with Thailand as its ally. It planned to strike at India.',w:'Japan’s drive for a Pacific empire was at its peak.'}];
chain(sl,steps,i=>{
 if(i===1){let s=sheetD(),L=[];s+=plane2(160,160,1)+cross(160,160,46,9)+ship(420,180,1,'dread','#6b7078')+cross(420,170,46,9)+dots(150,300,23,'#5b616b',12,36,11);L.push([160,230,'188 aircraft','sm'],[420,240,'8 battleships hit','sm'],[340,390,'More than 2,300 killed (each dot: 100)','sm']);G.dia(DW,DH,s,labs(L));return}
 const f=i===3?(k=>JP42.includes(k)?JPC:k==='Thailand'?JPL:k==='China'?CNC:k==='United States of America'?USC:k==='Australia'?ALLC:k==='India'?ALLC:''):(k=>['Japan','North Korea','South Korea','Taiwan'].includes(k)?JPC:k==='China'?CNC:k==='United States of America'?USC:'');
 const mid=WM.h('manchukuo',JPL)+cnZone(JPL);
 let over='',lab=WM.mk(wp(-157.95,21.35),'Pearl Harbor','l','war big')+WM.mk('tokyo','Tokyo','b','cap');
 if(i===0)over=WM.go(G.m,[[147,44],[185,38],wp(-158.5,22.5)]);
 if(i===3)lab+=WM.mk([114.2,22.3],'Hong Kong','r')+WM.mk([103.8,1.35],'Singapore','r')+WM.lab(vP,[160,-6],'Solomon Islands','tag sm');
 G.world(vP,f,over,lab,mid);wrapWorld(G);
});
}

/* ---------- slide 31: the arsenal of victory ---------- */
{
const sl=$('#s31'),G=stage(31);
const steps=[
 {lab:'Arsenal',ft:'America’s weapons, 1941 to 1945',h:'The arsenal of victory',p:'America’s immense industrial and military power now came to the Allied side. It built more than 300,000 aircraft and 85,000 tanks, the ‘arsenal of victory’.',w:'It was said the war was won ‘as much by machine shops as by machine guns’.'},
 {lab:'Aircraft',ft:'American military aircraft built',h:'From hundreds to thousands',p:'In 1939 American factories built fewer than 3,000 military aircraft; by the end of the war they had built 300,000. Aircraft making rose from 41st to first place among American industries.',w:'Factories built planes by the thousand on assembly lines.'},
 {lab:'Ford',ft:'The assembly line',h:'Mass production',p:'On its assembly lines the Ford Motor Company built a car of 15,000 parts every 69 seconds, and America made three million vehicles in 1941.',w:'The skills of peace were turned to war.'},
 {lab:'Half',ft:'The world’s war production',h:'Half the world’s war production',p:'Half of the world’s war production came from the United States. ‘We won,’ Americans said, ‘because we smothered the enemy in an avalanche of production.’ Even Stalin said that without American production the United Nations could never have won.',w:'Industry decided the war.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=plane2(220,200,1.4)+tank2(500,330,1.2);L.push([220,280,'300,000 aircraft','yr'],[500,400,'85,000 tanks','yr'])}
 else if(i===1){const b=(x,v,t)=>{const h=Math.max(4,v/300000*280);s+=`<rect x="${x}" y="${370-h}" width="150" height="${h}" fill="#5b6a8a" stroke="${INK}" stroke-width="2.5"/>`;L.push([x+75,398,t,'sm'])};b(150,3000,'1939');b(420,300000,'1939 to 1945');L.push([225,340,'under 3,000','yr'],[495,70,'300,000','yr'])}
 else if(i===2){s+=`<path d="M60,330H660" stroke="${INK}" stroke-width="6"/>`+[120,280,440,600].map(x=>`<g transform="translate(${x},300)"><rect x="-50" y="-30" width="100" height="30" rx="8" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/><circle cx="-28" cy="2" r="10" fill="${INK}"/><circle cx="28" cy="2" r="10" fill="${INK}"/></g>`).join('');L.push([360,380,'One car every 69 seconds','sm'],[360,150,'3 million vehicles in 1941','yr'])}
 else{s+=`<circle cx="230" cy="200" r="120" fill="#d8cfb8" stroke="${INK}" stroke-width="2.5"/><path d="M230,200L230,80A120,120 0 0 1 230,320Z" fill="${USC}" stroke="${INK}" stroke-width="2.5"/>`+man(540,380,1.3,{coat:'#5b6a8a'});L.push(...keyL([[USC,'USA'],['#d8cfb8','Rest of the world']],372).map(a=>[a[0]===200?130:330,a[1],a[2],a[3]]),[540,410,'‘An avalanche of production’','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 32: Midway ---------- */
{
const sl=$('#s32'),G=stage(32);
const vWo=vW(-20,160,66,-15),vP=vW(120,215,48,-15);
const AXE=['Germany','Italy','France','Poland','Czechia','Austria','Netherlands','Belgium','Luxembourg','Denmark','Norway','Greece','Serbia','Croatia','Bosnia and Herz.','Slovenia','Montenegro','Macedonia','Kosovo','Albania','Hungary','Romania','Bulgaria','Slovakia','Libya','Lithuania','Latvia','Estonia','Belarus','Ukraine'];
const steps=[
 {lab:'Spring 1942',ft:'Spring 1942: the Axis at its height',h:'The Axis at its height',p:'By the spring of 1942 the Axis seemed to have the upper hand: Germany controlled Europe almost to Moscow, and Japan had won a Pacific empire.',w:'Then the tide turned.'},
 {lab:'Turning points',ft:'Three turning points',h:'The tide turns',p:'America’s entry into the war, and three decisive battles, Midway, El Alamein and Stalingrad, turned the tide in favour of the Allies.',w:'1942 was the year the Axis began to lose.'},
 {lab:'June 1942',ft:'4 June 1942: Midway',h:'The Battle of Midway',p:'Midway, an American airfield about 1,300 miles north-west of Pearl Harbor, was attacked by a powerful Japanese force with four large carriers. On 4 June the two navies fought a battle entirely with aircraft flown from carriers.',w:'The ships of the two fleets never saw each other.'},
 {lab:'Carriers',ft:'Four carriers sunk',h:'A Japanese disaster',p:'American pilots sank all four Japanese carriers and destroyed 332 aircraft. In the vast Pacific, carriers were everything, and Japan had lost its striking power.',w:'The turning point of the war in the Pacific.'},
 {lab:'Island-hopping',ft:'From August 1942: island-hopping',h:'Island-hopping',p:'After Midway the Americans began to ‘island-hop’ across the Pacific towards Japan, starting with the landings on the Solomon Islands in August 1942.',w:'Island by island, the Americans closed in on Japan.'}];
chain(sl,steps,i=>{
 if(i===1){let s=sheetD(),L=[];[['June 1942','Midway','The Pacific'],['October 1942','El Alamein','North Africa'],['1942 to 1943','Stalingrad','Russia']].forEach(([d,t,w],j)=>{const x=130+j*230;s+=card(x-100,110,200,200,'#e9dccb');L.push([x,150,d,'sm mute'],[x,210,t,'yr'],[x,265,w,'sm'])});G.dia(DW,DH,s,labs(L));return}
 if(i===3){let s=sheetD(),L=[];s+=waves(300,DW,'#b5cbd9')+carrier(220,300,1)+carrier(520,300,.9,'#8a7d6a')+boom(520,260,40)+plane2(330,150,.8,'#8fa3b8')+plane2(440,110,.8,'#8fa3b8');L.push([220,380,'American carriers','sm'],[520,380,'Japanese carriers: all four sunk','sm']);G.dia(DW,DH,s,labs(L));return}
 if(i===0){G.world(vWo,k=>AXE.includes(k)?NAZC:JP42.includes(k)?JPC:'','',WM.lab(vWo,[15,50],'German Europe','tag sm')+WM.lab(vWo,[125,5],'Japan’s empire','tag sm'),WM.h('manchukuo',JPC)+cnZone(JPC));return}
 const f=k=>JP42.includes(k)?JPC:k==='United States of America'?USC:k==='Australia'?ALLC:'';
 let over='',lab=WM.mk(wp(-177.37,28.2),'Midway','l','war big')+WM.mk(wp(-157.95,21.35),'Pearl Harbor','b')+WM.mk('tokyo','Tokyo','b','cap');
 if(i===2)over=WM.go(G.m,[[140,30],[165,30],wp(-178.5,28.6)]);
 if(i===4){over=WM.go(G.m,[[160,-9.5],[150,-6],[145,7],[141.3,24.8]]);lab+=WM.mk([160.0,-9.6],'Guadalcanal','r','war')}
 G.world(vP,f,over,lab,cnZone(JPC));wrapWorld(G);
});
}

/* ---------- slide 33: Stalingrad ---------- */
{
const sl=$('#s33'),G=stage(33);
const B42=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,sk:'#c4b9cc',hu:'#c4b9cc',ro2:'#c4b9cc',fi:'#c4b9cc',bg2:'#c4b9cc',it2:ITC,yu:OCCC,gr2:OCCC,alb:ITC,tur:NEUC,se:NEUC},o));
const OCC=f=>clipTo(SU41,zone(westOf(f),'#c9b9b3'));
const vS=vE(43.5,48.8,260,200);
const steps=[
 {lab:'Spring 1942',ft:'1942: Hitler turns south',h:'Grain and oil',p:'With Moscow saved, Hitler turned in the spring of 1942 to southern Russia: the rich farms and industry of Ukraine and the oilfields of the Caucasus.',w:'He needed the oil to go on fighting.'},
 {lab:'Volga',ft:'Summer 1942: the Sixth Army reaches the Volga',h:'Stalingrad',p:'General Friedrich Paulus’s Sixth Army drove deep across southern Russia, but was checked at Stalingrad on the River Volga.',w:'The city bore Stalin’s name: neither side would give it up.'},
 {lab:'Streets',ft:'Autumn 1942: street fighting',h:'Every street, every building',p:'For five months Soviet soldiers and civilians fought for every street and every building.',w:'The ‘greatest single trial of strength’ of the war.'},
 {lab:'Feb 1943',ft:'Winter 1942 to 1943: encircled',h:'Trapped',p:'As winter came, Soviet armies cut the Germans’ supply lines and trapped them in the city. Paulus surrendered in February 1943 with about 100,000 men. The Germans lost more than 300,000 troops.',w:'The myth that the Germans could not be beaten was shattered.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vEA,B42()+OCC(F41),M.bl('b23')+front(F41)+go(G.m,[[36,49],[41,47.5],[44,45]])+go(G.m,[[37,50],[41,49.5],[44.3,48.8]]),M.mk('moscow','Moscow','r','cap')+mkN('stalingrad2','Stalingrad','r','war')+M.lab(vEA,[44.2,43.2],'Caucasus oil','tag sm')+M.lab(vEA,[33,48.5],'Ukraine','tag sm'));return}
 if(i===1){G.map(vEA,B42()+OCC(F42),M.bl('b23')+front(F42),M.mk('moscow','Moscow','r','cap')+mkN('stalingrad2','Stalingrad','r','war big')+mkN('leningrad','Leningrad','r','cap'));return}
 let over=front(F42);
 if(i===3)over+=go(G.m,[[42.0,50.0],[43.4,49.0],[44.0,48.4]],'su')+go(G.m,[[44.9,47.6],[44.2,48.2]],'su');
 G.map(vS,B42()+OCC(F42),over,mkN('stalingrad2','Stalingrad','r','big war')+M.lab(vS,[45.5,49.6],'Volga','sea')+M.lab(vS,[41.8,48.2],'Don','sea'));
});
}

/* ---------- slide 34: El Alamein ---------- */
{
const sl=$('#s34'),G=stage(34);
const vN=vE(14,32.5,1500,620);
const B=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,it2:ITC,lby:'#e6c9a0',alb:ITC,eg:ALLC,gb2:ALLC,fr2:OCCC,naf:'#e3dccb',es:NEUC,pt:NEUC,tur:NEUC},o));
const steps=[
 {lab:'Mid-1942',ft:'Mid-1942: Rommel reaches El Alamein',h:'Near Alexandria',p:'By mid-1942 Rommel, the brilliant German tank commander, had advanced to El Alamein, a village in Egypt west of Alexandria.',w:'Egypt and the Suez Canal were in danger.'},
 {lab:'Oct 1942',ft:'October 1942: the Battle of El Alamein',h:'Montgomery attacks',p:'In October 1942 the British Eighth Army under General Bernard Montgomery attacked. Rommel’s army fought back fiercely, but was beaten and retreated west.',w:'The first great British land victory of the war.'},
 {lab:'Nov 1942',ft:'November 1942: Operation Torch',h:'Landings in Morocco and Algeria',p:'In November 1942 an Anglo-American force under the American General Dwight D. Eisenhower landed in Morocco and Algeria, French colonies under Vichy France.',w:'The Axis armies were caught between two Allied forces.'},
 {lab:'May 1943',ft:'May 1943: Tunisia',h:'Africa cleared',p:'Trapped between Montgomery and Eisenhower, the Afrika Korps surrendered in May 1943. The Germans and Italians had been driven out of North Africa.',w:'The Allies could now strike at Italy.'}];
chain(sl,steps,i=>{
 let over=M.bl('b23'),lab=mkN('alamein','El Alamein','b','war')+M.lab(vN,[17,29],'Libya','tag sm')+M.lab(vN,[30.5,26.2],'Egypt','tag sm');
 if(i===0)over+=go(G.m,[Q('benghazi'),Q('tobruk'),Q('alamein')]);
 if(i===1)over+=go(G.m,[Q('alamein'),Q('tobruk'),Q('benghazi'),[15,31.5]],'al');
 if(i===2){over+=go(G.m,[[-12,36],Q('casablanca2')],'al')+go(G.m,[[-6,37.5],Q('oran')],'al')+go(G.m,[[0,39],Q('algiers2')],'al');lab+=mkN('casablanca2','Casablanca','r')+mkN('oran','Oran','t')+mkN('algiers2','Algiers','r')}
 if(i===3){over+=go(G.m,[Q('algiers2'),[8,36.5]],'al')+go(G.m,[[15,31.5],[10.3,35.0]],'al');lab+=mkN('tunis','Tunis','t','war big')}
 G.map(vN,B(),over,lab+M.lab(vN,[17,34.8],'Mediterranean Sea','sea'));
});
}

/* ---------- slide 35: Sicily and the fall of Mussolini ---------- */
{
const sl=$('#s35'),G=stage(35);
const vI=vE(12.4,42.3,520,500);
const ITL=['it2','fr2','ch','at','yu','alb','de2','hu'];
const steps=[
 {lab:'July 1943',ft:'July and August 1943: Sicily',h:'Sicily invaded',p:'The Allies invaded Sicily in July 1943 and conquered it by August, the first step in taking control of the Mediterranean.',w:'Italy itself was now under attack.'},
 {lab:'Mussolini',ft:'July 1943: Mussolini falls',h:'Mussolini toppled',p:'The invasion of Sicily toppled Mussolini: his fellow fascist leaders turned against him, and King Victor Emmanuel III dismissed him.',w:'Italian fascism collapsed after twenty years.'},
 {lab:'Sept 1943',ft:'September 1943: Italy surrenders',h:'Italy changes sides',p:'On 3 September Allied troops invaded southern Italy, and Italy surrendered.',w:'But the Germans were not going to give up Italy.'},
 {lab:'North',ft:'1943 to 1945: the German north',h:'A German puppet',p:'The Germans seized control of northern and central Italy, rescued Mussolini and set him up as a puppet ruler in the north. Italian resistance fighters fought the German occupation until Germany fell in May 1945.',w:'Italy became a battlefield for the rest of the war.'}];
chain(sl,steps,i=>{
 let rg=ERA(ITL)({it2:i>=2?'#b9cfa6':ITC,de2:NAZC,at:NAZC}),over=M.bl('b23'),lab=M.mk('rome','Rome','b','cap');
 if(i===0)over+=go(G.m,[[11.5,36.0],[14.0,37.0]],'al')+go(G.m,[[16.5,35.5],[15.2,36.85]],'al');
 if(i>=2)rg+=clipTo('it2',zone(i===3?ITN44:ITN43,NAZC));
 if(i===2)over+=go(G.m,[[16.4,37.8],[16.0,38.9]],'al')+go(G.m,[[14.2,39.0],[14.8,40.5]],'al');
 if(i===3)lab+=mkN('salo','Mussolini at Salò','l');
 if(i===1)lab+=M.lab(vI,[14.1,37.6],'Sicily','tag sm');
 G.map(vI,rg,over,lab+(i>=2?M.lab(vI,[12.0,44.6],'German-held','tag sm')+M.lab(vI,[16.5,38.95],'Allied-held','tag sm'):M.lab(vI,[12.0,44.0],'Italy','tag')));
});
}

/* ---------- slide 36: D-Day ---------- */
{
const sl=$('#s36'),G=stage(36);
const vN=vE(-1.0,50.0,300,240),vF=vE(1.5,48.8,520,440);
const B=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,gb2:ALLC,fr2:OCCC,be:OCCC,nl:OCCC,lu:OCCC,ie:NEUC},o));
const steps=[
 {lab:'Second Front',ft:'The demand for a Second Front',h:'Stalin’s demand',p:'Stalin had long demanded a Second Front in the west, to relieve the German pressure on the Soviet Union. The Allies built up a huge invasion force in Britain under General Eisenhower: thousands of aircraft, ships and tanks, and more than three million troops.',w:'The target was the coast of Normandy, in German-held France.'},
 {lab:'6 June 1944',ft:'6 June 1944: Operation Overlord',h:'D-Day',p:'On 6 June 1944 British, American and Canadian forces crossed the Channel and landed on the beaches of Normandy, the largest land and sea attack in history. On the first day about 2,500 died on the American side alone, but the beaches were held.',w:'The Second Front was open.'},
 {lab:'August',ft:'June to August 1944: into France',h:'Paris liberated',p:'Within a month more than a million troops had landed in France, and in August they marched into Paris.',w:'German rule in France was coming to an end.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vF,B(),M.bl('b23'),M.mk('london','London','r','cap')+M.mk('portsmouth','Portsmouth','l')+M.lab(vF,[-0.6,49.6],'Normandy','tag sm')+M.lab(vF,[-2.0,52.0],'Britain: the invasion force','tag sm'));return}
 if(i===1){G.map(vN,B(),M.bl('b23')+go(G.m,['portsmouth',[-0.9,49.6]],'al')+go(G.m,[[0.2,50.5],[-0.35,49.45]],'al'),M.mk('portsmouth','Portsmouth','r')+mkN('caen','Caen','r')+mkN('cherbourg','Cherbourg','l')+M.lab(vN,[0.0,49.78],'The beaches','tag sm'));return}
 G.map(vF,B({fr2:'#d6e6c6'})+clipTo('fr2',zone([[-5,52],[-5,46],[2.5,46.5],[5.5,48.5],[3,50.5]],'#b9cfa6')),M.bl('b23')+go(G.m,[[-0.5,49.2],[1.0,48.9],'paris'],'al'),M.mk('paris','Paris','r','cap big')+mkN('normandy','Normandy','l'));
});
}

/* ---------- slide 37: victory in Europe ---------- */
{
const sl=$('#s37'),G=stage(37);
const vEND=vE(18,51,1500,1050);
const B=(o={})=>EU39(Object.assign({de39:NAZC,pl39g:NAZC,pl39s:SOVC,su:SOVC,lt2:SOVC,lv:SOVC,ee:SOVC,bess:SOVC,gb2:ALLC,fr2:'#d6e6c6',be:'#d6e6c6',lu:'#d6e6c6',nl:OCCC,dk2:OCCC,no:OCCC,it2:ITC,yu:OCCC,gr2:OCCC,hu:'#c4b9cc',ro2:'#c4b9cc',sk:'#c4b9cc',bg2:'#c4b9cc',fi:'#c4b9cc'},o));
const steps=[
 {lab:'Sept 1944',ft:'September 1944: the west liberated',h:'France, Belgium, Luxembourg',p:'By September 1944 France, Belgium and Luxembourg had been liberated, and by the spring of 1945 Allied troops were inside Germany.',w:'Germany was attacked from the west.'},
 {lab:'East',ft:'1944 to 1945: the Soviet advance',h:'From the east',p:'From the east, Soviet armies conquered Germany’s allies, Romania, Bulgaria and Hungary, and freed Warsaw, Budapest and Vienna.',w:'Eastern Europe passed under Soviet control.'},
 {lab:'April 1945',ft:'April 1945: Berlin',h:'Berlin encircled',p:'Soviet forces encircled Berlin in April 1945. On 30 April Hitler killed himself, and Soviet soldiers raised the Red Flag over the Reichstag.',w:'The Third Reich was finished.'},
 {lab:'8 May',ft:'8 May 1945: VE Day',h:'Victory in Europe',p:'The German army surrendered unconditionally. The surrender was formally signed in Berlin on 8 May, and the Allies celebrated VE Day: Victory in Europe Day.',w:'The war in Europe was over; the war against Japan went on.'},
 {lab:'Soviet part',ft:'1941 to 1945: the Soviet part in victory',h:'Fascism defeated',p:'The Soviet Union played a crucial role in defeating fascism. From the gates of Moscow and Stalingrad its armies fought their way to Berlin, and more than twenty million Soviet people died.',w:'Victory earned the Soviet Union great goodwill around the world.'}];
chain(sl,steps,i=>{
 if(i===4){G.map(vEND,B(),M.bl('b23')+go(G.m,[[44.5,48.7],[36.2,50],[30.5,50.4],[21,52.2],[13.8,52.5]],'su'),M.mk('moscow','Moscow','r','cap')+mkN('stalingrad2','Stalingrad','l','war')+M.mk('berlin','Berlin','l','cap'));return}
 let rg=B(),over=M.bl('b23'),lab=M.mk('berlin','Berlin','r','cap')+M.mk('moscow','Moscow','r','cap');
 if(i===0)over+=go(G.m,[[2,49],[5,50.5],[7,51]],'al');
 if(i===1){over+=go(G.m,[[30,48],[26,45],[24,43]],'su')+go(G.m,[[26,47],[20,47.4],[16.5,48.2]],'su')+go(G.m,[[26,53],[21.2,52.3]],'su');lab=M.mk('berlin','Berlin','l','cap')+M.mk('moscow','Moscow','r','cap')+M.mk('warsaw','Warsaw','t','cap')+M.mk('budapest','Budapest','b','cap')+M.mk('vienna','Vienna','l','cap')}
 if(i>=2)over+=go(G.m,[[15.5,52.6],[13.6,52.5]],'su')+go(G.m,[[9,51.4],[12.6,51.6]],'al');
 if(i>=2)lab+=mkN('torgau','Torgau','b');
 G.map(vEND,rg,over,lab);
});
}

/* ---------- slide 38: Iwo Jima, Okinawa and the atomic bombs ---------- */
{
const sl=$('#s38'),G=stage(38);
const vP=vW(118,175,42,-12),vJ=vW(126,146,40,28);
const steps=[
 {lab:'1945',ft:'1945: Iwo Jima and Okinawa',h:'Closing in on Japan',p:'After Germany’s surrender the war went on in Asia and the Pacific. Japanese soldiers preferred death to surrender, but by June 1945 the Allies had taken Iwo Jima and Okinawa, within 500 miles of Japan itself.',w:'An invasion of Japan seemed to be next.'},
 {lab:'16 July',ft:'The Manhattan Project',h:'The bomb',p:'In a top-secret project led by General Leslie Groves and the scientist Robert Oppenheimer, the United States built an atomic bomb. The first was tested in the New Mexico desert on 16 July 1945.',w:'A single bomb that could destroy a city.'},
 {lab:'26 July',ft:'26 July 1945: an ultimatum',h:'Surrender, or face destruction',p:'President Harry S. Truman called on Japan to surrender or face ‘prompt and utter destruction’. Japan did not reply.',w:'The decision to use the bomb was made.'},
 {lab:'6 and 9 Aug',ft:'6 and 9 August 1945: Hiroshima and Nagasaki',h:'Hiroshima and Nagasaki',p:'The United States dropped an atomic bomb, ‘Little Boy’, on Hiroshima on 6 August, and a second, ‘Fat Man’, on Nagasaki three days later. More than 100,000 people were killed at once, and many more died of burns, injuries and radiation.',w:'The atomic age began in horror.'},
 {lab:'Why?',ft:'A controversial decision',h:'Was it necessary?',p:'Critics argue that Japan, blockaded and bombed, was already close to surrender, and that Truman wanted to end the war before the Soviet Union could gain influence in East Asia. Truman argued that an invasion would have cost hundreds of thousands of lives.',w:'One of the most controversial decisions of the war.'},
 {lab:'2 Sept',ft:'2 September 1945: the surrender',h:'The war ends',p:'On 2 September 1945 Japan surrendered to General Douglas MacArthur aboard the American battleship Missouri in Tokyo Bay. The Second World War was over.',w:'Six years after the invasion of Poland.'}];
chain(sl,steps,i=>{
 if(i===0){const f=k=>['Japan','North Korea','South Korea','Taiwan'].includes(k)?JPC:k==='United States of America'?USC:k==='Philippines'?ALLC:'';
  G.world(vP,f,WM.go(G.m,[[147,15],[141.3,24.8]])+WM.go(G.m,[[134,15],[127.8,26.3]]),WM.mk([141.32,24.78],'Iwo Jima','r','war')+WM.mk([127.8,26.5],'Okinawa','r','war')+WM.mk('tokyo','Tokyo','r','cap'));wrapWorld(G);return}
 if(i===3){G.world(vJ,k=>k==='Japan'?JPC:k==='China'?CNC:'','',WM.mk([132.46,34.39],'Hiroshima, 6 August','t','war big')+WM.mk([129.87,32.75],'Nagasaki, 9 August','b','war big')+WM.mk('tokyo','Tokyo','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===1){s+=mushroom(240,400,1.2)+man(455,380,1.2,{coat:'#5b616b',hat:'top',hatc:'#8a7d6a'})+man(610,380,1.2,{coat:'#6b7058',hat:'cap',hatc:'#6b7058'});L.push([210,412,'New Mexico, July 1945','sm'],[455,410,'Oppenheimer','sm'],[610,410,'Groves','sm'])}
 else if(i===2){s+=suit(220,380,1.4,{specs:true})+sheet(460,220,1.2,true);L.push([220,410,'Truman','sm'],[460,320,'‘Prompt and utter destruction’','sm'])}
 else if(i===4){s+=scales(360,390,1,0,'#e6a594','#d6e6c6');L.push([180,330,'Japan near surrender?<br>A message to Stalin?','sm'],[540,330,'Lives saved<br>by ending the war','sm'])}
 else{s+=waves(330,DW,'#b5cbd9')+ship(360,330,1.6,'dread','#6b7078');L.push([360,400,'USS Missouri, Tokyo Bay','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 39: the cost of the war ---------- */
{
const sl=$('#s39'),G=stage(39);
const steps=[
 {lab:'Nuremberg',ft:'1945 to 1946: the Nuremberg Trials',h:'War criminals on trial',p:'Leading Nazis were tried at Nuremberg before an International Military Tribunal, for war crimes and crimes against humanity, including genocide.',w:'The trials led to the Genocide Convention and the Universal Declaration of Human Rights of 1948, and the Geneva Conventions of 1949.'},
 {lab:'Good war?',ft:'‘The last good war’',h:'A just cause',p:'The war has often been called ‘the last good war’, fought to destroy Nazism and fascism. But victory came at a vast cost, through atrocities and blunders on both sides.',w:'Good triumphed over evil, at a terrible price.'},
 {lab:'60 million',ft:'The dead (each dot: one million people)',h:'Sixty million dead',p:'Some estimates put the dead at sixty million men, women and children, about a third of them in the Soviet Union alone. Millions more were uprooted: slave labourers, prisoners in camps and refugees.',w:'More deaths than in any other conflict in history.'},
 {lab:'Ruins',ft:'Cities in ruins',h:'Rubble',p:'The war cost an estimated four trillion dollars. Bombing and shelling turned hundreds of cities, among them London, Warsaw, Dresden, Berlin, Tokyo, Hiroshima and Nagasaki, to rubble. For years many cities had no water, electricity or food, and thousands died of hunger and disease.',w:'Rebuilding was a gigantic task.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=desk(360,300,400)+man(260,290,1,{coat:'#1d1d22',robe:true})+man(360,290,1,{coat:'#1d1d22',robe:true})+man(460,290,1,{coat:'#1d1d22',robe:true})+suit(150,400,.9)+suit(220,400,.9);L.push([360,120,'The International Military Tribunal','sm'],[185,420,'The accused','sm'])}
 else if(i===1){s+=scales(360,390,1,10,'#e6a594','#d6e6c6');L.push([250,330,'Nazism destroyed','sm'],[470,350,'A terrible cost','sm'])}
 else if(i===2){s+=dots(80,110,20,'#c4451c',10,44,15)+dots(80,198,40,'#5b616b',10,44,15);L.push([300,80,'About 60 million dead','yr'],...keyL([['#c4451c','Soviet Union, about a third'],['#5b616b','Everyone else']],372))}
 else{s+=ruins(240,380,1.3)+ruins(520,380,1);L.push([360,410,'London, Warsaw, Dresden, Berlin, Tokyo, Hiroshima','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 40: a new balance of power ---------- */
{
const sl=$('#s40'),G=stage(40);
const vC=vE(18,51,1500,1100);
const steps=[
 {lab:'Europe',ft:'The end of European domination',h:'Europe’s day is done',p:'Britain, France, Italy and Germany, which had led the world for so long, were destroyed or weakened, their industries in ruins, their economies in shambles and deep in debt.',w:'They could no longer dominate the world.'},
 {lab:'Superpowers',ft:'Two superpowers',h:'America and the Soviet Union',p:'The United States and the Soviet Union emerged as the most powerful states. America had the largest navy and air force and immense industry, and had grown rich supplying the Allies; the Soviet Union, though badly weakened, kept the largest army in the world.',w:'Power passed from Europe to two giants.'},
 {lab:'Divided',ft:'Europe divided',h:'West and East',p:'Democracy spread across Western Europe and communism across Eastern Europe. The divide between them, capitalist and communist, deepened.',w:'Europe was split in two.'},
 {lab:'Cold War',ft:'The Cold War',h:'A cold war',p:'Their conflicting interests led to the Cold War, which cost billions of dollars and thousands of lives, and brought the world close to nuclear destruction in the decades after 1945.',w:'Peace without peace.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vC,COLD(),M.bl('bcw'),M.lab(vC,[3,47],'Democratic West','tag')+M.lab(vC,[24,49],'Communist East','tag')+M.mk('berlin','Berlin','r','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=ruins(220,380,1.1)+coins(500,330,2)+cross(500,300,40,9);L.push([220,410,'Ruined industry','sm'],[500,410,'Debts','sm'])}
 else if(i===1){s+=globe(360,230,90)+man(170,380,1.4,{coat:'#5b6a8a'})+man(550,380,1.4,{coat:'#8a8a6a',hat:'cap',hatc:'#6b6b50'});L.push([170,410,'The United States','sm'],[550,410,'The Soviet Union','sm'])}
 else{s+=man(170,380,1.4,{coat:'#5b6a8a'})+missile(300,380,.9)+missile(420,380,.9,'#e6a58c')+man(550,380,1.4,{coat:'#8a8a6a',hat:'cap',hatc:'#6b6b50',flip:true});L.push([360,410,'An arms race and a nuclear threat','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 41: legacies ---------- */
{
const sl=$('#s41'),G=stage(41);
const steps=[
 {lab:'Empires',ft:'Decolonisation',h:'The end of empires',p:'The war weakened the imperial powers and sped up the break-up of their empires. Japan’s conquests had destroyed the myth that Europeans could not be beaten, and powers that had fought German imperialism could hardly defend their own.',w:'Asia and Africa won their independence.'},
 {lab:'UN',ft:'1945: the United Nations',h:'The United Nations',p:'To keep the peace, the world’s leaders founded the United Nations in 1945, built on the lessons of the failed League of Nations, with stronger aims and powers.',w:'A second attempt at a world organisation.'},
 {lab:'The bomb',ft:'The atomic age',h:'The atomic age',p:'The United States was the first to have the bomb, but the Soviet Union and others soon followed. A weapon that could destroy the whole planet became the war’s terrifying legacy.',w:'The world has lived with the threat ever since.'},
 {lab:'Society',ft:'A changed society',h:'Class and women',p:'The war narrowed the gap between rich and poor through higher taxes, full employment, better wages and more welfare. Women served in the armed forces, in the fields and in factories, and won the vote in France in 1945 and in Italy in 1946.',w:'The war levelled society, in class and in gender.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=flag(200,140,['#e2b648','#fbf7ee','#2e7d5b'],130,84)+flag(420,140,['#c4271c','#fbf7ee','#2f4f93'],130,84,false)+march(180,560,400,(x,y,k)=>man(x,y,k,{coat:['#a8754a','#5b6a8a','#2e7d5b'][Math.round(x)%3],arms:'up'}),.6);L.push([360,90,'New nations','yr'])}
 else if(i===1){s+=hall(360,380,1.3,'#e9eef4')+globe(360,170,60,'#9cc0de');L.push([360,410,'The United Nations, 1945','sm'])}
 else if(i===2){s+=mushroom(360,400,1.4);L.push([360,412,'The bomb','sm'])}
 else{s+=woman(200,380,1.3,{coat:'#5b6a8a'})+factory(380,380,.9)+ballot(560,340,1.1);L.push([200,410,'Women at work','sm'],[560,410,'Votes for women','sm'])}
 G.dia(DW,DH,s,labs(L));
});
}

Story.start({slug:'the-second-world-war',names:[...document.querySelectorAll('#deck > .slide')].map(s=>s.getAttribute('aria-label')),recall:[
 ['Why did Foch call the Treaty of Versailles ‘an armistice for twenty years’?','He believed its terms would not keep the peace; the next war came twenty years later, in 1939.'],
 ['Give the main causes of the Second World War.','The Paris peace settlements and German revenge, the failure of the League, power politics, the economic crises and the Depression, nationalism, appeasement, and Hitler’s invasion of Poland.'],
 ['What was the Little Entente?','A defence alliance of Czechoslovakia, Rumania and Yugoslavia, formed in 1920 and 1921 and backed by France.'],
 ['What did the Treaty of Rapallo of 1922 do?','It restored relations between the two outcasts, Germany and Soviet Russia, who gave up their claims on each other and secretly co-operated militarily.'],
 ['How did the Great Depression lead towards war?','It helped Hitler to power, encouraged tariffs and rearmament, and drove Japan, Italy and Germany to seek conquests.'],
 ['What was appeasement?','The British and French policy of giving way to the demands of Germany, Italy and Japan to avoid war.'],
 ['Give three reasons for appeasement.','Fear of another war and pacifist opinion, the belief that Versailles had been too harsh, and Britain’s weakness and overstretched empire; also fear of communism.'],
 ['Why is the Spanish Civil War called a ‘dress rehearsal’?','Germany and Italy tested their weapons and tactics there, Europe divided into fascist and anti-fascist camps, and cities like Guernica were bombed from the air.'],
 ['What was decided at Munich in September 1938?','Britain, France, Germany and Italy agreed that Germany should take the Sudetenland; Czechoslovakia was not invited.'],
 ['What ended appeasement?','Hitler’s seizure of the rest of Czechoslovakia in March 1939.'],
 ['What was the immediate cause of the war?','Germany’s invasion of Poland on 1 September 1939, after the Nazi–Soviet Pact.'],
 ['What was the ‘phoney war’?','The six months after the fall of Poland with no large-scale fighting in the west, while each side waited behind the Maginot and Siegfried Lines.'],
 ['What happened at Dunkirk?','In 1940 some 338,000 British and French troops trapped at Dunkirk were carried to England by sea.'],
 ['Why did Britain win the Battle of Britain?','Radar, broken codes, the short range of German fighters, the skill of the RAF pilots and Churchill’s leadership.'],
 ['What was Operation Barbarossa?','Germany’s invasion of the Soviet Union on 22 June 1941.'],
 ['Why did Japan attack Pearl Harbor?','To destroy the American Pacific fleet before seizing the oil, rubber and tin of Southeast Asia.'],
 ['What was Lend-Lease?','The American law of March 1941 that let the President lend or lease arms to countries vital to American security.'],
 ['Which three battles turned the tide in 1942 and 1943?','Midway, El Alamein and Stalingrad.'],
 ['What was Operation Overlord?','The Allied landings in Normandy on 6 June 1944, D-Day: the Second Front.'],
 ['How did the war with Japan end?','After atomic bombs fell on Hiroshima and Nagasaki in August 1945, Japan surrendered on 2 September 1945.'],
 ['What were the Nuremberg Trials?','The trials of leading Nazis for war crimes and crimes against humanity in 1945 and 1946.'],
 ['Name four consequences of the war.','Enormous loss of life, the end of European dominance, two superpowers and the Cold War, decolonisation, the United Nations, and the atomic age.']]});
}
