/* Three Pillars of the Renaissance: the pictures on each slide and what tapping them does.
   The slides are in date order and were renumbered; the comments below keep the numbers the pictures were first built under.
   Helpers ($, note, ...) and the slide navigation come from ../../assets/deck.js;
   the Atlantic map on slide 7 comes from map-data.js (D.atl). */
{
const {$,$$,RM,f1,note}=Story;
const xy=(x,y,w,h)=>`left:${f1(x/w*100)}%;top:${f1(y/h*100)}%`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const INK='#4a3220';
const paper=(w,h)=>`<rect width="${w}" height="${h}" fill="url(#paperG)"/>`;
const yrNote=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.more||'')};

/* numbered tap points over a picture (w x h): each highlights its [data-k] group and fills the note.
   A point with m only shows in that mode of the picture (see showMode). */
function tapPoints(fig,cap,points,w,h){
  /* a point with box: [x, y, w, h] is a labelled area instead of a numbered dot */
  $('.ov',fig).insertAdjacentHTML('beforeend',points.map((p,i)=>p.box?
    `<button class="hs bx" data-i="${i}"${p.m?` data-m="${p.m}"`:''} aria-pressed="false" aria-label="${p.n||i+1}: ${p.h}" style="${xy(p.box[0],p.box[1],w,h)};width:${f1(p.box[2]/w*100)}%;height:${f1(p.box[3]/h*100)}%${p.c?';color:'+p.c:''}"><span>${p.lab}</span></button>`:
    `<button class="hs" data-i="${i}"${p.m?` data-m="${p.m}"`:''} aria-pressed="false" aria-label="${p.n||i+1}: ${p.h}" style="${xy(p.x,p.y,w,h)}"><span>${p.n||i+1}</span></button>`).join(''));
  const clear=()=>{fig.classList.remove('focus');$$('.hs',fig).forEach(x=>x.setAttribute('aria-pressed','false'));$$('[data-k]',fig).forEach(g=>g.classList.remove('hi'))};
  fig.addEventListener('click',e=>{
    const b=e.target.closest('.hs');if(!b)return;const p=points[+b.dataset.i];
    $$('.hs',fig).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');
    fig.classList.add('focus');$$('svg [data-k]',fig).forEach(g=>g.classList.toggle('hi',g.dataset.k===p.k));
    if(p.on)p.on(p);else yrNote(cap,p);
  });
  return clear;
}
const showMode=(fig,m)=>$$('.hs[data-m]',fig).forEach(b=>{b.hidden=b.dataset.m!==m});
/* a row of buttons where one is pressed: calls cb(value) when another is chosen */
function opts(group,cb){
  group.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
    $$('button',group).forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v);
  });
}

/* ---------- slide 1: the temple on three pillars ---------- */
const temple=$('#temple'),cap1=$('#cap1');
const P1=[
 {k:'h',x:320,name:'Humanism',mid:'Dogma',c:'var(--hum)',tint:'#dbe4f3',
  core:'Rooted in Greco-Roman Humanitas (“Man is the measure of all things”). Focused on human potential, studia humanitatis (history, literature, philosophy), critical thinking (rationalism), and evidence (empiricism).',
  contra:'Medieval scholars subordinated classics to Christian dogma and saw history as God’s will; Humanists valued classics for living well now and divided history into Ancient, Medieval (“Dark Ages”), and Modern.'},
 {k:'s',x:500,name:'Secular outlook',mid:'Piety',c:'var(--sec)',tint:'#dcecd8',
  core:'A “this-worldly” focus celebrating earthly life, material wealth, and practical morality—not anti-religious, just excited by life on Earth.',
  contra:'Shifted away from the medieval obsession with piety, asceticism, and waiting for a promised heaven.'},
 {k:'i',x:680,name:'Individualism',mid:'Hierarchy',c:'var(--ind)',tint:'#eedcec',
  core:'Celebrating unique personal genius, emotional expression, and winning fame and glory through meritorious deeds.',
  contra:'Broke free from feudal hierarchy and religious conformity, birthing the ideal of the “Universal Man” (Renaissance Man).'}];
const column=({x,tint,k})=>`<g data-k="${k}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">
 <rect x="${x-50}" y="470" width="100" height="16" fill="#efe3c8"/><ellipse cx="${x}" cy="466" rx="44" ry="9" fill="#efe3c8"/>
 <path d="M${x-34},462L${x-29},216H${x+29}L${x+34},462Z" fill="${tint}"/>
 <path d="M${x-20},456L${x-17},222M${x-7},458L${x-6},222M${x+7},458L${x+6},222M${x+20},456L${x+17},222" fill="none" stroke-width="1.2" opacity=".55"/>
 <rect x="${x-36}" y="204" width="72" height="12" fill="${tint}"/><rect x="${x-46}" y="194" width="92" height="10" fill="#efe3c8"/>
 <circle cx="${x-40}" cy="214" r="11" fill="#efe3c8"/><circle cx="${x+40}" cy="214" r="11" fill="#efe3c8"/>
 <path d="M${x-40},214m-5,0a5,5 0 1 1 5,5M${x+40},214m5,0a5,5 0 1 0 -5,5" fill="none" stroke-width="1.6"/></g>`;
const arch=(a,b,y,top)=>{const m=(a+b)/2,r=(b-a)*.86;return `M${a},${y}A${r},${r} 0 0 1 ${m},${top}A${r},${r} 0 0 1 ${b},${y}`};
const pier=({x,k})=>`<g data-k="${k}" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
 <rect x="${x-34}" y="474" width="68" height="12" fill="#e6dcc8"/>
 <rect x="${x-34}" y="232" width="10" height="242" fill="#d9cfba"/><rect x="${x+24}" y="232" width="10" height="242" fill="#d9cfba"/>
 <rect x="${x-22}" y="226" width="44" height="248" fill="#e6dcc8"/>
 <path d="M${x-38},226h76l-6,-12h-64z" fill="#cfc2a6"/><path d="M${x-30},220q8,-10 15,0q8,-10 15,0q8,-10 15,0q8,-10 15,0" fill="none" stroke-width="1.5"/></g>`;
temple.querySelector('svg').innerHTML=paper(1000,600)+
 `<path d="M0,548H1000V600H0Z" fill="#e3d2ad"/><path d="M0,548H1000" stroke="${INK}" stroke-width="1.5" opacity=".5"/>
 <g stroke="${INK}" stroke-width="2" fill="#efe3c8"><rect x="150" y="530" width="700" height="22"/><rect x="170" y="508" width="660" height="22"/><rect x="190" y="486" width="620" height="22"/></g>
 <g class="fade" id="t1ren">
  <g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" fill="#efe3c8">
   <path d="M214,92L500,22L786,92Z"/><path d="M262,84L500,36L738,84Z" fill="none" stroke-width="1.3"/>
   <rect x="214" y="92" width="572" height="14"/><rect x="230" y="106" width="540" height="46" fill="#f3e9d4"/><rect x="230" y="152" width="540" height="42"/>
   <path d="M230,166H770M230,180H770" fill="none" stroke-width="1" opacity=".5"/>
  </g>
  <text x="500" y="140" text-anchor="middle" style="font:800 32px var(--display);letter-spacing:.32em;fill:#5a3a1c">RINASCITA</text>
  <circle cx="500" cy="64" r="12" fill="#e2b648" stroke="${INK}" stroke-width="2"/>
  ${P1.map(column).join('')}
 </g>
 <g class="fade off" id="t1mid">
  <path d="M170,140L500,18L830,140Z" fill="#cdbfa3" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="500" cy="92" r="30" fill="#7a2f3a" stroke="${INK}" stroke-width="2"/><path d="M500,62v60M470,92h60M479,71l42,42M521,71l-42,42" stroke="#e2b648" stroke-width="2.5"/>
  <rect x="170" y="140" width="30" height="346" fill="#e6dcc8" stroke="${INK}" stroke-width="2"/><rect x="800" y="140" width="30" height="346" fill="#e6dcc8" stroke="${INK}" stroke-width="2"/>
  <rect x="200" y="140" width="600" height="16" fill="#d9cfba" stroke="${INK}" stroke-width="2"/>
  <g fill="#30477f" stroke="${INK}" stroke-width="1.5">${[[230,290],[350,450],[530,650],[710,770]].map(([a,b])=>{const m=(a+b)/2,w=(b-a)*.3;return `<path d="M${m-w},440V300Q${m},250 ${m+w},300V440Z"/><path d="M${m-w},330H${m+w}M${m-w},370H${m+w}M${m-w},405H${m+w}M${m},280V440" fill="none" stroke="#a83a3a" stroke-width="3"/>`}).join('')}</g>
  <g fill="none" stroke="${INK}" stroke-width="3">${[[200,320],[320,500],[500,680],[680,800]].map(([a,b])=>`<path d="${arch(a,b,226,170)}"/>`).join('')}</g>
  ${P1.map(pier).join('')}
 </g>`;
$('.ov',temple).innerHTML=P1.map(p=>`<span class="tl ren" style="--c:${p.c};${xy(p.x,572,1000,600)}">${p.name.replace(' ','<br>')}</span><span class="tl mid off" style="--c:var(--sepia);${xy(p.x,572,1000,600)}">${p.mid}</span>`).join('');
let age1='ren',pil1=-1;
const say1=()=>{
  if(pil1<0){note(cap1,age1==='ren'?{h:'Three pillars',p:'Tap a numbered pillar to see its core idea. Then switch to <b>The Middle Ages</b> to compare.'}:{h:'The Middle Ages',p:'In the same three places the medieval world stood on dogma, piety and hierarchy. Tap a numbered pier to compare.'});return}
  const p=P1[pil1];
  yrNote(cap1,age1==='ren'?{who:`Pillar ${pil1+1} · core idea`,h:p.name,p:p.core}:{who:`Pillar ${pil1+1} · contrast with the Middle Ages`,h:`${p.mid}, not ${p.name.toLowerCase()}`,p:p.contra});
};
tapPoints(temple,cap1,P1.map((p,i)=>({k:p.k,x:p.x,y:330,h:p.name,on:()=>{pil1=i;say1()}})),1000,600);
opts($('#age1'),v=>{
  age1=v;$('#t1ren').classList.toggle('off',v!=='ren');$('#t1mid').classList.toggle('off',v==='ren');
  $$('.tl.ren',temple).forEach(e=>e.classList.toggle('off',v!=='ren'));$$('.tl.mid',temple).forEach(e=>e.classList.toggle('off',v==='ren'));
  say1();
});

/* ---------- slide 2: before Giotto and by Giotto ---------- */
const giotto=$('#giotto'),cap2=$('#cap2');
const SKIN='#e6c6a0',HAIR='#5b3b22';
/* a standing figure, feet at (x, y), h tall; the upper body bows by bend degrees at the hip;
   arms: pray, up, back, face, open, hold */
function figure(x,y,{h=230,bend=0,col='#a8402c',arms='pray',back=false,grief=false,hd=16,halo=true}){
  const t=-h,hip=-h*.46,ax=22,ay=t+52;
  const A={pray:`M${-ax},${ay}Q-14,${t+95} 0,${t+92}M${ax},${ay}Q14,${t+95} 0,${t+92}`,up:`M${-ax},${ay}L-48,${t+6}M${ax},${ay}L48,${t+6}`,
   back:`M${-ax},${ay}L-56,${t+104}M${ax},${ay}L56,${t+104}`,face:`M${-ax},${ay}Q-28,${t+40} -9,${t+22}M${ax},${ay}Q28,${t+40} 9,${t+22}`,
   open:`M${-ax},${ay}L-58,${t+74}M${ax},${ay}L58,${t+74}`,hold:`M${-ax},${ay}L-40,${t+100}M${ax},${ay}L-10,${t+104}`}[arms];
  const hands={pray:[[0,t+92]],up:[[-48,t+6],[48,t+6]],back:[[-56,t+104],[56,t+104]],face:[[-9,t+22],[9,t+22]],open:[[-58,t+74],[58,t+74]],hold:[[-40,t+100],[-10,t+104]]}[arms];
  const face=back?'':`<path d="M-6,${t+14}h.1M6,${t+14}h.1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`+(grief?`<path d="M-10,${t+8}L-3,${t+11}M10,${t+8}L3,${t+11}M-4,${t+24}q4,-3 8,0" fill="none" stroke="${INK}" stroke-width="1.6"/>`:`<path d="M-4,${t+23}h8" stroke="${INK}" stroke-width="1.4"/>`);
  return `<g transform="translate(${x},${y})" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">
   <path d="M-31,0L-23,${hip}H23L31,0Z" fill="${col}"/><path d="M-12,-4L-9,${hip+6}M10,-4L8,${hip+6}" fill="none" stroke-width="1" opacity=".45"/>
   <g transform="rotate(${bend} 0 ${hip})">
   ${halo?`<circle cy="${t+14}" r="${hd+9}" fill="#e2b648" stroke="#a87d1c"/>`:''}
   <path d="M-23,${hip+3}L-24,${t+40}Q0,${t+26} 24,${t+40}L23,${hip+3}Z" fill="${col}"/>
   <path d="${A}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"/><path d="${A}" fill="none" stroke-width="1" opacity=".5"/>
   ${hands.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="6" fill="${SKIN}"/>`).join('')}
   <circle cy="${t+14}" r="${hd}" fill="${back?HAIR:SKIN}"/>${face}</g></g>`;
}
/* a mourner sitting with his back to us, heavy as a boulder */
const seated=(x,y,col,s=1)=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${INK}" stroke-width="1.6"><circle cy="-132" r="30" fill="#e2b648" stroke="#a87d1c"/><path d="M-62,0Q-68,-72 -32,-102Q0,-118 32,-102Q68,-72 62,0Z" fill="${col}"/><path d="M-30,-98Q-6,-60 -14,0M24,-100Q30,-50 20,0" fill="none" stroke-width="1" opacity=".45"/><circle cy="-120" r="21" fill="${HAIR}"/></g>`;
const angel=(x,y,rot,col,arms=0)=>`<g transform="translate(${x},${y}) rotate(${rot}) scale(1.25)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round">
 <path d="M-7,-34Q-40,-56 -38,-20Q-26,-24 -8,-24ZM7,-34Q40,-56 38,-20Q26,-24 8,-24Z" fill="#efe0c0"/>
 <path d="M0,10Q-14,-12 -10,-34Q0,-42 10,-34Q14,-12 0,10Z" fill="${col}"/>
 ${arms?`<path d="M-8,-30Q-10,-44 -4,-50M8,-30Q10,-44 4,-50" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`:''}
 <circle cy="-46" r="12" fill="#e2b648" stroke="#a87d1c"/><circle cy="-46" r="8" fill="${SKIN}"/><path d="M-4,-49L-1,-47M4,-49L1,-47" stroke-width="1.2"/></g>`;
const lying=(x0,x1,y)=>`<g stroke="${INK}" stroke-width="1.6"><circle cx="${x0}" cy="${y-4}" r="24" fill="#e2b648" stroke="#a87d1c"/><path d="M${x0+8},${y-14}Q${(x0+x1)/2},${y-30} ${x1},${y-12}L${x1+6},${y+6}Q${(x0+x1)/2},${y+12} ${x0+8},${y+10}Z" fill="#efe6d6"/><path d="M${x0+60},${y-18}Q${(x0+x1)/2},${y-10} ${x1-40},${y-14}" fill="none" stroke-width="1" opacity=".5"/><circle cx="${x0}" cy="${y-4}" r="15" fill="#d9bf9c"/><path d="M${x0-6},${y-6}l4,1M${x0+6},${y-6}l-4,1" stroke-width="1.2"/><circle cx="${x1+10}" cy="${y-2}" r="6" fill="#d9bf9c"/></g>`;
const MEDC=['#30477f','#a8402c','#4d6b4a','#6b3a4a','#a8402c','#4d6b4a','#30477f'];
giotto.querySelector('svg').innerHTML=
 `<rect width="1000" height="640" fill="#c9907c"/><rect x="10" y="10" width="980" height="620" fill="none" stroke="#e8c6b4" stroke-width="6"/>
 <g id="g2med" class="fade">
  <g data-k="gold"><rect x="24" y="24" width="952" height="592" fill="url(#punch)"/></g>
  <g data-k="row">
   ${angel(250,150,0,'#e7d7ef')}${angel(750,150,0,'#e7d7ef')}
   ${MEDC.map((c,i)=>i===3?'':figure(230+i*90,476,{h:262,col:c,arms:'pray'})).join('')}
   ${figure(500,476,{h:300,col:'#2b3f78',arms:'pray',hd:19})}
   <rect x="210" y="470" width="580" height="16" fill="#c4614a" stroke="${INK}" stroke-width="2"/><rect x="222" y="486" width="556" height="70" fill="#9a3b2a" stroke="${INK}" stroke-width="2"/>
   <path d="M222,505H778M222,535H778" stroke="#e2b648" stroke-width="2"/>
   ${lying(262,700,458)}
  </g>
 </g>
 <g id="g2gio" class="fade off">
  <g data-k="place">
   <rect x="24" y="24" width="952" height="592" fill="url(#skyG)"/>
   <path d="M976,150L860,196L760,250L660,300L560,360L470,420L380,470L24,520V616H976Z" fill="#c9b78f" stroke="${INK}" stroke-width="2"/>
   <path d="M900,190L800,262L700,318L600,380M940,230L840,300L740,362M820,360L700,420" fill="none" stroke="#8f7a55" stroke-width="2" opacity=".7"/>
   <path d="M890,178L884,110M886,140L860,112M887,128L912,96M884,112L870,82M884,112L896,80" fill="none" stroke="#5a4630" stroke-width="4" stroke-linecap="round"/>
   <rect x="24" y="560" width="952" height="56" fill="#a99368"/>
  </g>
  <g data-k="grief">
   ${angel(180,120,-35,'#e8d7a6',1)}${angel(290,72,20,'#d7c3e3')}${angel(395,150,-60,'#e8d7a6',1)}${angel(480,86,45,'#cfe0d6')}${angel(575,168,-20,'#d7c3e3',1)}${angel(660,92,70,'#e8d7a6')}${angel(330,228,10,'#cfe0d6',1)}${angel(745,170,-50,'#d7c3e3')}
   ${figure(880,566,{h:236,col:'#6b5a8a',arms:'pray',bend:-8,grief:1})}
   ${figure(790,566,{h:230,col:'#4d6b4a',arms:'open',bend:-14,grief:1})}
   ${figure(700,566,{h:228,col:'#c0864a',arms:'face',bend:-10,grief:1})}
   ${figure(600,566,{h:236,col:'#b0402c',arms:'back',bend:-34,grief:1})}
   ${figure(212,560,{h:200,col:'#25376a',arms:'hold',bend:-62,grief:1,hd:15})}
   ${lying(170,470,512)}
   ${figure(510,574,{h:170,col:'#c0503a',arms:'hold',bend:-48,grief:1})}
  </g>
  <g data-k="backs">${seated(92,616,'#7d8a6a',.86)}${seated(340,616,'#a24a35',.8)}</g>
 </g>`;
const G2={
 med:{h:'Before Giotto: a medieval panel',p:'The kind of picture Italians knew around 1270, painted in the Byzantine manner. Tap the numbered points, then switch to <b>By Giotto</b>.'},
 gio:{h:'Giotto: The Lamentation, about 1305',p:'One of the scenes from the Life of Christ in the Scrovegni Chapel, Padua, drawn simply here. Tap the numbered points.'}};
const clear2=tapPoints(giotto,cap2,[
 {m:'med',n:1,k:'gold',x:900,y:110,h:'Gold instead of sky',p:'Gold leaf stood for the light of heaven. The scene happens nowhere on Earth: there is no sky, no ground and no distance.'},
 {m:'med',n:2,k:'row',x:410,y:350,h:'Symbols in a row',p:'Every figure faces us and stands stiffly, the same size, except the Virgin, who is bigger because she matters more. Holy figures were painted to be recognised and prayed to, not to look like people in a real place.'},
 {m:'gio',n:1,k:'place',x:780,y:250,h:'A real place',p:'A blue sky, and a rocky ridge that runs down towards the dead Christ and leads your eye to him. The figures stand on solid ground, in a space you could walk into.'},
 {m:'gio',n:2,k:'backs',x:92,y:560,h:'Seen from behind',p:'Two mourners sit with their backs to us, heavy as boulders. Before Giotto almost no painter turned a holy figure away from the viewer: here they make you feel you are standing just behind them.'},
 {m:'gio',n:3,k:'grief',x:640,y:300,h:'Each one grieves in their own way',p:'Mary holds her son’s head close, John flings his arms back, Mary Magdalene bends over the feet, and the angels twist and cry in the sky. Every figure shows a feeling of its own.'}],1000,640);
let look2='med';
showMode(giotto,'med');note(cap2,G2.med);
opts($('#look2'),v=>{look2=v;clear2();$('#g2med').classList.toggle('off',v!=='med');$('#g2gio').classList.toggle('off',v!=='gio');showMode(giotto,v);note(cap2,G2[v])});

/* ---------- slide 3: Dante, Petrarch, Boccaccio ---------- */
const books=$('#books'),cap3=$('#cap3');
const T=(x,y,s,txt,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" style="font:700 ${s}px var(--display);fill:${INK}" ${o}>${txt}</text>`;
/* Dante: the Earth, Hell's funnel, the mountain of Purgatory and the nine heavens */
const dante=`<g id="w3dan" class="fade">
 <g data-k="par" fill="none" stroke="#a8641a" stroke-width="1.4">${range(9,i=>`<circle cx="500" cy="300" r="${150+i*17}" opacity="${.35+i*.06}"/>`)}<circle cx="500" cy="300" r="305" stroke="#e2b648" stroke-width="6" opacity=".7"/></g>
 <g data-k="par">${[[0,-1],[.71,-.71],[-.71,-.71],[1,0],[-1,0]].map(([a,b],i)=>`<circle cx="${500+a*(150+i*34)}" cy="${300+b*(150+i*34)}" r="5" fill="#e2b648" stroke="${INK}"/>`).join('')}</g>
 <circle cx="500" cy="300" r="120" fill="#e4d4b0" stroke="${INK}" stroke-width="2.2"/>
 <g data-k="hell"><path d="M432,190Q500,170 568,190L500,300Z" fill="#7a2a1c" stroke="${INK}" stroke-width="2"/>${range(8,i=>{const y=200+i*12,w=62-i*7.5;return `<path d="M${500-w},${y}Q500,${y+5} ${500+w},${y}" fill="none" stroke="#e8a06a" stroke-width="1.4"/>`})}</g>
 <g data-k="purg"><path d="M452,412Q500,426 548,412L512,500H488Z" fill="#a9a07a" stroke="${INK}" stroke-width="2"/>${range(6,i=>{const y=420+i*12,w=46-i*6.5;return `<path d="M${500-w},${y}H${500+w}" stroke="${INK}" stroke-width="1.2"/>`})}<path d="M486,500Q500,486 514,500Z" fill="#5f8f4a" stroke="${INK}" stroke-width="1.5"/></g>
 <path d="M500,176V300V420M500,500C560,470 640,420 650,330C660,220 560,130 470,150C360,175 330,300 400,360C470,420 640,380 700,250C740,160 690,60 560,20" fill="none" stroke="var(--hot)" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round"/>
 <circle cx="500" cy="176" r="6" fill="var(--hot)" stroke="#fff" stroke-width="2"/>
 <g data-k="book" transform="translate(140,515)"><path d="M-110,-50Q-55,-64 0,-48Q55,-64 110,-50V48Q55,34 0,50Q-55,34 -110,48Z" fill="#f8f0dc" stroke="${INK}" stroke-width="2"/><path d="M0,-48V50" stroke="${INK}" stroke-width="1.5"/>
  <text x="-55" y="-22" text-anchor="middle" style="font:italic 600 14px var(--display);fill:${INK}"><tspan x="-55">Nel mezzo</tspan><tspan x="-55" dy="17">del cammin</tspan><tspan x="-55" dy="17">di nostra vita</tspan></text>
  <path d="M18,-30h74M18,-16h70M18,-2h74M18,12h60M18,26h72" stroke="#8a6a3a" stroke-width="2" opacity=".6"/></g>
</g>`;
/* Petrarch: history as God's plan, and history as light, darkness and light again */
const AGES=['Creation','the Flood','Abraham','David','the Exile','Christ'];
const petrarch=`<g id="w3pet" class="fade off">
 <g data-k="plan"><rect x="70" y="110" width="860" height="46" rx="6" fill="#c9b48a" stroke="${INK}" stroke-width="2"/>
  ${range(6,i=>`<path d="M${70+i*125},104V162" stroke="${INK}" stroke-width="2.5"/>`)}<path d="M930,104V162" stroke="${INK}" stroke-width="2.5"/>
  <path d="M705,133H910" stroke="${INK}" stroke-width="2.5" marker-end="url(#arrInk)"/></g>
 <g data-k="light"><rect x="70" y="300" width="250" height="80" rx="6" fill="#efcf6e" stroke="${INK}" stroke-width="2"/></g>
 <g data-k="dark"><rect x="320" y="300" width="470" height="80" fill="#3a2b20" stroke="${INK}" stroke-width="2"/>${range(14,i=>`<circle cx="${340+i*33}" cy="${312+(i*37)%56}" r="2" fill="#f3e3b5"/>`)}</g>
 <g data-k="new"><rect x="790" y="300" width="140" height="80" rx="6" fill="url(#dawnG)" stroke="${INK}" stroke-width="2"/></g>
 <defs><linearGradient id="dawnG"><stop offset="0" stop-color="#7a5a3a"/><stop offset=".6" stop-color="#f3d27a"/><stop offset="1" stop-color="#fff2c4"/></linearGradient></defs>
 <g data-k="cic"><path d="M780,296V262" stroke="var(--hot)" stroke-width="3"/><circle cx="780" cy="256" r="9" fill="var(--hot)" stroke="#fff" stroke-width="2"/></g>
 <path d="M70,470H930" stroke="${INK}" stroke-width="2"/>${[320,780].map(x=>`<path d="M${x},462V478" stroke="${INK}" stroke-width="2.5"/>`).join('')}
</g>`;
/* labels for the Petrarch and Dante pictures, as HTML so that they stay readable on a phone: [x, y, text, mode, class] */
const L3=[[500,70,'History as God’s plan','pet'],[70,192,'Creation','pet','la'],[695,192,'Christ','pet'],[930,192,'Judgement','pet','ra'],
 [420,262,'History as Petrarch saw it','pet'],[195,410,'<small>Greece and Rome</small>','pet'],[555,410,'<small>later called the Middle Ages</small>','pet'],[860,410,'<small>his hope</small>','pet'],
 [320,500,'<small>AD 476</small>','pet'],[780,500,'<small>1345</small>','pet'],
 [500,150,'<small>Jerusalem</small>','dan'],[500,528,'<small>Garden of Eden</small>','dan'],[140,598,'<small>The first line</small>','dan']];
/* Boccaccio: ten storytellers in a villa garden, and their hundred tales, ten a day */
const MOOD={free:['#a08a6a','Any subject'],happy:['#4f8a4a','Happy ending after hardship'],comic:['#d9a521','Comic'],tragic:['#9c2a1c','Tragic'],noble:['#2f5ea8','Noble deeds']};
const DAYS=[
 ['Pampinea','free','Any subject','The first day has no set theme. Many tales mock greedy and two-faced churchmen, like the Jew who visits Rome, sees how corrupt the clergy are, and decides that a Church which survives them must be from God.'],
 ['Filomena','happy','Misfortunes with a happy ending','People knocked about by fortune, shipwrecked, robbed or kidnapped, who come through to a happy end.'],
 ['Neifile','comic','Getting what you want by cleverness','Clever people win what they long for, or get back what they lost, by their own wits.'],
 ['Filostrato','tragic','Loves that end unhappily','The tragic day: lovers parted by death or by cruel families, like Lisabetta, who hides her murdered lover’s head in a pot of basil.'],
 ['Fiammetta','happy','Love after hardship','Lovers who suffer misfortunes but end happily together.'],
 ['Elissa','comic','A quick reply','Witty answers that get people out of danger or embarrassment, like the cook Chichibio, who saves his skin with a joke about one-legged cranes.'],
 ['Dioneo','comic','Wives’ tricks','Tricks that wives played on their husbands: comedy at its most cheerful and cheeky.'],
 ['Lauretta','comic','Tricks of every kind','Pranks played by women on men, men on women and men on one another, like the simple painter Calandrino, fooled into hunting for a stone that makes you invisible.'],
 ['Emilia','free','Any subject again','Free choice once more, from ghosts to practical jokes.'],
 ['Panfilo','noble','Generosity and greatness of heart','Noble deeds, ending with patient Griselda, a tale Petrarch liked so much that he translated it into Latin.']];
const person3=(x,y,c,w)=>`<g transform="translate(${x},${y})" stroke="${INK}" stroke-width="1.3"><path d="M-14,0Q-16,-26 0,-30Q16,-26 14,0Z" fill="${c}"/><circle cy="-38" r="8" fill="${SKIN}"/>${w?`<path d="M-8,-41q8,-10 16,0" fill="#b0772e" stroke="none"/>`:`<path d="M-7,-43q7,-6 14,0" fill="${HAIR}" stroke="none"/>`}</g>`;
const SEAT=[[235,465],[290,452],[340,470],[360,505],[330,538],[275,550],[220,542],[180,518],[178,486],[205,468]];
const boccaccio=`<g id="w3boc" class="fade off">
 <g data-k="villa">
  <path d="M30,250Q120,200 200,226Q260,180 330,212V300H30Z" fill="#b9c08e" stroke="${INK}" stroke-width="1.5"/>
  <g transform="translate(110,215)" stroke="${INK}" stroke-width="1.2"><rect x="-26" y="-4" width="52" height="22" fill="#e9d6b0"/><path d="M-8,-4V-40H8V-4" fill="#e9d6b0"/><path d="M-10,-40L0,-50L10,-40Z" fill="#b0432a"/><path d="M-26,-4L0,-18L26,-4Z" fill="#b0432a"/></g>
  <path d="M86,164Q96,120 80,92M128,170Q140,120 124,96" fill="none" stroke="#6b6158" stroke-width="7" stroke-linecap="round" opacity=".55"/>
  <text x="110" y="278" text-anchor="middle" style="font:700 21px var(--text);fill:#3b2a10">Florence, 1348</text>
  <path d="M30,300Q200,270 440,300V600H30Z" fill="#9fb57a" stroke="${INK}" stroke-width="1.5"/>
  <g stroke="${INK}" stroke-width="1.8"><rect x="300" y="250" width="130" height="90" fill="#efe1c2"/><path d="M290,252L365,206L440,252Z" fill="#b0432a"/>${range(3,i=>`<path d="M${318+i*38},340V300a12,12 0 0 1 24,0V340" fill="#7a5a3a"/>`)}</g>
  <path d="M120,420V330" stroke="#5a4630" stroke-width="9"/><ellipse cx="120" cy="318" rx="62" ry="42" fill="#5f8a44" stroke="${INK}" stroke-width="1.5"/>
  <ellipse cx="270" cy="508" rx="96" ry="44" fill="#86a464" opacity=".7"/>
  ${SEAT.map(([x,y],i)=>person3(x,y,['#a8402c','#30477f','#c0864a','#6b3a4a','#4d6b4a','#d8a7a0','#7a5a9a','#a8402c','#30477f','#c0864a'][i],i<7)).join('')}
  <path d="M232,500l14,-10l14,10l-14,10z" fill="#e2b648" stroke="${INK}"/>
 </g>
 <g id="tales">${DAYS.map((d,j)=>range(10,r=>`<rect class="tile" data-d="${j}" x="${484+j*48}" y="${112+r*46}" width="40" height="38" rx="5" fill="${MOOD[d[1]][0]}" stroke="${INK}" stroke-width="1.2"/>`)).join('')}</g>
 ${range(10,j=>`<text x="${504+j*48}" y="100" text-anchor="middle" style="font:700 15px var(--text);fill:#3b2a10">${j+1}</text>`)}
 <text x="722" y="66" text-anchor="middle" style="font:700 22px var(--display);fill:${INK}">Day</text>
 <text x="972" y="340" text-anchor="middle" transform="rotate(90 972 340)" style="font:700 17px var(--display);fill:${INK}">ten tales a day</text>
</g>`;
books.querySelector('svg').innerHTML=paper(1000,620)+dante+petrarch+boccaccio;
$('.ov',books).innerHTML=L3.map(([x,y,t,m,c])=>`<span class="lbx${c?' '+c:''}" data-l="${m}" style="${xy(x,y,1000,620)}">${t}</span>`).join('');
const labels3=m=>$$('[data-l]',books).forEach(e=>{e.hidden=e.dataset.l!==m});labels3('dan');
const W3={
 dan:{h:'Dante’s Divine Comedy, about 1308–1321',p:'A poem about a journey through Hell, Purgatory and Paradise, told by Dante himself. Tap the numbered points.'},
 pet:{h:'Petrarch, the Father of Humanism',p:'He split history in a new way. Tap the numbered points.'},
 boc:{yr:'1348',h:'Ten storytellers, a hundred tales',p:'The Black Death strikes Florence. Seven young women and three young men leave for villas in the hills, and to pass the time each tells one story a day for ten days: a hundred tales. Decameron is Greek for “ten days”. Choose a day under the picture.'}};
const clear3=tapPoints(books,cap3,[
 {m:'dan',n:1,k:'hell',x:500,y:236,h:'Hell',p:'A funnel of nine circles under Jerusalem, down to Satan at the centre of the Earth. Dante fills it with real people, many from Florence: popes, politicians and neighbours, each punished in a way that fits the sin.'},
 {m:'dan',n:2,k:'purg',x:500,y:464,h:'Purgatory',p:'A mountain on an island on the far side of the world. Souls climb its seven terraces, shedding one deadly sin on each, up to the Garden of Eden at the top.'},
 {m:'dan',n:3,k:'par',x:792,y:118,h:'Paradise',p:'Nine heavens spinning round the Earth, and beyond them God. Dante’s guide there is Beatrice, the Florentine woman he had loved since they were children.'},
 {m:'dan',n:4,k:'book',x:140,y:446,h:'“Midway on the journey of our life”',p:'The first line, in Italian: <i>Nel mezzo del cammin di nostra vita</i>. Dante wrote in the Tuscan he spoke, not in Latin, and told the story as “I”: a living man, exiled from his own city, on a journey of his own. He is called the father of the Italian language.'},
 {m:'pet',n:1,k:'plan',box:[70,110,860,46],lab:'Six ages, from Creation to Judgement',h:'History as God’s plan',p:'Medieval chroniclers saw history as one story written by God, in six ages from the Creation to the coming of Christ. The sixth age would last until the Last Judgement: there was nothing new to hope for on Earth.'},
 {m:'pet',n:2,k:'light',box:[70,300,250,80],lab:'Ancient light',h:'The light of antiquity',p:'For Petrarch the high point of history was ancient Rome, with its poets, orators and historians. He wrote letters to Cicero and Livy as if they were friends.'},
 {m:'pet',n:3,k:'dark',box:[320,300,470,80],lab:'Darkness',c:'#f3e3b5',h:'The darkness',p:'After Rome fell, he wrote, came an age of darkness, when good Latin and the classics were forgotten. Later humanists called it the middle age, between the ancients and their own time.'},
 {m:'pet',n:4,k:'cic',yr:'1345',x:780,y:258,h:'Cicero’s letters',p:'In the cathedral library of Verona Petrarch found a forgotten manuscript of Cicero’s letters to his friend Atticus, and copied it out himself. Hunting for lost classics in old libraries became the humanists’ passion.'},
 {m:'pet',n:5,k:'new',box:[790,300,140,80],lab:'A new<br>age?',h:'A new age?',p:'In his poem <i>Africa</i> Petrarch wrote that this sleep of forgetting would not last for ever: once the darkness was driven away, people after him could walk back into the pure light of the past. The humanists after him set out to make it happen.'}],1000,620);
$('#writer').closest('.pick').insertAdjacentHTML('beforeend',`<div id="days3" hidden><b>Day</b><span class="opts wrap" role="group" aria-label="Day" id="day3">${range(10,j=>`<button aria-pressed="false" data-v="${j}">${j+1}</button>`)}</span></div>
 <div class="key" id="key3" hidden>${Object.values(MOOD).map(([c,t])=>`<span><i style="--c:${c}"></i>${t}</span>`).join('')}</div>`);
const tales=$('#tales');
function pickDay(j){
  $$('#day3 button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===j));
  tales.classList.add('dimmed');$$('.tile',tales).forEach(t=>t.classList.toggle('hi',+t.dataset.d===j));
  const d=DAYS[j];yrNote(cap3,{who:`Day ${j+1} · ruled by ${d[0]} · ${MOOD[d[1]][1]}`,h:d[2],p:d[3]});
}
$('#day3').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pickDay(+b.dataset.v)});
tales.addEventListener('click',e=>{const t=e.target.closest('.tile');if(t)pickDay(+t.dataset.d)});
tales.style.cursor='pointer';
let w3='dan';
showMode(books,'dan');note(cap3,W3.dan);
opts($('#writer'),v=>{
  w3=v;clear3();for(const k of ['dan','pet','boc'])$('#w3'+k).classList.toggle('off',k!==v);
  showMode(books,v);labels3(v);$('#days3').hidden=$('#key3').hidden=v!=='boc';
  tales.classList.remove('dimmed');$$('#day3 button').forEach(b=>b.setAttribute('aria-pressed','false'));
  yrNote(cap3,W3[v]);
});

/* ---------- slide 4: perspective you can move ---------- */
const persp=$('#persp'),cap4=$('#cap4'),sv4=persp.querySelector('svg');
/* a point drawn at picture-plane position (x0, y0), pushed back to depth t (1 = on the picture plane, smaller = further away) */
let VX=500,VY=330;
const P=(x0,y0,t)=>[f1(VX+(x0-VX)*t),f1(VY+(y0-VY)*t)];
const poly=pts=>'M'+pts.map(p=>p.join(',')).join('L')+'Z';
const COLS=Array.from({length:9},(_,k)=>1/(1+.35*k));
const TEND=1/5.9;
const HOUSES=[[1,1.9,70,'#e8c99a'],[1.9,2.6,150,'#dcb48a'],[2.6,3.4,40,'#efd9b0'],[3.4,5.9,110,'#d9a983']];
sv4.innerHTML=`<rect width="1000" height="620" fill="#e6edf0"/><path id="fl0" fill="#efe3c8"/><path id="fl1" fill="#bfa77c"/>
 <g data-k="dome" id="far"></g>
 <g data-k="loggia"><path id="lgIn" fill="#5c4a38"/><path id="lgWall" fill="#e8dcc4" stroke="${INK}" stroke-width="1.5"/><path id="lgFac" fill="#f1e8d6" stroke="${INK}" stroke-width="1.8"/><g id="lgCol"></g></g>
 <g data-k="street" id="hs4"></g>
 <path class="ortho" id="orth" fill="none" stroke="var(--hot)" stroke-width="1.6" stroke-dasharray="6 5"/>
 <path class="ortho" id="hzl" stroke="var(--hot)" stroke-width="2"/>
 <circle class="ortho" id="vpc" r="7" fill="none" stroke="var(--hot)" stroke-width="3"/>`;
const ov4=$('.ov',persp);
ov4.insertAdjacentHTML('beforeend',`<span class="hz" id="hz">Eye level: the horizon</span><button class="eye" id="eye" aria-label="Your eye, the vanishing point: drag it, or use the arrow keys"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" fill="#e2b648" stroke="#fff" stroke-width="3"/><path d="M9,26Q26,10 43,26Q26,42 9,26Z" fill="#fff" stroke="#3b2a10" stroke-width="2"/><circle cx="26" cy="26" r="6.5" fill="#3b2a10"/></svg></button>`);
const eye=$('#eye'),hz=$('#hz');
function draw4(){
  /* floor: tiles in rows that are equal steps apart in depth */
  const rows=[];for(let z=1;z<5.95;z+=.35)rows.push(1/z);
  let d1='';
  for(let r=0;r<rows.length-1;r++)for(let i=-9;i<12;i++){
    const xa=150+i*120,xb=xa+120,a=rows[r],b=rows[r+1];
    const q=poly([P(xa,600,a),P(xb,600,a),P(xb,600,b),P(xa,600,b)]);
    if((r+i)%2)d1+=q;
  }
  $('#fl0').setAttribute('d',poly([P(-1000,600,1),P(1500,600,1),P(1500,600,TEND),P(-1000,600,TEND)]));
  $('#fl1').setAttribute('d',d1);
  /* the cathedral at the end of the street, facing us */
  const F=(x,y)=>P(x,y,TEND).join(',');
  $('#far').innerHTML=`<path d="M${F(100,600)}L${F(100,-100)}L${F(920,-100)}L${F(920,600)}Z" fill="#f2ece0" stroke="${INK}" stroke-width="1.2"/>
   ${[0,140,280,420].map(y=>`<path d="M${F(100,y)}L${F(920,y)}" stroke="#5f8f6a" stroke-width="2"/>`).join('')}
   <path d="M${F(440,600)}L${F(440,380)}Q${F(510,300)} ${F(580,380)}L${F(580,600)}Z" fill="#6b4a2a"/>
   <path d="M${F(260,-100)}L${F(260,-300)}L${F(760,-300)}L${F(760,-100)}Z" fill="#efe6d4" stroke="${INK}" stroke-width="1.2"/>
   <path d="M${F(250,-300)}Q${F(290,-820)} ${F(510,-900)}Q${F(730,-820)} ${F(770,-300)}Z" fill="#c25a3a" stroke="${INK}" stroke-width="1.4"/>
   <path d="M${F(510,-900)}L${F(510,-300)}M${F(510,-900)}Q${F(400,-760)} ${F(380,-300)}M${F(510,-900)}Q${F(620,-760)} ${F(640,-300)}" fill="none" stroke="#f6eee0" stroke-width="2"/>
   <path d="M${F(480,-900)}L${F(480,-1010)}L${F(510,-1100)}L${F(540,-1010)}L${F(540,-900)}Z" fill="#f2ece0" stroke="${INK}" stroke-width="1.2"/>`;
  /* the arcade on the left: openings, the wall above the arches, and the columns */
  const t0=COLS[0],tN=COLS[COLS.length-1];
  $('#lgIn').setAttribute('d',poly([P(150,600,t0),P(150,60,t0),P(150,60,tN),P(150,600,tN)]));
  $('#lgWall').setAttribute('d',poly([P(150,600,tN),P(150,60,tN),P(150,60,TEND),P(150,600,TEND)]));
  let fac=[P(150,60,t0),P(150,60,tN),P(150,260,tN)];
  for(let k=COLS.length-2;k>=0;k--){const za=1+.35*k;for(let s=1;s<=12;s++){const th=Math.PI*(1-s/12);fac.push(P(150,260-175*Math.sin(th),1/(za+.175*(1-Math.cos(th)))))}}
  $('#lgFac').setAttribute('d',poly(fac));
  $('#lgCol').innerHTML=COLS.map(t=>`<path d="${poly([P(136,600,t),P(136,262,t),P(164,262,t),P(164,600,t)])}" fill="#d8d2c4" stroke="${INK}" stroke-width="1.2"/><path d="${poly([P(128,248,t),P(172,248,t),P(172,262,t),P(128,262,t)])}" fill="#bdb3a0" stroke="${INK}" stroke-width="1"/>`).join('');
  /* houses on the right */
  $('#hs4').innerHTML=HOUSES.map(([za,zb,roof,c])=>{const a=1/za,b=1/zb;
    const win=[[.25,.45],[.6,.8]].map(([u,v])=>{const wa=1/(za+(zb-za)*u),wb=1/(za+(zb-za)*v);return [[200,280],[360,440]].filter(([y1])=>y1>roof+40).map(([y1,y2])=>`<path d="${poly([P(870,y1,wa),P(870,y1,wb),P(870,y2,wb),P(870,y2,wa)])}" fill="#5a4630"/>`).join('')}).join('');
    return `<path d="${poly([P(870,600,a),P(870,roof,a),P(870,roof,b),P(870,600,b)])}" fill="${c}" stroke="${INK}" stroke-width="1.5"/><path d="M${P(870,roof,a)}L${P(870,roof,b)}" stroke="${INK}" stroke-width="4"/>${win}`}).join('');
  /* the lines that all meet at the vanishing point */
  let o='';for(let i=-9;i<12;i++)o+=`M${P(150+i*120,600,1)}L${VX},${VY}`;
  for(const y of [60,260])o+=`M${P(150,y,1)}L${VX},${VY}`;
  o+=`M${P(870,70,1)}L${VX},${VY}`;
  $('#orth').setAttribute('d',o);$('#hzl').setAttribute('d',`M0,${VY}H1000`);
  $('#vpc').setAttribute('cx',VX);$('#vpc').setAttribute('cy',VY);
  eye.style.cssText=xy(VX,VY,1000,620);hz.style.cssText=xy(16,VY,1000,620);
  const dm=P(510,-500,TEND),lg=P(150,430,COLS[1]);
  $$('.hs',persp).forEach(b=>{const q=b.dataset.i==='0'?dm:lg;b.style.cssText=xy(q[0],q[1],1000,620)});
}
let raf4=0;
const moveTo=(x,y)=>{VX=Math.max(330,Math.min(690,x));VY=Math.max(250,Math.min(430,y));eye.classList.add('moved');cancelAnimationFrame(raf4);raf4=requestAnimationFrame(draw4)};
eye.addEventListener('pointerdown',e=>{eye.setPointerCapture(e.pointerId);e.preventDefault()});
eye.addEventListener('pointermove',e=>{if(!eye.hasPointerCapture(e.pointerId))return;const r=persp.getBoundingClientRect();moveTo((e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*620)});
eye.addEventListener('keydown',e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();moveTo(VX+d[0],VY+d[1])});
const N4={h:'Your eye makes the picture',p:'Drag the gold eye, or select it and use the arrow keys. Every line that runs straight away from you meets at one point, level with your eye: the vanishing point.'};
const clear4=tapPoints(persp,cap4,[
 {k:'dome',x:0,y:0,yr:'1420–1436',h:'The dome of Florence Cathedral',p:'More than 40 metres across, it was raised without a wooden frame to hold it up while the brickwork set: Brunelleschi laid the bricks in a herringbone pattern so that each ring held itself. He had studied the vaults of ancient Rome, like the Pantheon’s.'},
 {k:'loggia',x:0,y:0,yr:'1419',h:'The Foundling Hospital',p:'Brunelleschi’s arcade for Florence’s orphanage: round arches on slim Corinthian columns, every part sized in simple ratios to the others, in the spirit of Roman buildings rather than Gothic ones.'}],1000,620);
note(cap4,N4);draw4();
$('#lines4').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);persp.classList.toggle('lines',on);clear4();
  note(cap4,on?{h:'Drawing by rule',p:'Around 1415 Brunelleschi painted a small panel of Florence’s Baptistery by these rules and drilled a hole at the vanishing point. You looked through the hole from the back at a mirror held in front: the painting matched the real building. In 1435 Leon Battista Alberti wrote the method down in <i>On Painting</i>.'}:N4)});
$('#reset4').addEventListener('click',()=>{VX=500;VY=330;draw4()});

/* ---------- slide 5: Valla and the forged Donation ---------- */
const doc=$('#doc'),cap5=$('#cap5'),found5=$('#found'),stamp=$('#stamp');
const CLUES=[
 {h:'Clue 1: “satraps”',p:'Satrap was a Persian word for a governor. Valla showed that no Roman of Constantine’s day called the emperor’s officials satraps: the word gave the writer away as someone living centuries later.'},
 {h:'Clue 2: a city that did not exist yet',p:'Constantinople was founded only in 330, and the document itself goes on to say that Constantine will build a city in his own name. So how could it already be one of the four chief seats of the Church?'},
 {h:'Clue 3: a gift nobody noticed',p:'If Constantine had handed the West to the Pope, why did he and his sons go on ruling it? Valla found no historian, coin or law of the time that mentions such a gift.'}];
const got5=new Set();
doc.addEventListener('click',e=>{
  const b=e.target.closest('.clue');if(!b)return;const i=+b.dataset.i;
  b.setAttribute('aria-pressed','true');got5.add(i);
  found5.textContent=`Clues found: ${got5.size} of 3`;
  if(got5.size===3){
    stamp.classList.add('on');
    yrNote(cap5,{...CLUES[i],more:'<p class="verdict"><b>1440: proved a forgery.</b> Valla’s <i>On the Donation of Constantine</i> used the history of words and events to show the document was forged, probably in the 700s. Popes had used it for centuries to claim power over Rome and the West.</p>'});
  }else yrNote(cap5,CLUES[i]);
});

/* ---------- slide 6: Pico and the chain of being ---------- */
const chain=$('#chain'),cap6=$('#cap6');
const RUNG=[
 ['god',62,'God'],['ang',158,'Angels'],['hev',254,'The heavens'],['man',356,'Humans'],['ani',462,'Animals'],['pla',556,'Plants'],['sto',646,'Stones']];
const ICON={
 god:`<circle r="14" fill="#f3cf5a" stroke="${INK}" stroke-width="1.5"/>${range(12,i=>{const a=i*Math.PI/6;return `<path d="M${f1(19*Math.cos(a))},${f1(19*Math.sin(a))}L${f1(29*Math.cos(a))},${f1(29*Math.sin(a))}" stroke="#c99419" stroke-width="3" stroke-linecap="round"/>`})}`,
 ang:`<path d="M-4,-6Q-30,-26 -28,4Q-18,-2 -4,0ZM4,-6Q30,-26 28,4Q18,-2 4,0Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/><path d="M0,24Q-9,8 -6,-6Q0,-10 6,-6Q9,8 0,24Z" fill="#cfe0f3" stroke="${INK}" stroke-width="1.4"/><circle cy="-14" r="10" fill="none" stroke="#e2b648" stroke-width="3"/><circle cy="-14" r="6" fill="${SKIN}" stroke="${INK}"/>`,
 hev:`<path d="M-8,-20A20,20 0 1 0 12,10A15,15 0 1 1 -8,-20Z" fill="#f3e3a8" stroke="${INK}" stroke-width="1.4"/>${[[14,-16],[20,0],[-18,16]].map(([x,y])=>`<path d="M${x},${y-6}L${x+1.8},${y-1.8}L${x+6},${y}L${x+1.8},${y+1.8}L${x},${y+6}L${x-1.8},${y+1.8}L${x-6},${y}L${x-1.8},${y-1.8}Z" fill="#e2b648"/>`).join('')}`,
 man:`<text y="12" text-anchor="middle" style="font:800 34px var(--display);fill:#7a4a1e">?</text>`,
 ani:`<path d="M-24,4Q-22,-8 -6,-8H14Q20,-18 28,-12Q30,-4 24,0L22,16H18L16,6H-12L-14,16H-18L-20,6Q-26,6 -30,-2" fill="#c08a4a" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="24" cy="-10" r="1.6" fill="${INK}"/>`,
 pla:`<path d="M0,22V-4" stroke="#5a4630" stroke-width="4"/><path d="M0,-2Q-22,-6 -20,-24Q-4,-22 0,-2ZM0,4Q20,0 22,-16Q6,-18 0,4ZM0,-6Q-4,-24 4,-30Q10,-18 0,-6Z" fill="#6f9a4a" stroke="${INK}" stroke-width="1.3"/>`,
 sto:`<path d="M-26,16L-20,0L-6,-6L4,4L2,16ZM0,16L8,-2L22,-4L28,16Z" fill="#a8a29a" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-14,4L-8,12M14,4L18,12" stroke="${INK}" stroke-width="1"/>`};
const LOCK='<g transform="translate(-34,26)"><rect x="-7" y="-4" width="14" height="11" rx="2" fill="#7a4a1e"/><path d="M-4,-4V-8A4,4 0 0 1 4,-8V-4" fill="none" stroke="#7a4a1e" stroke-width="2.2"/></g>';
/* where the human goes for each choice */
const SEED={free:356,grow:556,sense:462,reason:254,mind:158};
const P6={
 free:{h:'“No fixed seat”',p:'In Pico’s story God tells Adam: “We have given you no fixed seat, no form of your own and no special gift, so that you may have whatever seat, form and gifts you choose, by your own judgement.” Every other creature is locked to its link in the chain.'},
 grow:{h:'Only grow, and become a plant',p:'“If he cultivates only the seeds of growth, he will become a plant.” Living just to eat and grow, a person sinks to the level of a vegetable.'},
 sense:{h:'Live by the senses, and become a beast',p:'“If he cultivates the seeds of the senses, he will become a brute.” Living for food, comfort and pleasure alone, a person sinks to the level of an animal.'},
 reason:{h:'Use reason, and become a heavenly being',p:'“If he cultivates reason, he will grow into a heavenly creature.” Study, argument and philosophy lift a person up the chain.'},
 mind:{h:'Use the intellect, and become an angel',p:'“If he cultivates the intellect, he will be an angel and a son of God.” The choice, and the effort, are ours.'}};
const adamForms={
 grow:`<path d="M-20,-18Q-40,-34 -34,-50Q-18,-40 -20,-18ZM20,-18Q40,-34 34,-50Q18,-40 20,-18ZM-8,48Q-20,60 -30,62M8,48Q20,60 30,62M0,50V64" fill="#6f9a4a" stroke="#3d5a2a" stroke-width="3"/>`,
 sense:`<path d="M-22,-56Q-34,-74 -14,-80Q0,-92 14,-80Q34,-74 22,-56Q30,-40 16,-36H-16Q-30,-40 -22,-56Z" fill="#b5782f" stroke="${INK}" stroke-width="1.4"/><path d="M18,34Q40,40 44,22" fill="none" stroke="#b5782f" stroke-width="5" stroke-linecap="round"/>`,
 reason:`${[[-22,-72],[0,-80],[22,-72]].map(([x,y])=>`<path d="M${x},${y-7}L${x+2},${y-2}L${x+7},${y}L${x+2},${y+2}L${x},${y+7}L${x-2},${y+2}L${x-7},${y}L${x-2},${y-2}Z" fill="#e2b648" stroke="${INK}" stroke-width=".8"/>`).join('')}`,
 mind:`<path d="M-10,-30Q-60,-70 -62,-6Q-40,-14 -12,-12ZM10,-30Q60,-70 62,-6Q40,-14 12,-12Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cy="-62" r="14" fill="none" stroke="#e2b648" stroke-width="4"/>`};
chain.querySelector('svg').innerHTML=paper(1000,700)+
 `<path d="M330,120V600" stroke="#a8641a" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/>
 ${RUNG.map(([,y])=>`<path d="M318,${y}H342" stroke="#a8641a" stroke-width="2"/>`).join('')}
 <g fill="none" stroke="#c99419" stroke-width="7">${RUNG.slice(0,-1).map(([,y],i)=>{const y2=RUNG[i+1][1],m=(y+y2)/2;return `<ellipse cx="600" cy="${m}" rx="11" ry="${f1((y2-y)/2-30)}"/>`}).join('')}</g>
 ${RUNG.map(([k,y])=>`<g class="link" data-y="${y}" transform="translate(600,${y})"><circle class="ring" r="40" fill="${k==='man'?'#fbf4e3':'#f6ead0'}" stroke="${k==='man'?'#7a4a1e':'#c99419'}" stroke-width="${k==='man'?3:5}" ${k==='man'?'stroke-dasharray="6 6"':''}/>${ICON[k]}${k==='man'?'':LOCK}</g>`).join('')}
 <path id="ptr6" d="M380,356H548" stroke="var(--hot)" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" marker-end="url(#arrInk)"/>
 <g class="adam" id="adam" style="transform:translate(330px,356px)">
  <ellipse cy="62" rx="40" ry="9" fill="#e8d6ae" stroke="#a8641a" stroke-width="1.5"/>
  ${Object.entries(adamForms).map(([k,f])=>`<g class="form" data-f="${k}" opacity="0">${f}</g>`).join('')}
  <g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M-8,58L-10,20H10L8,58Z" fill="${SKIN}"/><path d="M-20,22L-18,-26Q0,-34 18,-26L20,22Z" fill="#c98a5a"/>
   <path d="M-17,-22L-30,12M17,-22L30,12" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/><circle cy="-44" r="15" fill="${SKIN}"/><path d="M-15,-48Q0,-66 15,-48Q8,-56 0,-56Q-8,-56 -15,-48Z" fill="${HAIR}"/>
   <path d="M-5,-45h.1M5,-45h.1" stroke-width="3" stroke-linecap="round"/><path d="M-4,-37q4,3 8,0" fill="none" stroke-width="1.4"/></g>
 </g>`;
$('.ov',chain).innerHTML=RUNG.map(([k,y,t])=>`<span class="lbx la" style="${xy(654,y,1000,700)}">${t}</span>`).join('')+`<span class="lbx" id="adamLab" style="${xy(330,356,1000,700)}"></span>`;
const adam=$('#adam'),ptr6=$('#ptr6'),adamLab=$('#adamLab');
const LAB6={free:'No fixed place',grow:'A plant',sense:'A beast',reason:'A heavenly being',mind:'An angel'};
function seed6(v){
  const y=SEED[v];adam.style.transform=`translate(330px,${y}px)`;
  $$('.form',adam).forEach(g=>g.setAttribute('opacity',g.dataset.f===v?1:0));
  ptr6.setAttribute('d',`M384,${y}H548`);
  $$('.link',chain).forEach(g=>g.classList.toggle('lit',+g.dataset.y===y&&v!=='free'));
  adamLab.textContent=LAB6[v];adamLab.style.cssText=xy(330,y+96,1000,700);
  note(cap6,P6[v]);
}
opts($('#seed'),seed6);seed6('free');

/* ---------- slide 7: the Atlantic in 1492 ---------- */
const atl=$('#atl'),cap7=$('#cap7'),A7=D.atl,[,,AW,AH]=A7.v,C7=A7.C;
atl.style.aspectRatio=`${AW}/${AH}`;
const sv7=atl.querySelector('svg');sv7.setAttribute('viewBox',A7.v.join(' '));
sv7.innerHTML=`<rect width="${AW}" height="${AH}" fill="url(#seaG)"/>
 <path class="oldw" d="${A7.old}"/>
 <path class="neww" data-v="found" d="${A7.new}"/>
 <path class="ghl" data-v="exp" d="${A7.cathay}"/><path class="ghl" data-v="exp" d="${A7.cip}"/>
 <path class="mer" data-v="ptol" d="${A7.mer}"/>
 <path class="voy plan" data-v="exp" pathLength="1" d="${A7.plan}"/>
 <path class="voy" data-v="found" pathLength="1" d="${A7.route}"/>`;
const at7=(k)=>xy(C7[k][0],C7[k][1],AW,AH);
$('.ov',atl).innerHTML=
 `<span class="lb sea" style="${at7('lblOcean')}">Ocean Sea</span>
 <span class="lb reg" style="${at7('lblEu')}">Europe</span><span class="lb reg" style="${at7('lblAfr')}">Africa</span>
 <span class="lb reg la" data-v="found" style="${xy(12,C7.lblAm[1],AW,AH)}">North America</span><span class="lb reg" data-v="found" style="${at7('lblSAm')}">South America</span>
 <span class="lb unk" data-v="ptol" style="${at7('lblUnk')}">unknown</span>
 <span class="lb gh la" data-v="exp" style="${xy(10,C7.lblCathay[1],AW,AH)}">Cathay<br>(China)</span><span class="lb gh" data-v="exp" style="${at7('lblCip')}">Cipangu<br>(Japan)</span>
 <span class="lb" data-v="ptol" style="${xy(C7.lblFort[0]-8,C7.lblFort[1],AW,AH)};transform:translate(-100%,-50%);color:#fff;font-weight:700;font-size:13px">Ptolemy’s first meridian</span>
 <span class="mk a-r" style="${at7('palos')}"><i></i><em>Palos</em></span>
 <span class="mk a-b" style="${at7('gomera')}"><i></i><em>Canaries</em></span>
 <span class="mk a-t" data-v="found" style="${at7('sansal')}"><i></i><em>San Salvador</em></span>
 <span class="mk a-l" data-v="found" style="${at7('cuba')}"><i></i><em>Cuba</em></span>
 <span class="mk a-r opt" data-v="found" style="${at7('hisp')}"><i></i><em>Hispaniola</em></span>`;
const V7={
 ptol:{h:'Ptolemy’s world',p:'Ptolemy’s <i>Geography</i>, written in Egypt around AD 150, was translated into Latin by a Florentine scholar around 1406 and became the great authority on maps. It knew three continents, Europe, Asia and Africa. Its first line of longitude ran through the Fortunate Isles, the Canaries: the western edge of the known world.'},
 exp:{h:'What Columbus expected',p:'Columbus took the smallest guess for the size of the Earth and the largest for Asia, so Japan, Cipangu, seemed to lie less than 4,000 km west of the Canaries. Martin Behaim’s globe, made in Nuremberg in 1492, shows the same picture: the Ocean Sea, then Cipangu, then Cathay, with no room for another continent. Japan is really about five times as far.'},
 found:{h:'What he found',p:'He left Palos on 3 August 1492 and the Canaries on 6 September, and sighted land on 12 October: an island in the Bahamas he named San Salvador. He sailed on to Cuba and Hispaniola. He died in 1506 still sure he had reached Asia.'}};
function view7(v){
  $$('[data-v]',atl).forEach(e=>{const on=e.dataset.v.split(' ').includes(v);if(e.closest('svg'))e.style.opacity=on?1:0;else e.hidden=!on});
  $$('.voy',atl).forEach(p=>p.classList.remove('on'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.voy',atl).forEach(p=>p.classList.toggle('on',p.dataset.v===v))));
  note(cap7,V7[v]);
}
opts($('#view7'),view7);view7('ptol');

/* ---------- slide 8: Leonardo's notebook ---------- */
const nb=$('#nb'),cap8=$('#cap8');
const SEP='#6b4425',sk=(d,w=2)=>`<path d="${d}" fill="none" stroke="${SEP}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const scrib=(x,y,w,n)=>range(n,i=>sk(`M${x},${y+i*14}q${w*.12},-5 ${w*.25},0t${w*.25},0t${w*.25},0t${w*.2},0`,1.2)).replace(/stroke-width="1.2"/g,'stroke-width="1.2" opacity=".45"');
/* the Vitruvian figure: circle centred on the navel, square from head to feet */
const VC=[260,345],VR=185;
const vit=`<g data-k="vit">
 <circle cx="${VC[0]}" cy="${VC[1]}" r="${VR}" fill="none" stroke="${SEP}" stroke-width="2"/><rect x="110" y="225" width="300" height="300" fill="none" stroke="${SEP}" stroke-width="2"/>
 ${sk('M238,268L232,276M282,268L288,276',1.5)}
 <circle cx="260" cy="248" r="22" fill="#f1e4c6" stroke="${SEP}" stroke-width="2"/>${sk('M252,246h.1M268,246h.1',3)}${sk('M254,258q6,3 12,0',1.3)}
 ${sk('M246,232q14,-14 28,0M240,240q-6,-14 10,-22M280,240q6,-14 -10,-22',1.4)}
 ${sk('M236,292Q260,282 284,292L290,330Q284,372 280,392H240Q236,372 230,330Z')}
 ${sk('M236,292L110,292M284,292L410,292M236,300L118,226M284,300L402,226')}
 ${sk('M242,392L240,525M278,392L280,525M244,392L182,513M276,392L338,513')}
 ${sk('M256,345h8M250,312q10,4 20,0',1.2)}
</g>`;
const fly=`<g data-k="fly">${sk('M620,170L870,80M620,170L880,120M620,170L878,160M620,170L860,196')}
 ${sk('M870,80Q884,100 880,120Q886,140 878,160Q878,180 860,196Q800,214 740,200Q680,196 620,170',1.6)}
 ${sk('M600,176q-14,6 -10,18q16,2 30,-14z',1.6)}${sk('M700,190l6,30M760,200l2,28',1.2)}</g>`;
const spiral=(cx,cy,r,turns)=>{let d='';for(let i=0;i<=turns*24;i++){const a=i/24*Math.PI*2,rr=r*(1-i/(turns*24));d+=(i?'L':'M')+f1(cx+rr*Math.cos(a))+','+f1(cy+rr*Math.sin(a))}return d};
const water=`<g data-k="water">${sk('M540,280Q560,300 556,330Q550,360 580,370Q620,380 650,360Q680,340 700,370',1.6)}
 ${sk(spiral(590,330,34,2.3),1.4)}${sk(spiral(650,352,24,2),1.4)}${sk(spiral(560,368,18,1.8),1.2)}
 ${sk('M530,300q20,-30 60,-20M540,396q40,20 90,6M660,300q30,4 46,26',1.2)}</g>`;
const heart=`<g data-k="heart">${sk('M860,300Q830,270 812,296Q796,326 860,384Q922,326 906,296Q890,270 860,300Z',2)}
 ${sk('M850,292Q846,266 834,250M866,292Q870,262 890,250M874,294Q884,276 904,272',2)}${sk('M836,316Q850,336 860,360M884,316Q874,336 860,360',1.2)}</g>`;
const face=`<g data-k="face">
 <g id="shade" filter="url(#smokeA)"><ellipse cx="616" cy="520" rx="16" ry="34" fill="${SEP}" opacity=".35"/><ellipse cx="646" cy="502" rx="11" ry="6" fill="${SEP}" opacity=".35"/><ellipse cx="676" cy="503" rx="9" ry="5" fill="${SEP}" opacity=".3"/><path d="M620,556Q648,574 676,552L670,566Q648,584 624,566Z" fill="${SEP}" opacity=".35"/><path d="M590,470Q600,600 590,610H566Q560,520 590,470Z" fill="${SEP}" opacity=".45"/><path d="M700,470Q712,560 708,610H690Q696,520 700,470Z" fill="${SEP}" opacity=".35"/></g>
 <g id="lineart" filter="url(#smokeB)">${sk('M612,470Q650,450 690,474Q704,520 690,552Q672,580 648,580Q622,578 610,550Q598,510 612,470Z',2)}
  ${sk('M596,476Q616,440 660,446Q706,450 708,490M600,486Q590,540 600,600M706,494Q714,550 706,604',1.6)}
  ${sk('M636,503q10,-6 20,0M668,503q8,-5 16,0',1.6)}${sk('M660,506Q658,526 664,534Q658,538 652,536',1.4)}${sk('M640,552Q656,560 674,550',1.8)}</g></g>`;
const supper=`<g data-k="supper"><path d="M770,456H930V500H770Z" fill="none" stroke="${SEP}" stroke-width="1.2" opacity=".5"/>${sk('M840,500V460H860V500',1.4)}
 ${[0,1,2,3,4,5].map(i=>{const x=[772,786,800,816,830,844][i];return `<circle cx="${x-4}" cy="${512-(i%3)*3}" r="6" fill="none" stroke="${SEP}" stroke-width="1.5"/>`}).join('')}
 <circle cx="850" cy="508" r="8" fill="none" stroke="${SEP}" stroke-width="2"/>
 ${[0,1,2,3,4,5].map(i=>{const x=[866,880,894,908,922,936][i];return `<circle cx="${x}" cy="${512-((i+1)%3)*3}" r="6" fill="none" stroke="${SEP}" stroke-width="1.5"/>`}).join('')}
 <rect x="760" y="522" width="180" height="16" fill="none" stroke="${SEP}" stroke-width="2"/>${sk('M766,538v26M934,538v26',1.5)}</g>`;
nb.querySelector('svg').innerHTML=`<defs><filter id="smokeA" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur id="blurA" stdDeviation="0"/></filter><filter id="smokeB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur id="blurB" stdDeviation="0"/></filter>
 <linearGradient id="spine"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
 <rect width="1000" height="640" fill="#4a2f18"/><rect x="18" y="18" width="964" height="604" rx="6" fill="#f2e5c7"/><rect x="470" y="18" width="60" height="604" fill="url(#spine)"/>
 ${scrib(60,70,360,4)}${scrib(560,52,170,3)}${scrib(780,240,170,2)}${scrib(80,570,120,3)}
 ${vit}${fly}${water}${heart}${face}${supper}`;
const MW=[[260,590,'the measure of a man'],[260,118,'on the proportions of the body'],[740,232,'how birds fly'],[612,422,'how water swirls'],[860,410,'the heart'],[650,604,'a smile in shadow'],[850,594,'the twelve']];
$('.ov',nb).innerHTML=MW.map(([x,y,t])=>`<span class="mw" style="${xy(x,y,1000,640)}">${t}</span>`).join('');
const clear8=tapPoints(nb,cap8,[
 {k:'vit',x:410,y:196,yr:'About 1490',h:'The Vitruvian Man',p:'The Roman architect Vitruvius wrote that a well-made human body, arms and legs outstretched, fits both a circle and a square. Leonardo measured real men and drew it: the human body as the measure of beauty and of buildings.'},
 {k:'fly',x:900,y:84,yr:'1505',h:'How to fly',p:'He watched birds and bats, worked out how air pushes on a wing, and designed flying machines with flapping wings. His Codex on the Flight of Birds (1505) explains how a bird keeps its balance in the wind.'},
 {k:'water',x:540,y:262,h:'Water in motion',p:'He drew water swirling round obstacles and falling into pools again and again, trying to find its rules by watching, not by quoting old books. He also planned canals, and a scheme to divert the river Arno.'},
 {k:'heart',x:930,y:282,h:'Inside the body',p:'He dissected around thirty human bodies, he said, and drew bones, muscles, the heart and a child in the womb more accurately than anyone before him. He saw that the heart is a muscle and studied how its valves close.'},
 {k:'face',x:740,y:500,yr:'Begun about 1503',h:'The Mona Lisa',p:'Lisa Gherardini, wife of the Florentine silk merchant Francesco del Giocondo, hence La Gioconda. Leonardo softened every edge with thin layers of oil paint, so the corners of her eyes and mouth melt into shadow: sfumato, “gone up in smoke”. Drag the Sfumato slider.'},
 {k:'supper',x:950,y:470,yr:'About 1495–1498',h:'The Last Supper',p:'Painted on the wall of a monastery dining hall in Milan. Jesus has just said that one of the twelve will betray him, and each disciple reacts in his own way, in four groups of three: shock, denial, anger, grief. A picture of minds as well as bodies.'}],1000,640);
$('#smoke').addEventListener('input',e=>{const v=e.target.value/100;$('#blurA').setAttribute('stdDeviation',f1(v*9));$('#blurB').setAttribute('stdDeviation',f1(v*2.2));$('#lineart').setAttribute('opacity',f1(1-v*.55));$('#shade').setAttribute('opacity',f1(1+v*.4))});
$('#mirror').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);nb.classList.toggle('read',on);clear8();
  note(cap8,on?{h:'Mirror writing',p:'Leonardo was left-handed and wrote his notes from right to left, with every letter reversed. Hold a mirror to his notebooks and they read normally. Around 7,000 of his pages survive.'}:{h:'A page from Leonardo’s notebooks',p:'Tap the numbered points. Drag the <b>Sfumato</b> slider, and hold up a mirror to read his notes.'})});

/* ---------- slide 9: Michelangelo frees a figure from the block ---------- */
const block=$('#block'),cap9=$('#cap9');
/* jagged lines across the block where it splits; chunk k lies between line k and line k+1 */
let seed9=7;const rnd=()=>{seed9=(seed9*9301+49297)%233280;return seed9/233280};
const CUTS=[70,142,214,284,352,420,490,560].map((y,k)=>Array.from({length:9},(_,i)=>[380+i*30,k===0||k===7?y:y+Math.round(rnd()*22-11)]));
const marble='#f6f3ee',edge='#8f8676';
const limb=(d,w)=>`<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w+4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${marble}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const david=`<g id="david">
 <path d="M428,424Q426,486 432,552H462Q458,490 458,430Z" fill="#ece6dc" stroke="${edge}" stroke-width="2"/>
 ${limb('M478,330L474,440L472,540',34)}${limb('M528,330L546,438L566,540',30)}
 <ellipse cx="470" cy="550" rx="22" ry="9" fill="${marble}" stroke="${edge}" stroke-width="2"/><ellipse cx="572" cy="548" rx="20" ry="9" fill="${marble}" stroke="${edge}" stroke-width="2"/>
 ${limb('M455,194L440,272L438,350',23)}<circle cx="438" cy="360" r="13" fill="${marble}" stroke="${edge}" stroke-width="2"/>
 <path d="M452,182Q505,168 558,186L548,250Q540,300 541,334L464,334Q468,300 460,250Z" fill="${marble}" stroke="${edge}" stroke-width="2.5" stroke-linejoin="round"/>
 ${limb('M554,192L592,250L562,192',21)}<circle cx="560" cy="186" r="11" fill="${marble}" stroke="${edge}" stroke-width="2"/>
 ${limb('M505,152L507,176',22)}<ellipse cx="503" cy="124" rx="23" ry="29" fill="${marble}" stroke="${edge}" stroke-width="2.5"/>
 ${range(7,i=>`<circle cx="${484+i*6.5}" cy="${100-Math.abs(i-3)*2}" r="7" fill="${marble}" stroke="${edge}" stroke-width="1.5"/>`)}
 <path d="M494,122h.1M512,122h.1" stroke="#7a7062" stroke-width="3.5" stroke-linecap="round"/><path d="M496,140q7,2 13,0M503,124l-3,8h5" fill="none" stroke="#9a907f" stroke-width="1.5"/>
 <path d="M560,186Q520,250 470,328" fill="none" stroke="#b9ad96" stroke-width="3"/>
 <path d="M478,220q16,8 30,0M512,222q14,8 28,0M500,250v60M486,276h28M488,300h26" fill="none" stroke="#c9c0b0" stroke-width="2"/></g>`;
const chunk=(k)=>{const a=CUTS[k],b=CUTS[k+1].slice().reverse();return `<path class="chunk" data-c="${k}" d="M${a.map(p=>p.join(',')).join('L')}L${b.map(p=>p.join(',')).join('L')}Z" fill="#ebe7df" stroke="#b5ac9c" stroke-width="1.5"/>`};
block.querySelector('svg').innerHTML=`<rect width="1000" height="640" fill="#e9dfcc"/>
 ${range(6,r=>range(7,c=>`<rect x="${(r%2?-70:0)+c*150}" y="${r*70}" width="146" height="66" fill="#e2d6bf" stroke="#d4c6aa"/>`))}
 <rect y="420" width="1000" height="220" fill="#cbb994"/><path d="M0,420H1000" stroke="#a8946c" stroke-width="2"/>
 ${range(14,i=>`<path d="M${120+i*60+(i%3)*13},${600-(i%4)*22}l9,-5l7,6l-5,7z" fill="#efebe3" stroke="#b5ac9c"/>`)}
 <rect x="356" y="556" width="288" height="34" fill="#a8946c" stroke="${INK}" stroke-width="2"/>
 ${david}
 <g id="chunks">${range(7,chunk)}<path d="M400,120l30,60l-14,70M600,330l-40,50l10,80M420,450l40,30" fill="none" stroke="#cfc6b6" stroke-width="2"/></g>
 <circle class="dust" id="dust" cx="500" cy="300" r="70" fill="#fff"/>
 <g transform="translate(760,520) rotate(-20)" stroke="${INK}" stroke-width="2"><rect x="-6" y="-70" width="12" height="80" fill="#8a5a3a"/><rect x="-32" y="-96" width="64" height="30" rx="6" fill="#a87a4a"/></g>
 <g transform="translate(840,548) rotate(30)" stroke="${INK}" stroke-width="2"><rect x="-5" y="-60" width="10" height="44" fill="#8a5a3a"/><path d="M-4,-16H4L2,14L0,20L-2,14Z" fill="#b9b9b9"/></g>
 <g transform="translate(880,560) rotate(60)" stroke="${INK}" stroke-width="2"><rect x="-5" y="-60" width="10" height="44" fill="#8a5a3a"/><path d="M-4,-16H4V16H-4Z" fill="#b9b9b9"/></g>`;
$('.ov',block).insertAdjacentHTML('beforeend','<button class="act" id="carve">Carve</button>');
const carveBtn=$('#carve'),dust=$('#dust');
let carved=0;
const N9={start:{h:'A block of marble',p:'In 1501 Florence gave the 26-year-old Michelangelo a huge block of marble that two sculptors before him had started and given up. Tap the block, or press <b>Carve</b>, to free the figure.'},
 mid:{h:'Taking away the stone',p:'Michelangelo said that sculpture works “by taking away”. He cut in from the front with the chisel, and the figure came out of the stone little by little.'},
 done:{yr:'1501–1504',h:'David',p:'More than five metres of marble: the young hero sizing up Goliath before the fight. Florence set him outside the Palace of the Priors in 1504, a symbol of a small republic standing up to bigger enemies. Now choose another work under the picture.'}};
function carve(){
  if(carved>=7){carved=0;$$('.chunk',block).forEach(c=>{c.classList.remove('gone');c.style.transform=''});carveBtn.textContent='Carve';note(cap9,N9.start);return}
  const c=$(`.chunk[data-c="${carved}"]`,block);
  c.style.transform=`translate(${Math.round((carved%2?1:-1)*(120+rnd()*120))}px,${Math.round(260+rnd()*80)}px) rotate(${Math.round(rnd()*80-40)}deg)`;c.classList.add('gone');
  dust.setAttribute('cy',(CUTS[carved][0][1]+CUTS[carved+1][0][1])/2);dust.classList.remove('puff');dust.getBoundingClientRect();dust.classList.add('puff');
  carved++;
  if(carved===7){carveBtn.textContent='New block';note(cap9,N9.done)}else if(carved===1)note(cap9,N9.mid);
}
carveBtn.addEventListener('click',carve);$('#chunks').addEventListener('click',carve);$('#chunks').style.cursor='pointer';
note(cap9,N9.start);
const WORKS=[
 ['Pietà','1498–1499','St Peter’s, Rome','Mary holds her dead son across her lap, young, calm and beautiful. Michelangelo was 24. It is the only work he ever signed, on the sash across Mary’s chest.'],
 ['David','1501–1504','Florence','More than five metres tall. Set outside the Palace of the Priors, he stood for Florence’s civil liberties: a small republic facing bigger enemies.'],
 ['Sistine ceiling','1508–1512','the Vatican, Rome','For Pope Julius II he painted the whole ceiling of the Pope’s chapel, mostly alone, standing on a scaffold. In The Creation of Adam, God reaches out to give life to a strong, beautiful man: their fingers almost touch.'],
 ['Moses','about 1513–1515','San Pietro in Vincoli, Rome','Carved for the tomb of Julius II: the lawgiver sits with the tablets of the Law, frowning and powerful, as if about to rise.'],
 ['Dying Slave','1513–1516','the Louvre, Paris','Also for Julius II’s tomb, never finished as planned: a young man sinking into sleep or death, his body as beautiful as any Greek statue.'],
 ['The Last Judgement','1536–1541','the Vatican, Rome','On the altar wall of the Sistine Chapel, more than 300 figures rise to heaven or fall to hell around a muscular Christ. Many were painted nude; later, painters were hired to add cloths.'],
 ['St Peter’s dome','from 1547','the Vatican, Rome','Made chief architect of the new St Peter’s at 71, he designed its great dome. It was finished in 1590, after his death, and still rules the skyline of Rome.']];
$('#works').innerHTML=WORKS.map((w,i)=>`<button class="chip" data-i="${i}" aria-pressed="false">${w[0]}<small>${w[1]}</small></button>`).join('');
$('#works').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',$('#works')).forEach(x=>x.setAttribute('aria-pressed',x===b));const w=WORKS[+b.dataset.i];yrNote(cap9,{yr:w[1],h:w[0],who:w[2],p:w[3]})});

/* ---------- slide 10: peeling the layers off the Bible ---------- */
const lect=$('#lect'),cap10=$('#cap10');
const LAYERS=[
 {t:'Quaestio I',sub:'Utrum… Videtur quod… Sed contra…',h:'The questions of the schools',p:'Scholastic teachers turned each verse into questions (“Whether…”, “It seems that…”, “But on the contrary…”) and argued them by the rules of Aristotle’s logic. Erasmus mocked them for debating fine points instead of living the Gospel.'},
 {t:'Glossa',sub:'notes on the notes',h:'Glosses and commentaries',p:'Notes in the margins and between the lines, and commentaries on those notes, piled up over the centuries. Students often learned what the glosses said before they read the text itself.'},
 {t:'In principio erat Verbum',sub:'the Latin Vulgate',h:'The Latin Vulgate',p:'The Church’s Bible was the Latin translation made by Jerome around 400. Comparing it with old Greek manuscripts, Erasmus found places where the Latin had drifted from the original.'}];
const sheet=(L,i)=>{const r=[-5,4,-2][i],dx=[-10,8,0][i];return `<g class="sheet" data-s="${i}" style="transform-origin:600px 300px;transform:translate(${dx}px,${-i*4}px) rotate(${r}deg)">
 <rect x="430" y="196" width="340" height="210" fill="${['#f6eedb','#efe3c6','#f3e9d2'][i]}" stroke="${INK}" stroke-width="2"/>
 <text x="600" y="246" text-anchor="middle" style="font:italic 700 ${i===2?28:34}px var(--display);fill:#5a3a1c">${L.t}</text>
 <text x="600" y="280" text-anchor="middle" style="font:600 19px var(--text);fill:#7a5a3a">${L.sub}</text>
 ${i===1?range(9,k=>`<path d="M${446+(k%2)*8},${300+k*11}h${k%3?70:50}M${684-(k%2)*6},${300+k*11}h${k%3?70:56}" stroke="#7a5a3a" stroke-width="2" opacity=".55"/>`)+`<rect x="540" y="300" width="120" height="90" fill="none" stroke="#7a5a3a" opacity=".6"/>${range(5,k=>`<path d="M552,${314+k*16}h96" stroke="#3b2a10" stroke-width="3" opacity=".7"/>`)}`:range(6,k=>`<path d="M460,${306+k*16}h${280-(k%3)*40}" stroke="#7a5a3a" stroke-width="2.5" opacity=".55"/>`)}</g>`};
lect.querySelector('svg').innerHTML=`<rect width="1000" height="620" fill="#efe3c8"/><rect y="500" width="1000" height="120" fill="#c9ad7f"/><path d="M0,500H1000" stroke="#a8875a" stroke-width="2"/>
 <rect x="770" y="60" width="170" height="220" fill="#cfe0ea" stroke="${INK}" stroke-width="3"/><path d="M855,60V280M770,170H940" stroke="${INK}" stroke-width="3"/>
 <path d="M560,430H640L660,580H540Z" fill="#8a5a3a" stroke="${INK}" stroke-width="2.5"/><rect x="510" y="576" width="180" height="16" fill="#6b4425" stroke="${INK}" stroke-width="2"/>
 <path d="M410,410L790,410L770,430H430Z" fill="#7a4a2a" stroke="${INK}" stroke-width="2.5"/>
 <g><path d="M420,180Q510,166 600,186Q690,166 780,180V410Q690,396 600,414Q510,396 420,410Z" fill="#fbf5e6" stroke="${INK}" stroke-width="2.5"/><path d="M600,186V414" stroke="${INK}" stroke-width="2"/>
  <g class="greek"><text x="510" y="250" text-anchor="middle" style="font:italic 700 27px var(--display);fill:#3b2a10">Ἐν ἀρχῇ ἦν</text><text x="510" y="284" text-anchor="middle" style="font:italic 700 27px var(--display);fill:#3b2a10">ὁ λόγος</text>
   ${range(4,k=>`<path d="M450,${312+k*18}h${120-(k%2)*20}" stroke="#3b2a10" stroke-width="2.5" opacity=".5"/>`)}
   <text x="690" y="250" text-anchor="middle" style="font:600 19px var(--text);fill:#5a3a1c">In the beginning</text><text x="690" y="276" text-anchor="middle" style="font:600 19px var(--text);fill:#5a3a1c">was the Word</text>
   ${range(4,k=>`<path d="M630,${312+k*18}h${120-(k%2)*20}" stroke="#5a3a1c" stroke-width="2.5" opacity=".4"/>`)}</g></g>
 ${LAYERS.map(sheet).reverse().join('')}
 <g data-k="folly" transform="translate(190,500)" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
  <rect x="-70" y="-30" width="140" height="30" fill="#a8641a"/>
  <path d="M-34,-30L-26,-150H26L34,-30Z" fill="#c0392b"/><path d="M0,-150V-30" stroke="#e2b648" stroke-width="10"/><path d="M-26,-150H26L34,-30H0Z" fill="#e2b648" opacity=".85"/>
  <path d="M-24,-140L-60,-196M24,-140L56,-112" stroke="#e8c49a" stroke-width="10" stroke-linecap="round"/><circle cx="-62" cy="-200" r="8" fill="#e8c49a"/>
  <path d="M56,-112L90,-150" stroke="#8a5a3a" stroke-width="5"/><circle cx="94" cy="-156" r="10" fill="#e2b648"/>
  <circle cy="-172" r="20" fill="#e8c49a"/><path d="M-6,-174h.1M6,-174h.1" stroke-width="3.5" stroke-linecap="round"/><path d="M-8,-162q8,7 16,0" fill="none"/>
  <path d="M-20,-182Q-44,-222 -56,-200M20,-182Q44,-222 56,-200M-14,-186Q0,-230 14,-186Z" fill="#c0392b"/><circle cx="-56" cy="-198" r="6" fill="#e2b648"/><circle cx="56" cy="-198" r="6" fill="#e2b648"/><circle cy="-224" r="6" fill="#e2b648"/>
 </g>
 <text x="190" y="534" text-anchor="middle" style="font:italic 700 19px var(--display);fill:#3b2a10">Stultitiae Laus</text>`;
$('.ov',lect).insertAdjacentHTML('beforeend','<button class="act" id="peel">Peel back a layer</button>');
let peeled=0;
const N10={start:{h:'A page buried in commentary',p:'By 1500 students met the Bible through layer upon layer of other men’s words. Press <b>Peel back a layer</b>.'},
 bare:'<p class="verdict"><b>1516: ad fontes, back to the sources.</b> Under it all, the Gospel in Greek, the language it was written in. Erasmus printed the Greek New Testament with his own new Latin translation beside it. Luther used it to put the New Testament into German in 1522, so that ordinary people could read it for themselves.</p>'};
const clear10=tapPoints(lect,cap10,[{k:'folly',x:300,y:300,yr:'1511',h:'In Praise of Folly',p:'Folly herself, in a jester’s cap, gives a speech in praise of fools: people who buy relics and pardons, monks proud of their rules, theologians quarrelling over questions nobody needs answered. Readers laughed, and began to ask what the Church had become.'}],1000,620);
$('#peel').addEventListener('click',e=>{
  clear10();
  if(peeled>=LAYERS.length){peeled=0;$$('.sheet',lect).forEach(s=>{s.classList.remove('peeled');s.style.transform=s.dataset.t});lect.classList.remove('bare');e.currentTarget.textContent='Peel back a layer';note(cap10,N10.start);return}
  const s=$(`.sheet[data-s="${peeled}"]`,lect);s.dataset.t=s.style.transform;s.style.transform=`translate(${-560+peeled*30}px,${-80+peeled*40}px) rotate(${-24+peeled*8}deg)`;s.classList.add('peeled');
  peeled++;
  if(peeled===LAYERS.length){lect.classList.add('bare');e.currentTarget.textContent='Pile them back';yrNote(cap10,{...LAYERS[peeled-1],more:N10.bare})}
  else yrNote(cap10,LAYERS[peeled-1]);
});
note(cap10,N10.start);

/* ---------- slide 11: The Prince and The Courtier ---------- */
const court=$('#court'),cap11=$('#cap11'),chips11=$('#chips11');
const fox=`<g class="beast" data-b="fox" transform="translate(230,520)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">
 <path d="M-40,0Q-120,-10 -128,-70Q-104,-40 -60,-38Z" fill="#d2793a"/><path d="M-118,-60Q-126,-64 -128,-70Q-122,-62 -112,-58Z" fill="#fff"/>
 <path d="M-50,0Q-62,-70 -20,-110L10,-120Q30,-90 26,-40L30,0Z" fill="#d2793a"/><path d="M-6,-100Q10,-70 6,-20" fill="none" stroke="#f4e6d2" stroke-width="10"/>
 <path d="M-14,-118L-6,-150L10,-126L32,-150L34,-116Q66,-104 72,-96Q56,-86 34,-88Q16,-90 -14,-118Z" fill="#d2793a"/><path d="M40,-92Q58,-90 70,-96Q60,-84 40,-86Z" fill="#fff"/>
 <circle cx="72" cy="-96" r="4" fill="${INK}"/><path d="M28,-108q6,-4 10,0" fill="none" stroke-width="2.4"/>
 <path d="M-30,0V-6M16,0V-6" stroke-width="5"/></g>`;
const lion=`<g class="beast" data-b="lion" transform="translate(770,520)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">
 <path d="M50,-10Q140,-20 130,-90Q150,-96 148,-110Q130,-112 124,-96Q124,-40 50,-44Z" fill="#d9a441"/>
 <path d="M60,0Q70,-70 30,-110H-10Q-36,-80 -30,0Z" fill="#d9a441"/>
 <path d="M-56,-148Q-80,-120 -64,-92Q-74,-62 -40,-52Q-20,-30 6,-52Q34,-60 28,-92Q46,-120 20,-146Q10,-178 -22,-172Q-50,-180 -56,-148Z" fill="#a8641a"/>
 <path d="M-46,-120Q-48,-90 -32,-74Q-20,-66 -8,-74Q8,-90 4,-120Q-20,-140 -46,-120Z" fill="#d9a441"/>
 <circle cx="-32" cy="-108" r="3.5" fill="${INK}"/><circle cx="-12" cy="-108" r="3.5" fill="${INK}"/><path d="M-28,-92L-22,-86L-16,-92Z" fill="${INK}"/><path d="M-22,-86v6q-6,4 -10,0M-22,-80q6,4 10,0" fill="none" stroke-width="1.8"/>
 <path d="M-24,0V-6M40,0V-6" stroke-width="5"/></g>`;
const throne=`<g data-k="throne" transform="translate(500,520)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
 <path d="M-70,0V-90H70V0" fill="none" stroke-width="10" stroke="#6b4425"/><rect x="-80" y="-110" width="160" height="26" fill="#8a5a3a"/>
 <path d="M-62,-110V-290Q0,-320 62,-290V-110Z" fill="#7a2a2a"/><path d="M-48,-120V-276Q0,-300 48,-276V-120Z" fill="#a8402c"/>
 <circle cx="-62" cy="-296" r="10" fill="#e2b648"/><circle cx="62" cy="-296" r="10" fill="#e2b648"/>
 <path d="M-34,-118L-38,-156L-18,-140L0,-170L18,-140L38,-156L34,-118Z" fill="#e2b648"/></g>`;
const icon11={
 classics:`<path d="M-34,-18Q-17,-26 0,-16Q17,-26 34,-18V22Q17,14 0,24Q-17,14 -34,22Z" fill="#fbf5e6" stroke="${INK}" stroke-width="2"/><path d="M0,-16V24M-26,-6h18M-26,4h18M8,-6h18M8,4h18" stroke="${INK}" stroke-width="1.5"/>`,
 music:`<path d="M-6,30Q-34,30 -30,4Q-26,-16 -6,-16Q14,-16 16,4Q18,30 -6,30Z" fill="#c98a4a" stroke="${INK}" stroke-width="2"/><circle cx="-7" cy="8" r="6" fill="${INK}"/><path d="M8,-10L28,-34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M24,-38L34,-30" stroke="${INK}" stroke-width="4"/>`,
 dance:`<path d="M-22,24Q-30,4 -18,-8Q-8,-10 -8,6Q-8,18 -22,24ZM10,14Q4,-6 16,-18Q26,-20 26,-4Q26,8 10,14Z" fill="#7a2f3a" stroke="${INK}" stroke-width="2"/><path d="M2,-30V-6M2,-30L14,-26" stroke="${INK}" stroke-width="2.4"/><circle cx="-2" cy="-6" r="4" fill="${INK}"/>`,
 riding:`<path d="M-30,30L-22,-2Q-24,-22 -6,-32L8,-38Q14,-46 20,-40Q34,-26 30,-12Q24,-8 16,-16Q8,-6 10,30Z" fill="#8a5a3a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="-30" r="2.4" fill="${INK}"/><path d="M-6,-32Q-14,-12 -20,-6" fill="none" stroke="#3b2a10" stroke-width="4"/>`,
 arms:`<path d="M-26,26L22,-22M26,26L-22,-22" stroke="#9aa3ad" stroke-width="6" stroke-linecap="round"/><path d="M-26,26L22,-22M26,26L-22,-22" stroke="${INK}" stroke-width="1.2"/><path d="M-30,14L-14,30M30,14L14,30" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/>`,
 talk:`<path d="M-32,-24H32V14H-6L-20,28V14H-32Z" fill="#fbf5e6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="-14" cy="-5" r="3.5" fill="${INK}"/><circle cx="0" cy="-5" r="3.5" fill="${INK}"/><circle cx="14" cy="-5" r="3.5" fill="${INK}"/>`};
const SK=[['classics',190,150,'Latin and Greek','Castiglione wants the courtier to know the poets, orators and historians in Latin and Greek, and to write well in his own language too.'],
 ['music',190,330,'Music','He should read music and play several instruments, and the lady should sing and play, both with modesty and never to show off.'],
 ['dance',190,490,'Dancing','Graceful at a ball, but never showing off quick, fancy steps in public.'],
 ['riding',810,150,'Riding','His first profession is arms, so he must ride well in every style and handle a horse better than anyone.'],
 ['arms',810,330,'Wrestling and arms','He must handle every weapon, and wrestle too, because it often helps in fighting on foot.'],
 ['talk',810,490,'Charming talk','For the lady above all: lively, witty conversation and knowledge of letters, music and painting, so that she can entertain anyone with grace.']];
const gent=`<g transform="translate(430,560)" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
 <path d="M-14,0L-12,-110M14,0L12,-110" stroke="#3b2a50" stroke-width="12" stroke-linecap="round"/>
 <path d="M-30,-104Q-34,-150 -26,-200H26Q34,-150 30,-104Q0,-92 -30,-104Z" fill="#2f5e4a"/><path d="M-30,-110H30" stroke="#e2b648" stroke-width="4"/>
 <path d="M-26,-196L-44,-120M26,-196L44,-124" stroke="#2f5e4a" stroke-width="14" stroke-linecap="round"/><circle cx="-44" cy="-116" r="7" fill="${SKIN}"/><circle cx="44" cy="-120" r="7" fill="${SKIN}"/>
 <path d="M30,-104L72,-40" stroke="#9aa3ad" stroke-width="4"/><path d="M26,-112L36,-98" stroke="#8a5a3a" stroke-width="5"/>
 <path d="M-12,-206Q0,-196 12,-206" fill="#fff"/><circle cy="-228" r="20" fill="${SKIN}"/><path d="M-26,-238Q0,-268 26,-238Q8,-246 -26,-238Z" fill="#1f1f2a"/>
 <path d="M-6,-230h.1M6,-230h.1" stroke-width="3.5" stroke-linecap="round"/><path d="M-6,-218q6,4 12,0" fill="none" stroke-width="1.5"/><path d="M-12,-210Q0,-200 12,-210" fill="none" stroke="${HAIR}" stroke-width="5"/></g>`;
const lady=`<g transform="translate(575,560)" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
 <path d="M-70,0Q-50,-90 -24,-150H24Q50,-90 70,0Z" fill="#8e3b8a"/><path d="M-24,-150Q0,-140 24,-150" fill="none" stroke="#e2b648" stroke-width="4"/>
 <path d="M-24,-150L-24,-200Q0,-210 24,-200L24,-150Z" fill="#8e3b8a"/><path d="M-20,-200Q0,-186 20,-200" fill="${SKIN}"/>
 <path d="M-24,-196L-40,-132M24,-196L30,-130" stroke="#8e3b8a" stroke-width="13" stroke-linecap="round"/><circle cx="-40" cy="-128" r="7" fill="${SKIN}"/>
 <rect x="18" y="-140" width="26" height="20" rx="2" fill="#a8402c" transform="rotate(-10 30 -130)"/><circle cx="30" cy="-128" r="7" fill="${SKIN}"/>
 <circle cy="-226" r="19" fill="${SKIN}"/><path d="M-22,-224Q-24,-252 0,-252Q24,-252 22,-224Q20,-240 0,-242Q-20,-240 -22,-224Z" fill="#b0772e"/><circle cy="-250" r="9" fill="#b0772e"/>
 <path d="M-6,-228h.1M6,-228h.1" stroke-width="3.5" stroke-linecap="round"/><path d="M-5,-216q5,4 10,0" fill="none" stroke-width="1.5"/></g>`;
court.querySelector('svg').innerHTML=paper(1000,620)+
 `<rect y="560" width="1000" height="60" fill="#d8c49b"/><path d="M0,560H1000" stroke="${INK}" stroke-width="1.5" opacity=".6"/>
 <g id="c11prince" class="fade">
  <g fill="none" stroke="#c9b48a" stroke-width="3">${range(5,i=>`<path d="M${40+i*190},560V250A80,80 0 0 1 ${200+i*190},250V560"/>`)}</g>
  ${throne}${fox}${lion}
  <text x="230" y="590" text-anchor="middle" style="font:800 22px var(--display);fill:#3b2a10">the fox</text><text x="790" y="590" text-anchor="middle" style="font:800 22px var(--display);fill:#3b2a10">the lion</text>
 </g>
 <g id="c11court" class="fade off">
  <g fill="none" stroke="#c9b48a" stroke-width="3">${range(5,i=>`<path d="M${40+i*190},560V250A80,80 0 0 1 ${200+i*190},250V560"/>`)}</g>
  <g id="pair11">${gent}${lady}</g>
  ${SK.map(([k,x,y])=>`<g class="skill" data-s="${k}" transform="translate(${x},${y})"><circle r="56" fill="#fbf4e3" stroke="#c99419" stroke-width="4"/>${icon11[k]}</g>`).join('')}
 </g>`;
const Q11=[
 ['Loved or feared?','Is it better to be loved or feared?','A good king rules by love and mercy; cruelty is a sin.','“It is much safer to be feared than loved, if you cannot be both.” But never be hated: keep your hands off your subjects’ property and their women.',['lion']],
 ['Keep your word?','Must a ruler keep his word?','A Christian prince keeps his promises, always.','A wise ruler cannot, and should not, keep his word when it works against him and the reasons that made him promise are gone. Men are not all good, so they will not keep faith with you either.',['fox']],
 ['Fox or lion?','Strength or cunning?','The Roman Cicero wrote that force, like a lion, and fraud, like a fox, are both unworthy of a man.','A prince must be both: a fox to see the traps, and a lion to scare off the wolves. Those who are only lions do not understand this.',['fox','lion']]];
let book11='prince';const lit11=new Set();
function chips11Draw(){
  $('#ask11').textContent=book11==='prince'?'Ask Machiavelli':'Train the courtier';
  chips11.innerHTML=book11==='prince'?Q11.map((q,i)=>`<button class="chip" data-i="${i}" aria-pressed="false">${q[0]}</button>`).join(''):SK.map((s,i)=>`<button class="chip${lit11.has(s[0])?' lit':''}" data-i="${i}" aria-pressed="${lit11.has(s[0])}">${s[3]}</button>`).join('');
}
const N11={prince:{yr:'1513',h:'The Prince',p:'A short handbook for a new ruler, written for the Medici. Machiavelli asks how rulers really behave, not how they ought to. Ask him a question under the picture.'},
 court:{yr:'1528',h:'The Courtier',p:'A book of conversations about the perfect gentleman and lady at a Renaissance court. Train the courtier: choose each skill under the picture.'}};
chips11.addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;const i=+b.dataset.i;
  if(book11==='prince'){
    $$('.chip',chips11).forEach(x=>x.setAttribute('aria-pressed',x===b));const q=Q11[i];
    $$('.beast',court).forEach(g=>g.classList.toggle('hi',q[4].includes(g.dataset.b)));
    cap11.innerHTML=`<span class="who">Question ${i+1}</span><h3>${q[1]}</h3><div class="pair"><p><b>The old advice</b>${q[2]}</p><p class="now"><b>Machiavelli</b>${q[3]}</p></div>`;
  }else{
    const s=SK[i];lit11.add(s[0]);b.classList.add('lit');b.setAttribute('aria-pressed','true');
    $(`.skill[data-s="${s[0]}"]`,court).classList.add('lit');
    if(lit11.size===SK.length){$('#pair11').classList.add('lit');yrNote(cap11,{h:s[3],p:s[4],more:'<p class="verdict"><b>All six: now add sprezzatura.</b> Castiglione’s own word: do everything with an ease that hides the effort, so that it seems to come naturally.</p>'})}
    else yrNote(cap11,{who:`Skill ${lit11.size} of 6`,h:s[3],p:s[4]});
  }
});
opts($('#book11'),v=>{book11=v;$('#c11prince').classList.toggle('off',v!=='prince');$('#c11court').classList.toggle('off',v==='prince');$$('.beast',court).forEach(g=>g.classList.remove('hi'));chips11Draw();yrNote(cap11,N11[v])});
chips11Draw();yrNote(cap11,N11.prince);

/* ---------- slide 12: 1543, the heavens and the body ---------- */
const sky=$('#sky'),cap12=$('#cap12'),sv12=sky.querySelector('svg');
const CX=500,CY=310,TAU=Math.PI*2,u=(a,r)=>[Math.cos(a)*r,-Math.sin(a)*r];
const PER={mercury:.24,venus:.615,earth:1,mars:1.88,jupiter:11.86,saturn:29.46,moon:.0748};
const COL={sun:'#e2a72e',mercury:'#9a8a7a',venus:'#e3c57a',earth:'#3f7fbf',moon:'#b9b2a6',mars:'#c0452a',jupiter:'#c9955a',saturn:'#b8a26a'};
const HR={mercury:45,venus:76,earth:112,mars:165,jupiter:218,saturn:262};
const GR={moon:40,mercury:70,venus:100,sun:138,mars:180,jupiter:226,saturn:266};
const ang=(k,t)=>TAU*t/PER[k];
/* where each body is drawn at time t (years), in each model */
function posHelio(t){const p={sun:[0,0]};for(const k in HR)p[k]=u(ang(k,t),HR[k]);p.moon=[p.earth[0]+u(ang('moon',t),18)[0],p.earth[1]+u(ang('moon',t),18)[1]];return p}
function posGeo(t){
  const s=ang('earth',t)+Math.PI,p={earth:[0,0],moon:u(ang('moon',t),GR.moon),sun:u(s,GR.sun)},add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  p.mercury=add(u(s,GR.mercury),u(ang('mercury',t),20));p.venus=add(u(s,GR.venus),u(ang('venus',t),28));
  p.marsC=u(ang('mars',t),GR.mars);p.mars=add(p.marsC,u(s,62));
  p.jupiter=add(u(ang('jupiter',t),GR.jupiter),u(s,26));p.saturn=add(u(ang('saturn',t),GR.saturn),u(s,18));
  return p;
}
const BODY=['sun','mercury','venus','earth','moon','mars','jupiter','saturn'];
const NAME={sun:'Sun',mercury:'Mercury',venus:'Venus',earth:'Earth',moon:'Moon',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn'};
const BIG={sun:16,earth:10,mars:8,moon:5,mercury:5,venus:7,jupiter:12,saturn:10};
const skel={
 bone:(d,w=7)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f1e8d4" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
const ribs=range(6,i=>{const y=226+i*20,w=46-Math.abs(i-2)*4;return skel.bone(`M430,${y}Q${430-w},${y+2} ${430-w+4},${y+22}`,4)+skel.bone(`M430,${y}Q${430+w},${y+2} ${430+w-4},${y+22}`,4)});
sv12.innerHTML=paper(1000,620)+`
 <g id="sky12" class="fade">
  <circle cx="${CX}" cy="${CY}" r="296" fill="#1f2c4f"/><circle cx="${CX}" cy="${CY}" r="296" fill="none" stroke="#c99419" stroke-width="4"/>
  ${range(70,i=>{const a=i*2.39996,r=150+((i*53)%140);return `<circle cx="${f1(CX+Math.cos(a)*r)}" cy="${f1(CY+Math.sin(a)*r)}" r="${i%5?1:1.8}" fill="#f6eed8" opacity=".7"/>`})}
  <g id="orbs" transform="translate(${CX},${CY})"></g>
  <path id="trail" class="trail" transform="translate(${CX},${CY})"/>
  <path id="sight" class="sight" transform="translate(${CX},${CY})"/>
  <circle id="epi" class="orb" transform="translate(${CX},${CY})" r="62" style="stroke:#f6eed8;opacity:.6"/>
  <g id="bodies" transform="translate(${CX},${CY})">${BODY.map(k=>`<g data-b="${k}"><circle r="${BIG[k]}" fill="${COL[k]}" stroke="#fff" stroke-width="1.5"/>${['sun','earth','mars'].includes(k)?`<text class="pl12" x="${BIG[k]+5}" y="5" style="fill:#fff;stroke:#1f2c4f">${NAME[k]}</text>`:''}</g>`).join('')}</g>
 </g>
 <g id="body12" class="fade off">
  <path d="M0,470Q160,420 320,456Q520,410 700,452Q860,420 1000,446V620H0Z" fill="url(#hatch)" stroke="${INK}" stroke-width="1.5"/>
  <path d="M0,520Q240,500 500,520Q760,500 1000,516V620H0Z" fill="#e3d2ad" stroke="${INK}" stroke-width="1.5"/>
  <g stroke="${INK}" stroke-width="2"><path d="M170,520V380" stroke="#5a4630" stroke-width="10"/><path d="M170,420L130,370M170,400L210,350M170,380L150,330" stroke="#5a4630" stroke-width="5" fill="none"/></g>
  <g data-k="book"><path d="M550,600V350H690V600Z" fill="#e6dcc8" stroke="${INK}" stroke-width="2.5"/><path d="M540,350H700V334H540Z" fill="#d4c6aa" stroke="${INK}" stroke-width="2.5"/><path d="M560,380H680M560,580H680" stroke="${INK}" stroke-width="1.5"/>
   <g transform="translate(620,316) rotate(-8)"><path d="M-56,-14Q-28,-22 0,-12Q28,-22 56,-14V16Q28,8 0,18Q-28,8 -56,16Z" fill="#fbf5e6" stroke="${INK}" stroke-width="2"/><path d="M0,-12V18" stroke="${INK}" stroke-width="1.5"/></g></g>
  <g>
   ${skel.bone('M410,446L404,540L406,596M450,446L456,540L460,596')}${skel.bone('M400,598h-16M466,598h16',5)}
   <path d="M430,410Q390,398 382,430Q396,460 430,450Q464,460 478,430Q470,398 430,410Z" fill="#f1e8d4" stroke="${INK}" stroke-width="2.5"/>
   ${skel.bone('M430,188V412',6)}${range(15,i=>`<path d="M424,${196+i*15}h12" stroke="${INK}" stroke-width="1.5"/>`)}
   ${ribs}${skel.bone('M430,214L382,206M430,214L478,206',5)}
   <g data-k="heart"><path d="M444,262Q436,250 428,258Q420,270 444,290Q466,270 460,258Q452,250 444,262Z" fill="#c0452a" stroke="${INK}" stroke-width="2"/></g>
   ${skel.bone('M382,208L368,300L372,384')}${skel.bone('M478,208L520,280L560,330')}
   ${skel.bone('M372,388l-6,20M372,388l2,22M372,388l8,18',3)}
   <g data-k="brain"><circle cx="430" cy="134" r="35" fill="#f1e8d4" stroke="${INK}" stroke-width="2.5"/><path d="M402,124Q406,104 428,104Q452,102 458,124Q446,116 430,120Q414,116 402,124Z" fill="#e8b7b0" stroke="${INK}" stroke-width="1.2"/></g>
   <ellipse cx="418" cy="136" rx="8" ry="9" fill="${INK}"/><ellipse cx="442" cy="136" rx="8" ry="9" fill="${INK}"/><path d="M430,146L425,156H435Z" fill="${INK}"/>
   <g data-k="jaw"><path d="M404,156Q404,186 430,190Q456,186 456,156" fill="#f1e8d4" stroke="${INK}" stroke-width="2.5"/><path d="M412,164H448" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 2"/></g>
  </g>
 </g>`;
const orbs=$('#orbs'),trail=$('#trail'),sight=$('#sight'),epi=$('#epi');
let model12='geo',t12=-.35,trailPts=[],playing12=false,last12=0,raf12=0;
function drawOrbs(){
  orbs.innerHTML=(model12==='geo'?Object.entries(GR).map(([k,r])=>`<circle class="orb" r="${r}"/>`).join(''):Object.values(HR).map(r=>`<circle class="orb" r="${r}"/>`).join(''))+
   `<circle r="296" fill="none" stroke="none"/>`;
}
function place12(){
  const p=model12==='geo'?posGeo(t12):posHelio(t12);
  for(const g of $$('#bodies>g',sky)){const q=p[g.dataset.b];g.setAttribute('transform',`translate(${f1(q[0])},${f1(q[1])})`)}
  if(model12==='geo'){
    epi.style.display='';epi.setAttribute('cx',f1(p.marsC[0]));epi.setAttribute('cy',f1(p.marsC[1]));
    trail.setAttribute('d',trailPts.length>1?'M'+trailPts.map(q=>q.map(f1).join(',')).join('L'):'');sight.setAttribute('d','');
  }else{
    epi.style.display='none';trail.setAttribute('d','');
    const dx=p.mars[0]-p.earth[0],dy=p.mars[1]-p.earth[1],L=Math.hypot(dx,dy);
    /* extend the line from Earth through Mars out to the ring of fixed stars */
    const a=dx*dx+dy*dy,b=2*(p.earth[0]*dx+p.earth[1]*dy),c=p.earth[0]**2+p.earth[1]**2-296*296,s=(-b+Math.sqrt(b*b-4*a*c))/(2*a);
    sight.setAttribute('d',L?`M${f1(p.earth[0])},${f1(p.earth[1])}L${f1(p.earth[0]+dx*s)},${f1(p.earth[1]+dy*s)}`:'');
  }
}
function step12(dt){
  const n=Math.max(1,Math.ceil(dt/.01));
  for(let i=0;i<n;i++){t12+=dt/n;if(model12==='geo'){trailPts.push(posGeo(t12).mars);if(trailPts.length>260)trailPts.shift()}}
  place12();
}
const play12=$('#play12');
function stop12(){playing12=false;cancelAnimationFrame(raf12);play12.setAttribute('aria-pressed','false');play12.setAttribute('aria-label','Set the planets moving')}
function loop12(ts){if(!playing12)return;const dt=last12?Math.min(.05,(ts-last12)/1000)*.28:0;last12=ts;step12(dt);raf12=requestAnimationFrame(loop12)}
play12.addEventListener('click',()=>{
  if(RM){step12(.25);return}
  if(playing12){stop12();return}
  playing12=true;last12=0;play12.setAttribute('aria-pressed','true');play12.setAttribute('aria-label','Pause the planets');raf12=requestAnimationFrame(loop12);
});
Story.onLeave(stop12);
const N12={
 geo:{h:'Ptolemy: the Earth at the centre',p:'In Ptolemy’s system, written around AD 150 and still taught in 1543, the Earth sits still at the centre, and the Moon, Sun, planets and stars circle it. Because Mars sometimes seems to go backwards, each planet rides a small circle, an epicycle, on its big one. Press play and watch the path Mars draws.'},
 helio:{h:'Copernicus: the Sun at the centre',p:'<i>On the Revolutions of the Heavenly Spheres</i>, printed in 1543 as Copernicus lay dying, put the Sun near the centre and made the Earth one planet among six, spinning daily and circling the Sun yearly. Mars’s backward loops are just the Earth overtaking it on the inside lane: watch the line from Earth to Mars swing back against the stars.'}};
opts($('#model12'),v=>{model12=v;trailPts=[];drawOrbs();step12(0);note(cap12,N12[v])});
drawOrbs();step12(0);note(cap12,N12.geo);
const clear12=tapPoints(sky,cap12,[
 {m:'body',n:1,k:'jaw',x:470,y:182,h:'One jawbone, not two',p:'The Greek doctor Galen, whose books had ruled medicine for 1,300 years, said that the lower jaw is made of two bones. In dogs it is. Vesalius showed that in humans it is one.'},
 {m:'body',n:2,k:'brain',x:396,y:100,h:'A net that was not there',p:'Galen described a net of blood vessels under the brain, the “wonderful net”. It exists in oxen and sheep, which Galen had cut open. Vesalius looked inside human skulls and could not find it.'},
 {m:'body',n:3,k:'heart',x:500,y:262,h:'No holes in the heart',p:'Galen taught that blood seeps through invisible holes in the wall between the two sides of the heart. Vesalius looked hard and could not find them. Less than a century later William Harvey showed where the blood really goes.'},
 {m:'body',n:4,k:'book',x:700,y:300,yr:'1543',h:'On the Fabric of the Human Body',p:'Seven books with more than 200 woodcut pictures, printed in Basel in the same year as Copernicus’s book. Vesalius, a 28-year-old professor at Padua, cut open bodies with his own hands in front of his students, instead of reading Galen aloud while a servant did the cutting.'}],1000,620);
showMode(sky,'sky');
opts($('#topic12'),v=>{
  clear12();stop12();$('#sky12').classList.toggle('off',v!=='sky');$('#body12').classList.toggle('off',v==='sky');$('#skyCtl').hidden=v!=='sky';showMode(sky,v);
  note(cap12,v==='sky'?N12[model12]:{h:'Vesalius: looking for yourself',p:'For centuries anatomy was taught from the books of Galen, a Greek doctor of the 100s AD who had dissected animals, not people. Tap the numbered points to see what Vesalius found when he looked inside real human bodies.'});
});

/* ---------- slide 13: new voices on a timeline ---------- */
const voices=$('#voices'),cap13=$('#cap13');
const yx=y=>60+(y-1530)*8.8;
const EMB={
 quill:'<path d="M-14,20L14,-20Q22,-8 6,6Q-2,12 -10,14Z" fill="#fbf5e6" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M-16,22L4,-4" stroke="currentColor" stroke-width="2.4"/>',
 palette:'<path d="M-2,-20Q22,-20 22,0Q22,10 12,8Q4,6 4,14Q4,22 -6,20Q-22,16 -22,0Q-22,-20 -2,-20Z" fill="#e8c27a" stroke="currentColor" stroke-width="2.4"/><circle cx="-10" cy="-6" r="3.5" fill="#c0392b"/><circle cx="0" cy="-12" r="3.5" fill="#2f5ea8"/><circle cx="11" cy="-8" r="3.5" fill="#3b7a3a"/><circle cx="-11" cy="7" r="4" fill="#fff" stroke="currentColor" stroke-width="1.6"/>',
 book:'<path d="M-22,-12Q-11,-18 0,-10Q11,-18 22,-12V16Q11,10 0,18Q-11,10 -22,16Z" fill="#fbf5e6" stroke="currentColor" stroke-width="2.4"/><path d="M0,-10V18" stroke="currentColor" stroke-width="2"/><path d="M-17,-4H-5M-17,3H-5M5,-4H17M5,3H17" stroke="currentColor" stroke-width="1.6" opacity=".6"/>',
 brush:'<path d="M-16,20L8,-10" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/><path d="M6,-8L14,-20Q22,-24 18,-14L10,-4Z" fill="#c0392b" stroke="currentColor" stroke-width="2"/>',
 star:'<path d="M0,-20L5,-6L20,-6L8,3L12,18L0,9L-12,18L-8,3L-20,-6L-5,-6Z" fill="#f3cf5a" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 ellipse:'<ellipse rx="20" ry="12" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="-11" r="5" fill="#e2a72e" stroke="currentColor" stroke-width="1.6"/><circle cx="20" r="3.5" fill="#c0452a"/>',
 scope:'<path d="M-20,6L14,-14L18,-6L-16,14Z" fill="#c9955a" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M-2,4L-10,20M-2,4L6,20" stroke="currentColor" stroke-width="2.2"/><circle cx="18" cy="-16" r="2" fill="#f3cf5a"/>',
 heart:'<path d="M0,-6Q-8,-18 -16,-10Q-24,2 0,20Q24,2 16,-10Q8,-18 0,-6Z" fill="#c0452a" stroke="currentColor" stroke-width="2.2"/><path d="M-20,-16A24,24 0 0 1 20,-16" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrInk)"/>'};
const V13=[
 {y:1538,x:yx(1538),row:0,e:'quill',g:'i',nm:'Vittoria Colonna',h:'Vittoria Colonna, poet',p:'A noblewoman of Rome, she wrote sonnets of grief for her dead husband and of deep faith. Her poems were printed in 1538 and read across Italy. Michelangelo was her close friend and wrote poems for her.'},
 {y:1555,x:yx(1555),row:0,e:'palette',g:'i',nm:'Sofonisba Anguissola',h:'Sofonisba Anguissola, painter',p:'Born in Cremona around 1532, she painted her sisters playing chess in 1555, laughing and alive. In 1559 she was called to the Spanish court, where she taught the queen and painted King Philip II: the first woman artist famous across Europe.'},
 {y:1572,x:yx(1572),row:1,e:'star',g:'h',nm:'Tycho Brahe',h:'Tycho Brahe, astronomer',p:'In 1572 he saw a new star blaze up and showed that it lay far beyond the Moon: the heavens, which Aristotle said never change, had changed. At his observatory on the Danish island of Hven he measured the planets more precisely than anyone before the telescope.'},
 {y:1580,x:yx(1580),row:0,e:'book',g:'i',nm:'Michel de Montaigne',h:'Michel de Montaigne, essayist',p:'In 1580 this French judge published his <i>Essays</i>, “attempts” at thinking freely about anything, from cannibals to friendship to his own kidney stones. His motto was “What do I know?”'},
 {y:1609,x:680,row:1,e:'ellipse',g:'h',nm:'Johannes Kepler',h:'Johannes Kepler, astronomer',p:'Working from Tycho’s measurements, he showed in 1609 that Mars moves not in a circle but in an ellipse, faster when it is nearer the Sun. No ancient had imagined it.'},
 {y:1610,x:805,row:1,e:'scope',g:'h',nm:'Galileo Galilei',h:'Galileo Galilei, scientist',p:'He turned a telescope to the sky in 1609, and in 1610 published what he saw: mountains on the Moon, countless new stars and four moons circling Jupiter. He also tested by experiment how things fall and roll.'},
 {y:1616,x:yx(1616),row:0,e:'brush',g:'i',nm:'Artemisia Gentileschi',h:'Artemisia Gentileschi, painter',p:'Trained by her father in Rome, in 1616 she became the first woman admitted to Florence’s Academy of the Arts of Drawing. Her <i>Judith Slaying Holofernes</i> shows a woman acting with force and will.'},
 {y:1628,x:930,row:1,e:'heart',g:'h',nm:'William Harvey',h:'William Harvey, physician',p:'He had studied at Padua, where Vesalius once taught. By measuring how much blood the heart pumps, he showed in 1628 that the same blood goes round and round the body: the circulation.'}];
const RY=[132,430];
voices.querySelector('svg').innerHTML=paper(1000,560)+`<defs><linearGradient id="kn"><stop offset="0" stop-color="#ecd7a2"/><stop offset="1" stop-color="#b9cfee"/></linearGradient></defs>
 <rect x="22" y="262" width="956" height="36" rx="18" fill="url(#kn)" stroke="${INK}" stroke-width="1.5"/>
 <path d="M330,538H670" stroke="#7a6a52" stroke-width="2" stroke-dasharray="6 6" marker-end="url(#arrInk)"/>
 ${V13.map(v=>`<path d="M${v.x},${RY[v.row]+(v.row?-44:44)}L${yx(v.y)},${v.row?298:262}" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 4"/><circle cx="${yx(v.y)}" cy="${v.row?298:262}" r="5" fill="${INK}"/>`).join('')}`;
$('.ov',voices).innerHTML=`<span class="lbx la" style="${xy(30,538,1000,560)};color:#7a4f12">Recovering ancient wisdom</span><span class="lbx ra" style="${xy(970,538,1000,560)};color:#24477f">Making new knowledge</span>`+
 range(11,i=>`<span class="yrs${i%2?' opt':''}" style="${xy(60+i*88,280,1000,560)}">${1530+i*10}</span>`)+
 V13.map((v,i)=>`<button class="medal" data-i="${i}" aria-pressed="false" aria-label="${v.nm}, ${v.y}" style="${xy(v.x,RY[v.row],1000,560)};--c:var(--${v.g==='i'?'ind':'hum'});color:${v.g==='i'?'#6b2a68':'#24477f'}"><svg viewBox="-26 -26 52 52">${EMB[v.e]}</svg></button><span class="mlab" style="${xy(v.x,RY[v.row]+(v.row?54:-84),1000,560)}">${v.nm.split(' ').pop()}<small>${v.y}</small></span>`).join('');
voices.addEventListener('click',e=>{const b=e.target.closest('.medal');if(!b)return;$$('.medal',voices).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');const v=V13[+b.dataset.i];yrNote(cap13,{yr:v.y,h:v.h,p:v.p})});

/* ---------- slide 14: The School of Athens ---------- */
const athens=$('#athens'),cap14=$('#cap14');
/* a small robed figure, feet at (x, y); arm: up, flat, chin, write, none */
const ph=(x,y,col,{h=110,arm='none',back=false,cap=''}={})=>{const t=-h;const A={up:`M8,${t+30}L16,${t-6}`,flat:`M8,${t+30}L34,${t+30}`,chin:`M-8,${t+30}L-2,${t+12}`,write:`M8,${t+30}L22,${t+52}`,none:''}[arm];
 return `<g transform="translate(${x},${y})" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M-16,0L-12,${t+24}Q0,${t+16} 12,${t+24}L16,0Z" fill="${col}"/>${A?`<path d="${A}" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="${A}" fill="none" stroke-width=".8"/>`:''}<circle cy="${t+10}" r="9" fill="${back?HAIR:SKIN}"/>${cap?`<path d="M-9,${t+6}Q0,${t-4} 9,${t+6}Z" fill="${cap}"/>`:''}</g>`};
const VP=[500,300];
const archR=(w,spring,top)=>`M${500-w},${spring}A${w},${spring-top} 0 0 1 ${500+w},${spring}`;
const ARCH=[[330,330,70],[232,342,160],[156,352,228],[96,360,276]];
athens.querySelector('svg').innerHTML=`<defs><clipPath id="lun"><path d="M40,600V330A460,300 0 0 1 960,330V600Z"/></clipPath></defs>`+paper(1000,620)+
 `<g clip-path="url(#lun)">
  <g data-k="hall">
   <rect width="1000" height="620" fill="#e9dcc0"/>
   <path d="${archR(96,360,276)}V420H404Z" fill="#cfe0ea"/>
   ${ARCH.map(([w,s,tp],i)=>`<path d="${archR(w,s,tp)}" fill="none" stroke="#b39a6e" stroke-width="${18-i*4}"/><path d="${archR(w,s,tp)}" fill="none" stroke="${INK}" stroke-width="1.4"/>`).join('')}
   ${range(9,i=>{const a=Math.PI*(i+1)/10;return `<path d="M${f1(500-330*Math.cos(a))},${f1(330-260*Math.sin(a))}L${f1(500-96*Math.cos(a))},${f1(360-84*Math.sin(a))}" stroke="#b39a6e" stroke-width="2"/>`})}
   ${ARCH.map(([w,s])=>`<rect x="${500-w-14}" y="${s}" width="28" height="${420-s}" fill="#dccaa2" stroke="${INK}" stroke-width="1.2"/><rect x="${500+w-14}" y="${s}" width="28" height="${420-s}" fill="#dccaa2" stroke="${INK}" stroke-width="1.2"/>`).join('')}
   ${[[150,'apollo'],[850,'athena']].map(([x,k])=>`<path d="M${x-50},420V170A50,50 0 0 1 ${x+50},170V420Z" fill="#c9b48a" stroke="${INK}" stroke-width="1.6"/>`).join('')}
   <g fill="#8f9a7e" stroke="${INK}" stroke-width="1.4"><path d="M138,410L140,250H162L164,410Z"/><circle cx="151" cy="238" r="12"/><path d="M126,300Q118,270 128,250L138,262Q132,280 136,300Z" fill="#a8b08f"/>
    <path d="M836,410L838,250H862L864,410Z"/><circle cx="850" cy="238" r="12"/><path d="M842,226Q850,212 860,226Z"/><ellipse cx="878" cy="320" rx="16" ry="24"/></g>
  </g>
  <path d="M0,420H1000V600H0Z" fill="#d8c59c"/>${range(4,i=>`<path d="M0,${420+i*16}H1000" stroke="#a8946c" stroke-width="1.5"/>`)}
  <path d="M0,484H1000V600H0Z" fill="#cbb48a"/>${range(9,i=>`<path d="M${500+(i-4)*130},600L${VP[0]+(i-4)*40},484" stroke="#a8946c" stroke-width="1.2"/>`)}
  <g opacity=".75">${[[250,'#8a7a6a'],[285,'#a07060'],[340,'#7a8a70'],[380,'#9a8a5a'],[615,'#7a6a8a'],[650,'#8a7a6a'],[690,'#a08060'],[730,'#708090']].map(([x,c])=>ph(x,420,c,{h:96})).join('')}</g>
  <g data-k="plato">${ph(470,420,'#b04a3a',{h:126,arm:'up'})}${ph(530,420,'#3f5f8a',{h:126,arm:'flat'})}
   <path d="M461,316q9,10 18,0M521,316q9,10 18,0" fill="#f2f0ea" stroke="${INK}" stroke-width="1"/></g>
  ${ph(310,420,'#5f7f5a',{h:112,arm:'flat'})}
  <g data-k="diog"><path d="M520,470Q560,452 640,462L644,476Q580,482 522,482Z" fill="#6f86a8" stroke="${INK}" stroke-width="1.6"/><circle cx="512" cy="466" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="1.6"/><rect x="560" y="448" width="22" height="14" fill="#fbf5e6" stroke="${INK}"/></g>
  <g data-k="hera"><rect x="384" y="500" width="44" height="46" fill="#e6dcc8" stroke="${INK}" stroke-width="1.6"/>${ph(446,560,'#6b3a6a',{h:84,arm:'write'})}<path d="M432,486Q438,496 444,488" fill="none" stroke="${INK}"/></g>
  <g data-k="pyth">${ph(170,592,'#efe6d0',{h:90,arm:'write'})}<rect x="186" y="540" width="30" height="22" fill="#fbf5e6" stroke="${INK}" stroke-width="1.4"/>${ph(120,592,'#a07060',{h:96})}${ph(230,592,'#7a8a70',{h:100})}</g>
  <g data-k="eucl"><path d="M760,590L740,540Q770,520 800,532L806,590Z" fill="#c98a4a" stroke="${INK}" stroke-width="1.6"/><circle cx="738" cy="542" r="10" fill="${SKIN}" stroke="${INK}" stroke-width="1.6"/>
   <rect x="690" y="572" width="60" height="18" fill="#3b3b3b" stroke="${INK}"/><path d="M712,572L720,552L728,572" fill="none" stroke="#e2b648" stroke-width="2"/>${ph(660,592,'#5f7f5a',{h:88})}${ph(630,592,'#9a8a5a',{h:92})}</g>
  <g data-k="ptol">${ph(852,592,'#d9c27a',{h:110,back:true,cap:'#e2b648'})}<circle cx="836" cy="500" r="15" fill="#6f9a8a" stroke="${INK}" stroke-width="1.6"/>
   ${ph(890,592,'#efe6d0',{h:112})}<circle cx="908" cy="498" r="15" fill="#2f4a7a" stroke="${INK}" stroke-width="1.6"/>${range(5,i=>`<circle cx="${902+(i*7)%14}" cy="${492+(i*5)%14}" r="1.6" fill="#fff"/>`)}</g>
  <g data-k="raph">${ph(936,598,'#2b2b2b',{h:104,cap:'#1a1a1a'})}</g>
 </g>
 <path d="M40,600V330A460,300 0 0 1 960,330V600Z" fill="none" stroke="#a8641a" stroke-width="6"/>`;
const opt=t=>`<span class="opt">${t}</span>`;
const NM=[[500,442,'Plato and Aristotle','Leonardo'+opt(' as Plato')],[440,588,'Heraclitus','Michelangelo'+opt('’s face')],[740,590,'Euclid','Bramante'+opt('’s face')],[975,590,'Raphael','Raphael'+opt(' himself')],
 [870,402,'Ptolemy, Zoroaster',''],[580,500,'Diogenes',''],[172,590,'Pythagoras',''],[310,292,'Socrates',''],[150,150,'Apollo',''],[850,150,'Athena','']];
$('.ov',athens).innerHTML=NM.map(([x,y,a,b],i)=>`<span class="fnm${i>=4?' opt':''}${x>960?' ra':''}" style="${xy(x,y,1000,620)}">${a}</span>`).join('');
const clear14=tapPoints(athens,cap14,[
 {k:'plato',x:500,y:250,h:'Plato and Aristotle',p:'At the centre, where all the lines of the vault meet, Plato points up to the world of ideas and Aristotle holds his hand flat over this world. Plato is traditionally said to have Leonardo’s face.'},
 {k:'hera',x:366,y:500,h:'Heraclitus',p:'The gloomy thinker sits alone, leaning on a block of marble. Raphael added him late, after seeing Michelangelo’s Sistine ceiling, and gave him Michelangelo’s face and stonecutter’s boots.'},
 {k:'eucl',x:730,y:500,h:'Euclid',p:'The geometer bends to draw with compasses on a slate while his students watch. He is thought to have the face of Bramante, the architect then designing the new St Peter’s.'},
 {k:'ptol',x:845,y:436,h:'Ptolemy and Zoroaster',p:'One holds a globe of the Earth, the other a globe of the heavens: geography and astronomy, the sciences that measure the world.'},
 {k:'raph',x:936,y:520,h:'Raphael',p:'At the right edge one young man in a dark cap looks straight out at us: Raphael himself, painting himself into the company of the greatest minds. An artist who counts himself among the philosophers: individualism.'},
 {k:'hall',x:236,y:196,h:'A Roman hall that never was',p:'Coffered vaults like those of ancient Roman baths and of Bramante’s plans for St Peter’s, all drawn in perfect perspective. Statues of Apollo, god of poetry, and Athena, goddess of wisdom, stand in the niches. Pagan philosophers fill a room of the Pope’s own palace, opposite a fresco of theologians.'}],1000,620);
opts($('#faces'),v=>{
  clear14();
  $$('.fnm',athens).forEach((e,i)=>{const [,,a,b]=NM[i],m=v==='new'&&!!b;e.innerHTML=m?b:a;e.classList.toggle('mod',m)});
  note(cap14,v==='new'?{h:'Renaissance faces on ancient thinkers',p:'Raphael gave the philosophers the faces of the artists of his own day: the moderns standing as equals beside the ancients, in a building that is Roman in style but newly imagined.'}:{h:'The School of Athens, 1509–1511',p:'Raphael’s fresco in the Pope’s palace in the Vatican, drawn simply here. Tap the numbered points, then switch to <b>Renaissance faces</b>.'});
});

/* ---------- history as the humanists divided it ---------- */
{
const fig=$('#ages'),cap=$('#capA'),W=1000,H=460;
const col=(x,h=150)=>`<rect x="${x}" y="${330-h}" width="16" height="${h}" fill="#f6efe2" stroke="${INK}" stroke-width="2"/>`;
$('svg',fig).innerHTML=`
<g data-k="anc"><rect width="334" height="460" fill="#bfe0ee"/><circle cx="262" cy="84" r="34" fill="#f6c445"/><path d="M0,330H334V460H0Z" fill="#c9b27a"/>
 <path d="M52,180L167,116L282,180Z" fill="#f6efe2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${[66,108,150,192,234,268].map(x=>col(x-8)).join('')}<rect x="44" y="330" width="246" height="16" fill="#e7dcc4" stroke="${INK}" stroke-width="2"/></g>
<g data-k="mid"><rect x="334" width="332" height="460" fill="#3b4258"/><path d="M334,330H666V460H334Z" fill="#2b3040"/>
 <path d="M420,330V220H440V200H460V220H480V250H520V220H540V200H560V220H580V330Z" fill="#59607a" stroke="#1d2130" stroke-width="2.5"/><rect x="488" y="286" width="24" height="44" fill="#1d2130"/>
 ${[[400,90,60],[520,60,74],[610,120,52]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.42}" fill="#6b7288" opacity=".85"/>`).join('')}</g>
<g data-k="new"><rect x="666" width="334" height="460" fill="#f6dba8"/><circle cx="833" cy="330" r="92" fill="#f6c445"/><path d="M666,330H1000V460H666Z" fill="#b98f54"/>
 <path d="M772,330V268Q833,178 894,268V330Z" fill="#b0432a" stroke="${INK}" stroke-width="2.5"/><rect x="824" y="190" width="18" height="34" fill="#f6efe2" stroke="${INK}" stroke-width="2"/>
 <path d="M760,400q36,-18 72,0v44q-36,-18 -72,0ZM832,400q36,-18 72,0v44q-36,-18 -72,0" fill="#fff" stroke="${INK}" stroke-width="2.5"/></g>`;
$('.ov',fig).innerHTML=`<span class="lbx" style="${xy(167,34,W,H)}">Classical age</span><span class="lbx lt" style="${xy(500,34,W,H)}">The ‘Dark Ages’</span><span class="lbx" style="${xy(833,34,W,H)}">Their own age</span>`;
tapPoints(fig,cap,[
 {x:167,y:384,k:'anc',yr:'To the 5th century',h:'The classical age',p:'For the humanists the age of Greece and Rome was the high point of human achievement. Its books taught how to write well, to speak well and to live well in this world.',more:'<p class="why"><b>What the humanists did:</b> They hunted for lost manuscripts, mastered Latin and Greek, and taught the classics in schools of their own as the <i>studia humanitatis</i>.</p>'},
 {x:500,y:384,k:'mid',yr:'5th to 14th century',h:'The age in the middle',p:'They saw the thousand years between the fall of Rome and their own day as a decline from classical heights, and labelled it a period of darkness. Medieval scholars had read the classics too, but only to serve Christian doctrine.',more:'<p class="why"><b>A caution:</b> This is the humanists’ own judgement of the centuries before them. The very name ‘Middle Ages’ comes from their way of dividing history.</p>'},
 {x:833,y:384,k:'new',yr:'From the 14th century',h:'Their own age: a rebirth',p:'They saw their own time as the rebirth of classical wisdom and ideals. For them history was made by human will and human authors; it was not simply the unfolding of God’s will.',more:'<p class="why"><b>What it left us:</b> The division of history into ancient, medieval and modern, which is still in use.</p>'}],W,H);
note(cap,{h:'Three ages',p:'The humanists stood between two worlds, the classical one and their own, and judged the time in between by both. Tap each age.'});
}

/* ---------- the Renaissance crosses the Alps ---------- */
{
const fig=$('#mapN'),cap=$('#capN'),tr=$('#trackN'),VB=[120,226,610,596],COS=Math.cos(48*Math.PI/180);
const ll=(lon,lat)=>[f1((lon+11)*EU.K*COS),f1((62-lat)*EU.K)];
const PL={florence:[11.25,43.77],venice:[12.33,45.44],mainz:[8.27,50],nuremberg:[11.08,49.45],bruges:[3.22,51.21],amboise:[0.98,47.41],rotterdam:[4.48,51.92],london:[-0.12,51.5],wittenberg:[12.65,51.87],alps:[9.6,46.55]};
const P=k=>ll(...PL[k]),at=k=>xy(P(k)[0]-VB[0],P(k)[1]-VB[1],VB[2],VB[3]);
fig.style.aspectRatio=VB[2]+'/'+VB[3];
const svg=$('svg',fig);svg.setAttribute('viewBox',VB.join(' '));
svg.innerHTML=`<defs><marker id="ahN" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" style="fill:var(--hot)"/></marker></defs><rect x="${VB[0]}" y="${VB[1]}" width="${VB[2]}" height="${VB[3]}" style="fill:var(--sea)"/><path class="land" d="${EU.land}"/><path class="coast" d="${EU.land}"/><g id="rtN"></g>`;
const arc=([a,b,bend=.16])=>{const [x0,y0]=P(a),[x1,y1]=P(b),mx=(x0+x1)/2-(y1-y0)*bend,my=(y0+y1)/2+(x1-x0)*bend,d=Math.hypot(x1-mx,y1-my);return `<path class="rtN" marker-end="url(#ahN)" d="M${x0},${y0}Q${f1(mx)},${f1(my)} ${f1(x1-(x1-mx)/d*12)},${f1(y1-(y1-my)/d*12)}"/>`};
const mk=([k,t,a='r',c=''])=>`<span class="mk ${c} a-${a}" style="${at(k)}"><i></i><em>${t}</em></span>`;
const S=[
 {lab:'1450s',yr:'About 1450',ft:'About 1450: printing begins at Mainz',h:'The printing press',p:'About 1450 Johannes Gutenberg began printing with movable metal type at Mainz, on the Rhine. Within fifty years there were presses in more than 200 towns of Europe.',why:'Books became cheap and plentiful, the Bible in everyday languages among them. Ideas from Italy could now travel faster than any scholar.',m:[['florence','Florence','r','cap'],['mainz','Mainz']],r:[]},
 {lab:'1490s',yr:'1490s to 1500s',ft:'Artists and merchants carry the new ideas north',h:'Artists and merchants',p:'Northern artists went to Italy to study and took home what they learned. Albrecht Dürer of Nuremberg travelled to Venice in 1494 and again in 1505. Italian bankers and merchants, for their part, had offices in Bruges, in the Low Countries.',why:'The new ideas reached Germany and the Low Countries along the roads that trade already used.',m:[['florence','Florence','r','cap'],['venice','Venice'],['nuremberg','Nuremberg'],['bruges','Bruges','l']],r:[['venice','nuremberg',.12],['florence','bruges',.14]]},
 {lab:'1516',ft:'1516: the King of France invites Leonardo',h:'Kings as patrons',p:'Francis I of France collected Italian art and brought Italian artists to his court. In 1516 the old Leonardo da Vinci accepted his invitation, and spent his last three years at Amboise, on the Loire.',why:'North of the Alps the great patrons were kings, not city republics. The Renaissance there grew up under strong central governments.',m:[['florence','Florence','r','cap'],['amboise','Amboise','l']],r:[['florence','amboise',-.12]]},
 {lab:'1500s',yr:'The early 1500s',ft:'In the north, churchmen lead the way',h:'A Christian humanism',p:'In Italy laymen such as lawyers, officials and merchants had led the movement. In the north its leaders were theologians and clergy, such as Erasmus of Rotterdam and his friend Thomas More in London.',why:'They turned the humanists’ tools on the Bible and the Church. That tied the Northern Renaissance to the Reformation, which began at Wittenberg in 1517.',m:[['florence','Florence','r','cap'],['rotterdam','Rotterdam'],['london','London','l'],['wittenberg','Wittenberg','t']],r:[]}];
tr.innerHTML=S.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${s.lab}: ${s.h}">${s.lab}</button>`).join('');
const go=i=>{
  $$('button',tr).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)});
  $('#rtN').innerHTML=S[i].r.map(arc).join('');
  $('.ov',fig).innerHTML=S[i].m.map(mk).join('')+`<span class="lb reg" style="${at('alps')}">The Alps</span>`;
  note(cap,S[i]);
};
tr.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
go(0);
}

/* ---------- an Elizabethan playhouse ---------- */
{
const fig=$('#stage'),cap=$('#capE'),W=1000,H=600;
const pp=(x,y,s,coat,extra='',skin=SKIN)=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M-17,0Q-21,-58 0,-66Q21,-58 17,0Z" fill="${coat}"/><circle cy="-80" r="13" fill="${skin}"/>${extra}</g>`;
const crown='<path d="M-13,-92L-15,-108L-7,-100L0,-112L7,-100L15,-108L13,-92Z" fill="#e2b648"/>';
$('svg',fig).innerHTML=`<rect width="1000" height="600" fill="#cfe0ea"/>
<path d="M90,170L500,44L910,170Z" fill="#b08a4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="150" y="170" width="700" height="250" fill="#f3e9d2" stroke="${INK}" stroke-width="3"/>
<path d="M150,300H850M330,170V420M500,170V300M670,170V420" stroke="#5b3a26" stroke-width="7"/>
<rect x="430" y="330" width="140" height="90" fill="#7a3b4f" stroke="${INK}" stroke-width="2.5"/>
<g data-k="queen"><rect x="170" y="186" width="146" height="106" fill="#3a2a3f"/>${pp(243,292,1.1,'#e9dcc0','<circle cy="-66" r="20" fill="#fff" opacity=".9"/><circle cy="-80" r="13" fill="'+SKIN+'"/><circle cy="-88" r="12" fill="#c0612b" stroke="none"/>'+crown)}</g>
<g data-k="will"><rect x="684" y="186" width="146" height="106" fill="#3a2a3f"/>${pp(757,292,1.1,'#2b2116','<path d="M-12,-74h24l-12,14z" fill="#fff"/><path d="M16,-40L44,-74" stroke="#f6efe2" stroke-width="4"/>')}</g>
<path d="M330,170V470M670,170V470" stroke="#8a5a3a" stroke-width="22"/>
<path d="M130,420H870L940,490H60Z" fill="#b98f54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="60" y="490" width="880" height="36" fill="#7a4f28" stroke="${INK}" stroke-width="3"/>
<g data-k="caesar">${pp(420,456,1.5,'#f6efe2','<path d="M-17,-52L17,-20" stroke="#b0432a" stroke-width="7"/><path d="M-12,-88q12,-12 24,0" fill="none" stroke="#5a8a3a" stroke-width="5"/>')}</g>
<g data-k="lear">${pp(590,456,1.5,'#4a4458','<path d="M-9,-72q9,26 18,0z" fill="#e8e8f0"/>'+crown)}</g>
${range(15,i=>`<circle cx="${96+i*58}" cy="${566+(i%2)*10}" r="17" fill="${['#6b5a4a','#8a6a4a','#4a5068','#7a4b2a'][i%4]}" stroke="${INK}" stroke-width="2"/>`)}`;
tapPoints(fig,cap,[
 {x:243,y:176,k:'queen',yr:'Reigned 1558 to 1603',h:'Queen Elizabeth I',p:'The Queen was well educated and a linguist, who knew French, Italian, Greek and Latin. She supported art and literature, and her reign gave its name to the age.',more:'<p class="why"><b>Why it mattered:</b> A learned ruler made learning the fashion at court. In the north, kings and queens played the part that merchant families had played in Florence.</p>'},
 {x:757,y:176,k:'will',yr:'1564 to 1616',h:'William Shakespeare',p:'Born at Stratford-upon-Avon, he wrote nearly forty plays for the London stage. He wrote them in English, for anyone who could pay a penny to stand in the yard.',more:'<p class="why"><b>Why it mattered:</b> The Renaissance now spoke in the everyday language of the people, not only in Latin to scholars.</p>'},
 {x:420,y:300,k:'caesar',yr:'1599',h:'Julius Caesar',p:'A play set in ancient Rome, drawn from the Greek writer Plutarch. Brutus has to choose between his friend Caesar and the freedom of the republic.',more:'<p class="why"><b>The features at work:</b> Humanism: a classical subject, and heroes judged by their honour.</p>'},
 {x:590,y:300,k:'lear',yr:'About 1606',h:'King Lear',p:'An old king gives away his kingdom and loses everything. He fights against fate and fortune to the end. Shakespeare wrote it a few years after Elizabeth’s death.',more:'<p class="why"><b>The features at work:</b> Individualism: what happens follows from the characters of the people, their pride, love and folly.</p>'}],W,H);
note(cap,{yr:'1558 to 1603',h:'The Renaissance in England',p:'Under Elizabeth I the Renaissance flowered in England, above all in the theatre. Tap the numbered points.'});
}

/* ---------- the legacy: before, and after the Renaissance ---------- */
{
const box=$('#pairsL'),cap=$('#capL');
const R=[
 {k:'i',tag:'Politics',a:'A person’s place is fixed by birth and rank',b:'The dignity of the individual',h:'Towards democratic ideas',p:'The Renaissance stressed the dignity of the individual. From that, slowly, grew the idea that each person should have a say in how he is governed.'},
 {k:'h',tag:'Art',a:'Flat, symbolic figures that point to heaven',b:'Real and lifelike figures, on secular and religious themes',h:'A revived art',p:'Painters and sculptors revived the techniques and styles of classical Greece and Rome, and made their works more realistic and lifelike. Their themes were secular as well as religious.'},
 {k:'h',tag:'Language',a:'Learning is written in Latin, for the few',b:'Scholars write in the everyday languages',h:'The vernaculars',p:'Vernacular languages gained popularity as scholars and writers used them: Italian, French, English, German. More people could read what was written.'},
 {k:'i',tag:'Society',a:'Few people can read',b:'A desire for learning, and rising literacy',h:'Learning for more people',p:'The stress on the individual, and the belief that people can achieve wisdom and glory, made more of them want to learn. Literacy rose across Europe.'},
 {k:'s',tag:'Knowledge',a:'Old authorities are accepted',b:'Printing, discoveries and the habit of questioning',h:'The tone of the modern age',p:'Printed books made information cheap and led to more discoveries. People who knew more about man and the world began to question political structures and religious practices.'}];
box.innerHTML=`<div class="hdr" aria-hidden="true"><span>Before</span><span></span><span>After the Renaissance</span></div>`+
 R.map((r,i)=>`<button class="pair" type="button" data-i="${i}" aria-pressed="false"><span class="pa"><span class="tg ${r.k}">${r.tag}</span>${r.a}</span><span class="arr" aria-hidden="true">→</span><span class="pb">${r.b}</span></button>`).join('');
box.addEventListener('click',e=>{
  const b=e.target.closest('.pair');if(!b)return;
  $$('.pair',box).forEach(x=>x.setAttribute('aria-pressed',x===b));
  const r=R[+b.dataset.i];note(cap,{who:r.tag,h:r.h,p:r.p});
});
note(cap,{h:'Five lasting changes',p:'From the Italian city-states the ideas of the Renaissance changed the society, culture and politics of Europe. Tap a row.',whyl:'In short:',why:'Human dignity, life in this world and the worth of each person: the three pillars became the foundations of the modern age.'});
}

/* notes that start empty get a first line telling the reader what to do */
[['#cap1',{h:'Three pillars',p:'Tap a numbered pillar to see its core idea. Then switch to The Middle Ages to compare.'}],
 ['#cap5',{yr:'1440',h:'A gift that never was',p:'The Church held a document in which the Emperor Constantine gave the Pope the western half of the Roman Empire. Lorenzo Valla read it as a scholar of Latin. Tap the underlined words that he caught.'}]]
 .forEach(([id,o])=>{const c=$(id);if(c&&!c.innerHTML.trim())note(c,o)});

/* ---------- recall ---------- */
const QA=[
 ['What is humanism, and what was its maxim?','An intellectual movement focused on human potential and achievement, based on the Greco-Roman idea of Humanitas: ‘Man is the measure of all things’.'],
 ['What are the studia humanitatis?','The humanities: subjects such as history, literature and philosophy, common to classical education.'],
 ['Who divided history into ancient, medieval and modern?','The Renaissance humanists, who saw the Middle Ages as a period of darkness between classical antiquity and their own age.'],
 ['What is the High Renaissance?','About three decades from the 1490s, centred on Leonardo da Vinci, Michelangelo and Raphael.'],
 ['What is the Northern Renaissance, and what speeded its spread?','The spread of the Renaissance north of the Alps in the late 15th and 16th centuries, speeded by the printing press.'],
 ['How did the Northern Renaissance differ from the Italian one?','Its leaders were theologians and clergy, it grew under centralising monarchies, not city-states, and it was closely linked to the Protestant Reformation.'],
 ['Who were the Christian Humanists?','Northern humanists such as Erasmus of Holland and Thomas More of England, who went back to accurate Biblical texts to reform the Church: Scriptural in place of Scholastic Christianity.'],
 ['Which age and which writer mark the Renaissance in England?','The Elizabethan Age (1558–1603) and William Shakespeare, in plays such as Julius Caesar and King Lear.'],
 ['Name three legacies of the Renaissance.','The dignity of the individual and the rise of democratic ideas; realistic art and the use of vernacular languages; a desire for learning, rising literacy and the habit of questioning.'],
 ['What are the three pillars of the Renaissance?','Humanism, a secular outlook and individualism.'],
 ['What did humanists do differently with the classics?','They read them to learn how to live well now, with critical thinking (rationalism) and evidence (empiricism), instead of only to support Christian doctrine.'],
 ['How did Giotto change painting?','He gave figures natural, lifelike postures, weight and feeling, in a real space, instead of flat symbols on gold. Scrovegni Chapel, Padua.'],
 ['Why is Petrarch called the Father of Humanism?','He rediscovered Cicero’s letters, revived the classics, named the centuries before him the “Dark Ages”, and wrote sonnets and Latin essays.'],
 ['What is the Decameron?','Boccaccio’s hundred realistic stories, tragic and comic, told by ten young people escaping the plague of 1348.'],
 ['What did Brunelleschi invent and build?','Mathematical linear perspective, and the dome of Florence Cathedral.'],
 ['How did Lorenzo Valla expose the Donation of Constantine?','By analysing its words and history: “satraps”, a Constantinople that did not yet exist, a gift no source mentions. It was forged, probably in the 700s.'],
 ['What did Pico say makes humans special?','God gave them no fixed place in the chain of being: by free will they can rise towards the angels or sink to the level of plants.'],
 ['Why did 1492 shake old ideas?','Columbus reached lands that Ptolemy and the ancients never knew existed.'],
 ['Name three of Leonardo’s fields.','Painting (The Last Supper, the Mona Lisa), anatomy, water flow, flight and engineering: the universal man.'],
 ['What did Michelangelo’s David stand for?','Florence’s civil liberties: a small republic standing up to bigger enemies.'],
 ['What did Erasmus and the reformers want people to read?','The Bible itself, in its original languages, rather than scholastic commentary on it.'],
 ['How did Machiavelli separate politics from morality?','In The Prince (1513) he told rulers to do what works, judging from how rulers really behave, not how they ought to.'],
 ['What did Copernicus and Vesalius publish in 1543?','Copernicus: a universe with the Sun at the centre. Vesalius: human anatomy seen by direct dissection.'],
 ['What does The School of Athens show?','Ancient thinkers in a grand Roman-style hall, some with the faces of Renaissance artists: a celebration of human reason and individuality.']];
Story.start({slug:'three-pillars-of-the-renaissance',names:['Pillars','Giotto','Writers','The programme','Perspective','Forgery','Dignity','New world','Leonardo','Marble','Athens','Across the Alps','Reformers','Rulers','1543','New voices','Elizabethan Age','Legacy','Recall'],recall:QA});
}
