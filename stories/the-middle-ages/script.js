/* The Middle Ages: the pictures on each slide and what tapping them does.
   Helpers ($, note, ...) and the slide navigation come from ../../assets/deck.js;
   the map geometry comes from map-data.js (D). */
{
const {$,$$,RM,f1,pct,note}=Story;
const V=D.v;
const SWORDS='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l11 11M17 3L6 14" stroke="#1c1726" stroke-width="4" stroke-linecap="round"/><path d="M3 3l11 11M17 3L6 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4 1-1-4M8 16l-4 1 1-4" stroke="#fff" stroke-width="2" fill="none"/></svg>';
const xy=(x,y,w,h)=>`left:${f1(x/w*100)}%;top:${f1(y/h*100)}%`;

/* small figures used in the scenes: feet at (x, y) */
const person=(x,y,s=1,c='#7a4b2a',hd='#e0b48a')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-6,0L-4.5,-17H4.5L6,0Z" fill="${c}"/><circle cy="-22" r="5" fill="${hd}"/></g>`;
const sheep=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-6,-3v4M5,-3v4" stroke="#3a3027" stroke-width="2"/><ellipse rx="11" ry="7" cy="-9" fill="#f6f1e4"/><circle cx="11" cy="-12" r="4" fill="#3a3027"/></g>`;
const cypress=(x,base,h)=>{const w=h*.17;return `<path d="M${x},${base-h}C${x+w*.55},${base-h*.7} ${x+w},${base-h*.35} ${x+w*.55},${base}H${x-w*.55}C${x-w},${base-h*.35} ${x-w*.55},${base-h*.7} ${x},${base-h}Z" fill="#3d5a2a"/>`};
const tuft=(x,y,s=1)=>`<path d="M${x-6*s},${y}q${3*s},${-9*s} ${5*s},${-12*s}q0,${7*s} ${1*s},${12*s}q${2*s},${-8*s} ${6*s},${-10*s}q${-2*s},${6*s} ${-1*s},${10*s}z" fill="#6f8f3e"/>`;
function arcade(x0,n,w,p,ytop,ybot,gap){
  const r=(w-p)/2,sp=ytop+gap+r;
  let d=`M${x0-p/2},${ytop}H${x0+n*w+p/2}V${ybot}`;
  for(let k=n-1;k>=0;k--){const xa=x0+k*w+p/2,xb=x0+(k+1)*w-p/2;d+=`H${xb}V${sp}A${r},${r} 0 0 0 ${xa},${sp}V${ybot}`}
  return d+`H${x0-p/2}Z`;
}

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

/* a row of stops under a picture, a play button, and set(i, playing) to show stop i */
function yearTrack(track,playBtn,stops,set,{label=s=>s.lab||s.y,al=s=>s.al||s.h,pace=2000}={}){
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
}

/* ---------- maps (slides 3 and 7) ---------- */
$('#landPath').setAttribute('d',D.land);
const RIVERS='<g class="riv">'+Object.values(D.rivers).map(d=>`<path d="${d}"/>`).join('')+'</g>';
function buildMap(fig,regs=[]){
  fig.style.aspectRatio=V[2]+'/'+V[3];
  const svg=$('svg',fig);svg.setAttribute('viewBox',V.join(' '));
  svg.innerHTML=`<rect x="-20" y="-20" width="${V[2]+40}" height="${V[3]+40}" fill="url(#seaG)"/><use href="#landPath" class="land"/>`
   +`<g clip-path="url(#landClip)">${regs.map(k=>`<path class="rg" data-id="${k}" d="${D.reg[k]}"/>`).join('')}</g><use href="#landPath" class="coast"/>${RIVERS}`;
  return svg;
}
const at=(k,dx=0,dy=0)=>{const [x,y]=pct(V,[D.C[k][0]+dx,D.C[k][1]+dy]);return `left:${f1(x)}%;top:${f1(y)}%`};
const labels=list=>list.map(([k,t,c,dx,dy])=>`<span class="lb ${c}" style="${at(k,dx,dy)}">${t}</span>`).join('');
const mk=(k,name,{y=null,txt='',a='r',cls='',war=false}={})=>`<span class="mk ${cls}${war?' war':''} a-${a}" data-k="${k}"${y===null?'':` data-y="${y}"`} style="${at(k)}"><i>${war?SWORDS:''}</i><em>${name}${txt?` <b>${txt}</b>`:''}</em></span>`;
/* show the markers up to year Y; only those new since the last stop P keep their label */
const showMarks=(ov,Y,P)=>{for(const m of $$('.mk[data-y]',ov)){const y=+m.dataset.y;m.hidden=y>Y;m.classList.toggle('new',y>P&&y<=Y)}};

/* ---------- slide 1: a town in 400 and in 600 ---------- */
const COLS=[70,114,158,202,246,290];
const BROKEN=[206,252,300,206,238,292];
const BLOCKS=[[324,64,150],[386,58,118],[442,52,136]];
const jag=(x,w,top,bot)=>{let d=`M${x},${bot}V${top+6}`;for(let i=1;i<=4;i++)d+=`L${x+w*i/4},${top+((i*37)%3)*6}`;return d+`V${bot}Z`};
const windows=(x,w,top,bot)=>{let s='';for(let y=top+16;y<bot-30;y+=26)for(let wx=x+9;wx<x+w-10;wx+=16)s+=`<rect x="${wx}" y="${y}" width="7" height="10" fill="#6d4f36"/>`;return s};
const ruin=$('#ruin');
$('svg',ruin).innerHTML=`
<defs><linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d0ea"/><stop offset="1" stop-color="#f5ead2"/></linearGradient></defs>
<rect width="1000" height="600" fill="url(#skyR)"/>
<path d="M0,300C120,272 260,292 400,280S620,262 740,240C800,222 850,190 890,196S960,232 1000,246V380H0Z" fill="#b5c39f"/>
<g data-k="monk"><rect class="halo" x="826" y="140" width="116" height="86" rx="14" fill="var(--gold)"/>
 <g class="now"><path d="M842,216V196H924V216Z" fill="#e4d6b5"/><path d="M838,198L848,190H918L928,198Z" fill="#a4553a"/><path d="M866,196V180L880,168L894,180V196Z" fill="#efe3c6"/><path d="M880,168V154M873,159H887" stroke="#b5850f" stroke-width="3"/>${person(912,216,.55,'#3b3226')}${person(900,216,.55,'#3b3226')}</g></g>
<g data-k="aqua"><g class="then"><path d="${arcade(812,7,30,8,238,330,4)}" fill="#dccdb0"/></g>
 <g class="now"><path d="${arcade(812,2,30,8,238,330,4)}" fill="#d3c4a6"/><path d="${arcade(932,3,30,8,238,330,4)}" fill="#d3c4a6"/><path d="M868,330V288L874,280L880,292V330ZM926,330V270L918,262L914,276V330Z" fill="#d3c4a6"/></g></g>
<g data-k="city"><rect class="halo" x="312" y="196" width="196" height="172" rx="14" fill="var(--gold)"/>
 <g class="then">${BLOCKS.map(([x,w,h],i)=>`<path d="M${x},360V${360-h}H${x+w}V360Z" fill="${i%2?'#dcb986':'#e7cd9f'}"/><rect x="${x-3}" y="${354-h}" width="${w+6}" height="8" fill="#b5553a"/>${windows(x,w,360-h,360)}<path d="M${x+8},360v-14a8,8 0 0 1 16,0v14zM${x+w-24},360v-14a8,8 0 0 1 16,0v14z" fill="#5b4532"/>`).join('')}</g>
 <g class="now">${BLOCKS.map(([x,w,h],i)=>{const t=360-h*.62;return `<path d="${jag(x,w,t,360)}" fill="${i%2?'#cdb184':'#dcc59c'}"/>${windows(x,w,t+6,360)}${tuft(x+10,t+10,.8)}${tuft(x+w-8,t+14,.7)}`}).join('')}</g></g>
<g data-k="church"><rect class="halo" x="588" y="146" width="224" height="232" rx="16" fill="var(--gold)"/>
 <path d="M606,360V284L650,262V360Z" fill="#d9c3a0"/><path d="M794,360V284L750,262V360Z" fill="#d9c3a0"/>
 <path d="M600,290L650,262M800,290L750,262" stroke="#9a4a33" stroke-width="7" stroke-linecap="round"/>
 <path d="M650,360V236L700,186L750,236V360Z" fill="#eadcbf"/>
 <path d="M643,241L700,180L757,241" fill="none" stroke="#9a4a33" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
 <path d="M686,360V330A14,14 0 0 1 714,330V360Z" fill="#5b4532"/>
 <circle cx="700" cy="254" r="11" fill="#4f6aa8" stroke="#c9b48a" stroke-width="3"/>
 <path d="M622,334v-22a6,6 0 0 1 12,0v22zM766,334v-22a6,6 0 0 1 12,0v22z" fill="#5b4532"/>
 <path d="M700,180V152M690,162H710" stroke="#b5850f" stroke-width="4" stroke-linecap="round"/>
 <g class="now">${person(734,372,1.25,'#f4efe2')}<path d="M727,343L734,332 741,343Z" fill="#c99419"/><path d="M745,372V330" stroke="#8a6a2a" stroke-width="2.5"/><path d="M745,330a5,5 0 1 1 5,5" stroke="#8a6a2a" stroke-width="2.5" fill="none"/>${person(764,376,1.05,'#8b7a5c')}${person(782,374,1,'#6f6a55')}${person(799,378,.9,'#8e5a3a')}</g></g>
<g data-k="temple">
 <g class="then"><path d="M60,200H300V322H60Z" fill="#8f7a5a"/>${COLS.map(x=>`<rect x="${x-8}" y="206" width="16" height="114" fill="#efe3c6"/><rect x="${x+2}" y="206" width="5" height="114" fill="#d9c9a3"/><rect x="${x-11}" y="199" width="22" height="8" fill="#e2d2ad"/>`).join('')}
  <rect x="54" y="180" width="252" height="20" fill="#e8d9b5"/><path d="M48,181L180,128L312,181Z" fill="#e2d2ad"/><path d="M72,176L180,138L288,176Z" fill="#d1bd92"/><path d="M48,181L180,128L312,181" fill="none" stroke="#a4553a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M44,320H316V360H44Z" fill="#e2d2ad"/><path d="M44,321H316M100,333H260M92,345H268" stroke="#c9b48a" stroke-width="2.5"/></g>
 <g class="now"><path d="M60,322V282L78,272L92,286L118,268L146,288L170,276V322Z" fill="#8f7a5a"/>
  ${COLS.map((x,i)=>{const t=BROKEN[i];return t===206?`<rect x="${x-8}" y="206" width="16" height="114" fill="#e6d8b8"/><rect x="${x-11}" y="199" width="22" height="8" fill="#d9c9a3"/>`:`<path d="M${x-8},320V${t+5}L${x-3},${t}L${x+2},${t+6}L${x+8},${t+1}V320Z" fill="#e6d8b8"/>`}).join('')}
  <path d="M44,360V328L60,320H280L298,328L316,334V360Z" fill="#dccba5"/><path d="M60,321H280" stroke="#c9b48a" stroke-width="2.5"/>
  <rect x="112" y="368" width="44" height="15" rx="7" fill="#e6d8b8" transform="rotate(-6 134 375)"/><rect x="170" y="384" width="38" height="14" rx="7" fill="#ddd0b0"/><rect x="248" y="372" width="30" height="13" rx="6" fill="#e6d8b8"/>
  ${tuft(68,322)}${tuft(150,322,.8)}${tuft(232,322)}${tuft(300,334,.9)}<path d="M64,206c4,30 -6,60 2,90s-4,20 0,24" stroke="#4f7a32" stroke-width="4" fill="none"/></g></g>
<g data-k="law"><rect class="halo" x="512" y="150" width="70" height="236" rx="14" fill="var(--gold)"/>
 <path d="M527,360V332H563V360Z" fill="#d9c9a3"/>
 <g class="then"><rect x="537" y="212" width="16" height="120" fill="#e6d8b8"/><rect x="531" y="204" width="28" height="9" fill="#d9c9a3"/>
  <path d="M537,204L540,182H550L553,204Z" fill="#b8913f"/><path d="M548,186L562,166" stroke="#b8913f" stroke-width="4" stroke-linecap="round"/><circle cx="545" cy="175" r="6.5" fill="#b8913f"/></g>
 <g class="now"><path d="M537,332V280L542,274L547,282L553,276V332Z" fill="#e6d8b8"/><circle cx="596" cy="372" r="7" fill="#9a7a38"/><path d="M572,380l20,-4 3,9 -20,4z" fill="#9a7a38"/></g></g>
<rect y="356" width="1000" height="244" fill="#d3c29a"/>
<g class="then"><path d="M0,384H1000M0,420H1000M0,466H1000M0,526H1000" stroke="#c4b187" stroke-width="2"/></g>
<g class="now"><path d="M0,360H372L330,600H0ZM640,360H1000V600H700Z" fill="#a4b86e"/>${[[60,420],[140,470],[260,400],[300,540],[760,420],[860,500],[940,440],[700,560],[40,560]].map(([x,y])=>tuft(x,y,1.4)).join('')}</g>
<g data-k="road"><rect class="halo" x="356" y="350" width="308" height="250" rx="16" fill="var(--gold)"/>
 <path d="M486,357L534,357L664,600H336Z" fill="#b3a68c"/>
 <g class="then">${[372,392,418,452,496,550].map(y=>{const t=(y-357)/243,l=486-t*150,r=534+t*130;return `<path d="M${f1(l)},${y}H${f1(r)}" stroke="#8e8068" stroke-width="${f1(1+t*2)}"/>`}).join('')}<path d="M486,357L336,600M534,357L664,600" stroke="#e2d6b8" stroke-width="4"/></g>
 <g class="now"><path d="M470,430l40,-6 10,22 -36,8zM520,500l46,-8 14,30 -52,10zM420,540l40,4 -6,30 -44,-6z" fill="#8b9a5a"/><path d="M500,380l8,30 -6,24M560,470l-10,40 12,30M440,500l-20,40" stroke="#6e6250" stroke-width="2" fill="none"/>${tuft(480,440)}${tuft(560,520,1.2)}${tuft(430,566,1.3)}${tuft(530,400,.8)}</g></g>
<g data-k="folk">
 <g class="then">${[[430,420,1.1,'#3b5998'],[452,476,1.3,'#8e3b2a'],[592,430,1.1,'#5b6e3a'],[612,506,1.4,'#7a4b2a'],[330,404,1],[372,446,1.2,'#5b6e3a'],[220,400,1,'#6b4d8a'],[180,452,1.2,'#8e3b2a'],[700,410,1.1,'#6b4d8a'],[760,446,1.2,'#3b5998'],[850,420,1.1],[900,476,1.3,'#8e3b2a'],[120,520,1.4,'#3b5998']].map(a=>person(...a)).join('')}
  <g transform="translate(520,560)"><ellipse cx="40" cy="-18" rx="20" ry="11" fill="#7d6450"/><circle cx="58" cy="-24" r="6" fill="#6a5240"/><rect x="-36" y="-38" width="58" height="22" rx="3" fill="#8a5a33"/><circle cx="-14" cy="-12" r="11" fill="none" stroke="#4a3322" stroke-width="4"/></g></g>
 <g class="now">${person(470,540,1.3,'#7a6a4a')}<path d="M478,512l14,-4 4,10 -14,4z" fill="#a07a4a"/>${person(300,470,1.2,'#6a5a3a')}<path d="M310,470V436" stroke="#5a4630" stroke-width="2.5"/>${sheep(220,454,1.2)}${sheep(250,486,1.3)}${sheep(170,500,1.4)}${sheep(340,530,1.5)}</g></g>`;
const ovR=$('.ov',ruin);
ovR.innerHTML=`<div class="seg" role="group" aria-label="Year" style="left:3%;top:5%"><button aria-pressed="true" data-t="400">AD 400</button><button aria-pressed="false" data-t="600">AD 600</button></div>`;
const cap1=$('#cap1');
const SCENE={400:{h:'AD 400: a Roman town',p:'A paved road, a temple, apartment blocks, a statue of the emperor, an aqueduct, and a church: Christianity had been the empire’s official religion since 380.'},
 600:{h:'AD 600: what was left',p:'The road is broken, the temple a ruin and most houses empty; sheep graze in the square. The church still stands, its bishop feeding the poor, and a monastery has appeared on the hill.'}};
function setTime(t,quiet){
  ruin.classList.toggle('later',t==='600');
  $$('.seg button',ruin).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  if(!quiet){clear1();note(cap1,SCENE[t])}
}
ovR.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(b)setTime(b.dataset.t)});
const clear1=tapPoints(ruin,cap1,[
 {k:'road',x:560,y:470,h:'Roads without repairs',p:'Roman roads needed constant repair, paid for by the state and the towns. After the empire fell, no one paid. Paving stones were dug up for building, bridges fell in, and fewer merchants travelled.'},
 {k:'city',x:410,y:236,h:'Emptying cities',p:'Rome held perhaps a million people at its height. By 600 only a few tens of thousands lived among its ruins. Across the West, trade shrank, and most people now lived in the countryside, growing their own food.'},
 {k:'law',x:584,y:210,h:'No emperor, no Roman law',p:'The emperor’s officials and courts were gone. Germanic kings ruled by their own customs and law codes, like the Franks’ Salic Law of about 500, and many disputes were settled by oath or by ordeal. Roman law lived on in the East, in Emperor Justinian’s great code of 529–534.'},
 {k:'church',x:700,y:300,h:'The Church holds things together',p:'The Church kept its own organisation: a bishop in every old Roman city, under the Pope in Rome. Bishops fed the poor, ran the towns and bargained with kings. Pope Gregory the Great (590–604) organised Rome’s food supply and made peace with the invading Lombards.'},
 {k:'monk',x:884,y:128,h:'Monks keep learning alive',p:'Around 529 Benedict of Nursia founded the monastery of Monte Cassino in Italy and wrote a Rule for monks: prayer, work and reading. Monasteries spread across Europe, and their scribes copied books by hand; most ancient Latin writing survives only because monks copied it.'}],1000,600);
/* every note describes the change, so a tap point shows the town in 600 */
ruin.addEventListener('click',e=>{if(e.target.closest('.hs'))setTime('600',true)},true);

/* ---------- slide 2: the cosmos ---------- */
const CX=340,CY=350;
const ZONES=[
 {z:'earth',t:'Earth',up:0,h:'The Earth, at the centre',p:'Earth, the heaviest element, sank to the middle of everything, so the Earth sat still at the centre of creation and every heaven turned around it: a universe built around the home of humankind, for whom God had made it. The centre was also the lowest place; in Dante’s poem, Hell lies at the Earth’s core.'},
 {z:'elem',t:'Elements',up:58,h:'Below the Moon: change and decay',p:'Around the Earth lay water, air and fire, the other three elements, each rising to its natural place. Everything made of these four elements changes: it grows, rots, breaks and dies. This flawed, imperfect realm was where people lived out their lives.'},
 {z:'moon',t:'Moon',up:86,h:'The Moon: the great divide',p:'The Moon’s sphere was the border between two worlds: below it imperfection, above it perfection. The Moon itself, waxing and waning, was the heavenly body closest to our changing world.'},
 {z:'planets',t:'Planets',up:152,h:'The planets and the Sun: perfect and unchanging',p:'Above the Moon each planet rode on its own clear sphere: Mercury, Venus, the Sun, Mars, Jupiter and Saturn. They were made of a fifth element, aether, and moved for ever in perfect circles, never ageing or decaying.'},
 {z:'stars',t:'Stars',up:242,h:'The fixed stars and the Prime Mover',p:'Beyond Saturn turned the sphere of the fixed stars, and beyond that the Prime Mover, the Primum Mobile, which spun the whole universe round once a day, moved by its longing for God.'},
 {z:'heaven',t:'Heaven',up:298,h:'Heaven: the home of God',p:'Outside it all lay the Empyrean, the heaven of light, home of God, the angels and the saved. Life on Earth was only a journey towards it: the goal was not perfection in this world but union with God in the next.'}];
const SPH=[['Moon',86,'moon','#ececf4',9,200,7],['Mercury',108,'planets','#cfc6b0',13,35,4],['Venus',130,'planets','#f6e7a8',17,250,5],['Sun',152,'planets','#f7c331',23,120,10],['Mars',174,'planets','#d9573a',33,300,5],['Jupiter',196,'planets','#e7bd85',47,60,6.5],['Saturn',218,'planets','#d2bf92',66,170,6]];
const ring=r=>`<circle class="ring" cx="${CX}" cy="${CY}" r="${r}"/>`;
const pol=(r,a)=>[f1(CX+r*Math.cos(a*Math.PI/180)),f1(CY+r*Math.sin(a*Math.PI/180))];
/* each orbit holds an invisible circle round the centre, so it turns about the Earth */
const orbit=(dur,inner,r=40)=>`<g class="orbit" style="animation-duration:${dur}s"><circle cx="${CX}" cy="${CY}" r="${r}" fill="none"/>${inner}</g>`;
let stars='';for(let i=0;i<70;i++){const [x,y]=pol(230+((i*53)%22),i*41.3);stars+=`<circle cx="${x}" cy="${y}" r="${i%5?1.1:1.8}"/>`}
let rays='';for(let i=0;i<60;i++){const [a,b]=pol(282,i*6),[c,d]=pol(316,i*6);rays+=`<path d="M${a},${b}L${c},${d}"/>`}
/* labels on the right: [name, note, radius, zone, angle of the point on the ring] */
const ZL=[['Heaven','God and the angels',300,'heaven'],['Prime Mover','turns it all once a day',264,'stars'],['Fixed stars','',242,'stars'],['Saturn','',218,'planets'],['Jupiter','',196,'planets'],['Mars','',174,'planets'],['Sun','',152,'planets'],['Venus','',130,'planets'],['Mercury','',108,'planets'],['Moon','the great divide',86,'moon'],['Fire','',64,'elem'],['Air','',49,'elem'],['Water','',36,'elem'],['Earth','the centre',14,'earth']];
const LX=700,LY=i=>f1(44+i*47.4);
const lead=ZL.map(([n,s,r,z],i)=>{const dx=LX-8-CX,dy=LY(i)-CY,L=Math.hypot(dx,dy),[ax,ay]=[f1(CX+r*dx/L),f1(CY+r*dy/L)];return `<g class="ld" data-z="${z}"><path d="M${ax},${ay}L${LX-8},${LY(i)}" stroke="#7d6c4a" stroke-width="1" opacity=".7"/><circle cx="${ax}" cy="${ay}" r="2.5" fill="#7d6c4a"/></g>`}).join('');
const circ=r=>`M${CX-r},${CY}a${r},${r} 0 1 0 ${2*r},0a${r},${r} 0 1 0 ${-2*r},0Z`;
const BANDS={earth:[0,30],elem:[30,72],moon:[72,97],planets:[97,229],stars:[229,276],heaven:[276,320]};
const bands=Object.entries(BANDS).map(([z,[a,b]])=>`<path class="zband" data-z="${z}" fill-rule="evenodd" d="${circ(b)}${a?circ(a):''}"/>`).join('');
const cos=$('#cosmos'),cosSvg=$('svg',cos);
cosSvg.innerHTML=`
<defs><radialGradient id="emp" cx=".5" cy=".5" r=".5"><stop offset=".8" stop-color="#f3d98a"/><stop offset="1" stop-color="#e2b648"/></radialGradient>
 <radialGradient id="aeth" cx=".5" cy=".5" r=".5"><stop offset=".3" stop-color="#2e4b9c"/><stop offset="1" stop-color="#172a63"/></radialGradient>
 <radialGradient id="soulG"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect x="-400" y="-100" width="1800" height="900" fill="#f4ead2"/>
<g class="cz">
 <g data-z="heaven"><circle cx="${CX}" cy="${CY}" r="320" fill="url(#emp)"/><g stroke="#fff" stroke-width="2" opacity=".7">${rays}</g>${ring(320)}</g>
 <g data-z="stars"><circle cx="${CX}" cy="${CY}" r="276" fill="#14204f"/><circle cx="${CX}" cy="${CY}" r="264" fill="#101a42"/>${orbit(160,`<g fill="#fff">${stars}</g>`,262)}${ring(276)}${ring(264)}${ring(242)}</g>
 <g data-z="planets"><circle cx="${CX}" cy="${CY}" r="228" fill="url(#aeth)"/>${SPH.slice(1).map(([n,r,z,c,dur,a,s])=>ring(r)+orbit(dur,`<circle cx="${pol(r,a)[0]}" cy="${pol(r,a)[1]}" r="${s}" fill="${c}"${n==='Sun'?' stroke="#fbe7a1" stroke-width="3"':''}/>`,r+14)).join('')}</g>
 <g data-z="moon">${ring(86)}${orbit(9,`<circle cx="${pol(86,200)[0]}" cy="${pol(86,200)[1]}" r="7" fill="#ececf4"/><circle cx="${pol(86,200)[0]+3}" cy="${pol(86,200)[1]-1}" r="6" fill="#2a3f86"/>`,100)}</g>
 <g data-z="elem"><circle cx="${CX}" cy="${CY}" r="72" fill="#f0a04b"/><circle cx="${CX}" cy="${CY}" r="56" fill="#d6ecf6"/><circle cx="${CX}" cy="${CY}" r="42" fill="#3f7fc4"/>${ring(72)}</g>
 <g data-z="earth"><circle cx="${CX}" cy="${CY}" r="30" fill="#6b8f4e"/><path d="M${CX-20},${CY-8}c8,-10 18,-6 22,-2s10,8 2,14 -16,6 -22,0 -8,-6 -2,-12zM${CX+6},${CY+12}c6,-4 14,-2 12,4s-10,6 -12,-4z" fill="#a08455"/>${ring(30)}</g>
 ${bands}${lead}
 <g class="soul"><g class="riser" style="transition:transform 1.4s cubic-bezier(.4,.1,.2,1)"><circle cx="${CX}" cy="${CY}" r="16" fill="url(#soulG)"/><circle cx="${CX}" cy="${CY}" r="5" fill="#fff"/></g></g>
</g>`;
$('.ov',cos).innerHTML=ZL.map(([n,s,r,z],i)=>`<span class="zl" data-z="${z}" data-i="${i}"><b>${n}</b>${s?` <span>${s}</span>`:''}</span>`).join('');
const cz=$('.cz',cos);
function layout2(){
  const narrow=cos.clientWidth<560,vb=narrow?[20,30,640,640]:[0,0,1000,700];
  cosSvg.setAttribute('viewBox',vb.join(' '));cos.style.aspectRatio=vb[2]+'/'+vb[3];
  for(const l of $$('.zl',cos)){const [x,y]=pct(vb,[LX,+LY(+l.dataset.i)]);l.style.left=f1(x)+'%';l.style.top=f1(y)+'%'}
}
new ResizeObserver(layout2).observe(cos);layout2();
let started=false;
yearTrack($('#track2'),$('#play2'),ZONES,(i,playing)=>{
  const z=ZONES[i];
  /* the first stop is shown without dimming the rest, until the reader picks one */
  if(started){cos.classList.add('pick');$$('[data-z]',cos).forEach(g=>g.classList.toggle('hi',g.dataset.z===z.z))}
  started=true;
  cos.classList.toggle('rising',playing);
  $('.riser',cos).style.transform=`translate(0,${-z.up}px)`;
  $('#cap2').innerHTML=`<h3>${z.h}</h3><p>${z.p}</p>`;
},{label:s=>s.t,al:s=>s.t,pace:2600});

/* ---------- slide 3: raiders ---------- */
const STOPS3=[
 {y:793,h:'Lindisfarne',p:'On 8 June 793 Viking raiders from Norway plundered the monastery of Lindisfarne, off the coast of northern England, killing monks and carrying off its treasures. Their shallow longships could cross the open sea and then row far up rivers.'},
 {y:845,h:'An empire breaks apart',p:'Charlemagne, crowned emperor in 800, died in 814. In 843 his grandsons split his empire in three at Verdun, and their kingdoms were too weak to guard every coast. In 845 Vikings rowed up the Seine and took Paris; King Charles the Bald paid them 7,000 pounds of silver to leave. The same year they burned Hamburg, and in 844 they had raided Seville.'},
 {y:866,h:'From raids to conquest',p:'In 865 a great Viking army landed in England, and in 866 it took York. Within a few years Vikings ruled the north and east of England. In the east, Swedish Vikings, the Rus, rowed down the rivers to Kiev, and in 860 they attacked Constantinople.'},
 {y:899,h:'The Magyars',p:'Around 895 the Magyars, horsemen from the steppes, settled on the plains of the middle Danube, in today’s Hungary. In 899 they swept into northern Italy, and for the next fifty years they raided Germany, France and Italy, gone before an army could gather.'},
 {y:911,h:'Land for loyalty',p:'Unable to drive them out, King Charles the Simple gave the Viking leader Rollo the land around Rouen in 911. In return Rollo agreed to be baptised and to defend it against other Vikings: the land of the Northmen, Normandy. A grant of land in return for loyalty: the bargain at the heart of feudalism.'},
 {y:955,h:'The Lechfeld, and local lords',p:'In 955 King Otto I of Germany crushed the Magyars at the Lechfeld near Augsburg, and their raids stopped. But two centuries of attacks had taught people that help came not from a distant king but from the local lord, with his armed horsemen and, more and more, his castle.'}];
/* each step: the title above the picture, and why it mattered */
[['793: Vikings raid Lindisfarne','No coast and no river bank was safe any longer, and a king’s army could not be everywhere at once.'],['843 to 845: the Frankish empire splits, and Paris is taken','A divided empire paid the raiders to go away. That only invited them back.'],['860 to 866: the Vikings come to stay','Raiders had become settlers and rulers. A kingdom could now be lost, not just robbed.'],['895 to 899: the Magyars arrive from the east','Europe was now raided by land from the east as well as by sea from the north.'],['911: Normandy, land in return for loyalty','A king with too few soldiers bought defence with the one thing he had: land. The next slide shows where that led.'],['955: the Magyars are beaten at the Lechfeld','The raids ended, but the lords and their castles stayed. Feudalism is what two centuries of fear left behind.']]
 .forEach(([ft,why],i)=>Object.assign(STOPS3[i],{ft,why}));
const fig3=$('#map3'),svg3=buildMap(fig3,['west','middle','east','norse','magyar','normandy']),ov3=$('.ov',fig3);
svg3.insertAdjacentHTML('beforeend',D.raids.map(r=>`<path class="raid ${r.w}${r.sea?' sea':''}" data-y="${r.y}" pathLength="1" marker-end="url(#arr${r.w==='v'?'V':'M'})" d="${r.d}"/>`).join(''));
ov3.innerHTML=labels([['lblAtl','Atlantic Ocean','sea la opt'],['lblNorth','North Sea','sea',22,-30],['lblBaltic','Baltic Sea','sea opt'],['lblMed','Mediterranean Sea','sea'],['lblBlack','Black Sea','sea opt'],['lblNorse','Vikings','k'],['lblEng','England','reg opt']])
 +`<span class="lb k mg" id="magLbl" style="${at('lblMag')}" hidden>Magyars</span><span class="lb k" id="rusLbl" style="${at('lblRus')}" hidden>Rus</span>`
 +`<span class="lb reg" id="frLbl" style="${at('lblFr')}">Franks</span>`
 +labels([['lblWF','West Francia','reg opt f843'],['lblMF','Middle','reg opt f843'],['lblEF','East Francia','reg opt f843',34,22]])
 +[['lindisfarne','Lindisfarne',793,'r',1],['dublin','Dublin',841,'b',0],['seville','Seville',844,'r',1],['paris','Paris',845,'b',1],['hamburg','Hamburg',845,'r',1],['verdun','Verdun',843,'r',0],
   ['constantinople','Constantinople',860,'l',1],['kiev','Kiev',860,'l',0],['york','York',866,'r',1],['rouen','Rouen',911,'l',0],['bremen','Bremen',915,'r',1],['reims','Reims',937,'t',1],['augsburg','Lechfeld',955,'b',1]]
   .map(([k,n,y,a,w])=>mk(k,n,{y,txt:y,a,war:!!w})).join('')
 +mk('aachen','Aachen',{a:'r',cls:'cap'});
yearTrack($('#track3'),$('#play3'),STOPS3,i=>{
  const s=STOPS3[i],Y=s.y,P=i?STOPS3[i-1].y:0,split=Y>=843;
  for(const p of $$('.rg',svg3)){const id=p.dataset.id;
    p.setAttribute('class','rg '+({west:split?'f1':'f',middle:split?'f2':'f',east:split?'f3':'f',norse:'n',magyar:Y>=899?'m':'',normandy:Y>=911?'nm':''}[id]||''))}
  for(const r of $$('.raid',svg3)){const y=+r.dataset.y;r.classList.toggle('seen',y<=Y);r.classList.toggle('old',y<=P)}
  showMarks(ov3,Y,P);
  $('#frLbl').hidden=split;$$('.f843',ov3).forEach(l=>l.hidden=!split);
  $('#magLbl').hidden=Y<899;$('#rusLbl').hidden=Y<860;
  note($('#cap3'),{yr:'AD '+Y,...s});
});

/* ---------- slide 4: the feudal pyramid ---------- */
const AX=420,AY=80,BY=580,HW=330,hw=y=>HW*(y-AY)/(BY-AY);
const TIERS=[['king',80,188,'#c99419'],['lords',188,300,'#b83a2b'],['knights',300,420,'#2b4c9b'],['serfs',420,580,'#6e7a3a']];
const tierPath=(a,b)=>`M${f1(AX-hw(a))},${a}L${f1(AX+hw(a))},${a}L${f1(AX+hw(b))},${b}L${f1(AX-hw(b))},${b}Z`;
let folk='';
[[516,8,22],[564,12,22]].forEach(([y,n,dx],row)=>{for(let i=0;i<n*2;i++){const x=AX-(n-.5)*dx+i*dx;if(Math.abs(x-AX)<hw(y)-16)folk+=person(f1(x),y,.85,['#f1e6c8','#e4d3a6','#d8c690'][(i+row)%3],'#f6dfc0')}});
const pyr=$('#pyr');
$('svg',pyr).innerHTML=`
<defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
<rect width="1000" height="640" fill="#f4ead2"/>
<g class="light"><path d="M${AX},10L${AX-350},596H${AX+350}Z" fill="url(#ray)"/><ellipse cx="${AX}" cy="34" rx="130" ry="28" fill="#fff6d8"/><ellipse cx="${AX-60}" cy="42" rx="64" ry="18" fill="#fffaf0"/><ellipse cx="${AX+64}" cy="44" rx="60" ry="16" fill="#fffaf0"/></g>
${TIERS.map(([k,a,b,c],i)=>`<g data-k="${k}" class="tier"><path class="halo" d="${tierPath(a-6,b+6)}" fill="var(--gold)" transform="translate(0,0)" stroke="var(--gold)" stroke-width="14" stroke-linejoin="round"/><path d="${tierPath(i?a+3:a,b-3)}" fill="${c}"/></g>`).join('')}
<g data-k="king" class="tier"><path d="M404,140L408,124L414,134L420,120L426,134L432,124L436,140Z" fill="#fff3c4"/></g>
<g data-k="lords" class="tier"><path d="M478,288V262h6v-6h6v6h6v-6h6v6h6v-6h6v32zM494,288v-10a5,5 0 0 1 10,0v10z" fill="#f6d9cf" fill-rule="evenodd"/></g>
<g data-k="knights" class="tier"><path d="M520,396c0,-22 8,-34 22,-34s22,12 22,34zM528,382h28" fill="#cfdaf5" stroke="#1f3a7a" stroke-width="2"/></g>
<g data-k="serfs" class="tier">${folk}</g>
<path d="M40,120V556" stroke="#2b2116" stroke-width="3"/><path d="M30,548L40,570L50,548Z" fill="#2b2116"/>
<path d="M790,566V130" stroke="#2b2116" stroke-width="3"/><path d="M780,138L790,116L800,138Z" fill="#2b2116"/>
<g data-k="oath"><rect class="halo" x="800" y="318" width="192" height="262" rx="18" fill="var(--gold)"/>
 <rect x="808" y="326" width="176" height="246" rx="12" fill="#efe1bf" stroke="#c9b48a" stroke-width="2"/>
 <path d="M832,532V438h10v94zM838,492h44v8h-44z" fill="#7a5530"/>
 <path d="M846,450h24l12,42h4v38h-12v-30h-22z" fill="#8f2a1e"/><circle cx="858" cy="438" r="10" fill="#e8c4a0"/><path d="M849,431l2,-8 4,5 3,-7 3,7 4,-5 2,8z" fill="#c99419"/>
 <path d="M864,458L892,474" stroke="#8f2a1e" stroke-width="8" stroke-linecap="round"/>
 <path d="M918,462h22l2,38h-26z" fill="#2b4c9b"/><circle cx="930" cy="450" r="10" fill="#e8c4a0"/><path d="M921,445a10,10 0 0 1 18,0z" fill="#5a3b26"/>
 <path d="M918,498L900,518 932,530 938,518 914,512 924,500z" fill="#1f3a7a"/>
 <path d="M922,468L896,476" stroke="#2b4c9b" stroke-width="8" stroke-linecap="round"/><circle cx="894" cy="475" r="5" fill="#e8c4a0"/>
 <path d="M812,534H980" stroke="#b9a47a" stroke-width="3"/></g>`;
$('.ov',pyr).innerHTML=[['king',160,'King','one'],['lords',238,'Lords','dukes, counts, bishops'],['knights',352,'Knights','mounted warriors'],['serfs',458,'Peasants and serfs','nine people in ten']]
 .map(([k,y,t,s])=>`<span class="tl" style="${xy(AX,y,1000,640)}">${t}<small>${s}</small></span>`).join('')
 +`<span class="side dn" style="${xy(64,340,1000,640)}">Down: land and protection</span><span class="side" style="${xy(766,340,1000,640)}">Up: loyalty, service, food, work</span>`
 +`<span class="lb reg" style="${xy(896,352,1000,640)};--land:#efe1bf">Homage</span>`
 +`<span class="godline" style="${xy(AX,612,1000,640)}">King and serf alike: sinners, saved by grace</span>`
 +`<button class="act" id="godBtn" aria-pressed="false" style="${xy(AX,34,1000,640)}">Before God</button>`;
const cap4=$('#cap4');
const clear4=tapPoints(pyr,cap4,[
 {k:'king',x:322,y:140,h:'The king',p:'In theory the king held all the land, under God. He kept some for himself and granted the rest as fiefs to great lords, who swore to fight for him and bring their own knights. In practice a strong lord could be as powerful as the king.'},
 {k:'lords',x:248,y:246,h:'Lords and their castles',p:'Dukes, counts and barons, and also bishops and abbots, held great estates. Each was a vassal of the king and a lord to vassals of his own. From their castles they ruled, judged and taxed the people on their lands.'},
 {k:'knights',x:172,y:360,h:'Knights',p:'A knight received a smaller fief, a manor or two, enough to pay for his horse, armour and weapons, and owed his lord about forty days of fighting a year. A trained warrior on horseback was the most powerful soldier of the age.'},
 {k:'serfs',x:200,y:480,h:'Serfs: tied to the land',p:'Most peasants were serfs. They could not leave the manor, or marry outside it, without the lord’s permission. They worked his fields two or three days a week as well as their own strips, paid him in grain and fees, and gave a tenth of their crops, the tithe, to the Church. In return the lord protected them, and in a raid they could shelter behind his walls.'},
 {k:'oath',x:950,y:578,h:'An oath before God',p:'In the ceremony of homage the vassal knelt and placed his hands between his lord’s hands, promising to be his man. Then, often with a hand on the Bible or on holy relics, he swore fealty: to be faithful. Breaking the oath was a sin as well as a crime.'}],1000,640);
$('#godBtn').addEventListener('click',e=>{
  const on=!pyr.classList.contains('god');clear4();
  pyr.classList.toggle('god',on);e.currentTarget.setAttribute('aria-pressed',on);
  note(cap4,on?{h:'Before God, everyone kneels',p:'As a serf could not live without his lord’s protection, no one could earn heaven by their own efforts. Every person, king or serf, was born with the original sin of Adam and Eve, and could be saved only by God’s love and grace, given through the Church: baptism, confession and the Mass. Even a king held his crown from God, and would answer to Him for how he used it.'}
   :{h:'Who owed what to whom',p:'Tap the numbered points, then press <b>Before God</b>.'});
});

/* ---------- slide 5: the Song of Roland ---------- */
const rider=(x,y,s,c,king)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,-14c0,-10 8,-14 22,-14s22,4 26,12l10,-10 6,4 -10,16c-2,8 -10,10 -22,10h-14c-10,0 -18,-8 -18,-18z" fill="#f2ece0"/><path d="M-16,-2v18M-6,0v18M10,0v18M18,-2v18" stroke="#f2ece0" stroke-width="4"/><path d="M-6,-28l2,-22h12l2,22z" fill="${c}"/><circle cx="2" cy="-56" r="7" fill="#e8c4a0"/>${king?'<path d="M-5,-62l1,-8 3,5 3,-6 3,6 3,-5 1,8z" fill="#c99419"/><path d="M-3,-52c2,8 8,8 10,0z" fill="#f4f4f4"/>':'<path d="M-5,-60a7,7 0 0 1 14,0z" fill="#9aa1aa"/>'}</g>`;
const rol=$('#roland');
$('svg',rol).innerHTML=`
<defs><pattern id="diaper" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#c99419"/><path d="M14 0L28 14 14 28 0 14Z" fill="#b8860f"/><circle cx="14" cy="14" r="2.6" fill="#ecc75d"/></pattern></defs>
<rect width="1000" height="620" fill="#f1e3c0"/>
<rect x="16" y="16" width="968" height="588" rx="6" fill="none" stroke="#2b4c9b" stroke-width="7"/><rect x="30" y="30" width="940" height="560" fill="none" stroke="#c0392b" stroke-width="3"/>
<rect x="44" y="44" width="912" height="532" fill="url(#diaper)"/>
<path d="M44,330C90,250 140,220 190,260S250,330 300,300 340,250 380,300L420,576H44Z" fill="#c98f6b"/><path d="M60,360c40,-30 80,-40 120,-20M70,420c60,-30 120,-30 170,-10M90,480c70,-20 140,-20 200,0" stroke="#a86f50" stroke-width="4" fill="none"/>
<path d="M560,576C600,460 640,380 700,360S800,330 860,300 930,300 956,290V576Z" fill="#8aa35a"/><path d="M600,500c80,-40 160,-80 260,-110" stroke="#c9b48a" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M44,520C200,490 400,500 560,520S860,510 956,500V576H44Z" fill="#6d8a3f"/>
<g><path d="M148,520V380" stroke="#5a3d28" stroke-width="10"/><path d="M148,300L196,380H100ZM148,340L206,430H90ZM148,390L214,480H82Z" fill="#2f5d3a"/></g>
<g data-k="charles"><rect class="halo" x="660" y="180" width="270" height="200" rx="20" fill="var(--gold)"/>
 <g class="turn">${rider(700,350,.9,'#2b4c9b')}${rider(760,330,.9,'#5b6e3a')}<path d="M823,306V196" stroke="#5a3d28" stroke-width="3"/><path d="M823,198h32l-8,12 8,12h-32z" fill="#c0392b"/>${rider(820,318,1.25,'#c0392b',1)}${rider(880,290,.85,'#2b4c9b')}</g></g>
<g data-k="angel"><rect class="halo" x="470" y="70" width="200" height="190" rx="20" fill="var(--gold)"/>
 <path d="M560,150C520,110 500,90 486,96 506,120 520,150 548,170Z" fill="#f6f2ea" stroke="#9aa9cf" stroke-width="2"/><path d="M580,150C620,110 640,90 654,96 634,120 620,150 592,170Z" fill="#f6f2ea" stroke="#9aa9cf" stroke-width="2"/>
 <circle cx="570" cy="128" r="17" fill="none" stroke="#fff3b0" stroke-width="5"/><circle cx="570" cy="130" r="11" fill="#f0d0b0"/>
 <path d="M556,146h28l10,90h-48z" fill="#f6f2ea" stroke="#9aa9cf" stroke-width="2"/><path d="M560,160L520,212" stroke="#f6f2ea" stroke-width="8" stroke-linecap="round"/><path d="M512,214l8,-10 8,6 -4,10z" fill="#fff"/></g>
<g data-k="roland"><rect class="halo" x="272" y="306" width="104" height="210" rx="18" fill="var(--gold)"/>
 <path d="M318,440L314,502M340,440L344,502" stroke="#8d939c" stroke-width="12" stroke-linecap="round"/>
 <path d="M306,380H354L364,448H298Z" fill="#c0392b"/><path d="M330,386V440M316,404H344" stroke="#e2b648" stroke-width="5"/>
 <path d="M310,388L294,430" stroke="#8d939c" stroke-width="10" stroke-linecap="round"/><path d="M294,428L300,500" stroke="#dfe3e8" stroke-width="5"/><path d="M286,432h18" stroke="#c99419" stroke-width="5" stroke-linecap="round"/>
 <circle cx="330" cy="362" r="13" fill="#e8c4a0"/><path d="M316,360Q330,330 344,360Z" fill="#9aa1aa"/><path d="M330,350v14" stroke="#7d848d" stroke-width="3"/>
 <path d="M350,388L362,370" stroke="#8d939c" stroke-width="10" stroke-linecap="round"/></g>
<g data-k="horn"><rect class="halo" x="334" y="296" width="96" height="86" rx="16" fill="var(--gold)"/>
 <path d="M340,366Q370,352 398,318L410,328Q382,362 344,374Z" fill="#f6eedb" stroke="#a8956a" stroke-width="2.5"/><path d="M362,356l6,8M380,342l7,7" stroke="#c99419" stroke-width="3"/>
 <path class="wave" d="M418,330Q432,312 418,294"/><path class="wave" d="M430,334Q450,310 430,286"/><path class="wave" d="M442,338Q468,308 442,278"/></g>`;
$('.ov',rol).innerHTML=`<button class="act" id="horn" aria-pressed="false" style="${xy(740,546,1000,620)}">Blow the horn</button>`
 +[['Roncevaux',150,560,''],['Charlemagne',820,392,'opt'],['Gabriel',570,264,'opt']].map(([t,x,y,c])=>`<span class="lbx lb ${c}" style="${xy(x,y,1000,620)}">${t}</span>`).join('');
const cap5=$('#cap5');
const clear5=tapPoints(rol,cap5,[
 {k:'roland',x:262,y:320,h:'Roland, the loyal vassal',p:'Charlemagne’s nephew commands the rearguard as the army leaves Spain. Betrayed by his stepfather Ganelon, he is trapped in the pass by a huge Saracen army. He fights on for his lord and for “sweet France”, and dies with his face towards the enemy.'},
 {k:'horn',x:432,y:268,h:'The horn: pride or loyalty?',p:'His friend Oliver begs him three times to blow his horn, the oliphant, and call the army back. Roland refuses: it would shame him and his family. When at last he blows it, so hard that his temples burst, it is too late.'},
 {k:'charles',x:900,y:206,h:'Charlemagne, the lord',p:'The great emperor hears the horn thirty leagues away and turns back, but finds only the dead. He avenges Roland, and Ganelon is tried and executed for betraying his lord.'},
 {k:'angel',x:488,y:84,h:'Faith: a glove given to God',p:'Dying under a pine tree, Roland confesses his sins and holds out his right glove to God, as a vassal hands his glove to his lord. The angel Gabriel takes it, and angels carry his soul to paradise. Loyalty to his lord and to God become one.'}],1000,620);
let hornT=0;
$('#horn').addEventListener('click',e=>{
  clear5();rol.classList.remove('blown');void rol.offsetWidth;rol.classList.add('blown');
  e.currentTarget.setAttribute('aria-pressed','true');
  note(cap5,{h:'The horn sounds',p:'Roland blows so hard that blood runs from his mouth. Far off, Charlemagne hears it and knows his men are fighting. Ganelon tells him it is nothing, but the emperor turns his army back, too late.'});
  clearTimeout(hornT);hornT=setTimeout(()=>$('#horn').setAttribute('aria-pressed','false'),5000);
});
Story.onLeave(()=>{rol.classList.remove('blown');$('#horn').setAttribute('aria-pressed','false')});
$('.lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  $$('.lang button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.verse blockquote').forEach(q=>q.hidden=q.dataset.l!==b.dataset.l)});

/* ---------- slide 6: the cathedral ---------- */
const glass=(x,y,w,h)=>{let s='',k=0;for(let j=y;j<y+h;j+=9)for(let i=x;i<x+w;i+=9)s+=`<rect x="${i}" y="${j}" width="8" height="8" fill="${['#2b4c9b','#c0392b','#2b4c9b','#e2b648','#3d6fb6','#7a2a6e'][(k++*7+j)%6]}"/>`;return s};
const lancet=(x,y,w,h)=>`M${x},${y+h}V${y+w*.9}Q${x},${y} ${x+w/2},${y-w*.3}Q${x+w},${y} ${x+w},${y+w*.9}V${y+h}Z`;
const HALF=`
<g data-k="reason"><rect class="halo" x="196" y="200" width="214" height="400" rx="18" fill="var(--gold)"/>
 <path d="M214,590V312H284V590Z" fill="#cdbf9f"/><path d="M206,312L249,224 292,312Z" fill="#cdbf9f"/><path d="M249,224V206" stroke="#cdbf9f" stroke-width="4"/><path d="M214,470h70M214,400h70" stroke="#b5a582" stroke-width="3"/>
 <path d="M276,312L404,226V262Q284,262 284,372Z" fill="#d8cbab"/><path d="M276,312L404,226" stroke="#b5a582" stroke-width="3"/></g>
<g class="faith" data-k="faith"><path d="M284,590V420H300V590Z" fill="#d8cbb0"/><path d="M276,424L404,330V348L292,430Z" fill="#59616f"/><path d="M300,420Q300,384 352,378Q404,384 404,420V430Q404,398 352,392Q300,398 300,430Z" fill="#cbbd9c"/></g>`;
const cath=$('#cath');
$('svg',cath).innerHTML=`
<defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8d7ee"/><stop offset="1" stop-color="#f4ead2"/></linearGradient><clipPath id="win"><path d="${lancet(452,250,36,150)}"/><path d="${lancet(512,250,36,150)}"/><circle cx="500" cy="222" r="16"/></clipPath></defs>
<rect width="1000" height="640" fill="url(#skyC)"/>
<g data-k="found"><rect class="halo" x="190" y="584" width="620" height="52" rx="14" fill="var(--gold)"/><rect y="590" width="1000" height="50" fill="#8a6f50"/><path d="M200,596H800V630H200Z" fill="#a98d68"/><path d="M200,613H800M260,596V630M340,596V613M420,613V630M500,596V613M580,613V630M660,596V613M740,613V630" stroke="#7a6146" stroke-width="2"/></g>
<rect y="586" width="1000" height="6" fill="#6f8a45"/>
<g class="faith" data-k="faith"><rect class="halo" x="386" y="30" width="228" height="560" rx="18" fill="var(--gold)"/>
 <path d="M396,204L500,36L604,204Z" fill="#59616f"/><path d="M420,200L500,72L580,200M430,180H570M450,150H550M500,72V200" stroke="#3c424d" stroke-width="3" fill="none"/>
 <rect x="420" y="200" width="160" height="390" fill="#e9dfc8"/>
 <path d="M440,590V520Q440,468 500,452Q560,468 560,520V590Z" fill="#4a3d33"/><path d="M432,446H568M432,424H568" stroke="#cbbd9c" stroke-width="4"/>${[446,474,502,530].map(x=>`<path d="M${x},446V432a12,12 0 0 1 24,0V446" fill="#b9ab8c"/>`).join('')}
 <path d="M404,590V200H420V590ZM580,590V200H596V590Z" fill="#cbbd9c"/><path d="M404,200Q404,140 500,104Q596,140 596,200H580Q580,152 500,120Q420,152 420,200Z" fill="#cbbd9c"/></g>
<g class="faith glassk" data-k="glass"><rect class="halo" x="440" y="196" width="120" height="214" rx="14" fill="var(--gold)"/><path d="${lancet(452,250,36,150)}" fill="none" stroke="#7a6a50" stroke-width="5"/><path d="${lancet(512,250,36,150)}" fill="none" stroke="#7a6a50" stroke-width="5"/><circle cx="500" cy="222" r="16" fill="none" stroke="#7a6a50" stroke-width="5"/><g clip-path="url(#win)" class="glass">${glass(440,200,120,206)}</g></g>
${HALF}<g transform="translate(1000,0) scale(-1,1)">${HALF}</g>
<g data-k="school"><rect class="halo" x="428" y="540" width="146" height="52" rx="12" fill="var(--gold)"/>
 <path d="M452,590l6,-26h16l6,26z" fill="#6a4a32"/><path d="M450,566l26,-8 4,6 -26,8z" fill="#8a6a4a"/>${person(440,590,1.1,'#2b2b2b')}${person(504,590,.9,'#5b4a3a')}${person(526,590,.9,'#2b4c9b')}${person(548,590,.9,'#7a3a2a')}</g>`;
$('.ov',cath).innerHTML=`<button class="act" id="alone" aria-pressed="false" style="${xy(850,70,1000,640)}">Reason alone</button>`
 +[['Faith',500,170,'f'],['Reason',212,164,'r'],['Reason',788,164,'r']].map(([t,x,y,c])=>`<span class="tag ${c} lb" style="${xy(x,y,1000,640)};font-size:14px">${t}</span>`).join('');
const cap6=$('#cap6');
const clear6=tapPoints(cath,cap6,[
 {k:'faith',x:604,y:120,h:'Faith: the building itself',p:'The nave and its high vault stand for what scholars took as revealed truth: the Bible and the teaching of the Church. This was the building everything else existed to serve.'},
 {k:'reason',x:330,y:232,h:'Reason: the flying buttress',p:'Logic, much of it learned from Aristotle, was the support pressing in from outside. It proved, explained and defended the faith against objections, but it was not meant to stand on its own. Press <b>Reason alone</b> to see why.'},
 {k:'glass',x:500,y:330,h:'Clarity: light through the glass',p:'Because the buttresses took the weight, Gothic walls could be thin and filled with glass that flooded the church with coloured light. Scholars hoped reason would do the same for the faith: let in light, so it was clearer and better understood.'},
 {k:'found',x:868,y:578,h:'Authorities: the foundations',p:'Every argument rested on authorities: the Bible, early Church Fathers such as Augustine, and the great writers of the past. Around 1150 Peter Lombard gathered their sayings into four books of <i>Sentences</i>, the standard textbook for students of theology for three hundred years.'},
 {k:'school',x:590,y:540,h:'Masters and students',p:'Cathedral schools at Chartres, Laon and Notre-Dame in Paris drew students from all over Europe. In Paris the masters and students formed a guild, a <i>universitas</i>, which received its rules in 1215. Lessons were in Latin: a master read a text aloud and explained it, and students argued set questions.'}],1000,640);
$('#alone').addEventListener('click',e=>{
  const on=!cath.classList.contains('alone');clear6();
  cath.classList.toggle('alone',on);e.currentTarget.setAttribute('aria-pressed',on);
  note(cap6,on?{h:'Reason alone',p:'Take away revelation and the buttresses lean on nothing: they hold nothing up and lead nowhere. That is how scholastic thinkers saw reason working by itself: at best inadequate, at worst outright wrong.'}
   :{h:'A building of faith, held up by reason',p:'Tap the numbered points, then press <b>Reason alone</b>.'});
});

/* ---------- slide 7: the Black Death ---------- */
const STOPS7=[
 {y:1347.99,lab:'1347',al:'1347',h:'Ships from the East',p:'In 1346 plague broke out in a Mongol army besieging Caffa, a Genoese trading port on the Black Sea; one Italian writer claimed they hurled infected corpses over the walls. Genoese galleys carried the disease to Constantinople by the spring of 1347, to Messina in Sicily in October, and on to Marseille and Genoa by the end of the year.'},
 {y:1348.5,lab:'1348<small>June</small>',al:'June 1348',h:'Through the south',p:'By the summer of 1348 the plague had swept through Italy, southern France and Spain; Florence may have lost half its people. In June a ship brought it to Melcombe in southern England, and it reached Paris.'},
 {y:1348.99,lab:'1348<small>Dec</small>',al:'December 1348',h:'Into the north, and a search for someone to blame',p:'It crossed France and the Alps and reached London and Ireland. People accused Jews of poisoning the wells. The Pope condemned the accusation, but mobs murdered whole Jewish communities, from southern France and Switzerland in 1348 to Strasbourg, Mainz and Cologne in 1349.'},
 {y:1349.99,lab:'1349',al:'1349',h:'Germany and Norway',p:'In 1349 it swept through Germany, Austria and the Low Countries, and a ship from England carried it to Bergen in Norway. Bands of flagellants marched from town to town whipping themselves, believing the plague was God’s punishment for sin.'},
 {y:1350.99,lab:'1350',al:'1350',h:'The Baltic',p:'In 1350 the plague reached the Baltic: the trading towns of Lübeck and Hamburg, then Sweden. In many villages too few were left alive to bury the dead.'},
 {y:1353.5,lab:'1353',al:'1353',h:'The toll',p:'It reached Pskov and Novgorod in 1352 and Moscow in 1353. In six years between a third and half of all Europeans had died, perhaps 25 million people or more. The plague came back again and again for three centuries.'}];
/* each step: the title above the picture, and why it mattered */
[['1347: the plague arrives by ship from the Black Sea','The trade routes that had made the Italian ports rich now carried the disease to every harbour.'],['By June 1348: Italy, southern France and Spain','Nobody knew the cause, so nobody knew how to stop it. From the ports it moved inland along the roads and rivers.'],['By December 1348: northern France, London and Ireland','Fear looked for someone to blame. The plague set neighbour against neighbour as well as killing them.'],['1349: Germany, the Low Countries and Norway','The medieval view of the world offered one explanation: sin. So the answer people reached for was penance.'],['1350: the Baltic towns and Sweden','With so many dead, fields went untended and villages stood empty. The work was still there, but the hands were not.'],['1352 to 1353: Russia, and the end of the first wave','The survivors were few, and so their work was worth more. The next slide shows what they did with that.']]
 .forEach(([ft,why],i)=>Object.assign(STOPS7[i],{ft,why}));
const fig7=$('#map7'),svg7=buildMap(fig7),ov7=$('.ov',fig7);
svg7.insertAdjacentHTML('beforeend',`<g clip-path="url(#landClip)">${D.plague.fronts.map(d=>`<path class="front off" d="${d}"/>`).join('')}</g><use href="#landPath" class="coast"/>`
 +`<g class="shipg">${D.plague.ships.map(d=>`<path class="ship" pathLength="1" marker-end="url(#arrS)" d="${d}"/>`).join('')}</g>`);
const PC=D.plague.cities;
ov7.innerHTML=labels([['lblAtl','Atlantic Ocean','sea la opt'],['lblNorth','North Sea','sea opt'],['lblBaltic','Baltic Sea','sea opt'],['lblMed','Mediterranean Sea','sea'],['lblBlack','Black Sea','sea opt']])
 +[['constantinople','Constantinople','May 1347','b'],['messina','Messina','Oct 1347','l'],['marseille','Marseille','Nov 1347','b'],
   ['venice','Venice','Jan 1348','t'],['florence','Florence','Apr 1348','b'],['melcombe','Melcombe','Jun 1348','t'],['paris','Paris','1348','r'],
   ['london','London','Oct 1348','r'],['vienna','Vienna','1349','r'],['bergen','Bergen','Aug 1349','r'],['lubeck','Lübeck','1350','r'],['novgorod','Novgorod','1352','l'],['moscow','Moscow','1353','l']]
   .map(([k,n,txt,a])=>mk(k,n,{y:PC[k][0],txt,a})).join('')
 +mk('caffa','Caffa',{a:'l',cls:'cap',txt:'1346'});
const fronts=$$('.front',svg7);
yearTrack($('#track7'),$('#play7'),STOPS7,i=>{
  const s=STOPS7[i],Y=s.y,P=i?STOPS7[i-1].y:1346;
  fronts.forEach((f,j)=>{f.classList.toggle('off',j>i);f.classList.toggle('edge',j===i)});
  svg7.classList.toggle('ships',i===0);
  showMarks(ov7,Y,P);
  note($('#cap7'),{yr:s.al,...s});
},{pace:2400});

/* ---------- slide 8: the village after the plague ---------- */
const STRIPS=24,SW=940/STRIPS;
const PEOPLE=[];for(let r=0;r<3;r++)for(let i=0;i<12;i++)PEOPLE.push([f1(64+i*78+((r*29)%40)),[372,462,556][r],(i*7+3+r)%12<5]);
const WEEDS=new Set([...Array(STRIPS).keys()].filter(j=>(j*5+2)%STRIPS<8));
const manor=$('#manor');
$('svg',manor).innerHTML=`
<defs><linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8d7ee"/><stop offset="1" stop-color="#f4ead2"/></linearGradient></defs>
<rect width="1000" height="600" fill="url(#skyM)"/>
<path d="M0,200C150,178 300,196 480,184S800,170 1000,190V300H0Z" fill="#a9bd84"/>
<g data-k="lord"><path d="M40,246V108H82V246Z" fill="#cfc2a4"/><path d="M36,112h50v-12h-8v6h-8v-6h-10v6h-8v-6h-16z" fill="#cfc2a4"/><path d="M80,246V160H210V246Z" fill="#ddd1b4"/><path d="M74,164L145,118 216,164Z" fill="#8a5a3a"/><path d="M134,246v-26a11,11 0 0 1 22,0v26z" fill="#5b4532"/><path d="M100,200h14v16h-14zM176,200h14v16h-14zM54,150h12v18h-12z" fill="#5b4532"/></g>
<path d="M210,262C360,252 600,256 790,262" stroke="#c9b48a" stroke-width="14" fill="none" stroke-linecap="round"/>
${[[262,214],[358,220],[454,212],[560,218],[660,214]].map(([x,y])=>`<path d="M${x},${y+30}V${y}H${x+56}V${y+30}Z" fill="#e0cba0"/><path d="M${x-6},${y+2}L${x+28},${y-20} ${x+62},${y+2}Z" fill="#c9a35a"/><path d="M${x+22},${y+30}v-14h12v14z" fill="#5b4532"/>`).join('')}
<g data-k="church"><path d="M832,246V158H950V246Z" fill="#e4d8bc"/><path d="M826,162L891,124 956,162Z" fill="#8a5a3a"/><path d="M800,246V110H836V246Z" fill="#d8cbae"/><path d="M796,112L818,52 840,112Z" fill="#6f5a48"/><path d="M818,52V34M810,42h16" stroke="#b5850f" stroke-width="3"/><path d="M812,150v-16a6,6 0 0 1 12,0v16zM870,206v-18a7,7 0 0 1 14,0v18zM910,206v-18a7,7 0 0 1 14,0v18z" fill="#5b4532"/></g>
<path d="M786,252H992V300H786Z" fill="#9cb06a"/><path d="M786,252H992M786,252V300M992,252V300" stroke="#a89878" stroke-width="5"/>
<g>${[...Array(15).keys()].map(i=>{const x=806+(i%5)*40,y=266+Math.floor(i/5)*12;return `<path class="grave" d="M${x},${y+10}V${y-6}M${x-5},${y-1}H${x+5}" stroke="#5b4a3a" stroke-width="3"/>`}).join('')}</g>
<g data-k="fields">${[...Array(STRIPS).keys()].map(j=>`<path class="strip" data-j="${j}" d="M${f1(30+j*SW)},304H${f1(30+(j+1)*SW)}L${f1(30+(j+1)*SW+((j-11.5)*3))},592H${f1(30+j*SW+((j-12.5)*3))}Z" fill="${['#c7c06a','#a9b35e','#d2b96d','#b8b661'][j%4]}" stroke="#8f8a4a" stroke-width="1.5"/>`).join('')}</g>
<g>${PEOPLE.map(([x,y],i)=>`<g class="pp" data-i="${i}">${person(x,y,1.15,['#7a4b2a','#5b6e3a','#3b5998','#8e3b2a','#6b4d8a'][i%5])}<path d="M${x+8},${y-18}l14,22" stroke="#5a4630" stroke-width="2.5"/></g>`).join('')}</g>
<g data-k="terms"><rect x="326" y="14" width="348" height="148" rx="12" fill="#f8f0dc" stroke="#b49a6a" stroke-width="2.5"/>
 <path d="M340,72H660M340,114H660" stroke="#e2d5b4" stroke-width="2"/>
 <g>${[0,1].map(i=>`<circle class="coin" cx="${590+i*22}" cy="48" r="10" fill="#e0b13a" stroke="#9b7414" stroke-width="2"/>`).join('')}<circle class="coin extra" cx="634" cy="48" r="10" fill="#e0b13a" stroke="#9b7414" stroke-width="2"/></g>
 <path class="rentbag" d="M604,108c-14,0 -18,-12 -10,-22l-4,-6h28l-4,6c8,10 4,22 -10,22z" fill="#b9935a" stroke="#7a5a30" stroke-width="2"/>
 <g class="chain"><rect x="586" y="128" width="26" height="16" rx="8" fill="none" stroke="#5b5f66" stroke-width="4"/><rect x="604" y="128" width="26" height="16" rx="8" fill="none" stroke="#5b5f66" stroke-width="4"/></g>
 <g class="chainx"><rect x="578" y="128" width="26" height="16" rx="8" fill="none" stroke="#5b5f66" stroke-width="4" transform="rotate(-20 591 136)"/><rect x="616" y="126" width="26" height="16" rx="8" fill="none" stroke="#5b5f66" stroke-width="4" stroke-dasharray="60 12" transform="rotate(25 629 134)"/></g></g>`;
$('.ov',manor).innerHTML=[['A day’s wage',48],['Rent for a holding',92],['Free to leave?',136]].map(([t,y])=>`<span class="lbx lb la terms" style="${xy(344,y,1000,600)}">${t}</span>`).join('')
 +`<button class="act" id="plague" aria-pressed="false" style="${xy(500,290,1000,600)}">The plague comes</button>`;
const cap8=$('#cap8'),asks=$$('.ask');
const ASK={wage:{h:'Higher wages',p:'Survivors who worked for pay could ask for far more, and often got it: wages for farm work rose steeply. Lords who would not pay lost their workers to neighbours who would.'},
 rent:{h:'Lower rents',p:'With empty holdings all around, tenants could bargain. Lords cut rents and fees, and many rented out their own fields to peasants rather than farm them with labour they could no longer find.'},
 free:{h:'Freedom',p:'Serfs who were refused could simply leave for another manor, or a town, that would take them with no questions asked. Lords began to accept money rents instead of forced labour. In 1381 English peasants rose in the Peasants’ Revolt, demanding an end to serfdom.'}};
function setPlague(on){
  manor.classList.toggle('after',on);manor.classList.remove('wage','rent','free');
  $('#plague').setAttribute('aria-pressed',on);$('#plague').textContent=on?'Before the plague':'The plague comes';
  $$('.pp',manor).forEach((g,i)=>g.classList.toggle('gone',on&&PEOPLE[i][2]));
  $$('.grave',manor).forEach(g=>g.classList.toggle('on',on));
  $$('.strip',manor).forEach(s=>s.classList.toggle('weed',on&&WEEDS.has(+s.dataset.j)));
  asks.forEach(a=>{a.disabled=!on;a.setAttribute('aria-pressed','false')});
  $('#tally').textContent=on?'21 of the 36 are left: 15 have died, between a third and a half.':'36 people work this lord’s land.';
  note(cap8,on?{h:'1349: after the plague',p:'15 of these 36 people have died. Whole families are gone, cottages stand empty and strips of field go to weeds. The lord still needs his land ploughed and harvested, but there are far fewer hands, and every lord around is looking for workers too. Choose what the survivors ask for, under the story.'}
   :{h:'A village before the plague',p:'Press <b>The plague comes</b>, then see what the survivors could ask for.'});
}
$('#plague').addEventListener('click',()=>setPlague(!manor.classList.contains('after')));
asks.forEach(a=>a.addEventListener('click',()=>{
  const k=a.dataset.a,on=a.getAttribute('aria-pressed')!=='true';
  a.setAttribute('aria-pressed',on);manor.classList.toggle(k,on);
  if(on)note(cap8,ASK[k]);
  if(asks.every(x=>x.getAttribute('aria-pressed')==='true'))note(cap8,{h:'Serfdom loosens',p:'Higher wages, lower rents and the freedom to move: lords competing for scarce workers had to give way. By 1500 serfdom had almost vanished from England and much of western Europe.'});
}));

/* ---------- slide 9: recall ---------- */
const QA=[
 ['Who held western Europe together after Rome fell in 476?','The Church: bishops in the old cities, the Pope in Rome, and the monasteries.'],
 ['What is theocentrism?','A view of the world with God at the centre of everything.'],
 ['In the medieval cosmos, what divided the imperfect world from the perfect one?','The sphere of the Moon: change and decay below it, perfection above.'],
 ['Who raided Europe in the 800s and 900s?','Vikings from Scandinavia, Magyars from the Hungarian plain, and rival local warlords.'],
 ['What did a lord give his vassal, and what did he get back?','Land (a fief) and protection, in return for loyalty and military service.'],
 ['What was a serf?','A peasant tied to the lord’s land, who worked it and could not leave without permission, in return for protection.'],
 ['Which two ideals does the Song of Roland celebrate?','Devotion to the Christian faith and loyalty to one’s lord.'],
 ['What was scholasticism?','Using logic to defend and explain what faith already held true; reason was never meant to stand alone.'],
 ['When did the Black Death reach Europe, and how many died?','In 1347; between a third and half of Europe’s people.'],
 ['Why did serfdom weaken after the plague?','Workers were scarce, so survivors could demand higher wages, lower rents and freedom.']];

Story.start({slug:'the-middle-ages',names:['After Rome','Cosmos','Raiders','Feudalism','Words','Reason','Plague','Wages','Recall'],recall:QA});
}
