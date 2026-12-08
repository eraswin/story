/* The Industrial Revolution: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D.e: Europe and Britain, Lambert conformal conic; D.w: the world, Miller;
   each with views v, regions R2 and places C). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const E=D.e,W=D.w;
/* the projections of map-data.js: a longitude and latitude in each frame */
const llE=(lon,lat)=>{const t=E.n*(lon-E.L0)*Math.PI/180,r=E.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),E.n);return [f1(E.R*r*Math.sin(t)+E.xo),f1(E.R*(r*Math.cos(t)-E.rt))]};
const MR=d=>1.25*Math.log(Math.tan(Math.PI/4+.4*d*Math.PI/180))*180/Math.PI;
const MT=MR(W.top);
const llW=(lon,lat)=>[f1((lon+180)*W.K),f1((MT-MR(lat))*W.K)];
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
  ov.insertAdjacentHTML('beforeend',points.map((p,i)=>`<button class="hs${p.lab?' pill':''}" data-i="${i}" aria-pressed="false" aria-label="${(p.lab||p.n||i+1)}: ${p.h}" style="${at(vb,[p.x,p.y])}"><span>${p.lab||p.n||i+1}</span></button>`).join(''));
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
    timer=setInterval(()=>{if(cur>=steps.length-1){stop();return}go(cur+1)},RM?3600:3000);
  });
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();go(+b.dataset.i)});
  Story.onLeave(stop);
  go(0);
  return {go,stop};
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
    /* bring the new picture into view (the page scrolls, not the deck) */
    const top=$('.pic',sl).getBoundingClientRect().top;if(top<0)window.scrollBy({top:top-8,behavior:RM?'auto':'smooth'});
    const b=$('.nextstep',cap);if(b)b.focus({preventScroll:true});
  });
  return {go:T.go,cur:()=>cur};
}
/* SVG animations (SMIL) in a figure run only while it is on screen */
function liveSvg(fig){const s=$('svg',fig);new IntersectionObserver(([e])=>e.isIntersecting?s.unpauseAnimations():s.pauseAnimations()).observe(fig);return s}
/* a drawn picture: viewBox, aspect ratio and content */
function scene(fig,w,h,svg){
  fig.style.aspectRatio=`${w}/${h}`;
  const s=$('svg',fig);s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=svg;return [0,0,w,h];
}
const lbx=(vb,pt,t,cls='')=>`<span class="lbx ${cls}" style="${at(vb,pt)}">${t}</span>`;

/* ---------- maps ---------- */
$('#landE').setAttribute('d',E.land);$('#landW').setAttribute('d',W.land);
/* a map frame: its projection, markers, labels and routes */
function frame(F){
  const ll=F===E?llE:llW,id=F===E?'E':'W';
  const pt=c=>typeof c==='string'?F.C[c]:ll(...c);
  return {F,ll,pt,
    P:(...a)=>a.map(pt),
    /* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
    build(fig,vb,under='',over=''){
      fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;
      const svg=$('svg',fig),ah='ah'+fig.id,s=f1(vb[2]/55);
      svg.setAttribute('viewBox',vb.join(' '));
      svg.innerHTML=`<defs><marker id="${ah}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${s}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" style="fill:var(--hot)"/></marker></defs>`+
       `<rect class="seaR" x="-5000" y="-5000" width="12000" height="12000"/><use href="#land${id}" class="land"/><g clip-path="url(#clip${id})"><g class="rgns">${under}</g></g><path class="lake" d="${F.lakes}"/><path class="riv" d="${F.rivers}"/><use href="#land${id}" class="coast" style="stroke-width:${(vb[2]/750).toFixed(3)}"/>${over}`;
      return svg;
    },
    rg:(k,fill,cls='')=>`<path class="rgn ${cls}" data-r="${k}" d="${F.R2[k]}" style="fill:${fill}"/>`,
    /* a marker at a place (or a longitude and latitude); a = which side its name sits (r, l, t, b) */
    mk:(c,t,a='r',cls='',k='')=>`<span class="mk ${cls} a-${a}"${k?` data-k="${k}"`:''} data-p="${pt(c)}"><i></i>${t?`<em>${t}</em>`:''}</span>`,
    lab:(vb,c,t,cls='sea',k='')=>`<span class="lb ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
    off:(vb,c,t,cls='',k='')=>`<span class="offmap ${cls}"${k?` data-k="${k}"`:''} style="${at(vb,pt(c))}">${t}</span>`,
    place:(ov,vb)=>$$('[data-p]',ov).forEach(m=>place(m,vb,m.dataset.p.split(',').map(Number)))
  };
}
const FE=frame(E),FW=frame(W);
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
/* the markers and labels of a step: shown if their key is listed */
function marks(ov,show,prev=[]){
  $$('.mk[data-k]',ov).forEach(m=>{const k=m.dataset.k;m.classList.toggle('gone',!show.includes(k));m.classList.toggle('new',show.includes(k)&&!prev.includes(k))});
  $$('.lb[data-k],.offmap[data-k]',ov).forEach(m=>{const on=show.includes(m.dataset.k);m.classList.toggle('off',!on);m.classList.toggle('on',on)});
}
function meter(el,frac,text){el.style.setProperty('--w',f1(frac*100)+'%');$('em',el).textContent=text}
const loop=[];Story.onLeave(()=>loop.forEach(f=>f()));

/* ---------- slide 1: the valley in 1750 and 1850 ---------- */
{
const fig=$('#vale'),cap=$('#cap1'),Wd=1000,H=600;
const house=(x,y,s=1,c='#efe2c4',r='#8a5a3a')=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-22" y="-16" width="44" height="26" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M-27-15L0-34 27-15z" fill="${r}" stroke="${INK}" stroke-width="2"/><rect x="-5" y="-2" width="10" height="12" fill="#6b4a2e"/><rect x="-17" y="-10" width="8" height="7" fill="#f6d98a" stroke="${INK}" stroke-width="1.3"/><rect x="9" y="-10" width="8" height="7" fill="#f6d98a" stroke="${INK}" stroke-width="1.3"/></g>`;
const tree=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-3" y="0" width="6" height="16" fill="#6b4a2e"/><circle cx="0" cy="-6" r="15" fill="#5f8a45" stroke="#3e5d2c" stroke-width="2"/></g>`;
const sheep=(x,y)=>`<g transform="translate(${x},${y})"><ellipse rx="8" ry="5.5" fill="#f7f4ec" stroke="${INK}" stroke-width="1.2"/><circle cx="8" cy="-2" r="3" fill="${INK}"/></g>`;
const strips=Array.from({length:14},(_,i)=>`<path d="M${120+i*24},430 L${150+i*24},330" stroke="${i%2?'#c7b06a':'#a6b866'}" stroke-width="22"/>`).join('');
const y1750=`<g class="lay" id="v1750">
 <rect x="0" y="0" width="${Wd}" height="${H}" fill="url(#skyG)"/>
 <path d="M0,240 Q140,170 300,210 T620,190 T1000,220 V600 H0z" fill="#9bb37a"/>
 <path d="M0,300 Q200,260 420,290 T1000,280 V600 H0z" fill="#b7c98a"/>
 <g data-k="fields"><clipPath id="vclip"><path d="M100,440 L180,320 L460,330 L430,450z"/></clipPath><g clip-path="url(#vclip)">${strips}</g><path d="M100,440 L180,320 L460,330 L430,450z" fill="none" stroke="#7a6a3a" stroke-width="2"/></g>
 <path d="M0,520 C180,470 300,560 520,520 S860,470 1000,500 V540 C860,510 700,560 520,560 S200,520 0,560z" fill="#7fb0c6" stroke="#5d93ad" stroke-width="2"/>
 <g data-k="mill"><rect x="560" y="440" width="70" height="56" fill="#d8c6a0" stroke="${INK}" stroke-width="2"/><path d="M552,442 L595,412 638,442z" fill="#8a5a3a" stroke="${INK}" stroke-width="2"/><circle cx="642" cy="500" r="26" fill="none" stroke="#6b4a2e" stroke-width="5"/><path d="M642,474V526M616,500H668M624,482L660,518M660,482L624,518" stroke="#6b4a2e" stroke-width="3"/></g>
 <g data-k="spin">${house(560,310)}${house(640,300,.9)}${house(720,318)}${house(820,300,.85)}
  <path d="M552,285q-6-14 4-26 M712,292q-6-14 4-26" stroke="#bbb" stroke-width="3" fill="none" opacity=".7"/></g>
 <g>${tree(480,300)}${tree(900,330,1.2)}${tree(70,330,1.1)}${tree(960,250,.8)}</g>
 <g>${house(300,240,.8,'#efe2c4','#6b6b6b')}<rect x="330" y="196" width="18" height="40" fill="#d6cbb4" stroke="${INK}" stroke-width="2"/><path d="M326,198L339,176 352,198z" fill="#6b6b6b" stroke="${INK}" stroke-width="2"/></g>
 <g>${sheep(240,470)}${sheep(270,482)}${sheep(300,466)}</g>
 <path d="M700,600 C720,520 820,470 1000,430" stroke="#c9b48a" stroke-width="16" fill="none"/>
 <g data-k="pack">${[0,1,2].map(i=>`<g transform="translate(${820+i*46},${468-i*12})"><ellipse rx="17" ry="9" fill="#8a6a4a"/><rect x="-12" y="-15" width="24" height="10" rx="3" fill="#e6d3a0" stroke="${INK}" stroke-width="1.5"/><path d="M-12,7v14M12,7v14" stroke="#5b4a3a" stroke-width="3"/><circle cx="20" cy="-6" r="5" fill="#8a6a4a"/></g>`).join('')}</g>
 <g data-k="merch"><g transform="translate(760,520)"><ellipse rx="22" ry="11" fill="#6b4a2e"/><path d="M-14,8v16M14,8v16" stroke="#4a3220" stroke-width="3.5"/><circle cx="25" cy="-8" r="7" fill="#6b4a2e"/><rect x="-8" y="-34" width="14" height="22" rx="4" fill="#3f5a7a"/><circle cx="-1" cy="-40" r="6" fill="#e8c9a0"/><path d="M-9,-46h16l-3-6h-10z" fill="${INK}"/><rect x="-26" y="-12" width="16" height="12" fill="#e6d3a0" stroke="${INK}" stroke-width="1.5"/></g></g>
</g>`;
const terr=(x,y,n)=>`<g transform="translate(${x},${y})">${Array.from({length:n},(_,i)=>`<rect x="${i*22}" y="0" width="22" height="26" fill="#a85238" stroke="${INK}" stroke-width="1.2"/><rect x="${i*22+7}" y="6" width="8" height="8" fill="#3a3a3a"/>`).join('')}<path d="M-3,0 L${n*22+3},0 L${n*22-6},-10 L6,-10z" fill="#4a4f57" stroke="${INK}" stroke-width="1.2"/>${Array.from({length:Math.ceil(n/3)},(_,i)=>`<rect x="${i*66+14}" y="-18" width="6" height="10" fill="#6d737c"/>`).join('')}</g>`;
const y1850=`<g class="lay off" id="v1850">
 <rect x="0" y="0" width="${Wd}" height="${H}" fill="url(#smogG)"/>
 <path d="M0,240 Q140,170 300,210 T620,190 T1000,220 V600 H0z" fill="#7f8f6a"/>
 <path d="M0,300 Q200,260 420,290 T1000,280 V600 H0z" fill="#9aa67a"/>
 <g data-k="villa">${tree(110,210,.9)}${tree(190,214,.8)}<g transform="translate(150,214)"><rect x="-34" y="-22" width="68" height="34" fill="#efe6d2" stroke="${INK}" stroke-width="2"/><path d="M-40,-22 L0,-42 40,-22z" fill="#5b616b" stroke="${INK}" stroke-width="2"/>${[-24,-8,8,24].map(x=>`<rect x="${x-4}" y="-14" width="8" height="10" fill="#f6d98a" stroke="${INK}" stroke-width="1"/>`).join('')}</g></g>
 <g data-k="pit"><path d="M830,330 L860,250 L890,330" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="860" cy="252" r="14" fill="none" stroke="${INK}" stroke-width="4"/><rect x="890" y="290" width="60" height="44" fill="#8a3f2b" stroke="${INK}" stroke-width="2"/><rect x="930" y="240" width="12" height="52" fill="#6d737c" stroke="${INK}" stroke-width="2"/><path d="M800,340 q40-20 80,0 q40,10 100,0 v14 h-180z" fill="#2f2f33"/></g>
 <g data-k="mill"><rect x="420" y="250" width="230" height="150" fill="url(#brickG)" stroke="${INK}" stroke-width="2.5"/>${Array.from({length:5},(_,r)=>Array.from({length:9},(_,c)=>`<rect x="${432+c*24}" y="${262+r*27}" width="12" height="16" fill="${(r+c)%3?'#f3d27a':'#2f2f33'}"/>`).join('')).join('')}<path d="M414,252 L535,222 656,252z" fill="#4a4f57" stroke="${INK}" stroke-width="2"/><rect x="664" y="140" width="22" height="262" fill="#8a3f2b" stroke="${INK}" stroke-width="2"/><rect x="660" y="134" width="30" height="10" fill="#5b616b"/></g>
 <g data-k="smoke"><g class="smk"><circle cx="680" cy="112" r="22" fill="#5b5b5f" opacity=".75"/><circle cx="712" cy="88" r="30" fill="#6b6b6f" opacity=".6"/><circle cx="756" cy="66" r="36" fill="#7b7b7f" opacity=".45"/><circle cx="810" cy="52" r="40" fill="#8b8b8f" opacity=".3"/><circle cx="942" cy="218" r="16" fill="#5b5b5f" opacity=".6"/><circle cx="962" cy="196" r="22" fill="#7b7b7f" opacity=".4"/></g></g>
 <g data-k="canal"><path d="M0,438 L1000,410 L1000,428 L0,456z" fill="#6f98ad" stroke="#4d7488" stroke-width="2"/><g transform="translate(300,430) rotate(-1.6)"><path d="M-40,0 h80 l-8,10 h-64z" fill="#6b4a2e" stroke="${INK}" stroke-width="1.5"/><rect x="-30" y="-8" width="60" height="9" fill="#2f2f33"/></g><path d="M240,433 L170,420" stroke="${INK}" stroke-width="1.2"/><g transform="translate(160,414)"><ellipse rx="13" ry="7" fill="#8a6a4a"/><path d="M-8,5v11M8,5v11" stroke="#5b4a3a" stroke-width="3"/></g></g>
 <g data-k="rail"><path d="M0,505 L1000,470" stroke="#7a6a52" stroke-width="18"/><path d="M0,500 L1000,465 M0,510 L1000,475" stroke="${INK}" stroke-width="2"/><g transform="translate(560,480) rotate(-2)"><rect x="-60" y="-24" width="46" height="22" fill="#2f4a3a" stroke="${INK}" stroke-width="1.5"/><rect x="-10" y="-20" width="40" height="18" fill="#3f5a4a" stroke="${INK}" stroke-width="1.5"/><rect x="34" y="-34" width="10" height="16" fill="${INK}"/><circle cx="-46" cy="2" r="6" fill="${INK}"/><circle cx="-26" cy="2" r="6" fill="${INK}"/><circle cx="0" cy="2" r="6" fill="${INK}"/><circle cx="24" cy="2" r="6" fill="${INK}"/><circle cx="50" cy="-46" r="10" fill="#ddd" opacity=".85"/><circle cx="68" cy="-56" r="13" fill="#ddd" opacity=".6"/></g></g>
 <g data-k="terr">${terr(40,330,8)}${terr(220,346,6)}${terr(60,372,9)}${terr(250,384,7)}${terr(700,350,4)}</g>
 <path d="M0,540 C180,500 300,580 520,545 S860,500 1000,530 V600 H0z" fill="#5f7d8a" stroke="#4d6a78" stroke-width="2"/>
 <g data-k="smoke" opacity=".45"><path d="M0,120 Q300,80 600,130 T1000,110 V0 H0z" fill="#6b6b6f"/></g>
</g>`;
const vb=scene(fig,Wd,H,y1750+y1850);
const PT={
 '1750':[
  {lab:'Spinning at home',x:640,y:262,k:'spin',h:'Spinning and weaving at home',p:'In the cottages the whole family worked: children carded the cotton or wool, women spun it into yarn on a wheel, and men wove it into cloth on a handloom, at their own pace and between jobs on their land.'},
  {lab:'The merchant',x:760,y:556,k:'merch',h:'The putting-out merchant',p:'A merchant brought raw wool or cotton to the cottages, collected the yarn or cloth, paid for the work and sold it. He owned the materials; the family owned its spinning wheel and loom.'},
  {lab:'Open fields',x:290,y:398,k:'fields',h:'Strips in open fields',p:'Villagers farmed strips in great open fields and grazed animals on the common. Farm work and spinning went together through the year.'},
  {lab:'Water mill',x:596,y:400,k:'mill',h:'A water mill',p:'Water wheels already ground corn. From the 1770s the first cotton mills would use them to drive machines.'},
  {lab:'Packhorses',x:880,y:420,k:'pack',h:'Packhorses on a muddy track',p:'Roads were poor, so goods went on the backs of packhorses or in slow carts. Heavy loads such as coal were dear far from the pit.'}],
 '1850':[
  {lab:'Cotton mill',x:535,y:325,k:'mill',h:'A steam-powered cotton mill',p:'Hundreds of workers minded machines under one roof, driven by a steam engine. They worked for wages, for long hours set by the mill bell.'},
  {lab:'Smoke',x:760,y:96,k:'smoke',h:'Smoke',p:'Smoke from hundreds of coal fires, in mills and homes, darkened the sky, the walls and people’s lungs.'},
  {lab:'Coal pit',x:880,y:372,k:'pit',h:'A coal pit',p:'A steam engine wound the miners and the coal up the shaft. Coal fed the mill engines, the forges, the trains and every kitchen fire.'},
  {lab:'Canal',x:110,y:470,k:'canal',h:'A canal',p:'Horse-drawn barges brought coal and raw cotton cheaply, and carried the cloth away.'},
  {lab:'Railway',x:760,y:520,k:'rail',h:'A railway',p:'From 1830 railways carried goods and people faster than any horse, and the railway itself needed coal and iron.'},
  {lab:'Workers’ houses',x:170,y:300,k:'terr',h:'Rows of workers’ houses',p:'Small houses were built in rows close to the mill, quickly and cheaply, often with no drains or clean water.'},
  {lab:'Owner’s villa',x:150,y:150,k:'villa',h:'The mill owner’s villa',p:'The owner lived on the hill, away from the smoke and the crowded streets.'}]};
const all=[...PT['1750'].map(p=>({...p,m:'1750'})),...PT['1850'].map(p=>({...p,m:'1850'}))];
const tp=taps(fig,all,vb,p=>{focus(fig,p.k);say(cap,{yr:p.m,h:p.h,p:p.p})});
const N={'1750':{yr:'1750',h:'Before the factories',p:'Cloth was made at home under the putting-out system, and most people still farmed. Tap a label to look closer.'},
 '1850':{yr:'1850',h:'The same valley, a hundred years later',p:'A mill, a pit, a canal and a railway, and rows of houses for the workers who moved here. Tap a label to look closer.'}};
function era(v){
  $('#v1750',fig).classList.toggle('off',v!=='1750');$('#v1850',fig).classList.toggle('off',v!=='1850');
  tp.btns.forEach((b,i)=>{b.hidden=all[i].m!==v});tp.clear();focus(fig,null);say(cap,N[v]);
}
opts($('#era1'),era);era('1750');
}

/* ---------- slide 2: the Triangular Trade ---------- */
{
const fig=$('#m2'),cap=$('#cap2'),M=FW,vb=W.v.atl,ov=$('.ov',fig);
const L1=M.P('liverpool',[-7,50],[-12,44],[-17,31],[-19,20],'goree',[-16,9],[-8,3.5],'elmina',[2.5,4.5],'bonny');
const L2=M.P('bonny',[0,1.5],[-22,6],[-42,11],'barbados',[-68,15.5],'jamaica');
const L2b=M.P('luanda',[0,-10],[-22,-13],'bahia');
const L3=M.P('jamaica',[-79.5,23],[-76,29],[-68,36],[-50,42],[-30,47],[-15,50],'liverpool');
M.build(fig,vb,'',rt(L1,1)+rt(L2,2)+rt(L2b,2)+rt(L3,3));
ov.innerHTML=M.lab(vb,[-45,28],'Atlantic Ocean','sea')+
 M.mk('liverpool','Liverpool','l','port','eu')+M.mk('bristol','','b','port','eu')+M.mk('london','','r','port','eu')+M.mk('nantes','Nantes','r','port optl','eu')+M.mk('lisbon','Lisbon','r','port optl','eu')+
 M.mk('goree','Gorée','r','','af')+M.mk('elmina','Elmina','b','','af')+M.mk('bonny','Bonny','r','optl','af')+M.mk('luanda','Luanda','r','','af')+
 M.mk('jamaica','Jamaica','b','','am')+M.mk('barbados','Barbados','r','optl','am')+M.mk('virginia','Virginia','l','optl','am')+M.mk('bahia','Bahia','l','','am')+
 M.off(vb,[-24,37],'cloth, guns, metal goods','','g1')+M.off(vb,[-30,4.5],'enslaved Africans','','g2')+M.off(vb,[-43,39],'sugar, tobacco, cotton','','g3')+M.off(vb,[-60,-24],'gold and silver mines','','g2');
M.place(ov,vb);
const S=[
 {lab:'Europe',sm:'1500s',h:'Ports of Europe',p:'From the 1500s merchants of Lisbon, Seville, Amsterdam, Nantes, Bristol, Liverpool and London traded across the Atlantic. Their ships set out loaded with cloth, guns, metal goods and alcohol.',on:['eu'],r:[]},
 {lab:'Africa',sm:'leg 1',h:'To West Africa',p:'On the West African coast the goods were exchanged for enslaved Africans, captured in wars and raids and sold to European traders at forts and ports such as Gorée, Elmina and Bonny.',on:['eu','af','g1'],r:[1]},
 {lab:'Americas',sm:'leg 2',h:'The Middle Passage',p:'Chained below deck, the captives crossed the Atlantic in a voyage of many weeks; many died on the way. In the Caribbean, Brazil and North America they were sold to work on plantations and in mines.',on:['eu','af','am','g2'],r:[1,2]},
 {lab:'Home',sm:'leg 3',h:'Back to Europe',p:'The ships came home with sugar, tobacco, rum and, later, raw cotton, all grown by enslaved people. In Europe these were processed and sold, and new goods went out on the next voyage.',on:['eu','af','am','g3'],r:[1,2,3]},
 {lab:'Profit',sm:'capital',h:'Capital for industry',p:'Each leg could earn a profit. In the 1700s Liverpool, Bristol and London grew rich on this trade, and some of the merchants’ money later went into banks, canals and mills. Historians still debate how much.',on:['eu','af','am'],r:[1,2,3]}];
let prev=[];
track($('#track2'),S,i=>{routes(fig,S[i].r,i<4?[i]:[]);marks(ov,S[i].on,prev);prev=S[i].on;say(cap,{who:`${S[i].sm}`,h:S[i].h,p:S[i].p})},$('#play2'));
}

/* ---------- slide 3: 1688 to 1815, a chain of events ---------- */
{
const sl=$('#s3'),m=$('#m3'),d=$('#d3'),M=FE,ov=$('.ov',m),dov=$('.ov',d);
const STEEL='color-mix(in srgb,var(--steel) 55%,var(--land))',GOLD='color-mix(in srgb,var(--gold) 80%,var(--land))';
/* the map views, all 4:3: the Channel in 1688, Britain in 1707, Britain and the Continent in the wars */
const V={0:[388.2,693.1,298.1,223.6],3:[225.2,487.3,464.7,348.5],4:[241.3,489.3,611.2,458.4]};
/* England (with Wales) and Scotland, cut along the border from the Solway Firth to Berwick; the land clips both */
const BOR=[[-3.05,54.98],[-2.85,55.12],[-2.6,55.27],[-2.2,55.45],[-2.32,55.64],[-2.03,55.8]];
const poly=a=>'M'+M.P(...a).join('L')+'Z';
const ENG=poly([...BOR,[2.2,55.8],[2.1,51.35],[1.45,51.0],[0,50.5],[-2,49.9],[-6.4,49.8],[-5.75,51.4],[-5.75,53.2],[-4.8,53.5],[-4.0,53.9],[-3.75,54.3],[-3.75,54.7]]);
const SCO=poly([...BOR,[-1.0,56.0],[-0.5,61],[-9,61],[-8.6,56.2],[-6.8,55.55],[-5.97,55.27],[-5.4,54.9],[-5.3,54.5],[-3.75,54.7]]);
const rg=(k,d,fill)=>`<path class="rgn" data-r="${k}" d="${d}" style="fill:${fill}"/>`;
/* a sailing ship, sized to the view */
const ship=(c,vb)=>{const [x,y]=M.pt(c),s=f1(vb[2]/620);return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0H14L9,8H-9Z" fill="#5b3a26"/><path d="M0,1V-26" stroke="#3a2a20" stroke-width="2"/><path d="M1.5,-25L13,-5H1.5ZM-1.5,-21L-11,-5H-1.5Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="1.2"/></g>`};
const WL=M.P('hellevoet',[3.2,51.75],[2.2,51.3],[1.5,50.95],[0.2,50.6],[-1.6,50.35],[-3.0,50.25],'brixham');
const JA=M.P('london',[0.6,51.2],[1.4,50.95],[1.62,50.82]);
function drawMap(i){
  const vb=V[i];let lab='';
  if(i===0){
    M.build(m,vb,'',rt(WL,0)+rt(JA,0,'dash')+ship([-0.6,50.5],vb));
    lab=M.lab(vb,[-2.1,52.5],'England','tag')+M.lab(vb,[4.75,52.35],'Dutch Republic','tag')+M.lab(vb,[1.2,49.55],'France','tag')+
     M.mk('hellevoet','','r')+M.mk('brixham','Torbay','b')+M.mk('london','London','t')+
     M.lab(vb,[-1.7,50.0],'William','tag red3')+M.lab(vb,[2.55,50.45],'James','tag red3');
  }else if(i===3){
    M.build(m,vb,rg('sco',SCO,GOLD)+rg('eng',ENG,STEEL),`<path class="bdr" d="M${M.P(...BOR).join('L')}"/>`);
    lab=M.lab(vb,[-4.6,57.3],'Scotland','tag','u0')+M.lab(vb,[-1.7,52.6],'England','tag','u0')+
     M.mk('edinburgh','Parliament','r','','u0')+M.mk('london','Parliament','r','','u0L')+
     M.lab(vb,[-2.3,54.2],'Great Britain','big off','u1')+M.mk('london','One Parliament','r','gone','u1');
  }else{
    M.build(m,vb,rg('sco',SCO,STEEL)+rg('eng',ENG,STEEL),[[-4.6,49.6],[2.9,54.1],[-9.4,56.3],[-11,53.4],[-7.6,58.9]].map(c=>ship(c,vb)).join(''));
    lab=M.lab(vb,[-1.9,52.6],'Great Britain','tag')+M.lab(vb,[0.8,48.8],'France','tag')+M.lab(vb,[3.4,55.0],'Royal Navy','sea')+
     M.mk('culloden','Culloden, 1746','r','war')+M.mk('waterloo','Waterloo, 1815','r','war')+M.mk('blenheim','Blenheim, 1704','l','war');
  }
  ov.innerHTML=lab;M.place(ov,vb);
}

/* the two diagrams, 800 by 600: 1689, the Bill of Rights; 1694, the Bank of England */
const crown=`<g transform="translate(170,125)"><path d="M-55,22L-62,-28L-30,-2L0,-42L30,-2L62,-28L55,22Z" fill="#e2b648" stroke="#8a6512" stroke-width="4" stroke-linejoin="round"/><rect x="-58" y="20" width="116" height="20" rx="4" fill="#c99419" stroke="#8a6512" stroke-width="4"/>${[[-62,-31],[0,-46],[62,-31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#e2b648" stroke="#8a6512" stroke-width="3"/>`).join('')}<circle cx="-28" cy="30" r="5" fill="#b5452b"/><circle cx="0" cy="30" r="5" fill="#2f6f8f"/><circle cx="28" cy="30" r="5" fill="#b5452b"/></g>`;
const parl=`<g transform="translate(630,128)"><rect x="-62" y="-14" width="124" height="58" fill="#d9c7a1" stroke="${INK}" stroke-width="3"/><path d="M-62,-14L0,-50L62,-14Z" fill="#7d6b55" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[-1,1].map(k=>`<rect x="${k*72-10}" y="-36" width="20" height="80" fill="#cdb98f" stroke="${INK}" stroke-width="3"/><path d="M${k*72-12},-36L${k*72},-58L${k*72+12},-36Z" fill="#7d6b55" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')}${[-42,-18,18,42].map(x=>`<path d="M${x-7},30V8Q${x},-6 ${x+7},8V30Z" fill="#46566a"/>`).join('')}</g>`;
const bill=`<g transform="translate(400,125)"><rect x="-44" y="-38" width="88" height="78" fill="#f6eed8" stroke="${INK}" stroke-width="3"/><rect x="-52" y="-48" width="104" height="14" rx="7" fill="#e6d6b0" stroke="${INK}" stroke-width="3"/><rect x="-52" y="36" width="104" height="14" rx="7" fill="#e6d6b0" stroke="${INK}" stroke-width="3"/>${[-22,-10,2,14].map(y=>`<path d="M-32,${y}H32" stroke="#8a7a64" stroke-width="3"/>`).join('')}<circle cx="24" cy="24" r="9" fill="#b5452b" stroke="#7a2a1a" stroke-width="2"/></g>`;
const ROWS=[310,395,480];
const lanes=ROWS.map(y=>`<path d="M330,${y}H462" stroke="#8a7a64" stroke-width="3" stroke-dasharray="8 7" marker-end="url(#ah3d)"/>`).join('');
const people=`<g transform="translate(140,120)">${[[-26,-4],[24,4]].map(([x,y])=>`<g transform="translate(${x},${y})"><path d="M-30,46Q-30,8 0,8Q30,8 30,46Z" fill="#3b4a5c" stroke="${INK}" stroke-width="3"/><circle cy="-12" r="17" fill="#e8c9a6" stroke="${INK}" stroke-width="3"/></g>`).join('')}<g transform="translate(66,22)"><path d="M-16,26Q-30,22 -24,4Q-18,-8 -6,-12L-10,-22H10L6,-12Q18,-8 24,4Q30,22 16,26Z" fill="#b8893f" stroke="#6e4f1c" stroke-width="3"/><text y="14" text-anchor="middle" font-family="Georgia,serif" font-size="24" font-weight="700" fill="#5a3e10">£</text></g></g>`;
const bank=`<g transform="translate(650,118)"><path d="M-74,-22L0,-58L74,-22Z" fill="#e7dfcc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-74" y="-22" width="148" height="12" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/>${[-56,-28,0,28,56].map(x=>`<rect x="${x-7}" y="-10" width="14" height="48" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`).join('')}<rect x="-80" y="38" width="160" height="10" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/><rect x="-88" y="48" width="176" height="10" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/></g>`;
const cannon=`<g transform="translate(400,420)"><path d="M-40,28H34L24,48H-30Z" fill="#7a4a2a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-56,12L52,-26L58,-10L-48,30Z" fill="#4a4f57" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-54" cy="22" r="10" fill="#4a4f57" stroke="${INK}" stroke-width="3"/><circle cx="-18" cy="48" r="16" fill="#8a5a32" stroke="${INK}" stroke-width="3"/><circle cx="16" cy="48" r="16" fill="#8a5a32" stroke="${INK}" stroke-width="3"/>${[[58,54],[78,54],[68,38]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#2f3237"/>`).join('')}</g>`;
const LOOP='M150,120L650,120L400,420Z';
const arrows=['M244,120H546','M600,258L478,374','M322,374L200,258'].map(p=>`<path d="${p}" stroke="#46566a" stroke-width="5" fill="none" marker-end="url(#ah3d)"/>`).join('');
const coins=RM?'':[0,1,2].map(j=>`<g><circle r="11" fill="#e2b648" stroke="#8a6512" stroke-width="2.5"/><animateMotion dur="7.5s" repeatCount="indefinite" begin="${-j*2.5}s" path="${LOOP}"/></g>`).join('');
scene(d,800,600,`<defs><marker id="ah3d" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#46566a"/></marker></defs>`+
 `<g data-l="1">${lanes}${crown}${bill}${parl}</g><g data-l="2">${arrows}${coins}${people}${bank}${cannon}</g>`);
const dv=[0,0,800,600],L=(l,pt,t,cls='')=>lbx(dv,pt,t,cls).replace('<span ',`<span data-l="${l}" `);
dov.innerHTML=L(1,[170,212],'The monarch')+L(1,[400,212],'Bill of Rights<small>1689</small>')+L(1,[630,212],'Parliament')+
 ['Raise taxes','Override laws','Keep an army in peacetime'].map((t,j)=>`<span class="pw" data-l="1" style="top:${f1(ROWS[j]/6)}%">${t}</span>`).join('')+
 L(1,[400,560],'From 1689: only with Parliament’s consent','sm')+
 L(2,[140,212],'Wealthy lenders')+L(2,[650,212],'Bank of England<small>founded 1694</small>')+L(2,[400,545],'The government<small>at war with France</small>')+
 L(2,[395,86],'pool their money','sm')+L(2,[672,330],'lends it<small>for the war</small>','sm')+L(2,[128,330],'repays with interest<small>from taxes voted<br>by Parliament</small>','sm');
const chips=$$('.pw',dov);
function moveChips(){
  chips.forEach(c=>{c.style.transition='none';c.classList.remove('r')});
  dov.getBoundingClientRect();
  if(RM){chips.forEach(c=>c.classList.add('r'));return}
  chips.forEach((c,j)=>{c.style.transition='';c.style.transitionDelay=f1(.6+j*.5)+'s'});
  requestAnimationFrame(()=>chips.forEach(c=>c.classList.add('r')));
}

const S=[
 {lab:'1688',sm:'a new king',h:'A new king brings a war',ft:'1688: William sails from the Dutch Republic to Torbay, and James II flees to France',
  p:'England’s Catholic king, James II, was clashing with his Protestant Parliament. English elites invited William of Orange (the Protestant ruler of the Netherlands, married to James’s daughter Mary) to take the throne. James fled to France.',
  wl:'The hidden link:',w:'William didn’t invade just to be king – he was preparing to fight Catholic France and needed England’s resources on his side.'},
 {lab:'1689',sm:'Bill of Rights',h:'Parliament takes control of the money',ft:'1689: three powers pass from the monarch to Parliament',
  p:'Parliament gave William and Mary the crown, but with strict conditions in the Bill of Rights: the monarch could no longer raise taxes, override laws, or keep an army in peacetime without Parliament’s consent.',
  wl:'Why this mattered:',w:'Power shifted permanently from the King to Parliament. Because elected lawmakers now controlled taxes, investors began to trust that the government would actually pay back its debts.'},
 {lab:'1694',sm:'the Bank',h:'A money machine for war',ft:'1694: how money went round between the lenders, the Bank and the government',
  p:'William’s war against France was wildly expensive. Previously, kings borrowed money and often defaulted. Now, with Parliament guaranteeing repayment through taxes, wealthy lenders pooled their money to create the Bank of England.',
  wl:'Why this mattered:',w:'Britain could borrow massive amounts of money at ever lower interest rates (8% on the Bank’s first loan in 1694, 3% by the 1750s) – giving it a huge financial edge over France for the next century.'},
 {lab:'1707',sm:'the Union',h:'Securing the back door',ft:'Before 1707: two parliaments on one island',ft2:'1707: one kingdom, one Parliament',
  p:'England and Scotland shared a monarch, but still had separate parliaments. England feared Scotland might choose a different, French-aligned monarch next, creating a hostile border on the same island. Meanwhile, Scotland was broke after a failed colonial venture.',
  wl:'The deal:',w:'The Acts of Union merged them into Great Britain – one Parliament, free trade, and a united island facing France.'},
 {lab:'1700s',sm:'to 1815',yr:'1700s–1815',h:'Fighting France across the globe',ft:'1704 to 1815: battles abroad, the navy at sea, and one rising at home',
  p:'Now politically stable (1689), financially powerful (1694), and united at home (1707), Britain kept fighting France for global dominance for the next century – from Blenheim (1704) to Waterloo (1815).',
  wl:'Why the wars stayed abroad:',w:'Britain’s wealth funded a massive navy and European allies, keeping invading armies off British soil. The most serious exception was the Jacobite rising (1745–46), when James II’s grandson tried one last time to reclaim the throne through Scotland and was defeated at Culloden.'}];
let tm=null;
/* 1707: the two kingdoms, then after a moment the one */
function union(){
  $('[data-r="sco"]',m).style.fill=STEEL;m.classList.add('united');
  marks(ov,['u1'],['u0','u0L']);$('.figt',sl).textContent=S[3].ft2;
}
chain(sl,S,i=>{
  clearTimeout(tm);
  const map=i===0||i>2;
  m.hidden=!map;d.hidden=map;
  if(map){
    m.classList.remove('united');drawMap(i);
    if(i===0)routes(m,[0],[0]);
    if(i===3){marks(ov,['u0','u0L']);tm=setTimeout(union,RM?2500:1800)}
  }else{
    $$('[data-l]',d).forEach(e=>e.style.display=e.dataset.l==i?'':'none');
    if(i===1)moveChips();
  }
});
liveSvg(d);
Story.onLeave(()=>clearTimeout(tm));
}

/* ---------- slide 4: the merchant's desk ---------- */
{
const fig=$('#desk4'),cap=$('#cap4'),Wd=1000,H=620;
const grain=Array.from({length:9},(_,i)=>`<path d="M60,${330+i*30}C340,${322+i*30} 660,${344+i*30} 940,${326+i*30}" stroke="#6e4625" stroke-width="2" fill="none" opacity=".3"/>`).join('');
const svg=`<rect width="${Wd}" height="${H}" fill="#d9cdb5"/><rect x="0" y="0" width="${Wd}" height="300" fill="#cdbf9f"/>
 <g><rect x="640" y="40" width="260" height="200" fill="#bcd2dc" stroke="#6b4a2e" stroke-width="10"/><path d="M770,40V240M640,140H900" stroke="#6b4a2e" stroke-width="6"/><path d="M660,220 q40-30 80-10 t90-20 t50 10 V230H660z" fill="#8fa77a" opacity=".7"/></g>
 <path d="M30,300 H970 L1000,${H} H0z" fill="#8a5a32"/>${grain}<path d="M30,300 H970" stroke="#5e3b20" stroke-width="6"/>
 <g data-k="bible"><path d="M90,400 l170,-20 l20,110 l-170,20z" fill="#3b2a22" stroke="${INK}" stroke-width="3"/><path d="M100,404 l160,-18 l4,10 l-160,18z" fill="#e9dfc5"/><path d="M168,420 l6,52 M146,442 l50,-6" stroke="#c9a24a" stroke-width="6"/></g>
 <g data-k="ledger"><path d="M320,360 l260,-6 l8,150 l-262,8z" fill="#efe4c8" stroke="${INK}" stroke-width="3"/><path d="M452,357 l6,154" stroke="${INK}" stroke-width="2"/>${Array.from({length:8},(_,i)=>`<path d="M340,${384+i*15} l90,-2 M470,${383+i*15} l90,-2" stroke="#7a6a5a" stroke-width="2"/><path d="M412,${384+i*15}h14M546,${383+i*15}h14" stroke="#b3261e" stroke-width="2"/>`).join('')}<path d="M590,380 l60,-90" stroke="#f6f0e0" stroke-width="6"/><path d="M590,380 l60,-90" stroke="${INK}" stroke-width="1.5"/></g>
 <g data-k="coins" transform="translate(130,95)"><path d="M700,470 q-10-60 40-80 q50 20 40 80z" fill="#7a4a2a" stroke="${INK}" stroke-width="3"/><path d="M722,394 q18 8 36 0" stroke="${INK}" stroke-width="3" fill="none"/>${[[800,470],[830,462],[815,452],[850,476]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="17" ry="7" fill="#e2b648" stroke="#8a6512" stroke-width="2"/>`).join('')}</g>
 <g data-k="clock"><rect x="420" y="120" width="120" height="170" rx="10" fill="#6b4a2e" stroke="${INK}" stroke-width="3"/><circle cx="480" cy="190" r="44" fill="#f6efdc" stroke="${INK}" stroke-width="3"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${f1(480+38*Math.sin(a))},${f1(190-38*Math.cos(a))}L${f1(480+32*Math.sin(a))},${f1(190-32*Math.cos(a))}" stroke="${INK}" stroke-width="2.5"/>`}).join('')}<path d="M480,190V160M480,190L500,202" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M470,250 l10,30 10,-30" stroke="#c9a24a" stroke-width="4" fill="none"/></g>
 <g data-k="newton"><path d="M140,250 l150,-8 l6,52 l-150,8z" fill="#7a2a22" stroke="${INK}" stroke-width="3"/><path d="M146,300 l150,-8 l2,12 l-150,8z" fill="#e9dfc5" stroke="${INK}" stroke-width="2"/><path d="M160,254 l118,-6" stroke="#e2b648" stroke-width="3"/><path d="M164,272 l110,-6" stroke="#e2b648" stroke-width="2"/></g>
 <g data-k="model" transform="translate(-50,0)"><rect x="640" y="520" width="200" height="16" fill="#5e3b20"/><circle cx="790" cy="470" r="44" fill="none" stroke="#5b616b" stroke-width="7"/><path d="M790,426V514M746,470H834M759,439L821,501M821,439L759,501" stroke="#5b616b" stroke-width="3"/><rect x="664" y="440" width="44" height="80" fill="#8a8f96" stroke="${INK}" stroke-width="3"/><path d="M686,440 V400 L790,470" stroke="${INK}" stroke-width="5" fill="none"/></g>`;
const vb=scene(fig,Wd,H,svg);
const PT=[
 {lab:'The Bible',x:185,y:520,k:'bible',h:'Work as a calling',p:'Protestants taught that ordinary work, done well, was a way to serve God. A merchant or a weaver could live a godly life at his trade.'},
 {lab:'Account book',x:455,y:540,k:'ledger',h:'Thrift and careful accounts',p:'Hard work, saving and plain living: the Puritan habits Weber described. Profit was not spent on show but put back into the business.'},
 {lab:'Money',x:880,y:470,k:'coins',h:'Wealth won by trade',p:'In England a fortune made in trade was respected. A rich merchant could buy land, and his son could become a gentleman.'},
 {lab:'The clock',x:480,y:96,k:'clock',h:'Time and discipline',p:'Time was not to be wasted. The factory, too, would run by the clock.'},
 {lab:'Newton’s Principia',x:220,y:220,k:'newton',h:'A world of laws',p:'Isaac Newton’s <i>Principia</i> of 1687 explained the moving planets and a falling apple by the same laws. If nature followed rules, people could learn them and put them to use.'},
 {lab:'A model engine',x:730,y:585,k:'model',h:'Practical invention',p:'Craftsmen and gentlemen tinkered with machines to save labour and earn a profit. The Royal Society, founded in London in 1660, encouraged useful experiments.'}];
taps(fig,PT,vb,p=>{focus(fig,p.k);say(cap,{h:p.h,p:p.p})});
say(cap,{h:'A desk full of ideas',p:'Each thing on the desk stands for an idea or habit that helped the Industrial Revolution happen in England. Tap a label.'});
}

/* ---------- slide 5: open fields and enclosed farms ---------- */
{
const fig=$('#farm5'),cap=$('#cap5'),Wd=1000,H=640;
const CROP={wheat:['#d9b44a','Wheat'],barley:['#e8d68e','Barley'],fallow:['#a88a63','Fallow'],turnips:['#6f9a4a','Turnips'],clover:['#7fa95a','Clover']};
/* the open fields: three great fields cut into strips, the village and the common */
const stripsIn=(id,d,n,horiz,x0,y0,len,span)=>`<g data-f="${id}"><clipPath id="c${id}"><path d="${d}"/></clipPath><g clip-path="url(#c${id})"><rect class="fill" x="0" y="0" width="${Wd}" height="${H}"/>${Array.from({length:n},(_,i)=>horiz?`<path d="M${x0},${y0+i*span/n}h${len}" stroke="#0003" stroke-width="1.5"/>`:`<path d="M${x0+i*span/n},${y0}v${len}" stroke="#0003" stroke-width="1.5"/>`).join('')}</g><path d="${d}" fill="none" stroke="#7a6a3a" stroke-width="2.5"/></g>`;
const open=`<g class="lay" id="open5">
 <rect width="${Wd}" height="${H}" fill="#9fbd7a"/>
 ${stripsIn('o0','M40,40 H470 V300 H40z',22,false,40,40,260,430)}
 ${stripsIn('o1','M530,40 H960 V330 H530z',16,true,530,40,430,290)}
 ${stripsIn('o2','M40,360 H470 V600 H40z',24,false,40,360,240,430)}
 <g><rect x="530" y="380" width="430" height="220" fill="#8fb36a"/><text x="745" y="590" text-anchor="middle" font-size="18" fill="#3e5d2c" style="font-family:var(--text);font-weight:700">the common</text>${[[600,450],[640,470],[690,440],[760,500],[820,460],[880,520]].map(([x,y])=>`<g transform="translate(${x},${y})"><ellipse rx="10" ry="7" fill="#f7f4ec" stroke="${INK}" stroke-width="1.3"/><circle cx="10" cy="-3" r="3.5" fill="${INK}"/></g>`).join('')}</g>
 <g>${[[490,330],[512,312],[498,350],[515,360],[478,352]].map(([x,y])=>`<g transform="translate(${x},${y})"><rect x="-9" y="-6" width="18" height="12" fill="#efe2c4" stroke="${INK}" stroke-width="1.5"/><path d="M-11,-6 L0,-14 11,-6z" fill="#8a5a3a" stroke="${INK}" stroke-width="1.2"/></g>`).join('')}</g>
</g>`;
const hedge=d=>`<path d="${d}" fill="none" stroke="#3e6a2c" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#5f8a45" stroke-width="4" stroke-dasharray="2 6" stroke-linecap="round"/>`;
const plot=(id,x,y,w,h)=>`<g data-f="${id}"><rect class="fill" x="${x}" y="${y}" width="${w}" height="${h}"/><g class="rows">${Array.from({length:Math.floor(h/14)},(_,i)=>`<path d="M${x+8},${y+10+i*14}h${w-16}" stroke="#0002" stroke-width="2"/>`).join('')}</g><g class="flock" opacity="0">${[[.3,.4],[.5,.6],[.7,.35],[.45,.3]].map(([a,b])=>`<g transform="translate(${x+w*a},${y+h*b})"><ellipse rx="11" ry="7.5" fill="#f7f4ec" stroke="${INK}" stroke-width="1.3"/><circle cx="11" cy="-3" r="3.6" fill="${INK}"/></g>`).join('')}</g></g>`;
const enc=`<g class="lay off" id="enc5">
 <rect width="${Wd}" height="${H}" fill="#9fbd7a"/>
 ${plot('e0',40,40,440,270)}${plot('e1',520,40,440,270)}${plot('e2',40,340,440,260)}${plot('e3',520,340,440,260)}
 ${hedge('M30,30 H970 V610 H30z')}${hedge('M500,30 V610 M30,325 H970')}
 <g transform="translate(500,325)"><rect x="-30" y="-20" width="60" height="34" fill="#efe2c4" stroke="${INK}" stroke-width="2"/><path d="M-36,-20 L0,-42 36,-20z" fill="#8a5a3a" stroke="${INK}" stroke-width="2"/></g>
</g>`;
const vb=scene(fig,Wd,H,open+enc);
const ov=$('.ov',fig);
ov.innerHTML=[[255,170],[745,185],[255,480],[255,170],[745,175],[255,470],[745,470]].map((p,i)=>`<span class="lbx" id="fl${i}" style="${at(vb,p)}"></span>`).join('');
const ROT={open:['wheat','barley','fallow'],enc:['wheat','turnips','barley','clover']};
const NOTE={
 open:['Wheat or rye is sown in autumn in one great field, barley or oats in spring in the second, and the third lies fallow to rest. Every family has strips scattered in all three, and grazes animals on the common.',
  'The crops move round: the fallow field is sown with wheat, and the old wheat field with barley. A third of the land grows nothing each year.',
  'Round again. Strips are narrow and scattered, so a farmer walks from strip to strip; no one can try a new crop alone, because the whole village follows the same plan.',
  'Back where we began: the three-field rotation repeats every three years, as it had since the Middle Ages.'],
 enc:['Year one of the Norfolk four-course rotation: wheat, turnips, barley and clover side by side in hedged fields, sown in rows with a seed drill.',
  'Each crop moves on a field. Sheep graze the turnips and clover where they grow, and their dung manures the soil for the next wheat crop.',
  'Clover puts goodness (nitrogen) back into the soil, and turnips feed the animals through the winter, so more animals survive to spring.',
  'No field lies idle, and the farmer grows more grain and keeps more animals than the open-field village did on the same land.']};
let mode='open',yr=0;
function draw(){
  $('#open5',fig).classList.toggle('off',mode!=='open');$('#enc5',fig).classList.toggle('off',mode!=='enc');
  const r=ROT[mode],n=r.length;
  for(let f=0;f<n;f++){
    const c=r[(f-yr%n+n*4)%n],g=$(`[data-f="${mode==='open'?'o':'e'}${f}"]`,fig);
    $('.fill',g).style.fill=CROP[c][0];
    if(mode==='enc'){$('.flock',g).setAttribute('opacity',c==='turnips'||c==='clover'?1:0);$('.rows',g).setAttribute('opacity',c==='clover'?.2:1)}
  }
  $$('.lbx',fig).forEach(l=>l.classList.add('off'));
  if(mode==='open')r.forEach((_,f)=>{const l=$('#fl'+f,fig);l.textContent=CROP[r[(f-yr%n+n*4)%n]][1];l.classList.remove('off')});
  else r.forEach((_,f)=>{const l=$('#fl'+(f+3),fig);l.textContent=CROP[r[(f-yr%n+n*4)%n]][1];l.classList.remove('off')});
  say(cap,{yr:`Year ${yr+1}`,who:mode==='open'?'Open fields':'Enclosed farm',h:mode==='open'?'The three-field system':'The four-course rotation',p:NOTE[mode][yr]});
}
const tr=track($('#track5'),[1,2,3,4].map(n=>({lab:`Year ${n}`,h:`year ${n}`})),i=>{yr=i;draw()},$('#play5'));
opts($('#mode5'),v=>{mode=v;tr.go(0)});
}

/* ---------- slide 6: why Britain ---------- */
{
const sl=$('#s6'),fig=$('#m6'),cap=$('#cap6'),ft=$('.figt',sl),M=FE,vb=E.v.brit,ov=$('.ov',fig);
const ship=c=>{const [x,y]=M.pt(c),s=f1(vb[2]/560);return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0H14L9,8H-9Z" fill="#5b3a26"/><path d="M0,1V-26" stroke="#3a2a20" stroke-width="2"/><path d="M1.5,-25L13,-5H1.5ZM-1.5,-21L-11,-5H-1.5Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="1.2"/></g>`};
const arrow=(pts,cls)=>`<path class="${cls}" d="${route(M.P(...pts))}" marker-end="url(#${cls==='wind'?'ahw6':'ahm6'})"/>`;
const mw=f1(vb[2]/55),windHead=`<defs><marker id="ahw6" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${mw}" markerHeight="${mw}" orient="auto"><path d="M0 0L10 5 0 10z" fill="#4f86a8"/></marker></defs>`;
const svg=M.build(fig,vb,M.rg('coal','light-dark(#2a2620,#000)','gone')+M.rg('cotton','#2f6f9a','gone')+M.rg('scot','color-mix(in srgb,var(--steel) 45%,var(--land))','gone'),
 windHead+`<g data-g="island">${[[-5.6,49.6],[1.9,51.2],[1.6,55.2],[-7.6,57.6],[-5.7,52.2]].map(ship).join('')}</g>`+
 `<g data-g="damp">${[[[-12.5,54.3],[-8.8,54.0],[-4.0,53.7]],[[-12.5,52.6],[-8.0,52.6],[-3.8,53.2]],[[-12.5,55.9],[-8.5,55.4],[-4.4,54.3]]].map(p=>arrow(p,'wind')).join('')}</g>`+
 `<g data-g="market">${arrow([[-3.1,53.4],[-6,53.1],[-8.4,51.4]],'trade')+arrow([[0.4,51.5],[2.2,52.0],[3.4,52.9]],'trade')+arrow([[-2.9,51.3],[-5.4,50.5],[-6.9,49.6]],'trade')}</g>`);
ov.innerHTML=M.lab(vb,[2.2,56.4],'North Sea','sea','island')+M.lab(vb,[-4.6,53.8],'Irish Sea','sea optl','island')+M.lab(vb,[-2.4,50.1],'English Channel','sea optl','island')+
 M.lab(vb,[3.1,54.3],'Royal Navy','sea','island')+
 M.off(vb,[3.6,50.6],'wars on the Continent','','island')+
 M.mk('coalbrookdale','Coalbrookdale','l','iron','coal')+M.mk('dudley','Black Country','r','iron optl','coal')+M.mk('merthyr','Merthyr','l','iron','coal')+M.mk('carron','Carron','r','iron','coal')+
 M.mk('london','London','r','port','port')+M.mk('bristol','Bristol','b','port','port')+M.mk('liverpool','Liverpool','l','port','port')+M.mk('hull','Hull','r','port optl','port')+M.mk('newcastle','Newcastle','r','port','port')+M.mk('glasgow','Glasgow','l','port','port')+
 M.mk('manchester','Manchester','r','','damp')+M.lab(vb,[-9.6,55.0],'moist Atlantic winds','sea','damp')+
 M.off(vb,[-9.0,51.0],'to the Americas','','market')+M.off(vb,[4.2,53.2],'to Europe','','market')+M.off(vb,[-7.4,49.3],'to Africa and Asia','','market');
ov.querySelectorAll('.offmap').forEach((l,i)=>{l.dataset.k=i?'market':'island'});
M.place(ov,vb);
const N={
 island:{ft:'The sea around Britain, guarded by the Royal Navy',h:'An island at peace',p:'The sea kept invading armies away, and the Royal Navy ruled it. While wars and revolutions tore up the Continent, British workshops kept working.',
  w:'Mills, mines and ports were never wrecked by invading armies, so money put into them was safe.'},
 coal:{ft:'The coalfields, with ironworks on them',h:'Coal and iron together',p:'Coal lay under much of northern and central Britain, often with iron ore and limestone in the same hills, and many coalfields were close to the sea. Ironworks grew up on them, as at Coalbrookdale, Merthyr and Carron.',
  w:'With fuel, ore and limestone close together and near the sea, iron was cheap to make, and steam engines had their fuel close at hand.'},
 water:{ft:'Rivers and ports: nowhere more than about 70 miles from the sea',h:'Rivers, coasts and ports',p:'No place in Britain is more than about 70 miles from the sea. Coastal ships and rivers such as the Severn, the Trent, the Thames and the Mersey carried heavy goods cheaply long before the canals joined them up.',
  w:'Coal, iron and raw cotton could reach the works cheaply, and finished goods could reach their buyers.'},
 damp:{ft:'Damp Atlantic winds over south Lancashire',h:'Damp air for cotton',p:'Moist winds from the Atlantic keep cotton thread supple, so it breaks less when spun. South Lancashire also had fast streams off the Pennines to turn water wheels, and the port of Liverpool for raw cotton.',
  w:'This is why the cotton industry gathered in Lancashire, around Manchester.'},
 market:{ft:'One market at home, and ports open to the world',h:'One market, and the world beyond',p:'From 1707 goods moved freely from Cornwall to the Highlands, with no tolls at county or national borders. From the ports they went out to Europe, to the colonies in the Americas, and to Africa and Asia.',
  w:'The more a mill could sell, the more it paid to use machines, and Britain’s markets kept growing.'}};
let prev=[];
function lay(v){
  const on={island:['island'],coal:['coal'],water:['port'],damp:['damp'],market:['port','market']}[v];
  marks(ov,on,prev);prev=on;
  $('[data-r="coal"]',fig).classList.toggle('gone',v!=='coal');$('[data-r="cotton"]',fig).classList.toggle('gone',v!=='damp');$('[data-r="scot"]',fig).classList.toggle('gone',v!=='market');
  $('.riv',svg).classList.toggle('hi',v==='water');
  $$('[data-g]',svg).forEach(g=>g.classList.toggle('on',g.dataset.g===v));
  ft.textContent=N[v].ft;say(cap,N[v]);
}
opts($('#lay6'),lay);lay('island');
}

/* ---------- slide 7: the race between spinning and weaving ---------- */
{
const fig=$('#loom7'),cap=$('#cap7'),Wd=1000,H=620;
const wood='#8a5a32',dk='#5e3b20';
const warp=(x0,x1,y0,y1,n)=>Array.from({length:n},(_,i)=>`<path d="M${f1(x0+(x1-x0)*i/(n-1))},${y0}V${y1}" stroke="#e9dfc5" stroke-width="2"/>`).join('');
const loom=(sh)=>`<rect x="90" y="190" width="16" height="320" fill="${wood}"/><rect x="474" y="190" width="16" height="320" fill="${wood}"/><rect x="80" y="180" width="420" height="18" fill="${dk}"/><rect x="100" y="480" width="380" height="26" rx="13" fill="#d8ccb0" stroke="${dk}" stroke-width="3"/>${warp(130,450,198,480,22)}<rect x="110" y="372" width="360" height="12" fill="${dk}"/>${sh}`;
const shuttle=`<g class="shut"><ellipse cx="0" cy="366" rx="26" ry="7" fill="#c9a24a" stroke="${INK}" stroke-width="2"/></g>`;
const M=[
 `<g><circle cx="190" cy="330" r="92" fill="none" stroke="${wood}" stroke-width="8"/>${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<path d="M190,330L${f1(190+88*Math.cos(a))},${f1(330+88*Math.sin(a))}" stroke="${wood}" stroke-width="3"/>`}).join('')}<path d="M150,420 L120,520 M230,420 L260,520 M110,520 H290" stroke="${dk}" stroke-width="8"/><path d="M190,238 L70,250" stroke="${INK}" stroke-width="2"/><rect x="50" y="244" width="30" height="10" fill="#e9dfc5" stroke="${INK}"/>
  <g transform="translate(250,40) scale(.62)">${loom(`<ellipse cx="290" cy="366" rx="22" ry="6" fill="#c9a24a" stroke="${INK}" stroke-width="2"/>`)}</g></g>`,
 `<g>${loom(shuttle)}<path d="M290,120 V180 M240,120 H340" stroke="${INK}" stroke-width="3"/><circle cx="290" cy="114" r="8" fill="${dk}"/></g>`,
 `<g><rect x="90" y="250" width="380" height="20" fill="${dk}"/><rect x="90" y="470" width="380" height="20" fill="${dk}"/><rect x="90" y="250" width="16" height="240" fill="${wood}"/><rect x="250" y="250" width="12" height="240" fill="${wood}"/>${Array.from({length:8},(_,i)=>`<path d="M${120+i*16},275V330" stroke="${INK}" stroke-width="3"/><ellipse cx="${120+i*16}" cy="322" rx="5" ry="9" fill="#f4efe2" stroke="${INK}" stroke-width="1.5"/><path d="M${120+i*16},275 L${130+i*16},420" stroke="#e9dfc5" stroke-width="1.5"/>`).join('')}<rect x="110" y="410" width="140" height="14" fill="#a87a4a" stroke="${INK}" stroke-width="2"/><circle cx="380" cy="360" r="78" fill="none" stroke="${wood}" stroke-width="8"/><path d="M380,360L380,282M380,360L450,390M380,360L310,390" stroke="${wood}" stroke-width="4"/><path d="M120,300 C200,290 300,280 380,282" stroke="${INK}" stroke-width="2" fill="none"/></g>`,
 `<g><rect x="110" y="170" width="230" height="330" fill="#a87a4a" stroke="${INK}" stroke-width="3"/>${Array.from({length:4},(_,r)=>Array.from({length:5},(_,c)=>`<circle cx="${140+c*42}" cy="${210+r*70}" r="10" fill="#5b616b" stroke="${INK}" stroke-width="2"/><circle cx="${140+c*42}" cy="${232+r*70}" r="10" fill="#5b616b" stroke="${INK}" stroke-width="2"/>`).join('')).join('')}<path d="M340,300 H420" stroke="${INK}" stroke-width="7"/><path d="M380,560 C420,520 520,520 560,560z" fill="#7fb0c6"/><circle cx="440" cy="430" r="96" fill="none" stroke="${dk}" stroke-width="8"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${f1(440+96*Math.cos(a))},${f1(430+96*Math.sin(a))}L${f1(440+116*Math.cos(a))},${f1(430+116*Math.sin(a))}" stroke="${dk}" stroke-width="8"/>`}).join('')}<path d="M440,430 L440,300 L420,300" stroke="${INK}" stroke-width="5" fill="none"/></g>`,
 `<g><rect x="60" y="250" width="110" height="250" fill="#a87a4a" stroke="${INK}" stroke-width="3"/><circle cx="115" cy="320" r="34" fill="none" stroke="${dk}" stroke-width="6"/><g class="carr"><rect x="230" y="410" width="290" height="40" fill="${dk}"/><path d="M240,450 l-10,40 M510,450 l10,40" stroke="${INK}" stroke-width="6"/>${Array.from({length:18},(_,i)=>`<path d="M${246+i*15},410V360" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${246+i*15}" cy="372" rx="4.5" ry="8" fill="#f4efe2" stroke="${INK}" stroke-width="1.2"/><path d="M170,300 L${246+i*15},362" stroke="#e9dfc5" stroke-width="1"/>`).join('')}</g><path d="M170,500 H540" stroke="${INK}" stroke-width="4"/></g>`,
 `<g>${loom(shuttle)}<circle cx="490" cy="250" r="36" fill="none" stroke="#5b616b" stroke-width="8"/><path d="M470,220 L440,70 M510,222 L540,70" stroke="${INK}" stroke-width="3"/><path d="M60,64 H560" stroke="#5b616b" stroke-width="12"/><circle cx="490" cy="64" r="22" fill="#5b616b"/></g>`];
const spool=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-9" y="-14" width="18" height="4" fill="${dk}"/><rect x="-9" y="10" width="18" height="4" fill="${dk}"/><rect x="-7" y="-10" width="14" height="20" fill="#f4efe2" stroke="${INK}" stroke-width="1.2"/></g>`;
const bolt=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-17" y="-8" width="34" height="16" rx="7" fill="#e9d8b0" stroke="${INK}" stroke-width="1.5"/><path d="M-9,-8v16M1,-8v16" stroke="#c8b48a" stroke-width="1.5"/></g>`;
const pan=(id,item,n,cols,sp)=>`<g id="${id}"><path d="M-62,0 L0,-120 L62,0" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-72,0 H72 Q62,26 0,26 Q-62,26 -72,0z" fill="#c9a24a" stroke="${INK}" stroke-width="2.5"/><g class="items">${Array.from({length:n},(_,i)=>item((i%cols-(cols-1)/2)*sp,-14-Math.floor(i/cols)*22)).join('')}</g></g>`;
const svg=`<rect width="${Wd}" height="${H}" fill="#e9e1cf"/><rect y="530" width="${Wd}" height="90" fill="#cdbf9f"/>
 <g transform="translate(14,70) scale(.84)">${M.map((m,i)=>`<g class="lay${i?' off':''}" data-m="${i}">${m}</g>`).join('')}</g>
 <g><path d="M755,560 V200" stroke="${INK}" stroke-width="12"/><path d="M685,566 H825" stroke="${INK}" stroke-width="12"/><g class="beam" id="beam7" style="transform-origin:755px 200px"><path d="M590,200 H920" stroke="#5b616b" stroke-width="10" stroke-linecap="round"/></g><circle cx="755" cy="200" r="11" fill="#c9a24a" stroke="${INK}" stroke-width="3"/>
 ${pan('panL',spool,12,4,30)}${pan('panR',bolt,12,3,38)}</g>`;
const vb=scene(fig,Wd,H,svg);
const ov=$('.ov',fig);
ov.innerHTML=`<span class="lbx" id="mt7" style="${at(vb,[290,36])}"></span><span class="lbx" id="pl7" style="${at(vb,[590,590])}">Spinning<small>yarn per day</small></span><span class="lbx" id="pr7" style="${at(vb,[915,590])}">Weaving<small>cloth per day</small></span>`;
const S=[
 {lab:'By hand',sm:'before 1733',m:0,s:3,w:3,t:'Spinning wheel and handloom',h:'Before 1733: by hand',p:'A spinner on a wheel made one thread at a time. It took several spinners to keep one weaver at a handloom supplied with yarn, and the two kept pace.'},
 {lab:'1733',sm:'Kay',m:1,s:3,w:6,t:'Kay’s flying shuttle, 1733',h:'1733: the flying shuttle',p:'The weaver jerks a cord and the shuttle shoots across the loom on little wheels. One weaver can make wider cloth, much faster, and the spinners cannot keep up: yarn runs short.'},
 {lab:'c.1764',aria:'about 1764',sm:'Hargreaves',m:2,s:6,w:6,t:'Hargreaves’s spinning jenny, about 1764',h:'About 1764: the spinning jenny',p:'One wheel turns many spindles at once: 8 at first, later dozens. Small and cheap, it was used at home. Its thread was soft, fit only for the weft, the crosswise threads.'},
 {lab:'1769',sm:'Arkwright',m:3,s:9,w:6,t:'Arkwright’s water frame, 1769',h:'1769: the water frame',p:'Rollers stretch the cotton before it is twisted, so the thread is strong enough for the warp, the lengthwise threads. Too big for a cottage, it was driven by a water wheel: the start of the factory.'},
 {lab:'1779',sm:'Crompton',m:4,s:12,w:6,t:'Crompton’s mule, 1779',h:'1779: the mule',p:'A cross between the jenny and the water frame, hence its name: thread both strong and fine, on hundreds of spindles. Spinning now far outran weaving, and handloom weavers were in great demand.'},
 {lab:'1785',sm:'Cartwright',m:5,s:12,w:11,t:'Cartwright’s power loom, 1785',h:'1785: the power loom',p:'A loom driven by water or steam. Early power looms were clumsy, but improved ones spread from the 1820s, and by the 1830s the handloom weavers, once well paid, were among the poorest workers.'}];
const beam=$('#beam7',fig),L=$('#panL',fig),R=$('#panR',fig);
function set(i){
  const s=S[i],t=Math.max(-20,Math.min(20,(s.w-s.s)*3.6)),a=t*Math.PI/180;
  $$('.lay',fig).forEach(g=>g.classList.toggle('off',+g.dataset.m!==s.m));
  beam.style.transform=`rotate(${t}deg)`;
  L.setAttribute('transform',`translate(${f1(755-160*Math.cos(a))},${f1(200-160*Math.sin(a)+120)})`);
  R.setAttribute('transform',`translate(${f1(755+160*Math.cos(a))},${f1(200+160*Math.sin(a)+120)})`);
  $$('.items>g',L).forEach((g,j)=>g.style.opacity=j<s.s?1:0);$$('.items>g',R).forEach((g,j)=>g.style.opacity=j<s.w?1:0);
  $('#mt7',fig).textContent=s.t;
  say(cap,{who:s.sm,h:s.h,p:s.p});
}
L.style.transition=R.style.transition='transform .8s cubic-bezier(.4,1.4,.5,1)';
track($('#track7'),S,set,$('#play7'));
/* the shuttle flies and the mule's carriage runs out and back, unless motion is reduced */
if(!RM){
  let raf=0,run=false;const t0=performance.now();
  const tick=t=>{const k=(t-t0)/1000;$$('.shut',fig).forEach(g=>g.setAttribute('transform',`translate(${f1(290+150*Math.sin(k*2.6))},0)`));$$('.carr',fig).forEach(g=>g.setAttribute('transform',`translate(${f1(-30+30*Math.sin(k*1.2))},0)`));raf=requestAnimationFrame(tick)};
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!run){run=true;raf=requestAnimationFrame(tick)}else if(!v&&run){run=false;cancelAnimationFrame(raf)}}).observe(fig);
}
}

/* ---------- slide 8: the Severn gorge ---------- */
{
const fig=$('#gorge8'),cap=$('#cap8'),Wd=1000,H=600;
const svg=`<rect width="${Wd}" height="${H}" fill="url(#skyG)"/>
 <path d="M0,150 C120,170 260,260 360,420 L380,600 H0z" fill="#7f9a62"/><path d="M1000,170 C880,190 760,280 650,420 L620,600 H1000z" fill="#7a955e"/>
 <path d="M300,470 C420,440 580,450 700,470 L740,600 H260z" fill="#6f98ad"/><path d="M330,500 Q500,480 680,500" stroke="#9cc0d2" stroke-width="3" fill="none"/>
 <g class="item" data-s="0"><path d="M90,430 L120,250 H210 L240,430z" fill="#b8a888" stroke="${INK}" stroke-width="3"/><path d="M150,250 q15-40 0-70 q-15 30 0 70z M180,250 q12-30 0-50 q-12 20 0 50z" fill="url(#fireG)"/><rect x="146" y="360" width="38" height="70" fill="#2f2f33"/><circle cx="270" cy="400" r="34" fill="none" stroke="${INK}" stroke-width="5"/><path d="M270,366V434M236,400H304" stroke="${INK}" stroke-width="3"/>${[[44,424],[66,440],[30,444]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="26" ry="10" fill="#2f2f33"/>`).join('')}</g>
 <g class="item" data-s="1"><rect x="40" y="520" width="110" height="60" fill="#a85238" stroke="${INK}" stroke-width="2.5"/><path d="M34,522 L95,494 156,522z" fill="#4a4f57" stroke="${INK}" stroke-width="2"/><rect x="120" y="470" width="16" height="50" fill="#8a3f2b" stroke="${INK}" stroke-width="2"/><path d="M60,560 h60" stroke="#f07a1f" stroke-width="6"/></g>
 <g class="item" data-s="2"><path d="M360,478 Q500,330 640,478" fill="none" stroke="#3d424a" stroke-width="10"/><path d="M372,478 Q500,352 628,478" fill="none" stroke="#3d424a" stroke-width="5"/><path d="M384,478 Q500,372 616,478" fill="none" stroke="#3d424a" stroke-width="4"/><path d="M340,400 H660" stroke="#3d424a" stroke-width="10"/>${Array.from({length:9},(_,i)=>`<path d="M${380+i*30},400 V${f1(478-(1-Math.pow((380+i*30-500)/140,2))*120)}" stroke="#3d424a" stroke-width="3"/>`).join('')}<path d="M340,392 H660" stroke="#5b616b" stroke-width="4"/></g>
 <g class="item" data-s="3"><rect x="760" y="380" width="180" height="100" fill="#a85238" stroke="${INK}" stroke-width="2.5"/><path d="M752,382 L850,340 948,382z" fill="#4a4f57" stroke="${INK}" stroke-width="2"/><rect x="900" y="230" width="24" height="150" fill="#8a3f2b" stroke="${INK}" stroke-width="2"/><circle cx="912" cy="206" r="18" fill="#6b6b6f" opacity=".6"/><circle cx="930" cy="180" r="24" fill="#7b7b7f" opacity=".45"/><circle cx="800" cy="520" r="22" fill="#5b616b" stroke="${INK}" stroke-width="3"/><circle cx="800" cy="566" r="22" fill="#5b616b" stroke="${INK}" stroke-width="3"/><path d="M700,543 H780 M820,543 H900" stroke="#f07a1f" stroke-width="7"/>${[0,1,2].map(i=>`<rect x="${880}" y="${560+i*10}" width="70" height="7" fill="#3d424a"/>`).join('')}</g>`;
const vb=scene(fig,Wd,H,svg),ov=$('.ov',fig);
ov.innerHTML=lbx(vb,[165,150],'Coke furnace<small>1709</small>','off')+lbx(vb,[95,462],'Forge<small>1750s</small>','off')+lbx(vb,[500,316],'The Iron Bridge<small>1779</small>','off')+lbx(vb,[850,318],'Puddling and rolling<small>1784</small>','off')+lbx(vb,[500,560],'River Severn','dk sm');
const L8=$$('.lbx',ov).slice(0,4);
const S=[
 {lab:'1709',h:'Smelting with coke',p:'Abraham Darby I smelted iron at Coalbrookdale with coke, made by baking coal. Coke is strong enough to bear a tall load of ore and burns hot. At first his iron went into cast pots and pans.'},
 {lab:'1750s',h:'Pig iron for the forges',p:'Abraham Darby II made coke pig iron good enough for forges to hammer into wrought iron, the tough iron for tools, nails and chains. His new furnaces at Horsehay and Ketley made it in quantity.'},
 {lab:'1779',h:'The Iron Bridge',p:'Abraham Darby III built a bridge across the Severn from about 380 tons of cast iron. It opened in 1781 and still stands; the town around it is called Ironbridge.'},
 {lab:'1784',h:'Puddling and rolling',p:'Henry Cort stirred molten pig iron in a puddling furnace to burn out the carbon, then squeezed it between grooved rollers instead of hammering it. Wrought iron could now be made with coal alone, quickly and cheaply.'}];
track($('#track8'),S,i=>{$$('svg .item',fig).forEach(g=>g.classList.toggle('on',+g.dataset.s<=i));L8.forEach((l,j)=>l.classList.toggle('off',j>i));say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p})},$('#play8'));
}

/* ---------- slide 9: the Bridgewater Canal ---------- */
{
const fig=$('#m9'),cap=$('#cap9'),M=FE,vb=E.v.nw,ov=$('.ov',fig);
const C1=M.P('worsley',[-2.37,53.49],'barton',[-2.33,53.458],'stretford',[-2.285,53.465],[-2.258,53.474]);
const C2=M.P('stretford',[-2.33,53.425],[-2.36,53.398],'lymm',[-2.55,53.357],'prestonbrook','runcorn');
const RD=M.P('worsley',[-2.33,53.5],[-2.29,53.492],[-2.258,53.48]);
const SEA=M.P('runcorn',[-2.8,53.36],[-2.92,53.38],[-2.99,53.405]);
M.build(fig,vb,'',`<path class="route dash" data-s="0" style="stroke:#8a6a4a" d="${route(RD)}"/>`+`<g style="--c:#2f6f8f">${rt(C1,1,'alt')}${rt(C2,3,'alt')}</g>`+`<path class="route dash" data-s="3" d="${route(SEA)}"/>`);
ov.innerHTML=M.mk('worsley','Worsley mines','t')+M.mk([-2.255,53.476],'Manchester','b','','')+M.mk('runcorn','Runcorn','b')+M.mk('liverpool','Liverpool','b')+M.mk('warrington','Warrington','b','optl')+
 M.mk('barton','Barton Aqueduct','l','optl','b1')+M.lab(vb,[-2.5,53.42],'Mersey','sea')+M.lab(vb,[-2.2,53.525],'Irwell','sea opt')+
 M.off(vb,[-2.62,53.285],'Canal Mania: canals across England','','mania')+
 `<span class="cargo" id="cargo9"><i><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 9h14l-2 6H5z" fill="#2f2f33" stroke="#000" stroke-width="1"/><circle cx="7" cy="7" r="2.2" fill="#2f2f33"/><circle cx="11" cy="6" r="2.5" fill="#2f2f33"/><circle cx="14" cy="7.5" r="2" fill="#2f2f33"/></svg></i></span>`;
M.place(ov,vb);
const cargo=$('#cargo9'),pr=$('#price9');
const S=[
 {lab:'Before',sm:'1761',h:'Coal by packhorse',p:'Coal from the Duke of Bridgewater’s mines at Worsley went to Manchester by packhorse and cart on bad roads, or by the River Irwell, whose owners charged high tolls. Coal in Manchester was dear.',r:[0],f:[0],at:[-2.31,53.496],m:1,t:'dear',on:[]},
 {lab:'1761',h:'The Duke’s canal',p:'The canal opened in July 1761, planned by the Duke’s engineer James Brindley. At Barton it crossed the Irwell on an aqueduct, a wonder of its day. One horse could tow a barge carrying many tons of coal.',r:[1],f:[1],at:[-2.258,53.474],m:1,t:'dear',on:['b1']},
 {lab:'1762',h:'Coal at half the price',p:'Within a year the price of coal in Manchester fell by half. Cheap fuel for homes and workshops helped the town to grow.',r:[1],at:[-2.258,53.474],m:.5,t:'half the price',on:['b1']},
 {lab:'1776',h:'On to the Mersey',p:'The canal was carried on to Runcorn on the Mersey, giving Manchester a cheap water route to the port of Liverpool.',r:[1,3],f:[3],at:'runcorn',m:.5,t:'half the price',on:['b1']},
 {lab:'1790s',h:'Canal Mania',p:'In the early 1790s dozens of new canals were planned, and investors rushed to buy shares. By the 1830s canals joined the Mersey, the Trent, the Severn and the Thames.',r:[1,3],at:null,m:.5,t:'half the price',on:['b1','mania']}];
let prev=[];
track($('#track9'),S,i=>{
  routes(fig,S[i].r,S[i].f||[]);
  marks(ov,S[i].on,prev);prev=S[i].on;
  cargo.style.opacity=S[i].at?1:0;if(S[i].at)place(cargo,vb,M.pt(S[i].at));
  meter(pr,S[i].m,S[i].t);say(cap,{yr:S[i].lab==='Before'?'Before 1761':S[i].lab,h:S[i].h,p:S[i].p});
},$('#play9'));
}

/* ---------- slide 10: the steam engine ---------- */
{
const fig=$('#engine10'),cap=$('#cap10'),Wd=1000,H=620,PX=380,PY=150,LA=200,RA=200;
const svg=`<rect width="${Wd}" height="${H}" fill="#e9e1cf"/><rect y="560" width="${Wd}" height="60" fill="#b8a888"/>
 <rect x="340" y="150" width="80" height="410" fill="#c9b48a" stroke="${INK}" stroke-width="3"/>${Array.from({length:12},(_,i)=>`<path d="M340,${180+i*32}h80" stroke="#a8946c" stroke-width="2"/>`).join('')}
 <g data-k="boiler"><rect x="60" y="470" width="200" height="80" rx="38" fill="#8a8f96" stroke="${INK}" stroke-width="3"/><rect x="70" y="550" width="180" height="14" fill="#2f2f33"/><path d="M100,548 q10-24 20 0 q10-30 20 0 q10-22 20 0 q10-28 20 0" fill="url(#fireG)"/><path d="M150,470 V430" stroke="${INK}" stroke-width="8"/></g>
 <g data-k="cyl"><rect x="130" y="250" width="80" height="180" fill="#6d737c" stroke="${INK}" stroke-width="3"/><rect id="pis10" x="134" y="300" width="72" height="16" fill="#3d424a"/><g id="spray10"><path d="M150,420 l10,-60 M170,420 l0,-70 M190,420 l-10,-60" stroke="#5aa0d0" stroke-width="3" stroke-dasharray="4 5"/></g></g>
 <g data-k="cond" id="cond10"><rect x="230" y="440" width="90" height="100" fill="#9cc0d2" stroke="${INK}" stroke-width="2.5"/><rect x="258" y="462" width="34" height="56" fill="#6d737c" stroke="${INK}" stroke-width="2"/><path d="M210,420 H250 V462" stroke="${INK}" stroke-width="6" fill="none"/></g>
 <g id="pump10"><rect x="560" y="440" width="70" height="120" fill="#2f2f33"/><path d="M560,440 H630" stroke="${INK}" stroke-width="3"/><rect id="prod10" x="589" y="160" width="12" height="400" fill="#5e3b20"/></g>
 <g id="rot10"><g id="fly10" class="spin"><circle cx="680" cy="400" r="120" fill="none" stroke="#3d424a" stroke-width="12"/>${Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return `<path d="M680,400L${f1(680+116*Math.cos(a))},${f1(400+116*Math.sin(a))}" stroke="#3d424a" stroke-width="6"/>`}).join('')}<circle cx="680" cy="400" r="22" fill="#c9a24a" stroke="${INK}" stroke-width="3"/></g><path id="crod10" d="M580,150 L680,330" stroke="#5e3b20" stroke-width="10" stroke-linecap="round"/><path d="M800,400 H960" stroke="#5b616b" stroke-width="10"/><path d="M930,380 V560" stroke="${INK}" stroke-width="4"/><circle cx="930" cy="400" r="24" fill="none" stroke="#5b616b" stroke-width="6"/></g>
 <g data-k="beam" id="beam10"><path d="M${PX-LA},${PY} H${PX+RA}" stroke="#5e3b20" stroke-width="20" stroke-linecap="round"/><path d="M${PX-LA},${PY-12} a24,24 0 0 0 0,24 M${PX+RA},${PY-12} a24,24 0 0 1 0,24" stroke="#3d424a" stroke-width="5" fill="none"/></g>
 <path id="lrod10" d="M180,150 V300" stroke="#3d424a" stroke-width="8"/><circle cx="${PX}" cy="${PY}" r="12" fill="#c9a24a" stroke="${INK}" stroke-width="3"/>`;
const vb=scene(fig,Wd,H,svg),ov=$('.ov',fig);
ov.innerHTML=lbx(vb,[160,600],'Boiler','dk sm')+lbx(vb,[170,236],'Cylinder','sm')+`<span class="lbx sm" id="lc10" style="${at(vb,[275,425])}">Condenser</span>`+lbx(vb,[380,112],'Beam','sm')+`<span class="lbx sm" id="lp10" style="${at(vb,[700,500])}">Pump rod<small>to the mine</small></span><span class="lbx sm" id="lf10" style="${at(vb,[680,560])}">Flywheel</span><span class="lbx sm" id="ls10" style="${at(vb,[100,330])}">Cold-water jet</span>`;
const N={
 newcomen:{yr:'1712',h:'Newcomen’s engine',p:'Steam fills the cylinder; a jet of cold water then condenses it, the air pushes the piston down, and the beam lifts the pump rod. Cooling and reheating the cylinder at every stroke wasted much of the coal. Engines like this pumped water out of mines for decades.',m:1,t:'a lot'},
 watt:{yr:'1776',h:'Watt’s separate condenser',p:'Watt cooled the steam in a vessel of its own, so the cylinder stayed hot all the time. His engine burned far less coal, so it paid to use one even far from a coalfield, as at the tin and copper mines of Cornwall.',m:.35,t:'far less'},
 rot:{yr:'1781',h:'Turning a wheel',p:'The sun-and-planet gear turned the beam’s rocking into a turning wheel, and from 1782 Watt’s engines pushed both ways. Now steam could drive the machines of mills, breweries and ironworks.',m:.35,t:'far less'}};
let mode='newcomen';
const beam=$('#beam10',fig),pis=$('#pis10',fig),lrod=$('#lrod10',fig),prod=$('#prod10',fig),fly=$('#fly10',fig),crod=$('#crod10',fig),spray=$('#spray10',fig);
function pose(ph){
  const a=Math.sin(ph)*.17;
  beam.setAttribute('transform',`rotate(${f1(-a*180/Math.PI)} ${PX} ${PY})`);
  const lx=PX-LA*Math.cos(a),yl=PY+LA*Math.sin(a),rx=PX+RA*Math.cos(a),yr=PY-RA*Math.sin(a);
  lrod.setAttribute('d',`M${f1(lx)},${f1(yl)} V${f1(yl+150)}`);pis.setAttribute('y',f1(yl+150));
  prod.setAttribute('x',f1(rx-6));prod.setAttribute('y',f1(yr));prod.setAttribute('height',f1(560-yr));
  const fa=ph;crod.setAttribute('d',`M${f1(rx)},${f1(yr)} L${f1(680+60*Math.cos(fa))},${f1(400+60*Math.sin(fa))}`);
  fly.setAttribute('transform',`rotate(${f1(fa*180/Math.PI)} 680 400)`);
  spray.style.opacity=mode==='newcomen'&&Math.cos(ph)>0?1:0;
}
function show(v){
  mode=v;$('#cond10',fig).style.display=v==='newcomen'?'none':'';$('#pump10',fig).style.display=v==='rot'?'none':'';$('#rot10',fig).style.display=v==='rot'?'':'none';
  $('#lc10',fig).classList.toggle('off',v==='newcomen');$('#ls10',fig).classList.toggle('off',v!=='newcomen');$('#lp10',fig).classList.toggle('off',v==='rot');$('#lf10',fig).classList.toggle('off',v!=='rot');
  meter($('#coal10'),N[v].m,N[v].t);say(cap,N[v]);pose(RM?.6:ph);
}
let ph=.6,raf=0,run=false,tl=0;
const tick=t=>{if(tl)ph+=(t-tl)/1000*(mode==='newcomen'?1.4:2.4);tl=t;pose(ph);raf=requestAnimationFrame(tick)};
if(!RM)new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!run){run=true;tl=0;raf=requestAnimationFrame(tick)}else if(!v&&run){run=false;cancelAnimationFrame(raf)}}).observe(fig);
opts($('#eng10'),show);show('newcomen');
}

/* ---------- slide 11: the mill ---------- */
{
const fig=$('#mill11'),cap=$('#cap11'),Wd=1000,H=640;
const person=(x,y,s=1,c='#3f5a7a')=>`<g transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="-34" r="7" fill="#e8c9a0" stroke="${INK}" stroke-width="1.2"/><path d="M-8,-26 h16 l3,24 h-22z" fill="${c}" stroke="${INK}" stroke-width="1.2"/><path d="M-5,-2v14M5,-2v14" stroke="${INK}" stroke-width="3"/></g>`;
const mule=(x,y,w)=>`<g><rect x="${x}" y="${y-14}" width="${w}" height="10" fill="#6b4a2e"/>${Array.from({length:Math.floor(w/12)},(_,i)=>`<path d="M${x+6+i*12},${y-14}V${y-32}" stroke="${INK}" stroke-width="1.5"/>`).join('')}<path d="M${x},${y-4}v8M${x+w},${y-4}v8" stroke="${INK}" stroke-width="2"/></g>`;
const floor=(y,inner)=>`<rect x="200" y="${y}" width="600" height="100" fill="#efe6d2" stroke="${INK}" stroke-width="2"/><path d="M200,${y+12} H800" stroke="#5b616b" stroke-width="4"/>${inner}`;
const svg=`<rect width="${Wd}" height="${H}" fill="url(#skyG)"/><rect y="580" width="${Wd}" height="60" fill="#a89a7c"/>
 <g data-k="roof"><path d="M190,100 L500,40 L810,100z" fill="#4a4f57" stroke="${INK}" stroke-width="3"/></g>
 <g data-k="mach">${floor(100,'')}${floor(200,'')}<g>${mule(240,190,240)}${mule(520,190,240)}${mule(240,290,240)}${mule(520,290,240)}${person(500,190,.9)}${person(300,290,.7,'#8a3f2b')}${person(640,290,.9,'#6a4a7a')}</g></g>
 <g data-k="div">${floor(300,'')}${floor(400,'')}<g>${Array.from({length:6},(_,i)=>`<rect x="${240+i*90}" y="360" width="60" height="30" fill="#8a8f96" stroke="${INK}" stroke-width="1.5"/><circle cx="${270+i*90}" cy="352" r="8" fill="#5b616b"/>`).join('')}${Array.from({length:5},(_,i)=>`<rect x="${240+i*110}" y="455" width="80" height="36" rx="16" fill="#8a8f96" stroke="${INK}" stroke-width="1.5"/>`).join('')}${person(380,390,.85,'#8a3f2b')}${person(560,490,.85)}</g></g>
 <g><rect x="200" y="500" width="460" height="80" fill="#efe6d2" stroke="${INK}" stroke-width="2"/>${[0,1,2].map(i=>`<rect x="${240+i*120}" y="520" width="90" height="50" fill="#f4efe2" stroke="${INK}" stroke-width="1.5"/>`).join('')}</g>
 <g data-k="cap"><rect x="660" y="500" width="140" height="80" fill="#e2d3b0" stroke="${INK}" stroke-width="2"/><rect x="690" y="540" width="70" height="10" fill="#6b4a2e"/><path d="M705,540 q-6-26 14-30 q20 4 14 30z" fill="#7a4a2a" stroke="${INK}" stroke-width="1.5"/>${person(770,578,.9,'#2a2a2a')}<rect x="736" y="532" width="22" height="8" fill="#efe4c8" stroke="${INK}"/></g>
 <path d="M215,100 V580" stroke="#5b616b" stroke-width="6"/>
 <g data-k="std"><path d="M800,470 L840,440 L840,470 L880,440 L880,470 L920,440 L920,470 L960,440 V580 H800z" fill="#c9b48a" stroke="${INK}" stroke-width="2"/>${[0,1,2,3].map(i=>`<rect x="${880}" y="${548-i*20}" width="70" height="18" rx="8" fill="#f1e6c8" stroke="${INK}" stroke-width="1.5"/>`).join('')}</g>
 <g data-k="scale"><g transform="translate(240,630)"><rect x="0" y="-36" width="120" height="30" fill="#6b4a2e"/>${[0,1,2].map(i=>`<rect x="${6+i*38}" y="-70" width="34" height="34" fill="#efe4c8" stroke="${INK}" stroke-width="1.5"/><path d="M${6+i*38},-60h34M${6+i*38},-46h34" stroke="#8a6a4a" stroke-width="1.5"/>`).join('')}<circle cx="24" cy="0" r="12" fill="${INK}"/><circle cx="96" cy="0" r="12" fill="${INK}"/></g></g>
 <g class="lay" id="pw-water"><path d="M0,600 C60,580 120,600 200,590 V640 H0z" fill="#6f98ad"/><circle cx="150" cy="520" r="62" fill="none" stroke="#6b4a2e" stroke-width="7"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${f1(150+62*Math.cos(a))},${f1(520+62*Math.sin(a))}L${f1(150+78*Math.cos(a))},${f1(520+78*Math.sin(a))}" stroke="#6b4a2e" stroke-width="7"/>`}).join('')}<path d="M150,520 L215,520" stroke="${INK}" stroke-width="5"/></g>
 <g class="lay off" id="pw-steam"><rect x="60" y="430" width="140" height="150" fill="#a85238" stroke="${INK}" stroke-width="2.5"/><path d="M54,432 L130,400 206,432z" fill="#4a4f57" stroke="${INK}" stroke-width="2"/><rect x="40" y="150" width="30" height="430" fill="#8a3f2b" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="120" r="24" fill="#6b6b6f" opacity=".6"/><circle cx="80" cy="86" r="32" fill="#7b7b7f" opacity=".45"/><circle cx="130" cy="500" r="40" fill="none" stroke="#3d424a" stroke-width="7"/><path d="M130,500 L215,480" stroke="${INK}" stroke-width="5"/></g>`;
const vb=scene(fig,Wd,H,svg);
$('.ov',fig).insertAdjacentHTML('beforeend',lbx(vb,[505,148],'Spinning','sm')+lbx(vb,[505,248],'Spinning','sm')+lbx(vb,[505,328],'Carding','sm')+lbx(vb,[505,428],'Drawing and roving','sm')+lbx(vb,[880,598],'Weaving shed','sm')+lbx(vb,[420,618],'Bales in','sm'));
const PT=[
 {lab:'Under one roof',x:500,y:66,k:'roof',h:'Centralisation: under one roof',p:'Hundreds of workers came to one building at set hours, where the owner could watch them and one engine could drive every machine.'},
 {lab:'Machines',x:300,y:172,k:'mach',h:'Use of machinery',p:'Each floor held rows of machines. A spinner minded a pair of mules with hundreds of spindles, helped by children who mended broken threads.'},
 {lab:'Division of labour',x:560,y:378,k:'div',h:'Division of labour',p:'The cotton passed from floor to floor: opened and cleaned, carded into a soft rope, drawn out, spun into yarn and woven. Each worker did one step, again and again.'},
 {lab:'Capital',x:730,y:520,k:'cap',h:'Capitalist production',p:'The building, the engine and the machines cost thousands of pounds. Owners found the money from their own profits, partners and family, and banks, and the profits were theirs.'},
 {lab:'Economy of scale',x:300,y:520,k:'scale',h:'Economy of scale',p:'One engine drove hundreds of machines. The more the mill made, the less each pound of yarn or yard of cloth cost to make.'},
 {lab:'Standard goods',x:868,y:414,k:'std',h:'Standardisation and uniformity',p:'Machines made yarn and cloth of the same quality every time, sold by the piece all over the world.'}];
taps(fig,PT,vb,p=>{focus(fig,p.k);say(cap,{h:p.h,p:p.p})});
const N={water:{who:'Water power',h:'By a fast stream',p:'The first mills, like Arkwright’s at Cromford (1771), stood beside fast streams in the hills, often far from towns, and housed their workers nearby. Tap a label to see the six features of the factory system.'},
 steam:{who:'Steam power',h:'In the town, by the coal',p:'With a steam engine a mill could be built in a town, beside a canal or a coalfield, where workers already lived. Manchester grew around such mills. Tap a label to see the six features of the factory system.'}};
opts($('#pow11'),v=>{$('#pw-water',fig).classList.toggle('off',v!=='water');$('#pw-steam',fig).classList.toggle('off',v!=='steam');focus(fig,null);say(cap,N[v])});
say(cap,N.water);
}

/* ---------- slide 12: cotton across the Atlantic ---------- */
{
const fig=$('#m12'),cap=$('#cap12'),M=FW,vb=W.v.cot,ov=$('.ov',fig);
const R1=M.P('neworleans',[-87,26],[-82.5,24.3],[-79.6,26.8],[-76,32],[-65,38.6],[-45,45],[-25,49.5],[-11,51.6],'liverpool');
const R1b=M.P('charleston',[-75,33.6],[-65,38.6]);
const R2=M.P('liverpool',[-12,53.2],[-30,51.8],[-50,46.2],[-66,41.2],'newyork');
M.build(fig,vb,M.rg('cottonS','color-mix(in srgb,#f4f1ea 70%,var(--land))','gone'),rt(R1,2)+rt(R1b,2)+rt(R2,3,'alt','--c:var(--steel)'));
ov.innerHTML=M.mk('liverpool','Liverpool','l','port')+M.mk('neworleans','New Orleans','r','','us')+M.mk('charleston','Charleston','r','optl','us')+M.mk('newyork','New York','r','','ny')+
 M.lab(vb,[-85,35.6],'cotton South','tag off','cs')+M.lab(vb,[-40,36],'Atlantic Ocean')+M.off(vb,[-40,47.2],'raw cotton','','c1')+M.off(vb,[-36,53.4],'cloth','','c2');
M.place(ov,vb);
const bg=$('#bales12 .bg');bg.innerHTML='<i></i>'.repeat(100);
const S=[
 {lab:'1760',h:'Before the machines',p:'British spinners worked cotton from the West Indies, Brazil and the eastern Mediterranean. Call the cotton spun in Britain in 1760 one bale.',n:1,on:[],r:[],f:[]},
 {lab:'1785',h:'Ten times as much',p:'With the jenny, the water frame and the mule, Britain spun ten times as much cotton in 1785 as in 1760.',n:10,on:[],r:[],f:[]},
 {lab:'1793',h:'The cotton gin',p:'Whitney’s gin made inland cotton worth growing, and planting spread across the South, worked by enslaved people: about 700,000 in the United States in 1790, about 1.5 million by 1820.',n:10,on:['us','cs','c1'],r:[2],f:[2]},
 {lab:'1815',h:'Cloth for the world',p:'Cotton goods were now more than 40% of the value of Britain’s exports. Cloth went back across the Atlantic, and all over the world.',n:10,on:['us','cs','c1','c2','ny'],r:[2,3],f:[3]},
 {lab:'1825',h:'A hundred times as much',p:'Britain spun about a hundred times as much cotton as in 1760, and most of its raw cotton came from the United States.',n:100,on:['us','cs','c1','c2','ny'],r:[2,3],f:[]}];
let prev=[];
track($('#track12'),S,i=>{
  routes(fig,S[i].r,S[i].f);marks(ov,S[i].on,prev);prev=S[i].on;
  $('[data-r="cottonS"]',fig).classList.toggle('gone',i<2);
  $$('i',bg).forEach((c,j)=>c.classList.toggle('on',j<S[i].n));
  $('#bales12 p').innerHTML=`Cotton spun in Britain, one square for each bale of 1760:<br><b>${S[i].n===1?'1760: one':S[i].n===100?'1825: a hundred':'1785: ten'}</b>${i===2||i===3?' (and growing)':''}`;
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play12'));
}

/* ---------- slide 13: America's first mills, a chain of events ---------- */
{
const sl=$('#s13'),m=$('#m13'),d=$('#d13'),M=FW,mov=$('.ov',m),dov=$('.ov',d);
const ATL=[860,45.5,1000,750],NEA=[1014,449.1,92,69],dv=[0,0,800,500];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
const mv=(path,n,dur,r,fill,stroke)=>RM?'':Array.from({length:n},(_,j)=>`<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${f1(-j*dur/n)}s" path="${path}"/></circle>`).join('');
const spin=(cx,cy,dur,dir=1)=>RM?'':`<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${dir*360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;

/* 1780s: Evans's mill, in section: grain goes up the elevator, through the millstones and along the screw */
const GRAIN='M690,424L592,430L592,104L432,104L432,262M432,300L432,398L322,398';
const evans=`<rect width="800" height="500" fill="#e9e4d8"/><rect y="440" width="800" height="60" fill="#b9a77f"/><path d="M0,452H262V500H0Z" fill="#7ba5bd"/>
 <path d="M240,80L435,26L630,80Z" fill="#8a6a4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
 <rect x="250" y="80" width="370" height="360" fill="#f4ecd8" stroke="${INK}" stroke-width="4"/><path d="M250,200H620M250,320H620" stroke="${INK}" stroke-width="3"/>
 <g>${Array.from({length:8},(_,k)=>{const a=k*Math.PI/4;return `<path d="M170,380L${f1(170+60*Math.cos(a))},${f1(380+60*Math.sin(a))}" stroke="#6b4a2e" stroke-width="5"/>`}).join('')}<circle cx="170" cy="380" r="62" fill="none" stroke="#6b4a2e" stroke-width="8"/>${spin(170,380,6,-1)}</g>
 <path d="M178,380H250" stroke="#6b4a2e" stroke-width="7"/>
 <path d="M580,100V428M604,100V428" stroke="#6b4a2e" stroke-width="3"/><circle cx="592" cy="100" r="13" fill="#cdb98f" stroke="${INK}" stroke-width="3"/><circle cx="592" cy="428" r="13" fill="#cdb98f" stroke="${INK}" stroke-width="3"/>
 ${Array.from({length:10},(_,k)=>`<rect x="604" y="${118+k*31}" width="11" height="9" fill="#8a6a4a"/>`).join('')}
 <path d="M412,124H452L440,150H424Z" fill="#cdb98f" stroke="${INK}" stroke-width="2.5"/><path d="M432,150V258" stroke="#8a6a4a" stroke-width="4"/>
 <ellipse cx="432" cy="272" rx="62" ry="11" fill="#9a9a92" stroke="${INK}" stroke-width="3"/><ellipse cx="432" cy="290" rx="62" ry="11" fill="#b1b1a8" stroke="${INK}" stroke-width="3"/><path d="M432,301V316" stroke="#8a6a4a" stroke-width="4"/>
 <rect x="322" y="386" width="122" height="24" rx="12" fill="#cdb98f" stroke="${INK}" stroke-width="3"/>${Array.from({length:7},(_,k)=>`<path d="M${332+k*16},388l8,20" stroke="#6b4a2e" stroke-width="2.5"/>`).join('')}
 ${[270,300].map(x=>`<rect x="${x}" y="402" width="26" height="36" rx="5" fill="#a77b4f" stroke="${INK}" stroke-width="2.5"/>`).join('')}
 <g transform="translate(700,422)"><rect x="-44" y="-26" width="88" height="22" fill="#8a5a32" stroke="${INK}" stroke-width="2.5"/>${[-26,0,26].map(x=>`<ellipse cx="${x}" cy="-32" rx="13" ry="10" fill="#e2cf9a" stroke="${INK}" stroke-width="2"/>`).join('')}<circle cx="-26" cy="2" r="11" fill="#6b4a2e"/><circle cx="26" cy="2" r="11" fill="#6b4a2e"/></g>
 ${mv(GRAIN,6,6,6,'#e2b648','#8a6512')}`;
const evansL=L([170,290],'Water wheel')+L([700,360],'Grain in')+L([700,250],'Elevator<small>lifts it</small>')+L([486,228],'Millstones<small>grind it</small>')+
 L([392,360],'Screw<small>carries the flour</small>')+L([284,470],'Flour out');

/* 1793: the gin, opened up: teeth pull the fibre through the slots, the seeds stay behind */
const fluff=(x,y,seed)=>`<circle cx="${x}" cy="${y}" r="11" fill="#fbf8f0" stroke="#c9c2b0" stroke-width="1.5"/>${seed?`<circle cx="${x+2}" cy="${y+1}" r="3.5" fill="#3a2a20"/>`:''}`;
const teeth=Array.from({length:18},(_,k)=>{const a=k*Math.PI/9;return `<path d="M${f1(395+55*Math.cos(a))},${f1(265+55*Math.sin(a))}L${f1(395+68*Math.cos(a+.12))},${f1(265+68*Math.sin(a+.12))}" stroke="#4a4f57" stroke-width="4"/>`}).join('');
const brush=Array.from({length:14},(_,k)=>{const a=k*Math.PI/7;return `<path d="M${f1(500+28*Math.cos(a))},${f1(265+28*Math.sin(a))}L${f1(500+44*Math.cos(a))},${f1(265+44*Math.sin(a))}" stroke="#6b4a2e" stroke-width="3"/>`}).join('');
const gin=`<rect width="800" height="500" fill="#e9e4d8"/><rect y="430" width="800" height="70" fill="#cdbf9f"/>
 <rect x="280" y="150" width="290" height="240" fill="#a77b4f" stroke="${INK}" stroke-width="4"/><rect x="296" y="166" width="258" height="208" fill="#efe3c8"/>
 <path d="M240,62H350L336,166H296Z" fill="#c9a77a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
 ${[[268,84],[296,80],[324,86],[282,108],[310,112],[300,138],[318,152],[306,180],[314,214],[306,250]].map(([x,y],k)=>fluff(x,y,true)).join('')}
 ${Array.from({length:6},(_,k)=>`<rect x="330" y="${180+k*30}" width="7" height="22" fill="#6b4a2e"/>`).join('')}
 <g><circle cx="395" cy="265" r="55" fill="#8a8f96" stroke="${INK}" stroke-width="3"/>${teeth}<circle cx="395" cy="265" r="8" fill="${INK}"/>${spin(395,265,3)}</g>
 <g><circle cx="500" cy="265" r="28" fill="#a77b4f" stroke="${INK}" stroke-width="3"/>${brush}${spin(500,265,1.6,-1)}</g>
 <path d="M570,250H604V282H570" fill="#efe3c8" stroke="${INK}" stroke-width="3"/>
 ${[[640,300],[664,296],[688,304],[652,318],[676,322],[700,318],[664,338],[688,340]].map(([x,y])=>fluff(x,y,false)).join('')}
 ${[[290,418],[302,424],[316,420],[296,430],[310,434],[324,428],[284,432]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#3a2a20"/>`).join('')}
 <path d="M306,374V398" stroke="#6b4a2e" stroke-width="3" stroke-dasharray="4 4"/>
 <circle cx="600" cy="176" r="20" fill="none" stroke="${INK}" stroke-width="5"/><path d="M600,176L616,160L634,160" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
const ginL=L([146,92],'Seed cotton in')+L([438,446],'Teeth pull the fibre<small>through slots too narrow for seeds</small>','sm')+L([150,470],'Seeds left behind','sm')+L([672,258],'Clean fibre out');

/* 1801: locks made alike go into either musket */
const lock=`<path d="M0,0H44V18H0Z" fill="#6b7280" stroke="${INK}" stroke-width="2.5"/><path d="M8,0C4,-14 14,-22 24,-18" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="9" r="3.5" fill="${INK}"/>`;
const musket=y=>`<g transform="translate(300,${y})"><path d="M0,-22L130,-10L196,-6V14L130,10L0,26Z" fill="#8a5a32" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="196" y="-6" width="270" height="10" fill="#5b616b" stroke="${INK}" stroke-width="2"/><rect x="196" y="4" width="220" height="8" fill="#8a5a32" stroke="${INK}" stroke-width="2"/><rect x="146" y="-14" width="46" height="20" fill="none" stroke="#b5452b" stroke-width="2" stroke-dasharray="4 3"/></g>`;
const fly=(tx,ty,delay,inner)=>RM?`<g transform="translate(${tx},${ty})">${inner}</g>`:`<g>${inner}<animateTransform attributeName="transform" type="translate" from="0 0" to="${tx} ${ty}" begin="${delay}s" dur="1.3s" fill="freeze"/></g>`;
const parts=`<rect width="800" height="500" fill="#e9e4d8"/>
 <rect x="50" y="250" width="190" height="170" fill="#b08a5a" stroke="${INK}" stroke-width="3"/><path d="M50,290H240M50,350H240" stroke="#8a6a44" stroke-width="2"/>
 ${musket(170)}${musket(360)}
 <g transform="translate(120,272)">${lock}</g>
 <g transform="translate(120,330)">${fly(327,-173,.6,lock)}</g>
 <g transform="translate(120,388)">${fly(327,-42,1.8,lock)}</g>`;
const partsL=L([145,446],'Spare locks<small>all made alike</small>')+L([640,128],'Musket 1')+L([640,318],'Musket 2');

/* the maps */
const SL=M.P('london',[1.4,51.3],[-2,50.0],[-12,48.6],[-30,46.5],[-50,43.5],[-66,41.2],'newyork');
const SP=M.P('newyork',[-72.9,41.05],[-71.6,41.4],'pawtucket');
const HUD=M.P('newyork',[-73.93,40.95],[-73.96,41.3],[-73.98,41.7],[-73.95,42.0],[-73.85,42.3],'albany');
const TR=M.P([-70.2,41.8],[-60,43.2],[-40,46.5],[-20,48.6],[-7,49.6],[-1.5,50.4]);
function map(vb,over,lab){m.hidden=false;d.hidden=true;M.build(m,vb,'',over);mov.innerHTML=lab;M.place(mov,vb)}
function diagram(svg,lab){m.hidden=true;d.hidden=false;scene(d,800,500,svg);dov.innerHTML=lab;$('svg',d).setCurrentTime(0)}
const X=(c,s)=>{const [x,y]=M.pt(c);return `<path d="M${x-s},${y-s}L${x+s},${y+s}M${x+s},${y-s}L${x-s},${y+s}" stroke="var(--hot)" stroke-width="${f1(s/2.2)}" stroke-linecap="round"/>`};

const S=[
 {lab:'1780s',sm:'Evans',h:'A mill that runs itself',ft:'1780s: in Oliver Evans’s mill, machines move the grain from start to finish',
  p:'At his mill on Red Clay Creek in Delaware, Oliver Evans used a water wheel to drive elevators and screw conveyors. They carried the grain up, through the millstones and out as flour, almost without hands.',
  w:'Machines, not people, moved the work from one stage to the next: an early step towards the assembly line.'},
 {lab:'1789',sm:'Slater',h:'A mill carried in his head',ft:'1789: Samuel Slater sails from Britain to New York',
  p:'Samuel Slater had worked in an English cotton mill run on Arkwright’s system. Britain banned skilled workers and machines from leaving, so he memorised the machines and sailed to New York in 1789. From 1790 he built them for merchants in Providence, and their mill at Pawtucket, driven by the Blackstone River, was finished in 1793.',
  w:'Britain’s secret was out. Water-powered mills spread along the fast rivers of the north-east, which is why American industry began there.'},
 {lab:'1793',sm:'the gin',h:'The cotton gin',ft:'1793: Eli Whitney’s gin pulls cotton fibre away from its seeds',
  p:'In Whitney’s gin, wire teeth on a turning drum pulled the fibre through slots too narrow for the seeds, and a brush swept it off the teeth. With a gin, one worker could clean far more cotton than by hand.',
  w:'Cotton became cheap. Planting spread across the South, worked by enslaved people, and the mills of Britain and New England had all the raw cotton they could spin.'},
 {lab:'1801',sm:'muskets',h:'Parts made alike',ft:'1801: make every part the same, and any lock fits any musket',
  p:'Whitney promoted interchangeable parts for the army’s muskets: if every part was made the same, a broken gun could be mended with a spare. His show for officials in 1801 was probably staged; the government armouries made the idea work in the 1820s.',
  w:'Parts that fit any machine could be made in quantity and put together quickly: another root of mass production.'},
 {lab:'1807',sm:'Clermont',h:'Steam on the Hudson',ft:'1807: the Clermont steams up the Hudson from New York to Albany',
  p:'Robert Fulton’s Clermont, driven by a Boulton and Watt engine, carried passengers the 150 miles from New York to Albany in about 32 hours, against the current.',
  w:'Boats no longer had to wait for the wind. Steamboats soon carried people and goods on America’s great rivers.'},
 {lab:'1812',sm:'war',yr:'1807–1815',h:'Cut off from Europe',ft:'1807 to 1815: trade with Europe cut, and a new kind of mill at Waltham',
  p:'The Embargo Act of 1807 kept American ships out of every foreign port, and in 1812 the United States went to war with Britain. With British goods cut off, merchants put their money into mills: in 1814 the Boston Manufacturing Company opened a mill at Waltham where raw cotton went in and finished cloth came out.',
  w:'Unable to buy British goods, Americans made their own. This, the chapter says, was the real start of America’s Industrial Revolution.'}];
chain(sl,S,i=>{
  if(i===0)diagram(evans,evansL);
  else if(i===1){map(ATL,rt(SL,0)+rt(SP,0),M.lab(ATL,[-2.5,53.2],'Britain','tag')+M.lab(ATL,[-38,40],'Atlantic Ocean')+
    M.mk('london','','r')+M.mk('newyork','New York, 1789','b')+M.mk('pawtucket','Pawtucket','t'));routes(m,[0],[0])}
  else if(i===2)diagram(gin,ginL);
  else if(i===3)diagram(parts,partsL);
  else if(i===4){map(NEA,rt(HUD,0),M.mk('newyork','New York','l')+M.mk('albany','Albany','r')+M.lab(NEA,[-74.75,41.6],'Hudson River','sea')+M.lab(NEA,[-72.3,40.3],'Atlantic Ocean'));routes(m,[0],[0])}
  else{map(ATL,rt(TR,null,'dash on')+X([-38,46.8],14),M.lab(ATL,[-2.5,53.2],'Britain','tag')+M.lab(ATL,[-82,39.5],'United States','tag')+
    M.off(ATL,[-38,43.6],'Trade cut, 1807–1815')+M.mk([-71.24,42.38],'Waltham, 1814','t'))}
});
liveSvg(d);
}

/* ---------- slide 14: mill and mine ---------- */
{
const fig=$('#work14'),cap=$('#cap14'),Wd=1000,H=600;
const fig1=(x,y,s,c,pose='')=>`<g transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="-36" r="8" fill="#e8c9a0" stroke="${INK}" stroke-width="1.4"/><path d="M-9,-27 h18 l3,26 h-24z" fill="${c}" stroke="${INK}" stroke-width="1.4"/>${pose||`<path d="M-5,-1v15M5,-1v15" stroke="${INK}" stroke-width="3.5"/>`}</g>`;
const mill=`<g class="lay" id="w-mill"><rect width="${Wd}" height="${H}" fill="#d9cfbb"/>${Array.from({length:5},(_,i)=>`<rect x="${70+i*190}" y="70" width="90" height="120" fill="#c3d6de" stroke="#8a7a62" stroke-width="5"/><path d="M${115+i*190},70V190M${70+i*190},130h90" stroke="#8a7a62" stroke-width="3"/>`).join('')}
 <rect y="470" width="${Wd}" height="130" fill="#a89a7c"/>
 <g data-k="belt"><path d="M0,40 H1000" stroke="#5b616b" stroke-width="10"/>${[180,480,780].map(x=>`<circle cx="${x}" cy="40" r="18" fill="#3d424a"/><path d="M${x-14},48 L${x-20},330 M${x+14},48 L${x+20},330" stroke="#5e3b20" stroke-width="5"/>`).join('')}</g>
 <g>${[0,1].map(r=>`<rect x="${100}" y="${330+r*0}" width="800" height="18" fill="#6b4a2e"/>`).join('')}${Array.from({length:40},(_,i)=>`<path d="M${110+i*20},330V290" stroke="${INK}" stroke-width="2"/><ellipse cx="${110+i*20}" cy="300" rx="4" ry="8" fill="#f4efe2" stroke="${INK}" stroke-width="1"/>`).join('')}<rect x="100" y="410" width="800" height="16" fill="#5e3b20"/><path d="M120,426v44M880,426v44" stroke="${INK}" stroke-width="5"/></g>
 <g data-k="scav">${fig1(470,470,.6,'#7a6a5a',`<path d="M-9,-6 h40" stroke="${INK}" stroke-width="4"/>`).replace('translate(470,470) scale(.6)','translate(450,452) rotate(-80) scale(.6)')}<path d="M420,462 q30-10 70 0" stroke="#f4efe2" stroke-width="5" fill="none" opacity=".8"/></g>
 <g data-k="piec">${fig1(330,470,.7,'#8a3f2b')}${fig1(600,470,.72,'#6a4a7a')}</g>
 <g data-k="over">${fig1(930,470,1.05,'#2a2a2a')}<path d="M948,440 l14,26" stroke="#5e3b20" stroke-width="4"/></g>
 <g data-k="clock"><circle cx="930" cy="250" r="30" fill="#f6efdc" stroke="${INK}" stroke-width="3"/><path d="M930,250V230M930,250L944,258" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>
 <g data-k="dust">${Array.from({length:40},(_,i)=>`<circle cx="${(i*137)%1000}" cy="${60+(i*83)%380}" r="${1.5+(i%3)}" fill="#fff" opacity=".7"/>`).join('')}</g></g>`;
const mine=`<g class="lay off" id="w-mine"><rect width="${Wd}" height="${H}" fill="#3a332c"/><rect width="${Wd}" height="110" fill="url(#skyG)"/><path d="M0,110 H1000" stroke="#7f9a62" stroke-width="14"/>
 ${Array.from({length:7},(_,i)=>`<path d="M0,${170+i*62} C300,${160+i*62} 700,${190+i*62} 1000,${172+i*62}" stroke="#4a4038" stroke-width="18" fill="none"/>`).join('')}
 <g data-k="wind"><path d="M90,110 L130,20 L170,110" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="130" cy="24" r="14" fill="none" stroke="${INK}" stroke-width="4"/><rect x="200" y="50" width="90" height="60" fill="#a85238" stroke="${INK}" stroke-width="2"/><rect x="270" y="0" width="16" height="52" fill="#8a3f2b"/><path d="M144,24 L200,70" stroke="${INK}" stroke-width="2"/></g>
 <rect x="112" y="110" width="36" height="420" fill="#1e1a16"/><path d="M130,24 V420" stroke="#8a8f96" stroke-width="2"/><rect x="116" y="400" width="28" height="22" fill="#5b616b"/>
 <rect x="148" y="300" width="560" height="80" fill="#1e1a16"/><rect x="148" y="470" width="720" height="44" fill="#1e1a16"/><path d="M700,380 V470" stroke="#1e1a16" stroke-width="60"/><rect x="860" y="430" width="90" height="100" fill="#1e1a16"/><rect x="950" y="420" width="50" height="120" fill="#111"/>
 <g data-k="trap"><rect x="420" y="302" width="16" height="76" fill="#6b4a2e"/>${fig1(400,378,.55,'#5a5048',`<path d="M-9,-2 h14 v12" stroke="${INK}" stroke-width="3.5" fill="none"/>`)}</g>
 <g data-k="hurr"><g transform="translate(470,512)"><rect x="-70" y="-24" width="50" height="22" fill="#6b4a2e" stroke="${INK}" stroke-width="1.5"/><circle cx="-60" cy="0" r="5" fill="${INK}"/><circle cx="-30" cy="0" r="5" fill="${INK}"/><path d="M-20,-14 L4,-14" stroke="#8a8f96" stroke-width="2.5"/><g transform="rotate(-70)"><circle cx="18" cy="-10" r="7" fill="#e8c9a0" stroke="${INK}" stroke-width="1.2"/><path d="M10,-2 h0 l-26,8 l-2,-12z" fill="#8a3f2b" stroke="${INK}" stroke-width="1.2"/></g><path d="M4,-14 l14,-6 l22,2 M18,-20 l8,18 M34,-18 l10,16" stroke="${INK}" stroke-width="3.5" fill="none"/></g></g>
 <g data-k="hewer"><g transform="translate(900,500)"><circle cx="-18" cy="-14" r="7" fill="#e8c9a0" stroke="${INK}" stroke-width="1.2"/><path d="M-10,-18 h40 v12 h-40z" fill="#5a5048" stroke="${INK}" stroke-width="1.2"/><path d="M-10,-8 L-34,-40" stroke="#8a8f96" stroke-width="4"/></g></g>
 <g data-k="lamp"><g transform="translate(870,486)"><rect x="-6" y="-22" width="12" height="22" fill="#c9d0d6" stroke="${INK}" stroke-width="1.2"/><path d="M-6,-16h12M-6,-10h12M-6,-4h12" stroke="${INK}" stroke-width=".8"/><circle cx="0" cy="-12" r="4" fill="#ffd25a"/><circle cx="0" cy="-12" r="22" fill="#ffd25a" opacity=".18"/></g></g>
 <g data-k="gas"><path d="M870,432 q20-12 40,0 q20-12 40,0 v10 h-80z" fill="#9ccf7a" opacity=".55"/><path d="M880,440 q12-6 24,0 q12-6 24,0" stroke="#9ccf7a" stroke-width="2" fill="none"/></g></g>`;
const vb=scene(fig,Wd,H,mill+mine);
const PT={
 mill:[
  {lab:'Drive belts',x:330,y:86,k:'belt',h:'Unfenced machinery',p:'An engine turned shafts along the ceiling, and leather belts carried the power down to every machine. Nothing was fenced: hair, sleeves and fingers could be caught.'},
  {lab:'Scavenger',x:470,y:520,k:'scav',h:'The scavenger',p:'Small children crawled under the moving mules to sweep up fluff and waste cotton while the machines ran.'},
  {lab:'Piecers',x:250,y:388,k:'piec',h:'Piecers',p:'Piecers, often children, walked up and down the mules all day, joining broken threads by hand. They might walk many miles in a shift.'},
  {lab:'Overlooker',x:880,y:350,k:'over',h:'The overlooker',p:'The overlooker kept the pace up. Workers were fined for lateness, for talking, even for opening a window, and children could be beaten.'},
  {lab:'The clock',x:878,y:205,k:'clock',h:'Ruled by the clock',p:'Work began at the bell, often at six in the morning, and could run to eight at night, with short breaks for meals.'},
  {lab:'Heat and fluff',x:600,y:240,k:'dust',h:'Heat and fluff',p:'Fine spinning needed warm, damp air, so the rooms were hot and steamy, and full of cotton fluff that the workers breathed in.'}],
 mine:[
  {lab:'Winding engine',x:240,y:28,k:'wind',h:'The winding engine',p:'A steam engine at the pit head wound baskets of coal, and the miners, up and down the shaft, and pumped out the water.'},
  {lab:'Trapper',x:390,y:270,k:'trap',h:'The trapper',p:'Children as young as five or six sat alone in the dark for twelve hours, opening and shutting the doors that steered fresh air through the mine.'},
  {lab:'Hurrier',x:440,y:450,k:'hurr',h:'The hurrier',p:'Girls and boys dragged tubs of coal along passages too low to stand in, some with a chain between their legs. The report of 1842 that showed this shocked Parliament into passing the Mines Act.'},
  {lab:'Hewer',x:930,y:560,k:'hewer',h:'The hewer',p:'The hewer cut coal at the face with a pick, often lying on his side in a narrow seam.'},
  {lab:'Firedamp',x:900,y:395,k:'gas',h:'Firedamp',p:'Methane gas, firedamp, gathered in the workings. A naked candle flame could set it off, killing everyone near.'},
  {lab:'Safety lamp',x:780,y:470,k:'lamp',h:'Davy’s safety lamp',p:'Humphry Davy’s lamp of 1815 wrapped the flame in fine wire gauze, which kept it from lighting the gas outside.'}]};
const all=[...PT.mill.map(p=>({...p,m:'mill'})),...PT.mine.map(p=>({...p,m:'mine'}))];
const tp=taps(fig,all,vb,p=>{focus(fig,p.k);say(cap,{who:p.m==='mill'?'Cotton mill':'Coal mine',h:p.h,p:p.p})});
const N={mill:{who:'Cotton mill',h:'A spinning room, about 1830',p:'Rows of mules, minded by men, women and children. Tap a label.'},mine:{who:'Coal mine',h:'Under the ground, about 1840',p:'A pit in cross-section, from the winding engine to the coal face. Tap a label.'}};
opts($('#place14'),v=>{$('#w-mill',fig).classList.toggle('off',v!=='mill');$('#w-mine',fig).classList.toggle('off',v!=='mine');tp.btns.forEach((b,i)=>{b.hidden=all[i].m!==v});tp.clear();focus(fig,null);say(cap,N[v])});
tp.btns.forEach((b,i)=>{b.hidden=all[i].m!=='mill'});say(cap,N.mill);
}

/* ---------- slide 15: protest, a chain of events ---------- */
{
const sl=$('#s15'),m=$('#m15'),d=$('#d15'),M=FE,mov=$('.ov',m),dov=$('.ov',d);
const ENG=[329.8,630.9,270.9,203.2],dv=[0,0,800,450],lv=[0,0,800,320];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
function map(over,lab){m.hidden=false;d.hidden=true;M.build(m,ENG,'',over);mov.innerHTML=lab;M.place(mov,ENG)}
function diagram(svg,lab,h=450){m.hidden=true;d.hidden=false;scene(d,800,h,svg);dov.innerHTML=lab}

/* 1824 to 1830: one worker against an employer tips the balance; many together level it */
const person=(x,big,coat,hat)=>big?
 `<g transform="translate(${x},292)"><path d="M-30,0L-24,-92Q0,-106 24,-92L30,0Z" fill="${coat}" stroke="${INK}" stroke-width="3"/><circle cy="-114" r="19" fill="#e8c9a6" stroke="${INK}" stroke-width="3"/><rect x="-17" y="-160" width="34" height="30" fill="${INK}"/><rect x="-26" y="-134" width="52" height="7" fill="${INK}"/></g>`:
 `<g transform="translate(${x},292)"><path d="M-17,0L-14,-56Q0,-64 14,-56L17,0Z" fill="${coat}" stroke="${INK}" stroke-width="2.5"/><circle cy="-73" r="13" fill="#e8c9a6" stroke="${INK}" stroke-width="2.5"/><path d="M-14,-78Q0,-94 14,-78Z" fill="${hat}"/></g>`;
const WK=[[600,'#6b7f5a','#3a2a20'],[640,'#8a5a32','#2a2620'],[560,'#46566a','#3a2a20'],[520,'#7a4a6a','#2a2620'],[480,'#5b6b7a','#3a2a20']];
const seesaw=`<rect width="800" height="450" fill="#e9e4d8"/><rect y="410" width="800" height="40" fill="#cdbf9f"/>
 <path d="M400,302L352,410H448Z" fill="#8a7a64" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
 <g id="beam15" style="transform-box:view-box;transform-origin:400px 300px;transition:transform .6s ease-in-out">
  <rect x="120" y="292" width="560" height="16" rx="4" fill="#a77b4f" stroke="${INK}" stroke-width="3"/>
  ${person(190,true,'#2f3a48')}${WK.map(([x,c,h],j)=>`<g class="wk" style="transition:opacity .4s">${person(x,false,c,h)}</g>`).join('')}
 </g>`;
const seesawL=L([190,70],'Employer')+`<span class="lbx" data-n="1" style="${at(dv,[600,70])}">One worker alone<small>easy to sack and replace</small></span><span class="lbx off" data-n="5" style="${at(dv,[600,70])}">Workers together<small>can bargain over wages and hours</small></span>`;
let tm=null;
function balance(){
  const beam=$('#beam15',d),wk=$$('.wk',d);let n=RM?5:1;
  const set=()=>{wk.forEach((w,j)=>w.style.opacity=j<n?1:0);beam.style.transform=`rotate(${-12+(n-1)*3}deg)`;
    $$('[data-n]',dov).forEach(e=>e.classList.toggle('off',+e.dataset.n!==(n<5?1:5)))};
  beam.style.transition='none';set();beam.getBoundingClientRect();beam.style.transition='';
  if(!RM)tm=setInterval(()=>{if(n>=5){clearInterval(tm);return}n++;set()},700);
}

/* 1799 to 1871: from a crime to a right */
const xy=y=>f1(60+(y-1799)*640/72);
const law=`<rect width="800" height="320" fill="#e9e4d8"/><g transform="translate(0,-60)">
 <rect x="60" y="200" width="${xy(1824)-60}" height="44" fill="#b5452b"/><rect x="${xy(1824)}" y="200" width="${xy(1871)-xy(1824)}" height="44" fill="#e2b648"/><rect x="${xy(1871)}" y="200" width="${770-xy(1871)}" height="44" fill="#3d7a52"/>
 <rect x="60" y="200" width="710" height="44" fill="none" stroke="${INK}" stroke-width="3"/>
 ${[[1799,1],[1812,0],[1824,1],[1834,0],[1871,1]].map(([y,dn])=>`<path d="M${xy(y)},${dn?244:200}V${dn?280:164}" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g>`;
const LL=(pt,t,cls='')=>lbx(lv,[pt[0],pt[1]-60],t,cls);
const lawL=LL([90,312],'1799<small>unions banned</small>')+LL([xy(1812),134],'1812<small>Luddites</small>')+LL([xy(1824),312],'1824<small>ban lifted</small>')+LL([xy(1834),134],'1834<small>Tolpuddle</small>')+LL([xy(1871),312],'1871<small>unions legal</small>')+
 LL([f1((60+xy(1824))/2),222],'Banned','dk')+LL([f1((xy(1824)+xy(1871))/2),222],'Allowed, but limited')+LL([735,222],'Legal','dk');

const AUS=M.P('tolpuddle',[-3.0,50.45],[-4.3,50.15],[-5.9,49.95]);
const S=[
 {lab:'1811',sm:'Nottingham',h:'The stocking knitters',ft:'1811: frame breaking begins around Nottingham',
  p:'From March 1811 framework knitters around Nottingham broke the stocking frames of masters who cut wages or made cheap, shoddy goods. Letters signed ‘Ned Ludd’ warned the owners.',
  w:'Unions were banned and wartime bread was dear. Breaking the frames of the worst masters was a way to put pressure on all of them.'},
 {lab:'1812',sm:'crushed',yr:'1812–1813',h:'Machine breaking spreads, and is crushed',ft:'1812 to 1813: attacks in Yorkshire and Lancashire, then the trials at York',
  p:'In April 1812 Yorkshire croppers attacked Rawfolds Mill, where the owner and soldiers fought them off, and Lancashire weavers burned Westhoughton mill. Parliament made frame breaking punishable by death, and in January 1813 a special court at York tried the Yorkshire Luddites: many were hanged or transported.',
  w:'Smashing machines could not stop them, and the government answered with soldiers and the gallows. The movement faded by 1816, and workers looked for other ways to defend themselves.'},
 {lab:'1824',sm:'bargaining',yr:'1824–1830',h:'From breaking to bargaining',ft:'1824 to 1830: workers join together to bargain',
  p:'In 1824 Parliament repealed the Combination Acts, which had banned workers from combining; a new act in 1825 allowed unions but tightly limited them. Artisans and skilled workers formed Friendly Societies, and in 1830 John Doherty, a cotton spinner, set up the National Association for the Protection of Labour in Manchester to join workers of many trades.',
  w:'One worker alone could be sacked and replaced. Many together could bargain with employers over wages and hours.'},
 {lab:'1834',sm:'Tolpuddle',h:'The Grand National and the Tolpuddle Martyrs',ft:'1834: a union of all trades in London, and six labourers sentenced in Dorset',
  p:'The Grand National Consolidated Trades Union, inspired by Robert Owen, was founded in London in February 1834. Six farm labourers at Tolpuddle in Dorset, who had formed a union and sought to join it, were sentenced to seven years’ transportation to Australia for swearing a secret oath.',
  w:'The sentence was meant to frighten workers away from unions. The Grand National collapsed within the year, but mass protests won the six a pardon in 1836.'},
 {lab:'1871',sm:'legal',h:'Unions made legal',ft:'1799 to 1871: from a crime to a right',
  p:'The Trade Union Act of 1871 made trade unions legal and protected their funds.',
  w:'It had taken more than 70 years, from the Combination Act of 1799, for the law to accept that workers could organise.'}];
chain(sl,S,i=>{
  clearInterval(tm);
  if(i===0)map('',M.mk('nottingham','Nottingham','r'));
  else if(i===1)map('',M.mk('westhoughton','Westhoughton','l')+M.mk('rawfolds','Rawfolds','b')+M.mk('york','York','r'));
  else if(i===2){diagram(seesaw,seesawL);balance()}
  else if(i===3){map(rt(AUS,0,'dash'),M.mk('london','London','r')+M.mk('tolpuddle','Tolpuddle','t')+M.off(ENG,[-4.2,50.32],'to Australia'));routes(m,[0],[0])}
  else diagram(law,lawL,320);
});
Story.onLeave(()=>clearInterval(tm));
}

/* ---------- slide 16: the railway age ---------- */
{
const fig=$('#m16'),cap=$('#cap16'),M=FE,vb=E.v.eng,ov=$('.ov',fig);
const L=[
 [0,M.P('wittonpark','shildon','darlington',[-1.42,54.55],'stockton')],
 [1,M.P('liverpool','rainhill',[-2.62,53.45],[-2.45,53.465],'manchester')],
 [2,M.P('birmingham','wolverhampton',[-2.12,52.81],'crewe','warrington',[-2.63,53.45])],
 [2,M.P('london',[-0.4,51.66],[-0.81,52.06],'rugby',[-1.51,52.41],'birmingham')],
 [3,M.P('london',[-0.97,51.45],'swindon',[-2.36,51.38],'bristol')],
 [4,M.P('rugby',[-1.3,52.65],'derby',[-1.43,53.25],'leeds')],[4,M.P('leeds','york')],[4,M.P('york',[-1.45,54.3],'darlington',[-1.57,54.78],'newcastle')],
 [4,M.P('newcastle',[-2.1,54.97],'carlisle')],[4,M.P('manchester',[-2.1,53.62],[-1.8,53.69],'leeds')],[4,M.P('london',[-0.8,51.3],[-1.32,51.06],[-1.4,50.9])]];
M.build(fig,vb,'',L.map(([s,p])=>rt(p,s,'rl')).join(''));
ov.innerHTML=M.mk('london','London','r')+M.mk('birmingham','Birmingham','r')+M.mk('liverpool','Liverpool','l')+M.mk('manchester','Manchester','r')+M.mk('bristol','Bristol','l')+M.mk('stockton','Stockton','r','optl')+M.mk('darlington','Darlington','l','optl')+
 M.mk('newcastle','Newcastle','r','optl','n4')+M.mk('york','York','r','optl','n4')+M.mk('leeds','Leeds','l','optl','n4')+M.mk('derby','Derby','r','optl','n4')+M.off(vb,[2.7,53.5],'over 6,000 miles','','n4');
M.place(ov,vb);
const S=[
 {lab:'1825',h:'The Stockton and Darlington',p:'On 27 September 1825 Locomotion No. 1 pulled the opening train of the Stockton and Darlington Railway, about 25 miles of track built to carry coal from the pits to the River Tees. Horses still pulled many of its trains.'},
 {lab:'1830',h:'Liverpool to Manchester',p:'At the Rainhill trials in October 1829 Stephenson’s Rocket won the right to work the new line, reaching about 30 miles an hour. The Liverpool and Manchester Railway, 31 miles long, opened on 15 September 1830, with steam trains for passengers and goods.'},
 {lab:'1838',h:'Main lines',p:'The Grand Junction Railway linked Birmingham to the Liverpool and Manchester line in 1837, and the London and Birmingham opened in 1838: London, the Midlands and the north-west were joined by rail.'},
 {lab:'1841',h:'The Great Western',p:'Isambard Kingdom Brunel’s Great Western Railway ran from London to Bristol in 1841.'},
 {lab:'1850',h:'Railway mania',p:'Hundreds of new lines were planned in the 1840s, and by 1850 more than 6,000 miles were open (only a few are drawn here). Journeys that had taken days by coach now took hours.'}];
let prev=[];
track($('#track16'),S,i=>{routes(fig,S.map((_,j)=>j).filter(j=>j<=i),[i]);const on=i===4?['n4']:[];marks(ov,on,prev);prev=on;say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p})},$('#play16'));
}

/* ---------- slide 17: a court in a factory town ---------- */
{
const fig=$('#court17'),cap=$('#cap17'),Wd=1000,H=600;
const row=Array.from({length:6},(_,i)=>`<g transform="translate(${90+i*140},0)"><rect x="0" y="170" width="130" height="250" fill="url(#brickG)" stroke="${INK}" stroke-width="2"/>${[0,1].map(r=>`<rect x="22" y="${200+r*80}" width="30" height="40" fill="#2f3438"/><rect x="78" y="${200+r*80}" width="30" height="40" fill="#2f3438"/>`).join('')}<rect x="50" y="350" width="30" height="70" fill="#4a3a2a"/><rect x="100" y="140" width="14" height="32" fill="#6d4a3a"/></g>`).join('');
const base=`<rect width="${Wd}" height="${H}" fill="url(#smogG)"/>${[120,330,600,860].map(x=>`<rect x="${x}" y="20" width="24" height="160" fill="#6d4a3a"/>`).join('')}<path d="M80,170 L500,120 L920,170z" fill="#4a4f57" stroke="${INK}" stroke-width="2"/>${row}<rect y="420" width="${Wd}" height="180" fill="#8a8274"/>`;
const then=`<g class="lay" id="c-then"><g data-k="smoke"><circle cx="132" cy="10" r="30" fill="#4b4b4f" opacity=".7"/><circle cx="345" cy="8" r="36" fill="#4b4b4f" opacity=".65"/><circle cx="612" cy="10" r="34" fill="#4b4b4f" opacity=".7"/><circle cx="872" cy="8" r="36" fill="#4b4b4f" opacity=".65"/><path d="M0,0 H1000 V60 Q500,110 0,60z" fill="#5b5b5f" opacity=".5"/></g>
 <g data-k="cellar"><rect x="110" y="420" width="90" height="36" fill="#2a2620"/><path d="M110,420 l24,36 h20 l-24,-36z" fill="#6b5a4a"/><rect x="160" y="400" width="34" height="20" fill="#2f3438" stroke="#6b5a4a" stroke-width="3"/></g>
 <g data-k="privy"><rect x="440" y="440" width="60" height="70" fill="#6b4a2e" stroke="${INK}" stroke-width="2"/><path d="M434,442 L470,422 506,442z" fill="#4a3a2a"/><g><rect x="530" y="470" width="14" height="50" fill="#5b616b"/><path d="M544,480 h18 v8" stroke="#5b616b" stroke-width="6" fill="none"/></g><path d="M420,530 q60,20 150,0" stroke="#5a5a3a" stroke-width="10" fill="none" opacity=".6"/></g>
 <g data-k="rubbish"><path d="M740,520 q40-60 90-40 q40-10 60,40z" fill="#5a4a3a"/><circle cx="790" cy="500" r="6" fill="#8a7a5a"/><circle cx="840" cy="490" r="5" fill="#9a8a6a"/></g>
 <g data-k="dark"><path d="M610,250 h-0" /><rect x="600" y="430" width="6" height="0"/><path d="M80,300 L940,300" stroke="#0000" /></g>
 <path d="M240,330 L380,322" stroke="${INK}" stroke-width="1.5"/>${[260,290,320,350].map(x=>`<rect x="${x}" y="324" width="16" height="22" fill="#e6e0d0"/>`).join('')}</g>`;
const after=`<g class="lay off" id="c-after"><g data-k="smoke2"><circle cx="132" cy="10" r="24" fill="#6b6b6f" opacity=".5"/><circle cx="612" cy="10" r="26" fill="#6b6b6f" opacity=".5"/></g>
 ${Array.from({length:10},(_,i)=>`<path d="M${i*100},420 V600" stroke="#6a6458" stroke-width="2"/>`).join('')}${Array.from({length:4},(_,i)=>`<path d="M0,${460+i*36} H1000" stroke="#6a6458" stroke-width="2"/>`).join('')}
 <g data-k="sewer"><rect x="0" y="560" width="${Wd}" height="40" fill="#3a3530"/><rect x="0" y="568" width="${Wd}" height="24" rx="12" fill="#8a6a4a" stroke="${INK}" stroke-width="2"/><path d="M500,520 V568" stroke="#5b616b" stroke-width="10"/></g>
 <g data-k="water"><rect x="380" y="450" width="14" height="70" fill="#3f63b0"/><path d="M394,460 h18 v8" stroke="#3f63b0" stroke-width="6" fill="none"/><circle cx="410" cy="480" r="4" fill="#7fb0c6"/></g>
 <g data-k="lamp"><rect x="696" y="300" width="8" height="220" fill="#2f2f33"/><path d="M684,300 h32 l-6,-30 h-20z" fill="#f6d98a" stroke="${INK}" stroke-width="2"/><circle cx="700" cy="286" r="30" fill="#f6d98a" opacity=".25"/></g>
 <g data-k="cart"><g transform="translate(820,500)"><rect x="-50" y="-30" width="80" height="34" fill="#6b4a2e" stroke="${INK}" stroke-width="2"/><circle cx="-30" cy="8" r="14" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="18" cy="8" r="14" fill="none" stroke="${INK}" stroke-width="4"/><ellipse cx="70" cy="-10" rx="26" ry="14" fill="#8a6a4a"/><path d="M58,0v18M82,0v18" stroke="#5b4a3a" stroke-width="4"/></g></g>
 <g data-k="rules"><rect x="130" y="180" width="140" height="80" fill="#f4efe2" stroke="${INK}" stroke-width="2"/><path d="M146,200h108M146,214h108M146,228h80" stroke="#7a6a5a" stroke-width="3"/><circle cx="244" cy="244" r="10" fill="#b5452b"/></g></g>`;
const vb=scene(fig,Wd,H,base+then+after);
const PT={
 then:[
  {lab:'Cellar home',x:150,y:480,k:'cellar',h:'Living in a cellar',p:'Whole families lived in damp cellars and single rooms. In Liverpool in the 1840s, tens of thousands of people lived in cellars.'},
  {lab:'Privy and pump',x:495,y:405,k:'privy',h:'A privy beside the pump',p:'Dozens of people might share one privy. Its waste soaked into the ground near the pump or well, and cholera and typhoid spread through the water.'},
  {lab:'Rubbish',x:820,y:455,k:'rubbish',h:'Rubbish in the yard',p:'With no collection, rubbish and dung piled up in the courts until someone carted it away to sell as manure.'},
  {lab:'Smoke',x:500,y:70,k:'smoke',h:'Smoke',p:'Coal smoke from mills and homes blackened the buildings and the washing, and damaged the lungs of everyone who breathed it.'}],
 after:[
  {lab:'Sewers',x:500,y:548,k:'sewer',h:'Sewers',p:'Towns built brick sewers to carry waste away. London’s great sewers, designed by Joseph Bazalgette, were built after the ‘Great Stink’ of 1858.'},
  {lab:'Clean water',x:390,y:420,k:'water',h:'Piped water',p:'Water piped from reservoirs replaced the shared well and pump.'},
  {lab:'Street lamp',x:760,y:300,k:'lamp',h:'Lit and paved streets',p:'Paved streets with drains, gas lamps, and police on patrol made towns cleaner and safer.'},
  {lab:'Rubbish cart',x:860,y:440,k:'cart',h:'Rubbish collected',p:'Town councils collected rubbish and cleaned the streets.'},
  {lab:'Building rules',x:200,y:150,k:'rules',h:'Rules for towns',p:'The Public Health Act of 1875 made every town responsible for drains, water and sanitation, and towns could set rules for new houses, with proper drains and more space.'}]};
const all=[...PT.then.map(p=>({...p,m:'then'})),...PT.after.map(p=>({...p,m:'after'}))];
const tp=taps(fig,all,vb,p=>{focus(fig,p.k);say(cap,{who:p.m==='then'?'In the 1840s':'After the reforms',h:p.h,p:p.p})});
const N={then:{who:'In the 1840s',h:'A court of back-to-back houses',p:'Houses built back to back round a narrow yard, with no drains and one pump. Tap a label.'},after:{who:'After the reforms',h:'The same court, cleaned up',p:'From 1848, and above all after 1875, towns dug sewers, piped in water and lit their streets. Tap a label.'}};
function show(v){$('#c-then',fig).classList.toggle('off',v!=='then');$('#c-after',fig).classList.toggle('off',v!=='after');tp.btns.forEach((b,i)=>{b.hidden=all[i].m!==v});tp.clear();focus(fig,null);say(cap,N[v])}
opts($('#yr17'),show);show('then');
}

/* ---------- slide 18: the classes ---------- */
{
const fig=$('#cls18'),cap=$('#cap18'),Wd=1000,H=560;
const old=`<g class="lay" id="k-old"><g data-k="cl"><path d="M500,40 L590,150 H410z" fill="#8a6a9a"/></g><g data-k="no"><path d="M410,150 H590 L680,260 H320z" fill="#c99419"/></g><g data-k="co"><path d="M320,260 H680 L900,520 H100z" fill="#8a9a6a"/></g></g>`;
const cell=(k,x,y,w,h,c)=>`<g data-k="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" stroke="#fff" stroke-width="4"/></g>`;
const nw=`<g class="lay off" id="k-new">${cell('own',200,60,200,160,'#46566a')}${cell('pro',400,60,200,160,'#5d6f86')}${cell('shop',600,60,200,160,'#7588a0')}
 ${cell('fac',60,260,220,260,'#a85238')}${cell('min',280,260,220,260,'#8a3f2b')}${cell('rur',500,260,220,260,'#b8704a')}${cell('uns',720,260,220,260,'#c98a5a')}</g>`;
const vb=scene(fig,Wd,H,`<rect width="${Wd}" height="${H}" fill="#f1ece1"/>`+old+nw);
$('.ov',fig).innerHTML=`<span class="lbx off" id="kb" style="${at(vb,[500,38])}">The bourgeoisie (middle class)</span><span class="lbx off" id="kp" style="${at(vb,[500,240])}">The proletariat (working class)</span>`;
const PT={
 old:[{lab:'Clergy',x:500,y:115,k:'cl',h:'The clergy',p:'The first estate: bishops, priests and monks, with their own lands, courts and privileges.'},
  {lab:'Nobility',x:500,y:210,k:'no',h:'The nobility',p:'The second estate: lords who held land, titles and power by birth.'},
  {lab:'Commoners',x:500,y:420,k:'co',h:'The commoners',p:'Everyone else: peasants, craftsmen and merchants, ranked by birth, with little hope of rising.'}],
 new:[{lab:'Owners',x:300,y:140,k:'own',h:'Owners and bankers',p:'Mill and mine owners, bankers and merchants: the capitalists who owned the means of production. Their wealth soon brought them political power too.'},
  {lab:'Professions',x:492,y:140,k:'pro',h:'The professions',p:'Lawyers, doctors and officials: a growing educated middle class.'},
  {lab:'Shopkeepers',x:712,y:140,k:'shop',h:'Shopkeepers and managers',p:'The lower middle class of shopkeepers, clerks and managers, eager to rise by hard work and thrift.'},
  {lab:'Factory workers',x:170,y:390,k:'fac',h:'Factory workers',p:'Skilled and unskilled hands in the mills and works, paid by the week and laid off in bad times.'},
  {lab:'Miners',x:390,y:390,k:'min',h:'Miners',p:'Miners and their families, living in villages round the pits, often in houses owned by the mine owner.'},
  {lab:'Rural labourers',x:610,y:390,k:'rur',h:'Rural labourers',p:'Farm workers on wages, many with no land of their own since enclosure.'},
  {lab:'Unskilled',x:830,y:390,k:'uns',h:'Unskilled workers',p:'Porters, labourers and cleaning women: the poorest paid, with the least security.'}]};
const all=[...PT.old.map(p=>({...p,m:'old'})),...PT.new.map(p=>({...p,m:'new'}))];
const tp=taps(fig,all,vb,p=>{focus(fig,p.k);say(cap,{h:p.h,p:p.p})});
const N={old:{h:'Ranked by birth',p:'The old society of estates: a few clergy and nobles at the top, the great mass of commoners below. Tap a group.'},new:{h:'Divided by property',p:'Two classes, each aware of its own interests: those who owned the mills, mines and banks, and those who worked in them for wages. Tap a group.'}};
opts($('#ord18'),v=>{$('#k-old',fig).classList.toggle('off',v!=='old');$('#k-new',fig).classList.toggle('off',v!=='new');$('#kb',fig).classList.toggle('off',v!=='new');$('#kp',fig).classList.toggle('off',v!=='new');tp.btns.forEach((b,i)=>{b.hidden=all[i].m!==v});tp.clear();focus(fig,null);say(cap,N[v])});
tp.btns.forEach((b,i)=>{b.hidden=all[i].m!=='old'});say(cap,N.old);
}

/* ---------- slide 19: the Charter ---------- */
{
const fig=$('#charter19'),cap=$('#cap19'),Wd=1000,H=640;
const svg=`<rect width="${Wd}" height="${H}" fill="#3f4a56"/><rect x="90" y="40" width="820" height="560" fill="url(#paperG)"/><rect x="70" y="28" width="860" height="26" rx="13" fill="#d9c49a" stroke="#8a7a5a" stroke-width="2"/><rect x="70" y="586" width="860" height="26" rx="13" fill="#d9c49a" stroke="#8a7a5a" stroke-width="2"/>${Array.from({length:6},(_,i)=>`<path d="M150,${206+i*68} H850" stroke="#c9b48a" stroke-width="1.5"/>`).join('')}`;
const vb=scene(fig,Wd,H,svg),ov=$('.ov',fig);
const ROW=['A vote for every man','The secret ballot','A new Parliament every year','Pay for MPs','Equal constituencies','No property qualification for MPs'];
ov.innerHTML=`<span class="lbx ch" style="${at(vb,[500,100])}">The People’s Charter<small>1838</small></span>`+ROW.map((t,i)=>`<span class="crow" style="${at(vb,[200,172+i*68])}">${t}</span><span class="stamp" id="st${i}" style="${at(vb,[790,172+i*68])}"></span>`).join('');
const PT=ROW.map((t,i)=>({n:i+1,x:155,y:172+i*68,h:t,p:[
 'Every man over 21 to have the vote. In the late 1830s fewer than one man in five could vote.',
 'Voting was done aloud, in public, so landlords and employers could see how tenants and workers voted. A secret ballot would protect them.',
 'An election every year would keep MPs answerable to voters. A Parliament could then last up to seven years.',
 'MPs were unpaid, so only the wealthy could afford to sit. With pay, working men could too.',
 'Some tiny boroughs had as many MPs as great industrial towns. Equal districts would make every vote count the same.',
 'MPs had to own property worth a set amount. Ending the rule would let working men stand for Parliament.'][i]}));
taps(fig,PT,vb,p=>say(cap,{who:`Point ${p.n}`,h:p.h,p:p.p}));
/* [year, point, stamp text, kind] */
const ST=[[1858,5,'Won 1858','won'],[1867,0,'Some, 1867','part'],[1872,1,'Won 1872','won'],[1884,0,'More, 1884','part'],[1884,4,'Fairer, 1885','part'],[1911,3,'Won 1911','won'],[1918,0,'Won 1918','won'],[1918,4,'Won 1918','won'],[1918,2,'Never won','no']];
const S=[
 {lab:'1839',h:'The first petition',p:'The first petition, with about 1.3 million signatures, was rejected by the House of Commons. Petitions in 1842 and 1848 were rejected too.'},
 {lab:'1858',h:'Property qualification ended',p:'Parliament abolished the property qualification for MPs.'},
 {lab:'1867',h:'The Second Reform Act',p:'Many working men in the towns got the vote.'},
 {lab:'1872',h:'The Ballot Act',p:'Voting became secret.'},
 {lab:'1884',h:'The Third Reform Act',p:'Many men in the countryside got the vote, and in 1885 constituencies were redrawn to be closer in size.'},
 {lab:'1911',h:'Pay for MPs',p:'MPs were paid a salary for the first time. The same year the longest a Parliament could last was cut from seven years to five.'},
 {lab:'1918',h:'Votes for all men',p:'The Representation of the People Act gave the vote to all men over 21, and to most women over 30. Of the six points, only annual elections were never won.'}];
track($('#track19'),S,i=>{
  const y=+S[i].lab;ROW.forEach((_,r)=>{const s=ST.filter(x=>x[1]===r&&x[0]<=y).pop(),el=$('#st'+r,ov);el.textContent=s?s[2]:'';el.className='stamp'+(s?' '+s[3]:'')});
  say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p});
},$('#play19'));
}

/* ---------- slide 20: the Continent, each problem beside its answer ---------- */
{
const box=$('#pairs20'),cap=$('#cap20');
const R=[
 {k:'pol',tag:'Political',a:'Many small states, each with its own tolls',b:'The state steps in: railways built with state help',
  ah:'Many small states',ap:'Central Europe was split into tiny states. After 1815 Germany alone still had 39, each with its own tolls, coins and rules, so goods going up the Rhine paid toll after toll.',
  bh:'The state steps in',bp:'Following Napoleon’s example, rulers took a direct part in economic life. In almost every Continental country the railways were built with state money or state guarantees, and in 1834 most German states removed the tolls between them.'},
 {k:'geo',tag:'Geographical',a:'Little coal, poor roads, few navigable rivers',b:'New roads and canals, then railways from the 1840s',
  ah:'Little coal, poor transport',ap:'Coal was not plentiful, wood stayed the main fuel, and little coal was mined. Roads were poor, and there were fewer navigable rivers than in Britain.',
  bh:'Roads, canals and railways',bp:'Napoleon’s wars left new roads and canals, such as the Simplon road over the Alps, finished in 1805. After 1840 railways widened markets, and later the coalfields of Belgium, the Ruhr and northern France were mined on a large scale.'},
 {k:'soc',tag:'Social',a:'Nobles thought trade beneath them',b:'Napoleon’s Code: free contracts and joint-stock companies',
  ah:'Proud nobles',ap:'Class lines were sharper than in Britain. Nobles thought investing in industry would damage their rank; in France before 1789 a noble could even lose his rank by going into trade.',
  bh:'Napoleon’s Code',bp:'The Civil Code of 1804 gave equality before the law and freedom of contract. That led to joint-stock companies, which pooled the money of many investors.'},
 {k:'his',tag:'Historical',a:'War after war, 1792 to 1815, and the blockade',b:'Peace after 1815, and almost twice as many people',
  ah:'War after war',ap:'From 1792 to 1815 armies crossed Europe again and again, destroying workshops. From 1806 Napoleon’s Continental System closed Europe’s ports to British goods, and the Royal Navy swept French merchant ships from the sea.',
  bh:'Peace, and more people',bp:'After 1815 the great wars were over. In the first half of the 19th century Europe’s population almost doubled, giving industry both workers and customers.'},
 {k:'tec',tag:'Technological',a:'Britain kept its machines and skilled workers at home',b:'Technical schools, and British skills free to leave',
  ah:'British secrets',ap:'British artisans could not emigrate until 1824, and new machines could not be exported until 1843.',
  bh:'Schools, and copying',bp:'Continental states reformed their schools to train engineers, such as France’s École polytechnique (1794) and the Trade Institute in Berlin (1821). From 1824 and 1843 British workers and machines could leave freely; before that, many were smuggled out.'}];
box.innerHTML=`<div class="hdr" aria-hidden="true"><span>Before 1815: the problem</span><span></span><span>After 1815: the answer</span></div>`+
 R.map((r,i)=>`<button class="pair" type="button" data-i="${i}" aria-pressed="false"><span class="pa"><span class="tg ${r.k}">${r.tag}</span>${r.a}</span><span class="arr" aria-hidden="true">→</span><span class="pb"><span style="--d:${f1(i*.15)}s">${r.b}</span></span></button>`).join('');
const N={
 slow:{who:'Before 1815',h:'Why it was slow',p:'The Continent lacked what had helped Britain: one open market, coal and cheap transport, respect for trade, peace, and the new machines. Tap a problem.'},
 fast:{who:'After 1815',h:'How it caught up',p:'Each problem found an answer, very often from the state. Tap a row.',wl:'In short:',w:'The Continent industrialised by plan, while Britain had done it almost by chance.'}};
let mode='slow';
box.addEventListener('click',e=>{
  const b=e.target.closest('.pair');if(!b)return;
  $$('.pair',box).forEach(x=>x.setAttribute('aria-pressed',x===b));
  const r=R[+b.dataset.i];
  say(cap,mode==='slow'?{who:'The problem · '+r.tag,h:r.ah,p:r.ap}:{who:'The answer · '+r.tag,h:r.bh,p:r.bp});
});
function show(v){
  mode=v;box.classList.toggle('fast',v==='fast');
  $$('.pb',box).forEach(x=>x.setAttribute('aria-hidden',v!=='fast'));
  $$('.pair',box).forEach(x=>x.setAttribute('aria-pressed','false'));
  say(cap,N[v]);
}
opts($('#why20'),show);show('slow');
}

/* ---------- slide 21: Belgium, Germany, France, Sweden ---------- */
{
const fig=$('#m21'),cap=$('#cap21'),M=FE,vb=E.v.eu,ov=$('.ov',fig);
const red='color-mix(in srgb,var(--hot) 55%,var(--land))';
const HU=[['amsterdam'],['london'],['berlin'],['geneva']].map(([k])=>rt(M.P('paris',k),0,'dash'));
M.build(fig,vb,['wallonia','ruhr','bergslagen','norrland'].map(k=>M.rg(k,red,'gone')).join(''),HU.join(''));
ov.innerHTML=M.mk('verviers','','b','','be')+M.mk('seraing','Seraing','b','','be')+M.mk('brussels','','t','','be')+
 M.mk('essen','Essen','r','optl','de')+M.mk('berlin','Berlin','r','','de')+M.mk('nuremberg','Nuremberg','r','optl','de')+
 M.mk('paris','Paris','l','','fr')+M.mk('lyon','Lyon','r','','fr')+M.mk('amsterdam','','r','','fr')+M.mk('london','','r','','fr')+M.mk('geneva','','r','','fr')+
 M.mk('falun','Falun','l','','se')+M.mk('stockholm','Stockholm','r','','se')+M.mk('sundsvall','Sundsvall','r','optl','se');
M.place(ov,vb);
const PT=[
 {k:'be',lab:'Belgium',pt:[2.0,51.0],r:['wallonia'],h:'Belgium, from 1799',p:'William Cockerill built wool-spinning machines at Verviers from 1799. His son John set up a great ironworks at Seraing, near Liège, in 1817. Wallonia’s belt of coal and iron runs from Mons through Charleroi to Liège.'},
 {k:'de',lab:'Germany',pt:[10.0,53.9],r:['ruhr'],h:'Germany, from 1834',p:'The Zollverein, led by Prussia, removed tolls between most German states from 1834. Then came railways from 1835, the coal and iron of the Ruhr, firms like Krupp of Essen, and in 1871 the German Empire.'},
 {k:'fr',lab:'France',pt:[2.3,46.3],r:[],h:'France',p:'Paris and Lyon were famed for silk, porcelain and fine goods. After 1685, when Louis XIV ended their freedom of worship, about 200,000 Huguenots fled abroad, to the Netherlands, England, Prussia and Switzerland, taking their skills with them.'},
 {k:'se',lab:'Sweden',pt:[14.0,65.0],r:['bergslagen','norrland'],h:'Sweden, from the 1840s',p:'Bergslagen had mined iron and copper for centuries; Falun’s copper mine was among Europe’s largest. Norrland’s forests fed steam sawmills from the 1850s, and timber became a great export.'}];
PT.forEach(p=>{[p.x,p.y]=M.pt(p.pt)});
let prev=[];
taps(fig,PT,vb,p=>{
  marks(ov,[p.k],prev);prev=[p.k];
  $$('.rgn',fig).forEach(r=>r.classList.toggle('gone',!p.r.includes(r.dataset.r)));
  routes(fig,p.k==='fr'?[0]:[],p.k==='fr'?[0]:[]);
  say(cap,{h:p.h,p:p.p});
});
marks(ov,[],[]);
say(cap,{h:'Four ways to industrialise',p:'Tap a country to see where its industry grew.'});
}

/* ---------- slide 22: weighing it up ---------- */
{
const fig=$('#scale22'),cap=$('#cap22'),Wd=1000,H=520,PX=500,PY=150,A=290;
const tok=(i,c)=>`<rect class="tok" data-i="${i}" x="${-66+(i%3)*46}" y="${-26-Math.floor(i/3)*26}" width="40" height="22" rx="5" fill="${c}" stroke="${INK}" stroke-width="1.5" opacity="0"/>`;
const pan=(id,c)=>`<g id="${id}"><path d="M-80,0 L0,-110 L80,0" fill="none" stroke="${INK}" stroke-width="2"/><g>${Array.from({length:6},(_,i)=>tok(i,c)).join('')}</g><path d="M-92,0 H92 Q80,28 0,28 Q-80,28 -92,0z" fill="#c9a24a" stroke="${INK}" stroke-width="2.5"/></g>`;
const svg=`<rect width="${Wd}" height="${H}" fill="#ece6d8"/><path d="M${PX},470 V${PY}" stroke="${INK}" stroke-width="14"/><path d="M400,478 H600" stroke="${INK}" stroke-width="14"/>
 <g class="beam" id="beam22" style="transform-origin:${PX}px ${PY}px"><path d="M${PX-A},${PY} H${PX+A}" stroke="#5b616b" stroke-width="12" stroke-linecap="round"/></g><circle cx="${PX}" cy="${PY}" r="13" fill="#c9a24a" stroke="${INK}" stroke-width="3"/>
 ${pan('pg','#5fa47e')}${pan('pc','#c4603f')}`;
const vb=scene(fig,Wd,H,svg);
$('.ov',fig).innerHTML=`<span class="lbx" id="lg22" style="${at(vb,[210,500])}">Gains</span><span class="lbx" id="lc22" style="${at(vb,[790,500])}">Costs</span>`;
const CH=[
 ['g','Cheaper goods','Machine-made cloth, pots and tools became cheap enough for ordinary families; things once luxuries became everyday.'],
 ['c','Long hours','Fourteen-hour days in mills and mines, with fines and no job security.'],
 ['g','New jobs','Factories, railways and offices needed workers, engineers, clerks and managers.'],
 ['c','Slums and disease','Crowded, dirty towns where cholera, typhus and tuberculosis spread.'],
 ['g','Schools and science','Industry needed skills: technical schools, science and, in time, schooling for all.'],
 ['c','Child labour','Children worked in mills and mines from a very young age instead of going to school.'],
 ['g','Fast, cheap travel','Railways and steamships carried people, letters and goods quickly and cheaply.'],
 ['c','Smoke and dirty rivers','Coal smoke and factory waste fouled the air and the rivers.'],
 ['g','Higher wages, in time','In the long run wages rose, hours fell and living conditions improved, though for most workers only after the middle of the century.'],
 ['c','Poverty amid plenty','More wealth than ever before, yet great numbers stayed poor.'],
 ['g','Richer states','Taxes on the new wealth let governments pay for sewers, schools and, in time, help for the poor and old.'],
 ['c','Lost village life','Migrants left family, church and village festivals behind for lonely, crowded towns.']];
const box=$('#chips22');
box.innerHTML=CH.map(([k,t],i)=>`<button class="${k}" data-i="${i}" aria-pressed="false">${k==='g'?'+':'−'} ${t}</button>`).join('');
const beam=$('#beam22',fig),PG=$('#pg',fig),PC=$('#pc',fig);
PG.style.transition=PC.style.transition='transform .8s cubic-bezier(.4,1.4,.5,1)';
function weigh(last){
  const on=$$('button',box).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>+b.dataset.i);
  const g=on.filter(i=>CH[i][0]==='g').length,c=on.length-g,t=Math.max(-14,Math.min(14,(c-g)*4)),a=t*Math.PI/180;
  beam.style.transform=`rotate(${t}deg)`;
  PG.setAttribute('transform',`translate(${f1(PX-A*Math.cos(a))},${f1(PY-A*Math.sin(a)+110)})`);
  PC.setAttribute('transform',`translate(${f1(PX+A*Math.cos(a))},${f1(PY+A*Math.sin(a)+110)})`);
  $$('.tok',PG).forEach((r,j)=>r.setAttribute('opacity',j<g?1:0));$$('.tok',PC).forEach((r,j)=>r.setAttribute('opacity',j<c?1:0));
  const tally=`Gains ${g} · Costs ${c}`;
  if(last==null)say(cap,{h:'A mixed blessing',p:'Tap the gains and costs below the scales to weigh them. Historians still disagree about how they balance, above all for the first generations of factory workers.'});
  else say(cap,{who:tally,h:CH[last][1],p:CH[last][2]+(on.length===CH.length?' With everything on the scales, the costs fell mostly on the first factory generations, and the gains came mostly later.':'')});
}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);weigh(+b.dataset.i)});
weigh();
}

/* ---------- slide 23: Japan, a chain of events ---------- */
{
const sl=$('#s23'),m=$('#m23'),d=$('#d23'),M=FW,mov=$('.ov',m),dov=$('.ov',d);
const ASIA=[2800,411,480,360],WORLD=[0,74.7,3600,1295.1],JP=W.v.jp,dv=[0,0,800,500];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
function map(vb,over,lab){m.hidden=false;d.hidden=true;M.build(m,vb,'',over);mov.innerHTML=lab;M.place(mov,vb)}
function diagram(svg,lab){m.hidden=true;d.hidden=false;scene(d,800,500,svg);dov.innerHTML=lab}

/* 1871: the Iwakura Mission, Yokohama to the United States, Europe and home by Suez (simplified) */
const IW1=M.P('yokohama',[150,36],[165,37.5],[180,38]);
const IW2=M.P([-180,38],[-160,38.5],[-140,38.2],'sanfrancisco','saltlake','chicago','washington','boston',[-50,45],[-20,52],'liverpool','london','paris','berlin','stpetersburg','vienna','rome','marseille',[10,38],[25,33.5],'portsaid','suez',[38,20],'aden',[60,12],'colombo',[92,6],'singapore',[110,12],'hongkong','shanghai',[128,31.5],[137,33.4],'yokohama');
/* 1853: American warships into Edo Bay */
const PERRY=M.P([147.5,31],[143,32.6],[140.2,34.6],[139.75,35.2]);
/* the railways: Tokyo to Yokohama (1872), and the Tōkaidō line on to Kobe (1889) */
const TG=M.P('tokyo',[139.67,35.56],'yokohama');
const TK=M.P('yokohama',[139.15,35.27],[138.93,35.3],'shizuoka',[137.73,34.71],'nagoya',[136.27,35.31],'kyoto','osaka','kobe');
const EX=M.P('yokohama',[140.4,34.9],[141.9,34.6]);

/* 1870 to 1882: the government at the centre of four new things */
const C=[400,250],K=[[160,125],[640,125],[640,375],[160,375]];
const spoke=([x,y])=>{const dx=x-C[0],dy=y-C[1],r=Math.hypot(dx,dy);return `<path d="M${f1(C[0]+dx/r*78)},${f1(C[1]+dy/r*78)}L${f1(x-dx/r*66)},${f1(y-dy/r*66)}" stroke="#46566a" stroke-width="5" marker-end="url(#ah23)"/>`};
const petals=Array.from({length:16},(_,k)=>`<ellipse cx="400" cy="${250-40}" rx="9" ry="22" transform="rotate(${k*22.5} 400 250)" fill="#e2b648" stroke="#8a6512" stroke-width="2"/>`).join('');
const ship=`<g transform="translate(160,128)"><path d="M-62,4H62L48,30H-50Z" fill="#2f3a48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-34" y="-14" width="58" height="18" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/><rect x="-6" y="-44" width="16" height="30" fill="#b5452b" stroke="${INK}" stroke-width="2.5"/><circle cx="12" cy="-56" r="9" fill="#9aa0a8"/><circle cx="26" cy="-66" r="12" fill="#b9bec4"/><path d="M-72,40q12,-8 24,0t24,0t24,0t24,0t24,0t24,0" stroke="#7ba5bd" stroke-width="4" fill="none"/></g>`;
const mill=`<g transform="translate(640,128)"><path d="M-80,-16L-60,-34H60L80,-16Z" fill="#6b5a4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-80" y="-16" width="160" height="52" fill="#a8553a" stroke="${INK}" stroke-width="3"/>${[-62,-40,-18,4,26,48].map(x=>`<rect x="${x}" y="-6" width="12" height="18" fill="#f3e6c4" stroke="${INK}" stroke-width="1.5"/>`).join('')}<rect x="-5" y="18" width="12" height="18" fill="#3a2a20"/></g>`;
const expo=`<g transform="translate(640,378)"><rect x="-70" y="-10" width="140" height="46" fill="#efe8d6" stroke="${INK}" stroke-width="3"/><path d="M-36,-10A36,36 0 0 1 36,-10Z" fill="#9ab0bf" stroke="${INK}" stroke-width="3"/><path d="M0,-46V-66" stroke="${INK}" stroke-width="3"/><path d="M0,-66L18,-60L0,-54Z" fill="#b5452b"/>${[-52,-26,26,52].map(x=>`<rect x="${x-6}" y="0" width="12" height="36" fill="#d8cfb8" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="-12" y="10" width="24" height="26" fill="#3a2a20"/></g>`;
const bank=`<g transform="translate(160,382)"><path d="M-70,-20L0,-54L70,-20Z" fill="#e7dfcc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-70" y="-20" width="140" height="11" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/>${[-50,-25,0,25,50].map(x=>`<rect x="${x-6}" y="-9" width="12" height="42" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`).join('')}<rect x="-78" y="33" width="156" height="10" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/></g>`;
const hub=`<defs><marker id="ah23" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#46566a"/></marker></defs><rect width="800" height="500" fill="#e9e4d8"/>
 ${K.map(spoke).join('')}${petals}<circle cx="400" cy="250" r="24" fill="#e2b648" stroke="#8a6512" stroke-width="3"/>${ship}${mill}${expo}${bank}`;
const hubL=L([400,338],'The Meiji government<small>plans and pays, from taxes</small>')+
 L([160,36],'Mitsubishi, 1870<small>shipping, with state help</small>')+L([640,36],'Tomioka silk mill, 1872<small>a model factory</small>')+
 L([640,466],'First exposition, 1877<small>new machines on show</small>')+L([160,466],'Bank of Japan, 1882<small>the central bank</small>');

const S=[
 {lab:'1868',sm:'Restoration',h:'The Meiji Restoration',ft:'1868: a new government, watching the West take ports in Asia',
  p:'Rule passed from the shogun back to the young emperor, who moved from Kyoto to Edo, renamed Tokyo, the ‘eastern capital’. Japan’s new leaders had seen Britain and France defeat China and take its ports, and American warships had forced Japan itself to open to trade in 1853–54.',
  w:'To avoid becoming a colony, Japan needed a strong economy and army, fast. Its leaders chose to industrialise, with the government in charge.'},
 {lab:'1871',sm:'learning',yr:'1871–1873',h:'The Iwakura Mission',ft:'1871 to 1873: the Iwakura Mission travels round the world',
  p:'Politicians and scholars sailed from Yokohama in December 1871 and spent nearly two years in the United States and Europe, studying factories, schools, railways and governments. They came home in 1873.',
  w:'What they saw guided Japan’s modernisation. Japan also hired hundreds of Western experts, sent students abroad and made primary schooling compulsory.'},
 {lab:'1872',sm:'the state',yr:'1870–1882',h:'The state builds industry',ft:'1870 to 1882: the government plans, pays and lends',
  p:'The government used taxes to build model factories: the Tomioka silk mill opened in 1872 with French machines and experts. It helped private firms such as Mitsubishi, founded in 1870, to take on Western shipping lines, showed new machines at the first National Industrial Exposition in 1877, and founded the Bank of Japan in 1882.',
  w:'In Britain private owners had led the way. In Japan the state planned and paid for the start, and later sold many of its factories to private companies.'},
 {lab:'1889',sm:'railways',yr:'1869–1900',h:'Wires and rails',ft:'1869 to 1900: telegraph, post and railways join Japan together',
  p:'The first telegraph joined Tokyo and Yokohama in 1869, a modern postal service began in 1871, and the first railway ran between the two in 1872. In 1877 Japan joined the Universal Postal Union, and in 1889 the Tōkaidō line joined Tokyo to Kobe. By 1900 railways ran the length of Japan.',
  w:'News, raw silk and cotton now moved quickly between mills and ports. Within about 30 years of 1868, Japan had an industrial revolution in light industry, the first in Asia.'}];
chain(sl,S,i=>{
  if(i===0){map(ASIA,rt(PERRY,0,'dash'),M.lab(ASIA,[108,33],'China','tag')+M.lab(ASIA,[137.6,37.6],'Japan','tag')+M.mk('hongkong','Hong Kong, British from 1842','r')+M.mk('tokyo','Tokyo','b')+M.off(ASIA,[140.6,29.6],'US warships, 1853'));routes(m,[0],[0])}
  else if(i===1){map(WORLD,rt(IW1,0)+rt(IW2,0),M.mk('yokohama','Yokohama','b')+M.lab(WORLD,[-100,41],'United States','tag')+M.lab(WORLD,[18,56],'Europe','tag'));routes(m,[0],[0])}
  else if(i===2)diagram(hub,hubL);
  else{map(JP,rt(TG,0,'rl','stroke:var(--ink)')+rt(TK,0,'rl','stroke:var(--ink)')+rt(EX,0,'dash'),
    M.mk('tokyo','Tokyo','r')+M.mk('yokohama','Yokohama','b')+M.mk('kyoto','Kyoto','t')+M.mk('osaka','','b')+M.mk('kobe','Kobe','l')+M.lab(JP,[136.6,34.15],'Tōkaidō line, 1889','tag')+M.off(JP,[140.6,33.95],'silk for export'));routes(m,[0],[0])}
});
}

/* ---------- slide 24: the Second Industrial Revolution ---------- */
{
const fig=$('#inv24'),cap=$('#cap24'),Wd=1000,H=540;
const g=(i,s)=>`<g class="lay${i?' off':''}" data-m="${i}">${s}</g>`;
const D24=[
 `<g transform="translate(500,300)"><path d="M-40,180 L40,180 L30,120 L-30,120z" fill="#5b616b"/><path d="M-160,0 H160" stroke="#3d424a" stroke-width="12"/><g transform="rotate(-18)"><path d="M-90,90 Q-110,-40 -50,-110 L-30,-150 H30 L50,-110 Q110,-40 90,90 Q0,130 -90,90z" fill="#6d737c" stroke="${INK}" stroke-width="4"/><path d="M-30,-150 H30" stroke="${INK}" stroke-width="6"/><path d="M-20,-160 q-30-60 0-110 q10 50 20 0 q30 60 0 110z" fill="url(#fireG)"/>${Array.from({length:10},(_,i)=>`<circle cx="${-60+i*14}" cy="${-200-((i*37)%60)}" r="${3+(i%3)}" fill="#ffd25a"/>`).join('')}</g></g>`,
 `<g transform="translate(500,290)"><path d="M-170,-120 V60 Q-170,130 -100,130 H100 Q170,130 170,60 V-120 H110 V60 Q110,80 90,80 H-90 Q-110,80 -110,60 V-120z" fill="#b3261e" stroke="${INK}" stroke-width="4"/><rect x="-170" y="-140" width="60" height="22" fill="#d8dde2" stroke="${INK}" stroke-width="2"/><rect x="110" y="-140" width="60" height="22" fill="#d8dde2" stroke="${INK}" stroke-width="2"/><g class="spinA"><rect x="-70" y="-60" width="140" height="120" rx="14" fill="#c98a3a" stroke="${INK}" stroke-width="4"/>${Array.from({length:6},(_,i)=>`<path d="M${-60+i*24},-60 V60" stroke="#8a5a1a" stroke-width="4"/>`).join('')}</g><path d="M0,-60 V-190 H250 V-120" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="250" cy="-90" r="30" fill="#f6e48a" stroke="${INK}" stroke-width="3"/><circle cx="250" cy="-90" r="56" fill="#f6e48a" opacity=".3"/></g>`,
 `<g transform="translate(500,300)"><rect x="-120" y="40" width="240" height="120" rx="10" fill="#6b4a2e" stroke="${INK}" stroke-width="4"/><rect x="-14" y="-140" width="28" height="180" fill="#3d424a"/><path d="M-60,-200 L0,-140 L60,-200z" fill="#3d424a" stroke="${INK}" stroke-width="3"/><path d="M120,90 C220,90 200,-40 300,-40" stroke="${INK}" stroke-width="4" fill="none"/><path d="M-120,90 C-220,90 -220,-80 -320,-80" stroke="${INK}" stroke-width="4" fill="none"/><path d="M-330,-110 q-30 30 0 60 M-350,-125 q-45 45 0 90" stroke="#b5452b" stroke-width="5" fill="none"/></g>`,
 `<g transform="translate(500,320)"><circle cx="-150" cy="60" r="90" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="160" cy="60" r="90" fill="none" stroke="${INK}" stroke-width="8"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M-150,60 L${f1(-150+86*Math.cos(a))},${f1(60+86*Math.sin(a))}M160,60 L${f1(160+86*Math.cos(a))},${f1(60+86*Math.sin(a))}" stroke="${INK}" stroke-width="2.5"/>`}).join('')}<circle cx="300" cy="100" r="50" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-150,60 H160 L300,100 M-60,-20 H120 V40 H-60z" stroke="${INK}" stroke-width="6" fill="#3d424a"/><path d="M-40,-20 V-80 H120 V-20" fill="#7a2a22" stroke="${INK}" stroke-width="4"/><path d="M200,-90 L260,40" stroke="${INK}" stroke-width="6"/><circle cx="200" cy="-90" r="12" fill="#3d424a"/><rect x="-150" y="-10" width="70" height="50" fill="#8a8f96" stroke="${INK}" stroke-width="3"/></g>`,
 `<g transform="translate(500,290)"><path d="M-260,200 L-200,-210 L-140,200" fill="none" stroke="${INK}" stroke-width="6"/><path d="M-240,60 H-160 M-220,-60 H-180" stroke="${INK}" stroke-width="4"/><path d="M-200,-210 L120,-120 M-200,-210 L120,-60 M-200,-210 L120,0" stroke="${INK}" stroke-width="2"/><rect x="80" y="20" width="160" height="110" rx="8" fill="#6b4a2e" stroke="${INK}" stroke-width="4"/><circle cx="130" cy="75" r="16" fill="#c9a24a"/><circle cx="190" cy="75" r="16" fill="#c9a24a"/><path d="M146,75 l8,-10 l6,20 l6,-10" stroke="#3f63b0" stroke-width="4" fill="none"/>${[0,1,2].map(i=>`<path d="M${270+i*30},-40 q30,50 0,100" stroke="#3f63b0" stroke-width="5" fill="none" opacity="${1-i*.25}"/>`).join('')}</g>`,
 `<g transform="translate(500,300)"><rect x="-230" y="-170" width="220" height="300" rx="10" fill="#efe4c8" stroke="${INK}" stroke-width="4"/><rect x="-170" y="-190" width="100" height="40" rx="8" fill="#8a8f96" stroke="${INK}" stroke-width="3"/>${Array.from({length:7},(_,i)=>`<path d="M-200,${-120+i*34} h120" stroke="#7a6a5a" stroke-width="4"/><path d="M-60,${-120+i*34} h30" stroke="#b5452b" stroke-width="4"/>`).join('')}<circle cx="150" cy="10" r="120" fill="#d8dde2" stroke="${INK}" stroke-width="8"/><rect x="134" y="-140" width="32" height="30" rx="6" fill="#8a8f96" stroke="${INK}" stroke-width="3"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${f1(150+100*Math.sin(a))},${f1(10-100*Math.cos(a))}L${f1(150+86*Math.sin(a))},${f1(10-86*Math.cos(a))}" stroke="${INK}" stroke-width="4"/>`}).join('')}<path d="M150,10 L150,-80 M150,10 L210,40" stroke="#b5452b" stroke-width="6" stroke-linecap="round"/></g>`,
 `<g transform="translate(500,320)"><rect x="-460" y="80" width="920" height="40" fill="#5b616b" stroke="${INK}" stroke-width="3"/>${Array.from({length:23},(_,i)=>`<circle cx="${-450+i*40}" cy="100" r="12" fill="#3d424a"/>`).join('')}<g class="line">${[-300,0,300].map((x,k)=>`<g transform="translate(${x},0)"><rect x="-110" y="20" width="220" height="56" rx="8" fill="${k?'#2f2f33':'#8a8f96'}" stroke="${INK}" stroke-width="3"/>${k>0?`<circle cx="-70" cy="78" r="26" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="70" cy="78" r="26" fill="none" stroke="${INK}" stroke-width="8"/>`:''}${k>1?`<path d="M-60,20 V-30 H60 V20" fill="#2f2f33" stroke="${INK}" stroke-width="3"/>`:''}</g>`).join('')}</g>${[-150,150].map(x=>`<g transform="translate(${x},0)"><circle cx="0" cy="-90" r="18" fill="#e8c9a0" stroke="${INK}" stroke-width="2"/><path d="M-22,-70 h44 l6,70 h-56z" fill="#3f5a7a" stroke="${INK}" stroke-width="2"/></g>`).join('')}<path d="M-420,-150 H420" stroke="#b5452b" stroke-width="5" stroke-dasharray="14 10"/><path d="M400,-164 L430,-150 400,-136" fill="#b5452b"/></g>`];
const vb=scene(fig,Wd,H,`<rect width="${Wd}" height="${H}" fill="#ece6d8"/>`+D24.map((s,i)=>g(i,s)).join(''));
$('.ov',fig).innerHTML=`<span class="lbx ch" id="t24" style="${at(vb,[500,40])}"></span>`;
const S=[
 {lab:'1856',t:'The Bessemer converter',h:'Cheap steel',p:'Henry Bessemer blew air through molten pig iron to burn out its impurities, making steel in minutes instead of days. The Siemens–Martin open-hearth process followed in the 1860s. Steel became cheap enough for rails, ships and bridges.'},
 {lab:'1866',t:'The dynamo',h:'Electricity',p:'Werner von Siemens and others built dynamos that turned motion into electric current. Power stations followed: Edison’s opened in London and New York in 1882.'},
 {lab:'1876',t:'The telephone',h:'The voice by wire',p:'Alexander Graham Bell’s telephone carried the voice by wire. The telegraph had sent messages in code since the 1840s, and a lasting cable crossed the Atlantic in 1866.'},
 {lab:'1885',t:'The motor car',h:'The petrol engine',p:'Karl Benz built a three-wheeled car with a petrol engine; Gottlieb Daimler and Wilhelm Maybach built their own engine the same year. Oil became a new fuel.'},
 {lab:'1895',t:'Radio',h:'Messages through the air',p:'Guglielmo Marconi sent wireless signals; by 1901 they crossed the Atlantic.'},
 {lab:'1911',t:'Scientific management',h:'Taylor’s stopwatch',p:'Frederick Winslow Taylor’s <i>The Principles of Scientific Management</i>: time each task with a stopwatch, find the one best way to do it, and pay workers by output.'},
 {lab:'1913',t:'The assembly line',h:'Mass production',p:'Henry Ford’s moving assembly line in Michigan brought the car to the worker. Putting together a Model T fell from more than twelve hours to about an hour and a half.'}];
track($('#track24'),S,i=>{$$('.lay',fig).forEach(l=>l.classList.toggle('off',+l.dataset.m!==i));$('#t24',fig).innerHTML=`${S[i].t}<small>${S[i].lab}</small>`;say(cap,{yr:S[i].lab,h:S[i].h,p:S[i].p})},$('#play24'));
if(!RM){
  let raf=0,run=false;const t0=performance.now();
  const tick=t=>{const k=(t-t0)/1000;$$('.spinA',fig).forEach(a=>a.setAttribute('transform',`rotate(${f1(k*90%360)})`));$$('.line',fig).forEach(l=>l.setAttribute('transform',`translate(${f1((k*40)%300-150)},0)`));raf=requestAnimationFrame(tick)};
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!run){run=true;raf=requestAnimationFrame(tick)}else if(!v&&run){run=false;cancelAnimationFrame(raf)}}).observe(fig);
}
}

/* ---------- slide 25: who made the world's goods ---------- */
{
const fig=$('#chart25'),cap=$('#cap25'),Wd=1000,H=560,X0=230,SC=700/35;
const Y=['1750','1800','1830','1860','1880','1900','1913'];
const R=[
 ['Britain','#46566a',[1.9,4.3,9.5,19.9,22.9,18.5,13.6]],['United States','#b5452b',[.1,.8,2.4,7.2,14.7,23.6,32.0]],['Germany','#c99419',[2.9,3.5,3.5,4.9,8.5,13.2,14.8]],
 ['France','#3f63b0',[4.0,4.2,5.2,7.9,7.8,6.8,6.1]],['Russia','#7a5a9a',[5.0,5.6,5.6,7.0,7.6,8.8,8.2]],['China','#5f8a45',[32.8,33.3,29.8,19.7,12.5,6.2,null]],['India','#2e8a7a',[24.5,19.7,17.6,8.6,2.8,1.7,null]]];
const svg=`<rect width="${Wd}" height="${H}" style="fill:var(--panel)"/>${[0,10,20,30].map(v=>`<path d="M${X0+v*SC},30 V${H-20}" style="stroke:var(--line)" stroke-width="2"/>`).join('')}`+
 R.map(([n,c],i)=>`<rect class="bar" x="${X0}" y="${44+i*72}" height="44" rx="6" width="0" fill="${c}"/>`).join('');
const vb=scene(fig,Wd,H,svg);
$('.ov',fig).innerHTML=R.map(([n],i)=>`<span class="cn" style="${at(vb,[X0-14,66+i*72])}">${n}</span><span class="cv" id="cv${i}" style="${at(vb,[X0+10,66+i*72])}"></span>`).join('')+[0,10,20,30].map(v=>`<span class="ct" style="${at(vb,[X0+v*SC,H-8])}">${v}%</span>`).join('');
const bars=$$('.bar',fig);
const NT=['China and India together made more than half of the world’s manufactured goods, all by hand.',
 'Britain has begun to use machines, but China is still the world’s largest maker of goods.',
 'Britain’s share has doubled since 1800. India’s is falling as machine-made British cloth floods in.',
 'Britain, ‘the workshop of the world’, makes about a fifth of all the world’s manufactures.',
 'Britain is at its peak. The United States and Germany are catching up fast.',
 'The United States has overtaken Britain. China and India are down to a few per cent.',
 'The United States makes almost a third of the world’s manufactures, and Germany has overtaken Britain.'];
track($('#track25'),Y.map((y,i)=>({lab:y,h:NT[i]})),i=>{
  R.forEach(([n,c,v],j)=>{const x=v[i];bars[j].setAttribute('width',x==null?0:f1(x*SC));const l=$('#cv'+j,fig);l.textContent=x==null?'no estimate':x+'%';l.style.left=f1((X0+10+(x||0)*SC)/Wd*100)+'%'});
  say(cap,{yr:Y[i],h:'Share of world manufacturing',p:NT[i]});
},$('#play25'));
}

Story.start({slug:'the-industrial-revolution',
 names:['Introduction','Commercial Revolution','Parliament and the Bank','The spirit of enterprise','Agricultural Revolution','Why Britain?','Spinning and weaving','Coal and iron','Canals and roads','Steam and free trade','The factory system','Cotton is king','America’s first mills','Mills and mines','Workers fight back','Railways','Factory towns','Two new classes','The Chartists','The Continent','Belgium, Germany, France, Sweden','A mixed blessing','Japan','The second wave','New leaders','Quick recall'],
 recall:[
  ['What was the putting-out system?','Merchants gave raw materials to workers who spun and wove at home, then collected and sold the finished goods.'],
  ['Who made the term ‘Industrial Revolution’ widely accepted, and when?','Arnold Toynbee, in his Lectures on the Industrial Revolution in England (1884).'],
  ['What was the Triangular Trade?','Goods from Europe to Africa, enslaved Africans to the Americas, and sugar, tobacco and cotton back to Europe.'],
  ['What did the Glorious Revolution of 1688 change?','James II was overthrown; Parliament’s power was secured by the Bill of Rights (1689), and Britain became politically stable.'],
  ['When was the Bank of England founded?','In 1694.'],
  ['What were the two main causes of the Agricultural Revolution?','Enclosure, and scientific farming such as Tull’s seed drill (1701), turnips and the four-course rotation.'],
  ['Name the textile inventions in order.','Kay’s flying shuttle (1733), Hargreaves’s spinning jenny (about 1764), Arkwright’s water frame (1769), Crompton’s mule (1779), Cartwright’s power loom (1785).'],
  ['What did Abraham Darby I do in 1709?','He smelted iron with coke instead of charcoal, at Coalbrookdale.'],
  ['What did Henry Cort invent?','Rolling (1783) and puddling (1784), to make wrought iron with coal.'],
  ['What happened to coal prices after the Bridgewater Canal opened in 1761?','Within a year the price of coal in Manchester fell by half.'],
  ['What did James Watt add to the steam engine?','A separate condenser (patented 1769), which saved coal; from 1781 his engines could also turn wheels.'],
  ['What did Adam Smith argue in The Wealth of Nations (1776)?','That self-interest and competition, guided by an ‘invisible hand’, bring prosperity; government should not regulate the economy beyond keeping order.'],
  ['Name the six features of the factory system.','Machinery, centralisation, division of labour, capitalist production, economy of scale, standardisation.'],
  ['By 1815, what share of Britain’s exports were cotton goods?','More than 40% of their value.'],
  ['Who are known as the Father of the American Industrial Revolution and the Father of Railways?','Samuel Slater, and George Stephenson.'],
  ['What did the Luddites do?','They broke textile machines in protest (1811–1816); the Frame Breaking Act of 1812 and the trials of 1813 suppressed them.'],
  ['When did the first public railways open?','The Stockton and Darlington in 1825; the Liverpool and Manchester in 1830.'],
  ['What were the six points of the People’s Charter?','Votes for all men, the secret ballot, annual Parliaments, pay for MPs, equal constituencies, no property qualification for MPs.'],
  ['Which Charter demand was never won?','Annual parliamentary elections.'],
  ['Which country industrialised second, after Britain?','Belgium, from the late 1820s.'],
  ['What was the Zollverein?','The German customs union of 1834, which removed tariffs between its member states.'],
  ['When did Japan’s industrialisation begin?','With the Meiji Restoration of 1868.'],
  ['What marked the Second Industrial Revolution?','Steel, electricity, oil and chemicals, the motor car, the telephone and radio, the assembly line, scientific management and giant corporations.'],
  ['Which countries overtook Britain in the Second Industrial Revolution?','The United States and Germany.']]});
}
