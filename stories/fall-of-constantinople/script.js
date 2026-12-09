/* Fall of Constantinople: the pictures on each slide and what tapping them does.
   Helpers ($, smooth, place, ...) and the slide navigation come from ../../assets/deck.js. */
{
const {$,$$,RM,f1,smooth,pct,place,note}=Story;
const SWORDS='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l11 11M17 3L6 14" stroke="#1c1726" stroke-width="4" stroke-linecap="round"/><path d="M3 3l11 11M17 3L6 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4 1-1-4M8 16l-4 1 1-4" stroke="#fff" stroke-width="2" fill="none"/></svg>';

/* ---------- shared map ---------- */
$('#landPath').setAttribute('d',D.land);
const RI=Object.fromEntries(D.R.map(r=>[r.id,r]));
function buildMap(fig,vb){
  fig.style.aspectRatio=vb[2]+'/'+vb[3];
  const svg=$('svg',fig);svg.setAttribute('viewBox',vb.join(' '));
  svg.innerHTML=`<rect x="${vb[0]-20}" y="${vb[1]-20}" width="${vb[2]+40}" height="${vb[3]+40}" fill="url(#seaG)"/><use href="#landPath" class="land"/><g clip-path="url(#landClip)">${D.R.map(r=>`<path class="rg" data-id="${r.id}" d="${r.d}"/>`).join('')}</g><use href="#landPath" class="coast"/>`;
  return svg;
}
function paint(svg,Y){for(const p of $$('.rg',svg)){const r=RI[p.dataset.id],o=r.o<=Y,b=!o&&r.b&&Y>=r.b[0]&&Y<r.b[1];p.setAttribute('class','rg'+(o?' o':b?' b':''))}}
const labels=(list,vb)=>list.map(([k,t,c])=>{const [x,y]=pct(vb,D.C[k]);return `<span class="lb ${c}" style="left:${x}%;top:${y}%">${t}</span>`}).join('');

/* ---------- slide 1: Anatolia slips away ---------- */
const STOPS=[
 {y:1300,lab:'1300',h:'A small Turkish state',ft:'About 1300: the Ottomans, one small state on the Byzantine border',p:'Osman founds a small state at Söğüt, on the edge of Byzantine Bithynia. His followers take his name: Osmanlı, the Ottomans.',why:'Byzantium had been weak for a century, since crusaders sacked Constantinople in 1204. It could no longer defend its eastern border.'},
 {y:1337,lab:'1326–37',h:'Asia Minor is lost',ft:'1326 to 1337: Byzantium loses Anatolia',p:'After a long siege Bursa surrendered to Osman’s son Orhan in 1326 and became the first Ottoman capital. Nicaea fell in 1331 and Nicomedia in 1337.',why:'Anatolia had given the empire its soldiers and its grain. Without it, Constantinople could only hold on.'},
 {y:1389,lab:'1354–89',h:'Into Europe',ft:'1354 to 1389: the Ottomans cross into Europe',p:'In 1354 an earthquake wrecked the walls of Gallipoli and the Ottomans moved in: their first foothold in Europe. Adrianople fell in the 1360s and, renamed Edirne, became their capital. In 1389 they defeated the Serbs at Kosovo.',why:'Constantinople was now surrounded on the land side. Help could reach it only by sea.'},
 {y:1450,lab:'1450',h:'One city left',ft:'About 1450: one city in an Ottoman sea',p:'Thessalonica fell in 1430. By 1450 Byzantium was little more than Constantinople and the Morea in southern Greece.',why:'Greek scholars were already leaving for Italy with their books. The final blow came three years later.'}];
const CITY=[['sogut','Söğüt',1300,'r'],['bursa','Bursa',1326,'l'],['nicaea','Nicaea',1331,'b'],['nicomedia','Nicomedia',1337,'r'],['gallipoli','Gallipoli',1354,'l'],['edirne','Adrianople',1369,'l'],['kosovo','Kosovo',1389,'r'],['thessalonica','Thessalonica',1430,'b']];
const fig1=$('#map1'),svg1=buildMap(fig1,D.v1),ov1=$('.ov',fig1);
ov1.innerHTML=labels([['lblBlack','Black Sea','sea'],['lblAegean','Aegean Sea','sea opt'],['lblMed','Mediterranean Sea','sea opt'],['lblAnat','Anatolia','reg'],['lblBalk','Balkans','reg']],D.v1)
 +CITY.map(([k,n,y,a])=>`<span class="mk o a-${a}${k==='kosovo'?' war':''}${k==='nicaea'?' low':''}" data-k="${k}" data-y="${y}"><i>${k==='kosovo'?SWORDS:''}</i><em>${n} <b>${y}</b></em></span>`).join('')
 +'<span class="mk b a-b" data-k="mistra"><i></i><em>Mistra (Morea)</em></span><span class="mk cap a-t" data-k="constantinople"><i></i><em>Constantinople</em></span>';
for(const m of $$('.mk',ov1))place(m,D.v1,D.C[m.dataset.k]);
const track=$('#track');
track.innerHTML=STOPS.map((s,i)=>`<button data-i="${i}" aria-pressed="false" aria-label="${s.lab}: ${s.h}">${s.lab}</button>`).join('');
let si=0,timer=null;
function setStop(i){
  si=i;const s=STOPS[i],prev=i?STOPS[i-1].y:0;paint(svg1,s.y);
  for(const m of $$('.mk',ov1)){const k=m.dataset.k,y=+m.dataset.y;
    if(k==='constantinople')continue;
    if(k==='mistra'){m.hidden=s.y<1450;continue}
    m.hidden=y>s.y;m.classList.toggle('new',y>prev&&y<=s.y)}
  $$('button',track).forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('past',j<i)});
  note($('#cap1'),{yr:s.y===1450?'c. 1450':s.lab,...s});
}
const playBtn=$('#play');
function stopPlay(){clearInterval(timer);timer=null;playBtn.setAttribute('aria-pressed','false');playBtn.setAttribute('aria-label','Play the years')}
playBtn.addEventListener('click',()=>{
  if(timer){stopPlay();return}
  if(si===STOPS.length-1)setStop(0);
  playBtn.setAttribute('aria-pressed','true');playBtn.setAttribute('aria-label','Pause');
  timer=setInterval(()=>{if(si>=STOPS.length-1){stopPlay();return}setStop(si+1)},RM?2600:1900);
});
track.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stopPlay();setStop(+b.dataset.i)});
setStop(0);

/* ---------- slide 2: the siege ---------- */
const EU=[[705,0],[720,90],[735,180],[760,250],[745,285],[690,255],[610,220],[520,185],[430,150],[360,124],[320,110],[305,122],[335,150],[400,178],[480,212],[560,245],[640,276],[720,304],[790,318],[800,345],[760,390],[660,430],[540,470],[420,500],[300,525],[200,545],[100,560],[0,575]];
const AS=[[840,0],[830,100],[845,200],[870,300],[905,380],[960,460],[1000,500]];
const W0=[372,166],W1=[274,532],wp=t=>[W0[0]+(W1[0]-W0[0])*t,W0[1]+(W1[1]-W0[1])*t];
let towers='';for(let t=.04;t<.99;t+=.055){const [x,y]=wp(t);towers+=`<rect x="${f1(x-6)}" y="${f1(y-6)}" width="12" height="12"/>`}
const moat=wp(.1),moatEnd=wp(1);
const TENTS=[[70,320],[112,300],[150,330],[92,372],[132,404],[80,436],[140,462],[100,500],[58,470],[160,292],[205,325],[56,388],[150,520],[230,505]];
const plan=$('#plan');
$('svg',plan).innerHTML=`
<defs><path id="euP" d="M0,0L705,0${smooth(EU)}Z"/><clipPath id="euClip"><use href="#euP"/></clipPath></defs>
<rect width="1000" height="680" fill="url(#seaG)"/>
<path d="M840,0${smooth(AS)}L1000,0Z" class="land" style="stroke:var(--coast);stroke-width:2"/>
<use href="#euP" class="land" style="stroke:var(--coast);stroke-width:2"/>
<path id="cityFill" clip-path="url(#euClip)" d="M372,150L420,166L500,196L580,228L660,258L748,292L840,300L840,500L266,570L274,532Z"/>
<g fill="none" stroke="var(--wall)" stroke-width="3"><path d="M640,224L700,186L752,238L746,282L690,254Z"/><circle cx="700" cy="202" r="6" fill="var(--wall)"/></g>
<g data-k="walls"><path class="halo" d="M${W0}L${W1}" stroke="var(--gold)" stroke-width="26" stroke-linecap="round"/><path d="M${moat}L${moatEnd}" transform="translate(-15,-4)" stroke="var(--sea2)" stroke-width="5"/><path d="M${W0}L${W1}" stroke="var(--wall)" stroke-width="9"/><g fill="var(--wall)">${towers}</g></g>
<path class="fx" d="M305,358L322,350L331,365L321,384L307,389L300,372Z" fill="#2a1d14"/>
<g><rect x="380" y="184" width="22" height="14" fill="var(--wall)"/></g>
<g><rect class="fx" x="677" y="314" width="5" height="36" fill="var(--wall)"/><rect class="fx" x="718" y="314" width="5" height="36" fill="var(--wall)"/><rect x="684" y="336" width="32" height="14" rx="2" fill="var(--wall)"/><path d="M688,336a12,12 0 0 1 24,0Z" fill="var(--wall)"/><path d="M700,325V298" stroke="var(--ink)" stroke-width="2"/><path class="flag" d="M700,298h18l-5,6 5,6h-18Z"/></g>
<g class="tent">${TENTS.map(([x,y])=>`<path d="M${x-10},${y+8}L${x},${y-9}L${x+10},${y+8}Z"/>`).join('')}</g>
<g><path d="M172,392L190,362L208,392Z" fill="var(--ott)"/><path d="M190,362V350" stroke="var(--gold)" stroke-width="3"/></g>
<g data-k="gun"><circle class="halo" cx="248" cy="444" r="34" fill="var(--gold)"/><rect x="224" y="448" width="40" height="10" rx="3" fill="#5a3a24"/><path d="M218,436h46l8,-4v20l-8,-4h-46Z" fill="#7d6a4a"/><circle cx="292" cy="440" r="7" fill="#fff" opacity=".5"/></g>
<g data-k="chain"><path class="halo" d="M746,284L740,308" stroke="var(--gold)" stroke-width="20" stroke-linecap="round"/><path d="M746,284L740,308" stroke="var(--gold)" stroke-width="5" stroke-dasharray="3 4"/></g>
<g data-k="ships"><path class="halo" d="M728,112C690,98 640,108 612,140S575,190 570,205" fill="none" stroke="var(--gold)" stroke-width="22" stroke-linecap="round"/><path d="M728,112C690,98 640,108 612,140S575,190 570,205" fill="none" stroke="#5a3a24" stroke-width="3" stroke-dasharray="8 6"/><use href="#gal" x="672" y="92" width="30" height="16"/><use href="#gal" x="620" y="112" width="30" height="16"/><use href="#gal" x="580" y="152" width="30" height="16"/></g>
<g><use href="#gal" x="760" y="130" width="34" height="18"/><use href="#gal" x="782" y="172" width="34" height="18"/><use href="#gal" x="766" y="214" width="34" height="18"/></g>
<g data-k="fort"><circle class="halo" cx="708" cy="26" r="30" fill="var(--gold)"/><path d="M700,12L716,40L700,24Z" stroke="var(--wall)" stroke-width="5" fill="none"/><g fill="var(--wall)"><circle cx="700" cy="12" r="7"/><circle cx="716" cy="40" r="8"/><circle cx="700" cy="30" r="6"/></g></g>
<g class="fx" fill="var(--ott)"><path d="M215,378L452,384" stroke="var(--ott)" stroke-width="9"/><path d="M450,370L478,385L450,399Z"/></g>`;
const HS=[
 {k:'walls',x:346,y:262,h:'The land walls',p:'Built in the 400s under Emperor Theodosius II: a moat and two lines of walls with nearly 200 towers. For a thousand years no army had broken through them from the land side.'},
 {k:'gun',x:200,y:484,h:'Orban’s great cannon',p:'Mehmed hired Orban, a Hungarian gun-founder, to cast huge bronze cannons. Their stone balls, hundreds of kilos each, smashed the walls by day; the defenders patched the gaps by night.'},
 {k:'chain',x:784,y:290,h:'The chain',p:'A great iron chain, floated on logs across the mouth of the Golden Horn, kept the Ottoman fleet out of the harbour and away from the weaker sea walls.'},
 {k:'ships',x:640,y:70,h:'Ships over the hill',p:'On 22 April Mehmed had about 70 ships hauled on greased logs over the hill behind Galata and launched into the Golden Horn, behind the chain.'},
 {k:'fort',x:756,y:40,h:'Rumeli Hisarı',p:'Built by Mehmed in 1452 at the narrowest point of the Bosphorus, so that no help could reach the city from the Black Sea. The Turks called it Boğazkesen, the “throat-cutter”.'}];
const FALL={h:'29 May 1453: the city falls',p:'Before dawn, after 53 days of siege, the Ottomans storm the walls near the Gate of St Romanus. Constantine XI dies fighting. Mehmed rides in and turns Hagia Sophia into a mosque. Constantinople, later called Istanbul, becomes the Ottoman capital, and the Byzantine Empire is over.',why:'The last remnant of the Roman Empire was gone. Greek scholars carried their books west to Italy, and Europeans began to look for a sea route to the East that did not pass through Ottoman lands.'};
const PV=[0,0,1000,680];
$('.ov',plan).innerHTML=[[24,214,'Ottoman camp','reg la'],[560,448,'Constantinople','reg'],[505,205,'Golden Horn','sea'],[570,610,'Sea of Marmara','sea'],[776,96,'Bosphorus','sea opt'],[700,166,'Galata','reg opt'],[935,240,'Asia','reg opt'],[702,372,'Hagia Sophia','reg opt']]
 .map(([x,y,t,c],i)=>`<span class="lb ${c}"${i===1?' id="cityLbl"':''} style="left:${x/10}%;top:${y/6.8}%">${t}</span>`).join('')
 +HS.map((h,i)=>`<button class="hs" data-i="${i}" aria-pressed="false" aria-label="${i+1}: ${h.h}" style="left:${h.x/10}%;top:${h.y/6.8}%"><span>${i+1}</span></button>`).join('')
 +`<button class="assault" id="assault" style="left:${317/10}%;top:${371/6.8}%">29 May 1453</button>`;
const cap2=$('#cap2');
const showNote=note;
plan.addEventListener('click',e=>{
  const b=e.target.closest('.hs');if(!b)return;const h=HS[+b.dataset.i];
  $$('.hs',plan).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');
  plan.classList.add('focus');$$('[data-k]',plan).forEach(g=>g.classList.toggle('hi',g.dataset.k===h.k));
  showNote(cap2,h);
});
$('#assault').addEventListener('click',()=>{
  plan.classList.add('fallen');plan.classList.remove('focus');$$('.hs',plan).forEach(x=>x.setAttribute('aria-pressed','false'));
  $('#cityLbl').textContent='Istanbul';showNote(cap2,FALL);
});

/* ---------- slide 3: the voyage ---------- */
const fig3=$('#map3'),svg3=buildMap(fig3,D.v3),ov3=$('.ov',fig3);
paint(svg3,1453);
const rD='M'+D.route[0]+smooth(D.route),bD='M'+D.branch[0]+smooth(D.branch);
svg3.insertAdjacentHTML('beforeend',`<path class="route" d="${rD}"/><path class="trail" id="trail" pathLength="1" d="${rD}"/><path class="branch" pathLength="1" d="${bD}"/>`);
ov3.innerHTML=labels([['lblItaly','Italy','reg'],['lblAdri','Adriatic Sea','sea opt'],['lblIon','Ionian Sea','sea opt'],['lblMed3','Mediterranean Sea','sea'],['lblAegean','Aegean','sea opt']],D.v3)
 +'<span class="mk o cap a-l" data-k="constantinople"><i></i><em>Constantinople</em></span><span class="mk dest a-r" data-k="venice"><i></i><em>Venice</em></span><span class="mk dest a-r" data-k="florence"><i></i><em>Florence</em></span>'
 +'<div class="ship" id="ship"><svg viewBox="0 0 46 30" width="46" height="30"><path d="M2 18h42l-8 9H10z" fill="#4e3220" stroke="#fff" stroke-width="1.5"/><path d="M22 2v16" stroke="#4e3220" stroke-width="2"/><path d="M23 3l13 11H23z" fill="#f2ead8" stroke="#4e3220"/><circle cx="12" cy="14" r="3.2" fill="#e0b088"/><circle cx="17" cy="14" r="3.2" fill="#e0b088"/><path d="M8 18c0-4 8-4 12 0" fill="#5a2378"/><rect x="28" y="13" width="9" height="5" fill="#1f3f7a"/><rect x="29" y="10" width="7" height="3" fill="#2d5b4b"/></svg></div>'
 +'<button class="sail" id="sail">Set sail</button>';
for(const m of $$('.mk',ov3))place(m,D.v3,D.C[m.dataset.k]);
place($('#sail'),D.v3,D.C.constantinople);
const route=$('.route',svg3),ship=$('#ship'),trail=$('#trail'),sailBtn=$('#sail'),cap3=$('#cap3');
const RL=route.getTotalLength();
let sailing=false;
function shipAt(e){const p=route.getPointAtLength(RL*e),q=route.getPointAtLength(Math.min(RL,RL*e+4));place(ship,D.v3,[p.x,p.y]);ship.classList.toggle('west',q.x<p.x-.01);trail.style.strokeDashoffset=1-e}
shipAt(0);
sailBtn.addEventListener('click',()=>{
  if(sailing)return;sailing=true;fig3.classList.remove('arrived');sailBtn.hidden=true;
  showNote(cap3,{h:'At sea',p:'Out through the Dardanelles, past Ottoman coasts, round the south of Greece and up the Adriatic.'});
  const T=RM?1:5200,t0=performance.now();
  const step=now=>{const t=Math.min(1,(now-t0)/T),e=t<.5?2*t*t:1-Math.pow(2-2*t,2)/2;shipAt(e);
    if(t<1){requestAnimationFrame(step);return}
    sailing=false;fig3.classList.add('arrived');sailBtn.hidden=false;sailBtn.textContent='Sail again';
    showNote(cap3,{h:'Safe in Italy',p:'Venice and Florence become the new homes of Greek learning. The manuscripts in the scholars’ luggage are copied, taught, translated into Latin and, soon, printed.',why:'This is the migration the chapter describes. Italy was the bridge by which the learning of ancient Greece reached the rest of Europe.'})};
  requestAnimationFrame(step);
});

/* ---------- slide 4: the classics revived ---------- */
let st='';for(let s=7,i=0;i<46;i++){s=s*16807%2147483647;const x=s%1000;s=s*16807%2147483647;const y=s%300;st+=`<circle cx="${x}" cy="${y}" r="${1+(s%3)/2}"/>`}
$('#stars').innerHTML=st;
const BOOKS={
 homer:{h:'Homer: Greek poet, about the 8th century BCE',p:'The Iliad (the Trojan War) and the Odyssey (Odysseus’s voyage home). Italians had known Homer only by name; now he could be read in Greek, and in 1488 Demetrios Chalkokondyles printed him in Florence.'},
 plato:{h:'Plato: Greek philosopher, 427–347 BCE',p:'Pupil of Socrates and teacher of Aristotle. His dialogues ask what justice, love and a good state are. In Florence Cosimo de’ Medici backed a Platonic Academy, and Marsilio Ficino translated all of Plato into Latin (printed 1484).'},
 cicero:{h:'Cicero: Roman orator, 106–43 BCE',p:'Rome’s great speaker and letter-writer, already read in Italy. Petrarch, the “father of humanism”, found his forgotten letters in 1345, and humanists copied Cicero’s Latin as the model of good style.'}};
const dawn=$('#dawn'),cap4=$('#cap4'),opened=new Set(),rays=$$('.ray');
function sky(){
  const n=opened.size,sy=470-110*n;
  $('#sun').style.transform=`translateY(${-110*n}px)`;$('#night').style.opacity=1-n/3;$('#stars').style.opacity=1-n/2;
  $$('.book').forEach((b,i)=>{const on=b.getAttribute('aria-pressed')==='true',bx=167+333*i;rays[i].setAttribute('points',`${bx-60},560 ${bx+60},560 ${500+26},${sy} ${500-26},${sy}`);rays[i].classList.toggle('on',on)});
  dawn.classList.toggle('lit',n===3);
}
$('#desk').addEventListener('click',e=>{
  const b=e.target.closest('.book');if(!b)return;const k=b.dataset.b,on=!opened.has(k);
  on?opened.add(k):opened.delete(k);b.setAttribute('aria-pressed',on);sky();
  if(on)showNote(cap4,opened.size===3?{h:'Dawn over Florence',p:BOOKS[k].p+' With all three open, Greek and Roman learning are back together.',why:'Scholars could now read the whole of ancient thought in its own languages. That study, humanism, is the heart of the Renaissance.'}:BOOKS[k]);
});
sky();


/* notes that start empty get a first line telling the reader what to do */
[['#cap2',{yr:'6 April to 29 May 1453',h:'The siege',p:'Sultan Mehmed II brought a far larger army against the few thousand defenders of the city. Tap the numbered points, then press 29 May 1453.'}],
 ['#cap3',{h:'From Constantinople to Italy',p:'Press Set sail on the map to follow the scholars west.'}],
 ['#cap4',{h:'Three authors on the desk',p:'Open each book to see what the scholars could now read.'}]]
 .forEach(([id,o])=>{const c=$(id);if(c&&!c.innerHTML.trim())note(c,o)});

/* ---------- slide 5: recall ---------- */
const QA=[
 ['What does the chapter say happened after the fall of Constantinople in 1453?','A wave of scholars, grammarians, musicians and poets migrated to Europe, with Italy as the bridge. They brought the preserved knowledge of Greek civilisation, searched monastic libraries for ancient manuscripts, and stirred interest in language studies through new academies.'],
 ['When did Constantinople fall?','29 May 1453.'],
 ['Who led the Ottomans in 1453?','Sultan Mehmed II, called Fatih, “the Conqueror”.'],
 ['Who was the last Byzantine emperor?','Constantine XI Palaiologos, who died defending the walls.'],
 ['Which city was the first Ottoman capital?','Bursa (1326); then Edirne; from 1453, Istanbul.'],
 ['What did Greek scholars carry to Italy?','Manuscripts of the Greek classics, such as Homer and Plato.'],
 ['What did the revived classics lead to?','Humanism and the Renaissance, read alongside Latin authors such as Cicero.']];

Story.onLeave(stopPlay);
Story.start({slug:'fall-of-constantinople',names:['Anatolia','The fall','Scholars flee','Classics revived','Recall'],recall:QA});
}
