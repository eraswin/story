/* The Unification of Italy: the pictures on each slide and what tapping them does.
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

/* ---------- views of Italy ---------- */
const IT=vE(12.5,41.9,420,460),NI=vE(10.4,45.15,240,150),CI=vE(12.4,42.6,190,200),SO=vE(12.6,40.9,300,330);
/* the states of Italy between 1815 and 1859, coloured by who ruled them */
const STATES=(o={})=>M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('sar',o.sar||SAV)+M.rg('lomb',o.lv||AUS)+M.rg('mn',o.lv||AUS)+M.rg('ven',o.lv||AUS)+
 M.rg('par',o.duc||HAB)+M.rg('mod',o.duc||HAB)+M.rg('tus',o.duc||HAB)+M.rg('luc',o.luc||BOU)+M.rg('pap',o.pap||POPE)+M.rg('nap',o.nap||BOU);
const lines15=`<path class="sline" d="${E.L.st15}"/>`;
const pale=GREY;
const SEAS=vb=>M.lab(vb,[13.2,43.9],'Adriatic','sea')+M.lab(vb,[11.6,39.5],'Tyrrhenian Sea','sea');

/* ---------- slide 1: divided Italy, and the three makers ---------- */
{
const sl=$('#s1'),cap=$('#cap1'),ft=$('.figt',sl),m=$('#m1'),d=$('#d1');
const vb=IT;
M.build(m,vb,STATES(),lines15);
$('.ov',m).innerHTML=SEAS(vb)+M.mk('rome','','l')+M.mk('naples','','b');
M.place($('.ov',m),vb);
const ST=[
 {lab:'Sardinia',x:7.75,y:44.45,h:'The Kingdom of Sardinia',p:'Piedmont, Savoy, Nice, Genoa and the island of Sardinia, ruled from Turin by the House of Savoy, the only royal family in Italy that was Italian.',w:'The one state strong enough, and Italian enough, to lead the others.',wl:'What to notice:'},
 {lab:'Lombardy–Venetia',x:11.3,y:45.75,h:'Lombardy and Venetia: Austrian',p:'The richest provinces of Italy, with Milan and Venice, ruled from Vienna. Their four great fortresses, the Quadrilateral, guarded the passes to Austria.',w:'Austria’s army sat inside Italy, ready to march on any state that rose.',wl:'What to notice:'},
 {lab:'The duchies',x:10.8,y:43.75,h:'Parma, Modena and Tuscany',p:'Small states ruled by princes of the Habsburg family, which leaned on Austria for protection. Little Lucca, ruled by a Bourbon, passed to Tuscany in 1847.',w:'Austria’s influence reached well beyond its own provinces.',wl:'What to notice:'},
 {lab:'Papal States',x:12.55,y:42.45,h:'The Papal States',p:'The Pope ruled central Italy as a king, from Rome to Bologna and Ferrara, with priests in the highest offices.',w:'A ruler who was also head of the Catholic Church could not easily be removed, or join a war against Catholic Austria.',wl:'What to notice:'},
 {lab:'Two Sicilies',x:15.7,y:40.7,h:'The Kingdom of the Two Sicilies',p:'The largest state, with Naples and Sicily, ruled by a Bourbon king. Most of its people were poor peasants on great estates, with few roads, schools or factories.',w:'The gap between the poor south and the richer north was one of the deep differences that divided Italy.',wl:'What to notice:'}];
const T=taps(m,ST.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
const W=720,H=640;
const MEN=[
 {x:120,c:'#2a2a2e',k:'mz',o:{coat:'#2a2a2e',beard:'#3a2a1e',hair:'#3a2a1e',arms:'one'},t:'the prophet',n:'Mazzini',y0:1831,y1:1849,h:'Giuseppe Mazzini, the prophet',p:'A writer and organiser from Genoa. His Young Italy, founded in 1831, preached one free, independent, republican Italy, to be won by the people. In 1849 he led the Roman Republic.',w:'He gave the movement its faith: the idea that Italy was one nation.'},
 {x:360,c:'#c8352b',k:'gb',o:{coat:'#c8352b',hat:'felt',beard:'#a0703a',sword:true},t:'the sword',n:'Garibaldi',y0:1849,y1:1867,h:'Giuseppe Garibaldi, the sword',p:'A sailor from Nice who learned guerrilla war in South America. He defended Rome in 1849, and in 1860 conquered Sicily and Naples with his volunteers, the Thousand.',w:'He gave the movement its victories, and handed his conquests to the king.'},
 {x:600,c:'#3b4a5c',k:'cv',o:{coat:'#3b4a5c',hat:'top',specs:true,beard:'#6b5a46'},t:'the brain',n:'Cavour',y0:1852,y1:1861,h:'Count Cavour, the brain',p:'Prime Minister of Piedmont from 1852 until his death in 1861. A liberal and a realist, he modernised Piedmont and won the help of France against Austria.',w:'He turned the dream into diplomacy, and kept the great powers on Italy’s side.'}];
const X=y=>110+(y-1830)*14;
const svg=paper(W,H)+MEN.map(m=>card(m.x-108,30,216,360,'#f6f1e4')+`<g data-k="${m.k}">${man(m.x,350,2.2,m.o)}</g>`).join('')+
 `<path d="M${X(1830)},572H${X(1870)}" stroke="${INK}" stroke-width="3"/>`+[1830,1840,1850,1860,1870].map(y=>`<path d="M${X(y)},564V580" stroke="${INK}" stroke-width="2.5"/>`).join('')+
 MEN.map((m,i)=>`<rect data-k="${m.k}" x="${X(m.y0)}" y="${416+i*44}" width="${X(m.y1)-X(m.y0)}" height="32" rx="16" fill="${m.c}"/>`).join('');
let dvb=null;
function showMen(){dvb=scene(d,W,H,svg);d.classList.add('dg');
 $('.ov',d).innerHTML=MEN.map(m=>lbx(dvb,[m.x,62],m.t,'yr')+lbx(dvb,[m.x,372],m.n,'sm')).join('')+MEN.map((m,i)=>lbx(dvb,[(X(m.y0)+X(m.y1))/2,432+i*44],`${m.y0}–${m.y1}`,'sm onbar')).join('')+
  [1830,1840,1850,1860,1870].map(y=>lbx(dvb,[X(y),604],y,'sm')).join('');
 taps(d,MEN.map((m,i)=>({x:m.x,y:285,n:i+1,h:m.h,p:m.p,w:m.w,k:m.k,wl:'Their part:'})),dvb,p=>{focus(d,p.k);say(cap,p)});}
let men=false;
function show(v){
 const mp=v==='map';m.hidden=!mp;d.hidden=mp;
 if(!mp&&!men){showMen();men=true}
 ft.textContent=mp?'Italy from 1815 to 1859: eight states, most ruled or protected by foreigners':'Mazzini, Garibaldi and Cavour: the prophet, the sword and the brain';
 focus(d,null);$$('.hs',d).forEach(b=>b.setAttribute('aria-pressed','false'));T.clear();
 say(cap,mp?{h:'Divided Italy',p:'Tap a state to see who ruled it.'}:{h:'The three makers of Italy',p:'Tap a person to see the part each played. The bars show the years when each mattered most.'});
}
opts($('#v1'),show);show('map');
}

/* ---------- slide 2: Napoleon in Italy ---------- */
{
const sl=$('#s2'),G=stage(2);
const KIT='#8fbf7f',KNAP='#e0a48a';
const base=(o={})=>M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',o.aus||AUS)+M.rg('ausX',AUS)+(o.f?M.rg('napF',FRA):'')+(o.k?M.rg('kIt',KIT):'')+(o.n?M.rg('kNap',KNAP):'')+(o.isl?M.rg('sard',SAV)+M.rg('sic',BOU):'');
const steps=[
 {lab:'1796',ft:'1796–97: Napoleon’s armies conquer northern Italy',h:'The French arrive',p:'In 1796 and 1797 General Bonaparte drove the Austrians out of northern Italy and set up republics on the French model. With his armies came the ideas of the French Revolution: liberty, equality and the rights of man.',w:'Italians saw that their old rulers could be overthrown.'},
 {lab:'1805',ft:'1805: a Kingdom of Italy, with Napoleon as its king',h:'The Kingdom of Italy',p:'In 1805 Napoleon crowned himself King of Italy in Milan. His kingdom held Lombardy, Venice, Modena and the Romagna, and later the Marches. Piedmont, Liguria, Parma and Tuscany were made part of France between 1802 and 1808.',w:'For the first time in centuries, a state called Italy existed, with its own flag: green, white and red.'},
 {lab:'1806',ft:'1806: the Kingdom of Naples under Napoleon’s family',h:'Naples under the Bonapartes',p:'In 1806 the French took Naples, and Napoleon made his brother Joseph its king; in 1808 Joseph went to Spain, and Napoleon’s brother-in-law Joachim Murat took his place. The Bourbon king held on in Sicily, and the King of Sardinia on his island, both protected by the British fleet.',w:'Napoleon’s family now ruled most of the peninsula.'},
 {lab:'1809',ft:'1809: Rome and the Papal States are annexed',h:'The end of the Pope’s state',p:'In 1809 Napoleon annexed Rome and the rest of the Papal States to France and ended the Pope’s rule over them. Pope Pius VII excommunicated him, and was taken away as a prisoner.',w:'Even the Pope’s state could be swept away.'},
 {lab:'Legacy',sm:'1814',ft:'What Napoleon left behind',h:'What Napoleon left',p:'When Napoleon fell in 1814, his kingdoms fell with him. But feudalism was gone, and Italians had lived under one code of law, paid the same taxes, travelled new roads and served in one army.',w:'The old barriers were down, and the idea of one Italy remained. Resentment of French rule had strengthened national feeling too.'}];
chain(sl,steps,i=>{
 if(i<4){const o=[{},{f:1,k:1,isl:0},{f:1,k:1,n:1,isl:1},{f:1,k:1,n:1,isl:1}][i];
  G.map(IT,base(o),i===0?go(G.m,['nice','genoa','milan','mantua'])+'':'',SEAS(IT)+
   (i===0?M.mk('milan','Milan','t')+M.mk('mantua','Mantua','r')+M.mk('nice','Nice','l')+M.lab(IT,[11.2,46.6],'Austria','tag'):'')+
   (i===1?M.lab(IT,[10.8,45.35],'Kingdom<br>of Italy','tag two')+M.lab(IT,[8.2,44.85],'France','tag')+M.mk('milan','Milan','l','it big')+M.lab(IT,[13.3,42.2],'Papal<br>States','tag two'):'')+
   (i===2?M.lab(IT,[15.9,40.9],'Kingdom<br>of Naples','tag two')+M.mk('naples','Naples','l','it big')+M.lab(IT,[9.1,40.2],'Sardinia','tag')+M.lab(IT,[14.2,37.5],'Sicily','tag'):'')+
   (i===3?M.mk('rome','Rome','l','fr big')+M.lab(IT,[8.2,44.85],'France','tag')+M.lab(IT,[11.2,45.55],'Kingdom of Italy','tag')+M.lab(IT,[15.9,40.9],'Kingdom<br>of Naples','tag two'):''));
  if(i===0)routes(G.m,[0],[0]);
 }else{
  const W=720,H=700;
  const R=[['feudal dues','feudalism ended'],['many local laws','one code of law'],['tolls between states','new roads, fair taxes'],['privilege by birth','equality, toleration']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,60+j*100,290,76,'#efe6d2')+card(410,60+j*100,290,76,'#e3eedd')+arr(`M322,${98+j*100}H392`,'#2e7d5b',6,'ahg')).join('')+card(20,480,680,190,'#f3dcd6','#c99a8f'),vb=>
   R.map((r,j)=>lbx(vb,[165,98+j*100],r[0])+lbx(vb,[555,98+j*100],r[1])).join('')+lbx(vb,[165,34],'Before','yr mute')+lbx(vb,[555,34],'After Napoleon','yr grn')+
   lbx(vb,[360,535],'But the rulers were foreign,<br>and taxes and conscription were heavy','red')+lbx(vb,[360,620],'so resentment of the French<br>strengthened national feeling'));
 }
});
}

/* ---------- slide 3: the Congress of Vienna ---------- */
{
const m=$('#m3'),cap=$('#cap3'),vb=IT;
M.build(m,vb,STATES(),lines15);
$('.ov',m).innerHTML=SEAS(vb)+M.mk('rome','','l')+M.mk('naples','','b');
M.place($('.ov',m),vb);
$('#s3 .figt').textContent='Italy in 1815: the old rulers restored, under Austria’s eye';
const P=[
 {lab:'Sardinia',x:7.55,y:44.35,h:'The Kingdom of Sardinia: the House of Savoy',p:'King Victor Emmanuel I returned to Turin. The Congress gave him the old Republic of Genoa as well, so that a stronger state would guard France’s border.',w:'Piedmont gained a great port. It was the only state not tied to Austria.'},
 {lab:'Lombardy–Venetia',x:11.3,y:45.75,h:'Lombardy–Venetia: Austria',p:'Austria took Lombardy and Venetia as one kingdom, ruled from Vienna. Its fortresses at Mantua, Verona, Peschiera and Legnago, the Quadrilateral, guarded the way to the Alps.',w:'Austria now sat inside Italy, with an army ready to march.'},
 {lab:'Parma, Modena',x:10.6,y:44.62,h:'Parma and Modena: Habsburg princes',p:'Parma went to Marie Louise, the Austrian emperor’s daughter and Napoleon’s wife. Modena went to Francis IV, an Austrian archduke.',w:'Members of Austria’s ruling family ruled them.'},
 {lab:'Tuscany',x:10.95,y:43.25,h:'Tuscany: a Habsburg prince',p:'Tuscany returned to Grand Duke Ferdinand III, the Austrian emperor’s brother. Little Lucca, to the north-west, went to a Bourbon princess, and passed to Tuscany in 1847.',w:'Tuscany was mildly governed, but it too leaned on Austria.'},
 {lab:'Papal States',x:12.55,y:42.35,h:'The Papal States: the Pope',p:'Pope Pius VII got back his states, from Rome to Bologna and Ferrara. Priests again held the top offices, and many of the French reforms were undone.',w:'The Pope was a king as well as head of the Church.'},
 {lab:'Two Sicilies',x:15.7,y:40.7,h:'The Two Sicilies: the Bourbons',p:'Ferdinand, the Bourbon king, returned to Naples, and in 1816 joined it with Sicily as the Kingdom of the Two Sicilies. A treaty with Austria bound him not to grant a constitution.',w:'Even the largest Italian state followed Austria’s line.'}];
taps(m,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
say(cap,{h:'Italy in 1815',p:'Tap a state to see who ruled it after the Congress of Vienna.'});
}

/* ---------- slide 4: secret societies, risings and Young Italy ---------- */
{
const sl=$('#s4'),G=stage(4);
const hiS=k=>STATES({sar:k==='sar'?SAV:pale,lv:AUS,duc:k==='duc'?HAB:pale,luc:pale,pap:k==='pap'?POPE:pale,nap:k==='nap'?BOU:pale});
const steps=[
 {lab:'1820',ft:'1820–21: a constitution in Naples, crushed by Austria',h:'Revolt in Naples',p:'In July 1820 soldiers and Carbonari in the Kingdom of the Two Sicilies rose and forced King Ferdinand to grant a constitution. In March 1821 an Austrian army marched south and restored his full power.',w:'Austria would not allow a constitution anywhere in Italy.'},
 {lab:'1821',ft:'1821: revolt in Piedmont, beaten near Novara',h:'Revolt in Piedmont',p:'In March 1821 liberal officers in Piedmont demanded a constitution and war on Austria, and King Victor Emmanuel I gave up his throne. In April Austrian troops beat the rebels near Novara.',w:'Even Italy’s own royal family could not escape Austria’s grip.'},
 {lab:'1831',ft:'1831: risings in the duchies and the Romagna',h:'The United Italian Provinces',p:'In February 1831 risings broke out in Modena, Parma and the Pope’s cities of the Romagna. At Bologna the rebels proclaimed the United Italian Provinces. Within weeks Austrian troops, called in by the new Pope, Gregory XVI, crushed them.',w:'Each state rose alone, and Austria put each down.'},
 {lab:'Young Italy',sm:'1831',ft:'1831: Mazzini founds Young Italy',h:'Young Italy',p:'In exile in Marseille in 1831, Mazzini founded Young Italy. Its members, all under forty, worked for one, free, independent, republican Italy, made by the people themselves through education and insurrection.',w:'The goal was no longer just a constitution in each state, but one nation.'},
 {lab:'1834',ft:'1833–34: failed risings, and Garibaldi’s flight',h:'Failure, and exile',p:'Mazzini’s plans for risings in Piedmont and Savoy in 1833 and 1834 failed. Garibaldi, then a young sailor in the navy of Piedmont, was sentenced to death and escaped, and later sailed for South America.',w:'Italy’s future sword spent the next years fighting in the wars of Brazil and Uruguay.'}];
chain(sl,steps,i=>{
 if(i===3){
  const W=720,H=640,WD=[['one','a single Italy, not a league of states'],['free','no despots: rights for all'],['independent','no Austrian or French rule'],['republican','no kings at all']];
  G.dia(W,H,paper(W,H)+card(20,30,220,500,'#f6f1e4')+man(130,470,2.4,{coat:'#2a2a2e',beard:'#3a2a1e',hair:'#3a2a1e',arms:'one'})+
   WD.map((w,j)=>card(260,30+j*125,440,105,j===3?'#f3dcd6':'#e3eedd')).join(''),vb=>
   lbx(vb,[130,62],'Mazzini','yr')+WD.map((w,j)=>lbx(vb,[480,66+j*125],w[0],'yr')+lbx(vb,[480,106+j*125],w[1],'sm')).join('')+
   lbx(vb,[360,585],'made by the people themselves,<br>through education and insurrection'));
 }else{
  const k=['nap','sar','duc','',''][i];
  const lab=i===0?M.mk('naples','Naples','b','big'):i===1?M.mk('turin','Turin','l','big')+M.mk('novara','Novara','t','war'):i===2?M.mk('modena','Modena','b')+M.mk('parma','Parma','t')+M.mk('bologna','Bologna','r','big'):M.mk('genoa','Genoa','b','big')+M.off(IT,[8.3,42.95],'to South America');
  const rts=i===0?go(G.m,[[13.4,46.4],[12.3,44.9],[13.5,43.0],[13.9,41.6],'naples']):i===1?go(G.m,['milan','novara']):i===2?go(G.m,['verona','ferrara','bologna']):i===4?go(G.m,['genoa',[8.3,43.6],[7.9,43.25]]):'';
  const u=i===2?STATES({sar:pale,lv:AUS,duc:HAB,luc:pale,pap:pale,nap:pale})+M.rg('rom',POPE):hiS(k);
  G.map(i===2||i===1?NI.map((v,j)=>j<2?v-[20,20][j]:v+[0,0,40,40][j]):IT,u,lines15+rts,(i===2||i===1?'':SEAS(IT))+lab+(i<3?M.lab(i===0?IT:[NI[0]-20,NI[1]-20,NI[2]+40,NI[3]+40],[11.6,46.4],'Austrian army','tag'):''));
  routes(G.m,[0],[0]);
 }
});
}

/* ---------- slide 5: 1846 to 1849 ---------- */
{
const sl=$('#s5'),G=stage(5);
const NV=[NI[0]-10,NI[1]-10,NI[2]+20,NI[3]+20];
const steps=[
 {lab:'1846',ft:'1846: Pius IX, a reforming pope',h:'A liberal pope?',p:'Pius IX, elected in June 1846, freed political prisoners, eased the censorship of the press and brought laymen into his government. Many Italians hoped that a liberal pope might lead a league of Italian states.',w:'Reform in Rome encouraged demands for reform everywhere.'},
 {lab:'Early 1848',ft:'January to March 1848: risings and constitutions',h:'The year of revolutions',p:'Palermo rose in January 1848. By March the rulers of Naples, Tuscany, Piedmont and the Papal States had all granted constitutions. When revolution reached Vienna, Milan drove out the Austrian army in five days of street fighting, and Venice declared itself a republic.',w:'For a moment Austria seemed to be losing its grip on Italy.'},
 {lab:'March 1848',ft:'March 1848: Piedmont goes to war with Austria',h:'Charles Albert’s war',p:'On 23 March 1848 Charles Albert declared war on Austria and marched into Lombardy, joined by troops and volunteers from other states. The Austrian army fell back to the fortresses of the Quadrilateral.',w:'The king of Piedmont put himself at the head of the national cause.'},
 {lab:'July 1848',ft:'July 1848: defeat at Custoza',h:'Custoza',p:'Marshal Radetzky’s Austrian army beat the Piedmontese at Custoza on 24 and 25 July 1848 and retook Milan. Piedmont signed an armistice.',w:'The Italians could not drive Austria out alone.'},
 {lab:'March 1849',ft:'March 1849: Novara, and a new king',h:'Novara',p:'Charles Albert renewed the war in March 1849 and was crushed at Novara on 23 March. That night he gave up his throne to his son, Victor Emmanuel II, and went into exile.',w:'The young king made peace with Austria, but kept his father’s constitution.'},
 {lab:'1849',sm:'Statuto',ft:'After 1849: only Piedmont keeps its constitution',h:'Piedmont keeps the Statuto',p:'One by one the other rulers took back the constitutions of 1848. Only Piedmont kept the Statuto that Charles Albert had granted in March 1848, with an elected parliament.',w:'Piedmont became the hope of Italian liberals, and thousands of exiles from other states found refuge there.'}];
chain(sl,steps,i=>{
 if(i===0){
  const W=720,H=560,R=[['political prisoners freed','amnesty, July 1846'],['the press made freer','censorship eased, 1847'],['laymen in the government','a council of state, 1847']];
  G.dia(W,H,paper(W,H)+card(20,30,220,500,'#f6f1e4')+man(130,470,2.4,{coat:'#f4efe4',robe:true,hat:'zuc'})+R.map((r,j)=>card(260,30+j*170,440,150,'#e3eedd')).join(''),vb=>
   lbx(vb,[130,62],'Pius IX','yr')+R.map((r,j)=>lbx(vb,[480,88+j*170],r[0])+lbx(vb,[480,130+j*170],r[1],'sm mute')).join(''));
 }else if(i===5){
  const W=720,H=560,S=[['Piedmont',1],['Naples',0],['Tuscany',0],['Papal States',0]];
  G.dia(W,H,paper(W,H)+S.map((s,j)=>card(20+(j%2)*360,20+Math.floor(j/2)*230,320,210,j?'#efe6d2':'#e3eedd')+sheet(110+(j%2)*360,125+Math.floor(j/2)*230,1.2,!!s[1])+(s[1]?'':cross(110+(j%2)*360,125+Math.floor(j/2)*230,44,9))).join(''),vb=>
   S.map((s,j)=>lbx(vb,[260+(j%2)*360,95+Math.floor(j/2)*230],s[0],'yr')+lbx(vb,[260+(j%2)*360,145+Math.floor(j/2)*230],s[1]?'kept its<br>constitution':'took it back',s[1]?'sm grn':'sm red')).join('')+lbx(vb,[360,505],'After 1849 the Statuto of 1848 was<br>the only constitution left in Italy','sm'));
 }else if(i===1){
  G.map(IT,STATES(),lines15,SEAS(IT)+M.mk('palermo','Palermo, Jan','b','war')+M.mk('naples','Naples','b')+M.mk('florence','Florence','l')+M.mk('turin','Turin','l')+M.mk('rome','Rome','l')+M.mk('milan','Milan, March','t','war')+M.mk('venice','Venice','r','war'));
 }else{
  const r=i===2?go(G.m,['turin','milan',[10.4,45.35]]):i===3?go(G.m,['verona','custoza']):go(G.m,[[9.6,45.25],'novara'],'');
  G.map(NV,STATES(),lines15+r,M.mk('turin','Turin','l')+M.mk('milan','Milan',i===4?'r':'t')+M.mk('verona','Verona','r','au')+M.mk('mantua','Mantua','b','au')+M.mk('peschiera','','r','au')+M.mk('legnago','','r','au')+
   (i===3?M.mk('custoza','Custoza','l','war'):'')+(i===4?M.mk('novara','Novara','l','war'):'')+M.lab(NV,[8.0,44.55],'Piedmont','tag')+M.lab(NV,[11.5,45.95],'Austria','tag'));
  routes(G.m,[0],[0]);
 }
});
}

/* ---------- slide 6: the Roman Republic, and what 1848 taught ---------- */
{
const sl=$('#s6'),G=stage(6);
const CV2=vE(12.6,42.6,220,240);
const steps=[
 {lab:'Nov 1848',ft:'November 1848: the Pope flees to Gaeta',h:'The Pope turns away',p:'In April 1848 Pius IX refused to make war on Catholic Austria. In November his chief minister, Pellegrino Rossi, was murdered, and the Pope fled in disguise to Gaeta, in the Kingdom of Naples.',w:'The Pope turned against the national movement for good.'},
 {lab:'Feb 1849',ft:'February 1849: the Roman Republic',h:'The Roman Republic',p:'An elected assembly declared the Roman Republic on 9 February 1849 and ended the Pope’s rule. From March, Mazzini led it as one of three triumvirs.',w:'For a few months Mazzini’s dream of a people’s republic was real.'},
 {lab:'April 1849',ft:'April 1849: a French army lands',h:'France sends an army',p:'Louis Napoleon, President of France, sent an army that landed at Civitavecchia in April 1849. Garibaldi beat back its first attack on Rome on 30 April.',w:'A Catholic France now stood guard over the Pope’s cause.'},
 {lab:'July 1849',ft:'June and July 1849: Rome falls, and Garibaldi retreats',h:'Rome falls',p:'After a month’s siege the French broke through the walls, and they entered Rome on 3 July 1849. Garibaldi led about 4,000 men out of the city, but his little army melted away on the march north, and his wife Anita died during the retreat.',w:'Pius IX returned in 1850, guarded by a French garrison that stayed until 1870.'},
 {lab:'Aug 1849',ft:'August 1849: Venice surrenders last',h:'Venice holds out longest',p:'The Republic of San Marco in Venice, besieged by Austria and struck by cholera, was the last to surrender, in August 1849.',w:'By the end of 1849 the old order was back everywhere except in Piedmont.'},
 {lab:'Lessons',ft:'What 1848 taught the Italians',h:'The lessons of 1848',p:'The risings failed, but the chapter draws six lessons from them, set out in the list in the text.',w:'Italy needed Piedmont’s king, a modern army and a great-power ally: the road Cavour would take.'}];
chain(sl,steps,i=>{
 if(i===1){
  const W=720,H=560;
  G.dia(W,H,paper(W,H)+card(20,20,680,520,'#f6f1e4')+flag(560,80,TRI,100,66)+[160,330,500].map((x,j)=>man(x,450,2.2,j===1?{coat:'#2a2a2e',beard:'#3a2a1e',hair:'#3a2a1e',k:'mz'}:{coat:'#4a4a52',mo:true})).join(''),vb=>
   lbx(vb,[300,70],'The Roman Republic, 1849','yr')+lbx(vb,[330,488],'Mazzini')+lbx(vb,[160,488],'Armellini','sm')+lbx(vb,[500,488],'Saffi','sm')+lbx(vb,[330,140],'the three triumvirs','sm mute'));
 }else if(i===5){
  const W=720,H=780,LS=['a king to lead:<br>Piedmont','one people,<br>not many states','hatred of<br>foreign rule grows','the Pope cannot<br>lead Italy','risings alone<br>will fail','Italy needs<br>a strong ally'];
  G.dia(W,H,paper(W,H)+LS.map((l,j)=>card(20+(j%2)*350,20+Math.floor(j/2)*250,330,230,j===5?'#f3dcd6':'#efe6d2')).join(''),vb=>LS.map((l,j)=>lbx(vb,[185+(j%2)*350,80+Math.floor(j/2)*250],j+1,'big')+lbx(vb,[185+(j%2)*350,165+Math.floor(j/2)*250],l)).join(''));
 }else{
  const r=i===0?go(G.m,['rome',[13.0,41.6],'gaeta']):i===2?go(G.m,['civitavecchia','rome']):i===3?go(G.m,['rome',[12.9,42.6],[12.4,43.3],'sanmarino'])+'':'';
  const vb=i===4?vE(12.0,44.6,200,170):CV2;
  G.map(vb,STATES({pap:i===1||i===2||i===3?'#e7b7a6':POPE}),lines15+r,M.mk('rome','Rome','r','big')+M.mk('gaeta','Gaeta','r')+(i===2?M.mk('civitavecchia','Civitavecchia','l','fr'):'')+(i===3?M.mk('sanmarino','San Marino','r'):'')+(i===4?M.mk('venice','Venice','r','war')+M.mk('ravenna','Ravenna','r'):'')+
   (i<4?M.lab(vb,[11.2,41.5],'Tyrrhenian Sea','sea'):M.lab(vb,[13.4,44.05],'Adriatic','sea')));
  routes(G.m,[0],[0]);
 }
});
}

/* ---------- slide 7: Cavour's Piedmont ---------- */
{
const m=$('#m7'),cap=$('#cap7'),vb=vE(8.3,44.85,180,140);
const rail=`<path class="rail" d="${route(M.P('turin',[8.21,44.9],'alessandria',[8.79,44.76],'genoa'))}"/>`;
M.build(m,vb,STATES({lv:AUS,duc:pale,pap:pale,nap:pale,luc:pale}),lines15+rail);
$('.ov',m).innerHTML=M.mk('turin','','b','big')+M.mk('genoa','','r')+M.mk('alessandria','','r')+M.lab(vb,[8.6,43.75],'Ligurian Sea','sea')+M.lab(vb,[10.4,45.55],'Austria','tag');
M.place($('.ov',m),vb);
$('#s7 .figt').textContent='Piedmont in the 1850s: a modern state for others to follow';
const P=[
 {lab:'Turin',x:7.55,y:45.3,h:'Turin: a working parliament',p:'Under the Statuto of 1848 Piedmont had an elected parliament, and Cavour governed with a majority in it, like a British prime minister. Its laws of 1850 and 1855 abolished the Church’s own courts and closed many monasteries.',w:'Piedmont showed Italians that a king could rule with a constitution, and the Church could be made to obey the law.'},
 {lab:'Railway',x:8.1,y:44.72,h:'Railways',p:'The line from Turin to Genoa was finished in 1853, and more lines followed, built with state money and foreign loans.',w:'Railways bound the kingdom together and carried its trade to the sea.'},
 {lab:'Farms',x:8.5,y:45.55,h:'Better farming',p:'Cavour had farmed his family’s estate at Leri, near Vercelli, with new machines and fertilisers. As minister he encouraged the same modern methods; rice and silk were Piedmont’s riches.',w:'Economic progress, Cavour believed, had to come before political change.'},
 {lab:'Genoa',x:8.95,y:44.28,h:'Genoa, trade and steamships',p:'Genoa was Piedmont’s great port. Treaties of 1850 and 1851 cut tariffs on trade with France, Britain and Belgium, and new steamship lines sailed from Genoa.',w:'Free trade made Piedmont richer and won it friends abroad.'},
 {lab:'Army',x:9.15,y:44.85,h:'The army',p:'General Alfonso La Marmora rebuilt the army after the defeats of 1848 and 1849, and the fortress of Alessandria was strengthened against Austria.',w:'Piedmont would need an army fit to fight beside a great power.'}];
taps(m,P.map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}}),vb,p=>say(cap,p));
say(cap,{h:'A model state',p:'Tap the places on the map to see how Cavour modernised Piedmont.'});
}

/* ---------- slide 8: the Crimean War ---------- */
{
const sl=$('#s8'),G=stage(8);
const EU=vE(17,46.5,1080,620),CR=vE(33.62,44.6,60,44);
const steps=[
 {lab:'1855',ft:'January 1855: Piedmont joins Britain and France against Russia',h:'Into the Crimean War',p:'In January 1855 Piedmont joined Britain and France in their war against Russia. About 15,000 Piedmontese soldiers under General La Marmora sailed from Genoa to the Crimea.',w:'Piedmont had no quarrel with Russia: Cavour wanted the friendship of the two Western powers.'},
 {lab:'Aug 1855',ft:'16 August 1855: the battle of the Chernaya',h:'The Chernaya',p:'On 16 August 1855 the Piedmontese helped the French beat back a Russian attack at the river Chernaya, near Sevastopol. The city fell to the allies in September.',w:'Piedmont’s army had earned respect, and a place at the peace talks.'},
 {lab:'1856',ft:'1856: Cavour at the Congress of Paris',h:'The Congress of Paris',p:'At the peace congress in Paris in 1856, Cavour sat with the great powers. He raised the Italian question: Austria’s rule, and the bad government of the Pope and of the King of Naples, he said, endangered the peace.',w:'Italy’s troubles became a question for all Europe, and Napoleon III and Britain listened.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(EU,M.rg('fra',FRA)+M.rg('sar',SAV)+M.rg('russia',RUS),go(G.m,['genoa',[10.2,41.4],[13.2,39.0],[15.6,38.0],[19.0,37.2],[23.0,36.4],[25.6,38.6],[26.4,40.2],'constantinople',[30.8,42.6],'sevastopol']),
   M.mk('genoa','Genoa','l','it')+M.mk('paris','Paris','r','fr')+M.mk('london','London','r')+M.mk('constantinople','Constantinople','b')+M.mk('sevastopol','Sevastopol','l','war')+
   M.lab(EU,[36,52],'Russia','tag')+M.lab(EU,[2.5,46.7],'France','tag')+M.lab(EU,[33,43.2],'Black Sea','sea')+M.lab(EU,[17,35.8],'Mediterranean','sea'));routes(G.m,[0],[0])}
 else if(i===1){G.map(CR,M.rg('russia',RUS),'',M.mk('sevastopol','Sevastopol','t')+M.mk([33.72,44.53],'Chernaya','r','war')+M.mk([33.59,44.50],'Balaklava','b')+M.lab(CR,[33.9,44.85],'Crimea','tag')+M.lab(CR,[33.3,44.4],'Black Sea','sea'))}
 else{const W=720,H=600,PW=[['Britain','#c98f8f'],['France',FRA],['Austria',AUS],['Russia',RUS],['Prussia','#a9b4c8'],['Ottomans','#d9b38a'],['Piedmont',SAV]];
  G.dia(W,H,paper(W,H)+`<ellipse cx="360" cy="250" rx="300" ry="150" fill="#b9935c" stroke="${INK}" stroke-width="3"/><ellipse cx="360" cy="250" rx="270" ry="122" fill="#2f6b3a" opacity=".85"/>`+
   PW.map((p,j)=>{const a=Math.PI*(0.5+j*2/PW.length),x=360+Math.cos(a)*290,y=250+Math.sin(a)*180;return `<circle cx="${x}" cy="${y}" r="38" fill="${p[1]}" stroke="${INK}" stroke-width="2.5"${j===6?` data-k="cv"`:''}/>`}).join('')+
   card(60,470,600,110,'#f6f1e4')+sheet(360,250,1.1),vb=>PW.map((p,j)=>{const a=Math.PI*(0.5+j*2/PW.length),x=360+Math.cos(a)*290,y=250+Math.sin(a)*180;return lbx(vb,[x,y],p[0],'sm')}).join('')+
   lbx(vb,[360,525],'Cavour: Austria is the danger to peace in Italy','red'));}
});
}

/* ---------- slide 9: Orsini and Plombières ---------- */
{
const sl=$('#s9'),G=stage(9);
const PL=vE(8.4,45.6,280,250);
const steps=[
 {lab:'Jan 1858',ft:'14 January 1858: bombs outside the Paris opera',h:'Orsini’s attack',p:'Felice Orsini, an Italian revolutionary, threw bombs at the carriage of Napoleon III as he arrived at the Paris opera. The emperor was unhurt, but many bystanders were killed or wounded.',w:'From prison Orsini wrote to the emperor, begging him to free Italy. Cavour presented the attack as the despair of an oppressed people.'},
 {lab:'July 1858',ft:'July 1858: the secret deal at Plombières',h:'The Compact of Plombières',p:'Cavour met Napoleon III secretly at the spa of Plombières in July 1858. France would help Piedmont if Austria attacked it. Piedmont would gain Lombardy and Venetia, and France would get Nice and Savoy.',w:'Cavour had his great ally; now Austria had to be made to start the war.'},
 {lab:'Reasons',ft:'Why Napoleon III agreed',h:'Napoleon III’s reasons',p:'The chapter gives four reasons of the emperor’s own, and Orsini’s attack made a fifth.',w:'Napoleon wanted French influence in Italy, not a united Italy.'},
 {lab:'Jan 1859',ft:'January 1859: a treaty and a royal marriage',h:'Bound together',p:'The deal was confirmed by a secret treaty in January 1859, and Victor Emmanuel’s daughter, Clotilde, married the emperor’s cousin, Prince Napoléon.',w:'Piedmont and France were now bound together.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=520;
  G.dia(W,H,paper(W,H)+`<rect x="40" y="40" width="640" height="300" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/>`+[120,240,360,480,600].map(x=>`<path d="M${x-30},340V140Q${x},100 ${x+30},140V340" fill="#cfc5ac" stroke="${INK}" stroke-width="2.5"/>`).join('')+
   `<rect x="20" y="340" width="680" height="16" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><g transform="translate(330,430)"><rect x="-90" y="-40" width="180" height="60" rx="10" fill="#2a2620"/><circle cx="-55" cy="25" r="22" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/><circle cx="55" cy="25" r="22" fill="#5b4a3a" stroke="${INK}" stroke-width="3"/></g>`+
   [[240,400],[430,380],[300,470]].map(([x,y])=>`<g transform="translate(${x},${y})"><path d="M0,-40L10,-12 38,-18 16,2 30,28 4,14 -14,36 -12,8 -40,4 -14,-10Z" fill="#e2b648" stroke="#b3243b" stroke-width="3"/></g>`).join(''),vb=>
   lbx(vb,[360,80],'The Paris opera','yr')+lbx(vb,[330,505],'the emperor’s carriage','sm'));
 }else if(i===1){
  G.map(PL,M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('sar',SAV)+M.rg('lomb',SAV2)+M.rg('mn',SAV2)+M.rg('ven',SAV2)+M.rg('sav','#5f7fc0')+M.rg('par',pale)+M.rg('mod',pale)+M.rg('tus',pale)+M.rg('pap',pale)+M.rg('luc',pale),lines15,
   M.mk('plombieres','Plombières','r','fr big')+M.mk('turin','Turin','b')+M.lab(PL,[6.3,45.45],'Savoy','tag')+M.lab(PL,[7.0,44.1],'Nice','tag')+
   M.lab(PL,[10.9,45.75],'Lombardy–Venetia<br>to Piedmont','tag two')+M.lab(PL,[4.6,47.0],'France','tag'));
 }else if(i===2){const H=760,R=[['1','undo the humiliation of 1815'],['2','glory for France, and Austria humbled'],['3','the name of a liberal who helps nations'],['4','his own youth in Italy: a Carbonaro in 1831'],['5','Orsini’s bombs: help Italy, or face its anger']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*146,680,126,j===4?'#f3dcd6':'#efe6d2')).join(''),vb=>R.map((r,j)=>lbx(vb,[80,83+j*146],r[0],'big')+lbx(vb,[390,83+j*146],r[1])).join(''));
 }else{const H=520;
  G.dia(W,H,paper(W,H)+card(20,20,680,480,'#f6f1e4')+man(200,420,2.2,{coat:'#f2e6f0',robe:true,hair:'#5b3a26',k:'cl'})+man(520,420,2.2,{coat:'#2f3e5c',mo:'#3a2a1e',sash:'#b3243b'})+sheet(360,250,1.2,true),vb=>
   lbx(vb,[200,455],'Princess Clotilde','sm')+lbx(vb,[520,455],'Prince Napoléon','sm')+lbx(vb,[360,70],'France and Piedmont, 1859','yr')+lbx(vb,[360,350],'a secret treaty','sm mute'));
 }
});
}

/* ---------- slide 10: the war of 1859 ---------- */
{
const sl=$('#s10'),G=stage(10);
const NV=vE(9.4,45.2,240,150),WV=vE(7.8,44.9,250,190);
const steps=[
 {lab:'April',ft:'April 1859: Austria’s ultimatum, and invasion',h:'Austria makes the first move',p:'Piedmont called up volunteers and moved troops to the border. On 23 April Austria demanded that Piedmont disarm; Cavour refused, and on 29 April the Austrian army crossed the river Ticino into Piedmont.',w:'Austria looked the aggressor, so France came to Piedmont’s aid.'},
 {lab:'May',ft:'May 1859: the French arrive',h:'The French arrive',p:'French armies arrived by sea at Genoa and over the Alps by the Mont Cenis pass, with Napoleon III himself in command. Garibaldi’s volunteers, the Hunters of the Alps, fought in the hills by the lakes.',w:'For the first time, a great army fought for Italy against Austria.'},
 {lab:'4 June',ft:'4 June 1859: Magenta',h:'Magenta',p:'The French beat the Austrians at Magenta, west of Milan. Four days later Napoleon III and Victor Emmanuel rode into Milan.',w:'Lombardy was freed.'},
 {lab:'24 June',ft:'24 June 1859: Solferino and San Martino',h:'Solferino',p:'At Solferino and San Martino, south of Lake Garda, French and Piedmontese armies beat the Austrians in one of the bloodiest battles of the century. The sight of the wounded moved a Swiss visitor, Henri Dunant, to found the Red Cross.',w:'Austria fell back to its fortresses, but France had lost many men.'},
 {lab:'11 July',ft:'11 July 1859: peace at Villafranca',h:'Villafranca',p:'Without telling Cavour, Napoleon III met Emperor Franz Joseph at Villafranca, near Verona, and agreed an armistice.',w:'The war stopped halfway, with Venetia still Austrian.'}];
chain(sl,steps,i=>{
 const st=STATES({duc:pale,pap:pale,nap:pale,luc:pale})+(i>=2?M.rg('lomb',SAV2):'');
 if(i===1){G.map(WV,st,lines15+go(G.m,[[5.5,45.6],[6.9,45.2],'turin'])+go(G.m,['marseille',[7.0,43.4],'genoa']),M.mk('turin','Turin','r')+M.mk('genoa','Genoa','b')+M.mk('marseille','Marseille','b','fr')+M.mk([6.93,45.25],'Mont Cenis','t')+M.lab(WV,[5.2,46.2],'France','tag')+M.lab(WV,[8.2,43.6],'Ligurian Sea','sea'))}
 else{const r=i===0?go(G.m,[[9.6,45.4],[8.9,45.35],[8.5,45.25]]):i===2?go(G.m,['novara','magenta','milan']):i===3?go(G.m,['milan','brescia',[10.5,45.4]]):'';
  G.map(NV,st,lines15+r,M.mk('milan','Milan','t')+M.mk('turin','Turin','l')+M.mk('verona','Verona','r','au')+M.mk('mantua','Mantua','b','au')+
   (i===0?M.lab(NV,[10.6,45.95],'Austrian army','tag'):'')+(i===2?M.mk('magenta','Magenta','b','war'):'')+(i===3?M.mk('solferino','Solferino','t','war'):'')+(i===4?M.mk('villafranca','Villafranca','l','big'):'')+
   M.lab(NV,[7.9,45.55],'Piedmont','tag'))}
 routes(G.m,[0],[0]);
});
}

/* ---------- slide 11: Villafranca and the central states ---------- */
{
const sl=$('#s11'),G=stage(11);
const NC=vE(10.2,44.6,250,230);
const steps=[
 {lab:'July 1859',ft:'The terms of Villafranca',h:'What was agreed',p:'Lombardy, without the fortresses of Mantua and Peschiera, was to go to Piedmont. Venetia stayed Austrian, and the rulers driven out of Tuscany, Parma, Modena and the Romagna were to return.',w:'Cavour felt betrayed.'},
 {lab:'Why?',ft:'Why Napoleon III made peace',h:'Napoleon III’s volte-face',p:'The chapter gives the emperor’s reasons, set out in the text: the last mattered most.',w:'He wanted an independent but divided Italy under French influence, not a united Italy under Piedmont.'},
 {lab:'Cavour',ft:'Cavour resigns; the king accepts',h:'Cavour and the king',p:'Cavour urged the king to fight on alone. When Victor Emmanuel accepted the peace, Cavour resigned in fury; he returned as Prime Minister in January 1860.',w:'The king’s caution kept what had been won.'},
 {lab:'1859',sm:'autumn',ft:'Summer 1859 to 1860: the central states refuse their rulers',h:'The people decide',p:'The people of Tuscany, Parma, Modena and the Romagna would not take back their rulers. Their new assemblies voted to join Piedmont, and Britain declared that Italians should settle their own affairs.',w:'The people, not the diplomats, were now deciding.'},
 {lab:'March 1860',ft:'March and April 1860: plebiscites, and Nice and Savoy to France',h:'Plebiscites, and a price',p:'Plebiscites in March 1860 voted by huge majorities for union with Piedmont. In return for France’s consent, Piedmont gave Nice and Savoy to France, and plebiscites there approved the change in April.',w:'Northern Italy, except Venetia, was united, but Garibaldi’s birthplace was now French.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===1){const H=650,R=[['heavy French losses','France would not die for Piedmont'],['Prussia might join Austria','a war on the Rhine'],['French Catholics','fear for the Pope’s lands'],['a united Italy','a strong neighbour, not a French client']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*156,680,136,j===3?'#f3dcd6':'#efe6d2')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,72+j*156],r[0],'yr')+lbx(vb,[360,112+j*156],r[1],'sm')).join(''));
 }else if(i===2){const H=500;
  G.dia(W,H,paper(W,H)+card(20,20,330,460,'#f6f1e4')+card(370,20,330,460,'#f6f1e4')+man(185,400,2.3,{coat:'#3b4a5c',hat:'top',specs:true,beard:'#6b5a46',arms:'up'})+man(535,400,2.3,{coat:'#2f3e5c',mo:'#3a2a1e',beard:'#3a2a1e',sash:'#2f6b9a'}),vb=>
   lbx(vb,[185,60],'Cavour','yr')+lbx(vb,[535,60],'Victor Emmanuel II','yr')+lbx(vb,[185,440],'fight on alone!','red')+lbx(vb,[535,440],'take what we can get','grn'));
 }else{
  const after=i===4,mid=i>=3;
  const u=M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('sar',SAV)+M.rg('lomb',SAV)+M.rg('mn',AUS)+M.rg('ven',AUS)+M.rg('par',after?SAV:mid?SAV2:HAB)+M.rg('mod',after?SAV:mid?SAV2:HAB)+M.rg('tus',after?SAV:mid?SAV2:HAB)+M.rg('luc',after?SAV:mid?SAV2:HAB)+
   M.rg('rom',after?SAV:mid?SAV2:POPE)+M.rg('marum',POPE)+M.rg('lazio',POPE)+M.rg('nap',BOU)+(after?M.rg('sav','#5f7fc0'):'');
  G.map(NC,u,lines15,M.mk('turin','Turin','l')+M.mk('milan','Milan','t')+(i===3?M.mk('bologna','Bologna','r'):'')+
   (i===0?M.lab(NC,[11.6,45.75],'Venetia stays<br>Austrian','tag two')+M.lab(NC,[11.3,43.6],'rulers to<br>return','tag two'):'')+(mid&&!after?M.lab(NC,[11.0,43.25],'assemblies vote<br>to join','tag two'):'')+
   (after?M.mk('nice','Nice','r','fr')+M.mk('chambery','Chambéry','r','fr')+M.lab(NC,[11.2,43.55],'joined<br>in 1860','tag two')+M.lab(NC,[12.0,45.8],'Venetia','tag'):''));
 }
});
}

/* ---------- slide 12: the Thousand ---------- */
{
const sl=$('#s12'),G=stage(12);
const R=[['quarto',[9.6,43.2],[11.1,42.45],[11.4,40.6],[12.0,38.6],'marsala'],['marsala','salemi','calatafimi'],['calatafimi',[13.1,38.0],'palermo'],['palermo',[14.4,38.15],'milazzo','messina'],['messina','reggio',[16.2,38.9],[15.9,39.9],[15.2,40.4],'naples']];
const steps=[
 {lab:'April',ft:'April 1860: Sicily rises',h:'Sicily rises',p:'In April 1860 a revolt broke out in Palermo against the Bourbon king, Francis II. It was put down in the city, but bands of rebels fought on in the countryside.',w:'Garibaldi saw his chance.'},
 {lab:'May',ft:'5 to 11 May 1860: from Quarto to Marsala',h:'The Thousand sail',p:'On the night of 5 May about a thousand volunteers, most of them from the north, sailed from Quarto near Genoa in two steamers. Cavour neither helped nor stopped them. They landed at Marsala, in western Sicily, on 11 May.',w:'A tiny army in red shirts set out against a kingdom with an army of many thousands.'},
 {lab:'15 May',ft:'15 May 1860: Calatafimi',h:'Calatafimi',p:'At Salemi Garibaldi declared himself dictator of Sicily in the name of Victor Emmanuel. At Calatafimi his volunteers charged uphill and drove off a larger Bourbon force.',w:'The victory brought Sicilians flocking to join him.'},
 {lab:'June',ft:'27 May to 6 June 1860: Palermo',h:'Palermo',p:'Garibaldi slipped into Palermo on 27 May; the people rose, and after days of street fighting the Bourbon troops agreed to leave the city.',w:'Sicily’s capital was his.'},
 {lab:'July',ft:'20 July 1860: Milazzo',h:'Milazzo',p:'Reinforced by more volunteers, Garibaldi won at Milazzo. By the end of July the Bourbon army held only the citadel of Messina and a few forts.',w:'Within three months almost the whole island was won.'},
 {lab:'Sept',ft:'August and September 1860: across to Naples',h:'To Naples',p:'In August Garibaldi crossed to Calabria, and the Bourbon army melted away before him. King Francis II left Naples for the fortress of Gaeta, and on 7 September Garibaldi entered Naples by train.',w:'Garibaldi now prepared to march on Rome.'}];
chain(sl,steps,i=>{
 const u=STATES({sar:SAV,lv:SAV,duc:SAV,luc:SAV,pap:POPE,nap:BOU})+M.rg('ven',AUS)+M.rg('mn',AUS)+M.rg('rom',SAV)+M.rg('sav',FRA)+(i>=4?M.rg('sic','#e9c9a0'):'');
 const rs=R.map((p,j)=>`<path class="route" data-s="${j+1}" pathLength="1" d="${route(M.P(...p))}" style="${arrow(G.m)}"/>`).join('');
 G.map(SO,u,lines15+rs,M.mk('naples','Naples','r',i===5?'big':'')+M.mk('palermo','Palermo','t')+M.mk('genoa','Genoa','r')+M.mk('rome','Rome','r','pope')+
  (i>=1?M.mk('marsala','Marsala','l'):'')+(i===2?M.mk('calatafimi','Calatafimi','b','war'):'')+(i===4?M.mk('milazzo','Milazzo','t','war'):'')+(i===5?M.mk('gaeta','Gaeta','l'):'')+
  M.lab(SO,[11.3,40.2],'Tyrrhenian Sea','sea')+(i===0?M.lab(SO,[14.0,37.55],'Sicily rises','tag'):'')+M.lab(SO,[16.3,40.35],'Kingdom of<br>the Two Sicilies','tag two'));
 routes(G.m,Array.from({length:i},(_,j)=>j+1),[i]);
});
}

/* ---------- slide 13: Teano, and the Kingdom of Italy ---------- */
{
const sl=$('#s13'),G=stage(13);
const steps=[
 {lab:'Fears',ft:'Why Cavour feared Garibaldi’s march on Rome',h:'Cavour’s fears',p:'Garibaldi held the south and spoke of marching on to Rome. To Cavour this was the greatest danger of all, for the reasons given in the text.',w:'Cavour had to stop Garibaldi without fighting him.',wl:'The problem:'},
 {lab:'Sept 1860',ft:'September and October 1860: Piedmont’s army marches south',h:'Through the Pope’s lands',p:'Cavour sent the army of Piedmont into the Papal Marches and Umbria. It beat the Pope’s army at Castelfidardo on 18 September and marched on south, with the king at its head, leaving Rome alone.',w:'Napoleon III stayed out, as long as Rome itself was spared.'},
 {lab:'26 Oct',ft:'26 October 1860: the handshake at Teano',h:'Teano',p:'Garibaldi rode out to meet the king near Teano and greeted him as King of Italy. He handed over all his conquests, asked nothing for himself, and soon sailed home to Caprera.',w:'The south joined the north under the king, not as a republic.'},
 {lab:'Votes',sm:'Nov 1860',ft:'October and November 1860: the plebiscites',h:'The people vote',p:'Plebiscites in Naples and Sicily on 21 October, and in the Marches and Umbria early in November, voted by huge majorities to join the kingdom of Victor Emmanuel.',w:'The south and the centre gave their consent, and the kingdom of Sardinia became the kingdom of Italy.'},
 {lab:'1861',ft:'17 March 1861: the Kingdom of Italy',h:'The Kingdom of Italy',p:'The first Italian parliament, meeting in Turin, proclaimed Victor Emmanuel II King of Italy on 17 March 1861. Rome and Venetia were still outside. Cavour died in June.',w:'Italy existed as a state, with Turin as its first capital.'}];
chain(sl,steps,i=>{
 const W=720;
 if(i===0){const H=620,R=[['a republic, and civil war','Garibaldi might turn the cause republican'],['France’s army in Rome','an attack would bring a French war'],['Catholics everywhere','outrage at an attack on the Pope']];
  G.dia(W,H,paper(W,H)+R.map((r,j)=>card(20,20+j*200,680,180,j===1?'#f3dcd6':'#efe6d2')).join(''),vb=>R.map((r,j)=>lbx(vb,[360,90+j*200],r[0],'yr')+lbx(vb,[360,135+j*200],r[1],'sm')).join(''));
 }else if(i===2){const H=520;
  G.dia(W,H,paper(W,H)+`<rect width="${W}" height="${H}" fill="#e3eedd"/><path d="M0,430Q360,380 720,430V520H0Z" fill="#c8b48a"/>`+man(260,440,2.6,{coat:'#c8352b',hat:'felt',beard:'#a0703a',arms:'shake'})+man(460,440,2.6,{coat:'#2f3e5c',mo:'#3a2a1e',beard:'#3a2a1e',sash:'#2f6b9a',arms:'shake',flip:true}),vb=>
   lbx(vb,[260,480],'Garibaldi')+lbx(vb,[460,480],'Victor Emmanuel II')+lbx(vb,[360,50],'Teano, 26 October 1860','yr'));
 }else{
  const after=i>=3,u=M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('sar',SAV)+M.rg('sav',FRA)+M.rg('lomb',SAV)+M.rg('par',SAV)+M.rg('mod',SAV)+M.rg('tus',SAV)+M.rg('luc',SAV)+M.rg('rom',SAV)+M.rg('ven',AUS)+M.rg('mn',AUS)+
   M.rg('marum',i>=1?(after?SAV:SAV2):POPE)+M.rg('lazio',POPE)+M.rg('nap',after?SAV:'#e9c9a0');
  const r=i===1?go(G.m,['bologna','ancona','castelfidardo',[14.1,42.4],[14.3,41.6],'teano']):'';
  G.map(IT,u,lines15+r,SEAS(IT)+M.mk('rome',after?'':'Rome','l','pope')+M.mk('naples','Naples','b')+(i===1?M.mk('castelfidardo','Castelfidardo','r','war')+M.mk('teano','Teano','r')+M.lab(IT,[16.3,39.6],'held by<br>Garibaldi','tag two'):'')+
   (i===4?M.mk('turin','Turin','r','it big')+M.lab(IT,[11.9,46.0],'Venetia:<br>Austrian','tag two'):'')+(after?M.lab(IT,[11.6,41.95],'Rome: the Pope','tag'):''));
  routes(G.m,[0],[0]);
 }
});
}

/* ---------- slide 14: Venetia, 1866 ---------- */
{
const sl=$('#s14'),G=stage(14);
const CE=vE(13.2,47.6,560,600),VE=vE(13.0,44.9,260,210);
const ITALY=c=>['sar','lomb','par','mod','tus','luc','rom','marum','nap'].map(k=>M.rg(k,c)).join('');
const steps=[
 {lab:'April',ft:'April 1866: Italy allies with Prussia',h:'An alliance with Prussia',p:'In April 1866 Italy signed an alliance with Prussia: if war with Austria came within three months, Italy would join in and receive Venetia.',w:'Austria would have to fight on two fronts.'},
 {lab:'June–July',ft:'June and July 1866: defeats at Custoza and Lissa',h:'Italy is beaten',p:'The Italian army was beaten at Custoza on 24 June, and the Italian fleet off the island of Lissa on 20 July. Only Garibaldi’s volunteers won, at Bezzecca in the mountains of the Trentino.',w:'Italy would owe Venetia to Prussia’s victory, not its own.'},
 {lab:'3 July',ft:'3 July 1866: Prussia wins at Sadowa',h:'Sadowa',p:'The Prussians crushed the main Austrian army at Sadowa, in Bohemia, and the war was soon over.',w:'Austria had to give up Venetia.'},
 {lab:'Oct',ft:'October 1866: Venetia joins Italy',h:'Venetia joins Italy',p:'Austria handed Venetia to Napoleon III, who passed it on to Italy. A plebiscite in October 1866 approved the union.',w:'Only Rome, and the lands still under Austria, were left outside the kingdom.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(VE,STATES({sar:SAV,lv:SAV,duc:SAV,luc:SAV,pap:SAV,nap:SAV})+M.rg('ven',AUS)+M.rg('mn',AUS)+M.rg('lazio',POPE)+M.rg('tyr',AUS),lines15,
   M.mk('custoza','Custoza','l','war')+M.mk('lissa','Lissa','b','war')+M.mk('bezzecca','Bezzecca','l','war')+M.mk('venice','Venice','r','au')+M.lab(VE,[14.6,44.0],'Adriatic','sea'))}
 else if(i===3){G.map(IT,ITALY(SAV)+M.rg('ven',SAV2)+M.rg('mn',SAV2)+M.rg('lazio',POPE)+M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('sav',FRA),lines15,
   SEAS(IT)+M.mk('venice','Venice','r','big')+M.mk('florence','Florence','l','it')+M.mk('rome','Rome','l','pope')+M.lab(IT,[11.6,46.35],'Austrian','tag'))}
 else{G.map(CE,ITALY(SAV)+M.rg('ven',AUS)+M.rg('mn',AUS)+M.rg('lazio',POPE)+M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('pruW',PRU)+M.rg('pruE',PRU)+M.rg('pruX',PRU)+M.rg('sav',FRA),lines15+
   (i===0?go(G.m,[[13.6,51.6],[15.0,50.6]])+go(G.m,[[10.6,45.0],[11.6,45.45]]):''),
   M.mk('berlin','Berlin','r')+M.mk('vienna','Vienna','r','au')+(i===2?M.mk('sadowa','Sadowa','t','war'):'')+
   M.lab(CE,[11.0,53.2],'Prussia','tag')+M.lab(CE,[16.5,47.2],'Austria','tag')+M.lab(CE,[11.5,43.4],'Italy','tag'));
  routes(G.m,[0],[0]);}
});
}

/* ---------- slide 15: Rome, 1870 ---------- */
{
const sl=$('#s15'),G=stage(15);
const WE=vE(7.5,45.7,420,420);
/* a plan of Rome, drawn by hand and not to scale */
const ROME=(hi)=>{const W=720,H=620;
 return paper(W,H)+`<rect width="${W}" height="${H}" fill="#efe8d8"/>`+
  `<path d="M300,70L470,50L600,120L650,260L620,420L520,540L360,570L250,520L230,400L250,300L270,180Z" fill="#e4dcc6" stroke="#8a6f55" stroke-width="7" stroke-linejoin="round"/>`+
  `<path d="M210,0C240,120 330,170 300,260C270,350 230,380 290,470C330,530 300,580 320,620" fill="none" stroke="#8fb3cc" stroke-width="26"/>`+
  `<g data-k="vat"><path d="M60,170L190,150L215,250L190,330L90,320L50,250Z" fill="${hi?'#e2c9ef':'#ddd3bd'}" stroke="${hi?'#8a63a8':'#8a6f55'}" stroke-width="${hi?6:4}"/><circle cx="150" cy="245" r="30" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/><path d="M150,215V195" stroke="${INK}" stroke-width="3"/></g>`+
  `<circle cx="245" cy="215" r="24" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/>`+
  `<rect x="430" y="215" width="70" height="40" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/>`+
  `<ellipse cx="470" cy="420" rx="40" ry="30" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><ellipse cx="470" cy="420" rx="20" ry="13" fill="#cfc5ac"/>`+
  `<g data-k="pia"><path d="M560,80L585,105M585,80L560,105" stroke="${RED}" stroke-width="7" stroke-linecap="round"/></g>`};
const ROMEL=(vb,hi)=>lbx(vb,[150,300],hi?'Vatican City<br>since 1929':'the Vatican and<br>St Peter’s','sm')+lbx(vb,[245,175],'Castel<br>Sant’Angelo','sm')+lbx(vb,[465,280],'the Quirinal palace','sm')+lbx(vb,[470,470],'the Colosseum','sm')+lbx(vb,[580,140],'Porta Pia','sm red')+lbx(vb,[380,600],'the city walls; the river Tiber','sm mute');
const steps=[
 {lab:'1862–67',ft:'1862 to 1867: Rome stays out of reach',h:'Rome out of reach',p:'Twice Garibaldi tried to take Rome with volunteers. In 1862 the Italian army itself stopped him at Aspromonte in Calabria, where he was wounded; in 1867 French and papal troops beat him at Mentana. Meanwhile, by a deal with France in 1864, Italy promised to leave Rome alone and moved its capital from Turin to Florence.',w:'Rome could not be taken while France protected it.'},
 {lab:'Aug 1870',ft:'August and September 1870: France calls its troops home',h:'The French leave',p:'When war broke out between France and Prussia in July 1870, Napoleon III called his troops home from Rome. On 2 September he surrendered at Sedan, and his empire fell.',w:'No one was left to protect the Pope.'},
 {lab:'20 Sept',ft:'20 September 1870: the breach at Porta Pia',h:'Porta Pia',p:'Italian troops under General Raffaele Cadorna bombarded the walls near the Porta Pia and broke into Rome after a few hours’ fighting. The Pope ordered his small army to give up.',w:'Rome fell to Italy.'},
 {lab:'1871',ft:'October 1870 to July 1871: Rome, the capital',h:'The capital at last',p:'A plebiscite on 2 October 1870 approved the union with Italy, and in July 1871 the government moved from Florence to Rome.',w:'Unification was complete, except for Trentino and Trieste.'},
 {lab:'1929',ft:'1929: the Lateran Treaty and the Vatican City',h:'The Roman Question settled',p:'Pius IX called himself a prisoner in the Vatican, and his successors kept up the protest. In 1929, by the Lateran Treaty, the Pope accepted the Kingdom of Italy, and Italy recognised the Vatican City as an independent state.',w:'The quarrel between Church and state lasted 59 years.'}];
chain(sl,steps,i=>{
 const ITALY=['sar','lomb','par','mod','tus','luc','rom','marum','nap','ven','mn'].map(k=>M.rg(k,SAV)).join('');
 if(i===0){G.map(IT,ITALY+M.rg('lazio',POPE)+M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('sav',FRA),lines15,SEAS(IT)+M.mk('rome','Rome','l','pope big')+M.mk('mentana','Mentana','r','war')+M.mk('aspromonte','Aspromonte','l','war')+M.mk('florence','Florence','l','it'))}
 else if(i===1){G.map(WE,ITALY+M.rg('lazio',POPE)+M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('sav',FRA),lines15+go(G.m,['rome','civitavecchia',[9.0,42.4],[6.6,42.9],[5.9,43.1]]),
   M.mk('rome','Rome','r','pope')+M.mk('sedan','Sedan','r','war')+M.mk('paris','Paris','l','fr')+M.mk('florence','Florence','r','it')+M.lab(WE,[3.2,46.2],'France','tag')+M.lab(WE,[9.6,41.6],'Tyrrhenian Sea','sea'));routes(G.m,[0],[0])}
 else if(i===3){G.map(IT,ITALY+M.rg('lazio',SAV2)+M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausC',AUS)+M.rg('ausX',AUS)+M.rg('sav',FRA),lines15,SEAS(IT)+M.mk('rome','Rome','l','it big')+M.lab(IT,[11.6,46.35],'still Austrian','tag'))}
 else{const hi=i===4;G.dia(720,620,ROME(hi),vb=>ROMEL(vb,hi));focus(G.d,hi?'vat':'pia')}
});
}

/* ---------- slide 16: after unification ---------- */
{
const sl=$('#s16'),m=$('#m16'),cap=$('#cap16'),ft=$('.figt',sl),vb=IT;
let T=null;
const ST=[
 {lab:'1815',x:7.75,y:44.45,h:'The Kingdom of Sardinia, 1815',p:'Piedmont, Savoy, Nice, Liguria with Genoa, and the island of Sardinia: the state that grew into Italy. Savoy and Nice were given to France in 1860.',w:'The only Italian dynasty became the dynasty of Italy.'},
 {lab:'1859–60',x:10.6,y:44.25,h:'Gained in 1859 and 1860: the north and centre',p:'Lombardy, won in the war of 1859, and Parma, Modena, Tuscany and the Romagna, which voted to join in March 1860.',w:'War, diplomacy and plebiscites together.'},
 {lab:'1860',x:15.6,y:40.7,h:'Gained in 1860: the south',p:'The Two Sicilies, conquered by Garibaldi, and the Marches and Umbria, taken by Piedmont’s army, voted to join in October and November 1860.',w:'Garibaldi’s sword and Cavour’s diplomacy met at Teano.'},
 {lab:'1866',x:12.0,y:45.75,h:'Gained in 1866: Venetia',p:'Venetia, with Mantua, came to Italy after Prussia beat Austria.',w:'Italy gained by its alliance, not its battles.'},
 {lab:'1870',x:12.3,y:42.2,h:'Gained in 1870: Rome',p:'Rome and the land around it were taken when the French garrison left, and Rome became the capital in 1871.',w:'The last step, made possible by France’s defeat.'}];
const IRR=[
 {lab:'Trentino',x:11.2,y:46.05,h:'Trentino',p:'An Italian-speaking land in the Alps, part of Austria’s Tyrol. Italy won it after the First World War.',w:'Irredentists called it ‘unredeemed’ Italy.'},
 {lab:'South Tyrol',x:11.45,y:46.75,h:'South Tyrol',p:'A mostly German-speaking land north of Trentino. Italy took it in 1919 to gain a frontier on the Alpine passes.',w:'Here the claim was strategy, not language.'},
 {lab:'Trieste',x:13.6,y:45.9,h:'Trieste',p:'Austria’s great port on the Adriatic, with many Italian speakers. Italy won it after the First World War.',w:'It became a symbol of the unfinished nation.'}];
function show(v){
 const ITALY=['sar','lomb','par','mod','tus','luc','rom','marum','nap','ven','mn','lazio'];
 const c=v==='st'?{sar:SAV,lomb:SAV2,par:SAV2,mod:SAV2,tus:SAV2,luc:SAV2,rom:SAV2,marum:SAV2,nap:SAV2,ven:SAV3,mn:SAV3,lazio:SAV3}:{};
 M.build(m,vb,M.rg('fra',FRA)+M.rg('swi',SWI)+M.rg('ausX',AUS)+M.rg('ausC',AUS)+ITALY.map(k=>M.rg(k,c[k]||SAV)).join('')+M.rg('tyr',v==='ir'?'#e0a03a':AUS)+(v==='st'?`<path d="${E.R2.sav}" fill="url(#hatch)"/>`:''),v==='st'?lines15:'');
 $('.ov',m).innerHTML=SEAS(vb)+(v==='st'?M.lab(vb,[6.3,45.3],'to France,<br>1860','tag two'):M.mk('rome','Rome','l','it big'));
 M.place($('.ov',m),vb);
 const P=(v==='st'?ST:IRR).map(p=>{const [x,y]=M.ll(p.x,p.y);return {...p,x,y}});
 T=taps(m,P,vb,p=>say(cap,p));
 ft.textContent=v==='st'?'How Italy was made, 1815 to 1870':'Lands still claimed after 1870, won in 1919';
 say(cap,v==='st'?{h:'How Italy was made',p:'Tap a date to see what joined the kingdom, and how.'}:{h:'Italia irredenta',p:'Tap a place to see what Italians still claimed after 1870.'});
}
opts($('#v16'),show);show('st');
}

Story.start({slug:'the-unification-of-italy',
 names:['Introduction','Napoleon in Italy','Congress of Vienna','Secret societies','1848: war with Austria','The Roman Republic','Cavour’s Piedmont','Crimea and Paris','Plombières','The war of 1859','Villafranca','The Thousand','Teano','Venetia','Rome','After unification','Quick recall'],
 recall:[
  ['What did the Congress of Vienna make of Italy in 1815?','A patchwork of states under their old rulers, with Austria ruling Lombardy and Venetia and dominating the rest: a ‘geographical expression’.'],
  ['Mazzini, Garibaldi and Cavour: who was the prophet, who the sword and who the brain?','Mazzini the prophet, Garibaldi the sword, Cavour the brain.'],
  ['What did Napoleon’s rule leave behind in Italy?','The end of feudalism, a code of law, fairer taxes, new roads, and a first sense of national unity.'],
  ['Who were the Carbonari?','A secret society of liberals who led the risings of 1820–21 and 1831, all crushed by Austria.'],
  ['What was Young Italy?','Mazzini’s society of 1831, working for one, free, independent, republican Italy made by the people.'],
  ['Why did Pope Pius IX turn against the national cause?','He would not fight Catholic Austria in 1848; he fled Rome, and French troops restored him in 1849.'],
  ['What did Piedmont keep after 1849 that no other state did?','Its constitution, the Statuto of 1848, with an elected parliament.'],
  ['Why did Piedmont join the Crimean War?','To win the friendship of Britain and France, and a seat at the Congress of Paris (1856), where Cavour raised the Italian question.'],
  ['What was agreed at Plombières in 1858?','France would help Piedmont against Austria; Piedmont would gain Lombardy and Venetia, and France Nice and Savoy.'],
  ['Which battles won Lombardy in 1859, and how did the war end?','Magenta and Solferino; then Napoleon III made peace with Austria at Villafranca.'],
  ['How did the central states join Piedmont?','They refused their old rulers and voted to join in plebiscites in March 1860; Nice and Savoy went to France.'],
  ['What was the Expedition of the Thousand?','Garibaldi’s Red Shirts, who conquered Sicily and Naples in 1860 and handed them to Victor Emmanuel at Teano.'],
  ['When was the Kingdom of Italy proclaimed?','On 17 March 1861, by the first Italian parliament in Turin.'],
  ['How did Italy gain Venetia?','As Prussia’s ally in the war of 1866 against Austria.'],
  ['How did Italy gain Rome?','When French troops left to fight Prussia in 1870; Italian troops entered on 20 September, and Rome became the capital in 1871.'],
  ['What was the Roman Question, and how was it settled?','The Pope’s refusal to accept the loss of Rome; settled by the Lateran Treaty of 1929, which made the Vatican City a state.'],
  ['What was Italia irredenta?','Lands Italians claimed that stayed under Austria, such as Trentino, Trieste and South Tyrol, won after the First World War.'],
  ['‘Now that we have made Italy, we must make Italians.’ What did it mean?','Unity was only political: north and south, rich and poor, Church and state were still divided.']]});
}
