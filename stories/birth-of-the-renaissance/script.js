/* Birth of the Renaissance: the pictures on each slide and what tapping them does.
   The slides are in date order and were renumbered; the comments below keep the numbers the pictures were first built under.
   Helpers ($, note, ...) and the slide navigation come from ../../assets/deck.js;
   the map geometry comes from map-data.js (D: med, it and eu frames). */
{
const {$,$$,RM,f1,pct,note}=Story;
const xy=(x,y,w,h)=>`left:${f1(x/w*100)}%;top:${f1(y/h*100)}%`;
const SWORDS='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l11 11M17 3L6 14" stroke="#1c1726" stroke-width="4" stroke-linecap="round"/><path d="M3 3l11 11M17 3L6 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4 1-1-4M8 16l-4 1 1-4" stroke="#fff" stroke-width="2" fill="none"/></svg>';

/* small figures used in the scenes: feet at (x, y) */
const person=(x,y,s=1,c='#7a4b2a',hd='#e0b48a',hat='')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-6,0L-4.5,-17H4.5L6,0Z" fill="${c}"/><circle cy="-22" r="5" fill="${hd}"/>${hat?`<path d="M-5.5,-23a5.5,5.5 0 0 1 11,0z" fill="${hat}"/>`:''}</g>`;
const cypress=(x,base,h)=>{const w=h*.17;return `<path d="M${x},${base-h}C${x+w*.55},${base-h*.7} ${x+w},${base-h*.35} ${x+w*.55},${base}H${x-w*.55}C${x-w},${base-h*.35} ${x-w*.55},${base-h*.7} ${x},${base-h}Z" fill="#3d5a2a"/>`};
const tuft=(x,y,s=1)=>`<path d="M${x-6*s},${y}q${3*s},${-9*s} ${5*s},${-12*s}q0,${7*s} ${1*s},${12*s}q${2*s},${-8*s} ${6*s},${-10*s}q${-2*s},${6*s} ${-1*s},${10*s}z" fill="#6f8f3e"/>`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

/* numbered tap points over a picture (w x h): each highlights its [data-k] group and fills the note */
function tapPoints(fig,cap,points,w,h){
  $('.ov',fig).insertAdjacentHTML('beforeend',points.map((p,i)=>`<button class="hs" data-i="${i}" aria-pressed="false" aria-label="${i+1}: ${p.h}" style="${xy(p.x,p.y,w,h)}"><span>${i+1}</span></button>`).join(''));
  const clear=()=>{fig.classList.remove('focus');$$('.hs',fig).forEach(x=>x.setAttribute('aria-pressed','false'));$$('[data-k]',fig).forEach(g=>g.classList.remove('hi'))};
  fig.addEventListener('click',e=>{
    const b=e.target.closest('.hs');if(!b)return;const p=points[+b.dataset.i];
    $$('.hs',fig).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');
    fig.classList.add('focus');$$('svg [data-k]',fig).forEach(g=>g.classList.toggle('hi',g.dataset.k===p.k));
    if(p.on)p.on();
    note(cap,p);
  });
  return clear;
}

/* a row of stops under a picture, a play button, and set(i, playing) to show stop i; returns go(i) */
function yearTrack(track,playBtn,stops,set,{label=s=>s.lab,al=s=>s.al||s.h,pace=2400}={}){
  track.innerHTML=stops.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${al(s)}">${label(s)}</button>`).join('');
  let cur=0,timer=null;
  const go=(i,playing=false)=>{cur=i;set(i,playing);$$('button',track).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)})};
  const playLabel=playBtn.getAttribute('aria-label');
  const stop=()=>{clearInterval(timer);timer=null;playBtn.setAttribute('aria-pressed','false');playBtn.setAttribute('aria-label',playLabel)};
  playBtn.addEventListener('click',()=>{
    if(timer){stop();return}
    if(cur===stops.length-1)go(0,true);else go(cur,true);
    playBtn.setAttribute('aria-pressed','true');playBtn.setAttribute('aria-label','Pause');
    timer=setInterval(()=>{if(cur>=stops.length-1){stop();return}go(cur+1,true)},RM?pace+600:pace);
  });
  track.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();go(+b.dataset.i)});
  Story.onLeave(stop);
  go(0);
  return {go:i=>{stop();go(i)},cur:()=>cur};
}

/* ---------- maps (slides 2, 3 and 6) ---------- */
$('#landMed').setAttribute('d',D.med.land);
$('#landIt').setAttribute('d',D.it.land);
$('#landEu').setAttribute('d',D.eu.land);
function buildMap(fig,F,land,clip,inner=''){
  const V=F.v;fig.style.aspectRatio=V[2]+'/'+V[3];
  const svg=$('svg',fig);svg.setAttribute('viewBox',V.join(' '));
  svg.innerHTML=`<rect x="-20" y="-20" width="${V[2]+40}" height="${V[3]+40}" fill="url(#seaG)"/><use href="#${land}" class="land"/>`
   +(clip?`<g clip-path="url(#${clip})">${inner}</g>`:'')+`<use href="#${land}" class="coast"/>`;
  return svg;
}
const atF=(F,k,dx=0,dy=0)=>{const [x,y]=pct(F.v,[F.C[k][0]+dx,F.C[k][1]+dy]);return `left:${f1(x)}%;top:${f1(y)}%`};
const mkF=(F,k,name,{a='r',cls='',war=false,attrs=''}={})=>`<span class="mk ${cls}${war?' war':''} a-${a}" data-k="${k}" ${attrs} style="${atF(F,k)}"><i>${war?SWORDS:''}</i><em>${name}</em></span>`;
const lbF=(F,list)=>list.map(([k,t,c,s='',dx=0,dy=0])=>`<span class="lb ${c}"${s?` data-s="${s}"`:''} style="${atF(F,k,dx,dy)}">${t}</span>`).join('');
/* labels and markers carrying data-s="from-to" show only at those stops */
const showStops=(ov,i)=>$$('[data-s]',ov).forEach(e=>{const [a,b]=e.dataset.s.split('-').map(Number);e.classList.toggle('off',i<a||i>(isNaN(b)?a:b))});

/* ---------- slide 1: a town among the ruins ---------- */
const HOUSES=[[0,74],[74,62],[136,52],[188,44],[232,36],[268,30]];
const PLASTER=['#e3b484','#efcf9f','#d79c69','#ead2a6','#dca877','#f0d9ae'];
const houses=HOUSES.map(([x,w],i)=>{
  const yb=478-i*7,yt=168+i*24,band=(yb-yt)*.36,aw=w*.58,ax=x+(w-aw)/2,ar=aw/2,atop=yb-band*.9;
  let win='';const rows=Math.max(2,Math.round((yb-band-yt)/42)),cols=w>50?2:1;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const wx=x+w*(c+1)/(cols+1)-w*.07,wy=yt+16+r*((yb-band-yt-20)/rows);win+=`<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(w*.14)}" height="${f1(Math.min(22,w*.3))}" fill="#4b5d3a"/><rect x="${f1(wx+w*.035)}" y="${f1(wy+2)}" width="${f1(w*.07)}" height="${f1(Math.min(18,w*.26))}" fill="#2d2a24"/>`}
  return {mid:`<path d="M${x},${yb-band}V${yt}H${x+w}V${yb-band}Z" fill="${PLASTER[i]}"/><path d="M${x-3},${yt+2}L${x+w/2},${yt-10}L${x+w+3},${yt+2}V${yt+8}H${x-3}Z" fill="#a9563a"/>${win}`,
   rom:`<path d="M${x},${yb}V${yb-band}H${x+w}V${yb}Z" fill="#d6ccb6"/><path d="M${x},${f1(yb-band*.5)}H${x+w}M${x},${f1(yb-band+2)}H${x+w}" stroke="#bfb39a" stroke-width="1.5"/>`
    +`<path d="M${f1(ax)},${yb}V${f1(atop+ar)}A${f1(ar)},${f1(ar)} 0 0 1 ${f1(ax+aw)},${f1(atop+ar)}V${yb}Z" fill="#b5694a"/><path d="M${f1(ax)},${f1(atop+ar)}A${f1(ar)},${f1(ar)} 0 0 1 ${f1(ax+aw)},${f1(atop+ar)}" fill="none" stroke="#efe6d2" stroke-width="${f1(Math.max(3,w*.07))}"/>`
    +`<rect x="${f1(x+w/2-w*.12)}" y="${f1(yb-band*.55)}" width="${f1(w*.24)}" height="${f1(band*.55)}" fill="#5b4532"/>`};
});
const arch=(x,w,y0,y1)=>{const r=w/2;return `M${x},${y1}V${y0+r}A${r},${r} 0 0 1 ${x+w},${y0+r}V${y1}Z`};
const stripes=(x0,x1,y0,y1,h)=>range(Math.ceil((y1-y0)/h),i=>i%2?`<rect x="${x0}" y="${y0+i*h}" width="${x1-x0}" height="${Math.min(h,y1-y0-i*h)}" fill="#a9b3a5"/>`:'');
const ruins=$('#ruins');
$('svg',ruins).innerHTML=`
<defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8cfe6"/><stop offset="1" stop-color="#f7ead0"/></linearGradient>
 <clipPath id="gate"><path d="${arch(626,88,302,470)}"/></clipPath>
 <pattern id="brick" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#d9c49c"/><path d="M0 12h24M12 0v6M0 6h24M0 0v6" stroke="#c7ae82" stroke-width="1"/></pattern></defs>
<rect width="1000" height="600" fill="url(#skyA)"/>
<path d="M0,262C120,224 220,240 330,226S560,200 640,214C720,228 760,208 820,198S940,218 1000,208V420H0Z" fill="#b8c79e"/>
${cypress(300,232,40)}${cypress(318,236,30)}${cypress(560,214,36)}${cypress(980,214,34)}
<g data-k="amph"><rect class="halo" x="0" y="150" width="306" height="336" rx="14" fill="var(--gold)"/>
 <g class="mid">${houses.map(h=>h.mid).join('')}</g><g class="rom">${houses.map(h=>h.rom).join('')}</g></g>
<g data-k="church"><rect class="halo" x="290" y="150" width="242" height="330" rx="14" fill="var(--gold)"/>
 <g class="mid"><path d="M300,470V300H520V470Z" fill="#f2ede2"/>${stripes(300,520,300,470,14)}
  <path d="M300,300V292L340,262H480L520,292V300Z" fill="#e8e0cf"/>${stripes(340,480,240,262,11)}<path d="M340,262V238H480V262Z" fill="none"/>
  <path d="M340,240L410,184L480,240Z" fill="#f2ede2"/><path d="M336,242L410,180L484,242" fill="none" stroke="#9aa59a" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="410" cy="218" r="13" fill="#4f6aa8" stroke="#d8cfbc" stroke-width="4"/><path d="M410,180V160M402,168H418" stroke="#b5850f" stroke-width="3.5" stroke-linecap="round"/>
  ${range(11,i=>`<path d="M${304+i*20},300V281" stroke="#cfc6b2" stroke-width="3"/>`)}<path d="M300,281H520" stroke="#cfc6b2" stroke-width="3"/>
  ${range(5,i=>`<path d="${arch(306+i*42,32,312,470)}" fill="none" stroke="#c9c0ad" stroke-width="3"/>`)}
  <path d="${arch(382,56,360,470)}" fill="#5b4532"/><path d="M386,470V392H434V470" fill="none" stroke="#3d2f22" stroke-width="2"/><path d="M410,394V470" stroke="#3d2f22" stroke-width="2"/></g>
 <g class="rom"><rect x="362" y="372" width="12" height="98" fill="#a5524a"/><circle cx="366" cy="400" r="1.6" fill="#7a3530"/><circle cx="370" cy="430" r="1.6" fill="#7a3530"/><circle cx="365" cy="452" r="1.4" fill="#7a3530"/>
  <path d="M358,372h20l-3,-10h-14z" fill="#e0d6c2"/><path d="M357,362q4,-8 11,-8q7,0 11,8z" fill="#cfc4ad"/>
  <rect x="446" y="372" width="13" height="98" fill="#efe8da"/><path d="M449,374V468M452.5,374V468M456,374V468" stroke="#d4ccbb" stroke-width="1.2"/>
  <path d="M441,372h23v-6h-23z" fill="#e6ddcb"/><circle cx="443" cy="366" r="4.5" fill="none" stroke="#bdb39e" stroke-width="2"/><circle cx="462" cy="366" r="4.5" fill="none" stroke="#bdb39e" stroke-width="2"/>
  <rect x="308" y="418" width="44" height="22" fill="#e4dccb" stroke="#bdb39e"/><text x="330" y="434" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#6a5f4c" transform="rotate(180 330 429)">IMP·CAES</text></g></g>
<g data-k="arch"><rect class="halo" x="574" y="168" width="192" height="306" rx="14" fill="var(--gold)"/>
 <g class="mid"><path d="M520,470V310H574V470ZM766,470V310H812V470Z" fill="url(#brick)"/>${range(4,i=>`<rect x="${522+i*14}" y="296" width="9" height="14" fill="#d9c49c"/>`)}${range(3,i=>`<rect x="${768+i*15}" y="296" width="9" height="14" fill="#d9c49c"/>`)}
  ${range(7,i=>`<rect x="${585+i*26}" y="176" width="14" height="18" fill="#d9c49c"/>`)}<path d="M582,194H758V204H582Z" fill="#cdb58c"/></g>
 <g class="rom"><path d="M590,470V250H750V470ZM626,470V346A44,44 0 0 1 714,346V470Z" fill="#e8dfca" fill-rule="evenodd"/>
  <path d="M586,250H754V232H586Z" fill="#dcd1b9"/><path d="M582,232L670,204L758,232Z" fill="#e2d8c2" stroke="#cbbfa4" stroke-width="3"/>
  <path d="M610,240H730" stroke="#a39578" stroke-width="2"/><text x="670" y="246" text-anchor="middle" font-family="Georgia,serif" font-size="11" letter-spacing="2" fill="#8a7d62">S·P·Q·R</text>
  ${[598,730].map(x=>`<rect x="${x}" y="262" width="12" height="208" fill="#f1eadb"/><rect x="${x-3}" y="256" width="18" height="8" fill="#d8cdb5"/>`).join('')}
  <path d="M626,346A44,44 0 0 1 714,346" fill="none" stroke="#d1c5aa" stroke-width="8"/><circle cx="604" cy="300" r="12" fill="none" stroke="#cbbfa4" stroke-width="3"/><circle cx="736" cy="300" r="12" fill="none" stroke="#cbbfa4" stroke-width="3"/></g>
 <g clip-path="url(#gate)"><rect x="620" y="290" width="100" height="190" fill="#cfe3ef"/><path d="M620,330H720V350H620Z" fill="#5e9bbd"/>
  <path d="M640,326l12,0 4,-14 -10,4z" fill="#f4ecd9"/><path d="M638,327h22l-3,4h-17z" fill="#5a3d2a"/>
  <path d="M620,348C650,340 690,344 720,346V480H620Z" fill="#a9bb8c"/><g class="rom"><path d="M666,350L674,350L714,470H626Z" fill="#b5a68a"/>${[360,376,398,428,462].map(y=>{const t=(y-350)/120;return `<path d="M${f1(666-t*40)},${y}H${f1(674+t*40)}" stroke="#958668" stroke-width="${f1(.6+t*1.6)}"/>`}).join('')}</g></g></g>
<rect y="470" width="1000" height="130" fill="#dcc8a2"/>
${range(9,i=>`<path d="M${i*125},470L${500+(i*125-500)*1.6},600" stroke="#cdb68c" stroke-width="1.5"/>`)}<path d="M0,510H1000M0,556H1000" stroke="#cdb68c" stroke-width="1.5"/>
<g data-k="sarc"><rect class="halo" x="290" y="476" width="200" height="88" rx="12" fill="var(--gold)"/>
 <g class="mid"><rect x="318" y="488" width="10" height="60" fill="#b8ab90"/><path d="M328,500h14" stroke="#7d7360" stroke-width="4"/><path class="water" d="M341,503C346,507 347,512 347,520" stroke="#8fc2e0" stroke-width="3" fill="none"/></g>
 <g class="rom"><path d="M338,516H470V552H338Z" fill="#e6dcc8"/><path d="M334,510H474V518H334Z" fill="#d6cab2"/>
  ${range(5,i=>{const x=350+i*25;return `<g fill="#cbbfa6"><circle cx="${x}" cy="526" r="4"/><path d="M${x-5},549L${x-4},531H${x+4}L${x+5},549Z"/></g>`})}
  <path d="M341,522q30,10 63,0q33,10 63,0" fill="none" stroke="#bfb196" stroke-width="2"/><path d="M340,512h128" stroke="#9fc9e0" stroke-width="3"/></g>
 <g class="mid">${person(300,566,1.35,'#5a4a7a','#e0b48a','#3a2b5a')}<rect x="286" y="526" width="14" height="10" fill="#f4efe0" transform="rotate(-12 293 531)"/></g></g>
<g data-k="road"><rect class="halo" x="570" y="466" width="268" height="134" rx="14" fill="var(--gold)"/>
 <g class="rom"><path d="M626,470H714L782,600H570Z" fill="#b8aa8d"/>${[[640,488,30],[680,492,26],[612,522,34],[664,530,38],[716,526,30],[600,566,40],[652,574,44],[712,570,40],[756,566,22]].map(([x,y,w])=>`<path d="M${x},${y}l${w*.5},-6 ${w*.5},6 -${w*.2},10h-${w*.6}z" fill="#9d8f73"/>`).join('')}
  <rect x="790" y="508" width="26" height="56" rx="4" fill="#e2d8c2"/><ellipse cx="803" cy="508" rx="13" ry="5" fill="#efe8d8"/><text x="803" y="534" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#7d7158">M·P</text><text x="803" y="548" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#7d7158">XII</text></g></g>
<g data-k="book"><rect class="halo" x="830" y="178" width="152" height="176" rx="14" fill="var(--gold)"/>
 <g class="mid"><path d="M812,470V150H1000V470Z" fill="#e6d3ad"/><path d="M806,152L906,120L1006,152Z" fill="#a9563a"/>
  <path d="${arch(848,116,196,340)}" fill="#6a4a30"/><path d="M856,340V250H956V340" fill="#7a5638"/>
  ${range(7,i=>`<rect x="${864+i*12}" y="${214+(i%3)*2}" width="9" height="${30-(i%3)*3}" fill="${['#8a2a1d','#3f5a3a','#6a4a8a','#9a7a2a'][i%4]}"/>`)}<path d="M860,246H956" stroke="#4a3322" stroke-width="3"/>
  ${person(890,330,2.4,'#8a2a1d','#e2b48c','#8a2a1d')}<path d="M866,318H950V328H866Z" fill="#5a3d2a"/>
  ${[860,960].map(x=>`<rect x="${x-8}" y="388" width="16" height="30" fill="#5b4532"/>`).join('')}<path d="${arch(880,52,400,470)}" fill="#5b4532"/>
  <path d="${arch(848,116,196,340)}" fill="none" stroke="#f1e6cf" stroke-width="6"/></g>
 <g class="rom"><path d="M884,304L906,298L928,304V318L906,312L884,318Z" fill="#fbf6ea"/><path d="M906,298V312" stroke="#b9a988"/><path d="M889,306h12M889,309h12M911,306h12M911,309h12" stroke="#9a8b6c" stroke-width="1"/></g></g>
<g class="mid">${person(560,566,1.4,'#3f6a8a')}${person(578,570,1.1,'#a8563a')}${person(905,560,1.5,'#2f4a35','#e0b48a','#1d2a20')}${person(240,548,1.2,'#8a6a3a')}${person(474,590,1.5,'#7a2d17')}</g>`;
const ovRu=$('.ov',ruins),cap1=$('#cap1');
ovRu.innerHTML='<button class="act" id="romBtn" aria-pressed="false" style="left:17%;top:8%">Show the Roman past</button>';
const clear1=tapPoints(ruins,cap1,[
 {k:'amph',x:132,y:300,h:'Houses inside an amphitheatre',p:'In Lucca, people built their houses into the walls of the Roman amphitheatre, where crowds had once watched gladiators. The ring of houses still traces its oval today. In Rome, the Colosseum held homes, workshops and even a noble family’s fortress.'},
 {k:'church',x:410,y:340,h:'Roman stones in new churches',p:'Builders reused columns, capitals and carved blocks from ancient ruins, sometimes with the old Latin inscriptions still on them, even upside down. Pisa’s cathedral, begun in 1063, has Roman columns inside and Roman inscriptions set into its walls.'},
 {k:'sarc',x:404,y:534,h:'A Roman coffin becomes a fountain',p:'Carved Roman coffins, called sarcophagi, were reused as fountains and as tombs for leading citizens. Around 1260 the sculptor Nicola Pisano copied figures from Roman sarcophagi in Pisa for the pulpit of its baptistery: one of the first signs of a classical revival.'},
 {k:'arch',x:742,y:206,h:'A Roman arch in the town wall',p:'Roman gates and arches still stood in the walls of many towns. In Rimini the Arch of Augustus, built in 27 BC, served as a gate in the medieval walls, with battlements added on top. It still stands today.'},
 {k:'road',x:690,y:556,h:'Roman roads still in use',p:'Roman roads still linked the towns, straight and paved where they had been kept up, with milestones counting the Roman miles. The Via Cassia ran north from Rome to Florence and beyond, and the Via Emilia, built in 187 BC, gave its name to the region of Emilia.'},
 {k:'book',x:956,y:262,h:'Old books in the libraries',p:'Monasteries and cathedrals kept old Latin books, copied by hand through the Middle Ages. Scholars went hunting for them: in 1345 the poet Petrarch found Cicero’s lost letters in the cathedral library of Verona and copied them out himself.'}],1000,600);
const romBtn=$('#romBtn');
romBtn.addEventListener('click',()=>{
  const on=romBtn.getAttribute('aria-pressed')!=='true';
  romBtn.setAttribute('aria-pressed',on);romBtn.textContent=on?'Hide the Roman past':'Show the Roman past';
  ruins.classList.toggle('roman',on);clear1();
  note(cap1,on?{h:'The Roman past, all around',p:'Everything glowing gold was left by ancient Rome: the stones of the amphitheatre, the columns, a coffin, an arch, a road and the words in an old book. Italians walked past it every day.'}
   :{h:'A town square in about 1350',p:'Tap the numbered points.'});
});

/* ---------- slide 2: the crossroads of the sea ---------- */
const M=D.med,map2=$('#map2');
buildMap(map2,M,'landMed','clipMed',`<path class="rg crus" d="${M.reg.crus}"/>`);
$('svg',map2).insertAdjacentHTML('beforeend',`<g>${Object.entries(M.routes).map(([k,r])=>{const cru=k==='crusade';return `<path class="rt ${r.t}${cru?' cru':''}" data-r="${k}" d="${r.d}" pathLength="1" marker-end="url(#${cru?'arrCru':r.t==='sea'?'arrSea':'arrLand'})"/>`}).join('')}</g>`);
/* which routes show at each stop: 1 = bright, .5 = dim */
const RVIS={old:[1],crusade:[0,1,.5,.5],fleet:[0,1,.5,.5],v1204:[0,0,1,1,1,.5],black:[0,0,0,1,1,.5],alex:[0,0,0,0,1,.5],levant:[0,0,0,0,1,.5],pisa:[0,0,0,0,1,.5],genoaW:[0,0,0,0,1,.5],brenner:[0,0,0,0,0,1],champ:[0,0,0,0,0,1],galleys:[0,0,0,0,0,1],london:[0,0,0,0,0,1]};
const ov2=$('.ov',map2),cap2=$('#cap2');
const IC={silk:'<svg viewBox="0 0 16 16"><path d="M2 4c4-3 8 3 12 0v8c-4 3-8-3-12 0z" fill="#a0306a"/></svg>',
 spice:'<svg viewBox="0 0 16 16"><circle cx="5" cy="9" r="2.5" fill="#3a2a1a"/><circle cx="10" cy="6" r="2.5" fill="#7a3a1a"/><circle cx="11" cy="11" r="2.5" fill="#b0702a"/></svg>',
 sugar:'<svg viewBox="0 0 16 16"><path d="M8 1L13 14H3z" fill="#e8e2d6" stroke="#8a7a5a"/></svg>',
 gold:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#e2b648" stroke="#9a7212"/></svg>',
 alum:'<svg viewBox="0 0 16 16"><path d="M8 1l6 4v6l-6 4-6-4V5z" fill="#d9e6f0" stroke="#6a8aa0"/></svg>',
 book:'<svg viewBox="0 0 16 16"><path d="M1 3h6l1 1 1-1h6v10H9l-1 1-1-1H1z" fill="#fff" stroke="#5a3d2a"/></svg>',
 num:'<svg viewBox="0 0 16 16"><text x="8" y="12.5" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">0</text></svg>'};
/* [icon, label, note, the place on the map it came through] */
const CHIPS={
 goods:[['silk','Silk','Silk from China and Persia came by caravan along the Silk Road to the Black Sea, where Genoese and Venetian ships loaded it at Caffa.','caffa'],
  ['spice','Pepper and spices','Pepper, cinnamon, ginger, cloves and nutmeg from India and the Spice Islands came up the Red Sea to Alexandria. Venice bought most of them and sold them on across Europe at a huge profit.','alexandria'],
  ['sugar','Sugar and cotton','Sugar cane grew in the crusader states and on Cyprus, and Syria sent raw cotton for Italy’s weavers.','damascus'],
  ['gold','Wax and gold','Wax for candles came from Bugia in North Africa, and gold carried across the Sahara. The French word for a candle, <i>bougie</i>, comes from the town’s name.','bejaia'],
  ['alum','Alum','Alum, a mineral mined at Phocaea in Asia Minor, fixed the dyes in cloth. Florence’s great wool industry could not work without it, and Genoese merchants controlled the mines.','phocaea']],
 ideas:[['book','Marco Polo’s travels','In 1271 the Venetian Marco Polo sailed to Acre and set out from there with his father and uncle for China. His book of travels, dictated in a Genoese prison in 1298, showed Europeans a world far bigger than they had known.','acre'],
  ['book','Paper','Paper, made from linen rags, came from the Arab world: Europeans called the best kind Damascus paper. By the 1270s Italians made their own at Fabriano, which still makes paper today.','damascus'],
  ['num','Arabic numerals','Leonardo Fibonacci, son of a Pisan merchant at Bugia, learned the Hindu–Arabic numerals there, zero included. His book of 1202 taught Italian merchants to calculate with them.','bejaia'],
  ['book','Greek books','Greek books by Plato, Aristotle and many others came from Constantinople, and Greek teachers with them: in 1397 Florence hired Manuel Chrysoloras to teach Greek, the first such teacher in the West for centuries.','constantinople']]};
const S2=[
 {lab:'1000s',yr:'Before 1095',h:'A sea divided',p:'The eastern Mediterranean belonged to the Byzantine Empire and to Muslim rulers. Italian merchants traded there on a small scale: in 1082 the Byzantine emperor gave Venice a quarter of its own in Constantinople and freedom from his taxes.',ft:'Before 1095: a sea split between Byzantine and Muslim rulers',why:'Italian traders were only guests in other people’s ports. They needed a way in.'},
 {lab:'1095',yr:'1095–1099',h:'The First Crusade',p:'In 1095 Pope Urban II called on Christians to win back Jerusalem. The crusaders marched by land and took it in 1099, then set up crusader states along the coast. Fleets from Genoa, Pisa and Venice brought men and supplies, and were paid with streets, warehouses and markets of their own in the ports.',ft:'1095 to 1099: the First Crusade, carried and supplied by Italian fleets',why:'In return Genoa, Pisa and Venice got quarters of their own in the ports of the East. This is how the Crusades reopened the Mediterranean to Italian trade.'},
 {lab:'1204',yr:'1204',h:'Venice takes its share',p:'Venice built the fleet for the Fourth Crusade, which in 1204 attacked Constantinople instead of the Holy Land. Venice took three-eighths of the city and a chain of ports and islands along the way, among them Modon, Negroponte and Crete.',ft:'1204: Venice takes a chain of ports on the way to Constantinople',why:'Venice now controlled the sea road to Constantinople, with a harbour of its own at every stage.'},
 {lab:'1261',yr:'1261',h:'Genoa’s Black Sea',p:'In 1261 Genoa helped the Byzantines win Constantinople back, and was paid with the trade of the Black Sea. At Caffa, its colony in Crimea, Genoese merchants met the caravans of the Silk Road, which brought silk from as far away as China.',ft:'1261: Genoa reaches the Black Sea and the Silk Road',why:'Italian merchants now met the caravans from Asia themselves, with no middleman in between.'},
 {lab:'1291',yr:'1291',h:'All routes lead to three ports',p:'The crusaders lost Acre, their last city, in 1291, but trade went on. Galleys sailed to Alexandria, Beirut and Caffa, and the main routes from the East all ended in three Italian ports: Venice, Genoa and Pisa.',ft:'1291: the routes from the East end in Venice, Genoa and Pisa',why:'Anyone in Europe who wanted silk, spices or cotton now had to buy from an Italian.'},
 {lab:'1300s',yr:'1300s',h:'Resold across Europe',p:'From the ports the goods went on: by mule over the Alps to the fairs of Champagne and the cities of Germany, and from 1277 by sea, in Genoese galleys, to Bruges and London. The profits made Italian towns the richest in Europe.',ft:'The 1300s: Italian merchants resell the goods all over Europe',why:'Buying in the East and selling in the West made Italy’s towns the richest in Europe, and books and ideas came with the goods. That wealth paid for the Renaissance.'}];
ov2.innerHTML=lbF(M,[['lblMed','Mediterranean Sea','sea'],['lblBlack','Black Sea','sea'],['lblAtl','Atlantic Ocean','sea opt'],['lblByz','Byzantine Empire','reg'],
  ['lblFr','France','reg opt'],['lblHRE','Holy Roman Empire','reg opt'],['lblAfr','North Africa','reg opt'],['lblCrus','Crusader states','k cr','1-3']])
 +mkF(M,'venice','Venice',{cls:'cap'})+mkF(M,'genoa','Genoa',{cls:'cap',a:'l'})+mkF(M,'pisa','Pisa',{cls:'cap',a:'b'})+mkF(M,'constantinople','Constantinople',{a:'l'})
 +mkF(M,'amalfi','Amalfi',{attrs:'data-s="0"'})+mkF(M,'clermont','Clermont',{a:'l',attrs:'data-s="1"'})+mkF(M,'jerusalem','Jerusalem',{a:'l',attrs:'data-s="1-3"'})
 +mkF(M,'antioch','Antioch',{a:'l',attrs:'data-s="1-3"'})+mkF(M,'acre','Acre',{a:'l',attrs:'data-s="1-3"'})+mkF(M,'acre','Acre falls',{a:'l',war:true,attrs:'data-s="4"'})
 +mkF(M,'candia','Crete',{a:'b',attrs:'data-s="2-5"'})+mkF(M,'modon','Modon',{a:'l',attrs:'data-s="2-3"'})+mkF(M,'negroponte','Negroponte',{a:'l',attrs:'data-s="2-3"'})
 +mkF(M,'caffa','Caffa',{a:'l',attrs:'data-s="3-5"'})+mkF(M,'alexandria','Alexandria',{a:'l',attrs:'data-s="4-5"'})+mkF(M,'beirut','Beirut',{a:'l',attrs:'data-s="4-5"'})
 +mkF(M,'bruges','Bruges',{attrs:'data-s="5"'})+mkF(M,'london','London',{a:'b',attrs:'data-s="5"'})+mkF(M,'troyes','Champagne fairs',{a:'b',attrs:'data-s="5"'})+mkF(M,'augsburg','Augsburg',{attrs:'data-s="5"'})
 +'<span class="mk orig" id="orig" hidden><em></em></span>';
/* the place name goes beside the ring unless a marker there already names it */
const ORIG={caffa:['Caffa','l'],alexandria:['Alexandria','r'],damascus:['Damascus','l'],bejaia:['Bugia','r'],phocaea:['Phocaea','r'],acre:['Acre','l'],constantinople:['Constantinople','r']};
/* goods and ideas: chips under the map; the one picked rings the place it came through */
let mode2='goods';
const chips=$('#chips'),orig=$('#orig');
function setChips(){
  chips.innerHTML=CHIPS[mode2].map((it,i)=>`<button class="chip" data-i="${i}" aria-pressed="false">${IC[it[0]]}${it[1]}</button>`).join('');
  orig.hidden=true;
}
$('#mode2').addEventListener('click',e=>{
  const s=e.target.closest('button');if(!s||s.dataset.m===mode2)return;
  mode2=s.dataset.m;$$('#mode2 button').forEach(x=>x.setAttribute('aria-pressed',x===s));setChips();
  note(cap2,mode2==='goods'?{h:'Goods from the East',p:'Tap each one to see where the ships picked it up.'}:{h:'Ideas came too',p:'Along with silk and spices came new knowledge. Tap each one.'});
});
chips.addEventListener('click',e=>{
  const c=e.target.closest('.chip');if(!c)return;
  const it=CHIPS[mode2][+c.dataset.i];
  $$('.chip',chips).forEach(x=>x.setAttribute('aria-pressed',x===c));
  const [nm,side]=ORIG[it[3]],named=$$(`.mk[data-k="${it[3]}"]`,ov2).some(m=>m!==orig&&!m.classList.contains('off'));
  $('em',orig).textContent=nm;$('em',orig).hidden=named;orig.className='mk orig a-'+side;
  orig.setAttribute('style',atF(M,it[3]));orig.hidden=false;orig.classList.remove('ping');void orig.offsetWidth;orig.classList.add('ping');
  note(cap2,{h:it[1],p:it[2]});
});
setChips();
yearTrack($('#track2'),$('#play2'),S2,i=>{
  for(const p of $$('.rt',map2)){const v=(RVIS[p.dataset.r]||[])[i]||0;p.classList.toggle('on',v>0);p.classList.toggle('dim',v>0&&v<1)}
  for(let k=0;k<6;k++)map2.classList.toggle('s'+k,k===i);
  showStops(ov2,i);
  $$('.mk[data-s]',ov2).forEach(m=>{const a=+m.dataset.s.split('-')[0];m.classList.toggle('new',a===i)});
  $$('.chip',chips).forEach(x=>x.setAttribute('aria-pressed','false'));orig.hidden=true;
  note(cap2,S2[i]);
});

/* ---------- slide 3: Italy's states ---------- */
const I=D.it,map3=$('#map3');
buildMap(map3,I,'landIt','clipIt',`<path class="rg north" d="${I.reg.north}"/><path class="rg papal" d="${I.reg.papal}"/><path class="rg south" d="${I.reg.south}"/>`);
$('svg',map3).insertAdjacentHTML('beforeend','<g class="riv">'+Object.values(I.rivers).map(d=>`<path d="${d}"/>`).join('')+'</g>');
const TYPE={rep:'var(--rep)',lord:'var(--lord)',pope:'var(--pope)',king:'var(--king)'};
const STATES=[
 ['florence','Florence','rep','r','Florence: the leading republic','A republic of merchants, bankers and craftsmen, run through its guilds. With perhaps 100,000 people before the Black Death it was one of the biggest cities in Europe, and its gold florin was trusted everywhere.'],
 ['venice','Venice','rep','r','Venice: a republic of merchants','Ruled by an elected doge, who served for life but was watched by councils so that he could never become a king. After 1297 only families already in the Great Council could govern: an oligarchy of a few hundred merchant families.'],
 ['genoa','Genoa','rep','l','Genoa: a republic of sea traders','Venice’s great rival at sea. Its merchant families fought each other so often that from 1339 the city elected a doge, like Venice’s, to keep the peace.'],
 ['milan','Milan','lord','l','Milan: from free city to duchy','In 1176 Milan and the Lombard League of cities beat the German emperor, Frederick Barbarossa, at Legnano, and won the right to govern themselves. Later one family, the Visconti, took power, and in 1395 became dukes. Not every city stayed a republic.'],
 ['siena','Siena','rep','r','Siena: the government of the Nine','From 1287 to 1355 Siena was run by a council of nine merchants, changed every two months. They had their town hall painted with frescoes of good and bad government (1338–39), showing what a well-run city looks like.'],
 ['rome','Rome','pope','r','Rome and the Papal States','The pope claimed to rule central Italy. But from 1309 to 1377 the popes lived at Avignon, in France, and the cities of the Papal States largely governed themselves or fell to local lords.'],
 ['naples','Naples','king','r','The kingdoms of the south','Southern Italy and Sicily stayed kingdoms, ruled by French and Spanish royal families through their barons. Here, unlike the north, lords and peasants on great estates remained the rule.']];
const SMALL=[['pisa','Pisa','rep','l'],['lucca','Lucca','rep','t'],['bologna','Bologna','lord','r'],['verona','Verona','lord','l'],['mantua','Mantua','lord','b'],['ferrara','Ferrara','lord','r'],['padua','Padua','lord','t'],['palermo','Palermo','king','r']];
const ov3=$('.ov',map3),cap3=$('#cap3');
ov3.innerHTML=lbF(I,[['lblTyr','Tyrrhenian Sea','sea'],['lblAdr','Adriatic Sea','sea'],['lblLig','Ligurian Sea','sea opt'],['lblIon','Ionian Sea','sea opt'],['lblHRE','Holy Roman Empire','reg'],['lblFr','France','reg opt'],
  ['lblPap','Papal States','reg'],['lblNap','Kingdom of Naples','reg'],['lblSic','Kingdom of Sicily','reg']])
 +SMALL.map(([k,n,t,a])=>`<span class="mk dot opt a-${a}" style="${atF(I,k)};--c:${TYPE[t]}"><i></i><em>${n}</em></span>`).join('')
 +`<span class="mk war lgn a-t" style="${atF(I,'legnano')}"><i>${SWORDS}</i><em>Legnano, 1176</em></span>`
 +STATES.map(([k,n,t,a],i)=>`<button class="city a-${a}" data-i="${i}" aria-pressed="false" style="${atF(I,k)};--c:${TYPE[t]}"><i></i><em>${n}</em></button>`).join('');
ov3.addEventListener('click',e=>{
  const b=e.target.closest('.city');if(!b)return;const s=STATES[+b.dataset.i];
  $$('.city',ov3).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');
  map3.classList.toggle('milan',s[0]==='milan');
  note(cap3,{h:s[4],p:s[5]});
});

/* ---------- slide 4: drawing the Signoria ---------- */
const palace=$('#palace'),cap4=$('#cap4');
const BAGS=[{x:650,q:'Santo Spirito'},{x:718,q:'Santa Croce'},{x:786,q:'Santa Maria Novella'},{x:854,q:'San Giovanni'},{x:926,q:'Gonfaloniere',g:1}];
const bag=(x,c)=>`<g transform="translate(${x},450)"><path d="M-22,0C-30,-14 -26,-38 -12,-46L-8,-54H8L12,-46C26,-38 30,-14 22,0Z" fill="${c}"/><path d="M-11,-47Q0,-42 11,-47" stroke="#3d2614" stroke-width="3" fill="none"/><path d="M-8,-54L-4,-62M8,-54L4,-62" stroke="#3d2614" stroke-width="2.5"/><path d="M-14,-30Q0,-22 14,-30" stroke="#0002" stroke-width="3" fill="none"/></g>`;
$('svg',palace).innerHTML=`
<defs><linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d8ec"/><stop offset="1" stop-color="#f4e5c6"/></linearGradient>
 <pattern id="rust" width="44" height="22" patternUnits="userSpaceOnUse"><rect width="44" height="22" fill="#c9a66b"/><path d="M0 21.5h44M22 0v11M0 11h44M0 11v11M44 11v11" stroke="#a9864e" stroke-width="1.4"/><path d="M3 4h16M25 15h16" stroke="#d6b77f" stroke-width="2"/></pattern></defs>
<rect width="1000" height="620" fill="url(#skyP)"/>
<path d="M0,430H120V400L150,385L180,400V430H520V390L560,370L600,390V420H1000V620H0Z" fill="#dcb98e"/><path d="M0,430H120M520,420H1000" stroke="#a9563a" stroke-width="6"/>
<g data-k="pal">
 <path d="M140,560V262H480V560Z" fill="url(#rust)"/>
 <path d="M128,262H492V214H128Z" fill="#c29d60"/>${range(15,i=>`<path d="M${132+i*24},262V250A12,12 0 0 1 ${156+i*24},250V262" fill="#8d6a3a"/>`)}
 ${range(9,i=>`<g transform="translate(${158+i*38},236)"><path d="M-8,-9H8V2C8,8 0,11 0,11S-8,8 -8,2Z" fill="${['#c4302a','#f2eee2','#2f5ea8','#c4302a','#f2eee2','#2f5ea8','#c4302a','#f2eee2','#2f5ea8'][i]}" stroke="#6a4a22"/></g>`)}
 ${range(16,i=>`<rect x="${130+i*23}" y="196" width="14" height="18" fill="#c29d60"/>`)}
 ${[318,430].map(y=>range(5,i=>{const cx=172+i*69;return `<path d="${arch(cx-22,44,y-58,y)}" fill="#efe6d2"/><path d="${arch(cx-17,34,y-52,y-4)}" fill="#3d3024"/><path d="M${cx},${y-40}V${y-4}" stroke="#efe6d2" stroke-width="3"/>`})).join('')}
 <path d="${arch(232,48,492,560)}" fill="#4a3424"/><path d="${arch(226,60,486,560)}" fill="none" stroke="#b08e57" stroke-width="5"/>
 <path d="M120,560H500V576H120Z" fill="#b89a6a"/><path d="M110,576H510V590H110Z" fill="#a8895a"/>
 <path d="M288,196V96H336V196Z" fill="url(#rust)"/><path d="M278,96H346V74H278Z" fill="#c29d60"/>${range(4,i=>`<path d="M${280+i*17},74L${282+i*17},58L${287+i*17},64L${292+i*17},58L${294+i*17},74Z" fill="#c29d60"/>`)}
 <path d="M294,58V30H330V58" fill="none" stroke="#c29d60" stroke-width="5"/><path d="M290,30H334L312,8Z" fill="#a9563a"/>
 <path d="M312,8V-6" stroke="#6a4a22" stroke-width="2"/><path d="M312,-4L378,8L312,20Z" fill="#2f5ea8" transform="translate(0,4)"/><text x="340" y="19" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="700" fill="#e2b648" letter-spacing=".5">LIBERTAS</text>
 <path d="M304,52Q312,36 320,52Z" fill="#7a5a22"/></g>
${person(160,606,1.6,'#2f4a6a')}${person(186,610,1.5,'#7a2d17','#e0b48a','#7a2d17')}${person(420,606,1.6,'#5a6a3a')}${person(452,612,1.4,'#8a6a3a')}${person(560,612,1.5,'#3a3a3a','#e0b48a','#3a2a1a')}
<g data-k="table"><path d="M610,450H970V468H610Z" fill="#6a2a20"/><path d="M610,468H970V520H610Z" fill="#7d3427"/><path d="M620,468v130M960,468v130" stroke="#4a2a18" stroke-width="10"/>
 ${person(800,446,2.2,'#2a2420','#e0b48a','#9a2a1d')}
 ${BAGS.map((b,i)=>bag(b.x,b.g?'#5a2a14':['#8b5a2b','#7b4e26','#946233','#83552a'][i])).join('')}
 <path d="M926,404l-6,-10h12z" fill="#e2b648"/></g>
<g id="slips">${range(9,i=>{const b=BAGS[i===0?4:1+Math.floor((i-1)/2)-1];return `<rect class="slip" data-i="${i}" x="${b.x-9}" y="398" width="18" height="12" rx="2" fill="#fbf6ea" stroke="#9a8b6c" opacity="0"/>`})}</g>`;
const ov4=$('.ov',palace);
ov4.innerHTML=BAGS.map((b,i)=>`<span class="lbx opt" style="${xy(b.x,i%2?552:526,1000,620)};font-size:12px">${b.q.replace('Santa Maria ','S.M. ').replace('Santo ','S. ').replace('Santa ','S. ').replace('San ','S. ')}</span>`).join('')
 +'<button class="act" id="drawBtn" style="left:70%;top:13%">Draw the names</button>';
const seats=$('#seats');
const ROLE=['Gonfaloniere of Justice','Prior · Santo Spirito','Prior · Santo Spirito','Prior · Santa Croce','Prior · Santa Croce','Prior · Santa Maria Novella','Prior · Santa Maria Novella','Prior · San Giovanni','Prior · San Giovanni'];
seats.innerHTML=ROLE.map((r,i)=>`<li class="${i?'':'gf'}"><small>${r}</small><b>…</b><span>&nbsp;</span></li>`).join('');
const FIRST=['Piero','Giovanni','Francesco','Niccolò','Bernardo','Antonio','Lorenzo','Filippo','Jacopo','Tommaso','Matteo','Luca','Andrea','Simone','Agnolo','Bartolomeo','Domenico','Neri'];
const FAM=['Albizzi','Medici','Strozzi','Rucellai','Capponi','Pitti','Soderini','Ridolfi','Corsini','Alberti','Acciaiuoli','Guicciardini','Pazzi','Tornabuoni','Salviati','Valori','Niccolini','Vettori','Davanzati','Castellani','Serristori','Peruzzi'];
const MAJOR=['Judges and Notaries','Cloth Merchants','Bankers','Wool','Silk','Doctors and Apothecaries','Furriers'];
const MINOR=['Butchers','Shoemakers','Smiths','Masons','Linen-makers','Wine-sellers','Innkeepers','Oil-sellers','Tanners','Armourers','Locksmiths','Carpenters','Bakers','Strap-makers'];
const FATHER=['Bartolo','Piero','Jacopo','Cristofano','Nanni','Michele','Benedetto','Paolo','Giusto','Stefano'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const REASON=['he owes taxes to the city','he held office too recently','he is under 30'];
let drawing=false,round=0;const timers4=[];
const later=(fn,ms)=>timers4.push(setTimeout(fn,ms));
Story.onLeave(()=>{timers4.forEach(clearTimeout);timers4.length=0;drawing=false;$('#drawBtn').disabled=false;$$('.slip',palace).forEach(s=>{s.classList.remove('fly');s.style.transform='';s.setAttribute('opacity','0')})});
function person4(minor){
  if(minor)return {n:`${pick(FIRST)} di ${pick(FATHER)}`,fam:null,g:pick(MINOR),minor:true};
  const fam=pick(FAM);return {n:`${pick(FIRST)} ${fam==='Medici'?'de’ ':''}${fam}`,fam,g:pick(MAJOR)};
}
function fill(li,p,struck){
  li.className=(li.className.includes('gf')?'gf ':'')+(struck?'struck':'full');
  $('b',li).textContent=p.n;
  $('span',li).innerHTML=struck?`Struck out: ${struck}`:`${p.g}${p.minor?'<span class="mn">minor guild</span>':''}`;
}
$('#drawBtn').addEventListener('click',()=>{
  if(drawing)return;drawing=true;$('#drawBtn').disabled=true;round++;
  const lis=$$('li',seats);lis.forEach(li=>{li.className=li.className.includes('gf')?'gf':'';$('b',li).textContent='…';$('span',li).innerHTML='&nbsp;'});
  /* decide the whole draw first: two prior seats go to the minor guilds, one man per family,
     and one name drawn is thrown out and drawn again */
  const minorSeats=new Set();while(minorSeats.size<2)minorSeats.add(1+Math.floor(Math.random()*8));
  const used=new Set(),fresh=minor=>{let p=person4(minor);while(p.fam&&used.has(p.fam))p=person4(false);if(p.fam)used.add(p.fam);return p};
  const picks=ROLE.map((r,i)=>fresh(minorSeats.has(i)));
  const bad=2+Math.floor(Math.random()*7),fams=picks.slice(0,bad).filter(p=>p.fam).map(p=>p.fam);
  let struck,why;
  if(!picks[bad].minor&&fams.length&&Math.random()<.5){const f=pick(fams);struck={n:`${pick(FIRST)} ${f==='Medici'?'de’ ':''}${f}`};why='a man of his family was already drawn'}
  else{struck=person4(picks[bad].minor);why=pick(REASON)}
  const gap=RM?250:520;
  ROLE.forEach((r,i)=>later(()=>{
    const s=$(`.slip[data-i="${i}"]`,palace);s.style.transition='none';s.style.transform='';s.classList.remove('fly');s.setAttribute('opacity','1');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{const bx=+s.getAttribute('x');s.style.transition='';s.style.transform=`translate(${256-bx}px,104px) rotate(${(i%2?1:-1)*20}deg)`;s.classList.add('fly')}));
    if(i===bad){fill(lis[i],struck,why);later(()=>fill(lis[i],picks[i]),RM?400:1100)}
    else fill(lis[i],picks[i]);
  },i*gap));
  later(()=>{drawing=false;$('#drawBtn').disabled=false;$('#drawBtn').textContent='Draw the next two months';
    note(cap4,{h:round===1?'The new Signoria':`Signoria number ${round}`,p:`These nine will live in the palace and govern Florence for the next two months. One name was drawn and thrown out: ${why}. Six priors come from the seven major guilds and two from the fourteen minor ones.`})},ROLE.length*gap+(RM?500:1300));
});

/* ---------- slide 5: the balance ---------- */
const scale=$('#scale'),cap5=$('#cap5');
const PX=500,PY=430,ARM=330;
const ICON={
 birth:'<path d="M-13,-14H13V2C13,12 0,17 0,17S-13,12 -13,2Z" fill="#2f5ea8" stroke="#e2b648" stroke-width="2.5"/><path d="M-13,-2L0,-12L13,-2" stroke="#e2b648" stroke-width="3" fill="none"/>',
 sword:'<path d="M0,-17V11" stroke="#e8e8f0" stroke-width="4"/><path d="M-9,8H9" stroke="#e2b648" stroke-width="4" stroke-linecap="round"/><path d="M0,11V17" stroke="#7a4b2a" stroke-width="4"/><circle cy="18" r="2.6" fill="#e2b648"/>',
 oath:'<path d="M-14,4C-14,-6 -6,-12 0,-14C6,-12 14,-6 14,4L8,12H-8Z" fill="#e0b48a" stroke="#7a4b2a" stroke-width="1.5"/><path d="M-6,8V-6M0,8V-10M6,8V-6" stroke="#7a4b2a" stroke-width="1.5"/><path d="M-16,10H16" stroke="#e2b648" stroke-width="3"/>',
 coin:'<circle r="15" fill="#e2b648" stroke="#9a7212" stroke-width="2"/><path d="M0,-9V8M0,-2C-6,-8 -9,-2 -6,2M0,-2C6,-8 9,-2 6,2M-5,8H5" stroke="#8a5a0a" stroke-width="2" fill="none"/>',
 talent:'<path d="M0,-16L-10,14M0,-16L10,14" stroke="#f1eadb" stroke-width="3.5" stroke-linecap="round"/><circle cy="-15" r="3.5" fill="#e2b648"/><path d="M-6,4Q0,8 6,4" stroke="#e2b648" stroke-width="2.5" fill="none"/>',
 assert:'<path d="M-8,16V-16" stroke="#f1eadb" stroke-width="3"/><path d="M-6,-16H14L8,-8L14,0H-6Z" fill="#e2b648"/>',
 laurel:'<path d="M-4,15C-16,8 -16,-8 -6,-16M4,15C16,8 16,-8 6,-16" stroke="#9ac46a" stroke-width="3.5" fill="none"/>'+[-1,1].map(s=>[[-11,6],[-13,-2],[-10,-10]].map(([x,y])=>`<ellipse cx="${s*x}" cy="${y}" rx="4" ry="2" fill="#9ac46a" transform="rotate(${s*-50} ${s*x} ${y})"/>`).join('')).join('')};
const WL=[['oath','Lord and vassal'],['sword','Military power'],['birth','Noble birth']];
const WR=[['coin','Wealth from trade'],['talent','Talent'],['assert','Assertion'],['laurel','Achievement']];
const tablet=(i,[ic,t],side)=>{const y=-60-i*54,c=side?'#1d6b5a':'#4a5068';
  return `<g class="wt" data-w="${side?'r':'l'}${i}"><rect x="-140" y="${y}" width="280" height="48" rx="9" fill="${c}" stroke="#e2b648" stroke-width="2.5"/><g transform="translate(-106,${y+24})">${ICON[ic]}</g><text x="-76" y="${y+32}" fill="#fff">${t}</text><path class="x" d="M-128,${y+24}H128" stroke="#b0432a" stroke-width="4"/></g>`};
const plate=(side)=>`<g class="pan" id="pan${side?'R':'L'}"><path d="M-6,0V-12H6V0Z" fill="#8a6a2a"/><path d="M-140,-12H140L130,-2H-130Z" fill="#c9a24a" stroke="#8a6a2a" stroke-width="2"/>${(side?WR:WL).map((w,i)=>tablet(i,w,side)).join('')}</g>`;
$('svg',scale).innerHTML=`
<defs><linearGradient id="wallS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efe2"/><stop offset="1" stop-color="#e9dbc0"/></linearGradient></defs>
<rect width="1000" height="600" fill="url(#wallS)"/><rect x="14" y="14" width="972" height="572" fill="none" stroke="#c9a24a" stroke-width="3"/><rect x="24" y="24" width="952" height="552" fill="none" stroke="#b0432a" stroke-width="1.5"/>
<path d="M400,590L430,556H570L600,590Z" fill="#8a6a2a"/><path d="M490,${PY}V556H510V${PY}Z" fill="#a8823a"/>
<g transform="translate(${PX - ARM},${PY - 30})">${plate(0)}</g><g transform="translate(${PX + ARM},${PY - 30})">${plate(1)}</g>
<g class="beam" id="beam" style="transform-origin:${PX}px ${PY}px"><path d="M${PX-ARM-12},${PY-8}H${PX+ARM+12}V${PY+8}H${PX-ARM-12}Z" rx="6" fill="#b8902e" stroke="#7a5a1a" stroke-width="2"/>
 ${[-1,1].map(s=>`<circle cx="${PX+s*ARM}" cy="${PY}" r="9" fill="#e2b648" stroke="#7a5a1a" stroke-width="2"/><path d="M${PX+s*ARM},${PY}V${PY-30}" stroke="#7a5a1a" stroke-width="5"/>`).join('')}</g>
<circle cx="${PX}" cy="${PY}" r="16" fill="#e2b648" stroke="#7a5a1a" stroke-width="3"/><path d="M${PX-10},${PY-40}L${PX},${PY-62}L${PX+10},${PY-40}Z" fill="#b0432a"/>`;
$('.ov',scale).innerHTML=`<span class="panl" style="${xy(170,64,1000,600)}">Feudal values<small>Europe of lords and vassals</small></span><span class="panl" style="${xy(830,64,1000,600)}">City values<small>the Italian business class</small></span>`;
const S5=[
 {lab:'1200',h:'Feudal Europe',L:[1,1,1],R:0,p:'In most of Europe a man’s place was fixed at birth. Nobles fought on horseback, held land from a lord and owed him loyalty; peasants worked the land. Worth meant birth, the sword and the oath.',ft:'About 1200: birth, the sword and the oath outweigh everything',why:'Where birth decides everything, talent has no room to rise.'},
 {lab:'1252',h:'The gold florin',L:[1,1,1],R:1,p:'In 1252 Florence struck the gold florin, which became the trusted coin of Europe’s trade. Merchants and bankers grew richer than many lords, and money began to weigh as much as a noble name.',ft:'1252: wealth from trade goes onto the scale',why:'Wealth earned in trade could now rival wealth inherited with land.'},
 {lab:'1293',h:'Nobles shut out',L:[1,1,0],R:2,p:'Florence’s Ordinances of Justice barred the old noble families, the magnates, from the city’s highest offices. To govern, a man had to belong to a guild and work at a trade.',ft:'1293: Florence shuts its nobles out of office',why:'The city had turned the feudal order upside down: a noble name now kept a man out of power.'},
 {lab:'1300s',h:'Talent and achievement',L:[0,0,0],R:4,p:'By the 1300s a business class led the cities. A man was judged by what he could do and what he had done: his skill, his nerve, his success. And these citizens looked back to ancient Rome, another city of proud citizens, as their model.',ft:'The 1300s: talent and achievement outweigh birth',why:'This is the soil in which individualism grew: a society that asked what a person could do, not who his father was.'}];
yearTrack($('#track5'),$('#play5'),S5,i=>{
  const s=S5[i],l=s.L.reduce((a,b)=>a+b,0),th=Math.max(-14,Math.min(14,(s.R-l)*5)),r=th*Math.PI/180;
  $('#beam').style.transform=`rotate(${th}deg)`;
  const dxL=ARM-ARM*Math.cos(r),dyL=-ARM*Math.sin(r);
  $('#panL').style.transform=`translate(${f1(dxL)}px,${f1(dyL)}px)`;$('#panR').style.transform=`translate(${f1(-dxL)}px,${f1(-dyL)}px)`;
  WL.forEach((w,k)=>$(`[data-w="l${k}"]`,scale).classList.toggle('fade',!s.L[k]));
  WR.forEach((w,k)=>$(`[data-w="r${k}"]`,scale).classList.toggle('out',k>=s.R));
  note(cap5,{yr:s.lab,...s});
},{al:s=>s.lab+': '+s.h});

/* ---------- slide 6: the Medici Bank ---------- */
const E=D.eu,map6=$('#map6'),cap6=$('#cap6');
buildMap(map6,E,'landEu',null);
$('svg',map6).insertAdjacentHTML('beforeend',`<path class="courier" id="courier" d="${E.letter}" pathLength="1"/>`);
const BR=[['florence','Florence',1397,'r','cap'],['rome','Rome',1397,'r'],['venice','Venice',1402,'r'],['geneva','Geneva',1424,'l'],['basel','Basel',1433,'r'],['bruges','Bruges',1439,'r'],
 ['pisa','Pisa',1442,'l'],['london','London',1446,'l'],['avignon','Avignon',1446,'l'],['milan','Milan',1452,'l']];
const ov6=$('.ov',map6);
ov6.innerHTML=lbF(E,[['lblMed','Mediterranean Sea','sea'],['lblNorth','North Sea','sea opt'],['lblAtl','Atlantic Ocean','sea opt'],['lblFr','France','reg'],['lblHRE','Holy Roman Empire','reg'],['lblEng','England','reg opt']])
 +BR.map(([k,n,y,a,c])=>`<span class="mk ${c||''} a-${a}" data-k="${k}" data-y="${y}" style="${atF(E,k)}"><i></i><em>${n}</em></span>`).join('')
 +'<svg class="env" id="env" viewBox="0 0 34 24" style="position:absolute"><rect x="1" y="1" width="32" height="22" rx="2" fill="#fbf6ea" stroke="#8a6a3a" stroke-width="1.5"/><path d="M1 2l16 12L33 2" fill="none" stroke="#8a6a3a" stroke-width="1.5"/><circle cx="17" cy="14" r="4" fill="#b0432a"/></svg>'
 +'<button class="act" id="sendBtn" style="left:19%;top:92%">Send money by letter</button>';
const S6=[
 {y:1397,lab:'1397',h:'A bank is founded',ft:'1397: the Medici Bank opens in Florence and Rome',p:'Giovanni di Bicci de’ Medici opened his bank in Florence, with a branch in Rome. As bankers to the pope, collecting and moving the Church’s money from all over Europe, the Rome branch earned about half of all the bank’s profits.',why:'Serving the pope gave the bank customers in every country of Europe.'},
 {y:1433,lab:'1402–33',h:'Where trade and the Church gather',ft:'1402 to 1433: branches in Venice, Geneva and Basel',p:'Branches followed in Venice (1402), for the trade with the East and with Germany; at the fairs of Geneva (1424), where merchants from all over Europe met four times a year; and at Basel (1433), where a great council of the Church was meeting. Cosimo de’ Medici ran the bank from 1429.',why:'The bank went wherever money changed hands, so that merchants and churchmen could pay in one city and collect in another.'},
 {y:1446,lab:'1439–46',h:'North to Bruges and London',ft:'1439 to 1446: the bank reaches the North Sea',p:'A branch opened at Bruges (1439), the great market of northern Europe, and one in London (1446), to buy English wool for Florence’s weavers. Pisa opened in 1442 and Avignon in 1446.',why:'Florence’s cloth trade and its bank now fed each other: the wool came in through the same network that moved the money.'},
 {y:1452,lab:'1452',h:'The largest bank in Europe',ft:'1452: ten offices, from Rome to London',p:'A branch opened in Milan, after Cosimo helped Francesco Sforza become its duke. By now the Medici Bank was the largest in Europe, and Cosimo the richest man in Florence.',why:'This is the wealth that paid for Florence’s buildings, books and painters. On the next slide Cosimo begins to spend it.'}];
const t6=yearTrack($('#track6'),$('#play6'),S6,i=>{
  const Y=S6[i].y,P=i?S6[i-1].y:0;
  for(const m of $$('.mk[data-y]',ov6)){const y=+m.dataset.y;m.hidden=y>Y;m.classList.toggle('new',y>P&&y<=Y);m.classList.remove('paid')}
  note(cap6,{yr:S6[i].lab,...S6[i]});
},{label:s=>s.lab,al:s=>s.lab+': '+s.h,pace:2200});
let raf6=0;
const stop6=()=>{cancelAnimationFrame(raf6);map6.classList.remove('sending');$('#sendBtn').disabled=false};
Story.onLeave(stop6);
$('#sendBtn').addEventListener('click',()=>{
  if(t6.cur()<2)t6.go(2);
  stop6();
  const path=$('#courier'),env=$('#env'),L=path.getTotalLength(),T=RM?1200:4200,t0=performance.now();
  $('#sendBtn').disabled=true;map6.classList.add('sending');
  note(cap6,{h:'A bill of exchange',p:'A Florentine cloth maker owes a London wool merchant. Instead of sending gold over the Alps, where robbers and soldiers wait, he pays florins into the Medici bank in Florence. A letter rides north to the Medici branch in London…'});
  const step=now=>{
    const k=Math.min(1,(now-t0)/T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,pt=path.getPointAtLength(e*L),[x,y]=pct(E.v,[pt.x,pt.y]);
    env.style.left=x+'%';env.style.top=y+'%';
    if(k<1){raf6=requestAnimationFrame(step);return}
    $('#sendBtn').disabled=false;$('.mk[data-k="london"]',ov6).classList.add('paid');
    note(cap6,{h:'Paid in London',p:'…and the London branch pays the wool merchant in English pounds. Only paper travelled, and the bank earned a fee on the exchange. Letters like this let the Medici move money across Europe without moving a coin.'});
  };
  raf6=requestAnimationFrame(step);
});

/* ---------- slide 7: Florence fills with art ---------- */
const city=$('#city'),cap7=$('#cap7');
const roofs=(y0,y1,n,seed)=>range(n,i=>{const x=i*(1000/n)+((i*seed)%7)*3-4,w=1000/n+8,h=24+((i*seed*3)%5)*9,y=y0+((i*seed)%4)*(y1-y0)/4;
  return `<path d="M${f1(x)},${f1(y+h)}V${f1(y+8)}L${f1(x+w/2)},${f1(y)}L${f1(x+w)},${f1(y+8)}V${f1(y+h)}Z" fill="${['#e8d2a8','#dfc193','#ead9b6','#d9b98a'][(i*seed)%4]}"/><path d="M${f1(x-2)},${f1(y+9)}L${f1(x+w/2)},${f1(y)}L${f1(x+w+2)},${f1(y+9)}" stroke="#b9603a" stroke-width="5" fill="none"/>`+(w>30?`<rect x="${f1(x+w*.3)}" y="${f1(y+16)}" width="5" height="7" fill="#6a5040"/><rect x="${f1(x+w*.62)}" y="${f1(y+16)}" width="5" height="7" fill="#6a5040"/>`:'')});
const marble=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f3efe6"/>`+range(Math.floor(w/14),i=>`<rect x="${x+4+i*14}" y="${y+4}" width="8" height="${h-8}" fill="none" stroke="#5f8a6a" stroke-width="1.6"/>`);
const rustic=(x,y,w,h,rows)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c9a66b"/>`+range(rows,i=>`<path d="M${x},${f1(y+(i+1)*h/rows)}H${x+w}" stroke="#a5824a" stroke-width="1.5"/>`)+range(rows,r=>range(Math.ceil(w/26),c=>`<rect x="${x+6+c*26}" y="${f1(y+r*h/rows+h/rows*.3)}" width="7" height="${f1(h/rows*.45)}" rx="3" fill="#5a4630"/>`));
$('svg',city).innerHTML=`
<defs><linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d8ec"/><stop offset="1" stop-color="#f6e6c8"/></linearGradient>
 <linearGradient id="arno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9fa0"/><stop offset="1" stop-color="#4f7f82"/></linearGradient></defs>
<rect width="1000" height="560" fill="url(#skyF)"/>
<path d="M0,250C90,200 200,190 300,176S520,170 620,186C700,196 780,164 860,170S960,196 1000,206V340H0Z" fill="#a9b98f"/>
${cypress(240,190,34)}${cypress(254,192,26)}${cypress(800,178,30)}<path d="M610,186h40v-14h-40z" fill="#efe3c6"/><path d="M606,172L630,160L654,172Z" fill="#b9603a"/>
${roofs(300,350,30,7)}
<g class="bld" data-s="0" data-u="4"><path d="M60,380V290H150V380Z" fill="#e6d3ad"/><path d="M60,290L105,250L150,290Z" fill="#d7bd8c"/><circle cx="105" cy="278" r="9" fill="#f3efe6" stroke="#5f8a6a" stroke-width="2"/></g>
<g class="bld" data-s="4" data-p="r" data-k="smn"><path d="M56,380V290H154V380Z" fill="#f3efe6"/>${range(6,i=>`<path d="M${62+i*16},380V${i%5?300:296}" stroke="#5f8a6a" stroke-width="2.4"/>`)}<path d="M56,300H154" stroke="#5f8a6a" stroke-width="3"/>
 <path d="M76,300V262H134V300Z" fill="#f3efe6" stroke="#5f8a6a" stroke-width="2"/><path d="M56,300C66,286 70,280 76,276M154,300C144,286 140,280 134,276" stroke="#5f8a6a" stroke-width="5" fill="none"/>
 <path d="M72,262L105,240L138,262Z" fill="#f3efe6" stroke="#5f8a6a" stroke-width="2.5"/><circle cx="105" cy="281" r="9" fill="#e8d6a0" stroke="#5f8a6a" stroke-width="2"/><path d="M62,295H148" stroke="#b0432a" stroke-width="2" stroke-dasharray="3 2"/></g>
<path d="M156,380V236H170V380Z" fill="#c9a66b"/><path d="M154,236L163,222L172,236Z" fill="#b9603a"/>
<g class="bld" data-s="4" data-p="r" data-k="ruc">${`<rect x="178" y="312" width="78" height="68" fill="#d9c49a"/>`+range(3,r=>range(4,c=>`<path d="M${184+c*19},${f1(324+r*20)}v-6a4,4 0 0 1 8,0v6z" fill="#5a4630"/><path d="M${181+c*19},${f1(312+r*22)}V${f1(334+r*22)}" stroke="#bfa778" stroke-width="2"/>`))}<path d="M176,312H258M176,334H258M176,356H258" stroke="#bfa778" stroke-width="2.5"/></g>
<g class="bld" data-s="0" data-u="3"><path d="M268,380V318H352V380Z" fill="#d7bd8c"/><path d="M268,318L310,296L352,318Z" fill="#b9603a"/></g>
<g class="bld" data-s="3" data-p="m" data-k="slz"><path d="M262,380V300H360V380Z" fill="#d9b98a"/><path d="M258,302L311,272L364,302Z" fill="#b9603a"/><path d="M262,330L300,316H322L360,330" stroke="#c8a676" stroke-width="3" fill="none"/>
 <path d="M340,300V286H372V300Z" fill="#efe3c6"/><path d="M338,288A18,14 0 0 1 374,288Z" fill="#b9603a"/><path d="M356,274v-6" stroke="#efe3c6" stroke-width="4"/></g>
<g class="bld" data-s="3" data-p="m" data-k="smk"><path d="M394,300V264H446V300Z" fill="#e8d6b0"/><path d="M390,266L420,250L450,266Z" fill="#b9603a"/><path d="M446,300V236H456V300Z" fill="#d7bd8c"/><path d="M444,236L451,226L458,236Z" fill="#b9603a"/></g>
<g class="bld" data-s="3" data-p="m" data-k="pmed">${rustic(368,312,92,68,3)}<path d="M364,312H464V304H364Z" fill="#a5824a"/></g>
<g data-k="bapt"><path d="M470,380V318L494,300H526L550,318V380Z" fill="#f3efe6"/><path d="M470,318H550M470,348H550" stroke="#5f8a6a" stroke-width="2.5"/>${range(4,i=>`<path d="M${478+i*20},380V352M${478+i*20},344V322" stroke="#5f8a6a" stroke-width="2"/>`)}
 <path d="M490,300L510,284L530,300Z" fill="#e8e1d0"/><path d="M506,284V274H514V284Z" fill="#f3efe6"/></g>
<g class="bld" data-s="0" data-p="g" data-k="doors"><rect x="501" y="356" width="18" height="24" fill="#e2b648" stroke="#9a7212" stroke-width="2"/><path d="M510,356V380M501,364H519M501,372H519" stroke="#9a7212" stroke-width="1.4"/></g>
<g data-k="camp"><path d="M558,380V150H584V380Z" fill="#f3efe6"/>${range(7,i=>`<rect x="561" y="${158+i*32}" width="20" height="26" fill="none" stroke="${i%2?'#c78a8a':'#5f8a6a'}" stroke-width="2"/>`)}<path d="M554,150H588V140H554Z" fill="#e8e1d0"/></g>
<g data-k="duomo"><path d="M592,380V300H660V380Z" fill="#f3efe6"/>${range(4,i=>`<rect x="${596+i*16}" y="306" width="10" height="66" fill="none" stroke="#5f8a6a" stroke-width="1.8"/>`)}<path d="M588,300H664V292H588Z" fill="#b9603a"/>
 <path d="M660,380V270H760V380Z" fill="#ede6d6"/><path d="M660,284H760M660,330H760" stroke="#5f8a6a" stroke-width="2"/>${range(5,i=>`<circle cx="${672+i*19}" cy="276" r="3.5" fill="#6a8aa0"/>`)}</g>
<g class="bld" data-s="0" data-u="2"><path d="M664,270V244H756V270Z" fill="#d9c49a"/>${range(8,i=>`<path d="M${666+i*13},244V180" stroke="#8a6a3a" stroke-width="2.4"/>`)}<path d="M664,226H756M664,204H756" stroke="#8a6a3a" stroke-width="2"/></g>
<g class="bld" data-s="2" data-p="g" data-k="dome"><path d="M664,270V246H756V270Z" fill="#ede6d6"/>${range(5,i=>`<circle cx="${676+i*17}" cy="258" r="4" fill="#6a8aa0"/>`)}
 <path d="M662,248C662,180 690,128 710,104C730,128 758,180 758,248Z" fill="#c4683f"/><path d="M686,248C688,190 700,140 710,106M734,248C732,190 720,140 710,106M710,106V248" stroke="#f3efe6" stroke-width="3.5" fill="none"/>
 <path d="M664,248H756" stroke="#f3efe6" stroke-width="5"/></g>
<g class="bld" data-s="4" data-p="g" data-k="lantern"><path d="M702,106V82H718V106Z" fill="#f3efe6"/><path d="M700,84L710,62L720,84Z" fill="#e8e1d0"/><circle cx="710" cy="60" r="4" fill="#e2b648"/></g>
<g data-k="osm"><path d="M772,380V258H832V380Z" fill="#d9c49a"/><path d="M768,258H836V250H768Z" fill="#b9603a"/>${range(3,i=>`<path d="M${776+i*19},372V330a7,7 0 0 1 14,0V372Z" fill="#8a7458"/><path d="M${776+i*19},318V286a7,7 0 0 1 14,0V318Z" fill="#8a7458"/>`)}</g>
<g class="bld" data-s="1" data-p="g" data-k="saints">${range(3,i=>{const x=783+i*19;return `<g fill="${i===1?'#f3efe6':'#c99a3a'}"><circle cx="${x}" cy="337" r="3.6"/><path d="M${x-4.5},370L${x-3.5},342H${x+3.5}L${x+4.5},370Z"/><circle cx="${x}" cy="293" r="3.6"/><path d="M${x-4.5},316L${x-3.5},298H${x+3.5}L${x+4.5},316Z"/></g>`})}</g>
<g data-k="pv"><path d="M846,380V252H926V380Z" fill="#c9a66b"/><path d="M840,252H932V236H840Z" fill="#b8955a"/>${range(7,i=>`<rect x="${842+i*13}" y="226" width="8" height="10" fill="#b8955a"/>`)}
 <path d="M876,236V128H898V236Z" fill="#c9a66b"/><path d="M870,128H904V116H870Z" fill="#b8955a"/><path d="M878,116V98H896V116" fill="none" stroke="#b8955a" stroke-width="3.5"/><path d="M874,98H900L887,84Z" fill="#b9603a"/>
 ${range(2,r=>range(4,c=>`<path d="M${856+c*18},${300+r*40}v-14a5,5 0 0 1 10,0v14z" fill="#5a4630"/>`))}</g>
<g><path d="M938,380V300H1000V380Z" fill="#e6d3ad"/><path d="M936,300L970,276L1004,300Z" fill="#d7bd8c"/></g>
${roofs(360,372,24,11)}
<path d="M0,392H1000V470H0Z" fill="url(#arno)"/>${range(9,i=>`<path d="M${i*115+20},${410+(i%3)*18}h46" stroke="#a9cfd0" stroke-width="2" stroke-linecap="round"/>`)}
<g><path d="M520,412H720V400H520Z" fill="#c9a66b"/>${range(3,i=>`<path d="M${528+i*64},440V420A28,16 0 0 1 ${584+i*64},420V440Z" fill="#4f7f82"/>`)}<path d="M520,440V412H720V440" fill="none" stroke="#b8955a" stroke-width="3"/>
 ${range(10,i=>`<rect x="${522+i*20}" y="${384+(i%3)*3}" width="18" height="${16-(i%3)*3}" fill="${['#d9a66b','#e6c08a','#c98a5a'][i%3]}"/>`)}</g>
<path d="M0,470H1000V560H0Z" fill="#cbb88c"/>
<g class="bld" data-s="0" data-u="4"><path d="M0,470C80,440 180,436 300,452V470Z" fill="#8fae6a"/>${cypress(60,470,40)}${cypress(220,470,36)}<path d="M120,470V452H170V470Z" fill="#e6d3ad"/></g>
<g class="bld" data-s="4" data-p="r" data-k="pitti"><path d="M0,470C80,440 180,436 300,452V470Z" fill="#8fae6a"/>${rustic(24,470,268,70,3)}<path d="M20,470H296V462H20Z" fill="#a5824a"/></g>
${roofs(486,520,26,5)}`;
const ov7=$('.ov',city);
const TAGS=[[0,'Baptistery doors',510,330,'g'],[1,'Orsanmichele saints',802,228,'g'],[2,'The dome',710,150,'g'],[3,'San Lorenzo',300,262,'m'],[3,'San Marco',430,214,'m'],[3,'Medici Palace',414,292,'m'],
 [4,'Santa Maria Novella',172,216,'r'],[4,'Rucellai Palace',218,296,'r'],[4,'Pitti Palace',158,506,'r'],[4,'Lantern',644,58,'g']];
const PC={g:'var(--rep)',m:'var(--med)',r:'var(--riv)'};
ov7.innerHTML=`<span class="fixl" style="${xy(887,70,1000,560)}">Palace of the Priors</span><span class="fixl" style="${xy(570,132,1000,560)}">Bell tower</span><span class="fixl" style="${xy(620,486,1000,560)}">Ponte Vecchio</span><span class="fixl" style="${xy(900,440,1000,560)}">River Arno</span>`
 +TAGS.map(([s,t,x,y,p])=>`<span class="tag7" data-s="${s}" style="${xy(x,y,1000,560)};--c:${PC[p]}">${t}</span>`).join('');
const S7=[
 {lab:'1401',h:'A contest for the doors',p:'The cloth merchants’ guild held a contest for new bronze doors for the Baptistery. Seven sculptors each made a trial panel; the young Lorenzo Ghiberti beat Filippo Brunelleschi, and spent 21 years making the doors.',ft:'1401: a guild holds a contest for the Baptistery doors',why:'Art had become a public contest, with the whole city watching.'},
 {lab:'1410s',h:'A saint for every guild',p:'Each guild had a niche on the outside of Orsanmichele, the city’s grain hall and church, to fill with a statue of its patron saint, and the guilds tried to outdo each other. Donatello carved Saint George for the armourers; the cloth merchants and the bankers paid for costly bronze.',ft:'The 1410s: every guild puts up a statue',why:'Rivalry between the guilds raised the standard: each wanted the best sculptor in Florence.'},
 {lab:'1436',h:'The dome',p:'The wool guild, which ran the cathedral works, gave the dome to Brunelleschi. Finished in 1436, it was the largest dome built since ancient times, and the whole city saw it as Florence’s glory.',ft:'1436: Brunelleschi’s dome is finished',why:'Citizens paid for the dome, not a king or a bishop. It showed what a republic of merchants could do.'},
 {lab:'1440s',h:'Cosimo’s Florence',p:'Cosimo de’ Medici paid to rebuild the friary of San Marco, with a library open to scholars, and his family’s church of San Lorenzo, and from 1445 built the Medici Palace. “I know Florence,” he is supposed to have said: “within fifty years we Medici will be thrown out, but my buildings will remain.”',ft:'The 1440s: Cosimo de’ Medici builds',why:'One family now spent on the scale of a whole guild. Cosimo set the new standard for patronage that the chapter describes.'},
 {lab:'1450s',h:'The rivals answer',p:'Other families answered with buildings of their own. Giovanni Rucellai had Leon Battista Alberti design his palace and a new marble front for Santa Maria Novella, with Rucellai’s own name carved across it. Luca Pitti began a palace bigger than the Medici’s.',ft:'The 1450s: rival families answer',why:'Competition between rich families kept artists and architects in work, and made Florence the workshop of the Renaissance.'}];
yearTrack($('#track7'),$('#play7'),S7,i=>{
  $$('.bld',city).forEach(b=>{const s=+b.dataset.s,u=b.dataset.u?+b.dataset.u:99;b.classList.toggle('off',i<s||i>=u);b.classList.toggle('now',s===i&&!!b.dataset.p)});
  $$('.tag7',ov7).forEach(t=>t.classList.toggle('on',+t.dataset.s===i));
  note(cap7,{yr:S7[i].lab,...S7[i]});
},{al:s=>s.lab+': '+s.h,pace:2800});

/* ---------- slide 8: from gold to the real world ---------- */
const paint=$('#paint'),cap8=$('#cap8'),VP=[500,330];
const towards=(p,s)=>[f1(VP[0]+(p[0]-VP[0])*s),f1(VP[1]+(p[1]-VP[1])*s)];
const madonna=`<g>
 <path d="M-92,0C-96,-70 -84,-140 -58,-186C-44,-214 -30,-232 0,-236C30,-232 44,-214 58,-186C84,-140 96,-70 92,0Z" fill="#24448f"/>
 <path d="M-30,-196C-22,-214 22,-214 30,-196L24,-120H-24Z" fill="#a8322a"/>
 <path d="M-50,-60C-20,-40 40,-44 70,-70L72,-20C40,-4 -20,-6 -56,-24Z" fill="#1d3878"/>
 <path d="M-34,-226C-34,-262 34,-262 34,-226C34,-200 20,-186 0,-186C-20,-186 -34,-200 -34,-226Z" fill="#24448f"/>
 <ellipse cx="0" cy="-226" rx="18" ry="23" fill="#ecc8a2"/>
 <path d="M-7,-228h4M3,-228h4" stroke="#3a2a1a" stroke-width="2"/><path d="M-4,-214q4,2 8,0" stroke="#b0605a" stroke-width="2" fill="none"/>
 <g transform="translate(20,-120)"><path d="M-22,10C-24,-14 -14,-30 0,-32C14,-30 24,-14 22,10Z" fill="#f2ece0"/><circle cy="-42" r="12" fill="#ecc8a2"/><path d="M-26,-14L-8,-20" stroke="#ecc8a2" stroke-width="7" stroke-linecap="round"/></g>
</g>`;
const haloA=`<circle cx="0" cy="-226" r="42" fill="#e9c766" stroke="#b8892a" stroke-width="3"/><circle cx="0" cy="-226" r="34" fill="none" stroke="#b8892a" stroke-width="1.5" stroke-dasharray="2 3"/><g transform="translate(20,-162)"><circle r="20" fill="#e9c766" stroke="#b8892a" stroke-width="2"/></g>`;
const haloB=`<ellipse cx="0" cy="-252" rx="30" ry="7" fill="none" stroke="#e2b648" stroke-width="2.5"/><g transform="translate(20,-176)"><ellipse rx="16" ry="4" fill="none" stroke="#e2b648" stroke-width="2"/></g>`;
const throneA=`<path d="M-110,0V-250L-80,-300L-50,-250H50L80,-300L110,-250V0Z" fill="#d6aa3e" stroke="#9a7212" stroke-width="3"/><path d="M-96,-40H96" stroke="#9a7212" stroke-width="4"/>`;
const throneB=`<path d="M-80,0V-130H80V0Z" fill="#d9cdb4"/><path d="M-90,-130H90V-146H-90Z" fill="#c8b998"/><path d="M-70,0V-118H70V0" fill="none" stroke="#b9a988" stroke-width="3"/>`;
const donor=(robe,head,hat)=>`<g><path d="M-6,0C-30,-2 -40,-20 -36,-44C-32,-70 -24,-100 -10,-112C6,-116 22,-106 26,-88C28,-62 20,-40 30,-22C36,-10 30,0 18,0Z" fill="${robe}"/>
 <circle cx="12" cy="-124" r="14" fill="#ecc8a2"/>${hat}<path d="M22,-92L40,-104" stroke="#ecc8a2" stroke-width="7" stroke-linecap="round"/><path d="M14,-92L34,-98" stroke="${robe}" stroke-width="9" stroke-linecap="round"/></g>`;
const DON1=donor('#a5221b','#ecc8a2','<path d="M-4,-128C-2,-146 24,-148 28,-132C22,-136 4,-136 -4,-128Z" fill="#8e1f1a"/><path d="M-2,-130C-14,-120 -16,-104 -12,-90" stroke="#8e1f1a" stroke-width="6" fill="none"/>');
const DON2=donor('#2f4a35','#ecc8a2','<path d="M-4,-118C-6,-144 28,-146 28,-126C20,-136 6,-134 -4,-118Z" fill="#f4efe2"/><path d="M-4,-120C-12,-104 -10,-90 -4,-80" stroke="#f4efe2" stroke-width="6" fill="none"/>');
const angel=(x,y,c)=>`<g transform="translate(${x},${y})"><path d="M-6,-6C-30,-14 -36,8 -20,20Z" fill="#f4efe2"/><path d="M-12,30C-14,6 -8,-6 0,-8C8,-6 14,6 12,30Z" fill="${c}"/><circle cy="-16" r="13" fill="#e9c766" stroke="#b8892a" stroke-width="2"/><circle cy="-16" r="8" fill="#ecc8a2"/></g>`;
const ARCH=[360,640],ys=[.9,.8,.7,.6];
$('svg',paint).innerHTML=`
<defs><linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d27a"/><stop offset="1" stop-color="#c29230"/></linearGradient>
 <pattern id="punch" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.6" fill="#a87a1e" opacity=".5"/></pattern>
 <linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbde0"/><stop offset="1" stop-color="#f4e6c8"/></linearGradient>
 <clipPath id="pin"><rect x="320" y="80" width="360" height="468"/></clipPath></defs>
<rect width="1000" height="640" fill="#e9dcc3"/><rect width="1000" height="640" fill="url(#punch)" opacity=".25"/>
<path d="M240,572H760V640H240Z" fill="#d8c8a6"/><path d="M232,566H768V580H232Z" fill="#f4efe2"/><path d="M300,580H700V640H300Z" fill="#8a2a1d" opacity=".85"/>
${[268,732].map(x=>`<rect x="${x-6}" y="508" width="12" height="58" fill="#f6f1e2"/><path d="M${x},508C${x-6},496 ${x},486 ${x},482C${x},486 ${x+6},496 ${x},508Z" fill="#f3b23a"/>`).join('')}
<g class="la"><path d="M320,548V200C320,124 410,72 500,52C590,72 680,124 680,200V548Z" fill="url(#goldG)"/><path d="M320,548V200C320,124 410,72 500,52C590,72 680,124 680,200V548Z" fill="url(#punch)"/></g>
<g clip-path="url(#pin)">
 <g class="lb2"><rect x="320" y="80" width="360" height="468" fill="url(#skyB)"/>
  <path d="M420,380C450,352 480,360 500,350S560,340 590,356V440H420Z" fill="#9db27e"/><path d="M420,404C470,392 520,404 590,394V440H420Z" fill="#7f9a62"/>
  <path d="M470,352V330H476V352ZM482,352V322H490V352ZM496,352V336H504V352Z" fill="#d9c49a"/><path d="M468,332L473,324L478,332ZM480,324L486,314L492,324Z" fill="#b9603a"/>
  <path d="M440,430C470,420 500,426 540,414" stroke="#cfe0e6" stroke-width="4" fill="none"/>
  <path d="M360,80H640V220A140,140 0 0 0 360,220Z" fill="#cfc2a6"/>
  <path d="M360,220A140,140 0 0 1 640,220L570,275A70,70 0 0 0 430,275Z" fill="#d9cdb4"/>
  ${[30,60,90,120,150].map(a=>{const r=a*Math.PI/180;return `<path d="M${f1(500-140*Math.cos(r))},${f1(220-140*Math.sin(r))}L${f1(500-70*Math.cos(r))},${f1(275-70*Math.sin(r))}" stroke="#b9a988" stroke-width="2"/>`}).join('')}
  ${[1/3,2/3].map(t=>{const r=140-70*t,cy=220+55*t;return `<path d="M${f1(500-r)},${f1(cy)}A${f1(r)},${f1(r)} 0 0 1 ${f1(500+r)},${f1(cy)}" stroke="#b9a988" stroke-width="2" fill="none"/>`}).join('')}
  <path d="M360,220L430,275V439L360,548Z" fill="#cbbd9f"/><path d="M640,220L570,275V439L640,548Z" fill="#cbbd9f"/>
  <path d="M360,548L430,439H570L640,548Z" fill="#e6dcc6"/>
  ${range(9,i=>{const x=360+i*35,[bx,by]=towards([x,548],.5);return `<path d="M${x},548L${bx},${by}" stroke="#b9a988" stroke-width="1.6"/>`})}
  ${ys.map(s=>`<path d="M${f1(500-140*s)},${f1(330+218*s)}H${f1(500+140*s)}" stroke="#b9a988" stroke-width="1.6"/>`).join('')}
  <path d="M320,80H360V548H320ZM640,80H680V548H640Z" fill="#d9cdb4"/><path d="M314,80H366V96H314ZM634,80H686V96H634Z" fill="#c8b998"/>
  <path d="M360,220A140,140 0 0 1 640,220" fill="none" stroke="#c8b998" stroke-width="8"/></g>
 <g class="la"><rect x="320" y="470" width="360" height="78" fill="#8a2a1d"/><path d="M320,486H680M320,530H680" stroke="#e2b648" stroke-width="2" stroke-dasharray="6 6"/>${angel(370,240,'#d98aa0')}${angel(370,350,'#7a9ad0')}${angel(630,240,'#7a9ad0')}${angel(630,350,'#d98aa0')}</g>
 <g id="mad"><g class="la">${throneA}</g><g class="lb2">${throneB}</g>${madonna}<g class="la">${haloA}</g><g class="lb2">${haloB}</g></g>
 <g id="don1">${DON1}</g><g id="don2">${DON2}</g>
 <g class="persp">${[[360,548],[640,548],[360,220],[640,220],[500,80],[320,80],[680,80]].map(p=>`<path d="M${p[0]},${p[1]}L${VP[0]},${VP[1]}" stroke="#b0432a" stroke-width="2" stroke-dasharray="6 4"/>`).join('')}<circle cx="${VP[0]}" cy="${VP[1]}" r="7" fill="#b0432a" stroke="#fff" stroke-width="2"/></g>
</g>
<g class="la"><path d="M300,566V196C300,110 400,48 500,24C600,48 700,110 700,196V566ZM320,548V200C320,124 410,72 500,52C590,72 680,124 680,200V548Z" fill="#c99a2e" fill-rule="evenodd" stroke="#8a6a1a" stroke-width="2"/>${[300,700].map(x=>`<path d="M${x-12},200L${x},150L${x+12},200Z" fill="#c99a2e" stroke="#8a6a1a" stroke-width="2"/>`).join('')}</g>
<g class="lb2"><path d="M300,566V60H700V566ZM320,548V80H680V548Z" fill="#c99a2e" fill-rule="evenodd" stroke="#8a6a1a" stroke-width="2"/><path d="M288,60H712V36H288Z" fill="#d6aa3e" stroke="#8a6a1a" stroke-width="2"/><path d="M300,36L500,10L700,36Z" fill="#c99a2e" stroke="#8a6a1a" stroke-width="2"/></g>`;
$('.ov',paint).innerHTML='<button class="act" id="vpBtn" aria-pressed="false" style="left:50%;top:95%">Show the vanishing point</button>';
const lerp=(a,b,t)=>a+(b-a)*t;
const Z8=[{yr:'About 1300',h:'Heaven first',p:'A gold background stands for heaven, outside time and place. The holy figures are huge because they are holy, and the man who paid for the painting kneels, tiny, at their feet.'},
 {yr:'1300s',h:'Coming down to earth',p:'Painters began to set holy stories in real rooms and landscapes. In Siena’s town hall, Ambrogio Lorenzetti covered a wall (1338–39) with farmers, dancers, builders and merchants: everyday life in a well-run city.'},
 {yr:'About 1430',h:'This world too',p:'Now the scene opens onto a real landscape, drawn in perspective. The donors kneel at the same size as the holy figures: in Masaccio’s <i>Trinity</i> in Florence, about 1427, the couple who paid for it share the painting with God.'}];
let zone8=-1;
function setAge(v,quiet){
  const t=v/100;
  $$('.la',paint).forEach(g=>g.style.opacity=f1(1-t));
  $$('.lb2',paint).forEach(g=>g.style.opacity=f1(t));
  $('#mad').setAttribute('transform',`translate(500,${f1(lerp(546,486,t))}) scale(${f1(lerp(1.3,.78,t)*100)/100})`);
  $('#don1').setAttribute('transform',`translate(${f1(lerp(430,392,t))},548) scale(${f1(lerp(.34,1,t)*100)/100})`);
  $('#don2').setAttribute('transform',`translate(${f1(lerp(570,608,t))},548) scale(${-f1(lerp(.34,1,t)*100)/100},${f1(lerp(.34,1,t)*100)/100})`);
  const z=t<.34?0:t<.67?1:2;
  if(z!==zone8&&!quiet){zone8=z;cap8.innerHTML=`<span class="yr">${Z8[z].yr}</span><h3>${Z8[z].h}</h3><p>${Z8[z].p}</p>`}
  if(t<.67&&paint.classList.contains('lines')){paint.classList.remove('lines');$('#vpBtn').setAttribute('aria-pressed','false');$('#vpBtn').textContent='Show the vanishing point'}
}
const age=$('#age');
age.addEventListener('input',()=>setAge(+age.value));
setAge(0);
$('#vpBtn').addEventListener('click',()=>{
  const b=$('#vpBtn'),on=b.getAttribute('aria-pressed')!=='true';
  if(on&&+age.value<100){age.value=100;setAge(100,true)}
  paint.classList.toggle('lines',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Hide the lines':'Show the vanishing point';
  zone8=-1;
  if(on)note(cap8,{h:'One point for the eye',p:'Around 1415 the architect Filippo Brunelleschi showed how to draw space as the eye sees it: lines running straight into the distance all meet at one point, the vanishing point. Alberti wrote the method down in <i>On Painting</i> (1435).'});
  else setAge(+age.value);
});

/* ---------- slide 9: a portrait in the making ---------- */
const port=$('#portrait'),cap9=$('#cap9');
const SK={merchant:['#e6bf98','#d3a47c'],lady:['#f2d6b8','#e2b898'],pope:['#e2b894','#cf9f7a']};
const BUST={profile:'M30,460C34,410 60,378 104,364C130,356 150,352 160,352L222,352C258,356 290,374 306,404C316,424 320,444 322,460Z',
 three:'M18,460C24,404 66,372 118,362L148,354H212C258,360 298,386 312,420C318,436 322,450 322,460Z'};
const HEAD={profile:'M188,96C160,96 142,112 138,136C136,150 134,160 128,170C126,176 128,180 126,186C120,200 110,214 106,222C104,228 110,232 116,232C118,238 116,244 118,248C114,252 116,256 120,258C116,262 118,268 122,272C124,280 120,288 126,296C134,306 146,308 152,306L154,330C154,342 152,350 150,360L224,360C222,346 220,330 222,300C240,284 252,262 256,236C262,200 260,170 252,146C240,112 214,96 188,96Z',
 three:'M176,112C214,112 240,142 240,190C240,230 226,262 206,280L206,300C206,330 210,346 214,360L140,360C144,346 148,330 148,300L148,284C132,266 120,236 120,200C120,150 142,112 176,112Z'};
const FACE={profile:'<path d="M134,184Q141,179 149,184Q141,187 134,184Z" fill="#fff"/><circle cx="138.5" cy="183.6" r="2.4" fill="#3a2a1a"/><path d="M129,173Q140,167 153,173" stroke="#8a6a4a" stroke-width="2" fill="none"/><path d="M113,229Q118,233 123,230" stroke="#a8705a" stroke-width="1.6" fill="none"/><path d="M117,250Q121,252 125,251L124,256Q120,258 118,257Z" fill="#c0605a"/>',
 three:'<path d="M184,192Q196,184 208,192Q196,197 184,192Z" fill="#fff"/><circle cx="194" cy="191.5" r="3.4" fill="#3a2a1a"/><path d="M140,193Q150,186 160,193Q150,197 140,193Z" fill="#fff"/><circle cx="148" cy="192.5" r="3" fill="#3a2a1a"/><path d="M182,180Q196,174 210,180M138,182Q148,177 160,181" stroke="#7a5a3a" stroke-width="2.2" fill="none"/><path d="M168,190C166,210 160,226 158,236C164,242 172,242 178,238" stroke="#a8705a" stroke-width="2" fill="none"/><path d="M152,262Q166,258 182,262Q168,270 152,262Z" fill="#c0605a"/>'};
const DRESS={
 merchant:{profile:'<path d="M246,112C268,160 262,250 284,330L258,336C242,252 236,172 226,122Z" fill="#8e1f1a"/><path d="M216,138C240,150 250,190 244,236C234,212 226,182 214,170Z" fill="#4a3020"/>',
   top:{profile:'<ellipse cx="194" cy="118" rx="66" ry="24" fill="#a5221b"/><path d="M134,112C142,64 236,58 260,108C230,96 170,96 134,112Z" fill="#8e1f1a"/>',
    three:'<path d="M122,150C118,170 120,190 124,200L132,160ZM232,150C238,170 238,186 236,196L228,160Z" fill="#4a3020"/><path d="M238,124C262,170 262,250 282,330L258,336C242,252 240,182 226,130Z" fill="#8e1f1a"/><ellipse cx="178" cy="120" rx="72" ry="24" fill="#a5221b"/><path d="M108,116C114,66 242,62 250,116C220,104 140,104 108,116Z" fill="#8e1f1a"/>'},
   bust:'#8e1f1a',extra:'<path d="M150,358C172,368 206,368 226,356" stroke="#2a1a14" stroke-width="5" fill="none"/>'},
 lady:{profile:'',top:{profile:'<path d="M150,110C170,88 236,90 254,130C266,168 262,224 238,252C230,232 222,204 214,190C202,150 178,126 150,122Z" fill="#c9a25a"/><circle cx="244" cy="216" r="26" fill="#b8913f"/>'+range(9,i=>`<circle cx="${f1(158+i*10)}" cy="${f1(116+i*i*.5)}" r="2.6" fill="#fbf6ea"/>`)+range(6,i=>`<circle cx="${f1(232+(i%3)*10)}" cy="${f1(206+Math.floor(i/3)*16)}" r="2.2" fill="#fbf6ea"/>`),
    three:'<path d="M120,196C112,128 148,100 178,100C212,100 244,128 238,196C232,152 214,126 178,124C144,126 126,152 120,196Z" fill="#c9a25a"/><path d="M120,190C114,220 118,250 128,270L134,220ZM238,190C244,222 240,250 230,270L226,220Z" fill="#b8913f"/>'+range(9,i=>{const a=Math.PI*(.15+i*.0875);return `<circle cx="${f1(178-62*Math.cos(a))}" cy="${f1(150-38*Math.sin(a))}" r="2.6" fill="#fbf6ea"/>`})},
   bust:'#2f4a35',extra:'<path d="M206,358C250,366 292,388 306,420C314,436 318,450 320,460H196Z" fill="url(#brocade)"/><path d="M140,360C160,372 196,374 214,362" stroke="#f4efe2" stroke-width="6" fill="none"/>'+range(9,i=>`<circle cx="${f1(156+i*8)}" cy="${f1(330+Math.sin(i/8*Math.PI)*10)}" r="2.6" fill="#fbf6ea"/>`)+'<circle cx="188" cy="346" r="5" fill="#b0202a" stroke="#e2b648" stroke-width="2"/>'},
 pope:{profile:'<path d="M122,270C116,300 134,332 166,340C196,342 214,318 220,290C206,302 184,306 164,302C148,298 134,288 122,270Z" fill="#ece7dc"/><path d="M114,246Q122,252 132,250" stroke="#ece7dc" stroke-width="4" fill="none"/><path d="M140,200Q146,206 144,214M150,236Q158,240 166,238" stroke="#b98a6a" stroke-width="1.5" fill="none"/>',
   top:{profile:'<path d="M134,152C130,96 252,84 262,156L262,186C230,172 170,166 134,168Z" fill="#b3221a"/><path d="M134,166C170,164 230,170 262,184" stroke="#f3efe6" stroke-width="12" fill="none"/>',
    three:'<path d="M126,236C128,288 150,320 178,322C206,320 230,288 232,236C220,264 200,278 178,280C156,278 138,264 126,236Z" fill="#ece7dc"/><path d="M154,252Q166,247 178,250Q190,247 202,252" stroke="#ece7dc" stroke-width="4" fill="none"/><path d="M112,168C112,94 244,94 244,168C222,152 134,152 112,168Z" fill="#b3221a"/><path d="M112,166C134,152 222,152 244,166" stroke="#f3efe6" stroke-width="12" fill="none"/>'},
   bust:'#a8201a',extra:'<path d="M26,440H326V460H26Z" fill="#f3efe6"/><path d="M26,444H326" stroke="#d9d2c2" stroke-width="2" stroke-dasharray="4 3"/>'}};
function portrait(s,v){
  const d=DRESS[s],[sk,sk2]=SK[s],pro=v==='profile';
  const bg=pro?'<rect width="340" height="460" fill="url(#pSky)"/><path d="M0,330C60,312 120,322 180,310S300,300 340,314V460H0Z" fill="#9db27e"/><path d="M0,356C80,344 140,356 220,346S320,340 340,350V460H0Z" fill="#7f9a62"/><path d="M20,352C80,364 130,354 200,368" stroke="#cfe0e6" stroke-width="5" fill="none"/><path d="M280,316V292H286V316ZM292,316V284H300V316Z" fill="#d9c49a"/><path d="M290,286L296,276L302,286Z" fill="#b9603a"/>'
   :'<rect width="340" height="460" fill="#1d1f1b"/><rect width="340" height="460" fill="url(#pVig)"/>';
  return bg+`<path d="${BUST[v]}" fill="${d.bust}"/>${d.extra}`+(pro?'':`<ellipse cx="240" cy="204" rx="8" ry="16" fill="${sk2}"/>`)
   +`<path d="${HEAD[v]}" fill="${sk}"/>`+(pro?`<ellipse cx="210" cy="206" rx="10" ry="17" fill="${sk2}"/>`:`<path d="M224,200C226,236 214,262 200,276" stroke="${sk2}" stroke-width="6" fill="none" opacity=".6"/>`)
   +FACE[v]+(pro?d.profile:(s==='pope'?'':''))+d.top[v]+(pro?'':'<rect y="430" width="340" height="30" fill="#5e5342"/><path d="M0,430H340" stroke="#7a6d58" stroke-width="3"/>');
}
const jar=(x,c,k)=>`<g${k?` data-k="${k}"`:''}>${k?`<rect class="halo" x="${x-30}" y="70" width="60" height="96" rx="12" fill="var(--gold)"/>`:''}<path d="M${x-18},160C${x-24},140 ${x-22},112 ${x-12},104V94H${x+12}V104C${x+22},112 ${x+24},140 ${x+18},160Z" fill="#efe6d2" stroke="#a89878" stroke-width="2"/><path d="M${x-20},128H${x+20}V150C${x+18},156 ${x-18},156 ${x-20},150Z" fill="${c}"/><rect x="${x-13}" y="86" width="26" height="9" rx="3" fill="#a5774a"/></g>`;
$('svg',port).innerHTML=`
<defs><linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb0d8"/><stop offset="1" stop-color="#e9eef0"/></linearGradient>
 <radialGradient id="pVig" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#3a3a30" stop-opacity=".9"/><stop offset="1" stop-color="#0d0e0b" stop-opacity="0"/></radialGradient>
 <pattern id="brocade" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#6a1f2a"/><path d="M13,3C19,8 19,16 13,22C7,16 7,8 13,3Z" fill="#c99a2e"/><circle cx="13" cy="13" r="3" fill="#6a1f2a"/></pattern>
 <clipPath id="panelC"><rect width="340" height="460"/></clipPath></defs>
<rect width="1000" height="640" fill="#ead9b8"/><rect y="560" width="1000" height="80" fill="#a9825a"/>${range(8,i=>`<path d="M${i*130},560V640" stroke="#8a6644" stroke-width="2"/>`)}
<path d="M310,40L180,630M310,40L440,630" stroke="#7a5232" stroke-width="14" stroke-linecap="round"/><path d="M310,40V600" stroke="#5e3e24" stroke-width="10"/>
<rect x="128" y="50" width="364" height="484" fill="#c99a2e" stroke="#8a6a1a" stroke-width="2"/>
<g transform="translate(140,62)" clip-path="url(#panelC)"><g class="pt" id="ptg"></g></g>
<path d="M120,534H500V548H120Z" fill="#7a5232"/>
<path d="M560,166H970V180H560Z" fill="#7a5232"/>
${jar(600,'#2a4bb0','ultra')}${jar(668,'#d23a22')}${jar(736,'#c99a3a')}${jar(804,'#2f8a72')}${jar(872,'#f1eee6')}${jar(940,'#6a4a2a')}
<path d="M560,470H980V486H560Z" fill="#7a5232"/><path d="M572,486H968V560H572Z" fill="#8a6040"/>
<g><path d="M600,470C596,440 652,440 648,470Z" fill="#cfc4ae" stroke="#9a8e76" stroke-width="2"/><path d="M630,452L668,404" stroke="#b9ad94" stroke-width="9" stroke-linecap="round"/><path d="M606,462H642" stroke="#2a4bb0" stroke-width="5"/></g>
<g data-k="egg"><rect class="halo" x="690" y="404" width="96" height="74" rx="12" fill="var(--gold)"/><path d="M700,470C700,450 776,450 776,470Z" fill="#f1eee6" stroke="#b9ad94" stroke-width="2"/><ellipse cx="738" cy="446" rx="13" ry="17" fill="#f6efe0" stroke="#d8ccb0" stroke-width="1.5"/><path d="M754,458l8,-8 6,6 4,-6 4,8z" fill="#f6efe0" stroke="#d8ccb0" stroke-width="1.5"/><ellipse cx="720" cy="462" rx="8" ry="4" fill="#f3b23a"/></g>
<g><rect x="808" y="428" width="30" height="42" rx="4" fill="#5e7a8a"/>${range(5,i=>`<path d="M${812+i*5},428L${806+i*7},${376+(i%2)*12}" stroke="#7a5232" stroke-width="3"/><path d="M${806+i*7},${376+(i%2)*12}l-2,-8 4,0z" fill="#3a2a1a"/>`)}</g>
<g data-k="leaf"><rect class="halo" x="864" y="414" width="92" height="64" rx="12" fill="var(--gold)"/><path d="M874,470V440H946V470Z" fill="#7a2d17"/><path d="M878,440L884,428H938L944,440Z" fill="#e2b648"/><path d="M884,436H938" stroke="#fff3c4" stroke-width="2"/></g>
<path d="M700,330C680,300 730,280 770,296C800,308 800,336 772,342C752,346 740,336 724,346C708,354 708,340 700,330Z" fill="#c9a978" stroke="#8a6a3a" stroke-width="2"/>${[[722,306,'#2a4bb0'],[746,300,'#d23a22'],[766,312,'#f1eee6'],[738,322,'#c99a3a']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join('')}`;
let sit='merchant',pose='profile';
const WHO={merchant:'Merchants and bankers wanted their faces remembered by their heirs and their city. Florence’s great families also had themselves painted into religious frescoes, standing among the saints.',
 lady:'Portraits of young women in profile often marked a betrothal or a wedding, and showed off her family’s wealth in her jewels and silk sleeves.',
 pope:'Popes used art to glorify their office and their families. Sixtus IV had himself painted opening his new library (1477), and Raphael’s portrait of Julius II (1511) set the pattern for portraits of popes for centuries.'};
const POSE={profile:{h:'Profile, like a Roman coin',p:'Until about 1470 most Italian portraits showed the sitter from the side, like the emperors on Roman coins: calm, noble and a little distant. The painter and medal maker Pisanello revived the Roman portrait medal in 1438.'},
 three:{h:'Turned towards you',p:'From the 1470s Italian painters took up the three-quarter view from Flemish painters like Jan van Eyck. The sitter turns, the eyes meet yours, and you feel you are facing a living person.'}};
let swapT=0;
function drawPortrait(first){
  const g=$('#ptg');
  if(first||RM){g.innerHTML=portrait(sit,pose);return}
  g.classList.add('old');clearTimeout(swapT);
  swapT=setTimeout(()=>{g.innerHTML=portrait(sit,pose);g.classList.remove('old')},300);
}
drawPortrait(true);
$('#who').textContent=WHO[sit];note(cap9,POSE[pose]);
const clear9=tapPoints(port,cap9,[
 {k:'ultra',x:600,y:62,h:'Blue dearer than gold',p:'The finest blue, ultramarine, was ground from lapis lazuli, a stone mined in Afghanistan and shipped through Venice. It could cost more than gold, so contracts said how much of it the painter must use, and where.'},
 {k:'egg',x:738,y:398,h:'Colours mixed with egg',p:'Painters ground their colours to powder and mixed them with egg yolk: egg tempera. During the 1400s Italians learned from Flemish painters to use oil instead, which dries slowly and blends softly.'},
 {k:'leaf',x:910,y:404,h:'Gold leaf',p:'Gold beaten thinner than paper was laid on with glue and polished until it shone. Old altarpieces glowed with it. By the late 1400s patrons spent less on gold and more on the master’s own skill: some contracts asked that he paint the figures with his own hand.'}],1000,640);
$('#sitter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.s===sit)return;sit=b.dataset.s;$$('#sitter button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#who').textContent=WHO[sit];drawPortrait()});
$('#pose').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===pose)return;pose=b.dataset.v;$$('#pose button').forEach(x=>x.setAttribute('aria-pressed',x===b));clear9();note(cap9,POSE[pose]);drawPortrait()});

/* ---------- the opening slide: where it began, and where it spread ---------- */
{
const fig=$('#mapI'),cap=$('#capI'),I=D.it;
buildMap(fig,I,'landIt','clipIt',`<ellipse class="tusc" cx="268" cy="212" rx="66" ry="52"/>`);
const line=k=>{const [x0,y0]=I.C.florence,[x1,y1]=I.C[k],dx=x1-x0,dy=y1-y0,r=Math.hypot(dx,dy);return `<path class="spread" d="M${f1(x0+dx/r*14)},${f1(y0+dy/r*14)}L${f1(x1-dx/r*18)},${f1(y1-dy/r*18)}" marker-end="url(#ahI)"/>`};
$('svg',fig).insertAdjacentHTML('beforeend',`<defs><marker id="ahI" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" style="fill:var(--hot)"/></marker></defs>${['venice','milan','rome','naples'].map(line).join('')}`);
$('.ov',fig).innerHTML=`<span class="mk cap a-l" style="${atF(I,'florence')}"><i></i><em>Florence</em></span>`+
 [['venice','Venice','r'],['milan','Milan','l'],['rome','Rome','r'],['naples','Naples','r']].map(([k,n,a])=>`<span class="mk later a-${a}" style="${atF(I,k)}"><i></i><em>${n}</em></span>`).join('')+
 `<span class="lb reg" style="${atF(I,'siena',-4,36)}">Tuscany</span>`;
const N={
 14:{yr:'From the 1300s',ft:'The 1300s: the Renaissance begins in Florence, in Tuscany',h:'Born in Tuscany',p:'The Renaissance began in the city of Florence. Its scholars and artists set out to recover the learning of ancient Greece and Rome, and to leave behind the narrow world view of the Middle Ages.',whyl:'What this story asks:',why:'The word means rebirth. Why did the rebirth happen here and not somewhere else? The answer lies in Italy’s past, its position, its politics, its wealth and its town life.'},
 15:{yr:'The 1400s',ft:'The 1400s: from Florence to the rest of Italy',h:'Across Italy',p:'In the 15th century the new art and learning spread quickly from Florence to the other cities of Italy, among them Venice, Milan, Rome and Naples. Later it would cross the Alps.',why:'The Renaissance marks the passage from medieval to modern Europe. The two stories after this one show what it changed.'}};
const show=v=>{fig.classList.toggle('spreadOn',v==='15');note(cap,N[v])};
$('#eraI').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#eraI button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.v)});
show('14');
}

/* ---------- the medieval world view ---------- */
{
const fig=$('#cosmos'),cap=$('#capM'),W=1000,H=640,cx=500,cy=410;
const rings=[100,135,170,205,240,275].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2b648" stroke-width="1.6" opacity=".7"/><circle cx="${f1(cx+r*Math.cos(-.5-i*.9))}" cy="${f1(cy+r*Math.sin(-.5-i*.9))}" r="${i===3?14:7}" fill="${i===3?'#f6c445':'#f1eadb'}"/>`).join('');
$('svg',fig).innerHTML=`<rect width="1000" height="640" fill="#1c2748"/>
<g data-k="geo">${rings}<circle cx="${cx}" cy="${cy}" r="62" fill="#3f7f5a" stroke="#f1eadb" stroke-width="3"/><path d="M${cx-42},${cy-6}q20,-22 44,-8t36,-8" stroke="#2c5f8a" stroke-width="10" fill="none" opacity=".85"/></g>
<g data-k="god"><path d="M0,0H1000V104Q500,176 0,104Z" fill="#e2b648"/><path d="M500,22L544,98H456Z" fill="#fff8e0" stroke="#9a7212" stroke-width="3"/><circle cx="500" cy="70" r="9" fill="#9a7212"/></g>
<g data-k="man">${person(cx,cy-60,1.6,'#8a5a3a')}</g>
<g data-k="schol"><rect x="50" y="476" width="200" height="124" rx="8" fill="#f6efe2" stroke="#c9a24a" stroke-width="3"/><path d="M90,572V512q30,-14 60,0v60q-30,-14 -60,0ZM150,512q30,-14 60,0v60q-30,-14 -60,0" fill="#fff" stroke="#7a5a1a" stroke-width="2.5"/><path d="M120,524v26M110,533h20" stroke="#b0432a" stroke-width="3.5"/></g>
<g data-k="roland"><rect x="750" y="476" width="200" height="124" rx="8" fill="#f6efe2" stroke="#c9a24a" stroke-width="3"/>${person(826,586,3,'#6b7280','#e0b48a','#9aa0a8')}<path d="M852,524q34,-4 46,-32" stroke="#c9a24a" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
$('.ov',fig).innerHTML=`<span class="lbx" style="${xy(250,52,W,H)}">The higher world: perfection</span><span class="lbx lt" style="${xy(500,618,W,H)}">The lower world: the Earth</span>`;
tapPoints(fig,cap,[
 {x:590,y:66,k:'god',h:'God at the centre of thought',p:'Medieval thought began and ended with God. A perfect life was not of this world: it came afterwards, in union with God. This outlook is called theocentrism.',whyl:'What the Renaissance changed:',why:'The humanists put human life in this world at the centre of their studies, without giving up their faith.'},
 {x:612,y:386,k:'geo',h:'The Earth at the centre',p:'The Earth was pictured fixed at the centre, with the Sun, the Moon and the stars circling it. Above lay a higher world of perfection, the realm of grace; below, the imperfect earthly realm. This is the geocentric theory, and it suited the belief that God made the universe for man.',whyl:'What the Renaissance changed:',why:'In 1543 Copernicus put the Sun at the centre instead.'},
 {x:448,y:318,k:'man',h:'Man the sinner',p:'Human beings were seen as weak and sinful creatures. Only God’s love and grace could take away their sin and save them.',whyl:'What the Renaissance changed:',why:'In 1486 Pico della Mirandola called man the free and proud shaper of his own being.'},
 {x:150,y:476,k:'schol',h:'Reason serves faith',p:'Scholasticism was the method of medieval thinkers. They used reason to prove and explain what they already held to be true through faith, never to challenge it.',whyl:'What the Renaissance changed:',why:'Humanists used reason and evidence to test old claims. In 1440 Lorenzo Valla proved a famous Church document to be a forgery.'},
 {x:850,y:476,k:'roland',h:'The Song of Roland',p:'Medieval literature, in Latin and in the everyday languages, was mostly hymns and plays about Christ and the saints. The Song of Roland, written down about 1100, praises a knight’s devotion to his faith and his loyalty to his lord.',whyl:'What the Renaissance changed:',why:'Writers such as Petrarch and Boccaccio wrote about real people and their feelings.'}],W,H);
note(cap,{yr:'5th to 15th century',h:'A world centred on God',p:'For about a thousand years, from the fall of Rome in the West to the Renaissance, Europeans shared one picture of the world. Tap the numbered points to see its five parts.'});
}

/* notes that start empty get a first line telling the reader what to do */
[['#cap1','A town square in about 1350','Tap the numbered points, or press Show the Roman past.'],['#cap3','Italy’s states around 1350','Tap a city to see how it was governed.'],['#cap4','Nine names from the bags','Press Draw the names to choose Florence’s government for the next two months.']]
 .forEach(([id,h,p])=>{const c=$(id);if(c&&!c.innerHTML.trim())note(c,{h,p})});

/* ---------- recall ---------- */
const QA=[
 ['What does the word Renaissance mean, and where did it begin?','It is French for ‘rebirth’ (in Italian, Rinascimento): a revival of art and learning that began in Florence, in Tuscany, in the 14th century.'],
 ['Which centuries are called the Medieval Period?','The 5th to the 15th: from the fall of the Western Roman Empire to the start of the Renaissance.'],
 ['What were theocentrism and scholasticism?','Theocentrism put God at the centre of the world’s existence. Scholasticism was the medieval method of using reason to support and clarify faith, never to challenge it.'],
 ['What was the geocentric theory?','The belief that the Earth is the centre of the universe, with a higher world of perfection above it.'],
 ['Name the five kinds of reason for the Renaissance beginning in Italy.','Its historical past, its political conditions, its social conditions, economic factors and geographical factors.'],
 ['What two lasting advantages set Italy on a different course?','Its past (Roman ruins, roads, artifacts and manuscripts all around) and its geography, at the crossroads of East and West.'],
 ['Which three port cities did the trade routes from the East converge on?','Genoa, Pisa and Venice.'],
 ['Besides silk and spices, what travelled along the trade routes?','Ideas and knowledge: Arabic numerals, paper-making, Greek books, travellers’ tales.'],
 ['How was Italy’s map different from that of France or England?','It never united into one kingdom: it stayed divided into independent city-states, especially in the north, with Florence leading.'],
 ['Around which office were the city-states’ governments built?','A chief magistrate, like the podestà or Florence’s Gonfaloniere of Justice, chosen for a short term.'],
 ['What did the republics manage to hold at bay?','Both monarchs (the emperor and kings) and the Church.'],
 ['Which feudal values faded, and what replaced them?','Noble birth, military power and the lord–vassal bond gave way to talent, assertion and achievement, prized by a business class.'],
 ['What was the largest bank in Europe in the 1400s?','The Medici Bank of Florence.'],
 ['Why did rich families pay for art?','To compete with each other and glorify their city and themselves: art became civic pride. Cosimo de’ Medici set the standard.'],
 ['Were the new city dwellers against religion?','No. They stayed Christian, but enjoyed a full life in this world, and salvation became a secondary concern.'],
 ['How did the standing of artists change?','From humble craftsmen doing manual work to admired creators, even geniuses.'],
 ['Which genre grew out of patrons wanting to be remembered?','Portraiture.']];
Story.start({slug:'birth-of-the-renaissance',names:['Rebirth','Middle Ages','Ruins','Crossroads','City-states','Who rules','New values','The bank','Patrons','This world','Genius','Recall'],recall:QA});
}
