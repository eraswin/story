/* The American Revolution: the pictures on each slide and what tapping them does.
   Helpers ($, place, smooth, ...) and the slide navigation come from ../../assets/deck.js;
   map geometry comes from map-data.js (D.a: eastern North America, Lambert conformal conic; D.w: the world, Miller;
   D.a has the colonies S, regions R2, lines L and places C). */
{
const {$,$$,RM,f1,smooth,place}=Story;
const INK='#2a2620';
const say=(cap,o)=>{cap.innerHTML=(o.yr?`<span class="yr">${o.yr}</span>`:'')+(o.who?`<span class="who">${o.who}</span>`:'')+`<h3>${o.h}</h3><p>${o.p}</p>`+(o.w?`<p class="why"><b>${o.wl||'Why it mattered:'}</b> ${o.w}</p>`:'')};
const A=D.a,W=D.w;
/* the projections of map-data.js: a longitude and latitude in each frame */
const llA=(lon,lat)=>{const t=A.n*(lon-A.L0)*Math.PI/180,r=A.F/Math.pow(Math.tan(Math.PI/4+lat*Math.PI/360),A.n);return [f1(A.R*r*Math.sin(t)+A.xo),f1(A.R*(r*Math.cos(t)-A.rt))]};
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
$('#landA').setAttribute('d',A.land);$('#landW').setAttribute('d',W.land);$('#eastA').setAttribute('d',A.R2.east);
/* a map frame: its projection, markers, labels and routes */
function frame(F){
  const ll=F===A?llA:llW,id=F===A?'A':'W';
  const pt=c=>typeof c==='string'?F.C[c]:ll(...c);
  return {F,ll,pt,
    P:(...a)=>a.map(pt),
    /* draw a map view into a .fig: sea, land, regions (under, clipped to land), lakes, rivers, coast, then over */
    build(fig,vb,under='',over=''){
      fig.style.aspectRatio=`${vb[2]}/${vb[3]}`;fig.style.maxWidth=vb[3]>vb[2]*.95?'540px':'';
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
const FA=frame(A),FW=frame(W);
/* views: a box of w by h units centred on a longitude and latitude (frame a; 1° of latitude = 40 units), or a longitude and latitude box (the world) */
const vA=(lon,lat,w,h)=>{const [x,y]=llA(lon,lat);return [f1(x-w/2),f1(y-h/2),w,h]};
const vW=(l0,l1,top,bot)=>{const [x0,y0]=llW(l0,top),[x1,y1]=llW(l1,bot);return [x0,y0,f1(x1-x0),f1(y1-y0)]};
const EAST=vA(-79.5,38.2,1200,1000),COL=vA(-74.6,38.7,640,760),ATL=vW(-92,9,60,-5);
/* the colonies, as the modern states that grew from them, east of the Proclamation line (approximate) */
const COLS=['ma','nh','ri','ct','ny','nj','pa','de','md','va','nc','sc','ga'];
const NAME={ma:'Massachusetts',nh:'New Hampshire',ri:'Rhode Island',ct:'Connecticut',ny:'New York',nj:'New Jersey',pa:'Pennsylvania',de:'Delaware',md:'Maryland',va:'Virginia',nc:'North Carolina',sc:'South Carolina',ga:'Georgia'};
/* where each colony's name sits on a map of them all; the small ones are named out at sea, with a line to them */
const NPOS={nh:[-71.6,44.45],ny:[-75.6,43.0],pa:[-77.7,40.95],va:[-78.6,37.55],nc:[-79.0,35.55],sc:[-80.8,33.95],ga:[-82.9,32.55]};
const SEA={ma:[[-69.5,42.95],[-70.95,42.5]],ri:[[-70.3,40.9],[-71.45,41.55]],ct:[[-71.1,39.95],[-72.6,41.35]],nj:[[-72.5,38.95],[-74.3,39.9]],de:[[-73.5,37.95],[-75.4,38.85]],md:[[-74.3,36.95],[-75.75,38.35]]};
const cols=fill=>`<g clip-path="url(#clipEast)">${COLS.concat('vt').map(k=>{const f=typeof fill==='function'?fill(k):fill;return f?`<path class="st" data-s="${k}" d="${A.S[k]}" style="fill:${f}"/>`:''}).join('')}</g>`;
const names=(vb,ks)=>ks.map(k=>SEA[k]?FA.lab(vb,SEA[k][0],NAME[k],'tag la'):FA.lab(vb,NPOS[k],NAME[k],'tag')).join('');
const leads=ks=>ks.filter(k=>SEA[k]).map(k=>`<path class="lead" d="M${FA.pt(SEA[k][0])}L${FA.pt(SEA[k][1])}"/>`).join('');
const RED='#b3312c',PALE='#dba39c',BLUE='#2f4f93',GOLD='#d9a521',SPAIN='#c9a227',FRANCE='#7a5c9e',GREY='#b9b0a0';
/* one map figure or one diagram figure of a chain */
function stage(n){
  const m=$('#m'+n),d=$('#d'+n);
  return {m,d,
   map(M,vb,under,over,lab){m.hidden=false;if(d)d.hidden=true;M.build(m,vb,under,over);$('.ov',m).innerHTML=lab;M.place($('.ov',m),vb);routes(m,[0],[0])},
   dia(w,h,svg,lab){m.hidden=true;d.hidden=false;d.classList.add('dg');const vb=scene(d,w,h,svg);$('.ov',d).innerHTML=typeof lab==='function'?lab(vb):lab;return vb}};
}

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

/* a small sailing ship on a map, at a place; col = the colour of its flag */
const sail=(M,vb,c,col=RED,k=560)=>{const [x,y]=M.pt(c),s=f1(vb[2]/k);return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0H14L9,8H-9Z" fill="#5b3a26"/><path d="M0,1V-26" stroke="#3a2a20" stroke-width="2"/><path d="M1.5,-25L13,-5H1.5ZM-1.5,-21L-11,-5H-1.5Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="1.2"/><path d="M0,-26h9l-3,3 3,3h-9z" fill="${col}"/></g>`};
const arrow=fig=>`marker-end:url(#ah${fig.id})`;

/* ---------- slide 1: before and after ---------- */
{
const fig=$('#m1'),cap=$('#cap1'),ft=$('#s1 .figt'),M=FA,vb=EAST,ov=$('.ov',fig);
const N={
 '1775':{ft:'1775: thirteen British colonies along the Atlantic coast',yr:'1775',h:'Thirteen colonies of Britain',
  p:'Thirteen colonies lie between the Atlantic and the Appalachian mountains. Britain also holds Canada, Florida and the land as far as the Mississippi. In April 1775 fighting begins near Boston.',
  w:'The colonists were British subjects who rose against the most powerful nation of the day.',wl:'What to notice:'},
 '1783':{ft:'1783: the United States, from the Atlantic to the Mississippi',yr:'1783',h:'The United States of America',
  p:'After eight years of war Britain recognises the United States. The new nation reaches west to the Mississippi. Britain keeps Canada, and Spain holds Florida and the land beyond the river.',
  w:'For the first time a nation was founded on two principles: that all men are created equal, and that governments get their powers from the consent of the governed.'}};
function show(v){
  if(v==='1775'){
    M.build(fig,vb,M.rg('br63',PALE)+M.rg('sp63',SPAIN)+cols(RED));
    ov.innerHTML=M.lab(vb,[-70.6,35.2],'Thirteen colonies','tag')+M.lab(vb,[-76.5,48.6],'British Canada','tag')+M.lab(vb,[-95.6,37.5],'Spanish','tag')+M.mk('boston','Boston','r');
  }else{
    M.build(fig,vb,M.rg('us83',BLUE)+M.rg('br83',PALE)+M.rg('sp83',SPAIN));
    ov.innerHTML=M.lab(vb,[-83.5,37.6],'United States','tag')+M.lab(vb,[-76.5,48.6],'British Canada','tag')+M.lab(vb,[-95.6,37.5],'Spanish','tag')+M.lab(vb,[-84.6,27.4],'Spanish Florida','sea');
  }
  M.place(ov,vb);ft.textContent=N[v].ft;say(cap,N[v]);
}
opts($('#era1'),show);show('1775');
}

/* ---------- slide 2: the colonies are founded ---------- */
{
const sl=$('#s2'),G=stage(2),M=FA,OLD='#c8615a';
const NE=vA(-73.6,41.2,340,330),VA=vA(-77.6,37.6,300,250);
const fill=(old,nw)=>k=>nw.includes(k)?GOLD:old.includes(k)?OLD:null;
const S=[
 {lab:'1607',h:'Virginia: the first colony',ft:'1607: Jamestown, the first lasting English settlement',
  p:'A trading company landed about a hundred settlers at Jamestown, on the James river. Many died in the first years, but the colony survived by growing tobacco for sale in England.',
  w:'Tobacco showed that a colony could pay. More settlers and more colonies followed.'},
 {lab:'1620',yr:'1620–1638',h:'New England and Maryland',ft:'1620 to 1638: settlers who came for their faith',
  p:'The Pilgrims landed at Plymouth in 1620, and Puritans founded Boston in 1630. From Massachusetts, settlers spread to New Hampshire, Connecticut and Rhode Island. Maryland began in 1634 as a refuge for English Catholics.',
  w:'Many of these settlers had fled religious persecution. They brought a habit of resisting any authority they thought unjust.'},
 {lab:'1664',yr:'1663–1664',h:'The gap is closed',ft:'1663 to 1664: one English coast, from New England to Carolina',
  p:'In 1664 England took New Netherland from the Dutch. It became New York and New Jersey, and Delaware came with it. In 1663 the King had granted Carolina, south of Virginia.',
  w:'The English colonies now formed one unbroken line along the coast, so trade and news could pass from one to the next.',wl:'Why it mattered:'},
 {lab:'1681',h:'Pennsylvania',ft:'1681: Pennsylvania, a colony open to all faiths',
  p:'William Penn, a Quaker, was granted Pennsylvania in 1681 and founded Philadelphia the next year. He promised freedom of worship, and settlers came from England, Germany and Ireland.',
  w:'Philadelphia grew into the largest city of the colonies. The Continental Congresses would meet there.'},
 {lab:'1732',h:'Georgia, the thirteenth',ft:'1732: Georgia, the last of the thirteen',
  p:'Carolina had been divided into North and South in 1712. In 1732 Georgia was founded south of them, next to Spanish Florida.',
  w:'Georgia shielded the older colonies from Spain. With it, the thirteen colonies of the chapter were complete.'},
 {lab:'1770',h:'Thirteen colonies, used to ruling themselves',ft:'1770: thirteen colonies and more than two million people',
  p:'The colonists were about 250,000 in 1700 and about 2,150,000 in 1770. Most lived near the coast, in ports such as Boston, New York and Philadelphia. Each colony had its own elected assembly.',
  w:'A large, prosperous people, long left to govern itself, would not easily accept new orders from London.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,VA,cols(fill([],['va'])),'',M.lab(VA,[-78.7,37.75],'Virginia','tag')+M.mk('jamestown','Jamestown','r'));
  else if(i===1)G.map(M,NE,cols(fill(['va'],['ma','nh','ct','ri','md'])),'',
    M.lab(NE,[-71.5,43.75],'New Hampshire','tag')+M.lab(NE,[-72.9,42.72],'Massachusetts','tag')+M.lab(NE,[-72.75,41.58],'Connecticut','tag')+M.lab(NE,[-70.5,40.9],'Rhode Island','tag')+M.lab(NE,[-77.0,39.4],'Maryland','tag')+
    M.mk('boston','Boston','r')+M.mk('plymouth','Plymouth','r'));
  else if(i===2)G.map(M,COL,cols(fill(['va','ma','nh','ct','ri','md'],['ny','nj','de','nc','sc'])),leads(['nj','de']),
    names(COL,['ny','nj','de'])+M.lab(COL,[-79.6,34.9],'Carolina','tag'));
  else if(i===3)G.map(M,COL,cols(fill(['va','ma','nh','ct','ri','md','ny','nj','de','nc','sc'],['pa'])),'',
    M.lab(COL,[-77.7,41.0],'Pennsylvania','tag')+M.mk('philadelphia','Philadelphia','r'));
  else if(i===4)G.map(M,COL,cols(fill(COLS,['ga'])),'',
    M.lab(COL,[-82.9,32.55],'Georgia','tag')+M.lab(COL,[-78.9,35.55],'North Carolina','tag')+M.lab(COL,[-80.7,33.95],'South Carolina','tag')+M.lab(COL,[-80.2,29.75],'Spanish Florida','sea'));
  else G.map(M,COL,cols(k=>k==='vt'?PALE:RED),'',
    M.lab(COL,[-67.7,41.3],'New England','tag')+M.lab(COL,[-71.6,38.6],'Middle colonies','tag')+M.lab(COL,[-75.6,33.6],'Southern colonies','tag')+
    M.mk('boston','Boston','r')+M.mk('newyork','New York','r')+M.mk('philadelphia','Philadelphia','l'));
});
}

/* ---------- slide 3: the Navigation Acts, in law and in practice ---------- */
{
const fig=$('#m3'),cap=$('#cap3'),ft=$('#s3 .figt'),M=FW,vb=ATL,ov=$('.ov',fig);
const OUT=M.P([-76.3,36.9],[-66,39],[-45,46],[-20,50],[-7,49.6],[-1.5,50.5]);
const BACK=M.P([-4.5,50],[-20,45.5],[-45,40.5],[-62,39.5],[-70.5,41.8]);
const SUG=M.P('jamaica',[-68,24],[-50,34],[-25,44],[-8,48.8]);
const MOL=M.P([-70.9,41.5],[-66,33],[-62,24],'martinique');
const TEA=M.P('amsterdam',[-3,49.2],[-10,47.5],[-30,43],[-55,39.5],[-72.6,39.6]);
const N={
 law:{ft:'By law: the main trade runs through England, in English ships',who:'The Navigation Acts, from 1651',h:'What the law said',
  p:'Tobacco, sugar and cotton could be sold to England alone. Cloth and hardware had to be bought from England alone, and goods from the rest of Europe had to pass through an English port and pay duty there. All of it travelled in English or colonial ships.',
  w:'This is mercantilism: the colonies exist to make the mother country rich. English merchants and shipowners took a profit on everything the colonists sold or bought.'},
 neglect:{ft:'In practice: colonial ships trade where they like',who:'Salutary Neglect, to 1763',h:'What happened',
  p:'Colonial captains also brought cheap molasses from the French islands of the West Indies without paying the duty, and tea and cloth straight from the Dutch. Customs officers were few, and London chose not to press them.',
  w:'For a century the colonists traded and governed themselves much as they pleased. When Britain began to enforce the laws after 1763, it felt like the loss of an old freedom.'}};
function show(v){
  const lax=v==='neglect';
  M.build(fig,vb,'',rt(OUT,0,'',arrow(fig))+rt(BACK,0,'',arrow(fig))+rt(SUG,0,'',arrow(fig))+
   (lax?rt(MOL,1,'dash','stroke:#1f6f4a;'+`marker-end:url(#ahg3);marker-start:url(#ahg3)`)+rt(TEA,1,'dash','stroke:#1f6f4a;marker-end:url(#ahg3)'):'')+
   `<defs><marker id="ahg3" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="${f1(vb[2]/55)}" markerHeight="${f1(vb[2]/55)}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#1f6f4a"/></marker></defs>`);
  ov.innerHTML=M.lab(vb,[-80.5,36.6],'The colonies','tag')+M.mk('london','England','b')+
   (lax?M.off(vb,[-47,22],'molasses from the French islands','grn')+M.off(vb,[-36,36.5],'tea and cloth from the Dutch','grn')+M.lab(vb,[-76,15.5],'West Indies','sea')
       :M.off(vb,[-36,52.5],'tobacco, sugar, cotton: to England alone')+M.off(vb,[-40,36.5],'cloth and hardware: from England alone')+M.lab(vb,[-76,15.5],'West Indies','sea'));
  M.place(ov,vb);
  if(lax){routes(fig,[0,1],[1])}else routes(fig,[0],[0]);
  ft.textContent=N[v].ft;say(cap,N[v]);
}
opts($('#law3'),show);show('law');
}

/* ---------- slide 4: London's view beside the colonists' view ---------- */
{
const box=$('#pairs4'),cap=$('#cap4');
const R=[
 {k:'lib',tag:'Liberty',a:'It is time to tighten control over the colonies',b:'We built this country ourselves, and our liberty is in danger',
  ah:'Tighter control',ap:'Britain had let the colonies grow with little interference. After 1763 it meant to enforce its laws and manage the colonies closely.',
  bh:'Self-reliant people',bp:'The settlers had cleared the land and built their towns themselves. They had left the feudal ranks of Europe behind and thought as individuals, so new regulations looked like a threat to their prosperity and liberty.'},
 {k:'pol',tag:'Political',a:'Governors are appointed by the Crown and answer to the Crown',b:'We have governed ourselves through elected assemblies',
  ah:'The King’s governors',ap:'Each colony was administered by a governor and officers appointed by the Crown. They were not responsible to the colony’s elected assembly.',
  bh:'Elected assemblies',bp:'Years of Salutary Neglect had made self-government a habit. Many colonists saw themselves as Virginians or Pennsylvanians, and roads, coastal shipping and newspapers were drawing the colonies together.'},
 {k:'ide',tag:'Ideological',a:'Parliament is sovereign over every British subject',b:'Government rests on consent; an unjust ruler may be resisted',
  ah:'Parliament is sovereign',ap:'Since the Glorious Revolution of 1688, Parliament had been supreme in Britain. London held that it could make laws for the colonies as it did for England.',
  bh:'The social contract',bp:'The colonists claimed the same rights as people in England. From the Enlightenment they took the social contract, limited government and the consent of the governed, and from 1688 the example of resisting a king.'},
 {k:'rel',tag:'Religious',a:'Subjects owe obedience to those set over them',b:'We may oppose any authority that is unjust',
  ah:'Obedience',ap:'The Crown expected its subjects, in Church and state alike, to obey lawful authority.',
  bh:'The Puritan tradition',bp:'Puritans in America, as in England, held the Bible to be infallible. They believed it their right to oppose any authority, political or religious, that they judged unjust.'},
 {k:'eco',tag:'Economic',a:'The colonies exist for the service of the mother country',b:'We want to trade and manufacture freely',
  ah:'Mercantilism',ap:'The Navigation Acts gave English ships a monopoly, banned some colonial manufactures and sent the main crops to England alone. From 1760 George III wanted them strictly enforced.',
  bh:'Colonial capitalism',bp:'Colonial merchants and farmers had grown rich under loose rules. They wanted to buy, sell and manufacture as they chose. The chapter calls the struggle one between colonial capitalism and British mercantilism.'}];
box.innerHTML=`<div class="hdr" aria-hidden="true"><span>How London saw it</span><span></span><span>How the colonists saw it</span></div>`+
 R.map((r,i)=>`<button class="pair" type="button" data-i="${i}" aria-pressed="false"><span class="pa"><span class="tg ${r.k}">${r.tag}</span>${r.a}</span><span class="arr" aria-hidden="true">↔</span><span class="pb"><span style="--d:${f1(i*.15)}s">${r.b}</span></span></button>`).join('');
const N={
 slow:{who:'Five long-term causes',h:'London’s view',p:'To the British government the colonies were possessions, to be ruled and taxed from London. Tap a row to read more.'},
 fast:{who:'Five long-term causes',h:'The colonists’ view',p:'On each of the five points the colonists had come to think differently. Tap a row to read more.',wl:'In short:',w:'Two peoples with two ideas of government. Any attempt to tighten control was likely to end in a clash.'}};
let mode='slow';
box.addEventListener('click',e=>{
  const b=e.target.closest('.pair');if(!b)return;
  $$('.pair',box).forEach(x=>x.setAttribute('aria-pressed',x===b));
  const r=R[+b.dataset.i];
  say(cap,mode==='slow'?{who:'London’s view · '+r.tag,h:r.ah,p:r.ap}:{who:'The colonists’ view · '+r.tag,h:r.bh,p:r.bp});
});
function show(v){
  mode=v;box.classList.toggle('fast',v==='fast');
  $$('.pb',box).forEach(x=>x.setAttribute('aria-hidden',v!=='fast'));
  $$('.pair',box).forEach(x=>x.setAttribute('aria-pressed','false'));
  say(cap,N[v]);
}
opts($('#view4'),show);show('slow');
}

/* ---------- slide 5: the French and Indian War ---------- */
{
const sl=$('#s5'),G=stage(5),M=FA,m=G.m;
const STL=vA(-66.6,46.4,520,390),WLD=vW(-100,144,64,-25);
const FLEET=M.P('halifax',[-61.5,44.6],'louisbourg',[-59.4,47.2],[-61.6,48.7],[-64.2,49.35],[-66.8,49.2],[-68.6,48.6],[-70.0,47.5],'quebec');
const UP=M.P('quebec',[-72.3,46.4],'montreal');
const HAV=FW.P('london',[-12,47],[-35,36],[-62,23],[-76,22.5],'havana');
const MAN=FW.P('madras',[88,8],[96,5.5],[103.6,1.3],[108,5],[114,10],'manila');
const S=[
 {lab:'1754',h:'Two empires, one valley',ft:'1754: France and Britain both claim the Ohio country',
  p:'France held Canada and the Mississippi, and built forts between them along the Ohio. British colonists were pushing west over the mountains into the same land. In 1754 a young Virginian officer, George Washington, was sent against the French near Fort Duquesne, and the fighting began.',
  w:'The war started in America, two years before it spread to Europe as the Seven Years War. The colonists fought beside the British from the first day.'},
 {lab:'1759',yr:'1758–1760',h:'Britain takes Canada',ft:'1758 to 1760: the British fleet opens the St Lawrence',
  p:'The British navy carried an army to the fortress of Louisbourg in 1758 and up the St Lawrence to Quebec in 1759. Quebec fell after a battle in which both generals, Wolfe and Montcalm, were killed. Montreal surrendered in 1760.',
  w:'French power in North America was broken. The colonies no longer had a hostile neighbour to the north and west.'},
 {lab:'1762',h:'Spain joins, and loses',ft:'1762: Britain takes Havana and Manila from Spain',
  p:'Spain entered the war on the side of France. Within months British fleets captured Havana in Cuba and Manila in the Philippines, on opposite sides of the world.',
  w:'Britain now held prizes to bargain with at the peace. It was also fighting a war around the globe, and the cost was enormous.'},
 {lab:'1763',h:'The Treaty of Paris',ft:'1763: British from the Atlantic to the Mississippi',
  p:'France gave Britain Canada and all its land east of the Mississippi, except New Orleans. Spain gave up Florida to get Havana and Manila back, and took over the French land west of the river.',
  w:'Three results led towards revolution. The colonists no longer needed protection from France. Men such as Washington had learned to fight. And Britain’s national debt had almost doubled, so it looked to the colonies for money.',wl:'Why it mattered:'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,EAST,M.rg('nf54',FRANCE)+M.rg('fl54',SPAIN)+M.rg('ns54',RED)+cols(RED),'',
    M.lab(EAST,[-88,46.2],'New France','tag')+M.lab(EAST,[-70.3,35.3],'British colonies','tag')+M.lab(EAST,[-84.8,27.3],'Spanish Florida','sea')+M.mk('duquesne','Fort Duquesne','l')+M.mk('quebec','Quebec','r','optl')+M.mk('neworleans','New Orleans','r','optl'));
  else if(i===1)G.map(M,STL,M.rg('nf54',FRANCE)+M.rg('ns54',RED)+cols(RED),rt(FLEET,0,'',arrow(m))+rt(UP,0,'',arrow(m))+sail(M,STL,[-60.6,43.6]),
    M.mk('louisbourg','Louisbourg 1758','l')+M.mk('quebec','Quebec 1759','t')+M.mk('montreal','Montreal 1760','b')+M.mk('halifax','Halifax','b','optl'));
  else if(i===2)G.map(FW,WLD,'',rt(HAV,0,'',arrow(m))+rt(MAN,0,'',arrow(m)),
    FW.mk('havana','Havana','b')+FW.mk('manila','Manila','t')+FW.mk('london','Britain','r')+FW.mk('madras','Madras','l','optl'));
  else G.map(M,EAST,M.rg('br63',PALE)+M.rg('sp63',SPAIN)+cols(RED),'',
    M.lab(EAST,[-85.5,38.2],'British','tag')+M.lab(EAST,[-76.5,48.6],'British Canada','tag')+M.lab(EAST,[-95.8,38.5],'Spanish','tag')+M.lab(EAST,[-84.6,27.4],'British Florida','sea')+M.mk('neworleans','New Orleans','r'));
});
}

/* ---------- a small kit of drawn things for the diagrams ---------- */
const BG='#e9e4d8',SK='#e8c4a0';
/* a standing person, feet at (x, y), about 100 units tall */
const man=(x,y,s=1,o={})=>{const {coat='#3b5a8c',hat='#2a2620',legs='#efe8d6',skin=SK,gun=false,flip=false,skirt=false,k='',hair=''}=o;
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"${k?` data-k="${k}"`:''}>`+
 (skirt?`<path d="M-13,-42L-22,0H22L13,-42Z" fill="${legs}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`:`<path d="M-10,0V-36H-1V0ZM1,0V-36H10V0Z" fill="${legs}" stroke="${INK}" stroke-width="2"/>`)+
 `<path d="M-12,-68L-23,-42M12,-68L${gun?'30,-58':'23,-42'}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-12,-68L-23,-42M12,-68L${gun?'30,-58':'23,-42'}" stroke="${coat}" stroke-width="7" stroke-linecap="round"/>`+
 `<path d="M-15,-32L-12,-73H12L15,-32Z" fill="${coat}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+
 (hair?`<circle cx="0" cy="-85" r="13.5" fill="${hair}"/>`:'')+
 `<circle cx="0" cy="-85" r="11" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`+
 (hat?`<path d="M-18,-91Q0,-99 18,-91L10,-97Q0,-108 -10,-97Z" fill="${hat}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`:'')+
 (gun?`<path d="M10,-54L64,-66" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/><path d="M64,-66L78,-69" stroke="#8a8f96" stroke-width="2.5" stroke-linecap="round"/>`:'')+`</g>`};
const redcoat=(x,y,s=1,o={})=>man(x,y,s,{coat:'#b3312c',legs:'#f3efe4',...o});
const barrel=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,-36Q-34,0 -26,36H26Q34,0 26,-36Z" fill="#a8743f" stroke="${INK}" stroke-width="3"/><path d="M-30,-16H30M-30,16H30" stroke="#4a3a2a" stroke-width="4"/></g>`;
const chest=(x,y,s=1,r=0)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><rect x="-26" y="-20" width="52" height="40" fill="#c9a36a" stroke="${INK}" stroke-width="3"/><path d="M-26,-6H26M-10,-20V20M10,-20V20" stroke="#7a5a30" stroke-width="2"/></g>`;
const sheet=(x,y,s=1,stamp=false,lines=5)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="92" fill="#fbf6e8" stroke="${INK}" stroke-width="3"/>${Array.from({length:lines},(_,i)=>`<path d="M-24,${-30+i*13}H${i===lines-1?4:24}" stroke="#8a7f6a" stroke-width="3" stroke-linecap="round"/>`).join('')}${stamp?`<circle cx="18" cy="28" r="15" fill="#b3312c" stroke="#7d1f1b" stroke-width="2.5"/><path d="M11,28h14M18,21v14" stroke="#fff" stroke-width="2.5"/>`:''}</g>`;
const coin=(x,y,r=13)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2b648" stroke="#8a6512" stroke-width="2.5"/><text x="${x}" y="${y+r*.38}" text-anchor="middle" font-size="${r*1.1}" font-weight="700" fill="#8a6512" font-family="Georgia,serif">£</text>`;
const hall=(x,y,s=1,c='#e7dfcc')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-20L0,-54L70,-20Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-70" y="-20" width="140" height="11" fill="#d8cfb8" stroke="${INK}" stroke-width="3"/>${[-50,-25,0,25,50].map(q=>`<rect x="${q-6}" y="-9" width="12" height="42" fill="#efe8d6" stroke="${INK}" stroke-width="2.5"/>`).join('')}<rect x="-78" y="33" width="156" height="10" fill="#cfc5ac" stroke="${INK}" stroke-width="3"/></g>`;
const crown=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,14L-30,-14L-14,0L0,-22L14,0L30,-14L26,14Z" fill="#e2b648" stroke="#8a6512" stroke-width="3" stroke-linejoin="round"/><rect x="-26" y="14" width="52" height="8" fill="#b3312c" stroke="#8a6512" stroke-width="2.5"/></g>`;
const boat=(x,y,s=1,flag=RED)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-62,4H62L48,30H-50Z" fill="#5b3a26" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-20,4V-86M22,4V-74" stroke="#3a2a20" stroke-width="4"/><path d="M-16,-80L18,-22H-16ZM-24,-70L-52,-18H-24ZM26,-68L52,-20H26Z" fill="#fffaf0" stroke="#3a2a20" stroke-width="2.5" stroke-linejoin="round"/><path d="M-20,-86h20l-6,6 6,6h-20z" fill="${flag}"/></g>`;
const cross=(x,y,r=26,w=9)=>`<path d="M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}" stroke="#b3312c" stroke-width="${w}" stroke-linecap="round"/>`;
const tick=(x,y,s=1)=>`<path transform="translate(${x},${y}) scale(${s})" d="M-14,0L-4,11L16,-13" fill="none" stroke="#2e7d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
const arr=(d,c='#22386b',w=5,id='ahd')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`;
const heads=`<defs><marker id="ahd" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#22386b"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10z" fill="#b3312c"/></marker></defs>`;
const paper=(w,h)=>heads+`<rect width="${w}" height="${h}" fill="${BG}"/>`;
const card=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#f6f1e4" stroke="#b9ae98" stroke-width="2.5"/>`;
/* the four taxed goods: tea, paper, paint and glass */
const good={
 tea:(x,y)=>chest(x,y,1.5)+`<text x="${x}" y="${y+9}" text-anchor="middle" font-size="22" font-weight="700" fill="#5a3d16" font-family="Georgia,serif">TEA</text>`,
 paper:(x,y)=>sheet(x+8,y-4,.75,false,4)+sheet(x-8,y+6,.75,false,4),
 paint:(x,y)=>`<g transform="translate(${x},${y})"><path d="M-26,-18H26L22,32H-22Z" fill="#8a8f96" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="0" cy="-18" rx="26" ry="8" fill="#2f6f9a" stroke="${INK}" stroke-width="3"/><path d="M14,-22L34,-52" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round"/></g>`,
 glass:(x,y)=>`<g transform="translate(${x},${y})"><rect x="-30" y="-36" width="60" height="72" fill="#cfe4ea" stroke="#6b4a2e" stroke-width="6"/><path d="M0,-36V36M-30,0H30" stroke="#6b4a2e" stroke-width="4"/><path d="M-22,-12L-10,-26M8,22L20,8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`};
const tag=(x,y,t,c='#b3312c')=>`<g transform="translate(${x},${y})"><rect x="${-(t.length*5+18)}" y="-13" width="${t.length*10+36}" height="26" rx="13" fill="${c}"/><text y="6" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${t}</text></g>`;

/* ---------- slide 6: Grenville's Acts and the Stamp Act ---------- */
{
const sl=$('#s6'),G=stage(6),M=FA,WEST=vA(-80.4,38.6,820,760),dv=[0,0,800,500];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
const d1=paper(800,500)+card(30,40,360,430)+card(410,40,360,430)+
 barrel(125,235,1.4)+tag(125,318,'3d a gallon')+boat(290,270,.95)+
 `<rect x="500" y="205" width="180" height="104" rx="6" fill="#f3edd8" stroke="${INK}" stroke-width="3"/><rect x="512" y="217" width="156" height="80" fill="none" stroke="#8a7f6a" stroke-width="2"/><text x="590" y="268" text-anchor="middle" font-size="30" font-weight="700" fill="#5a4d36" font-family="Georgia,serif">20s</text>`+cross(590,257,62,11);
const l1=L([210,78],'The Sugar Act')+L([125,410],'duty on foreign molasses','w2')+L([290,410],'the navy searches ships','w2')+
 L([590,78],'The Currency Act')+L([590,390],'no new paper money in the colonies','wr');
const d2=paper(800,500)+sheet(110,130,1.1,true)+sheet(270,130,1.1,true)+sheet(430,130,1.1,true)+
 arr('M110,232V300Q110,330 150,330H520','#b3312c',5,'ahr')+`<path d="M270,232V328M430,232V328" stroke="#b3312c" stroke-width="5" stroke-linecap="round"/>`+
 coin(250,372)+coin(290,372)+coin(330,372)+hall(620,315,1.2)+crown(620,218,.8);
const l2=L([110,48],'newspapers','sm')+L([270,48],'wills','sm')+L([430,48],'deeds and contracts','sm')+L([610,412],'Parliament, in London<small>no member elected by the colonists</small>','wr')+
 L([240,424],'the money goes to Britain','sm')+L([400,476],'‘No taxation without representation’');
const NINE=['ma','ri','ct','ny','nj','pa','de','md','sc'];
const S=[
 {lab:'1763',h:'A line along the mountains',ft:'1763: the Proclamation line closes the West',
  p:'A royal proclamation forbade the colonists to settle west of the Appalachians. The land beyond was kept for the Native Americans, who had just risen against the British forts there. Britain also left an army in America to guard the frontier.',
  w:'The colonists had helped to win that land and felt it was being kept from them. The army had to be paid for, and the new Prime Minister, George Grenville, meant the colonies to share the cost.'},
 {lab:'1764',h:'Two Acts in one year',ft:'1764: a duty that is collected, and a ban on paper money',
  p:'The Sugar Act put a duty of three pence a gallon on foreign molasses. The rate was lower than before, but now the navy searched ships to collect it. The Currency Act forbade the colonies to issue their own paper money.',
  w:'Salutary Neglect was over. The first Act hit the merchants’ profits, and the second left the colonies short of money to trade with.'},
 {lab:'1765',h:'The Stamp Act',ft:'1765: a tax paid straight to Britain',
  p:'Every newspaper, will, deed and contract now needed an official stamp, bought from a British agent. It was the first tax that Parliament had laid directly on the colonists.',
  w:'The colonists elected no one to Parliament. They held that only their own assemblies could tax them, and summed it up as ‘no taxation without representation’.'},
 {lab:'1766',yr:'1765–1766',h:'The colonies act together',ft:'October 1765: nine colonies meet in New York',
  p:'Delegates from nine colonies met as the Stamp Act Congress and petitioned the King. Crowds took to the streets, merchants stopped buying British goods, and the stamp agents resigned. In March 1766 Parliament repealed the Act.',
  w:'Protest had worked, and the colonies had acted together for the first time. But on the same day Parliament declared that it could make laws for the colonies ‘in all cases whatsoever’. The quarrel was not settled.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,WEST,M.rg('res63','#6f9a62')+cols(RED),`<path class="pline" d="${A.L.line}"/>`,
    M.lab(WEST,[-86.3,37.4],'Reserved for<br>Native Americans','tag two')+M.lab(WEST,[-73.2,35.2],'The colonies','tag')+M.off(WEST,[-79.9,40.9],'the Proclamation line'));
  else if(i===1)G.dia(800,500,d1,l1);
  else if(i===2)G.dia(800,500,d2,l2);
  else G.map(M,COL,cols(k=>NINE.includes(k)?GOLD:k==='vt'?null:'#c8615a'),'',M.mk('newyork','New York','r')+M.lab(COL,[-71.6,35.6],'nine colonies send<br>delegates','tag two'));
});
}

/* ---------- slide 7: the Townshend duties and the Boston Massacre ---------- */
{
const sl=$('#s7'),G=stage(7),M=FA,HARB=vA(-70.72,42.36,84,63),dv=[0,0,800,500];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
const X=[120,307,493,680];
const goods=paper(800,500)+good.tea(X[0],190)+good.paper(X[1],190)+good.paint(X[2],190)+good.glass(X[3],190);
const d0=goods+X.map(x=>tag(x,268,'duty')).join('')+`<path d="M60,330H740" stroke="#b9ae98" stroke-width="2.5"/>`+man(250,470,1,{coat:'#2f3a48'})+
 `<rect x="330" y="372" width="64" height="98" fill="#8a5a3a" stroke="${INK}" stroke-width="3"/><circle cx="382" cy="424" r="4" fill="#e2b648"/>`+sheet(205,408,.42,true,3);
const l0=L([X[0],92],'tea')+L([X[1],92],'paper')+L([X[2],92],'paint')+L([X[3],92],'glass')+L([580,405],'customs officers may<br>enter and search any place','sm');
const d2=heads+`<rect width="800" height="500" fill="#c9cdd3"/><path d="M0,250H800V500H0Z" fill="#eef0f2"/>`+
 `<path d="M330,250V120L400,70L470,120V250Z" fill="#a8553a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="385" y="20" width="30" height="60" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/>${[350,385,420].map(x=>`<rect x="${x}" y="150" width="22" height="34" fill="#f3e6c4" stroke="${INK}" stroke-width="2"/>`).join('')}`+
 `<path d="M0,250V150H150V250ZM650,250V130H800V250Z" fill="#8f7f6f" stroke="${INK}" stroke-width="3"/>`+
 [70,120,170,220,270].map((x,i)=>redcoat(x,430-i*6,1,{gun:true})).join('')+
 [348,372,398].map((x,i)=>`<circle cx="${x}" cy="${352-i*8}" r="${16+i*5}" fill="#fff" opacity=".8"/>`).join('')+
 [520,575,630,690,740].map((x,i)=>man(x,418+(i%2)*14,1,{coat:['#6b5a4a','#3b5a8c','#5d6b3a','#7a4a3a','#4a4f57'][i],flip:true})).join('');
const l2=L([170,292],'British soldiers')+L([630,292],'townspeople')+L([400,474],'King Street, Boston, 5 March 1770','sm');
const d3=goods+tag(X[0],268,'duty stays')+[1,2,3].map(i=>tick(X[i],268,1.2)).join('')+`<path d="M60,330H740" stroke="#b9ae98" stroke-width="2.5"/>`+crown(400,400,1.2);
const l3=L([X[0],92],'tea')+L([X[1],92],'paper','')+L([X[2],92],'paint')+L([X[3],92],'glass')+L([X[2],306],'three duties repealed, April 1770','sm')+L([400,462],'the tea duty is kept to show Parliament’s right to tax','sm');
const S=[
 {lab:'1767',h:'The Townshend duties',ft:'1767: a duty on four everyday imports',
  p:'A year after the Stamp Act was withdrawn, Charles Townshend put import duties on tea, paper, paint and glass. Customs officers could now enter any building to look for smuggled goods and seize property.',
  w:'Britain was asserting its right to tax. To the colonists a duty at the port was the same tax in another form, and searches without due process were an attack on their liberty.'},
 {lab:'1768',h:'Boycott, and soldiers in Boston',ft:'1768: British soldiers land at Boston',
  p:'Merchants in the ports again agreed to stop buying British goods. Boston led the protests, so in October 1768 Britain sent warships and soldiers to the town to protect its customs officers.',
  w:'An army now lived among the people of a town that did not want it. Quarrels between soldiers and townspeople became daily events.'},
 {lab:'Mar 1770',yr:'5 March 1770',h:'The Boston Massacre',ft:'5 March 1770: soldiers fire on a crowd in Boston',
  p:'On a snowy evening a crowd in King Street taunted a small guard of soldiers and threw snowballs and sticks. The soldiers fired, and five colonists were killed.',
  w:'Prints of the ‘massacre’ went through all the colonies and turned many people against Britain. The dead were remembered as the first victims of the quarrel.'},
 {lab:'Apr 1770',yr:'April 1770',h:'Repeal, except for tea',ft:'April 1770: the duties go, but not the one on tea',
  p:'Faced with the boycott, Parliament repealed the duties on paper, paint and glass. It kept the duty on tea, as a sign that it still had the right to tax the colonies.',
  w:'Three quiet years followed. But the principle was still in dispute, and it was tea that would bring the quarrel back.'}];
chain(sl,S,i=>{
  if(i===0)G.dia(800,500,d0,l0);
  else if(i===1)G.map(M,HARB,'',sail(M,HARB,[-70.86,42.36])+sail(M,HARB,[-70.6,42.45])+sail(M,HARB,[-70.7,42.24]),M.mk('boston','Boston','l')+M.off(HARB,[-70.5,42.6],'warships and soldiers, October 1768'));
  else if(i===2)G.dia(800,500,d2,l2);
  else G.dia(800,500,d3,l3);
});
}

/* ---------- slide 8: the Tea Act and the Boston Tea Party ---------- */
{
const sl=$('#s8'),G=stage(8),M=FW,m=G.m,TEAV=vW(-92,126,60,-44),HARB=vA(-70.72,42.36,84,63),dv=[0,0,800,500];
const L=(pt,t,cls='')=>lbx(dv,pt,t,cls);
const R1=M.P('canton',[111,10],[105.5,-6.5],[85,-22],[45,-36],[18,-38],[4,-22],[-16,6],[-19,30],[-11,45],[-3.5,49.6]);
const R2=M.P([-5,50],[-25,49],[-50,45],[-69.5,42.6]);
const d1=heads+`<rect width="800" height="500" fill="#1d2b44"/><circle cx="690" cy="80" r="34" fill="#f3ecd2"/><path d="M0,360H800V500H0Z" fill="#274a66"/>`+
 `<path d="M0,330H250V380H0Z" fill="#6b5340" stroke="${INK}" stroke-width="3"/>${[30,110,190].map(x=>`<path d="M${x},380V470" stroke="#4a3a2a" stroke-width="10"/>`).join('')}`+
 `<path d="M230,300H690L650,392H270Z" fill="#5b3a26" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M360,300V70M540,300V100" stroke="#3a2a20" stroke-width="7"/><path d="M300,120H420M490,150H590" stroke="#3a2a20" stroke-width="5"/><path d="M300,125H420L412,190H308ZM490,155H590L584,210H496Z" fill="#b9b3a2" stroke="#3a2a20" stroke-width="2.5"/>`+
 man(330,300,.9,{coat:'#7a4a3a',hat:'',hair:'#2a2620'})+man(450,300,.9,{coat:'#5d6b3a',hat:'',hair:'#2a2620'})+man(610,300,.9,{coat:'#6b5a4a',hat:'',hair:'#2a2620',flip:true})+
 chest(390,272,.8)+chest(520,268,.8,8)+chest(700,330,.9,35)+chest(730,420,.9,-20)+chest(600,440,.9,12)+chest(420,446,.9,-8)+
 `<path d="M560,452q14,-9 28,0t28,0M690,436q14,-9 28,0t28,0M380,458q14,-9 28,0t28,0" stroke="#9cc0d6" stroke-width="4" fill="none"/>`;
const l1=L([520,40],'16 December 1773','dk')+L([540,478],'342 chests of tea in the harbour','dk')+L([125,312],'Griffin’s Wharf','dk sm');
const S=[
 {lab:'May 1773',yr:'May 1773',h:'The Tea Act',ft:'1773: East India Company tea, shipped straight to America',
  p:'The East India Company was close to bankruptcy, with millions of pounds of unsold tea in London. The Tea Act let it ship tea directly to the colonies and sell it through its own agents. No new tax was added, but the old duty of three pence a pound stayed.',
  w:'The Company’s tea would now be cheaper than smuggled tea. Colonial merchants would be cut out of the trade, and everyone who bought the tea would be paying Parliament’s tax.'},
 {lab:'Dec 1773',yr:'16 December 1773',h:'The Boston Tea Party',ft:'16 December 1773: the tea goes into Boston harbour',
  p:'Three tea ships lay at a Boston wharf, and the governor would not let them leave without paying the duty. At night a group of the Sons of Liberty, some dressed as Mohawks, boarded the ships and threw 342 chests of tea into the sea.',
  w:'It was the destruction of British property, planned and in public. Britain could ignore it and lose its authority, or punish it. It chose to punish.'},
 {lab:'1774',h:'Britain’s answer',ft:'1774: warships close the port of Boston',
  p:'Parliament closed Boston harbour to all trade from June 1774 until the tea was paid for, and stationed troops in the town.',
  w:'A trading town without its port faced ruin. Britain hoped the other colonies would leave Boston to its fate. The next slide shows what they did instead.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,TEAV,'',rt(R1,0,'',arrow(m))+rt(R2,0,'',arrow(m)),M.mk('canton','Canton','l')+M.mk('london','London','r')+M.mk('boston','Boston','t')+M.off(TEAV,[66,-33],'tea from China')+M.off(TEAV,[-36,55],'direct to the colonies','opt'));
  else if(i===1)G.dia(800,500,d1,l1);
  else G.map(FA,HARB,'',sail(FA,HARB,[-70.82,42.38])+sail(FA,HARB,[-70.6,42.45])+sail(FA,HARB,[-70.7,42.24])+`<g transform="translate(${FA.pt([-70.95,42.345])}) scale(${f1(HARB[2]/800)})">${cross(0,0,34,11)}</g>`,
    FA.mk('boston','Boston','l')+FA.off(HARB,[-70.5,42.6],'port closed, June 1774'));
});
}

/* ---------- slide 9: the Intolerable Acts and the First Continental Congress ---------- */
{
const sl=$('#s9'),G=stage(9),M=FA,m=G.m,BOY=vW(-86,6,60,24),dv=[0,0,800,560];
const L=(pt,t,cls='wr')=>lbx(dv,pt,t,cls);
const num=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="17" fill="#22386b"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${n}</text>`;
const d0=paper(800,560)+card(24,20,366,250)+card(410,20,366,250)+card(24,290,366,250)+card(410,290,366,250)+num(58,52,1)+num(444,52,2)+num(58,322,3)+num(444,322,4)+
 boat(207,128,.72)+cross(207,110,44,10)+
 crown(593,62,.7)+[523,593,663].map(x=>`<path d="M${x-16},168V118H${x+16}V168M${x-20},142H${x+20}" fill="none" stroke="#6b4a2e" stroke-width="7" stroke-linejoin="round"/>`).join('')+
 `<path d="M130,352V452M96,452H164M72,372H188" stroke="#4a4f57" stroke-width="6" stroke-linecap="round"/><path d="M72,372L52,414H92ZM188,372L168,414H208Z" fill="#cfc5ac" stroke="#4a4f57" stroke-width="3" stroke-linejoin="round"/>`+arr('M222,410H282','#b3312c',5,'ahr')+boat(330,418,.42)+
 `<g transform="translate(0,-22)"><path d="M520,470V388L590,340L660,388V470Z" fill="#efe2c4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="576" y="420" width="28" height="50" fill="#6b4a2e"/>${redcoat(700,470,.9,{gun:false})}</g>`;
const l0=L([207,222],'Boston Port Act<small>port closed until the tea is paid for</small>')+L([593,222],'Government Act<small>council appointed, not elected</small>')+
 L([207,500],'Justice Act<small>officials can be tried in Britain</small>')+L([593,510],'Quartering Act<small>soldiers lodged in the town</small>');
const FROM=['portsmouth','boston','newport','hartford','newyork','trenton','newcastle','annapolis','williamsburg','newbern','charleston'];
const S=[
 {lab:'Spring',yr:'Spring 1774',h:'Four Acts to punish Massachusetts',ft:'1774: the four Intolerable Acts',
  p:'Parliament answered the Tea Party with four Acts. Boston lost its port, Massachusetts lost its elected council, royal officials could be tried away from the colony, and soldiers could be lodged in the town.',
  w:'Britain meant to isolate Boston and frighten the rest. But if Parliament could do this to one colony, it could do it to any of them.'},
 {lab:'Sep 1774',yr:'September 1774',h:'Twelve colonies come to Philadelphia',ft:'September 1774: delegates from twelve colonies meet',
  p:'The other colonies sent food to Boston, and then sent delegates to Philadelphia. All but Georgia were there, among them George Washington, John and Samuel Adams and John Jay.',
  w:'The Acts had the opposite effect to the one intended. For the first time the colonies had one body to speak for them all, the Continental Congress.'},
 {lab:'Oct 1774',yr:'October 1774',h:'A declaration and a boycott',ft:'October 1774: the Congress stops trade with Britain',
  p:'The Congress declared its loyalty to the King but condemned the Acts, and claimed the colonists’ right to ‘life, liberty and property’. It formed the Continental Association: no British goods would be imported from 1 December 1774.',
  w:'Committees in every town enforced the boycott, so ordinary people had to choose a side. The Congress agreed to meet again in May 1775. By then the shooting had begun.'}];
chain(sl,S,i=>{
  if(i===0)G.dia(800,560,d0,l0);
  else if(i===1)G.map(M,COL,cols(k=>k==='ga'?GREY:k==='vt'?null:GOLD),FROM.map(c=>rt(M.P(c,'philadelphia'),0,'thin')).join(''),
    M.mk('philadelphia','Philadelphia','l')+M.lab(COL,[-80.2,31.0],'Georgia: no delegates','tag')+M.lab(COL,[-71.6,37.2],'twelve colonies','tag'));
  else G.map(FW,BOY,'',rt(FW.P('london',[-12,49.5],[-40,47],[-69.5,42.6]),0,'dash')+`<g transform="translate(${FW.pt([-38,47.3])}) scale(${f1(BOY[2]/800)})">${cross(0,0,34,11)}</g>`,
    FW.mk('london','London','l')+FW.mk('philadelphia','Philadelphia','t')+FW.off(BOY,[-38,39.5],'no British goods from 1 December 1774'));
});
}

/* ---------- slide 10: the war begins, 1775 ---------- */
{
const sl=$('#s10'),G=stage(10),M=FA,m=G.m,BOS=vA(-71.2,42.41,26,19.5),NEPH=vA(-73.3,41.25,300,225),PET=vW(-86,6,60,24);
const MARCH=M.P('boston',[-71.085,42.372],[-71.125,42.392],[-71.17,42.42],'lexington',[-71.29,42.457],'concord');
const RIDE=M.P('philadelphia','trenton','newyork',[-72.93,41.31],'hartford',[-71.8,42.27],'cambridge');
const S=[
 {lab:'Apr 1775',yr:'19 April 1775',h:'Lexington and Concord',ft:'19 April 1775: the British march from Boston to Concord',
  p:'About 700 British soldiers marched out of Boston by night to seize the militia’s stores of arms at Concord. Riders warned the countryside. At Lexington shots were fired and eight militiamen died. At Concord the militia fought back, and they fired on the soldiers all the way back to Boston.',
  w:'The quarrel over taxes had become a war. It began before anyone had decided to seek independence.'},
 {lab:'Jun 1775',yr:'May to July 1775',h:'One army, one commander',ft:'June 1775: the Congress creates the Continental Army',
  p:'The Second Continental Congress met in Philadelphia in May. In June it took over the militias camped around Boston as a Continental Army and chose George Washington of Virginia to command it. He rode north and took command at Cambridge in July.',
  w:'Thirteen separate colonies now had one army. A Virginian leading New England men showed that the fight was every colony’s, not just Boston’s.'},
 {lab:'Jul 1775',yr:'July 1775',h:'The Olive Branch Petition',ft:'July 1775: a last appeal to the King',
  p:'The Congress still hoped for peace. It sent a petition to George III declaring its loyalty and asking him to repeal the unjust laws and stop the fighting. The King refused to receive it.',
  w:'The colonists’ last attempt at a settlement had failed. From now on the Congress acted more and more as an independent government.'},
 {lab:'Dec 1775',yr:'August to December 1775',h:'Rebels and enemies',ft:'December 1775: the navy blockades the American coast',
  p:'In August the King proclaimed the colonists to be in ‘open and avowed rebellion’. In December the Prohibitory Act stopped all trade with the colonies, and American ships and cargoes could be seized as if they belonged to an enemy.',
  w:'Britain was now treating the colonies as a foreign enemy. That made it easier for the colonists to think of themselves as a separate nation.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,BOS,'',rt(MARCH,0,'',arrow(m)),M.mk('boston','Boston','r')+M.mk('lexington','Lexington','t')+M.mk('concord','Concord','b'));
  else if(i===1)G.map(M,NEPH,cols(RED),rt(RIDE,0,'alt',arrow(m)),M.mk('philadelphia','Philadelphia: the Congress','b')+M.mk('cambridge','Cambridge: the army','t')+M.mk('newyork','New York','r','optl'));
  else if(i===2)G.map(FW,PET,'',rt(FW.P([-73.5,39.6],[-55,42],[-30,47],[-10,49.6],[-3,50.2]),0,'dash alt',arrow(m)),FW.mk('london','London','l')+FW.mk('philadelphia','Philadelphia','t')+FW.off(PET,[-38,39],'the petition, refused by the King'));
  else G.map(M,COL,cols(k=>k==='vt'?null:RED),[[-69.2,42.9],[-71.6,40.2],[-73.6,37.6],[-75.4,34.6],[-78.6,31.6]].map(c=>sail(M,COL,c,RED,420)).join(''),M.off(COL,[-71.0,35.6],'ports closed, ships seized'));
});
}

/* ---------- slide 11: the scales of opinion ---------- */
{
const fig=$('#sc11'),cap=$('#cap11'),box=$('#chips11');
const Wt=[
 {t:'Towns burned',h:'Towns burned',p:'In October 1775 the navy burned the port of Falmouth in Massachusetts (now Portland, Maine). On 1 January 1776 Norfolk in Virginia was shelled and set on fire.',w:'People who had hoped to stay out of the quarrel saw what the King’s forces would do to them.'},
 {t:'Ports blockaded',h:'Ports blockaded',p:'The Prohibitory Act of December 1775 closed every American port and made American ships fair prize for the navy.',w:'Merchants and sailors had nothing left to lose by breaking with Britain.'},
 {t:'Hired soldiers',h:'Mercenaries and allies',p:'Britain hired about 30,000 German soldiers to fight in America, and looked for allies among the Native Americans and the enslaved.',w:'A king who paid foreign troops to fight his own subjects did not look like a father to his people.'},
 {t:'Freedom offered to slaves',h:'A promise of freedom',p:'In November 1775 the royal governor of Virginia promised freedom to the slaves of rebels if they joined the British army.',w:'Slave-owners in the southern colonies, many of them undecided until then, turned against the Crown.'},
 {t:'Petition refused',h:'No conciliation',p:'The King would not receive the Olive Branch Petition, and every later attempt to reach a settlement was turned down.',w:'Those who still argued for making peace with Britain had nothing to offer.'},
 {t:'Common Sense',h:'Thomas Paine’s Common Sense',p:'In January 1776 Paine, an Englishman newly arrived in Philadelphia, published a short pamphlet in plain words. A small island, he wrote, could not go on ruling a continent; George III was a tyrant, and all monarchy began with power seized from the people. It sold in tens of thousands.',w:'Paine said openly what many had begun to think. He turned anger at Parliament into a case against the King himself, and for a republic.'}];
const W=800,H=470,P=[400,118];
const block=(i)=>{const col=i%3,row=Math.floor(i/3);return `<g class="tok" data-w="${i}" opacity="0"><rect x="${586+col*38}" y="${246-row*34}" width="34" height="30" rx="4" fill="${i===5?'#e2b648':'#46566a'}" stroke="${INK}" stroke-width="2.5"/></g>`};
const pan=x=>`<path d="M${x},118L${x-62},276M${x},118L${x+62},276" stroke="#6b5a4a" stroke-width="3"/><path d="M${x-74},276H${x+74}Q${x+60},306 ${x},306Q${x-60},306 ${x-74},276Z" fill="#c9a24a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
const vb=scene(fig,W,H,`<rect width="${W}" height="${H}" fill="${BG}"/><path d="M400,118V400" stroke="#6b5a4a" stroke-width="12" stroke-linecap="round"/><path d="M300,410H500L470,386H330Z" fill="#8a6f52" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
 <g class="beam" id="beam11" style="transform-box:view-box;transform-origin:${P[0]}px ${P[1]}px"><path d="M150,118H650" stroke="#4a3a2a" stroke-width="10" stroke-linecap="round"/>${pan(160)}${pan(640)}${crown(160,252,1)}${[0,1,2,3,4,5].map(block).join('')}</g><circle cx="400" cy="118" r="12" fill="#e2b648" stroke="${INK}" stroke-width="3"/>`);
$('.ov',fig).innerHTML=lbx(vb,[160,440],'Loyal to the King')+lbx(vb,[640,440],'Independence');
box.innerHTML=Wt.map((w,i)=>`<button class="w" type="button" data-i="${i}" aria-pressed="false">${w.t}</button>`).join('');
const beam=$('#beam11');
function tilt(){
  const on=$$('button',box).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>+b.dataset.i);
  beam.style.transform=`rotate(${-12+on.length*4}deg)`;
  $$('.tok',fig).forEach(t=>t.setAttribute('opacity',on.includes(+t.dataset.w)?1:0));
  return on.length;
}
const start={who:'Early 1776',h:'Still loyal, on balance',p:'Even after a year of war, many colonists did not want independence. They blamed Parliament and the King’s ministers, and hoped the King would put things right. Add the weights one by one.'};
box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const was=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',!was);
  const n=tilt(),w=Wt[+b.dataset.i];
  if(was&&!n){say(cap,start);return}
  say(cap,n===Wt.length?{who:'July 1776',h:'The balance has tipped',p:w.p,w:w.w+' With all six weights in the pan, the Congress was ready to vote for independence.'}:{who:`Weight ${n} of ${Wt.length}`,h:w.h,p:w.p,w:w.w});
});
$('#reset11').addEventListener('click',()=>{$$('button',box).forEach(b=>b.setAttribute('aria-pressed','false'));tilt();say(cap,start)});
tilt();say(cap,start);
}

/* ---------- slide 12: the four parts of the Declaration ---------- */
{
const fig=$('#doc12'),cap=$('#cap12');fig.classList.add('plan');
const lines=(y0,n,k)=>`<g data-k="${k}"><rect x="52" y="${y0-14}" width="496" height="${n*17+14}" rx="6" fill="#fff" opacity="0"/>${Array.from({length:n},(_,i)=>`<path d="M66,${y0+i*17}H${i===n-1?330:534}" stroke="#6b5a45" stroke-width="3" stroke-linecap="round" opacity=".75"/>`).join('')}</g>`;
const sig=Array.from({length:14},(_,i)=>`<path d="M${80+(i%7)*66},${688+Math.floor(i/7)*24}q10,-12 20,0t20,0" fill="none" stroke="#3a2f22" stroke-width="2.2" stroke-linecap="round"/>`).join('');
const vb=scene(fig,600,760,`<rect width="600" height="760" fill="#cdbf9f"/><rect x="26" y="20" width="548" height="720" fill="url(#paperG)" stroke="#a8946c" stroke-width="3"/>${lines(132,5,'pre')}${lines(246,7,'rights')}${lines(394,12,'grv')}${lines(626,3,'res')}${sig}`);
$('.ov',fig).innerHTML=lbx(vb,[300,62],'In Congress, July 4, 1776','ch')+lbx(vb,[300,98],'The unanimous Declaration of the thirteen united States of America','sm');
const Pt=[
 {x:300,y:166,k:'pre',lab:'1 Preamble',h:'The Preamble',p:'It opens: ‘When in the Course of human events, it becomes necessary for one people to dissolve the political bands which have connected them with another’, they should ‘declare the causes which impel them to the separation’.',w:'The colonists were explaining themselves to the world, and above all to France and Spain, whose help they needed.'},
 {x:300,y:298,k:'rights',lab:'2 Natural rights',h:'The Declaration of Natural Rights',p:'‘All men are created equal’, with ‘unalienable Rights’ to ‘Life, Liberty and the pursuit of Happiness’. Governments get ‘their just powers from the consent of the governed’, and the people may change a government that destroys these rights.',w:'This is John Locke’s social contract. Locke had written of ‘life, liberty and property’; Jefferson put ‘the pursuit of happiness’ in place of property.'},
 {x:300,y:490,k:'grv',lab:'3 Grievances',h:'The List of Grievances',p:'Twenty-seven charges against George III, among them: ‘imposing Taxes on us without our Consent’, ‘cutting off our Trade with all parts of the world’ and ‘quartering large bodies of armed troops among us’.',w:'The list is the story of the last thirteen years, from the Stamp Act to the blockade. It blames the King, not Parliament: the King had broken the contract.'},
 {x:300,y:648,k:'res',lab:'4 Independence',h:'The Resolution of Independence',p:'‘These United Colonies are, and of Right ought to be Free and Independent States … absolved from all Allegiance to the British Crown.’ The signers pledged ‘our Lives, our Fortunes and our sacred Honor’.',w:'From this moment the war was between two states, and other states could ally with the new one.'}];
taps(fig,Pt,vb,p=>{focus(fig,p.k);say(cap,{who:'Part '+p.lab[0]+' of 4',h:p.h,p:p.p,w:p.w})});
say(cap,{yr:'4 July 1776',h:'One sheet, four parts',p:'A committee of five was asked to write the Declaration, and Thomas Jefferson drafted it. The Congress adopted it on 4 July 1776. Tap each part.'});
}

/* ---------- slide 13: Patriots, Loyalists and the neutral ---------- */
{
const fig=$('#ppl13'),cap=$('#cap13'),ft=$('#s13 .figt');fig.classList.add('plan');
const g=(k,inner)=>`<g data-k="${k}">${inner}</g>`;
const vb=scene(fig,800,270,`<rect width="800" height="270" fill="${BG}"/><path d="M0,196H800V270H0Z" fill="#d6ceb9"/><g transform="translate(0,-176)">`+
 g('pat',man(70,372,1.25,{coat:'#6b5a4a',hat:''  ,hair:'#5a4632'})+man(150,378,1.3,{coat:'#2f4f93'})+man(232,372,1.25,{coat:'#5d6b3a',legs:'#c9b58f'}))+
 g('neu',man(338,372,1.2,{coat:'#8f8a80',hat:'',hair:'#6b5340'})+man(408,378,1.25,{coat:'#a39c8e',skirt:true,hat:'',hair:'#7a5a3a',legs:'#b9b0a0'})+man(478,372,1.2,{coat:'#7f7a72'}))+
 g('loy',man(590,378,1.3,{coat:'#7a3b4f',hat:'',hair:'#f1eee6'})+man(672,372,1.25,{coat:'#2f5d4a'})+redcoat(748,378,1.25,{}))+'</g>');
$('.ov',fig).innerHTML=lbx(vb,[150,238],'Patriots<small>or Whigs</small>')+lbx(vb,[408,238],'Neutral')+lbx(vb,[672,238],'Loyalists<small>or Tories</small>');
const N={
 pat:{ft:'The Patriots: against British rule',who:'Patriots, or Whigs',h:'For independence',p:'Lawyers, merchants, town workers, farmers and craftsmen. They ran the committees and the new state governments and filled the Continental Army and the militias. They arrested active Loyalists and confiscated their property.',
  w:'The Patriots were organised in every town, and they controlled the local governments. That counted for more than their numbers.'},
 loy:{ft:'The Loyalists: for the King',who:'Loyalists, Tories, Royalists or King’s Men',h:'For the Crown',p:'The King’s officers and those who gained from his rule, and many older, educated and wealthy people of conservative views. They wrote against the Revolution, served in the British army and raised risings of their own.',
  w:'Britain counted on the Loyalists to win the war for it, and they never proved strong enough. At the peace about 60,000 of them left, many for Canada.'},
 neu:{ft:'The neutral: waiting to see who wins',who:'The neutral',h:'For neither side',p:'The chapter holds that the majority of Americans stayed neutral and were ready to support whichever side won.',
  w:'Each side had to win these people over, or at least not drive them away. British harshness pushed many of them towards the Patriots.'}};
function show(v){focus(fig,v);ft.textContent=N[v].ft;say(cap,N[v])}
opts($('#grp13'),show);show('pat');
}

/* ---------- slide 14: Saratoga, and a war around the world ---------- */
{
const sl=$('#s14'),G=stage(14),M=FA,m=G.m;
const HUD=vA(-73.7,43.0,350,262),FRV=vW(-88,8,58,24),SPV=vW(-104,19,56,6),IND=vW(64,94,27,4);
const BUR=M.P('montreal',[-73.3,45.05],[-73.36,44.5],'ticonderoga',[-73.5,43.35],'saratoga');
const HOWE=M.P('newyork',[-73.95,40.35],[-73.7,39.95]);
const FLE=FW.P('brest',[-15,46],[-40,42],[-62,39.5],[-71.2,41.2]);
const S=[
 {lab:'1777',h:'Saratoga',ft:'October 1777: a British army surrenders at Saratoga',
  p:'General Burgoyne marched south from Canada to cut New England off from the other states. General Howe, who should have come north from New York to meet him, sailed away to take Philadelphia instead. Burgoyne was surrounded in the forests of the upper Hudson and surrendered nearly 6,000 men.',
  w:'For the first time a whole British army had been beaten. It proved to Europe that the Americans could win.'},
 {lab:'1778',h:'France joins the war',ft:'February 1778: the French alliance',
  p:'Benjamin Franklin had been in Paris asking for help. After Saratoga, France signed a treaty of alliance with the United States. It sent money, soldiers and, above all, a fleet.',
  w:'France wanted revenge for its defeat in the Seven Years War. The Royal Navy no longer had the American coast to itself.'},
 {lab:'1779',yr:'1779–1782',h:'Spain, and the Dutch',ft:'1779: Spain attacks Gibraltar, Minorca and Florida',
  p:'Spain went to war with Britain in 1779 as the ally of France. It besieged Gibraltar, took Pensacola in Florida in 1781 and Minorca in 1782. From the end of 1780 Britain was at war with the Dutch as well.',
  w:'Britain now had to guard its own coasts, the Mediterranean and the West Indies. America had become one front among several.'},
 {lab:'1780',yr:'1780–1784',h:'The war reaches India',ft:'1780: war in southern India',
  p:'When France entered the war, the British in India seized the French ports there. One of them, Mahé, stood on a coast ruled by Mysore, whose ruler Haider Ali was an ally of France. In 1780 he invaded the country round British Madras. The Second Anglo-Mysore War lasted until 1784.',
  w:'British soldiers, ships and money were needed in India, the West Indies and Europe at once. The chapter’s point is that the war in America became secondary for Britain.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,HUD,cols(BLUE),rt(BUR,0,'',arrow(m))+rt(HOWE,0,'dash',arrow(m)),
    M.mk('montreal','Montreal','r')+M.mk('ticonderoga','Ticonderoga','l','optl')+M.mk('saratoga','Saratoga','r')+M.mk('newyork','New York','l')+M.off(HUD,[-71.2,40.2],'Howe sails for Philadelphia'));
  else if(i===1)G.map(FW,FRV,'',rt(FLE,0,'alt',arrow(m)),FW.mk('paris','Paris','t')+FW.mk('philadelphia','Philadelphia','t')+FW.off(FRV,[-38,36.5],'money, soldiers and a fleet'));
  else if(i===2)G.map(FW,SPV,'','',FW.mk('gibraltar','Gibraltar','b','war')+FW.mk('minorca','Minorca','t','war')+FW.mk('pensacola','Pensacola','b','war')+FW.lab(SPV,[-84,37],'United States','tag'));
  else G.map(FW,IND,'','',FW.mk('mahe','Mahé','l')+FW.mk('mysore','Mysore','t')+FW.mk('madras','Madras','r')+FW.lab(IND,[78.5,21.5],'India','tag'));
});
}

/* ---------- slide 15: Yorktown ---------- */
{
const sl=$('#s15'),G=stage(15),M=FA,m=G.m;
const CHES=vA(-75.7,38.95,330,248),BAY=vA(-76.12,37.12,64,48),OCE=vW(-90,6,60,22);
const MARCH=M.P('newyork','trenton','philadelphia','headofelk','baltimore',[-77.2,38.65],[-77.4,37.95],'williamsburg','yorktown');
const fr=c=>sail(M,BAY,c,'#2f4f93',700),br=c=>sail(M,BAY,c,RED,700);
const S=[
 {lab:'Aug 1781',yr:'August 1781',h:'A march of 450 miles',ft:'August 1781: Washington and the French march south',
  p:'Lord Cornwallis took his army to Yorktown in Virginia, a port where the navy could supply him. Washington, camped outside New York with a French army, saw his chance. The two armies marched some 450 miles south to trap him.',
  w:'Leadership and local knowledge at work: Washington moved faster than the British expected, through country his army knew and theirs did not.'},
 {lab:'Sep 1781',yr:'5 September 1781',h:'The French fleet shuts the bay',ft:'5 September 1781: the Battle of the Chesapeake',
  p:'A French fleet from the West Indies reached Chesapeake Bay first. When the British fleet arrived, the French fought it off at the mouth of the bay, and it sailed back to New York.',
  w:'Cornwallis had chosen Yorktown because the sea was behind him. Now the sea belonged to the French, and no help or supplies could reach him.'},
 {lab:'Oct 1781',yr:'19 October 1781',h:'Cornwallis surrenders',ft:'19 October 1781: Yorktown, surrounded by land and sea',
  p:'About 17,000 American and French soldiers besieged the town from the land, while the French ships held the river. After three weeks of siege Cornwallis surrendered more than 7,000 men.',
  w:'It was the last great battle of the war. Britain still held New York, but it had lost a second army and the will to send a third.'},
 {lab:'1782',h:'Too far, too dear',ft:'1782: Parliament gives up the war',
  p:'Every soldier, musket and barrel of food for the British army had to cross 3,000 miles of ocean, and the war had spread to Europe, the West Indies and India. In early 1782 the House of Commons voted to stop the war in America, and Lord North’s government fell.',
  w:'The Americans did not have to destroy Britain’s power. They had to keep fighting, on their own ground, until Britain’s taxpayers decided the war was not worth the price.'}];
chain(sl,S,i=>{
  if(i===0)G.map(M,CHES,cols(BLUE),rt(MARCH,0,'alt',arrow(m)),M.mk('newyork','New York','r')+M.mk('philadelphia','Philadelphia','l','optl')+M.mk('yorktown','Yorktown: Cornwallis','r'));
  else if(i===1)G.map(M,BAY,cols(BLUE),fr([-75.93,37.16])+fr([-75.9,37.05])+fr([-75.93,36.95])+br([-75.6,37.08])+br([-75.52,36.97])+rt(M.P([-75.5,37.14],[-75.42,37.3],[-75.4,37.47]),0,'dash',arrow(m)),
    M.mk('yorktown','Yorktown','l')+M.off(BAY,[-76.0,37.42],'French fleet','blu')+M.off(BAY,[-75.5,36.76],'British fleet'));
  else if(i===2)G.map(M,BAY,cols(BLUE),fr([-76.32,37.3])+fr([-76.12,37.2])+fr([-75.95,37.05])+`<path class="siege" d="${route(M.P([-76.62,37.34],[-76.68,37.25],[-76.62,37.15],[-76.5,37.13]))}"/>`,
    M.mk('yorktown','Yorktown','r')+M.lab(BAY,[-76.72,36.98],'Americans and French','tag'));
  else G.map(FW,OCE,'',rt(FW.P('london',[-12,49.5],[-40,46.5],[-66,41.5],'newyork'),0,'dash'),FW.mk('london','London','l')+FW.mk('newyork','New York','t')+FW.off(OCE,[-38,38.5],'3,000 miles of ocean'));
});
}

/* ---------- slide 16: the Peace of Paris ---------- */
{
const fig=$('#m16'),cap=$('#cap16'),M=FA,vb=EAST,ov=$('.ov',fig);
M.build(fig,vb,M.rg('us83',BLUE)+M.rg('br83',PALE)+M.rg('sp83',SPAIN),`<path class="bord" d="${A.L.n83}"/><path class="bord" d="${A.L.s83}"/>`);
const at2=c=>{const [x,y]=M.pt(c);return {x,y}};
const Pt=[
 {...at2([-83.4,37.8]),lab:'United States',h:'The United States',p:'Britain recognised the thirteen colonies as free, sovereign and independent states. Their land ran from the Atlantic to the Mississippi, and from the Great Lakes to Florida.',w:'The new country was about twice the size of the thirteen colonies. The land beyond the mountains, closed to settlers in 1763, was now theirs.'},
 {...at2([-76,48.7]),lab:'British Canada',h:'Canada stays British',p:'The treaty drew the border between the United States and the British Empire in North America. Britain kept Canada, and many Loyalists moved there.',w:'Britain lost one empire in America but kept a foothold. It was now free to turn to India and the East.'},
 {...at2([-91.2,33.6]),lab:'The Mississippi',h:'The western border',p:'The Mississippi became the western edge of the United States. Beyond it lay Louisiana, which Spain had held since 1763.',w:'The Native American nations who lived between the mountains and the river were not asked. Their land had been signed away.'},
 {...at2([-83.4,29.3]),lab:'Spanish Florida',h:'Spain, France and the Dutch',p:'Britain made separate treaties with America’s allies. Spain got back Florida and Minorca, and France gained Tobago and Senegal. Together the treaties are called the Peace of Paris.',w:'France had its revenge for 1763, but at a ruinous cost. Six years later its empty treasury helped to bring on its own revolution.'},
 {...at2([-72.6,40.9]),lab:'New York',h:'The British leave',p:'New York had been the British headquarters since 1776. The last British troops sailed from it on 25 November 1783.',w:'Their departure ended the British occupation. Eight years after Lexington, the war was over.'}];
taps(fig,Pt,vb,p=>say(cap,{who:'The Treaty of Paris, 3 September 1783',h:p.h,p:p.p,w:p.w}));
say(cap,{yr:'1782–1783',h:'Peace',p:'Talks began in Paris in April 1782. Benjamin Franklin, John Adams and John Jay spoke for the United States. The treaty was signed on 3 September 1783. Tap the map to see what it settled.'});
}

/* ---------- slide 17: what independence brought, group by group ---------- */
{
const fig=$('#ppl17'),cap=$('#cap17');fig.classList.add('plan');
const X=[140,400,660],Y=[236,528];
const F=[
 man(X[0],Y[0],1.7,{coat:'#2f4f93',k:'p0'}),
 man(X[1],Y[0],1.7,{coat:'#8a7a5a',hat:'',hair:'#6b5340',legs:'#c9b58f',k:'p1'}),
 man(X[2],Y[0],1.7,{coat:'#7a4a6a',skirt:true,hat:'',hair:'#7a5a3a',legs:'#9a6a8a',k:'p2'}),
 man(X[0],Y[1],1.7,{coat:'#d8cfb8',hat:'',hair:'#2a2018',skin:'#8a5a3a',legs:'#b9a888',k:'p3'}),
 man(X[1],Y[1],1.7,{coat:'#5d6b3a',skin:'#8a5a3a',k:'p4'}),
 man(X[2],Y[1],1.7,{coat:'#a8553a',hat:'',hair:'#1f1a16',skin:'#b97a52',legs:'#c9a36a',k:'p5'})];
const vb=scene(fig,800,600,`<rect width="800" height="600" fill="${BG}"/><path d="M0,236H800V300H0ZM0,528H800V600H0Z" fill="#d6ceb9"/>${F.join('')}`);
const Pt=[
 {lab:'Men with property',st:'won',sw:'gained',h:'White men with property',p:'They gained the most. They could vote and hold office in states that now had written constitutions, regular elections and freedom of religion.',w:'Government by consent was real for them. This was the group that had led the Revolution.'},
 {lab:'Men without property',st:'part',sw:'gained a little',h:'White men without property',p:'Some states let more men vote, and society became more equal and open to talent. But the chapter notes that white men without property stayed poor and without the vote.',w:'The idea that birth should not decide a man’s place had been planted. In the next century it would bring the vote to all white men.'},
 {lab:'Women',st:'no',sw:'left out',h:'Women',p:'Women had boycotted British tea and cloth and kept farms and shops going through the war. Their rights were unchanged: they could not vote or hold office.',w:'‘All men are created equal’ was read to mean men only. Women would quote the same words when they demanded their own rights.'},
 {lab:'Enslaved people',st:'no',sw:'left out',h:'Enslaved people',p:'Both armies had enlisted slaves, and a great many escaped during the war. But slavery went on. Only some northern states began to end it, as Pennsylvania did by a law of 1780.',w:'A nation founded on liberty kept hundreds of thousands in bondage. That contradiction led to the Civil War in the next century.'},
 {lab:'Free black people',st:'part',sw:'a cause begun',h:'Free black people',p:'The talk of equality gave rise to a ‘revolutionary generation’ of slaves and free blacks who demanded the end of slavery, and to the first organised movement for abolition.',w:'The Revolution did not free the slaves, but it gave their cause its strongest argument.'},
 {lab:'Native Americans',st:'lost',sw:'lost',h:'Native Americans',p:'For nations such as the Cherokee, the Iroquois and the Shawnee, American independence meant the end of their own. Settlers now poured west over the mountains.',w:'The Proclamation line of 1763 had held the settlers back. With Britain gone, nothing did, and the tribes were pushed off their land.'}];
Pt.forEach((p,i)=>{p.x=X[i%3];p.y=Y[Math.floor(i/3)]+36});
$('.ov',fig).innerHTML=Pt.map((p,i)=>`<span class="stamp" data-i="${i}" style="${at(vb,[p.x,p.y-222])}">${p.sw}</span>`).join('');
taps(fig,Pt,vb,(p,i)=>{focus(fig,'p'+i);const s=$(`.stamp[data-i="${i}"]`,fig);s.classList.add(p.st);say(cap,{who:'What independence brought',h:p.h,p:p.p,w:p.w})});
say(cap,{who:'After 1783',h:'A revolution for whom?',p:'The Revolution brought popular sovereignty, written constitutions, wider voting and freedom of religion. Tap each group to see how far those gains reached.'});
}

/* ---------- slide 18: the Articles of Confederation and the Constitution ---------- */
{
const fig=$('#gov18'),cap=$('#cap18'),ft=$('#s18 .figt');
const house=(x,y)=>`<g transform="translate(${x},${y})"><path d="M-56,-10L0,-44L56,-10Z" fill="#f3efe4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-50" y="-10" width="100" height="46" fill="#fbf8f0" stroke="${INK}" stroke-width="3"/>${[-34,-12,12,34].map(q=>`<rect x="${q-5}" y="-4" width="10" height="34" fill="#e0d9c8" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
const ghost=(x,y)=>`<rect x="${x-62}" y="${y-52}" width="124" height="96" rx="10" fill="none" stroke="#8a7f6a" stroke-width="3" stroke-dasharray="9 7"/><text x="${x}" y="${y+12}" text-anchor="middle" font-size="44" font-weight="700" fill="#8a7f6a" font-family="Georgia,serif">?</text>`;
const states=(big)=>Array.from({length:13},(_,i)=>{const x=34+i*56.5,h=big?92:50;return `<rect x="${x}" y="${420-h}" width="48" height="${h}" rx="5" fill="${big?'#2f4f93':'#8ea3cf'}" stroke="${INK}" stroke-width="2.5"/>`}).join('');
const ups=Array.from({length:13},(_,i)=>`<path d="M${58+i*56.5},322L${400+(i-6)*8},240" stroke="#8a7f6a" stroke-width="2" stroke-dasharray="5 6"/>`).join('');
const downs=[150,400,650].map(x=>arr(`M${x},240V352`,'#22386b',7)).join('');
const art=paper(800,560)+ghost(150,140)+ghost(650,140)+hall(400,150,.7,'#d8d2c2')+ups+states(true);
const con=paper(800,560)+house(150,150)+hall(400,146,1)+hall(650,150,.8,'#f3efe4')+downs+states(false);
const vb=[0,0,800,560];
const Pt=[
 {x:150,y:54,a:'No president',b:'A President',ah:'No one to carry out the laws',ap:'The Articles set up a Congress and nothing else. There was no executive branch to enforce what the Congress decided.',bh:'A President',bp:'The Constitution created an executive branch, headed by an elected President, to carry out the laws.'},
 {x:650,y:54,a:'No courts',b:'A Supreme Court',ah:'No national courts',ap:'There was no national court system, so quarrels between states, or about the meaning of a law, had no judge.',bh:'A Supreme Court',bp:'The Constitution created a Supreme Court, and let Congress set up lower federal courts beneath it.'},
 {x:150,y:284,a:'Cannot tax',b:'Can tax',ah:'No power to tax',ap:'The Congress could not raise money itself. It had to ask the states, and the states often did not pay. The debts of the war went unpaid.',bh:'The power to tax',bp:'Congress can now lay and collect taxes itself, so the government can pay its debts and its army.'},
 {x:650,y:284,a:'Cannot regulate trade',b:'Regulates trade',ah:'No power over trade',ap:'The Congress could not regulate trade with other countries or between the states. States taxed each other’s goods.',bh:'One market',bp:'Congress regulates trade with foreign nations and among the states, so the country became one market.'},
 {x:400,y:516,a:'Nine of 13 to decide',b:'Majority votes',ah:'Thirteen equal votes',ap:'Each state had one vote, whatever its size. Important decisions needed nine states, and any change to the Articles needed all thirteen.',bh:'A Congress that can decide',bp:'Laws pass by a majority in two houses: the House of Representatives, by population, and the Senate, with two members for each state.'}];
const ov=$('.ov',fig);
ov.innerHTML=Pt.map((p,i)=>['a','b'].map(m=>`<button class="hs pill ${m==='a'?'bad':'good'}" data-i="${i}" data-m="${m}" aria-pressed="false" aria-label="${p[m]}: ${p[m+'h']}" style="${at(vb,[p.x,p.y])}"><span>${p[m]}</span></button>`).join('')).join('')+
 lbx(vb,[400,222],'Congress','sm')+`<span class="lbx sm" data-m="b" style="${at(vb,[150,222])}">President</span><span class="lbx sm" data-m="b" style="${at(vb,[650,222])}">Supreme Court</span>`+lbx(vb,[400,452],'the thirteen states','sm');
const N={
 art:{ft:'1781: thirteen strong states and a weak Congress',who:'The Articles of Confederation, in force 1781',h:'A league of thirteen states',p:'The states had just fought a strong central government, so they gave their own very little power. In 1786, when indebted farmers rose in Massachusetts, the Congress had neither money nor soldiers to send. Tap the five gaps.'},
 con:{ft:'1787: a federal government above the states',who:'The Constitution, written 1787',h:'A federal government',p:'Fifty-five delegates met in Philadelphia in May 1787, with George Washington in the chair. They set out to mend the Articles and ended by replacing them. Tap to see how each gap was filled.',wl:'In short:',w:'Power is shared between a national government that can act and states that keep their own governments.'}};
let mode='art';
function show(v){
  mode=v;scene(fig,800,560,v==='art'?art:con);
  $$('[data-m]',ov).forEach(b=>{b.hidden=b.dataset.m!==(v==='art'?'a':'b');b.setAttribute('aria-pressed','false')});
  ft.textContent=N[v].ft;say(cap,N[v]);
}
ov.addEventListener('click',e=>{
  const b=e.target.closest('.hs');if(!b)return;
  $$('.hs',ov).forEach(x=>x.setAttribute('aria-pressed',x===b));b.classList.add('seen');
  const p=Pt[+b.dataset.i],m=b.dataset.m;
  say(cap,{who:m==='a'?'The gap in 1781':'The answer in 1787',h:p[m+'h'],p:p[m+'p']});
});
opts($('#gov18o'),show);show('art');
}

/* ---------- slide 19: the states ratify ---------- */
{
const sl=$('#s19'),G=stage(19),M=FA;
const ORDER=[['de','pa','nj','ga','ct'],['ma'],['md','sc','nh'],['va','ny'],['nc','ri']];
const S=[
 {lab:'1787',yr:'December 1787 to January 1788',h:'Five states say yes',ft:'By January 1788: five of the nine states needed',
  p:'The Constitution would come into force when nine of the thirteen states had approved it. Delaware was first, in December 1787, followed within five weeks by Pennsylvania, New Jersey, Georgia and Connecticut.',
  w:'The quick start hid a real quarrel. Federalists wanted the new government; Anti-federalists feared that it would crush the states and the citizen.'},
 {lab:'Feb 1788',yr:'February 1788',h:'The Massachusetts Compromise',ft:'February 1788: Massachusetts, with conditions',
  p:'Massachusetts was divided. It agreed to ratify the Constitution, but recommended amendments to protect the rights of individuals.',
  w:'The compromise broke the deadlock. Other doubtful states could now say yes on the same terms, trusting that a bill of rights would follow.'},
 {lab:'Jun 1788',yr:'April to June 1788',h:'The ninth state',ft:'June 1788: nine states, and the Constitution is adopted',
  p:'Maryland and South Carolina ratified in the spring. On 21 June 1788 New Hampshire became the ninth state, and the Constitution was adopted.',
  w:'The minimum had been reached. But two of the largest states, Virginia and New York, were still outside, and the union could hardly work without them.'},
 {lab:'1789',yr:'1788–1789',h:'The new government begins',ft:'1789: eleven states, and the first President',
  p:'Virginia and New York ratified in the summer of 1788. The Constitution took effect on 4 March 1789, and George Washington was sworn in as the first President on 30 April, in New York.',
  w:'The United States now had a government that could tax, make laws and enforce them, under a President chosen by election.'},
 {lab:'1791',yr:'1789–1791',h:'The Bill of Rights',ft:'By 1790: all thirteen states, and soon a Bill of Rights',
  p:'In September 1789 the First Congress passed the amendments that James Madison had proposed. North Carolina and Rhode Island, the last two states, then joined. By December 1791 ten amendments had been ratified: the Bill of Rights.',
  w:'The promise made to the Anti-federalists was kept. Freedom of speech, assembly and religion were now written into the Constitution, beyond the reach of the government.'}];
chain(sl,S,i=>{
  const done=ORDER.slice(0,i).flat(),nw=ORDER[i];
  G.map(M,COL,cols(k=>nw.includes(k)?GOLD:done.includes(k)?BLUE:k==='vt'?null:GREY),leads(nw),names(COL,nw)+(i===3?M.mk('newyork','','r'):''));
});
}

/* ---------- slide 20: the Enlightenment in the Constitution ---------- */
{
const fig=$('#en20'),cap=$('#cap20');fig.classList.add('plan');
const Y=[86,226,366,506];
const bust=(y,wig,coat,k)=>`<g data-k="${k}"><circle cx="120" cy="${y}" r="52" fill="#f6f1e4" stroke="#22386b" stroke-width="5"/><path d="M82,${y+38}Q120,${y+2} 158,${y+38}A52,52 0 0 1 82,${y+38}Z" fill="${coat}"/><circle cx="120" cy="${y-12}" r="25" fill="${wig}"/><circle cx="120" cy="${y-8}" r="17" fill="${SK}" stroke="${INK}" stroke-width="2"/></g>`;
const link=(i,k)=>`<path data-k="${k}" d="M176,${Y[i]}C300,${Y[i]} 300,${Y[i]} 432,${Y[i]}" fill="none" stroke="#22386b" stroke-width="5" marker-end="url(#ahd)"/>`;
const slot=(i,k)=>`<g data-k="${k}"><rect x="446" y="${Y[i]-52}" width="320" height="104" rx="10" fill="#fbf6e8" stroke="#a8946c" stroke-width="2.5"/></g>`;
const K=['locke','mont','rous','volt'];
const vb=scene(fig,800,600,paper(800,600)+`<rect x="430" y="14" width="352" height="572" rx="6" fill="url(#paperG)" stroke="#a8946c" stroke-width="3"/>`+
 bust(Y[0],'#e9e4d8','#6b4a2e','locke')+bust(Y[1],'#d8d2c2','#7a3b4f','mont')+bust(Y[2],'#8a6f52','#5d6b3a','rous')+bust(Y[3],'#f1eee6','#2f4f93','volt')+K.map((k,i)=>link(i,k)+slot(i,k)).join(''));
const C=['Government by consent<small>‘We the People’</small>','Separation of powers<small>three branches that check each other</small>','Elected rulers<small>the President and the Congress</small>','Freedom of speech and religion<small>the Bill of Rights</small>'];
$('.ov',fig).innerHTML=C.map((t,i)=>lbx(vb,[606,Y[i]],t,'wr')).join('');
const Pt=[
 {lab:'Locke',h:'John Locke (1632–1704)',p:'The English philosopher argued that government gets its power from the consent of the governed, and exists to protect life, liberty and property.',w:'The Constitution begins ‘We the People of the United States’. Its powers are listed and limited, and the people choose those who govern.'},
 {lab:'Montesquieu',h:'Montesquieu (1689–1755)',p:'In The Spirit of the Laws (1748) the French thinker held that liberty is safe only when the power to make laws, to carry them out and to judge is in different hands.',w:'Hence the Congress, the President and the Supreme Court, the division of power between the federal government and the states, and the checks and balances.'},
 {lab:'Rousseau',h:'Jean-Jacques Rousseau (1712–1778)',p:'In The Social Contract (1762) Rousseau taught that the people are sovereign and that law should express their will.',w:'The chapter sees his idea in the election of the President and of the Congress: those who rule are chosen by the people.'},
 {lab:'Voltaire',h:'Voltaire (1694–1778)',p:'The French writer spent his life arguing for freedom of speech and for religious toleration.',w:'Both are guaranteed by the First Amendment, at the head of the Bill of Rights.'}];
Pt.forEach((p,i)=>{p.x=120;p.y=Y[i]+62});
taps(fig,Pt,vb,(p,i)=>{focus(fig,K[i]);say(cap,{who:'From the Enlightenment to the Constitution',h:p.h,p:p.p,w:p.w,wl:'In the Constitution:'})});
say(cap,{yr:'1787',h:'Ideas put to work',p:'The men who wrote the Constitution had read the thinkers of the Enlightenment. Tap each thinker to follow his idea into the document.'});
}

/* ---------- slide 21: checks and balances ---------- */
{
const fig=$('#tri21'),cap=$('#cap21');
const NODE={c:[400,150],p:[150,640],s:[650,640]},NM={c:'Congress',p:'the President',s:'the Supreme Court'};
const house=(x,y)=>`<g transform="translate(${x},${y})"><path d="M-66,-12L0,-52L66,-12Z" fill="#f3efe4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-58" y="-12" width="116" height="54" fill="#fbf8f0" stroke="${INK}" stroke-width="3"/>${[-40,-14,14,40].map(q=>`<rect x="${q-6}" y="-5" width="12" height="40" fill="#e0d9c8" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
const dome=`<path d="M372,62A28,30 0 0 1 428,62Z" fill="#e7dfcc" stroke="${INK}" stroke-width="3"/><path d="M400,32V14" stroke="${INK}" stroke-width="3"/>`;
const vb=scene(fig,800,770,paper(800,770)+`<path d="M400,150L150,640H650Z" fill="none" stroke="#b9ae98" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/><path id="chk21" d="" fill="none" stroke="#b3312c" stroke-width="8" stroke-linecap="round" marker-end="url(#ahr)"/>`+
 `<circle cx="400" cy="118" r="92" fill="${BG}"/><circle cx="150" cy="640" r="88" fill="${BG}"/><circle cx="650" cy="640" r="88" fill="${BG}"/>`+dome+hall(400,116,1.05)+house(150,640)+hall(650,644,.9,'#f3efe4'));
$('.ov',fig).innerHTML=lbx(vb,[400,196],'Congress<small>makes the laws</small>')+lbx(vb,[150,726],'President<small>carries out the laws</small>')+lbx(vb,[650,726],'Supreme Court<small>judges the laws</small>');
const Pt=[
 {x:240,y:292,lab:'Veto',f:'p',t:'c',h:'The President can veto a law',p:'A bill passed by Congress does not become law until the President approves it. He can refuse, and send it back.'},
 {x:240,y:366,lab:'Override',f:'c',t:'p',h:'Congress can override the veto',p:'If two-thirds of both houses vote for the bill again, it becomes law without the President’s approval.'},
 {x:240,y:440,lab:'Impeach',f:'c',t:'p',h:'Congress can remove the President',p:'Congress can remove a President by impeachment. The President, for his part, cannot dissolve Congress.'},
 {x:240,y:514,lab:'Senate approves',f:'c',t:'p',h:'The Senate must agree',p:'The President’s most important appointments, and all his treaties, must be approved by the Senate. A treaty needs two-thirds of the votes.'},
 {x:400,y:640,lab:'Appoints judges',f:'p',t:'s',h:'The President appoints the judges',p:'The President nominates the justices of the Supreme Court, and the Senate must confirm them. Once appointed, they serve for life.'},
 {x:566,y:366,lab:'Strikes down laws',f:'s',t:'c',h:'The Court can strike down a law',p:'The Supreme Court decides cases under federal law, and it can declare a law passed by Congress unconstitutional.'},
 {x:566,y:440,lab:'Impeach judges',f:'c',t:'s',h:'Congress can remove a judge',p:'Judges hold office for life, but Congress can remove one by impeachment.'}];
taps(fig,Pt,vb,p=>{
  const [x0,y0]=NODE[p.f],[x1,y1]=NODE[p.t],dx=x1-x0,dy=y1-y0,r=Math.hypot(dx,dy);
  $('#chk21').setAttribute('d',`M${f1(x0+dx/r*96)},${f1(y0+dy/r*96)}L${f1(x1-dx/r*104)},${f1(y1-dy/r*104)}`);
  say(cap,{who:`${NM[p.f][0].toUpperCase()+NM[p.f].slice(1)} checks ${NM[p.t]}`,h:p.h,p:p.p});
});
say(cap,{yr:'1787',h:'No branch can rule alone',p:'The three branches work separately. The President and his cabinet do not sit in Congress, and the judges answer to neither. But each branch holds a check on the others. Tap one.',wl:'Why it was built this way:',w:'The colonists had lived under governors who answered to no assembly. Following Montesquieu, they made sure that every power would be watched by another.'});
}

/* ---------- slide 22: the legacy ---------- */
{
const sl=$('#s22'),G=stage(22),M=FW,m=G.m;
const V1=vW(-90,14,58,22),V2=vW(-100,-52,42,6),V3=vW(-124,-26,38,-46);
const S=[
 {lab:'1776',h:'A new kind of state',ft:'1776: colonies that threw off a king',
  p:'Thirteen colonies overthrew both colonial rule and monarchy, founded a republic on the rights of man and the consent of the governed, and wrote those principles into a constitution.',
  w:'Nothing like it had been done before. It showed that a people could choose its own government, and it gave later revolutions a model and a vocabulary.'},
 {lab:'1789',h:'France',ft:'1789: the idea crosses to France',
  p:'French officers such as Lafayette had fought in America, and the cost of the war had emptied the French treasury. In August 1789 the French revolutionaries issued the Declaration of the Rights of Man and of the Citizen. Lafayette drafted it, with advice from Thomas Jefferson, then the American minister in Paris.',
  w:'The American example helped to turn a French financial crisis into a revolution about rights. From France the ideas spread across Europe.'},
 {lab:'1791',yr:'1791–1804',h:'Haiti',ft:'1791 to 1804: the enslaved of Saint Domingue free themselves',
  p:'In the French colony of Saint Domingue, the enslaved rose in 1791. Led for most of the struggle by Toussaint Louverture, they defeated every army sent against them, and in 1804 declared the independent state of Haiti.',
  w:'Haiti was the second independent nation in the Americas, and the first founded by former slaves. It applied ‘all men are created equal’ to people the United States had left out.'},
 {lab:'1810',yr:'1810–1825',h:'Latin America',ft:'1810 to 1825: Spain’s American colonies become republics',
  p:'From 1810 the Spanish colonies rose under leaders such as Simón Bolívar and José de San Martín. By 1825 Spain had lost every colony on the American mainland.',
  w:'Several of the new states took the United States as their model, with a written constitution, a president and a congress. The American Revolution had become the first of many.'}];
chain(sl,S,i=>{
  if(i===0)G.map(FA,COL,cols(k=>k==='vt'?null:BLUE),'',FA.mk('philadelphia','Philadelphia','l')+FA.lab(COL,[-71.6,36.6],'United States','tag'));
  else if(i===1)G.map(M,V1,'',rt(M.P('philadelphia',[-55,42],[-28,47],[-8,49],'paris'),0,'alt',arrow(m)),M.mk('philadelphia','Philadelphia','t')+M.mk('paris','Paris','t'));
  else if(i===2)G.map(M,V2,'',rt(M.P('philadelphia',[-73.5,32],[-72.5,24],'haiti'),0,'alt',arrow(m)),M.mk('philadelphia','United States','l')+M.mk('haiti','Haiti','r'));
  else G.map(M,V3,'','',M.mk('mexico','Mexico 1821','r')+M.mk('caracas','Venezuela 1811','r')+M.mk('lima','Peru 1821','l')+M.mk('santiago','Chile 1818','l')+M.mk('buenosaires','Argentina 1816','r'));
});
}

Story.start({slug:'the-american-revolution',
 names:['Introduction','Thirteen colonies','Trade laws','Long-term causes','French and Indian War','Grenville’s Acts','Townshend and Boston','Boston Tea Party','Intolerable Acts','War begins','Common Sense','Declaration','A civil war','Saratoga and the world','Yorktown','Peace of Paris','Results','Articles of Confederation','Ratification','Features of the Constitution','Checks and balances','Legacy','Quick recall'],
 recall:[
  ['On which two principles was the United States founded?','That all men are created equal, and that governments get their powers from the consent of the governed.'],
  ['What was Salutary Neglect?','Britain’s deliberate laxity in enforcing its trade laws in the colonies, in the hope that colonies left alone would flourish and so enrich Britain.'],
  ['What did the Navigation Acts require?','That colonial trade be carried in English ships, and that the main colonial crops go to England alone.'],
  ['Name the five long-term causes of the Revolution.','The idea of liberty, and political, ideological, religious and economic causes.'],
  ['How did the French and Indian War lead to the Revolution?','It removed the French threat, gave colonists such as Washington military experience, left Britain in debt and looking for revenue, and left France wanting revenge.'],
  ['What did the Proclamation of 1763 do?','It forbade the colonists to settle west of the Appalachians.'],
  ['Which Acts are together called the Grenville Acts?','The Sugar Act (1764), the Currency Act (1764) and the Stamp Act (1765).'],
  ['Why did the colonists oppose the Stamp Act?','It was the first direct tax laid on them by Parliament, where they had no representatives: ‘no taxation without representation’.'],
  ['What did the Townshend Acts of 1767 tax?','Tea, paper, paint and glass imported into the colonies.'],
  ['What happened in Boston in March 1770?','The Boston Massacre: British soldiers fired on a crowd and killed five colonists.'],
  ['What did the Tea Act of 1773 do?','It gave the East India Company a monopoly on the import and sale of tea in the colonies; no new tax was imposed.'],
  ['Name the four Intolerable Acts of 1774.','The Boston Port Act, the Massachusetts Government Act, the Administration of Justice Act and the Quartering Act.'],
  ['What did the First Continental Congress decide in 1774?','It issued a Declaration of Rights and Grievances, formed the Continental Association to boycott British goods, and agreed to meet again in 1775.'],
  ['Where and when did the war begin?','At Lexington and Concord, in Massachusetts, on 19 April 1775.'],
  ['What was the Olive Branch Petition?','The Second Continental Congress’s appeal to the King in July 1775, declaring loyalty and asking for the unjust laws to be repealed. The King refused it.'],
  ['What did Thomas Paine argue in Common Sense (1776)?','That a small island should not rule a continent, that George III was a tyrant, and that the colonies should be independent.'],
  ['What are the four parts of the Declaration of Independence?','The Preamble, the Declaration of Natural Rights, the List of Grievances and the Resolution of Independence.'],
  ['Who were the Tories and the Whigs?','Tories, or Loyalists, stayed loyal to the King; Whigs, or Patriots, opposed British rule.'],
  ['Why did Saratoga (1777) matter?','A British army under Burgoyne surrendered, and France then allied with the United States (1778).'],
  ['Who surrendered at Yorktown in 1781, and to whom?','Lord Cornwallis, to Washington.'],
  ['What did the Treaty of Paris (1783) do?','Britain recognised the independence and sovereignty of the United States, and the borders with British North America were drawn.'],
  ['Why did the Articles of Confederation fail?','The central government had no executive, no national courts, no power to tax or to regulate commerce.'],
  ['What is the Bill of Rights?','The first ten amendments to the Constitution, introduced by James Madison, guaranteeing rights such as freedom of speech, assembly and religion.'],
  ['Name the six major features of the US Constitution.','A federal republic, a written constitution, an elected President, separation of powers with checks and balances, dual citizenship, and a rigid constitution.'],
  ['Which Enlightenment thinker stands behind the separation of powers?','Montesquieu.'],
  ['Which nation was the second in the Americas to win independence?','Haiti, in 1804.']]});
}
