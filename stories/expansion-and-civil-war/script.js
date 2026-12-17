/* The United States: Expansion and Civil War: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: one frame of North America in a Lambert conformal conic projection,
   with today's states (S), Mexico and rough shapes of Canada and Russia's Far East (X), border lines (L), rivers (RV),
   regions built from the states (R2: the acquisitions and territories) and places (C).
   Smaller things (the line of 1819, 36°30', the Nueces, routes) are drawn here in longitude and latitude. */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const A=D;
/* the projection of map-data.js: a longitude and latitude to x, y */
const llU=(lon,lat)=>{const t=A.n*(lon-A.L0)*Math.PI/180,r=A.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),A.n);return [f1(A.R*r*Math.sin(t)+A.xo),f1(A.R*(r*Math.cos(t)-A.rt))]};
/* a point [x, y] of a viewBox [x0, y0, w, h] as left and top in % */
const at=(vb,[x,y])=>`left:${f1((x-vb[0])/vb[2]*100)}%;top:${f1((y-vb[1])/vb[3]*100)}%`;

/* a row of buttons where one is pressed: calls cb(value) when another is chosen */
function opts(group,cb){
  group.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
    $$('button',group).forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v);
  });
}
/* a track of steps: set(i) shows step i */
function track(el,steps,set){
  el.innerHTML=steps.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${s.aria||s.lab}: ${s.h}">${s.lab}</button>`).join('');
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
/* a note for a picture with options: what it shows (ft), a date (yr), what happened (p) and why it mattered (w) */
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
/* a drawn picture: viewBox, aspect ratio and content */
function scene(fig,w,h,svg){
  fig.style.aspectRatio=`${w}/${h}`;
  const s=$('svg',fig);s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=svg;return [0,0,w,h];
}
const lbx=(vb,pt,t,cls='')=>`<span class="lbx ${cls}" style="${at(vb,pt)}">${t}</span>`;
const labs=L=>vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join('');
/* a legend under a picture: [colour, label, hatched] */
const legend=(el,items)=>{el.innerHTML=items.map(([c,t,h])=>`<span><i class="${h?'hx':''}" style="--c:${c}"></i>${t}</span>`).join('')};

/* ---------- the map ---------- */
$('#landU').setAttribute('d',A.land);$('#eastU').setAttribute('d',A.X.east);
const RIVERS=Object.values(A.RV).join('');
const pt=c=>typeof c==='string'?A.C[c]:llU(...c);
/* a view: the box round a longitude and latitude rectangle (west, south, east, north) */
const vLL=(w,s,e,n)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<=24;i++)for(const [lo,la] of [[w+(e-w)*i/24,s],[w+(e-w)*i/24,n],[w,s+(n-s)*i/24],[e,s+(n-s)*i/24]]){const [x,y]=llU(lo,la);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return [f1(x0),f1(y0),f1(x1-x0),f1(y1-y0)]};
/* a view of w by h units centred on a longitude and latitude (1 degree of latitude = 40 units) */
const vU=(lon,lat,w,h)=>{const [x,y]=llU(lon,lat);return [f1(x-w/2),f1(y-h/2),w,h]};
/* a line through longitudes and latitudes, with points every step degrees so that parallels curve */
const lineLL=(pts,step=.5)=>{const o=[];for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],k=Math.max(1,Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/step));for(let j=0;j<k;j++)o.push(llU(a+(c-a)*j/k,b+(d-b)*j/k))}o.push(llU(...pts[pts.length-1]));return 'M'+o.map(p=>p.join(',')).join('L')};
const polyLL=(pts,step=.5)=>lineLL(pts.concat([pts[0]]),step)+'Z';
/* coloured map labels: a lighter shade of each colour for dark mode, where their halo is dark */
const DARK={'#1f3f7a':'#a9c1ee','#b3312c':'#f08a7a','#7a2a10':'#f0a080','#6b4a10':'#e8c070','#1f6f4a':'#8fd8b0','#8a3a1a':'#f0a080','#6b3a10':'#e8b080','#2f4f93':'#a9c1ee'};
const M={
  pt,P:(...a)=>a.map(pt),
  /* draw a map view into a .fig: sea, land, regions (under, clipped to land), border lines, lakes, rivers, coast, then over.
     o.hi lists rivers to pick out; o.clip adds clip paths (id: path) to the defs, their ids starting with k */
  build(fig,vb,under='',over='',o={}){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),id=fig.id,s=f1(vb[2]/55);
    const mk=(n,c)=>`<marker id="${n}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="${c}"/></marker>`;
    const clips=Object.entries(o.clip||{}).map(([k,d])=>`<clipPath id="${k}${id}"><path d="${d}"/></clipPath>`).join('');
    svg.setAttribute('viewBox',vb.join(' '));svg.style.setProperty('--rw',f1(vb[2]/240));
    svg.innerHTML=`<defs>${mk('ah'+id,'#b3312c')}${mk('ab'+id,'#1f3f7a')}${mk('ag'+id,'#1f6f4a')}${clips}</defs>`+
     `<rect class="seaR" x="-9000" y="-9000" width="20000" height="20000"/><use href="#landU" class="land"/>`+
     `<g clip-path="url(#clipU)"><g class="rgns">${under.replace(/url\(#(k[A-Za-z0-9]+)\)/g,`url(#$1${id})`)}</g>${o.lines===false?'':`<path class="sline" d="${A.L.st}"/>`}<path class="nline" d="${A.L.nat}"/>${(o.top||'').replace(/url\(#(k[A-Za-z0-9]+)\)/g,`url(#$1${id})`)}</g>`+
     `<path class="lake" d="${A.lakes}"/><path class="riv" d="${RIVERS}"/>${(o.hi||[]).map(k=>`<path class="riv hi" d="${k.startsWith('M')?k:A.RV[k]}"/>`).join('')}`+
     `<use href="#landU" class="coast"/>${over.replace(/url\(#a([hbg])\)/g,`url(#a$1${id})`)}`;
    return svg;
  },
  /* a marker at a place (or a longitude and latitude); a = which side its name sits (r, l, t, b) */
  mk:(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" data-p="${pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='tag',col='')=>`<span class="lb ${cls}" style="${at(vb,pt(c))}${col?`;--c:light-dark(${col},${DARK[col]||col})`:''}">${t}</span>`,
  off:(vb,c,t,cls='')=>`<span class="offmap ${cls}" style="${at(vb,pt(c))}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
/* colours of the maps */
const USB='#3b5ea8',UNI='#2f4f93',CSA='#8e939c',BOR='#93b2de',FREE='#5f93d1',SLAVE='#c8643b',SLAVE2='#e3a37e',TERR='#e8ddc3',TERRB='#c5d3ea',
 SPAIN='#d9a521',FRANCE='#8a6ab3',BRIT='#e3b0a8',RUSS='#b7a3d4',LAND='var(--land)',NWTF='#8fb0e3';
const ACQ={us83:'#2f4f93',lp:'#5f9a4a',fl19:'#e0a030',tx45:'#c0504d',or46:'#8064a2',mc48:'#ef8f3f',gd53:'#3fa7c4',ak:'#a0724a'};
const ST=Object.keys(A.S);
const NAME={al:'Alabama',ar:'Arkansas',az:'Arizona',ca:'California',co:'Colorado',ct:'Connecticut',de:'Delaware',fl:'Florida',ga:'Georgia',ia:'Iowa',id:'Idaho',il:'Illinois',in:'Indiana',ks:'Kansas',ky:'Kentucky',la:'Louisiana',ma:'Massachusetts',md:'Maryland',me:'Maine',mi:'Michigan',mn:'Minnesota',mo:'Missouri',ms:'Mississippi',mt:'Montana',nc:'North Carolina',nd:'North Dakota',ne:'Nebraska',nh:'New Hampshire',nj:'New Jersey',nm:'New Mexico',nv:'Nevada',ny:'New York',oh:'Ohio',ok:'Oklahoma',or:'Oregon',pa:'Pennsylvania',ri:'Rhode Island',sc:'South Carolina',sd:'South Dakota',tn:'Tennessee',tx:'Texas',ut:'Utah',va:'Virginia',vt:'Vermont',wa:'Washington',wi:'Wisconsin',wv:'West Virginia',wy:'Wyoming',ak:'Alaska'};
/* where a state's name or number sits */
const CEN={al:[-86.8,32.6],ar:[-92.4,34.8],az:[-111.7,34.3],ca:[-119.6,37.2],co:[-105.5,39.0],ct:[-72.7,41.6],de:[-75.5,38.95],fl:[-81.6,28.3],ga:[-83.4,32.6],ia:[-93.5,42.0],id:[-114.6,44.2],il:[-89.2,40.0],in:[-86.3,39.9],ks:[-98.4,38.5],ky:[-85.0,37.5],la:[-92.4,31.0],ma:[-71.9,42.35],md:[-76.8,39.1],me:[-69.2,45.3],mi:[-84.7,43.4],mn:[-94.3,46.2],mo:[-92.5,38.4],ms:[-89.7,32.6],mt:[-109.6,47.0],nc:[-79.2,35.5],nd:[-100.5,47.5],ne:[-99.8,41.5],nh:[-71.6,43.6],nj:[-74.5,40.1],nm:[-106.1,34.4],nv:[-116.6,39.3],ny:[-75.4,42.9],oh:[-82.8,40.3],ok:[-97.5,35.5],or:[-120.5,43.9],pa:[-77.6,40.9],ri:[-71.5,41.65],sc:[-80.9,33.8],sd:[-100.2,44.4],tn:[-86.3,35.8],tx:[-99.3,31.3],ut:[-111.7,39.3],va:[-78.6,37.5],vt:[-72.7,44.0],wa:[-120.4,47.4],wi:[-89.8,44.6],wv:[-80.6,38.7],wy:[-107.5,43.0],ak:[-152,64]};
/* the base of every map: Canada, Russia's Far East and Mexico, then every state (fill: an object or a function giving
   each state's colour; plain land otherwise), then extra regions on top */
function base(fill={},o={}){
  const f=typeof fill==='function'?fill:k=>fill[k];
  return `<path d="${A.X.can}" style="fill:${o.can||LAND}"/><path d="${A.X.rus}" style="fill:${o.rus||LAND}"/><path d="${A.X.mex}" style="fill:${o.mex||LAND}"/>`+
   ST.map(k=>`<path class="st" data-s="${k}" d="${A.S[k]}" style="fill:${f(k)||LAND}"/>`).join('')+(o.extra||'');
}
const rg=(k,fill,cls='')=>`<path class="${cls}" d="${A.R2[k]}" style="fill:${fill}"/>`;
const sp=(k,fill,cls='')=>`<path class="${cls}" d="${A.S[k]}" style="fill:${fill}"/>`;
const hx=(d,pat='hatch')=>`<path d="${d}" fill="url(#${pat})"/>`;
/* the groups of states */
const EAST26=['me','nh','vt','ma','ri','ct','ny','nj','pa','de','md','va','wv','nc','sc','ga','fl','al','ms','tn','ky','oh','in','il','mi','wi'];
const THIRTEEN=['me','nh','ma','ri','ct','ny','nj','pa','de','md','va','wv','nc','sc','ga'];
const NWT=['oh','in','il','mi','wi'];
const CSA7=['sc','ms','fl','al','ga','la','tx'],CSA11=CSA7.concat(['va','ar','tn','nc']);
const BORDER=['de','md','ky','mo'];
const FREE61=['me','nh','vt','ma','ri','ct','ny','nj','pa','oh','in','il','mi','wi','mn','ia','ca','or','ks'];
/* the United States of 1783 (the states east of the Mississippi, with Minnesota east of the river) under Florida */
const us83=(c,flc)=>EAST26.filter(k=>k!=='fl').map(k=>sp(k,c)).join('')+rg('mne',c)+(flc?rg('fl19',flc):'');
const lab=(vb,k,t,col='',cls='tag')=>M.lab(vb,CEN[k],t||NAME[k],cls,col);
/* the line of the treaty of 1819, from the Gulf to the Pacific (approximate) */
const LINE1819=[[-93.84,29.69],[-93.7,30.4],[-93.55,31.0],[-94.04,31.98],[-94.04,33.55],[-95.0,33.85],[-96.5,33.8],[-97.5,33.9],[-98.5,34.1],[-99.5,34.4],[-100.0,34.56],[-100.0,37.75],[-101,38.0],[-102,38.05],[-103.0,38.1],[-104.6,38.27],[-105.2,38.45],[-106.0,38.6],[-106.3,39.25],[-106.3,42.0],[-124.3,42.0]];
const NUECES=[[-97.45,27.85],[-97.85,28.05],[-98.18,28.46],[-98.6,28.4],[-99.23,28.43],[-99.6,28.8],[-99.9,29.3],[-100.0,29.9]];
/* a route that draws itself (points: places or longitudes and latitudes); c: '' red, 'b' blue, 'g' green */
const rt=(pts,c='',cls='',head=true)=>`<path class="route${c==='b'?' blu':c==='g'?' grn':''} ${cls}" pathLength="1" d="M${M.P(...pts)[0]}${smooth(M.P(...pts))}"${head?` style="marker-end:url(#a${c||'h'})"`:''}/>`;
const hl=(pts,cls='',step=.5)=>`<path class="hline ${cls}" d="${lineLL(pts,step)}"/>`;
/* show the routes of a picture: they draw themselves */
function routes(fig){
  $$('.route',fig).forEach(p=>{
    const base=p.getAttribute('class').replace(/\s*\b(on|done)\b/g,'');
    if(RM){p.setAttribute('class',base+' on');return}
    p.setAttribute('class',base);p.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>p.setAttribute('class',base+' on')));
  });
}
/* one map figure or one diagram figure of a chain */
function stage(n){
  const m=$('#m'+n),d=$('#d'+n);
  return {m,d,
   map(vb,under,over,lab,o){m.hidden=false;if(d)d.hidden=true;M.build(m,vb,under,over,o);const ov=$('.ov',m);ov.innerHTML=lab;M.place(ov,vb);routes(m);return vb},
   dia(w,h,svg,lab){if(m)m.hidden=true;d.hidden=false;d.classList.add('dg');const vb=scene(d,w,h,svg);$('.ov',d).innerHTML=typeof lab==='function'?lab(vb):lab;return vb}};
}
/* views */
const V={
  US:vLL(-124.5,24.2,-66.8,49.4),
  EAST:vLL(-97.5,24.3,-66.5,47.5),
  NA:vLL(-171,23.5,-62,70.5),
  SE:vLL(-94.5,24.3,-74.5,37.5)
};

/* ---------- drawn things for the diagrams ---------- */
const SK='#e8c4a0',SKD='#7a5236',GOLD='#e2b648',RED='#b3243b',BG0='#ebe5d8';
/* a standing person, feet at (x, y), about 100 units tall */
const man=(x,y,s=1,o={})=>{const {coat='#3b4a5c',hat='',legs='#3a3a40',skin=SK,flip=false,robe=false,k='',hair='',arms='down',mo=false,beard=false,specs=false,rifle=false,sash='',hatc=''}=o;
 const ar=arms==='up'?['M-12,-68L-24,-100','M12,-68L24,-100']:arms==='one'?['M-12,-68L-23,-42','M12,-68L26,-102']:arms==='fwd'?['M-12,-68L-23,-42','M12,-68L36,-62']:arms==='both'?['M-12,-68L10,-56','M12,-68L30,-60']:arms==='bend'?['M-12,-68L-26,-46','M12,-68L26,-46']:['M-12,-68L-23,-42','M12,-68L23,-42'];
 const H={
  kepi:`<path d="M-12,-92L-11,-104H11L12,-92Z" fill="${hatc||'#2f3f6b'}" stroke="${INK}" stroke-width="1.5"/><path d="M-13,-92H17" stroke="#1d1d22" stroke-width="3.5"/>`,
  cap:`<path d="M-13,-93Q-14,-104 0,-104Q14,-104 13,-93Z" fill="${hatc||'#5d6352'}" stroke="${INK}" stroke-width="1.5"/><path d="M-6,-93H18" stroke="#1d1d22" stroke-width="3.5"/>`,
  top:`<path d="M-15,-93H15M-10,-93V-116H10V-93" fill="${hatc||'#1d1d22'}" stroke="${hatc||'#1d1d22'}" stroke-width="4"/>`,
  tall:`<path d="M-15,-93H15M-10,-93V-128H10V-93" fill="#1d1d22" stroke="#1d1d22" stroke-width="4"/>`,
  straw:`<path d="M-22,-92Q0,-86 22,-92Q12,-96 10,-104Q0,-108 -10,-104Q-12,-96 -22,-92Z" fill="${hatc||'#d8b96a'}" stroke="${INK}" stroke-width="1.5"/>`,
  scarf:`<path d="M-13,-80Q-15,-102 0,-102Q15,-102 13,-80Q8,-94 0,-95Q-8,-94 -13,-80Z" fill="${hatc||'#c9a24a'}" stroke="${INK}" stroke-width="1.5"/>`,
  bonnet:`<path d="M-15,-78Q-18,-104 0,-104Q18,-104 15,-78Q8,-96 0,-96Q-8,-96 -15,-78Z" fill="${hatc||'#6b5a7a'}" stroke="${INK}" stroke-width="1.5"/>`};
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"${k?` data-k="${k}"`:''}>`+
 (robe?`<path d="M-14,-72L-22,0H22L14,-72Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`:
  `<path d="M-10,0V-36H-1V0ZM1,0V-36H10V0Z" fill="${legs}" stroke="${INK}" stroke-width="2"/>`)+
 (rifle?`<path d="M18,-20L34,-118" stroke="#6b4a2e" stroke-width="5" stroke-linecap="round"/><path d="M33,-112L36,-130" stroke="#8a8f96" stroke-width="2.5"/>`:'')+
 `<path d="${ar[0]}M${ar[1].slice(1)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${ar[0]}M${ar[1].slice(1)}" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`+
 (robe?'':`<path d="M-15,-32L-12,-73H12L15,-32Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)+
 (sash?`<path d="M-12,-71L13,-38" stroke="${sash}" stroke-width="5"/>`:'')+
 (hair?`<circle cx="0" cy="-85" r="13.5" fill="${hair}"/>`:'')+
 `<circle cx="0" cy="-85" r="11" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`+
 (beard?`<path d="M-10,-84Q-9,-68 0,-66Q9,-68 10,-84Q${beard==='chin'?'0,-72':'0,-78'} -10,-84Z" fill="${beard===true||beard==='chin'?'#3a2a1e':beard}" stroke="${INK}" stroke-width="1.2"/>`:'')+
 (mo?`<path d="M-9,-79Q-4,-83 0,-80Q4,-83 9,-79" fill="none" stroke="${mo===true?'#4a3a2a':mo}" stroke-width="3" stroke-linecap="round"/>`:'')+
 (specs?`<circle cx="-4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/><circle cx="4.5" cy="-86" r="3.2" fill="none" stroke="${INK}" stroke-width="1.4"/>`:'')+
 (H[hat]||'')+`</g>`};
const lincoln=(x,y,s=1,o={})=>man(x,y,s*1.12,{coat:'#1d1d22',legs:'#1d1d22',hat:'tall',beard:'chin',hair:'#1d1d22',...o});
const yank=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2f3f6b',legs:'#6f86b0',hat:'kepi',rifle:true,...o});
const reb=(x,y,s=1,o={})=>man(x,y,s,{coat:'#8e939c',legs:'#6b6f78',hat:'kepi',hatc:'#8e939c',rifle:true,...o});
const slave=(x,y,s=1,o={})=>man(x,y,s,{coat:'#b9a27a',legs:'#7a6a52',skin:SKD,...o});
const planter=(x,y,s=1,o={})=>man(x,y,s,{coat:'#efe8d8',legs:'#efe8d8',hat:'top',hatc:'#efe8d8',mo:true,...o});
const worker=(x,y,s=1,o={})=>man(x,y,s,{coat:'#5a6470',legs:'#3a3f48',hat:'cap',hatc:'#3a3f48',...o});
const gent=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2a2a30',legs:'#2a2a30',hat:'top',...o});
const paper=(w,h)=>`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2f4f93"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${RED}"/></marker><marker id="ahk" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${INK}"/></marker></defs><rect width="${w}" height="${h}" fill="${BG0}"/>`;
const arr=(d,c='#2f4f93',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const card=(x,y,w,h,f='#f6f1e4',st='#b9ae98')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}" stroke="${st}" stroke-width="2.5"/>`;
const sheet=(x,y,s=1,lines=5,stamp='')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="14" fill="${stamp}" stroke="${INK}" stroke-width="2"/>`:''}</g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const bar=(x,y,w,h,v,max,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#d8cfb8"/><rect x="${x}" y="${y}" width="${f1(w*v/max)}" height="${h}" rx="4" fill="${c}"/>`;
const dots=(x,y,n,c,cols=10,g=18,r=6.5)=>Array.from({length:n},(_,i)=>`<circle cx="${x+(i%cols)*g}" cy="${y+Math.floor(i/cols)*g}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('');
const star=(x,y,r=20,c=GOLD)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;return (i?'L':'M')+f1(x+Math.cos(a)*q)+','+f1(y+Math.sin(a)*q)}).join('')}Z" fill="${c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
/* a classical building with columns (a court, a capitol, a mansion), centred on x, its steps at y */
const hall=(x,y,s=1,c='#f1ebdd',dome=false)=>`<g transform="translate(${x},${y}) scale(${s})">`+(dome?`<path d="M-50,-150Q-50,-214 0,-220Q50,-214 50,-150Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-6,-220V-238H6V-220" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`:'')+
 `<path d="M-110,-150L0,-${dome?170:196} 110,-150Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-104" y="-150" width="208" height="16" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+
 [-84,-50,-16,18,52,86].map(a=>`<rect x="${a-8}" y="-134" width="16" height="112" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')+`<rect x="-114" y="-22" width="228" height="12" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-124" y="-10" width="248" height="10" fill="${c}" stroke="${INK}" stroke-width="2.5"/></g>`;
/* a factory with a smoking chimney */
const factory=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0V-60L-50,-80V-60L-20,-80V-60L10,-80V-60H40V-130H60V0Z" fill="#b5654a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M50,-136Q64,-160 48,-180Q36,-200 54,-222" fill="none" stroke="#8a8f96" stroke-width="10" stroke-linecap="round" opacity=".7"/>${[-66,-36,-6,24].map(a=>`<rect x="${a}" y="-44" width="16" height="18" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
/* a cotton plant */
const cotton=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V-46M0,-26L-16,-40M0,-34L14,-50" stroke="#6b5a3a" stroke-width="3" fill="none"/>${[[-16,-42],[14,-52],[0,-50]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" fill="#fbf7ee" stroke="#8a7f6a" stroke-width="1.5"/><circle cx="${a-5}" cy="${b+3}" r="5" fill="#fbf7ee" stroke="#8a7f6a" stroke-width="1.2"/><circle cx="${a+5}" cy="${b+3}" r="5" fill="#fbf7ee" stroke="#8a7f6a" stroke-width="1.2"/>`).join('')}</g>`;
/* a cotton bale */
const bale=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-26" y="-34" width="52" height="34" rx="5" fill="#f3eee0" stroke="${INK}" stroke-width="2.5"/><path d="M-26,-23H26M-26,-11H26" stroke="#8a6a3a" stroke-width="2.5"/></g>`;
/* a sailing ship facing right, waterline at (x, y) */
const sail=(x,y,s=1,col=RED)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-56,0H56L40,26H-40Z" fill="#5b3a26" stroke="${INK}" stroke-width="2.5"/><path d="M0,2V-96" stroke="#3a2a20" stroke-width="4"/><path d="M5,-92L48,-16H5ZM-5,-80L-42,-16H-5Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="2.5"/><path d="M0,-96h30l-9,9 9,9h-30z" fill="${col}"/></g>`;
/* a steam train facing right */
const train=(x,y,s=1,c='#3a3f48')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0V-40H-60V-70H-30V-40H0V0Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-110,-40V-62H-86V-40" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="-56" width="110" height="56" rx="4" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/>${[28,58,88].map(a=>`<rect x="${a}" y="-46" width="20" height="18" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}${[-104,-70,-20,30,100].map(a=>`<circle cx="${a}" cy="4" r="13" fill="#2a2620" stroke="#8a8f96" stroke-width="3"/>`).join('')}<path d="M-138,0L-120,-24V0Z" fill="#8a8f96" stroke="${INK}" stroke-width="2"/></g>`;
/* an open book */
const book=(x,y,s=1,c='#7a2a18')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-50Q-40,-64 -84,-54V40Q-40,30 0,44Q40,30 84,40V-54Q40,-64 0,-50Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M0,-44Q-36,-58 -76,-48V32Q-36,22 0,36Q36,22 76,32V-48Q36,-58 0,-44Z" fill="#fbf6e8" stroke="${INK}" stroke-width="2"/><path d="M0,-44V36" stroke="${INK}" stroke-width="2"/>`+
 [-30,-14,2,18].map(v=>`<path d="M-64,${v}Q-36,${v-8} -10,${v-2}M10,${v-2}Q36,${v-8} 64,${v}" fill="none" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')+`</g>`;
/* balance scales, foot at (x, y); t tilts the beam in degrees (positive: the right pan goes down) */
const scales=(x,y,s=1,t=0,l='',r='')=>{const a=t*Math.PI/180,dx=Math.cos(a)*110,dy=Math.sin(a)*110;
 const pan=(px,py,c)=>`<path d="M${px},${py}L${f1(px-34)},${f1(py+70)}M${px},${py}L${f1(px+34)},${f1(py+70)}" stroke="${INK}" stroke-width="2"/><path d="M${f1(px-46)},${f1(py+70)}H${f1(px+46)}Q${f1(px+40)},${f1(py+92)} ${px},${f1(py+94)}Q${f1(px-40)},${f1(py+92)} ${f1(px-46)},${f1(py+70)}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
 return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-46,0H46L26,-16H-26Z" fill="#8a6a3a" stroke="${INK}" stroke-width="2.5"/><path d="M0,-16V-200" stroke="${INK}" stroke-width="8"/><path d="M0,-16V-200" stroke="#b08a4a" stroke-width="4"/>`+
 `<path d="M${f1(-dx)},${f1(-200-dy)}L${f1(dx)},${f1(-200+dy)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${f1(-dx)},${f1(-200-dy)}L${f1(dx)},${f1(-200+dy)}" stroke="#b08a4a" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-200" r="9" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`+
 pan(+f1(-dx),+f1(-200-dy),l||'#e6dcc4')+pan(+f1(dx),+f1(-200+dy),r||'#e6dcc4')+`</g>`};
/* a flag on a pole: the Stars and Stripes (us), the first Confederate flag (cs), Britain (gb), France (fr) */
const flag=(x,y,kind,w=96,h=60)=>{let f='';
 if(kind==='us')f=Array.from({length:7},(_,i)=>`<rect y="${f1(i*h/7)}" width="${w}" height="${f1(h/7)}" fill="${i%2?'#fbf7ee':RED}"/>`).join('')+`<rect width="${f1(w*.42)}" height="${f1(h*4/7)}" fill="#2f3f6b"/>`+[[8,8],[20,8],[32,8],[14,18],[26,18],[8,28],[20,28],[32,28]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.2" fill="#fbf7ee"/>`).join('');
 else if(kind==='cs')f=`<rect width="${w}" height="${h/3}" fill="${RED}"/><rect y="${h/3}" width="${w}" height="${h/3}" fill="#fbf7ee"/><rect y="${2*h/3}" width="${w}" height="${h/3}" fill="${RED}"/><rect width="${f1(w*.4)}" height="${f1(h*2/3)}" fill="#2f3f6b"/>`+Array.from({length:7},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/7;return `<circle cx="${f1(w*.2+Math.cos(a)*11)}" cy="${f1(h/3+Math.sin(a)*11)}" r="2.4" fill="#fbf7ee"/>`}).join('');
 else if(kind==='gb')f=`<rect width="${w}" height="${h}" fill="#2f3f6b"/><path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="#fbf7ee" stroke-width="10"/><path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="${RED}" stroke-width="4"/><path d="M${w/2},0V${h}M0,${h/2}H${w}" stroke="#fbf7ee" stroke-width="16"/><path d="M${w/2},0V${h}M0,${h/2}H${w}" stroke="${RED}" stroke-width="9"/>`;
 else if(kind==='fr')f=`<rect width="${w/3}" height="${h}" fill="#2f3f6b"/><rect x="${w/3}" width="${w/3}" height="${h}" fill="#fbf7ee"/><rect x="${2*w/3}" width="${w/3}" height="${h}" fill="${RED}"/>`;
 return `<g transform="translate(${x},${y})"><path d="M0,0V${h+80}" stroke="#5b4a3a" stroke-width="5"/><g transform="translate(2,0)">${f}<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2"/></g></g>`};
/* a log cabin */
const cabin=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,-70L0,-130 80,-70Z" fill="#8a6a4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[0,1,2,3,4,5].map(i=>`<rect x="-74" y="${-70+i*12}" width="148" height="12" rx="6" fill="#a8845a" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="-14" y="-46" width="28" height="46" fill="#5b4a3a" stroke="${INK}" stroke-width="2.5"/><rect x="34" y="-56" width="24" height="20" fill="#f3d98a" stroke="${INK}" stroke-width="2"/><rect x="40" y="-150" width="18" height="44" fill="#8a7a6a" stroke="${INK}" stroke-width="2.5"/></g>`;
/* a schoolhouse with a bell */
const school=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-90" y="-80" width="180" height="80" fill="#c4553a" stroke="${INK}" stroke-width="3"/><path d="M-104,-80L0,-140 104,-80Z" fill="#7a4a3a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-16" y="-170" width="32" height="34" fill="#f1ebdd" stroke="${INK}" stroke-width="2.5"/><path d="M-22,-170L0,-188 22,-170Z" fill="#7a4a3a" stroke="${INK}" stroke-width="2.5"/><path d="M-8,-142Q0,-162 8,-142Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><rect x="-16" y="-50" width="32" height="50" fill="#5b4a3a" stroke="${INK}" stroke-width="2.5"/>${[-66,40].map(a=>`<rect x="${a}" y="-62" width="26" height="28" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
/* an ironclad, low in the water, with a round turret */
const ironclad=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,0L-100,12H100L110,0Z" fill="#4a4f58" stroke="${INK}" stroke-width="2.5"/><rect x="-24" y="-34" width="48" height="34" rx="6" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/><circle cx="24" cy="-18" r="5" fill="${INK}"/><path d="M60,0V-24H70V0" fill="#3a3f48" stroke="${INK}" stroke-width="2"/></g>`;
/* a telegraph pole with wires */
const pole=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V-150M-30,-140H30M-24,-120H24" stroke="#6b4a2e" stroke-width="7" stroke-linecap="round"/><path d="M-120,-136Q-60,-124 -30,-140M30,-140Q70,-124 120,-136M-120,-116Q-60,-104 -24,-120M24,-120Q70,-104 120,-116" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
/* a rifle lying across */
const rifle=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,6L-60,-2H90" stroke="#6b4a2e" stroke-width="12" stroke-linecap="round"/><path d="M0,-4H120" stroke="#5b616b" stroke-width="6" stroke-linecap="round"/><path d="M120,-4H150" stroke="#8a8f96" stroke-width="3"/></g>`;
/* a stack of coins */
const coins=(x,y,n,c=GOLD)=>Array.from({length:n},(_,i)=>`<ellipse cx="${x}" cy="${y-i*9}" rx="22" ry="7" fill="${c}" stroke="#8a6512" stroke-width="2"/>`).join('');
/* a horizontal bar chart: rows of [label, value, colour] */
const hbars=(x0,y0,w,rows,max,rowh=60,bh=30)=>{let s='',L=[];rows.forEach(([t,v,c,vt],i)=>{const y=y0+i*rowh;s+=bar(x0,y,w,bh,v,max,c);L.push([x0-14,y+bh/2,t,'r']);L.push([x0+w*v/max+10,y+bh/2,vt||'','l'])});return [s,L]};

/* ---------- slide 1: three maps ---------- */
{
const fig=$('#m1'),cap=$('#cap1'),ft=$('#s1 .figt'),vb=V.NA,ov=$('.ov',fig),key=$('#key1');
const N={
 '1783':{ft:'1783: from the Atlantic to the Mississippi',yr:'1783',h:'A new nation in the East',
  p:'When Britain recognised its independence in 1783, the United States held the land from the Atlantic to the Mississippi. Spain held Florida, Louisiana and the whole South-west, Britain held Canada, and Russian fur traders had reached Alaska.',
  w:'Almost everything west of the Mississippi belonged to others. Within 65 years the United States would reach the Pacific.',wl:'What to notice:'},
 '1861':{ft:'1861: from sea to sea, and split in two',yr:'1861',h:'A divided nation',
  p:'The United States now reached the Pacific. But eleven Southern states had left the Union and formed the Confederate States of America. Four slave states on the border stayed loyal, and so did the territories of the West.',
  w:'The land won in the West had raised the question that split the country: would slavery spread into it?',wl:'What to notice:'},
 '1867':{ft:'1867: reunited, and larger than ever',yr:'1867',h:'Whole again',
  p:'The Union won the war in 1865, slavery was abolished, and the Southern states were being brought back into the Union. In 1867 the United States bought Alaska from Russia.',
  w:'In less than a century the United States had grown more than sixfold, and survived a war that nearly broke it apart.',wl:'What to notice:'}};
function show(v){
  let u='',l='';
  if(v==='1783'){
    u=base({},{can:BRIT,mex:SPAIN,rus:RUSS})+us83(USB,SPAIN)+['lp','tx45','mc48','gd53'].map(k=>rg(k,SPAIN)).join('')+rg('or46',TERR)+sp('ak',RUSS);
    l=M.lab(vb,[-80.5,37.2],'United States','tag up')+M.lab(vb,[-110,37.5],'Spanish','tag up')+M.lab(vb,[-104,57],'British','tag up')+M.lab(vb,[-152,64.5],'Russian traders','tag up')+M.lab(vb,[-120.5,45],'Oregon','tag');
    legend(key,[[USB,'United States'],[BRIT,'British'],[SPAIN,'Spanish'],[RUSS,'Russian']]);
  }else if(v==='1861'){
    const f=k=>CSA11.includes(k)?CSA:BORDER.includes(k)?BOR:k==='wv'?BOR:FREE61.includes(k)?UNI:k==='ak'?RUSS:TERRB;
    u=base(f,{can:BRIT,rus:RUSS});
    l=M.lab(vb,[-80,42.3],'Union','tag up')+M.lab(vb,[-88,32.2],'Confederacy','tag up')+M.lab(vb,[-108,42],'Territories','tag')+M.lab(vb,[-104,57],'British','tag up')+M.lab(vb,[-152,64.5],'Russian','tag up')+M.lab(vb,[-104,27],'Mexico','tag');
    legend(key,[[UNI,'Union states'],[BOR,'Border states (Union)'],[TERRB,'Territories (Union)'],[CSA,'Confederate states']]);
  }else{
    u=base(()=>USB,{can:BRIT,rus:RUSS});
    l=M.lab(vb,[-97,39],'United States','tag up')+M.lab(vb,[-152,64.5],'Alaska','tag up')+M.lab(vb,[-104,57],'Canada','tag up')+M.lab(vb,[-104,27],'Mexico','tag');
    legend(key,[[USB,'United States'],[BRIT,'British'],[RUSS,'Russian']]);
  }
  M.build(fig,vb,u,'',{lines:v!=='1867'});ov.innerHTML=l;M.place(ov,vb);
  ft.textContent=N[v].ft;say(cap,N[v]);
}
opts($('#era1'),show);show('1783');
}

/* ---------- slide 2: to the Mississippi ---------- */
{
const sl=$('#s2'),G=stage(2),vb=V.EAST;
const S=[
 {lab:'1776',ft:'1776: thirteen states on the Atlantic coast',h:'Thirteen states declare independence',
  p:'The thirteen colonies declared their independence on 4 July 1776. They lay between the Atlantic and the Appalachian mountains: in 1763 Britain had forbidden its colonists to settle beyond them.',
  w:'The new nation was small, but its people were already looking west, across the mountains.'},
 {lab:'1783',ft:'1783: the United States reaches the Mississippi',h:'The Treaty of Paris',
  p:'At the end of the War of Independence, Britain recognised the United States and gave it all the land between the Appalachians and the Mississippi, from the Great Lakes south to Florida. Britain kept Canada. Spain held Florida and Louisiana, beyond the river.',
  w:'The United States now had room to grow. The land north-west of the Ohio river had no states yet, so Congress would govern it.'},
 {lab:'1787',ft:'1787: the North West Territory, where slavery was banned',h:'The Northwest Ordinance',
  p:'In 1787 Congress organised the land north of the Ohio and west of Pennsylvania as the North West Territory. It was to be divided into new states, equal to the old ones, and slavery was banned there. Ohio, Indiana, Illinois, Michigan and Wisconsin grew out of it.',
  w:'New land would become new states, not colonies. And the Ohio river became a line between free land to the north and slave land to the south.'}];
chain(sl,S,i=>{
  const L=M.lab(vb,[-75.6,46.2],'British Canada','tag')+M.lab(vb,[-94.4,36.2],'Spanish<br>Louisiana','tag two');
  if(i===0)G.map(vb,base({},{can:BRIT,mex:SPAIN})+us83(BRIT,BRIT)+['lp','tx45'].map(k=>rg(k,SPAIN)).join('')+`<g clip-path="url(#clipEast)">${THIRTEEN.map(k=>sp(k,USB)).join('')}</g>`,'',
    L+M.lab(vb,[-77.6,37.6],'Thirteen states','tag up')+M.lab(vb,[-86,36],'British','tag')+M.lab(vb,[-82.6,28.6],'British Florida','tag')+M.mk('philadelphia','Philadelphia','r'),{hi:[]});
  else G.map(vb,base({},{can:BRIT,mex:SPAIN})+us83(USB,SPAIN)+['lp','tx45'].map(k=>rg(k,SPAIN)).join('')+(i===2?NWT.map(k=>sp(k,NWTF)).join('')+rg('mne',NWTF)+NWT.map(k=>hx(A.S[k],'hatchW')).join('')+hx(A.R2.mne,'hatchW'):''),'',
    L+(i===1?M.lab(vb,[-82,37.2],'United States','tag up')+M.lab(vb,[-92.3,41.6],'Mississippi','tag','#1f3f7a'):M.lab(vb,[-86.5,42.2],'North West Territory','tag')+M.lab(vb,[-81.2,34.5],'United States','tag up')+M.lab(vb,[-86.3,37.5],'Ohio river','tag','#1f3f7a'))+
    M.lab(vb,[-82.6,28.6],'Spanish Florida','tag'),{hi:i===1?['miss']:['ohio']});
});
}

/* ---------- slide 3: Louisiana ---------- */
{
const sl=$('#s3'),G=stage(3),vb=V.US,RIV=vLL(-96,28.4,-79,41.8);
const LC=['stlouis',[-94.6,39.1],[-95.9,41.3],[-96.4,42.5],[-98.4,43.0],[-100.35,44.37],[-101.3,47.3],[-104.0,48.0],[-108.5,47.6],[-111.3,47.5],[-111.5,45.9],[-113.4,44.97],[-114.0,45.7],[-114.58,46.63],[-115.94,46.38],[-117.02,46.42],[-119.1,46.23],[-121.18,45.6],[-122.7,45.6],[-123.88,46.13]];
const FLAT=['pittsburgh',[-80.61,40.36],[-80.72,40.06],[-81.56,39.27],[-82.45,38.42],[-82.99,38.73],'cincinnati','louisville',[-87.57,37.97],[-88.6,37.08],[-89.18,37.0],[-89.6,36.0],'memphis',[-90.9,34.0],[-90.88,32.35],[-91.4,31.56],[-91.15,30.45],'neworleans',[-89.25,29.15]];
const S=[
 {lab:'1800',ft:'1800: Spain hands Louisiana back to France',h:'Napoleon takes back Louisiana',
  p:'France had given Louisiana to Spain in 1762. In 1800 Napoleon made Spain return it in a secret treaty. He planned a new French empire in America, fed by Louisiana and built on the sugar island of Saint-Domingue.',
  w:'A weak Spain on the Mississippi did not worry the Americans. Napoleon’s France did.'},
 {lab:'1802',ft:'1802: New Orleans, the gate of the West',h:'The river and the port',
  p:'Farmers west of the Appalachians floated their grain, pork and whiskey down the Ohio and the Mississippi to New Orleans, to be shipped on from there. In 1802 the Spanish officials who still ran the port took away the Americans’ right to store their goods there for shipping.',
  w:'President Thomas Jefferson sent envoys to Paris to buy New Orleans, so that the West’s trade could not be cut off again.'},
 {lab:'1803',ft:'1803: the whole of Louisiana for $15 million',h:'Napoleon sells it all',
  p:'Napoleon’s army had failed to retake Saint-Domingue, and war with Britain was about to begin again. In April 1803 he offered the Americans not just New Orleans but the whole of Louisiana: about 2.1 million square km for $15 million. Why he sold is told in The French Revolution.',
  w:'For less than three cents an acre, the United States doubled in size and won the whole Mississippi.'},
 {lab:'1804',yr:'1804–1806',ft:'1804 to 1806: Lewis and Clark cross the continent',h:'Exploring the new land',
  p:'Jefferson sent Meriwether Lewis and William Clark up the Missouri from St Louis. Helped by a Shoshone woman, Sacagawea, they crossed the Rocky Mountains and followed the Columbia river to the Pacific in 1805, and came back in 1806.',
  w:'They mapped the West and gave the United States a claim to the Oregon Country, beyond the Rockies.'}];
chain(sl,S,i=>{
  if(i===1){G.map(RIV,base({},{mex:SPAIN})+us83(USB,SPAIN)+rg('lp',FRANCE),rt(FLAT,'',''),
    M.lab(RIV,[-84.3,36.3],'United States','tag up')+M.lab(RIV,[-93.4,37.0],'French Louisiana','tag')+M.lab(RIV,[-83.4,29.2],'Spanish Florida','tag')+M.lab(RIV,[-85.3,39.25],'Ohio','tag','#1f3f7a')+M.lab(RIV,[-89.4,33.4],'Mississippi','tag','#1f3f7a')+
    M.mk('pittsburgh','Pittsburgh','t')+M.mk('cincinnati','Cincinnati','t')+M.mk('neworleans','New Orleans','l','port')+M.lab(RIV,[-88.2,28.8],'to the sea','sea'),{hi:['ohio','miss']});return}
  const lp=i===0?FRANCE:ACQ.lp;
  G.map(vb,base({},{can:BRIT,mex:SPAIN})+us83(USB,SPAIN)+rg('lp',lp)+['tx45','mc48','gd53'].map(k=>rg(k,SPAIN)).join('')+rg('or46',TERR),i===3?rt(LC,'b'):'',
    M.lab(vb,[-78,35.6],'United States','tag up')+M.lab(vb,[-99.5,43.3],i===0?'French Louisiana':'Louisiana Purchase, 1803','tag up')+M.lab(vb,[-111,33.5],'Spanish','tag up')+(i===3?'':M.lab(vb,[-119.8,43.4],'Oregon Country','tag'))+
    M.mk('neworleans','New Orleans','r','port')+(i===3?M.mk('stlouis','St Louis','b')+M.mk([-123.88,46.13],'Pacific, 1805','b'):''),{hi:i===3?['misso']:['miss']});
});
}

/* ---------- slide 4: Florida ---------- */
{
const sl=$('#s4'),G=stage(4),FLA=vLL(-93.6,24.3,-79.2,33.6),vb=V.US;
const JACK=[[-84.6,31.05],[-84.35,30.6],[-84.2,30.2],[-83.6,30.05],[-83.15,30.0]],JACK2=[[-84.6,31.0],[-85.6,30.9],[-86.6,30.7],[-87.15,30.48]];
const S=[
 {lab:'1565',ft:'1565: St Augustine, a Spanish fort on the Atlantic',h:'Spanish Florida',
  p:'Spain founded St Augustine in 1565. It is the oldest town founded by Europeans in the United States today. Florida was Spanish for almost two hundred years, British from 1763 to 1783, and then Spanish again.',
  w:'By 1800 Spain was too weak to settle or defend Florida, and its border with Georgia was open.'},
 {lab:'1810',yr:'1810–1813',ft:'1810 to 1813: West Florida is taken piece by piece',h:'Nibbling at the coast',
  p:'The United States said that the Gulf coast west of the Perdido river had been part of Louisiana. In 1810 American settlers round Baton Rouge rebelled against Spain and the United States took over their district; in 1813 American troops occupied Mobile.',
  w:'Only the peninsula and the land round Pensacola were left to Spain.'},
 {lab:'1818',ft:'1818: Andrew Jackson marches into Florida',h:'The Seminole War',
  p:'Along the border there was fighting between American settlers and the Seminole people, who sheltered escaped slaves. In 1818 General Andrew Jackson led an army into Spanish Florida, burnt Seminole villages and seized the Spanish posts at St Marks and Pensacola.',
  w:'Spain saw that it could not hold Florida. It was better to sell it than to lose it for nothing.'},
 {lab:'1819',ft:'1819: Florida is handed over, and a border drawn to the Pacific',h:'The Florida Purchase Treaty',
  p:'In the treaty made by John Quincy Adams and the Spanish minister Luis de Onís, Spain gave up East and West Florida. The United States paid nothing to Spain, but took over up to $5 million of its own citizens’ claims against Spain. The treaty also drew the border between the United States and New Spain, from the Gulf of Mexico to the Pacific.',
  w:'Florida rounded off the east. And for the first time the United States had a border that ran to the Pacific Ocean.'}];
chain(sl,S,i=>{
  if(i===3){G.map(vb,base({},{can:BRIT,mex:SPAIN})+us83(USB,ACQ.fl19)+rg('lp',USB)+['tx45','mc48','gd53'].map(k=>rg(k,SPAIN)).join('')+rg('or46',TERR),hl(LINE1819,'blk'),
    M.lab(vb,[-82,37],'United States','tag up')+M.lab(vb,[-81.6,28.3],'Florida, 1819','tag')+M.lab(vb,[-111,34],'New Spain','tag up')+M.lab(vb,[-117.5,42.7],'line of 1819','sea')+M.lab(vb,[-120.5,45],'Oregon Country','tag'),{});return}
  const fl=i===0?{}:null;
  const u=i===0?base({fl:SPAIN},{mex:SPAIN}):base({},{mex:SPAIN})+us83(USB,i===1?USB:SPAIN)+(i>=1?sp('fl',SPAIN):'')+rg('lp',USB);
  G.map(FLA,u,i===2?rt(JACK)+rt(JACK2):'',
    M.lab(FLA,[-81.4,28.0],'Spanish Florida','tag')+M.mk('staugustine','St Augustine','l')+
    (i===1?M.mk('baton','Baton Rouge','b')+M.mk('mobile','Mobile','b')+M.lab(FLA,[-90.0,31.3],'taken 1810–1813','tag',ACQ.us83):'')+
    (i===2?M.mk([-84.2,30.15],'St Marks','b','war')+M.mk('pensacola','Pensacola','b','war')+M.lab(FLA,[-83.2,32.6],'Georgia','tag')+M.lab(FLA,[-85.5,31.6],'Jackson, 1818','tag','#b3312c'):'')+
    (i>0?M.lab(FLA,[-86.2,33.2],'United States','tag up'):''),{});
});
}

/* ---------- slide 5: free states and slave states ---------- */
{
const sl=$('#s5'),G=stage(5),vb=V.EAST,W=vLL(-104.5,26,-66.5,47.5);
const NORTH=['nh','vt','ma','ri','ct','ny','nj','pa','me'];
const COT=[[[-81.8,33.6],[-84.5,33.2],[-87.2,32.6],[-89.8,32.3],[-91.5,31.2]],[[-80.5,34.6],[-83.5,34.6],[-86.4,34.4],[-88.7,34.2]]];
const S=[
 {lab:'1619',ft:'1619 to 1776: slavery in all thirteen colonies',h:'Slavery comes to the colonies',
  p:'In 1619 a ship brought about twenty Africans to Virginia, the first recorded in the English colonies. Over the next century and a half slavery became legal in all thirteen colonies. Most enslaved people worked on the tobacco and rice plantations of the South.',
  w:'By 1776 about one person in five in the colonies was enslaved.'},
 {lab:'1787',ft:'1787: a Constitution that protected slavery',h:'A compromise in the Constitution',
  p:'The Constitution did not use the word slavery, but it protected it. Three-fifths of the enslaved were counted when seats in Congress were shared out between the states. The slave trade from Africa could go on until 1808, and escaped slaves had to be returned.',
  w:'The South gained extra seats for people who had no vote. The Union was made by leaving slavery alone.'},
 {lab:'1804',yr:'1780–1804',ft:'1780 to 1804: the Northern states end slavery',h:'Free states in the North',
  p:'Starting with Pennsylvania in 1780, the Northern states passed laws to end slavery, most of them step by step. By 1800 six of the original states had acted, and New Jersey followed in 1804. Slavery had already been banned in the North West Territory.',
  w:'The border between Pennsylvania and Maryland, the Mason–Dixon line, became the line between free North and slave South.'},
 {lab:'1808',yr:'1793–1820',ft:'1793 to 1820: cotton carries slavery west',h:'Cotton spreads slavery',
  p:'Congress banned the import of slaves from 1808. But the cotton gin of 1793, told in The Industrial Revolution, had made cotton pay, and planters moved west into Alabama, Mississippi and Louisiana with the people they enslaved. Their number rose from about 700,000 in 1790 to 1.5 million in 1820.',
  w:'In the South slavery was spreading, not dying out.'},
 {lab:'1820',ft:'1820: the Missouri Compromise',h:'Twelve free states and twelve slave states',
  p:'In 1819 there were eleven free states and eleven slave states, so each side had the same number of votes in the Senate. Missouri asked to join as a slave state. In 1820 Congress agreed: Missouri would be a slave state and Maine a free one, and slavery was banned in the rest of the Louisiana Purchase north of 36°30′.',
  w:'The balance in the Senate was kept, and a line was drawn across the West. But every new state would reopen the quarrel.'}];
chain(sl,S,i=>{
  if(i===1){G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+card(30,40,320,250)+[0,1,2,3,4].map(j=>slave(78+j*56,230,.9,{k:j})).join('')+
     `<path d="M50,262H330" stroke="${INK}" stroke-width="3"/><path d="M62,272H275" stroke="#2f4f93" stroke-width="10" stroke-linecap="round"/>`+
     card(390,40,300,100,'#fbf6e8')+card(390,165,300,100,'#fbf6e8')+card(390,290,300,90,'#fbf6e8'),
     labs([[190,72,'Five enslaved people…','hd'],[190,316,'…counted as three<small>for seats in Congress</small>','sm'],[540,90,'Slave trade from Africa<small>allowed until 1808</small>'],[540,215,'Escaped slaves<small>must be returned</small>'],[540,335,'The word ‘slavery’<small>never used</small>']]));
     $$('#d5 svg [data-k="3"],#d5 svg [data-k="4"]').forEach(g=>g.setAttribute('opacity','.35'));return}
  if(i===4){
    const f12=['me','nh','vt','ma','ri','ct','ny','nj','pa','oh','in','il'],s12=['de','md','va','wv','nc','sc','ga','ky','tn','la','ms','al','mo'];
    const N36=polyLL([[-120,36.5],[-89,36.5],[-89,50],[-120,50]]);
    G.map(W,base(k=>f12.includes(k)?FREE:s12.includes(k)?SLAVE:['mi','wi'].includes(k)?TERRB:k==='fl'?TERR:null,{can:BRIT,mex:SPAIN,extra:rg('lp',TERR)+`<g clip-path="url(#kN)">${rg('lp',TERRB)}</g>`+rg('mne',TERRB)+sp('mo',SLAVE)+sp('la',SLAVE)+['tx45','mc48','gd53'].map(k=>rg(k,SPAIN)).join('')}),
      hl([[-89.5,36.5],[-100,36.5]],'',.4),
      M.lab(W,[-75.8,43.4],'Free states','tag up')+M.lab(W,[-82.3,33.6],'Slave states','tag up')+lab(W,'mo','Missouri: slave')+M.lab(W,[-67.6,46.6],'Maine: free','tag')+
      M.lab(W,[-97.5,41.8],'slavery banned','tag','#1f3f7a')+M.lab(W,[-96.8,35.4],'slavery allowed','tag','#8a3a1a')+M.lab(W,[-99.6,36.9],'36°30′','tag','#b3312c'),{clip:{kN:N36}});return}
  const fr=i===0?[]:NORTH,nw=i>=2;
  G.map(vb,base(k=>fr.includes(k)?FREE:(i===0?null:['de','md','va','wv','nc','sc','ga','ky','tn'].includes(k)?SLAVE:null),{can:BRIT,mex:SPAIN,
     extra:(i===0?`<g clip-path="url(#clipEast)">${THIRTEEN.map(k=>sp(k,SLAVE)).join('')}</g>`:'')+(nw?NWT.map(k=>sp(k,TERRB)).join('')+rg('mne',TERRB):'')+(i===3?['al','ms'].map(k=>sp(k,SLAVE2)).join('')+sp('la',SLAVE):i===2?['al','ms'].map(k=>sp(k,SLAVE2)).join(''):'')}),
    i===3?COT.map(p=>rt(p)).join(''):'',
    (i===0?M.lab(vb,[-80.6,34.4],'Thirteen colonies','tag up')+M.mk([-76.3,37.0],'Virginia, 1619','b'):
     M.lab(vb,[-75.6,43.3],'Free states','tag up')+M.lab(vb,[-80.2,35.2],'Slave states','tag up')+M.lab(vb,[-86.8,42.4],'Free territory','tag','#1f3f7a')+
     (i===2?M.lab(vb,[-77.6,39.45],'Mason–Dixon line','tag','#1f3f7a'):'')+(i===3?M.lab(vb,[-87.6,31.4],'cotton','tag','#b3312c')+M.mk('neworleans','New Orleans','b','port'):'')),{});
});
}

/* ---------- slide 6: North and South ---------- */
{
const fig=$('#d6'),cap=$('#cap6'),ft=$('#s6 .figt');fig.classList.add('dg');
const half=`<rect width="720" height="400" fill="${BG0}"/><rect x="360" width="360" height="400" fill="#e6dcc6"/><path d="M360,0V400" stroke="${INK}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>`;
const HD=[[180,28,'The North','hd blu'],[540,28,'The South','hd red']];
const N={
 work:{ft:'Work: factories and free workers, plantations and slaves',h:'Two ways of making a living',
  p:'In the North, mills and workshops, railways and busy farms employed free men and women for wages, many of them immigrants. In the South most wealth came from plantations of cotton, tobacco and rice, worked by enslaved people.',
  w:'The North no longer needed slaves; the South could not imagine its economy without them.',
  svg:()=>half+factory(150,300,1.05)+[0,1,2].map(j=>worker(250+j*34,320,.62)).join('')+coins(300,350,4)+`<path d="M360,330H720" stroke="#8a7a5a" stroke-width="3"/>`+[0,1,2,3,4,5].map(j=>cotton(400+j*50,330,.9)).join('')+[0,1,2].map(j=>slave(430+j*80,340,.62,{arms:'bend'})).join('')+planter(660,345,.68),
  L:[[180,366,'Factories, and free<small>workers paid wages</small>'],[540,372,'Plantations worked<small>by the enslaved</small>']]},
 towns:{ft:'Cities in 1860: the North’s were far bigger',h:'Cities and railways',
  p:'By 1860 New York had about 810,000 people, Philadelphia about 570,000 and Boston about 180,000. New Orleans, the largest city of the states that would form the Confederacy, had about 170,000; Charleston had about 40,000 and Richmond fewer.',
  w:'Cities meant workshops, banks, newspapers and railways. In 1861 they would also mean soldiers and supplies.',
  svg:()=>{const rows=[['New York',810,'#2f4f93'],['Philadelphia',570,'#2f4f93'],['Boston',180,'#2f4f93'],['New Orleans',170,'#8e939c'],['Charleston',40,'#8e939c'],['Richmond',38,'#8e939c']];
   return `<rect width="720" height="400" fill="${BG0}"/>`+rows.map(([t,v,c],j)=>bar(230,70+j*52,330,30,v,820,c)).join('')},
  L:()=>{const rows=[['New York','810,000',810],['Philadelphia','570,000',570],['Boston','180,000',180],['New Orleans','170,000',170],['Charleston','40,000',40],['Richmond','38,000',38]];
   return [[360,30,'People in some large cities, 1860','hd']].concat(rows.flatMap(([t,v,n],j)=>[[216,85+j*52,t,'r'+(j<3?' blu':' red')],[240+330*n/820,85+j*52,v,'l sm']]))}},
 trade:{ft:'Trade: tariffs for the North, free trade for the South',h:'Tariffs or free trade?',
  p:'Northern factories wanted high duties on British cloth and iron, so that Americans would buy their goods instead. The South sold most of its cotton to Britain and bought manufactured goods in return, so it wanted low duties and free trade.',
  w:'A tariff that helped the North cost the South money. The quarrel over tariffs became a quarrel over the powers of the federal government.',
  svg:()=>half+factory(110,300,.9)+`<rect x="236" y="150" width="26" height="170" fill="#8a6a4a" stroke="${INK}" stroke-width="2.5"/>`+arr('M340,250H276','#b3243b',6,'ahr')+cross(300,250,14,5)+
   sail(470,300,.95,'#2f3f6b')+bale(420,290,.8)+arr('M520,250Q600,200 690,230','#2f4f93',5)+arr('M690,280Q600,330 530,300','#2f4f93',5),
  L:[[249,128,'tariff wall','sm'],[130,355,'Duties keep British<small>goods dear</small>'],[560,90,'Free trade'],[608,190,'cotton to Britain','sm'],[608,345,'cheap goods back','sm']]},
 values:{ft:'Values: getting on, and honour',h:'Two societies',
  p:'Northerners moved easily from farm to town and from job to job, and prized wealth, business skill, liberty and free labour. Southern society was led by planter families who prized honour, good manners and chivalry, and looked down on trade.',
  w:'Each side came to see the other as a threat to its whole way of life.',
  svg:()=>half+train(140,320,.75)+gent(270,330,.95,{arms:'one'})+worker(310,330,.85)+hall(540,340,.95,'#f6f1e4')+planter(430,350,.95)+man(650,350,.9,{coat:'#8a4a6a',robe:true,hat:'bonnet'}),
  L:[[180,366,'wealth, business,<small>free labour</small>'],[540,376,'honour and chivalry']]}};
function show(v){
  const n=N[v];scene(fig,720,400,n.svg());const L=(typeof n.L==='function'?n.L():n.L);
  $('.ov',fig).innerHTML=labs((v==='towns'?[]:HD).concat(L))([0,0,720,400]);
  ft.textContent=n.ft;say(cap,n);
}
opts($('#ns6'),show);show('work');
}

/* ---------- slide 7: state rights ---------- */
{
const sl=$('#s7'),G=stage(7),vb=vLL(-86,30.6,-74.5,40.5);
const S=[
 {lab:'1787',ft:'The Union: powers shared between the federal government and the states',h:'Two levels of government',
  p:'Under the Constitution the federal government in Washington dealt with defence, foreign affairs, trade between the states and money. Each state kept its own government for almost everything else, slavery included. Federal laws were ‘the supreme law of the land’, but many Southerners held that the states, which had made the Union, could judge whether a federal law went too far.',
  w:'Where federal power ended and state rights began was never settled. Each new quarrel reopened it.'},
 {lab:'1828',ft:'1828: a tariff that helped the North and hurt the South',h:'The ‘Tariff of Abominations’',
  p:'In 1828 Congress raised the duties on imported cloth, iron and other goods. Northern factories were shielded from British competition. The South, which sold its cotton abroad and bought most of its goods, paid more. Southerners called it the Tariff of Abominations.',
  w:'To the South, a law that taxed one region to help another proved that federal power had to be limited.'},
 {lab:'1832',ft:'1832: South Carolina declares a federal law void',h:'Nullification',
  p:'Led by John C. Calhoun, South Carolina declared the tariffs of 1828 and 1832 ‘null and void’ inside the state, and threatened to leave the Union if force was used against it.',
  w:'This was state rights in action: a state claiming the right to cancel a federal law, and even to secede.'},
 {lab:'1833',ft:'1833: a lower tariff, and a warning',h:'Jackson and the compromise',
  p:'President Andrew Jackson declared that no state could cancel a federal law or leave the Union, and Congress gave him power to use the army to collect the duties. At the same time a compromise tariff lowered the duties step by step, and South Carolina backed down.',
  w:'The crisis passed, but the question was only put off. In 1860 South Carolina would be the first state to secede.'}];
chain(sl,S,i=>{
  if(i===2){G.map(vb,base(k=>k==='sc'?SLAVE:EAST26.includes(k)?TERR:null),'',lab(vb,'sc','South Carolina','#7a2a10')+M.mk('charleston','Charleston','r')+M.mk('washington','Washington','r','cap')+M.lab(vb,[-79.6,31.4],'“null and void”','tag','#b3312c'),{});return}
  if(i===0)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+hall(360,205,.6,'#f1ebdd',true)+[0,1,2,3,4,5].map(j=>`<g transform="translate(${80+j*112},318)"><rect x="-38" y="-46" width="76" height="46" fill="#e6dcc4" stroke="${INK}" stroke-width="2.5"/><path d="M-44,-46L0,-70 44,-46Z" fill="#c9b68f" stroke="${INK}" stroke-width="2.5"/></g>`).join('')+
    arr('M290,215Q200,236 140,250','#2f4f93',4)+arr('M430,215Q520,236 580,250','#2f4f93',4),
    labs([[360,26,'The federal government','hd blu'],[130,100,'defence, foreign affairs,<small>trade, money</small>','sm'],[360,362,'The states: everything else,<small>slavery included</small>'],[600,100,'‘the supreme<small>law of the land’</small>','sm']]));
  else if(i===1)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+sail(100,250,.85,'#2f3f6b')+`<rect x="236" y="120" width="30" height="200" fill="#8a6a4a" stroke="${INK}" stroke-width="3"/>`+arr('M168,200H226','#b3243b',6,'ahr')+factory(400,300,.8)+planter(620,310,1)+coins(560,320,5),
    labs([[100,310,'British cloth<small>and iron</small>'],[251,100,'higher duties'],[400,345,'Northern factories<small>protected</small>','blu'],[612,362,'Southern buyers<small>pay more</small>','red']]));
  else G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+man(160,320,1.05,{coat:'#1d1d22',legs:'#1d1d22',hair:'#e8e2d0',arms:'one'})+yank(280,320,.85)+
    `<path d="M420,330H700" stroke="${INK}" stroke-width="3"/>`+[0,1,2,3,4].map(j=>`<rect x="${440+j*52}" y="${130+j*36}" width="44" height="${200-j*36}" fill="${j===0?'#b3243b':'#d99a6a'}" stroke="${INK}" stroke-width="2"/>`).join(''),
    labs([[200,60,'Jackson:<small>the Union cannot be broken</small>','blu'],[210,365,'The Force Bill:<small>the army may collect duties</small>','sm'],[560,90,'The compromise tariff:<small>duties lowered step by step</small>']]));
});
}

/* ---------- slide 8: abolitionists and the South's defence ---------- */
{
const sl=$('#s8'),G=stage(8),vb=vLL(-92,33,-70.5,46.5);
const UGR=[[[-76.2,38.6],'philadelphia','newyork',[-73.8,42.7],[-77.6,43.15],[-79.24,43.16]],[[-85.2,37.6],'cincinnati',[-83.0,40.0],[-83.05,42.33],[-82.9,42.6]],[[-90.4,38.2],[-90.1,41.6],'chicago',[-86.5,42.2],[-83.3,42.4]]];
const S=[
 {lab:'1831',ft:'1831: The Liberator demands an end to slavery, at once',h:'William Lloyd Garrison',
  p:'In Boston, William Lloyd Garrison started a newspaper, The Liberator, that called for every slave to be freed at once, without payment to the owners. In 1833 he helped to found the American Anti-Slavery Society.',
  w:'Earlier critics had hoped slavery would fade away slowly. The abolitionists made it a burning moral question.'},
 {lab:'1845',ft:'1845: a man who escaped from slavery tells his story',h:'Frederick Douglass',
  p:'Frederick Douglass escaped from slavery in Maryland in 1838. His life story, published in 1845, and his speeches showed Northern audiences what slavery was like from the inside.',
  w:'Douglass became the best-known Black leader of the century. People who had never seen a plantation now heard a witness.'},
 {lab:'1850s',ft:'The Underground Railroad: secret roads to freedom',h:'Escapes to the North',
  p:'A network of free Black people and white sympathisers hid escaping slaves and guided them north, often all the way to Canada. Harriet Tubman, who escaped from Maryland in 1849, went back again and again to lead others out.',
  w:'Every escape was a loss of property to the owners, and they demanded that the North send runaways back.'},
 {lab:'The South',ft:'The South’s defence of slavery',h:'‘A positive good’',
  p:'Southern leaders defended slavery on three grounds. Economic: cotton, the country’s largest export, depended on slave labour. Political: the Constitution protected slaves as property and left slavery to the states. Moral: men such as John C. Calhoun claimed that slavery was ‘a positive good’ that cared for the enslaved.',
  w:'The two sides were no longer arguing about how to end slavery, but about whether it was right or wrong. That left little room for compromise.'}];
chain(sl,S,i=>{
  if(i===2){G.map(vb,base(k=>['de','md','va','wv','nc','ky','tn','mo','ar','sc','ga','al','ms','la','tx','fl'].includes(k)?SLAVE:['me','nh','vt','ma','ri','ct','ny','nj','pa','oh','in','il','mi','wi','ia','mn'].includes(k)?FREE:null,{can:'#cfe0c4'}),UGR.map(p=>rt(p,'g')).join(''),
    M.lab(vb,[-80,44.9],'Canada: freedom','tag','#1f6f4a')+M.lab(vb,[-78,41.3],'Free states','tag up')+M.lab(vb,[-83,35.2],'Slave states','tag up')+M.mk('philadelphia','Philadelphia','r')+M.mk('cincinnati','Cincinnati','b'),{});return}
  if(i===0)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><g transform="rotate(-3 470 200)"><rect x="330" y="60" width="290" height="280" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/><rect x="345" y="75" width="260" height="56" fill="${INK}"/>${Array.from({length:8},(_,j)=>`<path d="M350,${168+j*20}H${j%3===2?470:600}" stroke="#8a7f6a" stroke-width="4"/>`).join('')}</g>`+gent(170,330,1.15,{arms:'one',specs:true,hat:''}),
    labs([[474,100,'THE LIBERATOR','dk hd'],[474,150,'Immediate emancipation','sm'],[170,370,'William Lloyd Garrison']]));
  else if(i===1)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><rect x="250" y="250" width="70" height="90" fill="#8a6a4a" stroke="${INK}" stroke-width="3"/>`+man(285,250,1.15,{coat:'#2a2a30',legs:'#2a2a30',skin:SKD,hair:'#2a2a2a',beard:'#2a2a2a',arms:'one'})+[0,1,2,3,4].map(j=>gent(440+j*56,350,.8,{flip:true,hat:j%2?'top':''})).join('')+book(100,300,.8),
    labs([[300,370,'Frederick Douglass'],[100,370,'his life story<small>1845</small>','sm'],[560,370,'Northern audiences','sm']]));
  else G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><path d="M60,110L360,40 660,110Z" fill="#c9b68f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`+[145,360,575].map(x=>`<rect x="${x-80}" y="110" width="160" height="200" fill="#f1ebdd" stroke="${INK}" stroke-width="3"/>`).join('')+`<rect x="40" y="310" width="640" height="20" fill="#c9b68f" stroke="${INK}" stroke-width="3"/>`,
    labs([[360,86,'Slavery','hd'],[145,150,'Economic','blu'],[145,195,'cotton depends','sm'],[145,217,'on slave labour','sm'],[360,150,'Political','blu'],[360,195,'slaves are property;','sm'],[360,217,'slavery is a matter','sm'],[360,239,'for the states','sm'],[575,150,'Moral','blu'],[575,195,'slavery is','sm'],[575,217,'‘a positive good’','sm'],[360,370,'How Southern leaders defended slavery']]));
});
}

/* ---------- slide 9: Texas ---------- */
{
const sl=$('#s9'),G=stage(9),vb=vLL(-108,25.4,-91.5,38.6);
const IN=[[[-92.8,32.6],[-95.2,31.0],[-96.1,29.8]],[[-93.5,33.6],[-95.6,32.6],[-96.8,31.0]]];
const S=[
 {lab:'1821',ft:'1821: Mexico wins its independence, and invites settlers',h:'Americans in Mexican Texas',
  p:'Mexico won its independence from Spain in 1821, and Texas was part of it. To fill the empty land, Mexico let Stephen F. Austin bring in American settlers. Many were cotton planters from the South, who brought their slaves with them.',
  w:'By the 1830s the Americans in Texas far outnumbered the Mexicans.'},
 {lab:'1830',yr:'1829–1835',ft:'1829 to 1835: Mexico tightens its grip',h:'Quarrels with Mexico',
  p:'Mexico abolished slavery in 1829 and in 1830 tried to stop more Americans settling in Texas. In 1835 President Antonio López de Santa Anna set aside the federal constitution and ruled from Mexico City.',
  w:'The Texans saw their slaves, their trade and their self-government threatened.'},
 {lab:'1836',ft:'1836: the Texas Revolution',h:'The Alamo and San Jacinto',
  p:'Texas declared its independence on 2 March 1836. Santa Anna’s army stormed the Alamo, a mission at San Antonio, and killed all its defenders. In April Sam Houston’s army beat and captured Santa Anna at San Jacinto.',
  w:'Texas became an independent republic, the Lone Star Republic. Mexico never recognised it.'},
 {lab:'1845',ft:'1845: Texas joins the Union as the 28th state',h:'Annexation',
  p:'Most Texans wanted to join the United States, but many Northerners did not want another slave state, and annexation was put off for nine years. After James K. Polk, who wanted Texas, won the election of 1844, Congress voted to annex it. Texas became the 28th state in December 1845.',
  w:'Texas came in as a slave state, with its claim to the Rio Grande. Mexico broke off relations: war was coming.'}];
chain(sl,S,i=>{
  const mex=i<2,tx=i===2?ACQ.tx45:i===3?ACQ.tx45:SPAIN;
  G.map(vb,base({},{mex:SPAIN})+us83(USB,USB)+rg('lp',USB)+rg('tx45',mex?SPAIN:tx)+rg('mc48',SPAIN)+rg('gd53',SPAIN)+(i===3?hx(A.R2.tx45):'')+(i===3?sp('tx',ACQ.tx45):''),
    i===0?IN.map(p=>rt(p,'b')).join(''):'',
    (mex?M.lab(vb,[-102.5,28.6],'Mexico','tag up')+M.lab(vb,[-98.8,31.4],'Texas','tag'):i===2?M.lab(vb,[-99.4,31.6],'Republic of Texas','tag up')+M.lab(vb,[-104.5,27.2],'Mexico','tag up'):M.lab(vb,[-99.4,31.4],'Texas, 1845','tag up')+M.lab(vb,[-104.2,38.2],'land Texas claimed','tag')+M.lab(vb,[-104.5,27.2],'Mexico','tag up'))+
    M.lab(vb,[-93.4,35.6],'United States','tag up')+
    (i===0?M.mk([-96.1,29.8],'Austin’s colony','l'):'')+(i===1?M.off(vb,[-101.5,26.2],'↓ Santa Anna, Mexico City','')+M.lab(vb,[-99.4,29.8],'American settlers','tag','#1f3f7a'):'')+
    (i===2?M.mk('sanantonio','The Alamo','l','war')+M.mk('sanjacinto','San Jacinto','b','war'):'')+(i===3?M.mk('austin','Austin','l'):''),{hi:i===3?['rio']:[]});
});
}

/* ---------- slide 10: Oregon ---------- */
{
const sl=$('#s10'),G=stage(10),vb=vLL(-131,40.5,-108,56.5),TR=vLL(-125.5,37.5,-92.5,50);
const TRAIL=['independence',[-96.5,40.2],[-99.0,40.65],[-101.8,41.1],[-104.56,42.21],[-106.5,42.6],'southpass',[-110.6,42.3],[-112.4,43.0],[-114.6,42.7],'fortboise',[-118.0,45.3],'whitman',[-121.18,45.6],'oregoncity'];
const ORCW='#b9a0cf',SHARE=i=>base({},{can:BRIT,rus:RUSS,mex:SPAIN})+us83(USB,USB)+rg('lp',USB)+rg('tx45',i===0?SPAIN:i===3?USB:'#d98880')+['mc48','gd53'].map(k=>rg(k,SPAIN)).join('')+sp('ak',RUSS);
const P49=[[-123.3,49.0],[-95.15,49.0]],P5440=[[-133,54.67],[-120,54.67]];
const S=[
 {lab:'1818',ft:'1818: the Oregon Country, shared with Britain',h:'Joint occupation',
  p:'Beyond the Rocky Mountains lay the Oregon Country, claimed by both Britain and the United States. In 1818 they drew their border along the 49th parallel as far as the Rockies, and agreed to share Oregon for the time being. Spain gave up its claim in 1819, and Russia in 1824.',
  w:'Neither power could push the other out, so they waited to see who would settle it first.'},
 {lab:'1843',ft:'1843: wagon trains on the Oregon Trail',h:'The Oregon Trail',
  p:'From 1843 thousands of American families set out from Independence, Missouri, in covered wagons, on a journey of about 2,000 miles and four to six months to the valley of the Willamette.',
  w:'By the mid-1840s the American settlers far outnumbered the British south of the Columbia river.'},
 {lab:'1844',ft:'1844: ‘Fifty-four forty or fight!’',h:'A claim to all of Oregon',
  p:'Expansionists, among them the new President, James K. Polk, claimed the whole Oregon Country, up to the border of Russian America at 54°40′ north. Their cry was ‘Fifty-four forty or fight!’',
  w:'But neither Britain nor Polk, who was about to go to war with Mexico, wanted a war over Oregon.'},
 {lab:'1846',ft:'1846: the Oregon Treaty draws the border at 49°',h:'The 49th parallel to the Pacific',
  p:'In June 1846 the two powers carried the border along the 49th parallel to the sea, leaving all of Vancouver Island to Britain. The United States gained the land that became Washington, Oregon and Idaho, with parts of Montana and Wyoming.',
  w:'The United States now reached the Pacific, with the harbours of Puget Sound and the mouth of the Columbia.'}];
chain(sl,S,i=>{
  if(i===1){G.map(TR,SHARE(1)+rg('orc',ORCW),rt(TRAIL,'b'),M.lab(TR,[-117.3,47.3],'Oregon Country','tag')+M.mk('independence','Independence','l')+M.mk('southpass','South Pass','b')+M.mk('oregoncity','Oregon City','b')+M.lab(TR,[-116,39.2],'Mexico','tag up')+M.lab(TR,[-99,41.6],'United States','tag up'),{});return}
  const orc=i===3?rg('orc',BRIT)+rg('or46',ACQ.or46):rg('orc',i===2?'#9db3e0':ORCW);
  G.map(vb,SHARE(i)+orc,(i===3?hl(P49,'blu solid'):'')+(i===2?hl(P5440,'blu')+hl(P49,'blk'):''),
    (i===3?M.lab(vb,[-120.2,45.6],'Oregon, 1846','tag up')+M.lab(vb,[-124.8,49.8],'Vancouver Island','tag')+M.lab(vb,[-114.7,52.6],'British','tag up'):M.lab(vb,[-120,47.4],i===2?'claimed by the United States':'Oregon Country: shared','tag'))+
    (i===2?M.lab(vb,[-126.6,55.4],'54°40′','tag','#1f3f7a')+M.lab(vb,[-114.8,49.6],'49°','tag'):i===3?M.lab(vb,[-113.6,49.5],'49°','tag','#1f3f7a'):M.lab(vb,[-111.2,49.6],'49°, 1818','tag'))+
    (i<3?M.lab(vb,[-113.3,53.3],'British','tag up'):'')+M.lab(vb,[-113.6,43.6],'United States','tag up'),{hi:['col']});
});
}

/* ---------- slide 11: war with Mexico ---------- */
{
const sl=$('#s11'),G=stage(11),NU=vLL(-102,24.6,-95.5,30.6),WAR=vLL(-123,17.5,-89,40.5),CES=vLL(-125,24,-88,44);
const S1846=()=>base({},{mex:SPAIN})+us83(USB,USB)+rg('lp',USB)+rg('tx45',USB)+rg('or46',USB)+rg('mc48',SPAIN)+rg('gd53',SPAIN);
const NUZ0=polyLL(NUECES.concat([[-100.6,29.9],[-101.4,29.75],[-100.6,28.2],[-99.5,27.0],[-99.1,26.4],[-97.15,25.95],[-97.2,26.8],[-97.45,27.85]]),.3);
const S=[
 {lab:'1846',ft:'1846: a quarrel over the border of Texas',h:'War begins',
  p:'Texas claimed the Rio Grande as its border; Mexico said the border was the Nueces river, further north. Polk sent troops under General Zachary Taylor to the Rio Grande. In April 1846 they clashed with Mexican soldiers, and in May Congress declared war.',
  w:'Polk had already offered to buy California and New Mexico, and been refused. Many saw this as a war for land.'},
 {lab:'1847',yr:'1846–1847',ft:'1846 to 1847: American armies take northern Mexico, and its capital',h:'Conquest',
  p:'One army marched from Fort Leavenworth to Santa Fe and on to California, where American settlers had already risen against Mexico. Taylor won at Monterrey and Buena Vista. In 1847 General Winfield Scott landed at Veracruz and fought his way inland, and in September he took Mexico City.',
  w:'With its capital occupied, Mexico had to accept the American terms.'},
 {lab:'1848',ft:'1848: the Treaty of Guadalupe Hidalgo',h:'Mexico loses half its land',
  p:'Mexico accepted the Rio Grande as the border of Texas and gave up California and New Mexico, about 1.3 million square km, for $15 million. With Texas, it had lost about half its territory.',
  w:'Gold had just been found in California. The new land was rich, and both North and South wanted it.'},
 {lab:'Slave or free?',yr:'1846–1848',ft:'The question that followed: slave or free?',h:'The Wilmot Proviso',
  p:'Soon after the war began, a Northern congressman, David Wilmot, proposed that slavery be banned in any land taken from Mexico. The House of Representatives, with its Northern majority, passed it; the Senate, where the slave states had more votes in 1847, threw it out.',
  w:'Votes now split by section, North against South, not by party. That was the danger the Missouri Compromise had tried to avoid.'}];
chain(sl,S,i=>{
  if(i===3){G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><path d="M360,20V380" stroke="${INK}" stroke-width="2" stroke-dasharray="6 6" opacity=".4"/>`+hall(180,280,.6,'#f1ebdd',true)+tick(180,325,1.4)+
     dots(434,90,30,SLAVE,10,17,6.5)+dots(434,190,28,FREE,10,17,6.5)+cross(540,320,20,8),
    labs([[180,40,'House of Representatives','blu'],[180,365,'passed<small>more members from the North</small>','sm'],[540,40,'Senate, 1847','blu'],[540,160,'15 slave states: 30 senators','sm red'],[540,258,'14 free states: 28 senators','sm blu'],[540,365,'rejected','sm']]));return}
  if(i===0){G.map(NU,S1846()+`<g clip-path="url(#kTX)"><path d="${NUZ0}" fill="url(#hatch)"/></g>`,rt(['corpus',[-97.6,27.0],[-97.5,26.1]],'b'),
     M.lab(NU,[-98.7,27.4],'disputed','tag','#7a2a10')+M.lab(NU,[-98.75,28.75],'Nueces','tag','#1f3f7a')+M.lab(NU,[-100.2,27.2],'Rio Grande','tag','#1f3f7a')+M.mk('corpus','Corpus Christi','r')+M.mk('matamoros','Matamoros','b','war')+M.lab(NU,[-100.8,25.4],'Mexico','tag up')+M.lab(NU,[-97.2,30.2],'Texas','tag up'),{hi:['rio',lineLL(NUECES,.2)],clip:{kTX:A.S.tx}});return}
  if(i===1){G.map(WAR,S1846(),rt([[-94.92,39.35],[-100,38.2],[-104.6,37.4],'santafe',[-108.5,33.3],[-113.5,32.8],'sandiego'],'b')+rt([[-97.5,25.9],'monterrey','buenavista'],'b')+rt([[-90.0,29.2],[-93.5,24.5],'veracruz',[-97.5,19.3],'mexicocity'],'b'),
     M.mk('santafe','Santa Fe','r')+M.mk('sandiego','San Diego','b')+M.mk('monterrey','Monterrey','r','war')+M.mk('buenavista','Buena Vista','l','war')+M.mk('veracruz','Veracruz','r','war')+M.mk('mexicocity','Mexico City','t','cap')+M.lab(WAR,[-104,23.5],'Mexico','tag up')+M.lab(WAR,[-95,34.5],'United States','tag up'),{});return}
  G.map(CES,base({},{mex:SPAIN})+us83(USB,USB)+rg('lp',USB)+rg('tx45',USB)+rg('or46',USB)+rg('mc48',ACQ.mc48)+rg('gd53',SPAIN),'',
    M.lab(CES,[-116,38],'Mexican Cession, 1848','tag up')+M.lab(CES,[-104,26.5],'Mexico','tag up')+M.mk('sutter','gold, 1848','l','star')+M.lab(CES,[-95,38],'United States','tag up'),{hi:['rio']});
});
}

/* ---------- slide 12: Manifest Destiny ---------- */
{
const sl=$('#s12'),G=stage(12),vb=V.US,GW=vLL(-125,32.5,-92,45.5);
const CALT=['independence',[-99.0,40.65],[-104.56,42.21],'southpass',[-112.4,43.0],[-113.8,42.0],[-115.8,40.8],[-117.7,40.9],[-119.8,39.6],'sutter'];
const POP=[[1790,3.9],[1800,5.3],[1810,7.2],[1820,9.6],[1830,12.9],[1840,17.1],[1850,23.2],[1860,31.4]];
const S=[
 {lab:'1845',ft:'1845: ‘to overspread the continent’',h:'Manifest Destiny',
  p:'In 1845 the journalist John L. O’Sullivan wrote of America’s ‘manifest destiny to overspread the continent allotted by Providence’. The phrase caught on, and was used to argue for taking Texas, Oregon and California.',
  w:'It gave a sense of mission to the hunger for land. It took no account of the Native Americans and Mexicans who already lived there.'},
 {lab:'1849',yr:'1848–1852',ft:'1848 to 1852: the California Gold Rush',h:'Gold!',
  p:'Gold was found at Sutter’s Mill, near Sacramento, in January 1848. In 1849 tens of thousands of ‘forty-niners’ rushed to California, overland or by sea round South America or across Panama. By 1852 California had about 250,000 people.',
  w:'California filled so fast that in 1849 it asked to join the Union as a free state. That set off the crisis of 1850.'},
 {lab:'1790–1860',ft:'1790 to 1860: about a third more Americans at every census',h:'More people, more wealth',
  p:'At each ten-yearly census there were about a third more Americans: 3.9 million in 1790, 23 million in 1850 and 31 million in 1860. Hunger in Ireland after the potato famine and hard times in Germany sent millions across the Atlantic, and most of them settled in the cities and on the farms of the North.',
  w:'Few immigrants went to the South, where slaves did the work. The North grew ever more populous than the South, and stronger in Congress.'}];
chain(sl,S,i=>{
  if(i===2){const x0=90,bw=62;G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><path d="M70,330H690" stroke="${INK}" stroke-width="3"/>`+POP.map(([y,v],j)=>`<rect x="${x0+j*76}" y="${f1(330-v*8.6)}" width="${bw}" height="${f1(v*8.6)}" fill="${y>=1850?'#2f4f93':'#7f9ccc'}" stroke="${INK}" stroke-width="2"/>`).join(''),
     labs([[360,30,'People in the United States (millions)','hd']].concat(POP.flatMap(([y,v],j)=>[[x0+j*76+bw/2,350,String(y),'sm'],[x0+j*76+bw/2,f1(316-v*8.6),String(v),'sm']]))));return}
  if(i===1){G.map(GW,base({},{mex:SPAIN})+us83(USB,USB)+['lp','tx45','or46','mc48'].map(k=>rg(k,USB)).join('')+sp('ca',GOLD)+rg('gd53',SPAIN),rt(CALT,'b'),
     M.lab(GW,[-118.2,35.1],'California','tag','#6b4a10')+M.mk('sutter','Sutter’s Mill','r','star')+M.mk('sanfrancisco','San Francisco','b')+M.mk('independence','Independence','l')+M.off(GW,[-113,33.9],'by sea: round South America<br>or across Panama','blu'),{});return}
  G.map(vb,base({},{can:BRIT,mex:SPAIN})+us83(USB,USB)+rg('lp',USB)+rg('tx45',USB)+['or46','mc48'].map(k=>rg(k,GOLD)+hx(A.R2[k])).join('')+rg('gd53',SPAIN),
    rt([[-88,33.8],[-100,35.5],[-112,37.5],[-121,38.6]],'','thin')+rt([[-90,41.2],[-104,43.2],[-116,45.2],[-122,45.8]],'','thin'),
    M.lab(vb,[-84,38.6],'United States, 1845','tag up')+M.lab(vb,[-115.5,36.6],'California and<br>New Mexico','tag two')+M.lab(vb,[-119.7,45.7],'Oregon','tag')+M.lab(vb,[-102,28],'Mexico','tag up'),{});
});
}

/* ---------- slide 13: the 1850s ---------- */
{
const sl=$('#s13'),G=stage(13),vb=V.US,HF=vLL(-82.5,36.6,-74.5,41.2);
const F50=['me','nh','vt','ma','ri','ct','ny','nj','pa','oh','in','il','mi','wi','ia','ca'],S50=['de','md','va','wv','nc','sc','ga','fl','al','ms','la','tx','ar','tn','ky','mo'];
const M50=(o={})=>base(k=>F50.includes(k)?FREE:S50.includes(k)?SLAVE:k==='ak'?null:TERR,{can:BRIT,mex:'#efe2b8',extra:rg('gd53','#efe2b8')+(o.x||'')});
const S=[
 {lab:'1850',ft:'1850: the last great compromise',h:'The Compromise of 1850',
  p:'California joined as a free state, so the free states outnumbered the slave states by sixteen to fifteen. To please the South, a harsh Fugitive Slave Act forced Northerners to help catch runaway slaves. In the territories of Utah and New Mexico the settlers themselves would decide on slavery.',
  w:'Northerners who had ignored slavery now saw Black people seized in their own towns and sent south. Many turned against it.'},
 {lab:'1852',ft:'1852: Uncle Tom’s Cabin',h:'A novel against slavery',
  p:'Harriet Beecher Stowe’s novel told of the cruelty of slavery through the lives of enslaved people such as Uncle Tom. It sold 300,000 copies in the United States in its first year, and many more abroad.',
  w:'It moved millions of readers in the North. The South called it a pack of lies.'},
 {lab:'1854',ft:'1854: the Kansas–Nebraska Act',h:'The line of 1820 is wiped out',
  p:'To open the plains to settlers and a railway, Senator Stephen Douglas had Congress create two territories, Kansas and Nebraska, where the settlers would vote on slavery. Both lay north of 36°30′, so the Missouri Compromise was overturned. Settlers from both sides poured into Kansas and fought: ‘Bleeding Kansas’.',
  w:'Angry Northerners formed a new party to stop slavery spreading: the Republican Party, founded in 1854.'},
 {lab:'1857',ft:'1857: the Dred Scott decision',h:'The Supreme Court takes the South’s side',
  p:'Dred Scott, an enslaved man, claimed his freedom because his owner had taken him to live where slavery was banned. The Supreme Court ruled that Black people could not be citizens, and that Congress had no power to ban slavery in any territory.',
  w:'If Congress could not keep slavery out of the West, no compromise was possible. Northerners feared slavery might spread everywhere.'},
 {lab:'1858',ft:'1858: ‘A house divided against itself cannot stand’',h:'Lincoln’s warning',
  p:'Accepting the Republican nomination for the Senate in Illinois, Abraham Lincoln said: ‘A house divided against itself cannot stand. I believe this government cannot endure, permanently half slave and half free.’ It would become ‘all one thing or all the other’. He lost the election to Douglas, but their debates made him known across the country.',
  w:'Lincoln argued that slavery could no longer be put off by compromise: the country would have to decide.'},
 {lab:'1859',ft:'1859: John Brown’s raid on Harpers Ferry',h:'A raid to free the slaves',
  p:'John Brown, an abolitionist who had killed pro-slavery settlers in Kansas, seized the federal arsenal at Harpers Ferry, Virginia, hoping to arm the slaves for a rising. He was captured, tried and hanged.',
  w:'Many Northerners honoured him as a martyr. Southerners saw proof that the North meant to destroy them.'}];
chain(sl,S,i=>{
  if(i===0){G.map(vb,M50({x:rg('ut50','#e8c98a')+rg('nm50','#e8c98a')+hx(A.R2.ut50)+hx(A.R2.nm50)}),'',
    M.lab(vb,[-79,43.1],'16 free states','tag up')+M.lab(vb,[-85.5,33.4],'15 slave states','tag up')+M.lab(vb,[-121.2,39.6],'California:<br>free','tag two')+M.lab(vb,[-110.6,34.0],'Utah and New Mexico:<br>the settlers decide','tag two')+M.lab(vb,[-99,45.5],'territories','tag'),{});return}
  if(i===2){G.map(vb,M50({x:rg('ut50','#e8c98a')+rg('nm50','#e8c98a')+rg('kt','#e8c98a')+rg('nt','#e8c98a')+hx(A.R2.kt)+hx(A.R2.nt)}),hl([[-94.6,36.5],[-103,36.5]],'',.4),
    M.lab(vb,[-99.5,38.6],'Kansas','tag')+M.lab(vb,[-102.5,44.6],'Nebraska','tag')+M.lab(vb,[-98.6,35.6],'36°30′ overturned','tag','#b3312c')+M.mk('lawrence','Bleeding Kansas','r','war'),{});return}
  if(i===5){G.map(HF,base(k=>['de','md','va','wv','nc','ky','tn'].includes(k)?SLAVE:['pa','nj','ny','oh'].includes(k)?FREE:null),'',
    M.mk('harpers','Harpers Ferry','r','war')+M.mk('washington','Washington','r','cap')+M.lab(HF,[-78.4,40.6],'Free states','tag up')+M.lab(HF,[-78.6,37.3],'Virginia: slave state','tag up'),{hi:['pot']});return}
  if(i===1)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+book(220,210,1.5,'#4a2a5a')+bar(410,250,260,34,300,300,'#4a2a5a')+man(560,200,1.15,{robe:true,coat:'#4a3a5a',hat:'bonnet'}),
    labs([[220,110,'Uncle Tom’s Cabin','hd'],[220,330,'by Harriet Beecher Stowe, 1852','sm'],[540,300,'300,000 copies in its first year','sm']]));
  else if(i===3)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+hall(190,320,.85)+card(360,40,330,92,'#fbf6e8')+card(360,150,330,92,'#fbf6e8')+card(360,260,330,92,'#fbf6e8'),
    labs([[190,365,'The Supreme Court, 1857'],[525,74,'Dred Scott stays a slave'],[525,102,'living on free soil did not free him','sm'],[525,184,'Black people'],[525,212,'cannot be citizens','sm'],[525,294,'Congress cannot ban'],[525,322,'slavery in any territory','sm']]));
  else G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><path d="M200,170L360,60 520,170Z" fill="#8a6a4a" stroke="${INK}" stroke-width="3"/><rect x="210" y="170" width="150" height="160" fill="${FREE}" stroke="${INK}" stroke-width="3"/><rect x="360" y="170" width="150" height="160" fill="${SLAVE}" stroke="${INK}" stroke-width="3"/><path d="M360,62L350,120L372,170L348,240L366,330" fill="none" stroke="${INK}" stroke-width="5"/>`,
    labs([[285,250,'half free','dk'],[435,250,'half slave','dk'],[360,370,'‘A house divided against itself cannot stand’','sm']]));
});
}

/* ---------- slide 14: 1860 ---------- */
{
const sl=$('#s14'),G=stage(14),SV=vLL(-104.5,24.5,-74.5,40.6),vb=V.US,key=$('#key14');
const SH={sc:57,ms:55,la:47,al:45,fl:44,ga:44,nc:33,va:31,tx:30,ar:26,tn:25,ky:20,md:13,mo:10,de:2};
const shade=v=>v>=50?'#7a2410':v>=40?'#a8401f':v>=25?'#cf7445':v>=10?'#e6a47c':'#f2d2b8';
const ELEC={lin:'#3b6fb6',bre:'#8a6fb0',bel:'#d9a521',dou:'#5f9a4a'};
const WIN=k=>['de','md','nc','sc','ga','fl','al','ms','la','tx','ar'].includes(k)?ELEC.bre:['va','ky','tn'].includes(k)?ELEC.bel:k==='mo'?ELEC.dou:['me','nh','vt','ma','ri','ct','ny','nj','pa','oh','in','il','mi','wi','mn','ia','ca','or'].includes(k)?ELEC.lin:k==='wv'?ELEC.bel:null;
const S50=['de','md','va','wv','nc','sc','ga','fl','al','ms','la','tx','ar','tn','ky','mo'];
const SEC={sc:'20 Dec',ms:'9 Jan',fl:'10 Jan',al:'11 Jan',ga:'19 Jan',la:'26 Jan',tx:'1 Feb'};
const S=[
 {lab:'1860',ft:'1860: the share of the people who were enslaved, state by state',h:'Four million enslaved people',
  p:'At the census of 1860 the enslaved were more than half the people of South Carolina and Mississippi, and over 40 per cent in Louisiana, Alabama, Florida and Georgia. In the slave states on the border with the North the share was far smaller: about one in five in Kentucky, one in eight in Maryland, and very few in Delaware.',
  w:'The states with the most slaves were the ones that would leave the Union first.'},
 {lab:'Nov 1860',ft:'November 1860: Lincoln wins without the South',h:'A four-way election',
  p:'The Democrats split, with a Northern candidate, Stephen Douglas, and a Southern one, John Breckinridge. A fourth party stood for the Union alone. Lincoln, the Republican, won every free state except part of New Jersey, and so won the presidency with about 40 per cent of the votes. The Republicans promised to keep slavery out of the territories, not to end it in the South.',
  w:'A President could now be elected by the North alone. Southerners felt they had lost their say in the Union.'},
 {lab:'Dec 1860',ft:'20 December 1860: South Carolina secedes',h:'The first state leaves',
  p:'A convention in South Carolina voted unanimously to leave the Union. It complained that the Northern states would not return escaped slaves, and had elected a President hostile to slavery.',
  w:'South Carolina, which had tried nullification in 1832, led the way, as many had expected.'},
 {lab:'Feb 1861',yr:'January–February 1861',ft:'January and February 1861: the Deep South follows',h:'Seven states out',
  p:'Mississippi, Florida, Alabama, Georgia, Louisiana and Texas followed between 9 January and 1 February 1861: the cotton states of the Deep South. The states of the upper South, with fewer slaves, waited to see what Lincoln would do.',
  w:'By the time Lincoln took office on 4 March 1861, seven states had already left the Union.'}];
chain(sl,S,i=>{
  legend(key,i===0?[['#7a2410','half or more'],['#a8401f','40 to 50%'],['#cf7445','25 to 40%'],['#e6a47c','10 to 25%'],['#f2d2b8','under 10%']]:i>=2?[[CSA,'Seceded'],[SLAVE2,'Slave states still in the Union'],[FREE,'Free states']]:[]);
  if(i===0){G.map(SV,base(k=>SH[k]!=null?shade(SH[k]):FREE61.includes(k)?'#c9d8ee':TERR),'',
    Object.entries(SH).filter(([k])=>k!=='de').map(([k,v])=>M.lab(SV,CEN[k],v+'%','pct')).join('')+M.lab(SV,[-82.5,40.6],'Free states','tag up'),{});
    return}
  if(i===1){G.map(vb,base(k=>WIN(k)||(k==='ak'?null:TERR),{extra:`<path d="${A.S.nj}" fill="url(#hatchW)"/>`}),'',
    M.lab(vb,[-108,40.5],'territories:<br>no votes','tag two'),{});
    legend(key,[[ELEC.lin,'Lincoln, Republican: 180 votes'],[ELEC.bre,'Breckinridge, Southern Democrat: 72'],[ELEC.bel,'Bell, Constitutional Union: 39'],[ELEC.dou,'Douglas, Northern Democrat: 12']]);return}
  const out=i===2?['sc']:CSA7;
  G.map(SV,base(k=>out.includes(k)?CSA:S50.includes(k)?SLAVE2:FREE61.includes(k)?FREE:TERR),'',
    out.map(k=>M.lab(SV,CEN[k],SEC[k],'pct')).join('')+M.lab(SV,[-80,40.6],'Free states','tag up')+M.lab(SV,[-80.5,37.1],'Upper South','tag')+(i===3?M.lab(SV,[-89.6,29.0],'The Deep South','tag up'):''),{});
});
}

/* ---------- slide 15: the Confederacy and Fort Sumter ---------- */
{
const sl=$('#s15'),G=stage(15),vb=V.SE,CH=vLL(-84.5,30.5,-72.5,41.5),WIDE=vLL(-97.5,24.3,-74,39.8);
const C=(out,o={})=>base(k=>out.includes(k)?CSA:BORDER.includes(k)?BOR:['va','nc','tn','ar'].includes(k)?SLAVE2:FREE61.includes(k)?UNI:k==='wv'?(o.wv||SLAVE2):TERRB);
const BLOCK=[[-75.3,37.6],[-75.0,35.6],[-76.3,34.2],[-78.6,33.2],[-80.0,32.0],[-80.6,30.5],[-80.0,28.0],[-79.6,25.6],[-82.0,24.0],[-84.5,25.5],[-86.0,29.2],[-88.3,29.5],[-90.5,28.6],[-93.5,29.2],[-96.4,27.6]];
const S=[
 {lab:'Feb 1861',ft:'February 1861: the Confederate States of America',h:'A new nation at Montgomery',
  p:'Delegates of the seven states met at Montgomery, Alabama. Their constitution was much like the old one, but it protected slavery in so many words and stressed the rights of the states. They chose Jefferson Davis of Mississippi as President, and flew a flag of their own, the ‘Stars and Bars’.',
  w:'The South now had a government, an army and a flag of its own.'},
 {lab:'Mar 1861',ft:'4 March 1861: Lincoln takes office',h:'‘No State … can lawfully get out of the Union’',
  p:'In his first speech as President, Lincoln said that secession was against the law, but that he would not attack the South, or touch slavery in the states where it already existed. He would keep the forts and property of the federal government.',
  w:'Most federal forts in the South had already been seized. One still held out: Fort Sumter, in the harbour of Charleston.'},
 {lab:'12 Apr',yr:'12 April 1861',ft:'12 April 1861: the Confederates fire on Fort Sumter',h:'The first shots',
  p:'Lincoln sent ships with food for the soldiers of Fort Sumter. Before they arrived, Confederate guns opened fire on 12 April. After 34 hours the fort surrendered. No one had been killed in the bombardment.',
  w:'The South had fired first, and the North rallied to defend the flag.'},
 {lab:'Apr 1861',yr:'15–19 April 1861',ft:'April 1861: Lincoln calls for troops and blockades the South',h:'Volunteers and a blockade',
  p:'On 15 April Lincoln called for 75,000 volunteers to put down the rebellion, and on 19 April he declared a blockade of the Southern ports.',
  w:'To the upper South, the call for troops meant war on fellow Southerners. Four more states left the Union.'},
 {lab:'May 1861',yr:'April–May 1861',ft:'April and May 1861: eleven states in the Confederacy',h:'Four more states leave',
  p:'Virginia, Arkansas, Tennessee and North Carolina joined the Confederacy, which moved its capital to Richmond, only about 160 km from Washington. The western counties of Virginia refused to secede and later became the state of West Virginia.',
  w:'The line between the two sides now ran close to Washington itself.'}];
chain(sl,S,i=>{
  if(i===1){G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+card(230,40,460,300,'#fbf6e8')+lincoln(130,340,1.5,{arms:'one'}),
    labs([[460,130,'‘No State upon its own mere motion can lawfully get out of the Union.’','q'],[460,262,'‘I have no purpose … to interfere with the institution of slavery in the States where it exists.’','q'],[130,370,'Lincoln<small>4 March 1861</small>','sm']]));return}
  if(i===2){G.map(CH,C(CSA7),rt([[-74.0,40.4],[-73.5,37.5],[-75.2,34.5],[-78.2,32.9],[-79.6,32.7]],'b'),
    M.mk('sumter','Fort Sumter','r','war')+M.mk('washington','Washington','r','cap')+M.mk('newyork','New York','r')+M.lab(CH,[-73.9,36.2],'relief ships','tag','#1f3f7a')+M.lab(CH,[-83.4,33.4],'Confederacy','tag up'),{});return}
  if(i===3){G.map(WIDE,C(CSA7),`<path class="hline blu" d="${lineLL(BLOCK,.4)}"/>`,
    M.lab(WIDE,[-77.5,29.6],'Union blockade','tag','#1f3f7a')+M.mk('washington','Washington: 75,000 volunteers','l','cap')+M.lab(WIDE,[-86.5,32.8],'Confederacy','tag up')+M.mk('neworleans','New Orleans','b','port')+M.mk('charleston','Charleston','r','port'),{});return}
  const out=i===0?CSA7:CSA11;
  const VB=i===4?WIDE:vb;
  G.map(VB,C(out,{wv:i===4?BOR:SLAVE2})+(i===4?hx(A.S.wv):''),'',
    (i===0?M.mk('montgomery','Montgomery','t','star')+M.lab(vb,[-87.6,30.9],'Confederate States','tag up')+M.lab(vb,[-81,36.8],'Upper South: still in the Union','tag'):
     [[[-79.6,37.1],'17 Apr'],['ar','6 May'],['tn','7 May'],['nc','20 May']].map(([k,t])=>M.lab(VB,typeof k==='string'?CEN[k]:k,t,'pct')).join('')+M.mk('richmond','Richmond','r','star')+M.mk('washington','Washington','r','cap')+M.lab(VB,[-81.6,38.9],'West Virginia','tag')+M.lab(VB,[-88.2,31.4],'Confederacy','tag up')),{});
});
}

/* ---------- slide 16: the two sides ---------- */
{
const m=$('#m16'),d=$('#d16'),cap=$('#cap16'),ft=$('#s16 .figt'),key=$('#key16'),vb=V.US,SE=vLL(-94.5,24.3,-74.5,39.4);
d.classList.add('dg');
const SIDES=k=>CSA11.includes(k)?CSA:BORDER.includes(k)?BOR:k==='wv'?BOR:FREE61.includes(k)?UNI:k==='ak'?null:TERR;
const bars=(title,rows,max,unit)=>{const [s,L]=hbars(200,110,330,rows,max,100,44);return [`<rect width="720" height="400" fill="${BG0}"/>`+s,[[360,40,title,'hd']].concat(L)]};
const N={
 sides:{ft:'1861: the free states, the border states, the Confederacy and the territories',h:'Who was on which side',
  p:'In 1861 the Union kept nineteen free states, Kansas among them, and four slave states on the border: Delaware, Maryland, Kentucky and Missouri. West Virginia broke away from Virginia and became a fifth border state in 1863, and Nevada a twentieth free state in 1864. Eleven states formed the Confederacy. The territories of the West stayed with the Union.',
  w:'Holding the border states was vital to Lincoln: they had people, horses and factories, and Kentucky and Missouri controlled the great rivers.'},
 people:{ft:'People: about 22 million in the Union, 9 million in the Confederacy',h:'People',
  p:'The Union states had about 22 million people. The Confederacy had about 9 million, and about 3.5 million of them were enslaved, people the South would not arm.',
  w:'The North could raise much bigger armies, and replace its losses.'},
 rail:{ft:'Railways: about 22,000 miles in the North, 9,000 in the South',h:'Railways',
  p:'The North had about 22,000 miles of railway, the South about 9,000, and the South’s lines were built to different widths and did not join up well.',
  w:'Railways moved armies and supplies quickly. The North could shift troops from one front to another; the South struggled to.'},
 fact:{ft:'Factories: about 110,000 in the North, 18,000 in the South',h:'Factories',
  p:'The North had about 110,000 factories and workshops, the South about 18,000. Almost all the country’s iron, cloth, shoes and guns were made in the North.',
  w:'In a long war, the side that could make its own weapons and supplies had the advantage.'},
 south:{ft:'The South’s strengths: commanders, ports and hope of help from abroad',h:'What the South had',
  p:'The South had a strong military tradition and able generals, Robert E. Lee and Thomas ‘Stonewall’ Jackson among them. It only had to defend its own land, and it had good ports such as New Orleans, Norfolk, Wilmington and Charleston. It hoped that Britain and France, which needed its cotton, would come to its aid.',
  w:'The South did not have to conquer the North, only to hold out until the North grew tired of the war.'}};
function show(v){
  const n=N[v];
  if(v==='sides'||v==='south'){
    m.hidden=false;d.hidden=true;
    const VB=v==='sides'?vb:SE;
    M.build(m,VB,base(SIDES,{can:BRIT})+(v==='sides'?hx(A.S.wv):''),'',{});
    $('.ov',m).innerHTML=v==='sides'?M.lab(vb,[-80,42.2],'Union','tag up')+M.lab(vb,[-87,32.2],'Confederacy','tag up')+M.lab(vb,[-108,41],'Territories','tag'):
      ['neworleans','norfolk','wilmington','charleston','mobile','savannah'].map((k,j)=>M.mk(k,{neworleans:'New Orleans',norfolk:'Norfolk',wilmington:'Wilmington',charleston:'Charleston',mobile:'Mobile',savannah:'Savannah'}[k],j===0||j===4?'b':'r','port')).join('')+M.mk('richmond','Richmond','l','star')+M.lab(SE,[-86.5,33],'Confederacy','tag up');
    M.place($('.ov',m),VB);
    legend(key,v==='sides'?[[UNI,'Free states'],[BOR,'Border states'],[CSA,'Confederate states'],[TERR,'Territories']]:[]);
  }else{
    m.hidden=true;d.hidden=false;key.innerHTML='';
    const R={people:['People in 1861',[['Union',22,'#2f4f93','22 million'],['Confederacy',9,'#8e939c','9 million<small>3.5 million enslaved</small>']],24],
     rail:['Miles of railway, 1861',[['North',22,'#2f4f93','22,000 miles'],['South',9,'#8e939c','9,000 miles']],24],
     fact:['Factories and workshops, 1860',[['North',110,'#2f4f93','about 110,000'],['South',18,'#8e939c','about 18,000']],120]}[v];
    const [svg,L]=bars(R[0],R[1],R[2]);
    let extra='';if(v==='people')extra=`<rect x="200" y="210" width="${f1(330*3.5/24)}" height="44" rx="4" fill="url(#hatch)"/>`;
    scene(d,720,400,svg+extra);$('.ov',d).innerHTML=labs(L)([0,0,720,400]);
  }
  ft.textContent=n.ft;say(cap,n);
}
opts($('#side16'),show);show('sides');
}

/* ---------- slide 17: 1861 to 1862 ---------- */
{
const sl=$('#s17'),G=stage(17),VA=vLL(-80.2,36.6,-75.4,40.3),vb=V.SE,WEST=vLL(-93.5,28.6,-84.5,38.2);
const BLOCK=[[-75.3,37.6],[-75.0,35.6],[-76.3,34.2],[-78.6,33.2],[-80.0,32.0],[-80.6,30.5],[-80.0,28.0],[-79.6,25.6],[-82.0,24.0],[-84.5,25.5],[-86.0,29.2],[-88.3,29.5],[-90.5,28.6],[-93.5,29.2],[-96.4,27.6]];
const SIDE=k=>CSA11.includes(k)?CSA:BORDER.includes(k)||k==='wv'?BOR:FREE61.includes(k)?UNI:TERRB;
const S=[
 {lab:'Jul 1861',ft:'July 1861: Bull Run, a shock for the North',h:'The first great battle',
  p:'A Union army marched from Washington towards Richmond and met the Confederates at Bull Run, near Manassas in Virginia, on 21 July. It was beaten and fled back to Washington.',
  w:'Both sides saw that the war would be long. The North began to build a far bigger army.'},
 {lab:'1861',ft:'1861: the Anaconda Plan, to squeeze the South',h:'Blockade and river',
  p:'The old general Winfield Scott proposed to strangle the South like a great snake: blockade its coast, and take the Mississippi to cut it in two. The Union navy grew from about 90 ships to several hundred to close the ports.',
  w:'The South could sell less cotton and buy fewer guns. Britain and France, which needed its cotton, still did not come to its aid.'},
 {lab:'Apr 1862',yr:'February–April 1862',ft:'February to April 1862: the Union advances in the West',h:'Grant, Shiloh and New Orleans',
  p:'General Ulysses S. Grant took Forts Henry and Donelson in Tennessee in February 1862 and won the bloody battle of Shiloh in April. That same month a Union fleet under David Farragut captured New Orleans, the largest city of the South.',
  w:'By the summer the Union held most of the Mississippi. Only the stretch round Vicksburg was still Confederate.'},
 {lab:'Sep 1862',ft:'September 1862: Antietam, the bloodiest day',h:'Lee is stopped',
  p:'Robert E. Lee, now leading the main Confederate army, drove the Union back from Richmond and then invaded Maryland. At Antietam, on 17 September 1862, about 23,000 men were killed, wounded or missing in a single day, and Lee fell back into Virginia.',
  w:'It was not a great victory, but it was enough for Lincoln to announce that he would free the slaves of the rebel states.'}];
chain(sl,S,i=>{
  if(i===0)G.map(VA,base(SIDE),rt(['washington',[-77.3,38.85],'bullrun'],'b')+rt(['richmond',[-77.5,38.2],[-77.55,38.75]],''),
    M.mk('washington','Washington','r','cap')+M.mk('richmond','Richmond','r','star')+M.mk('bullrun','Bull Run','l','war')+M.lab(VA,[-78.3,39.9],'Union','tag up')+M.lab(VA,[-78.4,37.3],'Confederacy','tag up'),{hi:['pot']});
  else if(i===1)G.map(vb,base(SIDE),`<path class="hline blu" d="${lineLL(BLOCK,.4)}"/>`,
    M.lab(vb,[-77.6,29.4],'blockade','tag','#1f3f7a')+M.lab(vb,[-89.6,34.6],'take the Mississippi','tag','#1f3f7a')+M.lab(vb,[-85.5,32.6],'Confederacy','tag up'),{hi:['miss']});
  else if(i===2)G.map(WEST,base(SIDE),rt([[-89.18,37.0],[-88.06,36.52]],'b')+rt([[-88.06,36.52],[-87.86,36.49]],'b','',false)+rt([[-88.0,36.3],[-88.25,35.6],'shiloh'],'b')+rt([[-89.3,28.95],[-89.5,29.5],'neworleans'],'b'),
    M.mk([-88.06,36.52],'Forts Henry and Donelson','r','war')+M.mk('shiloh','Shiloh','r','war')+M.mk('neworleans','New Orleans','r','war')+M.mk('vicksburg','Vicksburg','l','star')+M.mk('memphis','Memphis','l')+M.lab(WEST,[-86.8,31.6],'Confederacy','tag up'),{hi:['miss','tenn']});
  else G.map(VA,base(SIDE),rt(['richmond',[-77.6,38.4],[-77.4,39.2],'antietam']),
    M.mk('washington','Washington','r','cap')+M.mk('richmond','Richmond','r','star')+M.mk('antietam','Antietam','l','war')+M.lab(VA,[-76.4,39.9],'Maryland','tag')+M.lab(VA,[-78.4,37.3],'Confederacy','tag up'),{hi:['pot']});
});
}

/* ---------- slide 18: the Emancipation Proclamation ---------- */
{
const sl=$('#s18'),G=stage(18),vb=vLL(-97,24.3,-74,40.6);
const S=[
 {lab:'Sep 1862',ft:'22 September 1862: a warning to the South',h:'The first proclamation',
  p:'Five days after Antietam, Lincoln announced that on 1 January 1863 all slaves in any state still in rebellion would be ‘then, thenceforward, and forever free’.',
  w:'Lincoln had waited for a victory, so that the measure would not look like an act of despair.'},
 {lab:'1 Jan 1863',ft:'1 January 1863: where the Proclamation applied',h:'Freedom in the rebel states',
  p:'The Proclamation applied to the states in rebellion, where more than three million people were enslaved. It did not apply to the loyal border states, or to Tennessee and the parts of Louisiana and Virginia already held by the Union.',
  w:'Lincoln acted as commander-in-chief, against an enemy. He had no such power over the loyal states, so slavery there needed a change to the Constitution.'},
 {lab:'1863–65',ft:'1863 to 1865: Black soldiers in the Union army',h:'Fighting for freedom',
  p:'The Proclamation opened the Union army and navy to Black men. About 180,000 served in the army, many of them escaped slaves. And as the Union armies advanced, every slave they reached became free.',
  w:'By the end of the war about one Union soldier in ten was Black. They helped to win the war and the freedom of their people.'},
 {lab:'Abroad',ft:'Abroad: Britain and France stay out',h:'A war against slavery',
  p:'Once the war was openly a war against slavery, Britain and France, which had abolished slavery in their own colonies in 1833 and 1848, could hardly take the side of the South.',
  w:'The South’s hope of help from abroad, one of its strengths in 1861, faded away.'}];
chain(sl,S,i=>{
  if(i===1){G.map(vb,base(k=>k==='tn'?'#b8bcc4':CSA11.includes(k)?SLAVE:BORDER.includes(k)||k==='wv'?BOR:FREE61.includes(k)?UNI:TERRB)+hx(A.S.tn),'',
    M.lab(vb,[-85.5,32.4],'slaves declared free','tag up')+lab(vb,'tn','Tennessee: left out')+lab(vb,'ky','Kentucky: loyal, left out')+M.lab(vb,[-76.0,39.6],'Maryland: loyal','tag'),{});return}
  if(i===0)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+sheet(220,200,2.6,6,RED)+card(420,120,240,160,'#fbf6e8')+`<rect x="420" y="120" width="240" height="44" rx="14" fill="${RED}"/>`,
    labs([[540,142,'JANUARY','dk'],[540,215,'1','big'],[540,262,'1863','hd'],[220,350,'The warning, 22 September 1862','sm'],[540,330,'the day of freedom','sm']]));
  else if(i===2)G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+Array.from({length:10},(_,j)=>yank(90+j*60,300,.95,{skin:j===6?SKD:SK})).join('')+`<rect x="420" y="70" width="62" height="250" rx="14" fill="none" stroke="#b3243b" stroke-width="4" stroke-dasharray="8 6"/>`,
    labs([[360,40,'About one Union soldier in ten was Black','hd'],[360,350,'about 180,000 in the army','sm']]));
  else G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+flag(90,70,'gb')+flag(250,70,'fr')+flag(540,70,'cs')+arr('M370,130H500','#b3243b',6,'ahr')+cross(435,130,26,8),
    labs([[200,270,'Britain and France'],[200,295,'would not side with slavery','sm'],[590,270,'The Confederacy'],[590,295,'no help from abroad','sm']]));
});
}

/* ---------- slide 19: 1863 to 1865 ---------- */
{
const sl=$('#s19'),G=stage(19),BIG=vLL(-94.5,29.5,-74.5,42.2),SE2=vLL(-88.5,30.8,-75.2,39.6),AP=vLL(-80.4,36.2,-75.6,39.2);
const SIDE=k=>CSA11.includes(k)?CSA:BORDER.includes(k)||k==='wv'?BOR:FREE61.includes(k)?UNI:TERRB;
const S=[
 {lab:'Jul 1863',ft:'July 1863: Gettysburg and Vicksburg',h:'The turning point',
  p:'Lee invaded the North again and was beaten at Gettysburg, in Pennsylvania, on 1 to 3 July 1863. On 4 July Vicksburg surrendered to Grant after a long siege, and soon the whole Mississippi was in Union hands.',
  w:'Lee never invaded the North again, and the Confederacy was cut in two.'},
 {lab:'Nov 1863',ft:'November 1863: the Gettysburg Address',h:'‘Government of the people, by the people, for the people’',
  p:'At the opening of a cemetery for the soldiers killed at Gettysburg, Lincoln spoke for about two minutes. He said that the dead had died so that the nation should have ‘a new birth of freedom’, and that government of the people, by the people, for the people should not perish from the earth.',
  w:'Lincoln gave the war a purpose larger than saving the Union: freedom and democracy.'},
 {lab:'1864',ft:'1864: Grant against Lee, and Sherman’s march to the sea',h:'War on the South itself',
  p:'Grant, now in command of all the Union armies, fought Lee in Virginia without letting go, and besieged Petersburg, the gateway to Richmond. William T. Sherman took Atlanta in September and marched to Savannah, destroying railways, farms and stores on the way.',
  w:'Lincoln was re-elected in November 1864. The South’s will and means to fight were breaking.'},
 {lab:'Industry',yr:'1861–1865',ft:'An industrial war',h:'Railways, wires and iron ships',
  p:'Railways moved armies and their supplies, the telegraph carried orders to the front, ironclad ships fought each other for the first time, and factories turned out rifles by the hundred thousand.',
  w:'The North, with more railways and factories, could keep this kind of war going. The South could not.'},
 {lab:'Apr 1865',yr:'2–9 April 1865',ft:'9 April 1865: surrender at Appomattox',h:'The end',
  p:'Lee’s army abandoned Petersburg and Richmond on 2 April 1865 and tried to escape to the west. Surrounded, Lee surrendered to Grant at Appomattox Court House on 9 April. Grant let Lee’s men go home, and those who owned horses could take them.',
  w:'The other Confederate armies gave up in the weeks that followed. The Union had been saved.'}];
chain(sl,S,i=>{
  if(i===1){G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+card(240,50,450,290,'#fbf6e8')+lincoln(130,340,1.5,{arms:'one'}),
    labs([[465,120,'‘… that this nation, under God, shall have a new birth of freedom …’','q'],[465,250,'‘… government of the people, by the people, for the people, shall not perish from the earth.’','q'],[130,370,'Gettysburg<small>19 November 1863</small>','sm']]));return}
  if(i===3){G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/><path d="M0,170H360" stroke="#5b4a3a" stroke-width="4"/>`+train(200,166,.8)+pole(540,215,.72)+`<rect x="360" y="290" width="360" height="110" fill="#8fb3cc"/>`+ironclad(540,300,1.1)+rifle(150,300,1),
    labs([[180,40,'Railways move armies'],[540,40,'The telegraph carries orders'],[540,375,'Ironclad ships'],[180,375,'Mass-produced rifles']]));return}
  if(i===0)G.map(BIG,base(SIDE),rt([[-77.46,38.3],[-78.2,38.9],[-77.8,39.5],'gettysburg'])+rt([[-91.2,33.6],[-91.1,32.8],[-90.95,32.2],'vicksburg'],'b'),
    M.mk('gettysburg','Gettysburg','r','war')+M.mk('vicksburg','Vicksburg','r','war')+M.mk('washington','Washington','r','cap')+M.mk('richmond','Richmond','r','star')+M.lab(BIG,[-87.0,30.6],'cut in two','tag','#b3312c'),{hi:['miss']});
  else if(i===2)G.map(SE2,base(SIDE),rt(['chattanooga','atlanta','savannah','columbia',[-78.9,35.05],[-78.0,35.4]],'b')+rt([[-77.7,38.35],[-77.6,38.2],[-77.3,37.6],'petersburg'],'b'),
    M.mk('atlanta','Atlanta','l','war')+M.mk('savannah','Savannah','r')+M.mk('petersburg','Petersburg','r','war')+M.mk('richmond','Richmond','t','star')+M.lab(SE2,[-82.6,32.0],'Sherman','tag','#1f3f7a')+M.lab(SE2,[-79.2,38.6],'Grant','tag','#1f3f7a'),{});
  else G.map(AP,base(SIDE),rt(['petersburg',[-77.98,37.34],[-78.39,37.3],'appomattox'],'',''),
    M.mk('appomattox','Appomattox','t','star')+M.mk('petersburg','Petersburg','b')+M.mk('richmond','Richmond','t')+M.mk('washington','Washington','r','cap')+M.lab(AP,[-78.1,36.9],'Lee’s retreat','tag','#b3312c'),{hi:['james']});
});
}

/* ---------- slide 20: Lincoln ---------- */
{
const sl=$('#s20'),G=stage(20);
const TL=[1809,1834,1858,1861,1865];
const line=i=>`<path d="M60,360H660" stroke="${INK}" stroke-width="3"/>`+TL.map((y,j)=>`<circle cx="${80+j*140}" cy="360" r="${j===i?12:7}" fill="${j===i?'#b3243b':j<i?'#8a7f6a':BG0}" stroke="${INK}" stroke-width="2.5"/>`).join('');
const TLL=i=>TL.map((y,j)=>[80+j*140,385,String(y),j===i?'red sm':'mute sm']);
const S=[
 {lab:'1809',ft:'1809: born in a log cabin in Kentucky',h:'A frontier boy',
  p:'Lincoln was born on 12 February 1809 in a one-room log cabin in Kentucky, and grew up on farms in Indiana and Illinois. He went to school for less than a year in all, and taught himself by reading.',
  w:'His rise from poverty made him a symbol of what a free man could do by his own work.'},
 {lab:'1834',yr:'1834–1849',ft:'1834 to 1849: lawyer and politician in Illinois',h:'Lawyer and congressman',
  p:'He became a lawyer in Springfield, sat in the Illinois legislature, and served one term in Congress, where he spoke against the war with Mexico.',
  w:'He learned to argue a case simply and clearly, a skill that made his speeches famous.'},
 {lab:'1858',yr:'1854–1860',ft:'1854 to 1860: against the spread of slavery',h:'The Republican',
  p:'The Kansas–Nebraska Act brought him back into politics. He joined the new Republican Party, debated Stephen Douglas across Illinois in 1858, and was elected President in 1860.',
  w:'The tall, plain-spoken Westerner became the leader of the North.'},
 {lab:'1861',yr:'1861–1865',ft:'1861 to 1865: President in the Civil War',h:'War leader',
  p:'He kept the border states in the Union, chose Grant to command its armies, freed the slaves of the rebel states and pushed the 13th Amendment through Congress. He was re-elected in 1864.',
  w:'He held the Union together through four years of war.'},
 {lab:'1865',yr:'14 April 1865',ft:'14 April 1865: Ford’s Theatre',h:'The assassination',
  p:'Five days after Lee’s surrender, Lincoln was shot in the head by the actor John Wilkes Booth during a play at Ford’s Theatre in Washington. He died the next morning. Booth was hunted down and killed twelve days later.',
  w:'Vice-President Andrew Johnson, a Southerner from Tennessee, became President, with the task of bringing the South back into the Union.'}];
chain(sl,S,i=>{
  const pics=[
   cabin(360,300,1.3)+man(200,300,.7,{coat:'#8a6a4a',legs:'#5a4a3a'})+book(520,280,.6),
   hall(470,300,.75,'#e8d9b8',true)+lincoln(220,300,.95,{arms:'one'})+book(110,290,.55),
   `<rect x="150" y="230" width="420" height="70" fill="#a8845a" stroke="${INK}" stroke-width="3"/>`+lincoln(260,230,1.2,{arms:'one'})+gent(460,230,.82,{arms:'one',flip:true})+flag(590,90,'us',70,44),
   hall(360,300,.85,'#fbf7ee')+lincoln(170,300,1,{})+flag(560,100,'us',80,50),
   `<rect x="90" y="40" width="540" height="270" fill="#6a2a2a" stroke="${INK}" stroke-width="3"/><path d="M90,40Q200,150 140,310H90ZM630,40Q520,150 580,310H630Z" fill="#a33a3a" stroke="${INK}" stroke-width="2"/><rect x="470" y="110" width="110" height="70" fill="#d8c08a" stroke="${INK}" stroke-width="3"/>`+flag(480,80,'us',50,30)+`<path d="M90,310H630" stroke="${INK}" stroke-width="4"/>`];
  const L=[[[360,40,'Kentucky, 1809','hd']],[[470,40,'Springfield, Illinois','hd']],[[360,40,'The debates of 1858','hd'],[260,326,'Lincoln','sm'],[460,326,'Douglas','sm']],[[360,40,'Washington, 1861','hd']],[[360,24,'Ford’s Theatre, Washington','hd'],[525,200,'the President’s box','sm dk']]];
  G.dia(720,400,`<rect width="720" height="400" fill="${BG0}"/>`+pics[i]+line(i),labs(L[i].concat(TLL(i))));
});
}

/* ---------- slide 21: the results ---------- */
{
const sl=$('#s21'),G=stage(21),vb=V.US;
const S=[
 {lab:'1',yr:'Result 1',ft:'The Confederacy is dissolved',h:'One country again',
  p:'The Confederate government fell with Richmond, and Jefferson Davis was captured in May 1865. The eleven states were brought back into the Union one by one between 1866 and 1870.',
  w:'The United States remained one country, from the Atlantic to the Pacific.'},
 {lab:'2',yr:'Result 2',ft:'The Union above the states',h:'Federal power is supreme',
  p:'The war settled the quarrel that had begun with nullification in 1832: the Union could not be broken, and no state could leave it or cancel its laws.',
  w:'The question of secession, open since the Union was made, was settled for good.'},
 {lab:'3',yr:'Result 3',ft:'Four million people freed',h:'The end of slavery',
  p:'About four million enslaved people became free, first under the Emancipation Proclamation as the Union armies advanced, then everywhere under the 13th Amendment of 1865.',
  w:'The largest group of slaves in the world was freed. But freedom did not yet bring land, schooling or equal rights.'},
 {lab:'4',yr:'Result 4',ft:'Three amendments to the Constitution',h:'Freedom, citizenship, the vote',
  p:'The 13th Amendment (1865) abolished slavery, the 14th (1868) made the freed people citizens with equal protection of the laws, and the 15th (1870) gave the vote to men of every race.',
  w:'For the first time the Constitution promised equal rights to all citizens.'},
 {lab:'5',yr:'Result 5',ft:'Reconstruction, 1865 to 1877',h:'Healing the wounds',
  p:'The years after the war were spent rebuilding the South and deciding on what terms its states would come back, and what rights the freed people would have. This was Reconstruction, told on the next slides.',
  w:'How the peace was made would shape the South for a century.'},
 {lab:'Cost',yr:'1861–1865',ft:'The cost: the deadliest war in American history',h:'More than 600,000 dead',
  p:'More than 600,000 soldiers died, two-thirds of them of disease. That is more Americans than died in the two World Wars together.',
  w:'Almost every family, North and South, lost someone. The war left a deep and lasting bitterness in the South.'},
 {lab:'Indirect',yr:'1862–1869',ft:'Indirect results: laws for the North’s kind of America',h:'Farms, railways and industry',
  p:'With the Southern members gone from Congress, the North passed laws it had long wanted: the Homestead Act of 1862, which gave 160 acres of western land to settlers who farmed it; a railway to the Pacific, finished in 1869; new colleges on federal land grants; national banks; and high tariffs to protect industry.',
  w:'The North’s America of free farms, railways and factories set the course of the country, which became the world’s greatest industrial power by 1900.'}];
chain(sl,S,i=>{
  const P=`<rect width="720" height="400" fill="${BG0}"/>`;
  if(i===0){G.map(vb,base(k=>k==='ak'?null:CSA11.includes(k)?'#6f8fd0':USB,{can:BRIT}),'',M.lab(vb,[-99,41],'The United States','tag up')+M.lab(vb,[-86.5,32.6],'the eleven states,<br>back by 1870','tag two'),{});return}
  if(i===1)G.dia(720,400,P+hall(360,200,.58,'#f1ebdd',true)+[0,1,2,3,4,5].map(j=>`<g transform="translate(${80+j*112},340)"><rect x="-38" y="-46" width="76" height="46" fill="#e6dcc4" stroke="${INK}" stroke-width="2.5"/><path d="M-44,-46L0,-70 44,-46Z" fill="#c9b68f" stroke="${INK}" stroke-width="2.5"/></g>`).join('')+arr('M360,214V262','#2f4f93',6),
    labs([[360,26,'The federal government','hd blu'],[530,236,'supreme<small>no nullification, no secession</small>','sm'],[360,385,'The states']]));
  else if(i===2)G.dia(720,400,P+dots(110,90,40,'#c8643b',10,52,16),labs([[360,40,'Four million freed: each dot is 100,000 people','hd'],[360,330,'first in the rebel states (1863), then everywhere (1865)','sm']]));
  else if(i===3)G.dia(720,400,P+[0,1,2].map(j=>sheet(170+j*190,190,1.8,6)).join(''),labs([[170,340,'13th, 1865<small>slavery ends</small>'],[360,340,'14th, 1868<small>citizenship</small>'],[550,340,'15th, 1870<small>the vote</small>']]));
  else if(i===4)G.dia(720,400,P+hall(360,320,.85,'#e6dcc4')+[0,1,2].map(j=>worker(180+j*50,320,.7)).join('')+[0,1].map(j=>yank(520+j*50,320,.7)).join(''),labs([[360,40,'Rebuilding the South, 1865 to 1877','hd'],[205,360,'rebuilding','sm'],[545,360,'federal troops','sm']]));
  else if(i===5){const rows=[['Civil War',620,'#b3243b','over 600,000'],['First World War',117,'#8a7f6a','about 117,000'],['Second World War',405,'#8a7f6a','about 405,000']];const [s,L]=hbars(240,110,300,rows,650,90,40);
    G.dia(720,400,P+s,labs([[360,40,'American soldiers who died','hd']].concat(L)));}
  else G.dia(720,400,P+train(170,190,.7)+`<path d="M40,194H300" stroke="#5b4a3a" stroke-width="4"/>`+factory(560,190,.75)+cabin(170,340,.6)+school(560,345,.55),
    labs([[170,40,'Railway to the Pacific, 1869'],[560,40,'Industry behind high tariffs'],[170,382,'Homestead farms, 1862','sm'],[560,382,'Land-grant colleges, 1862','sm']]));
});
}

/* ---------- slide 22: Reconstruction begins ---------- */
{
const sl=$('#s22'),G=stage(22),vb=V.SE;
const S=[
 {lab:'1865',ft:'1865: a ruined South',h:'The cost of defeat',
  p:'Most of the fighting had been in the South. Cities such as Richmond, Atlanta, Columbia and Charleston lay partly in ruins, railways, bridges and farms were wrecked, and the slaves, most of the planters’ wealth, were free.',
  w:'The South had to be rebuilt, and four million freed people needed land, work and protection.'},
 {lab:'1863',yr:'1863–1865',ft:'1863 to 1865: Lincoln’s gentle plan',h:'The ten per cent plan',
  p:'As early as December 1863 Lincoln offered a pardon to Southerners who swore loyalty to the Union. When one-tenth of a state’s voters of 1860 had taken the oath and accepted the end of slavery, the state could form a new government.',
  w:'Lincoln wanted to bind up the nation’s wounds quickly, ‘with malice toward none, with charity for all’.'},
 {lab:'1865',ft:'1865: Johnson’s terms, and the Black Codes',h:'Johnson pardons the South',
  p:'Andrew Johnson pardoned most Confederates and let the Southern states form new governments quickly. Elected by white voters alone, mostly former Confederates, they passed ‘Black Codes’ that kept the freed people from voting and serving on juries, and bound many of them to work for white employers.',
  w:'To many in the North it looked as if the South was winning the peace.'},
 {lab:'Dec 1865',ft:'December 1865: the 13th Amendment ends slavery everywhere',h:'Slavery is abolished',
  p:'Passed by Congress in January 1865 and ratified in December, the 13th Amendment abolished slavery throughout the United States. By then slavery was still legal in only two states, Kentucky and Delaware, both loyal border states.',
  w:'What the Emancipation Proclamation had begun was now part of the Constitution.'},
 {lab:'Aug 1866',ft:'20 August 1866: the war is declared over',h:'Peace, officially',
  p:'When the last of the Southern states had formed a new government, President Johnson proclaimed that the insurrection was at an end, and that peace, order and civil authority now existed throughout the United States.',
  w:'The fighting had stopped in 1865; now the war was over in law too. But the quarrel over Reconstruction was only beginning.'}];
chain(sl,S,i=>{
  const P=`<rect width="720" height="400" fill="${BG0}"/>`;
  if(i===0){const vb=vLL(-94.5,24.3,-74.5,39.2);G.map(vb,base(k=>CSA11.includes(k)?CSA:BORDER.includes(k)||k==='wv'?BOR:FREE61.includes(k)?UNI:TERRB),'',
    ['richmond','atlanta','columbia','charleston'].map(k=>M.mk(k,{richmond:'Richmond',atlanta:'Atlanta',columbia:'Columbia',charleston:'Charleston'}[k],k==='atlanta'?'l':'r','war')).join('')+M.lab(vb,[-86.2,32.0],'the defeated South','tag up'),{});return}
  if(i===3){G.map(V.EAST,base(k=>['ky','de'].includes(k)?SLAVE:k==='ak'?null:USB,{can:BRIT}),'',lab(V.EAST,'ky','Kentucky','#7a2a10')+M.lab(V.EAST,[-72.6,38.0],'Delaware','tag','#7a2a10')+M.lab(V.EAST,[-87,33],'slavery already ended','tag'),{});return}
  if(i===1)G.dia(720,400,P+Array.from({length:10},(_,j)=>man(90+j*60,300,.95,{coat:j===0?'#2f4f93':'#8e939c',arms:j===0?'one':'down',hat:'straw'})).join('')+`<rect x="60" y="150" width="60" height="180" rx="12" fill="none" stroke="#2f4f93" stroke-width="4" stroke-dasharray="8 6"/>`,
    labs([[360,40,'One voter in ten swears loyalty…','hd'],[360,350,'…and the state may form a new government','sm']]));
  else if(i===2)G.dia(720,400,P+man(130,320,1.2,{coat:'#2a2a30',legs:'#2a2a30',hair:'#3a3a3a',arms:'fwd'})+[0,1,2].map(j=>sheet(270+j*36,220+j*10,.7,4)).join('')+sheet(560,190,2,6,RED),
    labs([[130,360,'President Johnson','sm'],[310,320,'pardons','sm'],[560,330,'The Black Codes'],[560,355,'no vote, no jury, forced labour','sm']]));
  else G.dia(720,400,P+sheet(220,190,2.4,6)+flag(470,80,'us',120,76),labs([[220,340,'Proclamation, 20 August 1866'],[530,300,'peace throughout the United States','sm']]));
});
}

/* ---------- slide 23: Alaska ---------- */
{
const sl=$('#s23'),G=stage(23),AK=vLL(-188,50.5,-127,72.5),vb=V.NA;
const BER=[[-188,53.5],[-170,56.0],[-155,58.5],[-144.4,59.9]];
const S=[
 {lab:'1741',yr:'1741–1799',ft:'1741 to 1799: Russian America',h:'Fur traders from Siberia',
  p:'Vitus Bering, sailing for Russia, reached Alaska in 1741. Russian traders followed, hunting sea otters for their fur, and in 1799 the Tsar gave a trading company the right to run the colony. Its capital was later moved to Sitka.',
  w:'Russia held the long coast with a few hundred settlers, half a world away from St Petersburg.'},
 {lab:'1856',ft:'1856: after the Crimean War, Russia wants to sell',h:'Too far to defend',
  p:'Russia had lost the Crimean War, told in The Russian Revolution and the Soviet Union, and needed money. Alaska could easily be seized by Britain from Canada, and the fur trade had declined. Russia decided to sell it to the United States, a friendly power; the American Civil War put off the sale.',
  w:'Better to sell Alaska to a friend than to lose it to an enemy.'},
 {lab:'1867',ft:'1867: Seward buys Alaska for $7.2 million',h:'‘Seward’s Folly’',
  p:'Secretary of State William Seward signed the treaty on 30 March 1867. The price was $7.2 million, about two cents an acre, for 1.7 million square km. Critics mocked it as ‘Seward’s Folly’ and ‘Seward’s Icebox’.',
  w:'Gold, found there in the 1880s and 1890s, and later oil, made Alaska one of the best bargains in history.'},
 {lab:'1783–1867',ft:'1783 to 1867: how the United States grew more than sixfold',h:'By negotiation, purchase and war',
  p:'By negotiation: the land to the Mississippi (1783), Florida (1819) and Oregon (1846). By purchase: Louisiana (1803), the Gadsden Purchase, a strip bought from Mexico in 1853 for a railway route, and Alaska (1867). By annexation: Texas (1845). By war: California and the South-west (1848).',
  w:'In less than a century the thirteen states on the Atlantic had become a nation reaching from the Atlantic to the Pacific, and to the Arctic.',wl:'In short:'}];
chain(sl,S,i=>{
  if(i===3){G.map(vb,base(()=>null,{can:BRIT,rus:'var(--land)',extra:us83(ACQ.us83,ACQ.fl19)+['lp','tx45','or46','mc48','gd53'].map(k=>rg(k,ACQ[k])).join('')+sp('ak',ACQ.ak)}),'',
    [[[-81,38.5],'1783'],[[-98.5,43],'1803'],[[-81.6,28.6],'1819'],[[-99,31.2],'1845'],[[-118.5,45.5],'1846'],[[-116.5,38.5],'1848'],[[-110.8,31.9],'1853'],[[-152,64],'1867']].map(([c,t])=>M.lab(vb,c,t,'yrl')).join(''),{lines:false});return}
  const ak=i===2?ACQ.ak:RUSS;
  G.map(AK,base(k=>k==='ak'?ak:null,{can:BRIT,rus:RUSS}),i===0?rt(BER,'','',true):'',
    M.mk('sitka','Sitka','r',i===2?'':'cap')+M.mk('kodiak','Kodiak','b')+M.lab(AK,[-152,64.5],i===2?'Alaska, 1867':'Russian America','tag up')+M.lab(AK,[-131.5,63],'British Canada','tag up')+M.lab(AK,[-180,67.5],'Russia','tag up')+
    (i===0?M.lab(AK,[-172,54.3],'Bering, 1741','tag','#b3312c'):'')+(i===2?M.lab(AK,[-145.5,62.6],'$7.2 million','tag','#6b3a10'):''),{hi:['yuk']});
});
}

/* ---------- slide 24: Reconstruction to 1877 ---------- */
{
const sl=$('#s24'),G=stage(24),vb=vLL(-101,24.3,-74.5,39.2);
const DIST={va:'#c8643b',nc:'#e0a030',sc:'#e0a030',ga:'#7a9e4a',al:'#7a9e4a',fl:'#7a9e4a',ms:'#4a8fb0',ar:'#4a8fb0',la:'#9a6ab0',tx:'#9a6ab0'};
const DN={va:'1',nc:'2',sc:'2',ga:'3',al:'3',fl:'3',ms:'4',ar:'4',la:'5',tx:'5'};
const READM={tn:'1866',ar:'1868',nc:'1868',sc:'1868',la:'1868',al:'1868',fl:'1868',va:'1870',ms:'1870',tx:'1870',ga:'1870'};
const OTHER=k=>BORDER.includes(k)||k==='wv'||FREE61.includes(k)?'#c9d4e6':TERR;
const S=[
 {lab:'1867',ft:'1867: Congress puts the South under the army',h:'Five military districts',
  p:'Angered by the Black Codes, the Republicans in Congress passed the Reconstruction Acts over Johnson’s veto. Ten Southern states were placed under the army in five military districts. To be readmitted, each had to give Black men the vote and accept the 14th Amendment.',
  w:'Johnson fought Congress at every step. In 1868 he was impeached, and escaped removal from office by a single vote.'},
 {lab:'1868',ft:'1868: the 14th Amendment',h:'Citizens, equal before the law',
  p:'Everyone born in the United States became a citizen, and no state could deny any person the equal protection of the laws.',
  w:'It overturned the Dred Scott decision of 1857. Its words are still used in American courts to protect civil rights.'},
 {lab:'1870',yr:'1866–1870',ft:'1866 to 1870: the Southern states are readmitted',h:'The 15th Amendment, and the Union whole again',
  p:'The 15th Amendment of 1870 said that the right to vote could not be denied on account of race, colour or previous condition of servitude. By 1870 every former Confederate state had been readmitted. Black men voted in large numbers, and some were elected to Congress.',
  w:'For a few years the South had governments elected by Black and white voters together.'},
 {lab:'Schools',yr:'1865–1872',ft:'Schools for the freed people',h:'The Freedmen’s Bureau',
  p:'A federal Freedmen’s Bureau, set up in 1865, gave out food and medical care, helped the freed people with work contracts, and with Northern charities opened schools for Black children and adults. Colleges for Black students, such as Fisk and Howard, were founded.',
  w:'Former slaves, many of whom had been forbidden by law to learn to read, filled the schools.'},
 {lab:'1877',ft:'1877: the last troops are withdrawn',h:'The end of Reconstruction',
  p:'White Southerners fought back, with votes and with terror by secret groups such as the Ku Klux Klan. After the disputed election of 1876, the new President, Rutherford B. Hayes, withdrew the last federal troops guarding the state governments of South Carolina and Louisiana in 1877.',
  w:'Without the troops, the Southern states soon took the vote away from most Black men and passed laws to segregate them. The equal rights promised in 1868 and 1870 were enforced only from the 1950s and 1960s.'}];
chain(sl,S,i=>{
  const P=`<rect width="720" height="400" fill="${BG0}"/>`;
  if(i===0){G.map(vb,base(k=>DIST[k]||(k==='tn'?'#e8ddc3':OTHER(k))),'',Object.keys(DIST).filter(k=>!['nc','al','fl','ar','tx'].includes(k)||true).map(k=>M.lab(vb,CEN[k],DN[k],'yrl')).join('')+lab(vb,'tn','Tennessee: back in 1866'),{});return}
  if(i===2){G.map(vb,base(k=>READM[k]==='1866'?'#9db3e0':READM[k]==='1868'?'#6f8fd0':READM[k]==='1870'?'#3b5ea8':OTHER(k)),'',Object.entries(READM).map(([k,y])=>M.lab(vb,CEN[k],y,'yrl')).join('')+M.lab(vb,[-77,30.6],'year readmitted','tag'),{});return}
  if(i===4){G.map(vb,base(k=>['sc','la'].includes(k)?'#c9a227':CSA11.includes(k)?'#d8cfb8':OTHER(k)),rt(['columbia',[-79.5,36.5],[-78.2,38.2]],'b')+rt([[-91.2,30.5],[-87.5,34.5],[-84.5,37.8]],'b'),
    lab(vb,'sc','S. Carolina')+lab(vb,'la','Louisiana')+M.lab(vb,[-77.0,30.4],'the last troops<br>leave, 1877','tag two','#1f3f7a'),{});return}
  if(i===1)G.dia(720,400,P+scales(360,350,1,0,'#c8643b','#5f93d1')+slave(250,230,.62)+man(470,230,.62,{coat:'#5a6470'}),labs([[360,40,'Equal protection of the laws','hd'],[360,370,'born in the United States = a citizen','sm']]));
  else G.dia(720,400,P+school(360,300,1.1)+[0,1,2,3].map(j=>man(170+j*40+(j>1?300:0),330,.6,{skin:SKD,coat:['#8a4a3a','#4a6a8a','#6a7a4a','#8a6a3a'][j]})).join(''),labs([[360,40,'A school of the Freedmen’s Bureau','hd'],[360,370,'children and adults learning to read','sm']]));
});
}

/* ---------- recall ---------- */
Story.start({slug:'expansion-and-civil-war',
  names:['Introduction','1783: to the Mississippi','1803: Louisiana','1819: Florida','Free and slave states','North and South','State rights','Abolitionists','1845: Texas','1846: Oregon','1848: war with Mexico','Manifest Destiny','The 1850s','1860: secession','Fort Sumter','The two sides','1861–1862','Emancipation','1863–1865','Lincoln','Results','Reconstruction begins','1867: Alaska','Reconstruction to 1877','Quick recall'],
  recall:[
   ['By which treaty did the United States gain the land to the Mississippi, and when?','The Treaty of Paris, 1783, with Britain.'],
   ['From whom, when and for how much was Louisiana bought?','From France, in 1803, for $15 million. It more than doubled the United States.'],
   ['How did the United States gain Florida?','Spain handed it over by the Florida Purchase Treaty of 1819.'],
   ['When did Texas join the United States, and what had it been before?','In 1845, as the 28th state. It had broken away from Mexico in 1836 as the Republic of Texas.'],
   ['What did the Oregon Treaty of 1846 settle?','The border with Britain in the Pacific Northwest, along the 49th parallel.'],
   ['What did the Treaty of Guadalupe Hidalgo (1848) give the United States?','About 1.3 million square km from Mexico, including California, Nevada and Utah, for $15 million.'],
   ['From whom was Alaska bought, and when?','From Russia, under Tsar Alexander II, in 1867.'],
   ['What was Manifest Destiny?','The belief that the expansion of the United States across the continent was ordained by Providence, for the growth of liberty and self-government.'],
   ['What was the Missouri Compromise of 1820?','Missouri joined as a slave state and Maine as a free one, and slavery was banned in the rest of the Louisiana Purchase north of 36°30′.'],
   ['Who wrote Uncle Tom’s Cabin, and when?','Harriet Beecher Stowe, in 1852.'],
   ['What were the six causes of the Civil War?','Slavery, state rights, westward expansion, the economy, the election of Lincoln and secession.'],
   ['Which state seceded first?','South Carolina, in December 1860.'],
   ['Where and when did the Civil War begin?','At Fort Sumter in South Carolina, on 12 April 1861.'],
   ['What did the Emancipation Proclamation do?','From 1 January 1863 it declared free the slaves in the rebel states, and let the Union recruit Black soldiers.'],
   ['How and when did the war end?','Lee surrendered to Grant at Appomattox on 9 April 1865.'],
   ['Who killed Lincoln, and where?','John Wilkes Booth, an actor, at Ford’s Theatre in Washington, on 14 April 1865.'],
   ['What did the 13th, 14th and 15th Amendments do?','Abolished slavery (1865); made Black people citizens with equal protection of the laws (1868); gave the vote to all male citizens whatever their race (1870).'],
   ['When did Reconstruction end?','In 1877, when the last federal troops were withdrawn from the South.']]});
}
