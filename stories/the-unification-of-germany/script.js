/* The Unification of Germany: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D.e: Europe, Lambert conformal conic, with the states of the 1800s built from today's units). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const E=D.e;
/* the projection of map-data.js: a longitude and latitude to x, y */
const llE=(lon,lat)=>{const t=E.n*(lon-E.L0)*Math.PI/180,r=E.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),E.n);return [f1(E.R*r*Math.sin(t)+E.xo),f1(E.R*(r*Math.cos(t)-E.rt))]};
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

/* ---------- maps ---------- */
$('#landE').setAttribute('d',E.land);
const pt=c=>typeof c==='string'?E.C[c]:llE(...c);
const M={
  ll:llE,pt,P:(...a)=>a.map(pt),
  /* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
  build(fig,vb,under='',over=''){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
    svg.setAttribute('viewBox',vb.join(' '));
    svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--route)"/></marker></defs>`+
     `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/><use href="#landE" class="land"/><g clip-path="url(#clipE)"><g class="rgns">${under}</g></g><path class="lake" d="${E.lakes}"/><path class="riv" d="${E.rivers}"/><use href="#landE" class="coast" style="stroke-width:${(vb[2]/750).toFixed(3)}"/>${over}`;
    return svg;
  },
  rg:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${E.R2[k]}" style="fill:${fill}"/>`,
  /* an outline drawn over the map (a border to stress) */
  ol:(k,cls='bline')=>`<path class="${cls}" d="${E.R2[k]}" fill="none"/>`,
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
/* a route that draws itself in a step's picture: points, and whether it carries an arrow head */
const go=(fig,pts,cls='',head=true)=>`<path class="route ${cls}" data-s="0" pathLength="1" d="${route(M.P(...pts))}"${head?` style="${arrow(fig)}"`:''}/>`;

/* colours of the states */
const SAV='#5e9a4a',SAV2='#9cc47f',SAV3='#d1e4a8',AUS='#e0bf55',HAB='#efdca0',BOU='#d98c6a',POPE='#b99ad0',FRA='#8fa7d6',SWI='#d6cfc2',GREY='#cfc6b4',
 PRU='#5a7bb5',PRU2='#a9bde0',MID='#d8ccae',SOUTH='#cbb48a',DEN='#d9a07a',RUS='#b9c6a5',ITA='#8fbf7f',FOR='#c98f8f',ZV='#6f9a62';

/* ---------- a small kit of drawn things for the diagrams ---------- */
const BG='#ebe5d8',SK='#e8c4a0',BLUE='#2f4f93',RED='#b3243b',WHITE='#fbf7ee',GOLD='#e2b648';
/* a standing person, feet at (x, y), about 100 units tall.
   hat: 'top' top hat, 'felt' wide black hat, 'pick' spiked helmet, 'kepi', 'zuc' white skullcap, 'crown', 'bi' bicorne, 'cap' red cap, '' none;
   mo: moustache, beard, specs: spectacles, side: side whiskers */
const man=(x,y,s=1,o={})=>{const {coat='#3b4a5c',hat='',legs='#3a3a40',skin=SK,flip=false,robe=false,k='',hair='',arms='down',mo=false,beard=false,specs=false,side=false,sword=false,sash=''}=o;
 const ar=arms==='up'?['M-12,-68L-24,-100','M12,-68L24,-100']:arms==='one'?['M-12,-68L-23,-42','M12,-68L26,-102']:arms==='fwd'?['M-12,-68L-23,-42','M12,-68L36,-62']:arms==='shake'?['M-12,-68L-23,-42','M12,-68L30,-52']:['M-12,-68L-23,-42','M12,-68L23,-42'];
 const H={top:`<path d="M-15,-93H15M-10,-93V-116H10V-93" fill="#1d1d22" stroke="#1d1d22" stroke-width="4"/>`,
  felt:`<path d="M-22,-92Q0,-98 22,-92Q12,-96 10,-104Q0,-110 -10,-104Q-12,-96 -22,-92Z" fill="#1d1d22"/>`,
  pick:`<path d="M-13,-90Q-14,-106 0,-106Q14,-106 13,-90Z" fill="#1d1d22"/><path d="M0,-106V-122" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/><path d="M-15,-90H17" stroke="#1d1d22" stroke-width="3"/>`,
  kepi:`<path d="M-11,-92L-10,-106H10L11,-92Z" fill="#b3243b" stroke="#2a2620" stroke-width="1.5"/><path d="M-12,-92H16" stroke="#1d1d22" stroke-width="3.5"/>`,
  zuc:`<path d="M-10,-94Q0,-102 10,-94Z" fill="#fff" stroke="#2a2620" stroke-width="1.5"/>`,
  crown:`<path d="M-11,-93L-13,-108L-6,-100L0,-110L6,-100L13,-108L11,-93Z" fill="${GOLD}" stroke="#8a6512" stroke-width="1.5"/>`,
  bi:`<path d="M-22,-93Q0,-90 22,-93Q14,-114 0,-112Q-14,-114 -22,-93Z" fill="#1d1d22" stroke="${INK}" stroke-width="1.5"/>`,
  cap:`<path d="M-12,-92Q-14,-110 2,-108Q14,-106 18,-96L13,-92Z" fill="${RED}" stroke="${INK}" stroke-width="2"/>`};
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"${k?` data-k="${k}"`:''}>`+
 (robe?`<path d="M-14,-72L-20,0H20L14,-72Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`:
  `<path d="M-10,0V-36H-1V0ZM1,0V-36H10V0Z" fill="${legs}" stroke="${INK}" stroke-width="2"/>`)+
 `<path d="${ar[0]}M${ar[1].slice(1)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${ar[0]}M${ar[1].slice(1)}" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`+
 (robe?'':`<path d="M-15,-32L-12,-73H12L15,-32Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)+
 (sash?`<path d="M-12,-71L13,-38" stroke="${sash}" stroke-width="5"/>`:'')+
 (hair?`<circle cx="0" cy="-85" r="13.5" fill="${hair}"/>`:'')+
 `<circle cx="0" cy="-85" r="11" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`+
 (beard?`<path d="M-10,-84Q-9,-68 0,-66Q9,-68 10,-84Q0,-78 -10,-84Z" fill="${beard===true?'#6b4a2e':beard}" stroke="${INK}" stroke-width="1.2"/>`:'')+
 (side?`<path d="M-11,-88Q-14,-74 -6,-74M11,-88Q14,-74 6,-74" fill="none" stroke="#e8e4dc" stroke-width="5" stroke-linecap="round"/>`:'')+
 (mo?`<path d="M-9,-79Q-4,-83 0,-80Q4,-83 9,-79" fill="none" stroke="${mo===true?'#4a3a2a':mo}" stroke-width="3" stroke-linecap="round"/>`:'')+
 (specs?`<circle cx="-4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/><circle cx="4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/>`:'')+
 (H[hat]||'')+
 (sword?`<path d="M-14,-36L-30,-4" stroke="#8a8f96" stroke-width="3.5" stroke-linecap="round"/>`:'')+`</g>`};
const soldier=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2f3e5c',hat:'pick',legs:'#2a2a30',...o});
const crown=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,14L-30,-14L-14,0L0,-22L14,0L30,-14L26,14Z" fill="${GOLD}" stroke="#8a6512" stroke-width="3" stroke-linejoin="round"/><rect x="-26" y="14" width="52" height="8" fill="${BLUE}" stroke="#8a6512" stroke-width="2.5"/></g>`;
const sheet=(x,y,s=1,stamp=false,lines=5)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="15" fill="${RED}" stroke="#7d1f1b" stroke-width="2.5"/>`:''}</g>`;
const hall=(x,y,s=1,c='#e7dfcc')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-20L0,-54L70,-20Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-70" y="-20" width="140" height="11" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/>${[-50,-25,0,25,50].map(q=>`<rect x="${q-6}" y="-9" width="12" height="42" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`).join('')}<rect x="-78" y="33" width="156" height="10" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/></g>`;
const church=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-50" y="-40" width="100" height="70" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><path d="M-58,-40L0,-80L58,-40Z" fill="#b8a98a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-14" y="-126" width="28" height="56" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><path d="M-18,-126L0,-150L18,-126Z" fill="#b8a98a" stroke="${INK}" stroke-width="3"/><path d="M0,-150V-168M-7,-161H7" stroke="${INK}" stroke-width="3"/><path d="M-12,30V0Q0,-14 12,0V30" fill="#7a5a3a" stroke="${INK}" stroke-width="2.5"/></g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const arr=(d,c='#2f4f93',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const heads=`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2f4f93"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${RED}"/></marker><marker id="ahk" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#5b5346"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2e7d5b"/></marker></defs>`;
const paper=(w,h)=>heads+`<rect width="${w}" height="${h}" fill="${BG}"/>`;
const card=(x,y,w,h,f='#f6f1e4',st='#b9ae98')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}" stroke="${st}" stroke-width="2.5"/>`;
const flag=(x,y,cs,w=90,h=60,vert=true)=>`<g transform="translate(${x},${y})"><path d="M0,0V${h+70}" stroke="#5b4a3a" stroke-width="5"/>${cs.map((c,i)=>vert?`<rect x="${i*w/cs.length}" y="0" width="${w/cs.length}" height="${h}" fill="${c}"/>`:`<rect x="0" y="${i*h/cs.length}" width="${w}" height="${h/cs.length}" fill="${c}"/>`).join('')}<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
const TRI=['#2f8a4c','#f6f1e4','#c8352b'],BRG=['#1d1d1d','#c8352b','#e2b648'];
/* rows of dots: n dots of colour c in a block starting at (x, y), cols per row */
const dots=(x,y,n,c,cols=10,g=18,r=6.5,cls='')=>Array.from({length:n},(_,i)=>`<circle class="${cls}" cx="${x+(i%cols)*g}" cy="${y+Math.floor(i/cols)*g}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('');
/* a simple steam train, its front at (x, y) */
const train=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-60" y="-34" width="50" height="30" fill="#3a3a40" stroke="${INK}" stroke-width="2"/><rect x="-24" y="-52" width="14" height="20" fill="#3a3a40"/><path d="M-60,-4H-4V-24L6,-4" fill="#3a3a40" stroke="${INK}" stroke-width="2"/><rect x="-130" y="-30" width="62" height="26" fill="#a8743f" stroke="${INK}" stroke-width="2"/><circle cx="-46" cy="0" r="8" fill="#555"/><circle cx="-20" cy="0" r="8" fill="#555"/><circle cx="-115" cy="0" r="7" fill="#555"/><circle cx="-84" cy="0" r="7" fill="#555"/></g>`;
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- views of Germany ---------- */
const GV=vE(12.6,51.0,560,450),NG=vE(13.2,52.4,560,360),EU=vE(14,50,1000,720);
const stl=`<path class="sline" d="${E.L.st}"/>`;
/* the German states of 1815 to 1866: Prussia, Austria and the rest */
const STATES=(o={})=>M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('bel',GREY)+M.rg('nld',GREY)+M.rg('den',o.den||DEN)+M.rg('ita',ITA)+M.rg('cpol',RUS)+M.rg('russia',RUS)+
 M.rg('ausC',o.aus||AUS)+M.rg('ausX',o.aus||AUS)+['pruW','pruE','pruX'].map(k=>M.rg(k,o.pru||PRU)).join('')+
 ['han','old','bru','hb','hh','hk','nas','hdN','hdS','sax','thu','mec','hol','lux'].map(k=>M.rg(k,(o.st&&o.st[k])||o.mid||MID)).join('')+
 ['bav','wue','bad'].map(k=>M.rg(k,(o.st&&o.st[k])||o.south||o.mid||MID)).join('')+M.rg('sch',o.sch||'#e8c9a0');
const SEA=vb=>M.lab(vb,[5.9,54.3],'North Sea','sea')+M.lab(vb,[17.0,55.3],'Baltic Sea','sea');

/* ---------- slide 1: the road to unity, on a time line ---------- */
{
const fig=$('#d1'),cap=$('#cap1');
const W=720,H=960,Y=y=>50+(y-1800)*12.2,RY=j=>60+j*104;
const EV=[
 {t:1806,n:'1806',h:'The Holy Roman Empire ends',p:'Napoleon set up the Confederation of the Rhine, and the last Holy Roman Emperor laid down his crown.'},
 {t:1815,n:'1815',h:'The German Confederation',p:'The Congress of Vienna joined 39 states in a loose confederation, presided over by Austria.'},
 {t:1819,n:'1819',h:'The Carlsbad Decrees',p:'Metternich’s decrees banned student societies and censored the press.'},
 {t:1834,n:'1834',h:'The Zollverein',p:'Prussia’s customs union began, uniting most German states in one market without Austria.'},
 {t:1848,n:'1848',h:'The Frankfurt Parliament',p:'An elected all-German parliament wrote a constitution, but in 1849 Prussia’s king refused its crown.'},
 {t:1862,n:'1862',h:'Bismarck takes power',p:'King William I appointed Bismarck to force through his army reforms: ‘blood and iron’.'},
 {t:1864,n:'1864',h:'The Danish War',p:'Prussia and Austria took Schleswig and Holstein from Denmark.'},
 {t:1866,n:'1866',h:'The Seven Weeks War',p:'Prussia beat Austria at Sadowa and shut it out of Germany; in 1867 it led a North German Confederation.'},
 {t:1871,n:'1871',h:'The German Empire',p:'After beating France, the German princes proclaimed William I German Emperor at Versailles on 18 January 1871.'}];
let svg=paper(W,H)+`<path d="M110,${Y(1800)}V${Y(1873)}" stroke="${INK}" stroke-width="4"/>`+[1800,1820,1840,1860].map(y=>`<path d="M100,${Y(y)}H120" stroke="${INK}" stroke-width="3"/>`).join('')+
 EV.map((e,j)=>`<circle cx="110" cy="${Y(e.t)}" r="7" fill="${RED}"/><path d="M117,${Y(e.t)}L200,${RY(j)}" stroke="#8a7f6a" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`).join('');
const vb=scene(fig,W,H,svg);fig.classList.add('dg');
$('.ov',fig).innerHTML=EV.map((e,j)=>`<span class="lbx l" style="left:${f1(270/W*100)}%;top:${f1(RY(j)/H*100)}%;transform:translate(0,-50%)"><b>${e.n}</b> ${e.h}</span>`).join('')+
 [1800,1820,1840,1860].map(y=>lbx(vb,[55,Y(y)],y,'yr mute')).join('');
$('#s1 .figt').textContent='The road to German unity, 1806 to 1871';
taps(fig,EV.map((e,j)=>({...e,x:230,y:RY(j)})),vb,e=>say(cap,{yr:e.n,h:e.h,p:e.p}));
}

/* ---------- slide 2: Napoleon ends the Holy Roman Empire ---------- */
{
const sl=$('#s2'),G=stage(2);
const steps=[
 {lab:'1789',ft:'1789: the Holy Roman Empire, more than 300 states',h:'An empire of many states',p:'In 1789 the Holy Roman Empire held more than 300 states: kingdoms, duchies, bishoprics and free cities, some no bigger than a town. The emperor, always a Habsburg, had little real power over them.',w:'There was an Empire, but no German state.'},
 {lab:'1803',ft:'1803: the small states swallowed up',h:'The great tidy-up',p:'France had taken the left bank of the Rhine. To make up for the princes’ losses there, a decree of 1803 abolished almost all the Church states and most of the free cities, and gave their lands to the larger princes.',w:'Hundreds of tiny states vanished at a stroke, and the middle states grew.'},
 {lab:'1805',ft:'1805: Austerlitz and the Treaty of Pressburg',h:'Austria beaten',p:'Napoleon crushed the Austrians and Russians at Austerlitz in December 1805. By the Treaty of Pressburg Austria gave up land in Germany and Italy, and Bavaria and Württemberg became kingdoms.',w:'Austria could no longer protect the Empire.'},
 {lab:'1806',ft:'1806 to 1812: Napoleon’s Germany',h:'The Confederation of the Rhine',p:'In July 1806 sixteen German princes left the Empire and formed the Confederation of the Rhine, with Napoleon as its Protector; more joined later. In August Francis II laid down the imperial crown, and the Holy Roman Empire came to an end. Prussia, beaten at Jena in October, lost half its lands in 1807.',w:'Napoleon now controlled the Germany that lay between Austria and Prussia.'},
 {lab:'Policy',ft:'‘To abase the mountains and exalt the valleys’',h:'Napoleon’s plan',p:'Napoleon meant to weaken the two great German powers and strengthen the middle states, which would need his protection. Their rulers copied French reforms.',w:'Fewer, larger states with modern government made German unity easier to imagine.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){G.map(GV,M.rg('hre','#e6d6b0')+M.rg('fra',FRA),M.ol('hre'),SEA(GV)+M.mk('vienna','Vienna','r','au')+M.mk('berlin','Berlin','r')+M.mk('frankfurt','Frankfurt','l')+M.lab(GV,[11.0,49.6],'Holy Roman<br>Empire','big two')+M.lab(GV,[3.2,47.0],'France','tag'))}
 else if(i===1){const H=560;let a='',b='';
  for(let r=0;r<9;r++)for(let c=0;c<9;c++)a+=`<rect x="${30+c*30}" y="${110+r*30}" width="26" height="26" fill="hsl(${(r*37+c*61)%360},40%,72%)" stroke="${INK}" stroke-width="1"/>`;
  [[400,110,120,130],[530,110,160,100],[400,250,90,130],[500,220,190,160]].forEach(([x,y,w,h],j)=>b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="hsl(${j*80+20},40%,70%)" stroke="${INK}" stroke-width="2"/>`);
  G.dia(W,H,paper(W,H)+a+arr('M320,240H385','#2e7d5b',7,'ahg')+b,vb=>lbx(vb,[165,70],'before 1803:<br>hundreds of states','yr')+lbx(vb,[545,70],'after:<br>a few dozen','yr')+lbx(vb,[360,470],'Church states and free cities abolished;<br>their lands go to the larger princes','sm'));
 }else if(i===2){G.map(EU,M.rg('fra',FRA)+M.rg('hre','#e6d6b0')+M.rg('austria',AUS),M.ol('hre'),M.mk('austerlitz','Austerlitz','t','war')+M.mk('pressburg','Pressburg','b')+M.mk('vienna','Vienna','r','au')+M.lab(EU,[7.6,48.9],'Bavaria and Württemberg:<br>kingdoms','tag two'))}
 else if(i===3){G.map(GV,M.rg('emp',FRA)+M.rg('rhine','#b9d6a0')+M.rg('prussia',PRU)+M.rg('austria',AUS)+M.rg('warsaw','#d9b38a')+M.rg('denmark',DEN),'',SEA(GV)+M.lab(GV,[9.6,49.1],'Confederation<br>of the Rhine','tag two')+M.lab(GV,[16.0,53.4],'Prussia','tag')+M.lab(GV,[15.0,47.6],'Austria','tag')+M.lab(GV,[4.0,48.4],'French Empire','tag')+M.mk('jena','Jena','r','war')+M.mk('berlin','Berlin','r'))}
 else{const H=560;
  G.dia(W,H,paper(W,H)+`<path d="M0,470H720V560H0Z" fill="#c8b48a"/>`+
   `<path d="M40,470L140,150L240,470Z" fill="#b8a98a" stroke="${INK}" stroke-width="3"/><path d="M60,470L140,330L220,470Z" fill="#e0bf55" stroke="${INK}" stroke-width="3" opacity=".9"/>`+
   `<path d="M480,470L580,170L680,470Z" fill="#b8a98a" stroke="${INK}" stroke-width="3"/><path d="M500,470L580,340L660,470Z" fill="#5a7bb5" stroke="${INK}" stroke-width="3" opacity=".9"/>`+
   [290,360,430].map((x,j)=>`<path d="M${x-45},470Q${x},${380-j*10} ${x+45},470Z" fill="#9cc47f" stroke="${INK}" stroke-width="2.5"/>`).join('')+arr('M140,140V300','#b3243b',6,'ahr')+arr('M580,160V310','#b3243b',6,'ahr')+arr('M360,470V390','#2e7d5b',6,'ahg'),vb=>
   lbx(vb,[140,500],'Austria')+lbx(vb,[580,500],'Prussia')+lbx(vb,[360,520],'the middle states')+lbx(vb,[360,90],'the mountains brought low,<br>the valleys raised','yr'));
 }
});
}

/* ---------- slide 3: French rule and the War of Liberation ---------- */
{
const sl=$('#s3'),G=stage(3);
const steps=[
 {lab:'Reforms',ft:'What French rule brought',h:'New laws and government',p:'In the lands France ruled directly, the Rhineland, and in Napoleon’s Kingdom of Westphalia, the French brought equality before the law, the Napoleonic Code and careers open to talent.',w:'Germans saw what modern government could do.'},
 {lab:'Fichte',sm:'1808',ft:'1807–08: Fichte’s Addresses to the German Nation',h:'One language, one nation',p:'In French-occupied Berlin, the philosopher Johann Gottlieb Fichte gave his Addresses to the German Nation, saying that people who share a language form one nation.',w:'The idea of a German nation spread among students and writers.'},
 {lab:'1812',ft:'1812: German soldiers lost in Russia',h:'The march to Moscow',p:'Napoleon’s Grand Army that invaded Russia in 1812 included tens of thousands of soldiers from the Confederation of the Rhine, Prussia and Austria. The chapter says more than 100,000 men from the German lands died.',w:'Losses, taxes and the blockade turned Germans against French rule.'},
 {lab:'1813',ft:'1813: volunteers in black, red and gold',h:'The War of Liberation',p:'In 1813 Prussia rose against Napoleon. Volunteers such as the Lützow Free Corps, students among them, wore black uniforms with red facings and gold buttons.',w:'Black, red and gold became the colours of German unity.'},
 {lab:'1813–15',ft:'Leipzig, 1813, and Waterloo, 1815',h:'Napoleon defeated',p:'Prussia, Austria and Russia beat Napoleon at Leipzig in October 1813, in the Battle of the Nations. In June 1815 Blücher’s Prussian army helped Wellington to win at Waterloo.',w:'Prussia came out of the wars as a leader of the German resistance.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=620,R=[['equality before the law','no privileges of birth'],['the Napoleonic Code','one law for all'],['careers open to talent','not only for nobles'],['efficient government','one administration']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*148,680,128,'#e3eedd')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,70+j*148],r[0],'yr')+lbx(vb,[360,108+j*148],r[1],'sm mute')).join(''));
 }else if(i===1){const H=560;
  G.dia(W,H,paper(W,H)+card(20,20,260,520,'#f6f1e4')+man(150,470,2.6,{coat:'#3b3b40',hair:'#8a7a6a',arms:'fwd'})+card(300,60,400,420,'#efe6d2')+
   [0,1,2,3,4,5].map(j=>man(380+(j%3)*110,250+Math.floor(j/3)*190,1.3,{coat:['#6b4a2e','#3b4a5c','#4a5a3a'][j%3]})).join(''),vb=>
   lbx(vb,[150,60],'Fichte','yr')+lbx(vb,[500,100],'one language','yr')+lbx(vb,[500,455],'one people, one nation','grn'));
 }else if(i===2){const RV=vE(20,52.5,1150,620);G.map(RV,M.rg('emp',FRA)+M.rg('rhine','#b9d6a0')+M.rg('prussia',PRU)+M.rg('austria',AUS)+M.rg('russia',RUS),go(G.m,['berlin','kovno',[28,55.2],[33,55.1],'moscow']),
   M.mk('moscow','Moscow','b','war')+M.mk('berlin','Berlin','b')+M.mk('kovno','Niemen','t')+M.lab(RV,[8.6,49.4],'German<br>contingents','tag two'));routes(G.m,[0],[0])}
 else if(i===3){const H=560;
  G.dia(W,H,paper(W,H)+card(20,20,330,520,'#f6f1e4')+man(185,470,3.0,{coat:'#1d1d1d',legs:'#1d1d1d',hat:'kepi'}).replace('#b3243b','#1d1d1d')+
   `<g transform="translate(185,470) scale(3)"><path d="M-12,-72H12" stroke="#c8352b" stroke-width="4"/>${[-60,-52,-44].map(y=>`<circle cx="0" cy="${y}" r="2" fill="#e2b648"/>`).join('')}</g>`+flag(470,120,BRG,180,120,false),vb=>
   lbx(vb,[185,60],'a Lützow volunteer','yr')+lbx(vb,[560,330],'black, red and gold','yr'));
 }else{G.map(GV,M.rg('emp',FRA)+M.rg('prussia',PRU)+M.rg('austria',AUS)+M.rg('rhine','#b9d6a0'),'',M.mk('leipzig','Leipzig, 1813','l','war')+M.mk('waterloo','Waterloo, 1815','b','war')+M.mk('berlin','Berlin','r')+SEA(GV))}
});
}

/* ---------- slide 4: the German Confederation ---------- */
{
const m=$('#m4'),cap=$('#cap4'),vb=GV;
M.build(m,vb,STATES({st:{han:FOR,hol:FOR,lux:FOR}}),stl+M.ol('gc'));
$('.ov',m).innerHTML=SEA(vb)+M.mk('frankfurt','','r','big')+M.mk('berlin','','r')+M.mk('vienna','','r');
M.place($('.ov',m),vb);
$('#s4 .figt').textContent='The German Confederation of 1815: 39 states, led by Austria';
const P=[
 {lab:'Frankfurt',x:8.9,y:50.35,h:'Frankfurt: the Federal Diet',p:'The Federal Diet, the Bundestag, met in Frankfurt. Its members were envoys sent by the princes, not elected by the people, and Austria’s envoy presided.',w:'A meeting of governments, not a parliament: the people had no voice.'},
 {lab:'Austria',x:15.4,y:47.7,h:'Austria',p:'Only Austria’s western lands, with Bohemia, belonged to the Confederation; Hungary, Galicia and Lombardy–Venetia lay outside it. Its chief minister, Metternich, steered the Confederation.',w:'A great multinational empire led a confederation of Germans.'},
 {lab:'Prussia',x:13.2,y:52.9,h:'Prussia, in two parts',p:'In 1815 Prussia gained the Rhineland and Westphalia, so it was split in two, east and west. Its provinces of Prussia and Posen, in the east, lay outside the Confederation.',w:'Prussia now guarded Germany’s border with France, and had every reason to join its two halves.'},
 {lab:'Bavaria',x:11.6,y:48.9,h:'Bavaria',p:'The largest of the middle states, a kingdom since 1806, with its own king, army and laws.',w:'The middle states guarded their independence from both Austria and Prussia.'},
 {lab:'Hanover',x:9.4,y:52.75,h:'Hanover',p:'Until 1837 the King of Hanover was also King of Great Britain.',w:'Foreign kings sat in the German Diet.'},
 {lab:'Holstein',x:10.0,y:54.05,h:'Holstein',p:'The King of Denmark ruled Holstein as its duke, and so sat in the Diet. Schleswig, to the north, was Danish-ruled too but outside the Confederation.',w:'The duchies would one day give Bismarck his first war.'},
 {lab:'Luxembourg',x:5.6,y:49.35,h:'Luxembourg',p:'The King of the Netherlands ruled Luxembourg as its grand duke.',w:'Another foreign king inside the German Confederation.'}];
taps(m,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
say(cap,{h:'The German Confederation',p:'Tap a state to learn more. The thick line is the edge of the Confederation.'});
}

/* ---------- slide 5: Metternich and the liberals ---------- */
{
const sl=$('#s5'),G=stage(5);
const steps=[
 {lab:'1819',ft:'1819: the Carlsbad Decrees',h:'The Carlsbad Decrees',p:'In March 1819 a student, Karl Sand, murdered the writer August von Kotzebue, who mocked the student movement. Metternich used the crime to push the Carlsbad Decrees through the Diet that autumn.',w:'For a generation, nationalism and liberalism had to keep their heads down.'},
 {lab:'Ideas',ft:'What the liberals wanted',h:'Liberalism',p:'Liberals wanted constitutions, equal rights and a say in government through elected parliaments. Many of them wanted a united Germany too.',w:'Liberalism gave the national movement its programme.'},
 {lab:'1830',ft:'1830–33: new constitutions in some states',h:'The echo of 1830',p:'After the July Revolution in Paris, unrest broke out in Brunswick, Saxony, Hesse-Kassel and Hanover, and their rulers granted constitutions. Austria and Prussia stayed absolute monarchies.',w:'Change came state by state, not for Germany as a whole.'},
 {lab:'1832',ft:'May 1832: the Hambach Festival',h:'Hambach',p:'In May 1832 tens of thousands of people gathered at Hambach Castle in the Palatinate, under black, red and gold flags, to call for freedom, rights and a united Germany.',w:'The Diet answered with new bans on meetings and the press, but the colours lived on.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=600,R=[['student societies banned','the Burschenschaften'],['the press censored','every newspaper checked'],['universities watched','liberal teachers sacked']];
  G.dia(W,H,paper(W,H)+card(20,20,220,560,'#f6f1e4')+man(130,500,2.6,{coat:'#2f3e5c',hair:'#e8e4dc',side:false})+R.map((r,j)=>card(260,20+j*190,440,170,'#f3dcd6')).join(''),vb=>
   lbx(vb,[130,60],'Metternich','yr')+R.map((r,j)=>lbx(vb,[480,90+j*190],r[0],'yr')+lbx(vb,[480,130+j*190],r[1],'sm mute')).join(''));
 }else if(i===1){const H=600,A=['the king rules alone','divine right of kings','privilege by birth'],B=['a constitution','the rule of law','equal rights','an elected parliament'];
  G.dia(W,H,paper(W,H)+card(20,20,300,560,'#efe6d2')+card(400,20,300,560,'#e3eedd')+arr('M330,300H388','#2e7d5b',7,'ahg'),vb=>
   lbx(vb,[170,60],'absolutism','yr red')+A.map((a,j)=>lbx(vb,[170,170+j*120],a)).join('')+lbx(vb,[550,60],'liberalism','yr grn')+B.map((b,j)=>lbx(vb,[550,150+j*110],b)).join(''));
 }else if(i===2){G.map(GV,STATES({st:{bru:'#9cc47f',sax:'#9cc47f',hk:'#9cc47f',han:'#9cc47f'}}),stl+M.ol('gc'),SEA(GV)+M.mk('brunswick','Brunswick','r')+M.mk('dresden','Dresden','r')+M.mk('kassel','Kassel','l')+M.mk('hanover','Hanover','l')+M.lab(GV,[16.2,53.3],'Prussia','tag')+M.lab(GV,[15.4,47.6],'Austria','tag'))}
 else{const H=560;
  G.dia(W,H,paper(W,H)+`<rect width="${W}" height="${H}" fill="#dfe6cf"/><path d="M0,330Q200,220 360,150Q520,220 720,330V560H0Z" fill="#b9c79a"/><path d="M300,170V90H420V170" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><rect x="340" y="60" width="40" height="40" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/>`+
   flag(390,0,BRG,80,52,false)+[[120,330],[230,280],[520,280],[620,330]].map(([x,y])=>flag(x,y-70,BRG,60,40,false)).join('')+
   Array.from({length:22},(_,j)=>man(60+(j%11)*60+(Math.floor(j/11)%2)*30,470+Math.floor(j/11)*60,0.8,{coat:['#6b4a2e','#3b4a5c','#4a5a3a','#7a3a2a'][j%4]})).join(''),vb=>
   lbx(vb,[360,200],'Hambach Castle','sm')+lbx(vb,[360,540],'freedom, rights and unity','yr'));}
});
}

/* ---------- slide 6: the Zollverein ---------- */
{
const sl=$('#s6'),G=stage(6);
const cart=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-40" y="-34" width="80" height="34" fill="#a8743f" stroke="${INK}" stroke-width="3"/><circle cx="-24" cy="4" r="12" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="4" r="12" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/><rect x="-30" y="-56" width="60" height="22" fill="#e7dfcc" stroke="${INK}" stroke-width="2"/></g>`;
const gate=x=>`<rect x="${x-6}" y="210" width="12" height="90" fill="#7a5a3a"/><path d="M${x},220H${x+70}" stroke="#c8352b" stroke-width="10" stroke-dasharray="14 10"/>`;
const steps=[
 {lab:'Before',ft:'Before 1818: duties at every border',h:'A land of tolls',p:'A merchant taking goods across Germany paid duties at every state border, and had to deal with dozens of currencies, weights and measures.',w:'Trade was slow, costly and small-scale.'},
 {lab:'1818',ft:'1818: Prussia sweeps away its internal tolls',h:'Prussia leads the way',p:'In 1818 Prussia abolished the tolls inside its own lands and put one low tariff around them. Because Prussia was split in two, its neighbours were soon drawn in.',w:'A Prussian market of ten million people was a magnet for the smaller states.'},
 {lab:'1834',ft:'1 January 1834: the Zollverein begins',h:'The Zollverein',p:'On 1 January 1834 the Zollverein began: Prussia, Bavaria, Württemberg, Saxony, the two Hesses and the Thuringian states formed one customs area, with no duties inside it.',w:'Eighteen states, with about 23 million people, now traded freely with each other.'},
 {lab:'1854',ft:'By 1854: almost all Germany, without Austria',h:'The union grows',p:'Baden, Nassau and Frankfurt joined in 1835 and 1836, Brunswick and Luxembourg in 1842, and Hanover and Oldenburg in 1854. Mecklenburg and the great ports of Hamburg and Bremen stayed out longer.',w:'Prussia led an economic Germany from which Austria was shut out.'},
 {lab:'After',ft:'After: one market, two currencies',h:'One market',p:'Inside the union goods moved freely, and in 1838 the members agreed on two currencies, the thaler in the north and the gulden in the south.',w:'The Zollverein became the forerunner of political union.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0||i===4){const H=460;
  G.dia(W,H,paper(W,H)+`<path d="M0,300H720" stroke="#b9ae98" stroke-width="40"/>`+(i===0?[130,280,430,580].map(gate).join(''):gate(40)+gate(660))+cart(i===0?60:360,282,1.3)+
   (i===0?[200,350,500,650].map(x=>`<circle cx="${x}" cy="160" r="22" fill="#e2b648" stroke="#8a6512" stroke-width="3"/>`).join(''):''),vb=>
   (i===0?lbx(vb,[360,60],'a toll at every border','yr red')+lbx(vb,[360,390],'more than 30 currencies, many weights and measures','sm'):lbx(vb,[360,60],'one outer border, no tolls inside','yr grn')+lbx(vb,[360,390],'two currencies: the thaler and the gulden','sm')));
 }else{
  const k=['','pru','zv34','zv54'][i];
  const u=M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('bel',GREY)+M.rg('nld',GREY)+M.rg('den',DEN)+M.rg('ita',ITA)+M.rg('cpol',RUS)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('gc',MID)+
   (k==='pru'?M.rg('pruW',ZV)+M.rg('pruE',ZV)+M.rg('pruX',ZV):M.rg(k,ZV));
  G.map(GV,u,stl+M.ol('gc'),SEA(GV)+M.mk('berlin','Berlin','r')+M.lab(GV,[15.4,47.6],'Austria<br>outside','tag two')+(i===3?M.mk('hamburg','Hamburg','t')+M.mk('bremen','Bremen','l'):''));
 }
});
}

/* ---------- slide 7: roads, railways, coal and iron ---------- */
{
const sl=$('#s7'),G=stage(7);
const L40=[['nuremberg','furth'],['leipzig','dresden'],['berlin','potsdam'],['munich',[10.9,48.37]],['mannheim','heidelberg'],['frankfurt','wiesbaden'],['brunswick',[10.53,52.16]]];
const L60=[['cologne','essen',[8.9,52.29],'hanover','brunswick','magdeburg','potsdam','berlin'],['berlin',[13.7,53.0],'stettin'],['berlin',[12.4,52.9],'hamburg'],['berlin',[14.55,52.35],[16.2,51.2],'breslau'],
 ['berlin',[12.9,51.9],'leipzig','dresden','prague'],['leipzig',[11.9,50.3],'nuremberg',[10.9,48.37],'munich'],[[10.9,48.37],[10.0,48.4],'stuttgart','karlsruhe','heidelberg','frankfurt'],['frankfurt','kassel','hanover'],
 ['berlin',[14.65,52.6],[18.0,53.1],[18.8,54.1],'konigsberg'],['cologne',[6.1,50.77]],['cologne','koblenz']];
const steps=[
 {lab:'Roads',ft:'Roads and steamboats',h:'Faster roads and rivers',p:'From the 1820s, hard-surfaced macadam roads and steamboats on the Rhine and the Elbe made travel faster and cheaper.',w:'Germany’s regions began to draw closer together.'},
 {lab:'1835',ft:'1835 to 1840: the first railways',h:'The first railways',p:'Germany’s first railway ran from Nuremberg to Fürth in December 1835. The first long line, from Leipzig to Dresden, opened in 1839, and others followed in many states.',w:'Each state built its own short lines at first.'},
 {lab:'1860',ft:'By 1860: a network of more than 11,000 kilometres',h:'A national network',p:'By 1860 the main cities were joined by more than 11,000 kilometres of line, from the Rhine to Königsberg and from Hamburg to Munich. Only the main lines are drawn here.',w:'‘The German Empire was founded with the construction of the first railway,’ wrote the novelist Wilhelm Raabe.'},
 {lab:'Coal',ft:'Coal and iron: the Ruhr, the Saar and Silesia',h:'Coal and iron',p:'Prussia held Germany’s richest coalfields: the Ruhr and the Saar, gained in 1815, and Upper Silesia. Mines, ironworks and railways grew together.',w:'Industry made Prussia the economic giant of the German states.'},
 {lab:'Keynes',ft:'‘Coal and iron’, not only ‘blood and iron’',h:'Keynes’s verdict',p:'Looking back in 1919, the economist John Maynard Keynes wrote that the German Empire had been built more truly on coal and iron than on blood and iron.',w:'Economic power lay beneath Bismarck’s wars.'}];
const rails=ls=>ls.map(l=>`<path class="rail" d="${route(M.P(...l))}"/>`).join('');
const field=(c,r=14)=>{const [x,y]=pt(c);return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="#2a2a30" opacity=".8"/>`};
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=460;
  G.dia(W,H,paper(W,H)+`<path d="M0,180Q360,120 720,180" fill="none" stroke="#b9ae98" stroke-width="44"/><path d="M0,380Q360,330 720,380V460H0Z" fill="#8fb3cc"/>`+
   `<g transform="translate(250,365)"><path d="M-90,0H90L70,24H-70Z" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/><rect x="-20" y="-60" width="16" height="60" fill="#3a3a40"/><circle cx="40" cy="-4" r="26" fill="#a8743f" stroke="${INK}" stroke-width="3"/></g>`+
   `<g transform="translate(520,160) scale(1.2)"><rect x="-40" y="-34" width="80" height="34" fill="#a8743f" stroke="${INK}" stroke-width="3"/><circle cx="-24" cy="4" r="12" fill="#5b4a3a"/><circle cx="24" cy="4" r="12" fill="#5b4a3a"/></g>`,vb=>
   lbx(vb,[200,100],'a hard macadam road','sm')+lbx(vb,[460,300],'a steamboat on the Rhine','sm'));
 }else if(i===4){const H=520;
  G.dia(W,H,paper(W,H)+card(20,20,330,480,'#f3dcd6')+card(370,20,330,480,'#e3eedd')+soldier(185,400,2.4,{arms:'fwd'})+
   `<g transform="translate(535,330)"><path d="M-90,60L-60,-80H60L90,60Z" fill="#3a3a40"/><path d="M-30,-80V-140H30V-80" fill="#5b616b" stroke="${INK}" stroke-width="3"/><path d="M-120,60H120" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-160" r="20" fill="#9aa0a8"/></g>`,vb=>
   lbx(vb,[185,60],'blood and iron','yr red')+lbx(vb,[185,460],'Bismarck’s wars','sm')+lbx(vb,[535,60],'coal and iron','yr grn')+lbx(vb,[535,460],'mines, ironworks, railways','sm'));
 }else{
  G.map(GV,M.rg('gc',MID)+M.rg('pruW',PRU2)+M.rg('pruE',PRU2)+M.rg('pruX',PRU2)+M.rg('fra',FRA)+M.rg('ausX',AUS),(i===1?rails(L40):i===2?rails(L60):'')+(i===3?field('essen',22)+field('saarbrucken',12)+field([18.8,50.28],16):''),
   SEA(GV)+(i===1?M.mk('nuremberg','Nuremberg','r','big')+M.mk('leipzig','Leipzig','l')+M.mk('dresden','Dresden','r')+M.mk('berlin','Berlin','r')+M.mk('munich','Munich','r'):'')+
   (i===2?M.mk('berlin','Berlin','t')+M.mk('cologne','Cologne','l')+M.mk('munich','Munich','r')+M.mk('hamburg','Hamburg','t')+M.mk('konigsberg','Königsberg','b'):'')+
   (i===3?M.lab(GV,[7.3,51.85],'the Ruhr','tag')+M.lab(GV,[7.0,48.9],'the Saar','tag')+M.lab(GV,[18.8,50.85],'Upper Silesia','tag'):''));
 }
});
}

/* ---------- slide 8: 1848, the Frankfurt Parliament ---------- */
{
const sl=$('#s8'),G=stage(8);
const steps=[
 {lab:'March',ft:'March 1848: revolution across Germany',h:'The March days',p:'In March 1848 crowds in Vienna, Berlin and many smaller capitals demanded freedom and unity. Metternich fled from Vienna, and in Berlin King Frederick William IV promised a constitution after street fighting.',w:'The old order seemed to collapse in days.'},
 {lab:'May',ft:'18 May 1848: the parliament meets in Frankfurt',h:'The Frankfurt Parliament',p:'Elected deputies from all over Germany met in St Paul’s Church in Frankfurt on 18 May 1848. Most were educated men: lawyers, professors and officials.',w:'For the first time, Germany had a national parliament.'},
 {lab:'1849',sm:'March',ft:'March 1849: the Frankfurt Constitution',h:'A constitution for Germany',p:'After long debates on whether Austria should be included, the parliament chose a smaller Germany without Austria, and wrote a constitution with a hereditary emperor, a parliament and basic rights.',w:'The plan depended on Prussia’s king.'},
 {lab:'April',sm:'1849',ft:'April 1849: ‘a crown from the gutter’',h:'The king refuses',p:'On 3 April 1849 Frederick William IV turned down the imperial crown that the parliament offered him.',w:'Without Prussia, the Frankfurt plan was dead.'},
 {lab:'Summer',sm:'1849',ft:'Summer 1849: the revolution crushed',h:'The end',p:'The parliament broke up. Risings in Saxony, the Palatinate and Baden in 1849 were put down by Prussian troops, and many liberals fled abroad, a great number to America.',w:'Liberals learned that ideals without power could not unite Germany.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===1){const H=560;let d='';for(let r=0;r<5;r++)for(let c=0;c<15-r;c++)d+=`<circle cx="${130+r*16+c*32}" cy="${250+r*44}" r="10" fill="${['#3b4a5c','#6b4a2e','#4a5a3a'][(r+c)%3]}"/>`;
  G.dia(W,H,paper(W,H)+`<path d="M60,500V220Q60,80 360,60Q660,80 660,220V500Z" fill="#efe6d2" stroke="${INK}" stroke-width="4"/>`+flag(330,90,BRG,60,40,false).replace('V110','V0')+d,vb=>
   lbx(vb,[360,520],'St Paul’s Church, Frankfurt','yr')+lbx(vb,[360,175],'the elected deputies','sm'));
 }else if(i===2){const H=600;
  G.dia(W,H,paper(W,H)+card(210,20,300,120,'#efdca0')+card(20,220,320,140,'#e3eedd')+card(380,220,320,140,'#e3eedd')+card(110,430,500,140,'#f6f1e4')+arr('M300,150L220,210','#5b5346',5,'ahk')+arr('M420,150L500,210','#5b5346',5,'ahk'),vb=>
   lbx(vb,[360,62],'an emperor','yr')+lbx(vb,[360,100],'hereditary','sm mute')+lbx(vb,[180,270],'a parliament','yr')+lbx(vb,[180,310],'elected by the people','sm mute')+lbx(vb,[540,270],'a house of the states','yr')+lbx(vb,[540,310],'for the princes’ lands','sm mute')+
   lbx(vb,[360,480],'basic rights','yr grn')+lbx(vb,[360,520],'equality, free speech, a free press','sm'));
 }else if(i===3){const H=520;
  G.dia(W,H,paper(W,H)+card(20,20,680,480,'#f6f1e4')+man(230,430,2.6,{coat:'#2f3e5c',mo:true,arms:'fwd'})+crown(470,300,1.6)+cross(470,300,60,10),vb=>
   lbx(vb,[230,470],'Frederick William IV')+lbx(vb,[470,420],'‘a crown from the gutter’','red'));
 }else{const r=i===4?M.mk('dresden','Dresden','r','war')+M.mk([8.0,49.3],'Palatinate','t','war')+M.mk([8.2,48.86],'Rastatt','l','war'):M.mk('vienna','Vienna','r','war')+M.mk('berlin','Berlin','r','war')+M.mk('munich','Munich','r','war')+M.mk('frankfurt','Frankfurt','l','big');
  G.map(GV,STATES(),stl+M.ol('gc'),SEA(GV)+r)}
});
}

const SHV=vE(9.9,55.0,170,190);
/* Bismarck, after the chapter's portrait: a big man in a cuirassier's uniform and helmet, with a moustache */
const BIS=(x,y,s=1,o={})=>man(x,y,s,{coat:'#e9e6dc',legs:'#2a2a30',hat:'pick',mo:'#8a7a6a',...o});
const WIL=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2f3e5c',legs:'#2a2a30',hat:'pick',side:true,mo:'#e8e4dc',...o});

/* ---------- slide 9: why Prussia? ---------- */
{
const m=$('#m9'),cap=$('#cap9'),vb=GV;
M.build(m,vb,STATES({mid:'#e8dfc8'}),stl+M.ol('gc'));
$('.ov',m).innerHTML=SEA(vb)+M.mk('berlin','','r','big')+M.mk('vienna','','r','au');
M.place($('.ov',m),vb);
$('#s9 .figt').textContent='Why Prussia was fitted to lead Germany';
const P=[
 {lab:'Waterloo',x:4.4,y:50.68,h:'1. It led the fight against Napoleon',p:'Prussia rose first in 1813, and Blücher’s army helped to win at Leipzig and at Waterloo.',w:'Patriots remembered Prussia as the leader of the War of Liberation.'},
 {lab:'Berlin',x:13.4,y:52.85,h:'2. Strong and large',p:'Prussia stretched across northern Germany from the Rhine to the Niemen, with Berlin as its capital.',w:'It was the strongest state that was wholly German.'},
 {lab:'Zollverein',x:10.6,y:51.3,h:'3. Leader of the customs union',p:'The Zollverein made Prussia the economic leader of the German states, and bound the smaller states to it.',w:'Germany was already united in trade under Prussia.'},
 {lab:'Austria',x:15.6,y:47.7,h:'4. The only rival to Austria',p:'Only Prussia had the power to challenge Austria, the main obstacle to unity.',w:'The German question had become a contest between the two.'},
 {lab:'Junkers',x:20.6,y:54.15,h:'5. Army, officials and Junkers',p:'Prussia’s kings had built a drilled army and an efficient civil service, often staffed by old soldiers, and the throne rested on the Junkers, the landed nobles of the east.',w:'The Prussian state could carry out what it set out to do.'}];
taps(m,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
say(cap,{h:'Why Prussia?',p:'Tap the five reasons on the map. They follow the chapter’s list.'});
}

/* ---------- slide 10: the army crisis, and blood and iron ---------- */
{
const sl=$('#s10'),G=stage(10);
const steps=[
 {lab:'1861',ft:'1861: William I, a soldier king',h:'A soldier king',p:'William I, who had ruled as regent for his sick brother since 1858, became king in January 1861. A soldier all his life, he wanted a larger army, with three years’ service in the ranks.',w:'For the king, the army was the heart of the Prussian state.'},
 {lab:'1862',ft:'1861–62: the parliament says no',h:'Deadlock',p:'The liberal majority in the lower house refused the money. The king dissolved it, but the new elections returned even more liberals.',w:'King and parliament were deadlocked: who really ruled Prussia?'},
 {lab:'Sept 1862',ft:'September 1862: Bismarck takes office',h:'Bismarck',p:'On the advice of his war minister, Albrecht von Roon, the king appointed Otto von Bismarck, a Junker and a diplomat, as Minister President.',w:'Bismarck was ready to govern without parliament’s consent.'},
 {lab:'30 Sept',ft:'30 September 1862: ‘blood and iron’',h:'Blood and iron',p:'Bismarck told the budget committee that Germany looked not to Prussia’s liberalism but to its power, and that the great questions of the day would be decided ‘by blood and iron’.',w:'The words gave him his name: the Iron Chancellor.'},
 {lab:'1863',ft:'From 1862: ruling without a budget',h:'Ruling without parliament',p:'Bismarck collected taxes and paid for the army without an approved budget. He censored the press and dismissed liberal officials.',w:'Only success abroad could end the quarrel, and Bismarck meant to find it.'}];
chain(sl,steps,i=>{
 const W=720,H=560;
 if(i===0)G.dia(W,H,paper(W,H)+card(20,20,250,520,'#f6f1e4')+WIL(145,450,2.6)+[0,1,2,3,4,5].map(j=>soldier(330+(j%3)*130,250+Math.floor(j/3)*230,1.5)).join(''),vb=>lbx(vb,[145,60],'William I','yr')+lbx(vb,[500,40],'a bigger army','yr'));
 else if(i===1)G.dia(W,H,paper(W,H)+card(20,20,280,520,'#f6f1e4')+WIL(160,440,2.6)+card(420,20,280,520,'#efe6d2')+[0,1,2,3,4,5].map(j=>man(480+(j%3)*80,240+Math.floor(j/3)*190,1.2,{coat:'#4a4a52',hat:'top'})).join('')+
  `<g transform="translate(360,300)"><path d="M-40,-30H40V40H-40Z" fill="#c9a36a" stroke="${INK}" stroke-width="3"/><path d="M-30,-30Q0,-60 30,-30" fill="none" stroke="${INK}" stroke-width="3"/></g>`+cross(360,300,46,8),vb=>
  lbx(vb,[160,60],'the king','yr')+lbx(vb,[560,60],'the parliament','yr')+lbx(vb,[560,500],'liberal majority','sm')+lbx(vb,[360,390],'no money for<br>the army','sm red'));
 else if(i===2)G.dia(W,H,paper(W,H)+card(20,20,680,520,'#f6f1e4')+BIS(260,470,3.0),vb=>lbx(vb,[260,60],'Otto von Bismarck','yr')+lbx(vb,[530,200],'a Junker:<br>a landed noble of Prussia')+lbx(vb,[530,330],'Realpolitik:<br>power, not principle','red'));
 else if(i===3)G.dia(W,H,paper(W,H)+BIS(150,520,2.6,{arms:'one'})+`<path d="M270,60H700V380H380L300,440L320,380H270Z" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>`,vb=>
  `<span class="lbx wr" style="left:67.4%;top:38%;width:56%;white-space:normal">‘The great questions of the day will not be decided by speeches and majority decisions, but by iron and blood.’</span>`);
 else G.dia(W,H,paper(W,H)+[['taxes collected','without a budget'],['the press','censored'],['liberal officials','dismissed']].map((r,j)=>card(20,20+j*180,680,160,'#f3dcd6')).join(''),vb=>[['taxes collected','without a budget'],['the press','censored'],['liberal officials','dismissed']].map((r,j)=>lbx(vb,[360,80+j*180],r[0],'yr')+lbx(vb,[360,120+j*180],r[1],'red')).join(''));
});
}

/* ---------- slide 11: the Danish War ---------- */
{
const sl=$('#s11'),G=stage(11);
const steps=[
 {lab:'Duchies',ft:'Schleswig and Holstein before 1864',h:'Two duchies, one duke',p:'The King of Denmark was also Duke of Schleswig and of Holstein. Holstein, German-speaking, belonged to the German Confederation; Schleswig, half Danish and half German, did not.',w:'Both Danes and Germans claimed the duchies.'},
 {lab:'1863',ft:'November 1863: Denmark’s new constitution',h:'Schleswig bound to Denmark',p:'In November 1863 the new Danish king, Christian IX, signed a constitution that bound Schleswig to Denmark. Germans saw it as a breach of the Treaty of London of 1852.',w:'German nationalists demanded war.'},
 {lab:'Aims',ft:'What Bismarck wanted',h:'Bismarck’s three aims',p:'The chapter lists Bismarck’s three aims; the third mattered most.',w:'The duchies were a means to a larger end.'},
 {lab:'1864',ft:'February to July 1864: the war',h:'The war',p:'Prussian and Austrian armies crossed into Schleswig on 1 February 1864. The Prussians stormed the Danish trenches at Dybbøl on 18 April, and Denmark, left alone by the other powers, asked for peace.',w:'Prussia’s reformed army won its first victory.'},
 {lab:'Oct 1864',ft:'October 1864: the Treaty of Vienna',h:'The Treaty of Vienna',p:'Denmark gave up Schleswig, Holstein and little Lauenburg to Austria and Prussia together.',w:'Two allies now shared one prize: a recipe for a quarrel.'}];
chain(sl,steps,i=>{
 if(i===2){const W=720,H=620,R=['add the duchies to Prussia','silence the critics of ‘blood and iron’','turn on Austria and push it out of Germany'];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*200,680,180,j===2?'#f3dcd6':'#efe6d2')).join(''),vb=>R.map((r,j)=>lbx(vb,[80,110+j*200],j+1,'big')+lbx(vb,[400,110+j*200],r)).join(''));return}
 const joint='#b9a3d0';
 const u=STATES({den:'#c3b7d3',sch:i===4?joint:i===1?'#e7a46a':'#ecc596',st:{hol:i===4?joint:MID}});
 const r=i===3?go(G.m,['rendsburg','schleswig','flensburg','dybbol']):'';
 G.map(SHV,u,stl+M.ol('gc','bline dash')+r,M.lab(SHV,[9.3,54.65],'Schleswig','tag')+M.lab(SHV,[10.0,54.05],'Holstein','tag')+M.lab(SHV,[9.3,56.0],'Denmark','tag')+M.mk('copenhagen','Copenhagen','b')+M.mk('kiel','Kiel','r')+M.mk('hamburg','Hamburg','r')+
  (i===3?M.mk('dybbol','Dybbøl','r','war'):'')+M.lab(SHV,[7.9,54.9],'North Sea','sea')+(i===4?M.lab(SHV,[11.9,54.15],'to Austria and<br>Prussia jointly','tag two'):''));
 routes(G.m,[0],[0]);
});
}

/* ---------- slide 12: Gastein, and the isolation of Austria ---------- */
{
const sl=$('#s12'),G=stage(12);
const steps=[
 {lab:'Aug 1865',ft:'August 1865: the Convention of Gastein',h:'Gastein',p:'Unable to agree, Austria and Prussia split the duchies at Gastein: Prussia would govern Schleswig, Austria Holstein.',w:'Austria’s Holstein lay far from Austria, wedged between Prussian lands.'},
 {lab:'Russia',sm:'1863',ft:'1863: a friend in Russia',h:'Russia',p:'When the Poles rose against Russia in 1863, Bismarck offered Russia help in sealing the border.',w:'Russia would not help Austria.'},
 {lab:'France',sm:'1865',ft:'October 1865: Napoleon III at Biarritz',h:'France',p:'At Biarritz in October 1865 Bismarck met Napoleon III, who let it be understood that France would stay neutral.',w:'Napoleon expected a long war that would weaken both sides and leave France the judge.'},
 {lab:'Italy',sm:'1866',ft:'April 1866: Italy joins Prussia',h:'Italy',p:'Italy agreed to attack Austria if war came within three months, in return for Venetia.',w:'Austria would have to fight on two fronts.'},
 {lab:'June 1866',ft:'June 1866: Prussia marches into Holstein',h:'The break',p:'When Austria asked the Diet to decide the duchies’ future, Prussia said this broke the agreement of Gastein, and marched into Holstein. The Diet voted to act against Prussia, and war began.',w:'Bismarck had his war, with Austria isolated.'}];
chain(sl,steps,i=>{
 if(i===0||i===4){G.map(SHV,STATES({den:'#c3b7d3',sch:PRU,st:{hol:AUS}}),stl+(i===4?go(G.m,['schleswig','rendsburg','kiel',[10.3,53.9]]):''),
   M.lab(SHV,[9.3,54.65],'Schleswig: Prussia','tag')+M.lab(SHV,[10.1,54.05],'Holstein: Austria','tag')+M.lab(SHV,[9.3,56.0],'Denmark','tag')+M.mk('kiel','Kiel','r')+M.mk('hamburg','Hamburg','r')+M.lab(SHV,[7.9,54.9],'North Sea','sea'));routes(G.m,[0],[0])}
 else{const hi=['','russia','fra','ita'][i];
  G.map(EU,STATES({})+M.rg('russia',hi==='russia'?'#8fbf7f':RUS)+M.rg('cpol',hi==='russia'?'#8fbf7f':RUS)+M.rg('fra',hi==='fra'?'#8fbf7f':FRA)+M.rg('ita',hi==='ita'?'#8fbf7f':ITA)+M.rg('pruW',PRU)+M.rg('pruE',PRU)+M.rg('pruX',PRU),stl,
   M.mk('berlin','Berlin','r')+M.mk('vienna','Vienna','r','au')+(i===1?M.mk('warsaw','Warsaw','r','war')+M.lab(EU,[28,54],'Russia: friendly','tag'):'')+(i===2?M.mk('biarritz','Biarritz','r')+M.mk('paris','Paris','l','fr')+M.lab(EU,[2.0,46.5],'France: neutral','tag'):'')+
   (i===3?M.mk('florence','Florence','r','it')+M.lab(EU,[13.5,42.3],'Italy: an ally','tag'):'')+M.lab(EU,[14.2,46.9],'Austria','tag'));}
});
}

/* ---------- slide 13: the Seven Weeks War ---------- */
{
const sl=$('#s13'),G=stage(13);
const AL='#ecd98f';
const steps=[
 {lab:'Sides',ft:'June 1866: who fought on which side',h:'Two sides',p:'Most of the larger German states, Bavaria, Saxony, Hanover, Württemberg, Baden and the two Hesses, sided with Austria. Prussia had Italy and some small northern states.',w:'On paper Austria’s side was the stronger.'},
 {lab:'June',ft:'June 1866: Prussia overruns the north',h:'The north overrun',p:'Prussian armies overran Saxony, Hanover and Hesse-Kassel within days. The Hanoverian army won a battle at Langensalza but had to surrender two days later.',w:'Railways let Prussia move its troops faster than its enemies.'},
 {lab:'3 July',ft:'3 July 1866: Sadowa',h:'Sadowa',p:'Three Prussian armies, directed by Moltke, met the Austrians at Sadowa (Königgrätz) in Bohemia and won a decisive victory. Their breech-loading needle guns fired far faster than the Austrians’ muzzle-loaders.',w:'The war was decided in a day.'},
 {lab:'Aug',ft:'August 1866: Prussia’s gains',h:'Prussia annexes the north',p:'Austria left Germany. Prussia annexed Hanover, Hesse-Kassel, Nassau, Frankfurt and Schleswig-Holstein, and so joined its two halves.',w:'Prussia now stretched without a break from the Rhine to the Niemen.'},
 {lab:'1867',ft:'1867: the North German Confederation',h:'The North German Confederation',p:'All the states north of the river Main joined the North German Confederation under the King of Prussia. The southern states stayed independent but had signed secret military alliances with Prussia.',w:'Germany was split at the Main, and the north was united.'},
 {lab:'Rule',sm:'1867',ft:'How the North German Confederation was governed',h:'Its government',p:'The King of Prussia was its president and Bismarck its chancellor. Laws needed the Bundesrat, of the states’ delegates, where Prussia had the most votes, and the Reichstag, elected by all adult men.',w:'The same system became the German Empire’s in 1871.'}];
chain(sl,steps,i=>{
 if(i===5){const W=720,H=640;
  G.dia(W,H,paper(W,H)+card(160,20,400,120,'#cdd8ee')+card(160,190,400,110,'#efe6d2')+card(20,370,320,150,'#efe6d2')+card(380,370,320,150,'#e3eedd')+arr('M360,145V180','#5b5346',5,'ahk')+arr('M300,305L220,360','#5b5346',5,'ahk')+arr('M420,305L500,360','#5b5346',5,'ahk'),vb=>
   lbx(vb,[360,62],'the President','yr')+lbx(vb,[360,100],'the King of Prussia','sm')+lbx(vb,[360,230],'the Chancellor','yr')+lbx(vb,[360,268],'Bismarck','sm')+lbx(vb,[180,420],'the Bundesrat','yr')+lbx(vb,[180,462],'delegates of the states','sm')+lbx(vb,[540,420],'the Reichstag','yr')+lbx(vb,[540,462],'elected by all men','sm')+lbx(vb,[360,580],'laws need both houses','sm mute'));return}
 let u;
 if(i<=2)u=STATES({mid:'#e8dfc8',st:{sax:AL,han:AL,bav:AL,wue:AL,bad:AL,hk:AL,hdN:AL,hdS:AL,nas:AL}})+M.rg('ita','#8fbf7f');
 else if(i===3)u=STATES({mid:'#e8dfc8',south:SOUTH})+M.rg('pru66',PRU);
 else u=STATES({south:SOUTH})+M.rg('ngc',PRU2)+M.rg('pru66',PRU);
 const r=i===1?go(G.m,[[11.0,52.3],'hanover'])+go(G.m,['magdeburg','leipzig','dresden'])+go(G.m,['cologne','kassel']):i===2?go(G.m,['dresden',[14.9,50.6],'sadowa'])+go(G.m,['breslau',[16.4,50.5],'sadowa']):'';
 G.map(GV,u,stl+(i<3?M.ol('gc'):'')+(i===4?M.ol('ngc'):'')+r,SEA(GV)+M.mk('berlin','Berlin','r')+M.mk('vienna','Vienna','r','au')+(i===1?M.mk('langensalza','Langensalza','l','war'):'')+(i===2?M.mk('sadowa','Sadowa','t','war'):'')+
  (i===0?M.lab(GV,[10.4,49.5],'Austria’s<br>allies','tag two')+M.lab(GV,[16.0,53.4],'Prussia','tag'):'')+(i>=3?M.lab(GV,[10.0,48.6],'the south<br>German states','tag two'):'')+(i===4?M.lab(GV,[9.0,50.35],'the Main','sea'):''));
 routes(G.m,[0],[0]);
});
}

/* ---------- slide 14: what 1866 changed ---------- */
{
const sl=$('#s14'),G=stage(14);
const steps=[
 {lab:'Europe',ft:'A new great power in the middle of Europe',h:'A new great power',p:'Prussia’s sudden victory shocked Europe. With its new lands and its army it was now a great power to rival France, and Austria’s long contest with it for Germany was over.',w:'The balance of 1815 had shifted.'},
 {lab:'Liberals',ft:'September 1866: the liberals make peace with Bismarck',h:'The liberals give way',p:'Bismarck asked the Prussian parliament to approve, after the event, the money he had spent without its consent. Most liberals voted yes, and many formed a new party to support him, the National Liberals.',w:'Unity first, freedom later: German liberalism never fully recovered.'},
 {lab:'Bismarck',ft:'Bismarck, the national hero',h:'From villain to hero',p:'The man who had defied parliament was now cheered as the hero of the German cause.',w:'Nationalism had passed from the liberals to the conservatives.'},
 {lab:'1867',ft:'1867: Austria becomes Austria-Hungary',h:'The Compromise',p:'Austria had also lost Venetia to Italy. Its defeat forced Emperor Franz Joseph to come to terms with the Hungarians: by the Compromise of 1867, Hungary got its own parliament and government, under the same monarch, with a shared army and foreign policy.',w:'Nationalism, crushed in 1849, won here by bargaining.'}];
chain(sl,steps,i=>{
 const W=720,H=560;
 if(i===0)G.dia(W,H,paper(W,H)+`<path d="M360,120V470" stroke="${INK}" stroke-width="8"/><path d="M200,500H520" stroke="${INK}" stroke-width="10"/><g transform="rotate(-10 360 140)"><path d="M90,140H630" stroke="${INK}" stroke-width="8"/><circle cx="150" cy="190" r="50" fill="${AUS}" stroke="${INK}" stroke-width="3"/><circle cx="570" cy="175" r="70" fill="${PRU}" stroke="${INK}" stroke-width="3"/></g>`,vb=>lbx(vb,[160,230],'Austria')+lbx(vb,[560,160],'Prussia','onbar')+lbx(vb,[360,540],'the balance tips','sm'));
 else if(i===1)G.dia(W,H,paper(W,H)+card(20,20,680,520,'#f6f1e4')+sheet(360,230,2,true)+BIS(130,500,1.8)+[0,1,2,3].map(j=>man(480+j*55,500,1.0,{coat:'#4a4a52',hat:'top',arms:'up'})).join(''),vb=>lbx(vb,[360,60],'the Indemnity Act, 1866','yr')+lbx(vb,[560,350],'yes!','grn'));
 else if(i===2)G.dia(W,H,paper(W,H)+card(20,20,680,520,'#f6f1e4')+BIS(360,470,3.0)+[0,1,2,3,4,5].map(j=>man(80+j*112+(j>2?60:-20),520,0.9,{coat:['#6b4a2e','#3b4a5c','#4a5a3a'][j%3],arms:'up'})).join('')+flag(560,60,BRG,70,46,false),vb=>lbx(vb,[360,60],'the hero of 1866','yr'));
 else G.map(vE(18.5,47.3,520,400),M.rg('cis','#e0bf55')+M.rg('trans','#d98c6a')+M.rg('ita',ITA)+M.rg('ven',ITA)+M.rg('mn',ITA)+M.rg('pru66',PRU),'',M.mk('vienna','Vienna','l','au')+M.mk('budapest','Budapest','r')+M.mk('venice','Venice','l','it')+M.lab(vE(18.5,47.3,520,400),[14.6,49.6],'Austria','tag')+M.lab(vE(18.5,47.3,520,400),[20.6,46.6],'Hungary','tag'));
});
}

/* ---------- slide 15: France, the Spanish crown and the Ems telegram ---------- */
{
const sl=$('#s15'),G=stage(15);
const WE2=vE(5.5,47.0,760,600);
const steps=[
 {lab:'France',ft:'After 1866: France alarmed',h:'France alarmed',p:'France had long kept Germany weak and divided. After Sadowa many French people felt it was France, not Austria, that had been beaten. Napoleon III looked for some gain, such as Luxembourg, but was refused.',w:'Both sides came to expect war.'},
 {lab:'Allies',ft:'Bismarck keeps France alone',h:'France isolated',p:'Russia was friendly to Prussia; Austria, treated mildly in 1866, held back; Italy wanted Rome, which French troops guarded; and Britain stayed out.',w:'France would fight alone.'},
 {lab:'July 1870',ft:'July 1870: a Hohenzollern for Spain?',h:'The Spanish crown',p:'Spain offered its vacant throne to Prince Leopold of Hohenzollern, a relative of the King of Prussia. France protested at being surrounded, and on 12 July Leopold withdrew.',w:'France had won, but wanted more.'},
 {lab:'13 July',ft:'13 July 1870: the Ems telegram',h:'The Ems telegram',p:'At Ems the French ambassador asked King William to promise that no Hohenzollern would ever stand again. The king politely refused and telegraphed an account to Bismarck, who cut it so that the king seemed to have snubbed the ambassador, and published it.',w:'‘A red flag to the Gallic bull’: the French were furious.'},
 {lab:'19 July',ft:'19 July 1870: France declares war',h:'War',p:'On 19 July 1870 France declared war on Prussia. The south German states, seeing France as the aggressor, joined the North.',w:'Bismarck had the war he wanted, on the terms he wanted.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=520;G.dia(W,H,paper(W,H)+card(20,20,330,480,'#efe6d2')+card(370,20,330,480,'#cdd8ee')+man(185,420,2.5,{coat:'#2f3e5c',hat:'kepi',mo:'#3a2a1e',beard:'#3a2a1e'})+WIL(535,420,2.5),vb=>
   lbx(vb,[185,60],'Napoleon III','yr')+lbx(vb,[535,60],'Prussia','yr')+lbx(vb,[185,460],'wants Luxembourg','red')+lbx(vb,[535,460],'says no','sm'))}
 else if(i===3){const H=600;
  const lines=(x,y,n,cut)=>Array.from({length:n},(_,j)=>`<path d="M${x},${y+j*36}H${x+260}" stroke="${cut&&cut.includes(j)?'#c8b8a0':'#5b5346'}" stroke-width="10" stroke-linecap="round"/>`+(cut&&cut.includes(j)?`<path d="M${x-6},${y+j*36}H${x+266}" stroke="${RED}" stroke-width="4"/>`:'')).join('');
  G.dia(W,H,paper(W,H)+card(20,60,330,440,'#fbf6e8')+card(370,60,330,440,'#fbf6e8')+lines(55,140,9,null)+lines(405,140,9,[1,2,3,5,6]),vb=>
   lbx(vb,[185,30],'as the king sent it','yr')+lbx(vb,[535,30],'as Bismarck published it','yr red')+lbx(vb,[360,560],'shorter and sharper: the king had<br>‘nothing more to say’ to the ambassador','sm'))}
 else{const u=M.rg('fra',FRA)+M.rg('reich',i===4?PRU2:MID)+M.rg('ngc',i>=2?PRU2:MID)+M.rg('pru66',PRU)+M.rg('spain',i===2?'#d9a07a':'#e8dcc0')+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('ita',ITA)+M.rg('russia',RUS)+M.rg('cpol',RUS)+M.rg('swi',SWI)+M.rg('bel',GREY)+M.rg('nld',GREY)+M.rg('den',DEN)+M.rg('als',FRA);
  G.map(WE2,u,stl,M.mk('paris','Paris','r','fr big')+M.mk('berlin','Berlin','r')+(i===2?M.mk('madrid','Madrid','r')+M.lab(WE2,[-3.5,41.5],'Spain','tag'):'')+(i===4?M.mk('ems','Ems','r'):'')+
   (i===1?M.lab(WE2,[17.0,50.8],'Russia:<br>friendly','tag two')+M.lab(WE2,[14.5,47.6],'Austria: neutral','tag')+M.lab(WE2,[12.5,43.0],'Italy: wants Rome','tag')+M.lab(WE2,[-1.5,52.2],'Britain: neutral','tag'):'')+
   (i===4?M.lab(WE2,[10.2,48.6],'the south joins<br>the north','tag two'):'')+M.lab(WE2,[2.5,46.5],'France','tag'))}
});
}

/* ---------- slide 16: the Franco-Prussian War ---------- */
{
const sl=$('#s16'),G=stage(16);
const FD=vE(4.6,49.0,280,230);
const steps=[
 {lab:'August',ft:'August 1870: the German armies invade',h:'Into France',p:'German armies, moved by railway, crossed into France. They won at Wörth in Alsace on 6 August and shut a French army up in Metz after the battle of Gravelotte on 18 August.',w:'France’s armies were outnumbered and outmanoeuvred.'},
 {lab:'Sedan',sm:'1–2 Sept',ft:'1 and 2 September 1870: Sedan',h:'Sedan',p:'A second French army, with Napoleon III himself, was trapped at Sedan. On 2 September the emperor surrendered with more than 100,000 men.',w:'The Second French Empire collapsed.'},
 {lab:'4 Sept',ft:'4 September 1870: a republic in Paris',h:'The Third Republic',p:'In Paris, republicans led by Léon Gambetta proclaimed a republic and a Government of National Defence. Gambetta later left the besieged city by balloon to raise new armies in the provinces.',w:'The war went on against the new republic.'},
 {lab:'Siege',sm:'1870–71',ft:'September 1870 to January 1871: the siege of Paris',h:'The siege of Paris',p:'German armies surrounded Paris from 19 September. The city held out through a hungry winter, until it surrendered on 28 January 1871. Metz had surrendered in October with another French army.',w:'France had no armies left that could win.'},
 {lab:'18 Jan',ft:'18 January 1871: the German Empire proclaimed',h:'The Hall of Mirrors',p:'In the Hall of Mirrors at Versailles, the German princes proclaimed William I of Prussia German Emperor, with Bismarck at his side.',w:'Germany was united, in the palace of the French kings.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===2){const H=520;G.dia(W,H,paper(W,H)+`<rect x="60" y="120" width="600" height="300" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/>`+[140,260,380,500,620].map(x=>`<rect x="${x-30}" y="190" width="40" height="70" fill="#9fb3c8" stroke="${INK}" stroke-width="2"/>`).join('')+`<path d="M40,120L360,40L680,120Z" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/>`+
   flag(330,10,['#2f4f93','#f6f1e4','#c8352b'],80,52)+`<g transform="translate(620,80)"><circle r="44" fill="#e2b648" stroke="${INK}" stroke-width="3"/><path d="M-20,40L0,80L20,40" fill="none" stroke="${INK}" stroke-width="3"/><rect x="-14" y="80" width="28" height="20" fill="#a8743f"/></g>`+man(360,500,1.8,{coat:'#2a2a2e',beard:'#3a2a1e',arms:'up'}),vb=>
   lbx(vb,[360,450],'the Hôtel de Ville, Paris','sm')+lbx(vb,[620,160],'a balloon','sm'))}
 else if(i===4){const H=560;
  G.dia(W,H,paper(W,H)+`<rect x="20" y="20" width="680" height="520" fill="#efe2c4"/>`+[80,200,320,440,560,680].map(x=>`<path d="M${x-40},300V90Q${x},40 ${x+40},90V300" fill="#c9d6e0" stroke="#b08a3a" stroke-width="4"/>`).join('')+`<rect x="20" y="300" width="680" height="240" fill="#d8c79c"/>`+
   `<rect x="60" y="330" width="170" height="40" fill="#b08a3a"/>`+WIL(140,330,1.4)+BIS(330,500,1.9)+[0,1,2,3,4,5,6].map(j=>soldier(420+j*42,520,1.25,{arms:'up'})).join(''),vb=>
   lbx(vb,[140,400],'William I','sm')+lbx(vb,[330,530],'Bismarck','sm')+lbx(vb,[560,330],'the princes and officers cheer','sm'))}
 else{const u=M.rg('fra',FRA)+M.rg('als',FRA)+M.rg('reich',PRU2)+M.rg('pru66',PRU)+M.rg('bel',GREY)+M.rg('lux',GREY)+M.rg('swi',SWI)+M.rg('nld',GREY);
  const r=i===0?go(G.m,['saarbrucken','metz'])+go(G.m,['karlsruhe','worth',[7.0,48.75]]):i===1?go(G.m,['metz',[5.6,49.4],'sedan']):i===3?go(G.m,['sedan',[3.8,49.3],[2.7,49.0]]):'';
  const ring=i===3?(()=>{const [x,y]=pt('paris');return `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#b3243b" stroke-width="2.4" stroke-dasharray="4 3"/>`})():'';
  G.map(FD,u,stl+r+ring,M.mk('paris','Paris','l','fr big')+M.mk('metz','Metz',i===0?'t':'l',i===0||i===3?'war':'')+(i===0?M.mk('worth','Wörth','r','war')+M.mk('gravelotte','Gravelotte','b','war'):'')+(i>=1?M.mk('sedan','Sedan','t',i===1?'war':''):'')+
   (i?M.mk('strasbourg','Strasbourg','b'):'')+M.lab(FD,[2.2,47.6],'France','tag')+M.lab(FD,[8.6,50.4],'Germany','tag'));
  routes(G.m,[0],[0])}
});
}

/* ---------- slide 17: the Paris Commune and the Treaty of Frankfurt ---------- */
{
const sl=$('#s17'),G=stage(17);
const FD=vE(5.2,48.9,260,220);
const steps=[
 {lab:'Commune',sm:'March–May',ft:'March to May 1871: the Paris Commune',h:'The Commune',p:'In March 1871 Paris rose against the new French government, which sat at Versailles, and set up its own, the Commune. In the ‘Bloody Week’ at the end of May the government’s troops retook the city street by street.',w:'Karl Marx saw it as the first workers’ government; France was left bitterly divided.'},
 {lab:'10 May',ft:'10 May 1871: the Treaty of Frankfurt',h:'Alsace-Lorraine',p:'France gave up Alsace and much of Lorraine, with Strasbourg and Metz. Belfort, which had held out through the war, stayed French.',w:'Germany gained a frontier that was easier to defend, and the iron ore and industry of the lost lands.'},
 {lab:'Indemnity',ft:'Five billion francs',h:'The indemnity',p:'France also had to pay five billion francs, with German troops occupying its north-east until the money was paid. France paid it all by 1873.',w:'The money fed a business boom in the new Germany.'},
 {lab:'Revanche',ft:'Revanche: from 1871 to 1919',h:'Revenge',p:'The French never accepted the loss of the ‘lost provinces’; in Paris the statue of Strasbourg was hung with black. The wish to win them back shaped French policy for decades.',w:'In 1919 the treaty that returned Alsace-Lorraine to France was signed in the same Hall of Mirrors.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=520;let s=paper(W,H)+`<rect x="20" y="20" width="680" height="480" fill="#d9d2c2"/>`;
  [60,200,340,480,620].forEach((x,j)=>s+=`<rect x="${x-50}" y="${120+(j%2)*20}" width="100" height="${260-(j%2)*20}" fill="#c9bfa8" stroke="${INK}" stroke-width="2"/>`);
  s+=`<path d="M200,420L520,420L480,360L240,360Z" fill="#8a7a6a" stroke="${INK}" stroke-width="3"/>`+flag(340,170,['#c8352b'],90,60)+[0,1,2,3].map(j=>man(250+j*70,420,1.1,{coat:['#3b4a5c','#6b4a2e','#4a5a3a','#7a3a2a'][j],hat:j===1?'cap':''})).join('');
  G.dia(W,H,s,vb=>lbx(vb,[360,60],'a barricade in Paris, 1871','yr')+lbx(vb,[360,470],'the red flag of the Commune','sm'))}
 else if(i===2){const H=500;let s=paper(W,H);
  for(let c=0;c<5;c++)for(let r=0;r<8;r++)s+=`<ellipse cx="${110+c*125}" cy="${400-r*26}" rx="46" ry="14" fill="#e2b648" stroke="#8a6512" stroke-width="2.5"/>`;
  G.dia(W,H,s,vb=>lbx(vb,[360,90],'5,000,000,000 francs','big')+lbx(vb,[360,460],'paid off by 1873','sm'))}
 else if(i===3){const H=700,R=[['1871','Alsace-Lorraine lost'],['1894','alliance with Russia'],['1907','the Triple Entente'],['1914','war'],['1919','Alsace-Lorraine back; the treaty signed in the Hall of Mirrors']];
  G.dia(W,H,paper(W,H)+`<path d="M120,60V650" stroke="${INK}" stroke-width="4"/>`+R.map((r,j)=>`<circle cx="120" cy="${80+j*135}" r="12" fill="${RED}"/>`+card(170,40+j*135,530,90,j===4?'#e3eedd':'#efe6d2')).join(''),vb=>
   R.map((r,j)=>lbx(vb,[70,80+j*135],r[0],'yr')+`<span class="lbx l" style="left:${f1(195/W*100)}%;top:${f1((85+j*135)/H*100)}%;white-space:normal;width:68%">${r[1]}</span>`).join(''))}
 else{G.map(FD,M.rg('fra',FRA)+M.rg('als','#c98f8f')+M.rg('reich',PRU2)+M.rg('pru66',PRU)+M.rg('bel',GREY)+M.rg('lux',GREY)+M.rg('swi',SWI),stl+M.ol('als'),
   M.mk('paris','Paris','l','fr')+M.mk('strasbourg','Strasbourg','r')+M.mk('metz','Metz','l')+M.mk('belfort','Belfort','l','fr')+M.lab(FD,[7.0,48.4],'Alsace-<br>Lorraine','tag two')+M.lab(FD,[2.6,47.6],'France','tag'))}
});
}

/* ---------- slide 18: why France lost and Prussia won ---------- */
{
const d=$('#d18'),cap=$('#cap18'),ft=$('#s18 .figt');
const R={
 army:{t:'The army',f:['smaller, and its reforms unfinished','no plan for an attack'],p:['every man served: more soldiers, ready sooner','reformed and well trained under Roon'],h:'Numbers and readiness',n:'France’s army was smaller and its reforms half done; its plans were for defence. Prussia, where every man of military age was trained, could put more soldiers in the field, and faster.',w:'Prussia had prepared for this war for years.'},
 allies:{t:'Allies',f:['fought alone','Austria and the south German states stayed away'],p:['the south German states fought beside it','Russia and Austria stayed neutral'],h:'Friends and enemies',n:'Napoleon III had hoped for help from Austria and from the south German states. Instead the southern states joined Prussia, and Bismarck had kept Russia and Austria out.',w:'France was isolated, as Bismarck intended.'},
 lead:{t:'Leadership',f:['slow to move','generals without a plan'],p:['Moltke’s general staff','railways, telegraph and steel guns'],h:'Leaders and technology',n:'Moltke’s staff planned every move; railways carried the armies to the frontier, the telegraph linked them, and Krupp’s steel guns outranged the French. His tactics aimed at swift encirclement, as at Sedan.',w:'Modern war rewarded planning and industry.'},
 blame:{t:'Who looked guilty',f:['declared war','looked the aggressor'],p:['seemed the victim','defended Germany'],h:'The aggressor',n:'Bismarck goaded France into declaring war, so that France seemed the aggressor and Prussia the defender of Germany. Europe believed a victorious France would be a danger to everyone, and Prussia to no one.',w:'No other power came to France’s aid.'}};
function show(k){
 const r=R[k],W=720,H=520;
 const vb=scene(d,W,H,paper(W,H)+card(20,20,330,480,'#efe6d2')+card(370,20,330,480,'#cdd8ee')+man(185,280,1.8,{coat:'#2f3e5c',legs:'#c8352b',hat:'kepi',mo:true})+soldier(535,280,1.8,{mo:true}));
 d.classList.add('dg');
 $('.ov',d).innerHTML=lbx(vb,[185,55],'France','yr red')+lbx(vb,[535,55],'Prussia','yr')+r.f.map((t,j)=>`<span class="lbx" style="left:${f1(185/W*100)}%;top:${f1((345+j*70)/H*100)}%;white-space:normal;width:42%">${t}</span>`).join('')+
  r.p.map((t,j)=>`<span class="lbx" style="left:${f1(535/W*100)}%;top:${f1((345+j*70)/H*100)}%;white-space:normal;width:42%">${t}</span>`).join('');
 ft.textContent='France and Prussia in 1870: '+r.t.toLowerCase();say(cap,{h:r.h,p:r.n,w:r.w});
}
opts($('#why18'),show);show('army');
}

/* ---------- slide 19: the German Empire ---------- */
{
const sl=$('#s19'),m=$('#m19'),d=$('#d19'),cap=$('#cap19'),ft=$('.figt',sl),vb=vE(13.4,51.4,520,420);
function show(v){
 m.hidden=v!=='map';d.hidden=v==='map';
 if(v==='map'){
  M.build(m,vb,M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('bel',GREY)+M.rg('nld',GREY)+M.rg('lux',GREY)+M.rg('den',DEN)+M.rg('cis',AUS)+M.rg('trans',AUS)+M.rg('cpol',RUS)+M.rg('russia',RUS)+M.rg('reich',MID)+M.rg('pru66',PRU)+M.rg('als','#c98f8f'),M.ol('reich'));
  $('.ov',m).innerHTML=SEA(vb)+M.mk('berlin','Berlin','r','big')+M.lab(vb,[18.0,53.6],'Prussia','tag')+M.lab(vb,[11.3,48.6],'Bavaria','tag')+M.lab(vb,[7.2,48.3],'Alsace-<br>Lorraine','tag two')+M.lab(vb,[16.0,48.0],'Austria-Hungary','tag');
  M.place($('.ov',m),vb);ft.textContent='The German Empire in 1871: 25 states and Alsace-Lorraine';
  say(cap,{h:'The map of the Empire',p:'Prussia, with about two-thirds of the land and people, was joined by the kings of Bavaria, Württemberg and Saxony, grand dukes, dukes, princes and three free cities. Alsace-Lorraine was ruled as an imperial territory from Berlin.',w:'One state dominated the federation.',wl:'What to notice:'});
 }else if(v==='gov'){
  const W=720,H=640,vb2=scene(d,W,H,paper(W,H)+card(160,20,400,120,'#cdd8ee')+card(160,200,400,110,'#efe6d2')+card(20,380,320,170,'#efe6d2')+card(380,380,320,170,'#e3eedd')+arr('M360,145V190','#5b5346',5,'ahk')+arr('M300,315L220,370','#5b5346',5,'ahk')+arr('M420,315L500,370','#5b5346',5,'ahk'));
  d.classList.add('dg');
  $('.ov',d).innerHTML=lbx(vb2,[360,62],'the Emperor','yr')+lbx(vb2,[360,100],'the King of Prussia','sm')+lbx(vb2,[360,240],'the Chancellor','yr')+lbx(vb2,[360,278],'appointed by the Emperor','sm')+
   lbx(vb2,[180,430],'the Bundesrat','yr')+lbx(vb2,[180,475],'delegates of the states;<br>Prussia had 17 of 58 votes','sm')+lbx(vb2,[540,430],'the Reichstag','yr')+lbx(vb2,[540,475],'elected by all men<br>aged 25 and over','sm')+lbx(vb2,[360,600],'the constitution of the North German Confederation, extended','sm mute');
  ft.textContent='How the German Empire was governed';
  say(cap,{h:'A federal empire',p:'The Emperor ran foreign policy and the army and appointed the Chancellor, who answered to him, not to the Reichstag. Laws needed both the Bundesrat and the elected Reichstag.',w:'A parliament elected by all men, but real power with the Emperor and his Chancellor.',wl:'What to notice:'});
 }else{
  const W=720,H=600,C=[['Britain','#b3312c',[22.9,18.5,13.6]],['Germany','#36363c',[8.5,13.2,14.8]],['France','#3f5fa8',[7.8,6.8,6.1]],['United States','#c9a227',[14.7,23.6,32.0]]],Y=[1880,1900,1913];
  let s=paper(W,H)+`<path d="M70,520H700" stroke="${INK}" stroke-width="3"/>`;
  Y.forEach((y,j)=>C.forEach((c,k)=>{const h=c[2][j]*13;s+=`<rect x="${90+j*210+k*44}" y="${520-h}" width="38" height="${h}" fill="${c[1]}"/>`}));
  const vb2=scene(d,W,H,s);d.classList.add('dg');
  $('.ov',d).innerHTML=Y.map((y,j)=>lbx(vb2,[178+j*210,550],y,'yr')).join('')+Y.map((y,j)=>C.map((c,k)=>lbx(vb2,[109+j*210+k*44,505-c[2][j]*13],Math.round(c[2][j]),'sm')).join('')).join('')+
   `<span class="lbx l" style="left:11%;top:7%;transform:none;white-space:normal;width:80%">${C.map(c=>`<i style="display:inline-block;width:12px;height:12px;background:${c[1]};margin:0 5px 0 12px;border-radius:2px"></i>${c[0]}`).join('')}</span>`;
  ft.textContent='Shares of world industrial output, per cent';
  say(cap,{h:'An industrial giant',p:'By Paul Bairoch’s estimates, Germany’s share of the world’s manufacturing rose from about 8 per cent in 1880 to about 15 per cent in 1913, passing Britain’s; only the United States made more.',w:'The same estimates appear on the last slide of The Industrial Revolution.',wl:'Source:'});
 }
}
opts($('#v19'),show);show('map');
}

/* ---------- slide 20: two unifications compared ---------- */
{
const d=$('#d20'),cap=$('#cap20'),ft=$('#s20 .figt');
const SAME=['many small states under different rulers','Napoleon’s rule woke national feeling','kept divided by the Congress of Vienna','held back by Austria and Metternich','liberal risings failed in 1848','led by one strong state','steered by one great minister','had to defeat Austria','finished with the war of 1870–71'];
const DIFF=[['liberal ideals, parliament and plebiscites','authority: ‘blood and iron’'],['the Pope stood in the way','no Pope to overcome'],['local states welcomed unity','the south held back'],['king and minister worked as one','the king did not always back Bismarck']];
function show(v){
 const W=720,same=v==='same',n=same?SAME.length:DIFF.length,RH=same?66:120,H=90+n*RH;
 let s=paper(W,H)+(same?'':card(20,20,330,50,'#d9ead3')+card(370,20,330,50,'#d9dde6'));
 for(let j=0;j<n;j++)s+=same?card(20,80+j*RH,680,RH-10,'#f6f1e4')+tick(660,80+j*RH+(RH-10)/2,.9):card(20,80+j*RH,330,RH-12,'#eef5ea')+card(370,80+j*RH,330,RH-12,'#eceef3');
 const vb=scene(d,W,H,s);d.classList.add('dg');
 $('.ov',d).innerHTML=same?lbx(vb,[360,40],'In both Italy and Germany','yr')+SAME.map((t,j)=>`<span class="lbx l" style="left:${f1(45/W*100)}%;top:${f1((80+j*RH+(RH-10)/2)/H*100)}%">${t}</span>`).join(''):
  lbx(vb,[185,45],'Italy','yr grn')+lbx(vb,[535,45],'Germany','yr')+DIFF.map((r,j)=>r.map((t,k)=>`<span class="lbx" style="left:${f1((185+k*350)/W*100)}%;top:${f1((80+j*RH+(RH-12)/2)/H*100)}%;white-space:normal;width:42%">${t}</span>`).join('')).join('');
 ft.textContent=same?'How the two unifications were alike':'How they differed';
 say(cap,same?{h:'Alike',p:'The chapter lists the likenesses in the text: the same divided start, the same enemies, and the same end in 1870–71.',w:'Both were the work of a strong state and a great minister, against Austria.',wl:'In short:'}:{h:'Different',p:'The chapter’s four differences are in the text: in method, in the Pope, in local feeling, and in the king’s support.',w:'Italy was made by diplomacy, votes and volunteers; Germany by Prussia’s army and Bismarck’s will.',wl:'In short:'});
}
opts($('#v20'),show);show('same');
}

/* ---------- slide 21: Cavour and Bismarck ---------- */
{
const d=$('#d21'),cap=$('#cap21'),ft=$('#s21 .figt');
const SAME=['statesmen of rare ability','used both diplomacy and war','nationalists who put the nation first','made their states great powers'];
const DIFF=[['a liberal who worked with parliament','rejected liberalism and parliament'],['won consent by plebiscites','‘blood and iron’'],['Piedmont’s freedom would draw Italy to it','Prussia’s power would bind Germany to it'],['an Italian first, a Piedmontese second','a Prussian first, a German second']];
function show(v){
 const W=720,same=v==='same',n=same?SAME.length:DIFF.length,RH=same?70:116,top=330,H=top+n*RH+20;
 let s=paper(W,H)+card(20,20,330,290,'#eef5ea')+card(370,20,330,290,'#eceef3')+man(185,280,2.0,{coat:'#3b4a5c',hat:'top',specs:true,beard:'#6b5a46'})+BIS(535,280,2.0);
 for(let j=0;j<n;j++)s+=same?card(20,top+j*RH,680,RH-10,'#f6f1e4')+tick(660,top+j*RH+(RH-10)/2,.9):card(20,top+j*RH,330,RH-12,'#eef5ea')+card(370,top+j*RH,330,RH-12,'#eceef3');
 const vb=scene(d,W,H,s);d.classList.add('dg');
 $('.ov',d).innerHTML=lbx(vb,[185,48],'Cavour','yr grn')+lbx(vb,[535,48],'Bismarck','yr')+(same?SAME.map((t,j)=>`<span class="lbx l" style="left:${f1(45/W*100)}%;top:${f1((top+j*RH+(RH-10)/2)/H*100)}%">${t}</span>`).join(''):
  DIFF.map((r,j)=>r.map((t,k)=>`<span class="lbx" style="left:${f1((185+k*350)/W*100)}%;top:${f1((top+j*RH+(RH-12)/2)/H*100)}%;white-space:normal;width:42%">${t}</span>`).join('')).join(''));
 ft.textContent=same?'How Cavour and Bismarck were alike':'How they differed';
 say(cap,same?{h:'Alike',p:'Both were nation-builders who chose their allies and their wars with care, and aimed to put their countries among the great powers.',w:'Two masters of Realpolitik.',wl:'In short:'}:{h:'Different',p:'Cavour believed in liberal, parliamentary government and sought the people’s consent; Bismarck trusted only Prussia’s power.',w:'Italy was united under Piedmont’s liberal monarchy, Germany under Prussia’s authority.',wl:'In short:'});
}
opts($('#v21'),show);show('same');
}

Story.start({slug:'the-unification-of-germany',
 names:['Introduction','End of the Empire','Against Napoleon','German Confederation','Metternich and the liberals','The Zollverein','Railways, coal and iron','1848: Frankfurt','Why Prussia?','Blood and iron','The Danish War','Gastein','The Seven Weeks War','What 1866 changed','The road to war','The Franco-Prussian War','The peace of 1871','Why Prussia won','The German Empire','Two unifications','Cavour and Bismarck','Quick recall'],
 recall:[
  ['How did Napoleon change Germany?','He swept away hundreds of small states, ended the Holy Roman Empire in 1806 and created the Confederation of the Rhine; French rule and the War of Liberation woke German nationalism.'],
  ['What was the German Confederation of 1815?','A loose union of 39 states under Austria’s presidency: a union of princes, not of people.'],
  ['What were the Carlsbad Decrees (1819)?','Metternich’s measures banning nationalist student societies, censoring the press and persecuting liberals.'],
  ['What was the Hambach Festival?','A mass meeting in 1832 calling for rights and a united Germany, under the black, red and gold flag.'],
  ['What was the Zollverein, and why did it matter?','Prussia’s customs union, from 1834: free trade among most German states, led by Prussia, with Austria shut out; a forerunner of political union.'],
  ['What did Keynes mean by ‘coal and iron’?','That Germany was built more on its industry, coal, iron and railways, than on Bismarck’s ‘blood and iron’.'],
  ['Why did the Frankfurt Parliament fail?','Austria resisted, Frederick William IV refused ‘a crown from the gutter’, the princes defended their power, and liberal ideas had shallow roots.'],
  ['Why was Prussia fitted to lead?','It led the fight against Napoleon, was strong and large, led the Zollverein, could challenge Austria, and had a strong army and state.'],
  ['What did Bismarck mean by ‘blood and iron’?','That Germany’s questions would be settled by power and war, not by speeches and majority votes (30 September 1862).'],
  ['What were Bismarck’s three wars?','Against Denmark (1864), Austria (1866) and France (1870–71).'],
  ['What was the Convention of Gastein (1865)?','The split of the duchies: Prussia ran Schleswig, Austria Holstein; for Bismarck, a way to buy time.'],
  ['What did the war of 1866 decide?','Austria was shut out of Germany; Prussia annexed Hanover, Hesse-Kassel, Nassau, Frankfurt and Schleswig-Holstein and led the North German Confederation.'],
  ['What was the Ems telegram?','The king’s report of his talk with the French ambassador, cut by Bismarck to look like a snub, which goaded France into war in July 1870.'],
  ['Where and when was the German Empire proclaimed?','In the Hall of Mirrors at Versailles, on 18 January 1871.'],
  ['What did France lose by the Treaty of Frankfurt?','Alsace and much of Lorraine, and five billion francs; French ‘revanche’ followed.'],
  ['Why did Prussia beat France?','A larger, better-prepared army, Moltke’s planning, railways and steel guns, and an isolated France that looked the aggressor.'],
  ['How did the unifications of Italy and Germany differ?','Italy’s used liberal methods, parliament and plebiscites and had to overcome the Pope; Germany’s was imposed by Prussia’s power.'],
  ['How did Cavour and Bismarck differ?','Cavour was a liberal who worked through parliament and plebiscites, an Italian first; Bismarck rejected liberalism, used ‘blood and iron’, and was a Prussian first.']]});
}
