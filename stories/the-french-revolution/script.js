/* The French Revolution: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D.e: Europe, Lambert conformal conic, with the departments of 1790 and the old provinces;
   D.w: the world, Miller). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const E=D.e,W=D.w;
/* the projections of map-data.js: a longitude and latitude in each frame */
const llE=(lon,lat)=>{const t=E.n*(lon-E.L0)*Math.PI/180,r=E.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),E.n);return [f1(E.R*r*Math.sin(t)+E.xo),f1(E.R*(r*Math.cos(t)-E.rt))]};
const MR=d=>1.25*Math.log(Math.tan(Math.PI/4+.4*d*Math.PI/180))*180/Math.PI;
const MT=MR(W.top);
const llW=(lon,lat)=>[f1((lon+180)*W.K),f1((MT-MR(lat))*W.K)];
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
  const cap=$('.cap',sl),ft=$('.figt',sl);let cur=0;
  const T=track($('.track',sl),steps,i=>{
    cur=i;ft.textContent=steps[i].ft;show(i);
    const s=steps[i],n=steps[i+1];
    cap.innerHTML=`<div class="say"><span class="yr">${s.yr||s.lab}</span><h3>${s.h}</h3><p>${s.p}</p>${s.w?`<p class="why"><b>${s.wl||'Why it mattered:'}</b> ${s.w}</p>`:''}</div>`+
     (n?`<button class="nextstep" type="button">Next: ${n.yr&&n.yr!==s.yr?n.yr:n.lab} <span aria-hidden="true">→</span></button>`:'');
  });
  cap.addEventListener('click',e=>{
    if(!e.target.closest('.nextstep'))return;
    T.go(cur+1);
    /* bring the new picture into view (the page scrolls, not the deck) */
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

/* ---------- maps ---------- */
$('#landE').setAttribute('d',E.land);$('#landW').setAttribute('d',W.land);
/* a map frame: its projection, markers, labels and routes */
function frame(F){
  const ll=F===E?llE:llW,id=F===E?'E':'W';
  const pt=c=>typeof c==='string'?F.C[c]:ll(...c);
  return {F,ll,pt,
    P:(...a)=>a.map(pt),
    /* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
    build(fig,vb,under='',over=''){
      fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
      const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
      svg.setAttribute('viewBox',vb.join(' '));
      svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker></defs>`+
       `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/><use href="#land${id}" class="land"/><g clip-path="url(#clip${id})"><g class="rgns">${under}</g></g><path class="lake" d="${F.lakes}"/><path class="riv" d="${F.rivers}"/><use href="#land${id}" class="coast" style="stroke-width:${(vb[2]/750).toFixed(3)}"/>${over}`;
      return svg;
    },
    rg:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${F.R2[k]}" style="fill:${fill}"/>`,
    /* a marker at a place (or a longitude and latitude); a = which side its name sits (r, l, t, b) */
    mk:(c,t,a='r',cls='',k='')=>`<span class="mk ${cls} a-${a}"${k?` data-k="${k}"`:''} data-p="${pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
    lab:(vb,c,t,cls='sea',k='')=>`<span class="lb ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
    off:(vb,c,t,cls='',k='')=>`<span class="offmap ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
    place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
  };
}
const FE=frame(E),FW=frame(W);
/* views: a box of w by h units centred on a longitude and latitude (frame e; 1° of latitude = 40 units), or a longitude and latitude box (the world) */
const vE=(lon,lat,w,h)=>{const [x,y]=llE(lon,lat);return [f1(x-w/2),f1(y-h/2),w,h]};
const vW=(l0,l1,top,bot)=>{const [x0,y0]=llW(l0,top),[x1,y1]=llW(l1,bot);return [x0,y0,f1(x1-x0),f1(y1-y0)]};
const FRV=vE(2.6,46.6,560,520),EUV=vE(14,50,1500,1000);
const FRB='#3f5fa8',FRB2='#93a7d6',BRIT='#b3312c',SPAIN='#c9a227',ALLY='#cdb98a',GREY='#b9b0a0',GRN='#6f9a62',PALE='#e2d6bd';
/* the old provinces, each in one of six colours so that neighbours differ */
const PROVC=['#e3c98f','#b9cf9a','#e6ab8f','#a9c3dd','#d7b3d1','#c7c09a'];
const provs=()=>Object.keys(E.R2).filter(k=>k.startsWith('p_')).map(k=>FE.rg(k,PROVC[E.PC[k]],'prov')).join('');
const deps=(fill='#c9d3ea')=>FE.rg('fr90',fill)+FE.rg('sav','#ddd6c6')+FE.rg('avi','#ddd6c6')+`<path class="dline" d="${E.L.dep}"/><path class="dline" d="${E.L.prov}"/>`;
const plines=()=>`<path class="pline" d="${E.L.prov}"/>`;
/* Napoleon's Europe about 1811: annexed, family kingdoms and dependent states, forced allies */
const VAS=['spain','italy','naples','swiss','rhine','warsaw'],ALLIES=['prussia','austria','russia','denmark','sweden'];
const empire=(show=['emp','vas','ally'],M=FE)=>(show.includes('ally')?ALLIES.map(k=>M.rg(k,ALLY)).join(''):'')+(show.includes('vas')?VAS.map(k=>M.rg(k,FRB2)).join(''):'')+(show.includes('emp')?M.rg('emp',FRB):'');
/* one map figure or one diagram figure of a chain */
function stage(n){
  const m=$('#m'+n),d=$('#d'+n);
  return {m,d,
   map(M,vb,under,over,lab){m.hidden=false;if(d)d.hidden=true;M.build(m,vb,under,over);$('.ov',m).innerHTML=lab;M.place($('.ov',m),vb);routes(m,[0],[0])},
   dia(w,h,svg,lab){if(m)m.hidden=true;d.hidden=false;d.classList.add('dg');const vb=scene(d,w,h,svg);$('.ov',d).innerHTML=typeof lab==='function'?lab(vb):lab;return vb}};
}
const route=pts=>'M'+pts[0]+smooth(pts);
/* a route line for a step s: solid ones draw themselves (pathLength 1), dashed ones fade in */
const rt=(p,s,cls='',st='')=>`<path class="route ${cls}"${s!=null?` data-s="${s}"`:''}${/dash/.test(cls)?'':' pathLength="1"'}${st?` style="${st}"`:''} d="${route(p)}"/>`;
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
const arrow=fig=>`marker-end:url(#ah${fig.id})`;

/* ---------- a small kit of drawn things for the diagrams ---------- */
const BG='#ebe5d8',SK='#e8c4a0',BLUE='#2f4f93',RED='#b3243b',WHITE='#fbf7ee';
/* a standing person, feet at (x, y), about 100 units tall; hat: 'bi' bicorne, 'tri' tricorne, 'cap' red cap, 'priest', 'bonnet', '' none */
const man=(x,y,s=1,o={})=>{const {coat='#3b5a8c',hat='tri',legs='#efe8d6',skin=SK,flip=false,skirt=false,k='',hair='',arms='down',trousers=false,sword=false,stick=false}=o;
 const ar=arms==='up'?['M-12,-68L-24,-100','M12,-68L24,-100']:arms==='one'?['M-12,-68L-23,-42','M12,-68L26,-102']:arms==='fwd'?['M-12,-68L-23,-42','M12,-68L36,-62']:['M-12,-68L-23,-42','M12,-68L23,-42'];
 const H={tri:`<path d="M-17,-92Q0,-102 17,-92L13,-99Q0,-110 -13,-99Z" fill="#2a2620"/>`,
  bi:`<path d="M-22,-93Q0,-90 22,-93Q14,-114 0,-112Q-14,-114 -22,-93Z" fill="#1d1d22" stroke="${INK}" stroke-width="1.5"/><circle cx="8" cy="-101" r="3.2" fill="${RED}" stroke="#fff" stroke-width="1.5"/>`,
  cap:`<path d="M-12,-92Q-14,-110 2,-108Q14,-106 18,-96L13,-92Z" fill="${RED}" stroke="${INK}" stroke-width="2"/><circle cx="-8" cy="-94" r="3" fill="#fff" stroke="${BLUE}" stroke-width="1.5"/>`,
  priest:`<path d="M-15,-93H15L11,-104H-11Z" fill="#1d1d22"/>`,
  bonnet:`<path d="M-13,-88Q-15,-104 0,-104Q15,-104 13,-88Q0,-94 -13,-88Z" fill="#f4efe4" stroke="${INK}" stroke-width="1.8"/>`,
  wig:`<path d="M-12,-90Q-14,-101 0,-100Q14,-101 12,-90Q16,-84 13,-78Q8,-84 0,-86Q-8,-84 -13,-78Q-16,-84 -12,-90Z" fill="#ece8de" stroke="${INK}" stroke-width="1.5"/>`};
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"${k?` data-k="${k}"`:''}>`+
 (skirt?`<path d="M-13,-42L-22,0H22L13,-42Z" fill="${legs}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`:
  trousers?`<path d="M-11,0V-36H-1V0ZM1,0V-36H11V0Z" fill="${legs}" stroke="${INK}" stroke-width="2"/>`:
  `<path d="M-10,-18V-36H-1V-18ZM1,-18V-36H10V-18Z" fill="${legs}" stroke="${INK}" stroke-width="2"/><path d="M-9,0V-18H-2V0ZM2,0V-18H9V0Z" fill="#f4efe4" stroke="${INK}" stroke-width="2"/>`)+
 `<path d="${ar[0]}M${ar[1].slice(1)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${ar[0]}M${ar[1].slice(1)}" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`+
 `<path d="M-15,-32L-12,-73H12L15,-32Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+
 (hair?`<circle cx="0" cy="-85" r="13.5" fill="${hair}"/>`:'')+
 `<circle cx="0" cy="-85" r="11" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`+(H[hat]||'')+
 (sword?`<path d="M-14,-36L-30,-4" stroke="#8a8f96" stroke-width="3.5" stroke-linecap="round"/><path d="M-17,-40L-11,-33" stroke="#c99419" stroke-width="4"/>`:'')+
 (stick?`<path d="M22,-44L30,2" stroke="#6b4a2e" stroke-width="4" stroke-linecap="round"/>`:'')+`</g>`};
const woman=(x,y,s=1,o={})=>man(x,y,s,{skirt:true,hat:'bonnet',legs:'#a85a4a',coat:'#e6d3b0',...o});
const soldier=(x,y,s=1,o={})=>man(x,y,s,{coat:BLUE,hat:'bi',legs:'#f4efe4',...o});
const barrel=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,-36Q-34,0 -26,36H26Q34,0 26,-36Z" fill="#a8743f" stroke="${INK}" stroke-width="3"/><path d="M-30,-16H30M-30,16H30" stroke="#4a3a2a" stroke-width="4"/></g>`;
const chest=(x,y,s=1,r=0)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><rect x="-26" y="-20" width="52" height="40" fill="#c9a36a" stroke="${INK}" stroke-width="3"/><path d="M-26,-6H26M-10,-20V20M10,-20V20" stroke="#7a5a30" stroke-width="2"/></g>`;
const sheet=(x,y,s=1,stamp=false,lines=5)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="15" fill="${RED}" stroke="#7d1f1b" stroke-width="2.5"/>`:''}</g>`;
const coin=(x,y,r=13)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2b648" stroke="#8a6512" stroke-width="2.5"/><text x="${x}" y="${y+r*.38}" text-anchor="middle" font-size="${r*1.1}" font-weight="700" fill="#8a6512" font-family="Georgia,serif">L</text>`;
const hall=(x,y,s=1,c='#e7dfcc')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-20L0,-54L70,-20Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-70" y="-20" width="140" height="11" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/>${[-50,-25,0,25,50].map(q=>`<rect x="${q-6}" y="-9" width="12" height="42" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`).join('')}<rect x="-78" y="33" width="156" height="10" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/></g>`;
const crown=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,14L-30,-14L-14,0L0,-22L14,0L30,-14L26,14Z" fill="#e2b648" stroke="#8a6512" stroke-width="3" stroke-linejoin="round"/><rect x="-26" y="14" width="52" height="8" fill="${BLUE}" stroke="#8a6512" stroke-width="2.5"/></g>`;
const church=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-50" y="-40" width="100" height="70" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><path d="M-58,-40L0,-80L58,-40Z" fill="#b8a98a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-14" y="-126" width="28" height="56" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><path d="M-18,-126L0,-150L18,-126Z" fill="#b8a98a" stroke="${INK}" stroke-width="3"/><path d="M0,-150V-168M-7,-161H7" stroke="${INK}" stroke-width="3"/><path d="M-12,30V0Q0,-14 12,0V30" fill="#7a5a3a" stroke="${INK}" stroke-width="2.5"/></g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const arr=(d,c='#2f4f93',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const heads=`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2f4f93"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${RED}"/></marker><marker id="ahk" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#5b5346"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2e7d5b"/></marker></defs>`;
const paper=(w,h)=>heads+`<rect width="${w}" height="${h}" fill="${BG}"/>`;
const card=(x,y,w,h,f='#f6f1e4')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}" stroke="#b9ae98" stroke-width="2.5"/>`;
const tag=(x,y,t,c=RED)=>`<g transform="translate(${x},${y})"><rect x="${-(t.length*5+18)}" y="-13" width="${t.length*10+36}" height="26" rx="13" fill="${c}"/><text y="6" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${t}</text></g>`;
/* the blade of the guillotine, drawn plainly */
const guillotine=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-70" y="-10" width="140" height="22" fill="#6b4a2e" stroke="${INK}" stroke-width="3"/><path d="M-34,-10V-190M34,-10V-190" stroke="#7a5a3a" stroke-width="12"/><path d="M-44,-196H44" stroke="#5b3a26" stroke-width="12" stroke-linecap="round"/><path d="M-28,-150H28L28,-122L-28,-104Z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5"/><rect x="-30" y="-40" width="60" height="18" fill="#7a5a3a" stroke="${INK}" stroke-width="2.5"/><path d="M-70,12L-90,40M70,12L90,40" stroke="#6b4a2e" stroke-width="8"/></g>`;
/* rows of dots: n dots of colour c in a block starting at (x, y), cols per row */
const dots=(x,y,n,c,cols=10,g=18,r=6.5,cls='')=>Array.from({length:n},(_,i)=>`<circle class="${cls}" cx="${x+(i%cols)*g}" cy="${y+Math.floor(i/cols)*g}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('');
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- slide 1: the main events, 1789 to 1799, on a time line ---------- */
{
const fig=$('#d1'),cap=$('#cap1');
/* a time line that gives 1789 more room: before 1789, 1789 by months, then the years to 1804 */
const X=t=>t<1789?40+(t-1788.5)*100:t<1790?90+(t-1789)*270:360+(t-1790)*44.3;
const AX=420;
const ST=[['Moderate stage<small>1789–92</small>',1789.34,1792.72,'#e7b9a0'],['Radical<small>1792–95</small>',1792.72,1795.84,'#d98b8b'],['Directory<small>1795–99</small>',1795.84,1799.86,'#b9c7e0'],['Consulate<small>1799–1804</small>',1799.86,1804.3,'#c9b6dc']];
const EV=[
 {t:1788.6,x:70,y:300,yr:'Before 1789',h:'Conditions in France',p:'An absolute king, a society of privileged orders, an empty treasury, and the new ideas of the Enlightenment. Slides 2 to 10 follow these causes.',st:'Before the Revolution'},
 {t:1789.34,x:130,y:120,yr:'May 1789',h:'Calling of the Estates General',p:'Called to solve the money crisis, the Estates General met at Versailles on 5 May 1789, for the first time since 1614.'},
 {t:1789.47,x:200,y:210,yr:'20 June 1789',h:'The Tennis Court Oath',p:'Shut out of their hall, the deputies of the Third Estate, now calling themselves the National Assembly, swore not to part until France had a constitution.'},
 {t:1789.53,x:270,y:120,yr:'14 July 1789',h:'The storming of the Bastille',p:'Parisians looking for gunpowder took the royal fortress and prison. The king withdrew his troops, and the Assembly was saved.'},
 {t:1789.58,x:300,y:300,yr:'Late July 1789',h:'The Great Fear',p:'Rumours that the nobles had hired brigands spread panic through the countryside. Peasants armed themselves and burned the records of their dues in the lords’ châteaux.'},
 {t:1789.65,x:345,y:210,yr:'26 August 1789',h:'The Declaration of the Rights of Man',p:'The Assembly declared that men are born and remain free and equal in rights, and that sovereignty rests with the nation.'},
 {t:1790.53,x:410,y:120,yr:'July 1790',h:'The Civil Constitution of the Clergy',p:'Bishops and priests became officials, elected by the voters and paid by the state. The oath it demanded split the clergy.'},
 {t:1792.3,x:440,y:300,yr:'April 1792',h:'The Revolutionary wars begin',p:'France declared war on Austria, and Prussia joined Austria. With short pauses, the wars lasted until 1815.'},
 {t:1792.72,x:500,y:210,yr:'September 1792',h:'The National Convention',p:'Elected by all adult men, the Convention abolished the monarchy and declared France a republic.'},
 {t:1793.06,x:560,y:120,yr:'21 January 1793',h:'The execution of Louis XVI',p:'Tried by the Convention and found guilty of treason, the former king was guillotined in Paris.'},
 {t:1793.26,x:590,y:300,yr:'April 1793',h:'The Committee of Public Safety',p:'Set up to defend the Republic against invasion and revolt, it ruled France through the Terror.'},
 {t:1794.57,x:650,y:210,yr:'July 1794',h:'The Thermidorian Reaction',p:'Robespierre’s opponents in the Convention had him arrested and guillotined, and the Terror came to an end.'},
 {t:1795.84,x:720,y:120,yr:'November 1795',h:'The Directory',p:'A new constitution gave power to five Directors and two councils elected by men of property.'},
 {t:1799.95,x:850,y:210,yr:'December 1799',h:'Napoleon becomes First Consul',p:'After his coup of November 1799, a new constitution made General Bonaparte First Consul, with the real power in his hands.'}];
const stageOf=t=>{const s=ST.find(s=>t>=s[1]-.001&&t<s[2]);return s?s[0].replace(/<small>(.*)<\/small>/,', $1').replace('Radical','The radical stage').replace('Moderate stage','The moderate stage').replace('Directory','The Directory').replace('Consulate','The Consulate'):'Before the Revolution'};
const YRS=[1789,1790,1792,1794,1796,1798,1800,1802,1804];
let svg=paper(1000,580)+card(20,30,960,530,'#f4efe2')+
 ST.map(([,a,b,c])=>`<rect x="${X(a)}" y="462" width="${Math.min(X(b),975)-X(a)}" height="62" fill="${c}" stroke="#fff" stroke-width="2"/>`).join('')+
 `<path d="M40,${AX}H975" stroke="${INK}" stroke-width="3"/><path d="M90,${AX-8}V${AX+8}M360,${AX-8}V${AX+8}" stroke="${INK}" stroke-width="3"/>`+
 YRS.slice(2).map(y=>`<path d="M${X(y)},${AX-6}V${AX+6}" stroke="${INK}" stroke-width="2"/>`).join('')+
 [5,7,9,11].map(m=>`<path d="M${X(1789+(m-1)/12)},${AX-4}V${AX+4}" stroke="#8a7f6a" stroke-width="1.5"/>`).join('')+
 `<rect x="90" y="${AX-14}" width="270" height="28" fill="#c99419" opacity=".16"/>`+
 EV.map(e=>`<path d="M${e.x},${e.y}L${X(e.t)},${AX}" stroke="#8a7f6a" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${X(e.t)}" cy="${AX}" r="5" fill="${RED}"/>`).join('');
const vb=scene(fig,1000,580,svg);
$('.ov',fig).innerHTML=ST.map(([t,a,b])=>lbx(vb,[(X(a)+Math.min(X(b),975))/2,493],t,'sm')).join('')+
 lbx(vb,[225,AX-28],'1789, month by month','sm')+[1789,...YRS.slice(1,-1)].map(y=>lbx(vb,[X(y),AX+22],y,'yr')).join('');
$('#s1 .figt').textContent='The main events of the Revolution, 1789 to 1799';
taps(fig,EV,vb,e=>say(cap,{yr:e.yr,h:e.h,p:e.p,w:e.st||stageOf(e.t),wl:'Stage:'}));
}

/* ---------- slide 2: the palace of Versailles ---------- */
{
const fig=$('#d2'),cap=$('#cap2');
const tree=(x,y,r=11)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#7f9a5a" stroke="#5a7240" stroke-width="2"/>`;
const svg=heads+`<rect width="1000" height="640" fill="#dfe6cf"/>`+
 /* gardens: parterres, groves and the cross-shaped Grand Canal, to the west (top) */
 `<rect x="250" y="40" width="500" height="250" fill="#cfdcb4"/>`+
 [290,330,370,630,670,710].map(x=>[80,120,160,200,240].map(y=>tree(x,y)).join('')).join('')+
 `<rect x="410" y="210" width="80" height="70" rx="8" fill="#b9cf98" stroke="#8aa66a" stroke-width="2"/><rect x="510" y="210" width="80" height="70" rx="8" fill="#b9cf98" stroke="#8aa66a" stroke-width="2"/>`+
 `<path d="M488,40V200M512,40V200" stroke="#9fb7c9" stroke-width="2"/><rect x="488" y="20" width="24" height="185" fill="#8fb3cc" stroke="#5f87a3" stroke-width="2"/><rect x="380" y="98" width="240" height="22" fill="#8fb3cc" stroke="#5f87a3" stroke-width="2"/><circle cx="500" cy="212" r="16" fill="#8fb3cc" stroke="#5f87a3" stroke-width="2"/>`+
 /* the palace */
 `<rect x="110" y="300" width="200" height="44" fill="#efe3c4" stroke="${INK}" stroke-width="3"/><rect x="690" y="300" width="200" height="44" fill="#efe3c4" stroke="${INK}" stroke-width="3"/>`+
 `<rect x="300" y="292" width="400" height="54" fill="#f3e8cb" stroke="${INK}" stroke-width="3"/>`+
 `<rect x="420" y="296" width="160" height="14" fill="#e2b648" stroke="#8a6512" stroke-width="2" data-k="mir"/>`+
 `<path d="M400,346V440H440V380H560V440H600V346" fill="#f3e8cb" stroke="${INK}" stroke-width="3"/>`+
 `<rect x="460" y="346" width="80" height="34" fill="#e9dcc0" stroke="${INK}" stroke-width="2.5"/><rect x="487" y="334" width="26" height="14" fill="${RED}" stroke="${INK}" stroke-width="2"/>`+
 `<rect x="440" y="380" width="120" height="60" fill="#d8cdb4"/>`+
 `<path d="M400,440Q500,500 600,440Z" fill="#d6ccb4" stroke="${INK}" stroke-width="2.5"/>`+
 /* the town, to the east (bottom), and the three avenues */
 `<path d="M470,470L200,640H270L490,480ZM490,482L475,640H525L510,482ZM530,480L730,640H800L510,470Z" fill="#cfc6b0"/>`+
 [[150,540,90,60],[260,560,70,50],[640,560,80,50],[760,540,90,60],[360,600,70,30],[580,600,70,30],[120,610,90,26],[790,610,90,26]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c7a98a" stroke="#8a6f55" stroke-width="2"/>`).join('');
const vb=scene(fig,1000,640,svg);
$('.ov',fig).innerHTML=lbx(vb,[700,64],'the gardens<br>and the Grand Canal','sm')+lbx(vb,[210,364],'north wing','sm')+lbx(vb,[790,364],'south wing','sm')+
 lbx(vb,[500,620],'the town of Versailles','sm')+lbx(vb,[500,455],'courtyards','sm')+lbx(vb,[140,40],'west ↑','sm');
$('#s2 .figt').textContent='Versailles: a palace built to show the power of the king';
const P=[
 {x:500,y:372,h:'The king’s bedchamber',p:'It lies at the very centre of the palace, looking east over the Marble Court towards the rising sun. The king’s rising each morning, the lever, was a ceremony watched by courtiers, and great nobles competed for the honour of handing him his shirt.',w:'Even the king’s daily life was a public show of majesty, and the nobles became its servants.'},
 {x:430,y:290,h:'The Hall of Mirrors',p:'A gallery 73 metres long, built from 1678 to 1684. Its 357 mirrors face seventeen tall windows that look over the gardens, and its painted ceiling celebrates the victories of Louis XIV.',w:'Built to dazzle visitors and foreign ambassadors with the glory of the Sun King.'},
 {x:190,y:322,h:'The wings',p:'The long wings housed princes and courtiers. Louis XIV moved his court and government to Versailles in 1682, and the great nobles were expected to live here, far from their estates, where the king could watch them.',w:'Nobles who once ruled their own lands now competed for the king’s favour. This is how Louis XIV sidelined the nobility.'},
 {x:620,y:178,h:'The gardens',p:'André Le Nôtre laid out the gardens in straight lines, with fountains, statues and a cross-shaped Grand Canal more than a kilometre and a half long, on which boats sailed.',w:'Even nature was set in order around the king.'},
 {x:500,y:560,h:'The town and the three avenues',p:'Three straight avenues meet in front of the palace; the middle one comes from Paris, about 20 kilometres away. The town grew up to serve the court. In 1789 the Estates General met here, in a hall in the town.',w:'All roads led to the king.'}];
taps(fig,P,vb,p=>say(cap,p));
}

/* ---------- slide 3: the empire Louis XV lost ---------- */
{
const fig=$('#m3'),cap=$('#cap3'),ft=$('#s3 .figt'),M=FW,ov=$('.ov',fig);
const AM=vW(-110,-52,55,12),IN=vW(66,93.5,29,5);
let where='am',year='54';
const N={
 am54:{ft:'North America in 1754: New France encircles the British colonies',who:'North America, 1754',h:'New France',
  p:'France claimed a great arc of land from the St Lawrence through the Great Lakes and down the Mississippi to New Orleans. But fewer than 100,000 French settlers lived there, against more than a million in the British colonies.',w:'A huge empire with few people was hard to defend.',wl:'What to notice:'},
 am63:{ft:'North America in 1763: France is gone from the mainland',who:'North America, 1763',h:'New France is lost',
  p:'By the Treaty of Paris, Canada and all the land east of the Mississippi went to Britain. Louisiana, west of the river, with New Orleans, had already been handed to Spain. France kept only the fishing islands of Saint-Pierre and Miquelon and its sugar islands in the Caribbean.',
  w:'The defeat shattered French prestige. Fifteen years later France took its revenge by helping the American colonists against Britain.'},
 in54:{ft:'India in 1754: the French lead in the south',who:'India, 1754',h:'Dupleix and the French',
  p:'From Pondicherry the governor, Joseph François Dupleix, had made France the strongest European power in south India by backing Indian princes in the Carnatic and the Deccan with French troops. In 1754 he was recalled to France.',w:'The French and British East India Companies were rivals for trade and influence.',wl:'What to notice:'},
 in63:{ft:'India in 1763: five trading posts',who:'India, 1763',h:'The dream of an empire ends',
  p:'Britain won at Plassey in Bengal in 1757 and at Wandiwash in the south in 1760, and took Pondicherry in 1761. In 1763 France got back its trading posts, Pondicherry, Chandernagore, Mahé, Karikal and Yanam, but could keep no forts or troops in Bengal.',
  w:'The end of the French hope of an empire in India. Britain’s East India Company went on to rule much of the country.'}};
function show(){
  const k=where+year,n=N[k];
  if(where==='am'){
    if(year==='54'){M.build(fig,AM,M.rg('nfE',FRB)+M.rg('nfW',FRB)+M.rg('br54',BRIT)+M.rg('flo',SPAIN)+M.rg('nsp',SPAIN));
      ov.innerHTML=M.lab(AM,[-86,45.8],'New France','tag')+M.lab(AM,[-78.6,35.4],'British<br>colonies','tag two')+M.lab(AM,[-104,29.5],'Spanish','tag')+
       M.mk('quebec','Quebec','r')+M.mk('neworleans','New Orleans','b')+M.lab(AM,[-64,30],'Atlantic Ocean','sea');}
    else{M.build(fig,AM,M.rg('nfE',BRIT)+M.rg('br54',BRIT)+M.rg('flo',BRIT)+M.rg('nfW',SPAIN)+M.rg('nsp',SPAIN));
      ov.innerHTML=M.lab(AM,[-82,42],'British','tag')+M.lab(AM,[-101,38],'Spanish','tag')+M.mk('neworleans','New Orleans','b')+
       M.mk('stpierre','Saint-Pierre','l','fr')+M.mk('capfrancais','Saint-Domingue','r','fr')+M.mk('martinique','Martinique','l','fr')+M.lab(AM,[-64,30],'Atlantic Ocean','sea');}
  }else{
    M.build(fig,IN,'');
    ov.innerHTML=(year==='54'?M.lab(IN,[78.6,14.6],'Carnatic','tag')+M.lab(IN,[77.6,18.6],'Deccan','tag')+M.mk('pondicherry','Pondicherry','r','fr')+M.mk('madras','Madras','r','gb')+M.mk('chandernagore','Chandernagore','l','fr')
      :M.mk('pondicherry','Pondicherry','r','fr')+M.mk('chandernagore','Chandernagore','l','fr')+M.mk('mahe','Mahé','l','fr')+M.mk('yanam','Yanam','r','fr')+
       M.mk('plassey','Plassey 1757','t','war')+M.mk('wandiwash','Wandiwash 1760','t','war'))+M.lab(IN,[87.5,15.5],'Bay of Bengal','sea')+M.lab(IN,[69.5,14],'Arabian Sea','sea');
  }
  M.place(ov,where==='am'?AM:IN);ft.textContent=n.ft;say(cap,n);
}
opts($('#where3'),v=>{where=v;show()});opts($('#year3'),v=>{year=v;show()});show();
}

/* ---------- slide 4: one kingdom, many rules ---------- */
{
const fig=$('#m4'),cap=$('#cap4'),M=FE,vb=FRV;
M.build(fig,vb,provs()+M.rg('sav','#d8d2c4')+M.rg('avi','#d8d2c4'),plines());
$('.ov',fig).innerHTML=M.lab(vb,[-4.6,45.4],'Bay of Biscay','sea')+M.lab(vb,[4.4,42.6],'Mediterranean','sea')+M.lab(vb,[-1.6,50.2],'English Channel','sea');
$('#s4 .figt').textContent='France before 1789: about thirty provinces, each with its own rules';
const P=[
 {lab:'Paris',x:2.35,y:48.86,h:'Paris: the Parlement and the Bastille',p:'The Parlement of Paris was the greatest of the thirteen royal law courts, and its area covered about a third of the kingdom. Its judges, like many officials, had bought their offices and could hand them on to their sons. In the Bastille, the king could hold anyone named in a lettre de cachet, without trial.',w:'Justice and office were property to be bought and inherited, and liberty could be taken away by a sealed letter.'},
 {lab:'Brittany',x:-2.9,y:48.15,h:'Brittany: its own Estates, and no salt tax',p:'Brittany had joined France in 1532 on its own terms. It kept its own Estates, which voted its taxes, and paid no salt tax, while round Paris salt was taxed so heavily that smuggling it was a trade.',w:'The same kingdom, but very different burdens from one province to the next.'},
 {lab:'Languedoc',x:3.1,y:43.85,h:'Languedoc: written law in the south',p:'Languedoc, too, kept its own Estates. Like the rest of the south it lived under written law, based on Roman law, while the north followed hundreds of local customs.',w:'Overlapping and conflicting laws made justice slow, costly and uncertain.'},
 {lab:'Alsace',x:7.45,y:48.3,h:'Alsace and Lorraine: foreign for trade',p:'For customs, Alsace and Lorraine were treated as foreign provinces: goods from the rest of France paid duty to enter them, while they traded freely with the German lands next door. Tolls on roads and rivers were charged all over the kingdom.',w:'Duties inside the kingdom, and measures that changed from town to town, hampered trade.'},
 {lab:'Corsica',x:9.05,y:42.2,h:'Corsica: the newest province',p:'France bought Corsica from the Republic of Genoa in 1768. Napoleon Bonaparte was born there the next year.',w:'Provinces had joined France at different times and on different terms, and kept different rights.'}];
taps(fig,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
}

/* ---------- slide 5: the three estates ---------- */
{
const fig=$('#d5'),cap=$('#cap5');
const hare=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="20" ry="12" fill="#a08060" stroke="${INK}" stroke-width="2"/><circle cx="18" cy="-8" r="8" fill="#a08060" stroke="${INK}" stroke-width="2"/><path d="M18,-14L16,-32M22,-14L24,-31" stroke="#a08060" stroke-width="5" stroke-linecap="round"/></g>`;
const bird=(x,y)=>`<path d="M${x-14},${y}Q${x-6},${y-10} ${x},${y-2}Q${x+6},${y-10} ${x+14},${y}" fill="none" stroke="#3a3530" stroke-width="3" stroke-linecap="round"/>`;
const wheat=(x,y)=>`<path d="M${x},${y}V${y-46}" stroke="#b08a2e" stroke-width="2.5"/><ellipse cx="${x}" cy="${y-50}" rx="4" ry="9" fill="#d8b44a"/>`;
/* the peasant, bent under his load; feet at (0, 0) */
const limb=(d,w,c)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const peasant=limb('M-14,0L-8,-36L-4,-70',12,'#7a6a52')+limb('M16,0L14,-38L8,-70',12,'#7a6a52')+`<path d="M-22,2h16M10,2h16" stroke="#4a3a2a" stroke-width="7" stroke-linecap="round"/>`+limb('M2,-74L-56,-110',28,'#9a7a52')+
 `<circle cx="-84" cy="-100" r="19" fill="${SK}" stroke="${INK}" stroke-width="2.5"/><circle cx="-92" cy="-102" r="2.6" fill="${INK}"/><path d="M-102,-92Q-96,-86 -88,-90" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-110,-108H-58M-98,-108Q-86,-130 -70,-108" fill="#6b5a3a" stroke="${INK}" stroke-width="2.5"/>`+
 limb('M-60,-106L-84,-70L-98,-52',10,'#9a7a52')+`<path d="M-96,-84L-112,2" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round"/>`;
/* the riders: the priest behind, the noble in front */
const priest=`<g data-k="cl" transform="translate(-10,-100)"><path d="M-15,0L-17,-52H17L15,0Z" fill="#26232b" stroke="${INK}" stroke-width="2.5"/>${limb('M-10,-2L-24,30',10,'#26232b')}${limb('M10,-2L4,32',10,'#26232b')}<circle cx="0" cy="-66" r="12" fill="${SK}" stroke="${INK}" stroke-width="2.5"/><path d="M-15,-75H15L11,-87H-11Z" fill="#26232b"/><path d="M-6,-36H6M0,-42V-28" stroke="#e2b648" stroke-width="3"/></g>`;
const noble=`<g data-k="no" transform="translate(-46,-124)"><path d="M-15,0L-17,-54H17L15,0Z" fill="#2f4f93" stroke="${INK}" stroke-width="2.5"/>${limb('M-10,-2L-26,28',9,'#f4efe4')}${limb('M10,-2L-2,30',9,'#f4efe4')}<circle cx="0" cy="-68" r="12" fill="${SK}" stroke="${INK}" stroke-width="2.5"/>`+
 `<path d="M-19,-77Q0,-73 19,-77Q12,-96 0,-94Q-12,-96 -19,-77Z" fill="#1d1d22"/><path d="M8,-89Q22,-112 30,-96" fill="none" stroke="#f4efe4" stroke-width="5" stroke-linecap="round"/><path d="M14,-24L42,10" stroke="#8a8f96" stroke-width="4" stroke-linecap="round"/><path d="M10,-28L18,-20" stroke="#c99419" stroke-width="5"/></g>`;
const svg=paper(900,560)+`<rect x="0" y="500" width="900" height="60" fill="#c8b48a"/>`+
 [70,94,118,142,166,190,640,664,688,712,736,760,784,808].map(x=>wheat(x,500)).join('')+hare(130,486,1.1)+hare(720,488,1)+bird(110,380)+bird(170,350)+bird(700,400)+bird(760,370)+
 `<g transform="translate(470,500) scale(1.75)">${peasant}${noble}${priest}</g>`;
const vb=scene(fig,900,560,svg);
const T=(x,y)=>[470+1.75*x,500+1.75*y];
$('.ov',fig).innerHTML='';
$('#s5 .figt').textContent='The Third Estate carries the other two';
const P=[
 {xy:T(18,-176),h:'The First Estate: the clergy',p:'The Church owned about a tenth of the land and collected the tithe, a share of every harvest, yet paid no taxes, only a ‘free gift’ to the king of an amount it chose itself. Its bishops were nobles; its parish priests were poor.',w:'Many poor priests sided with the Third Estate when the Revolution came.'},
 {xy:T(-62,-206),h:'The Second Estate: the nobles',p:'About 2 per cent of the people held about 30 per cent of the land and the highest posts in the army, the government and the Church. They paid few taxes, and collected dues and forced labour, the corvée, from the peasants.',w:'In the 1700s the nobles enforced their old rights more harshly, the ‘feudal reaction’, and blocked every tax reform.'},
 {xy:T(-40,-60),h:'The Third Estate',p:'Everyone else: about 96 per cent of the people, from rich bankers and lawyers to peasants and labourers. They held no privileges, yet the whole weight of taxation fell on them.',w:'The privileged had rights but no obligations; the unprivileged had all the obligations and no rights.'},
 {xy:[150,420],h:'Hunting rights',p:'Only the lord could hunt, and keep pigeons. Hares, deer and birds ate the peasants’ crops, and a peasant who killed them could be punished.',w:'An old privilege with no use to the state, kept only for the lord’s pleasure: an ‘effete survival’ of feudalism.'}];
taps(fig,P.map(p=>({...p,x:p.xy[0],y:p.xy[1]})),vb,(p,i)=>{say(cap,p);focus(fig,i===0?'cl':i===1?'no':null)});
}

/* ---------- slide 6: three people of the Third Estate ---------- */
{
const fig=$('#d6'),cap=$('#cap6'),ft=$('#s6 .figt');
const list=(x,y,h,items,c=INK)=>`<text x="${x}" y="${y}" font-size="19" font-weight="800" fill="${c}" font-family="Mulish,system-ui,sans-serif">${h}</text>`+items.map((t,i)=>`<circle cx="${x+7}" cy="${y+30+i*30}" r="5" fill="${c}"/><text x="${x+22}" y="${y+36+i*30}" font-size="18" fill="${INK}" font-family="Mulish,system-ui,sans-serif">${t}</text>`).join('');
const D={
 bou:{fig:man(200,470,2.6,{coat:'#3d4a6b',legs:'#2a2f3b',hat:'tri'})+sheet(310,330,.8,true,4),
  pan:list(420,90,'They had',['wealth from trade, banking and the law','education, and the new books'],'#2e7d5b')+list(420,210,'They lacked',['noble rank and honours','the highest offices','any voice at court'],RED)+list(420,360,'They wanted',['careers open to talent','a parliament and a constitution','free speech and free trade'],'#2f4f93'),
  ft:'The bourgeois: wealth without rank',h:'The bourgeoisie',p:'Lawyers, doctors, bankers, merchants, manufacturers and lesser officials: rich and educated, but shut out of the highest posts and looked down on by the nobles.',w:'Imbued with the ideas of the Enlightenment, they would lead the Revolution.'},
 pea:{fig:man(200,470,2.6,{coat:'#8a6a42',legs:'#6b5a42',hat:'',hair:'#6b5a3a',trousers:true,stick:true}),
  pan:list(420,90,'Out of every harvest went',['the tithe, to the Church','dues and forced labour, to the lord','the taille and the salt tax, to the king'],RED)+list(420,250,'What was left',['seed for next year','food, if the harvest was good'],'#8a6512')+list(420,370,'They wanted',['an end to the dues and the tithe','land of their own','fair taxes'],'#2f4f93'),
  ft:'The peasant: free, but paying three masters',h:'The peasants',p:'Most French peasants were no longer serfs, and many owned a little land. But they paid the lord, the Church and the king, and a bad harvest could mean hunger.',w:'When the Revolution began, the peasants rose against the lords’ châteaux and won the end of feudal dues.'},
 wor:{fig:man(200,470,2.6,{coat:'#6b6f5a',legs:'#4a4a42',hat:'cap',trousers:true}),
  pan:`<text x="420" y="100" font-size="19" font-weight="800" fill="${INK}" font-family="Mulish,system-ui,sans-serif">In the decade before 1789</text>`+
   `<rect x="440" y="${430-62*2.2}" width="120" height="${62*2.2+100}" fill="${RED}" transform="translate(0,-100)"/><rect x="640" y="${430-22*2.2}" width="120" height="${22*2.2+100}" fill="#2f4f93" transform="translate(0,-100)"/>`+
   `<path d="M420,430H800" stroke="${INK}" stroke-width="2.5" transform="translate(0,-100)"/><path d="M420,${330-100}H800" stroke="#8a7f6a" stroke-width="1.5" stroke-dasharray="5 4"/>`+
   `<text x="500" y="${330-62*2.2-14}" text-anchor="middle" font-size="22" font-weight="800" fill="${RED}" font-family="Mulish,system-ui,sans-serif">+62%</text><text x="700" y="${330-22*2.2-14}" text-anchor="middle" font-size="22" font-weight="800" fill="#2f4f93" font-family="Mulish,system-ui,sans-serif">+22%</text>`+
   `<text x="500" y="365" text-anchor="middle" font-size="18" fill="${INK}" font-family="Mulish,system-ui,sans-serif">cost of living</text><text x="700" y="365" text-anchor="middle" font-size="18" fill="${INK}" font-family="Mulish,system-ui,sans-serif">wages</text>`+
   `<text x="420" y="430" font-size="18" fill="${INK}" font-family="Mulish,system-ui,sans-serif">From 1787 to 1789, as many as half</text><text x="420" y="456" font-size="18" fill="${INK}" font-family="Mulish,system-ui,sans-serif">of town workers were out of work.</text>`,
  ft:'The town worker: prices race ahead of wages',h:'The urban labourers',p:'Craftsmen, journeymen and day labourers in the towns, the poorest of the Third Estate. Bread was their staple food, and when its price rose they went hungry.',w:'Desperate and close at hand, the crowds of Paris would decide the course of the Revolution more than once.'}};
function show(v){
  const d=D[v],vb=scene(fig,840,500,paper(840,500)+card(20,20,360,460,'#f4efe2')+card(400,20,420,460,'#f8f4ea')+d.fig+d.pan);
  $('.ov',fig).innerHTML='';ft.textContent=d.ft;say(cap,{h:d.h,p:d.p,w:d.w});
}
opts($('#who6'),show);show('bou');
}

/* ---------- slide 7: who should hold power? ---------- */
{
const fig=$('#d7'),cap=$('#cap7'),ft=$('#s7 .figt');
const box=(x,y,w,h,t,c='#f6f1e4',s=INK)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}" stroke="${s}" stroke-width="3"/>`;
const people=(x,y,n,g=46,s=.55)=>Array.from({length:n},(_,i)=>man(x+i*g,y,s,{coat:['#8a6a42','#6b6f5a','#3d4a6b','#7a4a3a','#5d6b3a'][i%5],hat:i%3?'':'cap',legs:'#6b5a42',trousers:true})).join('');
const book=(x,y,t,yr)=>`<g transform="translate(${x},${y})"><rect x="-58" y="-38" width="116" height="76" rx="4" fill="#7a2a33" stroke="${INK}" stroke-width="2.5"/><rect x="-50" y="-30" width="100" height="60" fill="none" stroke="#e2b648" stroke-width="1.5"/></g>`;
const D={
 old:{ft:'The Old Regime: every power in the king’s hands',
  svg:`<circle cx="420" cy="230" r="150" fill="#f3e2b2" stroke="#c99419" stroke-width="4"/>`+[...Array(16)].map((_,i)=>{const a=i*Math.PI/8;return `<path d="M${420+160*Math.cos(a)},${230+160*Math.sin(a)}L${420+188*Math.cos(a)},${230+188*Math.sin(a)}" stroke="#c99419" stroke-width="5" stroke-linecap="round"/>`}).join('')+
   crown(420,130,1.3)+box(300,180,240,40,'','#fff8e6')+box(300,232,240,40,'','#fff8e6')+box(300,284,240,40,'','#fff8e6')+people(250,500,8)+
   arr('M420,385V420','#8a6512',5,'ahk')+hall(780,250,1)+`<rect x="764" y="270" width="32" height="26" rx="4" fill="#8a8f96" stroke="${INK}" stroke-width="2.5"/><path d="M770,270v-10a10,10 0 0 1 20,0v10" fill="none" stroke="${INK}" stroke-width="3.5"/>`,
  lab:vb=>lbx(vb,[420,200],'makes the laws','sm')+lbx(vb,[420,252],'governs','sm')+lbx(vb,[420,304],'judges','sm')+lbx(vb,[420,60],'by the grace of God','sm')+lbx(vb,[420,355],'THE KING')+lbx(vb,[420,525],'subjects who obey','sm')+lbx(vb,[780,340],'the Estates General<small>not called since 1614</small>'),
  h:'The Old Regime: everything in the king’s hands',p:'The king made the laws, governed and judged, by the grace of God, and answered to no assembly. The Church taught obedience, and the censor and the lettre de cachet silenced critics.',w:'Is this reasonable? Is it just?',wl:'What the thinkers asked:'},
 mon:{ft:'Montesquieu, 1748: divide the power into three',
  svg:box(60,150,250,150,'')+box(375,150,250,150,'')+box(690,150,250,150,'')+hall(185,220,.8)+crown(500,215,1.2)+
   `<g transform="translate(815,225)"><path d="M0,-50V40M-50,-30H50" stroke="${INK}" stroke-width="5"/><path d="M-50,-30L-66,10H-34ZM50,-30L34,10H66Z" fill="#e2b648" stroke="${INK}" stroke-width="3"/></g>`+
   arr('M318,205H366','#2e7d5b',5,'ahg')+arr('M366,250H318','#2e7d5b',5,'ahg')+arr('M633,205H681','#2e7d5b',5,'ahg')+arr('M681,250H633','#2e7d5b',5,'ahg')+
   `<path d="M185,310Q500,420 815,310" fill="none" stroke="#2e7d5b" stroke-width="5" stroke-dasharray="9 7" marker-end="url(#ahg)"/>`+book(500,470),
  lab:vb=>lbx(vb,[185,120],'Legislature<small>makes the laws</small>')+lbx(vb,[500,120],'Executive<small>carries them out</small>')+lbx(vb,[815,120],'Judiciary<small>judges by the law</small>')+lbx(vb,[500,400],'each power checks the others','sm')+lbx(vb,[500,470],'The Spirit<br>of the Laws','dk'),
  h:'Montesquieu: divide the power',p:'In The Spirit of the Laws (1748), Montesquieu, a judge of the Parlement of Bordeaux who had lived in England, argued that liberty is safe only if the power to make laws, the power to carry them out and the power to judge are held by different hands, each able to check the others.',w:'The Americans built their Constitution on this idea, and the French wrote it into the Declaration of 1789.'},
 vol:{ft:'Voltaire: put every authority to the test of reason',
  svg:`<g transform="translate(200,300)"><path d="M-30,60H30L20,20H-20Z" fill="#8a6512" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="0" rx="40" ry="24" fill="#e2b648" stroke="${INK}" stroke-width="3"/><path d="M0,-24Q16,-50 0,-80Q-16,-50 0,-24Z" fill="#f4a63a" stroke="#c46a12" stroke-width="2"/></g>`+
   `<path d="M240,220L760,90V510L240,330Z" fill="#f7e7a8" opacity=".55"/>`+church(680,190,.62)+
   `<g transform="translate(690,330)">${sheet(0,0,.7,false,4)}${cross(0,0,26,7)}</g>`+
   `<g transform="translate(690,460)"><rect x="-44" y="-34" width="88" height="62" fill="#8f877a" stroke="${INK}" stroke-width="3"/><path d="M-44,-34V-50h16v16M-12,-34V-50h24v16M28,-34V-50h16v16" fill="#8f877a" stroke="${INK}" stroke-width="3"/>${[-24,0,24].map(x=>`<path d="M${x},-20V14" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`,
  lab:vb=>lbx(vb,[200,410],'reason, and wit')+lbx(vb,[850,170],'intolerance<small>of the Church</small>')+lbx(vb,[850,330],'censorship<small>of books</small>')+lbx(vb,[850,460],'prison<small>without trial</small>')+lbx(vb,[420,520],'‘Crush the infamous thing!’','sm'),
  h:'Voltaire: dare to question',p:'Voltaire attacked intolerance, superstition and censorship with wit. Twice locked in the Bastille, he praised English liberty in his Letters on the English (1734), which were burned in Paris, and mocked blind optimism in Candide (1759). His cry against the Church’s intolerance was ‘Crush the infamous thing!’',w:'People learned to laugh at the authorities they had been taught to fear.'},
 rou:{ft:'Rousseau, 1762: the people are sovereign',
  svg:box(80,60,840,170,'','#eef3e4','#2e7d5b')+people(150,205,14,50,.62)+box(330,360,340,120,'','#f6f1e4')+crown(500,415,.9)+
   arr('M440,240V346','#2e7d5b',6,'ahg')+arr('M560,350V244','#b3243b',6,'ahr'),
  lab:vb=>lbx(vb,[500,40],'THE PEOPLE: sovereign')+lbx(vb,[500,460],'the government: their servant','sm')+lbx(vb,[330,295],'they give it power','sm')+lbx(vb,[680,295],'and may take it back','sm')+lbx(vb,[500,520],'The general will makes the law','sm'),
  h:'Rousseau: the people are sovereign',p:'In The Social Contract (1762) Rousseau argued that a government has the right to rule only by an agreement among the people, and must obey the general will. Sovereignty belongs to the people and cannot be handed over to a king.',w:'The most radical of the three. The Jacobins took his ideas as their programme.'}};
function show(v){const d=D[v],vb=scene(fig,1000,560,paper(1000,560)+d.svg);$('.ov',fig).innerHTML=d.lab(vb);ft.textContent=d.ft;say(cap,d)}
opts($('#who7'),show);show('old');
}

/* ---------- slide 8: models abroad and a reading public ---------- */
{
const fig=$('#m8'),cap=$('#cap8'),M=FE,vb=vE(1.6,49.4,620,470);
M.build(fig,vb,M.rg('fr90',FRB2)+M.rg('britain','#e7b7ae'),'');
$('.ov',fig).innerHTML=M.lab(vb,[-4.5,46.4],'Atlantic Ocean','sea')+M.lab(vb,[3.2,53.6],'North Sea','sea')+M.lab(vb,[2.3,47.2],'France','tag');
$('#s8 .figt').textContent='Where the new ideas came from, and where they were read';
const P=[
 {lab:'London',x:-0.12,y:51.51,h:'England: a limited monarchy',p:'In 1688 the English Parliament replaced King James II with William and Mary, and the Bill of Rights of 1689 limited the power of the crown. Voltaire lived in England from 1726 to 1728 and Montesquieu from 1729 to 1731, and both admired what they saw.',w:'England showed the French a country where the law stood above the king.'},
 {lab:'America',x:-6.6,y:46.9,h:'America: a republic of free citizens',p:'The Declaration of Independence of 1776 and the American victory of 1783 were celebrated in Paris. Lafayette, who had fought beside Washington, and thousands of French soldiers and sailors came home with the language of liberty.',w:'The ideas of the Enlightenment had been put into practice, with French help.'},
 {lab:'Amsterdam',x:4.9,y:52.37,h:'Books printed beyond the censor’s reach',p:'Books that could not be printed in France were printed abroad and smuggled in. Rousseau’s Social Contract was first published in Amsterdam in 1762.',w:'Banned books still reached French readers, and censorship made them more sought after.'},
 {lab:'Geneva',x:6.14,y:46.2,h:'Geneva and the Swiss presses',p:'Montesquieu’s Spirit of the Laws was first printed in Geneva in 1748. From 1759 Voltaire lived at Ferney, just over the border from Geneva, and printers in Geneva and Neuchâtel sent forbidden books into France.',w:'The great books of the Enlightenment circulated freely, whatever the censors in Paris said.'},
 {lab:'Paris',x:2.35,y:48.86,h:'Paris: the public sphere',p:'In cafés, Masonic lodges, reading rooms and the salons of rich hostesses, people read the new books and newspapers and argued about them. At Versailles a doctor of the court, François Quesnay, led the Physiocrats, who called for free trade: laissez-faire.',w:'Public opinion became a power that even the king had to reckon with.'}];
taps(fig,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
}

/* ---------- slide 9: the empty treasury ---------- */
{
const fig=$('#d9'),cap=$('#cap9');
const thick=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity=".85"/>`;
const svg=paper(1000,600)+
 /* in: taxes from the Third Estate, through the tax farmers */
 [0,1,2].map(i=>man(60+i*44,330+i*6,.7,{coat:['#8a6a42','#6b6f5a','#3d4a6b'][i],hat:i===2?'tri':'',legs:'#6b5a42',trousers:true})).join('')+
 thick('M150,300C230,300 250,300 300,300',26,'#c99419')+thick('M330,300C380,300 410,300 440,300',14,'#c99419')+
 man(315,340,.8,{coat:'#5a3d6b',hat:'tri'})+coin(345,262,12)+coin(368,268,12)+
 /* the privileged: no taxes */
 man(120,170,.7,{coat:'#2f4f93',hat:'bi',sword:true})+man(170,170,.7,{coat:'#26232b',hat:'priest'})+thick('M200,150C300,150 380,220 440,260',10,'#c9bfa8')+cross(330,180,18,7)+
 /* the treasury */
 `<g transform="translate(500,300)"><rect x="-70" y="-56" width="140" height="112" rx="8" fill="#c9a36a" stroke="${INK}" stroke-width="4"/><path d="M-70,-20H70M-30,-56V56M30,-56V56" stroke="#7a5a30" stroke-width="3"/><rect x="-14" y="-12" width="28" height="22" rx="3" fill="#8a6512"/></g>`+
 /* out: interest on the debt (half), the court, wars */
 thick('M570,280C650,250 680,190 760,170',40,RED)+thick('M570,310C650,320 690,330 760,330',12,RED)+thick('M570,330C640,380 690,450 760,460',22,RED)+
 man(820,190,.75,{coat:'#3a3a40',hat:'tri'})+man(860,192,.75,{coat:'#4a4054',hat:'tri'})+coin(880,140,12)+coin(905,148,12)+
 `<g transform="translate(830,345) scale(.6)">${hall(0,0,1,'#e8d9a8')}</g>`+
 `<g transform="translate(830,470)"><rect x="-46" y="-12" width="70" height="20" rx="8" fill="#5b616b" stroke="${INK}" stroke-width="2.5" transform="rotate(-12)"/><circle cx="-24" cy="16" r="16" fill="#6b4a2e" stroke="${INK}" stroke-width="2.5"/><circle cx="14" cy="16" r="16" fill="#6b4a2e" stroke="${INK}" stroke-width="2.5"/></g>`+
 card(150,520,700,56,'#f4efe2')+`<rect x="170" y="534" width="330" height="28" fill="${RED}"/><rect x="500" y="534" width="330" height="28" fill="#c9bfa8"/>`;
const vb=scene(fig,1000,600,svg);
$('.ov',fig).innerHTML=lbx(vb,[130,425],'the Third<br>Estate pays')+lbx(vb,[310,385],'tax farmers','sm')+lbx(vb,[165,80],'nobles and clergy:<br>exempt','sm')+lbx(vb,[500,380],'the royal treasury')+
 lbx(vb,[860,100],'interest on the debt')+lbx(vb,[830,395],'the court','sm')+lbx(vb,[830,515],'wars','sm')+
 lbx(vb,[335,548],'interest on the debt','dk')+lbx(vb,[665,548],'everything else','sm');
$('#s9 .figt').textContent='The treasury in the 1780s: half of all spending went on the debt';
const P=[
 {x:700,y:215,h:'1. The wars of Louis XIV',p:'Louis XIV was at war for much of his long reign, and borrowed to pay for it. In the 1780s France was still paying interest on those debts.',w:'Every new loan added to the interest the treasury had to pay each year, until it took half of all spending.'},
 {x:760,y:300,h:'2. Pensions and favours under Louis XV',p:'Courtiers and royal favourites lived on pensions, gifts and sinecures paid from the treasury.',w:'Money was spent to buy loyalty at court, not to serve the kingdom.'},
 {x:900,y:300,h:'3. The court of Louis XVI and Marie Antoinette',p:'The court at Versailles cost a fortune, and the queen was nicknamed ‘Madame Deficit’. In fact the court cost far less than the interest on the debt, but its luxury was there for everyone to see.',w:'The court’s spending made the people angry, and it made reform look hypocritical.'},
 {x:740,y:500,h:'4. The American war',p:'France spent heavily to help the Americans against Britain from 1778 to 1783, and paid for it almost entirely by borrowing, not by taxes.',w:'The victory over Britain came at the price of the debt that broke the monarchy.'},
 {x:270,y:240,h:'5. The tax farmers',p:'Private financiers bought the right to collect taxes such as the salt tax. They paid the king a fixed sum and kept whatever more they could collect.',w:'Taxpayers paid more than the treasury received.'},
 {x:225,y:150,h:'6. The privileged refuse to pay',p:'The nobles and the clergy, the richest landowners in France, paid little or no tax, and they blocked every reform that would have made them pay.',w:'The only way to fill the treasury was closed by the people who had most to give.'}];
taps(fig,P,vb,p=>say(cap,p));
}

/* ---------- slide 10: the powder, the trail and the spark ---------- */
{
const sl=$('#s10'),G=stage(10);
const keg=()=>`<g transform="translate(760,320)">${barrel(0,0,3)}</g>`;
const kegl=vb=>lbx(vb,[760,170],'the Old Regime')+lbx(vb,[620,260],'political','sm')+lbx(vb,[900,260],'administrative','sm')+lbx(vb,[620,390],'social','sm')+lbx(vb,[900,390],'economic','sm');
const trail=(n=0,fire=0)=>{const pts=[[140,430],[260,410],[380,440],[500,400],[620,360],[690,330]];
  return `<path d="M${pts.map(p=>p.join(',')).join('L')}" fill="none" stroke="#3a3530" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 9" opacity="${n?1:0}"/>`+
   (fire?`<path d="M${pts.slice(0,fire+1).map(p=>p.join(',')).join('L')}" fill="none" stroke="#f08a2a" stroke-width="9" stroke-linecap="round"/>`+`<circle cx="${pts[fire][0]}" cy="${pts[fire][1]}" r="16" fill="#ffd34a" stroke="#f08a2a" stroke-width="5"/>`:'')};
const books=[[200,380],[330,400],[460,370]].map(([x,y],i)=>`<g transform="translate(${x},${y}) rotate(${-8+i*6})"><rect x="-26" y="-18" width="52" height="36" rx="3" fill="${['#7a2a33','#2f4f93','#2e7d5b'][i]}" stroke="${INK}" stroke-width="2"/></g>`).join('');
const match=`<g transform="translate(120,440) rotate(-30)"><rect x="-6" y="-70" width="12" height="76" fill="#c9a36a" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="-76" rx="10" ry="13" fill="${RED}"/><path d="M0,-86Q14,-110 0,-130Q-14,-110 0,-86Z" fill="#ffb84a" stroke="#f08a2a" stroke-width="2"/></g>`;
const bang=`<g transform="translate(760,290)"><path d="${[...Array(14)].map((_,i)=>{const a=i*Math.PI/7,r=i%2?110:190;return `${i?'L':'M'}${f1(r*Math.cos(a))},${f1(r*Math.sin(a))}`}).join('')}Z" fill="#ffd34a" stroke="#f08a2a" stroke-width="6"/></g>`;
const notables=[0,1,2,3].map(i=>man(330+i*60,250,.75,{coat:i%2?'#26232b':'#2f4f93',hat:i%2?'priest':'bi',sword:!(i%2)})).join('');
const S=[
 {lab:'Before 1787',yr:'The 1700s',h:'The powder keg',ft:'The powder: grievances piled up over a century',
  p:'Absolute rule by weak kings, a confused administration, privilege for a few and taxes for the many, and in the 1780s high prices and an empty treasury: the grievances piled up.',w:'Grievances alone do not make a revolution. They need a trail, and a spark.',wl:'What to notice:',
  d:()=>paper(1000,560)+keg()+`<path d="M120,470H940" stroke="#b9ae98" stroke-width="3"/>`,
  l:kegl},
 {lab:'1750s–80s',h:'The trail of ideas',ft:'The trail laid by philosophy',
  p:'Montesquieu, Voltaire, Rousseau and the other philosophes taught people to judge the Old Regime by reason and justice, and offered other models: England, America, a sovereign people.',w:'The ideas turned scattered grievances into a programme: equality, representation, liberty.',
  d:()=>paper(1000,560)+keg()+trail(1)+books+`<path d="M120,470H940" stroke="#b9ae98" stroke-width="3"/>`,
  l:vb=>kegl(vb)+lbx(vb,[330,330],'the philosophes lay the trail','sm')},
 {lab:'1787',h:'The reform that failed',ft:'1787: finance lights the trail, and the nobles refuse to pay',
  p:'With the treasury close to bankruptcy, the minister Calonne asked an Assembly of Notables, in February 1787, to accept a new tax on all land, including the land of the nobles and the Church. They refused.',w:'Only the privileged could save the treasury, and they would not.',
  d:()=>paper(1000,560)+keg()+trail(1,1)+books+match+notables+`<path d="M120,470H940" stroke="#b9ae98" stroke-width="3"/>`,
  l:vb=>kegl(vb)+lbx(vb,[420,140],'the Notables: ‘No!’')+lbx(vb,[130,300],'bankruptcy','sm')},
 {lab:'1788',h:'The Estates General is called',ft:'1788: the king gives in, and recalls Necker',
  p:'The nobles and the Parlement of Paris declared that only the Estates General could grant new taxes. In August 1788 the king gave in: he promised to call it for May 1789, and recalled the popular Swiss banker Jacques Necker as finance minister. Necker urged the king to summon the Estates General, which had not met since 1614. In July a hailstorm had ruined the harvest round Paris, and the price of bread climbed all winter.',w:'The nobles hoped to control the Estates General; instead they opened the door to the Third Estate.',
  d:()=>paper(1000,560)+keg()+trail(1,3)+books+`<path d="M120,470H940" stroke="#b9ae98" stroke-width="3"/>`+sheet(240,170,1,true),
  l:vb=>kegl(vb)+lbx(vb,[240,270],'the summons, August 1788','sm')},
 {lab:'1789',yr:'Early 1789',h:'‘What is the Third Estate?’',ft:'Early 1789: the Third Estate claims to be the nation',
  p:'On Necker’s advice, the Third Estate was given as many deputies as the other two together. The Abbé Sieyès asked in a famous pamphlet: ‘What is the Third Estate? Everything. What has it been until now? Nothing. What does it ask? To become something.’ All over France people wrote lists of grievances for their deputies.',w:'The fire had reached the powder: the Estates General would meet on 5 May 1789.',
  d:()=>paper(1000,560)+trail(1,5)+bang+`<path d="M120,470H940" stroke="#b9ae98" stroke-width="3"/>`,
  l:vb=>lbx(vb,[760,290],'1789','big')}];
chain(sl,S,i=>G.dia(1000,560,S[i].d(),S[i].l));
}

/* ---------- slide 11: from Estates General to National Assembly ---------- */
{
const sl=$('#s11'),G=stage(11);
const CL='#5b5560',NO='#2f4f93',TE=RED;
const chamber=(x,y,w,h,c='#f6f1e4')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${c}" stroke="#b9ae98" stroke-width="3"/>`;
const S=[
 {lab:'5 May',h:'Three orders, three votes',ft:'5 May 1789: if each order votes apart, two beat one',
  p:'The deputies met at Versailles on 5 May 1789: about 300 for the clergy, about 300 for the nobles and about 600 for the Third Estate. If each order met apart and cast one vote, the clergy and the nobles could always outvote the Third Estate, two to one.',w:'Doubling the Third Estate’s deputies meant nothing unless the votes were counted by head.',
  d:()=>paper(1000,520)+chamber(40,90,240,260)+chamber(320,90,240,260)+chamber(600,90,360,260)+dots(85,140,30,CL,6,30,9)+dots(365,140,30,NO,6,30,9)+dots(635,130,60,TE,10,30,9)+
   [160,440,780].map((x,i)=>`<g transform="translate(${x},410)"><rect x="-46" y="-26" width="92" height="52" rx="10" fill="${i<2?'#e8e2f0':'#f6d9d9'}" stroke="${INK}" stroke-width="2.5"/></g>`).join(''),
  l:vb=>lbx(vb,[160,66],'Clergy<small>about 300</small>')+lbx(vb,[440,66],'Nobles<small>about 300</small>')+lbx(vb,[780,66],'Third Estate<small>about 600</small>')+
   lbx(vb,[160,410],'1 vote')+lbx(vb,[440,410],'1 vote')+lbx(vb,[780,410],'1 vote')+lbx(vb,[300,478],'2 votes against 1','sm')},
 {lab:'May–June',h:'One hall, one vote each',ft:'May and June: the Third Estate wants every deputy to vote',
  p:'The Third Estate refused to meet alone and called on the others to join it, so that every deputy would have a vote. Counted by head, it needed only a few allies among the clergy and the nobles to win.',w:'The quarrel over voting was really a quarrel over who would control the reforms.',
  d:()=>paper(1000,520)+chamber(40,90,920,300)+dots(90,150,30,CL,6,30,9)+dots(300,150,30,NO,6,30,9)+dots(560,150,60,TE,10,30,9)+
   `<rect x="90" y="430" width="400" height="36" fill="#8f8899"/><rect x="510" y="430" width="400" height="36" fill="${TE}"/>`,
  l:vb=>lbx(vb,[240,66],'clergy and nobles<small>about 600</small>')+lbx(vb,[700,66],'Third Estate<small>about 600</small>')+lbx(vb,[500,412],'one deputy, one vote: a tie, until a few change sides','sm')},
 {lab:'17 June',h:'The National Assembly',ft:'17 June 1789: the Third Estate declares itself the nation’s assembly',
  p:'After six weeks of deadlock the Third Estate declared itself the National Assembly, speaking for the whole nation, and invited the others to join it. Two days later most of the clergy’s deputies, many of them parish priests, voted to do so.',w:'Sovereignty passed, in principle, from the king to the nation.',
  d:()=>paper(1000,520)+chamber(300,70,660,360,'#f9ecec')+chamber(40,150,220,200)+dots(345,120,60,TE,10,30,9)+dots(345,320,18,CL,9,30,9)+dots(70,190,12,CL,6,30,9)+dots(70,270,30,NO,6,30,9)+
   arr('M245,210C280,230 300,300 330,320','#5b5346',4,'ahk'),
  l:vb=>lbx(vb,[630,46],'THE NATIONAL ASSEMBLY')+lbx(vb,[150,128],'still apart','sm')+lbx(vb,[630,460],'the Third Estate and most of the clergy','sm')},
 {lab:'20 June',h:'The Tennis Court Oath',ft:'20 June 1789: the oath in the tennis court',
  p:'Finding their hall locked and guarded, the deputies crowded into a nearby indoor tennis court. Their president, the astronomer Jean-Sylvain Bailly, stood on a table to read the oath, and all but one swore never to separate until France had a constitution.',w:'The deputies now claimed the right to give France a constitution, whatever the king said.',
  d:()=>paper(1000,520)+`<rect x="30" y="40" width="940" height="440" fill="#d9cfb8" stroke="${INK}" stroke-width="3"/>`+[...Array(8)].map((_,i)=>`<rect x="${70+i*112}" y="60" width="60" height="90" fill="#f4ecd6" stroke="${INK}" stroke-width="2"/>`).join('')+
   `<rect x="440" y="300" width="120" height="16" fill="#7a5a3a" stroke="${INK}" stroke-width="2"/><path d="M455,316V350M545,316V350" stroke="#7a5a3a" stroke-width="8"/>`+man(500,300,.9,{coat:'#26232b',hat:'',arms:'one'})+
   [100,170,240,310,380,620,690,760,830,900].map((x,i)=>man(x,460-(i%2)*12,.95,{coat:['#26232b','#3d4a6b','#5a3d2b','#3a3a40'][i%4],hat:i%3?'':'tri',arms:i%2?'up':'one',flip:x>500})).join(''),
  l:vb=>lbx(vb,[500,190],'Bailly reads the oath','sm')+lbx(vb,[500,500],'‘Wherever we meet, there is the National Assembly’','sm')},
 {lab:'July',yr:'27 June–11 July',h:'The king sends for troops',ft:'Late June and July: troops gather round Paris',
  p:'On 27 June the king ordered the clergy and the nobles to join the Assembly. But regiments, many of them foreign mercenaries, gathered round Paris and Versailles, and on 11 July the king dismissed Necker, the finance minister the people trusted.',w:'Paris believed that the Assembly was about to be dissolved by force.',
  d:()=>paper(1000,520)+chamber(300,110,400,250,'#f9ecec')+dots(330,150,30,CL,10,36,9)+dots(330,230,30,NO,10,36,9)+dots(330,300,40,TE,20,18,6)+
   [60,130,200,800,870,940].map((x,i)=>soldier(x,470-(i%2)*10,.9,{coat:i%2?'#b3312c':'#2f4f93'})).join(''),
  l:vb=>lbx(vb,[500,86],'one National Assembly')+lbx(vb,[130,330],'royal troops','sm')+lbx(vb,[870,330],'royal troops','sm')}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 12: 14 July 1789 ---------- */
{
const sl=$('#s12'),G=stage(12);
const seine='M0,300C120,300 200,340 300,345C400,350 470,330 560,335C650,340 720,370 820,380C900,388 960,380 1000,382';
const base=(hi=[])=>{const h=k=>hi.includes(k)?' class="hot"':'';return paper(1000,600)+
 `<ellipse cx="510" cy="330" rx="460" ry="250" fill="#efe7d4" stroke="#8a7f6a" stroke-width="3" stroke-dasharray="10 8"/>`+
 `<path d="${seine}" fill="none" stroke="#8fb3cc" stroke-width="26"/><ellipse cx="545" cy="336" rx="38" ry="11" fill="#e6dcc4" stroke="#8fb3cc" stroke-width="2"/><ellipse cx="610" cy="343" rx="22" ry="8" fill="#e6dcc4" stroke="#8fb3cc" stroke-width="2"/>`+
 `<g${h('pr')}><rect x="440" y="200" width="70" height="50" fill="#e2d2a8" stroke="${INK}" stroke-width="2.5"/></g>`+
 `<g${h('tu')}><rect x="330" y="290" width="130" height="26" fill="#e2d2a8" stroke="${INK}" stroke-width="2.5"/><rect x="250" y="270" width="80" height="50" fill="#cfdcb4" stroke="#8aa66a" stroke-width="2"/></g>`+
 `<g${h('hv')}><rect x="585" y="292" width="44" height="30" fill="#e2d2a8" stroke="${INK}" stroke-width="2.5"/></g>`+
 `<g${h('inv')}><rect x="250" y="405" width="80" height="54" fill="#e2d2a8" stroke="${INK}" stroke-width="2.5"/><circle cx="290" cy="420" r="14" fill="#e2b648" stroke="#8a6512" stroke-width="2"/></g>`+
 `<g${h('bas')}><g transform="translate(760,250)"><rect x="-44" y="-30" width="88" height="60" fill="#8f877a" stroke="${INK}" stroke-width="3"/>${[[-44,-30],[0,-30],[44,-30],[-44,30],[0,30],[44,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#8f877a" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g></g>`+
 [[60,330],[110,190],[250,110],[500,80],[760,110],[920,230],[930,440],[760,560],[500,580],[250,550],[100,450]].map(([x,y])=>`<rect class="gate" x="${x-9}" y="${y-9}" width="18" height="18" fill="#c9bfa8" stroke="${INK}" stroke-width="2"/>`).join('')};
const L=vb=>lbx(vb,[475,180],'Palais-Royal','sm')+lbx(vb,[340,268],'Tuileries','sm')+lbx(vb,[607,280],'Hôtel de Ville','sm')+lbx(vb,[290,478],'Invalides','sm')+lbx(vb,[760,198],'Bastille','sm')+lbx(vb,[110,300],'Seine','sm');
const flame=(x,y)=>`<path d="M${x},${y+12}Q${x-14},${y-6} ${x-2},${y-24}Q${x+2},${y-10} ${x+10},${y-18}Q${x+16},${y} ${x},${y+12}Z" fill="#f08a2a" stroke="#c0501a" stroke-width="2"/>`;
const crowd=(x,y,n)=>Array.from({length:n},(_,i)=>`<circle cx="${x+(i%5)*14-28}" cy="${y+Math.floor(i/5)*14}" r="6" fill="#5a4a3a"/>`).join('');
const S=[
 {lab:'12 July',yr:'11–12 July',h:'Necker is dismissed',ft:'11 and 12 July: the news reaches the Palais-Royal',
  p:'When the news came that the king had dismissed Necker, crowds gathered in the gardens of the Palais-Royal. The journalist Camille Desmoulins jumped on a table and called Parisians to arms. Cavalry charged a crowd in the Tuileries gardens.',w:'Paris believed that the king was preparing to crush the Assembly by force.',
  d:()=>base(['pr','tu'])+crowd(475,255,10)+crowd(290,330,10),l:L},
 {lab:'13 July',yr:'12–13 July',h:'The customs posts burn',ft:'12 and 13 July: the crowds burn the customs posts in the wall',
  p:'Crowds burned most of the customs posts in the new wall round Paris, where duties were charged on everything brought into the city, food included. At the Hôtel de Ville the electors of Paris set up a committee and a citizens’ militia, and the hunt for weapons began.',w:'Hunger and anger at the price of bread fed the rising.',
  d:()=>base(['hv'])+[[110,190],[250,110],[500,80],[760,110],[920,230],[930,440],[500,580],[250,550]].map(([x,y])=>flame(x,y-14)).join(''),l:L},
 {lab:'14 July, morning',sm:'',aria:'14 July, morning',yr:'14 July, morning',h:'Muskets from the Invalides',ft:'14 July, morning: muskets and cannon from the Invalides',
  p:'A huge crowd broke into the Invalides, the military hospital, and carried off thousands of muskets and some cannon. But they had no gunpowder. It had been taken to the Bastille.',w:'The crowd now had weapons; to use them it needed the Bastille.',
  d:()=>base(['inv'])+crowd(290,365,15),l:L},
 {lab:'14 July',yr:'14 July, afternoon',h:'The Bastille falls',ft:'14 July, afternoon: the Bastille is taken',
  p:'At the Bastille the crowd, joined by mutinous soldiers with cannon, fought for hours. About a hundred of the attackers were killed. At last the governor, de Launay, surrendered; he was killed and his head carried on a pike. Only seven prisoners were found inside.',w:'The fall of the most hated symbol of royal despotism showed that the people of Paris could defeat the king’s power.',
  d:()=>base(['bas'])+`<path d="M330,420C470,470 600,300 700,270" fill="none" stroke="${RED}" stroke-width="7" stroke-dasharray="14 10" marker-end="url(#ahr)"/>`+crowd(705,305,15)+flame(760,206),l:L},
 {lab:'15–17 July',h:'Paris takes charge',ft:'15 to 17 July: a mayor, a National Guard, and the king gives way',
  p:'Bailly became mayor of Paris and Lafayette commander of the new National Guard. Workmen began to pull down the Bastille. On 17 July the king came to the Hôtel de Ville and accepted a cockade in the red and blue of Paris. With the royal white added, these colours became the tricolour.',w:'The king withdrew his troops and accepted the new order. The Assembly was safe.',
  d:()=>base(['hv'])+`<g transform="translate(607,250)"><circle r="26" fill="${BLUE}" stroke="${INK}" stroke-width="2"/><circle r="17" fill="#fff"/><circle r="9" fill="${RED}"/></g>`,l:L}];
chain(sl,S,i=>G.dia(1000,600,S[i].d(),S[i].l));
}

/* ---------- slide 13: 4 August and 26 August 1789 ---------- */
{
const fig=$('#d13'),cap=$('#cap13'),ft=$('#s13 .figt'),ov=$('.ov',fig);
const PRIV=[
 ['The tithe to the Church','The tithe, a share of every harvest paid to the Church, was abolished without compensation.'],
 ['Forced labour and personal dues','The corvée and the dues that marked the peasant as the lord’s inferior ended at once. Dues on the land were to be bought out, until in 1793 they too were abolished outright.'],
 ['Hunting rights and dovecotes','The lord’s sole right to hunt and keep pigeons was abolished. Every landowner could now protect his crops.'],
 ['The lords’ courts','The manorial courts, where the lord or his agent judged his own peasants, were abolished. Justice became the nation’s.'],
 ['Exemption from taxes','Every citizen would pay taxes in proportion to his means: the privileged lost their exemptions.'],
 ['The sale of offices','The buying and selling of posts in the courts and towns came to an end.'],
 ['High posts for nobles only','All citizens could hold any post in the Church, the army and the state, whatever their birth.']];
const ART=[
 {n:'1',h:'Article 1',p:'‘Men are born and remain free and equal in rights. Social distinctions may be founded only on the common good.’',w:'The end of privilege by birth, written as a first principle.'},
 {n:'2',h:'Article 2',p:'The aim of every political association is to preserve the natural rights of man: ‘liberty, property, security, and resistance to oppression’.',w:'Rights come from nature, not from the king’s favour.'},
 {n:'3',h:'Article 3',p:'‘The principle of all sovereignty rests essentially in the nation.’ No body and no individual may exercise authority that does not come from it.',w:'The king now ruled in the name of the nation, not by the grace of God.'},
 {n:'6',h:'Article 6',p:'‘The law is the expression of the general will.’ All citizens are equal before it and may hold any office according to their abilities.',w:'Rousseau’s general will and careers open to talent, in one article.'},
 {n:'11',h:'Articles 10 and 11',p:'No one may be troubled for his opinions, even religious ones, and ‘the free communication of thoughts and opinions is one of the most precious rights of man’.',w:'Freedom of religion and of the press, as Voltaire had demanded.'},
 {n:'17',h:'Article 17',p:'‘Property is an inviolable and sacred right’: no one may be deprived of it except for public need, and with fair compensation.',w:'The Declaration protected the property of the middle class that wrote it.'},
 {n:'?',h:'Who was left out?',p:'The Declaration spoke of men. In 1791 Olympe de Gouges answered with a Declaration of the Rights of Woman, and she was guillotined in 1793. Slavery went on in the French colonies until 1794.',w:'Its promises went further than its authors meant, and others would claim them.',wl:'What to notice:'}];
let struck=new Set();
function aug4(){
  const vb=scene(fig,1000,600,paper(1000,600)+`<rect x="150" y="30" width="700" height="540" rx="10" fill="#f8f1de" stroke="#a8946c" stroke-width="3"/>`+
   PRIV.map((_,i)=>`<path class="strike${struck.has(i)?' on':''}" data-i="${i}" d="M200,${118+i*66}H800" stroke="${RED}" stroke-width="6" stroke-linecap="round" pathLength="1"/>`).join(''));
  ov.innerHTML=lbx(vb,[500,62],'PRIVILEGES OF THE OLD REGIME')+PRIV.map(([t],i)=>`<button class="priv${struck.has(i)?' gone':''}" data-i="${i}" style="${at(vb,[500,118+i*66])}">${t}</button>`).join('');
  ft.textContent='4 August 1789: tap each privilege to strike it out';
  say(cap,{yr:'July–August 1789',h:'The Great Fear, and the night of 4 August',p:'In the countryside, rumours that the nobles had hired brigands spread panic. Peasants armed themselves and burned the lords’ records of dues. To calm them, on the night of 4 August nobles and clergy in the Assembly rose one after another to give up their privileges.',w:'Tap each privilege to see what the August decrees did to it.',wl:'Try it:'});
}
function aug26(){
  const tab=x=>`<path d="M${x-150},520V150Q${x-150},60 ${x},60Q${x+150},60 ${x+150},150V520Z" fill="#f4ecd6" stroke="#8a7f6a" stroke-width="4"/>`+Array.from({length:11},(_,i)=>`<path d="M${x-110},${170+i*30}H${x+(i%3===2?40:110)}" stroke="#c9bfa8" stroke-width="5" stroke-linecap="round"/>`).join('');
  const vb=scene(fig,1000,600,paper(1000,600)+tab(330)+tab(670)+`<path d="M430,40H570" stroke="${RED}" stroke-width="6"/>`);
  ov.innerHTML=lbx(vb,[500,560],'seventeen articles','sm');
  taps(fig,ART.map((a,i)=>({...a,x:[250,410,250,410,590,750,670][i],y:[170,170,330,330,200,200,420][i]})),vb,a=>say(cap,{yr:'26 August 1789',...a}));
  ft.textContent='26 August 1789: the principles of the new France';
  say(cap,{yr:'26 August 1789',h:'The Declaration of the Rights of Man and of the Citizen',p:'Three weeks after the night of 4 August, the Assembly set out the principles on which the new France would be built.',w:'Tap the articles.',wl:'Try it:'});
}
ov.addEventListener('click',e=>{
  const b=e.target.closest('.priv');if(!b)return;const i=+b.dataset.i;
  struck.add(i);b.classList.add('gone');$(`.strike[data-i="${i}"]`,fig).classList.add('on');
  say(cap,{yr:'4–11 August 1789',h:PRIV[i][0],p:PRIV[i][1],w:struck.size===PRIV.length?'All struck out: the August decrees declared that the Assembly had ‘entirely destroyed the feudal regime’.':`${PRIV.length-struck.size} still to go.`,wl:struck.size===PRIV.length?'Why it mattered:':'Keep going:'});
});
opts($('#day13'),v=>v==='aug4'?aug4():aug26());aug4();
}

/* ---------- slide 14: the march to Versailles ---------- */
{
const sl=$('#s14'),G=stage(14);
const ROAD='M860,260C760,280 690,300 600,300C520,300 470,330 400,340C320,350 240,330 170,330';
const base=paper(1000,520)+`<path d="M1000,170C930,190 900,250 870,300C840,350 780,380 700,360C640,345 620,280 600,240C580,200 520,190 470,215" fill="none" stroke="#8fb3cc" stroke-width="22"/>`+
 `<ellipse cx="880" cy="250" rx="90" ry="70" fill="#e2d6bd" stroke="#8a7f6a" stroke-width="3"/>`+`<path d="${ROAD}" fill="none" stroke="#c9b28a" stroke-width="10" stroke-linecap="round"/>`+
 `<g transform="translate(130,330) scale(.7)">${hall(0,0,1,'#efe3c4')}</g>`;
const women=(x,y,n,s=.6,flip=false)=>Array.from({length:n},(_,i)=>woman(x+i*(flip?-34:34),y+(i%2)*10,s,{coat:['#e6d3b0','#c9b28a','#b3243b','#8a6a42'][i%4],flip})).join('');
const L=vb=>lbx(vb,[880,200],'Paris')+lbx(vb,[130,265],'Versailles')+lbx(vb,[600,232],'Seine','sm')+lbx(vb,[520,470],'about 20 kilometres','sm');
const S=[
 {lab:'5 Oct',yr:'5 October, morning',h:'‘Bread!’',ft:'5 October 1789, morning: the women gather in Paris',
  p:'Market women gathered at the Hôtel de Ville to demand bread. Thousands set out for Versailles, some with pikes and muskets, dragging cannon behind them.',w:'They went to the king himself, whom they still believed could give them bread.',
  d:()=>base+women(820,330,5),l:L},
 {lab:'Afternoon',yr:'5 October, afternoon',h:'Through the rain to Versailles',ft:'5 October, afternoon: six hours’ march in the rain',
  p:'The march took about six hours in the rain. Later in the day Lafayette followed with thousands of National Guards, whom he could not hold back.',w:'The crowd, not the Assembly or the king’s ministers, was now setting the pace.',
  d:()=>base+women(560,370,6)+soldier(760,380,.55)+soldier(790,386,.55),l:L},
 {lab:'Evening',yr:'5 October, evening',h:'At the palace',ft:'5 October, evening: the king gives way',
  p:'A delegation of women saw the king, who promised grain for Paris. That night he agreed to approve the August decrees and the Declaration of the Rights of Man.',w:'What the Assembly had voted, the crowd made the king accept.',
  d:()=>base+women(200,420,7,.55),l:L},
 {lab:'6 Oct',yr:'6 October, dawn',h:'The palace is invaded',ft:'6 October, dawn: the crowd breaks into the palace',
  p:'Early in the morning part of the crowd broke into the palace and killed two of the royal bodyguards. The queen fled from her rooms to the king’s. Lafayette calmed the crowd, and the king agreed to go to Paris.',w:'The aura of the monarchy was broken: the people had entered the king’s palace.',
  d:()=>base+women(150,410,8,.55)+`<g transform="translate(130,300)">${cross(0,0,30,7)}</g>`,l:L},
 {lab:'To Paris',yr:'6 October',h:'‘The baker, the baker’s wife and the baker’s boy’',ft:'6 October: the royal family is taken to Paris',
  p:'The crowd escorted the royal family to Paris, singing that they were bringing home ‘the baker, the baker’s wife and the baker’s little boy’. The king moved into the Tuileries palace, and the Assembly soon followed him to Paris.',w:'From now on the king, and the Assembly, lived within reach of the Paris crowd.',
  d:()=>base+`<path d="${ROAD}" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="14 10" transform="scale(1)"/>`+women(420,390,4,.55,true)+
   `<g transform="translate(560,330)"><rect x="-40" y="-36" width="80" height="44" rx="10" fill="#2f4f93" stroke="${INK}" stroke-width="3"/><circle cx="-24" cy="14" r="14" fill="#6b4a2e" stroke="${INK}" stroke-width="2.5"/><circle cx="24" cy="14" r="14" fill="#6b4a2e" stroke="${INK}" stroke-width="2.5"/></g>`+women(680,390,4,.55,true)+arr('M760,300L840,272','#b3243b',5,'ahr'),l:L}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 15: the Church remade ---------- */
{
const sl=$('#s15'),G=stage(15);
const field=(x,y,sold)=>`<g transform="translate(${x},${y})"><path d="M-80,30L-50,-20H70L90,30Z" fill="#cdb878" stroke="#8a7a4a" stroke-width="2.5"/>${[-40,-10,20,50].map(q=>`<path d="M${q},-12L${q+12},24" stroke="#a8964a" stroke-width="3"/>`).join('')}${sold?`<g transform="translate(10,-40) rotate(-8)"><rect x="-38" y="-16" width="76" height="32" fill="#fff" stroke="${RED}" stroke-width="3"/></g>`:''}</g>`;
const sack=(x,y)=>`<g transform="translate(${x},${y})"><path d="M-22,24Q-30,-6 -12,-20H12Q30,-6 22,24Z" fill="#d8c08a" stroke="${INK}" stroke-width="2.5"/><path d="M-12,-20L-6,-30H6L12,-20" fill="#d8c08a" stroke="${INK}" stroke-width="2.5"/></g>`;
const priest=(x,y,s=1)=>man(x,y,s,{coat:'#26232b',hat:'priest',legs:'#26232b'});
const ballot=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-34" y="-24" width="68" height="48" fill="#c9a36a" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-28" width="32" height="6" fill="${INK}"/>${sheet(0,-46,.35,false,2)}</g>`;
const base=()=>paper(1000,520)+church(500,330,1.2);
const S=[
 {lab:'Before 1789',h:'A rich Church in the Old Regime',ft:'Before 1789: the Church owns land, takes the tithe and pays no tax',
  p:'The Church owned about a tenth of the land and collected the tithe from every harvest. It paid no taxes, only a ‘free gift’ of its own choosing. The bishops, nearly all nobles, were named by the king; parish priests lived on a small share of the tithe.',w:'The Church was part of the privileged order that the Revolution set out to end.',wl:'What to notice:',
  d:()=>base()+field(170,410,false)+sack(820,380)+sack(870,395)+arr('M780,385H640','#8a6512',6,'ahk')+priest(560,440,.85)+crown(500,90,.8),
  l:vb=>lbx(vb,[170,470],'Church lands:<br>a tenth of France','sm')+lbx(vb,[850,450],'the tithe','sm')+lbx(vb,[500,140],'bishops named by the king','sm')},
 {lab:'Aug 1789',h:'The tithe is abolished',ft:'August 1789: no more tithe',
  p:'On the night of 4 August the clergy gave up the tithe, and the August decrees abolished it.',w:'The Church lost its main income, so the state would now have to pay the clergy.',
  d:()=>base()+field(170,410,false)+sack(820,380)+sack(870,395)+cross(845,385,46,10)+priest(560,440,.85),
  l:vb=>lbx(vb,[170,470],'Church lands','sm')+lbx(vb,[850,450],'tithe abolished','sm')},
 {lab:'Nov 1789',h:'The Church’s lands go to the nation',ft:'November 1789: the Church’s lands are sold to pay the debt',
  p:'On 2 November 1789 the Assembly placed the Church’s lands at the disposal of the nation. They were sold to pay the state’s debts, and a new paper money, the assignats, was issued against their value.',w:'Peasants and bourgeois who bought Church land now had every reason to defend the Revolution.',
  d:()=>base()+field(170,410,true)+priest(560,440,.85)+sheet(860,380,.8,true,3),
  l:vb=>lbx(vb,[180,370],'SOLD')+lbx(vb,[860,460],'assignats','sm')},
 {lab:'July 1790',h:'The Civil Constitution of the Clergy',ft:'July 1790: priests elected by the voters and paid by the state',
  p:'Bishops and priests were now elected by the voters, like other officials, and paid a salary by the state. The 135 old dioceses were reduced to 83, one for each department.',w:'The Church was remade as a branch of the state, without the Pope’s consent.',
  d:()=>base()+priest(560,440,.85)+ballot(200,400)+arr('M250,395H520','#2e7d5b',5,'ahg')+coin(820,380,18)+coin(860,395,18)+arr('M800,400H610','#8a6512',5,'ahk'),
  l:vb=>lbx(vb,[200,460],'chosen by the voters','sm')+lbx(vb,[840,450],'paid by the state','sm')},
 {lab:'1790–91',h:'The oath splits the clergy',ft:'1790 and 1791: the oath divides the priests, and the country',
  p:'From November 1790 every priest had to swear loyalty to the constitution. About half refused, and in 1791 the Pope condemned the Civil Constitution. France now had two clergies: the ‘constitutional’ priests who swore, and the ‘refractory’ priests who would not.',w:'Many devout Catholics, especially in the west, turned against the Revolution. The split fed the counter-revolution.',
  d:()=>paper(1000,520)+church(280,330,1)+church(720,330,1)+priest(370,450,.85)+priest(630,450,.85)+tick(370,300,1.4)+cross(630,300,22,8),
  l:vb=>lbx(vb,[280,480],'swore the oath','sm')+lbx(vb,[720,480],'refused','sm')}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 16: the constitution of 1791, and France re-mapped ---------- */
{
const d=$('#d16'),m=$('#m16'),cap=$('#cap16'),ft=$('#s16 .figt'),M=FE,vb0=FRV;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
const lawSvg=paper(1000,580)+box(40,40,250,150,'#eef0f6')+crown(165,95,1)+box(360,40,280,150,'#f9ecec')+hall(500,100,.7)+box(710,40,250,150,'#eef0f6')+
 `<g transform="translate(835,95)"><path d="M0,-34V30M-36,-20H36" stroke="${INK}" stroke-width="4"/><path d="M-36,-20L-48,8H-24ZM36,-20L24,8H48Z" fill="#e2b648" stroke="${INK}" stroke-width="2.5"/></g>`+
 arr('M296,95H352','#b3243b',5,'ahr')+arr('M500,262V200','#2e7d5b',5,'ahg')+arr('M500,392V322','#2e7d5b',5,'ahg')+
 box(380,264,240,56,'#f6f1e4')+[...Array(9)].map((_,i)=>man(150+i*90,560,.7,{coat:['#3d4a6b','#8a6a42','#6b6f5a'][i%3],hat:i%2?'tri':'',legs:i<6?'#efe8d6':'#6b5a42',trousers:i>=6})).join('')+
 `<rect x="100" y="420" width="560" height="22" fill="#2e7d5b" opacity=".25"/><rect x="660" y="420" width="270" height="22" fill="#8a7f6a" opacity=".2"/>`;
const lawL=vb=>lbx(vb,[165,160],'the king<small>carries out the laws;<br>his veto can only delay them</small>')+lbx(vb,[500,160],'the Legislative Assembly<small>makes the laws</small>')+lbx(vb,[835,160],'judges<small>elected</small>')+
 lbx(vb,[500,292],'electors','sm')+lbx(vb,[380,402],'active citizens: men who pay tax','sm')+lbx(vb,[795,402],'passive citizens: no vote','sm');
const N={
 law:{ft:'The constitution of 1791: the Assembly makes the laws',h:'Who makes the laws',p:'An elected Legislative Assembly of 745 deputies makes the laws and votes the taxes. The king appoints the ministers and carries out the laws; his veto can delay a law but not stop it for ever. Only ‘active citizens’, men over 25 who paid a set amount of tax, could vote, and they chose electors who were richer still.',w:'Power passed from the king to the propertied middle class. The poorer men, ‘passive citizens’, had rights but no vote, and women none.'},
 prov:{ft:'Before 1790: about thirty old provinces of every size',h:'The old provinces',p:'Provinces of very different sizes, gained at different times, each with its own customs, laws, taxes and privileges.',w:'The provinces are drawn approximately, from the departments that replaced them.',wl:'Note:'},
 dep:{ft:'1790: eighty-three departments of about the same size',h:'Eighty-three departments',p:'In 1790 the Assembly divided France into 83 departments of about the same size, named after rivers, mountains and coasts, not after the old provinces. Each was divided into districts, cantons and communes, run by elected councils. The departments are still there today.',w:'The patchwork of the Old Regime gave way to one system, the same everywhere.'}};
function show(v){
  const n=N[v];
  if(v==='law'){d.hidden=false;m.hidden=true;const vb=scene(d,1000,580,lawSvg);$('.ov',d).innerHTML=lawL(vb)}
  else{d.hidden=true;m.hidden=false;M.build(m,vb0,v==='prov'?provs():deps(),v==='prov'?plines():'');$('.ov',m).innerHTML=M.lab(vb0,[-4.6,45.4],'Bay of Biscay','sea')+M.lab(vb0,[4.4,42.6],'Mediterranean','sea')}
  ft.textContent=n.ft;say(cap,n);
}
opts($('#v16'),show);show('law');
}

/* ---------- slide 17: the flight to Varennes, and a new Assembly ---------- */
{
const sl=$('#s17'),G=stage(17),M=FE,vb=vE(3.85,49.2,250,130);
const R=M.P('paris',[2.88,48.96],'chalons','stmenehould','varennes');
const seats=(cols)=>{let s='';const cx=500,cy=470;for(let r=0;r<6;r++){const rad=150+r*42,n=14+r*4;for(let i=0;i<n;i++){const a=Math.PI*(1-(i+.5)/n),x=cx+rad*Math.cos(a),y=cy-rad*Math.sin(a),f=(i+.5)/n;s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${cols(f)}" stroke="${INK}" stroke-width="1"/>`}}return s};
const S=[
 {lab:'20 June',yr:'20–21 June 1791',h:'Escape by night',ft:'20 June 1791: the royal family escapes from Paris',
  p:'Disguised as the servants of a Russian baroness, the royal family slipped out of the Tuileries near midnight and set off east in a large, slow coach. They were heading for Montmédy, near the border, where loyal troops were waiting.',w:'The king meant to escape the Revolution, and perhaps to return at the head of an army.',
  map:()=>[M.rg('fr90',FRB2),rt(R.slice(0,4),0,'',arrow($('#m17')))+`<path class="route dash" data-s="1" d="M${M.pt('varennes')}L${M.pt('montmedy')}"/>`,
   M.mk('paris','Paris','b','big')+M.mk('chalons','Châlons','b')+M.mk('montmedy','Montmédy','l')]},
 {lab:'21 June',h:'Recognised, and stopped at Varennes',ft:'21 June: stopped at Varennes, short of the border',
  p:'At Sainte-Menehould the postmaster, Drouet, recognised the king. He rode ahead, and late that night the coach was stopped at Varennes, about 50 kilometres short of Montmédy.',w:'A few hours more and the king would have been with his army.',
  map:()=>[M.rg('fr90',FRB2),rt(R,0,'',arrow($('#m17'))),M.mk('paris','Paris','b','big')+M.mk('stmenehould','Sainte-Menehould','l')+M.mk('varennes','Varennes','r','war')+M.mk('montmedy','Montmédy','l')]},
 {lab:'25 June',h:'Back to Paris in silence',ft:'25 June: brought back to Paris',
  p:'The royal family was brought back to Paris through crowds that stood in silence and kept their hats on as the king passed.',w:'Few people trusted the king again. For the first time, some openly called for a republic.',
  map:()=>[M.rg('fr90',FRB2),rt(R.slice().reverse(),0,'',arrow($('#m17'))),M.mk('paris','Paris','b','big')+M.mk('varennes','Varennes','t','war')]},
 {lab:'Oct 1791',yr:'September–October 1791',h:'A new Assembly: Left, Centre and Right',ft:'October 1791: the Legislative Assembly, seen from above',
  p:'The Assembly kept Louis on the throne, and in September he swore to uphold the constitution. The new Legislative Assembly met on 1 October 1791. Those who wanted more change sat on the president’s left; those who wanted to keep the king’s powers sat on the right; the undecided filled the centre.',w:'Ever since, ‘left’ and ‘right’ have stood for the side of change and the side of order.',
  dia:()=>[paper(1000,520)+seats(f=>f<.3?'#c0504d':f<.72?'#c9bfa8':'#4f6fa8')+`<rect x="440" y="440" width="120" height="40" fill="#e2d6bd" stroke="${INK}" stroke-width="2.5"/>`,
   vb=>lbx(vb,[160,300],'LEFT<small>Jacobins and Girondins</small>')+lbx(vb,[500,190],'CENTRE<small>the undecided</small>')+lbx(vb,[840,300],'RIGHT<small>for the king’s powers</small>')+lbx(vb,[500,500],'the president','sm')]}];
chain(sl,S,i=>{const s=S[i];if(s.dia){const [d,l]=s.dia();G.dia(1000,520,d,l)}else{const [u,o,l]=s.map();G.map(M,vb,u,o,l);routes($('#m17'),[0,1],[0])}});
}

/* ---------- slide 18: émigrés and kings ---------- */
{
const sl=$('#s18'),G=stage(18),M=FE,vb=vE(8.6,50.2,480,300);
const base=()=>M.rg('fr90',FRB2);
const L0=M.lab(vb,[3.2,47.2],'France','tag')+M.lab(vb,[4.6,50.75],'Austrian<br>Netherlands','tag two')+M.lab(vb,[13.2,52.7],'Prussia','tag')+M.lab(vb,[15.0,48.9],'Austria','tag');
const S=[
 {lab:'1789–91',h:'The émigrés',ft:'1789 to 1791: émigrés gather on the Rhine',
  p:'Thousands of nobles and priests fled abroad. The king’s youngest brother, the Comte d’Artois, left in July 1789, and many émigrés gathered at Koblenz on the Rhine, where they raised a small army.',w:'The émigrés begged the kings of Europe to restore the Old Regime by force.',
  m:()=>[base(),'',L0+M.mk('koblenz','Koblenz','r','war')+M.mk('paris','Paris','b','big')]},
 {lab:'Aug 1791',h:'The Declaration of Pillnitz',ft:'August 1791: Austria and Prussia warn France',
  p:'Two months after Varennes, the Emperor Leopold II, Marie Antoinette’s brother, and the King of Prussia declared at Pillnitz, near Dresden, that the fate of the French king concerned all the sovereigns of Europe.',w:'In France the declaration was read as a threat of invasion.',
  m:()=>[base(),'',L0+M.mk('pillnitz','Pillnitz','b','war')+M.mk('paris','Paris','b','big')]},
 {lab:'Apr 1792',h:'France declares war',ft:'April 1792: war with Austria, and soon Prussia',
  p:'On 20 April 1792 France declared war on Austria; Prussia joined Austria. The Girondins hoped to spread the Revolution, and the king hoped for a defeat that would restore his power. The first battles went badly for France.',w:'The war would last, with short breaks, until 1815, and it pushed the Revolution to extremes.',
  m:()=>[base(),rt(M.P([3.1,50.4],[3.9,50.6]),0,'',arrow($('#m18'))),L0+M.mk('paris','Paris','b','big')]},
 {lab:'July 1792',h:'The Brunswick Manifesto',ft:'July 1792: the Prussian commander threatens Paris',
  p:'On 25 July the Duke of Brunswick, commanding the Austrian and Prussian armies, warned that if the royal family were harmed, Paris would suffer an exemplary vengeance.',w:'Instead of frightening Paris, the threat convinced it that the king was in league with the enemy.',
  m:()=>[base(),'',L0+M.mk('koblenz','Koblenz','r','war')+M.mk('paris','Paris','b','big')]},
 {lab:'10 Aug',yr:'10 August 1792',h:'The Tuileries is stormed',ft:'10 August 1792: the monarchy falls in Paris',
  p:'The sans-culottes of Paris and volunteers from the provinces stormed the Tuileries. Hundreds of the king’s Swiss Guards were killed. The royal family was imprisoned in the Temple, and the Legislative Assembly suspended the king.',w:'The constitutional monarchy of 1791 was dead after less than a year.',
  m:()=>[base(),'',L0+M.mk('paris','Paris: the Tuileries','b','big war')]},
 {lab:'Aug–Sept',yr:'August–September 1792',h:'Invasion, and a new Convention',ft:'August and September 1792: the invaders take Longwy and Verdun',
  p:'The Prussians crossed the border, took Longwy on 23 August and Verdun on 2 September, and marched on Paris. Meanwhile all adult men were called to elect a National Convention to give France a new constitution.',w:'With the enemy on the road to Paris, the Revolution entered its most radical stage.',
  m:()=>[base(),rt(M.P('koblenz',[6.6,49.9],'longwy','verdun',[4.95,49.1]),0,'',arrow($('#m18'))),L0+M.mk('longwy','Longwy','r','war')+M.mk('verdun','Verdun','b','war')+M.mk('paris','Paris','b','big')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,vb,u,o,l);routes($('#m18'),[0],[0])});
}

/* ---------- slide 19: the sans-culottes, Valmy and the Republic ---------- */
{
const sl=$('#s19'),G=stage(19),M=FE,vb=vE(3.9,49.05,230,130);
const pike=(x,y)=>`<path d="M${x},${y}V${y-150}" stroke="#6b4a2e" stroke-width="5"/><path d="M${x},${y-150}l-7,14h14z" fill="#8a8f96" stroke="${INK}" stroke-width="2"/>`;
const conv=()=>{let s='';const cx=500,cy=470;for(let r=0;r<6;r++){const rad=150+r*42,n=14+r*4;for(let i=0;i<n;i++){const a=Math.PI*(1-(i+.5)/n),x=cx+rad*Math.cos(a),y=cy-rad*Math.sin(a),f=(i+.5)/n;
  const c=f<.3?(r>=3?'#a3243b':'#d98b8b'):f<.72?'#c9bfa8':'#4f6fa8';s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${c}" stroke="${INK}" stroke-width="1"/>`}}return s};
const S=[
 {lab:'1792',yr:'Summer 1792',h:'The sans-culottes',ft:'1792: the sans-culottes, ‘without knee-breeches’',
  p:'The sans-culottes were the shopkeepers, craftsmen and workers of the towns. They wore long trousers instead of the knee-breeches and silk stockings of the rich, and often the red cap of liberty. They had fought in every rising, but had gained little.',w:'They now wanted equality with the bourgeoisie: price controls, food, wages, and a voice in government.',
  dia:()=>[paper(1000,520)+card(60,40,400,440)+card(540,40,400,440)+man(260,440,2.8,{coat:'#3d4a6b',hat:'tri',legs:'#efe8d6'})+man(740,440,2.8,{coat:'#6b6f5a',hat:'cap',legs:'#c9bfa8',trousers:true})+pike(850,440),
   vb=>lbx(vb,[260,70],'a bourgeois<small>knee-breeches, silk stockings</small>')+lbx(vb,[740,70],'a sans-culotte<small>long trousers, red cap, pike</small>')]},
 {lab:'Sept 1792',yr:'2–6 September 1792',h:'Verdun falls, and the prisons are attacked',ft:'Early September 1792: the enemy at Verdun, panic in Paris',
  p:'When news came that Verdun had fallen, crowds in Paris, fearing a plot by the prisoners, broke into the prisons. In five days more than a thousand prisoners, many of them priests and common criminals, were killed.',w:'Fear of invasion and of traitors within turned into slaughter: the first sign of the Terror.',
  map:()=>[M.rg('fr90',FRB2),rt(M.P('longwy','verdun',[4.95,49.1]),0,'',arrow($('#m19'))),M.mk('verdun','Verdun','b','war')+M.mk('paris','Paris','b','big war')+M.mk('longwy','Longwy','r','war')]},
 {lab:'20 Sept',yr:'20 September 1792',h:'Valmy',ft:'20 September 1792: the cannonade of Valmy',
  p:'At Valmy, near Sainte-Menehould, the French army of volunteers and old regulars stood its ground under Prussian fire, and the Prussians drew back. The poet Goethe, who was with the Prussian army, said that a new era of world history began that day.',w:'The Revolution had saved itself by arms.',
  map:()=>[M.rg('fr90',FRB2),rt(M.P('longwy','verdun',[4.95,49.1]),0,'',arrow($('#m19'))),M.mk('valmy','Valmy','b','war')+M.mk('verdun','Verdun','r')+M.mk('paris','Paris','b','big')]},
 {lab:'21 Sept',yr:'21 September 1792',h:'France becomes a republic',ft:'21 September 1792: the Convention abolishes the monarchy',
  p:'The National Convention met on 20 September and the next day abolished the monarchy. The Girondins now sat on the right; on the high benches to the left sat the Jacobins, ‘the Mountain’; in between sat the uncommitted majority, ‘the Plain’.',w:'The Girondins, who had been the left in 1791, were now the right: the Revolution had moved on.',
  dia:()=>[paper(1000,520)+conv()+`<rect x="440" y="440" width="120" height="40" fill="#e2d6bd" stroke="${INK}" stroke-width="2.5"/>`,
   vb=>lbx(vb,[160,300],'THE MOUNTAIN<small>Jacobins</small>')+lbx(vb,[500,190],'THE PLAIN')+lbx(vb,[850,300],'GIRONDINS')]},
 {lab:'21 Jan 1793',yr:'21 January 1793',h:'The king is executed',ft:'21 January 1793: the guillotine in the Place de la Révolution',
  p:'In December 1792 the Convention itself tried ‘Citizen Louis Capet’ for treason and found him guilty. By a narrow majority it voted for death, and on 21 January 1793 he was guillotined in the Place de la Révolution, now the Place de la Concorde.',w:'The execution of a king shocked Europe. Within weeks France was at war with Britain, the Dutch Republic and Spain as well.',
  dia:()=>[paper(1000,520)+`<rect x="0" y="420" width="1000" height="100" fill="#cfc5ac"/>`+guillotine(500,420,1.2)+[100,160,220,780,840,900].map((x,i)=>soldier(x,490-(i%2)*8,.7)).join(''),
   vb=>lbx(vb,[500,500],'Place de la Révolution, Paris','sm')]}];
chain(sl,S,i=>{const s=S[i];if(s.dia){const [d,l]=s.dia();G.dia(1000,520,d,l)}else{const [u,o,l]=s.map();G.map(M,vb,u,o,l)}});
}

/* ---------- slide 20: the Terror ---------- */
{
const sl=$('#s20'),G=stage(20),M=FE,vb=FRV,FL=vE(4.6,50.3,150,100);
const who=[['the queen','Oct 1793'],['Girondins','Oct 1793'],['Hébert','Mar 1794'],['Danton','Apr 1794'],['Robespierre','Jul 1794']];
const row=(n)=>paper(1000,520)+who.map(([t],i)=>{const x=110+i*195,gone=i<n;return (i===0?woman(x,330,1.3,{coat:'#8a8f96'}):man(x,330,1.3,{coat:['#5a3d6b','#6b6f5a','#3d4a6b','#7a2a33'][i-1],hat:i===2?'cap':'tri'}))+(gone?`<rect x="${x-62}" y="150" width="124" height="196" fill="#ebe5d8" opacity=".55"/>`+cross(x,240,36,9):'')}).join('');
const rowL=vb=>who.map(([t,d],i)=>lbx(vb,[110+i*195,380],`${t}<small>${d}</small>`)).join('');
const S=[
 {lab:'1793',yr:'Spring and summer 1793',h:'Enemies on every side',ft:'1793: war on every frontier, revolt within',
  p:'France was at war with Austria, Prussia, Britain, the Dutch Republic, Spain and Piedmont. In March the Catholic peasants of the Vendée rose against conscription; in summer Lyon, Marseille, Bordeaux and Caen rose against Paris, and Toulon handed its port and fleet to the British.',w:'The Republic seemed about to be crushed from outside and torn apart from within. This is why its leaders turned to terror.',
  map:()=>[provs()+M.rg('vendee',RED),plines(),M.lab(vb,[-0.8,47.0],'Vendée','tag wh')+M.mk('lyon','Lyon','r','war')+M.mk('marseille','Marseille','b','war')+M.mk('toulon','Toulon','r','war')+M.mk('bordeaux','Bordeaux','r','war')+M.mk('caen','Caen','t','war')+
   M.off(vb,[-2.6,50.3],'Britain')+M.off(vb,[5.4,51.0],'Austria and the Dutch')+M.off(vb,[7.8,49.6],'Prussia')+M.off(vb,[7.4,44.6],'Piedmont')+M.off(vb,[-0.8,42.2],'Spain')]},
 {lab:'Aug 1793',yr:'23 August 1793',h:'The levée en masse',ft:'August 1793: the whole nation is called to war',
  p:'The Convention decreed that all French people were at the service of the army: young men would fight, married men forge weapons and carry supplies, women make tents and clothes and nurse the wounded, children turn old linen into bandages, and old men preach courage in the squares.',w:'France raised the largest army Europe had ever seen, an army of citizens fighting for the fatherland.',
  dia:()=>[paper(1000,520)+[0,1,2,3,4].map(i=>soldier(90+i*60,430,.9)).join('')+man(430,430,.9,{coat:'#6b6f5a',hat:'',trousers:true,arms:'up'})+`<rect x="395" y="430" width="70" height="20" fill="#5b616b"/>`+
   woman(560,430,.9)+`<path d="M600,430L640,340L680,430Z" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`+man(760,430,.65,{coat:'#c9b28a',hat:'',trousers:true})+man(880,430,.9,{coat:'#8a7f6a',hat:'tri',stick:true,arms:'one'}),
   vb=>lbx(vb,[210,478],'young men:<br>fight','sm')+lbx(vb,[430,478],'married men:<br>forge arms','sm')+lbx(vb,[620,478],'women: tents<br>and clothes','sm')+lbx(vb,[750,300],'children:<br>bandages','sm')+lbx(vb,[890,300],'old men:<br>courage','sm')]},
 {lab:'Sept 1793',yr:'September 1793',h:'The machinery of the Terror',ft:'September 1793: suspicion, trial, the guillotine',
  p:'The Law of Suspects let committees arrest anyone thought to be an enemy of the Revolution. The Revolutionary Tribunal judged them quickly, and many went to the guillotine. The Maximum fixed the prices of bread and other goods. About 17,000 people were sentenced to death by the courts; many more died in prison or were killed without trial.',w:'Terror became a system of government, run by the Committee of Public Safety with Robespierre at its head.',
  dia:()=>[paper(1000,520)+sheet(150,250,1.3,true)+arr('M220,250H330','#b3243b',6,'ahr')+hall(480,270,.9)+arr('M600,250H700','#b3243b',6,'ahr')+guillotine(820,400,.9),
   vb=>lbx(vb,[160,370],'the Law<br>of Suspects')+lbx(vb,[480,370],'the Revolutionary<br>Tribunal')+lbx(vb,[820,455],'the guillotine')]},
 {lab:'Oct 1793',yr:'October 1793',h:'The queen and the Girondins',ft:'October 1793: the queen and the Girondins are guillotined',
  p:'Marie Antoinette was guillotined on 16 October 1793, and the leading Girondins at the end of the month. In the provinces the risings were crushed with mass executions, in Lyon, Toulon, Nantes and the Vendée.',w:'The Terror struck the enemies of the Jacobins, then turned on revolutionaries who disagreed with them.',
  dia:()=>[row(2),rowL]},
 {lab:'Spring 1794',yr:'March–April 1794',h:'The Revolution devours its own',ft:'Spring 1794: Hébert, then Danton',
  p:'Robespierre struck first at the left, Hébert and the enragés, who demanded still more radical measures; they were guillotined in March. Then he struck at Danton and his friends, who wanted the Terror eased; they died in April.',w:'Each purge left Robespierre more powerful, and more alone.',
  dia:()=>[row(4),rowL]},
 {lab:'June 1794',yr:'26 June 1794',h:'Victory at Fleurus',ft:'June 1794: victory at Fleurus, and the danger has passed',
  p:'The new armies drove the invaders back on every front. At Fleurus, in the Austrian Netherlands, the French defeated the Austrians on 26 June 1794 and soon reoccupied Belgium.',w:'With the danger gone, many saw no reason for the Terror to continue, yet in Paris it grew worse than ever.',
  map:()=>[M.rg('fr90',FRB2),rt(M.P([3.0,50.2],[4.0,50.4],[4.55,50.47]),0,'',arrow($('#m20'))),M.mk([4.55,50.47],'Fleurus','r','war')+M.mk('brussels','Brussels','l')],FL},
 {lab:'July 1794',yr:'27–28 July 1794',h:'The fall of Robespierre',ft:'July 1794: Robespierre goes to the guillotine',
  p:'Fearing that they would be next, Robespierre’s enemies in the Convention had him arrested on 9 Thermidor, 27 July 1794. He was guillotined the next day with his followers.',w:'The Terror ended with the man who had led it.',
  dia:()=>[row(5),rowL]}];
chain(sl,S,i=>{const s=S[i];if(s.dia){const [d,l]=s.dia();G.dia(1000,520,d,l)}else{const [u,o,l,v]=s.map();G.map(M,v||vb,u,o,l)}});
}

/* ---------- slide 21: Thermidor and the Directory, on a seesaw ---------- */
{
const sl=$('#s21'),G=stage(21);
/* a plank on a pivot, tilted by a degrees (positive: the right end goes down) */
const saw=(a,lw,rw,o={})=>{const {mid='',prop='',gone=false}=o;
 const w=(x,t,n,c)=>Array.from({length:Math.round(n*3)},(_,i)=>man(x+(i-(Math.round(n*3)-1)/2)*30,-10,.55,{coat:c,hat:c===RED?'cap':'tri',legs:c===RED?'#6b5a42':'#efe8d6',trousers:c===RED})).join('');
 return paper(1000,520)+`<path d="M500,430L450,500H550Z" fill="#8a7f6a" stroke="${INK}" stroke-width="3"/>`+
  (gone?'':`<g transform="translate(500,420) rotate(${a})"><rect x="-330" y="-10" width="660" height="20" rx="6" fill="#c9a36a" stroke="${INK}" stroke-width="3"/>${w(-270,'',lw,RED)}${w(270,'',rw,'#4f6fa8')}${mid}</g>`)+prop};
const dirs=`<g transform="translate(0,-14)">${[-60,-30,0,30,60].map(x=>man(x,0,.45,{coat:'#3d4a6b',hat:'bi'})).join('')}</g>`;
const L=(a,ll,rl,extra='')=>vb=>{const r=a*Math.PI/180,ly=420-270*Math.sin(r),ry=420+270*Math.sin(r);return lbx(vb,[230,ly-130],ll)+lbx(vb,[770,ry-130],rl)+extra};
const S=[
 {lab:'July 1794',h:'Thermidor',ft:'July 1794: the Jacobins fall, and the Revolution swings back',
  p:'The Thermidorians, men of property, took over the Convention. They closed the Jacobin Club, dissolved the Paris Commune and abolished the Maximum, so that prices rose again.',w:'The Revolution had swung away from the poor and the radicals.',
  d:()=>saw(8,.5,1),l:L(8,'Jacobins<small>falling</small>','men of property')},
 {lab:'1795',h:'The White Terror',ft:'1795: the White Terror, revenge on the Jacobins',
  p:'In many parts of France, and above all in the south, relatives of the Terror’s victims, royalists and others attacked and killed former Jacobins.',w:'Violence now came from the right instead of the left.',
  d:()=>saw(14,.4,1.4),l:L(14,'Jacobins','royalists and<br>the White Terror')},
 {lab:'Oct 1795',yr:'August–October 1795',h:'The Directory, and a whiff of grapeshot',ft:'1795: a new constitution, and the army saves it',
  p:'The constitution of 1795 gave power to five Directors and two councils, elected by men of property. In October royalists rose in Paris against the Convention; a young general, Napoleon Bonaparte, scattered them with cannon fire.',w:'The new regime survived its first test only because the army defended it.',
  d:()=>saw(0,.6,.9,{mid:dirs,prop:soldier(820,500,1.1)}),l:L(0,'Jacobins','royalists','')},
 {lab:'1796–97',h:'Plots from left and right',ft:'1796 and 1797: the army props up the Directory',
  p:'In 1796 the police crushed a plot by Gracchus Babeuf, who wanted to abolish private property. In 1797, when royalists won the elections, the Directors called in the army and expelled them from the councils: the coup of Fructidor.',w:'The Directory now depended on soldiers to overturn elections it did not like.',
  d:()=>saw(0,.8,.9,{mid:dirs,prop:soldier(200,500,1.1)+soldier(820,500,1.1)}),l:L(0,'Babeuf’s plot, 1796','royalists, 1797')},
 {lab:'1798–99',h:'War, debts and hunger',ft:'1798 and 1799: a wobbling government',
  p:'In 1798 the Directors annulled the election of many Jacobin deputies. Paper money had collapsed, taxes went unpaid, and in 1799 a Second Coalition of Britain, Austria and Russia attacked France again.',w:'People wanted order and peace; the Directory could provide neither.',
  d:()=>saw(-6,1,.8,{mid:dirs,prop:soldier(200,500,1.1)}),l:L(-6,'Jacobins','royalists')},
 {lab:'Nov 1799',yr:'9–10 November 1799',h:'The general takes over',ft:'November 1799: the coup of Brumaire',
  p:'The Director Sieyès plotted with Napoleon Bonaparte, back from Egypt. Troops cleared the councils, and the Directory was replaced by three Consuls.',w:'The army that had propped up the Directory now replaced it.',
  d:()=>saw(0,0,0,{gone:true,prop:soldier(500,430,1.5)+`<rect x="320" y="470" width="360" height="20" rx="6" fill="#c9a36a" stroke="${INK}" stroke-width="3" transform="rotate(-12 500 480)"/>`}),l:vb=>lbx(vb,[500,200],'General Bonaparte')}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 22: Napoleon's rise ---------- */
{
const sl=$('#s22'),G=stage(22),M=FE,vb=[640,600,1200,830];
const it=M.P('genoa',[8.8,44.6],'lodi','milan','arcole','rivoli','campoformio');
const eg=M.P('toulon',[8.0,40.0],'malta',[22,33.5],'alexandria','pyramids');
const back=M.P('alexandria',[25,34.6],[16,38.2],[9.2,41.0],'frejus');
const S=[
 {lab:'1769',yr:'1769–1785',h:'A Corsican at a French military school',ft:'1769: born in Ajaccio, Corsica',
  p:'Napoleon Bonaparte was born in Ajaccio on 15 August 1769, the year after France bought Corsica from Genoa, into a family of minor Corsican nobles. He was sent to military school at Brienne and in Paris, and became an artillery officer in 1785.',w:'Under the Old Regime a minor noble from Corsica could hope for little. The Revolution would open the way.',
  m:()=>['','',M.mk('ajaccio','Ajaccio','r','big')+M.mk('brienne','Brienne','b')+M.mk('paris','Paris','r')]},
 {lab:'1793',h:'Toulon',ft:'1793: Captain Bonaparte at the siege of Toulon',
  p:'Royalists had handed Toulon and its fleet to the British. At the siege, Captain Bonaparte placed the guns that drove the British ships from the harbour, and in December 1793 he was made a general at the age of 24.',w:'The Revolution rewarded talent, not birth.',
  m:()=>['','',M.mk('toulon','Toulon','b','war big')+M.mk('ajaccio','Ajaccio','r')]},
 {lab:'1796–97',h:'The campaign in Italy',ft:'1796 and 1797: a year of victories in northern Italy',
  p:'Given command of the Army of Italy, Bonaparte beat the Piedmontese and the Austrians at Lodi, Arcole and Rivoli, and forced Austria to make peace at Campo Formio in October 1797. He sent money and works of art back to Paris.',w:'He became a hero in France, and he began to act on his own, making treaties without waiting for the Directory.',
  m:()=>['',rt(it,0,'',arrow($('#m22'))),M.mk('lodi','Lodi','l','war')+M.mk('arcole','Arcole','b','war')+M.mk('rivoli','Rivoli','t','war')+M.mk('campoformio','Campo Formio','r')]},
 {lab:'1798',h:'Egypt',ft:'1798: the expedition to Egypt',
  p:'Bonaparte sailed for Egypt with about 35,000 soldiers and a team of scholars, taking Malta on the way, and defeated the Mamluks at the Battle of the Pyramids. But on 1 August 1798 Nelson destroyed the French fleet in Aboukir Bay, the Battle of the Nile.',w:'Cut off from France by the British navy, the army was trapped in Egypt.',
  m:()=>['',rt(eg,0,'',arrow($('#m22'))),M.mk('malta','Malta','b')+M.mk('pyramids','Pyramids','l','war','pyramids')+M.mk('aboukir','Aboukir Bay','l','war')+M.mk('toulon','Toulon','t')]},
 {lab:'1799',h:'Back to France',ft:'1799: Acre, and the return to France',
  p:'After failing to take Acre in Syria, Bonaparte left his army in Egypt, slipped past the British ships and landed at Fréjus in October 1799. A month later he seized power in Paris.',w:'He came home as the man of the hour, while the Directory was losing the war and the people’s trust.',
  m:()=>['',rt(back,0,'',arrow($('#m22'))),M.mk('acre','Acre','l','war')+M.mk('frejus','Fréjus','b')+M.mk('paris','Paris','r','big')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,vb,u,o,l+M.lab(vb,[20.5,37.7],'Mediterranean Sea','sea'))});
}

/* ---------- slide 23: the Consulate ---------- */
{
const sl=$('#s23'),G=stage(23);
const nap=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2f4f93',hat:'bi',legs:'#f4efe4',...o});
const consul=(x,y,s)=>man(x,y,s,{coat:'#7a2a33',hat:'',legs:'#f4efe4'});
const bar=(yes,no)=>`<rect x="150" y="380" width="${yes}" height="44" fill="#2e7d5b"/><rect x="${150+yes}" y="380" width="${Math.max(no,3)}" height="44" fill="${RED}"/>`;
const S=[
 {lab:'Nov 1799',yr:'9–10 November 1799',h:'The coup of Brumaire',ft:'November 1799: grenadiers clear the Council of Five Hundred',
  p:'The councils were moved to Saint-Cloud, outside Paris, on the pretext of a plot. When the deputies of the Council of Five Hundred resisted, grenadiers cleared the hall, and some deputies escaped through the windows. A few who stayed voted to end the Directory.',w:'The Republic’s own soldiers had overthrown its parliament.',
  d:()=>paper(1000,520)+`<rect x="40" y="60" width="920" height="400" rx="10" fill="#efe3c4" stroke="${INK}" stroke-width="3"/>`+[...Array(5)].map((_,i)=>`<rect x="${90+i*180}" y="90" width="80" height="120" fill="#cfe0ea" stroke="${INK}" stroke-width="2.5"/>`).join('')+
   [560,640,720,800,880].map((x,i)=>man(x,430-(i%2)*8,.95,{coat:'#7a2a33',hat:'',flip:true,arms:'up'})).join('')+[120,190,260,330,400].map((x,i)=>soldier(x,440-(i%2)*8,1,{arms:'fwd'})).join(''),
  l:vb=>lbx(vb,[260,250],'grenadiers')+lbx(vb,[720,250],'deputies')+lbx(vb,[500,490],'Saint-Cloud, 10 November 1799','sm')},
 {lab:'Dec 1799',yr:'December 1799',h:'Three Consuls, one master',ft:'December 1799: a First Consul with the real power',
  p:'The new constitution gave power to three Consuls, but the First Consul, Bonaparte, appointed the ministers and officials and made war and peace. The other two only advised. The assemblies could discuss or vote, but not both.',w:'A republic in name, ruled by one man in fact.',
  d:()=>paper(1000,520)+`<rect x="300" y="420" width="400" height="30" fill="#c9a36a" stroke="${INK}" stroke-width="3"/>`+consul(370,420,1)+nap(500,420,1.8)+consul(630,420,1),
  l:vb=>lbx(vb,[500,470],'the First Consul<small>appoints, commands, decides</small>')+lbx(vb,[300,300],'second Consul<small>advises</small>')+lbx(vb,[700,300],'third Consul<small>advises</small>')},
 {lab:'1800',yr:'February 1800',h:'A vote of the people',ft:'1800: the people approve, by plebiscite',
  p:'The constitution was put to a vote of all adult men. Officially more than three million voted yes and only about 1,500 no, though the yes votes were later found to have been inflated.',w:'Napoleon claimed his power came from the people: dictatorship by plebiscite.',
  d:()=>paper(1000,520)+nap(500,300,1.6)+bar(700,1),l:vb=>lbx(vb,[500,350],'yes','dk')+lbx(vb,[880,450],'no: hardly any','sm')+lbx(vb,[500,470],'the plebiscite on the constitution','sm')},
 {lab:'1802',yr:'August 1802',h:'Consul for life',ft:'1802: First Consul for life',
  p:'After the Peace of Amiens, another plebiscite made Bonaparte First Consul for life, again by an overwhelming vote. Plots against his life by royalists and by Jacobins only strengthened his hand.',w:'From ruling for ten years to ruling for life: one more step towards a throne.',
  d:()=>paper(1000,520)+`<rect x="390" y="310" width="220" height="30" fill="#c9a36a" stroke="${INK}" stroke-width="3"/>`+nap(500,310,2.1)+bar(700,1),l:vb=>lbx(vb,[500,350],'for life','dk')+lbx(vb,[500,470],'another plebiscite','sm')},
 {lab:'1804',yr:'2 December 1804',h:'Emperor of the French',ft:'1804: Napoleon crowns himself Emperor',
  p:'A third plebiscite approved the Empire. On 2 December 1804, in Notre-Dame in Paris, in the presence of Pope Pius VII, Napoleon placed the crown on his own head.',w:'Fifteen years after 1789, France had a monarch again, crowned by himself and approved by the people.',
  d:()=>paper(1000,520)+`<path d="M380,470V180Q500,90 620,180V470" fill="#efe3c4" stroke="${INK}" stroke-width="3"/>`+nap(500,440,2,{hat:'',arms:'up'})+crown(500,190,1.2)+man(760,440,1,{coat:'#f4efe4',hat:'',legs:'#f4efe4'}),
  l:vb=>lbx(vb,[760,300],'the Pope<small>watches</small>')+lbx(vb,[500,490],'Notre-Dame, Paris','sm')}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 24: government, money and schools ---------- */
{
const sl=$('#s24'),G=stage(24);
const tier=(x,y,w,c,t)=>`<rect x="${x-w/2}" y="${y-20}" width="${w}" height="40" rx="8" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
const school=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-120" y="-60" width="240" height="120" fill="#efe3c4" stroke="${INK}" stroke-width="3"/><path d="M-130,-60L0,-110L130,-60Z" fill="#b8a98a" stroke="${INK}" stroke-width="3"/>${[-80,-40,40,80].map(q=>`<rect x="${q-12}" y="-40" width="24" height="34" fill="#cfe0ea" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="-16" y="10" width="32" height="50" fill="#7a5a3a" stroke="${INK}" stroke-width="2"/></g>`;
const S=[
 {lab:'Jan 1800',yr:'January 1800',h:'Censorship and police',ft:'January 1800: most newspapers are closed',
  p:'Of the 73 newspapers in Paris, 60 were closed in January 1800; the rest were watched. Joseph Fouché’s police used spies and informers, and opponents could be arrested and held without trial.',w:'Order at the price of liberty: no criticism of the government was allowed.',
  d:()=>paper(1000,520)+[...Array(12)].map((_,i)=>sheet(110+(i%6)*150,150+Math.floor(i/6)*200,.9,false,4)+(i<10?cross(110+(i%6)*150,150+Math.floor(i/6)*200,30,7):'')).join(''),
  l:vb=>lbx(vb,[500,490],'of every six newspapers in Paris, five were closed','sm')},
 {lab:'Jan 1800',yr:'January 1800',h:'The Bank of France',ft:'January 1800: the Bank of France',
  p:'Founded in January 1800, the Bank of France lent to the state and, from 1803, alone issued banknotes in Paris. A new coin, the ‘franc germinal’ of 1803, kept its value for more than a century. Taxes were now collected by state officials, not tax farmers.',w:'Sound money and steady taxes won the trust of the bourgeoisie, who had backed the coup.',
  d:()=>paper(1000,520)+hall(500,300,2)+coin(320,420,24)+coin(380,428,24)+coin(620,428,24)+coin(680,420,24),l:vb=>lbx(vb,[500,140],'the Bank of France')},
 {lab:'Feb 1800',yr:'February 1800',h:'Prefects, appointed from Paris',ft:'1790 and 1800: elected from below, appointed from above',
  p:'The departments of 1790 stayed, but in February 1800 each was put under a prefect appointed by the First Consul, each district under a sub-prefect, and each town under a mayor chosen from above. The elected councils lost their power.',w:'One chain of command ran from Paris to every village, as Napoleon’s army ran from its general to every soldier.',
  d:()=>paper(1000,520)+card(30,30,450,460)+card(520,30,450,460)+tier(255,150,140,'#f6f1e4')+tier(255,260,220,'#f6f1e4')+tier(255,370,300,'#f6f1e4')+arr('M255,345V284','#2e7d5b',5,'ahg')+arr('M255,235V174','#2e7d5b',5,'ahg')+
   tier(745,110,140,'#e8e2f0')+tier(745,200,200,'#e8e2f0')+tier(745,290,260,'#e8e2f0')+tier(745,380,320,'#e8e2f0')+arr('M745,134V176','#b3243b',5,'ahr')+arr('M745,224V266','#b3243b',5,'ahr')+arr('M745,314V356','#b3243b',5,'ahr'),
  l:vb=>lbx(vb,[255,70],'1790: elected')+lbx(vb,[255,150],'department','sm')+lbx(vb,[255,260],'councils','sm')+lbx(vb,[255,370],'voters','sm')+lbx(vb,[255,450],'power rises from below','sm')+
   lbx(vb,[745,62],'1800: appointed')+lbx(vb,[745,110],'First Consul','sm')+lbx(vb,[745,200],'prefects','sm')+lbx(vb,[745,290],'sub-prefects','sm')+lbx(vb,[745,380],'mayors','sm')+lbx(vb,[745,450],'orders come from above','sm')},
 {lab:'1802',h:'The lycées',ft:'1802: the lycées, state schools for future officers and officials',
  p:'The lycées taught Latin, mathematics and science to boys, in uniform, with drums to mark the hours. Many places went to sons of officers and officials, and scholarships to able boys.',w:'The state, not the Church, now trained the men who would serve it.',
  d:()=>paper(1000,520)+school(500,300)+[0,1,2,3,4,5].map(i=>man(270+i*92,480,.7,{coat:'#2f4f93',hat:'bi',legs:'#f4efe4'})).join(''),l:vb=>lbx(vb,[500,150],'a lycée')},
 {lab:'1808',h:'The University of France',ft:'1808: one University for all the teaching in France',
  p:'The Imperial University controlled all education, from schools to faculties: no one could open a school or teach without its permission. Teachers were to make loyal subjects as well as educated ones.',w:'Education became secular and the state’s responsibility, and also a tool to teach obedience.',
  d:()=>paper(1000,520)+crown(500,90,1)+arr('M500,130V170','#5b5346',5,'ahk')+hall(500,230,1.2)+[[200,420],[400,420],[600,420],[800,420]].map(([x,y])=>school(x,y).replace('translate('+x+','+y+')','translate('+x+','+y+') scale(.45)')).join('')+
   `<path d="M500,290V330M200,330H800M200,330V360M400,330V360M600,330V360M800,330V360" fill="none" stroke="#5b5346" stroke-width="4"/>`,
  l:vb=>lbx(vb,[620,230],'the University')+lbx(vb,[500,495],'every school in France','sm')}];
chain(sl,S,i=>G.dia(1000,520,S[i].d(),S[i].l));
}

/* ---------- slide 25: the Concordat and the Legion of Honour ---------- */
{
const fig=$('#d25'),cap=$('#cap25'),ft=$('#s25 .figt');
const priest=(x,y,s=1)=>man(x,y,s,{coat:'#26232b',hat:'priest',legs:'#26232b'});
const pope=(x,y,s=1)=>man(x,y,s,{coat:'#f4efe4',hat:'',legs:'#f4efe4'})+`<path d="M${x-9*s},${y-98*s}Q${x},${y-122*s} ${x+9*s},${y-98*s}Z" fill="#f4efe4" stroke="${INK}" stroke-width="2"/>`;
const ballot=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-34" y="-24" width="68" height="48" fill="#c9a36a" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-28" width="32" height="6" fill="${INK}"/></g>`;
const star=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-150V-100" stroke="${RED}" stroke-width="34"/>${[0,1,2,3,4].map(i=>`<path transform="rotate(${i*72})" d="M0,-12L-22,-80L0,-66L22,-80Z" fill="#f4efe4" stroke="#8a6512" stroke-width="4" stroke-linejoin="round"/>`).join('')}<circle r="24" fill="#e2b648" stroke="#8a6512" stroke-width="4"/><circle r="15" fill="#2f4f93"/></g>`;
const D={
 c90:{ft:'1790: a Church chosen by the voters, which the Pope condemned',
  svg:paper(1000,520)+church(500,320,1.1)+priest(600,440,.85)+ballot(200,380)+arr('M250,375H560','#2e7d5b',5,'ahg')+coin(820,360,18)+coin(860,375,18)+arr('M800,380H650','#8a6512',5,'ahk')+pope(860,220,.8)+cross(860,150,22,7),
  l:vb=>lbx(vb,[200,440],'bishops and priests<br>elected by the voters','sm')+lbx(vb,[840,425],'paid by the state','sm')+lbx(vb,[860,245],'the Pope condemns it','sm'),
  h:'1790: the Civil Constitution of the Clergy',p:'Priests and bishops were elected by the voters and paid by the state, and had to swear an oath to the constitution. The Pope condemned it, and half the clergy refused the oath.',w:'The quarrel split France, and turned many Catholics against the Revolution.'},
 c01:{ft:'1801: the Concordat, peace with the Pope on the First Consul’s terms',
  svg:paper(1000,520)+church(500,320,1.1)+priest(600,440,.85)+man(200,440,1.1,{coat:'#2f4f93',hat:'bi',legs:'#f4efe4'})+arr('M250,360H520','#2f4f93',5,'ahd')+pope(820,440,1.1)+arr('M780,330H640','#8a6512',5,'ahk')+coin(380,470,16)+coin(420,476,16),
  l:vb=>lbx(vb,[200,250],'the First Consul<small>names the bishops</small>')+lbx(vb,[820,250],'the Pope<small>invests them</small>')+lbx(vb,[400,505],'the state pays the clergy; Church lands stay sold','sm'),
  h:'1801: the Concordat',p:'The First Consul named the bishops, and the Pope gave them their spiritual authority. The state paid the clergy, and the Pope accepted the sale of the Church’s lands. Catholicism was recognised as the religion of the great majority of the French, and other faiths were free.',w:'Catholics were reconciled to the new regime, and the buyers of Church land kept it. But the Church served the state.'},
 leg:{ft:'1802: the Legion of Honour, a reward for merit',
  svg:paper(1000,520)+star(500,360,1.7),
  l:vb=>lbx(vb,[500,500],'the badge of the Legion of Honour','sm'),
  h:'1802: the Legion of Honour',p:'Created in May 1802, the Legion of Honour rewarded merit in war and in civil life. It was open to soldiers and civilians of any birth, and it still exists as France’s highest award.',w:'An aristocracy of merit, granted by the state, in place of privilege by birth.'}};
function show(v){const d=D[v],vb=scene(fig,1000,520,d.svg);$('.ov',fig).innerHTML=d.l(vb);ft.textContent=d.ft;say(cap,d)}
opts($('#v25'),show);show('c90');
}

/* ---------- slide 26: Saint-Domingue and Louisiana ---------- */
{
const sl=$('#s26'),G=stage(26),M=FW,CAR=vW(-86,-60,28,10),NA=vW(-120,-62,52,16);
const S=[
 {lab:'1791',h:'The richest colony rises',ft:'1791: the enslaved people of Saint-Domingue rise',
  p:'Saint-Domingue, the western third of Hispaniola, was France’s richest colony, producing much of the world’s sugar and coffee with the labour of about half a million enslaved Africans. In August 1791 they rose in revolt.',w:'The Rights of Man had been declared in France; the enslaved claimed them for themselves.',
  m:()=>[CAR,M.rg('sdom',FRB),'',M.mk('capfrancais','Cap-Français','t','war')+M.lab(CAR,[-72.6,18.95],'Saint-<br>Domingue','tag two')+M.mk('havana','Havana','b')+M.lab(CAR,[-74,15],'Caribbean Sea','sea')]},
 {lab:'1794',yr:'1794–1801',h:'Slavery abolished, and Toussaint Louverture',ft:'1794: France abolishes slavery; Toussaint Louverture rises to power',
  p:'In February 1794 the Convention abolished slavery in all French colonies. Toussaint Louverture, a former slave, joined the Republic and became the colony’s leader. In 1801 he gave it its own constitution, with himself governor for life.',w:'Saint-Domingue was French only in name.',
  m:()=>[CAR,M.rg('sdom',FRB),'',M.mk('capfrancais','Cap-Français','t')+M.mk('portauprince','Port-au-Prince','b')+M.lab(CAR,[-74,15],'Caribbean Sea','sea')]},
 {lab:'1802',h:'Napoleon sends an army',ft:'1802: an army to restore French rule',
  p:'Napoleon sent an army under his brother-in-law, General Leclerc, to restore French rule, and slavery was restored in other French colonies. Toussaint was captured by a trick and died in a French prison in 1803. Yellow fever and a people’s war destroyed the French army.',w:'The people of Saint-Domingue now fought for their freedom, not for France.',
  m:()=>[CAR,M.rg('sdom',FRB),rt(M.P([-62,22],[-68,21.4],'capfrancais'),0,'',arrow($('#m26'))),M.mk('capfrancais','Cap-Français','t','war')+M.lab(CAR,[-74,15],'Caribbean Sea','sea')]},
 {lab:'1803',yr:'April 1803',h:'Louisiana is sold',ft:'1803: the Louisiana Purchase doubles the United States',
  p:'Without Saint-Domingue, Louisiana was of little use to France, and war with Britain was about to begin again. In April 1803 Napoleon sold it to the United States for 15 million dollars.',w:'The United States doubled in size. Napoleon said he had given England a rival that would one day humble her pride.',
  m:()=>[NA,M.rg('us03','#8aa0c8')+M.rg('lp',GRN),'',M.lab(NA,[-99,42],'Louisiana','tag')+M.lab(NA,[-80.5,35.2],'United States','tag')+M.mk('neworleans','New Orleans','b')+M.mk('stlouis','St Louis','r')+M.mk('washington','Washington','r')]},
 {lab:'1804',yr:'1 January 1804',h:'Haiti',ft:'1804: Haiti, the first nation founded by people who freed themselves from slavery',
  p:'In November 1803 the last French troops surrendered. On 1 January 1804 Jean-Jacques Dessalines declared the independence of Haiti, the first nation founded by people who had freed themselves from slavery.',w:'The Revolution’s promise of liberty had been carried further than the Revolution itself had meant.',
  m:()=>[CAR,M.rg('sdom','#2e7d5b'),'',M.lab(CAR,[-72.6,18.95],'Haiti','tag')+M.mk('portauprince','Port-au-Prince','b')+M.lab(CAR,[-74,15],'Caribbean Sea','sea')]}];
chain(sl,S,i=>{const [v,u,o,l]=S[i].m();G.map(M,v,u,o,l)});
}

/* ---------- slide 27: sorting Napoleon's measures ---------- */
{
const box=$('#sort27'),cap=$('#cap27');
const COLS=[['pro','Kept from the Revolution'],['anti','Turned against it'],['rec','Healing old wounds']];
const IT=[
 ['pro','Equality before the law','The Code made all citizens equal before the law, whatever their birth.'],
 ['pro','No tax exemptions','Nobles and clergy paid taxes like everyone else.'],
 ['pro','Careers open to talent','Posts in the army and the state went by merit, not birth.'],
 ['pro','Inheritance shared among all children','The Code divided an estate among all the sons and daughters, not the eldest son alone.'],
 ['pro','No serfdom or feudal dues','The Code kept the end of serfdom and feudal dues, and carried it across Europe.'],
 ['pro','Religious freedom','Catholics, Protestants and Jews could all worship freely.'],
 ['pro','State schools','Education became secular and the responsibility of the state.'],
 ['anti','No political liberty','The assemblies had little power, and real decisions were Napoleon’s alone.'],
 ['anti','A censored press','Newspapers were closed or watched, and criticism was forbidden.'],
 ['anti','Officials appointed, not elected','Prefects and mayors were chosen from above; local self-government ended.'],
 ['anti','Wives under their husbands','The Code made wives and children dependent on husbands and fathers, in property, divorce and much else.'],
 ['anti','Other nations held down','Napoleon opposed the national feelings of the peoples he ruled.'],
 ['rec','Émigrés allowed home','Most of the nobles who had fled were allowed to return.'],
 ['rec','Refractory priests readmitted','Priests who had refused the oath of 1790 could return.'],
 ['rec','The Concordat','Peace with the Pope healed the quarrel between the Revolution and the Church.']];
let done=new Set();
function draw(){
  const pool=IT.map((t,i)=>[t,i]).filter(([,i])=>!done.has(i));
  box.innerHTML=`<div class="pool">${pool.length?pool.map(([t,i])=>`<button class="chip" data-i="${i}">${t[1]}</button>`).join(''):'<p>All sorted.</p>'}</div>`+
   `<div class="cols">${COLS.map(([k,h])=>`<div class="col ${k}"><h4>${h}</h4>${IT.map((t,i)=>[t,i]).filter(([t,i])=>t[0]===k&&done.has(i)).map(([t])=>`<span class="chip in ${k}">${t[1]}</span>`).join('')}</div>`).join('')}</div>`+
   (done.size?`<button class="ghost reset" type="button">Start again</button>`:'');
}
box.addEventListener('click',e=>{
  if(e.target.closest('.reset')){done=new Set();draw();cap.innerHTML='<h3>Napoleon and the Revolution: sort his measures</h3><p>Tap a measure to see where it belongs.</p>';return}
  const b=e.target.closest('button.chip');if(!b)return;const i=+b.dataset.i,t=IT[i];done.add(i);draw();
  say(cap,{who:COLS.find(c=>c[0]===t[0])[1],h:t[1],p:t[2],w:done.size===IT.length?'Napoleon was at once the heir of the Revolution and the product of the reaction against it.':`${IT.length-done.size} left to sort.`,wl:done.size===IT.length?'All sorted:':'Keep going:'});
});
$('#s27 .figt').textContent='Napoleon and the Revolution: sort his measures';
draw();
}

/* ---------- slide 28: Marengo to Tilsit ---------- */
{
const sl=$('#s28'),G=stage(28),M=FE,vb=vE(12.6,49.8,700,560);
const S=[
 {lab:'1800',yr:'June 1800',h:'Marengo',ft:'1800: across the Alps to Marengo',
  p:'Bonaparte led his army over the Alps by the Great St Bernard pass and beat the Austrians at Marengo, in northern Italy, in June 1800.',w:'The victory secured his power at home as well as abroad.',
  m:()=>['',rt(M.P('geneva',[7.17,45.87],'milan','marengo'),0,'',arrow($('#m28'))),M.mk('marengo','Marengo','b','war')+M.mk('paris','Paris','r','big')]},
 {lab:'1801–02',h:'Peace with Europe',ft:'1801 and 1802: peace at Lunéville and Amiens',
  p:'Austria made peace at Lunéville in February 1801, recognising France’s ‘natural frontiers’, the Rhine and the Alps. Britain made peace at Amiens in March 1802.',w:'For the first time in ten years France was at peace with all of Europe. It did not last.',
  m:()=>[M.rg('fr90',FRB2),'',M.mk('luneville','Lunéville','r')+M.mk('amiens','Amiens','r')+M.mk('paris','Paris','r','big')]},
 {lab:'1805',yr:'October–December 1805',h:'Austerlitz',ft:'December 1805: Austerlitz, the battle of the three emperors',
  p:'War with Britain began again in 1803, and Austria and Russia joined it in 1805. Napoleon marched his army from the Channel coast to the Danube, captured an Austrian army at Ulm in October, and on 2 December 1805 crushed the Austrians and Russians at Austerlitz. By the Treaty of Pressburg Austria gave up Venetia and the Tyrol.',w:'His greatest victory broke the Third Coalition.',
  m:()=>['',rt(M.P([2.0,50.7],[6,49.5],'strasbourg','ulm','vienna','austerlitz'),0,'',arrow($('#m28'))),M.mk('ulm','Ulm','b','war')+M.mk('austerlitz','Austerlitz','r','war')+M.mk('vienna','Vienna','b')]},
 {lab:'1806',yr:'July–August 1806',h:'The end of the Holy Roman Empire',ft:'1806: the Confederation of the Rhine',
  p:'Sixteen German states left the Holy Roman Empire and formed the Confederation of the Rhine under Napoleon’s protection. In August 1806 Francis II gave up the title of Holy Roman Emperor, and the Empire came to an end after a thousand years.',w:'Napoleon now controlled Germany between France and the two great German powers, Austria and Prussia.',
  m:()=>[M.rg('fr90',FRB2)+M.rg('rhine','#c8a2c8'),'',M.lab(vb,[10.3,49.6],'Confederation<br>of the Rhine','tag two')+M.lab(vb,[13.4,52.7],'Prussia','tag')+M.lab(vb,[15.6,48.2],'Austria','tag')]},
 {lab:'Oct 1806',yr:'14 October 1806',h:'Jena and Auerstedt',ft:'October 1806: Prussia beaten in a single day',
  p:'Prussia, which had stayed out of the war, now challenged Napoleon. On 14 October 1806 its armies were beaten at Jena and Auerstedt, and Napoleon entered Berlin.',w:'The army of Frederick the Great had collapsed in a day. Prussia would have to reform.',
  m:()=>['',rt(M.P([10.2,50.2],'jena','berlin'),0,'',arrow($('#m28'))),M.mk('jena','Jena and Auerstedt','l','war')+M.mk('berlin','Berlin','r','big')]},
 {lab:'1807',yr:'June–July 1807',h:'Friedland and Tilsit',ft:'1807: Friedland, and the peace on a raft at Tilsit',
  p:'Napoleon beat the Russians at Friedland in June 1807. He met Tsar Alexander on a raft on the River Niemen at Tilsit, and they made peace. Prussia lost half its lands, which became the Kingdom of Westphalia and the Duchy of Warsaw.',w:'Napoleon was master of the Continent; only Britain was still at war with him.',
  m:()=>[M.rg('prussia',ALLY)+M.rg('warsaw',FRB2),rt(M.P('berlin',[17.5,53.6],'friedland'),0,'',arrow($('#m28'))),M.mk('friedland','Friedland','b','war')+M.mk('tilsit','Tilsit','r')+M.lab(vb,[19.6,52.2],'Duchy of<br>Warsaw','tag two')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,vb,u,o,l)});
}

/* ---------- slide 29: Britain and the Continental System ---------- */
{
const sl=$('#s29'),G=stage(29),M=FE,vb=[250,140,1420,1110];
const closed=(all)=>M.rg('emp',FRB2)+VAS.map(k=>k==='spain'||k==='swiss'||all?M.rg(k,FRB2):M.rg(k,FRB2)).join('')+(all?['prussia','austria','russia','denmark'].map(k=>M.rg(k,FRB2)).join(''):'');
const BR=M.rg('britain',BRIT);
const S=[
 {lab:'1803',yr:'May 1803',h:'War with Britain again',ft:'1803: the Peace of Amiens breaks down',
  p:'Napoleon’s high tariffs against British goods and his new colonial ventures alarmed Britain, and in May 1803 the two went back to war. It lasted, with Britain paying for one coalition after another, until 1814.',w:'Britain would not accept a France that dominated Europe; Napoleon would accept nothing less.',
  m:()=>[BR+M.rg('fr90',FRB),'',M.lab(vb,[-3.2,52.6],'Britain','tag wh')+M.lab(vb,[2.4,47],'France','tag wh')]},
 {lab:'1805',yr:'21 October 1805',h:'Trafalgar',ft:'October 1805: Trafalgar, and Britain rules the sea',
  p:'Off Cape Trafalgar, near Cádiz, Admiral Nelson destroyed the French and Spanish fleets on 21 October 1805, though he was killed in the battle.',w:'France could not invade Britain, so Napoleon decided to ruin it by trade instead.',
  m:()=>[BR+M.rg('fr90',FRB),'',M.mk('trafalgar','Trafalgar','b','war big')+M.lab(vb,[-3.2,52.6],'Britain','tag wh')]},
 {lab:'1806',yr:'November 1806',h:'The Berlin Decree',ft:'November 1806: Europe’s ports are closed to British goods',
  p:'From conquered Berlin, Napoleon declared Britain under blockade and forbade France and the lands it controlled to buy British goods.',w:'Napoleon hoped to ruin the ‘nation of shopkeepers’ without fighting it at sea.',
  m:()=>[BR+closed(false),'',M.mk('berlin','Berlin','r','big')+M.lab(vb,[-3.2,52.6],'Britain','tag wh')+M.lab(vb,[8,47.5],'closed to British goods','tag')]},
 {lab:'1807',yr:'1807',h:'The Milan Decree, and Portugal',ft:'1807: the system spreads, and Portugal refuses',
  p:'After Tilsit, Russia and Prussia joined the system. In December 1807 the Milan Decree ordered the seizure of any ship that had touched a British port. Portugal, Britain’s old ally, refused to close its ports, and a French army marched in.',w:'To make the blockade work, Napoleon had to control every coast in Europe.',
  m:()=>[BR+closed(true)+M.rg('portugal','#e7b7ae'),'',M.mk('milan','Milan','r')+M.mk('lisbon','Lisbon','r','war')+M.lab(vb,[-3.2,52.6],'Britain','tag wh')]},
 {lab:'1807–12',yr:'1807–1812',h:'The smugglers win',ft:'Smugglers’ doors into Europe',
  p:'British goods came in through Heligoland in the North Sea, Gibraltar, Malta and Sweden, and were smuggled across Europe. Britain found new markets in the Americas, while French ports and shipyards decayed.',w:'The blockade hurt France and its allies more than Britain: prices rose, trade withered, and the bourgeoisie turned against Napoleon.',
  m:()=>[BR+closed(true),'',M.mk('heligoland','Heligoland','t','gb')+M.mk('gibraltar','Gibraltar','r','gb')+M.mk('malta','Malta','r','gb')+M.mk('stockholm','Sweden','r','gb')+M.mk('bordeaux','Bordeaux','l')]},
 {lab:'1810',yr:'December 1810',h:'Russia breaks away',ft:'1810: Russia opens its ports again',
  p:'Russia, which sold its grain and timber to Britain, was suffering. In December 1810 the Tsar opened his ports to neutral ships, which carried British goods, and taxed French imports.',w:'Napoleon could enforce his system only by war: in 1812 he invaded Russia.',
  m:()=>[BR+M.rg('emp',FRB2)+VAS.map(k=>M.rg(k,FRB2)).join('')+['prussia','austria','denmark'].map(k=>M.rg(k,FRB2)).join('')+M.rg('russia','#e7b7ae'),'',M.lab(vb,[30,56],'Russia','tag')+M.mk('stpetersburg','St Petersburg','b')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,vb,u,o,l)});
}

/* ---------- slide 30: the Grand Empire ---------- */
{
const fig=$('#m30'),cap=$('#cap30'),M=FE,vb=vE(14,49.6,1460,1040),ov=$('.ov',fig);
const LAB={emp:[[3.0,47.0,'French Empire']],vas:[[-3.8,40.0,'Spain'],[11.0,45.2,'Kingdom<br>of Italy'],[16.0,40.6,'Naples'],[9.5,50.7,'Confederation<br>of the Rhine'],[19.6,52.0,'Duchy of<br>Warsaw']],
 ally:[[21.4,54.6,'Prussia'],[19.8,47.4,'Austria'],[32,56,'Russia'],[8.4,61.2,'Denmark–<br>Norway'],[15.5,59.2,'Sweden']]};
const N={
 all:{ft:'Napoleon’s Europe about 1811',h:'Three rings round Paris',p:'At its height Napoleon’s power ran in three rings: the French Empire itself, ruled from Paris; the states ruled by his family or under his control; and the great powers he had beaten and forced into alliance.',w:'Only Britain, Portugal, Sicily, Sardinia and the Ottoman Empire stood outside his system.',wl:'What to notice:'},
 emp:{ft:'The French Empire: annexed lands, from Hamburg to Rome',h:'The French Empire',p:'France had swallowed Belgium, the Netherlands, the left bank of the Rhine, the North Sea coast to Lübeck, Geneva, Piedmont, Tuscany, Rome and the Illyrian Provinces on the Adriatic. By 1811 it was divided into 130 departments.',w:'Annexed lands were governed by French law and prefects, and sent soldiers to the Grand Army.'},
 vas:{ft:'States ruled by Napoleon’s family or under his control',h:'The family kingdoms',p:'His brother Joseph was King of Spain, his brother Jérôme King of Westphalia, and his brother-in-law Murat King of Naples; his brother Louis had been King of Holland until 1810. Napoleon himself was King of Italy, and Protector of the Confederation of the Rhine; the Duchy of Warsaw and Switzerland depended on him too.',w:'A protective ring of states around France, subordinate to it.'},
 ally:{ft:'Forced allies: the powers Napoleon had beaten',h:'The forced allies',p:'Austria, beaten four times, gave Napoleon an emperor’s daughter, Marie Louise, as his wife in 1810. Prussia had lost half its lands. Russia had been his ally since Tilsit. Denmark–Norway was on his side, and Sweden chose one of his marshals, Bernadotte, as its crown prince.',w:'Allies by defeat, not by choice: they would turn on him as soon as he was weak.'}};
function show(v){
  const ks=v==='all'?['emp','vas','ally']:[v];
  M.build(fig,vb,empire(ks)+M.rg('britain','#e7b7ae'),'');
  ov.innerHTML=ks.map(k=>LAB[k].map(([x,y,t])=>M.lab(vb,[x,y],t,'tag two')).join('')).join('')+M.mk('paris','Paris','l','big')+M.lab(vb,[-3.4,52.8],'Britain','tag')+M.lab(vb,[30,40.5],'Ottoman Empire','sea');
  M.place(ov,vb);$('#s30 .figt').textContent=N[v].ft;say(cap,N[v]);
}
opts($('#v30'),show);show('all');
}

/* ---------- slide 31: the Revolution carried across Europe ---------- */
{
const sl=$('#s31'),G=stage(31),M=FE,EU=vE(12,48.5,1100,760),IT=vE(11.5,43,420,420);
/* the German lands: many small states, then a few large ones (a diagram, not a map) */
const grid=(n,cols,size,gap,x0,y0,pal)=>Array.from({length:n},(_,i)=>`<rect x="${x0+(i%cols)*(size+gap)}" y="${y0+Math.floor(i/cols)*(size+gap)}" width="${size}" height="${size}" rx="2" fill="${pal[i%pal.length]}" stroke="#7a6f5a" stroke-width="1"/>`).join('');
const P5=['#d8c69a','#c9d3a8','#e0b9a0','#b9c7e0','#d7b3d1'];
const S=[
 {lab:'From 1804',yr:'1804–1814',h:'The Code goes with the armies',ft:'Where the French ruled: the Code and the end of feudal dues',
  p:'Wherever Napoleon ruled, directly or through his family, the French abolished serfdom and feudal dues, brought in the Code, opened careers to talent and set up an efficient civil service. Guilds and internal tolls were swept away and weights and measures made uniform.',w:'Many Europeans, especially the bourgeoisie and the young, welcomed Napoleon as a liberator: the Revolution in its European form.',
  m:()=>[EU,empire(['emp','vas']),'',M.lab(EU,[8,51],'the French Code','tag')]},
 {lab:'1803–06',yr:'1803–1806',h:'Germany: from 300 states to about 40',ft:'The German lands before and after the Holy Roman Empire ended',
  p:'In 1803 most of the church states and free cities of the Holy Roman Empire were handed to the larger states. In 1806 the Empire itself came to an end. Some 300 states had become fewer than 40.',w:'Fewer, larger states made the later unification of Germany possible.',
  d:()=>[paper(1000,520)+card(30,30,450,460)+grid(300,20,16,4,50,90,P5)+card(520,30,450,460)+
   grid(36,6,52,10,560,80,P5),vb=>lbx(vb,[255,62],'before 1803: about 300')+lbx(vb,[745,62],'after 1806: fewer than 40')+lbx(vb,[255,470],'many small states','sm')]},
 {lab:'1805–09',yr:'1805–1809',h:'Italy in three parts',ft:'Italy under Napoleon: three parts instead of many',
  p:'Italy, long divided into many states, was reorganised into three: the north-west annexed to France, a Kingdom of Italy in the north and centre, and the Kingdom of Naples in the south, all run on French lines.',w:'Italians grew used to common laws and a single administration, and some began to hope for one Italy.',
  m:()=>[IT,M.rg('emp',FRB)+M.rg('italy',FRB2)+M.rg('naples','#c8a2c8'),'',M.lab(IT,[8.6,44.3],'France','tag wh')+M.lab(IT,[11.6,44.9],'Kingdom of Italy','tag')+M.lab(IT,[15.6,40.9],'Naples','tag')+M.mk('rome','Rome','l')+M.mk('milan','Milan','t')]},
 {lab:'1807–13',yr:'1807–1813',h:'German nationalism awakes',ft:'After Tilsit: Prussia reforms, and Germans begin to feel German',
  p:'Defeated Prussia reformed itself: serfdom was abolished in 1807 and the army was opened to men of talent. In occupied Berlin the philosopher Fichte gave his Addresses to the German Nation.',w:'Resistance to the French awoke a German national feeling that would one day unite Germany.',
  m:()=>[EU,M.rg('prussia','#c8a2c8')+M.rg('rhine',FRB2),'',M.mk('berlin','Berlin','b','big')+M.lab(EU,[21.4,54.6],'Prussia','tag')]}];
chain(sl,S,i=>{const s=S[i];if(s.d){const [d,l]=s.d();G.dia(1000,520,d,l)}else{const [v,u,o,l]=s.m();G.map(M,v,u,o,l)}});
}

/* ---------- slide 32: Portugal and Spain ---------- */
{
const sl=$('#s32'),G=stage(32),M=FE,vb=vE(-3.4,40.3,470,370);
const L=M.lab(vb,[-10.5,43.0],'Atlantic','sea')+M.lab(vb,[2.6,39.6],'Mediterranean','sea');
const S=[
 {lab:'Nov 1807',h:'Portugal is occupied',ft:'November 1807: a French army takes Lisbon',
  p:'Portugal refused to close its ports to British ships. A French army under General Junot marched through Spain, then Napoleon’s ally, and took Lisbon. The Portuguese royal family sailed away to Brazil.',w:'Portugal became a British base, and the war in the Peninsula began.',
  m:()=>[M.rg('spain',SPAIN)+M.rg('portugal','#e7b7ae'),rt(M.P('bayonne',[-3.7,42.3],'salamanca',[-7.5,39.8],'lisbon'),0,'',arrow($('#m32'))),L+M.mk('lisbon','Lisbon','b','war')+M.mk('bayonne','Bayonne','r')]},
 {lab:'May 1808',h:'A Bonaparte on the Spanish throne',ft:'May 1808: Madrid rises against the French',
  p:'French troops poured into Spain. At Bayonne Napoleon made King Charles IV and his son Ferdinand give up the crown, and made his brother Joseph King of Spain. On 2 May the people of Madrid rose against the French, and the next day hundreds were shot.',w:'The deceit roused the whole Spanish nation against Napoleon.',
  m:()=>[M.rg('spain',FRB2)+M.rg('portugal','#e7b7ae'),'',L+M.mk('madrid','Madrid','b','war big')+M.mk('bayonne','Bayonne','r')]},
 {lab:'Summer 1808',h:'Bailén and Vimeiro',ft:'Summer 1808: a French army surrenders, and the British land',
  p:'Risings spread across Spain. At Bailén in July a whole French army surrendered to the Spanish. In August a British army under Sir Arthur Wellesley landed in Portugal and beat the French at Vimeiro.',w:'The French could be beaten. Britain now had a foothold on the Continent.',
  m:()=>[M.rg('spain',FRB2)+M.rg('portugal','#e7b7ae'),'',L+M.mk('bailen','Bailén','b','war')+M.mk('vimeiro','Vimeiro','r','war')+M.mk('madrid','Madrid','b')]},
 {lab:'1809–11',h:'Guerrillas, and the lines of Torres Vedras',ft:'1809 to 1811: a war without a front',
  p:'Napoleon himself came to Spain at the end of 1808 and retook Madrid, but he could not end the war. Guerrillas, ‘little wars’, ambushed French convoys in the mountains, and in 1810 Wellesley, now Lord Wellington, held Lisbon behind the fortified lines of Torres Vedras.',w:'A whole people in arms, in rugged country, tied down hundreds of thousands of French soldiers.',
  m:()=>[M.rg('spain',FRB2)+M.rg('portugal','#e7b7ae'),'',L+M.mk('torresvedras','Torres Vedras','r','gb')+M.mk('saragossa','Saragossa','r','war')+M.lab(vb,[-4.6,42.6],'guerrillas','tag')+M.lab(vb,[-3.5,38.4],'guerrillas','tag')]},
 {lab:'1812–14',h:'Wellington drives the French out',ft:'1812 to 1814: Salamanca, Vitoria and into France',
  p:'Wellington beat the French at Salamanca in 1812 and at Vitoria in June 1813. Joseph fled to France, and in 1814 the British crossed the Pyrenees and fought their way to Toulouse.',w:'The ‘Spanish ulcer’ had drained Napoleon’s strength for six years, and brought a British army into France.',
  m:()=>[M.rg('spain',SPAIN)+M.rg('portugal','#e7b7ae'),rt(M.P('lisbon',[-7.8,40.3],'salamanca',[-4.2,41.9],'vitoria',[-1.0,43.2],'toulouse'),0,'',arrow($('#m32'))),L+M.mk('salamanca','Salamanca','b','war')+M.mk('vitoria','Vitoria','t','war')+M.mk('toulouse','Toulouse','t','war')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,vb,u,o,l)});
}

/* ---------- slide 33: Russia, 1812: a band whose width is the size of the main army ---------- */
{
const sl=$('#s33'),G=stage(33),M=FE,vb=vE(30.6,54.85,450,200);
const ADV=[[23.9,54.9],[25.28,54.69],[27.4,55.02],[30.2,55.19],[32.05,54.78],[34.0,55.12],[35.82,55.52],[37.62,55.76]];
const RET=[[37.5,55.62],[36.6,55.15],[36.0,55.35],[34.0,54.95],[32.05,54.66],[30.4,54.5],[28.5,54.22],[26.8,54.4],[25.28,54.56],[23.9,54.78]];
/* a band along a line of places, its width falling from w0 to w1 */
function band(ll,w0,w1,upto){
  const p=ll.map(q=>M.ll(...q)),n=p.length,len=[0];for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const T=len[n-1],k=Math.min(upto,n-1),L=[],R=[];
  for(let i=0;i<=k;i++){const a=p[Math.max(i-1,0)],b=p[Math.min(i+1,n-1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=Math.max((w0+(w1-w0)*len[i]/T)/2,.6);
   L.push([f1(p[i][0]-dy/d*w),f1(p[i][1]+dx/d*w)]);R.push([f1(p[i][0]+dy/d*w),f1(p[i][1]-dx/d*w)])}
  return 'M'+L.concat(R.reverse()).map(q=>q.join(',')).join('L')+'Z';
}
const W0=22,WM=22*100/422,WE=22*10/422;
const way=`<path class="minW" d="M${ADV.map(q=>M.ll(...q).join(',')).join('L')}"/>`;
const adv=k=>way+`<path class="minA" d="${band(ADV,W0,WM,k)}"/>`,ret=k=>`<path class="minA" d="${band(ADV,W0,WM,7)}"/><path class="minR" d="${band(RET,WM,WE,k)}"/>`;
const PL='';
const S=[
 {lab:'24 June',yr:'24 June 1812',h:'Across the Niemen',ft:'June 1812: about 422,000 men cross into Russia',
  p:'On 24 June 1812 the main army crossed the River Niemen into Russia. On the famous chart drawn by the French engineer Charles Minard in 1869, it numbers about 422,000 men; with the allied armies on its flanks, the Grand Army was more than 600,000.',w:'The largest army Napoleon ever led, and it was far from its supplies from the first day.',
  m:()=>[adv(1),PL+M.mk('kovno','Kovno','t')+M.mk('vilna','Vilna','b')]},
 {lab:'Aug',yr:'August 1812',h:'Retreat and scorched earth',ft:'August 1812: the Russians retreat and burn as they go',
  p:'The Russians fell back, burning crops and villages behind them. Heat, hunger, disease and desertion thinned the army before any great battle. Smolensk burned in August.',w:'The army was shrinking fast without having won anything.',
  m:()=>[adv(4),PL+M.mk('kovno','Kovno','b')+M.mk('vitebsk','Vitebsk','t')+M.mk('smolensk','Smolensk','b','war')]},
 {lab:'7 Sept',yr:'7 September 1812',h:'Borodino',ft:'7 September 1812: Borodino, the bloodiest day',
  p:'The Russians stood and fought at Borodino, about 110 kilometres west of Moscow. In one day about 70,000 men were killed or wounded on the two sides. The Russians withdrew in good order.',w:'A victory for Napoleon, but not the crushing one he needed: the Russian army survived.',
  m:()=>[adv(6),PL+M.mk('smolensk','Smolensk','b')+M.mk('borodino','Borodino','t','war')]},
 {lab:'14 Sept',yr:'14 September 1812',h:'Moscow burns',ft:'September 1812: about 100,000 men reach Moscow',
  p:'Napoleon entered Moscow with about 100,000 men. Fires broke out that night and most of the city burned. He waited five weeks for the Tsar to ask for peace; no word came.',w:'He had taken the old capital and won nothing.',
  m:()=>[adv(7),PL+M.mk('moscow','Moscow','l','war big')+M.mk('borodino','Borodino','b')]},
 {lab:'19 Oct',yr:'October–November 1812',h:'The retreat',ft:'October 1812: the retreat begins, and the winter comes',
  p:'The army left Moscow on 19 October. The Russians blocked the road south at Maloyaroslavets and forced it back along the road it had come by, already stripped of food. In November the winter set in, and Cossacks harried the columns.',w:'Hunger and cold now killed more men than battle.',
  m:()=>[ret(5),PL+M.mk('moscow','Moscow','l')+M.mk('maloyaroslavets','Maloyaroslavets','b','war')+M.mk('smolensk','Smolensk','b')]},
 {lab:'Nov',yr:'26–29 November 1812',h:'The Berezina',ft:'November 1812: the crossing of the Berezina',
  p:'Trapped at the River Berezina, the army escaped over two bridges that engineers built standing in the icy water. Tens of thousands of soldiers and stragglers were lost.',w:'The army escaped capture, but hardly existed any more.',
  m:()=>[ret(6),PL+M.mk('berezina','Berezina','b','war')+M.mk('smolensk','Smolensk','b')]},
 {lab:'Dec',yr:'December 1812',h:'About 10,000 come back',ft:'December 1812: about 10,000 men recross the Niemen',
  p:'Napoleon left the army on 5 December and hurried to Paris to raise a new one. In mid-December about 10,000 men of the main army, on Minard’s count, recrossed the Niemen.',w:'The Grand Army was destroyed, and with it the belief that Napoleon could not be beaten.',
  m:()=>[ret(9),PL+M.mk('kovno','Kovno','b')+M.mk('moscow','Moscow','l')]}];
chain(sl,S,i=>{const [o,l]=S[i].m();G.map(M,vb,'',o,l)});
}

/* ---------- slide 34: Leipzig, Elba and Waterloo ---------- */
{
const sl=$('#s34'),G=stage(34),M=FE,LE=vE(9.5,50.5,820,560),FR=vE(5.2,46.2,560,460),BE=vE(4.4,50.6,120,80),SH=vW(-22,22,8,-26);
const S=[
 {lab:'Oct 1813',yr:'16–19 October 1813',h:'The Battle of the Nations',ft:'October 1813: Leipzig, the Battle of the Nations',
  p:'Napoleon raised a new army of older men and young conscripts, and won battles in Saxony in the spring and summer. But in October Austria, Prussia, Russia and Sweden together beat him at Leipzig, in a battle of more than half a million soldiers.',w:'All his enemies had joined forces at last, and he had to fall back across the Rhine.',
  m:()=>[LE,M.rg('fr90',FRB2),rt(M.P([13.4,52.5],'leipzig'),0,'alt',arrow($('#m34')))+rt(M.P([16.4,51.0],'leipzig'),0,'alt',arrow($('#m34')))+rt(M.P([14.5,50.0],'leipzig'),0,'alt',arrow($('#m34'))),M.mk('leipzig','Leipzig','l','war big')+M.lab(LE,[15.3,52.7],'Prussians and Swedes','sea')+M.lab(LE,[17.4,51.3],'Russians','sea')+M.lab(LE,[15.4,49.5],'Austrians','sea')]},
 {lab:'Apr 1814',yr:'March–May 1814',h:'Paris falls; Elba',ft:'1814: the allies take Paris, and Napoleon goes to Elba',
  p:'The allies invaded France, and Paris surrendered on 31 March 1814. At Fontainebleau Napoleon abdicated on 6 April and was sent to rule the little island of Elba. Louis XVIII, brother of Louis XVI, became king.',w:'The Bourbons were back on the throne of France.',
  m:()=>[FR,M.rg('fr90',FRB2),rt(M.P('fontainebleau',[5.2,45.2],[7.6,43.6],'elba'),0,'',arrow($('#m34'))),M.mk('paris','Paris','l','big')+M.mk('fontainebleau','Fontainebleau','r')+M.mk('elba','Elba','r','war')]},
 {lab:'Mar 1815',yr:'1–20 March 1815',h:'The Hundred Days',ft:'March 1815: from Elba back to Paris',
  p:'Napoleon landed near Cannes on 1 March 1815 with about a thousand men. The troops sent to stop him went over to him, and on 20 March he entered Paris; Louis XVIII fled to Belgium.',w:'France rallied to him again, but the allies, still meeting at Vienna, declared war on him at once.',
  m:()=>[FR,M.rg('fr90',FRB2),rt(M.P('elba',[8.6,43.2],'golfejuan','grenoble','lyon',[3.6,47.6],'paris'),0,'',arrow($('#m34'))),M.mk('golfejuan','Golfe-Juan','r')+M.mk('grenoble','Grenoble','r')+M.mk('lyon','Lyon','r')+M.mk('paris','Paris','l','big')]},
 {lab:'18 June',yr:'18 June 1815',h:'Waterloo',ft:'18 June 1815: Waterloo',
  p:'Napoleon struck first into Belgium and beat the Prussians at Ligny on 16 June. Two days later at Waterloo he attacked Wellington’s army all day, until Blücher’s Prussians arrived on his flank and his army broke.',w:'The last battle of the Napoleonic Wars. Four days later he abdicated again.',
  m:()=>[BE,'',rt(M.P([4.3,50.3],[4.4,50.6]),0,'',arrow($('#m34'))),M.mk('waterloo','Waterloo','l','war big')+M.mk([4.57,50.52],'Ligny','r','war')+M.mk('brussels','Brussels','r')]},
 {lab:'1815–21',yr:'1815–1821',h:'St Helena',ft:'1815: exile on St Helena, in the South Atlantic',
  p:'The British sent Napoleon to St Helena, a lonely island in the South Atlantic, nearly 2,000 kilometres from the coast of Africa. There he dictated his memoirs, and he died on 5 May 1821.',w:'From his exile he shaped his own legend: the heir of the Revolution and the soldier of the people.',
  m:()=>[SH,'',rt([FW.pt('brest'),FW.ll(-14,20),FW.ll(-8,-4),FW.pt('sthelena')],0,'',arrow($('#m34'))),FW.mk('sthelena','St Helena','r','war big')+FW.lab(SH,[-10,-22],'South Atlantic','sea')+FW.lab(SH,[16,2],'Africa','tag'),FW]}];
chain(sl,S,i=>{const [v,u,o,l,F]=S[i].m();G.map(F||M,v,u,o,l)});
}

/* ---------- slide 35: why Napoleon fell ---------- */
{
const fig=$('#d35'),cap=$('#cap35');
const N={amb:[220,90,'Insatiable<br>ambition'],emp:[810,90,'An empire<br>held by force'],cs:[500,250,'The Continental<br>System'],rus:[560,400,'The Russian<br>debacle'],
 pope:[220,400,'The Pope<br>arrested'],eng:[500,90,'Hostility<br>of England'],nat:[830,400,'Nationalism'],end:[500,530,'Defeat,<br>1814 and 1815']};
const E=[['amb','cs'],['amb','rus'],['eng','cs'],['eng','end'],['cs','pope'],['cs','rus'],['cs','nat'],['emp','nat'],['pope','nat'],['rus','end'],['nat','end']];
const BW=240,BH=72;
const edge=([a,b])=>{const [x1,y1]=N[a],[x2,y2]=N[b];const sy=y2>y1?1:-1;return `<path data-k="e_${a}" d="M${x1},${y1+(y2!==y1?sy*BH/2:0)}L${x2},${y2-(y2!==y1?sy*(BH/2+10):0)}" stroke="#8a7f6a" stroke-width="4" fill="none" marker-end="url(#ahk)"/>`};
const svg=paper(1000,600)+E.map(edge).join('')+Object.entries(N).map(([k,[x,y]])=>`<g data-k="${k}"><rect x="${x-BW/2}" y="${y-BH/2}" width="${BW}" height="${BH}" rx="12" fill="${k==='end'?'#f6d9d9':'#f6f1e4'}" stroke="${k==='end'?RED:INK}" stroke-width="3"/></g>`).join('');
const vb=scene(fig,1000,600,svg);
$('.ov',fig).innerHTML=Object.values(N).map(([x,y,t])=>lbx(vb,[x,y],t,'sm')).join('');
$('#s35 .figt').textContent='How the causes of Napoleon’s defeat were linked';
const P=[
 {k:'amb',h:'1. Insatiable ambition',p:'Napoleon went from one war to the next and one conquest to the next, and refused peace on terms that would have left France its ‘natural frontiers’.',w:'It led him into the Continental System and the invasion of Russia.'},
 {k:'emp',h:'2. An empire held by force',p:'Force alone held the empire together. It won the obedience of its peoples, but not their loyalty.',w:'Conquered peoples and humbled rulers waited for their chance; it fed the nationalism that rose against him.'},
 {k:'cs',h:'3. The Continental System',p:'Meant to ruin Britain, the blockade caused shortages and high prices across Europe. To enforce it Napoleon attacked Portugal, conquered Spain, quarrelled with the Pope and invaded Russia.',w:'The cause that links most of the others.'},
 {k:'rus',h:'4. The Russian debacle',p:'The campaign of 1812 destroyed the Grand Army and the legend that Napoleon could not be beaten, while the war in Spain still went on: he was fighting on two fronts, far apart.',w:'His enemies took heart and joined forces against him.'},
 {k:'pope',h:'5. The Pope arrested',p:'In 1809 Pope Pius VII, who would not close his ports to British ships, was placed under arrest.',w:'Catholics across Europe were shocked, and the moral standing of Napoleon’s rule was undermined.'},
 {k:'eng',h:'6. Hostility of England',p:'Britain, mistress of the seas, fought him from 1803 to the end and paid his enemies to fight too. Its army under Wellington fought him in Spain and at Waterloo.',w:'It was to defeat Britain that he began the Continental System.'},
 {k:'nat',h:'7. Nationalism',p:'The nationalism that had made revolutionary France strong spread to the peoples it conquered, in Spain, Germany and Russia, and was turned against France.',w:'France was beaten with its own weapon.'}];
const out=k=>E.filter(e=>e[0]===k).map(e=>e[1]);
taps(fig,P.map(p=>({...p,x:N[p.k][0]-BW/2-16,y:N[p.k][1]})),vb,p=>{say(cap,p);focus(fig,[p.k,'e_'+p.k,...out(p.k)])});
}

/* ---------- slide 36: the legacy ---------- */
{
const fig=$('#d36'),cap=$('#cap36');
const X=y=>80+(y-1789)/(1960-1789)*840;
const svg=paper(1000,600)+`<rect x="230" y="40" width="180" height="240" fill="#2f4f93"/><rect x="410" y="40" width="180" height="240" fill="#fbf7ee"/><rect x="590" y="40" width="180" height="240" fill="#b3243b"/><rect x="230" y="40" width="540" height="240" fill="none" stroke="${INK}" stroke-width="3"/>`+
 `<path d="M60,450H940" stroke="${INK}" stroke-width="3"/>`+[1789,1800,1850,1900,1950].map(y=>`<path d="M${X(y)},442V458" stroke="${INK}" stroke-width="2.5"/>`).join('')+
 `<rect x="${X(1914)}" y="438" width="${X(1945)-X(1914)}" height="24" fill="${RED}" opacity=".35"/>`;
const vb=scene(fig,1000,600,svg);
$('.ov',fig).innerHTML=lbx(vb,[320,300],'Liberty')+lbx(vb,[500,300],'Equality')+lbx(vb,[680,300],'Fraternity')+[1789,1850,1900,1950].map(y=>lbx(vb,[X(y),480],y,'yr')).join('');
$('#s36 .figt').textContent='Liberty, Equality, Fraternity: what 1789 passed on';
const P=[
 {x:320,y:160,h:'Liberty',p:'Personal and political liberty became a creed for the world: the end of serfdom and of the divine right of kings, the vote for commoners, freedom of speech.',w:'Liberty was claimed by every later movement against tyranny.'},
 {x:500,y:160,h:'Equality',p:'Equality before the law, and the end of privileges based on birth. But the privileges of birth were replaced by the privileges of property and wealth.',w:'Legal equality became a mark of a civilised state; social equality remained a struggle.'},
 {x:680,y:160,h:'Fraternity',p:'The bond between citizens: no one can win liberty and equality alone, without the help of others.',w:'Fraternity shaped political movements, above all those of the socialists.'},
 {x:X(1793),y:390,h:'1793: terror as a method of government',p:'The Jacobin Republic gave a powerful executive the right to use terror against the state’s enemies, in the name of the nation.',w:'A forerunner of the totalitarian states of the 20th century.',yr:'1793'},
 {x:X(1802),y:540,h:'1802: the plebiscite',p:'Napoleon became Consul for life, and later Emperor, by plebiscites with huge majorities.',w:'A vote of the people used to give a legal cover to seizing power: a device copied by many later rulers.',yr:'1802'},
 {x:X(1830),y:390,h:'1830: revolution again',p:'In July 1830 Paris rose again and overthrew King Charles X, the brother of Louis XVI and Louis XVIII. Belgium rose the same year and won its independence.',w:'The Revolution became a model to repeat.',yr:'1830'},
 {x:X(1848),y:540,h:'1848: the springtime of peoples',p:'Revolutions broke out across Europe, in Paris, Vienna, Berlin, Milan and many other cities.',w:'Liberalism and nationalism, both born in 1789, rose together.',yr:'1848'},
 {x:X(1866),y:390,h:'1861 and 1871: Italy and Germany united',p:'The Kingdom of Italy was proclaimed in 1861 and the German Empire in 1871.',w:'National patriotism, spread by the French and turned against them, united both.',yr:'1861–1871'},
 {x:X(1929),y:540,h:'1914 to 1945: nationalism turned destructive',p:'In its militant form, nationalism helped to bring about the two World Wars.',w:'The force that freed nations could also set them against each other.',yr:'1914–1945'},
 {x:X(1947),y:390,h:'1947: free nations from old empires',p:'India won its independence in 1947, one of many nations that built new states on the ideas of 1789 after the Second World War.',w:'‘Not merely national’: the Revolution aimed to benefit all humanity.',yr:'1947'}];
taps(fig,P,vb,p=>say(cap,p));
}

/* ---------- Europe after Napoleon (slides 37 to 45): the states of 1815 ---------- */
/* each state's colour on the maps of 1815 (regions v... in map-data.js); DIM for the states a step does not need */
const V={fra:'#3f5fa8',gbr:'#b3312c',rus:'#6f9a62',aus:'#e2bf3c',pru:'#5b616b',ned:'#e8924a',lux:'#c97a3a',swi:'#b0587a',den:'#d58fa8',swe:'#9a86c4',esp:'#c79a6a',por:'#8fb59a',ott:'#a8805e',
 sar:'#4f9fb8',pap:'#efe3c2',nap:'#a466b5',tus:'#d07a4a',par:'#c9c46a',mod:'#7fbfa8',luc:'#9a9a9a',ion:'#b3312c',gc:'#e9d9ab'};
const V15=['esp','por','gbr','swe','den','ott','rus','aus','pru','fra','ned','lux','swi','sar','pap','nap','tus','par','mod','luc','ion'];
const DIM='#ddd3bf',GAIN='#c2413a';
const darkC=c=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)<150};
/* the states of 1815: those in hi in their colours (all if hi is null), the rest dimmed; gc: the German Confederation under them; add: regions on top */
const st15=(hi,o={})=>(o.gc?FE.rg('vgc',V.gc):'')+V15.map(k=>FE.rg('v'+k,!hi||hi.includes(k)?V[k]:DIM)).join('')+(o.add||'');
/* the borders of 1815, the border of the German Confederation, and an outline round the regions of a step */
const b15=gc=>`<path class="b15" d="${E.L.v15}"/>`+(gc?`<path class="bgc" d="${E.L.vgc}"/>`:'');
const hl=(...ks)=>ks.map(k=>`<path class="hl15" d="${E.R2[k]}"/>`).join('');
const EU15=vE(13,49.3,1480,1040),FRN=vE(6,48,720,640),POL=vE(19.5,51.6,640,500),ITA=vE(12.3,42.4,470,520),AUSV=vE(17,47.6,960,600),
 GER=vE(11,50.5,760,600),SEU=vE(5,42.2,1120,720);
/* a balance beam on a pivot, with blocks standing on it: [label, offset from the pivot, width, height, colour, faded]; tilt in degrees */
const rot=(cx,cy,a,[x,y])=>{const r=a*Math.PI/180,dx=x-cx,dy=y-cy;return [f1(cx+dx*Math.cos(r)-dy*Math.sin(r)),f1(cy+dx*Math.sin(r)+dy*Math.cos(r))]};
const beamD=(b,tilt=0,cx=400,cy=250)=>({svg:paper(800,460)+`<path d="M${cx},${cy}L${cx-60},${cy+170}H${cx+60}Z" fill="#b8a98a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${cx-150}" y="${cy+170}" width="300" height="14" rx="4" fill="#9c8f74" stroke="${INK}" stroke-width="2.5"/>`+
  `<g transform="rotate(${tilt} ${cx} ${cy})" class="beam"><rect x="${cx-330}" y="${cy-8}" width="660" height="16" rx="5" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/>`+
  b.map(([t,dx,w,h,c,fd])=>`<rect x="${cx+dx-w/2}" y="${cy-8-h}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="${INK}" stroke-width="2.5"${fd?' opacity=".25" stroke-dasharray="6 5"':''}/>`).join('')+`</g><circle cx="${cx}" cy="${cy}" r="9" fill="${INK}"/>`,
  lab:vb=>b.map(([t,dx,w,h,c,fd])=>lbx(vb,rot(cx,cy,tilt,[cx+dx,cy-8-h/2]),t,(w<90?'sm ':'')+(fd?'off2':darkC(c)?'dk':''))).join('')});
/* a row of cards joined by arrows: [text, colour] */
const cardsD=(items,w=800,h=300)=>{const n=items.length,cw=(w-60-(n-1)*50)/n;
  return {svg:paper(w,h)+items.map(([t,c],i)=>{const x=30+i*(cw+50);return card(x,h/2-70,cw,140,c||'#f6f1e4')+(i<n-1?arr(`M${x+cw+8},${h/2}H${x+cw+38}`,'#5b5346',5,'ahk'):'')}).join(''),
   lab:vb=>items.map(([t],i)=>lbx(vb,[30+i*(cw+50)+cw/2,h/2],t)).join('')}};
/* a monarch: a figure with a crown */
const king=(x,y,s,coat)=>man(x,y,s,{coat,hat:'',legs:'#efe8d6'})+crown(x,y-108*s,.62*s);

/* ---------- slide 37: the Congress of Vienna ---------- */
{
const sl=$('#s37'),G=stage(37),M=FE;
/* the Congress table: four great powers at the head, the many small delegations around */
const table=()=>{const P=[['Britain','#b3312c'],['Russia','#4f7a46'],['Austria','#efe9da'],['Prussia','#2b3550']];
  return paper(800,500)+dots(85,330,40,'#b9b0a0',20,33,8)+dots(85,380,40,'#b9b0a0',20,33,8)+
   P.map(([t,c],i)=>man(205+i*130,262,1.75,{coat:c,hat:'',legs:'#efe8d6'})).join('')+`<rect x="120" y="200" width="560" height="70" rx="8" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/><rect x="108" y="194" width="584" height="14" rx="4" fill="#a8743f" stroke="${INK}" stroke-width="3"/>`};
const tableL=vb=>['Britain','Russia','Austria','Prussia'].map((t,i)=>lbx(vb,[205+i*130,240],t,'dk')).join('')+lbx(vb,[400,470],'more than 200 states and principalities','sm');
const AIM=[['the old royal families',140],['the old borders',220],['order and peace',300]],FEAR=[['liberty and equality',140],['nationalism',220],['democracy',300]];
const aims=()=>paper(800,400)+card(30,30,350,340,'#eef3e8')+card(420,30,350,340,'#f6e4e1')+
  FEAR.map(([t,y])=>`<path d="M470,${y}H720" stroke="${RED}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`).join('');
const aimsL=vb=>lbx(vb,[205,72],'Bring back')+lbx(vb,[595,72],'Hold down')+AIM.map(([t,y])=>lbx(vb,[205,y],t,'sm')).join('')+FEAR.map(([t,y])=>lbx(vb,[595,y],t,'sm')).join('');
/* a time line from September 1814 to December 1815 */
const X=m=>70+m*44;
const EV=[[0,'Congress opens',-1],[5.9,'Napoleon lands<br>in France',1],[8.9,'Treaty of Vienna',-1],[9.6,'Waterloo',1],[14.6,'Second Treaty<br>of Paris',-1]];
const line=()=>paper(800,380)+`<path d="M50,200H770" stroke="${INK}" stroke-width="3"/>`+[0,4].map(m=>`<path d="M${X(m)},190V210" stroke="${INK}" stroke-width="3"/>`).join('')+
  EV.map(([m,t,s],i)=>`<path d="M${X(m)},200V${200+s*60}" stroke="#8a7f6a" stroke-width="2.5"/>`+(i===3?cross(X(m),200,13,6):`<circle cx="${X(m)}" cy="200" r="10" fill="${i===1?FRB:RED}" stroke="${INK}" stroke-width="2.5"/>`)).join('');
const lineL=vb=>lbx(vb,[95,232],'Sept 1814','yr')+lbx(vb,[X(4),232],'1815','yr')+EV.map(([m,t,s])=>lbx(vb,[Math.max(110,Math.min(690,X(m))),200+s*88],t,'sm')).join('');
const S=[
 {lab:'1811',yr:'About 1811',h:'Napoleon’s Europe',ft:'Before: Napoleon’s Europe about 1811',
  p:'For twenty years the armies of the Revolution and of Napoleon had redrawn the map. The Holy Roman Empire and the old republics of Venice and Genoa had vanished, and Napoleon’s brothers and his brother-in-law sat on the thrones of Spain, Westphalia and Naples.',w:'With Napoleon gone, someone had to decide who would rule all these lands.',wl:'What to notice:',
  m:()=>[EU15,empire()+M.rg('britain','#e7b7ae'),'',M.lab(EU15,[2.6,47.2],'French Empire','tag')+M.lab(EU15,[-3.8,40],'Spain','tag')+M.lab(EU15,[9.6,50.8],'Confederation<br>of the Rhine','tag two')+M.lab(EU15,[21.2,52.6],'Duchy of<br>Warsaw','tag two')+M.lab(EU15,[31,56],'Russia','tag')]},
 {lab:'1814',yr:'September 1814 to June 1815',h:'Four powers decide',ft:'Vienna: more than 200 delegations, but four powers decide',
  p:'Emperors, kings, princes and their ministers came to Vienna from all over Europe, and between the talks there were balls and banquets. But the real decisions were taken by the four powers that had beaten Napoleon: Britain, Russia, Austria and Prussia.',w:'The small states were there, but they had little say: the great powers settled Europe among themselves.',
  d:table,l:tableL},
 {lab:'The aims',yr:'1814–1815',h:'For the Old Regime, against 1789',ft:'What the Congress wanted back, and what it feared',
  p:'The Congress wanted peace and order after twenty years of war, guarded by the powers together. It also wanted to undo the Revolution: to put the old rulers back on their thrones, and to keep down liberty, equality, nationalism and democracy.',w:'Peace was won, but at the price of the hopes that 1789 had raised.',
  d:aims,l:aimsL},
 {lab:'1815',yr:'9 June and 20 November 1815',h:'Two treaties',ft:'1815: the Treaty of Vienna, Waterloo and the Treaty of Paris',
  p:'The Congress was still meeting when Napoleon came back from Elba. Its Final Act, the Treaty of Vienna, was signed on 9 June 1815, nine days before Waterloo. After Waterloo, the Second Treaty of Paris of 20 November 1815 settled the terms for France.',w:'Together the two treaties drew a new map of Europe.',
  d:line,l:lineL},
 {lab:'The map',yr:'1815',h:'The new map of Europe',ft:'Europe in 1815',
  p:'France was back inside its old borders. Austria, Prussia and Russia had grown, Britain had gained islands and colonies, and Germany and Italy were left divided among many rulers.',w:'The next slides show how the Congress drew each part of this map.',wl:'What to notice:',
  m:()=>[EU15,st15(null,{gc:true}),b15(true),M.lab(EU15,[2.4,46.8],'France','tag')+M.lab(EU15,[-3.6,40.2],'Spain','tag')+M.lab(EU15,[-1.6,52.6],'Britain','tag')+M.lab(EU15,[20.8,53.9],'Prussia','tag')+
   M.lab(EU15,[19.6,47.2],'Austria','tag')+M.lab(EU15,[31,55.6],'Russia','tag')+M.lab(EU15,[25.6,42.4],'Ottoman Empire','tag')+M.lab(EU15,[10,50.4],'German<br>Confederation','tag two')]}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [v,u,o,l]=s.m();G.map(M,v,u,o,l)}else G.dia(800,s.d===line?380:s.d===aims?400:500,s.d(),s.l)});
}

/* ---------- slide 38: Metternich ---------- */
{
const sl=$('#s38'),G=stage(38),M=FE;
const aus=()=>st15(['aus']);
const PEO=[[13.6,47.4,'Germans'],[15.3,49.8,'Czechs'],[21.6,50.1,'Poles'],[19.4,47.6,'Hungarians'],[10.6,45.6,'Italians'],[16.6,45.0,'Croats'],[25.0,45.7,'Romanians']];
/* three aims: France fenced in, a balance, a crown */
const three=()=>paper(800,400)+[30,290,550].map(x=>card(x,40,220,320)).join('')+
  `<circle cx="140" cy="170" r="56" fill="${FRB}" opacity=".85"/>`+Array.from({length:14},(_,i)=>{const a=i*Math.PI/7;return `<rect x="${f1(140+84*Math.cos(a)-5)}" y="${f1(170+84*Math.sin(a)-14)}" width="10" height="28" rx="2" fill="#7a5a3a" stroke="${INK}" stroke-width="1.5"/>`}).join('')+
  `<path d="M400,110V230M330,128H470" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M335,128L312,190H358ZM465,128L442,190H488Z" fill="#e2b648" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M370,236H430" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`+crown(660,170,2.2);
const threeL=vb=>lbx(vb,[140,300],'1. Contain<br>France')+lbx(vb,[400,300],'2. A balance<br>of power')+lbx(vb,[660,300],'3. Legitimacy:<br>the old rulers back')+lbx(vb,[140,170],'France','dk sm');
/* the Metternich system: a lid held down on a boiling pot; or, in 1848, blown off */
const pot=(blown)=>paper(800,480)+
  `<path d="M300,440Q320,395 345,440Q370,385 400,440Q430,385 455,440Q480,395 500,440Z" fill="#f08a2a" stroke="#c0561a" stroke-width="3"/>`+
  `<path d="M210,250Q210,420 400,420Q590,420 590,250Z" fill="#3a3632" stroke="${INK}" stroke-width="4"/><rect x="196" y="238" width="408" height="18" rx="6" fill="#4a4540" stroke="${INK}" stroke-width="3"/>`+
  (blown?`<g transform="rotate(-28 290 120)"><rect x="170" y="110" width="250" height="16" rx="7" fill="#6b6560" stroke="${INK}" stroke-width="3"/></g>`+
    [[400,150,70],[320,120,52],[490,120,56],[400,70,44],[560,190,40],[240,190,40]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f1ea" stroke="#b9ae98" stroke-width="3"/>`).join('')
   :`<rect x="200" y="222" width="400" height="18" rx="7" fill="#6b6560" stroke="${INK}" stroke-width="3"/><rect x="320" y="150" width="160" height="72" rx="8" fill="#26232b" stroke="${INK}" stroke-width="3"/>`+
    [[205,215,16],[192,196,12],[598,214,15],[612,194,11]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f1ea" stroke="#b9ae98" stroke-width="2.5"/>`).join('')+
    soldier(700,330,.85,{sword:true})+arr('M660,250Q630,215 596,232','#2f4f93',5)+`<path d="M140,180Q170,210 205,224" fill="none" stroke="#8a7f6a" stroke-width="3"/>`);
const potL=(blown)=>vb=>blown?lbx(vb,[400,150],'1848','big')+lbx(vb,[400,330],'liberalism · democracy<br>nationalism','dk'):
  lbx(vb,[400,186],'Metternich','dk')+lbx(vb,[400,330],'liberalism · democracy<br>nationalism','dk')+lbx(vb,[110,150],'the lid:<br>the status quo','sm')+lbx(vb,[700,400],'troops sent in','sm');
/* inside Austria: a spy, a censor, a watched school */
const eye=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-40,0Q0,-34 40,0Q0,34 -40,0Z" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/><circle r="14" fill="#2f4f93"/><circle r="6" fill="${INK}"/></g>`;
const watch=()=>paper(800,400)+[30,290,550].map(x=>card(x,40,220,320)).join('')+
  eye(140,110)+`<g transform="translate(140,230) rotate(-6)"><rect x="-50" y="-34" width="100" height="68" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/><path d="M-50,-34L0,4L50,-34" fill="none" stroke="${INK}" stroke-width="3"/></g>`+
  sheet(400,200,1.6,false,6)+`<path d="M352,150L448,250M448,150L352,250" stroke="${RED}" stroke-width="9" stroke-linecap="round" opacity=".85"/>`+
  hall(660,218,1.0)+eye(660,100);
const watchL=vb=>lbx(vb,[140,320],'Spies open<br>letters')+lbx(vb,[400,320],'Censors check<br>the press')+lbx(vb,[660,320],'Schools are<br>watched');
const S=[
 {lab:'1809',yr:'1809–1848',h:'Metternich',ft:'The Austrian Empire, Metternich’s base',
  p:'Klemens von Metternich, a nobleman born in the Rhineland, became Austria’s Foreign Minister in 1809 and its State Chancellor in 1821. He hosted the Congress in Vienna, and for more than thirty years he was the most powerful statesman in Europe.',w:'Vienna made him the leader of the Old Regime’s defence.',
  m:()=>[AUSV,aus(),b15(),M.mk([16.37,48.21],'Vienna','l','big')+M.lab(AUSV,[20.4,46.8],'Austrian Empire','tag')]},
 {lab:'Peoples',yr:'1815',h:'One emperor, many peoples',ft:'The Austrian Empire: many peoples under one emperor',
  p:'The Austrian Empire joined Germans, Czechs, Hungarians, Poles, Italians, Croats, Romanians and other peoples under the Habsburg emperor. The dynasty and the army held it together.',w:'If each people wanted a state of its own, as nationalists said it should, the empire would fall apart. That is why Metternich feared nationalism most of all.',
  m:()=>[AUSV,aus(),b15(),PEO.map(([x,y,t])=>M.lab(AUSV,[x,y],t,'tag')).join('')]},
 {lab:'Aims',yr:'1814–1815',h:'Three aims for the Congress',ft:'Metternich’s three aims at Vienna',
  p:'At Vienna, Metternich set three aims: to contain France, so that it could not threaten Europe again; to create a balance of power, so that no state could dominate the rest; and to restore the legitimate royal families to their thrones.',w:'The next three slides show each aim at work on the map.',
  d:three,l:threeL,h0:400},
 {lab:'1815–48',yr:'1815–1848',h:'The Age of Metternich',ft:'The Metternich system: a lid on the pot',
  p:'After 1815 Metternich worked to keep the settlement as it was: to oppose liberalism, democracy and nationalism everywhere and, where revolution broke out, to send in troops to put it down.',w:'A revolution anywhere was treated as a danger everywhere: the next slides show the powers marching in.',
  d:()=>pot(false),l:potL(false),h0:480},
 {lab:'At home',yr:'1815–1848',h:'Spies, censors and schools',ft:'Inside Austria: spies, censors and watched schools',
  p:'At home, the police watched for secret societies and opened letters; censors checked books and newspapers before they could appear; and schools and universities were closely supervised, so that students would hear no dangerous ideas.',w:'Ideas could be slowed at the border, but not stopped for ever.',
  d:watch,l:watchL,h0:400},
 {lab:'1848',yr:'March 1848',h:'The end of the age',ft:'1848: the lid blows off',
  p:'In March 1848 revolution broke out in Vienna itself, as it had in Paris and would in Berlin, Milan and Budapest. Metternich resigned and fled to England.',w:'The forces he had held down for thirty-three years broke out all at once.',
  d:()=>pot(true),l:potL(true),h0:480}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [v,u,o,l]=s.m();G.map(M,v,u,o,l)}else G.dia(800,s.h0,s.d(),s.l)});
}

/* ---------- slide 39: containing France ---------- */
{
const sl=$('#s39'),G=stage(39),M=FE,v=FRN,FR=M.lab(v,[2.4,47],'France','tag');
const RING=['fra','ned','lux','swi','pru','aus','sar'];
const S=[
 {lab:'Germany',yr:'1815',h:'The German Confederation',ft:'The German Confederation: 39 states, with Austria presiding',
  p:'The 39 German states, from the great powers Austria and Prussia to free cities like Hamburg and Frankfurt, were joined in a loose German Confederation. Their envoys met in a Federal Diet at Frankfurt, under Austria’s presidency.',w:'A line of German states along France’s eastern border, bound to defend each other.',
  m:()=>[st15(['fra','pru','aus','lux'],{gc:true}),b15(true)+hl('vgc'),FR+M.lab(v,[11.8,52.3],'German<br>Confederation','tag two')+M.mk([8.68,50.11],'Frankfurt','r')]},
 {lab:'Belgium',yr:'1815',h:'The Kingdom of the Netherlands',ft:'In the north: Belgium joined to the Dutch',
  p:'The old Austrian Netherlands, Belgium, were joined to the Dutch lands under the House of Orange, as one Kingdom of the Netherlands.',w:'A stronger state now stood on France’s northern border, where French armies had so often marched. Belgium broke away in 1830.',
  m:()=>[st15(['fra','ned']),b15()+hl('vned'),FR+M.lab(v,[5.0,52.3],'Kingdom of the<br>Netherlands','tag two')]},
 {lab:'Swiss',aria:'Switzerland',yr:'1815',h:'A larger, neutral Switzerland',ft:'In the east: a larger Switzerland, neutral for ever',
  p:'Switzerland gained three new cantons, Geneva, the Valais and Neuchâtel, making 22 in all. In November 1815 the great powers recognised its permanent neutrality.',w:'A neutral Switzerland closed the Alpine passes to French armies. It has stayed neutral ever since.',
  m:()=>[st15(['fra','swi']),b15()+hl('vswi'),FR+M.lab(v,[8.4,46.8],'Switzerland','tag')]},
 {lab:'Rhine',yr:'1815',h:'Prussia on the Rhine',ft:'On the Rhine: Prussia stands guard',
  p:'Prussia was given the Rhineland and Westphalia, lands far to the west of its old kingdom, right on France’s border.',w:'Prussia now guarded the Rhine against France, and had become a great power in western Germany too.',
  m:()=>[st15(['fra','pru']),b15()+hl('vpruW'),FR+M.lab(v,[7.0,50.9],'Prussia’s<br>Rhineland','tag two')+M.lab(v,[13.2,52.6],'Prussia','tag')]},
 {lab:'Genoa',yr:'1815',h:'Piedmont-Sardinia gains Genoa',ft:'In the south-east: Piedmont-Sardinia gains Genoa',
  p:'The King of Piedmont-Sardinia got his lands back, Savoy and Nice included, and was given the old Republic of Genoa and its coast as well.',w:'A stronger kingdom held the Alpine passes and the coast road from France into Italy.',
  m:()=>[st15(['fra','sar']),b15()+hl('vgen'),FR+M.lab(v,[7.4,45.3],'Piedmont-<br>Sardinia','tag two')+M.mk([8.93,44.41],'Genoa','r')]},
 {lab:'France',yr:'20 November 1815',h:'France pushed back',ft:'France itself: back to its borders of 1790, ringed by stronger neighbours',
  p:'By the Second Treaty of Paris, France lost almost everything it had won since the Revolution and went back to its borders of 1790. It had to pay an indemnity of 700 million francs and keep an allied army of occupation on its soil.',w:'France was fenced in, but it kept its old lands and its place among the great powers: the next slide explains why.',
  m:()=>[st15(RING,{gc:true}),b15(true)+hl('vfra'),FR+M.lab(v,[5.2,52.4],'Netherlands','tag')+M.lab(v,[11.8,52.3],'German<br>Confederation','tag two')+M.lab(v,[8.4,46.8],'Switzerland','tag')+M.lab(v,[7.3,45.0],'Piedmont','tag')]}];
chain(sl,S,i=>{const [u,o,l]=S[i].m();G.map(M,v,u,o,l)});
}

/* ---------- slide 40: the balance of power, and Poland ---------- */
{
const sl=$('#s40'),G=stage(40),M=FE,v=POL;
const beamF=(fr,tilt)=>{const bl=[['Britain',-280,112,66,'#b3312c'],['Austria',-160,112,66,'#e2bf3c'],['Prussia',-40,112,66,'#5b616b'],['Russia',230,150,140,'#6f9a62']];
  const D=beamD(bl,tilt);
  /* France on top of Austria's block, rotated with the beam */
  const c=rot(400,250,tilt,[400-160,250-8-66-28]);
  const fsvg=`<g transform="rotate(${tilt} 400 250)"><rect x="${400-160-56}" y="${250-8-66-56}" width="112" height="56" rx="6" fill="${FRB}" stroke="${INK}" stroke-width="2.5"${fr?'':' opacity=".25" stroke-dasharray="6 5"'}/></g>`;
  return {svg:D.svg+fsvg,lab:vb=>D.lab(vb)+lbx(vb,c,'France',fr?'dk sm':'sm off2')}};
const S=[
 {lab:'Revenge',yr:'1815',h:'Not humiliated…',ft:'A France crushed would want revenge',
  p:'If France were crushed and stripped of its lands, the French would never accept the peace. They would wait for a chance of revenge, and Europe would be at war again.',w:'So France kept its borders of 1790, and within three years it was welcomed back among the great powers.',
  d:()=>{const c=cardsD([['France crushed,<br>its lands taken','#e4e9f4'],['the French want<br>revenge','#f6e4e1'],['a new war','#f6d9d9']]);return [800,300,c.svg,c.lab]}},
 {lab:'A gap?',yr:'1815',h:'…nor powerless',ft:'A France too weak would leave the balance to Russia',
  p:'If France were made too weak, another power would fill the gap. The obvious one was Russia, whose armies had chased Napoleon all the way to Paris.',w:'Beating one master of Europe must not create another.',
  d:()=>{const b=beamF(false,9);return [800,460,b.svg,b.lab]}},
 {lab:'Balance',yr:'1815',h:'The balance of power',ft:'The aim: no power strong enough to overpower the rest',
  p:'The answer was a balance of power: France weaker but still a great power, and no other state strong enough to overpower the rest. If one grew too strong, the others would combine against it.',w:'No single power could dominate Europe, as France had under Napoleon.',
  d:()=>{const b=beamF(true,0);return [800,460,b.svg,b.lab]}},
 {lab:'1807–13',yr:'1807–1813',h:'Napoleon’s Duchy of Warsaw',ft:'1807–1813: Napoleon’s Duchy of Warsaw',
  p:'Poland had been divided among Russia, Prussia and Austria between 1772 and 1795. Napoleon made a Duchy of Warsaw out of lands taken from Prussia in 1807 and from Austria in 1809. In 1813 the Russian army occupied it.',w:'Who would have the Duchy now? Tsar Alexander wanted all of it.',
  m:()=>[st15(['rus'])+M.rg('vdw',FRB2),b15(),M.lab(v,[20.2,52.4],'Duchy of<br>Warsaw','tag two')+M.lab(v,[28.2,54.4],'Russia','tag')]},
 {lab:'1815',yr:'1815',h:'Poland divided again',ft:'1815: Poland divided among Russia, Prussia and Austria',
  p:'Prussia and Austria would not let Russia take everything, and early in 1815 Britain, Austria and France even signed a secret alliance against Russia and Prussia. In the end the Tsar got most of the Duchy as a Kingdom of Poland, with himself as its king. Prussia took back Posen, Austria kept Galicia, and Kraków became a free city.',w:'Russia grew, but not enough to overpower the rest: the balance of power at work.',
  m:()=>[st15(['rus','pru','aus'],{add:M.rg('vcpol','#3f7a36')+M.rg('vpos','#2f343b')+M.rg('vgal','#c99a1c')}),b15()+hl('vcpol'),
   M.lab(v,[21.0,51.7],'Kingdom of Poland','tag wh')+M.lab(v,[16.4,52.9],'Posen','tag wh')+M.lab(v,[23.6,49.6],'Galicia','tag')+M.mk([19.94,50.06],'Kraków','l')]}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [u,o,l]=s.m();G.map(M,v,u,o,l)}else{const [w,h,svg,l]=s.d();G.dia(w,h,svg,l)}});
}

/* ---------- slide 41: legitimacy ---------- */
{
const sl=$('#s41'),G=stage(41),M=FE;
const NR=vE(10,47.5,760,560),PV=vE(22,51,1300,960);
const S=[
 {lab:'Restored',yr:'1814–1815',h:'The old families return',ft:'Legitimacy: the old ruling families back on their thrones',
  p:'The Bourbons returned to France with Louis XVIII, to Spain with Ferdinand VII, and to Naples; the House of Savoy returned to Turin, the House of Braganza kept Portugal, and the Pope returned to Rome. In Germany, princes whom Napoleon had driven out, such as the Elector of Hesse-Kassel, got their lands back.',w:'Thrones were given back by right of birth, not by the wishes of the people.',
  m:()=>[SEU,st15(['fra','esp','por','sar','pap','nap','tus','mod','par']),b15(),M.lab(SEU,[2.4,46.8],'Bourbons','tag')+M.lab(SEU,[-3.0,39.6],'Bourbons','tag')+M.lab(SEU,[16.2,40.6],'Bourbons','tag')+
   M.lab(SEU,[-8.0,41.2],'Braganza','tag')+M.lab(SEU,[7.6,44.9],'Savoy','tag')+M.lab(SEU,[12.6,42.8],'the Pope','tag')]},
 {lab:'Annexed',yr:'1815',h:'But not for everyone',ft:'Not restored: Venice, Genoa and the old church states of the Rhine',
  p:'Where legitimacy did not suit the powers, it was ignored. The old Republic of Venice went to Austria, the Republic of Genoa to Piedmont, and the old church states of the Rhine, such as Cologne and Trier, to Prussia. Most of the small German states swallowed up in Napoleon’s time were never brought back.',w:'The rights of old rulers counted only when they suited the great powers.',
  m:()=>[NR,st15(['aus','sar','pru'],{add:M.rg('vven','#c99a1c')+M.rg('vgen','#2f7f9a')+M.rg('vpruW','#2f343b')}),b15()+hl('vven','vgen','vpruW'),
   M.lab(NR,[12.2,46.1],'Venice → Austria','tag')+M.lab(NR,[8.4,43.7],'Genoa → Piedmont','tag')+M.lab(NR,[6.4,51.6],'Cologne, Trier<br>→ Prussia','tag two')]},
 {lab:'Germany',yr:'1815',h:'Germany kept divided',ft:'Germany: 39 states, not one nation',
  p:'The German Confederation was a league of sovereign states, not a nation. Each prince kept his own army, laws and customs posts, and Austria and Prussia watched each other.',w:'German patriots who had fought Napoleon in the War of Liberation were bitterly disappointed.',
  m:()=>[GER,st15(['pru','aus','den','ned','lux','fra','swi'],{gc:true}),b15(true),M.lab(GER,[14.2,53.3],'Prussia','tag')+M.lab(GER,[15.6,47.6],'Austria','tag')+M.lab(GER,[11.6,48.8],'Bavaria','tag')+M.lab(GER,[13.4,51.1],'Saxony','tag')+M.lab(GER,[9.6,52.6],'Hanover','tag')]},
 {lab:'Italy',yr:'1815',h:'Italy in seven parts',ft:'Italy: seven states, and Austria above them all',
  p:'Italy was divided again, into Piedmont-Sardinia, Lombardy-Venetia (ruled by Austria), Parma, Modena, Tuscany, the Papal States and the Kingdom of the Two Sicilies (Naples and Sicily), with the tiny Duchy of Lucca besides. In 1847 Metternich called Italy ‘a geographical expression’.',w:'A name on the map, he meant, not a nation. Italian patriots set out to prove him wrong.',
  m:()=>[ITA,st15(['sar','aus','par','mod','tus','pap','nap','luc','swi','fra']),b15(),M.lab(ITA,[7.3,45.0],'Piedmont-<br>Sardinia','tag two')+M.lab(ITA,[11.0,45.75],'Lombardy-<br>Venetia','tag two')+M.lab(ITA,[9.9,44.8],'Parma','tag')+M.lab(ITA,[10.9,44.15],'Modena','tag')+
   M.lab(ITA,[11.3,43.3],'Tuscany','tag')+M.lab(ITA,[12.7,42.6],'Papal<br>States','tag two')+M.lab(ITA,[15.8,40.7],'Two Sicilies','tag')]},
 {lab:'Peoples',yr:'1815',h:'The peoples ignored',ft:'Empires of many peoples: Austria and Russia',
  p:'Austria ruled Germans, Hungarians, Czechs, Poles, Italians and others. Russia ruled Finns, Poles, Lithuanians, Ukrainians and many other peoples. None of them was asked.',w:'Liberalism and nationalism were left out of the settlement, and in the decades that followed they rose against it.',
  m:()=>[PV,st15(['aus','rus']),b15(),M.lab(PV,[19.6,47.0],'Hungarians','tag')+M.lab(PV,[15.2,49.9],'Czechs','tag')+M.lab(PV,[10.6,45.4],'Italians','tag')+M.lab(PV,[27,61.2],'Finns','tag')+M.lab(PV,[24.2,55.4],'Lithuanians','tag')+M.lab(PV,[20.4,52.0],'Poles','tag')+M.lab(PV,[31.5,49.2],'Ukrainians','tag')]}];
chain(sl,S,i=>{const [v,u,o,l]=S[i].m();G.map(M,v,u,o,l)});
}

/* ---------- slide 42: the victors' gains ---------- */
{
const sl=$('#s42'),G=stage(42),M=FE;
const AI=vE(12,45,640,560),PR=vE(14,52.3,900,560),RU=vE(24,55,1000,760),MED=vE(13,45,980,840),WD=vW(-25,95,62,-40);
const S=[
 {lab:'Austria',yr:'1815',h:'Austria: Lombardy and Venetia',ft:'Austria’s gains: Lombardy-Venetia, and Habsburgs in Parma, Modena and Tuscany',
  p:'Austria gave up Belgium, far from Vienna, and took instead Lombardy and Venetia, the two richest provinces of Italy. Members of the Habsburg family ruled Tuscany and Modena, and Parma went to Marie Louise, the Austrian Emperor’s daughter and Napoleon’s wife. Austria also presided over the German Confederation’s Diet at Frankfurt.',w:'Austria dominated Italy: any movement for Italian unity would have to drive Austria out.',
  m:()=>[AI,st15(['aus','sar','pap','nap','swi','fra','pru'],{add:M.rg('vlv','#c99a1c')+M.rg('vpar','#efd77a')+M.rg('vmod','#efd77a')+M.rg('vtus','#efd77a')}),b15()+hl('vlv'),
   M.lab(AI,[10.9,45.75],'Lombardy-<br>Venetia','tag two')+M.lab(AI,[11.3,43.4],'Habsburg<br>rulers','tag two')+M.lab(AI,[15.4,47.6],'Austria','tag')+M.mk([8.68,50.11],'Frankfurt','r')]},
 {lab:'Prussia',yr:'1815',h:'Prussia: Posen, Pomerania and the Rhine',ft:'Prussia’s gains: Posen, Swedish Pomerania, and the Rhineland',
  p:'Prussia took back Posen from the Duchy of Warsaw, acquired Swedish Pomerania on the Baltic coast, and gained the Rhineland and Westphalia in the west.',w:'Prussia now stretched right across northern Germany, in two separate parts, and the Rhineland had coal and iron that would make it rich.',
  m:()=>[PR,st15(['pru'],{add:M.rg('vpos',GAIN)+M.rg('vpom',GAIN)+M.rg('vpruW',GAIN)}),b15()+hl('vpos','vpom','vpruW'),
   M.lab(PR,[7.6,51.0],'Rhineland and<br>Westphalia','tag two')+M.lab(PR,[13.6,54.9],'Swedish<br>Pomerania','tag two')+M.lab(PR,[17.3,52.3],'Posen','tag wh')+M.lab(PR,[13.0,52.8],'Prussia','tag')]},
 {lab:'Russia',yr:'1815',h:'Russia: Finland, Lithuania and Poland',ft:'Russia: Finland and Lithuania kept, the Kingdom of Poland gained',
  p:'Russia kept Finland, taken from Sweden in 1809, and Lithuania, taken in the partitions of Poland, and gained most of the Duchy of Warsaw as the Kingdom of Poland, with the Tsar as its king.',w:'Russia now reached far into central Europe.',
  m:()=>[RU,st15(['rus'],{add:M.rg('vfin','#4f7f46')+M.rg('vlit','#4f7f46')+M.rg('vcpol',GAIN)}),b15()+hl('vfin','vlit','vcpol'),
   M.lab(RU,[26,62.6],'Finland','tag wh')+M.lab(RU,[23.9,55.3],'Lithuania','tag wh')+M.lab(RU,[20.6,52.2],'Kingdom<br>of Poland','tag two wh')+M.lab(RU,[36,56],'Russia','tag')]},
 {lab:'Britain',yr:'1814–1815',h:'Britain: islands at sea',ft:'Britain’s gains in Europe: Heligoland, Malta and the Ionian Islands',
  p:'Britain kept Heligoland in the North Sea, taken from Denmark, and Malta, taken from the French in 1800, and gained the Ionian Islands off Greece as a protectorate.',w:'Britain wanted no land on the continent, only bases from which its navy could watch the seas.',
  m:()=>[MED,st15(['gbr','ion']),b15(),M.lab(MED,[-1.6,52.6],'Britain','tag')+M.mk([7.89,54.18],'Heligoland','r','gb')+M.mk([14.4,35.9],'Malta','r','gb')+M.mk([19.92,39.62],'Ionian Islands','r','gb')]},
 {lab:'Empire',yr:'1814–1815',h:'Britain: the Cape and Ceylon',ft:'Britain’s gains overseas: the Cape Colony and Ceylon, from the Dutch',
  p:'From the Dutch, Britain kept the Cape Colony at the southern tip of Africa and the island of Ceylon, both taken during the wars.',w:'Both lay on the sea route to India. ‘A meeting of the victors to divide the spoils of the conquered’: each victor took what it wanted most.',
  m:()=>[WD,'',rt(FW.P([-3,50],[-17,30],[-20,8],[-2,-20],[18.4,-35.5],[45,-28],[62,-5],[79.9,6.9]),0,'dash'),FW.mk([-1.5,52.5],'Britain','r','gb')+FW.mk([18.42,-33.92],'Cape Colony','r','gb')+FW.mk([79.86,6.93],'Ceylon','l','gb')+FW.lab(WD,[78,22],'India','tag')+FW.lab(WD,[20,5],'Africa','tag'),FW]}];
chain(sl,S,i=>{const [v,u,o,l,F2]=S[i].m();G.map(F2||M,v,u,o,l)});
}

/* ---------- slide 43: two alliances ---------- */
{
const sl=$('#s43'),G=stage(43),M=FE,v=EU15;
const SP=[[120,'Britain','a king and<br>Parliament',BRIT],[290,'France','the Charter<br>of 1814',FRB],[480,'Austria, Prussia<br>and Spain','absolute<br>kings','#c9a227'],[680,'Russia','an autocrat','#4f7a46']];
const spec=()=>paper(800,400)+`<defs><linearGradient id="gspec"><stop offset="0" stop-color="#e9efe2"/><stop offset="1" stop-color="#f1d6d0"/></linearGradient></defs><rect x="40" y="200" width="720" height="34" rx="17" fill="url(#gspec)" stroke="#b9ae98" stroke-width="2.5"/>`+
  SP.map(([x,t,s,c])=>crown(x,140,1.5)+`<path d="M${x},170V200" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="217" r="10" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`).join('');
const specL=vb=>SP.map(([x,t,s])=>lbx(vb,[x,280],t)+lbx(vb,[x,350],s,'sm')).join('')+lbx(vb,[90,70],'limited','sm')+lbx(vb,[710,70],'absolute','sm');
const PL={rus:[31,56,'Russia'],aus:[19.6,47.2,'Austria'],pru:[13.4,52.6,'Prussia'],gbr:[-1.6,52.6,'Britain'],fra:[2.4,46.8,'France']};
const labs=ks=>ks.map(k=>M.lab(v,PL[k].slice(0,2),PL[k][2],'tag')).join('');
const S=[
 {lab:'Monarchs',yr:'1815',h:'Monarchs everywhere',ft:'1815: every great power ruled by a monarch',
  p:'In Britain the king reigned with a Parliament. In France Louis XVIII had granted a Charter in 1814, with an elected chamber chosen by a few rich men. In Austria, Prussia and Spain the kings ruled as absolute monarchs, and in Russia the Tsar was an autocrat.',w:'From the most limited monarchy to the most absolute, kings ruled again in every great power.',
  d:spec,l:specL},
 {lab:'Sept 1815',yr:'26 September 1815',h:'The Holy Alliance',ft:'September 1815: the Holy Alliance of three Christian monarchs',
  p:'In Paris, Tsar Alexander I persuaded the Emperor of Austria and the King of Prussia to sign a Holy Alliance, promising to rule as Christian brothers, by justice, charity and peace. Most rulers in Europe joined later, but not Britain, the Pope or the Ottoman Sultan.',w:'It was a statement of faith, with no duties attached: the real work fell to another alliance.',
  m:()=>[st15(['rus','aus','pru']),b15(),labs(['rus','aus','pru'])+M.mk('paris','Paris','l')]},
 {lab:'Nov 1815',yr:'20 November 1815',h:'The Quadruple Alliance',ft:'November 1815: the Quadruple Alliance of the four victors',
  p:'On the day of the Second Treaty of Paris, Britain, Austria, Prussia and Russia renewed their wartime alliance. They would keep Napoleon’s family off the French throne, enforce the settlement, and meet from time to time to discuss the affairs of Europe.',w:'Regular meetings of the great powers began: the Concert of Europe.',
  m:()=>[st15(['gbr','rus','aus','pru']),b15(),labs(['gbr','rus','aus','pru'])]},
 {lab:'1818',yr:'1818',h:'France joins',ft:'1818: France joins, and the Quadruple Alliance becomes the Quintuple Alliance',
  p:'At the Congress of Aix-la-Chapelle in 1818, France had paid its indemnity. The allied army of occupation left, and France was admitted as the fifth member.',w:'Three years after Waterloo, France was a great power again: the balance of power at work.',
  m:()=>[st15(['gbr','rus','aus','pru','fra']),b15(),labs(['gbr','rus','aus','pru','fra'])+M.mk([6.08,50.78],'Aix-la-Chapelle','b')]}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [u,o,l]=s.m();G.map(M,v,u,o,l)}else G.dia(800,400,s.d(),s.l)});
}

/* ---------- slide 44: the Age of Congresses ---------- */
{
const sl=$('#s44'),G=stage(44),M=FE,F=$('#m44');
const CG=vE(11,48.2,940,660),SP=vE(-3.5,40,560,480),AM=vE(12,44,620,600);
/* the Holy Alliance as a sheet with three seals, the Tsar's struck out */
const holy=()=>paper(800,420)+`<rect x="230" y="40" width="340" height="340" rx="6" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>`+[0,1,2,3,4,5].map(i=>`<path d="M270,${110+i*24}H${i===5?440:530}" stroke="#8a7f6a" stroke-width="4" stroke-linecap="round"/>`).join('')+
  [[300,'#4f7a46'],[400,'#c9a227'],[500,'#2b3550']].map(([x,c])=>`<circle cx="${x}" cy="290" r="30" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')+cross(300,290,40,9);
const holyL=vb=>lbx(vb,[400,78],'The Holy Alliance, 1815')+lbx(vb,[300,345],'Russia','sm')+lbx(vb,[400,345],'Austria','sm')+lbx(vb,[500,345],'Prussia','sm')+lbx(vb,[150,290],'1825','yr');
const S=[
 {lab:'Cities',yr:'1818–1822',h:'Diplomacy by conference',ft:'The Age of Congresses: where the powers met',
  p:'After Vienna, the powers met at Aix-la-Chapelle (Aachen) in 1818, at Troppau (Opava) in 1820, at Laibach (Ljubljana) in 1821 and at Verona in 1822.',w:'For the first time, the great powers tried to manage Europe together in peacetime.',
  m:()=>[CG,st15([]),b15(),M.mk([16.37,48.21],'Vienna 1815','l','big')+M.mk([6.08,50.78],'Aix-la-Chapelle 1818','b')+M.mk([17.9,49.94],'Troppau 1820','r')+M.mk([14.5,46.05],'Laibach 1821','r')+M.mk([10.99,45.44],'Verona 1822','l')]},
 {lab:'Spain',yr:'January–March 1820',h:'Revolution in Spain',ft:'1820: revolution in Spain',
  p:'In January 1820 soldiers near Cádiz, waiting to sail against the rebels in Spain’s American colonies, rose in revolt under Colonel Riego. By March King Ferdinand VII was forced to restore the liberal Constitution of 1812.',w:'A king forced to accept a constitution: exactly what the Congress had set out to prevent.',
  m:()=>[SP,st15(['esp']),b15(),M.mk('cadiz','Cádiz','r','war')+M.mk([-3.7,40.42],'Madrid','r')]},
 {lab:'Italy',yr:'July 1820 to March 1821',h:'Naples and Piedmont',ft:'1820–21: the revolution spreads to Naples and Piedmont',
  p:'In July 1820 the army and the Carbonari, a secret society, forced King Ferdinand of Naples to grant a constitution like Spain’s. In March 1821 officers in Piedmont rose too: King Victor Emmanuel I gave up his throne, and the regent granted a constitution.',w:'Austria saw its hold on Italy in danger.',
  m:()=>[ITA,st15(['nap','sar']),b15(),M.mk([14.27,40.85],'Naples, 1820','r','war')+M.mk([7.69,45.07],'Turin, 1821','r','war')]},
 {lab:'Troppau',yr:'November 1820 to April 1821',h:'Troppau, Laibach and the Austrian army',ft:'1820–21: the powers decide, and Austria marches',
  p:'At Troppau in November 1820, Austria, Prussia and Russia signed a protocol claiming the right to put down revolution in any state; Britain refused to sign. At Laibach in 1821 the powers gave the task to Austria. Its army beat the Neapolitans at Rieti in March and the Piedmontese near Novara in April, and both kingdoms were ruled by absolute kings again.',w:'The Concert of Europe had become a ‘league to bind Europe in chains’.',
  m:()=>[AM,st15(['aus','nap','sar']),b15()+rt(M.P([11.9,45.4],[11.34,44.49],[12.9,43.5],[12.86,42.4],[14.27,40.85]),0,'',arrow(F))+rt(M.P([9.19,45.46],[8.62,45.45]),0,'',arrow(F)),
   M.mk([17.9,49.94],'Troppau','l')+M.mk([14.5,46.05],'Laibach','r')+M.mk([12.86,42.4],'Rieti','r','war')+M.mk([8.62,45.45],'Novara','l','war')]},
 {lab:'Verona',yr:'1822–1823',h:'Verona, and France in Spain',ft:'1822–23: the Congress of Verona sends a French army into Spain',
  p:'At Verona in 1822 the powers agreed that France should restore the King of Spain. In April 1823 a French army crossed the Pyrenees, took Madrid, and in August stormed the Trocadero fort at Cádiz. Ferdinand VII ruled as an absolute king again.',w:'Britain refused to take part, and went its own way from then on: the congresses came to an end.',
  m:()=>[SEU,st15(['fra','esp']),b15()+rt(M.P([-1.47,43.49],[-3.0,42.2],[-3.7,40.42],[-4.6,38.2],[-6.29,36.53]),0,'',arrow(F)),M.mk([10.99,45.44],'Verona, 1822','r')+M.mk([-3.7,40.42],'Madrid','r')+M.mk('cadiz','Cádiz, 1823','r','war')]},
 {lab:'1825',yr:'December 1825',h:'The Holy Alliance ends',ft:'1825: Tsar Alexander dies, and the Holy Alliance with him',
  p:'Only Tsar Alexander had taken the Holy Alliance seriously. When he died in December 1825, it died with him. Metternich called it ‘a loud-sounding nothing’.',w:'The Concert of Europe lived on, but as conferences called when a crisis arose, not as a league against every revolution.',
  d:holy,l:holyL}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [v,u,o,l]=s.m();G.map(M,v,u,o,l)}else G.dia(800,420,s.d(),s.l)});
}

/* ---------- slide 45: the Vienna settlement in the long run ---------- */
{
const sl=$('#s45'),G=stage(45),M=FE;
const BAL=[['Britain',-290,108,66,'#b3312c'],['France',-174,108,66,FRB],['Austria',-58,108,66,'#e2bf3c'],['Prussia',120,108,66,'#5b616b'],['Russia',248,124,96,'#6f9a62']];
const TIP=[['Britain',-290,108,66,'#b3312c'],['France',-174,100,50,FRB],['Austria',-58,108,60,'#e2bf3c'],['Germany',130,150,130,'#3a3f47'],['Russia',262,108,90,'#6f9a62']];
const Y=y=>70+(y-1815)/(1914-1815)*660;
const tline=()=>paper(800,360)+`<path d="M50,190H770" stroke="${INK}" stroke-width="3"/>`+[[1853.8,1856.2],[1859.3,1859.6],[1866.4,1866.7],[1870.5,1871.1]].map(([a,b])=>`<rect x="${Y(a)}" y="170" width="${Math.max(6,Y(b)-Y(a))}" height="40" rx="3" fill="#d98b8b" stroke="${INK}" stroke-width="2"/>`).join('')+
  `<rect x="${Y(1914)-8}" y="140" width="40" height="100" rx="4" fill="${RED}" stroke="${INK}" stroke-width="2.5"/><path d="M${Y(1853)},245V258H${Y(1871.5)}V245" fill="none" stroke="#8a7f6a" stroke-width="3"/><circle cx="${Y(1815)}" cy="190" r="11" fill="#2e7d5b" stroke="${INK}" stroke-width="2.5"/>`;
const tlineL=vb=>lbx(vb,[Y(1815),236],'1815','yr')+lbx(vb,[Y(1815)+30,120],'Vienna:<br>peace','sm')+lbx(vb,[(Y(1853)+Y(1871.5))/2,290],'short wars,<br>1854–1871','sm')+lbx(vb,[Y(1914)+12,270],'1914','yr')+lbx(vb,[Y(1914)-50,100],'general war','sm');
const S=[
 {lab:'Italy',yr:'1815 to 1861',h:'Piedmont leads Italy',ft:'Piedmont-Sardinia: from a barrier against France to the leader of Italy',
  p:'Genoa gave Piedmont-Sardinia a great port and a long coast. Under Cavour it led the unification of Italy, and in 1861 its king, Victor Emmanuel II, became King of Italy.',w:'A state made strong to guard against France became the core of a new nation. The Unification of Italy tells that story.',
  m:()=>[ITA,st15(['sar']),b15()+hl('vgen'),M.lab(ITA,[7.3,45.0],'Piedmont-<br>Sardinia','tag two')+M.mk([8.93,44.41],'Genoa','r')]},
 {lab:'Germany',yr:'1815 to 1871',h:'Prussia leads Germany',ft:'Prussia on the Rhine: from a guard against France to the champion of Germany',
  p:'The Rhineland put Prussia at the heart of German affairs, and it grew into Germany’s industrial centre. Prussia led the unification of Germany, and in 1871 its king became German Emperor.',w:'Austria, with its many non-German peoples, was pushed out of Germany. The Unification of Germany tells that story.',
  m:()=>[GER,st15(['pru','aus'],{gc:true}),b15(true)+hl('vpruW'),M.lab(GER,[13.6,52.6],'Prussia','tag')+M.lab(GER,[6.9,50.6],'Rhineland','tag')+M.lab(GER,[15.6,47.6],'Austria','tag')]},
 {lab:'1815–71',yr:'1815 to 1871',h:'A balance that held',ft:'1815–1871: the great powers in balance',
  p:'No single power dominated Europe. Wars still broke out, in the Crimea in 1854–56 and in Italy and Germany between 1859 and 1871, but they were short, and none of them drew in all the great powers.',w:'There was no general European war for a century after Waterloo.',
  d:()=>{const b=beamD(BAL,0);return [800,460,b.svg,b.lab]}},
 {lab:'1871',yr:'1871',h:'The balance tips',ft:'1871: a united Germany tips the balance',
  p:'The new German Empire, united by Prussia, was the strongest state on the continent. France, beaten and stripped of Alsace-Lorraine, wanted revenge.',w:'The balance of 1815 was broken, and Europe split into rival camps. The First World War tells what followed.',
  d:()=>{const b=beamD(TIP,7);return [800,460,b.svg,b.lab]}},
 {lab:'1914',yr:'1914',h:'The peace ends',ft:'1815–1914: a century without a general war',
  p:'In 1914 the great powers went to war with each other all at once: the first general European war since Napoleon.',w:'The peace made at Vienna had lasted ninety-nine years.',
  d:()=>[800,360,tline(),tlineL]}];
chain(sl,S,i=>{const s=S[i];if(s.m){const [v,u,o,l]=s.m();G.map(M,v,u,o,l)}else{const [w,h,svg,l]=s.d();G.dia(w,h,svg,l)}});
}

Story.start({slug:'the-french-revolution',
 names:['Introduction','The Sun King','Louis XV','One kingdom, many rules','Three estates','The Third Estate','The philosophes','Models and readers','An empty treasury','The spark','Estates General','The Bastille','August 1789','March on Versailles','The Church remade','The Constitution of 1791','Varennes','Kings against the Revolution','The Republic','The Terror','Thermidor and the Directory','Napoleon’s rise','The Consulate','Government, money and schools','The Concordat','Haiti and Louisiana','The Civil Code','Marengo to Tilsit','The Continental System','The Grand Empire','The Revolution exported','The Spanish Ulcer','Russia, 1812','Leipzig to Waterloo','Why Napoleon fell','Legacy','Vienna','Metternich','Containing France','Balance of power','Legitimacy','The spoils','Two alliances','Congresses','In the long run','Quick recall'],
 recall:[
  ['What did the Revolution turn France from, and into?','From a ‘kingdom of subjects’ into a ‘nation of citizens’.'],
  ['When had the Estates General last met before 1789?','In 1614.'],
  ['Which estate made up about 96 per cent of the people?','The Third Estate: the bourgeoisie, peasants and town workers.'],
  ['What was the ‘feudal reaction’?','The nobles’ harsher enforcement of their old rights and dues in the 1700s, and their refusal to be taxed.'],
  ['Name Montesquieu’s and Rousseau’s great books, with their dates.','The Spirit of the Laws (1748) and The Social Contract (1762).'],
  ['How much of the budget went on the debt in the decade before 1789?','About half.'],
  ['What did the deputies swear in the Tennis Court Oath of 20 June 1789?','Not to separate until France had a constitution.'],
  ['What did the August Decrees of 1789 abolish?','Feudalism and privilege: the tithe, the corvée, hunting rights, the lords’ courts, tax exemptions and the sale of offices.'],
  ['What did the Civil Constitution of the Clergy (1790) do?','It made bishops and priests officials, elected by the voters, paid by the state and bound by an oath.'],
  ['How was France re-mapped in 1790?','Into 83 departments of about the same size, with elected councils.'],
  ['Who sat on the high benches of the Convention?','The Jacobins, ‘the Mountain’.'],
  ['What was the Thermidorian Reaction?','The fall of Robespierre on 9 Thermidor (27 July 1794), which ended the Terror.'],
  ['What did the Concordat of 1801 settle?','Peace with the Pope: the state named the bishops, the Pope invested them, and the Church accepted the loss of its lands.'],
  ['Name three things the Code of 1804 kept from the Revolution.','Equality before the law, the end of serfdom and feudal dues, and inheritances shared among all the children (also religious toleration and property rights).'],
  ['What was the Continental System?','Napoleon’s ban on trade with Britain, set up by the Berlin Decree (1806) and the Milan Decree (1807).'],
  ['Why did Napoleon call the war in Spain an ‘ulcer’?','Years of guerrilla war, backed by a British army, drained his men and his money.'],
  ['What was the Battle of the Nations?','Leipzig, October 1813, where Austria, Prussia, Russia and Sweden together beat Napoleon.'],
  ['Name three legacies of the French Revolution.','Liberty, equality and fraternity; the sovereignty of the nation and citizenship; nationalism; and the use of plebiscites and of terror by later regimes.'],
  ['When did the Congress of Vienna meet, and which four powers decided its outcome?','From September 1814 to June 1815; Britain, Russia, Austria and Prussia.'],
  ['What were Metternich’s three aims at Vienna?','To contain France, to create a balance of power, and to restore the legitimate royal families (legitimacy).'],
  ['Name the barriers set up around France in 1815.','The German Confederation, the Kingdom of the Netherlands, a larger neutral Switzerland, Prussia on the Rhine, and Piedmont-Sardinia with Genoa.'],
  ['How was Poland divided in 1815?','Russia got most of it as the Kingdom of Poland; Prussia took Posen; Austria kept Galicia; Kraków became a free city.'],
  ['Into which seven parts was Italy divided in 1815?','Piedmont-Sardinia, Lombardy-Venetia, Parma, Modena, Tuscany, the Papal States, and Naples-Sicily (the Two Sicilies).'],
  ['What did Britain gain in 1815?','Heligoland, Malta and the Ionian Islands in Europe; the Cape Colony and Ceylon from the Dutch.'],
  ['What was the Quadruple Alliance, and when did it become the Quintuple Alliance?','Britain, Austria, Prussia and Russia, allied in November 1815 to uphold the settlement; France joined in 1818.'],
  ['What was the Troppau Protocol of 1820?','A declaration by Austria, Prussia and Russia of their right to put down revolution in any European state.'],
  ['What did Metternich call the Holy Alliance?','‘A loud-sounding nothing’.']]
});
}
