/* Imperialism: the pictures on each slide and what tapping them does.
   The pictures are kept in groups (LIB), one group of steps for each theme; PLAN, at the end, deals them out to the slides in date order.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js: one world frame in the Miller projection, with today's countries (c), their borders (b),
   rivers (RV), lakes and regions (R2) built from admin-1 units or cut with hand-drawn lines. Every old border is approximate.
   Routes, lines and places are drawn here in longitude and latitude. */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const K=D.K,TOP=D.top;
/* the projection of map-data.js: a longitude and latitude to x, y */
const mil=lat=>180/Math.PI*1.25*Math.log(Math.tan(Math.PI/4+0.4*lat*Math.PI/180));
const llW=(lon,lat)=>[f1((lon+180)*K),f1((TOP-mil(lat))*K)];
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
  const go=i=>{$$('button',el).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)});set(i)};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;go(+b.dataset.i)});
  go(0);
  return {go};
}
/* a chain of events: a track of steps above the picture. Each step calls show(i) to draw its picture,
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
const labs=L=>vb=>L.map(([x,y,t,c])=>lbx(vb,[x,y],t,c||'')).join('');
/* a legend under a picture: [colour, label, hatched] */
const legend=(el,items)=>{if(el)el.innerHTML=items.map(([c,t,h])=>`<span><i class="${h?'hx':''}" style="--c:${c}"></i>${t}</span>`).join('')};

/* ---------- the map ---------- */
$('#landW').innerHTML=Object.values(D.c).map(d=>`<path d="${d}"/>`).join('');
const C=D.c,R=D.R2;
const pt=c=>typeof c==='string'?llW(...PL[c]):llW(...c);
/* a view: the box round a longitude and latitude rectangle (west, south, east, north); Miller keeps it a rectangle */
const vLL=(w,s,e,n)=>{const [x0,y1]=llW(w,s),[x1,y0]=llW(e,n);return [x0,y0,f1(x1-x0),f1(y1-y0)]};
/* a line through longitudes and latitudes */
const lineLL=pts=>'M'+pts.map(p=>pt(p).join(',')).join('L');
/* coloured map labels: a lighter shade of each colour for dark mode, where their halo is dark */
const DARK={'#1f3f7a':'#a9c1ee','#b3312c':'#f08a7a','#7a2a10':'#f0a080','#6b4a10':'#e8c070','#1f6f4a':'#8fd8b0','#5a2a8a':'#c9a9f0','#8a2a3a':'#f0a0b0','#3a3530':'#d8d0c0','#1f5f6b':'#8fd0dc'};
const M={
  pt,P:(...a)=>a.map(pt),
  /* draw a map view into a .fig: sea, coast and land, regions, borders, lakes, rivers, then over.
     o.lines=false hides today's borders; o.riv lists the rivers to draw (all by default), o.hi the ones to pick out;
     o.wrap draws the world a second time 360° to the east, for views across the Pacific */
  build(fig,vb,under='',over='',o={}){
    fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'560px':'';
    const svg=$('svg',fig),id=fig.id,s=f1(vb[2]/55),sw=f1(vb[2]/520);
    const mk=(n,c)=>`<marker id="${n}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="${c}"/></marker>`;
    svg.setAttribute('viewBox',vb.join(' '));svg.style.setProperty('--rw',f1(vb[2]/260));
    const riv=(o.riv||Object.keys(D.RV)).map(k=>D.RV[k]).join('');
    const world=`<use href="#landW" class="coastS" style="stroke-width:${sw}"/><use href="#landW" class="landF"/><g class="rgns">${under}</g>`+
     (o.lines===false?'':`<path class="bline" d="${D.b}"/>`)+`<path class="lake" d="${D.lakes}"/><path class="riv" d="${riv}"/>`+
     (o.hi||[]).map(k=>`<path class="riv hi" d="${D.RV[k]}"/>`).join('');
    svg.innerHTML=`<defs>${mk('ah'+id,'#b3312c')}${mk('ab'+id,'#1f3f7a')}${mk('ag'+id,'#1f6f4a')}${mk('ak'+id,'#3a3530')}</defs>`+
     `<rect class="seaR" x="-9000" y="-9000" width="30000" height="30000"/>`+world+(o.wrap?`<g transform="translate(${360*K},0)">${world}</g>`:'')+
     over.replace(/url\(#a([hbgk])\)/g,`url(#a$1${id})`);
    return svg;
  },
  /* a marker at a place (or a longitude and latitude); a = which side its name sits (r, l, t, b) */
  mk:(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" data-p="${pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
  lab:(vb,c,t,cls='tag',col='')=>`<span class="lb ${cls}" style="${at(vb,pt(c))}${col?`;--c:light-dark(${col},${DARK[col]||col})`:''}">${t}</span>`,
  place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
};
/* the colours of the empires */
const BR='#e07b8a',FR='#6276c8',DE='#857a6c',IT='#5ea25f',PT='#a173c4',BE='#e2b93c',ES='#e8913a',NL='#2f9a8e',RU='#c9a978',US='#2f4f93',JP='#c0502a',BOER='#b08a52',OT='#b5b07a';
const PC={br:BR,fr:FR,de:DE,it:IT,pt:PT,be:BE,es:ES,nl:NL,ru:RU,us:US,jp:JP};
const PN={br:'Britain',fr:'France',de:'Germany',it:'Italy',pt:'Portugal',be:'Belgium',es:'Spain',nl:'the Netherlands',ru:'Russia',us:'the United States',jp:'Japan'};
const LANDF='var(--land)';
const pale=c=>`color-mix(in srgb,${c} 32%,var(--land))`;
/* who held each of today's countries in 1914 (approximate; Europe's own borders are today's) */
const O14={};
const own=(p,ks)=>ks.split(' ').forEach(k=>O14[k]=p);
own('br','GBR IRL CAN AUS NZL ZAF IND PAK BGD MMR LKA MYS SGP BRN HKG EGY SDN SDS UGA KEN SOL ZMB ZWE MWI BWA LSO SWZ NGA GHA SLE GMB GUY BLZ JAM BHS TTO CYP MLT MUS SYC FJI SLB PNG KWT BHR ARE');
own('fr','FRA DZA TUN MAR MRT SEN MLI GIN CIV BFA NER BEN TCD CAF COG GAB MDG DJI COM VNM KHM LAO NCL');
own('de','DEU TGO CMR NAM TZA RWA BDI');
own('be','BEL COD');own('pt','PRT AGO MOZ GNB STP TLS MAC');own('it','ITA LBY ERI SOM');own('es','ESP SAH GNQ');own('nl','NLD IDN SUR');
own('ru','RUS KAZ UZB TKM KGZ TJK FIN EST LVA LTU BLR UKR MDA GEO ARM AZE');own('us','USA PHL PRI GUM');own('jp','JPN KOR PRK TWN');
/* the regions that changed hands inside today's countries in 1914 */
const X14=[['volta','de'],['jub','br'],['zan','br'],['ma_es','es'],['ma_ju','es'],['png_de','de'],['sakh_s','jp'],['kwantung','jp'],['canal','us'],['akc','br']];
/* paint today's countries: fill is an object or a function giving each country's colour (none = plain land) */
const cs=fill=>{const f=typeof fill==='function'?fill:k=>fill[k];return Object.keys(C).map(k=>{const c=f(k);return c?`<path d="${C[k]}" style="fill:${c}"/>`:''}).join('')};
const rg=(k,fill,cls='')=>`<path class="${cls}" d="${R[k]}" style="fill:${fill}"/>`;
const hx=(d,pat='hatch')=>`<path d="${d}" fill="url(#${pat})"/>`;
/* the empires of 1914; show lists the powers in full colour (all by default), the rest are pale; home=false leaves Europe plain */
function emp14(show,home=true){
  const on=p=>!show||show.includes(p);
  const HOME={GBR:1,IRL:1,FRA:1,DEU:1,BEL:1,PRT:1,ITA:1,ESP:1,NLD:1};
  const col=p=>p?(on(p)?PC[p]:pale(PC[p])):'';
  return cs(k=>!home&&HOME[k]?'':col(O14[k]))+X14.map(([r,p])=>rg(r,col(p))).join('');
}
/* a route that draws itself (points: places or longitudes and latitudes); c: '' red, 'b' blue, 'g' green, 'k' dark */
const rt=(pts,c='',cls='',head=true)=>`<path class="route${c==='b'?' blu':c==='g'?' grn':c==='k'?' dk':''} ${cls}" pathLength="1" d="M${M.P(...pts)[0]}${smooth(M.P(...pts))}"${head?` style="marker-end:url(#a${c||'h'})"`:''}/>`;
const hl=(pts,cls='')=>`<path class="hline ${cls}" d="${lineLL(pts)}"/>`;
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
  const m=$('#m'+n),d=$('#d'+n),key=$('#key'+n);
  return {m,d,key,
   map(vb,under,over,lab,o={},leg){if(d)d.hidden=true;m.hidden=false;M.build(m,vb,under,over,o);const ov=$('.ov',m);ov.innerHTML=typeof lab==='function'?lab(vb):lab;M.place(ov,vb);routes(m);legend(key,leg||[]);if(key)key.hidden=!leg;return vb},
   dia(w,h,svg,lab){if(m)m.hidden=true;d.hidden=false;d.classList.add('dg');const vb=scene(d,w,h,svg);$('.ov',d).innerHTML=typeof lab==='function'?lab(vb):lab;if(key){key.hidden=true;key.innerHTML=''}return vb}};
}
/* views */
const V={
  WORLD:vLL(-168,-47,180,73),
  AFR:vLL(-19,-36,53,38),
  ASIA:vLL(40,-12,150,56)
};
/* places */
const PL={lisbon:[-9.14,38.72],elmina:[-1.35,5.08],cape:[18.47,-34.36],capetown:[18.42,-33.92],calicut:[75.78,11.25],goa:[73.83,15.5],malacca:[102.25,2.2],
 macau:[113.55,22.2],dili:[125.57,-8.56],seville:[-5.98,37.39],potosi:[-65.75,-19.58],zacatecas:[-102.57,22.77],mexico:[-99.13,19.43],cuzco:[-71.97,-13.53],
 manila:[120.98,14.6],acapulco:[-99.9,16.85],havana:[-82.36,23.13],veracruz:[-96.13,19.2],batavia:[106.8,-6.2],ambon:[128.18,-3.7],colombo:[79.85,6.93],
 quebec:[-71.21,46.81],montreal:[-73.57,45.5],neworleans:[-90.07,29.95],jamestown:[-76.78,37.21],plymouthma:[-70.67,41.96],madras:[80.27,13.08],
 bombay:[72.88,19.08],calcutta:[88.36,22.57],newyork:[-74.0,40.71],amsterdam:[4.9,52.37],london:[-0.13,51.5],pondicherry:[79.83,11.93],arcot:[79.32,12.9],
 wandiwash:[79.6,12.5],plassey:[88.27,23.8],murshidabad:[88.27,24.18],sydney:[151.21,-33.87],singapore:[103.82,1.35],penang:[100.33,5.41],waitangi:[174.08,-35.27],
 hongkong:[114.17,22.3],canton:[113.26,23.13],amoy:[118.09,24.48],foochow:[119.3,26.08],ningpo:[121.55,29.87],shanghai:[121.47,31.23],nanking:[118.8,32.06],
 beijing:[116.4,39.9],tianjin:[117.2,39.13],saigon:[106.7,10.78],danang:[108.22,16.05],hue:[107.58,16.46],hanoi:[105.85,21.03],phnompenh:[104.92,11.56],
 vientiane:[102.6,17.97],bangkok:[100.5,13.75],vladivostok:[131.89,43.12],khabarovsk:[135.07,48.48],aigun:[127.45,50.25],tashkent:[69.24,41.3],samarkand:[66.96,39.65],
 bukhara:[64.42,39.77],khiva:[60.36,41.38],merv:[61.83,37.6],kabul:[69.17,34.53],kandahar:[65.71,31.61],quetta:[67.0,30.18],herat:[62.2,34.35],peshawar:[71.57,34.01],
 kimberley:[24.76,-28.74],johannesburg:[28.05,-26.2],pretoria:[28.19,-25.75],bloemfontein:[26.21,-29.12],durban:[31.02,-29.86],mafeking:[25.64,-25.86],
 ladysmith:[29.78,-28.56],suez:[32.55,29.97],portsaid:[32.3,31.26],alexandria:[29.92,31.2],cairo:[31.24,30.04],telelkebir:[31.83,30.55],aden:[45.03,12.8],
 khartoum:[32.53,15.59],omdurman:[32.48,15.64],fashoda:[32.12,9.88],elobeid:[30.22,13.18],mombasa:[39.67,-4.04],kampala:[32.58,0.35],zanzibar:[39.2,-6.16],
 ujiji:[29.63,-4.91],luanda:[13.23,-8.84],quelimane:[36.89,-17.88],vicfalls:[25.86,-17.92],boma:[13.05,-5.85],leopoldville:[15.31,-4.32],brazzaville:[15.28,-4.27],
 nyangwe:[26.18,-4.22],kisangani:[25.2,0.52],berlin:[13.4,52.52],brussels:[4.35,50.85],paris:[2.35,48.86],rome:[12.5,41.9],massawa:[39.45,15.61],assab:[42.74,13.01],
 adwa:[38.9,14.16],addis:[38.75,9.02],mogadishu:[45.34,2.04],windhoek:[17.08,-22.56],daressalaam:[39.28,-6.8],lome:[1.22,6.13],douala:[9.7,4.05],
 salisbury:[31.05,-17.83],bulawayo:[28.58,-20.15],tripoli:[13.19,32.89],tunis:[10.18,36.8],algiers:[3.06,36.75],dakar:[-17.44,14.69],saintlouis:[-16.5,16.03],
 freetown:[-13.23,8.48],lagos:[3.38,6.45],accra:[-0.19,5.6],monrovia:[-10.8,6.3],fes:[-5.0,34.03],tangier:[-5.8,35.77],mandalay:[96.08,21.98],rangoon:[96.16,16.84],
 santiago:[-75.82,20.02],guantanamo:[-75.15,19.95],sanjuan:[-66.1,18.47],guam:[144.75,13.47],honolulu:[-157.86,21.31],washington:[-77.04,38.9],
 sanfrancisco:[-122.42,37.77],colon:[-79.9,9.36],panama:[-79.52,8.98],bogota:[-74.07,4.71],portarthur:[121.26,38.81],mukden:[123.43,41.8],tsushima:[129.3,34.4],
 qingdao:[120.38,36.07],weihaiwei:[122.12,37.5],gzw:[110.36,21.27],seoul:[126.98,37.57],tokyo:[139.69,35.69],taipei:[121.56,25.04],tehran:[51.39,35.69],
 isfahan:[51.67,32.65],lhasa:[91.11,29.65],kashgar:[75.99,39.47],bolan:[67.6,29.6],dhaka:[90.4,23.8],delhi:[77.2,28.6],batum:[41.64,41.64]};

/* ---------- drawn things for the diagrams ---------- */
const SK='#e8c4a0',SKD='#7a5236',GOLD='#e2b648',RED='#b3243b',BG0='#ebe5d8';
/* a standing person, feet at (x, y), about 100 units tall */
const man=(x,y,s=1,o={})=>{const {coat='#3b4a5c',hat='',legs='#3a3a40',skin=SK,flip=false,robe=false,k='',hair='',arms='down',mo=false,beard=false,specs=false,rifle=false,sash='',hatc=''}=o;
 const ar=arms==='up'?['M-12,-68L-24,-100','M12,-68L24,-100']:arms==='one'?['M-12,-68L-23,-42','M12,-68L26,-102']:arms==='fwd'?['M-12,-68L-23,-42','M12,-68L36,-62']:arms==='both'?['M-12,-68L10,-56','M12,-68L30,-60']:arms==='bend'?['M-12,-68L-26,-46','M12,-68L26,-46']:['M-12,-68L-23,-42','M12,-68L23,-42'];
 const H={
  helmet:`<path d="M-17,-88Q-17,-108 0,-108Q17,-108 17,-88Z" fill="${hatc||'#efe6cc'}" stroke="${INK}" stroke-width="1.5"/><path d="M-22,-88H22" stroke="${hatc||'#efe6cc'}" stroke-width="4"/><path d="M-22,-88H22" stroke="${INK}" stroke-width=".8"/>`,
  kepi:`<path d="M-12,-92L-11,-104H11L12,-92Z" fill="${hatc||'#2f3f6b'}" stroke="${INK}" stroke-width="1.5"/><path d="M-13,-92H17" stroke="#1d1d22" stroke-width="3.5"/>`,
  cap:`<path d="M-13,-93Q-14,-104 0,-104Q14,-104 13,-93Z" fill="${hatc||'#5d6352'}" stroke="${INK}" stroke-width="1.5"/><path d="M-6,-93H18" stroke="#1d1d22" stroke-width="3.5"/>`,
  top:`<path d="M-15,-93H15M-10,-93V-116H10V-93" fill="${hatc||'#1d1d22'}" stroke="${hatc||'#1d1d22'}" stroke-width="4"/>`,
  crown:`<path d="M-12,-94L-13,-110L-6,-102L0,-112L6,-102L13,-110L12,-94Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`,
  turban:`<path d="M-14,-90Q-16,-106 0,-107Q16,-106 14,-90Q8,-96 0,-96Q-8,-96 -14,-90Z" fill="${hatc||'#efe8d8'}" stroke="${INK}" stroke-width="1.5"/>`,
  slouch:`<path d="M-22,-91Q0,-86 22,-93L14,-95Q12,-108 0,-108Q-12,-108 -13,-95Z" fill="${hatc||'#7a6040'}" stroke="${INK}" stroke-width="1.5"/>`,
  scarf:`<path d="M-13,-80Q-15,-102 0,-102Q15,-102 13,-80Q8,-94 0,-95Q-8,-94 -13,-80Z" fill="${hatc||'#c9a24a'}" stroke="${INK}" stroke-width="1.5"/>`};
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
const officer=(x,y,s=1,o={})=>man(x,y,s,{coat:'#b8442e',legs:'#2a2a30',hat:'helmet',mo:true,...o});
const african=(x,y,s=1,o={})=>man(x,y,s,{coat:'#c9a24a',legs:SKD,skin:SKD,...o});
const gent=(x,y,s=1,o={})=>man(x,y,s,{coat:'#2a2a30',legs:'#2a2a30',hat:'top',...o});
const paper=(w,h)=>`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#1f3f7a"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${RED}"/></marker><marker id="ahk" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="${INK}"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#2e7d5b"/></marker></defs><rect width="${w}" height="${h}" fill="${BG0}"/>`;
const arr=(d,c='#1f3f7a',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const card=(x,y,w,h,f='#f6f1e4',st='#b9ae98')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}" stroke="${st}" stroke-width="2.5"/>`;
const sheet=(x,y,s=1,lines=5,stamp='')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="14" fill="${stamp}" stroke="${INK}" stroke-width="2"/>`:''}</g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const bar=(x,y,w,h,v,max,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#d8cfb8"/><rect x="${x}" y="${y}" width="${f1(w*v/max)}" height="${h}" rx="4" fill="${c}"/>`;
/* vertical bars from a base line y0: [label, value, colour, value text] */
const vbars=(x0,y0,w,gap,rows,max,hmax)=>{let s='',L=[];rows.forEach(([t,v,c,vt],i)=>{const x=x0+i*(w+gap),h=f1(hmax*v/max);s+=`<rect x="${x}" y="${f1(y0-h)}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;L.push([x+w/2,y0+22,t,'sm']);L.push([x+w/2,f1(y0-h-18),vt||'','']);});return [s,L]};
/* a horizontal bar chart: rows of [label, value, colour, value text] */
const hbars=(x0,y0,w,rows,max,rowh=60,bh=30)=>{let s='',L=[];rows.forEach(([t,v,c,vt],i)=>{const y=y0+i*rowh;s+=bar(x0,y,w,bh,v,max,c);L.push([x0-14,y+bh/2,t,'r']);L.push([x0+w*v/max+10,y+bh/2,vt||'','l'])});return [s,L]};
const dots=(x,y,n,c,cols=10,g=18,r=6.5)=>Array.from({length:n},(_,i)=>`<circle cx="${x+(i%cols)*g}" cy="${y+Math.floor(i/cols)*g}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('');
const star=(x,y,r=20,c=GOLD)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;return (i?'L':'M')+f1(x+Math.cos(a)*q)+','+f1(y+Math.sin(a)*q)}).join('')}Z" fill="${c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
/* a classical building with columns, centred on x, its steps at y */
const hall=(x,y,s=1,c='#f1ebdd')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,-150L0,-196 110,-150Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-104" y="-150" width="208" height="16" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+
 [-84,-50,-16,18,52,86].map(a=>`<rect x="${a-8}" y="-134" width="16" height="112" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')+`<rect x="-114" y="-22" width="228" height="12" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-124" y="-10" width="248" height="10" fill="${c}" stroke="${INK}" stroke-width="2.5"/></g>`;
/* a factory with a smoking chimney */
const factory=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0V-60L-50,-80V-60L-20,-80V-60L10,-80V-60H40V-130H60V0Z" fill="#b5654a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M50,-136Q64,-160 48,-180Q36,-200 54,-222" fill="none" stroke="#8a8f96" stroke-width="10" stroke-linecap="round" opacity=".7"/>${[-66,-36,-6,24].map(a=>`<rect x="${a}" y="-44" width="16" height="18" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
/* a sailing ship facing right, waterline at (x, y) */
const sail=(x,y,s=1,col=RED)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-56,0H56L40,26H-40Z" fill="#5b3a26" stroke="${INK}" stroke-width="2.5"/><path d="M0,2V-96" stroke="#3a2a20" stroke-width="4"/><path d="M5,-92L48,-16H5ZM-5,-80L-42,-16H-5Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="2.5"/><path d="M0,-96h30l-9,9 9,9h-30z" fill="${col}"/></g>`;
/* a steamship facing right, waterline at (x, y) */
const steamer=(x,y,s=1,c='#3a3f48')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-90,-20H96L80,14H-80Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-50" y="-44" width="96" height="24" fill="#efe8d8" stroke="${INK}" stroke-width="2.5"/><rect x="-14" y="-82" width="20" height="40" fill="#b3312c" stroke="${INK}" stroke-width="2.5"/><path d="M-4,-88Q8,-108 -6,-124Q-16,-138 2,-152" fill="none" stroke="#8a8f96" stroke-width="9" stroke-linecap="round" opacity=".7"/>${[-36,-10,16].map(a=>`<circle cx="${a+12}" cy="-32" r="5" fill="#f3d98a" stroke="${INK}" stroke-width="1.5"/>`).join('')}</g>`;
/* a small river steamboat with a paddle wheel at the back */
const boat=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-12H60L50,8H-62Z" fill="#6b5a3a" stroke="${INK}" stroke-width="2.5"/><rect x="-46" y="-36" width="70" height="24" fill="#efe8d8" stroke="${INK}" stroke-width="2.5"/><rect x="-20" y="-66" width="12" height="30" fill="#3a3f48" stroke="${INK}" stroke-width="2"/><circle cx="-72" cy="-6" r="16" fill="#8a5a3a" stroke="${INK}" stroke-width="2.5"/><path d="M-88,-6H-56M-72,-22V10" stroke="${INK}" stroke-width="2"/></g>`;
/* a steam train facing right */
const train=(x,y,s=1,c='#3a3f48')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0V-40H-60V-70H-30V-40H0V0Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-110,-40V-62H-86V-40" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="-56" width="110" height="56" rx="4" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/>${[28,58,88].map(a=>`<rect x="${a}" y="-46" width="20" height="18" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}${[-104,-70,-20,30,100].map(a=>`<circle cx="${a}" cy="4" r="13" fill="#2a2620" stroke="#8a8f96" stroke-width="3"/>`).join('')}<path d="M-138,0L-120,-24V0Z" fill="#8a8f96" stroke="${INK}" stroke-width="2"/></g>`;
/* an open book */
const book=(x,y,s=1,c='#7a2a18')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-50Q-40,-64 -84,-54V40Q-40,30 0,44Q40,30 84,40V-54Q40,-64 0,-50Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M0,-44Q-36,-58 -76,-48V32Q-36,22 0,36Q36,22 76,32V-48Q36,-58 0,-44Z" fill="#fbf6e8" stroke="${INK}" stroke-width="2"/><path d="M0,-44V36" stroke="${INK}" stroke-width="2"/>`+
 [-30,-14,2,18].map(v=>`<path d="M-64,${v}Q-36,${v-8} -10,${v-2}M10,${v-2}Q36,${v-8} 64,${v}" fill="none" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')+`</g>`;
/* flags: Britain (gb), France (fr), Germany 1871 (de), Italy (it), Belgium (be), Portugal (pt), Spain (es), the Netherlands (nl), Russia (ru), the United States (us), Japan (jp), Ethiopia (et) */
const flag=(x,y,kind,w=96,h=60,pole=true)=>{let f='';const W='#fbf7ee',B='#2f3f6b';
 const hz=cs=>cs.map((c,i)=>`<rect y="${f1(i*h/cs.length)}" width="${w}" height="${f1(h/cs.length+.5)}" fill="${c}"/>`).join('');
 const vt=cs=>cs.map((c,i)=>`<rect x="${f1(i*w/cs.length)}" width="${f1(w/cs.length+.5)}" height="${h}" fill="${c}"/>`).join('');
 if(kind==='us')f=Array.from({length:7},(_,i)=>`<rect y="${f1(i*h/7)}" width="${w}" height="${f1(h/7)}" fill="${i%2?W:RED}"/>`).join('')+`<rect width="${f1(w*.42)}" height="${f1(h*4/7)}" fill="${B}"/>`+[[8,8],[20,8],[32,8],[14,18],[26,18],[8,28],[20,28],[32,28]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.2" fill="${W}"/>`).join('');
 else if(kind==='gb')f=`<rect width="${w}" height="${h}" fill="${B}"/><path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="${W}" stroke-width="10"/><path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="${RED}" stroke-width="4"/><path d="M${w/2},0V${h}M0,${h/2}H${w}" stroke="${W}" stroke-width="16"/><path d="M${w/2},0V${h}M0,${h/2}H${w}" stroke="${RED}" stroke-width="9"/>`;
 else if(kind==='fr')f=vt([B,W,RED]);else if(kind==='it')f=vt(['#2f7a45',W,RED]);else if(kind==='be')f=vt(['#1d1d22','#f0c419',RED]);
 else if(kind==='de')f=hz(['#1d1d22',W,RED]);else if(kind==='es')f=hz([RED,'#f0c419','#f0c419',RED]);else if(kind==='nl')f=hz([RED,W,B]);else if(kind==='ru')f=hz([W,'#2f5fa8',RED]);
 else if(kind==='et')f=hz(['#2f7a45','#f0c419',RED]);
 else if(kind==='pt')f=`<rect width="${f1(w*.4)}" height="${h}" fill="#2f7a45"/><rect x="${f1(w*.4)}" width="${f1(w*.6)}" height="${h}" fill="${RED}"/><circle cx="${f1(w*.4)}" cy="${h/2}" r="${f1(h*.22)}" fill="#f0c419" stroke="${INK}" stroke-width="1"/>`;
 else if(kind==='jp')f=`<rect width="${w}" height="${h}" fill="${W}"/><circle cx="${w/2}" cy="${h/2}" r="${f1(h*.3)}" fill="${RED}"/>`;
 return `<g transform="translate(${x},${y})">${pole?`<path d="M0,0V${h+80}" stroke="#5b4a3a" stroke-width="5"/>`:''}<g transform="translate(${pole?2:0},0)">${f}<rect width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2"/></g></g>`};
/* a chest of coins, a bag of money */
const coins=(x,y,n,c=GOLD)=>Array.from({length:n},(_,i)=>`<ellipse cx="${x}" cy="${y-i*9}" rx="22" ry="7" fill="${c}" stroke="#8a6512" stroke-width="2"/>`).join('');
const bag=(x,y,s=1,t='£')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,-70L14,-70L8,-56Q44,-40 40,-8Q36,4 0,4Q-36,4 -40,-8Q-44,-40 -8,-56Z" fill="#c9a24a" stroke="${INK}" stroke-width="2.5"/><path d="M-12,-58H12" stroke="${INK}" stroke-width="3"/><text x="0" y="-16" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#5a3a0a">${t}</text></g>`;
/* a church with a cross, a school with a bell, a hut */
const church=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-50" y="-70" width="100" height="70" fill="#f1ebdd" stroke="${INK}" stroke-width="3"/><path d="M-60,-70L0,-112 60,-70Z" fill="#9a6a4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0,-112V-150M-12,-138H12" stroke="${INK}" stroke-width="5"/><path d="M-12,0V-34Q0,-48 12,-34V0Z" fill="#5b4a3a" stroke="${INK}" stroke-width="2"/></g>`;
const school=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-90" y="-80" width="180" height="80" fill="#c4553a" stroke="${INK}" stroke-width="3"/><path d="M-104,-80L0,-140 104,-80Z" fill="#7a4a3a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-16" y="-170" width="32" height="34" fill="#f1ebdd" stroke="${INK}" stroke-width="2.5"/><path d="M-22,-170L0,-188 22,-170Z" fill="#7a4a3a" stroke="${INK}" stroke-width="2.5"/><path d="M-8,-142Q0,-162 8,-142Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><rect x="-16" y="-50" width="32" height="50" fill="#5b4a3a" stroke="${INK}" stroke-width="2.5"/>${[-66,40].map(a=>`<rect x="${a}" y="-62" width="26" height="28" fill="#f3d98a" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
const hut=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-40" y="-46" width="80" height="46" rx="8" fill="#c9a06a" stroke="${INK}" stroke-width="2.5"/><path d="M-56,-40Q0,-110 56,-40Z" fill="#b8944a" stroke="${INK}" stroke-width="2.5"/><path d="M-10,0V-26H10V0" fill="#5b4a3a" stroke="${INK}" stroke-width="2"/></g>`;
/* a telegraph pole with wires */
const pole=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0V-150M-30,-140H30M-24,-120H24" stroke="#6b4a2e" stroke-width="7" stroke-linecap="round"/><path d="M-120,-136Q-60,-124 -30,-140M30,-140Q70,-124 120,-136M-120,-116Q-60,-104 -24,-120M24,-120Q70,-104 120,-116" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
/* a rifle lying across; a machine gun on a tripod */
const rifle=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,6L-60,-2H90" stroke="#6b4a2e" stroke-width="12" stroke-linecap="round"/><path d="M0,-4H120" stroke="#5b616b" stroke-width="6" stroke-linecap="round"/><path d="M120,-4H150" stroke="#8a8f96" stroke-width="3"/></g>`;
const maxim=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-40,0L0,-46L40,0M0,-46V0" stroke="#3a3f48" stroke-width="7" stroke-linecap="round"/><rect x="-46" y="-74" width="84" height="30" rx="6" fill="#5b616b" stroke="${INK}" stroke-width="2.5"/><path d="M38,-62H120" stroke="#3a3f48" stroke-width="9" stroke-linecap="round"/><path d="M-46,-60H-70" stroke="#6b4a2e" stroke-width="8" stroke-linecap="round"/><path d="M-20,-44L-30,-20L-4,-20Z" fill="#c9a24a" stroke="${INK}" stroke-width="1.5"/></g>`;
/* a bottle of medicine */
const bottle=(x,y,s=1,t='quinine')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-26" y="-90" width="52" height="90" rx="10" fill="#c9e0d8" stroke="${INK}" stroke-width="2.5"/><rect x="-12" y="-112" width="24" height="24" fill="#8a6a4a" stroke="${INK}" stroke-width="2"/><rect x="-22" y="-62" width="44" height="30" fill="#fbf6e8" stroke="${INK}" stroke-width="1.5"/><text x="0" y="-42" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="${INK}">${t}</text></g>`;
/* a mosquito */
const mosq=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,-10Q-10,-40 0,-6M30,-10Q10,-40 0,-6" fill="#d8e4ea" stroke="${INK}" stroke-width="1.5" opacity=".9"/><ellipse cx="0" cy="0" rx="22" ry="5" fill="#3a3530"/><circle cx="24" cy="-1" r="5" fill="#3a3530"/><path d="M28,0L48,6M-6,4L-18,22M2,4L-2,24M8,4L16,22" stroke="${INK}" stroke-width="2"/></g>`;

const LIB={};
/* ---------- pictures: the world in 1914, and the four forms ---------- */
{
let G;const P=paper(720,420);
const S=[
 {lab:'1914',ft:'1914: the empires at their height',h:'A world of empires',
  p:'By 1914 a handful of powers ruled most of the earth. Britain alone ruled about a fifth of the world’s land and nearly a quarter of its people. France held most of north and west Africa and Indochina; Russia reached from Europe to the Pacific.',
  w:'Colour by colour, the map shows four centuries of imperialism, and most of it was taken in the last forty years.',wl:'What to notice:'},
 {lab:'Colony',yr:'1858–1947',ft:'A colony: India under the British Crown',h:'Ruled directly',
  p:'A colony is ruled by another country. From 1858 India was ruled by the British Crown through a Viceroy and British officials; Indians had no say in choosing the government that ruled them.',
  w:'All power over the territory lies with the ruling country.',wl:'The form:'},
 {lab:'Protec&shy;torate',aria:'Protectorate',yr:'1912–1956',ft:'A protectorate: Morocco under France',h:'Its own ruler, another country’s control',
  p:'In 1912 Morocco became a French protectorate. The Sultan kept his throne and his ministers, but a French Resident-General controlled foreign affairs, the army and the money.',
  w:'The local ruler stays, as a front for foreign control.',wl:'The form:'},
 {lab:'Sphere',yr:'About 1900',ft:'Spheres of influence: China about 1900',h:'Rights, not rule',
  p:'China kept its emperor and government. But in each sphere a foreign power claimed the sole right to build railways, open mines and lend money: Russia in Manchuria, Germany in Shandong, Britain in the Yangtze valley, France in the south and Japan in Fujian.',
  w:'A sphere of influence is a claim on trade and investment, made against other powers.',wl:'The form:'},
 {lab:'Economic',yr:'About 1910',ft:'Economic imperialism: Honduras and the fruit companies',h:'Independent in name',
  p:'Honduras was an independent republic. But American fruit companies owned much of its best land, its railways and its ports, and backed the presidents who served them. In 1904 the American writer O. Henry coined the name ‘banana republic’ for such a country.',
  w:'No flag changes, but the country’s policies are made to suit foreign companies.',wl:'The form:'}];
const ruler=(x,y,c,t)=>card(x-110,y,220,140,c,'#8a7f6a');
LIB[1]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=V.WORLD;G.map(vb,emp14(),'',M.lab(vb,[80,24],'British India','tag')+M.lab(vb,[100,58],'Russian','tag')+M.lab(vb,[3,15],'French','tag')+M.lab(vb,[-100,40],'United States','tag'),{},
    [[BR,'Britain'],[FR,'France'],[DE,'Germany'],[BE,'Belgium'],[PT,'Portugal'],[IT,'Italy'],[ES,'Spain'],[NL,'Netherlands'],[RU,'Russia'],[US,'United States'],[JP,'Japan']]);return}
  if(i===3){const vb=vLL(72,18,136,54);G.map(vb,cs({CHN:'#efe0bf'})+rg('cn_ru',RU)+rg('cn_de',DE)+rg('cn_br',BR)+rg('cn_fr',FR)+rg('cn_jp',JP),'',
    M.lab(vb,[125,46],'Russia','tag up')+M.lab(vb,[116.5,36.2],'Germany','tag')+M.lab(vb,[110,30.5],'Britain','tag up')+M.lab(vb,[104,24],'France','tag up')+M.lab(vb,[121,26.3],'Japan','tag')+M.lab(vb,[90,38],'China','tag up'),{riv:['yangtze','huang','xi']});return}
  if(i===1)G.dia(720,420,P+flag(70,70,'gb')+hall(250,300,.62)+arr('M340,190H430','#b3312c',7,'ahr')+card(450,80,230,260,'#f3dfc8','#b9ae98')+officer(520,300,.95)+man(620,300,.85,{skin:SKD,coat:'#e8dcc0',hat:'turban'}),
    labs([[250,340,'London: Parliament and Crown','sm'],[385,165,'laws, governor','sm'],[565,60,'India','hd'],[565,360,'a British Viceroy rules','sm']]));
  else if(i===2)G.dia(720,420,P+flag(70,70,'fr')+hall(250,300,.62)+arr('M340,170H430','#b3312c',7,'ahr')+card(450,80,230,260,'#f3dfc8','#b9ae98')+man(530,300,.95,{coat:'#efe8d8',hat:'turban',robe:true,skin:'#c9946a'})+man(620,300,.95,{coat:'#3b4a5c',hat:'kepi',hatc:'#2f3f6b',mo:true}),
    labs([[250,340,'Paris','sm'],[385,140,'army, money,','sm'],[385,195,'foreign affairs','sm'],[565,60,'Morocco','hd'],[520,360,'the Sultan','sm'],[640,388,'French Resident','sm']]));
  else G.dia(720,420,P+card(60,80,260,260,'#e7f0dc','#9aae86')+flag(150,110,'us',70,44,false)+[0,1,2,3,4].map(j=>`<path d="M${100+j*44},300V230" stroke="#6b5a3a" stroke-width="6"/><path d="M${100+j*44},235Q${80+j*44},210 ${92+j*44},200M${100+j*44},235Q${120+j*44},210 ${108+j*44},200" fill="none" stroke="#3f7a3a" stroke-width="9" stroke-linecap="round"/><path d="M${96+j*44},260q4,10 8,0" stroke="#e2c23a" stroke-width="7" fill="none"/>`).join('')+
    arr('M330,210H430','#b3312c',7,'ahr')+card(450,80,230,260,'#f3dfc8','#b9ae98')+man(565,300,.95,{coat:'#2a2a30',hat:'top',hatc:'#2a2a30',sash:'#3a6ab0'}),
    labs([[190,60,'American fruit companies','hd'],[190,330,'plantations, railways, ports','sm'],[380,185,'money, orders','sm'],[565,60,'Honduras','hd'],[565,330,'its own president','sm']]));
}};
}

/* ---------- pictures: trading empires ---------- */
{
let G;
const SPAM='MEX GTM BLZ HND SLV NIC CRI PAN CUB DOM HTI PRI JAM COL VEN ECU PER BOL CHL ARG PRY URY'.split(' ');
const S=[
 {lab:'1482',yr:'1482–1498',ft:'1482 to 1498: the Portuguese go round Africa to India',h:'Forts on the coast, then the way to India',
  p:'The Portuguese worked their way down Africa’s west coast, building forts such as Elmina (1482) to trade for gold, ivory and slaves. Bartolomeu Dias rounded the Cape of Good Hope in 1488, and in 1498 Vasco da Gama reached Calicut in India.',
  w:'Portugal now had a sea route to the spices of Asia, and guarded it with a chain of forts from Africa to Malacca.'},
 {lab:'1492',yr:'1492–1600',ft:'By 1600: Spanish and Portuguese America',h:'Spain conquers an empire',
  p:'Columbus reached the Caribbean in 1492, sailing for Spain. Within fifty years Spanish conquistadors had overthrown the Aztec empire of Mexico (1519–21) and the Inca empire of Peru (1532–33). Portugal held Brazil, on its side of the line agreed with Spain at Tordesillas in 1494.',
  w:'Spain now ruled millions of people across the Atlantic. Most of the native peoples died, from European diseases, war and forced labour.'},
 {lab:'1500',yr:'1500–1550',ft:'1500 to 1550: the Atlantic trade grows eightfold',h:'More ships every year',
  p:'Ships crossed the Atlantic in ever greater numbers, carrying settlers, soldiers and goods out to the Americas and silver, sugar and hides back to Seville, the only Spanish port allowed to trade with the colonies.',
  w:'Trade and conquest went together: every new colony meant more trade.'},
 {lab:'1545',yr:'1545–1600',ft:'From 1545: American silver flows to Europe and Asia',h:'A mountain of silver',
  p:'In 1545 the Spanish found a mountain of silver at Potosí, in today’s Bolivia, and soon after rich mines in Mexico. Treasure fleets carried the silver to Seville every year; from 1565 galleons also took it from Acapulco across the Pacific to Manila, to buy Chinese silk and porcelain.',
  w:'So much silver reached Europe that prices rose for a century. More money in circulation helped trade to grow.'}];
LIB[2]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(-35,-40,85,45);G.map(vb,cs({PRT:PT}),rt(['lisbon',[-16,24],[-19,12],[-8,2],[4,-12],[11,-28],[19,-36.5],[32,-31],[40,-18],[42,-4],[55,6],'calicut'],'b'),
    M.mk('elmina','Elmina 1482','b')+M.mk('cape','Cape 1488','l')+M.mk('calicut','Calicut 1498','l')+M.mk('lisbon','Lisbon','l')+M.lab(vb,[-22,-12],'Atlantic','sea')+M.lab(vb,[70,-15],'Indian Ocean','sea'),{lines:false,riv:[]});return}
  if(i===1){const vb=vLL(-120,-56,-25,35);G.map(vb,cs(k=>SPAM.includes(k)?ES:k==='BRA'?PT:''),hl([[-46.6,8],[-46.6,-30]],'blk'),
    M.lab(vb,[-101,24],'Spanish','tag up')+M.lab(vb,[-66,-24],'Spanish','tag up')+M.lab(vb,[-50,-10],'Portuguese','tag up')+M.lab(vb,[-43,5],'Tordesillas line','tag')+M.mk('mexico','Mexico','l')+M.mk('cuzco','Cuzco','l'),{lines:false,riv:[]},
    [[ES,'Spanish, by 1600'],[PT,'Portuguese']]);return}
  if(i===2){const P=paper(720,380);G.dia(720,380,P+sail(130,250,.8)+[0,1,2,3,4,5,6,7].map(j=>sail(330+(j%4)*92,j<4?190:310,.55)).join('')+`<path d="M260,80V340" stroke="#b9ae98" stroke-width="2" stroke-dasharray="6 6"/>`,
    labs([[130,60,'1500','big'],[500,60,'1550','big'],[130,320,'1 ship','sm'],[500,355,'8 ships for every one in 1500','sm']]));return}
  const vb=vLL(-125,-35,0,45);
  G.map(vb,cs(k=>SPAM.includes(k)?ES:k==='BRA'?PT:k==='ESP'?ES:''),rt(['potosi',[-70,-18],[-79,-8],[-80,0],[-79.5,9],'veracruz'],'','thin',false)+rt(['zacatecas','veracruz','havana',[-60,30],[-30,38],'seville'],'')+rt(['acapulco',[-115,14],[-125,13]],'k','thin'),
    M.mk('potosi','Potosí','r')+M.mk('zacatecas','Mexico’s mines','r')+M.mk('havana','Havana','t')+M.mk('seville','Seville','l')+M.mk('acapulco','Acapulco: to Manila','b'),{lines:false,riv:[]});
}};
}

/* ---------- pictures: new rivals ---------- */
{
let G;
const S=[
 {lab:'1602',yr:'1602–1658',ft:'1602 to 1658: the Dutch take the Spice Islands',h:'The Dutch East India Company',
  p:'The Dutch East India Company, founded in 1602, seized the Spice Islands, the only source of cloves and nutmeg, and made Batavia (today’s Jakarta) its capital in 1619. It took Malacca from Portugal in 1641 and drove the Portuguese out of Ceylon by 1658.',
  w:'The Dutch now controlled the spice trade, and Portugal had lost its best ports in Asia.'},
 {lab:'1608',yr:'1608–1682',ft:'1608 to 1682: New France in North America',h:'Fur traders, missionaries and a claim to the Mississippi',
  p:'Samuel de Champlain founded Quebec in 1608. French fur traders and missionaries went up the St Lawrence to the Great Lakes, and in 1682 La Salle travelled down the Mississippi to its mouth and claimed its whole basin for France, naming it Louisiana after Louis XIV.',
  w:'New France was huge but had few settlers: fewer than 80,000 by the 1750s, against more than a million in the English colonies.'},
 {lab:'1607',yr:'1607–1620',ft:'1607 to 1620: English colonies in America',h:'Colonies of settlers',
  p:'The English founded Jamestown in Virginia in 1607, and the Pilgrims landed at Plymouth in 1620. Unlike New France, the English colonies filled with settlers, who came for land and for the freedom to worship as they wished.',
  w:'By 1733 there were thirteen English colonies along the Atlantic coast. How they broke away is told in The American Revolution.'},
 {lab:'1639',yr:'1639–1690',ft:'1639 to 1690: English trading posts in India',h:'Madras, Bombay and Calcutta',
  p:'The English East India Company built its trading posts in India: Fort St George at Madras (1639), Bombay (given to the English king in 1661 as part of a Portuguese princess’s dowry, and passed to the Company in 1668) and Calcutta (1690).',
  w:'These three ports later became the bases from which Britain conquered India.'},
 {lab:'1652',yr:'1652–1674',ft:'1652 to 1674: Britain ends the Dutch lead at sea',h:'The Anglo-Dutch Wars',
  p:'England’s Navigation Act of 1651 let only English ships, or ships of the country that made the goods, bring them into England: a blow at the Dutch, the carriers of Europe’s trade. Three Anglo-Dutch Wars followed (1652–54, 1665–67, 1672–74). In 1664 the English took New Amsterdam and renamed it New York.',
  w:'From then on Britain’s navy grew until it was the strongest in the world.'},
 {lab:'Portugal',yr:'1641–1800',ft:'What Portugal kept in Asia: Goa, Macau and East Timor',h:'A shrinking empire',
  p:'Portugal lost Malacca and Ceylon to the Dutch, and Bombay went to England. Of its great chain of ports in Asia, it kept only Goa in India, Macau in China and part of the island of Timor. In the Americas it kept Brazil until 1822.',
  w:'Small nations that had led the way at sea could not hold their empires against larger rivals.'}];
LIB[3]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(76,-11,134,14);G.map(vb,cs({IDN:NL})+cs({LKA:pale(NL),MYS:''}),'',M.mk('batavia','Batavia 1619','b')+M.mk('ambon','Ambon 1605','t')+M.mk('malacca','Malacca 1641','t')+M.mk('colombo','Ceylon 1658','r')+M.lab(vb,[117,-2.8],'Dutch','tag up'),{lines:false,riv:[]});return}
  if(i===1){const vb=vLL(-112,22,-52,56);G.map(vb,rg('nf',FR)+rg('lou',FR),rt([[-87.5,41.8],[-89.5,38],'neworleans'],'b'),
    M.mk('quebec','Quebec 1608','r')+M.mk('montreal','Montreal','b')+M.lab(vb,[-98,39],'Louisiana','tag up')+M.lab(vb,[-77,50.5],'New France','tag up')+M.lab(vb,[-89,33],'La Salle, 1682','tag','#1f3f7a'),{lines:false,riv:['miss','stl'],hi:['miss']});return}
  if(i===2){const vb=vLL(-90,27,-62,49.5);G.map(vb,'','',M.mk('jamestown','Jamestown 1607','r')+M.mk('plymouthma','Plymouth 1620','r')+M.mk('quebec','French Quebec','b')+M.lab(vb,[-82,40.5],'English colonies','tag'),{lines:false,riv:[]});return}
  if(i===3){const vb=vLL(64,6,96,28);G.map(vb,'','',M.mk('madras','Madras 1639','r')+M.mk('bombay','Bombay 1661','l')+M.mk('calcutta','Calcutta 1690','l')+M.mk('goa','Portuguese Goa','l'),{lines:false,riv:['ganges','indus']});return}
  if(i===4){const P=paper(720,400);G.dia(720,400,P+`<path d="M0,300H720" stroke="#8fb0c4" stroke-width="40" opacity=".5"/>`+sail(170,300,.9,'#e8913a')+sail(540,300,.9,RED)+sheet(360,140,.9,5,RED)+cross(170,190,28,8),
    labs([[170,60,'Dutch ships','hd'],[540,60,'English ships','hd'],[360,215,'Navigation Act, 1651','sm'],[360,360,'New Amsterdam becomes New York, 1664','sm']]));return}
  const vb=vLL(62,-12,136,28);G.map(vb,'','',M.mk('goa','Goa','l')+M.mk('macau','Macau','r')+M.mk('dili','East Timor','t')+M.mk('malacca','<s>Malacca</s> 1641','b','lost')+M.mk('colombo','<s>Ceylon</s> 1658','b','lost')+M.mk('bombay','<s>Bombay</s> 1661','t','lost'),{lines:false,riv:[]});
}};
}

/* ---------- pictures: Britain against France ---------- */
{
let G;
const S=[
 {lab:'1746',yr:'1746–1763',ft:'1746 to 1763: the Carnatic Wars in South India',h:'Two companies, rival princes',
  p:'In three Carnatic Wars the British and French East India Companies backed rival Indian princes in the south. Dupleix, the French governor, at first had the upper hand, but Robert Clive’s defence of Arcot (1751) turned the tide, and Eyre Coote’s victory at Wandiwash (1760) decided it.',
  w:'After the British took Pondicherry in 1761, France could no longer challenge Britain in India.'},
 {lab:'1757',ft:'1757: Plassey, and the riches of Bengal',h:'The Battle of Plassey',
  p:'On 23 June 1757, at Plassey, Robert Clive’s small army of Company troops defeated Siraj-ud-Daulah, the Nawab of Bengal, after the Nawab’s commander Mir Jafar changed sides. In 1765 the Company won the right to collect the revenues of Bengal, Bihar and Orissa (the Diwani).',
  w:'Bengal, the richest province of India, now paid for the Company’s army.'},
 {lab:'1759',yr:'1759–1763',ft:'1763: France is gone from North America',h:'Quebec falls, and the Peace of Paris',
  p:'In the Seven Years’ War the British took Quebec (1759) and Montreal (1760). By the Treaty of Paris in 1763 France gave Canada and all its land east of the Mississippi to Britain, and Louisiana west of the river to its ally Spain; Spain gave Florida to Britain.',
  w:'France kept only two fishing islands off Canada and its rich sugar islands in the Caribbean.'},
 {lab:'1763',ft:'1763: Britain’s empire round the globe',h:'‘The sun never set on the British Empire’',
  p:'By 1763 Britain held North America from Hudson Bay to Florida, islands in the Caribbean, forts in West Africa, and Bengal and other footholds in India.',
  w:'The saying about the sun was first made about Spain’s empire. It was said most often of Britain’s in the 1800s, when British lands lay all round the globe.',wl:'What to notice:'}];
LIB[4]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(75,8.5,83,15.5);G.map(vb,rg('carn','#e6cf9a'),'',M.mk('madras','Madras','r','port')+M.mk('pondicherry','Pondicherry','r','port')+M.mk('arcot','Arcot 1751','l','war')+M.mk('wandiwash','Wandiwash 1760','l','war')+M.lab(vb,[78,11],'Carnatic','tag up'),{lines:false,riv:[]});return}
  if(i===1){const vb=vLL(84.5,20.5,92.5,27);G.map(vb,rg('bengal','#e6cf9a'),'',M.mk('calcutta','Calcutta','r','port')+M.mk('plassey','Plassey 1757','l','war')+M.mk('murshidabad','Murshidabad','r')+M.lab(vb,[86.5,25.6],'Bengal','tag up'),{lines:false,riv:['ganges','brahma']});return}
  if(i===2){const vb=vLL(-105,22,-52,57);G.map(vb,rg('can_e',BR)+rg('us_e',BR)+rg('fl_sp',BR)+rg('lou',ES),'',
    M.mk('quebec','Quebec 1759','r','war')+M.lab(vb,[-82,37],'British','tag up')+M.lab(vb,[-95,52],'British','tag up')+M.lab(vb,[-98,40],'Spanish','tag up'),{lines:false,riv:['miss','stl']},
    [[BR,'British, 1763'],[ES,'Spanish, 1763']]);return}
  const vb=V.WORLD;G.map(vb,rg('can_e',BR)+rg('us_e',BR)+rg('fl_sp',BR)+rg('bengal',BR)+cs({JAM:BR,BHS:BR,GMB:BR,GBR:BR}),'',
    M.lab(vb,[-85,45],'North America','tag')+M.lab(vb,[-77,18.5],'Caribbean','tag')+M.lab(vb,[-14,10],'West Africa','tag')+M.lab(vb,[88,26],'Bengal','tag')+M.mk('madras','','r')+M.mk('bombay','','l'),{lines:false,riv:[]},[[BR,'British, 1763']]);
}};
}

/* ---------- pictures: a century of calm ---------- */
{
let G;
const S=[
 {lab:'1776',yr:'1776–1783',ft:'1783: Britain loses thirteen colonies',h:'The United States',
  p:'In 1776 thirteen of Britain’s American colonies declared their independence, and in 1783 Britain recognised the United States, with all the land to the Mississippi. Britain kept Canada; Spain got Florida back. The story is told in The American Revolution.',
  w:'Many in Britain began to doubt that colonies of settlers would stay loyal for long.'},
 {lab:'1804',yr:'1804–1825',ft:'1825: Latin America is free',h:'Spain and Portugal lose the mainland',
  p:'Haiti won its freedom from France in 1804. While Napoleon’s armies occupied Spain and Portugal, Spain’s colonies rose in revolt; led by Simón Bolívar and José de San Martín, they were free by 1825. Brazil declared its independence from Portugal in 1822.',
  w:'Of its American empire Spain kept only Cuba and Puerto Rico.'},
 {lab:'1823',ft:'1823: the Monroe Doctrine',h:'‘The Americas are not to be colonised’',
  p:'President Monroe warned the European powers not to try to win back the new republics, or to take new colonies in the Americas; in return the United States would stay out of Europe’s quarrels. The United States had no navy strong enough to back this. It was Britain’s fleet, which wanted the new markets kept open, that really kept Europe out.',
  w:'The doctrine became the base of American policy in the hemisphere. Later it would be used to justify American intervention there.'},
 {lab:'1815',yr:'1815–1870',ft:'1815 to 1870: trade without rule',h:'The imperialism of free trade',
  p:'For half a century after Napoleon’s fall, Britain, the workshop of the world, preferred to trade freely with independent states rather than conquer them; historians call this ‘the imperialism of free trade’. In 1852 Benjamin Disraeli even called colonies ‘a millstone round our necks’. The calm was relative: Britain went on conquering India, where the Punjab fell in 1849.',
  w:'The race for colonies paused, until new rivals and new needs revived it after 1870.'}];
LIB[5]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(-105,22,-52,57);G.map(vb,rg('us_e',US)+rg('can_e',BR)+rg('lou',ES)+rg('fl_sp',ES),'',
    M.lab(vb,[-83,38],'United States','tag up')+M.lab(vb,[-95,53],'British','tag up')+M.lab(vb,[-98,40],'Spanish','tag up'),{lines:false,riv:['miss','stl']},[[US,'United States, 1783'],[BR,'British'],[ES,'Spanish']]);return}
  if(i===1){const vb=vLL(-118,-56,-32,32);G.map(vb,cs({CUB:ES,PRI:ES,GUY:BR,BLZ:BR,JAM:BR,BHS:BR,TTO:BR,SUR:NL,FRA:FR}),'',
    M.lab(vb,[-63,-15],'Brazil 1822','tag')+M.lab(vb,[-73,-36],'Spanish America, free by 1825','tag two')+M.lab(vb,[-72.5,17],'Haiti 1804','tag')+M.lab(vb,[-88,25.5],'Spanish Cuba','tag'),{riv:[]},
    [[ES,'Spanish'],[BR,'British'],[NL,'Dutch'],[FR,'French']]);return}
  const P=paper(720,400);
  if(i===2)G.dia(720,400,P+card(30,70,250,270,'#e6e0f0','#9a90b6')+man(105,300,.9,{coat:'#5a3a6a',hat:'crown'})+man(205,300,.9,{coat:'#3a5a7a',hat:'crown'})+arr('M290,200H420','#b3312c',7,'ahr')+cross(355,200,32,10)+card(440,70,250,270,'#e8efe0','#9aae86')+man(565,300,1,{coat:'#2a2a30',hat:'top'})+sheet(640,190,.55,4),
    labs([[155,45,'Europe’s monarchs','hd'],[565,45,'The Americas','hd'],[565,365,'President Monroe, 1823','sm'],[155,365,'no new colonies','sm']]));
  else G.dia(720,400,P+factory(130,280,.9)+steamer(330,250,.7)+arr('M420,165L520,110','#1f3f7a',5)+arr('M430,200H530','#1f3f7a',5)+arr('M420,235L520,290','#1f3f7a',5),
    labs([[140,335,'Britain<small>workshop of the world</small>','sm'],[625,95,'Latin America','sm'],[625,200,'the Ottoman Empire','sm'],[625,305,'China','sm'],[360,40,'trade without rule','hd']]));
}};
}

/* ---------- pictures: ports and settlers ---------- */
{
let G;
const S=[
 {lab:'1788',ft:'1788: the First Fleet reaches Australia',h:'A colony of convicts',
  p:'Having lost America, Britain needed a new place to send convicts. In January 1788 the First Fleet landed about 750 convicts and their guards at Sydney Cove. Free settlers and sheep farmers followed, and colonies spread round the continent.',
  w:'The Aboriginal peoples, who had lived in Australia for more than 50,000 years, were driven from their lands, and died in great numbers from new diseases and violence.'},
 {lab:'1819',ft:'1819: Singapore, on the way to China',h:'Singapore and the Straits Settlements',
  p:'In 1819 Stamford Raffles set up a British trading post at Singapore, an island at the tip of the Malay peninsula, where ships pass between the Indian Ocean and the China Sea. With Penang (1786) and Malacca (taken over from the Dutch in 1824) it formed the Straits Settlements in 1826. The Malay states inland came under British control from the 1870s.',
  w:'Singapore became the busiest port on the sea road to China.'},
 {lab:'1840',ft:'1840: New Zealand',h:'The Treaty of Waitangi',
  p:'In 1840 British officials and more than 500 Māori chiefs signed the Treaty of Waitangi, which made New Zealand a British colony. The English and Māori texts differed on what the chiefs had given up, and wars over land followed in the 1840s and 1860s.',
  w:'Settlers came in their thousands, and the Māori lost most of their land.'},
 {lab:'1842',yr:'1839–1842',ft:'1842: Hong Kong and five treaty ports',h:'The First Opium War',
  p:'British merchants sold opium from India in China, and the silver they earned paid for China’s tea. When China’s government seized and destroyed the opium at Canton in 1839, Britain went to war. The Treaty of Nanking (1842) gave Britain the island of Hong Kong and opened five ports to British trade.',
  w:'It was the first of the ‘unequal treaties’ that forced China open to foreign trade.'}];
LIB[6]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(110,-44,157,-9);G.map(vb,cs({AUS:BR}),'',M.mk('sydney','Sydney 1788','l')+M.lab(vb,[134,-25],'Australia','tag up'),{lines:false,riv:[]});return}
  if(i===1){const vb=vLL(94,-6,110,9);G.map(vb,cs({MYS:pale(BR),SGP:BR}),'',M.mk('singapore','Singapore 1819','b')+M.mk('penang','Penang 1786','l')+M.mk('malacca','Malacca 1824','l')+M.lab(vb,[101.5,4.2],'Malaya','tag up')+M.lab(vb,[106,4],'South China Sea','sea')+M.lab(vb,[96.5,1.5],'Strait of Malacca','sea'),{riv:[]});return}
  if(i===2){const vb=vLL(164,-48,180,-33);G.map(vb,cs({NZL:BR}),'',M.mk('waitangi','Waitangi 1840','l')+M.lab(vb,[170.5,-43.5],'New Zealand','tag up'),{lines:false,riv:[]});return}
  const vb=vLL(106,19,126,34);G.map(vb,cs({HKG:BR}),'',M.mk('hongkong','Hong Kong','b','port')+M.mk('canton','Canton','l')+M.mk('amoy','Amoy','r')+M.mk('foochow','Foochow','r')+M.mk('ningpo','Ningpo','r')+M.mk('shanghai','Shanghai','r')+M.mk('nanking','Nanking','l')+M.lab(vb,[112,29],'China','tag up'),{riv:['yangtze','xi']});
}};
}

/* ---------- pictures: the Cape and the Great Trek ---------- */
{
let G;const vb=vLL(14,-35.3,34.5,-21);
const S=[
 {lab:'1652',ft:'1652: a Dutch station at the Cape',h:'The Dutch at the Cape',
  p:'In 1652 the Dutch East India Company set up a station at the Cape, to supply its ships on the way to the East Indies with water, meat and vegetables. Its settlers, the Boers, spread inland as farmers, taking the land and cattle of the Khoikhoi and putting them to work; slaves were brought from Madagascar and the East Indies.',
  w:'For 150 years the Cape was a Dutch colony of farmers, far from the rest of the world.'},
 {lab:'1806',yr:'1806–1834',ft:'1806: Britain takes the Cape',h:'British rule',
  p:'Britain seized the Cape from the Dutch in 1795 and again in 1806, to guard the sea route to India, and kept it by treaty in 1814. British settlers arrived, English became the official language, and in 1834 slavery was abolished across the British Empire.',
  w:'Many Boers resented British rule, above all the end of slavery and the new protection given to Black and Khoikhoi workers.'},
 {lab:'1835',yr:'1835–1840',ft:'1835 to 1840: the Great Trek',h:'The Voortrekkers move north',
  p:'From 1835 about 12,000 Boers, the Voortrekkers, left the Cape with their wagons, cattle and servants, and moved north across the Orange River and east into Natal. In 1838 they defeated the Zulu at Blood River.',
  w:'They went looking for land of their own, beyond British rule.'},
 {lab:'1854',yr:'1843–1854',ft:'1854: two Boer republics',h:'The Transvaal and the Orange Free State',
  p:'Britain annexed Natal in 1843, so many Trekkers moved on. Britain then recognised two Boer republics beyond its borders: the Transvaal, or South African Republic, in 1852 and the Orange Free State in 1854.',
  w:'Two independent republics now lay north of the British colonies. Their land would turn out to hold the world’s richest diamond and gold deposits.'}];
const L=M.lab(vb,[22,-33.1],'Cape Colony','tag up')+M.mk('capetown','Cape Town','b','port');
LIB[7]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(vb,'','',M.mk('capetown','Cape Town 1652','b','port')+M.lab(vb,[25,-25],'Khoikhoi, San, Xhosa, Zulu and Sotho lands','tag two'),{lines:false,riv:['orange','vaal','limp']});return}
  if(i===1){G.map(vb,rg('za_cape',BR),'',L,{lines:false,riv:['orange','vaal','limp']},[[BR,'British Cape Colony (approximate)']]);return}
  if(i===2){G.map(vb,rg('za_cape',BR),rt([[26.5,-33.2],[26.3,-31.5],[26.6,-30.2],[26.8,-29.2],[27.3,-27.6],[27.1,-26.7]],'b')+rt([[26.8,-29.2],[28.6,-28.6],[30.5,-28.1]],'b'),
    L+M.mk([30.5,-28.1],'Blood River 1838','b','war')+M.lab(vb,[24.6,-27.8],'the Trek','tag','#1f3f7a'),{lines:false,riv:['orange','vaal','limp']});return}
  G.map(vb,rg('za_cape',BR)+rg('za_natal',BR)+rg('ls80','#e8dcc0')+rg('za_ofs',BOER)+rg('za_tvl',BOER),'',
    L+M.lab(vb,[28.6,-24.6],'Transvaal','tag up')+M.lab(vb,[25.8,-28.8],'Orange Free State','tag')+M.lab(vb,[30.6,-29.3],'Natal','tag'),{lines:false,riv:['orange','vaal','limp']},[[BR,'British'],[BOER,'Boer republics']]);
}};
}

/* ---------- pictures: explorers and missionaries ---------- */
{
let G;
const S=[
 {lab:'1853',yr:'1853–1856',ft:'1853 to 1856: Livingstone crosses Africa',h:'From coast to coast',
  p:'David Livingstone, a Scottish doctor and missionary, crossed Africa from coast to coast between 1853 and 1856, from Luanda on the Atlantic to Quelimane on the Indian Ocean. On the way he became the first European known to have seen the great falls on the Zambezi, which he named the Victoria Falls.',
  w:'His books and lectures made Africa famous in Britain. He believed that trade and Christianity together would end the slave trade.'},
 {lab:'1858',yr:'1858–1862',ft:'1858 to 1862: the source of the Nile',h:'The great lakes',
  p:'Richard Burton and John Speke reached Lake Tanganyika in 1858. Speke went on alone to a vast lake that he named Victoria, and in 1862 he found the Nile flowing out of it.',
  w:'Each journey filled in the map, and showed Europeans the riches and the routes of the interior.'},
 {lab:'1871',ft:'1871: ‘Dr Livingstone, I presume?’',h:'Stanley finds Livingstone',
  p:'Livingstone went missing while searching for the sources of the Nile. In November 1871 Henry Morton Stanley, a reporter sent by the New York Herald, found him at Ujiji, on Lake Tanganyika. Livingstone died in Africa in 1873.',
  w:'Stanley became famous. Within a few years he would explore the Congo, and open it to King Leopold.'},
 {lab:'Missions',yr:'1800s',ft:'The civilising mission',h:'Schools, clinics and churches',
  p:'Missions of many churches spread across Africa and Asia in the 1800s. They opened schools and clinics, fought the slave trade and translated the Bible into African languages. They also taught that African beliefs and customs were wrong, and often called on their governments to take over the lands where they worked.',
  w:'The ‘civilising mission’ gave empire a moral excuse: conquest could be described as a duty.'}];
LIB[8]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(8,-26,42,-4);G.map(vb,'',rt(['luanda',[16,-10.5],[20,-12.5],[23.8,-15.5],[24.2,-17.8],'vicfalls',[29.5,-16.2],[33.5,-16.2],'quelimane'],'b'),
    M.mk('luanda','Luanda 1854','b')+M.mk('vicfalls','Victoria Falls 1855','b')+M.mk('quelimane','Quelimane 1856','l'),{riv:['zamb','congo','kasai']});return}
  if(i===1||i===2){const vb=vLL(24,-10,42,5);G.map(vb,'',i===1?rt([[39.2,-6.4],[35,-5.6],[31,-5.2],'ujiji'],'b')+rt([[33,-5],[33,-2.8]],'b','thin'):rt([[39.2,-6.4],[35,-5.6],[31,-5.2],'ujiji'],'g'),
    (i===1?M.mk([33.2,0.43],'source of the Nile 1862','r')+M.lab(vb,[33,-1.2],'Lake Victoria','sea')+M.lab(vb,[30.7,-7.4],'Lake Tanganyika','sea'):M.mk('ujiji','Ujiji, November 1871','r')+M.lab(vb,[38.5,-3],'Stanley’s route','tag','#1f6f4a'))+M.mk('zanzibar','Zanzibar','b'),{riv:['nile','congo']});return}
  const P=paper(720,420);G.dia(720,420,P+church(180,330,1)+school(460,330,.75)+man(300,340,.85,{coat:'#2a2a30',hat:'',beard:'#8a7a6a'})+african(590,340,.65)+african(630,340,.55)+african(660,340,.6),
    labs([[180,365,'church','sm'],[460,365,'school','sm'],[300,395,'missionary','sm'],[625,395,'pupils','sm'],[360,40,'A mission station','hd']]));
}};
}

/* ---------- pictures: France and Russia in Asia ---------- */
{
let G;
const S=[
 {lab:'1856',yr:'1856–1860',ft:'1856 to 1860: the Second Opium War',h:'Britain and France against China',
  p:'Britain and France went to war with China again, over trade and the treatment of their subjects. Their troops took Canton (1857) and the forts near Tianjin, and in 1860 marched into Beijing, where they burned the emperor’s Summer Palace. China opened more ports, let foreign envoys live in Beijing and made the opium trade legal.',
  w:'China’s defeats showed every power how weak its government had become.'},
 {lab:'1858',yr:'1858–1867',ft:'1858 to 1867: France takes southern Vietnam',h:'Cochinchina',
  p:'A French fleet attacked Da Nang in 1858 and took Saigon in 1859. By 1867 France ruled the south of Vietnam, which it called Cochinchina, and in 1863 it made Cambodia a protectorate.',
  w:'From Saigon the French hoped to sail up the Mekong into southern China. They found the river blocked by rapids, and turned north instead, to Tonkin.'},
 {lab:'1860',yr:'1858–1860',ft:'1858 and 1860: Russia on the Amur and the Pacific',h:'The Amur, the Ussuri and Vladivostok',
  p:'While China was fighting Britain and France and the Taiping rebels, Russia pressed it to give up land. By the Treaty of Aigun (1858) China gave up the land north of the Amur, and by the Treaty of Peking (1860) the coast east of the Ussuri, down to Korea. There, in 1860, Russia founded Vladivostok.',
  w:'Russia now had a port on the Pacific. But Vladivostok’s harbour freezes in winter, so Russia went on looking south, to Manchuria and Korea.'},
 {lab:'1865',yr:'1865–1868',ft:'1865 and 1868: Russia takes Tashkent and Samarkand',h:'Into Central Asia',
  p:'Russian armies advanced south from the Kazakh steppe into the Muslim khanates of Central Asia. They took Tashkent in 1865 and Samarkand in 1868, when the Emir of Bukhara became a Russian protectorate. Khiva followed in 1873, and by 1885 Russia had reached the border of Afghanistan.',
  w:'Each step south brought Russia closer to British India, and sharpened the Great Game.'}];
LIB[9]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(106,20,126,42);G.map(vb,'',rt(['hongkong',[116,21.5],[122,27],[124,33],[122,38],'tianjin','beijing'],'b'),
    M.mk('canton','Canton 1857','l','war')+M.mk('tianjin','Tianjin 1858','r','war')+M.mk('beijing','Beijing 1860','l','war')+M.mk('shanghai','Shanghai','r')+M.lab(vb,[110,32],'China','tag up'),{riv:['yangtze','huang','xi']});return}
  if(i===1){const vb=vLL(98,8,112,24);G.map(vb,rg('cochin',FR)+cs({KHM:pale(FR)}),'',M.mk('danang','Da Nang 1858','r','war')+M.mk('saigon','Saigon 1859','r')+M.mk('hue','Hue','l')+M.lab(vb,[104.5,12.8],'Cambodia 1863','tag')+M.lab(vb,[106.3,9.4],'Cochinchina','tag'),{riv:['mekong','red']},[[FR,'French'],[pale(FR),'French protectorate']]);return}
  if(i===2){const vb=vLL(112,38,146,58);G.map(vb,cs({RUS:'#e9dcbc'})+rg('amur58',RU)+rg('uss60','#a88a58'),'',
    M.mk('vladivostok','Vladivostok 1860','l','port')+M.mk('aigun','Aigun','l')+M.lab(vb,[129,54],'1858','yrl')+M.lab(vb,[136,46.5],'1860','yrl')+M.lab(vb,[122,45],'China','tag up')+M.lab(vb,[127.5,40.4],'Korea','tag'),{riv:['amur','ussuri'],hi:['amur','ussuri']},
    [[RU,'from China, 1858'],['#a88a58','from China, 1860']]);return}
  const vb=vLL(48,34,82,51);G.map(vb,cs({KAZ:pale(RU),RUS:pale(RU)})+rg('uz_tash',RU)+rg('uz_sam','#a88a58'),'',
    M.mk('tashkent','Tashkent 1865','r','war')+M.mk('samarkand','Samarkand 1868','b','war')+M.mk('bukhara','Bukhara','l')+M.mk('khiva','Khiva 1873','l')+M.lab(vb,[66,47.5],'Russian Kazakh steppe','tag')+M.lab(vb,[66,35.4],'Afghanistan','tag'),{riv:['amu','syr']},
    [[pale(RU),'Russian before 1864'],[RU,'1865'],['#a88a58','1868']]);
}};
}

/* ---------- pictures: diamonds, a canal and gold ---------- */
{
let G;const SA=vLL(14,-35.3,34.5,-21);
const SAB=rg('za_cape',BR)+rg('za_natal',BR)+rg('za_ofs',BOER)+rg('za_tvl',BOER);
const S=[
 {lab:'1867',yr:'1867–1871',ft:'1867 to 1871: diamonds at Kimberley',h:'The diamond fields',
  p:'In 1867 a boy found a diamond near the Orange River, and in 1871 the great diamond field at Kimberley was found. Britain annexed the area, Griqualand West, in 1871, although the Orange Free State claimed it. Tens of thousands of diggers, Black and white, rushed to the mines.',
  w:'Diamonds made South Africa worth fighting for, and made fortunes such as Cecil Rhodes’s.'},
 {lab:'1869',ft:'1869: the Suez Canal opens',h:'A short cut to India',
  p:'The Suez Canal, built by a French company under Ferdinand de Lesseps, opened in 1869. A ship from London to Bombay no longer had to sail round Africa: a voyage of about 19,800 km became one of about 11,600 km.',
  w:'Egypt, where the canal ran, became vital to Britain’s links with India.'},
 {lab:'1886',ft:'1886: gold on the Witwatersrand',h:'Johannesburg',
  p:'In 1886 gold was found on the Witwatersrand, in the Transvaal, and Johannesburg grew up almost overnight. Within ten years it had about 100,000 people, many of them foreign miners, the Uitlanders, most of them British.',
  w:'The Transvaal, a small Boer republic, now held the richest gold field in the world.'}];
LIB[10]={S,show:(g,i)=>{G=g;
  if(i===1){const vb=vLL(-20,-40,80,56);G.map(vb,cs({GBR:BR,EGY:'#efe0bf',IND:BR,PAK:BR,BGD:BR}),rt(['london',[-12,45],[-18,20],[-10,0],[6,-20],[14,-36],[25,-38],[45,-25],[55,-5],[66,12],'bombay'],'','thin')+rt(['london',[-11,44],[-9,37],[0,37],[20,34],'portsaid','suez',[38,20],[44,12.5],[55,14],'bombay'],'b'),
    M.mk('london','London','l')+M.mk('bombay','Bombay','b')+M.mk('suez','Suez','l')+M.lab(vb,[0,-22],'round Africa: 19,800 km','tag two','#b3312c')+M.lab(vb,[52,25],'by Suez: 11,600 km','tag two','#1f3f7a'),{lines:false,riv:[]});return}
  G.map(SA,SAB,'',i===0?M.mk('kimberley','Kimberley','r')+M.lab(SA,[23,-27.4],'Griqualand West, British 1871','tag two')+M.lab(SA,[28.5,-24.3],'Transvaal','tag up')+M.lab(SA,[26.8,-30.3],'Orange Free State','tag'):
    M.mk('johannesburg','Johannesburg 1886','l')+M.mk('kimberley','Kimberley','l')+M.lab(SA,[28.5,-24.3],'Transvaal','tag up')+M.lab(SA,[22,-32.6],'Cape Colony','tag up'),{lines:false,riv:['orange','vaal','limp']},[[BR,'British'],[BOER,'Boer republics']]);
}};
}

/* ---------- pictures: the New Imperialism ---------- */
{
let G;
const AFR='DZA TUN MAR SAH MRT SEN GMB GNB GIN SLE LBR CIV GHA TGO BEN NGA NER MLI BFA TCD CMR CAF GNQ GAB COG COD AGO NAM ZAF BWA ZWE ZMB MWI MOZ TZA KEN UGA RWA BDI SOM SOL ETH ERI DJI SDN SDS EGY LBY MDG LSO SWZ'.split(' ');
const NEWA='MMR LAO PNG UZB TKM KGZ TJK KOR TWN FJI SLB MYS'.split(' ');
const OLD80=['dz_n','sn80','ga80','gh80','ng80','sl80','ao80','mz80','gw80','za_cape','za_natal','ls80','mm26','mm52','cochin'];
const S=[
 {lab:'Newcomers',yr:'1861–1871',ft:'Five newcomers join the race',h:'New powers',
  p:'Italy was united between 1861 and 1870 and Germany in 1871. The United States came out of its Civil War in 1865 as a rising industrial power, Russia was building railways and factories, and Japan began to modernise after the Meiji Restoration of 1868.',
  w:'Five new powers joined Britain and France in the race for colonies.'},
 {lab:'Industry',yr:'1870–1914',ft:'The Second Industrial Revolution needs raw materials',h:'Steel, electricity and chemicals',
  p:'After 1870 steel, electricity and chemicals transformed industry. Factories needed raw materials that Europe did not have: rubber for tyres and cables, copper for electric wires, tin for cans, palm oil for soap and grease, cotton for the mills. How this second industrial revolution came about is told in The Industrial Revolution.',
  w:'Tropical lands that had seemed worthless became valuable.'},
 {lab:'Old and new',yr:'1480s–1914',ft:'Early and New Imperialism compared',h:'Merchants then, industry and governments now',
  p:'The early empires were built by merchants and trading companies, which mostly held ports and coasts. The new empires were run by governments, which took whole countries, built railways and invested in mines and plantations.',
  w:'The New Imperialism reached much deeper into the lives of colonial peoples than the old.'},
 {lab:'One-fifth',yr:'1870–1914',ft:'1870 to 1914: one-fifth of the world’s land is added',h:'The great land grab',
  p:'Between 1870 and 1914 the European powers added about one-fifth of the world’s land to their empires: most of Africa, and large parts of South-East Asia, Central Asia and the Pacific. Japan and the United States took their share too.',
  w:'Most of it was taken in the twenty years after 1880.'}];
LIB[11]={S,show:(g,i)=>{G=g;
  const vb=V.WORLD;
  if(i===0){G.map(vb,cs({ITA:IT,DEU:DE,USA:US,RUS:RU,JPN:JP}),'',M.lab(vb,[-100,40],'United States','tag')+M.lab(vb,[95,60],'Russia','tag up')+M.lab(vb,[139,44],'Japan 1868','tag')+M.lab(vb,[6,58],'Germany 1871','tag')+M.lab(vb,[14,36],'Italy 1870','tag'),{lines:false,riv:[]});return}
  if(i===3){const NEW='#c4452c',OLDC='#d9c8a6';G.map(vb,cs(k=>AFR.includes(k)&&k!=='LBR'&&k!=='ETH'?NEW:NEWA.includes(k)?NEW:['IND','PAK','BGD','LKA','AUS','NZL','CAN','IDN','PHL','KAZ','KHM','DZA'].includes(k)?OLDC:k==='VNM'?NEW:'')+OLD80.map(r=>rg(r,OLDC)).join(''),'',
    M.lab(vb,[20,4],'Africa','tag up')+M.lab(vb,[110,8],'South-East Asia','tag'),{lines:false,riv:[]},[[NEW,'taken 1870–1914'],[OLDC,'held before 1870']]);return}
  const P=paper(720,440);
  if(i===1){const ic=[[90,'rubber','#3a3530'],[210,'copper','#c0703a'],[330,'tin','#a8aeb6'],[450,'palm oil','#e0a030'],[570,'cotton','#f5f0e0']];
    G.dia(720,440,P+factory(360,420,.95)+ic.map(([x,t,c])=>`<circle cx="${x+30}" cy="110" r="38" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+arr(`M${x+30},155Q${x+30},220 ${f1(360+(x-300)*.25)},235`,'#b3312c',4,'ahr')).join(''),
      labs(ic.map(([x,t])=>[x+30,40,t,'']).concat([[360,430,'Europe’s factories','sm']])));return}
  const rows=[['Who','merchants, trading companies','governments, industry, banks'],['Where','ports and coasts','whole countries'],['For','spices, silver, sugar, slaves','raw materials, markets, investment'],['How','forts and trade','railways, mines, plantations']];
  G.dia(720,440,P+card(150,70,270,350,'#efe6d0')+card(430,70,270,350,'#f3dccf')+rows.map((r,j)=>`<path d="M30,${150+j*72}H700" stroke="#d6ccb4" stroke-width="2"/>`).join(''),
    labs([[285,45,'Early: 1480s–1750s','hd'],[565,45,'New: 1870s–1914','hd']].concat(rows.flatMap((r,j)=>[[90,115+j*72,r[0],'sm mute'],[285,115+j*72,r[1],'w30'],[565,115+j*72,r[2],'w30']]))));
}};
}

/* ---------- pictures: national pride ---------- */
{
let G;
const S=[
 {lab:'1871',yr:'1861–1897',ft:'Two new nations want ‘places in the sun’',h:'Italy and Germany',
  p:'Italy, united between 1861 and 1870, and Germany, united in 1871, were proud new nation states, and their leaders wanted the colonies that great powers had. ‘We demand our own place in the sun,’ said the German foreign minister Bernhard von Bülow in 1897.',
  w:'Colonies became a test of a nation’s standing, whatever their real value.'},
 {lab:'France',yr:'1871–1885',ft:'France: an empire to make up for a defeat',h:'Prestige to win back',
  p:'France lost the war of 1870–71, and the provinces of Alsace and Lorraine, to Germany. Leaders such as Jules Ferry, prime minister in 1880–81 and 1883–85, argued that colonies would restore France’s greatness: Tunisia became a protectorate in 1881, and Ferry pushed France into Tonkin and West Africa.',
  w:'Bismarck encouraged France to look overseas, hoping it would forget Alsace-Lorraine.'},
 {lab:'Britain',yr:'1870–1913',ft:'Britain’s share of the world’s factory output falls',h:'A leader under threat',
  p:'In 1870 Britain made almost a third of the world’s manufactured goods; by 1913 only about a seventh. The United States and Germany had overtaken it, and they protected their markets with tariffs.',
  w:'Britain, the leader, now felt threatened, and claimed land so that its rivals could not.'},
 {lab:'Overseas',yr:'After 1871',ft:'Europe’s borders are fixed, so rivalry moves overseas',h:'No room in Europe',
  p:'After 1871 the borders of Western Europe were settled: any attempt to change them meant a great war. Rivalry was pushed overseas, where it seemed cheaper and safer.',
  w:'Expansion abroad let off the tensions of Europe, until the rivalry came home in 1914.'}];
LIB[12]={S,show:(g,i)=>{G=g;
  const P=paper(720,420);
  if(i===0)G.dia(720,420,P+flag(150,90,'it')+flag(470,90,'de')+`<circle cx="360" cy="60" r="34" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`+[0,1,2,3,4,5,6,7].map(j=>{const a=j*Math.PI/4;return `<path d="M${f1(360+Math.cos(a)*44)},${f1(60+Math.sin(a)*44)}L${f1(360+Math.cos(a)*58)},${f1(60+Math.sin(a)*58)}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>`}).join(''),
    labs([[200,260,'Italy, 1861–1870','hd'],[520,260,'Germany, 1871','hd'],[360,340,'‘our own place in the sun’','q'],[360,395,'Bülow, 1897','sm']]));
  else if(i===1)G.dia(720,420,P+flag(120,90,'fr')+cross(170,120,40,8)+arr('M260,150L420,110','#1f3f7a',5)+arr('M260,180L430,200','#1f3f7a',5)+arr('M260,210L420,290','#1f3f7a',5),
    labs([[170,250,'Alsace-Lorraine lost, 1871','sm'],[440,100,'Tunisia, 1881','l'],[445,200,'Tonkin, 1883–85','l'],[440,300,'West Africa','l']]));
  else if(i===2){const rows=[['Britain',31.8,14.0,BR],['United States',23.3,35.8,US],['Germany',13.2,15.7,DE],['France',10.3,6.4,FR]];
    let s='',L=[];rows.forEach(([t,a,b,c],j)=>{const x=110+j*155,h1=a*7,h2=b*7;s+=`<rect x="${x}" y="${f1(360-h1)}" width="52" height="${f1(h1)}" fill="${pale(c)}" stroke="${INK}" stroke-width="1.5"/><rect x="${x+58}" y="${f1(360-h2)}" width="52" height="${f1(h2)}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;
      L.push([x+55,392,t,'sm'],[x+26,f1(345-h1),a+'%','sm'],[x+84,f1(345-h2),b+'%','sm'])});
    G.dia(720,420,P.replace(/fill="#ebe5d8"/,'fill="#f3efe4"')+s+`<path d="M90,360H700" stroke="${INK}" stroke-width="2"/>`,labs(L.concat([[360,45,'Share of world industry<small>1870 (pale) and 1913</small>','hd']])));}
  else G.dia(720,420,P+card(70,90,290,250,'#e6e0d0','#8a7f6a')+flag(110,130,'gb',54,34,false)+flag(185,130,'fr',54,34,false)+flag(260,130,'de',54,34,false)+flag(150,200,'it',54,34,false)+flag(225,200,'be',54,34,false)+`<rect x="70" y="90" width="290" height="250" rx="14" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="14 8"/>`+
    arr('M370,160L560,100','#b3312c',6,'ahr')+arr('M370,215H580','#b3312c',6,'ahr')+arr('M370,270L560,330','#b3312c',6,'ahr'),
    labs([[215,60,'Europe after 1871','hd'],[215,300,'borders fixed','sm'],[630,95,'Africa','hd'],[640,215,'Asia','hd'],[625,335,'the Pacific','hd']]));
}};
}

/* ---------- pictures: markets, raw materials and capital ---------- */
{
let G;
const S=[
 {lab:'1873',yr:'1873–1896',ft:'1873 to 1896: falling prices in a long depression',h:'The depression of 1873',
  p:'In 1873 crashes on the stock exchanges of Vienna and New York began a long depression. Wholesale prices in Britain fell by about two-fifths between 1873 and 1896; profits shrank, and workers lost their jobs across Europe and America.',
  w:'Businessmen and governments looked overseas for new customers and new profits.'},
 {lab:'Tariffs',yr:'1879–1892',ft:'Tariff walls go up round the industrial countries',h:'Protection',
  p:'One after another the industrial countries raised tariffs, taxes on imports, to protect their own industries: Germany in 1879, the United States in 1890 (the McKinley Tariff) and France in 1892 (the Méline Tariff). Only Britain kept free trade.',
  w:'A colony was a ‘sheltered market’: there the ruling country made the rules, and could keep its rivals’ goods out.'},
 {lab:'Materials',yr:'1880–1914',ft:'Africa’s raw materials',h:'Minerals, forests and farms',
  p:'Africa held minerals the factories needed: copper and tin in Katanga, in the south of the Congo, and gold and diamonds in South Africa. Its forests gave rubber and palm oil, and its farms cocoa and cotton.',
  w:'Raw materials from a colony were cheap, and safe from a rival’s control.'},
 {lab:'Capital',yr:'By 1914',ft:'By 1914: money invested abroad',h:'Surplus capital',
  p:'Rich investors in Europe had more money than they could invest profitably at home. By 1914 Britain had about £4,000 million invested abroad, France about £1,800 million and Germany about £1,200 million, in railways, mines, plantations and loans to governments.',
  w:'Much of it went to independent countries such as the United States and Argentina. But where investors put money into Africa or Asia, they wanted their own flag to protect it.'}];
LIB[13]={S,show:(g,i)=>{G=g;
  const P=paper(720,420);
  if(i===2){const vb=V.AFR;G.map(vb,'','',M.lab(vb,[26.5,-10.5],'copper, tin','tag two','#7a2a10')+M.lab(vb,[26.5,-27.6],'gold, diamonds','tag two','#6b4a10')+M.lab(vb,[21,0.5],'rubber','tag','#1f6f4a')+M.lab(vb,[6.5,8.3],'palm oil','tag','#6b4a10')+
    M.lab(vb,[-3,7.2],'cocoa','tag','#7a2a10')+M.lab(vb,[30.5,27],'cotton','tag','#1f3f7a')+M.lab(vb,[36,10],'coffee','tag','#7a2a10')+M.lab(vb,[37,-17],'sugar','tag','#1f6f4a'),{riv:['congo','niger','nile','zamb']});return}
  if(i===0){const pts=[[1873,111],[1879,83],[1886,69],[1890,72],[1896,61]],x=y=>f1(90+(y-1870)*21),y=v=>f1(370-(v-40)*3.4);
    G.dia(720,420,P+`<path d="M80,370H680M80,370V60" stroke="${INK}" stroke-width="2"/><path d="M${pts.map(([a,b])=>x(a)+','+y(b)).join('L')}" fill="none" stroke="${RED}" stroke-width="6" stroke-linejoin="round"/>`+pts.map(([a,b])=>`<circle cx="${x(a)}" cy="${y(b)}" r="7" fill="${RED}"/>`).join(''),
      labs(pts.map(([a])=>[+x(a),395,String(a),'sm']).concat([[360,40,'Prices in Britain, 1873 to 1896','hd'],[+x(1873)+50,+y(111)-10,'100%','sm'],[+x(1896)-10,+y(61)-26,'55%','sm']])));return}
  if(i===1)G.dia(720,420,P+[[120,'de'],[300,'us'],[480,'fr']].map(([x,k])=>`<rect x="${x-70}" y="120" width="140" height="190" fill="#c9b48a" stroke="${INK}" stroke-width="2.5"/>`+Array.from({length:6},(_,j)=>`<path d="M${x-70},${150+j*30}H${x+70}" stroke="${INK}" stroke-width="1.2"/>`).join('')+flag(x-30,70,k,60,38,false)).join('')+flag(610,150,'gb',70,44,false)+steamer(640,320,.55),
    labs([[120,345,'Germany 1879','sm'],[300,345,'United States 1890','sm'],[480,345,'France 1892','sm'],[615,215,'Britain<small>free trade</small>','sm'],[360,30,'Tariff walls','hd']]));
  else{const [s,L]=vbars(150,340,110,70,[['Britain',4000,BR,'£4,000m'],['France',1800,FR,'£1,800m'],['Germany',1200,DE,'£1,200m']],4000,250);
    G.dia(720,420,P+s+`<path d="M120,340H640" stroke="${INK}" stroke-width="2"/>`,labs(L.concat([[360,40,'Invested abroad by 1914','hd']])));}
}};
}

/* ---------- pictures: a belief in superiority ---------- */
{
let G;
const S=[
 {lab:'1859',yr:'1859–1864',ft:'From Darwin to ‘the survival of the fittest’',h:'Social Darwinism',
  p:'Charles Darwin’s On the Origin of Species (1859) explained how living things evolve by natural selection. The philosopher Herbert Spencer coined the phrase ‘survival of the fittest’ in 1864, and others applied it to nations and races, claiming that the stronger peoples had a natural right to rule the weaker.',
  w:'Darwin wrote about plants and animals. Science gave no support to these claims, but they made conquest seem natural.'},
 {lab:'1877',ft:'1877: Rhodes writes his ‘Confession of Faith’',h:'‘The finest race in the world’',
  p:'In 1877, aged 24 and a student at Oxford, Cecil Rhodes wrote out a ‘Confession of Faith’. It began with the words quoted above, and dreamt of British rule spreading over the whole of Africa and beyond.',
  w:'Rhodes put the idea into practice: he would add vast lands in southern Africa to the British Empire.'},
 {lab:'1899',ft:'1899: ‘The White Man’s Burden’',h:'Kipling’s poem',
  p:'In 1899 Rudyard Kipling, an English poet born in Bombay, published ‘The White Man’s Burden’, urging the United States to rule the Philippines. It called colonial peoples ‘half devil and half child’, and described ruling them as a duty.',
  w:'The poem was praised and mocked in its own time. It shows how empire was dressed up as service.'},
 {lab:'Popular',yr:'1880–1914',ft:'Empire for the people: newspapers, schools and shows',h:'More than official policy',
  p:'Empire was celebrated in cheap newspapers, adventure stories, school maps with the empire coloured red, music halls and great exhibitions. Explorers and soldiers became heroes, and wars in distant colonies sold newspapers.',
  w:'Imperialism was not only a policy of governments: millions of ordinary people took pride in it.'}];
LIB[14]={S,show:(g,i)=>{G=g;
  const P=paper(720,420);
  if(i===0)G.dia(720,420,P+book(150,200,1,'#2f5d3a')+arr('M260,200H330','#b3312c',6,'ahr')+card(350,130,150,140,'#f3e7cf')+arr('M510,200H560','#b3312c',6,'ahr')+man(610,300,.9,{coat:'#3b4a5c',hat:'top'})+man(670,300,.6,{skin:SKD,coat:'#c9a24a'}),
    labs([[150,300,'Darwin, 1859','sm'],[150,330,'plants and animals','sm mute'],[425,200,'‘survival of the fittest’','w30'],[425,300,'Spencer, 1864','sm'],[615,335,'misapplied<small>to peoples</small>','sm'],[360,40,'An idea stretched too far','hd']]));
  else if(i===1)G.dia(720,420,P+card(110,80,500,260,'#fbf6e8','#b9ae98')+man(665,340,.9,{coat:'#3b4a5c',hair:'#b08a5a'}),
    labs([[355,190,'‘I contend that we are the finest race in the world and that the more of the world we inhabit the better it is for the human race’','q'],[355,380,'Cecil Rhodes, ‘Confession of Faith’, 1877','sm']]));
  else if(i===2)G.dia(720,420,P+book(360,200,1.5,'#7a2a18'),labs([[360,40,'‘Take up the White Man’s burden…’','hd'],[360,370,'Rudyard Kipling, 1899','sm']]));
  else G.dia(720,420,P+sheet(140,200,1.3,6)+`<rect x="280" y="110" width="170" height="130" fill="#d6e2ea" stroke="${INK}" stroke-width="2.5"/><path d="M300,140Q330,120 350,150T420,160L410,210Q370,200 340,220T296,200Z" fill="${BR}" stroke="${INK}" stroke-width="1.5"/>`+hall(590,320,.6,'#efe4c8'),
    labs([[140,320,'newspapers','sm'],[365,270,'school maps','sm'],[590,350,'exhibitions','sm'],[360,40,'Empire for everyone','hd']]));
}};
}

/* ---------- pictures: Africa in 1880 ---------- */
{
let G;const vb=V.AFR;
const A80=rg('dz_n',FR)+rg('sn80',FR)+rg('ga80',FR)+rg('gh80',BR)+rg('ng80',BR)+rg('sl80',BR)+cs({GMB:BR})+rg('za_cape',BR)+rg('za_natal',BR)+rg('ls80',BR)+rg('ao80',PT)+rg('mz80',PT)+rg('gw80',PT)+rg('za_ofs',BOER)+rg('za_tvl',BOER);
const S=[
 {lab:'1880',ft:'1880: Europeans hold the coasts',h:'About a tenth of Africa',
  p:'In 1880 Europeans held Algeria, which France had conquered from 1830; the Cape Colony and Natal in the south; and trading towns and forts along the coasts: Senegal, Sierra Leone, the Gold Coast, Lagos, Angola and Mozambique. The interior was ruled by African states and peoples.',
  w:'Only about a tenth of Africa was under European rule.'},
 {lab:'Barriers',yr:'Before 1880',ft:'Three barriers: armies, malaria and rivers',h:'Why Europe stayed on the coast',
  p:'African armies could defeat Europeans: in 1879 a Zulu army destroyed a British force at Isandlwana, killing about 1,300 men. Malaria killed so many Europeans that West Africa was called ‘the white man’s grave’. And Africa’s great rivers are broken by rapids and falls near the coast, so boats could not sail inland.',
  w:'These barriers held Europe back for four hundred years. New weapons, steamboats and quinine would break them.'}];
LIB[15]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(vb,A80,'',M.lab(vb,[2,34.5],'French Algeria','tag')+M.lab(vb,[-12,17.5],'Senegal','tag')+M.lab(vb,[22,-33],'British Cape','tag')+M.lab(vb,[10,-12],'Angola','tag')+M.lab(vb,[41.5,-15],'Mozambique','tag')+M.lab(vb,[29,-23.5],'Boer','tag')+M.lab(vb,[19,8],'African states and peoples','tag two'),{lines:false},
    [[FR,'French'],[BR,'British'],[PT,'Portuguese'],[BOER,'Boer republics']]);return}
  const P=paper(720,400);
  G.dia(720,400,P+card(20,70,220,280)+card(250,70,220,280)+card(480,70,220,280)+man(130,300,1.05,{skin:SKD,coat:'#7a4a2a',legs:SKD})+`<ellipse cx="96" cy="240" rx="24" ry="44" fill="#efe4c8" stroke="${INK}" stroke-width="2.5"/><path d="M96,196V284" stroke="#5b3a26" stroke-width="3"/>`+mosq(360,210,2.2)+
    `<path d="M480,170Q540,180 560,220T640,250L700,250" fill="none" stroke="#7ba5bd" stroke-width="26"/><path d="M545,190l8,14M560,198l4,16M575,214l8,10M590,226l2,14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    labs([[130,45,'Armies','hd'],[130,330,'Isandlwana, 1879','sm'],[360,45,'Malaria','hd'],[360,330,'‘white man’s grave’','sm'],[590,45,'Rapids','hd'],[590,330,'rapids near the sea','sm']]));
}};
}

/* ---------- pictures: Afghanistan and Egypt ---------- */
{
let G;const AF=vLL(58,24,78,39);
PL.jalalabad=[70.45,34.43];PL.maiwand=[65.25,31.75];
const S=[
 {lab:'1839',yr:'1839–1842',ft:'1839 to 1842: the first British invasion of Afghanistan',h:'The First Afghan War',
  p:'Fearing Russian influence in Kabul, a British-Indian army invaded Afghanistan in 1839 and put its own candidate, Shah Shuja, on the throne. In January 1842 the army retreating from Kabul was destroyed in the mountain passes: of some 16,000 soldiers and camp followers, almost none reached Jalalabad.',
  w:'Britain learnt that Afghanistan could be invaded, but not easily held.'},
 {lab:'1878',yr:'1878–1880',ft:'1878 to 1880: the second invasion',h:'The Second Afghan War',
  p:'When the Amir received a Russian mission in Kabul in 1878 and turned a British one back, Britain invaded again. By the Treaty of Gandamak (1879) Afghanistan let Britain conduct its foreign relations. The British withdrew in 1880–81, leaving Abdur Rahman as Amir.',
  w:'Afghanistan became a buffer state between the Russian and British empires.'},
 {lab:'1875',ft:'1875: Britain buys the Khedive’s canal shares',h:'An Egyptian debt, a British share',
  p:'Egypt’s ruler, the Khedive Ismail, had borrowed huge sums from European banks and could not repay them. In 1875 the British prime minister Benjamin Disraeli bought his shares in the Suez Canal, 44 per cent of the company, for about £4 million. From 1876 Britain and France controlled Egypt’s finances, to make sure its debts were paid.',
  w:'Britain was now the largest shareholder in the canal, and deeply involved in Egypt.'},
 {lab:'1882',ft:'1882: Britain occupies Egypt',h:'Tel el-Kebir',
  p:'In 1881 Egyptian army officers led by Ahmed Urabi rose against foreign control. In 1882 a British fleet bombarded Alexandria, and a British army defeated Urabi at Tel el-Kebir and occupied Egypt. The Khedive stayed, under the Ottoman sultan in name, but the British agent and consul-general ruled in fact. Britain declared Egypt a protectorate formally in 1914.',
  w:'Britain held the canal, and from Egypt it would push south into the Sudan.'}];
LIB[16]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(AF,cs({AFG:'#efe0bf'}),rt([[69.5,25.5],[68,28.5],'bolan','quetta','kandahar',[68.4,33.5],'kabul'],'b')+rt(['kabul','jalalabad'],'','thin'),
    M.mk('kabul','Kabul 1839','l')+M.mk('kandahar','Kandahar','b')+M.mk('jalalabad','Jalalabad','r')+M.lab(AF,[63,33.2],'Afghanistan','tag up')+M.lab(AF,[75.5,27],'British India','tag'),{riv:['indus']});return}
  if(i===1){G.map(AF,cs({AFG:'#e8cfa0'}),rt(['peshawar','jalalabad','kabul'],'b')+rt(['quetta','kandahar'],'b'),
    M.mk('kabul','Kabul 1879','l')+M.mk('maiwand','Maiwand 1880','l','war')+M.mk('kandahar','Kandahar','b')+M.mk('peshawar','Peshawar','b')+M.lab(AF,[63,33],'Afghanistan, a buffer','tag')+M.lab(AF,[75.5,27],'British India','tag')+M.lab(AF,[65,37.8],'Russian Turkestan','tag'),{riv:['indus','amu']});return}
  if(i===2){const P=paper(720,400);G.dia(720,400,P+man(160,320,1.1,{coat:'#2a2a30',hat:'top',beard:'chin'})+bag(330,250,1.2)+arr('M400,220H500','#b3312c',6,'ahr')+sheet(590,200,1.1,6,'#b3243b'),
    labs([[160,355,'Disraeli','sm'],[330,300,'£4 million','sm'],[590,300,'44% of the canal shares','sm'],[360,40,'1875: a bargain for Britain','hd']]));return}
  const vb=vLL(25,22,38,33);G.map(vb,cs({EGY:BR}),hl(['portsaid','suez'],'blu solid'),
    M.mk('alexandria','Alexandria','t','war')+M.mk('telelkebir','Tel el-Kebir','t','war')+M.mk('cairo','Cairo','l')+M.mk('suez','Suez','r')+M.lab(vb,[30,26],'Egypt','tag up')+M.lab(vb,[34.5,30.6],'canal','tag','#1f3f7a'),{riv:['nile']});
}};
}

/* ---------- pictures: the Congo and the Berlin Conference ---------- */
{
let G;
const S=[
 {lab:'1874',yr:'1874–1877',ft:'1874 to 1877: Stanley follows the Congo to the sea',h:'Down the Congo',
  p:'Setting out from Zanzibar in 1874, paid by two newspapers, Stanley followed the Lualaba river from Nyangwe and found that it became the Congo. He reached the Atlantic at Boma in August 1877, 999 days after he had set out; many of his companions died on the way.',
  w:'He had shown that the Congo, above its rapids, was a great waterway into the heart of Africa.'},
 {lab:'1879',yr:'1879–1884',ft:'1879 to 1884: treaties for King Leopold',h:'Leopold’s Congo',
  p:'King Leopold II of Belgium hired Stanley, who went back in 1879 to build roads and stations along the river, and to sign treaties with hundreds of chiefs, who did not understand that they were signing away their land. Leopold claimed the whole Congo basin for himself, not for Belgium.',
  w:'It was about 80 times the size of Belgium, and it was the king’s private property.'},
 {lab:'1880',ft:'1880: France on the north bank',h:'Brazza and Makoko',
  p:'The French explorer Pierre Savorgnan de Brazza signed a treaty with Makoko, king of the Teke, in 1880, putting the north bank of the river under French protection. Brazzaville grew up there, facing Leopold’s station at Léopoldville, today’s Kinshasa. Portugal claimed the mouth of the river.',
  w:'Rival claims to the same river threatened a quarrel among the powers.'},
 {lab:'1884',yr:'1884–1885',ft:'1884 to 1885: the Berlin Conference',h:'Rules for a partition',
  p:'Bismarck invited fourteen states to Berlin, from November 1884 to February 1885: nearly every European country, the United States and the Ottoman Empire. No African ruler was invited. The conference agreed that a power claiming African coast had to occupy it effectively and tell the others; that ships of all nations could use the Niger and the Congo; and it recognised Leopold’s Congo Free State.',
  w:'The rules did not divide Africa, but they set off the race to occupy it.'}];
LIB[17]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(8,-12,42,6);G.map(vb,'',rt(['zanzibar',[35,-5.5],[33,-2.6],[30.6,-4.4],'ujiji','nyangwe','kisangani',[22,2],[18,1],[16.2,-2.5],'leopoldville','boma'],'b'),
    M.mk('zanzibar','Zanzibar 1874','l')+M.mk('nyangwe','Nyangwe','r')+M.mk('boma','Boma 1877','b')+M.lab(vb,[21,-4],'Congo basin','tag up'),{riv:['congo','kasai','ubangi','nile']});return}
  if(i===1){const vb=vLL(0,-16,42,10),[bx,by]=llW(4.5,50.6),[tx,ty]=llW(6,-9);G.map(vb,cs({COD:BE}),`<path d="${C.BEL}" transform="translate(${f1(tx)},${f1(ty)}) scale(.66) translate(${-bx},${-by})" fill="${BE}" stroke="${INK}" stroke-width="3"/>`,
    M.lab(vb,[23,-3],'Leopold’s Congo','tag up')+M.lab(vb,[6,-12.8],'Belgium, at<br>the same scale','tag two'),{riv:['congo','kasai','ubangi']});return}
  if(i===2){const vb=vLL(9,-8,22,4);G.map(vb,cs({COD:BE,COG:FR}),'',M.mk('brazzaville','Brazzaville','l')+M.mk('leopoldville','Léopoldville','b')+M.mk('boma','Boma','b')+M.lab(vb,[14.5,0],'French','tag up')+M.lab(vb,[19.5,-5],'Leopold’s','tag up'),{riv:['congo','kasai','ubangi']});return}
  const P=paper(720,420),fl=['gb','fr','de','it','be','pt','es','nl','ru','us'];
  G.dia(720,420,P+`<ellipse cx="360" cy="190" rx="250" ry="70" fill="#6b4a2e" stroke="${INK}" stroke-width="3"/><ellipse cx="360" cy="182" rx="236" ry="60" fill="#2f5d3a"/>`+`<rect x="270" y="150" width="180" height="60" fill="#efe4c8" stroke="${INK}" stroke-width="2"/><path d="M300,160Q330,150 345,175T395,190L385,205Q350,200 330,210Z" fill="#c9b48a"/>`+
    fl.map((k,j)=>{const a=Math.PI+j*Math.PI/9,x=f1(360+Math.cos(a)*300),y=f1(190+Math.sin(a)*110);return flag(+x-25,+y-30,k,50,32,false)}).join(''),
    labs([[360,330,'1. occupy a coast effectively, and notify the others','sm'],[360,358,'2. free passage on the Niger and the Congo','sm'],[360,386,'3. the Congo Free State recognised','sm'],[360,288,'no African present','sm red']]));
}};
}

/* ---------- pictures: Germany and Italy join in ---------- */
{
let G;const vb=V.AFR,HORN=vLL(30,-3,53,19);
const S=[
 {lab:'1884',yr:'1884–1890',ft:'1884 to 1890: Germany’s four colonies',h:'Germany joins the Scramble',
  p:'Bismarck had doubted that colonies were worth their cost, but in 1884–85 he declared German protection over Togoland, Cameroon, South West Africa and East Africa, where German merchants and adventurers had signed treaties. Their borders were settled with Britain and Portugal by 1890.',
  w:'In six years Germany had won an African empire more than four times its own size.'},
 {lab:'Borders',yr:'1885–1914',ft:'Borders drawn with a ruler',h:'Lines on a map',
  p:'Many borders were drawn in Europe with a ruler, along lines of latitude and longitude, through lands no European had seen. They cut across the lands of peoples and kingdoms, and most of them are still Africa’s borders today.',
  w:'Natural and cultural boundaries were ignored. A colony could hold many peoples, some of them old enemies, and split others in two.'},
 {lab:'1882',yr:'1882–1889',ft:'1882 to 1889: Italy on the Red Sea and in Somalia',h:'Eritrea and Somaliland',
  p:'The Italian government took over the port of Assab on the Red Sea in 1882 and occupied Massawa in 1885; in 1890 these became the colony of Eritrea. From 1889 Italy also took protectorates on the Indian Ocean coast of Somalia.',
  w:'Between them lay Ethiopia, which Italy claimed as its protectorate under the Treaty of Wuchale (1889).'},
 {lab:'1896',ft:'1896: Ethiopia defeats Italy at Adowa',h:'The Battle of Adowa',
  p:'Emperor Menelik II, who had built up a modern army, rejected Italy’s claim. On 1 March 1896 his army of about 100,000 crushed an Italian army of about 17,000 at Adowa (Adwa); thousands of Italians were killed. In October Italy recognised Ethiopia’s independence.',
  w:'It was the greatest defeat of a European army in Africa, and it kept Ethiopia free.'}];
LIB[18]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(vb,cs({TGO:DE,CMR:DE,NAM:DE,TZA:DE,RWA:DE,BDI:DE})+rg('volta',DE)+rg('zan',LANDF),'',M.lab(vb,[-1,11.5],'Togoland','tag')+M.lab(vb,[12.5,6],'Cameroon','tag')+M.lab(vb,[17,-21],'South West Africa','tag two')+M.lab(vb,[35,-6.5],'East Africa','tag'),{},[[DE,'German, 1884–1890']]);return}
  if(i===1){G.map(vb,'',hl([[25,22],[36.9,22]],'blk solid')+hl([[25,22],[25,31.6]],'blk solid')+hl([[20,-22],[20,-18]],'blk solid'),
    M.lab(vb,[31,23.3],'22° N','tag')+M.lab(vb,[23.2,27],'25° E','tag')+M.lab(vb,[17.7,-20],'20° E','tag'),{});return}
  if(i===2){G.map(HORN,cs({ERI:IT,SOM:IT,ETH:'#e7efd8'})+rg('jub',LANDF),'',M.mk('assab','Assab 1882','r')+M.mk('massawa','Massawa 1885','l')+M.lab(HORN,[39,10],'Ethiopia','tag up')+M.lab(HORN,[46.5,4],'Italian Somaliland','tag two'),{riv:['nile','bnile']},[[IT,'Italian']]);return}
  G.map(HORN,cs({ERI:IT,SOM:IT,ETH:'#a8c890'})+rg('jub',LANDF),'',M.mk('adwa','Adowa, 1 March 1896','r','war')+M.mk('addis','Addis Ababa','r')+M.lab(HORN,[39.5,7.5],'Ethiopia: free','tag')+M.lab(HORN,[36.6,15.8],'Eritrea','tag'),{riv:['nile','bnile']},[[IT,'Italian'],['#a8c890','Ethiopia']]);
}};
}

/* ---------- pictures: tools of empire ---------- */
{
let G;
const S=[
 {lab:'Guns',yr:'1866–1898',ft:'From muskets to the Maxim gun',h:'Firepower',
  p:'A muzzle-loading musket fired two or three shots a minute. Breech-loading rifles, loaded from behind, fired ten or more, even from a man lying down. Hiram Maxim’s gun of 1884 used the force of each shot to load the next: it fired about eleven bullets a second.',
  w:'At Omdurman in 1898 about 12,000 Sudanese were killed, and 48 soldiers of the British-led army. ‘Whatever happens, we have got / The Maxim gun, and they have not,’ wrote Hilaire Belloc.'},
 {lab:'Steam',yr:'1850s–1890s',ft:'Steamships at sea, steamboats on the rivers',h:'Steam',
  p:'Iron and steel steamships, bigger and faster every decade, carried soldiers out and cotton, ores and palm oil home at low cost. Small steamboats, carried in pieces past the rapids and put together upstream, took Europeans far up the Niger, the Congo and the Nile.',
  w:'The rivers that had kept Europeans out now carried them in.'},
 {lab:'Wires',yr:'1870s–1900s',ft:'Railways and telegraph cables',h:'Railways and cables',
  p:'Railways moved troops and goods inland, and telegraph cables, on land and under the sea, linked colonies to their capitals. By 1885 London could exchange telegrams with South Africa in hours rather than the weeks a ship took.',
  w:'Governments in Europe could now give orders to their colonies and armies almost at once.'},
 {lab:'Quinine',yr:'1820–1854',ft:'Quinine against malaria',h:'Medicine',
  p:'Quinine, made from the bark of the South American cinchona tree, was isolated by French chemists in 1820. From the 1850s Europeans took it every day to ward off malaria. In 1854 a British steamboat expedition up the Niger, whose men took quinine daily, came back without losing a single European.',
  w:'Africa was no longer ‘the white man’s grave’, and the interior lay open.'}];
LIB[19]={S,show:(g,i)=>{G=g;
  const P=paper(720,400);
  if(i===0)G.dia(720,400,P+rifle(150,140,.75)+rifle(150,260,.75)+maxim(520,330,1.2)+dots(430,120,11,'#c9a24a',11,18,6),
    labs([[150,95,'musket: 2–3 a minute','sm'],[150,215,'breech-loader: 10 a minute','sm'],[520,85,'Maxim gun, 1884<small>11 bullets a second</small>','hd']]));
  else if(i===1)G.dia(720,400,P+`<path d="M0,250H360" stroke="#8fb0c4" stroke-width="60" opacity=".55"/><path d="M380,300Q520,270 720,300" stroke="#7ba5bd" stroke-width="40" fill="none" opacity=".7"/>`+steamer(180,250,1)+boat(560,290,1),
    labs([[180,60,'steamship','hd'],[180,330,'cheap bulk cargo','sm'],[560,150,'river steamboat','hd'],[560,360,'deep into Africa','sm']]));
  else if(i===2)G.dia(720,400,P+train(190,280,.9)+`<path d="M40,290H340" stroke="#5b4a3a" stroke-width="5"/>`+pole(520,280,1)+`<path d="M420,330Q520,380 690,330" stroke="#3a3530" stroke-width="5" fill="none" stroke-dasharray="10 6"/>`,
    labs([[190,330,'railways inland','sm'],[520,100,'telegraph','hd'],[560,370,'undersea cable','sm']]));
  else G.dia(720,400,P+`<path d="M100,300V140M100,200L60,160M100,230L150,190" stroke="#6b4a2e" stroke-width="10" stroke-linecap="round"/>`+[[60,150],[150,180],[100,130]].map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="26" ry="14" fill="#5f9a4a" stroke="${INK}" stroke-width="1.5"/>`).join('')+arr('M190,220H280','#1f3f7a',6)+bottle(360,300,1.4)+mosq(570,200,2)+cross(570,200,50,10),
    labs([[100,340,'cinchona bark','sm'],[360,340,'quinine','sm'],[570,300,'malaria held off','sm']]));
}};
}

/* ---------- pictures: Burma, Baluchistan and Indochina ---------- */
{
let G;const IC=vLL(97,7,112,24.5),BU=vLL(88,9,102,29);
const S=[
 {lab:'1876',yr:'1876–1887',ft:'1876 to 1887: Baluchistan and Quetta',h:'The western frontier',
  p:'In 1876 the British signed a treaty with the Khan of Kalat, the ruler of Baluchistan, and stationed troops at Quetta, which guards the Bolan Pass on the road to Kandahar. In 1887 part of Baluchistan became a province of British India.',
  w:'Quetta became one of the strongest bases on India’s north-western frontier.'},
 {lab:'1885',yr:'1824–1886',ft:'1826, 1852, 1885: Burma in three wars',h:'The eastern frontier',
  p:'Britain took Burma in three wars. After the first (1824–26) it took Arakan and Tenasserim on the coast; after the second (1852) Lower Burma, with Rangoon; after the third (1885) the king’s capital, Mandalay. In 1886 all of Burma became a province of British India.',
  w:'Britain moved partly to keep the French, then advancing in Tonkin, from gaining influence in Upper Burma.'},
 {lab:'1883',yr:'1883–1885',ft:'1883 to 1885: Annam and Tonkin',h:'France takes the rest of Vietnam',
  p:'France made the rest of Vietnam, Annam and Tonkin, a protectorate in 1883–84. China, which regarded Vietnam as its tributary, fought France for it (1884–85), and by the Treaty of Tianjin (1885) recognised French rule.',
  w:'France now held the whole of Vietnam.'},
 {lab:'1887',yr:'1887–1899',ft:'1887 to 1899: the Union of Indochina, and Siam between',h:'French Indochina',
  p:'In 1887 France joined Cochinchina, Annam, Tonkin and Cambodia in the Union of Indochina. It took Laos from Siam in 1893 and added it to the Union in 1899. In 1896 Britain and France agreed to leave the heart of Siam independent, as a buffer between British Burma and French Indochina.',
  w:'Siam, today’s Thailand, stayed free, though it gave up its outer lands to both neighbours.'}];
LIB[20]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(58,23,76,36);G.map(vb,cs({AFG:'#efe0bf'})+rg('baluch',BR),'',M.mk('quetta','Quetta 1876','r')+M.mk('kandahar','Kandahar','l')+M.mk('bolan','Bolan Pass','l')+M.lab(vb,[64.5,27.2],'Baluchistan','tag up')+M.lab(vb,[64,33.6],'Afghanistan','tag'),{riv:['indus']},[[BR,'British Baluchistan (approximate)']]);return}
  if(i===1){G.map(BU,rg('mm26',BR)+rg('mm52','#c4566a')+cs({MMR:''})+(''),'',M.mk('rangoon','Rangoon','r')+M.mk('mandalay','Mandalay 1885','r')+M.lab(BU,[92.6,19.6],'1826','yrl')+M.lab(BU,[95.3,17.2],'1852','yrl')+M.lab(BU,[96.6,23.5],'1885','yrl'),{riv:['irra','brahma','mekong']},
    [[BR,'1826'],['#c4566a','1852'],['#f2e9d6','1885–86']]);return}
  if(i===2){G.map(IC,rg('cochin',FR)+rg('annam','#8d9ad8')+rg('tonkin','#4f63b8')+cs({KHM:pale(FR)}),'',M.mk('hanoi','Hanoi','l')+M.mk('hue','Hue','l')+M.mk('saigon','Saigon','r')+M.lab(IC,[105.6,22.6],'Tonkin','tag up')+M.lab(IC,[108.3,14],'Annam','tag up')+M.lab(IC,[101.2,18],'Siam','tag'),{riv:['mekong','red']},
    [[FR,'Cochinchina, 1862–67'],['#8d9ad8','Annam, 1883'],['#4f63b8','Tonkin, 1883–85']]);return}
  const vb=vLL(88,5,112,28.5);G.map(vb,cs({VNM:FR,KHM:FR,LAO:'#8d9ad8',MMR:BR,MYS:BR,THA:'#eadcb8'}),'',M.lab(vb,[101,15.5],'Siam: a buffer','tag two')+M.lab(vb,[96,21],'British Burma','tag two')+M.lab(vb,[106.5,13.5],'French Indochina','tag two')+M.lab(vb,[103.3,19.6],'Laos 1893','tag'),{riv:['mekong','irra']},
    [[BR,'British'],[FR,'French'],['#8d9ad8','Laos, French 1893']]);
}};
}

/* ---------- pictures: from Cairo to the Cape ---------- */
{
let G;
PL.kisumu=[34.76,-0.09];
const S=[
 {lab:'1881',yr:'1881–1885',ft:'1881 to 1885: the Mahdi’s holy war',h:'The Mahdi',
  p:'In 1881 Muhammad Ahmad declared himself the Mahdi, the redeemer, and led a holy war against Egyptian rule in the Sudan. His followers destroyed an Egyptian army under the British officer William Hicks in 1883, and in January 1885 took Khartoum, where General Charles Gordon was killed.',
  w:'The Mahdi’s state ruled the Sudan for the next thirteen years.'},
 {lab:'1888',yr:'1888–1901',ft:'1888 to 1895: British East Africa',h:'Kenya and Uganda',
  p:'The Imperial British East Africa Company was chartered in 1888 to rule the lands between the coast and Lake Victoria. When it ran out of money, Britain made Uganda a protectorate in 1894 and Kenya, the East Africa Protectorate, in 1895, and built a railway from Mombasa to Lake Victoria (1896–1901).',
  w:'British territory now reached from the Indian Ocean towards the Nile.'},
 {lab:'1889',yr:'1889–1896',ft:'1889 to 1896: Rhodes and Rhodesia',h:'The British South Africa Company',
  p:'Rhodes’s British South Africa Company received a royal charter in 1889. In 1890 its Pioneer Column marched north and founded Fort Salisbury, today’s Harare; the Ndebele and the Shona were conquered in the 1890s, and the land was named Rhodesia. Rhodes was prime minister of the Cape Colony until 1896, when he had to resign after the failed Jameson Raid into the Transvaal.',
  w:'Rhodes dreamt of British land and a railway from the Cape to Cairo. Only German East Africa stood in the way.'},
 {lab:'1898',ft:'1898: Omdurman and Fashoda',h:'The Nile is British',
  p:'In 1898 a British and Egyptian army under Herbert Kitchener destroyed the Mahdist army at Omdurman. Days later Kitchener met a small French force under Jean-Baptiste Marchand at Fashoda, on the upper Nile, where France hoped to link its lands from west to east. After weeks of tension France backed down.',
  w:'Britain kept the whole Nile valley, and in 1904 the two old rivals settled their quarrels.'}];
LIB[21]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(20,3,42,24);G.map(vb,cs({EGY:BR,SDN:'#eadcb8',SDS:'#eadcb8'}),'',M.mk('elobeid','El Obeid 1883','l','war')+M.mk('khartoum','Khartoum 1885','r','war')+M.lab(vb,[30,18.8],'the Mahdi’s Sudan','tag two')+M.lab(vb,[29,23],'Egypt','tag'),{riv:['nile','bnile']},[[BR,'British-held Egypt'],['#eadcb8','the Sudan']]);return}
  if(i===1){const vb=vLL(27,-7,46,7);G.map(vb,cs({KEN:BR,UGA:BR,TZA:pale(DE),RWA:pale(DE),BDI:pale(DE)})+rg('zan',BR)+rg('jub',BR),rt(['mombasa',[37.5,-2.5],[36.8,-1.3],[36.1,-0.3],'kisumu'],'k','',false),
    M.mk('mombasa','Mombasa','b')+M.mk('kampala','Kampala','l')+M.lab(vb,[37.2,1.6],'Kenya 1895','tag')+M.lab(vb,[32.5,2.6],'Uganda 1894','tag')+M.lab(vb,[37,-1.75],'railway','tag','#3a3530')+M.lab(vb,[34,-5.6],'German East Africa','tag'),{riv:['nile']},[[BR,'British'],[pale(DE),'German']]);return}
  if(i===2){const vb=vLL(14,-35.3,38,-8);G.map(vb,cs({ZWE:BR,ZMB:BR,BWA:pale(BR),MWI:pale(BR),NAM:pale(DE),MOZ:pale(PT),AGO:pale(PT)})+rg('za_cape',BR)+rg('za_natal',BR)+rg('ls80',pale(BR))+rg('za_ofs',BOER)+rg('za_tvl',BOER),'',
    M.mk('salisbury','Salisbury 1890','r')+M.mk('bulawayo','Bulawayo','l')+M.mk('kimberley','Kimberley','l')+M.lab(vb,[27,-13.6],'Rhodesia','tag up')+M.lab(vb,[23.5,-32.3],'Cape Colony','tag')+M.lab(vb,[28.8,-24.3],'Transvaal','tag'),{riv:['zamb','limp','orange']},[[BR,'British'],[BOER,'Boer republics']]);return}
  const vb=V.AFR;G.map(vb,emp14(['br','fr'],false),hl([[31.24,30.04],[32.5,15.6],[32.1,9.9],[32.6,0.3],[30,-10],[28.6,-20],[24.8,-28.7],[18.5,-33.9]],'blu solid')+hl([[-17.4,14.7],[-5,13],[8,12.5],[15,12],[22,11],[32.1,9.9],[43.1,11.6]],'solid'),
    M.mk('omdurman','Omdurman','r','war')+M.mk('fashoda','Fashoda','l','war')+M.lab(vb,[24,-6],'Cape to Cairo','tag','#1f3f7a')+M.lab(vb,[2,15.6],'Dakar to Djibouti','tag','#b3312c'),{riv:['nile']},[[BR,'British'],[FR,'French']]);
}};
}

/* ---------- pictures: the United States looks outward ---------- */
{
let G;
const LAT='MEX GTM HND SLV NIC CRI PAN CUB DOM HTI COL VEN ECU PER BOL CHL ARG PRY URY BRA'.split(' ');
const PAC=vLL(115,-2,262,52),HI=[-157.86+360,21.31],SF=[-122.42+360,37.77];
const S=[
 {lab:'1890',yr:'1890–1900',ft:'1890 to 1900: American steel overtakes British',h:'An industrial giant',
  p:'After the Civil War the United States grew into the world’s largest industrial economy. By 1890 it made more steel than Britain, and by 1900 twice as much. Its farms and factories needed markets abroad.',
  w:'American businessmen and politicians began to look beyond their own borders.'},
 {lab:'1889',yr:'1889–1890',ft:'1889: the first Pan-American Conference',h:'Big Brother',
  p:'Secretary of State James G. Blaine called the first Pan-American Conference, which met in Washington in 1889–90. He hoped to bind the Latin American republics to the United States, to settle their disputes by arbitration, and to open their markets to American goods.',
  w:'Latin America was to be the United States’ own sphere: the Monroe Doctrine was turning from a shield into a claim.'},
 {lab:'1893',ft:'1893: Hawaii’s queen is overthrown',h:'Sugar and a revolution',
  p:'Hawaii was a kingdom, but American planters controlled its sugar plantations. In January 1893, backed by marines from an American warship, they overthrew Queen Liliʻuokalani and set up a government of their own, which declared a republic in 1894.',
  w:'President Grover Cleveland called the overthrow wrong, and refused to annex the islands.'},
 {lab:'1898',ft:'1898: Hawaii is annexed',h:'Halfway across the Pacific',
  p:'In 1898, during the war with Spain, Congress annexed Hawaii: its harbour at Pearl Harbor made a coaling and naval station halfway across the Pacific. Hawaii became the 50th state in 1959.',
  w:'From Hawaii, American ships could reach Guam and the Philippines.'}];
LIB[22]={S,show:(g,i)=>{G=g;
  if(i===0){const P=paper(720,400),rows=[['Britain 1890',3.6,BR,'3.6'],['US 1890',4.3,US,'4.3'],['Britain 1900',4.9,BR,'4.9'],['US 1900',10.2,US,'10.2']];const [s,L]=vbars(110,330,100,46,rows,10.2,230);
    G.dia(720,400,P+s+`<path d="M90,330H660" stroke="${INK}" stroke-width="2"/>`,labs(L.concat([[360,40,'Steel made, million tons a year','hd']])));return}
  if(i===1){const vb=vLL(-120,-50,-30,48);G.map(vb,cs(k=>k==='USA'?US:LAT.includes(k)?'#e6d9b4':''),rt(['mexico','washington'],'b','thin')+rt(['bogota',[-76,20],'washington'],'b','thin')+rt([[-60,-20],[-60,15],'washington'],'b','thin'),
    M.mk('washington','Washington 1889','r')+M.lab(vb,[-62,-30],'Latin America','tag up'),{lines:false,riv:[]});return}
  G.map(PAC,cs({USA:US})+(i===3?cs({GUM:'#c9a978',PHL:'#c9a978'}):''),i===3?rt([SF,HI],'b')+rt([HI,'guam'],'b','thin')+rt(['guam','manila'],'b','thin'):'',
    M.mk(HI,i===2?'Hawaii 1893':'Hawaii 1898','b')+M.lab(PAC,[-113+360,42],'United States','tag')+(i===3?M.mk('guam','Guam','b')+M.mk('manila','Manila','r'):'')+M.lab(PAC,[-175+360,30],'Pacific Ocean','sea'),{lines:false,riv:[],wrap:true});
}};
}

/* ---------- pictures: war with Spain ---------- */
{
let G;const CB=vLL(-88,16,-64,27.5);
const S=[
 {lab:'1895',yr:'1895–1898',ft:'1895 to 1898: Cuba rebels, and the Maine explodes',h:'The road to war',
  p:'Cubans rose against Spain in 1895, and Spanish troops herded country people into camps, where many thousands died. American newspapers made the most of the horrors. In February 1898 the American battleship Maine blew up in Havana harbour, killing 266 men. The cause was never proved, but in April the United States declared war on Spain.',
  w:'War fever, newspaper sales and business interests in Cuba pushed the United States in.'},
 {lab:'1898',ft:'1898: a ‘splendid little war’',h:'Manila Bay and Santiago',
  p:'The war lasted less than four months. On 1 May an American squadron under George Dewey sank the Spanish fleet in Manila Bay, in the Philippines; in July American forces won at Santiago de Cuba and destroyed Spain’s Atlantic fleet. An American diplomat, John Hay, called it ‘a splendid little war’.',
  w:'Spain, the oldest of the colonial empires, was beaten by the newest power.'},
 {lab:'Paris',yr:'December 1898',ft:'1898: the Treaty of Paris',h:'Spain gives up its last colonies',
  p:'By the Treaty of Paris (December 1898) Spain gave up Cuba, and handed over Puerto Rico, Guam and the Philippines to the United States, which paid $20 million for the Philippines.',
  w:'The United States now had colonies of its own, in the Caribbean and across the Pacific.'},
 {lab:'1899',yr:'1899–1902',ft:'1899 to 1902: war in the Philippines',h:'Filipinos fight the Americans',
  p:'The Filipinos had declared their independence under Emilio Aguinaldo in June 1898, and from 1899 they fought the Americans. By the time the war ended in 1902, about 4,200 American soldiers and more than 200,000 Filipinos had died, most of them civilians, from fighting, famine and disease.',
  w:'Many Americans, among them the writer Mark Twain, opposed the war: their country had been born in a revolt against an empire.'},
 {lab:'1901',yr:'1901–1934',ft:'1901 to 1934: the Platt Amendment and Guantanamo',h:'Cuba under watch',
  p:'Under the Platt Amendment the United States could intervene in Cuba to keep order, and it sent troops back in 1906–09 and again later. It also leased Guantanamo Bay as a naval base. In 1934 the amendment was dropped, but the base is still American.',
  w:'Cuba was independent in name, a protectorate in fact.'}];
LIB[23]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(CB,cs({CUB:ES,PRI:ES,USA:US}),'',M.mk('havana','Havana: the Maine','t','war')+M.lab(CB,[-78.5,21.3],'Spanish Cuba','tag'),{riv:[]});return}
  if(i===1||i===2){const vb=V.WORLD;G.map(vb,i===1?cs({USA:US,ESP:ES,CUB:ES,PRI:ES,PHL:ES,GUM:ES}):cs({USA:US,PHL:US,PRI:US,GUM:US,CUB:pale(US)}),'',
    i===1?M.mk('manila','Manila Bay, 1 May','b','war')+M.mk('santiago','Santiago, July','b','war'):M.lab(vb,[110,20],'Philippines','tag')+M.lab(vb,[-58,13],'Puerto Rico','tag')+M.lab(vb,[150,18],'Guam','tag')+M.lab(vb,[-88,27],'Cuba','tag'),{lines:false,riv:[]},
    i===1?[[US,'United States'],[ES,'Spain and its colonies']]:[[US,'United States, 1898'],[pale(US),'Cuba: under American control']]);return}
  if(i===3){const vb=vLL(114,4,129,21);G.map(vb,cs({PHL:US}),'',M.mk('manila','Manila','l')+M.lab(vb,[121.3,12.4],'Philippines','tag up'),{riv:[]});return}
  G.map(CB,cs({CUB:pale(US),PRI:US,USA:US}),'',M.mk('guantanamo','Guantanamo Bay','b','port')+M.mk('havana','Havana','t')+M.lab(CB,[-78.5,21.3],'Cuba','tag up')+M.lab(CB,[-66.5,17.5],'Puerto Rico','tag'),{riv:[]},[[US,'American'],[pale(US),'Cuba, under the Platt Amendment']]);
}};
}

/* ---------- pictures: China and Japan ---------- */
{
let G;const NE=vLL(103,18,146,48);
const S=[
 {lab:'1894',yr:'1894–1895',ft:'1894 to 1895: Japan defeats China',h:'The Sino-Japanese War',
  p:'Japan, modernised after 1868, went to war with China over Korea in 1894, and won easily. By the Treaty of Shimonoseki (1895) China gave Japan Taiwan, recognised Korea’s independence and gave up the Liaodong peninsula; but Russia, France and Germany forced Japan to hand Liaodong back.',
  w:'China’s weakness was now plain for all to see.'},
 {lab:'1898',ft:'1898: the scramble for concessions',h:'Ports and spheres',
  p:'In 1898 the powers rushed to lease ports and claim spheres of influence: Germany took Qingdao in Shandong, Russia Port Arthur on the Liaodong peninsula, Britain Weihaiwei and the New Territories beside Hong Kong (for 99 years), and France Guangzhouwan in the south.',
  w:'China seemed about to be carved up like Africa. The Chinese called it ‘slicing the melon’.'},
 {lab:'1900',yr:'1899–1900',ft:'1899 to 1900: the Open Door and the Boxers',h:'China stays whole',
  p:'In 1899 the United States, which had come late, asked the powers to keep an ‘Open Door’: equal trading rights for all in China. In 1900 the Boxers, a secret society, rose against foreigners and Chinese Christians and besieged the foreign legations in Beijing, until an army of eight nations relieved them.',
  w:'China had to pay a huge indemnity, but it stayed whole, because no power would let another take it.'},
 {lab:'1904',yr:'1904–1905',ft:'1904 to 1905: Japan defeats Russia',h:'The Russo-Japanese War',
  p:'Russia occupied Manchuria and built a railway to Port Arthur, while Japan wanted Korea. In 1904 Japan attacked Port Arthur; it took the port, won the land battle of Mukden and destroyed Russia’s Baltic fleet at Tsushima (May 1905). By the Treaty of Portsmouth Russia handed over Port Arthur and southern Sakhalin, and in 1910 Japan annexed Korea.',
  w:'For the first time in modern history an Asian power had defeated a European one, and Japan was now an empire itself.'},
 {lab:'1914',ft:'1914: Asia divided',h:'Asia in 1914',
  p:'By 1914 Britain ruled India, Burma, Ceylon and Malaya; France held Indochina, the Netherlands the East Indies, and the United States the Philippines; Russia ruled Central Asia and Siberia, and Japan Korea and Taiwan. Japan and Thailand were independent, and so were China, Persia, Afghanistan and the Ottoman lands, though all of them under foreign pressure.',
  w:'Asia had been divided almost as completely as Africa.',wl:'What to notice:'}];
LIB[24]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(NE,cs({JPN:JP,TWN:JP,KOR:'#efd6c8',PRK:'#efd6c8'})+hx(R.kwantung),'',M.lab(NE,[127.8,38.3],'Korea','tag')+M.lab(NE,[121,24.3],'Taiwan 1895','tag')+M.lab(NE,[122.5,40.8],'Liaodong','tag')+M.lab(NE,[138,37.5],'Japan','tag up')+M.lab(NE,[113,33],'China','tag up'),{riv:['yangtze','huang']},[[JP,'Japanese']]);return}
  if(i===1){G.map(NE,rg('cn_ru',RU)+rg('cn_de',DE)+rg('cn_br',BR)+rg('cn_fr',FR)+rg('cn_jp',JP)+cs({JPN:JP,TWN:JP}),'',M.mk('qingdao','Qingdao','r')+M.mk('portarthur','Port Arthur','l')+M.mk('weihaiwei','Weihaiwei','r')+M.mk('hongkong','Hong Kong','b')+M.mk('gzw','Guangzhouwan','t'),{riv:['yangtze','huang']},
    [[RU,'Russian'],[DE,'German'],[BR,'British'],[FR,'French'],[JP,'Japanese']]);return}
  if(i===2){const vb=vLL(110,30,126,44);G.map(vb,'',rt([[121.5,38.5],'tianjin','beijing'],'b'),M.mk('beijing','Beijing: the legations','l','war')+M.mk('tianjin','Tianjin','r')+M.lab(vb,[117.5,36.5],'Shandong','tag')+M.lab(vb,[121.3,36.3],'the relief force','tag','#1f3f7a'),{riv:['huang']});return}
  if(i===3){const vb=vLL(112,30,146,52);G.map(vb,cs({JPN:JP,KOR:'#e8b8a0',PRK:'#e8b8a0'})+rg('cn_ru',pale(RU))+rg('sakh_s',JP)+rg('kwantung',JP),'',M.mk('portarthur','Port Arthur','l','war')+M.mk('mukden','Mukden','l','war')+M.mk('tsushima','Tsushima','b','war')+M.lab(vb,[127.5,46.8],'Manchuria','tag')+M.lab(vb,[127.8,38],'Korea','tag'),{riv:['amur']},
    [[JP,'Japanese, 1905'],['#e8b8a0','Korea, Japanese 1910']]);return}
  G.map(V.ASIA,emp14()+cs({THA:'',CHN:'',JPN:JP}),'',M.lab(V.ASIA,[101,15],'Thailand','tag')+M.lab(V.ASIA,[104,33],'China','tag up')+M.lab(V.ASIA,[53,29.5],'Persia','tag')+M.lab(V.ASIA,[65.5,37],'Afghanistan','tag'),{riv:[]},
    [[BR,'British'],[FR,'French'],[NL,'Dutch'],[RU,'Russian'],[US,'American'],[JP,'Japanese'],[PT,'Portuguese']]);
}};
}

/* ---------- pictures: the Boer War ---------- */
{
let G;const SA=vLL(14,-35.3,34.5,-19);
PL.pitsani=[25.4,-25.55];PL.doornkop=[27.75,-26.2];
const BASE=rg('za_cape',BR)+rg('za_natal',BR)+rg('za_ofs',BOER)+rg('za_tvl',BOER)+cs({BWA:pale(BR),ZWE:pale(BR),LSO:pale(BR)});
const S=[
 {lab:'1895',yr:'1895–1896',ft:'1895: the Jameson Raid',h:'A raid that failed',
  p:'At the end of 1895 Rhodes’s friend Leander Starr Jameson led about 600 armed men from Bechuanaland into the Transvaal, hoping to set off a rising of the Uitlanders in Johannesburg. They were surrounded and captured within days.',
  w:'Rhodes had to resign, and the Boers, sure that Britain wanted their gold, bought modern rifles and guns from Germany.'},
 {lab:'1899',yr:'1899–1900',ft:'1899 to 1900: sieges and ‘Black Week’',h:'The war begins',
  p:'Britain demanded rights for the Uitlanders, and the Transvaal and the Orange Free State went to war with Britain in October 1899. Boer commandos besieged Kimberley, Mafeking and Ladysmith, and beat British armies in ‘Black Week’ (December 1899). Then large British forces arrived, relieved the towns and took Pretoria in June 1900.',
  w:'Britain thought the war was won. It was only half over.'},
 {lab:'1900',yr:'1900–1902',ft:'1900 to 1902: scorched earth and concentration camps',h:'War on farms and families',
  p:'The Boers fought on as guerrillas. To starve them out, the British burned some 30,000 farms and herded Boer women and children, and Black Africans, into concentration camps, where disease and bad food killed about 28,000 Boers, most of them children, and at least 14,000 Black Africans.',
  w:'Emily Hobhouse exposed the camps in Britain, and the outcry shook the nation’s faith in its empire.'},
 {lab:'1902',ft:'1902: the Peace of Vereeniging',h:'Victory at a price',
  p:'By the Peace of Vereeniging (May 1902) the Boers accepted British rule: the two republics became British colonies, and Britain gave £3 million to rebuild the farms. The war had cost Britain about 22,000 soldiers’ lives and more than £200 million.',
  w:'Britain won the war, but the price made many British people question imperialism.'}];
LIB[25]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(SA,BASE,rt(['pitsani','doornkop'],'b'),M.mk('johannesburg','Johannesburg','r')+M.mk('pitsani','Pitsani','l')+M.lab(SA,[28.8,-23.8],'Transvaal','tag up')+M.lab(SA,[22.5,-22.5],'Bechuanaland','tag'),{lines:false,riv:['orange','vaal','limp']},[[BR,'British'],[BOER,'Boer republics']]);return}
  if(i===1){G.map(SA,BASE,'',M.mk('kimberley','Kimberley','l','war')+M.mk('mafeking','Mafeking','l','war')+M.mk('ladysmith','Ladysmith','r','war')+M.mk('pretoria','Pretoria 1900','r'),{lines:false,riv:['orange','vaal','limp']},[[BR,'British'],[BOER,'Boer republics']]);return}
  const P=paper(720,400);
  if(i===2)G.dia(720,400,P+`<path d="M60,250L120,200L180,250V320H60Z" fill="#c9b48a" stroke="${INK}" stroke-width="2.5"/><path d="M90,200Q110,150 95,120Q120,140 120,90Q150,140 140,190" fill="#e8913a" stroke="#b3312c" stroke-width="2"/>`+
    [0,1,2,3,4].map(j=>`<path d="M${330+j*70},320L${360+j*70},250L${390+j*70},320Z" fill="#efe8d8" stroke="${INK}" stroke-width="2"/>`).join('')+`<path d="M310,330H700" stroke="#8a7f6a" stroke-width="3"/>`,
    labs([[130,350,'30,000 farms burned','sm'],[505,215,'concentration camps','hd'],[505,355,'about 28,000 Boers and at least 14,000 Black Africans died','w30']]));
  else G.dia(720,400,P+flag(90,90,'gb')+sheet(360,180,1.1,6,'#2f5d3a')+bag(560,250,1.2),labs([[360,290,'Vereeniging, May 1902','sm'],[560,300,'£3 million to rebuild','sm'],[360,40,'Two republics become British colonies','hd']]));
}};
}

/* ---------- pictures: finance capitalism ---------- */
{
let G;
const S=[
 {lab:'Trusts',yr:'1882–1901',ft:'Trusts and cartels',h:'Big business',
  p:'Big firms joined together in trusts and cartels to control prices and markets: John D. Rockefeller’s Standard Oil Trust (1882), the United States Steel Corporation (1901), the first company worth a billion dollars, and in Germany cartels for coal, iron and chemicals. Great banks grew with them, and financed them.',
  w:'Huge sums piled up, looking for profitable uses abroad.'},
 {lab:'Loans',yr:'1876–1881',ft:'Control through loans',h:'Debt as a chain',
  p:'European banks lent large sums to weak governments such as Egypt, the Ottoman Empire and China. When the borrowers could not pay, their creditors took over their finances: Egypt’s in 1876, the Ottoman Empire’s through the Public Debt Administration of 1881. China’s customs were already run by foreign officials.',
  w:'A country could be controlled through its debts, without being conquered.'},
 {lab:'1902',ft:'1902: Hobson’s verdict',h:'‘A depraved choice of national life’',
  p:'In 1902 the English economist J. A. Hobson, who had reported on the Boer War, published Imperialism: A Study. He argued that a small class of financiers and investors gained from empire while the nation paid for it, and called imperialism ‘a depraved choice of national life’.',
  w:'Hobson thought that higher wages at home, letting people buy more, would remove the need for colonies.'},
 {lab:'1916',ft:'1916: Lenin’s ‘highest stage’',h:'Lenin on imperialism',
  p:'In 1916 the Russian revolutionary Lenin wrote Imperialism, the Highest Stage of Capitalism. Building on Hobson, he argued that banks and monopolies had taken over capitalism, and that their struggle to divide the world had caused the First World War.',
  w:'The idea that empire served finance shaped the thinking of many who later fought for independence.'}];
LIB[26]={S,show:(g,i)=>{G=g;
  const P=paper(720,400);
  if(i===0)G.dia(720,400,P+[0,1,2,3,4,5].map(j=>factory(70+(j%3)*95,j<3?190:330,.42)).join('')+arr('M330,220H420','#b3312c',7,'ahr')+factory(560,320,1.3),labs([[165,40,'many small firms','hd'],[565,40,'one trust','hd'],[565,360,'controls prices and markets','sm']]));
  else if(i===1)G.dia(720,400,P+hall(150,300,.7,'#e6dcc4')+bag(340,230,1.1)+arr('M390,200H500','#b3312c',6,'ahr')+arr('M500,270H390','#1f3f7a',6)+man(590,320,1.05,{hat:'turban',coat:'#3a5a7a'}),
    labs([[150,330,'European banks','sm'],[445,175,'loans','sm'],[445,300,'control of finances','sm'],[590,355,'Egypt, the Ottomans, China','sm']]));
  else if(i===2)G.dia(720,400,P+book(360,200,1.5,'#2f3f6b'),labs([[360,48,'J. A. Hobson, 1902<small>Imperialism: A Study</small>','hd'],[360,350,'‘a depraved choice of national life’','q']]));
  else G.dia(720,400,P+book(360,200,1.5,RED),labs([[360,48,'Lenin, 1916<small>Imperialism, the Highest Stage of Capitalism</small>','hd'],[360,350,'banks and monopolies divide the world','sm']]));
}};
}

/* ---------- pictures: the Panama Canal ---------- */
{
let G;const AM=vLL(-130,-58,-30,48),PA=vLL(-84,6.5,-73,12.5);
PL.gatun=[-79.92,9.27];PL.horn=[-67.3,-56.5];
const S=[
 {lab:'1898',ft:'1898: the battleship Oregon goes round South America',h:'Sixty-six days at sea',
  p:'When war with Spain broke out, the battleship Oregon had to steam from San Francisco round the tip of South America to reach the Caribbean: a voyage of about 26,000 km that took 66 days.',
  w:'A canal across Central America would let one fleet defend both coasts.'},
 {lab:'1903',ft:'1903: Panama breaks away from Colombia',h:'‘I took the Isthmus’',
  p:'Colombia’s senate rejected a treaty for a canal in August 1903. In November, with American warships standing by to stop Colombian troops from landing, Panama declared its independence. The United States recognised it within days, and a treaty gave it a Canal Zone about 16 km wide, for $10 million and a yearly rent.',
  w:'Theodore Roosevelt later boasted: ‘I took the Isthmus.’'},
 {lab:'1904',yr:'1904–1914',ft:'1904 to 1914: building the canal',h:'Doctors, dams and locks',
  p:'The Americans began work in 1904. The army doctor William Gorgas defeated yellow fever and cut malaria by draining swamps and killing mosquitoes; engineers dammed the Chagres river to make Gatún Lake, and built three sets of locks to lift ships over the isthmus. The canal opened on 15 August 1914.',
  w:'France had tried in the 1880s and failed, after disease killed thousands of its workers.'},
 {lab:'1914',ft:'1914: two oceans joined',h:'A shorter way round',
  p:'A ship from New York to San Francisco no longer had to go round South America: a voyage of about 21,000 km became one of about 8,400 km.',
  w:'The canal served trade and the navy alike, and made the Caribbean an American sea.'},
 {lab:'1999',yr:'1977–1999',ft:'1999: the canal is Panama’s',h:'The zone is given back',
  p:'Panamanians long resented the American zone that cut their country in two. By treaties signed in 1977, the United States handed the canal to Panama on 31 December 1999.',
  w:'The canal is now run by the Panama Canal Authority, under Panama’s government.'}];
LIB[27]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(AM,cs({USA:US}),rt(['sanfrancisco',[-112,15],[-85,-8],[-78,-35],[-77,-52],'horn',[-62,-50],[-48,-30],[-34,-8],[-48,5],[-70,16],'santiago'],'b'),
    M.mk('sanfrancisco','San Francisco','r')+M.mk('santiago','Cuba','r')+M.lab(AM,[-96,-30],'26,000 km, 66 days','tag two','#1f3f7a'),{lines:false,riv:[]});return}
  if(i===1){G.map(PA,cs({PAN:'#efd6b0',COL:'#e2e2cc'})+rg('canal',US),'',M.mk('colon','Colón','t')+M.mk('panama','Panama City','r')+M.lab(PA,[-82.3,8.7],'Panama 1903','tag')+M.lab(PA,[-74.8,8],'Colombia','tag up')+M.lab(PA,[-79.6,10.9],'Caribbean Sea','sea')+M.lab(PA,[-80,7.1],'Pacific Ocean','sea'),{riv:[]},[[US,'Canal Zone']]);return}
  if(i===2){const vb=vLL(-80.4,8.65,-79.25,9.6);G.map(vb,cs({PAN:'#efd6b0'})+rg('canal',US),hl(['colon','gatun',[-79.75,9.1],[-79.6,9.0],'panama'],'blu solid'),
    M.mk('colon','Colón','r')+M.mk('gatun','Gatún locks','l')+M.mk([-79.6,9.01],'Miraflores locks','l')+M.mk('panama','Panama City','r'),{riv:[]});return}
  if(i===3){G.map(AM,cs({USA:US}),rt(['newyork',[-65,25],[-45,5],[-38,-12],[-48,-35],[-62,-50],'horn',[-77,-50],[-78,-30],[-85,-5],[-110,15],'sanfrancisco'],'','thin')+rt(['newyork',[-72,26],'colon','panama',[-100,15],'sanfrancisco'],'b'),
    M.mk('newyork','New York','r')+M.mk('sanfrancisco','San Francisco','r')+M.lab(AM,[-50,-22],'round the Horn: 21,000 km','tag two','#b3312c')+M.lab(AM,[-104,22],'by Panama: 8,400 km','tag two','#1f3f7a'),{lines:false,riv:[]});return}
  G.map(PA,cs({PAN:'#d8c08a',COL:'#e2e2cc'}),hl(['colon','gatun',[-79.75,9.1],[-79.6,9.0],'panama'],'blu solid'),M.mk('colon','Colón','t')+M.mk('panama','Panama City','b')+M.lab(PA,[-81.5,8.4],'Panama','tag up'),{riv:[]});
}};
}

/* ---------- pictures: Africa resists ---------- */
{
let G;
PL.waterberg=[17.24,-20.5];PL.taleh=[48.42,9.15];
const S=[
 {lab:'Divided',yr:'1880s–1900s',ft:'Divide and rule',h:'Rivals used against each other',
  p:'African states were often rivals, and Europeans used their quarrels: they signed treaties with one ruler against another, and raised armies of African soldiers to conquer their neighbours. Most of the troops who conquered Africa for Europe were themselves Africans.',
  w:'Few states could unite against the invaders. Ethiopia, which did, kept its freedom.'},
 {lab:'1890s',yr:'1887–1897',ft:'1887 to 1897: cattle plague and drought',h:'Natural disasters',
  p:'A cattle plague, rinderpest, reached the Horn of Africa in 1887 and swept south to the Cape by 1897, killing up to nine-tenths of the cattle in many places; drought and locusts in the mid-1890s brought famine. Peoples who lived by their herds, such as the Maasai, lost much of their strength.',
  w:'Weakened by hunger and disease, many could not fight when the Europeans came.'},
 {lab:'Dervishes',yr:'1881–1920',ft:'1881 to 1920: the dervishes',h:'Dervish resistance',
  p:'The British called the Mahdi’s followers in the Sudan ‘dervishes’; their state fell at Omdurman in 1898. In Somaliland the dervishes of Mohammed Abdullah Hassan fought the British, the Italians and the Ethiopians from 1899 until 1920, when British aircraft bombed their forts.',
  w:'It was one of the longest wars of resistance in Africa.'},
 {lab:'1904',yr:'1904–1908',ft:'1904 to 1908: the Herero and Nama wars',h:'A war of extermination',
  p:'In German South West Africa the Herero rose in 1904 against the loss of their land and cattle, and the Nama joined them. After the battle of Waterberg the German commander Lothar von Trotha ordered the Herero driven into the desert to die: about 80 per cent of the Herero and half the Nama perished. In 2021 Germany recognised this as genocide. In German East Africa the Maji Maji rising (1905–07) was crushed with famine.',
  w:'The Africans lost, but their resistance was never forgotten.'}];
LIB[28]={S,show:(g,i)=>{G=g;
  if(i===0){const P=paper(720,400);G.dia(720,400,P+african(130,320,1)+african(190,320,.9)+officer(360,320,1)+arr('M300,200H240','#b3312c',6,'ahr')+cross(540,200,40,8)+man(560,320,1,{skin:SKD,coat:'#7a4a2a',legs:SKD})+man(620,320,.9,{skin:SKD,coat:'#7a4a2a',legs:SKD}),
    labs([[160,360,'an ally, armed','sm'],[360,360,'the colonial officer','sm'],[590,360,'its rival, conquered','sm'],[360,40,'Divide and rule','hd']]));return}
  if(i===1){const vb=V.AFR;G.map(vb,'',rt([[39,12],[37,4],[34,-4],[31,-12],[28,-20],[25,-28],[20,-33]],'k'),M.lab(vb,[43,13],'1887','yrl')+M.lab(vb,[20,-30.5],'1897','yrl')+M.lab(vb,[37,-2],'Maasai','tag'),{riv:[]});return}
  if(i===2){const vb=vLL(22,0,52,24);G.map(vb,cs({SOL:BR,SDN:BR,SDS:BR,EGY:BR,ERI:IT,SOM:IT}),'',M.mk('omdurman','Omdurman 1898','r','war')+M.mk('taleh','Taleh, bombed 1920','l','war')+M.lab(vb,[45.5,10.8],'Somaliland','tag'),{riv:['nile','bnile']},[[BR,'British'],[IT,'Italian']]);return}
  const vb=vLL(10,-30,27,-16);G.map(vb,cs({NAM:DE}),rt(['waterberg',[19.5,-21],[20.5,-22]],'k'),M.mk('waterberg','Waterberg 1904','l','war')+M.mk('windhoek','Windhoek','l')+M.lab(vb,[20.2,-22.8],'Omaheke desert','tag')+M.lab(vb,[17,-26],'Nama','tag'),{riv:['orange']},[[DE,'German South West Africa']]);
}};
}

/* ---------- pictures: the end of the Great Game, two armed camps ---------- */
{
let G;
const S=[
 {lab:'1904',ft:'1904: the Entente Cordiale',h:'Egypt for Morocco',
  p:'In 1904 Britain and France, old rivals in Africa, signed the Entente Cordiale: France accepted British control of Egypt, and Britain accepted that Morocco would be France’s. Germany protested, and two crises over Morocco, in 1905 and 1911, drew Britain and France closer.',
  w:'Colonial quarrels were settled so that the two powers could face Germany together.'},
 {lab:'1907',ft:'1907: Persia in three zones',h:'The Anglo-Russian Convention',
  p:'In 1907 Britain and Russia signed the Anglo-Russian Convention. Persia was divided into three zones: a large Russian zone in the north, with Tehran; a British zone in the south-east, next to India; and a neutral zone between. The Persians were not asked.',
  w:'The Great Game ended in a deal: each empire’s side of the board was marked out.'},
 {lab:'Afghanistan',yr:'1907',ft:'1907: Afghanistan and Tibet',h:'Buffers agreed',
  p:'Russia agreed that Afghanistan lay outside its sphere, and that it would deal with Afghanistan only through Britain. Both powers promised to keep out of Tibet’s affairs and to deal with Tibet only through China.',
  w:'India’s frontiers were safe, and Russia turned its attention to the Balkans.'},
 {lab:'1914',yr:'1907–1914',ft:'1914: two armed camps',h:'The Triple Alliance and the Triple Entente',
  p:'By 1907 Europe was split in two: the Triple Alliance of Germany, Austria-Hungary and Italy (1882), and the Triple Entente of Britain, France and Russia. Each side armed against the other, and rivalry for colonies, trade and sea power fed their fears.',
  w:'In 1914 the rivalries of empire helped to bring on the First World War, told in The First World War.'}];
LIB[29]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(-18,17,40,40);G.map(vb,cs({EGY:BR,MAR:FR,DZA:pale(FR),TUN:pale(FR),LBY:pale(IT)})+rg('ma_es',ES),'',M.lab(vb,[29.5,26],'Egypt: Britain’s','tag two')+M.lab(vb,[-7,31.5],'Morocco: France’s','tag two'),{riv:['nile']},[[BR,'British'],[FR,'French']]);return}
  if(i===1){const vb=vLL(42,24,66,41);G.map(vb,cs({IRN:'#efe3c6',AFG:pale(BR)})+rg('per_ru',RU)+rg('per_br',BR),'',M.mk('tehran','Tehran','r')+M.mk('isfahan','Isfahan','b')+M.lab(vb,[49.5,36.8],'Russian zone','tag')+M.lab(vb,[59,28],'British zone','tag two')+M.lab(vb,[54.5,31],'neutral','tag'),{riv:[]},[[RU,'Russian zone'],[BR,'British zone']]);return}
  if(i===2){const vb=vLL(56,22,100,42);G.map(vb,cs({AFG:pale(BR),IND:BR,PAK:BR,BGD:BR})+rg('akc',BR),'',M.mk('kabul','Kabul','r')+M.mk('lhasa','Lhasa','b')+M.lab(vb,[65,34.5],'Afghanistan','tag')+M.lab(vb,[88,32.5],'Tibet','tag up')+M.lab(vb,[78,24],'British India','tag'),{riv:['indus','ganges','brahma']},[[BR,'British India'],[pale(BR),'Afghanistan: British protectorate']]);return}
  const P=paper(720,400);G.dia(720,400,P+card(30,60,310,290,'#f3e2dc')+card(380,60,310,290,'#e6e6dc')+flag(70,110,'gb',70,44,false)+flag(150,110,'fr',70,44,false)+flag(230,110,'ru',70,44,false)+flag(420,110,'de',70,44,false)+
    `<g transform="translate(500,110)"><rect width="70" height="22" fill="#1d1d22"/><rect y="22" width="70" height="22" fill="#f0c419"/><rect width="70" height="44" fill="none" stroke="${INK}" stroke-width="2"/></g>`+flag(580,110,'it',70,44,false),
    labs([[185,75,'Triple Entente','hd'],[535,75,'Triple Alliance','hd'],[185,190,'Britain, France, Russia','sm'],[535,190,'Germany, Austria-Hungary, Italy','sm'],[185,260,'1904, 1907','sm'],[535,260,'1882','sm']]));
}};
}

/* ---------- pictures: the Union of South Africa ---------- */
{
let G;const SA=vLL(14,-35.3,34.5,-21);
const S=[
 {lab:'1910',ft:'1910: four colonies become one Union',h:'The Union of South Africa',
  p:'On 31 May 1910, eight years to the day after the Peace of Vereeniging, the Cape, Natal, the Transvaal and the Orange River Colony became the four provinces of the Union of South Africa, a self-governing dominion of the British Empire. Its first prime minister was Louis Botha, a Boer general.',
  w:'Only in the Cape could some Black and Coloured men vote, and none of them could sit in parliament.'},
 {lab:'1913',ft:'1913: the Natives Land Act',h:'Land for a few',
  p:'The Natives Land Act of 1913 allowed Black South Africans, about two-thirds of the people, to own or rent land only in ‘reserves’ that made up about 7 per cent of the country. Black workers were kept out of skilled jobs and had to carry passes.',
  w:'Separation and inequality were written into the law of the new Union.'},
 {lab:'1948',yr:'1948–1994',ft:'1948: apartheid becomes the law',h:'Apartheid',
  p:'In 1948 the National Party of D. F. Malan won the election and made apartheid, ‘apartness’, the official policy: every person was registered by race, each race was given its own areas, and marriage between races was forbidden. Apartheid lasted until the first free elections of 1994, when Nelson Mandela became president.',
  w:'The separation begun in 1910 became one of the most complete systems of racial rule the world has known.'}];
LIB[30]={S,show:(g,i)=>{G=g;
  if(i===0){G.map(SA,rg('za_cape',BR)+rg('za_natal','#d0687a')+rg('za_ofs','#e8a0aa')+rg('za_tvl','#c05068')+cs({LSO:pale(BR),SWZ:pale(BR),BWA:pale(BR)}),'',
    M.lab(SA,[22,-32.4],'Cape','tag up')+M.lab(SA,[30.6,-29.3],'Natal','tag')+M.lab(SA,[26,-28.9],'Orange River','tag')+M.lab(SA,[28.8,-24.3],'Transvaal','tag up'),{riv:['orange','vaal','limp']},[[BR,'the Union’s four provinces'],[pale(BR),'British protectorates']]);return}
  const P=paper(720,400);
  if(i===1){G.dia(720,400,P+`<rect x="150" y="110" width="500" height="54" fill="#d8cfb8" stroke="${INK}" stroke-width="2"/><rect x="150" y="110" width="335" height="54" fill="#7a5236"/><rect x="150" y="230" width="500" height="54" fill="#d8cfb8" stroke="${INK}" stroke-width="2"/><rect x="150" y="230" width="35" height="54" fill="#7a5236"/>`,
    labs([[80,137,'people','r'],[80,257,'land','r'],[320,137,'Black South Africans: about two-thirds','dk sm'],[240,320,'reserves: about 7 per cent','sm'],[360,50,'The Natives Land Act, 1913','hd']]));return}
  G.dia(720,400,P+card(160,90,400,110,'#fbf6e8','#8a7f6a')+card(160,230,400,110,'#fbf6e8','#8a7f6a'),labs([[360,145,'1948: apartheid made law<small>by the National Party</small>','hd'],[360,285,'1994: the first free elections<small>Nelson Mandela becomes president</small>','hd']]));
}};
}

/* ---------- pictures: Africa in 1914 ---------- */
{
let G;const vb=V.AFR;
const ALL=['br','fr','de','be','pt','it','es'];
const S=[
 {lab:'Britain',yr:'1914',ft:'1914: British Africa',h:'Britain',
  p:'Britain held the Nile valley from Egypt to Uganda, and Kenya, the Rhodesias, Nyasaland (Malawi), Bechuanaland (Botswana) and South Africa in the east and south; Gambia, Sierra Leone, the Gold Coast and Nigeria in the west; and Somaliland on the Horn.',
  w:'Its colonies held more than 30 per cent of Africa’s people.'},
 {lab:'France',yr:'1914',ft:'1914: French Africa',h:'France',
  p:'France held the north-west: Algeria, Tunisia and, from 1912, most of Morocco; the vast lands of French West Africa and French Equatorial Africa; and Madagascar, with Djibouti on the Red Sea.',
  w:'France held the largest area, but much of it was the Sahara.'},
 {lab:'Germany',yr:'1914',ft:'1914: German Africa',h:'Germany',
  p:'Germany held Togoland, Cameroon, South West Africa and German East Africa. It lost all four in the First World War, and after 1919 they became mandates of the League of Nations.',
  w:'Germany’s African empire lasted only thirty years.'},
 {lab:'Belgium, Portugal',yr:'1914',ft:'1914: Belgian and Portuguese Africa',h:'Belgium and Portugal',
  p:'Belgium took over the Congo from King Leopold in 1908, after reports of forced labour and killings in the rubber trade. Portugal held Angola, Mozambique and Portuguese Guinea.',
  w:'Portugal, the first European power in Africa, was among the last to leave, in 1974–75.'},
 {lab:'Italy, Spain',yr:'1914',ft:'1914: Italian and Spanish Africa',h:'Italy and Spain',
  p:'Italy held Eritrea, Italian Somaliland and, from 1911–12, Libya, taken from the Ottoman Empire. Spain held a strip of northern Morocco, the Western Sahara and Spanish Guinea.',
  w:'Italy would try again to take Ethiopia, in 1935.'},
 {lab:'Free',yr:'1914',ft:'1914: Africa partitioned',h:'Two free states',
  p:'Only Liberia, founded for freed American slaves and independent since 1847, and Ethiopia, which had beaten Italy at Adowa, were free.',
  w:'Seven European powers had divided a whole continent in little more than thirty years.',wl:'What to notice:'}];
const LB={br:[[30,26,'Egypt'],[30,15,'Sudan'],[8,9.5,'Nigeria'],[37.8,0.5,'Kenya'],[28,-15.5,'Rhodesia'],[24,-31,'South Africa']],
 fr:[[2,28,'Algeria'],[-4,17,'West Africa'],[17,3,'Equatorial Africa'],[46.6,-19.5,'Madagascar']],
 de:[[0.9,8.7,'Togo'],[12.5,5.5,'Cameroon'],[17,-22,'South West Africa'],[35,-6.5,'East Africa']],
 be:[[23,-3,'Belgian Congo'],[17.5,-12.5,'Angola'],[37,-16,'Mozambique']],
 it:[[17,27,'Libya'],[38.5,16,'Eritrea'],[45.5,3,'Somaliland']],es:[[-10,25,'Western Sahara'],[-5,35.5,'']]};
LIB[31]={S,show:(g,i)=>{G=g;
  const show=i===5?ALL:i===3?['be','pt']:i===4?['it','es']:[ALL[i]];
  const L=i===5?M.lab(vb,[-9.4,6.6],'Liberia','tag')+M.lab(vb,[39.5,8.2],'Ethiopia','tag'):(i===3?LB.be:i===4?LB.it.concat(LB.es):LB[ALL[i]]).filter(x=>x[2]).map(([a,b,t])=>M.lab(vb,[a,b],t,'tag')).join('');
  G.map(vb,emp14(show,false),'',L,{},[[BR,'British'],[FR,'French'],[DE,'German'],[BE,'Belgian'],[PT,'Portuguese'],[IT,'Italian'],[ES,'Spanish']]);
}};
}

/* ---------- pictures: what colonial rule did ---------- */
{
let G;
const RAIL=[[['dakar','saintlouis']],[['mombasa',[37.5,-2.5],[36.8,-1.3],[36.1,-0.3],[34.76,-0.09]]],[['lagos',[3.9,7.4],[4.5,8.5],[6.5,9.6],[7.4,10.5],[8.52,12.0]]],[[[13.45,-5.82],[14.3,-5.2],'leopoldville']],
 [['capetown',[22,-31],'kimberley','mafeking','bulawayo','vicfalls']],[[[34.84,-19.84],[33.2,-19.0],'salisbury']],[['daressalaam',[35.7,-6.2],[33,-5.1],[29.63,-4.88]]]];
const S=[
 {lab:'Borders',yr:'1886',ft:'Political: a border that split the Maasai',h:'Peoples divided',
  p:'The border between British Kenya and German East Africa, agreed in 1886, cut through the grazing lands of the Maasai, so that some found themselves in one colony and some in the other. Many African borders did the same to other peoples.',
  w:'Peoples were split, and rivals joined, in colonies that later became independent states within the same borders.'},
 {lab:'Economy',yr:'1890s–1950s',ft:'Economic: working for Europe',h:'Cash crops and raw materials',
  p:'Colonies were made to grow crops and dig minerals for Europe, and to buy European goods in return. African farmers were pushed, often by taxes that had to be paid in cash, to grow cotton, cocoa, groundnuts or rubber instead of food.',
  w:'Africa was tied to the world economy as a supplier of raw materials, a pattern that outlasted colonial rule.'},
 {lab:'Railways',yr:'1885–1914',ft:'Railways from the interior to the ports',h:'Built for export',
  p:'Railways were built from the coast inland, to carry crops and ores to the ports: from Mombasa to Lake Victoria, from Lagos to Kano, from Matadi past the Congo rapids, from Beira and from the Cape to the mines and farms of the interior. Telegraphs, dams, schools and hospitals followed in some places.',
  w:'They were built for the colonial economy, not to link African towns with one another, but they lasted.'},
 {lab:'Society',yr:'1880s–1950s',ft:'Socio-cultural: new schools, new ways',h:'Culture and health',
  p:'Mission and government schools taught European languages, religion and ways of life, and many Africans came to admire them. New diseases spread along the new roads and railways. The same schools produced the teachers, lawyers and journalists who would lead the struggle for independence.',
  w:'Literacy, health care and sanitation improved in places, but slowly, and mostly in the towns.'}];
LIB[32]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(28,-9,44,4);G.map(vb,cs({KEN:BR,TZA:DE,UGA:pale(BR)})+rg('zan',BR)+hx(R.maasai),'',M.lab(vb,[36.1,-2.4],'Maasai','tag')+M.lab(vb,[38.5,1.2],'British Kenya','tag two')+M.lab(vb,[34,-6.8],'German East Africa','tag two'),{riv:['nile']},[[BR,'British'],[DE,'German'],['#c9b48a','Maasai lands (approximate)',true]]);return}
  if(i===2){const vb=V.AFR;G.map(vb,emp14(null,false),RAIL.map(([r])=>`<path class="rail" d="${lineLL(r)}"/>`).join(''),M.lab(vb,[2,8.2],'Lagos–Kano','tag')+M.lab(vb,[40,-0.7],'Uganda Railway','tag')+M.lab(vb,[19,-20],'Cape to the Falls','tag'),{});return}
  const P=paper(720,400);
  if(i===1)G.dia(720,400,P+african(130,320,1)+`<rect x="70" y="330" width="130" height="20" fill="#5f9a4a"/>`+arr('M230,150H480','#b3312c',7,'ahr')+arr('M480,260H230','#1f3f7a',7)+factory(590,320,1),
    labs([[355,120,'cotton, cocoa, rubber, copper','sm'],[355,290,'cloth, tools, machines','sm'],[130,370,'cash crops, not food','sm'],[590,350,'European industry','sm']]));
  else G.dia(720,400,P+school(200,320,.8)+hut(480,320,1.1)+african(560,330,.7)+african(600,330,.6),labs([[200,360,'European schools and churches','sm'],[520,360,'older ways of life','sm']]));
}};
}

/* ---------- pictures: between the wars ---------- */
{
let G;
const S=[
 {lab:'1919',ft:'1919: the mandates',h:'Colonies under the League',
  p:'After the First World War, Germany’s colonies and the Arab lands of the Ottoman Empire were handed to the victors as ‘mandates’, to be run under the supervision of the League of Nations until they could stand alone: Syria and Lebanon to France; Iraq, Palestine and Transjordan to Britain; Germany’s African colonies to Britain, France, Belgium and South Africa; its Pacific islands to Japan, Australia and New Zealand.',
  w:'In practice most mandates were run like colonies, but their rulers now had to report to the League.'},
 {lab:'1931',ft:'1931: Japan seizes Manchuria',h:'Manchukuo',
  p:'In September 1931 the Japanese army in Manchuria staged an explosion on the railway near Mukden, blamed it on China and seized the whole of Manchuria, which it turned into the puppet state of Manchukuo in 1932. When the League condemned it, Japan left the League.',
  w:'A great power had defied the League and got away with it.'},
 {lab:'1935',yr:'1935–1940',ft:'1935 to 1940: Italy, Germany and the Soviet Union',h:'New empires in Europe and Africa',
  p:'Italy conquered Ethiopia in 1935–36. Germany took Austria (1938), Czechoslovakia (1938–39) and, with the Soviet Union, Poland (1939); the Soviet Union also took the Baltic states in 1940. The Second World War followed.',
  w:'The war ended these new empires, and it also weakened the old ones beyond repair.'}];
LIB[33]={S,show:(g,i)=>{G=g;
  if(i===0){const vb=vLL(-20,-36,62,40);G.map(vb,cs({TZA:BR,NAM:BR,IRQ:BR,JOR:BR,ISR:BR,PSE:BR,SYR:FR,LBN:FR,CMR:FR,TGO:FR,RWA:BE,BDI:BE})+rg('volta',BR)+rg('zan',LANDF),'',M.lab(vb,[44,33.5],'Iraq','tag')+M.lab(vb,[38.5,35.4],'Syria','tag')+M.lab(vb,[34.5,-6.5],'Tanganyika','tag')+M.lab(vb,[17,-22],'South West Africa','tag two')+M.lab(vb,[12.5,5],'Cameroon','tag'),{},
    [[BR,'British and South African mandates'],[FR,'French mandates'],[BE,'Belgian mandate']]);return}
  if(i===1){const vb=vLL(110,30,146,54);G.map(vb,cs({JPN:JP,KOR:JP,PRK:JP,TWN:JP})+rg('cn_ru','#d88a6a')+rg('sakh_s',JP),'',M.mk('mukden','Mukden 1931','l','war')+M.lab(vb,[126.5,46.5],'Manchukuo 1932','tag')+M.lab(vb,[114,36],'China','tag up'),{riv:['amur','huang']},[[JP,'Japan'],['#d88a6a','Manchukuo']]);return}
  const vb=vLL(-10,2,48,62);G.map(vb,cs({ITA:IT,ETH:'#9bc88e',LBY:IT,ERI:IT,SOM:IT,DEU:DE,AUT:'#a89c8c',CZE:'#a89c8c',POL:'#c8b4d4',EST:'#d8b98a',LVA:'#d8b98a',LTU:'#d8b98a'}),'',
    M.lab(vb,[39.5,8.5],'Ethiopia 1935–36','tag two')+M.lab(vb,[14.2,47.4],'Austria 1938','tag')+M.lab(vb,[15.4,50.2],'Czechoslovakia','tag')+M.lab(vb,[20,52.3],'Poland 1939','tag')+M.lab(vb,[25.5,57.3],'Baltic states 1940','tag'),{riv:[]},
    [[IT,'Italy'],[DE,'Germany'],['#c8b4d4','divided by Germany and the USSR'],['#d8b98a','taken by the USSR']]);
}};
}

/* ---------- pictures: neo-colonialism ---------- */
{
let G;
const S=[
 {lab:'1945',yr:'1945–1975',ft:'1945 to 1975: the empires end',h:'Decolonisation',
  p:'In 1945 about 750 million people, nearly a third of the world’s population, lived in colonies. India and Pakistan became independent in 1947, Indonesia in 1949, Ghana in 1957, and seventeen African countries in 1960 alone. By 1975 almost all the empires were gone.',
  w:'Political freedom came quickly. Economic freedom proved harder.'},
 {lab:'1944',yr:'1944 onwards',ft:'Loans with conditions',h:'Donor agencies',
  p:'The International Monetary Fund and the World Bank, set up at Bretton Woods in 1944, and the aid agencies of rich countries lent money to the new states. The loans often came with conditions: from the 1980s many borrowers had to cut spending, sell state firms and open their markets.',
  w:'Critics called this neo-colonialism: control through money instead of soldiers.'},
 {lab:'1947',ft:'1947: the Truman Doctrine',h:'Aid and alliances',
  p:'In March 1947 President Truman promised American help to ‘free peoples’ resisting communism, starting with $400 million for Greece and Turkey. American aid, bases and alliances spread round the world.',
  w:'To its critics, aid and alliances made new nations depend on the United States, as others came to depend on the Soviet Union.'},
 {lab:'Companies',yr:'1950s onwards',ft:'Transnational corporations',h:'Profits that flow out',
  p:'Transnational corporations, with headquarters in rich countries, came to own mines, plantations and factories across Asia, Africa and Latin America, and to send most of their profits home. In 1965 Kwame Nkrumah, Ghana’s first president, called this ‘neo-colonialism, the last stage of imperialism’.',
  w:'Independence did not always bring control over a nation’s own wealth.'}];
LIB[34]={S,show:(g,i)=>{G=g;
  const P=paper(720,400);
  if(i===0){const [s,L]=vbars(170,320,140,120,[['1945',750,BR,'750 million'],['today',2,BR,'under 2 million']],750,220);G.dia(720,400,P+s+`<path d="M130,320H600" stroke="${INK}" stroke-width="2"/>`,labs(L.concat([[360,40,'People living in colonies','hd']])));return}
  if(i===1)G.dia(720,400,P+hall(170,300,.7,'#e6dcc4')+bag(360,230,1.1,'$')+arr('M410,200H520','#1f3f7a',6)+sheet(600,200,1,5,'#b3243b'),labs([[170,330,'IMF and World Bank','sm'],[600,290,'conditions','sm'],[360,40,'Loans with strings','hd']]));
  else if(i===2)G.dia(720,400,P+flag(90,100,'us')+bag(330,260,1.2,'$')+arr('M400,230H520','#1f3f7a',6)+man(600,320,1,{coat:'#3a5a7a'}),labs([[330,310,'$400 million','sm'],[600,355,'Greece and Turkey','sm'],[360,40,'The Truman Doctrine, 1947','hd']]));
  else G.dia(720,400,P+hall(160,300,.7,'#dfe6ee')+factory(560,320,.9)+arr('M480,160Q360,80 250,150','#b3312c',6,'ahr')+arr('M250,250Q360,320 470,260','#1f3f7a',6),labs([[160,330,'headquarters, rich country','sm'],[560,350,'mines, plantations, factories','sm'],[360,70,'profits','sm red'],[360,330,'investment','sm blu']]));
}};
}

/* ---------- pictures: effects ---------- */
{
let G;
const S=[
 {lab:'Dominance',yr:'1800–1914',ft:'European rule over the world’s land',h:'European dominance',
  p:'In 1800 Europeans and their descendants ruled about 35 per cent of the world’s land; by 1878, 67 per cent; by 1914, more than 84 per cent.',
  w:'For a century the world was run from a few capitals: London, Paris, Berlin, St Petersburg and Washington.'},
 {lab:'One economy',yr:'1870–1914',ft:'One world economy',h:'An interdependent world',
  p:'Railways, steamships and cables tied the world into one market. Colonies sent raw materials and food to the industrial countries and bought their manufactured goods; prices in London decided what farmers and miners were paid on the other side of the world.',
  w:'The world economy we live in today was built in the age of empire.'},
 {lab:'Uprooted',yr:'1830s–1950s',ft:'Uprooted societies',h:'Dislocation',
  p:'Peoples were moved off their land, families split as men went to work in distant mines and plantations, and European languages, laws and religions pushed aside older ones. More than a million Indians, and many Chinese, were carried across the world as contract labourers.',
  w:'Yet the colonised also took what they needed from the West, its ideas of nationalism and freedom among them, and used them to win their independence.'}];
LIB[35]={S,show:(g,i)=>{G=g;
  if(i===1){const vb=V.WORLD;G.map(vb,emp14(),rt([[25,-10],[5,25],[0,45]],'')+rt([[78,20],[45,15],[20,35],[5,47]],'')+rt([[105,5],[75,5],[45,15],[20,36],[6,48]],'','thin')+rt([[-60,-25],[-30,10],[-5,45]],'')+rt([[-2,50],[-25,20],[-45,-10]],'b','thin')+rt([[2,49],[30,30],[70,15]],'b','thin'),
    M.lab(vb,[-28,5],'raw materials and food','tag two','#b3312c')+M.lab(vb,[45,40],'factory goods','tag','#1f3f7a'),{riv:[]});return}
  const P=paper(720,400);
  if(i===0){const [s,L]=vbars(150,320,110,80,[['1800',35,'#c9a978','35%'],['1878',67,'#c08a5a','67%'],['1914',84,RED,'84%']],100,240);G.dia(720,400,P+s+`<path d="M120,320H620" stroke="${INK}" stroke-width="2"/>`,labs(L.concat([[360,40,'Share of the world’s land under European rule','hd']])));return}
  G.dia(720,400,P+hut(150,300,1)+arr('M230,240H330','#b3312c',6,'ahr')+`<rect x="360" y="180" width="140" height="120" fill="#b8a07a" stroke="${INK}" stroke-width="2.5"/><path d="M380,180V140H420V180" fill="#8a7a6a" stroke="${INK}" stroke-width="2"/>`+man(560,320,.8,{skin:SKD,coat:'#5a6470'})+steamer(620,250,.35),
    labs([[150,340,'village','sm'],[430,330,'mine or plantation','sm'],[600,360,'labour across the seas','sm']]));
}};
}

/* ---------- the slides ----------
   The story is told in date order. Each slide takes its steps, in that order, from the pictures above:
   [slide, [[picture group, step, changes to the step's label], ...]] */
const PLAN=[
 [1,[[1,0],[1,1],[1,2],[1,3],[1,4]]],
 [2,[[2,0],[2,1],[2,2],[2,3]]],
 [3,[[3,0],[3,2],[3,1],[3,3],[3,5,{'lab': '1641'}],[7,0],[3,4,{'lab': 'Wars', 'aria': '1652 to 1674, the Anglo-Dutch Wars'}]]],
 [4,[[4,0],[4,1],[4,2],[4,3]]],
 [5,[[5,0],[6,0],[5,1],[7,1],[5,2]]],
 [6,[[5,3],[6,1],[7,2],[16,0],[6,2],[6,3],[7,3]]],
 [7,[[8,0],[8,1],[8,3]]],
 [8,[[9,0],[9,1],[9,2],[9,3]]],
 [9,[[10,0],[10,1],[8,2]]],
 [10,[[11,0,{'lab': 'Powers'}],[12,0],[12,1],[12,2],[12,3]]],
 [11,[[13,0],[13,1],[11,1],[13,2],[13,3],[11,2]]],
 [12,[[14,0],[14,1]]],
 [13,[[15,0],[15,1]]],
 [14,[[16,2],[20,0],[16,1],[16,3]]],
 [15,[[17,0],[17,1],[17,2],[17,3]]],
 [16,[[19,0],[19,1],[19,2],[19,3]]],
 [17,[[18,2],[18,0],[18,1],[18,3]]],
 [18,[[20,2],[20,1],[20,3]]],
 [19,[[21,0],[10,2],[21,1],[21,2],[21,3]]],
 [20,[[22,0,{'lab': 'Industry'}],[22,1],[22,2],[22,3]]],
 [21,[[24,0],[24,1],[24,2]]],
 [22,[[23,0],[23,1],[23,2],[14,2,{'lab': 'Kipling', 'yr': '1899'}],[23,3],[23,4]]],
 [23,[[25,0],[25,1],[25,2],[25,3]]],
 [24,[[26,0],[26,1],[14,3],[26,2]]],
 [25,[[27,0],[27,1],[27,2],[27,3]]],
 [26,[[28,0],[28,1],[28,2],[28,3]]],
 [27,[[29,0],[24,3,{'lab': '1905'}],[29,1],[29,2]]],
 [28,[[30,0],[30,1],[30,2]]],
 [29,[[31,0],[31,1],[31,2],[31,3],[31,4],[31,5]]],
 [30,[[11,3],[24,4,{'lab': 'Asia', 'yr': '1914'}],[29,3],[26,3]]],
 [31,[[32,0],[32,1],[32,2],[32,3]]],
 [32,[[33,0],[33,1],[33,2]]],
 [33,[[34,0],[34,1],[34,2],[34,3],[27,4]]],
 [34,[[35,0],[35,1],[35,2]]]];
PLAN.forEach(([n,refs])=>{
  const G=stage(n),steps=refs.map(([k,j,o])=>({...LIB[k].S[j],...(o||{})}));
  chain($('#s'+n),steps,i=>{const [k,j]=refs[i];LIB[k].show(G,j)});
});

/* ---------- recall ---------- */
Story.start({slug:'imperialism',
  names:['Introduction', 'Portugal and Spain', 'New rivals', 'Britain against France', 'The Americas break free', 'A relative calm', 'Explorers and missionaries', 'France and Russia in Asia', 'Diamonds and a canal', 'New nations, new rivals', 'The depression of 1873', 'The finest race', 'Africa in 1880', 'Roads to India', 'The Congo and Berlin', 'Tools of conquest', 'Italy and Germany', 'Burma and Indochina', 'Cairo to the Cape', 'The US looks outward', 'China', 'War with Spain', 'The Boer War', 'Who gains?', 'The Panama Canal', 'Africa fights back', 'Rivals settle', 'Union of South Africa', 'Africa in 1914', 'Two armed camps', 'Colonial rule', 'Between the wars', 'Neo-colonialism', 'Effects', 'Quick recall'],
  recall:[
   ['What are the four forms of imperialism?','Colony, protectorate, sphere of influence and economic imperialism.'],
   ['What are the four stages of imperialism?','Mercantilism and trading empires (late 1400s to mid-1700s); industrial capitalism, the New Imperialism (from the 1870s); finance capitalism (about 1900); neo-colonialism (after 1945).'],
   ['When and with which battle did the British start their conquest of India?','In 1757, with the Battle of Plassey.'],
   ['What did the Monroe Doctrine (1823) declare?','That any European effort to control an independent state in the Americas would be seen as unfriendly to the US; the US would not interfere with existing colonies or in Europe’s affairs.'],
   ['When did Britain acquire Singapore and Hong Kong?','Singapore in 1819; Hong Kong in 1842, after the First Opium War.'],
   ['What was the Great Trek?','The migration of the Boers north from the Cape (1835–37), away from British rule; they set up the Transvaal and the Orange Free State.'],
   ['When did Russia take Tashkent and Samarkand, and what port did it build on the Pacific?','Tashkent in 1865 and Samarkand in 1868; Vladivostok.'],
   ['What happened in 1870–71 to speed up the race for colonies?','Italy and Germany were united and wanted colonies for national glory; France, defeated by Germany, sought prestige overseas; Britain felt its lead threatened; and Europe’s borders were fixed, so expansion moved overseas.'],
   ['Which economic crisis sharpened the race for colonies, and when did it begin?','The deep depression in Europe that began in 1873; tariff walls followed, and colonies became ‘sheltered markets’.'],
   ['How much of Africa did Europeans control in 1880?','Only about 10 per cent, mainly on the coast.'],
   ['When did Britain occupy Egypt, and why?','In 1882, to protect its control of the Suez Canal.'],
   ['What rules did the Berlin Conference (1884–85) lay down?','A power claiming territory had to establish effective control and notify the others; free passage on the Niger and the Congo; it recognised Leopold’s Congo Free State.'],
   ['What made European conquest of Africa possible?','Breech-loaders and the Maxim gun (1884), steamships and steamboats, railways and cables, and quinine against malaria; and an Africa divided and hit by drought in 1895.'],
   ['Where and when did Ethiopia defeat Italy?','At Adowa, in 1896.'],
   ['When was the Union of Indo-China formed?','In 1887, of Vietnam and Cambodia; Laos was added in 1899.'],
   ['What did the United States gain by the Treaty of Paris (1898)?','Control over Cuba, and Puerto Rico, Guam and the Philippines.'],
   ['What was the Platt Amendment?','Conditions of 1901 that let the US oversee Cuba’s foreign relations, economy and internal affairs, and gave it Guantanamo Bay; abrogated in 1934 except for the base.'],
   ['When was the Anglo-Boer War, and what followed in 1910?','1899–1902; the Union of South Africa was formed in 1910.'],
   ['When was the Panama Canal built, and when did it pass to Panama?','1904–1914; Panama took it over in 1999.'],
   ['What did the Anglo-Russian Convention of 1907 decide?','Persia in three zones (Russian north, British south, neutral centre); Afghanistan a British protectorate; neither to interfere in Tibet.'],
   ['Which two African states were independent in 1914?','Liberia and Ethiopia.'],
   ['What is neo-colonialism?','The control of less-developed countries by developed ones through indirect means: donor agencies, multilateral institutions and transnational corporations.']]});
}
