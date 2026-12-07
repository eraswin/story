/* The Age of Discovery: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D: one world frame, the views D.v, regions D.R, places D.C). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const paper=(w,h)=>`<rect width="${w}" height="${h}" fill="url(#paperG)"/>`;
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`};
/* the Miller projection of map-data.js: a longitude and latitude in the world frame */
const MR=d=>1.25*Math.log(Math.tan(Math.PI/4+.4*d*Math.PI/180))*180/Math.PI;
const MT=MR(D.top);
const ll=(lon,lat)=>[f1((lon+180)*D.K),f1((MT-MR(lat))*D.K)];
const view=(l0,l1,top,bot)=>{const [x0,y0]=ll(l0,top),[x1,y1]=ll(l1,bot);return [x0,y0,f1(x1-x0),f1(y1-y0)]};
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
  ov.insertAdjacentHTML('beforeend',points.map((p,i)=>`<button class="hs${p.lab?' pill':''}" data-i="${i}" aria-pressed="false" aria-label="${p.lab||p.n||i+1}: ${p.h}" style="${at(vb,[p.x,p.y])}"><span>${p.lab||p.n||i+1}</span></button>`).join(''));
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
/* a track of steps under a picture with a play button: set(i) shows step i */
function track(el,steps,set,play){
  el.innerHTML=steps.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${s.aria||s.lab}${s.sm?' '+s.sm:''}: ${s.h}">${s.lab}${s.sm?`<small>${s.sm}</small>`:''}</button>`).join('');
  let cur=0,timer=null;
  const go=i=>{cur=i;$$('button',el).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)});set(i)};
  const stop=()=>{clearInterval(timer);timer=null;if(play){play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play')}};
  if(play)play.addEventListener('click',()=>{
    if(timer){stop();return}
    if(cur===steps.length-1)go(0);
    play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause');
    timer=setInterval(()=>{if(cur>=steps.length-1){stop();return}go(cur+1)},RM?3400:2800);
  });
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();go(+b.dataset.i)});
  Story.onLeave(stop);
  go(0);
  return {go,stop};
}

/* ---------- maps ---------- */
$('#landPath').setAttribute('d',D.land);
/* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
function buildMap(fig,vb,under='',over=''){
  fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;
  const svg=$('svg',fig),id='ah'+fig.id,s=f1(vb[2]/50);
  svg.setAttribute('viewBox',vb.join(' '));
  svg.innerHTML=`<defs><marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--hot)"/></marker></defs>`+
   `<rect class="seaR" x="-200" y="-200" width="4000" height="2200"/><use href="#landPath" class="land"/><g clip-path="url(#landClip)"><g class="rgns">${under}</g></g><path class="lake" d="${D.lakes}"/><path class="riv" d="${D.rivers}"/><use href="#landPath" class="coast"/>${over}`;
  svg.dataset.ah=id;
  return svg;
}
const rg=(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${D.R[k]}" style="fill:${fill}"/>`;
/* a marker at a place of D.C (or at a longitude and latitude); a = which side its name sits (r, l, t, b) */
const mk=(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" ${Array.isArray(c)?`data-p="${ll(...c)}"`:`data-c="${c}"`}><i></i>${t?`<em>${t}</em>`:''}</span>`;
const lab=(vb,pt,t,cls='sea')=>`<span class="lb ${cls}" style="${at(vb,pt)}">${t}</span>`;
const placeMk=(ov,vb)=>$$('[data-c],[data-p]',ov).forEach(m=>place(m,vb,m.dataset.c?D.C[m.dataset.c]:m.dataset.p.split(',').map(Number)));
const P=(...a)=>a.map(p=>typeof p==='string'?D.C[p]:ll(...p));
/* a smooth line through places; a gently curved one from a to b */
const route=pts=>'M'+pts[0]+smooth(pts);
/* a route line for a step s: solid ones draw themselves (pathLength 1), dashed ones fade in */
const rt=(p,s,cls='')=>`<path class="route ${cls}"${s!=null?` data-s="${s}"`:''}${/dash/.test(cls)?'':' pathLength="1"'} d="${route(p)}"/>`;
const curve=(a,b,bend=.18)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return `M${a}Q${f1(mx-dy*bend)},${f1(my+dx*bend)} ${b}`};
/* show the routes of a step: the newest draw themselves, older ones stay faint */
function routes(fig,on,fresh){
  $$('.route[data-s]',fig).forEach(p=>{
    const s=p.dataset.s.split(' ').map(Number),show=s.some(n=>on.includes(n)),isNew=s.some(n=>fresh.includes(n));
    const dash=p.classList.contains('dash')?' dash':'',alt=p.classList.contains('alt')?' alt':'';
    if(!show){p.setAttribute('class','route'+dash+alt);return}
    if(isNew&&!RM){p.setAttribute('class','route'+dash+alt);p.getBoundingClientRect();requestAnimationFrame(()=>p.setAttribute('class','route on'+dash+alt))}
    else p.setAttribute('class','route '+(isNew?'on':'done')+dash+alt);
  });
}
/* the markers of a step: shown if listed, popped if new */
function marks(ov,show,prev=[]){
  $$('.mk[data-c],.mk[data-p]',ov).forEach(m=>{const k=m.dataset.k||m.dataset.c;if(!k||m.classList.contains('keep'))return;m.classList.toggle('gone',!show.includes(k));m.classList.toggle('new',show.includes(k)&&!prev.includes(k))});
}
function meter(el,frac,text){el.style.setProperty('--w',f1(frac*100)+'%');$('em',el).textContent=text}

/* ---------- slide 1: gold, God and glory ---------- */
{
const fig=$('#m1'),cap=$('#cap1'),vb=D.v.world,ov=$('.ov',fig);
const [tx]=ll(-46.6,0);
buildMap(fig,vb,'',`<path class="tline" id="tl1" d="M${tx},${vb[1]-20}V${vb[1]+vb[3]+20}" style="opacity:0"/>`);
const M=[
 ['elmina','Gold','l','gold'],['calicut','Pepper','b','gold'],['ternate','Cloves','b','gold'],['potosi','Silver','l','gold'],['zacatecas','Silver','l','gold'],['recife','Sugar','b','gold'],
 ['tenochtitlan','Friars, 1524','b','god'],['goa','Xavier, 1542','l','god'],[[130.55,31.6],'Japan, 1549','l','god'],['bahia','Jesuits, 1549','b','god'],
 ['lisbon','Lisbon','l','glory'],['seville','Seville','r','glory']];
ov.innerHTML=lab(vb,ll(-38,25),'Atlantic<br>Ocean','sea opt')+lab(vb,ll(-145,8),'Pacific Ocean','sea opt')+lab(vb,ll(78,-20),'Indian<br>Ocean','sea opt')+
 M.map(([c,t,a,k])=>mk(c,t,a,'c-'+k).replace('<span class="mk',`<span data-k="${k}" class="mk`)).join('')+
 `<span class="lb tag gl off" style="${at(vb,ll(-96,-30))};--c:var(--spa)">Spain’s side</span><span class="lb tag gl off" style="${at(vb,ll(2,-30))};--c:var(--por)">Portugal’s side</span>`;
placeMk(ov,vb);
const N={
 all:{h:'Gold, God and Glory',p:'Three motives drove the voyages, often in the same person: wealth, the spread of Christianity, and the glory of the crown. Pick one to see it on the map.'},
 gold:{who:'Gold',h:'Spices, gold and silver',p:'Pepper from India, cloves from the Spice Islands and gold from West Africa first; then silver from Potosí and Mexico, and sugar from Brazil. These were the riches Europeans crossed oceans for.'},
 god:{who:'God',h:'Spreading Christianity',p:'Missionaries followed the explorers. Twelve Franciscan friars reached Mexico in 1524; the Jesuit Francis Xavier landed at Goa in 1542 and in Japan in 1549, the year the first Jesuits reached Brazil.'},
 glory:{who:'Glory',h:'Lands for the crown',p:'In 1494 Spain and Portugal divided the newly found lands along a line through the Atlantic (dashed). Glory meant new realms for the crown, and fame and titles for the captains who won them.'}};
function show(v){
  $$('.mk',ov).forEach(m=>m.classList.toggle('gone',v!=='all'&&m.dataset.k!==v));
  fig.classList.toggle('nolab',v==='all');
  $('#tl1').style.opacity=v==='glory'||v==='all'?1:0;
  $$('.gl',ov).forEach(e=>{e.classList.toggle('off',v!=='glory');e.classList.toggle('on',v==='glory')});
  say(cap,N[v]);
}
opts($('#mot1'),show);show('all');
}

/* ---------- slide 2: the pepper's journey ---------- */
{
const fig=$('#m2'),cap=$('#cap2'),vb=D.v.old,ov=$('.ov',fig);
const LEG=[
 P('calicut'),
 P('calicut',[70,12.5],[58,13.5],[48,12.3],'aden'),
 P('aden',[43.4,12.7],[41,15.5],[38.5,20],[36,24.5],[34,27.3],[32.6,29.9]),
 P([32.6,29.9],'cairo',[30.9,30.6],'alexandria'),
 P('alexandria',[26,33.4],[20.5,35.6],[18.4,39.6],[15.5,42.4],[13.3,44.6],'venice'),
 P('venice',[10,47.5],[6,49.5],[2.5,51])];
const OTHER=[
 ['Silk Road',P('beijing','xian',[95,40],'kashgar','samarkand','tabriz','constantinople')],
 ['Persian Gulf route',P('calicut',[66,20],'hormuz','basra','baghdad','aleppo','beirut')],
 ['Cloves and nutmeg',P('ternate',[121,-2],[110,-3],'malacca',[95,5],[85,6],'calicut')]];
buildMap(fig,vb,'',OTHER.map(([,p],i)=>`<path class="route dash alt" style="--c:var(--mute);opacity:.8;stroke-dashoffset:0" d="${route(p)}"/>`).join('')+
 LEG.slice(1).map((p,i)=>rt(p,i+1)).join(''));
ov.innerHTML=lab(vb,ll(64,4),'Arabian<br>Sea','sea opt')+lab(vb,ll(86,-6),'Indian Ocean','sea')+lab(vb,ll(18,36.5),'Mediterranean','sea opt')+
 `<span class="lb reg opt" style="${at(vb,ll(78,38.6))}">Silk Road</span><span class="lb reg opt" style="${at(vb,ll(55,34))}">Persian Gulf route</span><span class="lb reg opt" style="${at(vb,ll(108,-9.5))}">cloves and nutmeg</span>`+
 mk('calicut','Calicut','r')+mk('aden','Aden','b')+mk('cairo','Cairo','r')+mk('alexandria','Alexandria','l')+mk('venice','Venice','t')+mk('ternate','Spice Islands','l')+mk('malacca','Malacca','l','opt')+mk('constantinople','Constantinople','t','opt')+
 `<span class="cargo" id="cargo2"><i><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 17q-2-7 3-10l-2-3h10l-2 3q5 3 3 10z" fill="#c99419" stroke="#5a3f12" stroke-width="1.3"/><path d="M7 4h6" stroke="#5a3f12" stroke-width="1.5"/></svg></i></span>`;
placeMk(ov,vb);
const S=[
 {lab:'India',h:'Pepper on the Malabar coast',p:'Pepper grows on the Malabar coast of south-west India. In ports like Calicut, Indian merchants sell it to Arab and Gujarati traders. Here it is cheap.',m:.08,t:'cheap'},
 {lab:'Aden',h:'Across the Arabian Sea',p:'Arab ships ride the monsoon winds across the Arabian Sea to Aden, at the mouth of the Red Sea. Every trader adds his profit.',m:.22,t:'dearer'},
 {lab:'Red Sea',h:'Up the Red Sea',p:'Up the Red Sea towards Egypt, paying tolls and customs at the ports on the way.',m:.36,t:'dearer'},
 {lab:'Egypt',h:'Cairo and Alexandria',p:'By camel across the desert to Cairo, then down the Nile to Alexandria. The Mamluk sultans of Egypt take a large share in customs duties.',m:.55,t:'dearer still'},
 {lab:'Venice',h:'Venetian galleys',p:'At Alexandria, Venetian merchants buy the pepper and ship it home in their galleys. Venice grows rich as the West’s gateway to the East.',m:.75,t:'dear'},
 {lab:'Europe',h:'Sold across Europe',p:'From Venice the pepper is sold all over Europe, now many times dearer than in India. Portugal’s dream: sail round Africa, buy at Calicut, and keep the difference.',m:1,t:'very dear'}];
const cargo=$('#cargo2'),pr=$('#price2');
track($('#track2'),S,i=>{
  routes(fig,S.map((_,j)=>j).filter(j=>j>=1&&j<=i),[i]);
  const pts=LEG[i],end=pts[pts.length-1];place(cargo,vb,end);
  meter(pr,S[i].m,S[i].t);
  say(cap,{who:`Step ${i+1} of ${S.length}`,h:S[i].h,p:S[i].p});
},$('#play2'));
}

/* ---------- slide 3: the navigator's table ---------- */
{
const fig=$('#desk'),cap=$('#cap3'),W=1000,H=900;
const grain=Array.from({length:14},(_,i)=>`<path d="M0,${40+i*64}C300,${30+i*64} 600,${56+i*64} 1000,${36+i*64}" stroke="#6e4625" stroke-width="2" fill="none" opacity=".35"/>`).join('');
/* al-Idrisi's round map, south at the top: a sketch, not a copy */
const idrisi=`<g data-k="i0" class="item" data-s="0"><circle cx="250" cy="250" r="160" fill="#f6ecd2" stroke="${INK}" stroke-width="3"/><circle cx="250" cy="250" r="146" fill="#7fb0c6"/>
 <path d="M140,190Q200,120 300,140Q370,170 360,230Q330,250 280,232Q220,214 190,250Q150,250 140,190Z" fill="#e6cf8e"/>
 <path d="M120,270Q160,250 220,275Q280,300 340,290Q380,300 372,340Q300,380 220,370Q150,350 120,300Z" fill="#d9c07a"/>
 <path d="M255,240Q262,262 250,286" stroke="#7fb0c6" stroke-width="10" fill="none"/>
 <path d="M150,200l10,-6M300,330l12,4" stroke="#9a7a3a" stroke-width="3"/>
 <text x="250" y="112" text-anchor="middle" font-size="16" fill="${INK}" style="font-family:var(--text)">S</text><text x="250" y="400" text-anchor="middle" font-size="16" fill="${INK}" style="font-family:var(--text)">N</text></g>`;
const compass=`<g data-k="i1" class="item" data-s="1"><circle cx="760" cy="190" r="92" fill="#8a5a32" stroke="${INK}" stroke-width="3"/><circle cx="760" cy="190" r="76" fill="#f6ecd2" stroke="#c9a24a" stroke-width="4"/>
 <path d="M760,124L772,190 760,256 748,190Z" fill="#b3261e"/><path d="M760,190L772,190 760,256 748,190Z" fill="#33302a"/><path d="M694,190H826M760,124V256" stroke="${INK}" stroke-width="1.5" opacity=".5"/><circle cx="760" cy="190" r="6" fill="#c9a24a"/>
 <text x="760" y="146" text-anchor="middle" font-size="15" fill="${INK}" style="font-family:var(--text)">N</text></g>`;
const book=(x,y,w,h,c,lines)=>`<path d="M${x},${y}h${w/2}v${h}h-${w/2}z" fill="#fbf5e4" stroke="${INK}" stroke-width="2.5"/><path d="M${x+w/2},${y}h${w/2}v${h}h-${w/2}z" fill="#f6efd9" stroke="${INK}" stroke-width="2.5"/><path d="M${x-8},${y+h+6}h${w+16}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>${lines}`;
const textLines=(x,y,w,n,g=16)=>Array.from({length:n},(_,i)=>`<path d="M${x},${y+i*g}h${w-((i*37)%40)}" stroke="#7a6550" stroke-width="3"/>`).join('');
const polo=`<g data-k="i2" class="item" data-s="2">${book(470,330,280,190,'#7a2a2a',textLines(488,356,110,9)+textLines(632,356,104,6)+`<path d="M640,460q20,-34 46,-10q22,-22 40,6v20h-86z" fill="#c9a24a" opacity=".8"/><circle cx="684" cy="438" r="9" fill="#b3261e"/>`)}</g>`;
const ledger=`<g data-k="i3" class="item" data-s="3">${book(70,500,300,200,'#2f5d78',Array.from({length:8},(_,i)=>`<path d="M88,${528+i*20}h100M200,${528+i*20}h24" stroke="#7a6550" stroke-width="3"/><path d="M234,${528+i*20}h56M300,${528+i*20}h50" stroke="#7a6550" stroke-width="3"/>`).join(''))}
 ${[[330,742],[352,754],[314,758],[340,770]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="7" fill="#e2b648" stroke="#8a6a24" stroke-width="2"/>`).join('')}</g>`;
/* Ptolemy's world: the Indian Ocean closed in by land to the south */
const ptolemy=`<g data-k="i4" class="item" data-s="4"><path d="M430,600h340v230h-340z" fill="#f4e8c8" stroke="${INK}" stroke-width="3"/><path d="M446,616h308v198h-308z" fill="#9cc0d0" stroke="#7a6550" stroke-width="1.5"/>
 <path d="M446,640Q520,630 600,650Q680,640 754,660V720Q700,700 660,712Q640,740 600,736Q570,700 540,720Q500,760 446,740Z" fill="#e6cf8e"/>
 <path d="M446,790Q560,770 640,790Q700,800 754,780V814H446Z" fill="#e6cf8e"/><path d="M600,736Q620,760 640,790" stroke="#e6cf8e" stroke-width="14" fill="none"/>
 ${Array.from({length:7},(_,i)=>`<path d="M${470+i*44},616v198" stroke="#7a6550" stroke-width=".8" opacity=".6"/>`).join('')}${Array.from({length:4},(_,i)=>`<path d="M446,${650+i*44}h308" stroke="#7a6550" stroke-width=".8" opacity=".6"/>`).join('')}</g>`;
const globe=`<g data-k="i5" class="item" data-s="5"><path d="M818,788l-36,52h120l-36,-52z" fill="#8a5a32" stroke="${INK}" stroke-width="2.5"/><path d="M842,520v268" stroke="#8a5a32" stroke-width="8"/>
 <circle cx="842" cy="650" r="112" fill="#9cc0d0" stroke="${INK}" stroke-width="3"/><path d="M752,600Q790,560 830,590Q850,620 820,650Q790,640 760,660Z" fill="#e6cf8e"/><path d="M880,580Q930,600 940,660Q920,700 890,690Q870,650 880,580Z" fill="#e6cf8e"/>
 <path d="M842,538a50,112 0 0 1 0,224a50,112 0 0 1 0,-224M730,650h224" fill="none" stroke="#7a6550" stroke-width="1.5" opacity=".7"/><path d="M842,524a126,126 0 0 1 0,252" fill="none" stroke="#c9a24a" stroke-width="7"/></g>`;
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="url(#woodG)"/>${grain}`+idrisi+compass+polo+ledger+ptolemy+globe;
const IT=[
 {x:250,y:250,yr:'1154',lab:'1154',h:'Al-Idrisi’s world map',p:'Made at Palermo in 1154 for Roger II, the Norman king of Sicily. Like many Arab maps it puts south at the top. It gathered Greek learning and the reports of Arab travellers and merchants. This drawing is only a sketch of it.',t:[372,108],nm:'Al-Idrisi’s map'},
 {x:760,y:190,tx:668,ty:118,yr:'1200s',lab:'1200s',h:'The compass',p:'A magnetised needle that turns to the north. The Chinese used it first; European sailors had it by the 13th century, so they could hold a course even when clouds hid the sun and the stars.',t:[760,80],nm:'Compass'},
 {x:610,y:425,yr:'About 1300',lab:'c. 1300',h:'Travellers’ tales',p:'Marco Polo of Venice spent about twenty years in Asia and came home in 1295. The book of his travels told of the riches of China and the Indies. Columbus owned a copy and wrote notes in its margins.',t:[610,312],nm:'Marco Polo’s book'},
 {x:220,y:600,yr:'About 1340',lab:'c. 1340',h:'A merchant’s handbook',p:'Francesco Pegolotti, an agent of a Florentine bank, wrote down the weights, coins, goods and routes of trade as far as China. It shows how far the knowledge of Italian merchants reached.',t:[220,484],nm:'Merchant’s handbook'},
 {x:600,y:715,yr:'About 1406',lab:'c. 1406',h:'Ptolemy’s Geography',p:'Written by the Greek scholar Ptolemy in the 2nd century AD, translated into Latin in Florence about 1406 and printed with maps from 1477. It taught Europe to map the world with latitude and longitude. But it closed the Indian Ocean in with land, and made the world too small.',t:[600,584],nm:'Ptolemy’s Geography'},
 {x:842,y:650,yr:'1492',lab:'1492',h:'Behaim’s globe',p:'Made in Nuremberg in 1492, the oldest globe that survives. The Earth is round, with open ocean between Europe and Asia, and no America, for no one in Europe knew of it yet.',t:[842,504],nm:'Globe'}];
$('.ov',fig).innerHTML=IT.map((t,i)=>`<span class="lbx sm itl" data-s="${i}" style="${at([0,0,W,H],t.t)};color:#fff4dc;text-shadow:0 1px 3px #000c">${t.nm}</span>`).join('');
const tp=taps(fig,IT.map((t,i)=>({...t,lab:null,n:i+1,x:t.tx||t.x+(t.x>700?78:t.x<300?110:100),y:t.ty||t.y-70})),[0,0,W,H],(p,i)=>{focus(fig,'i'+i);say(cap,{yr:p.yr,h:p.h,p:p.p})});
let cur=0;
track($('#track3'),IT.map(t=>({lab:t.lab,h:t.h})),i=>{
  cur=i;$$('.item,.itl',fig).forEach(e=>e.classList.toggle('on',+e.dataset.s<=i));
  tp.btns.forEach((b,j)=>{b.hidden=j>i});tp.clear();focus(fig,'i'+i);
  say(cap,{yr:IT[i].yr,h:IT[i].h,p:IT[i].p});
},$('#play3'));
}

/* ---------- slide 4: Prince Henry's coast ---------- */
{
const fig=$('#m4'),cap=$('#cap4'),vb=D.v.henry,ov=$('.ov',fig);
const R=[
 P('lisbon',[-9.6,37],'ceuta'),
 P('lisbon',[-12.5,35.5],'madeira'),
 P('lisbon',[-17,39],'azores'),
 P('lisbon',[-10.2,35],[-11.5,31],[-13.5,28],'bojador'),
 P('bojador',[-16.5,23.5],[-17.3,20],[-17.8,16.5],'capeverde'),
 P('capeverde',[-20.5,15],'cvislands'),
 P('capeverde',[-17.5,12],[-15.5,10],'sierraleone')];
const GOLD=[P('timbuktu','taghaza','sijilmasa','fez','ceuta'),P('gao',[2.5,20.5],[4,24])];
buildMap(fig,vb,'',GOLD.map(p=>`<path class="route dash alt" style="--c:#b07a1e;opacity:.95;stroke-dashoffset:0" d="${route(p)}"/>`).join('')+R.map((p,i)=>rt(p,i)).join(''));
ov.innerHTML=lab(vb,ll(-24,33),'Atlantic Ocean','sea')+`<span class="lb reg" style="${at(vb,ll(-7,22))}">Sahara</span><span class="lb tag" style="${at(vb,ll(-1.8,27.5))};--c:#9a6612">gold caravans</span>`+
 mk('lisbon','Lisbon','r','cap keep')+mk('sagres','Sagres','b','keep opt')+mk('ceuta','Ceuta','r')+mk('madeira','Madeira','r')+mk('azores','Azores','b')+mk('canaries','Canaries','l','keep opt')+mk('bojador','Cape Bojador','l')+mk('capeverde','Cape Verde','r')+mk('cvislands','Cape Verde Islands','b')+mk('sierraleone','Sierra Leone','r')+
 mk('timbuktu','Timbuktu','b','keep')+mk('sijilmasa','Sijilmasa','r','keep opt');
placeMk(ov,vb);
const S=[
 {lab:'1415',show:['ceuta'],h:'Ceuta',p:'On 21 August 1415 Portugal captures Ceuta, a Moroccan port across the strait from Gibraltar. Prince Henry, aged 21, fights there. Ceuta stood at the end of the caravan routes that brought gold across the Sahara.'},
 {lab:'1419',show:['ceuta','madeira'],h:'Madeira',p:'Henry’s captains reach Porto Santo and Madeira, and settlers follow from about 1420. No one lives on the islands; soon they grow wheat, and then sugar.'},
 {lab:'1427',show:['ceuta','madeira','azores'],h:'The Azores',p:'Ships sailing far out into the Atlantic find the Azores, about 1,400 km west of Portugal. Settlement begins in the 1430s.'},
 {lab:'1434',show:['ceuta','madeira','azores','bojador'],h:'Past Cape Bojador',p:'Gil Eanes sails past Cape Bojador, which sailors feared as the edge of the known world, and comes safely back. The way south is open.'},
 {lab:'1444',show:['ceuta','madeira','azores','bojador','capeverde'],h:'Cape Verde',p:'Dinis Dias reaches Cape Verde, the westernmost point of Africa, where the desert gives way to green land. From the 1440s Portuguese ships bring back African captives: the start of Portugal’s slave trade.'},
 {lab:'1456',show:['ceuta','madeira','azores','bojador','capeverde','cvislands'],h:'The Cape Verde Islands',p:'Between about 1456 and 1460 ships find the Cape Verde Islands, some 600 km out to sea. Portugal begins to settle them in 1462.'},
 {lab:'1460',show:['ceuta','madeira','azores','bojador','capeverde','cvislands','sierraleone'],h:'Henry dies',p:'Henry dies at Sagres in November 1460. By then his ships have reached about as far as Sierra Leone, and Portugal’s trade in gold, ivory and slaves with West Africa has begun.'}];
track($('#track4'),S,i=>{
  routes(fig,S.map((_,j)=>j).filter(j=>j<=i),[i]);
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play4'));
}

/* ---------- slide 5: the caravel ---------- */
{
const fig=$('#ship'),cap=$('#cap5'),W=1000,H=860;
const lateen=(mx,top,bot,len,c='#f6ecd2')=>{const x1=mx-len*.62,y1=bot+18,x2=mx+len*.38,y2=top;return `<path d="M${x1},${y1}L${x2},${y2}" stroke="#5e3b20" stroke-width="6" stroke-linecap="round"/><path d="M${x1+8},${y1-6}L${x2-6},${y2+8}L${mx+10},${bot}Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${(x1+mx)/2},${bot-((bot-top)*.15)}L${mx+6},${bot-4}" stroke="#d8c8a0" stroke-width="2"/>`};
const square=(mx,top,h,w)=>`<path d="M${mx-w/2-10},${top}h${w+20}M${mx-w/2-6},${top+h}h${w+12}" stroke="#5e3b20" stroke-width="6" stroke-linecap="round"/><path d="M${mx-w/2},${top+4}Q${mx},${top+20} ${mx+w/2},${top+4}L${mx+w/2+6},${top+h-4}Q${mx},${top+h+18} ${mx-w/2-6},${top+h-4}Z" fill="#f6ecd2" stroke="${INK}" stroke-width="2"/><path d="M${mx-8},${top+30}h16v${h-60}h-16z" fill="#b3261e" opacity=".85"/><path d="M${mx-28},${top+h/2}h56" stroke="#b3261e" stroke-width="16" opacity=".85"/>`;
const waves=Array.from({length:6},(_,i)=>`<path d="M0,${672+i*34}${Array.from({length:12},(_,j)=>`q42,${i%2?-12:12} 84,0`).join('')}" stroke="#d8e8ee" stroke-width="2.4" fill="none" opacity="${.5-i*.06}"/>`).join('');
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="url(#skyG)"/><rect y="640" width="${W}" height="${H-640}" fill="url(#waveG)"/>${waves}
 <g class="swell">
  <g data-k="sails">
   <path d="M330,600V238M520,600V160M690,600V250" stroke="#5e3b20" stroke-width="9"/>
   <g class="rig lat">${lateen(330,250,520,330)}${lateen(520,170,530,420)}</g>
   <g class="rig sq">${square(330,270,190,170)}${square(520,190,250,230)}</g>
   ${lateen(690,262,540,250,'#efe3c6')}
   <path d="M520,160l26,8-26,8z" fill="#b3261e"/>
  </g>
  <g data-k="hull" stroke="${INK}" stroke-width="3" stroke-linejoin="round">
   <path d="M150,560L190,560 280,586H760L812,536 850,540Q850,606 800,650Q690,700 470,698Q290,694 210,640Q170,610 150,560Z" fill="url(#woodG)"/>
   <path d="M196,604Q300,646 470,650Q680,652 820,600" fill="none" stroke="#3a2412" stroke-width="2.5"/>
   <path d="M760,586L790,520H870L850,540" fill="#8a5a32"/>
   <path d="M230,630Q330,672 470,676Q660,678 790,628" fill="none" stroke="#c9a24a" stroke-width="3"/>
  </g>
  <g data-k="guns">${[300,400,600].map(x=>`<circle cx="${x}" cy="618" r="11" fill="#1e1a16" stroke="#c9a24a" stroke-width="3"/><path d="M${x},618l-30,8" stroke="#333" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>
  <g data-k="rudder"><path d="M846,560L872,560 884,676 858,690Z" fill="#6b4527" stroke="${INK}" stroke-width="3"/><path d="M860,546l40,-18" stroke="#5e3b20" stroke-width="6" stroke-linecap="round"/></g>
 </g>
 <g data-k="compass"><circle cx="130" cy="140" r="86" fill="#fbf5e4" stroke="${INK}" stroke-width="3"/><circle cx="130" cy="140" r="70" fill="none" stroke="#c9a24a" stroke-width="4"/>
  <path d="M130,82L142,140 130,198 118,140Z" fill="#b3261e"/><path d="M130,140L142,140 130,198 118,140Z" fill="#33302a"/><path d="M72,140h116M130,82v116M89,99l82,82M171,99l-82,82" stroke="${INK}" stroke-width="1.2" opacity=".45"/></g>
 <g data-k="astro"><circle cx="870" cy="140" r="86" fill="#fbf5e4" stroke="${INK}" stroke-width="3"/>
  <circle cx="870" cy="150" r="56" fill="none" stroke="#a0782a" stroke-width="12"/><path d="M870,94v-14" stroke="#a0782a" stroke-width="8"/><circle cx="870" cy="74" r="8" fill="none" stroke="#a0782a" stroke-width="4"/>
  <path d="M822,182L918,118" stroke="#5e3b20" stroke-width="6"/><circle cx="870" cy="150" r="6" fill="#5e3b20"/><circle cx="964" cy="64" r="16" fill="#f0b43a"/><path d="M918,118L952,76" stroke="#f0b43a" stroke-width="2" stroke-dasharray="4 4"/></g>`;
$('.ov',fig).innerHTML=`<span class="lbx sm" style="${at([0,0,W,H],[130,248])}">Compass</span><span class="lbx sm" style="${at([0,0,W,H],[870,248])}">Astrolabe</span>`;
const SAIL={lateen:{h:'Lateen sails',p:'Triangular sails on long, slanting yards, taken from the ships of the Mediterranean and the Arab world. A caravel with lateen sails could sail much closer to the wind than a square-rigged ship, zigzagging against it. That mattered on the way home from Africa, against the steady northerly winds.'},
 square:{h:'Square sails',p:'Square sails drive a ship well when the wind is behind it, and are easier to handle in big ocean seas. Later caravels mixed the two: on Columbus’s first voyage the Niña was re-rigged with square sails in the Canaries for the crossing.'}};
const PT=[
 {k:'sails',x:460,y:300,h:'The sails',p:SAIL.lateen.p},
 {k:'hull',x:470,y:560,h:'A small, strong hull',p:'Caravels were small, often only 20 metres or so long, with a shallow draught for exploring coasts and river mouths, yet built to ride out Atlantic storms.'},
 {k:'rudder',x:900,y:600,h:'The sternpost rudder',p:'A rudder hung on the sternpost steered a ship far better than the old steering oar over the side. Europe had it from about 1200; China had it long before.'},
 {k:'compass',x:200,y:76,h:'The compass',p:'The compass gave the ship’s heading. From the heading, the speed and the time sailed, a navigator reckoned how far the ship had come: “dead reckoning”.'},
 {k:'astro',x:800,y:66,h:'The mariner’s astrolabe',p:'It measured how high the sun or the Pole Star stood above the horizon. From that a navigator worked out the latitude: how far north or south of the equator the ship was. Portuguese sailors were using it at sea by the 1480s.'},
 {k:'guns',x:400,y:660,h:'Guns',p:'Cannon on deck, and from about 1500 through ports in the hull. A ship that could sink an enemy from a distance did not need to board it: this won the Portuguese the sea battle off Diu in 1509 (slide 11).'}];
const tp=taps(fig,PT,[0,0,W,H],p=>{focus(fig,p.k);say(cap,{h:p.h,p:p.k==='sails'?SAIL[rig].p:p.p})});
let rig='lateen';
opts($('#sail5'),v=>{rig=v;fig.classList.toggle('square',v==='square');tp.clear();focus(fig,'sails');say(cap,SAIL[v])});
say(cap,{h:'The caravel',p:'Tap the numbers to explore the ship and the instruments that guided it, and switch its sails between the two kinds.'});
if(RM)$('.swell',fig).style.animation='none';
}

/* ---------- slide 6: the Ottoman lands ---------- */
{
const fig=$('#m6'),cap=$('#cap6'),vb=D.v.med,ov=$('.ov',fig);
const ROUTES=[P('tabriz','trebizond','constantinople'),P('caffa','constantinople'),P('constantinople',[24,37],[20,36],[16,40],'venice'),P('alexandria',[18,34.5],[12.5,38],[9.5,41.5],'genoa'),P('beirut',[28,34],[20,35],[16,39.5],'venice'),P('aden',[42,15],[38.5,21],[34.5,27],'cairo','alexandria')];
buildMap(fig,vb,rg('ott1451','var(--ott)')+rg('ott1520','var(--ott)','gone'),ROUTES.map(p=>`<path class="route dash alt" style="--c:var(--hot);opacity:.7;stroke-dashoffset:0" d="${route(p)}"/>`).join(''));
ov.innerHTML=lab(vb,ll(18,35),'Mediterranean Sea','sea')+lab(vb,ll(34,42.6),'Black Sea','sea')+lab(vb,ll(-7,44.5),'Atlantic','sea opt')+
 `<span class="lb tag opt" id="ottL6" style="${at(vb,ll(38,37.3))};--c:var(--ott)">Ottoman lands</span>`+
 mk('constantinople','Constantinople','b','cap')+mk('venice','Venice','t','optl')+mk('genoa','Genoa','l','optl')+mk('caffa','Caffa','r','optl')+mk('alexandria','Alexandria','b')+mk('lisbon','Lisbon','r','optl')+mk('beirut','Beirut','r','opt')+mk('tabriz','Tabriz','r','opt');
placeMk(ov,vb);
const PT=[
 {c:'constantinople',o:[-24,-22],h:'Constantinople, 1453',p:'Sultan Mehmed II took the city on 29 May 1453 and made it his capital, Istanbul. Ships still passed the straits to the Black Sea, but now on the sultan’s terms.'},
 {c:'venice',o:[26,18],h:'Venice',p:'Venice signed a treaty with the sultan in 1454 and went on trading, though the two fought long wars later. Its merchants still bought spices at Alexandria and Beirut. Venice had most to lose if a sea route round Africa were found.'},
 {c:'genoa',o:[-24,-22],h:'Genoa',p:'Genoa’s trading colonies on the Black Sea were cut off. Many Genoese sailors and bankers turned west, to Spain and Portugal. Columbus was born in Genoa.'},
 {c:'caffa',h:'Caffa',p:'Genoa’s great port in the Crimea, where goods from the Silk Road reached the Black Sea. The Ottomans took it in 1475.'},
 {c:'alexandria',h:'Alexandria',p:'Spices from India still came up the Red Sea to Egypt under the Mamluk sultans, until the Ottomans conquered Egypt in 1517. After that, every route from the East to the Mediterranean ran through Ottoman lands.'},
 {c:'lisbon',h:'Portugal looks the other way',p:'Portugal was already searching for another way: its ships had been feeling their way down the coast of Africa since the 1420s (slide 4).'}];
const tp=taps(fig,PT.map(p=>{const [x,y]=D.C[p.c];const [ox,oy]=p.o||[24,-22];return {...p,x:x+ox,y:y+oy}}),vb,p=>say(cap,{h:p.h,p:p.p}));
const Y={'1451':{yr:'1451',h:'Ottoman lands in 1451',p:'The Ottomans already held most of the Balkans and western Anatolia, all round Constantinople, which still held out behind its walls.'},
 '1520':{yr:'1520',h:'Ottoman lands in 1520',p:'After 1453 the empire kept growing. Selim I conquered Syria in 1516 and Egypt in 1517, so the ports where the trade routes from the East reached the Mediterranean were now Ottoman too.'}};
opts($('#yr6'),v=>{$('[data-r=ott1451]',fig).classList.toggle('gone',v!=='1451');$('[data-r=ott1520]',fig).classList.toggle('gone',v!=='1520');tp.clear();say(cap,Y[v])});
say(cap,Y['1451']);
}

/* ---------- slide 7: round Africa ---------- */
{
const fig=$('#m7'),cap=$('#cap7'),vb=D.v.africa,ov=$('.ov',fig);
const CAO=P('lisbon',[-12,33],[-18,21],[-18.5,12],[-12,5],[0,2],[8,-1],'congo');
const DIAS=P('lisbon',[-12,33],[-18,21],[-18.5,12],[-12,5],[0,2],[8,-1],[11,-10],[11.5,-20],[13,-29],[15,-37],[22,-38.5],'mossel','kwaaihoek');
const GAMA1=P('lisbon',[-13,32],[-17.5,22],'cvislands');
const GAMA2=P('cvislands',[-22,4],[-28,-12],[-26,-26],[-14,-34],[2,-36],[14,-34],[17.8,-32.6],'capegh',[25,-35.2],[32,-30.5],[37,-22],'mozambique','mombasa','malindi');
const GAMA3=P('malindi',[52,4],[64,9],[71,11],'calicut');
const HOME=P('calicut',[64,13],[52,8],'malindi',[41,-12],[36,-25],[28,-35],'capegh',[10,-26],[-5,-10],[-16,8],[-23,22],[-22,34],'azores','lisbon');
buildMap(fig,vb,'',[CAO,DIAS,GAMA1,GAMA2,GAMA3,HOME].map((p,i)=>rt(p,i,i===5?'dash':'')).join(''));
ov.innerHTML=lab(vb,ll(-25,-5),'Atlantic<br>Ocean','sea')+lab(vb,ll(66,-15),'Indian<br>Ocean','sea')+
 mk('lisbon','Lisbon','l','keep cap')+mk('congo','Congo','r')+mk('mossel','Mossel Bay','r','opt')+mk('capegh','Cape of Good Hope','l')+mk('mozambique','Mozambique','r','opt')+mk('malindi','Malindi','r')+mk('calicut','Calicut','b');
placeMk(ov,vb);
const S=[
 {lab:'1482',show:['congo'],r:[0],h:'Diogo Cão reaches the Congo',p:'Diogo Cão sails beyond the Gulf of Guinea to the mouth of the great Congo river, and sets up a stone pillar with the arms of Portugal.'},
 {lab:'1488',show:['congo','mossel','capegh'],r:[1],h:'Bartolomeu Dias rounds the tip of Africa',p:'Blown south by a storm, Dias turns east and then north, and in February 1488 lands at Mossel Bay, beyond the tip of Africa. His tired crew make him turn back. On the way home he sights the cape he called the Cape of Storms.'},
 {lab:'1497',sm:'Jul',show:['capegh'],r:[2],h:'Vasco da Gama sets out',p:'On 8 July 1497 Vasco da Gama leaves Lisbon with four ships, and sails south past the Canaries to the Cape Verde Islands.'},
 {lab:'1497',sm:'Nov',show:['capegh'],r:[2,3],h:'A wide swing through the South Atlantic',p:'Instead of hugging the coast, he swings far out into the South Atlantic to catch the winds, about three months out of sight of land, and in November rounds the Cape of Good Hope. He sails on up the east coast of Africa, among Arab and Swahili trading cities.'},
 {lab:'1498',sm:'Apr',show:['capegh','mozambique','malindi'],r:[2,3],h:'A pilot at Malindi',p:'At Malindi, on the coast of East Africa, he finds a pilot who knows the monsoon route across the ocean to India.'},
 {lab:'1498',sm:'May',show:['capegh','malindi','calicut'],r:[2,3,4],h:'Calicut',p:'On 20 May 1498 he reaches Calicut, on the Malabar coast. A sea route from Europe to India is open.'},
 {lab:'1499',show:['capegh','malindi','calicut'],r:[2,3,4,5],h:'Home',p:'He is back in Lisbon in 1499 with two of his four ships and about a third of his men: many died of scurvy. The spices he brought home were worth far more than the voyage had cost.'}];
track($('#track7'),S,i=>{
  const prev=i?S[i-1].r:[];routes(fig,S[i].r,S[i].r.filter(r=>!prev.includes(r)||i===0));
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:S[i].sm?`${S[i].sm} ${S[i].lab}`:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play7'));
}

/* ---------- slide 8: Columbus ---------- */
{
const fig=$('#m8'),cap=$('#cap8'),vb=D.v.col,ov=$('.ov',fig);
const LEGS=[
 P('palos',[-10,34],[-14.5,29.5],'canaries'),
 P('canaries',[-30,28.2],[-50,26.6],[-65,25.2],'sansalvador'),
 P('sansalvador',[-75.8,22.8],'cuba',[-74.2,20.4],[-73,19.9],'navidad'),
 P('navidad',[-68,21.5],[-60,28],[-50,34],[-38,37.5],'azores',[-17,38.3],'lisbon','palos')];
const [jx,jy]=ll(-62,27);
buildMap(fig,vb,'',LEGS.map((p,i)=>rt(p,i)).join('')+`<g id="ghost8" style="opacity:0;transition:opacity .6s"><path d="${curve(ll(-17.1,28.1),[jx,jy],-.08)}" class="arrow"/><circle cx="${jx}" cy="${jy}" r="${f1(vb[2]/40)}" style="fill:none;stroke:var(--hot);stroke-width:2.5;stroke-dasharray:5 4;vector-effect:non-scaling-stroke"/></g>`);
ov.innerHTML=lab(vb,ll(-40,20),'Atlantic Ocean','sea')+lab(vb,ll(-62,14),'Caribbean Sea','sea opt')+
 mk('palos','Palos','b','keep cap')+mk('canaries','Canaries','b')+mk('sansalvador','San Salvador','t')+mk('cuba','Cuba','l','optl')+mk('navidad','La Navidad','b')+mk('azores','Azores','t')+mk('lisbon','Lisbon','l')+
 `<span class="offmap" id="japan8" style="${at(vb,ll(-62,31.5))};opacity:0">Japan, as Columbus reckoned</span>`;
placeMk(ov,vb);
const S=[
 {lab:'Aug',sm:'1492',show:['canaries'],h:'Three ships set out',p:'On 3 August 1492 the Santa María, the Pinta and the Niña leave Palos with about 90 men, and stop at the Canary Islands to refit.'},
 {lab:'Oct',sm:'1492',show:['canaries','sansalvador'],h:'Landfall',p:'From the Canaries they sail west with the trade winds behind them. After five weeks, on 12 October, they sight an island in the Bahamas. Columbus names it San Salvador and claims it for Spain.'},
 {lab:'Dec',sm:'1492',show:['sansalvador','cuba','navidad'],h:'Cuba and Española',p:'He sails on to Cuba, which he takes for part of Asia, and to a large island he names Española. Its people, the Taíno, wear gold ornaments. On Christmas Day the Santa María runs aground; from its timbers the crew build a fort, La Navidad, and 39 men stay behind.'},
 {lab:'Mar',sm:'1493',show:['navidad','azores','lisbon'],h:'Home with the news',p:'Sailing home by the Azores, he reaches Palos on 15 March 1493, and is received by Ferdinand and Isabella in Barcelona. He is sure he has found islands off the coast of Asia.'},
 {lab:'Sep',sm:'1493',show:['canaries','navidad'],h:'The second voyage',p:'He sails again with 17 ships and over 1,000 men, to settle Española. La Navidad has been destroyed and its men are dead. Columbus made four voyages in all, and to the end he insisted he had reached Asia.'}];
track($('#track8'),S,i=>{
  const on=i===4?[0,1,2]:S.slice(0,i+1).map((_,j)=>j).slice(0,4);routes(fig,on,i<4?[i]:[0,1,2]);
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:`${S[i].lab} ${S[i].sm}`,h:S[i].h,p:S[i].p});
},$('#play8'));
const b=$('#asia8');
b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
  $('#ghost8',fig).style.opacity=on?1:0;$('#japan8').style.opacity=on?1:0;
  if(on)say(cap,{who:'Columbus’s mistake',h:'Where he expected Japan',p:'Columbus thought the Earth was smaller and Asia wider than they are, and reckoned that Japan lay only a few thousand kilometres west of the Canaries, about here. The real Japan is more than four times as far, beyond America and the whole Pacific. Most scholars of his day thought his figures wrong, and they were right.'});});
}

/* ---------- slide 9: Tordesillas ---------- */
{
const fig=$('#m9'),cap=$('#cap9'),vb=D.v.tord,ov=$('.ov',fig);
const [x94]=ll(-46.6,0),[x93]=ll(-38,0),dx=f1(x93-x94);
buildMap(fig,vb,`<g class="side" style="transition:transform .9s cubic-bezier(.4,1.3,.5,1)"><rect x="${x94-3000}" y="${vb[1]-50}" width="3000" height="${vb[3]+100}" style="fill:var(--spa)"/><rect x="${x94}" y="${vb[1]-50}" width="3000" height="${vb[3]+100}" style="fill:var(--por)"/></g>`,
 `<path class="tline" id="tl9" d="M${x94},${vb[1]-20}V${vb[1]+vb[3]+20}"/>`);
ov.innerHTML=`<span class="lb tag" style="${at(vb,ll(-88,-12))};--c:var(--spa)">Spain</span><span class="lb tag" style="${at(vb,ll(-14,-28))};--c:var(--por)">Portugal</span>`+lab(vb,ll(-28,3),'Atlantic Ocean','sea opt')+
 mk('azores','Azores','b')+mk('cvislands','Cape Verde Islands','b');
placeMk(ov,vb);
const PT=[
 {x:ll(-40,-8)[0],y:ll(-40,-8)[1],h:'Brazil',p:'East of the line of 1494, so Portugal’s. Cabral reached it in 1500 (next slide), and Brazil became Portugal’s great American colony.'},
 {x:ll(-72,18)[0],y:ll(-72,18)[1],h:'The Caribbean and beyond',p:'West of the line: Spain’s. Columbus’s islands first, and later Mexico, Peru and most of South America.'},
 {x:ll(-10,0)[0],y:ll(-10,0)[1],h:'Portugal’s road to India',p:'Portugal’s route round Africa ran through the eastern Atlantic, safely on its own side of the line.'},
 {x:ll(-5,41.52)[0],y:ll(-5,41.52)[1],h:'Tordesillas',p:'The treaty was signed in the small town of Tordesillas, in Castile, on 7 June 1494.'}];
const tp=taps(fig,PT,vb,p=>say(cap,{h:p.h,p:p.p}));
const L={'1493':{yr:'1493',h:'The pope’s line',p:'In 1493 Pope Alexander VI, a Spaniard, gave Spain the lands west of a line 100 leagues west of the Azores and the Cape Verde Islands, and the duty to convert their peoples. Portugal protested that the line came too close to its route round Africa.'},
 '1494':{yr:'1494',h:'The Treaty of Tordesillas',p:'Spain and Portugal agreed to move the line west, to 370 leagues west of the Cape Verde Islands. Six years later Cabral found that the eastern bulge of Brazil lay on Portugal’s side.'}};
function set(v){const t=v==='1493'?`translate(${dx}px,0)`:'none';$('#tl9',fig).style.transform=t;$('.side',fig).style.transform=t;tp.clear();say(cap,L[v])}
opts($('#line9'),set);set('1493');
}

/* ---------- slide 10: a new continent ---------- */
{
const fig=$('#m10'),cap=$('#cap10'),vb=D.v.world,ov=$('.ov',fig);
const CAB=P('lisbon',[-15,27],'cvislands',[-28,0],[-36,-12],'portoseguro');
const CAB2=P('portoseguro',[-25,-28],[0,-38],[20,-37],[35,-30],'mozambique','malindi',[60,7],'calicut');
const VES=P('lisbon',[-15,27],'cvislands',[-30,-3],'recife','bahia','rio',[-48,-27],[-52,-31],'plata');
buildMap(fig,vb,rg('oldW','var(--gold)','gone')+rg('newW','var(--teal)','gone'),rt(CAB,0)+rt(CAB2,0,'dash')+rt(VES,1));
ov.innerHTML=mk('lisbon','Lisbon','r','keep')+mk('portoseguro','Brazil<span class="opt">, 1500</span>','r')+mk('plata','River Plate','l')+mk('calicut','Calicut','r')+
 `<span class="lb tag am off" id="amer10" style="${at(vb,ll(-60,0))};--c:var(--hot)">America</span>`+
 `<span class="lb big off ow" data-w="old" style="${at(vb,ll(95,54))}">Old World</span><span class="lb big off ow" data-w="new" style="${at(vb,ll(-105,52))}">New World</span>`;
placeMk(ov,vb);
const S=[
 {lab:'1500',show:['portoseguro','calicut'],r:[0],h:'Cabral sights Brazil',p:'Pedro Álvares Cabral, sailing for India with 13 ships, swings wide into the Atlantic and on 22 April 1500 sights the coast of Brazil. He claims it for Portugal, sends a ship home with the news, and sails on to India.'},
 {lab:'1501',show:['portoseguro','plata'],r:[0,1],h:'Vespucci follows the coast',p:'Amerigo Vespucci sails along the coast of Brazil for Portugal, perhaps as far south as the River Plate. The coast runs on and on: this is no island off Asia.'},
 {lab:'1503',show:['portoseguro','plata'],r:[0,1],h:'“Mundus Novus”',p:'A letter from Vespucci, printed as Mundus Novus, “the New World”, is read all over Europe. It says these lands are a new continent, unknown to the ancients.'},
 {lab:'1507',show:['portoseguro','plata'],r:[0,1],am:1,h:'America',p:'Martin Waldseemüller, a mapmaker at Saint-Dié in Lorraine, prints a huge world map with the name “America” on the southern continent, in honour of Amerigo Vespucci. Later the name spread to the northern continent too.'}];
track($('#track10'),S,i=>{
  routes(fig,S[i].r,i===0?[0]:i===1?[1]:[]);
  marks(ov,S[i].show,i?S[i-1].show:[]);
  $('#amer10').classList.toggle('off',!S[i].am);$('#amer10').classList.toggle('on',!!S[i].am);
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play10'));
const OW={none:{h:'Old World and New World',p:'Shade the two halves of the world as Europeans came to see them.'},
 old:{h:'The Old World',p:'Africa, Asia and Europe: Afro-Eurasia. Its peoples had traded, fought and exchanged ideas, crops and diseases with each other since ancient times.'},
 new:{h:'The New World',p:'The Americas, and later Australia and Oceania: lands whose peoples had lived apart from Afro-Eurasia for thousands of years, until the voyages joined them.'}};
opts($('#ow10'),v=>{$('[data-r=oldW]',fig).classList.toggle('gone',v!=='old');$('[data-r=newW]',fig).classList.toggle('gone',v!=='new');
  $$('.ow',ov).forEach(e=>{const on=e.dataset.w===v;e.classList.toggle('off',!on);e.classList.toggle('on',on)});say(cap,OW[v])});
}

/* ---------- slide 11: Portugal in Asia ---------- */
{
const fig=$('#m11'),cap=$('#cap11'),vb=D.v.asia,ov=$('.ov',fig);
const R=[P('goa',[66,17],[60,21],'muscat',[57,25.5],'hormuz'),P('goa',[71,18.5],'diu'),P('cochin','goa'),P('cochin',[80,6],[92,6],'malacca',[110,-2],[122,-1],'ternate'),P('malacca',[106,6],[110,14],'tamao'),P('tamao',[118,23],[124,27],'tanegashima')];
buildMap(fig,vb,'',R.map((p,i)=>rt(p,i)).join(''));
ov.innerHTML=lab(vb,ll(60,14),'Arabian Sea','sea opt')+lab(vb,ll(88,14),'Bay of<br>Bengal','sea opt')+lab(vb,ll(80,-6),'Indian Ocean','sea')+lab(vb,ll(116,13),'South China Sea','sea opt')+
 mk('muscat','Muscat','r','fort optl')+mk('hormuz','Hormuz','t','fort')+mk('diu','Diu','l','fort')+mk('goa','Goa','l','fort cap')+mk('cochin','Cochin','l','fort keep opt')+mk('malacca','Malacca','l','fort')+mk('ternate','Spice Islands','b','fort')+mk('tamao','Canton','r')+mk('macau','Macau','b','fort opt')+mk('tanegashima','Japan','l');
placeMk(ov,vb);
const S=[
 {lab:'1507',show:['muscat','hormuz'],r:[0],h:'Muscat and Hormuz',p:'Afonso de Albuquerque attacks the ports of Oman, sacking Muscat, and first seizes Hormuz, the island at the mouth of the Persian Gulf, though he cannot hold it yet.'},
 {lab:'1509',show:['muscat','diu'],r:[1],h:'The Battle of Diu',p:'Off Diu, on 3 February 1509, the Portuguese viceroy Francisco de Almeida destroys the combined fleet of Gujarat, Mamluk Egypt and Calicut. Portuguese gunships now rule the Arabian Sea.'},
 {lab:'1510',show:['muscat','diu','goa'],r:[2],h:'Goa',p:'Albuquerque takes Goa from the sultan of Bijapur. It becomes the capital of Portugal’s empire in Asia for four and a half centuries.'},
 {lab:'1511',show:['muscat','diu','goa','malacca','ternate'],r:[3],h:'Malacca and the Spice Islands',p:'Albuquerque captures Malacca, the port on the strait where the trade of India, China and the Spice Islands met. In 1512 the first Portuguese ships reach the Moluccas, the islands of cloves.'},
 {lab:'1513',show:['muscat','diu','goa','malacca','ternate','tamao','macau'],r:[4],h:'China',p:'Jorge Álvares lands on an island at the mouth of the Pearl River, near Canton: the first European known to reach China by sea. In 1557 the Portuguese settle at Macau.'},
 {lab:'1515',show:['muscat','hormuz','diu','goa','malacca','ternate','tamao','macau'],r:[0],h:'Hormuz for good',p:'Albuquerque takes Hormuz for good. With Goa, Malacca and Hormuz, Portugal holds the gateways of the Indian Ocean trade. Only Aden, at the mouth of the Red Sea, escapes it.'},
 {lab:'1543',show:['muscat','hormuz','diu','goa','malacca','ternate','tamao','macau','tanegashima'],r:[5],h:'Japan',p:'A Chinese junk carrying Portuguese traders is driven to Tanegashima, an island south of Japan. They bring the first European guns the Japanese had seen. Trade, and Jesuit missionaries, soon follow.'}];
track($('#track11'),S,i=>{
  const on=[...new Set(S.slice(0,i+1).flatMap(s=>s.r))];routes(fig,on,S[i].r);
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play11'));
}

/* ---------- slide 12: Mexico, Peru and silver ---------- */
{
const fig=$('#m12'),cap=$('#cap12'),vb=D.v.amer,ov=$('.ov',fig);
const R=[P('veracruz','tlaxcala','tenochtitlan'),P('panama',[-80,4],[-81,-1],'tumbes','cajamarca'),P('cajamarca',[-76.5,-10],'cuzco'),P('potosi',[-67,-19],[-71,-17],'lima',[-79,-6],'panama'),
 P('veracruz',[-90,22.5],'havana'),P('portobelo','cartagena',[-80,17],'havana'),P('havana',[-79,26],[-70,32],[-50,37],'azores',[-15,37],'seville')];
buildMap(fig,vb,rg('aztec','var(--gold)')+rg('inca','var(--gold)'),R.map((p,i)=>rt(p,i,i>=3?'dash':'')).join(''));
ov.innerHTML=lab(vb,ll(-100,5),'Pacific Ocean','sea')+lab(vb,ll(-40,22),'Atlantic Ocean','sea')+
  mk('veracruz','Veracruz','r')+mk('tenochtitlan','Tenochtitlan','b')+mk('tumbes','Tumbes','l','opt')+mk('cajamarca','Cajamarca','l')+mk('cuzco','Cuzco','r')+mk('potosi','Potosí','r')+mk('zacatecas','Zacatecas','l','optl')+mk('havana','Havana','r')+mk('portobelo','Panama','b')+mk('seville','Seville','l','keep');
placeMk(ov,vb);
const S=[
 {lab:'1519',show:['veracruz','tenochtitlan'],r:[0],h:'Cortés lands',p:'Hernando Cortés lands near Veracruz with about 500 men and a few horses, and marches inland. He finds allies among peoples who hate Aztec rule, above all the Tlaxcalans.'},
 {lab:'1521',show:['veracruz','tenochtitlan'],r:[0],h:'Tenochtitlan falls',p:'After a siege of nearly three months, made worse for the defenders by smallpox, Tenochtitlan, the Aztec capital on its lake, falls on 13 August 1521. Mexico City is built on its ruins.'},
 {lab:'1532',show:['tenochtitlan','tumbes','cajamarca','portobelo'],r:[1],h:'Pizarro at Cajamarca',p:'Francisco Pizarro, with fewer than 200 men, meets the Inca emperor Atahualpa at Cajamarca and seizes him. The empire has just come through a civil war between Atahualpa and his brother.'},
 {lab:'1533',show:['tenochtitlan','cajamarca','cuzco'],r:[1,2],h:'Cuzco',p:'Atahualpa fills a room with gold to buy his freedom, but is executed in July 1533. In November the Spaniards enter Cuzco, the Inca capital.'},
 {lab:'1545',show:['tenochtitlan','cuzco','potosi','zacatecas'],r:[3],h:'Silver',p:'Silver is found at Potosí, a mountain high in the Andes, in 1545, and at Zacatecas in Mexico in 1546. Potosí soon becomes one of the biggest cities in the Americas, worked by forced native labour.'},
 {lab:'1560s',show:['potosi','zacatecas','havana','portobelo','seville'],r:[3,4,5,6],h:'The treasure fleets',p:'Every year armed convoys, the treasure fleets, gather silver at Veracruz and at the Isthmus of Panama, meet at Havana and cross the Atlantic to Seville.'}];
track($('#track12'),S,i=>{
  routes(fig,S[i].r,S[i].r.filter(r=>!(i&&S[i-1].r.includes(r))));
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play12'));
}

/* ---------- slide 13: round the world ---------- */
{
const fig=$('#m13'),cap=$('#cap13'),vb=D.v.world,ov=$('.ov',fig);
const L=[
 P('sanlucar',[-16,28],[-20,12],[-30,-2],[-37,-12],'rio'),
 P('rio','plata',[-62,-42],'sanjulian'),
 P('sanjulian',[-68,-52.3],'strait',[-75,-52.6]),
 [...P([-75,-52.6],[-78,-42],[-84,-28],[-100,-14],[-130,-2],[-160,8]),ll(-180,11.5)],
 [ll(180,11.5),...P([165,13],'guam')],
 P('guam',[130,11],'mactan'),
 P('mactan',[120,8],[118,5],'tidore'),
 P('tidore','timor',[100,-22],[60,-38],[20,-37],[0,-20],[-15,5],'cvislands',[-22,30],'sanlucar')];
/* the Pacific crossing is drawn in two pieces, either side of the 180 degree meridian: both belong to step 4 */
const SI=[0,1,2,3,3,4,5,6];
buildMap(fig,vb,'',L.map((p,i)=>rt(p,SI[i])).join(''));
ov.innerHTML=lab(vb,ll(-135,-25),'Pacific Ocean','sea')+lab(vb,ll(-30,12),'Atlantic','sea opt')+lab(vb,ll(78,-25),'Indian Ocean','sea opt')+
 mk('sanlucar','Spain','r','keep cap')+mk('rio','Rio','r')+mk('sanjulian','San Julián','r','opt')+mk('strait','Strait','l')+mk('guam','Guam','t','optl')+mk('mactan','Philippines','l','optl')+mk('tidore','Spice Islands','l');
placeMk(ov,vb);
const S=[
 {lab:'1519',sm:'Sep',show:[],h:'Five ships set out',p:'On 20 September 1519 five ships and about 270 men leave Sanlúcar, at the mouth of the river below Seville, under Ferdinand Magellan.'},
 {lab:'1519',sm:'Dec',show:['rio'],h:'Brazil',p:'They cross to Brazil, reach the bay of Rio de Janeiro in December, and search the coast southwards for a way through to the other ocean.'},
 {lab:'1520',sm:'winter',show:['rio','sanjulian'],h:'Winter in Patagonia',p:'They winter at San Julián in Patagonia. Magellan puts down a mutiny, and one ship is wrecked scouting the coast.'},
 {lab:'1520',sm:'Nov',show:['sanjulian','strait'],h:'The strait',p:'From 21 October to 28 November they thread the strait at the tip of South America. One ship deserts and sails home. Three ships reach the ocean Magellan names the Pacific, the peaceful sea.'},
 {lab:'1521',sm:'Mar',show:['strait','guam'],h:'Across the Pacific',p:'Three months and twenty days across an ocean far bigger than anyone expected. The men eat leather and sawdust; many die of scurvy. On 6 March 1521 they reach Guam.'},
 {lab:'1521',sm:'Apr',show:['guam','mactan'],h:'Magellan is killed',p:'In the Philippines Magellan takes sides in a local quarrel, and on 27 April 1521 he is killed on the island of Mactan, fighting the chief Lapulapu.'},
 {lab:'1521',sm:'Nov',show:['mactan','tidore'],h:'The Spice Islands',p:'Too few men are left for three ships. They burn one, and with two reach the Spice Islands at Tidore, where they load cloves.'},
 {lab:'1522',sm:'Sep',show:['tidore'],h:'Round the world',p:'Juan Sebastián Elcano brings the Victoria home round Africa, avoiding Portuguese ports, and on 6 September 1522 reaches Spain with 18 men: the first voyage round the world. The Trinidad, trying to sail back east across the Pacific, never made it.'}];
track($('#track13'),S,i=>{
  routes(fig,[...Array(i).keys()],i?[i-1]:[]);
  marks(ov,S[i].show,i?S[i-1].show:[]);
  say(cap,{yr:`${S[i].sm} ${S[i].lab}`,h:S[i].h,p:S[i].p});
},$('#play13'));
}

/* ---------- slide 14: trade moves west, prices soar ---------- */
{
const fig=$('#m14'),cap=$('#cap14'),vb=D.v.eu,ov=$('.ov',fig);
buildMap(fig,vb,'',`<path class="arrow a50" d="${curve(ll(31,34.6),D.C.venice,-.2)}"/><path class="arrow a50" d="${curve(ll(31,34.6),D.C.genoa,.1)}"/>`+
 `<path class="arrow a60" style="opacity:0" d="${curve(ll(-12,36.2),D.C.seville,.15)}"/><path class="arrow a60" style="opacity:0" d="${curve(ll(-12,40.5),D.C.lisbon,-.1)}"/>`);
$$('.arrow',fig).forEach(p=>p.setAttribute('marker-end',`url(#${$('svg',fig).dataset.ah})`));
ov.innerHTML=lab(vb,ll(-8,46),'Atlantic','sea')+lab(vb,ll(15,37.5),'Mediterranean','sea')+lab(vb,ll(3,56),'North Sea','sea opt')+
 [['venice','Venice','r','c50'],['genoa','Genoa','l','c50'],['florence','Florence','b','c50'],['lisbon','Lisbon','r','c60'],['seville','Seville','b','c60'],['antwerp','Antwerp','b','c60'],['amsterdam','Amsterdam','r','c60'],['london','London','l','c60']]
  .map(([c,t,a,k])=>mk(c,t,a,'cap '+k)).join('')+
 `<span class="offmap a50" style="${at(vb,ll(22.5,34.6))}">spices from the East</span><span class="offmap a60 opt" style="${at(vb,ll(-5.5,34.2))};opacity:0">silver from America</span><span class="offmap a60 opt" style="${at(vb,ll(-6,42.4))};opacity:0">spices from Asia</span>`;
placeMk(ov,vb);
const C={'1450':{yr:'1450',h:'Trading centres, 1450',p:'Venice and Genoa carried Europe’s trade with the East across the Mediterranean, and Florence’s bankers financed it.'},
 '1600':{yr:'1600',h:'Trading centres, 1600',p:'Trade now ran through the Atlantic ports. Lisbon brought spices from Asia and Seville silver from America; Antwerp was the great market of the 1500s, and after 1585 Amsterdam took its place, with London rising.'}};
function ctr(v){const a=v==='1600';$$('.c50',ov).forEach(m=>m.classList.toggle('gone',a));$$('.c60',ov).forEach(m=>m.classList.toggle('gone',!a));
  $$('.a50',fig).forEach(e=>e.style.opacity=a?0:1);$$('.a60',fig).forEach(e=>e.style.opacity=a?1:0);say(cap,C[v])}
opts($('#ctr14'),ctr);ctr('1450');
const s=$('#silver14'),pp=$('#people14'),m=$('#price14');
function price(){const a=s.getAttribute('aria-pressed')==='true',b=pp.getAttribute('aria-pressed')==='true';
  meter(m,.18+(a?.36:0)+(b?.32:0),a&&b?'soaring':a||b?'rising':'steady');
  say(cap,a&&b?{h:'The Price Revolution',p:'Both together. Over the 1500s food prices in much of Europe rose several times over, and wages did not keep up: the poor grew poorer, while landowners and merchants with goods to sell did well.'}:
   a?{h:'Silver from America',p:'Spain could not keep its silver. It paid for Spain’s wars and imports and spread across Europe: more coins chasing the same goods, so each coin bought less.'}:
   b?{h:'More mouths to feed',p:'Europe’s population grew through the 1500s, faster than its farms could grow food. Food prices rose most of all.'}:
   {h:'Steady prices',p:'Prices stay steady when money and goods grow together. Switch on the causes to see what happened in the 1500s.'})}
[s,pp].forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');price()}));
meter(m,.18,'steady');
}

/* ---------- slide 15: the Columbian Exchange ---------- */
{
const fig=$('#swap'),cap=$('#cap15'),W=1000,H=900;
const ic={
 horse:`<path d="M-44,10q4,-26 26,-30l14,-16q8,-8 16,-2l6,-10 4,12q8,8 6,20l-14,-2q-6,10 -6,26l10,30h-10l-10,-26q-18,6 -34,0l-4,26h-10l2,-28q-10,-6 -6,-0z" fill="#8a5a32"/><path d="M-44,8q-14,8 -12,26" stroke="#5e3b20" stroke-width="5" fill="none"/>`,
 cattle:`<path d="M-46,-6q0,-16 20,-16h40q14,0 18,-12l10,2q2,14 -6,22v20q0,8 -8,8l2,30h-10l-4,-26h-36l-4,26h-10l2,-30q-14,-4 -14,-24z" fill="#4a3a30"/><path d="M28,-34q6,-12 16,-12M36,-32q2,-10 12,-8" stroke="#e9dcc0" stroke-width="4" fill="none"/><circle cx="-14" cy="-4" r="8" fill="#f6ecd2"/>`,
 wheat:`${[-18,0,18].map(x=>`<path d="M${x},44V-18" stroke="#b08a2a" stroke-width="4"/>${[-30,-18,-6,6].map(y=>`<ellipse cx="${x-6}" cy="${y}" rx="5" ry="9" fill="#d9b24a" transform="rotate(-25 ${x-6} ${y})"/><ellipse cx="${x+6}" cy="${y}" rx="5" ry="9" fill="#d9b24a" transform="rotate(25 ${x+6} ${y})"/>`).join('')}`).join('')}`,
 sugar:`${[-16,4,22].map((x,i)=>`<path d="M${x},46V-40" stroke="#6f9a3a" stroke-width="9"/>${[-24,0,24].map(y=>`<path d="M${x-5},${y}h10" stroke="#3f6a22" stroke-width="3"/>`).join('')}<path d="M${x},-40q${i%2?-24:24},-6 ${i%2?-30:30},10" stroke="#6f9a3a" stroke-width="4" fill="none"/>`).join('')}`,
 smallpox:`<circle r="30" fill="#c0504a"/>${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return `<path d="M${f1(Math.cos(a)*30)},${f1(Math.sin(a)*30)}L${f1(Math.cos(a)*44)},${f1(Math.sin(a)*44)}" stroke="#c0504a" stroke-width="5"/><circle cx="${f1(Math.cos(a)*46)}" cy="${f1(Math.sin(a)*46)}" r="6" fill="#c0504a"/>`}).join('')}<circle r="18" fill="#e08a7e"/>`,
 malaria:`<path d="M-30,6q30,-12 60,0" stroke="#33302a" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-26,0l-14,-30M-8,-4l-6,-34M8,-4l6,-34M26,0l14,-30M-20,8l-18,26M0,8v30M20,8l18,26" stroke="#33302a" stroke-width="3"/><path d="M30,4l20,-6" stroke="#33302a" stroke-width="3"/><ellipse cx="-4" cy="-22" rx="22" ry="9" fill="#cfe0ea" opacity=".85"/>`,
 maize:`<path d="M0,48V-8" stroke="#6f9a3a" stroke-width="6"/><path d="M-4,30q-26,-10 -30,-40M4,20q26,-12 28,-44" stroke="#6f9a3a" stroke-width="6" fill="none"/><ellipse cx="0" cy="-22" rx="14" ry="30" fill="#e8b830" stroke="#b08a2a" stroke-width="2"/>${[-40,-28,-16,-4].map(y=>`<path d="M-12,${y}h24" stroke="#b08a2a" stroke-width="1.5"/>`).join('')}`,
 potato:`<ellipse cx="-12" cy="10" rx="26" ry="20" fill="#c49a5a" stroke="#7a5a2a" stroke-width="2.5"/><ellipse cx="18" cy="-8" rx="22" ry="17" fill="#b88d50" stroke="#7a5a2a" stroke-width="2.5"/>${[[-20,4],[-6,16],[14,-12],[24,-2]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="#7a5a2a"/>`).join('')}`,
 tomato:`<circle cy="8" r="32" fill="#d23a2a"/><path d="M-16,-22l16,8 16,-8-6,12 10,4-20,2-6,10-4,-10-18,-4 14,-4z" fill="#3f7a22"/><ellipse cx="-12" cy="-2" rx="8" ry="5" fill="#f08070" opacity=".7"/>`,
 tobacco:`<path d="M0,50V-40" stroke="#6f8a3a" stroke-width="5"/>${[[-1,-26],[1,-6],[-1,14],[1,34]].map(([s,y])=>`<path d="M0,${y}q${s*40},-18 ${s*44},4q${-s*20},14 ${-s*44},-4z" fill="#8aa84a" stroke="#5a7a2a" stroke-width="2"/>`).join('')}`,
 cacao:`<path d="M0,-44q30,10 30,44q0,40 -30,46q-30,-6 -30,-46q0,-34 30,-44z" fill="#a8532a" stroke="#6a3418" stroke-width="2.5"/><path d="M0,-40v84M-14,-30q-6,30 0,66M14,-30q6,30 0,66" stroke="#6a3418" stroke-width="2" fill="none"/>`,
};
const IT=[
 {k:'horse',d:'west',x:120,y:220,nm:'Horses',h:'Horses',p:'There were no horses in the Americas when Columbus came. Spanish horses changed warfare, and later the life of peoples like those of the Great Plains, who became horsemen and hunters.'},
 {k:'cattle',d:'west',x:300,y:220,nm:'Cattle, sheep, pigs',h:'Cattle, sheep and pigs',p:'Herds spread fast over the grasslands of Mexico, Argentina and Brazil, and trampled the fields of the native peoples.'},
 {k:'wheat',d:'west',x:120,y:440,nm:'Wheat',h:'Wheat, rice and grapes',p:'Wheat, rice, barley, and grapes for wine all crossed from the Old World to the New.'},
 {k:'sugar',d:'west',x:300,y:440,nm:'Sugar cane',h:'Sugar cane',p:'Brought from the Atlantic islands to Brazil and the Caribbean, where it was grown on plantations worked by enslaved Africans.'},
 {k:'smallpox',d:'dis',x:120,y:680,nm:'Smallpox',h:'Smallpox and measles',p:'European diseases the Native Americans had never met. Epidemics killed far more people than Spanish swords.'},
 {k:'malaria',d:'dis',x:300,y:680,nm:'Malaria',h:'Malaria and yellow fever',p:'They came from Africa, carried by mosquitoes, with the slave ships, and took hold in the hot lowlands of the Americas.'},
 {k:'maize',d:'east',x:700,y:220,nm:'Maize',h:'Maize',p:'Within two centuries it was grown across Africa, southern Europe and China, and became a staple food for millions.'},
 {k:'potato',d:'east',x:880,y:220,nm:'Potatoes',h:'Potatoes',p:'From the Andes. In northern Europe potatoes fed a growing population cheaply: a field of potatoes fed far more people than a field of grain.'},
 {k:'tomato',d:'east',x:700,y:440,nm:'Tomatoes',h:'Tomatoes and chilli peppers',p:'The tomato sauces of Italy and the chillies of India and Thailand both came from the Americas; the Portuguese carried chillies to Asia.'},
 {k:'tobacco',d:'east',x:880,y:440,nm:'Tobacco',h:'Tobacco',p:'Smoked by Native Americans for centuries, it became a craze in Europe and, from the 1610s, the cash crop of English Virginia.'},
 {k:'cacao',d:'east',x:790,y:670,nm:'Cacao',h:'Cacao, for chocolate',p:'The Aztecs drank it bitter and spiced; Europeans added sugar.'}];
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="#f6ecd2"/><rect x="0" width="400" height="${H}" fill="#efe2c2"/><rect x="600" width="400" height="${H}" fill="#e7ecd4"/>
 <rect x="400" width="200" height="${H}" fill="url(#waveG)"/>${Array.from({length:9},(_,i)=>`<path d="M400,${60+i*100}q25,-12 50,0t50,0 50,0 50,0" stroke="#d8e8ee" stroke-width="2.4" fill="none" opacity=".45"/>`).join('')}
 <g class="flow" data-d="west"><path d="M405,320H612" stroke="#b3261e" stroke-width="10" stroke-linecap="round"/><path d="M604,300l26,20-26,20z" fill="#b3261e"/></g>
 <g class="flow" data-d="east"><path d="M620,560H388" stroke="#0b6a83" stroke-width="10" stroke-linecap="round"/><path d="M396,540l-26,20 26,20z" fill="#0b6a83"/></g>
 <g class="flow" data-d="dis"><path d="M405,700H612" stroke="#7a2a2a" stroke-width="10" stroke-linecap="round" stroke-dasharray="16 12"/><path d="M604,680l26,20-26,20z" fill="#7a2a2a"/></g>`+
 IT.map(t=>`<g class="itm" data-k="${t.k}" data-d="${t.d}"><circle cx="${t.x}" cy="${t.y}" r="72" fill="#fffaf0" stroke="${t.d==='dis'?'#c0504a':'#c9a24a'}" stroke-width="4"/><g transform="translate(${t.x},${t.y-6})" stroke-linejoin="round">${ic[t.k]}</g></g>`).join('');
$('.ov',fig).innerHTML=`<span class="lbx" style="${at([0,0,W,H],[200,70])}">Europe, Africa<br>and Asia</span><span class="lbx" style="${at([0,0,W,H],[800,70])}">The Americas</span>`+
 IT.map(t=>`<span class="lbx sm itm" data-k="${t.k}" data-d="${t.d}" style="${at([0,0,W,H],[t.x,t.y+96])}">${t.nm}</span>`).join('')+
 `<span class="lbx sm dk" style="${at([0,0,W,H],[500,286])}">to the Americas</span><span class="lbx sm dk" style="${at([0,0,W,H],[500,596])}">to the Old World</span>`;
const tp=taps(fig,IT.map(t=>({...t,x:t.x+56,y:t.y-56})),[0,0,W,H],p=>{focus(fig,p.k);say(cap,{who:p.d==='east'?'To the Old World':p.d==='dis'?'A disease':'To the Americas',h:p.h,p:p.p})});
const D15={all:{h:'Across the ocean, both ways',p:'Animals, plants and diseases crossed between the hemispheres after 1492. Tap any of them, or show one direction at a time.'},
 west:{h:'To the Americas',p:'Horses, cattle, sheep and pigs, wheat and sugar cane: the Europeans remade American farming in the image of their own.'},
 east:{h:'To the Old World',p:'Maize, potatoes, tomatoes, chillies, tobacco and cacao. American crops fed and flavoured the rest of the world.'},
 dis:{h:'Diseases',p:'Smallpox, measles and influenza from Europe, malaria and yellow fever from Africa. They killed most of the native peoples of the Americas within a century of contact.'}};
function show(v){$$('.itm',fig).forEach(e=>e.classList.toggle('off',v!=='all'&&e.dataset.d!==v));$$('.flow',fig).forEach(e=>e.classList.toggle('off',v!=='all'&&e.dataset.d!==v));
  tp.clear();focus(fig,null);say(cap,D15[v])}
opts($('#dir15'),v=>show(v));
say(cap,D15.all);
}

/* ---------- slide 16: the newcomers ---------- */
{
const fig=$('#m16'),cap=$('#cap16'),ov=$('.ov',fig);
const PW={eng:['English','var(--eng)'],fra:['French','var(--fra)'],dut:['Dutch','var(--dut)']};
const M={
 na:[['jamestown','Jamestown 1607','r','eng'],['plymouth','Plymouth 1620','b','eng'],['boston','Massachusetts Bay 1630','r','eng'],['barbados','Barbados 1627','b','eng'],['jamaica','Jamaica 1655','b','eng'],['hudsonbay','Hudson Bay','b','eng'],
  ['quebec','Quebec 1608','r','fra'],['montreal','Montreal 1642','l','fra'],['martinique','Martinique','l','fra'],['guadeloupe','Guadeloupe','t','fra'],['stdomingue','Saint-Domingue','t','fra'],
  ['newamsterdam','New Amsterdam 1625','l','dut'],['curacao','Curaçao 1634','b','dut'],['aruba','Aruba 1636','l','dut']],
 east:[['masulipatnam','Masulipatnam 1611','l','eng'],['surat','Surat 1613','l','eng'],
  ['pondicherry','Pondicherry 1674','r','fra'],['chandernagore','Chandernagore','r','fra optl'],['yanam','Yanam','r','fra optl'],['karaikal','Karaikal','b','fra optl'],['mahe','Mahé','l','fra optl'],
  ['ambon','Ambon 1605','l','dut'],['batavia','Batavia 1619','b','dut'],['malacca','Malacca 1641','l','dut'],['capegh','Cape Town 1652','r','dut']]};
const SEA={na:[[-62,30,'Atlantic Ocean'],[-80,13.5,'Caribbean Sea'],[-89,25,'Gulf of Mexico']],east:[[75,-15,'Indian Ocean'],[62,9,'Arabian Sea']]};
const svg=buildMap(fig,D.v.na);
let reg='na',pow='all';
function draw(){
  const vb=D.v[reg];svg.setAttribute('viewBox',vb.join(' '));fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;
  ov.innerHTML=SEA[reg].map(([lo,la,t],i)=>lab(vb,ll(lo,la),t,'sea'+(i?' opt':''))).join('')+M[reg].map(([c,t,a,p])=>mk(c,t.replace(/ (\d{4})$/,'<span class="opt"> $1</span>'),a,'p-'+p.replace(' optl','')+(p.includes('optl')?' optl':'')+(pow!=='all'&&!p.startsWith(pow)?' gone':''))).join('');
  placeMk(ov,vb);
}
const N={
 na:{all:{h:'The Americas',p:'The French settled along the St Lawrence, the English along the Atlantic coast, and the Dutch on the Hudson River. In the Caribbean all three took islands for sugar, at the edges of Spain’s empire.'},
  eng:{who:'The English',h:'Colonies of settlers',p:'Jamestown (1607) was the first lasting English colony. Puritans settled Plymouth (1620) and Massachusetts Bay (1630). In the Caribbean, Barbados (1627) and Jamaica, taken from Spain in 1655, grew sugar. Hudson Bay was explored for England by Henry Hudson in 1610–11.'},
  fra:{who:'The French',h:'New France',p:'Samuel de Champlain founded Quebec in 1608, and Montreal followed in 1642: New France lived on the fur trade. Martinique and Guadeloupe (1635), and Saint-Domingue in the west of Hispaniola, grew sugar.'},
  dut:{who:'The Dutch',h:'New Netherland',p:'The Dutch West India Company built New Amsterdam on Manhattan in the 1620s; the English took it in 1664 and renamed it New York. Curaçao (1634) and Aruba (1636) were Dutch trading bases in the Caribbean.'}},
 east:{all:{h:'Asia and Africa',p:'The Dutch took most of the spice trade from Portugal, the English and the French set up trading posts in India, and the Dutch settled the Cape as a halfway station for their ships.'},
  eng:{who:'The English',h:'The East India Company',p:'The English East India Company, founded in 1600, traded at Masulipatnam from 1611 and at Surat from 1613, above all for Indian cotton cloth. Its later bases, Madras, Bombay and Calcutta, grew into British India.'},
  fra:{who:'The French',h:'French India',p:'The French East India Company, founded in 1664, set up Pondicherry in 1674. It became the capital of French India, with smaller posts at Chandernagore, Yanam, Karaikal and Mahé.'},
  dut:{who:'The Dutch',h:'The Dutch East India Company',p:'Founded in 1602, it took Ambon in 1605, founded Batavia on Java in 1619 and took Malacca from Portugal in 1641. Cape Town, founded in 1652, supplied its ships on the long voyage to the East.'}}};
$('#key16').innerHTML=Object.values(PW).map(([n,c])=>`<span><i style="--c:${c};border-radius:50%"></i>${n}</span>`).join('');
opts($('#reg16'),v=>{reg=v;draw();say(cap,N[reg][pow])});
opts($('#pow16'),v=>{pow=v;draw();say(cap,N[reg][pow])});
draw();say(cap,N.na.all);
}

/* ---------- slide 17: the Atlantic slave trade ---------- */
{
const fig=$('#m17'),cap=$('#cap17'),vb=D.v.slave,ov=$('.ov',fig);
const R=[
 [0,P('goree',[-30,14],'santodomingo')],[0,P('luanda',[-15,-12],'bahia')],
 [1,P('luanda',[-15,-15],'rio')],[1,P('luanda',[-10,-10],'recife')],[1,P('elmina',[-30,8],'barbados')],[1,P('ouidah',[-30,6],[-60,14],'jamaica')],
 [2,P('bonny',[-30,4],[-58,13],'jamaica')],[2,P('ouidah',[-30,9],'stdomingue')],[2,P('elmina',[-38,22],'charleston')],[2,P('ouidah',[-20,-5],'bahia')],[2,P('luanda',[-15,-16],'rio')],
 [3,P('luanda',[-15,-17],'rio')],[3,P('ouidah',[-20,-4],'bahia')],[3,P('bonny',[-40,14],'havana')]];
const TRI=[P([-3,53.4],[-12,40],[-15,20],'ouidah'),P('jamaica',[-60,30],[-30,45],[-3,53.4])];
buildMap(fig,vb,'',R.map(([s,p])=>rt(p,s)).join('')+TRI.map(p=>rt(p,2,'dash alt" style="--c:var(--teal)')).join(''));
ov.innerHTML=lab(vb,ll(-35,-2),'Atlantic<br>Ocean','sea')+
  mk('goree','Senegambia','r')+mk('elmina','Gold Coast','b')+mk('ouidah','Bight of Benin','t','opt')+mk('bonny','Bight of Biafra','r','opt')+mk('luanda','Angola','r')+
 mk('bahia','Bahia','l')+mk('rio','Rio','l','opt')+mk('jamaica','Jamaica','b','opt')+mk('stdomingue','Saint-Domingue','t','opt')+mk('charleston','Charleston','l','opt');
placeMk(ov,vb);
$$('.mk',ov).forEach(m=>m.classList.add('keep'));
const S=[
 {lab:'1500s',n:.022,t:'about 280,000',h:'The 1500s: about 280,000 people',p:'Portuguese traders carried captives from West Africa and Angola to Spanish America and, later in the century, to the sugar plantations of Brazil.'},
 {lab:'1600s',n:.172,t:'about 2.2 million',h:'The 1600s: about 1.9 million',p:'Sugar spread to the Caribbean, and the Dutch, the English and the French joined the trade. From Angola to Brazil was the busiest route of all.'},
 {lab:'1700s',n:.69,t:'about 8.6 million',h:'The 1700s: about 6.5 million, the peak',p:'Ships from Europe took cloth, guns and metal goods to Africa, carried captives to the Americas, and brought sugar, tobacco and cotton home: the “triangular trade”. About one in seven of those carried died on the crossing.'},
 {lab:'1800s',n:1,t:'about 12.5 million',h:'The 1800s: about 3.9 million',p:'Denmark (1792, in force from 1803), Britain (1807) and the United States (1807) banned the trade, but ships still carried captives, mostly to Brazil and Cuba, until the 1860s. Brazil ended slavery only in 1888.'}];
const cnt=$('#count17');
track($('#track17'),S,i=>{
  routes(fig,[i],[i]);meter(cnt,S[i].n,S[i].t);
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play17'));
}

/* ---------- slide 18: why Europe won ---------- */
{
const fig=$('#clash'),cap=$('#cap18'),W=1000,H=900;
const man=(x,y,body,head,arm='')=>`<g transform="translate(${x},${y})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M-20,0L-14,-74H14L20,0Z" fill="${body}"/><path d="M-12,0v40M12,0v40" stroke-width="8" stroke-linecap="round"/><circle cy="-88" r="14" fill="#d9b48c"/>${head}${arm}</g>`;
const native=(x,y,s=1,flip=1)=>`<g transform="translate(${x},${y}) scale(${flip*s},${s})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M-18,0L-12,-70H12L18,0Z" fill="#e8e0c8"/><path d="M-10,0v40M10,0v40" stroke="#9a6a40" stroke-width="8" stroke-linecap="round"/><circle cy="-84" r="14" fill="#b07a4a"/><path d="M-14,-96l6,-24 6,18 4,-22 6,22 6,-18 4,24z" fill="#2f8a6c"/><path d="M-24,-40a22,22 0 1 0 0.1,0" fill="#c9a24a" opacity=".95"/></g>`;
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="url(#skyG)"/><path d="M0,430Q200,410 380,440L420,900H0Z" fill="url(#waveG)"/><path d="M380,440Q600,400 1000,420V900H420Z" fill="#d8c79c"/><path d="M380,440Q640,470 1000,520V900H420Z" fill="#cbb88a"/>
 <g data-k="ship" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M60,470L330,470Q320,520 280,540H110Q70,520 60,470Z" fill="url(#woodG)"/><path d="M150,470V250M240,470V280" stroke="#5e3b20" stroke-width="7"/>
  <path d="M110,280h80q8,60 0,120h-80q-8,-60 0,-120z" fill="#f6ecd2"/><path d="M205,300h70q8,50 0,100h-70q-8,-50 0,-100z" fill="#f6ecd2"/>${[110,170,230,290].map(x=>`<circle cx="${x}" cy="500" r="8" fill="#1e1a16"/>`).join('')}<circle cx="345" cy="494" r="18" fill="#fff" opacity=".8"/><circle cx="362" cy="484" r="12" fill="#fff" opacity=".7"/></g>
 <g data-k="fort" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" transform="translate(470,448) scale(.6) translate(-530,-300)"><path d="M450,300l40,-60 40,30 50,-30 30,60 -40,30 20,50 -60,0 -30,40 -30,-40 -50,0 20,-50z" fill="#d9cfb8"/><path d="M490,290l40,-20 40,20v40l-40,20 -40,-20z" fill="#efe6d0"/><path d="M450,300l-20,-6M610,300l22,-8" stroke="#33302a" stroke-width="7" stroke-linecap="round"/></g>
 <g data-k="state" stroke="${INK}" stroke-width="2.4"><path d="M560,70h130v100h-130z" fill="#fbf5e4"/><path d="M576,96h98M576,116h98M576,136h70" stroke="#7a6550" stroke-width="3"/><path d="M600,64l-8,-34 22,18 12,-26 12,26 22,-18 -8,34z" fill="#e2b648"/><circle cx="672" cy="150" r="12" fill="#b3261e"/></g>
 <g data-k="gun">${man(460,700,'#7a8a96','<path d="M-18,-92q18,-26 36,0l6,4h-48z" fill="#b8c2c8"/>','<path d="M-4,-60l62,-24" stroke="#4a3a2a" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="-86" r="10" fill="#fff" opacity=".8"/>')}${man(390,720,'#7a8a96','<path d="M-18,-92q18,-26 36,0l6,4h-48z" fill="#b8c2c8"/>','<path d="M18,-40v-70" stroke="#c9c9c9" stroke-width="5"/><path d="M14,-110l4,-16 4,16z" fill="#c9c9c9"/>')}</g>
 <g data-k="horse" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M560,640q4,-40 40,-46h70q30,0 40,-30l16,-26 18,10 -8,20q12,14 0,30l-20,10q-6,26 -26,36l6,70h-14l-12,-60h-70l-12,60h-14l2,-66q-30,-6 -30,-34z" fill="#7a5530"/><path d="M560,640q-20,10 -22,40" stroke="#4a3018" stroke-width="7" fill="none"/>
  <path d="M630,590L640,520H668L676,590Z" fill="#7a8a96"/><circle cx="654" cy="506" r="12" fill="#d9b48c"/><path d="M638,498q16,-22 32,0l4,4h-40z" fill="#b8c2c8"/><path d="M668,540l54,-40" stroke="#c9c9c9" stroke-width="5"/></g>
 <g data-k="allies">${native(560,800,.9,1)}${native(500,820,.85,1)}</g>
 <g data-k="club">${native(800,720,1,-1)}${native(880,700,1,-1)}<path d="M774,668l-38,-74" stroke="#5e3b20" stroke-width="8" stroke-linecap="round"/>${[0,1,2,3].map(i=>`<path d="M${760-i*8},${640-i*15}l-11,4" stroke="#222" stroke-width="5"/>`).join('')}</g>
 <g data-k="sling">${native(940,640,.9,-1)}<path d="M930,560q-20,-30 -40,-20" stroke="#5e3b20" stroke-width="3" fill="none"/><circle cx="880" cy="530" r="7" fill="#777"/></g>
 <g data-k="germs"><path d="M720,330q-30,-40 20,-60q20,-40 70,-20q50,-20 70,30q40,20 10,60q-10,30 -60,20q-40,20 -80,0q-40,0 -30,-30z" fill="#c0504a" opacity=".22" stroke="#c0504a" stroke-width="2.4" stroke-dasharray="6 6"/>${[[760,300],[810,280],[850,320],[790,340]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#c0504a" opacity=".7"/>`).join('')}</g>`;
const PT=[
 {k:'ship',c:['tec'],x:300,y:300,h:'Mastery of the oceans',p:'Ocean-going ships, naval guns and better navigation let Europeans reach, supply and defend bases on every ocean, and carry troops and goods across them.'},
 {k:'fort',c:['tec'],x:560,y:380,h:'The Military Revolution',p:'Between 1500 and 1750 European warfare changed: angled, star-shaped forts that could resist cannon, siege guns to batter enemy walls, and infantry with firearms that pierced armour.'},
 {k:'gun',c:['tec','str'],x:500,y:560,h:'Steel, gunpowder and drill',p:'Steel swords and helmets, firearms and cannon, and soldiers trained to fight together in disciplined ranks, with more cohesion and control in battle than their enemies.'},
 {k:'horse',c:['tec','soc'],x:730,y:470,h:'The horse',p:'Horses gave the Spaniards speed and the shock of the charge. The peoples of the Americas had never seen a horse, and at first they were terrified.'},
 {k:'state',c:['pol'],x:720,y:70,h:'The state behind them',p:'Centralised monarchies, professional officials, standing armies and international banking could raise money, ships and men for distant wars, year after year.'},
 {k:'club',c:['tec','soc'],x:840,y:560,h:'Wood, stone and slings',p:'Aztec warriors fought with wooden clubs edged with sharp obsidian stone, and the Incas with clubs and slings, against steel and guns. Their way of war aimed to capture enemies for sacrifice, not to kill them, and leaders looked to signs and omens.'},
 {k:'germs',c:['soc'],x:900,y:250,h:'Disease',p:'Native Americans had no immunity to smallpox, measles and mumps. Epidemics killed huge numbers, the Aztecs among them, often before the Spaniards even arrived. Aboriginal Australians later suffered the same.'},
 {k:'allies',c:['str','pol'],x:600,y:880,h:'Divide and rule',p:'Empires held together by force broke apart under pressure. Tens of thousands of native allies, like the Tlaxcalans who hated Aztec rule, fought on the Spanish side; the Spaniards played one people against another.'}];
const tp=taps(fig,PT,[0,0,W,H],p=>{focus(fig,p.k);say(cap,{who:p.c.map(c=>({tec:'Technological',soc:'Socio-cultural',str:'Strategic',pol:'Political'})[c]).join(' · '),h:p.h,p:p.p})});
const K={all:{h:'Why a few Europeans could win',p:'Tap the numbers. The chapter sums it up as a mix of technological, socio-cultural, strategic and political reasons; show one kind at a time.'},
 tec:{h:'Technological',p:'Ships, guns, forts, steel and horses: the Europeans’ tools of war were far ahead of those of the peoples they met.'},
 soc:{h:'Socio-cultural',p:'Different ideas of war, beliefs in omens, and the shock of horses and guns; and on top of it all, diseases to which the natives had no defence.'},
 str:{h:'Strategic',p:'Disciplined troops, and the skill of setting one people against another.'},
 pol:{h:'Political',p:'Strong, organised states at home; fragile empires and divided peoples overseas.'}};
opts($('#kind18'),v=>{tp.clear();const ks=v==='all'?null:PT.filter(p=>p.c.includes(v)).map(p=>p.k);focus(fig,ks);tp.btns.forEach((b,i)=>b.classList.toggle('dim',!!ks&&!ks.includes(PT[i].k)));say(cap,K[v])});
say(cap,K.all);
}

/* ---------- slide 19: one connected world ---------- */
{
const fig=$('#m19'),cap=$('#cap19'),vb=D.v.world,ov=$('.ov',fig);
const BEFORE=[P('calicut',[60,13],'aden'),P('malacca',[90,6],'calicut'),P('canton',[112,10],'malacca'),P('kashgar','samarkand','tabriz','constantinople'),P('beijing','xian','kashgar'),P('timbuktu','taghaza','fez'),P('venice',[20,35],'alexandria'),P('mombasa',[50,4],'calicut'),
 P('tenochtitlan',[-96,17],[-91,15]),P('cuzco','lima','tumbes')];
const AFTER=[P('seville',[-30,30],'havana','veracruz'),P('lisbon',[-20,10],[-25,-20],'capegh',[45,-25],'goa','malacca','macau','nagasaki'),P('luanda',[-15,-18],'bahia'),P('ouidah',[-40,12],'jamaica'),P('amsterdam',[-10,40],[-20,0],'capegh',[70,-30],'batavia'),P('london',[-30,45],'jamestown'),
 [...P([-99.9,16.8],[-130,13]),ll(-180,13)],[ll(180,13),...P([150,13],[121,14.6])]];
buildMap(fig,vb,'',BEFORE.map(p=>`<path class="route bef alt" pathLength="1" style="--c:var(--mute);stroke-dashoffset:0;stroke-dasharray:none;opacity:.8" d="${route(p)}"/>`).join('')+AFTER.map(p=>`<path class="route aft" pathLength="1" d="${route(p)}"/>`).join(''));
ov.innerHTML=lab(vb,ll(-38,25),'Atlantic','sea opt')+lab(vb,ll(-150,-10),'Pacific','sea opt')+lab(vb,ll(78,-20),'Indian Ocean','sea opt')+
 `<span class="lb tag bf" style="${at(vb,ll(-90,45))};--c:var(--mute)">The Americas, apart</span><span class="lb tag bf" style="${at(vb,ll(70,52))};--c:var(--mute)">Afro-Eurasia</span>`+
 `<span class="lb tag af off" style="${at(vb,ll(-140,21))};--c:var(--hot)">Manila galleon</span>`;
placeMk(ov,vb);
const PT=[
 {m:'after',lab:'Empires',pt:[-75,0],h:'Colonial empires',p:'Starting with Portugal and Spain, European states founded colonial empires. The ocean links and their control gave western Europe the lordship of the sea lanes, and power over much of the land, across the globe.'},
 {m:'after',lab:'Rivalry',pt:[18,58],h:'Rivalry and wars',p:'Mercantilism, the idea that a nation grows rich by selling more than it buys and holding colonies, set the powers against each other, and their rivalry over colonies led to many wars.'},
 {m:'after',lab:'One world',pt:[-125,-28],h:'A single human society',p:'Round Africa, across both Americas and the Pacific and Indian Oceans, a network of bases and colonies turned the separate histories of isolated peoples into the history of one connected world. From 1565 Spanish galleons sailed every year between Mexico and Manila, carrying American silver to China.'},
 {m:'after',lab:'New maps',pt:[-30,-40],h:'A new picture of the world',p:'The voyages revealed the true shape and size of the Earth, and the size of the continents. Maps of the whole globe changed how people saw the world, and Europeans emigrated to the new lands.'},
 {m:'after',lab:'Missions',pt:[135,-20],h:'Christianity worldwide',p:'Catholic priests sailed with the explorers in search of converts, and later Protestants followed. Missions carried Christianity round the world, and it became the world’s largest religion.'},
 {m:'before',lab:'Separate worlds',pt:[-125,-28],h:'Before 1492',p:'Africa, Asia and Europe traded with each other by land and sea, from the Silk Road to the Indian Ocean. The Americas had their own empires and trade, but no contact with them; neither knew the other existed.'}];
PT.forEach(p=>{[p.x,p.y]=ll(...p.pt)});
const tp=taps(fig,PT,vb,p=>say(cap,{h:p.h,p:p.p}));
const E={before:{yr:'Before 1492',h:'Separate worlds',p:'Each part of the world had its own trade routes. Tap the name on the map, or switch to 1750.'},
 after:{yr:'By 1750',h:'One connected world',p:'European sea lanes now joined every continent: across the Atlantic, round Africa to Asia, and across the Pacific from Mexico to Manila. Tap the names to see what changed.'}};
function era(v){const a=v==='after';
  $$('.bef',fig).forEach(p=>p.style.opacity=a?.25:.8);
  $$('.aft',fig).forEach(p=>p.setAttribute('class','route aft'+(a?(RM?' done':' on'):'')));
  $$('.af',ov).forEach(e=>{e.classList.toggle('off',!a);e.classList.toggle('on',a)});$$('.bf',ov).forEach(e=>{e.classList.toggle('off',a);e.classList.toggle('on',!a)});
  tp.btns.forEach((b,i)=>{b.hidden=PT[i].m!==v});tp.clear();say(cap,E[v])}
opts($('#era19'),era);era('before');
}

Story.start({slug:'the-age-of-discovery',
 names:['Introduction','The old trade','What Europe knew','Prince Henry','Ships','Constantinople','Round Africa','Columbus','Tordesillas','A new continent','Portugal in Asia','Conquistadors','Round the world','Silver and prices','The exchange','Newcomers','The slave trade','Why Europe won','What changed','Quick recall'],
 recall:[
  ['What years does the chapter call the Age of Discovery?','1450 to 1750: the period of European voyages overseas.'],
  ['Gold, God and Glory: what do they stand for?','Wealth from trade and conquest, the spread of Christianity, and the glory of the nation and its ruler.'],
  ['Why did the fall of Constantinople matter?','In 1453 the Ottoman Turks took the city, which had been a channel of trade with the East; Europeans looked for other routes.'],
  ['What was a caravel?','A small, fast ship of the 1400s with lateen sails that could sail against the wind and on the open ocean.'],
  ['Who was Prince Henry the Navigator?','A son of King John I of Portugal (1394–1460) who sponsored voyages to the Atlantic islands and down the coast of Africa.'],
  ['Who first rounded the southern tip of Africa?','Bartolomeu Dias, in 1488. He called it the Cape of Storms; King John II renamed it the Cape of Good Hope.'],
  ['When and where did Vasco da Gama reach India?','At Calicut, in 1498.'],
  ['Where did Columbus land in 1492?','On islands of the Caribbean: San Salvador in the Bahamas, then Cuba and Española (Hispaniola).'],
  ['What did the Treaty of Tordesillas (1494) do?','It divided newly found lands between Spain and Portugal along a line 370 leagues west of the Cape Verde Islands.'],
  ['Who reached Brazil in 1500?','Pedro Álvares Cabral, for Portugal.'],
  ['Why is America called America?','In 1507 the mapmaker Martin Waldseemüller named it after Amerigo Vespucci.'],
  ['Who conquered the Aztecs and the Incas?','Hernando Cortés (1519–21) and Francisco Pizarro (from 1532).'],
  ['Who made the first voyage round the world?','Magellan’s expedition, 1519–22. Magellan was killed in 1521; Elcano brought the Victoria home.'],
  ['What was the Price Revolution?','The great inflation of the 16th century, caused by population growth and the flood of American silver.'],
  ['What was the Columbian Exchange?','The movement of plants, animals and diseases between the Old World and the New after 1492.'],
  ['How many Africans were carried across the Atlantic?','About 12 million, from the 16th to the 19th century.'],
  ['Which country first banned the slave trade by law?','Denmark, in 1792; Britain and the United States followed in 1807.'],
  ['Colonialism or imperialism?','Colonialism: settling a land with one’s own people. Imperialism: commanding another country, directly or indirectly, without large settlement.']]});
}
