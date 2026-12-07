/* The Reformation: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D: one Europe frame, the views D.v, regions D.R, places D.C). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#33261c';
const paper=(w,h)=>`<rect width="${w}" height="${h}" fill="url(#paperG)"/>`;
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`};
const COS=Math.cos(48*Math.PI/180);
/* a longitude and latitude in the map frame, the same projection as map-data.js */
const ll=(lon,lat)=>[f1((lon+11)*D.K*COS),f1((62-lat)*D.K)];
/* a point [x, y] of a viewBox [x0, y0, w, h] as left and top in % */
const at=(vb,[x,y])=>`left:${f1((x-vb[0])/vb[2]*100)}%;top:${f1((y-vb[1])/vb[3]*100)}%`;
const ARROW='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const SWORDS='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l11 11M17 3L6 14" stroke="#1c1726" stroke-width="4" stroke-linecap="round"/><path d="M3 3l11 11M17 3L6 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4 1-1-4M8 16l-4 1 1-4" stroke="#fff" stroke-width="2" fill="none"/></svg>';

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
    timer=setInterval(()=>{if(cur>=steps.length-1){stop();return}go(cur+1)},RM?3200:2600);
  });
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();go(+b.dataset.i)});
  Story.onLeave(stop);
  go(0);
  return {go,stop};
}

/* ---------- maps ---------- */
$('#landPath').setAttribute('d',D.land);
let mapN=0;
/* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
function buildMap(fig,vb,under='',over=''){
  fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;
  const svg=$('svg',fig),id='ah'+(++mapN),s=f1(vb[2]/45);
  svg.setAttribute('viewBox',vb.join(' '));
  svg.innerHTML=`<defs><marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--hot)"/></marker></defs>`+
   `<rect class="seaR" x="${vb[0]-80}" y="${vb[1]-80}" width="${vb[2]+160}" height="${vb[3]+160}"/><use href="#landPath" class="land"/><g clip-path="url(#landClip)"><g class="rgns">${under}</g></g><path class="lake" d="${D.lakes}"/><path class="riv" d="${D.rivers}"/><use href="#landPath" class="coast"/>${over}`;
  svg.dataset.ah=id;
  return svg;
}
const rg=(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${D.R[k]}" style="fill:${fill}"/>`;
/* a marker at a place of D.C; a = which side its name sits (r, l, t, b) */
const mk=(c,t,a='r',cls='')=>`<span class="mk ${cls} a-${a}" data-c="${c}"><i>${/war/.test(cls)?SWORDS:''}</i><em>${t}</em></span>`;
const lab=(vb,pt,t,cls='sea')=>`<span class="lb ${cls}" style="${at(vb,pt)}">${t}</span>`;
const placeMk=(ov,vb)=>$$('[data-c]',ov).forEach(m=>place(m,vb,D.C[m.dataset.c]));
/* a gently curved line from a to b, bowed to one side by bend */
const curve=(a,b,bend=.18)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return `M${a}Q${f1(mx-dy*bend)},${f1(my+dx*bend)} ${b}`};
const route=pts=>'M'+pts[0]+smooth(pts);

/* ---------- slide 1: Europe before and after ---------- */
{
const fig=$('#m1'),cap=$('#cap1'),vb=D.v.eu,ov=$('.ov',fig);
const NORTH=['gbE','gbS','scand','prussia','livonia'],SOUTH=['ire','france','iberia','italy'];
const ALL=['east','hre',...SOUTH,...NORTH];
buildMap(fig,vb,ALL.map(k=>rg(k,'var(--cath)')).join('')+rg('hung','url(#pHug)','gone'),`<path class="edge gone" id="hre1" d="${D.R.hre}" clip-path="url(#landClip)"/>`);
ov.innerHTML=lab(vb,ll(3.2,56.3),'North Sea')+lab(vb,ll(-8.3,46.4),'Atlantic<br>Ocean')+lab(vb,ll(5.6,39.2),'Mediterranean Sea')+lab(vb,ll(18.6,56.7),'Baltic')+
 `<span class="lb reg b1 opt" style="${at(vb,ll(24.5,43.4))}">Orthodox and<br>Ottoman lands</span>`+
 mk('rome','Rome','b','cap')+mk('wittenberg','Wittenberg','r','gone')+
 `<div class="banner" id="ban1"><small>To the Protestants it was</small><b>a reformation</b></div>`;
placeMk(ov,vb);
const ERA={
 before:{yr:'Before 1517',h:'One Church for the West',p:'From Portugal to Poland and from Ireland to Sicily, western Christians belonged to one Church, headed by the pope in Rome, and heard Mass in Latin. Tap the name on the map, or switch to <b>About 1600</b> to see what the Reformation did to it.'},
 after:{yr:'About 1600',h:'North, south and centre',p:'Most of the north had broken with Rome, the south had stayed Catholic, and the Holy Roman Empire in the middle (dashed) was split between the two. Tap a name on the map.'}};
const VIEW={
 pro:['To the Protestants it was','a reformation','To the Protestants it was a <b>reformation</b>: Christianity put right, brought back to the Bible and to the faith of the first Christians.'],
 cat:['To the Catholics it was','a schism','To the Catholics it was a <b>schism</b>: a split that tore Christians away from the one true Church.'],
 his:['To historians it was','a revolt','To historians it was a <b>revolt</b> against the Church’s authority, with effects far beyond religion: on states, on money and on ideas.']};
const T=[
 {m:'before',lab:'Western Christendom',pt:ll(3.5,47.6),h:'Western Christendom',p:'Western Christians shared one faith, one Latin Mass and one head: the pope, who ruled the Church from Rome. He also governed the Papal States in central Italy like any other prince, with taxes, courts and armies.'},
 {m:'after',lab:'Protestant north',pt:ll(9.2,60.4),h:'The Protestant north',p:'England, Scotland, the Scandinavian kingdoms and the lands along the Baltic broke with Rome. Their rulers set up churches of their own.'},
 {m:'after',lab:'Divided centre',pt:ll(10.4,49.6),h:'The divided centre',p:'In the Holy Roman Empire each prince chose his state’s faith after 1555, so Lutheran and Catholic states lay side by side. The quarrel between them ended in the Thirty Years War (1618–48).'},
 {m:'after',lab:'Catholic south',pt:ll(-4.6,40.6),h:'The Catholic south',p:'Spain, Portugal and Italy stayed Catholic, and so did France, after a long civil war with its Protestants, the Huguenots. Ireland stayed Catholic under English rule.'}];
T.forEach(t=>{[t.x,t.y]=t.pt});
const tp=taps(fig,T,vb,p=>say(cap,{yr:p.m==='before'?'Before 1517':'About 1600',h:p.h,p:p.p}));
let era='before';
function paint(){
  const after=era==='after';
  $$('.rgn',fig).forEach(p=>{
    const k=p.dataset.r;
    if(k==='hung'){p.classList.toggle('gone',!after);return}
    p.style.fill=!after?'var(--cath)':NORTH.includes(k)?'var(--luth)':k==='hre'?'url(#pMix)':'var(--cath)';
    p.style.fillOpacity=after&&k==='east'?'.5':'';
  });
  $('#hre1').classList.toggle('gone',!after);
  $$('.b1',ov).forEach(e=>e.classList.toggle('off',after));
  $('[data-c=wittenberg]',ov).classList.toggle('gone',!after);
  tp.btns.forEach((b,i)=>{b.hidden=T[i].m!==era});tp.clear();
  $('#key1').innerHTML=after?
   '<span><i style="--c:var(--luth)"></i>Protestant</span><span><i style="--c:var(--cath)"></i>Catholic</span><span><i style="--c:url(#pMix);background:repeating-linear-gradient(45deg,var(--luth) 0 4px,var(--cath) 4px 8px)"></i>Divided</span><span><i style="background:repeating-linear-gradient(45deg,var(--calv) 0 3px,var(--cath) 3px 7px)"></i>Mixed</span>':
   '<span><i style="--c:var(--cath)"></i>One Church, under the pope</span>';
  say(cap,ERA[era]);
}
opts($('#era1'),v=>{era=v;paint()});
opts($('#view1'),v=>{const [s,b,p]=VIEW[v];$('#ban1').innerHTML=`<small>${s}</small><b>${b}</b>`;tp.clear();say(cap,{h:b[0].toUpperCase()+b.slice(1),p})});
paint();
}

/* ---------- slide 2: the Church at the centre ---------- */
{
const fig=$('#web'),cap=$('#cap2'),C0=[500,470];
const ICON={
 faith:`<circle cy="-44" r="13" fill="#fffaf0"/><path d="M-30,-26h60q0,38 -30,46q-30,-8 -30,-46z" fill="#e2b648"/><path d="M0,20v22M-22,46h44" stroke-width="7" stroke-linecap="round"/>`,
 learn:`<path d="M-46,-26q24,-12 44,2v58q-20,-13 -44,-2z" fill="#fffaf0"/><path d="M46,-26q-24,-12 -44,2v58q20,-13 44,-2z" fill="#fffaf0"/><path d="M-38,-12q14,-6 28,2M-38,2q14,-6 28,2M-38,16q14,-6 28,2M38,-12q-14,-6 -28,2M38,2q-14,-6 -28,2M38,16q-14,-6 -28,2" fill="none" stroke-width="2" opacity=".6"/>`,
 land:`<path d="M0,46V-10M-16,46l12,-50M16,46l-12,-50" stroke="#8a6a24" stroke-width="5" stroke-linecap="round"/>${[[0,-26],[-14,-18],[14,-18],[0,-44],[-22,-36],[22,-36]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="15" fill="#e2b648"/>`).join('')}<path d="M-22,22h44" stroke="#8a6a24" stroke-width="7"/>`,
 law:`<path d="M0,-42v80M-26,40h52M-46,-30h92" stroke-width="6" stroke-linecap="round"/><path d="M-46,-30l-16,32h32zM46,-30l-16,32h32z" fill="#e2b648"/><circle cy="-46" r="7" fill="#e2b648"/>`,
 kings:`<path d="M-42,24l-6,-48 24,22 24,-36 24,36 24,-22 -6,48z" fill="#e2b648"/><circle cx="0" cy="-42" r="7" fill="#b3261e"/><circle cx="-48" cy="-28" r="6" fill="#b3261e"/><circle cx="48" cy="-28" r="6" fill="#b3261e"/><path d="M-42,30h84" stroke-width="7"/>`};
const N=[
 {k:'faith',x:300,y:205,name:'Faith',sub:'the sacraments',aim:'moral',h:'Faith',p:'From baptism to the last rites, the Church’s sacraments marked every stage of life, and its priests stood between the believer and God. Here grew the later customs the reformers attacked, such as indulgences and the worship of saints through images and shrines.'},
 {k:'learn',x:700,y:205,name:'Learning',sub:'schools and books',aim:'moral',h:'Learning',p:'Schools and universities were run by churchmen, and Latin, the Church’s language, was the language of learning. The Church decided what was true: this is the “ideological control” the chapter speaks of.'},
 {k:'land',x:823,y:585,name:'Land and tithes',sub:'wealth',aim:'pol',h:'Land and tithes',p:'The Church owned great estates across Europe, and every household owed it a tithe, a tenth of its produce. Its lands paid no tax to kings, and money flowed from them to Rome.'},
 {k:'law',x:500,y:830,name:'Law',sub:'church courts',aim:'pol',h:'Law',p:'The Church had its own law, canon law, and its own courts. Clergy accused of crimes were tried there, and church courts also judged matters such as marriage and wills.'},
 {k:'kings',x:177,y:585,name:'Kings and emperors',sub:'power',aim:'pol',h:'Kings and emperors',p:'Pope Leo III crowned Charlemagne emperor in 800, and popes could excommunicate rulers who defied them. The Church blessed the feudal order: lords ruled, peasants worked, each in the place God gave.'}];
$('svg',fig).innerHTML=paper(1000,980)+
 N.map(n=>`<g data-k="${n.k}"><path d="M${C0}L${n.x},${n.y}" stroke="#8a2453" stroke-width="12" stroke-linecap="round" opacity=".55"/><path d="M${C0}L${n.x},${n.y}" stroke="#f8f0de" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>
  <circle cx="${n.x}" cy="${n.y}" r="88" fill="#fbf5e6" stroke="${INK}" stroke-width="3"/><circle cx="${n.x}" cy="${n.y}" r="78" fill="none" stroke="#c9a24a" stroke-width="2"/>
  <g transform="translate(${n.x},${n.y})" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">${ICON[n.k]}</g></g>`).join('')+
 `<g data-k="church" stroke="${INK}" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="500" cy="612" rx="170" ry="22" fill="#e3cfa4" stroke="none"/>
  <path d="M372,612V392h56v220zM572,612V392h56v220z" fill="#e9dcc0"/><path d="M372,392l28,-86 28,86zM572,392l28,-86 28,86z" fill="#8a2453"/>
  <path d="M428,612V440l72,-66 72,66v172z" fill="#f2e7cf"/><circle cx="500" cy="460" r="30" fill="#8fb0d8"/><path d="M500,430v60M470,460h60M479,439l42,42M521,439l-42,42" stroke-width="2"/>
  <path d="M474,612v-62q26,-34 52,0v62z" fill="#6b4527"/><path d="M388,430v40M412,430v40M588,430v40M612,430v40M388,520v40M412,520v40M588,520v40M612,520v40" stroke-width="5" stroke="#6b5a48"/>
  <path d="M470,356q-2,-46 30,-64q32,18 30,64z" fill="#fbf7ee"/><path d="M471,348h58M472,330h56M478,312h44" stroke="#e2b648" stroke-width="5"/><path d="M500,292v-18M492,281h16" stroke-width="3"/>
 </g>`;
$('.ov',fig).innerHTML=N.map(n=>`<span class="lbx" style="${at([0,0,1000,980],[n.x,n.y+(n.y>700?118:116)])}">${n.name}<small>${n.sub}</small></span>`).join('')+
 `<span class="lbx" style="${at([0,0,1000,980],[500,665])}">The Church<small>under the pope in Rome</small></span>`;
const tp=taps(fig,N.map(n=>({...n,x:n.x+66,y:n.y-64})),[0,0,1000,980],(p)=>{focus(fig,p.k);say(cap,{who:p.aim==='moral'?'The moral side':'Political power',h:p.h,p:p.p})});
const AIM={all:{h:'One Church, five kinds of power',p:'Tap the numbered circles to see how far the Church reached into medieval life. Then choose what the reform aimed at.'},
 moral:{h:'The moral side',p:'In its moral sense the Reformation meant purging Christianity of its later innovations, going back to the faith of Jesus and the Apostles as the Bible shows it.'},
 pol:{h:'Political power',p:'In its political sense the Reformation meant depriving the papacy of its political power: over kings, over land and taxes, and over the law.'}};
opts($('#aim2'),v=>{tp.clear();focus(fig,v==='all'?null:N.filter(n=>n.aim===v).map(n=>n.k).concat('church'));say(cap,AIM[v])});
say(cap,AIM.all);
}

/* ---------- slide 3: critics before Luther ---------- */
{
const fig=$('#m3'),cap=$('#cap3'),vb=D.v.crit,ov=$('.ov',fig);
const svg=buildMap(fig,vb,'',`<g id="arr3"></g>`),ah=svg.dataset.ah;
const C=D.C,sw=f1(vb[2]/300);
const LINES={
 schism:`<path class="arrow" data-s="1" d="${curve(C.avignon,C.rome,.22)}" style="stroke:var(--ink);stroke-dasharray:3 5"/>`,
 wyc:`<path class="arrow" data-s="2" d="${curve(C.oxford,C.prague,-.14)}" marker-end="url(#${ah})"/>`,
 hus:`<path class="arrow" data-s="3" d="${curve(C.prague,C.wittenberg,-.25)}" marker-end="url(#${ah})"/>`};
$('#arr3',svg).innerHTML=Object.values(LINES).join('');
ov.innerHTML=lab(vb,ll(2.6,55.4),'North Sea')+lab(vb,ll(-3.6,45.2),'Bay of<br>Biscay')+lab(vb,ll(5.2,41.6),'Mediterranean Sea','sea opt')+lab(vb,ll(16.2,55.7),'Baltic')+
 mk('lyon','Lyon · Waldo','l')+mk('oxford','Oxford · Wycliffe','r')+mk('avignon','Avignon','l')+mk('rome','Rome','b','cap')+mk('prague','Prague · Hus','l')+mk('constance','Constance','b')+mk('wittenberg','Wittenberg · Luther','t')+
 `<span class="offmap" data-s="1" style="${at(vb,[(C.avignon[0]+C.rome[0])/2+18,(C.avignon[1]+C.rome[1])/2+30])}">Two popes</span>`+
 `<span class="offmap opt" data-s="2" style="${at(vb,[(C.oxford[0]+C.prague[0])/2,(C.oxford[1]+C.prague[1])/2-44])}">Wycliffe’s books</span>`+
 `<span class="offmap opt" data-s="3" style="${at(vb,[(C.prague[0]+C.wittenberg[0])/2+52,(C.prague[1]+C.wittenberg[1])/2+6])}">Hus’s example</span>`;
placeMk(ov,vb);
const S=[
 {lab:'1170s',show:['lyon'],h:'Peter Waldo of Lyon',p:'A rich merchant of Lyon gives away his wealth and preaches poverty and the Gospel in the people’s own language. His followers, the Waldensians, are condemned as heretics in 1184, but they survive in the valleys of the Alps.'},
 {lab:'1378',show:['lyon','oxford','avignon','rome'],h:'Two popes, and Wycliffe',p:'The Western Schism begins: rival popes in Rome and Avignon, each with his own cardinals; from 1409 there is a third. Who is the true pope? At Oxford, John Wycliffe attacks the wealth of the clergy and the power of the pope, and his followers put the Bible into English.'},
 {lab:'1415',show:['lyon','oxford','avignon','rome','prague','constance'],h:'The Council of Constance',p:'A council meets at Constance (1414–1418) to end the schism, and in 1417 elects one pope for all. In 1415 it burns Jan Hus of Prague, who had taken up Wycliffe’s ideas, although King Sigismund had promised him safe conduct.'},
 {lab:'1517',show:['lyon','oxford','avignon','rome','prague','constance','wittenberg'],h:'A century later: Luther',p:'Hus’s followers still held out in Bohemia, and the Lollards in England. When an opponent accused Luther of reviving Hus’s errors in 1519, he answered that some of Hus’s teachings were truly Christian.'}];
track($('#track3'),S,i=>{
  const s=S[i],prev=i?S[i-1].show:[];
  $$('.mk',ov).forEach(m=>{const c=m.dataset.c;m.classList.toggle('gone',!s.show.includes(c));m.classList.toggle('new',s.show.includes(c)&&!prev.includes(c))});
  $$('[data-s]',fig).forEach(e=>{const n=+e.dataset.s;e.style.opacity=n===1?(i===1?1:i===2?.35:0):(n<=i?(n===i?1:.4):0)});
  say(cap,{yr:s.lab,h:s.h,p:s.p});
},$('#play3'));
}

/* ---------- slide 4: a German town around 1500 ---------- */
{
const fig=$('#town'),cap=$('#cap4'),W=1000,H=1040;
const house=(x,y,w,h,c)=>`<path d="M${x},${y+h}V${y+36}L${x+w/2},${y}L${x+w},${y+36}V${y+h}Z" fill="${c}"/><path d="M${x+w*.3},${y+h*.45}h${w*.16}v${h*.16}h-${w*.16}zM${x+w*.54},${y+h*.45}h${w*.16}v${h*.16}h-${w*.16}zM${x+w*.38},${y+h}v-${h*.22}h${w*.24}v${h*.22}" fill="#fff6dc" stroke-width="2"/>`;
const person=(x,y,c,s=1,hat='')=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${INK}" stroke-width="2"><path d="M-14,0L-10,-46H10L14,0Z" fill="${c}"/><circle cy="-56" r="11" fill="#e8c9a4"/>${hat}</g>`;
const bags=[0,1,2].map(i=>`<g class="bag"><path d="M-12,8q-4,-16 6,-22l-4,-6h20l-4,6q10,6 6,22z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/><circle cy="0" r="4" fill="#8a6a24"/>${RM?'':`<animateMotion dur="7.5s" repeatCount="indefinite" begin="${-i*2.5}s"><mpath href="#road4"/></animateMotion>`}</g>`).join('');
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="url(#skyG)"/>
 <path d="M0,330Q180,280 380,318T760,296T1000,310V640H0Z" fill="#c4cd9f"/><path d="M0,400Q260,360 520,392T1000,380V640H0Z" fill="#cfd4a6"/>
 <g data-k="road"><path id="road4" d="M520,610C440,548 610,500 560,446S420,384 560,344S760,300 806,232" fill="none" stroke="#efe3c2" stroke-width="26" stroke-linecap="round"/><path d="M520,610C440,548 610,500 560,446S420,384 560,344S760,300 806,232" fill="none" stroke="#b9a77c" stroke-width="2" stroke-dasharray="10 9"/>${RM?[[548,470],[505,370],[700,300]].map(([x,y])=>`<g transform="translate(${x},${y})"><path d="M-12,8q-4,-16 6,-22l-4,-6h20l-4,6q10,6 6,22z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/></g>`).join(''):bags}</g>
 <g data-k="rome" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">
  <path d="M700,236h236v-26H700z" fill="#e6d7b6"/><path d="M712,210v-20h20v20M904,210v-20h20v20" fill="#e6d7b6"/>
  <path d="M770,210V112h26v98zM840,210V112h26v98z" fill="#efe3c8"/><path d="M796,150q22,-34 44,0" fill="none" stroke-width="4"/>
  <path d="M760,112h116M760,140h116M760,170h116M770,112v-24M866,112v-24" fill="none" stroke="#8a6a3a" stroke-width="2"/>
  <path d="M900,210l-10,-110l48,-10M890,100l52,62" fill="none" stroke="#6b4527" stroke-width="3"/><circle cx="902" cy="196" r="12" fill="none" stroke="#6b4527" stroke-width="3"/>
 </g>
 <g data-k="castle" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M0,560Q120,440 320,486L330,640H0Z" fill="#bcc290" stroke="none"/>
  <path d="M86,486V378h104v108z" fill="#e2d6bb"/><path d="M86,378v-12h14v12h12v-12h14v12h12v-12h14v12h12v-12h14v12" fill="#e2d6bb"/>
  <path d="M52,486V340h40v146zM180,486V352h40v134z" fill="#d6c8a8"/><path d="M48,340l24,-46 24,46zM176,352l24,-46 24,46z" fill="#8a2453"/>
  <path d="M72,294v-34" stroke-width="2"/><path d="M72,260h28l-7,7 7,7h-28z" fill="#e2b648"/><path d="M128,486v-34q10,-16 20,0v34z" fill="#6b4527"/><path d="M112,410h10v18h-10zM154,410h10v18h-10z" fill="#3a2a20"/></g>
 <g stroke="${INK}" stroke-width="2.4"><path d="M0,606H1000V640H0Z" fill="#d8c9a4"/><path d="M0,606${Array.from({length:25},(_,i)=>`h20v-14h20v14`).join('')}" fill="#d8c9a4"/><path d="M494,640v-40q26,-30 52,0v40z" fill="#6b4527"/></g>
 <rect y="640" width="${W}" height="${H-640}" fill="#e8dfc6"/>
 <g data-k="town" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">${house(28,690,82,230,'#d9a66b')}${house(112,664,90,256,'#b9cfe0')}${house(204,700,84,220,'#e7c98f')}
  ${person(80,1000,'#3f6aa0')}${person(118,1004,'#9a4a6a',.92)}</g>
 <g data-k="priest">${person(250,1004,'#5a4636',1,'<circle cy="-62" r="5" fill="#e8c9a4"/>')}<path d="M236,940l-12,-26" stroke="${INK}" stroke-width="3"/></g>
 <g data-k="church" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
  <path d="M300,906V600h56v306z" fill="#e9dcc0"/><path d="M296,600l32,-120 32,120z" fill="#8a2453"/><path d="M328,480v-22M320,466h16" stroke-width="2.5"/>
  <path d="M356,906V748l84,-64 84,64v158z" fill="#f2e7cf"/><path d="M380,770v40M412,770v40M468,770v40M500,770v40" stroke-width="6" stroke="#6b5a48"/>
  <path d="M422,906v-56q18,-24 36,0v56z" fill="#6b4527"/>
  <path d="M458,936h104v-30H458z" fill="#a6784a"/><path d="M468,936v26M552,936v26" stroke-width="4"/><path d="M470,900h40v6h-40z" fill="#fffaf0" stroke-width="1.6"/>
  ${person(530,904,'#2b2b2b',.95,'<path d="M-12,-64h24l-4,-10h-16z" fill="#2b2b2b"/>')}
  <path d="M566,960h62v-38h-62z" fill="#7a5530"/><path d="M566,940h62M597,922v38" stroke="#3a2a20" stroke-width="4"/><path d="M588,922h18" stroke="#111" stroke-width="3"/><circle cx="586" cy="976" r="6" fill="#e2b648"/><circle cx="600" cy="980" r="6" fill="#e2b648"/></g>
 <g data-k="uni" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
  <path d="M640,900V720h170v180z" fill="#ead9b8"/><path d="M640,720l18,-24h134l18,24z" fill="#c9b58e"/><path d="M640,720v-20h18v-18h18v-18h98v18h18v18h18v20" fill="#ead9b8"/>
  ${[668,712,756].map(x=>`<path d="M${x},860v-80q14,-20 28,0v80z" fill="#9fb7cc"/>`).join('')}
  ${person(706,1006,'#2f5ea8',1,'<path d="M-14,-66h28v-6h-28z" fill="#222"/>')}<path d="M690,962h30v-20h-30z" fill="#fffaf0" stroke-width="2"/></g>
 <g data-k="press" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
  <path d="M836,910V700l64,-52 64,52v210z" fill="#f3ead6"/><path d="M836,760h128M836,830h128M868,700v210M932,700v210M836,700l64,60 64,-60" fill="none" stroke="#7a5530" stroke-width="5"/>
  <path d="M860,910v-62h80v62z" fill="#6b4527"/><path d="M872,904v-44M928,904v-44M868,862h64M900,862v-14" stroke="#e8d6b0" stroke-width="5"/><path d="M886,884h28" stroke="#e8d6b0" stroke-width="7"/>
  <path d="M960,736h26v40h-26z" fill="#fffaf0"/>
  <g fill="#fffaf0" stroke-width="1.6"><path d="M808,640l22,-8 6,26 -22,8z"/><path d="M846,602l22,-4 2,26 -22,4z"/><path d="M890,622l22,2 -2,26 -22,-2z"/></g></g>
 `;
$('.ov',fig).innerHTML=`<span class="lbx" style="${at([0,0,W,H],[818,58])}">Rome<small>St Peter’s, being rebuilt</small></span>`;
const P=[
 {k:'church',x:440,y:640,c:'rel',who:'Religious',h:'Indulgences for sale',p:'An indulgence seller sets up his table by the church door, his chest ready for coins. The Church that preached holiness had grown rich and worldly: Pope Alexander VI (1492–1503) acknowledged several children, and Leo X (1513–21) is alleged to have said, “Since God has given us the papacy, let us enjoy it.”'},
 {k:'uni',x:725,y:676,c:'int',who:'Intellectual',h:'Scholars who asked questions',p:'The Renaissance taught people to go back to the sources and question what they were told. Erasmus mocked worldly monks and clergy in The Praise of Folly (1511), and in 1516 he printed the New Testament in its original Greek.'},
 {k:'castle',x:138,y:318,c:'pol',who:'Political',h:'Princes who resented Rome',p:'Kings and princes were growing stronger and wanted no master in their lands. In the Holy Roman Empire the emperor stood over hundreds of states, and the pope claimed spiritual control over them all. Many princes resented both.'},
 {k:'road',x:608,y:404,c:'eco',who:'Economic',h:'Money on the road to Rome',p:'Church lands paid no tax to the ruler, yet fees, dues and payments flowed from them to the papal treasury in Rome. A ruler who broke with Rome could keep that money, and seize the Church’s lands.'},
 {k:'press',x:900,y:700,c:'soc',who:'Social',h:'The printing press',p:'Since Gutenberg’s press at Mainz in the 1450s, printing had spread to towns all over Europe. Books, pamphlets and Bibles were now cheap enough for many people to read, and to judge the Church for themselves.'},
 {k:'town',x:158,y:700,c:'soc',who:'Social',h:'A new middle class',p:'In the growing towns, merchants and craftsmen were richer, better educated and more confident. They began to question the authority of an international Church, its clergy and its superstitions.'},
 {k:'priest',x:252,y:902,c:'soc',who:'Social',h:'The ordinary clergy',p:'Many poor parish priests resented the pope’s centralising power and his right to discipline them, while the Church’s wealth went to its upper ranks.'}];
const tp=taps(fig,P,[0,0,W,H],p=>{focus(fig,p.k);say(cap,p)});
const CAUSE={
 all:{h:'Five causes at once',p:'Tap the numbers to see each cause at work in this town, or pick a cause under the picture.'},
 rel:{who:'Religious',h:'A worldly Church',p:'A Church preoccupied with power and wealth, and customs alien to the Bible: indulgences, priests standing between people and God, bishops holding many sees, and the worship of saints through statues and shrines.'},
 int:{who:'Intellectual',h:'A spirit of enquiry',p:'The Renaissance had made it normal to ask questions. Humanists like Erasmus read the Bible in Greek and mocked the clergy, and printers spread their books.'},
 pol:{who:'Political',h:'Rulers against the pope',p:'Kings and princes saw papal interference as a threat to their power. Wherever reformers had a prince to protect them, the Reformation did best.'},
 eco:{who:'Economic',h:'Land and money',p:'The Church was immensely rich in land on which it paid no tax, and wealth went from every country to Rome. Rulers stood to gain by breaking away.'},
 soc:{who:'Social',h:'A changing society',p:'A larger, confident town middle class, ordinary clergy resentful of the pope, and printed books that let people form their own opinions.'}};
const KEYS={rel:['church'],int:['uni','press'],pol:['castle','rome'],eco:['road','rome','church'],soc:['press','town','priest']};
opts($('#cause4'),v=>{tp.clear();focus(fig,v==='all'?null:KEYS[v]);say(cap,CAUSE[v])});
say(cap,CAUSE.all);
const svg=$('svg',fig);
if(!RM&&svg.pauseAnimations)new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?svg.unpauseAnimations():svg.pauseAnimations()),{threshold:.05}).observe(fig);
}

/* ---------- slide 5: Luther's places ---------- */
{
const fig=$('#m5'),cap=$('#cap5'),vb=D.v.de,ov=$('.ov',fig);
const svg=buildMap(fig,vb,'',`<path class="arrow" id="rome5" d="${curve(D.C.erfurt,ll(11.9,46.75),.12)}" marker-end="url(#ah${mapN+1})"/>`);
$('#rome5',svg).setAttribute('marker-end',`url(#${svg.dataset.ah})`);
ov.innerHTML=lab(vb,ll(6.6,54.6),'North Sea')+lab(vb,ll(13.4,54.95),'Baltic Sea')+
 `<span class="lb sea" style="${at(vb,ll(11.15,52.75))}">Elbe</span><span class="lb sea" style="${at(vb,ll(6.55,51.3))}">Rhine</span><span class="lb sea opt" style="${at(vb,ll(12.5,48.55))}">Danube</span>`+
 `<span class="lb reg big" style="${at(vb,ll(12.6,51.15))}">Saxony</span>`+
 mk('eisleben','Eisleben','r')+mk('erfurt','Erfurt','l')+mk('wittenberg','Wittenberg','r','cap')+
 `<span class="offmap" id="romeL5" style="${at(vb,ll(11.9,47.15))}">to Rome</span>`;
placeMk(ov,vb);
const S=[
 {lab:'1483',show:['eisleben'],h:'Born at Eisleben',p:'Martin Luther is born on 10 November 1483 at Eisleben, in the County of Mansfeld in Saxony. His father, Hans, runs copper mines and smelters, and does well enough to send his son to university to become a lawyer.'},
 {lab:'1501',show:['eisleben','erfurt'],h:'A student at Erfurt',p:'Luther enters the University of Erfurt. He takes his master’s degree in 1505 and, as his father wishes, begins to study law.'},
 {lab:'1505',show:['eisleben','erfurt'],h:'Into the monastery',p:'In July 1505, caught in a thunderstorm near Erfurt, he vows to become a monk. Within weeks he gives up law and enters the Augustinian monastery at Erfurt. He is ordained a priest in 1507.'},
 {lab:'1510',show:['eisleben','erfurt'],rome:1,h:'A journey to Rome',p:'In the winter of 1510–11 Luther travels to Rome on business for his order. Years later he remembered how shocked he had been by the worldliness of the clergy there.'},
 {lab:'1512',show:['eisleben','erfurt','wittenberg'],h:'Doctor at Wittenberg',p:'In October 1512 Luther becomes a Doctor of Theology and professor of the Bible at the University of Wittenberg, founded in 1502 by Frederick the Wise, Elector of Saxony. He will teach there for the rest of his life.'}];
track($('#track5'),S,i=>{
  const s=S[i],prev=i?S[i-1].show:[];
  $$('.mk',ov).forEach(m=>{const c=m.dataset.c;m.classList.toggle('gone',!s.show.includes(c));m.classList.toggle('new',s.show.includes(c)&&!prev.includes(c))});
  $('#rome5',svg).style.opacity=s.rome?1:0;$('#romeL5').style.opacity=s.rome?1:0;
  say(cap,{yr:s.lab,h:s.h,p:s.p});
},$('#play5'));
const FLOW={
 church:[`<span>Faith</span><span class="plus">+</span><span>Good works: charity, fasting</span><span class="plus">+</span><span>Grace, through the sacraments</span>${ARROW}<span class="end">Salvation</span>`,
  {h:'What the Church taught',p:'Salvation depended on faith, on good works such as charity and fasting, and on God’s grace given through the Church’s sacraments. However hard Luther tried, he never felt he had done enough.'}],
 luther:[`<span>God’s grace, a free gift</span>${ARROW}<span>Faith in Christ</span>${ARROW}<span class="end">Salvation</span><small>Good works follow from faith, as its fruit. They do not earn salvation.</small>`,
  {h:'What Luther found',p:'Reading Paul’s letter to the Romans, Luther saw that “the righteous shall live by faith”. Faith is itself God’s free gift through Christ, and by faith alone a sinner is made right with God: <i>sola fide</i>.'}]};
const flow=$('#flow5');
opts($('#saved5'),v=>{flow.innerHTML=FLOW[v][0];say(cap,FLOW[v][1])});
flow.innerHTML=FLOW.church[0];
}

/* ---------- slide 6: the church door ---------- */
{
const fig=$('#door'),cap=$('#cap6'),W=1000,H=1060;
let rnd=7;const r=()=>{rnd=(rnd*9301+49297)%233280;return rnd/233280};
const line=(x,y,n)=>{const w=n===1||n===49?82:62+r()*44;return `<rect data-k="t${n}" x="${x}" y="${y}" width="${f1(w)}" height="3.6" rx="1.5" fill="#6b5a48"/>`};
let lines='';for(let n=1;n<=95;n++){const left=n<=48,x=left?398:520,y=410+((left?n:n-48)-1)*9;lines+=line(x+(n===1||n===49?0:10),y,n)}
const copies=Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2+.3,d=330+r()*80,dx=f1(Math.cos(a)*d),dy=f1(Math.sin(a)*d*.95),rot=f1(r()*50-25);
  return `<g class="copy" style="transform:${RM?`translate(${dx}px,${dy}px) rotate(${rot}deg)`:'translate(0,0)'}" data-t="translate(${dx}px,${dy}px) rotate(${rot}deg)"><rect x="470" y="560" width="62" height="86" fill="#fbf6e8" stroke="${INK}" stroke-width="1.6"/><path d="M478,578h46M478,590h40M478,602h46M478,614h34M478,626h44" stroke="#6b5a48" stroke-width="3"/></g>`}).join('');
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="#e6dac2"/>
 <g stroke="#cbbb9c" stroke-width="2.4" fill="none">${Array.from({length:18},(_,i)=>`<path d="M0,${i*60+30}H${W}"/>${Array.from({length:9},(_,j)=>`<path d="M${j*120+(i%2?60:0)},${i*60+30}v60"/>`).join('')}`).join('')}</g>
 <path d="M230,1010V360Q230,170 500,140Q770,170 770,360V1010Z" fill="#cdbd9c" stroke="${INK}" stroke-width="3"/>
 <path d="M262,1010V372Q262,200 500,172Q738,200 738,372V1010Z" fill="#b5a382" stroke="${INK}" stroke-width="2"/>
 <path d="M300,1010V392Q300,236 500,212Q700,236 700,392V1010Z" fill="url(#woodG)" stroke="${INK}" stroke-width="3"/>
 <g stroke="#4a2e18" stroke-width="2.4" opacity=".75">${[350,400,450,500,550,600,650].map(x=>`<path d="M${x},${x===500?212:x<500?260-(500-x)*.12:260-(x-500)*.12}V1010"/>`).join('')}</g>
 <g fill="#2e2620" stroke="#111" stroke-width="1.5">${[440,700,930].map(y=>`<rect x="300" y="${y}" width="400" height="16"/>`).join('')}</g>
 <g fill="#5a5048">${[440,700,930].map(y=>[320,380,620,680].map(x=>`<circle cx="${x}" cy="${y+8}" r="4"/>`).join('')).join('')}</g>
 <circle cx="660" cy="780" r="20" fill="none" stroke="#2e2620" stroke-width="7"/>
 <g transform="rotate(-1.2 510 610)">
  <rect x="380" y="326" width="262" height="540" fill="#f7f1e1" stroke="${INK}" stroke-width="2"/><rect x="380" y="326" width="262" height="540" fill="none" stroke="#d8c8a6" stroke-width="10" opacity=".5"/>
  <text x="511" y="374" text-anchor="middle" class="blk" font-size="34" fill="#2b1d0e">Disputatio</text>
  <path d="M410,390h202" stroke="#8a2453" stroke-width="2.5"/>
  ${lines}
  <circle cx="511" cy="336" r="6" fill="#3a3a3a"/>
 </g>
 <g data-k="chest" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
  <path d="M54,1002V900h196v102z" fill="#7a5530"/><path d="M54,900q98,-40 196,0z" fill="#8a6338"/><path d="M54,930h196M54,972h196M100,880v122M204,880v122" stroke="#2e2620" stroke-width="7"/><rect x="138" y="912" width="28" height="30" fill="#c9a24a"/><path d="M146,926h12" stroke="#111" stroke-width="3"/>
  ${[[72,1018],[96,1022],[244,1020],[268,1016],[226,1026]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="12" ry="5" fill="#e2b648"/>`).join('')}</g>
 ${copies}`;
$('.ov',fig).innerHTML=
 `<span class="lbx" style="${at([0,0,W,H],[500,110])}">Castle Church, Wittenberg<small>31 October 1517</small></span>`;
const TH={1:['A whole life of repentance','“When our Lord and Master Jesus Christ said ‘Repent’, he willed the entire life of believers to be one of repentance.” Luther begins with a change of heart, not a payment.'],
 27:['The coin and the soul','“They preach only human doctrines who say that as soon as the money clinks into the money chest, the soul flies out of purgatory.” A swipe at a jingle linked with Tetzel: “As soon as the coin in the coffer rings, the soul from purgatory springs.”'],
 43:['Better to give to the poor','“Christians are to be taught that he who gives to the poor or lends to the needy does a better deed than he who buys indulgences.”'],
 62:['The true treasure','“The true treasure of the church is the most holy gospel of the glory and grace of God.” Not the stored-up merits of the saints, which the pope claimed to share out through indulgences.'],
 86:['Why not his own money?','“Why does the pope, whose wealth today is greater than the wealth of the richest Crassus, build the basilica of St Peter with the money of poor believers rather than with his own money?” Crassus was the richest man of ancient Rome.']};
const pos=n=>{const left=n<=48;return [left?452:574,410+((left?n:n-48)-1)*9+6]};
const P=[...Object.keys(TH).map(n=>({k:'t'+n,n,x:pos(+n)[0],y:pos(+n)[1],who:'Thesis '+n,h:TH[n][0],p:TH[n][1]})),
 {k:'fide',lab:'Sola fide',x:878,y:430,who:'Sola fide',h:'Faith alone',p:'A sinner is made right with God by faith alone, not by good works, and not by buying indulgences.'},
 {k:'gratia',lab:'Sola gratia',x:878,y:570,who:'Sola gratia',h:'Grace alone',p:'Salvation is God’s free gift. It cannot be earned, and it cannot be bought.'},
 {k:'scriptura',lab:'Sola scriptura',x:878,y:710,who:'Sola scriptura',h:'Scripture alone',p:'The Bible is the only source of God’s revealed word. Popes and councils must be judged by it, not the other way round.'},
 {k:'chest',lab:'Tetzel’s chest',x:152,y:846,who:'1516–1517',h:'Tetzel’s chest',p:'Johann Tetzel, a Dominican friar, preached the indulgence just outside Saxony in 1517. Frederick the Wise had banned its sale in his lands, so Luther’s people crossed the border to buy. Half the money was for St Peter’s in Rome; half paid the debts of Albert, Archbishop of Mainz.'}];
const DEF={yr:'31 October 1517',h:'The door of the Castle Church',p:'Notices for university debates went up on this church door in Wittenberg. Tap the numbered theses on the sheet, the three Latin mottoes and the chest. The story of the nailing comes from Philip Melanchthon, written after Luther’s death, and some historians doubt it; Luther’s letter to Archbishop Albert is dated that day.'};
taps(fig,P,[0,0,W,H],p=>{focus(fig,/^(fide|gratia|scriptura)$/.test(p.k)?null:p.k);say(cap,p)});
const pr=$('#print6');
pr.addEventListener('click',()=>{
  const on=pr.getAttribute('aria-pressed')!=='true';pr.setAttribute('aria-pressed',on);pr.textContent=on?'Put the copies away':'Print it in German';
  fig.classList.toggle('printed',on);
  $$('.copy',fig).forEach((c,i)=>{c.style.transitionDelay=RM?'0s':(i*.06)+'s';c.style.transform=on||RM?c.dataset.t:'translate(0,0)'});
  focus(fig,null);
  say(cap,on?{yr:'1517–1518',h:'Printed and spread',p:'By the end of 1517 printers in Leipzig, Nuremberg and Basel had printed the Theses, and early in 1518 Luther’s friends had them translated into German. Within weeks they were known across Germany, far beyond the scholars they were written for.'}:DEF);
});
say(cap,DEF);
}

/* ---------- slide 7: the bridge to Rome ---------- */
{
const fig=$('#rift'),cap=$('#cap7'),W=1000,H=820;
const figure=(x,y,robe,head,extra='')=>`<g transform="translate(${x},${y})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M-26,0L-18,-92H18L26,0Z" fill="${robe}"/><circle cy="-108" r="16" fill="#e8c9a4"/>${head}${extra}</g>`;
const cracks=[[372,0],[446,1],[536,2],[606,3],[500,4],[470,5]].map(([x,s])=>`<path class="crk" data-c="${s}" d="M${x},404l${s%2?-8:8},10l${s%2?10:-10},9l${s%2?-6:6},10" fill="none" stroke="#2b1d0e" stroke-width="${s>3?4:3}"/>`).join('');
$('svg',fig).innerHTML=`<rect width="${W}" height="${H}" fill="url(#skyG)"/>
 <path d="M322,820L332,440Q500,480 668,440L678,820Z" fill="#7d6b52" opacity=".3"/><path d="M322,820L332,640Q500,690 668,640L678,820Z" fill="#7d6b52" opacity=".3"/><path d="M340,800Q500,780 660,800" stroke="#7fa3bb" stroke-width="14" fill="none"/>
 <g id="span7" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"><path d="M300,404H700V432H300Z" fill="#cdbd9c"/><path d="M318,432Q500,540 682,432Z" fill="#bfae8a"/>
  <path d="M340,404v28M380,404v28M420,404v28M460,404v28M540,404v28M580,404v28M620,404v28M660,404v28" stroke="#9c8a68" stroke-width="2"/>
  <path d="M300,404v-22h400v22" fill="none" stroke="#9c8a68" stroke-width="4"/>${cracks}</g>
 <path d="M0,820V392L70,382L190,396L322,404L338,820Z" fill="#b7a27a" stroke="${INK}" stroke-width="2.6"/>
 <path d="M1000,820V392L930,382L810,396L678,404L662,820Z" fill="#b7a27a" stroke="${INK}" stroke-width="2.6"/>
 <g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
  <path d="M30,394V300h150v94z" fill="#e2d6bb"/><path d="M30,300l75,-40 75,40z" fill="#8a2453"/>
  <path d="M120,394V196h56v198z" fill="#e9dcc0"/><path d="M116,196q32,-60 64,0z" fill="#5d6b78"/><path d="M148,140v-20M140,128h16" stroke-width="2.5"/>
  <path d="M60,350h14v22h-14zM90,350h14v22h-14zM140,240h16v26h-16z" fill="#3a2a20"/>
  <path d="M780,394V292h150v102z" fill="#efe3c8"/><path d="M770,292l85,-50 85,50z" fill="#efe3c8"/><path d="M800,394v-60M830,394v-60M880,394v-60M910,394v-60" stroke-width="6" stroke="#9c8a68"/>
  <path d="M936,394V200h40v194z" fill="#e2d6bb"/><path d="M930,200l26,-44 26,44z" fill="#8a2453"/></g>
 ${figure(262,398,'#2b2b2b','<path d="M-15,-116a16,16 0 0 1 30,0" fill="#3a2a20"/>')}
 ${figure(728,398,'#f7f2e6','<path d="M-14,-118q-2,-34 14,-46q16,12 14,46z" fill="#fbf7ee"/><path d="M-13,-126h26M-12,-138h24M-9,-150h18" stroke="#e2b648" stroke-width="3"/>','<path d="M-20,-86h40v24h-40z" fill="#b3261e"/>')}
 <g class="fire" id="fire7" stroke="${INK}" stroke-width="2"><path d="M170,398l60,-14M172,384l58,14" stroke="#6b4527" stroke-width="9" stroke-linecap="round"/>
  <path class="fl" d="M200,384q-22,-30 0,-70q4,26 16,30q8,-20 4,-38q26,30 6,78z" fill="#f0a020"/><path class="fl" d="M204,382q-10,-18 2,-38q4,14 10,16q4,-10 2,-20q14,18 2,42z" fill="#ffd84a"/>
  <path d="M224,330l14,-6 4,12 -14,6z" fill="#fffaf0" stroke-width="1.4"/></g>`;
$('.ov',fig).innerHTML=`<span class="lbx" style="${at([0,0,W,H],[150,96])}">Wittenberg<small>Luther</small></span><span class="lbx" style="${at([0,0,W,H],[860,110])}">Rome<small>Pope Leo X</small></span>`;
const S=[
 {lab:'1518',sm:'Oct',h:'Augsburg: the cardinal',p:'At Augsburg the pope’s legate, Cardinal Cajetan, examines Luther for three days and orders him to recant. Luther refuses, and slips out of the city by night.'},
 {lab:'1519',sm:'Jul',h:'Leipzig: the debate',p:'In a public debate at Leipzig, the theologian Johann Eck drives Luther to say that popes and church councils can err, and that some of Jan Hus’s teachings were truly Christian. Now he can be called a heretic, like Hus.'},
 {lab:'1520',sm:'Jun',h:'The bull “Arise, O Lord”',p:'Pope Leo X issues the bull <i>Exsurge Domine</i>. It condemns 41 statements from Luther’s writings and gives him 60 days to recant, or be excommunicated.'},
 {lab:'1520',sm:'Aug–Nov',h:'Three books',p:'Luther answers with three books. <i>To the Christian Nobility of the German Nation</i> asks the princes to reform the Church; <i>On the Babylonian Captivity of the Church</i> attacks the sacraments as Rome had shaped them; <i>On the Freedom of a Christian</i> explains faith alone.'},
 {lab:'1520',sm:'10 Dec',h:'The bull in the fire',p:'Outside the Elster Gate of Wittenberg, before a crowd of students, Luther throws the bull into a bonfire, along with books of the Church’s law.'},
 {lab:'1521',sm:'3 Jan',h:'Excommunicated',p:'With the bull <i>Decet Romanum Pontificem</i>, Leo X excommunicates Luther. The bridge to Rome is down: there is no way back.'}];
track($('#track7'),S,i=>{
  $$('.crk',fig).forEach(c=>c.classList.toggle('on',+c.dataset.c<=i));
  $('#fire7').classList.toggle('on',i===4);
  $('#span7').classList.toggle('fall',i===5);
  say(cap,{yr:`${S[i].sm} ${S[i].lab}`,h:S[i].h,p:S[i].p});
},$('#play7'));
}

/* ---------- slide 8: to Worms and the Wartburg ---------- */
{
/* a closer view than D.v.de: lon 6.6 to 14.4, lat 48.9 to 53.2 */
const [x0,y0]=ll(6.6,53.2),[x1,y1]=ll(14.4,48.9),vb=[x0,y0,f1(x1-x0),f1(y1-y0)];
const fig=$('#m8'),cap=$('#cap8'),ov=$('.ov',fig),C=D.C,sw=f1(vb[2]/220);
const R=[[C.wittenberg,C.leipzig,ll(11.81,51.15),C.erfurt,ll(10.7,50.95),ll(10.32,50.98),ll(9.6,50.55),C.frankfurt,ll(8.36,49.86),C.worms],
 [C.worms,ll(8.36,49.86),C.frankfurt,ll(8.75,50.33),ll(9.71,50.87),ll(10.27,50.89),C.altenstein,C.wartburg],
 [C.wartburg,C.erfurt,ll(11.59,50.93),ll(12.5,51.12),C.leipzig,C.wittenberg]];
buildMap(fig,vb,'',R.map((r,i)=>`<path class="route" id="r8${i}" pathLength="1" stroke-width="${sw}" d="${route(r)}"/>`).join(''));
ov.innerHTML=`<span class="lb sea" style="${at(vb,ll(11.75,52.6))}">Elbe</span><span class="lb sea" style="${at(vb,ll(7.25,50.55))}">Rhine</span><span class="lb sea opt" style="${at(vb,ll(9.0,50.25))}">Main</span>`+
 `<span class="lb reg opt" style="${at(vb,ll(13.3,50.85))}">Saxony</span><span class="lb reg opt" style="${at(vb,ll(10.7,51.35))}">Thuringia</span>`+
 mk('wittenberg','Wittenberg','l','cap')+mk('leipzig','Leipzig','r')+mk('erfurt','Erfurt','r')+mk('wartburg','Wartburg','l')+mk('frankfurt','Frankfurt','r')+mk('worms','Worms','l');
placeMk(ov,vb);
const S=[
 {lab:'1521',sm:'Apr',route:[0],show:['leipzig','erfurt','frankfurt','worms'],yr:'April 1521',h:'Summoned to Worms',p:'The emperor summons Luther to the Diet at Worms and promises him safe conduct. Crowds greet him on the road, and at Erfurt he preaches to a packed church.'},
 {lab:'1521',sm:'17 Apr',route:[0],show:['worms'],yr:'17–18 April 1521',h:'Before the emperor',p:'Shown a pile of his books, Luther is asked whether he will take back what they say. He asks for a day to think. Next day he refuses, unless he is convinced by Scripture or by clear reason.'},
 {lab:'1521',sm:'4 May',route:[0,1],show:['frankfurt','wartburg'],yr:'4 May 1521',h:'“Kidnapped”',p:'On the way home, riders seize Luther in the forest near Altenstein. It is a rescue staged by his own prince, Frederick the Wise, who hides him in the Wartburg castle above Eisenach.'},
 {lab:'1521',sm:'25 May',route:[0,1],show:['wartburg','worms'],yr:'25 May 1521',h:'An outlaw',p:'The Edict of Worms declares Luther an outlaw and bans his books. At the Wartburg he lives in disguise as “Junker Jörg”, Knight George, and lets his beard grow.'},
 {lab:'1522',sm:'winter',route:[0,1],show:['wartburg'],yr:'Winter 1521–22',h:'The New Testament in German',p:'In about eleven weeks Luther translates the New Testament from the Greek, using the edition Erasmus had printed. He writes plain German, the kind spoken at home and in the market.'},
 {lab:'1522',sm:'Mar',route:[0,1,2],show:['erfurt','leipzig','wittenberg'],yr:'March 1522',h:'Back to Wittenberg',p:'Against his prince’s advice, Luther returns to Wittenberg to calm the unrest that had broken out in his absence, and preaches a week of sermons for patience.'},
 {lab:'1522',sm:'Sep',route:[0,1,2],show:['wittenberg'],yr:'September 1522',h:'The September Testament',p:'The New Testament is printed at Wittenberg, with woodcuts from Lucas Cranach’s workshop. A second edition follows in December. The whole Bible in Luther’s German is printed in 1534.'}];
let last=-1;
track($('#track8'),S,i=>{
  const s=S[i];
  R.forEach((_,k)=>{const p=$('#r8'+k,fig),newest=k===s.route[s.route.length-1]&&(last<0||!S[last].route.includes(k));
    if(!s.route.includes(k)){p.setAttribute('class','route');return}
    if(newest&&!RM){p.setAttribute('class','route');p.getBoundingClientRect();requestAnimationFrame(()=>p.setAttribute('class','route on'))}
    else p.setAttribute('class','route done');
  });
  $$('.mk',ov).forEach(m=>{const c=m.dataset.c;if(c==='wittenberg')return;const seen=S.slice(0,i+1).some(t=>t.show.includes(c));m.classList.toggle('gone',!seen);m.classList.toggle('new',s.show.includes(c));m.classList.toggle('past',seen&&!s.show.includes(c))});
  last=i;
  say(cap,{yr:s.yr,h:s.h,p:s.p});
},$('#play8'));
}

/* ---------- slide 9: who pays the town's tax ---------- */
{
const fig=$('#tax'),cap=$('#cap9'),W=1000,H=980;
const X=[100,245,390,535,680,870],NAMES=['Council','Merchants','Students','Craftsmen','Traders','Clergy'];
const COL=['#8a2453','#3f6aa0','#2f5ea8','#a0703a','#5f8a3a','#5a4636'];
const bearer=(x,i)=>`<g class="bear" data-b="${i}" style="transform-box:fill-box;transform-origin:50% 100%"><g transform="translate(${x},900)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">
 <path d="M-26,0L-20,-108H20L26,0Z" fill="${COL[i]}"/><circle cy="-128" r="18" fill="#e8c9a4"/>${i===5?'<circle cy="-140" r="7" fill="#e8c9a4" stroke="none"/><path d="M-18,-132a18,18 0 0 1 36,0" fill="none" stroke="#6b5a48" stroke-width="5"/>':''}
 <path class="up" d="M-18,-100L-24,-150M18,-100L24,-150" stroke="${COL[i]}" stroke-width="11" stroke-linecap="round" fill="none"/>
 ${i===5?`<path class="fold" d="M-18,-96Q0,-74 18,-96" stroke="${COL[i]}" stroke-width="11" stroke-linecap="round" fill="none"/>`:''}</g></g>`;
const sack=i=>`<g class="sack" data-s="${i}"><path d="M-22,0q-8,-26 8,-36l-6,-8h40l-6,8q16,10 8,36z" fill="#c9a24a" stroke="${INK}" stroke-width="2"/><path d="M-8,-18h16" stroke="#8a6a24" stroke-width="3"/></g>`;
$('svg',fig).innerHTML=paper(W,H)+`<rect width="${W}" height="140" fill="#dde7ee" opacity=".6"/>
 <g data-k="council" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M30,460V250h170v210z" fill="#e9d2b0"/><path d="M30,250l20,-30h20v-24h20v-24h30v24h20v24h20l20,30z" fill="#e9d2b0"/><path d="M96,172V96h38v76z" fill="#e2d6bb"/><path d="M92,96l23,-40 23,40z" fill="#8a2453"/><circle cx="115" cy="130" r="13" fill="#fffaf0"/><path d="M115,130v-8M115,130h6" stroke-width="2"/><path d="M95,460v-50q20,-26 40,0v50z" fill="#6b4527"/><path d="M50,300h30v34h-30zM150,300h30v34h-30z" fill="#9fb7cc"/></g>
 <g data-k="merch" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M212,460V230l38,-50 38,50v230z" fill="#d9a66b"/><path d="M292,460V250l38,-46 38,46v210z" fill="#b9cfe0"/>${[230,260,310,340].map(x=>`<path d="M${x},300h18v24h-18zM${x},360h18v24h-18z" fill="#fff6dc"/>`).join('')}</g>
 <g data-k="stud" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M380,460V260h150v200z" fill="#ead9b8"/><path d="M380,260l75,-50 75,50z" fill="#c9b58e"/>${[404,442,480].map(x=>`<path d="M${x},420v-90q12,-18 24,0v90z" fill="#9fb7cc"/>`).join('')}</g>
 <g data-k="craft" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M540,460V270l75,-60 75,60v190z" fill="#f3ead6"/><path d="M540,330h150M540,400h150M590,270v190M640,270v190" stroke="#7a5530" stroke-width="5"/><path d="M690,300h26v34h-26z" fill="#e2b648"/><path d="M698,318l10,-8" stroke-width="3"/></g>
 <g data-k="trade" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M700,460v-80h96v80" fill="none"/><path d="M694,380l10,-36h80l16,36z" fill="#c94a3a"/><path d="M714,380v-36M734,380v-36M754,380v-36M774,380v-36" stroke="#fffaf0" stroke-width="7"/><path d="M706,420h84v14h-84z" fill="#a6784a"/>${[720,742,764].map(x=>`<circle cx="${x}" cy="412" r="8" fill="#e8a040"/>`).join('')}</g>
 <g data-k="clergy" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M810,460V290h170v170z" fill="#f2e7cf"/><path d="M810,290l85,-60 85,60z" fill="#d6c8a8"/><path d="M930,290V130h40v160z" fill="#e9dcc0"/><path d="M926,130l24,-78 24,78z" fill="#8a2453"/><path d="M870,460v-60q24,-30 48,0v60z" fill="#6b4527"/><path d="M830,330v36M852,330v36M940,190v30" stroke="#6b5a48" stroke-width="6"/></g>
 <path d="M0,460H1000V520H0Z" fill="#d8c9a4"/><path d="M0,520H1000" stroke="${INK}" stroke-width="2"/>
 <g id="load9"><rect id="plank9" x="40" y="734" width="700" height="18" rx="4" fill="#8a6338" stroke="${INK}" stroke-width="2.4" style="transform-box:fill-box;transform-origin:0 50%;transition:transform .9s"/>${Array.from({length:14},(_,i)=>sack(i)).join('')}</g>
 ${X.map(bearer).join('')}
 <path d="M0,900H1000" stroke="${INK}" stroke-width="2.4"/>`;
const ovH=`<span class="lbx" style="${at([0,0,W,H],[500,575])}">Who carries the town’s taxes?</span>`+X.map((x,i)=>`<span class="lbx sm" style="${at([0,0,W,H],[x,i%2?956:924])}">${NAMES[i]}</span>`).join('');
$('.ov',fig).innerHTML=ovH;
const STACK={exempt:[3,3,3,3,2,0],pay:[3,2,2,2,2,3]};
function load(mode){
  const pay=mode==='pay',dy=pay?0:16;let n=0;
  STACK[mode].forEach((c,k)=>{for(let j=0;j<c;j++){const s=$(`[data-s="${n++}"]`,fig);s.style.transform=`translate(${X[k]+(j%2?14:-14)*(c>2?1:0)}px,${734+dy-j*34}px)`}});
  $('#plank9').style.transform=`translateY(${dy}px) scaleX(${pay?1.314:1})`;
  $$('.bear',fig).forEach(b=>{const i=+b.dataset.b,clergy=i===5;b.style.transform=clergy?(pay?'scaleY(1)':'translateY(0)'):`scaleY(${pay?1:.89})`;
    const up=$('.up',b);if(clergy){up.style.opacity=pay?1:0;$('.fold',b).style.opacity=pay?0:1}});
}
const P=[
 {k:'council',x:115,y:216,h:'The council',p:'A small group of rich families, an oligarchy, ran each imperial city. The city answered to the emperor alone, not to a prince, and guarded its freedoms carefully.'},
 {k:'merch',x:290,y:200,h:'Merchants',p:'Rich merchants sat on the council or married into its families. The clergy’s exemptions meant they, and everyone else, paid more.'},
 {k:'stud',x:455,y:230,h:'Students',p:'University towns were full of students, often the first to read and pass on Luther’s pamphlets.'},
 {k:'craft',x:615,y:236,h:'Craftsmen',p:'Craftsmen in their guilds were the largest group in a town. Many read the new pamphlets, or heard them read aloud, and pressed the council for change.'},
 {k:'trade',x:748,y:326,h:'Small traders',p:'Shopkeepers and small traders felt every tax. Monasteries that brewed or sold goods free of tax competed with them.'},
 {k:'clergy',x:870,y:250,h:'The clergy',p:'Priests, monks and nuns claimed freedom from the town’s taxes and courts, though they owned houses and land inside the walls. Where a town turned Protestant, the clergy were often made to become citizens, paying taxes like everyone else.'}];
const tp=taps(fig,P,[0,0,W,H],p=>{focus(fig,p.k);say(cap,p)});
const MODE={exempt:{h:'Clergy pay nothing',p:'With the clergy exempt, the whole tax fell on everyone else. Tap the numbered buildings to meet the groups, then press <b>Clergy pay too</b>.'},
 pay:{h:'Clergy pay too',p:'When a town turned Protestant, the load was shared. Nuremberg adopted the Reformation in 1525 and Strasbourg abolished the Mass in 1529; about two-thirds of the imperial cities followed.'}};
opts($('#tax9'),v=>{load(v);tp.clear();focus(fig,null);say(cap,MODE[v])});
load('exempt');say(cap,MODE.exempt);
}

/* ---------- slide 10: the Peasants' War ---------- */
{
const fig=$('#m10'),cap=$('#cap10'),vb=D.v.de,ov=$('.ov',fig);
const REG={pw24:0,pwSw:1,pwWu:2,pwFr:2,pwAl:2,pwTh:2,pwTy:3};
buildMap(fig,vb,Object.keys(REG).map(k=>rg(k,'var(--hot)','gone')).join(''));
ov.innerHTML=lab(vb,ll(6.6,54.6),'North Sea')+lab(vb,ll(13.4,54.95),'Baltic Sea')+
 `<span class="lb reg opt" style="${at(vb,ll(7.6,47.25))}">Black Forest</span><span class="lb reg" style="${at(vb,ll(9.8,48.45))}">Swabia</span><span class="lb reg" style="${at(vb,ll(10.2,50.1))}">Franconia</span><span class="lb reg" style="${at(vb,ll(11.0,51.8))}">Thuringia</span><span class="lb reg" style="${at(vb,ll(6.6,48.4))}">Alsace</span><span class="lb reg" style="${at(vb,ll(12.0,47.0))}">Tyrol</span>`+
 mk('wittenberg','Luther, Wittenberg','t','cap')+mk('stuhlingen','Stühlingen','l')+mk('memmingen','Memmingen','r')+mk('boblingen','Böblingen','t','war')+mk('frankenhausen','Frankenhausen','r','war')+mk('zabern','Zabern','l','war');
placeMk(ov,vb);
const MK={stuhlingen:0,memmingen:1,boblingen:3,frankenhausen:3,zabern:3};
const S=[
 {lab:'1524',sm:'Jun',h:'The first risings',p:'Peasants at Stühlingen, near the Black Forest, refuse their lord’s demands. Through the summer and autumn, risings spread across the Black Forest and the Hegau.'},
 {lab:'1525',sm:'Mar',h:'The Twelve Articles',p:'In Upper Swabia, peasant bands meet at Memmingen and agree the Twelve Articles: each community to choose its own pastor, tithes to be used fairly, serfdom to end, and woods, meadows and common land to be given back. The articles are printed and spread fast.'},
 {lab:'1525',sm:'Apr',h:'A third of Germany',p:'The revolt spreads to Württemberg, Franconia, Alsace and Thuringia. Bands of thousands sack monasteries and storm castles. At Weinsberg, on Easter Sunday, rebels kill a count and his knights.'},
 {lab:'1525',sm:'May',h:'Crushed',p:'The princes’ armies, with mercenaries, cavalry and guns, destroy the peasant bands: at Böblingen on 12 May, at Frankenhausen on 15 May, where the preacher Thomas Müntzer is captured, and near Zabern in Alsace. Luther’s pamphlet against the peasants appears this month.'},
 {lab:'1526',sm:'to',aria:'1525 to 1526',h:'The end',p:'Fighting goes on in the Tyrol and around Salzburg into 1526. As many as 100,000 peasants have been killed, and almost nothing in the Twelve Articles is granted.'}];
track($('#track10'),S,i=>{
  /* full colour for the newest areas, paler for older ones: colours rather than opacity, so overlapping areas do not show darker */
  const PALE='color-mix(in srgb,var(--hot) 45%,var(--land))';
  $$('.rgn',fig).forEach(p=>{const s=REG[p.dataset.r];p.classList.toggle('gone',s>i);p.style.fill=(i===4?p.dataset.r==='pwTy':s===i)?'var(--hot)':PALE});
  $$('.mk',ov).forEach(m=>{const s=MK[m.dataset.c];if(s===undefined)return;m.classList.toggle('gone',s>i);m.classList.toggle('new',s===i)});
  say(cap,{yr:i===4?'1525–1526':`${S[i].sm} ${S[i].lab}`,h:S[i].h,p:S[i].p});
},$('#play10'));
}

/* ---------- slide 11: whose realm, his religion ---------- */
{
const fig=$('#realm'),cap=$('#cap11'),W=1000,H=1000;
const T=[
 {id:'A',name:'Duchy',d:'M40,60L470,40L500,300L260,380L30,330Z',r:[250,170],lay:1,info:'Ruled by a duke. In 1529 the dukes of Brunswick-Lüneburg were among the six protesting princes.'},
 {id:'B',name:'Electorate',d:'M470,40L960,60L970,330L720,380L500,300Z',r:[730,165],lay:1,info:'Ruled by one of the seven princes who elected the emperor. Electoral Saxony, Luther’s protector, led the Lutheran princes.'},
 {id:'C',name:'County',d:'M30,330L260,380L300,640L40,700Z',r:[150,480],lay:1,info:'A small state ruled by a count. The Empire held hundreds of little states like this.'},
 {id:'D',name:'Landgraviate',d:'M260,380L500,300L720,380L700,620L300,640Z',r:[490,440],lay:1,info:'Ruled by a landgrave, like Philip of Hesse, a leader of the Protestant princes.'},
 {id:'E',name:'Prince-bishopric',d:'M720,380L970,330L960,700L700,620Z',r:[840,480],lay:0,info:'Ruled by a bishop who was also a prince. Under the Peace of Augsburg a bishop who turned Protestant had to give up his lands, so most of these stayed Catholic.'},
 {id:'G',name:'Margraviate',d:'M40,700L300,640L700,620L960,700L960,960L40,960Z',r:[210,790],lay:1,info:'Ruled by a margrave, like George of Brandenburg-Ansbach, one of the six protesting princes.'},
 {id:'F',name:'Imperial city',d:'M560,725a95,95 0 1 1 -0.1,0Z',r:[560,800],lay:0,city:1,info:'A city under the emperor alone, run by its own council. Fourteen imperial cities joined the protest at Speyer. In 1555, where both faiths were already practised in a city, both could continue.'}];
const ICON={lay:`<path d="M-20,8l-4,-24 12,10 12,-18 12,18 12,-10 -4,24z" fill="#e2b648" stroke="${INK}" stroke-width="2"/>`,
 bishop:`<path d="M-15,14V-6Q-15,-24 0,-32Q15,-24 15,-6V14z" fill="#fbf7ee" stroke="${INK}" stroke-width="2"/><path d="M0,-28v38M-9,-8h18" stroke="#e2b648" stroke-width="3"/>`,
 city:`<path d="M-22,14V-12h10v-8h8v8h8v-8h8v8h10v26z" fill="#e9dcc0" stroke="${INK}" stroke-width="2"/><path d="M-5,14v-10h10v10" fill="#6b4527" stroke="${INK}" stroke-width="1.5"/>`};
const OFF=[[-54,62],[-18,62],[18,62],[54,62],[-54,92],[-18,92],[18,92],[54,92]];
const home=(t,j)=>t.city?[t.r[0]+[-40,-13,13,40][j%4],t.r[1]+(j<4?34:58)]:[t.r[0]+OFF[j][0],t.r[1]+OFF[j][1]];
$('svg',fig).innerHTML=paper(W,H)+T.map(t=>`<path class="st" data-t="${t.id}" d="${t.d}" style="fill-opacity:.38" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')+
 `<circle cx="560" cy="820" r="95" fill="none" stroke="#8a7a5c" stroke-width="7" stroke-dasharray="14 8"/>`+
 T.map(t=>`<g transform="translate(${t.r[0]},${t.r[1]})"><circle r="34" class="badge" data-t="${t.id}" stroke="${INK}" stroke-width="3"/>${t.city?ICON.city:t.lay?ICON.lay:ICON.bishop}</g>`).join('')+
 T.map(t=>Array.from({length:8},(_,j)=>`<circle class="dot" data-t="${t.id}" data-j="${j}" r="10" stroke="${INK}" stroke-width="2" style="transform:translate(${home(t,j)[0]}px,${home(t,j)[1]}px)"/>`).join('')).join('')+
 `<g class="swd" id="swd11" transform="translate(630,330)"><path d="M-40,-40l80,80M40,-40l-80,80" stroke="#1c1726" stroke-width="14" stroke-linecap="round"/><path d="M-40,-40l80,80M40,-40l-80,80" stroke="#e9eef2" stroke-width="7" stroke-linecap="round"/><path d="M14,40l-30,0M-14,40l30,0" stroke="#6b4527" stroke-width="10"/></g>`;
$('.ov',fig).innerHTML=T.map(t=>`<span class="lbx" style="${at([0,0,W,H],t.city?[560,700]:[t.r[0],t.r[1]-62])}">${t.name}</span>`).join('');
const START={A:'C',B:'L',C:'C',D:'C',E:'C',G:'C',F:'C'};
const S=[
 {lab:'1525',set:{B:'L'},h:'The princes begin',p:'In 1525 Albert of Hohenzollern turns the lands of the Teutonic Knights into the Duchy of Prussia, outside the Empire: the first Lutheran state. Inside the Empire the Elector of Saxony sets up a Lutheran church in his lands, and other princes follow.'},
 {lab:'1529',set:{A:'L',B:'L',D:'L',G:'L',F:'L'},h:'The protest at Speyer',p:'The Diet of Speyer orders the Edict of Worms to be enforced. Six princes and fourteen imperial cities sign a formal protest, and from it comes the name “Protestants”.'},
 {lab:'1530',set:{A:'L',B:'L',D:'L',G:'L',F:'L'},h:'The Augsburg Confession',p:'At the Diet of Augsburg the Lutherans present their beliefs to Charles V in the Augsburg Confession, written by Luther’s colleague Philip Melanchthon. The emperor rejects it.'},
 {lab:'1546',sm:'to 1547',set:{A:'L',B:'L',D:'L',G:'L',F:'L'},war:1,h:'The emperor strikes',p:'The Protestant princes had formed the Schmalkaldic League in 1531. In 1546 Charles V goes to war against it; in 1547 he wins at Mühlberg and captures the Elector of Saxony and the Landgrave of Hesse. But he cannot make Germany Catholic again.'},
 {lab:'1555',set:{A:'L',B:'L',D:'L',G:'L',F:'B'},free:1,h:'The Peace of Augsburg',p:'Each ruler may choose Lutheran or Catholic for his state, and his subjects must follow, or leave: <i>cuius regio, eius religio</i>. Calvinists are left out until 1648. Tap a numbered ruler to choose.'}];
let faith={...START},base={...START},free=false;
const FILL={L:'var(--luth)',C:'var(--cath)',B:'url(#pMix)'};
function paint(){
  T.forEach(t=>{const f=faith[t.id];$(`.st[data-t=${t.id}]`,fig).style.fill=FILL[f];$(`.badge[data-t=${t.id}]`,fig).style.fill=FILL[f]});
  const slots={};
  T.forEach(t=>{
    const f=faith[t.id],was=base[t.id],moved=free&&f!==was&&f!=='B';
    $$(`.dot[data-t=${t.id}]`,fig).forEach(d=>{
      const j=+d.dataset.j;let pos=home(t,j),col=f==='B'?(j%2?'L':'C'):f;
      if(moved&&j>=6){
        col=was;const dest=T.filter(u=>u!==t&&!u.city&&faith[u.id]===was).sort((a,b)=>Math.hypot(a.r[0]-t.r[0],a.r[1]-t.r[1])-Math.hypot(b.r[0]-t.r[0],b.r[1]-t.r[1]))[0];
        if(dest){const s=slots[dest.id]=(slots[dest.id]||0)+1;pos=[dest.r[0]-54+36*((s-1)%4),dest.r[1]+122+22*Math.floor((s-1)/4)]}
      }
      d.style.fill=FILL[col];d.style.transform=`translate(${pos[0]}px,${pos[1]}px)`;
    });
  });
}
let si=0;
const tp=taps(fig,T.map(t=>({x:t.r[0]+60,y:t.r[1]-6,h:t.name,t})),[0,0,W,H],(p)=>{
  const t=p.t;
  if(free&&t.lay){faith[t.id]=faith[t.id]==='L'?'C':'L';paint();
    say(cap,{who:'1555 · '+t.name,h:`The ruler chooses: ${faith[t.id]==='L'?'Lutheran':'Catholic'}`,p:`His people follow. ${faith[t.id]!==base[t.id]?'Those who will not are allowed to sell up and move to a state of their own faith: watch two of them leave.':'Everyone is back home.'}`});return}
  say(cap,{who:t.lay?'Ruled by a prince':t.city?'Ruled by its council':'Ruled by a bishop',h:t.name,p:t.info+(free&&!t.lay?' This one cannot be switched.':'')});
});
track($('#track11'),S,i=>{
  si=i;const s=S[i];free=!!s.free;faith={...START,...s.set};base={...faith};
  $('#swd11').classList.toggle('on',!!s.war);tp.clear();paint();
  say(cap,{yr:s.sm?`${s.lab}–1547`:s.lab,h:s.h,p:s.p});
},$('#play11'));
}

/* ---------- slide 12: Europe about 1600 ---------- */
{
const fig=$('#m12'),cap=$('#cap12'),vb=D.v.eu,ov=$('.ov',fig);
const G=[['east','cath'],['hre','cath'],['france','cath'],['iberia','cath'],['italy','cath'],['ire','cath'],['luthDE','luth'],['wurt','luth'],['palat','calv'],['dutch','calv'],['swissP','calv'],['bohem','mix luth cath'],['hung','mix calv cath'],['hug','mix calv cath'],['gbE','angl'],['gbS','calv'],['scand','luth'],['prussia','luth'],['livonia','luth']];
const FILL={cath:'var(--cath)',luth:'var(--luth)',calv:'var(--calv)',angl:'var(--angl)'};
const fillOf=(k,g)=>k==='bohem'?'url(#pMix)':/mix/.test(g)?'url(#pHug)':FILL[g];
const svg=buildMap(fig,vb,G.map(([k,g])=>`<path class="rgn" data-r="${k}" data-g="${g}" d="${D.R[k]}" style="fill:${fillOf(k,g)}"/>`).join(''),
 `<path class="arrow calvOnly" id="ne12" d="${curve(ll(-4.6,51.0),ll(-10.9,48.6),.12)}" style="opacity:0"/>`);
$('#ne12',svg).setAttribute('marker-end',`url(#${svg.dataset.ah})`);
const P=['wittenberg','zurich','geneva','london','edinburgh','copenhagen'];
ov.innerHTML=lab(vb,ll(3.2,56.3),'North Sea')+lab(vb,ll(-8.3,45.2),'Atlantic<br>Ocean','sea atl')+lab(vb,ll(5.6,39.2),'Mediterranean Sea')+
 [[ll(0.4,45.1),'Huguenots'],[ll(-2.4,53.0),'Puritans'],[ll(-4.6,58.1),'Presbyterians'],[ll(6.0,53.3),'Reformed']].map(([p,t])=>`<span class="lb tag off calvOnly" style="${at(vb,p)};--c:var(--calv)">${t}</span>`).join('')+
 `<span class="offmap calvOnly opt" style="${at(vb,ll(-6.0,47.0))};opacity:0">to New England:<br>Congregationalists</span>`;
placeMk(ov,vb);
const NOTE=[
 {who:'Lutheran',h:'Wittenberg: Luther',p:'Lutheranism spread through northern Germany and, with the backing of their kings, to Denmark, Norway, Sweden and Finland, and along the Baltic. Its churches were run under the princes.'},
 {who:'Reformed',h:'Zurich: Zwingli',p:'Huldrych Zwingli began preaching reform in Zurich in 1519. Zurich, Bern and Basel turned Protestant, while the central cantons stayed Catholic. In 1531 the two sides fought at Kappel, where Zwingli was killed.'},
 {who:'Calvinist',h:'Geneva: Calvin',p:'Calvin came to Geneva in 1536, was expelled in 1538, and returned in 1541 to lead its church until his death in 1564. His academy, opened in 1559, trained pastors for France, Scotland, the Netherlands and beyond.'},
 {who:'Anglican',h:'England: a national church',p:'Henry VIII broke with Rome in 1534, for reasons of state and of marriage. The Church of England kept bishops and much of the old ceremony. The next slide tells its story.'},
 {who:'Presbyterian',h:'Scotland: John Knox',p:'John Knox, who had lived in Calvin’s Geneva, led the Scottish Reformation. In 1560 the Scottish Parliament broke with the pope. The church came to be run not by bishops but by elders, or presbyters.'},
 {who:'Lutheran',h:'Scandinavia: the kings decide',p:'In Sweden, King Gustav Vasa broke with Rome from 1527; in Denmark and Norway, Christian III made the Lutheran church the state church in 1536–37. The crown took over the Church’s lands.'}];
/* the tap points sit on the places themselves */
/* Geneva's point nudged south-west, away from Zurich's */
const tp=taps(fig,P.map((c,i)=>{const [x,y]=c==='geneva'?ll(5.7,45.85):D.C[c];return {x,y,...NOTE[i]}}),vb,p=>say(cap,p));
const MODE={all:{h:'Europe about 1600',p:'Each colour is a branch of Christianity. Tap a number for the reformer or ruler behind it, or show one branch at a time.'},
 luth:{who:'Lutheran',h:'Lutheran',p:'Northern Germany, Scandinavia and the Baltic lands. Its churches were run by the princes and kings.'},
 calv:{who:'Calvinist',h:'Calvinist, or Reformed',p:'Switzerland, Scotland, the northern Netherlands, the Palatinate, much of Hungary, and the Huguenots of France. Calvinists took different names in different countries; English Puritans carried their faith to New England in America, where they were called Congregationalists.'},
 angl:{who:'Anglican',h:'Anglican',p:'The Church of England, with the monarch at its head: Protestant in belief, with bishops and some of the old ceremony.'},
 cath:{who:'Catholic',h:'Catholic',p:'Spain, Portugal, Italy, France, Ireland, Poland, and much of southern Germany and Austria, where the Counter Reformation won ground back.'}};
const key=g=>`<span><i style="--c:${FILL[g]}"></i>${{luth:'Lutheran',calv:'Calvinist',angl:'Anglican',cath:'Catholic'}[g]}</span>`;
$('#key12').innerHTML=['luth','calv','angl','cath'].map(key).join('')+'<span><i style="background:repeating-linear-gradient(45deg,var(--luth) 0 3px,var(--cath) 3px 7px)"></i>Mixed</span>';
opts($('#br12'),v=>{
  $$('.rgn',fig).forEach(p=>p.classList.toggle('dim',v!=='all'&&!p.dataset.g.split(' ').includes(v)));
  $('.atl',ov).classList.toggle('off',v==='calv');
  $$('.calvOnly',fig).forEach(e=>{if(e.classList.contains('lb')){e.classList.toggle('off',v!=='calv');e.classList.toggle('on',v==='calv')}else e.style.opacity=v==='calv'?1:0});
  tp.clear();say(cap,MODE[v]);
});
say(cap,MODE.all);
}

/* ---------- slide 13: the Tudors ---------- */
{
const fig=$('#tudor'),cap=$('#cap13'),W=1000,H=1080;
const SKIN='#efcfae';
function bust(id,x,y,r,o){
  const u=r/100,c=`c13${id}`;
  const head={cap:`<ellipse cx="0" cy="${-40*u}" rx="${44*u}" ry="${14*u}" fill="#1e1e1e"/><path d="M${20*u},${-48*u}q${30*u},${-18*u} ${46*u},${-4*u}" stroke="#fff" stroke-width="${6*u}" fill="none"/>`,
   gable:`<path d="M${-38*u},${30*u}V${-22*u}L0,${-60*u}L${38*u},${-22*u}V${30*u}H${26*u}V${-14*u}L0,${-40*u}L${-26*u},${-14*u}V${30*u}Z" fill="#262626" stroke="#e2b648" stroke-width="${3*u}"/>`,
   french:`<path d="M${-36*u},${14*u}Q${-44*u},${-56*u} 0,${-54*u}Q${44*u},${-56*u} ${36*u},${14*u}L${28*u},${12*u}Q${30*u},${-40*u} 0,${-40*u}Q${-30*u},${-40*u} ${-28*u},${12*u}Z" fill="#1e1e1e"/><path d="M${-30*u},${-14*u}Q0,${-58*u} ${30*u},${-14*u}" stroke="#e2b648" stroke-width="${4*u}" fill="none"/>`,
   eliz:`<path d="M${-40*u},${10*u}Q${-46*u},${-60*u} 0,${-56*u}Q${46*u},${-60*u} ${40*u},${10*u}Q${30*u},${-30*u} 0,${-36*u}Q${-30*u},${-30*u} ${-40*u},${10*u}Z" fill="#c4502a"/><path d="M${-16*u},${-54*u}l${8*u},${-16*u} ${8*u},${10*u} ${8*u},${-10*u} ${8*u},${16*u}z" fill="#e2b648"/>`}[o.head];
  return `<g class="med" data-m="${id}"><clipPath id="${c}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
   <circle cx="${x}" cy="${y}" r="${r}" fill="${o.bg}"/>
   <g clip-path="url(#${c})"><g transform="translate(${x},${y})" stroke="${INK}" stroke-width="${2*u}">
    <path d="M${-80*u},${110*u}Q${-76*u},${48*u} 0,${42*u}Q${76*u},${48*u} ${80*u},${110*u}Z" fill="${o.dress}"/>
    ${o.ruff?`<ellipse cx="0" cy="${40*u}" rx="${36*u}" ry="${12*u}" fill="#fbf7ee"/>`:`<path d="M${-22*u},${44*u}Q0,${60*u} ${22*u},${44*u}" fill="none" stroke="#e2b648" stroke-width="${5*u}"/>`}
    <ellipse cx="0" cy="${-6*u}" rx="${27*u}" ry="${34*u}" fill="${SKIN}"/>
    ${o.beard?`<path d="M${-27*u},${-4*u}Q${-28*u},${40*u} 0,${42*u}Q${28*u},${40*u} ${27*u},${-4*u}Q${14*u},${18*u} 0,${16*u}Q${-14*u},${18*u} ${-27*u},${-4*u}Z" fill="#a0582c"/>`:''}
    <path d="M${-10*u},${-10*u}h.1M${10*u},${-10*u}h.1" stroke-width="${5*u}" stroke-linecap="round"/><path d="M${-6*u},${12*u}q${6*u},${3*u} ${12*u},0" fill="none" stroke-width="${2*u}"/>
    ${head}${o.pend?`<circle cx="0" cy="${62*u}" r="${7*u}" fill="#e2b648"/>`:''}
   </g></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c9a24a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r+4}" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
}
const M={henry:[500,170,108,{bg:'#e6d3a8',dress:'#8a2453',head:'cap',beard:1}],
 cath:[180,450,84,{bg:'#e9dcc0',dress:'#6b2d3a',head:'gable'}],anne:[500,450,84,{bg:'#e9dcc0',dress:'#3b3b5c',head:'french',pend:1}],jane:[820,450,84,{bg:'#e9dcc0',dress:'#7a5530',head:'gable'}],
 mary:[180,710,80,{bg:'#f0e2c8',dress:'#7a2030',head:'french'}],eliz:[500,710,80,{bg:'#f0e2c8',dress:'#f4efe2',head:'eliz',ruff:1}],edw:[820,710,80,{bg:'#f0e2c8',dress:'#8a2453',head:'cap'}]};
$('svg',fig).innerHTML=paper(W,H)+`<g stroke="${INK}" stroke-width="3" fill="none"><path d="M500,278V330M180,330H820M180,330V366M500,330V366M820,330V366M180,534V630M500,534V630M820,534V630"/></g>`+
 Object.entries(M).map(([k,[x,y,r,o]])=>bust(k,x,y,r,o)).join('')+
 `<path d="M340,1010A160,160 0 0 1 500,850" fill="none" stroke="#c4603f" stroke-width="34"/><path d="M500,850A160,160 0 0 1 660,1010" fill="none" stroke="#4a63b0" stroke-width="34"/>
 <path d="M500,850v20M387,897l14,14M613,897l-14,14" stroke="#fffaf0" stroke-width="4"/>
 <g id="needle13"><path d="M500,1004L494,1010L500,880L506,1010Z" fill="${INK}"/></g><circle cx="500" cy="1010" r="14" fill="#e2b648" stroke="${INK}" stroke-width="3"/>`;
const NM={henry:['Henry VIII','reigned 1509–47'],cath:['Catherine of Aragon','married 1509'],anne:['Anne Boleyn','married 1533'],jane:['Jane Seymour','married 1536'],mary:['Mary I','reigned 1553–58'],eliz:['Elizabeth I','reigned 1558–1603'],edw:['Edward VI','reigned 1547–53']};
$('.ov',fig).innerHTML=Object.entries(M).map(([k,[x,y,r]])=>`<span class="lbx" style="${at([0,0,W,H],[x,y+r+30])}">${NM[k][0]}<small>${NM[k][1]}</small></span>`).join('')+
 `<span class="lbx" style="${at([0,0,W,H],[250,1000])}">Catholic</span><span class="lbx" style="${at([0,0,W,H],[750,1000])}">Protestant</span>`+
 `<span class="lbx" id="head13" style="${at([0,0,W,H],[500,1056])};font-size:14px"></span>`;
const PEOPLE={henry:'King from 1509. He married six times in all; three of his wives are shown here, the mothers of his three children who reigned.',
 cath:'Daughter of Ferdinand and Isabella of Spain, and aunt of the Emperor Charles V. Married to Henry for 24 years; of their children only Mary lived.',
 anne:'Married Henry in 1533, once he had broken with Rome to be free of Catherine. Mother of Elizabeth. Executed in 1536.',
 jane:'Married Henry in 1536. She died in 1537, days after giving birth to Edward, his only legitimate son.',
 mary:'Catherine’s daughter, a devout Catholic like her mother.',eliz:'Anne Boleyn’s daughter, the last of the Tudors.',edw:'Jane Seymour’s son: king at nine, dead at fifteen.'};
const hi=ks=>{fig.classList.add('reign');$$('.med',fig).forEach(m=>m.classList.toggle('hi',ks.includes(m.dataset.m)))};
const tp=taps(fig,Object.entries(M).map(([k,[x,y,r]])=>({k,x:x+r*.74,y:y-r*.74,h:NM[k][0]})),[0,0,W,H],p=>{hi([p.k]);say(cap,{who:NM[p.k][1],h:NM[p.k][0],p:PEOPLE[p.k]})});
const S=[
 {lab:'1509',sm:'Henry',who:['henry','cath'],a:-72,head:'the Pope',yr:'1509',h:'Henry VIII, a Catholic king',p:'Henry marries Catherine of Aragon, his brother Arthur’s widow. In 1521 the pope even names him “Defender of the Faith” for a book he wrote against Luther.'},
 {lab:'1534',sm:'Henry',who:['henry','anne'],a:-38,head:'the King',yr:'1529–1536',h:'The break with Rome',p:'Wanting a son, and refused an annulment, Henry has Parliament cut England’s ties to Rome. The Act of Supremacy of 1534 makes him Supreme Head of the Church of England, and from 1536 the monasteries are closed and their lands sold. Its beliefs stay largely Catholic.'},
 {lab:'1547',sm:'Edward',who:['edw'],a:68,head:'the King',yr:'1547–1553',h:'Edward VI: a Protestant boy king',p:'Edward is nine when he becomes king, and his councillors are Protestants. Services are now in English, from the Book of Common Prayer (1549), and priests may marry.'},
 {lab:'1553',sm:'Mary',who:['mary'],a:-72,head:'the Pope',yr:'1553–1558',h:'Mary I: back to Rome',p:'Mary restores the pope’s authority and the Latin Mass, and marries Philip of Spain. Nearly 300 Protestants are burned as heretics, among them Archbishop Thomas Cranmer.'},
 {lab:'1559',sm:'Elizabeth',who:['eliz'],a:26,head:'the Queen, as Supreme Governor',yr:'1558–1603',h:'Elizabeth I: the middle way',p:'Elizabeth’s settlement of 1559 makes her Supreme Governor of the Church of England. The church is Protestant in belief but keeps bishops and some old ceremony, and asks for outward conformity rather than prying into consciences.'}];
track($('#track13'),S,i=>{
  const s=S[i];hi(s.who);tp.clear();
  $('#needle13').style.transform=`rotate(${s.a}deg)`;$('#head13').innerHTML=`Head of the Church: ${s.head}`;
  say(cap,{yr:s.yr,h:s.h,p:s.p});
});
}

/* ---------- slide 14: the Counter Reformation ---------- */
{
const fig=$('#trent'),cap=$('#cap14'),W=1000,H=460,AX=340;
const X=y=>f1(60+(y-1530)*880/36);
const EV=[
 {y:1534,hy:64,ic:'ihs',t:'Jesuits',yr:'1534',h:'A new pope, a new society',p:'Paul III becomes pope. In Paris, Ignatius of Loyola and six companions vow to serve God together: the beginning of the Society of Jesus.'},
 {y:1540,hy:196,ic:'seal',t:'Approved',yr:'1540',h:'The Jesuits approved',p:'Paul III approves the Society of Jesus. By Ignatius’s death in 1556 it has about a thousand members, and its schools are spreading fast.'},
 {y:1542,hy:64,ic:'key',t:'Inquisition',yr:'1542',h:'The Roman Inquisition',p:'Paul III sets up the Roman Inquisition, a board of cardinals to try cases of heresy.'},
 {y:1554,hy:64,ic:'mitre',t:'Trent',yr:'1545–1563',h:'The Council of Trent',p:'Bishops and theologians meet at Trent, an imperial city on the road from Italy to Germany, in three periods: 1545–47, 1551–52 and 1562–63. Protestants were invited, but no agreement was reached.'},
 {y:1559,hy:196,ic:'book',t:'Index',yr:'1559',h:'The Index of Forbidden Books',p:'Pope Paul IV publishes a list of books Catholics may not read. Among them are all the works of Luther, Calvin and Erasmus.'},
 {y:1562,hy:64,ic:'flame',t:'Teresa',yr:'1562',h:'Teresa of Ávila',p:'Teresa opens her first convent of “discalced”, or barefoot, Carmelite nuns at Ávila, living in poverty and prayer. With John of the Cross she later reforms the friars too.'}];
const IC={ihs:`<text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#8a2453" style="font-family:var(--display)">IHS</text>`,seal:`<circle r="13" fill="#b3261e"/><path d="M-6,0h12M0,-6v12" stroke="#f2c8b8" stroke-width="3"/>`,
 key:`<circle cx="-7" cy="0" r="7" fill="none" stroke="${INK}" stroke-width="3"/><path d="M0,0h16M10,0v7M15,0v5" stroke="${INK}" stroke-width="3"/>`,
 mitre:`<path d="M-11,13V-3Q-11,-16 0,-21Q11,-16 11,-3V13z" fill="#fbf7ee" stroke="${INK}" stroke-width="2"/><path d="M0,-18v28" stroke="#e2b648" stroke-width="3"/>`,
 book:`<path d="M-13,-12h26v24h-26z" fill="#6b4527"/><path d="M-8,-7l16,14M8,-7l-16,14" stroke="#e9dcc0" stroke-width="3"/>`,flame:`<path d="M0,12q-12,-6 -4,-18q2,8 6,8q2,-10 -2,-16q14,10 8,22q-2,4 -8,4z" fill="#f0a020"/>`};
$('svg',fig).innerHTML=paper(W,H)+`<path d="M40,${AX}H960" stroke="${INK}" stroke-width="3"/>`+
 [1530,1535,1540,1545,1550,1555,1560,1565].map(y=>`<path d="M${X(y)},${AX-6}v12" stroke="${INK}" stroke-width="2"/>`).join('')+
 `<g data-k="trent">${[[1545,1547],[1551,1552],[1562,1563]].map(([a,b])=>`<rect x="${X(a)}" y="${AX-12}" width="${f1(X(b+1)-X(a))}" height="24" rx="5" fill="#8a2453"/>`).join('')}</g>`+
 EV.map((e,i)=>`<g data-k="e${i}"><path d="M${X(e.y)},${e.hy+22}V${AX-12}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 4"/><circle cx="${X(e.y)}" cy="${e.hy}" r="24" fill="#fbf5e6" stroke="${INK}" stroke-width="2.4"/><g transform="translate(${X(e.y)},${e.hy})">${IC[e.ic]}</g></g>`).join('');
$('.ov',fig).innerHTML=[1530,1540,1550,1560].map(y=>`<span class="lbx sm" style="${at([0,0,W,H],[X(y),AX+34])}">${y}</span>`).join('')+
 `<span class="lbx sm" style="${at([0,0,W,H],[f1((+X(1545)+ +X(1564))/2),AX+80])};color:#8a2453">Council of Trent, in three periods</span>`;
taps(fig,EV.map((e,i)=>({...e,k:'e'+i,lab:e.t,x:+X(e.y),y:e.hy+58})),[0,0,W,H],p=>{focus(fig,p.k==='e3'?['e3','trent']:p.k);say(cap,p)});
const ROWS=[
 ['The Bible alone is the authority.','The Church is the final judge of what the Bible means, together with its tradition.','def'],
 ['Faith alone saves.','Grace, through faith and the works of faith: “faith without works is dead”.','def'],
 ['Indulgences must go.','Indulgences are valid, but all money-making from them must stop.','def ref'],
 ['Saints, relics and images are idolatry.','Pilgrimages, saints, relics and holy images are good and right.','def'],
 ['The clergy are ignorant and worldly.','Seminaries to train priests; no luxury, no posts for relatives, and bishops must live in their dioceses.','ref'],
 ['The Church has lost its spirit.','New orders, Jesuits, Capuchins and Discalced Carmelites; mystics; and missions to Asia and the New World.','ref']];
const board=$('#board14');
board.insertAdjacentHTML('beforeend',ROWS.map(([q,a,k],i)=>`<button class="row" data-i="${i}" data-kind="${k}" aria-expanded="false"><span class="q">${q}</span><span class="a">Tap to see Trent’s answer</span><span class="mark"></span></button>`).join(''));
board.addEventListener('click',e=>{const b=e.target.closest('.row');if(!b)return;const [q,a,k]=ROWS[+b.dataset.i];
  b.setAttribute('aria-expanded','true');$('.a',b).textContent=a;
  say(cap,{who:k==='ref'?'Reformed':k==='def'?'Defended':'Defended and reformed',h:q.replace(/\.$/,'')+'?',p:'Trent’s answer: '+a})});
opts($('#kind14'),v=>{$$('.row',board).forEach(b=>{const on=v!=='none'&&b.dataset.kind.split(' ').includes(v);b.classList.toggle('marked',on);$('.mark',b).textContent=v==='def'?'Defended':'Reformed';
  if(on&&b.getAttribute('aria-expanded')!=='true'){b.setAttribute('aria-expanded','true');$('.a',b).textContent=ROWS[+b.dataset.i][1]}});
  say(cap,v==='def'?{h:'Defended',p:'On doctrine Trent gave no ground: the Church’s authority over the Bible, faith and works, the sacraments, saints and images all stood.'}:v==='ref'?{h:'Reformed',p:'On practice Trent cleaned house: trained priests, bishops at home in their dioceses, no selling of indulgences, and new orders full of zeal.'}:DEF14)});
const DEF14={yr:'1534–1563',h:'The Catholic answer',p:'Tap the numbered events on the timeline. Then tap each Protestant claim below to see how Trent answered it.'};
say(cap,DEF14);
}

/* ---------- slide 15: France ---------- */
{
const fig=$('#m15'),cap=$('#cap15'),vb=D.v.fr,ov=$('.ov',fig),C=D.C;
const svg=buildMap(fig,vb,rg('france','var(--cath)')+rg('hug','url(#pHug)','gone'),
 `<g id="arr15" style="opacity:0;transition:opacity .6s">${[[ll(0.6,45.9),C.london,-.15],[ll(1.2,46.6),ll(5.0,51.45),-.1],[ll(2.2,45.6),ll(9.0,49.4),.12],[ll(3.0,44.9),C.geneva,-.12]].map(([a,b,k])=>`<path class="arrow" d="${curve(a,b,k)}"/>`).join('')}</g>`);
$$('#arr15 path',svg).forEach(p=>p.setAttribute('marker-end',`url(#${svg.dataset.ah})`));
ov.innerHTML=lab(vb,ll(-4.2,45.3),'Bay of<br>Biscay')+lab(vb,ll(-2.5,50.0),'English Channel')+lab(vb,ll(5.0,42.6),'Mediterranean')+
 `<span class="lb reg big" style="${at(vb,ll(2.6,47.3))}">France</span>`+
 mk('paris','Paris','r','cap')+mk('wassy','Wassy','r')+mk('nantes','Nantes','l')+mk('larochelle','La Rochelle','l')+mk('montauban','Montauban','l')+mk('nimes','Nîmes','r')+mk('geneva','Geneva','r')+
 `<span class="offmap arr15" style="${at(vb,ll(-0.2,51.2))};opacity:0">England</span><span class="offmap arr15" style="${at(vb,ll(5.2,51.15))};opacity:0">Dutch Republic</span><span class="offmap arr15" style="${at(vb,ll(7.6,49.45))};opacity:0">Prussia</span>`;
placeMk(ov,vb);
const S=[
 {lab:'1534',show:['paris','geneva'],h:'The Affair of the Placards',p:'Posters attacking the Mass appear in Paris and other towns, one even on the door of King Francis I’s bedchamber. The king turns against the Protestants, and Calvin is among those who flee abroad.'},
 {lab:'1562',show:['paris','wassy','geneva','larochelle','montauban','nimes'],hug:1,h:'The wars begin',p:'By now perhaps a tenth of the French are Huguenots, many of them nobles. In March 1562 the Duke of Guise’s men kill Huguenots at worship in Wassy, and the first war begins.'},
 {lab:'1572',show:['paris','larochelle','montauban','nimes'],hug:1,h:'St Bartholomew’s Day',p:'On 24 August 1572 Catholic mobs begin killing Huguenots in Paris, and the massacre spreads to other towns. Thousands die.'},
 {lab:'1589',show:['paris','larochelle','montauban','nimes'],hug:1,h:'A Huguenot king',p:'Henry of Navarre, leader of the Huguenots, inherits the crown as Henry IV. Catholic Paris will not accept a Protestant king; in 1593 he becomes a Catholic, and in 1594 he enters Paris.'},
 {lab:'1598',show:['paris','nantes','larochelle','montauban','nimes'],hug:1,h:'The Edict of Nantes',p:'Henry IV grants the Huguenots freedom of worship in many places, equal rights to hold office, and fortified towns of their own, such as La Rochelle.'},
 {lab:'1685',show:['paris','larochelle'],hug:.4,arr:1,h:'The Edict revoked',p:'Louis XIV revokes the Edict of Nantes. Some 200,000 Huguenots flee abroad, to the Dutch Republic, England, Prussia and Switzerland, taking their skills with them.'},
 {lab:'1789',show:['paris'],hug:.4,h:'Equal citizens',p:'The Declaration of the Rights of Man and of the Citizen promises that no one shall be troubled for their opinions, even religious ones. Protestants become equal citizens.'}];
track($('#track15'),S,i=>{
  const s=S[i];
  const h=$('[data-r=hug]',svg);h.classList.toggle('gone',!s.hug);h.style.opacity=s.hug?s.hug:'';
  $('[data-r=france]',svg).style.fillOpacity='.5';
  $$('.mk',ov).forEach(m=>m.classList.toggle('gone',!s.show.includes(m.dataset.c)));
  $('#arr15',svg).style.opacity=s.arr?1:0;$$('.arr15',ov).forEach(e=>e.style.opacity=s.arr?1:0);
  say(cap,{yr:s.lab,h:s.h,p:s.p});
},$('#play15'));
}

/* ---------- slide 16: the Thirty Years' War ---------- */
{
const fig=$('#m16'),cap=$('#cap16'),vb=D.v.war,ov=$('.ov',fig),C=D.C;
const svg=buildMap(fig,vb,rg('hre','#d9b96a')+rg('dutch','var(--calv)','gone')+rg('swiss','var(--calv)','gone'),
 `<path class="edge" d="${D.R.hre}" clip-path="url(#landClip)"/><g id="arr16">${[[C.copenhagen,C.lutter,.1,1],[C.stockholm,C.peenemunde,-.12,2],[C.paris,ll(7.6,49.2),-.1,3]].map(([a,b,k,s])=>`<path class="arrow" data-s="${s}" d="${curve(a,b,k)}" style="opacity:0"/>`).join('')}</g>`);
$$('#arr16 path',svg).forEach(p=>p.setAttribute('marker-end',`url(#${svg.dataset.ah})`));
$('[data-r=hre]',svg).style.fillOpacity='.45';
ov.innerHTML=lab(vb,ll(3.8,56.2),'North Sea')+lab(vb,ll(19.6,56.6),'Baltic Sea')+
 `<span class="lb reg big" style="${at(vb,ll(9.6,49.2))}">Holy Roman Empire</span><span class="lb reg" style="${at(vb,ll(14.8,58.7))}">Sweden</span><span class="lb reg" style="${at(vb,ll(2.4,47.0))}">France</span><span class="lb reg opt" style="${at(vb,ll(19.5,52.0))}">Poland–Lithuania</span>`+
 `<span class="lb tag off d48" style="${at(vb,ll(3.6,54.0))};--c:var(--calv)">Dutch Republic</span><span class="lb tag off d48" style="${at(vb,ll(8.0,46.35))};--c:var(--calv)">Swiss</span>`+
 mk('vienna','Vienna','r','cap')+mk('prague','Prague','r','war')+mk('copenhagen','Copenhagen','r')+mk('lutter','Lutter','l','war')+mk('stockholm','Stockholm','l')+mk('peenemunde','Peenemünde','r')+mk('magdeburg','Magdeburg','r','war')+mk('lutzen','Lützen','r','war')+mk('paris','Paris','b')+mk('rocroi','Rocroi','l','war')+mk('munster','Münster','l')+mk('osnabruck','Osnabrück','t');
placeMk(ov,vb);
const MK={prague:0,copenhagen:1,lutter:1,stockholm:2,peenemunde:2,magdeburg:2,lutzen:2,paris:3,rocroi:3,munster:4,osnabruck:4};
const S=[
 {lab:'1618',h:'Prague: the war begins',p:'Protestant nobles of Bohemia throw two of the emperor’s officials out of a window of Prague Castle, the “Defenestration of Prague”, and rebel. In 1620 the emperor’s army crushes them at the White Mountain.'},
 {lab:'1625',h:'Denmark joins',p:'Christian IV, the Lutheran king of Denmark, invades to help the Protestants, is beaten at Lutter in 1626 and makes peace in 1629. The emperor, now at his height, orders Church lands taken since 1552 to be handed back.'},
 {lab:'1630',h:'Sweden lands',p:'Gustavus Adolphus of Sweden lands on the Baltic coast with a new, disciplined army. He wins at Breitenfeld in 1631 but is killed at Lützen in 1632. Magdeburg is sacked in 1631, and most of its people die.'},
 {lab:'1635',h:'Catholic France joins the Protestants',p:'Cardinal Richelieu, chief minister of Catholic France, declares war on Spain and fights the Habsburgs alongside Sweden. The war is now about power more than faith; in 1643 the French beat the Spanish at Rocroi. Armies live off the land, and Germany is ruined.'},
 {lab:'1648',h:'The Peace of Westphalia',p:'After years of talks, peace is signed at Osnabrück, with Sweden, and at Münster, with France and between Spain and the Dutch. The Dutch Republic and the Swiss Confederation are recognised as independent of the Empire.'}];
track($('#track16'),S,i=>{
  $$('.mk',ov).forEach(m=>{const s=MK[m.dataset.c];if(s===undefined)return;m.classList.toggle('gone',s>i);m.classList.toggle('past',s<i);m.classList.toggle('new',s===i)});
  $$('#arr16 path',svg).forEach(p=>p.style.opacity=+p.dataset.s===i?1:0);
  ['dutch','swiss'].forEach(k=>$(`[data-r=${k}]`,svg).classList.toggle('gone',i<4));
  $$('.d48',ov).forEach(e=>{e.classList.toggle('off',i<4);e.classList.toggle('on',i===4)});
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play16'));
}

/* ---------- slide 17: the tree of results ---------- */
{
const fig=$('#tree'),cap=$('#cap17'),W=1000,H=1000;
const F=[
 {k:'rel',x:180,y:110,lab:'National churches',h:'National churches',p:'Churches run by each country, like the Church of England or the Lutheran churches of the German states and Scandinavia, took the place of one Church under Rome.'},
 {k:'pol',x:500,y:110,lab:'Nation-states',h:'Nation-states',p:'Rulers who threw off the pope’s claims became masters in their own lands, free of religious authority. The Peace of Westphalia made sovereign states the basis of the international order.'},
 {k:'eco',x:820,y:110,lab:'Capitalism',h:'Capitalism',p:'In 1905 the sociologist Max Weber argued, in <i>The Protestant Ethic and the Spirit of Capitalism</i>, that Calvinist hard work and thrift helped make modern capitalism.'},
 {k:'rel',x:180,y:270,lab:'Church weakened',h:'A weaker Church',p:'The Church lost much of the moral and political power it had held as the chief institution of the Middle Ages, and Rome’s influence shrank.'},
 {k:'pol',x:500,y:270,lab:'Nationalism',h:'Nationalism',p:'National churches, and services and Bibles in the people’s own language, strengthened the sense of belonging to a nation.'},
 {k:'eco',x:820,y:270,lab:'Work as a calling',h:'The dignity of work',p:'Every honest job, not only the priest’s or the monk’s, could be a calling from God and add to the common good.'},
 {k:'rel',x:180,y:430,lab:'Faith renewed',h:'Christianity renewed',p:'The Counter Reformation purged many abuses and made the Catholic Church more attractive to the people again.'},
 {k:'pol',x:500,y:430,lab:'Liberty',h:'Political liberty',p:'If a tyrant could be resisted for God’s sake, so could a king. The English Revolution of the 17th century and the American Revolution of the 18th drew on this idea.'},
 {k:'int',x:820,y:430,lab:'Individualism',h:'Individualism',p:'Each believer faced God directly, with no priest between: a religious individualism to match the intellectual individualism of the Renaissance.'},
 {k:'int',x:180,y:590,lab:'Schools',h:'Schools and universities',p:'Protestants wanted everyone to read the Bible; Catholics wanted well-trained priests and Jesuit schools. Both founded schools, colleges and universities.'},
 {k:'int',x:500,y:590,lab:'Enlightenment',h:'The Enlightenment',p:'Once people had questioned the pope, they could question other authorities too. The thinkers of the 18th-century Enlightenment built on that habit.'},
 {k:'cost',x:820,y:590,lab:'Division and war',who:'A cost',h:'Division and war',p:'Christendom split into hostile camps. Persecution and the wars of religion destroyed peace, social harmony and the Christian unity of Europe.'}];
const branch=f=>`<path d="M500,700C500,${f1((700+f.y)/2+40)} ${f.x},${f1((700+f.y)/2+60)} ${f.x},${f.y+22}" fill="none" stroke="${f.k==='cost'?'#4a3624':'#7a5530'}" stroke-width="${f.y<200?10:14}" stroke-linecap="round"/>`;
const leaves=f=>f.k==='cost'?Array.from({length:6},(_,i)=>`<path d="M${f.x-60+i*22},${f.y+50+(i%2)*14}l${i%2?-10:10},-14" stroke="#4a3624" stroke-width="4"/>`).join(''):
 [[-70,-10,40],[70,-6,44],[-30,-36,36],[34,-40,40],[0,24,38],[-64,26,30],[66,28,32]].map(([dx,dy,r])=>`<circle cx="${f.x+dx}" cy="${f.y+dy}" r="${r}" fill="${f.k==='rel'?'#9cbf7a':f.k==='pol'?'#86b07a':f.k==='eco'?'#a9c47c':'#91b88c'}" opacity=".75"/>`).join('');
$('svg',fig).innerHTML=paper(W,H)+`<path d="M0,930Q500,890 1000,930V1000H0Z" fill="#d8c9a4"/>`+
 F.map(f=>`<g data-k="${f.k}">${branch(f)}</g>`).join('')+F.map(f=>`<g data-k="${f.k}">${leaves(f)}</g>`).join('')+
 `<path d="M444,990Q472,860 470,690L530,690Q528,860 556,990Z" fill="#7a5530" stroke="${INK}" stroke-width="2.4"/>
 <path d="M452,972q-60,10 -120,30M548,972q60,10 120,30M470,980q-20,12 -40,22M530,980q20,12 40,22" stroke="#7a5530" stroke-width="10" fill="none" stroke-linecap="round"/>
 <rect x="440" y="840" width="120" height="52" rx="8" fill="#fbf5e6" stroke="${INK}" stroke-width="2.4"/>`;
$('.ov',fig).innerHTML=`<span class="lbx" style="${at([0,0,W,H],[500,866])}">1517</span>`;
const tp=taps(fig,F,[0,0,W,H],p=>{focus(fig,p.k);say(cap,{who:p.who||{rel:'Religion',pol:'Politics',eco:'Economy',int:'Ideas'}[p.k],h:p.h,p:p.p})});
const AREA={all:{h:'Gains and costs',p:'The Reformation had positive and negative, direct and indirect results. Tap any label on the tree, or show one kind at a time.'},
 rel:{h:'Religion',p:'The Church was weakened and national churches rose, yet Christianity was renewed by the Counter Reformation.'},
 pol:{h:'Politics',p:'Free, secular nation-states, nationalism, and a religious case for resisting tyrants.'},
 eco:{h:'Economy',p:'A new respect for work and money-making, which gave capitalism fresh energy.'},
 int:{h:'Ideas',p:'Religious individualism, a flood of schools and universities, and the habit of questioning authority that led on to the Enlightenment.'},
 cost:{h:'Costs',p:'A divided Christendom, persecution and wars that destroyed the peace and unity of Europe.'}};
opts($('#area17'),v=>{tp.clear();focus(fig,v==='all'?null:v);tp.btns.forEach((b,i)=>b.classList.toggle('dim',v!=='all'&&F[i].k!==v));say(cap,AREA[v])});
say(cap,AREA.all);
}

/* ---------- slide 18: Renaissance or Reformation? ---------- */
{
const cap=$('#cap18');
const Q=[
 ['Revitalised intellectual life.','ren','The Renaissance revitalised intellectual life; the Reformation marked a new outlook in religious life.'],
 ['Wanted to restore the spirit of early Christianity.','ref','The Reformation looked back to the first Christians; the Renaissance to the wisdom of ancient Greece and Rome.'],
 ['Was not started by any single person.','ren','No one person started the Renaissance; the Reformation was begun by a monk, Martin Luther.'],
 ['Had ordinary people of religion as its followers.','ref','The Reformation drew ordinary believers; the Renaissance was led by an elite circle of scholars.'],
 ['Had Humanism as a value.','both','Both did. The Renaissance prepared the way for the Reformation and its spirit of enquiry led to attacks on questionable practices, in religion too.'],
 ['Began in the 16th century in Germany.','ref','The Reformation began in Germany in 1517; the Renaissance in Italy, in the 14th century.'],
 ['Aimed to reinvigorate the wisdom of ancient times.','ren','The Renaissance revived the classics of Greece and Rome.'],
 ['Divided Europe along Protestant and Catholic lines.','ref','The Reformation led to schism, a divided Europe and wars of religion; the Renaissance did not divide society.'],
 ['Had an elite circle of scholars as its proponents.','ren','Renaissance humanists were a learned few, often with rich patrons.'],
 ['Began in Italy.','ren','The Renaissance began in the Italian city-states, in the 14th century.'],
 ['Was begun by a monk.','ref','Martin Luther, an Augustinian monk and professor at Wittenberg.']];
const qs=$('#qs18'),qn=$('#qn18'),sc=$('#score18'),btns=$$('#quiz18 .qb button'),nx=$('#next18');
let q=0,right=0,done=0,answered=false;
const NM={ren:'Renaissance',ref:'Reformation',both:'Both'};
function show(){
  answered=false;qn.textContent=`Statement ${q+1} of ${Q.length}`;qs.textContent=Q[q][0];
  btns.forEach(b=>{b.disabled=false;b.className=''});sc.textContent=done?`${right} of ${done} right`:'Which one does it describe?';
  nx.textContent=q===Q.length-1?'Start again':'Next statement';
}
btns.forEach(b=>b.addEventListener('click',()=>{
  if(answered)return;answered=true;done++;const [,a,why]=Q[q],ok=b.dataset.v===a;if(ok)right++;
  btns.forEach(x=>{x.disabled=true;if(x.dataset.v===a)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
  sc.textContent=`${right} of ${done} right`;
  say(cap,{who:ok?'Right':'Not quite',h:NM[a],p:why});
}));
nx.addEventListener('click',()=>{if(q===Q.length-1){q=0;right=0;done=0}else q++;show();say(cap,{h:'Renaissance or Reformation?',p:'Pick the one each statement describes. Some fit both.'})});
show();say(cap,{h:'Renaissance or Reformation?',p:'Read the comparison above, then test yourself: pick the one each statement describes. Some fit both.'});
}

Story.start({slug:'the-reformation',
 names:['Introduction','Background','Early critics','Five causes','Luther','95 Theses','Rome answers','Worms','The towns','Peasants’ War','The princes','Zwingli and Calvin','England','Counter Reformation','France','Westphalia','Impact','Compared','Quick recall'],
 recall:[
  ['When and how did the Reformation begin?','On 31 October 1517, when Martin Luther published his Ninety-Five Theses against the sale of indulgences, at Wittenberg.'],
  ['What was an indulgence?','A grant by the pope remitting the punishment of sins in purgatory. Johann Tetzel sold them in Germany to raise money for St Peter’s in Rome.'],
  ['Sola fide, sola gratia, sola scriptura?','Faith alone, grace alone, Scripture alone: the heart of Luther’s teaching.'],
  ['Who was called the “morning star of the Reformation”?','John Wycliffe of Oxford (14th century), whose followers were the Lollards.'],
  ['What happened at the Diet of Worms, 1521?','Luther refused to recant before Charles V. The Edict of Worms (25 May 1521) made him an outlaw and banned his books.'],
  ['Where did Luther translate the New Testament?','At the Wartburg castle, where Frederick III, Elector of Saxony, hid him in 1521–22.'],
  ['Where does the name “Protestant” come from?','From the protest of six princes and the imperial cities at the Diet of Speyer, 1529.'],
  ['The three stages of the German Reformation?','The Urban Reformation, the Peasants’ War (1524–25) and the Princes’ Reformation (from 1525).'],
  ['What did the Peace of Augsburg (1555) decide?','Cuius regio, eius religio: each prince chose the religion of his state, Lutheran or Catholic.'],
  ['What is predestination?','Calvin’s teaching that God has chosen some people for salvation and others for damnation.'],
  ['Which act made Henry VIII head of the Church of England?','The Act of Supremacy, 1534.'],
  ['What began the Counter Reformation, and when?','The Council of Trent, called by Pope Paul III, which met from 1545 to 1563.'],
  ['Who founded the Jesuits, and when?','Ignatius of Loyola and six companions, in 1534. The pope approved the order in 1540.'],
  ['What did the Edict of Nantes (1598) do?','Henry IV gave the Huguenots substantial religious and political freedom.'],
  ['What ended the Reformation?','The Peace of Westphalia, 1648, signed at Münster and Osnabrück, which ended the Thirty Years’ War.'],
  ['Who linked Protestantism with capitalism?','Max Weber, in The Protestant Ethic and the Spirit of Capitalism.']]});
}
