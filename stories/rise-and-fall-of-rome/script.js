/* Rise and Fall of Rome: the pictures on each slide and what tapping them does.
   Helpers ($, place, note, ...) and the slide navigation come from ../../assets/deck.js;
   the map geometry comes from map-data.js (D). */
{
const {$,$$,RM,f1,pct,place,note}=Story;
const V=D.v;
const fmt=y=>y<0?`${-y} BC`:`AD ${y}`;
const SWORDS='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l11 11M17 3L6 14" stroke="#1c1726" stroke-width="4" stroke-linecap="round"/><path d="M3 3l11 11M17 3L6 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4 1-1-4M8 16l-4 1 1-4" stroke="#fff" stroke-width="2" fill="none"/></svg>';

/* ---------- shared map ---------- */
$('#landPath').setAttribute('d',D.land);
$('#cw path').setAttribute('d',D.split.w);
$('#ce path').setAttribute('d',D.split.e);
const RI=Object.fromEntries(D.R.map(r=>[r.id,r]));
const in395=r=>!r.gone||r.gone>395;
const RIVERS='<g class="riv">'+Object.values(D.rivers).map(d=>`<path d="${d}"/>`).join('')+'</g>';
const lands=keep=>`<use href="#landPath" class="land"/><g clip-path="url(#landClip)">${D.R.filter(keep).map(r=>`<path class="rg" data-id="${r.id}" d="${r.d}"/>`).join('')}</g><use href="#landPath" class="coast"/>${RIVERS}`;
function buildMap(fig,{keep=()=>true,halves=false}={}){
  fig.style.aspectRatio=V[2]+'/'+V[3];
  const svg=$('svg',fig);svg.setAttribute('viewBox',V.join(' '));
  const sea=`<rect x="-20" y="-20" width="${V[2]+40}" height="${V[3]+40}" fill="url(#seaG)"/>`;
  const base=`<use href="#landPath" class="land"/><use href="#landPath" class="coast"/>${RIVERS}`;
  svg.innerHTML=sea+(halves?base+`<g class="half hw" clip-path="url(#cw)">${sea}${lands(keep)}</g><g class="half he" clip-path="url(#ce)">${sea}${lands(keep)}</g>`:lands(keep));
  return svg;
}
function setRegions(svg,cls){for(const p of $$('.rg',svg)){const c=cls(RI[p.dataset.id]);p.setAttribute('class',c?'rg '+c:'rg')}}
const at=(k,dx=0,dy=0)=>{const [x,y]=pct(V,[D.C[k][0]+dx,D.C[k][1]+dy]);return `left:${f1(x)}%;top:${f1(y)}%`};
const labels=list=>list.map(([k,t,c,dx,dy])=>`<span class="lb ${c}" style="${at(k,dx,dy)}">${t}</span>`).join('');
const mk=(k,name,{y=null,a='r',cls='',war=false}={})=>`<span class="mk ${cls}${war?' war':''} a-${a}" data-k="${k}"${y===null?'':` data-y="${y}"`} style="${at(k)}"><i>${war?SWORDS:''}</i><em>${name}${y===null?'':` <b>${fmt(y)}</b>`}</em></span>`;
const SEAS=[['lblMed','Mediterranean Sea','sea'],['lblBlack','Black Sea','sea opt'],['lblAtl','Atlantic Ocean','sea la opt'],['lblNorth','North Sea','sea opt'],['lblRed','Red Sea','sea opt']];

/* a year track: buttons under a map, a play button, and set(i) to show stop i */
function yearTrack(track,playBtn,stops,set){
  const yb=y=>y<0?`${-y}<small>BC</small>`:`${y}<small>AD</small>`;
  track.innerHTML=stops.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${fmt(s.y)}: ${s.h}">${yb(s.y)}</button>`).join('');
  let cur=0,timer=null;
  const go=i=>{cur=i;set(i);$$('button',track).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)})};
  const stop=()=>{clearInterval(timer);timer=null;playBtn.setAttribute('aria-pressed','false');playBtn.setAttribute('aria-label','Play the years')};
  playBtn.addEventListener('click',()=>{
    if(timer){stop();return}
    if(cur===stops.length-1)go(0);
    playBtn.setAttribute('aria-pressed','true');playBtn.setAttribute('aria-label','Pause');
    timer=setInterval(()=>{if(cur>=stops.length-1){stop();return}go(cur+1)},RM?2600:2000);
  });
  track.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();go(+b.dataset.i)});
  Story.onLeave(stop);
  go(0);
}

/* numbered tap points over a picture: each highlights its [data-k] group and fills the note */
function tapPoints(fig,cap,points,w,h){
  $('.ov',fig).insertAdjacentHTML('beforeend',points.map((p,i)=>`<button class="hs${p.side?' '+p.side:''}" data-i="${i}" aria-pressed="false" aria-label="${i+1}: ${p.h}" style="${p.k&&D.C[p.k]&&!p.x?at(p.k):`left:${f1(p.x/w*100)}%;top:${f1(p.y/h*100)}%`}"><span>${i+1}</span></button>`).join(''));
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

/* ---------- slide 1: from village to empire ---------- */
const STOPS1=[
 {y:-753,h:'A village on the Tiber',p:'By tradition Romulus founded Rome on 21 April 753 BC. It began as a cluster of huts on the Palatine Hill, above a crossing of the Tiber, ruled by kings.'},
 {y:-509,h:'Kings out, Republic in',p:'In 509 BC the Romans threw out their last king, Tarquin the Proud. In his place they elected two consuls each year, advised by the Senate: a Republic.'},
 {y:-264,h:'Master of Italy',p:'War by war Rome swallowed its neighbours in the hills of Italy: Latins, Etruscans, Samnites and at last the Greek cities of the south. By 264 BC it ruled the whole peninsula.'},
 {y:-146,h:'Carthage destroyed',p:'Three Punic Wars against Carthage, the sea power of North Africa, began in 264 BC; in the second, Hannibal crossed the Alps with elephants. In 146 BC Rome razed Carthage, and Corinth in Greece the same year.'},
 {y:-44,h:'Wealth and civil war',p:'Conquest made a few Romans immensely rich and gave generals armies loyal to them. Julius Caesar conquered Gaul, crossed the Rubicon into Italy with his army in 49 BC and made himself dictator. On 15 March 44 BC he was murdered in the Senate.'},
 {y:-27,h:'Augustus, the first emperor',p:'Caesar’s adopted son Octavian beat Mark Antony and Cleopatra at Actium in 31 BC and took Egypt. In 27 BC the Senate named him Augustus: the Republic was over and the Roman Empire had begun.'},
 {y:117,h:'The Pax Romana',p:'About two centuries of relative peace, the Pax Romana (27 BC to AD 180), let trade and cities grow. Under Trajan the empire reached its greatest size in AD 117, from Britain to the Persian Gulf.'}];
/* each step: the title above the picture, and why it mattered */
[['753 BC: a village on the Tiber','The village stood at a crossing of the Tiber, on the road between the Etruscans to the north and the Greek cities to the south. Trade passed through it.'],['509 BC: Rome becomes a Republic','Power was now shared and held for one year at a time. Ambitious men won fame by serving the city, above all in war.'],['264 BC: Rome rules Italy','The defeated Italians became allies who had to send soldiers. Rome could now raise more men than any rival.'],['146 BC: Carthage and Corinth destroyed','With Carthage gone, no power could challenge Rome at sea. The wealth of the whole Mediterranean began to flow to one city.'],['44 BC: Gaul conquered, and the Republic at war with itself','The Republic’s rules had been made for one city, not for an empire. Armies now followed their generals, not the Senate.'],['27 BC: the Roman Empire begins','One ruler ended a century of civil wars. Augustus kept the Senate and the old titles, but the army and the provinces answered to him.'],['AD 117: the empire at its greatest size','Peace inside the frontiers made possible the aqueducts, the concrete and the roads of the next three slides.']]
 .forEach(([ft,why],i)=>Object.assign(STOPS1[i],{ft,why}));
const EV1=[['carthage','Carthage',-146,'r',1],['alesia','Alesia',-52,'r',1],['rubicon','Rubicon',-49,'r',1],['actium','Actium',-31,'r',1],['alexandria','Alexandria',-30,'b',0],['sarmizegetusa','Dacia',106,'r',1],['ctesiphon','Ctesiphon',116,'l',0]];
const fig1=$('#map1'),svg1=buildMap(fig1),ov1=$('.ov',fig1);
ov1.innerHTML=labels([...SEAS,['lblGaul','Gaul','reg',-17,12],['lblSpain','Spain','reg'],['lblBritain','Britain','reg opt'],['lblGerm','Germania','reg opt'],['lblEgypt','Egypt','reg'],['lblAsia','Asia Minor','reg opt'],['lblAfrica','Africa','reg opt'],['lblSyria','Syria','reg opt',0,-16]])
 +EV1.map(([k,n,y,a,w])=>mk(k,n,{y,a,war:!!w})).join('')+mk('rome','Rome',{a:'b',cls:'cap'});
yearTrack($('#track1'),$('#play1'),STOPS1,i=>{
  const s=STOPS1[i],Y=s.y,P=i?STOPS1[i-1].y:-1e4;
  setRegions(svg1,r=>r.y<=Y?'r':'');
  for(const m of $$('.mk[data-y]',ov1)){const y=+m.dataset.y;m.hidden=y>Y;m.classList.toggle('new',y>P&&y<=Y)}
  $('.mk.cap',ov1).classList.toggle('new',i===0);
  note($('#cap1'),{yr:fmt(Y),...s});
});

/* ---------- slide 2: the aqueduct ---------- */
function arcade(x0,n,w,p,ytop,ybot,gap){
  const r=(w-p)/2,sp=ytop+gap+r;
  let d=`M${x0-p/2},${ytop}H${x0+n*w+p/2}V${ybot}`;
  for(let k=n-1;k>=0;k--){const xa=x0+k*w+p/2,xb=x0+(k+1)*w-p/2;d+=`H${xb}V${sp}A${r},${r} 0 0 0 ${xa},${sp}V${ybot}`}
  return d+`H${x0-p/2}Z`;
}
const aq=$('#aqua');
let houses='';for(let i=0,x=772;i<6;i++,x+=38){const h=26+(i*7)%14;houses+=`<path d="M${x},292V${270-h}h30V292z" fill="#e8d9bb"/><path d="M${x-3},${270-h}l18,-12 18,12z" fill="#b5553a"/>`}
let trees='';for(const [x,y,s] of [[30,140,1],[150,138,.8],[232,186,.9],[655,300,.8],[994,240,1]])trees+=`<ellipse cx="${x}" cy="${y-22*s}" rx="${7*s}" ry="${24*s}" fill="#3d5a2a"/><path d="M${x},${y}v-6" stroke="#4a3622" stroke-width="3"/>`;
$('svg',aq).innerHTML=`
<defs>
 <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ee"/><stop offset="1" stop-color="#f6e9cc"/></linearGradient>
 <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a07a55"/><stop offset="1" stop-color="#6d4e35"/></linearGradient>
</defs>
<rect width="1000" height="600" fill="url(#skyA)"/>
<path d="M0,196C90,160 170,176 260,158S430,128 540,156 760,164 860,146 960,156 1000,150V600H0Z" fill="#b6c7cc"/>
<g data-k="arches"><rect class="halo" x="286" y="208" width="420" height="300" rx="20" fill="var(--gold)"/>
 <path d="${arcade(308,6,64,16,300,600,12)}" fill="#d9c39a"/>
 <path d="${arcade(308,12,32,8,242,300,8)}" fill="#e8d8b4"/>
 <path d="M292,220H706V242H292Z" fill="#bfa47a"/><path d="M290,214H708V221H290Z" fill="#8e7a58"/></g>
<path d="M0,150C50,118 110,112 160,135C220,165 270,200 300,226C330,262 360,330 390,400C420,480 455,548 505,556C560,562 600,520 628,440C648,380 668,318 700,292H1000V600H0Z" fill="#93ad5f"/>
<path d="M160,135C220,165 270,200 300,226C330,262 360,330 390,400C420,480 455,548 505,556C440,540 400,470 365,390C320,290 250,200 160,135Z" fill="#6f8a45" opacity=".45"/>
<path d="M0,150C50,118 110,112 160,135C220,165 270,200 300,226C330,262 360,330 390,400C420,480 455,548 505,556C560,562 600,520 628,440C648,380 668,318 700,292" fill="none" stroke="#7f9a4f" stroke-width="3"/>
<g data-k="spring"><circle class="halo" cx="98" cy="162" r="40" fill="var(--gold)"/><path d="M118,168L300,232" stroke="#4d5e33" stroke-width="18" stroke-linecap="round" stroke-dasharray="3 7" opacity=".55"/><path d="M68,150h60v22h-60z" fill="#d9c39a"/><path d="M73,154h50v9h-50z" fill="#4c9be0"/></g>
${trees}
<path d="M468,560C500,567 545,567 586,556" stroke="#4c9be0" stroke-width="7" fill="none" stroke-linecap="round"/>
${houses}
<g data-k="baths"><rect class="halo" x="836" y="150" width="164" height="150" rx="16" fill="var(--gold)"/>
 <path d="M850,292V214H990V292Z" fill="#e3d0a8"/><path d="M880,214a40,40 0 0 1 80,0z" fill="#b5553a"/><path d="M846,214h148v-8H846z" fill="#c9b48a"/>
 <g fill="#5b4a3a">${[870,912,954].map(x=>`<path d="M${x},270v-26a8,8 0 0 1 16,0v26z"/>`).join('')}</g>
 <g class="steam" fill="#fff">${[0,1,2].map(i=>`<circle cx="${905+i*14}" cy="${176-i*4}" r="${8+i*2}"/>`).join('')}</g></g>
<g data-k="tank"><rect class="halo" x="690" y="186" width="80" height="112" rx="12" fill="var(--gold)"/>
 <path d="M700,292V222H760V292Z" fill="#d9c39a"/><path d="M692,222L730,200 768,222Z" fill="#b5553a"/><path d="M722,292v-22a8,8 0 0 1 16,0v22z" fill="#5b4a3a"/></g>
<path d="M780,292V276H840V292Z" fill="#cdb88f"/><rect class="pool" x="784" y="279" width="52" height="7" fill="#4c9be0"/>
<path class="jet" d="M810,276C810,238 792,244 786,276M810,276C810,238 828,244 834,276" stroke="#5fb0ef" stroke-width="3" fill="none"/>
<path d="M700,292H1000V600H700Z" fill="url(#earth)"/><path d="M700,292H1000" stroke="#86a052" stroke-width="6"/>
<path d="M724,292V306H812V292M740,292V312H930V292" stroke="#7d838a" stroke-width="9" fill="none" stroke-linejoin="round"/>
<g data-k="sewer"><rect class="halo" x="704" y="452" width="296" height="98" rx="16" fill="var(--gold)"/>
 <path d="M812,292V470M930,292V470" stroke="#4a3527" stroke-width="12"/>
 <path d="M736,470H1000V540H736A35,35 0 0 1 736,470Z" fill="#2e2219" stroke="#8a6a4c" stroke-width="5"/></g>
<path class="wtr w1" pathLength="1" d="M98,160L122,168L300,231L700,231L720,240"/>
<path class="wtr thin w2" pathLength="1" d="M724,292V306H812V282"/>
<path class="wtr thin w3" pathLength="1" d="M740,292V312H930V292"/>
<path class="wtr w4" pathLength="1" d="M812,300V524M930,300V524M716,524H1000"/>
<path class="shim" d="M122,168L300,231L700,231M716,524H1000"/>`;
$('.ov',aq).innerHTML=[[98,194,'Spring',''],[206,214,'Tunnel','opt'],[495,196,'Channel on arches',''],[730,332,'Tank',''],[812,350,'Fountain','opt'],[930,332,'Baths',''],[786,506,'Sewer',''],[900,572,'To the Tiber','opt']]
 .map(([x,y,t,c])=>`<span class="lb reg ${c}" style="left:${x/10}%;top:${y/6}%;--land:#f6efe0">${t}</span>`).join('')
 +'<button class="act" id="spring" aria-pressed="false" style="left:50%;top:10%">Open the spring</button>';
const cap2=$('#cap2');
tapPoints(aq,cap2,[
 {k:'spring',x:98,y:118,h:'The spring',p:'Aqueducts began at clean springs in the hills, often far away: the Aqua Marcia of 144 BC brought Rome water from about 90 km off. Settling tanks let the grit sink, and most of the channel then ran underground, in tunnels and covered trenches.'},
 {k:'arches',x:492,y:420,h:'Arches across the valley',p:'Where the ground dropped away, arches carried the channel across and kept it on its gentle, steady slope. The Pont du Gard in southern France, about 49 m high, stacks three tiers of them.'},
 {k:'tank',x:776,y:186,h:'The distribution tank',p:'At the edge of the city a tank, the castellum, split the flow into lead pipes. The architect Vitruvius describes three outlets: public fountains and basins, the baths, and private houses that paid for their water.'},
 {k:'baths',x:950,y:160,h:'Public baths',p:'Baths were the city’s meeting place, with cold, warm and hot rooms heated from below by a hypocaust. The Baths of Caracalla, opened in AD 216, held about 1,600 bathers at a time.'},
 {k:'sewer',x:870,y:504,h:'Sewers to the river',p:'The water never stopped running, so it flushed the drains. Rome’s great sewer, the Cloaca Maxima, was begun under the kings around 600 BC; part of it still empties into the Tiber.'}],1000,600);
$('#spring').addEventListener('click',e=>{
  const on=!aq.classList.contains('on');aq.classList.toggle('on',on);e.currentTarget.setAttribute('aria-pressed',on);
  e.currentTarget.textContent=on?'Close the spring':'Open the spring';
  note(cap2,on?{h:'The water is running',p:'From the spring, through the hill, over the arches, into the tank, out to the fountain and the baths, and away through the sewer: gravity alone, night and day.'}:{h:'Follow the water',p:'Press <b>Open the spring</b>, then tap the numbered points from the hills down to the river.'});
});

/* ---------- slide 3: the Pantheon ---------- */
const dm=$('#dome'),cx=600,fy=590,R=216.5,cy=fy-R,oc=40;
const inY=x=>cy-Math.sqrt(R*R-(x-cx)**2);
const yo=f1(inY(cx-oc));
const half=s=>{const X=v=>f1(cx+s*v);return `M${X(R+60)},${fy}V290H${X(R+40)}V272H${X(R+20)}V254H${X(R)}V238C${X(150)},180 ${X(80)},150 ${X(oc)},149V${yo}A${R},${R} 0 0 ${s<0?0:1} ${X(R)},${cy}V${fy}Z`};
const pol=(a,r,s)=>[f1(cx+s*r*Math.cos(a*Math.PI/180)),f1(cy-r*Math.sin(a*Math.PI/180))];
let notches='',back='';
for(let i=0;i<5;i++){const a0=8+i*11.5,a1=a0+8.5;for(const s of [-1,1])notches+=`<path d="M${pol(a0,R,s)}L${pol(a0,R+11,s)}L${pol(a1,R+11,s)}L${pol(a1,R,s)}Z" fill="#efe3cb"/>`;
  const y0=cy-R*Math.sin(a1*Math.PI/180),y1=cy-R*Math.sin(a0*Math.PI/180),w0=R*Math.cos(a1*Math.PI/180),w1=R*Math.cos(a0*Math.PI/180);
  for(let k=0;k<14;k++){const p0=(-90+k*180/14+1.4)*Math.PI/180,p1=(-90+(k+1)*180/14-1.4)*Math.PI/180;
    back+=`<path d="M${f1(cx+w1*Math.sin(p0))},${f1(y1)}L${f1(cx+w0*Math.sin(p0))},${f1(y0)}L${f1(cx+w0*Math.sin(p1))},${f1(y0)}L${f1(cx+w1*Math.sin(p1))},${f1(y1)}Z"/>`}}
const cols=[92,140,188,236].map(x=>`<rect x="${x}" y="470" width="18" height="108" fill="#ebe3d4"/><rect x="${x+9}" y="470" width="9" height="108" fill="#d3c9b7"/><rect x="${x-4}" y="462" width="26" height="9" fill="#d8cfbd"/><rect x="${x-3}" y="572" width="24" height="6" fill="#d8cfbd"/>`).join('');
const arcBand=f1(R+5);
$('svg',dm).innerHTML=`
<defs>
 <linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcdaf0"/><stop offset="1" stop-color="#f6eedf"/></linearGradient>
 <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient>
 <clipPath id="cut"><path d="${half(-1)}${half(1)}"/></clipPath>
 <clipPath id="inside"><path d="M${cx-R},${fy}V${cy}A${R},${R} 0 0 1 ${cx+R},${cy}V${fy}Z"/></clipPath>
</defs>
<rect width="1000" height="640" fill="url(#skyP)"/>
<path d="M0,590H1000V640H0Z" fill="#c4b393"/><path d="M0,590H1000" stroke="#a6946f" stroke-width="3"/>
<path d="M266,590V318H326V590Z" fill="#dccbaa"/><path d="M262,318H330V308H262Z" fill="#c9b48a"/>
<path d="M70,578H282V590H70Z" fill="#cbbd9f"/>${cols}
<path d="M78,440H272V462H78Z" fill="#e3d8c4"/><path d="M74,440L175,392 276,440Z" fill="#e6dcc8"/><path d="M92,436L175,398 258,436Z" fill="#d6c9b1"/>
<path d="M${cx-R},${fy}V${cy}A${R},${R} 0 0 1 ${cx+R},${cy}V${fy}Z" fill="#efe3cb"/>
<g clip-path="url(#inside)"><g fill="#dccaa6">${back}</g>
 <path d="M${cx-R},470H${cx+R}M${cx-R},${cy}H${cx+R}" stroke="#cdb994" stroke-width="3"/>
 <g fill="#d8c39c">${[460,740].map(x=>`<rect x="${x-26}" y="490" width="52" height="100"/>`).join('')}<path d="M570,590V430a30,30 0 0 1 60,0V590Z"/></g>
 <path d="M${cx-oc+2},${yo}L${cx+oc-2},${yo}L790,560 705,590Z" fill="url(#beam)" opacity=".6"/><ellipse cx="748" cy="583" rx="48" ry="9" fill="#fff3cc" opacity=".8"/></g>
<g data-k="mix"><g clip-path="url(#cut)"><rect x="300" y="470" width="600" height="130" fill="#8d8273"/><rect x="300" y="${cy}" width="600" height="${f1(470-cy)}" fill="#a49582"/><rect x="300" y="262" width="600" height="${f1(cy-262)}" fill="#b19d80"/><rect x="300" y="120" width="600" height="142" fill="#cbbb9d"/></g>
 <path d="${half(-1)}${half(1)}" fill="none" stroke="#5b4f40" stroke-width="1.6"/></g>
${notches}
<g data-k="walls"><rect class="halo" x="${cx-R-72}" y="282" width="84" height="314" rx="10" fill="var(--gold)" style="mix-blend-mode:multiply"/></g>
<g data-k="coffers"><path class="halo" d="M${pol(6,arcBand,-1)}A${arcBand},${arcBand} 0 0 1 ${pol(60,arcBand,-1)}" fill="none" stroke="var(--gold)" stroke-width="30" stroke-linecap="round" style="mix-blend-mode:multiply"/></g>
<g data-k="oculus"><circle class="halo" cx="${cx}" cy="152" r="34" fill="var(--gold)"/></g>
<g data-k="water"><rect class="halo" x="${cx+R-14}" y="586" width="96" height="54" rx="8" fill="var(--gold)"/><path d="M${cx-R-66},590h72v44h-72zM${cx+R-6},590h72v44h-72z" fill="#9b8d78" stroke="#5b4f40" stroke-width="1.4"/></g>
<g fill="#3b2a20"><circle cx="700" cy="573" r="2.6"/><rect x="698" y="576" width="4" height="9" rx="1.5"/><path d="M698.4,584.5l-1.4,5.5h2l1-4 1 4h2l-1.4-5.5z"/></g>
<g class="sph"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#c99419" fill-opacity=".1" stroke="#c99419" stroke-width="3" stroke-dasharray="10 7"/><path d="M${cx-R},${cy}H${cx+R}M${cx},${fy}V${yo}" stroke="#c99419" stroke-width="2"/></g>`;
$('.ov',dm).innerHTML=[[175,615,'Portico',''],[600,615,'Rotunda','']].map(([x,y,t,c])=>`<span class="lb reg ${c}" style="left:${x/10}%;top:${y/6.4}%;--land:#f6efe0">${t}</span>`).join('')
 +[[700,360,'43.3 m'],[600,500,'43.3 m']].map(([x,y,t])=>`<span class="lb dim" style="left:${x/10}%;top:${y/6.4}%">${t}</span>`).join('')
 +[[200,'Light pumice'],[318,'Brick and tuff'],[420,'Tuff and brick'],[482,'Heavy travertine']].map(([y,t])=>`<span class="lb band" style="right:1.5%;top:${y/6.4}%;transform:translate(0,-50%)">${t}</span>`).join('')
 +'<button class="act" id="sphereBtn" aria-pressed="false" style="left:19%;top:9%">Fit the sphere</button>';
const cap3=$('#cap3');
const clear3=tapPoints(dm,cap3,[
 {k:'oculus',x:600,y:112,h:'The oculus',p:'An open eye about 8 m across at the top is the only window. A disc of sunlight moves round the walls through the day; rain falls in and drains through small holes in the gently domed floor.'},
 {k:'coffers',x:430,y:262,h:'Coffers',p:'140 sunken panels in five rings of 28 take weight out of the inside of the dome and make it look lighter still.'},
 {k:'mix',x:700,y:172,h:'Lighter towards the top',p:'The builders changed the stones in the mix as they rose: heavy travertine low down, then tuff and brick, and light volcanic pumice near the top. The dome also thins, from about 6 m at its base to about 1.2 m at the oculus.',on:()=>dm.classList.add('layersOn')},
 {k:'walls',x:353,y:520,h:'Walls 6 m thick',p:'The round wall carries the whole dome. It is hollowed by niches and by brick relieving arches hidden in the concrete, which steer the weight down onto solid piers.'},
 {k:'water',x:862,y:576,h:'Concrete that sets underwater',p:'The binder was lime mixed with pozzolana, a volcanic ash. It hardens by a chemical reaction, not by drying, so it sets even underwater: that is how Romans built harbours out into the open sea. Here a ring of concrete about 7 m wide and 4.5 m deep carries the building.'}],1000,640);
dm.addEventListener('click',e=>{if(e.target.closest('.hs')&&!e.target.closest('.hs[data-i="2"]'))dm.classList.remove('layersOn')});
$('#sphereBtn').addEventListener('click',e=>{
  const on=!dm.classList.contains('sphere');clear3();dm.classList.remove('layersOn');
  dm.classList.toggle('sphere',on);e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Hide the sphere':'Fit the sphere';
  if(on)note(cap3,{h:'A perfect sphere fits inside',p:'The dome is 43.3 m across, and the top of the oculus is 43.3 m above the floor: a ball that size would just touch the floor and the opening. It stayed the largest dome in the world for about 1,300 years.'});
});

/* ---------- slide 4: roads ---------- */
const fig4=$('#map4'),svg4=buildMap(fig4,{keep:r=>r.y<=117}),ov4=$('.ov',fig4);
setRegions(svg4,()=>'t');
const RT=D.routes;
svg4.insertAdjacentHTML('beforeend',Object.entries(RT).map(([k,r])=>r.land.map(d=>`<path class="road" data-r="${k}" d="${d}"/>`).join('')+r.sea.map(d=>`<path class="seaway" data-r="${k}" d="${d}"/>`).join('')).join('')+'<path class="trail" id="trail4" pathLength="1"/><path id="route4" fill="none" stroke="none"/>');
const vias={};
for(const [k,r] of Object.entries(RT))for(const [n,x,y] of r.names)(vias[n]??={x,y,r:[]}).r.push(k);
const VIA_AT={'Via Domitia':'-100%,25%','Via Appia':'14px,-50%','Via Augusta':'-100%,-50%','Via Agrippa':'12px,-50%'};
const DEST={londinium:{n:'Londinium',d:'Along the Via Aurelia up the coast of Italy, across southern Gaul, north on the Via Agrippa to the Channel, then by boat to Britain.'},
 gades:{n:'Gades',d:'Along the coast of Italy and southern Gaul, then the Via Domitia to the Pyrenees and the Via Augusta down through Spain to the Atlantic.'},
 antioch:{n:'Antioch',d:'Down the Via Appia to Brundisium, by boat across the Adriatic, along the Via Egnatia to Byzantium, then over the mountains of Asia Minor.'}};
ov4.innerHTML=Object.entries(vias).map(([n,o])=>{const [px,py]=pct(V,[o.x,o.y]);return `<span class="lb via opt" data-r="${o.r.join(' ')}" style="left:${f1(px)}%;top:${f1(py)}%;transform:translate(${VIA_AT[n]||'-50%,-135%'})">${n}</span>`}).join('')
 +labels(SEAS.slice(0,2))+mk('rome','Rome',{a:'b',cls:'cap'})
 +Object.entries(DEST).map(([k,o])=>`<button class="dest" data-r="${k}" aria-pressed="false" style="${at(k)}">${o.n}</button>`).join('')
 +'<div class="courier" id="courier" hidden><svg viewBox="0 0 34 26" width="34" height="26"><path d="M5 15c2-5 14-6 19-3l4-5 3 1-2 6c1 2 0 4-2 4l-1 6h-2l-1-5c-4 1-9 1-13 0l-1 5H7v-5c-3-1-4-3-2-4z" fill="#5a3a24" stroke="#fff" stroke-width="1.2"/><circle cx="15" cy="4" r="2.6" fill="#e0b088" stroke="#fff" stroke-width=".8"/><path d="M12 7h6l1 6h-8z" fill="#b3261e" stroke="#fff" stroke-width=".8"/></svg></div>';
const route4=$('#route4'),trail4=$('#trail4'),courier=$('#courier'),cap4=$('#cap4');
let ride=0;
function send(k){
  cancelAnimationFrame(ride);
  const r=RT[k],d='M'+r.pts.map(p=>p.join(',')).join('L');
  route4.setAttribute('d',d);trail4.setAttribute('d',d);
  fig4.classList.add('picked');$$('.road,.seaway',svg4).forEach(p=>p.classList.toggle('on',p.dataset.r===k));
  $$('.dest',ov4).forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===k));
  $$('.via',ov4).forEach(l=>l.hidden=!l.dataset.r.split(' ').includes(k));
  const L=route4.getTotalLength(),days=Math.round(r.km/80);courier.hidden=false;
  const pos=e=>{const p=route4.getPointAtLength(L*e),q=route4.getPointAtLength(Math.min(L,L*e+3));place(courier,V,[p.x,p.y]);courier.classList.toggle('west',q.x<p.x-.01);trail4.style.strokeDashoffset=1-e};
  note(cap4,{h:`On the road to ${DEST[k].n}`,p:DEST[k].d});
  const T=RM?1:4200,t0=performance.now();
  const step=now=>{const t=Math.min(1,(now-t0)/T);pos(t<.5?2*t*t:1-Math.pow(2-2*t,2)/2);
    if(t<1){ride=requestAnimationFrame(step);return}
    note(cap4,{h:`Rome to ${DEST[k].n}: about ${r.km.toLocaleString('en')} km`,p:`${DEST[k].d} At about 80 km a day, an imperial courier needed about ${days} days.`})};
  ride=requestAnimationFrame(step);
}
ov4.addEventListener('click',e=>{const b=e.target.closest('.dest');if(b)send(b.dataset.r)});
Story.onLeave(()=>cancelAnimationFrame(ride));

/* ---------- slide 5: too big for one ruler ---------- */
const fig5=$('#map5'),svg5=buildMap(fig5,{keep:in395,halves:true}),ov5=$('.ov',fig5);
setRegions(svg5,()=>'r');
svg5.insertAdjacentHTML('beforeend',`<path class="cut" pathLength="1" d="${D.split.line}"/>`);
ov5.innerHTML=labels(SEAS.slice(0,2))+labels([['lblWest','Western Empire','halfname opt w',-72,113],['lblEast','Eastern Empire','halfname opt e']])
 +mk('rome','Rome',{a:'b',cls:'w'})
 +[['milan','Milan','w'],['byzantium','Constantinople','e']].map(([k,t,s])=>`<span class="lb reg opt ${s}" style="${at(k)};transform:translate(18px,-50%)">${t}</span>`).join('')
 +'<button class="act" id="split" aria-pressed="false" style="'+at('btn395')+'">Split in 395</button>';
const cap5=$('#cap5');
const ro5=new ResizeObserver(()=>fig5.style.setProperty('--k',fig5.clientWidth/V[2]));ro5.observe(fig5);
const clear5=tapPoints(fig5,cap5,[
 {k:'hadrianswall',side:'w',h:'Hadrian’s Wall',p:'Begun in AD 122, it ran 117 km across northern Britain, with a small fort every Roman mile. Twenty years later the Antonine Wall was built further north, in Scotland.'},
 {k:'frontier',side:'w',h:'The Rhine and the Danube',p:'Thousands of kilometres of river frontier faced the Germanic peoples. Rivers can freeze, and soldiers spread thinly along them could not stop a determined crossing.'},
 {k:'euphrates',side:'e',h:'The Euphrates',p:'In the east the frontier faced Persia, Rome’s one great rival state. Holding both fronts at once needed more soldiers and money than one emperor could find.'},
 {k:'milan',side:'w',h:'Diocletian divides the work',p:'Diocletian (emperor 284–305), ruling from Nicomedia in the east, made his comrade Maximian emperor of the West in 286, based at Milan. In 293 each took a junior partner: four rulers, the Tetrarchy.'},
 {k:'byzantium',side:'e',h:'Constantinople',p:'Constantine rebuilt the old Greek city of Byzantium as a new capital on the Bosporus, between Europe and Asia, and dedicated it on 11 May 330. Its walls, harbours and trade made it the richest city of the empire.'}],1,1);
$('#split').addEventListener('click',e=>{
  const on=!fig5.classList.contains('split');clear5();
  fig5.classList.toggle('split',on);e.currentTarget.setAttribute('aria-pressed',on);
  setRegions(svg5,r=>on&&r.s==='e'?'e':'r');
  note(cap5,on?{h:'395: split for good',p:'When Theodosius I died in January 395 his sons divided the empire: Arcadius ruled the East from Constantinople, Honorius the West. The two halves never joined again.'}:{h:'An empire too large to hold',p:'Tap the numbered points, then press <b>Split in 395</b> on the map.'});
});

/* ---------- slide 6: the West falls ---------- */
const STOPS6=[
 {y:376,h:'The Huns push the Goths west',p:'Horsemen from the steppes, the Huns, drove the Goths from their lands north of the Black Sea. In 376 tens of thousands of Goths crossed the Danube into the empire; in 378 they destroyed a Roman army at Adrianople and killed Emperor Valens.'},
 {y:406,h:'Across the frozen Rhine',p:'On the last day of 406, by tradition over the frozen river, Vandals, Alans and Suebi crossed the Rhine near Mainz and spread through Gaul. Franks pressed across the lower Rhine.'},
 {y:410,h:'Rome is sacked',p:'On 24 August 410 Alaric’s Visigoths broke into Rome and looted it for three days: the first enemy inside the city for about 800 years. Around the same time the last Roman troops left Britain.'},
 {y:439,h:'A slow collapse',p:'Heavy taxes emptied the countryside and civil wars drained the legions. The Visigoths settled in Gaul and Spain; the Vandals crossed to Africa in 429 and took Carthage, the West’s richest province, in 439. In 455 they sailed over and sacked Rome again.'},
 {y:476,h:'The quiet end',p:'On 4 September 476 the Germanic general Odoacer deposed the teenage emperor Romulus Augustulus at Ravenna and sent the imperial regalia to Constantinople. No final battle: the Western Empire simply stopped. The East lived on for almost a thousand years more; that story is <a href="../fall-of-constantinople/index.html">Fall of Constantinople</a>.'}];
/* each step: the title above the picture, and why it mattered */
[['376 to 378: the Goths cross the Danube','A whole people had settled inside the empire under its own leaders, and Rome could not drive it out again.'],['406: Vandals, Alans and Suebi cross the Rhine','Rome had too few soldiers to guard the Rhine and Italy at the same time. Once across, the newcomers stayed.'],['410: the Visigoths sack Rome','Rome was no longer the capital, but the shock was felt everywhere: the Eternal City could fall.'],['410 to 455: the provinces slip away','Africa’s grain and taxes had fed Rome and paid for the western army. Without them the emperors could not pay their soldiers.'],['476: the last western emperor is deposed','The Western Empire was gone, but its roads, its laws and its language stayed. The next story, The Middle Ages, begins here.']]
 .forEach(([ft,why],i)=>Object.assign(STOPS6[i],{ft,why}));
const fig6=$('#map6'),svg6=buildMap(fig6,{keep:in395}),ov6=$('.ov',fig6);
svg6.insertAdjacentHTML('beforeend',`<path d="${D.split.line}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="5 4" opacity=".9"/>`
 +D.mig.map(m=>`<path class="mig${m.id==='vand3'?' sea':''}" data-id="${m.id}" pathLength="1" marker-end="url(#arrow)" d="${m.d}"/>`).join(''));
const migEls=$$('.mig',svg6);
/* where each tribe's name sits along its arrow, and which side of it */
const TRIBE_AT={frank:[.35,'-50%,-125%'],vand1:[.6,'-20%,25%'],vand3:[.12,'14px,-30%']};
const tribeAt=migEls.map((p,i)=>{const [f]=TRIBE_AT[D.mig[i].id]||[.5],q=p.getPointAtLength(p.getTotalLength()*f);return pct(V,[q.x,q.y])});
ov6.innerHTML=labels(SEAS.slice(0,2))
 +D.mig.map((m,i)=>`<span class="lb k" data-m="${m.id}" style="left:${f1(tribeAt[i][0])}%;top:${f1(tribeAt[i][1])}%;transform:translate(${(TRIBE_AT[m.id]||[])[1]||'-50%,-50%'})" hidden>${m.n}</span>`).join('')
 +[['adrianople','Adrianople',378,'b',1],['mainz','Mainz',406,'r',0],['carthage','Carthage',439,'r',0],['ravenna','Ravenna',476,'t',0]].map(([k,n,y,a,w])=>mk(k,n,{y,a,cls:'w',war:!!w})).join('')
 +`<span class="mk w keep a-b" id="rome6" style="${at('rome')}"><i></i><em>Rome</em></span>`+mk('byzantium','Constantinople',{a:'r',cls:'cap e'});
/* the battle of Adrianople (378) belongs to the first step, which starts in 376 */
{const m=$('.mk[data-k="adrianople"]',ov6);m.dataset.y=376;m.classList.add('low')}
yearTrack($('#track6'),$('#play6'),STOPS6,i=>{
  const s=STOPS6[i],Y=s.y,P=i?STOPS6[i-1].y:0;
  setRegions(svg6,r=>r.s==='e'?'e':(r.fall&&r.fall<=Y?'x':'r'));
  const last={};
  D.mig.forEach((m,j)=>{const on=m.y<=Y;migEls[j].classList.toggle('seen',on);if(on)last[m.n]=m.id});
  for(const l of $$('.lb.k',ov6))l.hidden=last[l.textContent]!==l.dataset.m;
  for(const m of $$('.mk[data-y]',ov6)){const y=+m.dataset.y;m.hidden=y>Y;m.classList.toggle('new',y>P&&y<=Y)}
  const r6=$('#rome6'),sacked=Y>=410;r6.classList.toggle('war',sacked);r6.classList.toggle('new',Y===410);
  $('i',r6).innerHTML=sacked?SWORDS:'';$('em',r6).innerHTML=Y===410?'Rome sacked <b>AD 410</b>':'Rome';
  note($('#cap6'),{yr:'AD '+Y,...s});
});

/* ---------- slide 7: recall ---------- */
const QA=[
 ['When was Rome founded, by tradition?','753 BC, as a village of huts above the Tiber.'],
 ['When did Rome become a Republic?','509 BC, when it threw out its last king.'],
 ['Which rival city did Rome destroy in 146 BC?','Carthage, in North Africa, at the end of the Punic Wars.'],
 ['Who was the first emperor, and from when?','Octavian, named Augustus in 27 BC.'],
 ['How did aqueducts move water without pumps?','By gravity: the channel fell gently all the way, crossing valleys on arches.'],
 ['What let Roman concrete set underwater?','Pozzolana, a volcanic ash mixed with lime.'],
 ['When did the empire split for good?','In 395, into a Western and an Eastern Empire.'],
 ['What happened in 410 and in 476?','410: the Visigoths sacked Rome. 476: Odoacer deposed Romulus Augustulus, the last western emperor.']];

Story.start({slug:'rise-and-fall-of-rome',names:['Rise','Water','Concrete','Roads','Split','Fall','Recall'],recall:QA});
}
