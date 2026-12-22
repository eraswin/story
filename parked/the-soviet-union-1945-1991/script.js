/* The Soviet Union from 1945 to 1991: the pictures cut from The Russian Revolution and the Soviet Union
   in December 2026, kept for the Cold War story. They use the kit at the top of
   stories/the-russian-revolution/script.js (chain, stage, the map frames and the drawn people and things)
   and its map-data.js (the Cold War states of D.e, the Soviet republics of D.r). See README.md. */

/* ---------- the old slide 1: a timeline of 1917 to 1991, with the eras of Khrushchev, Brezhnev and Gorbachev ---------- */
/* ---------- slide 1: 1917 to 1991 ---------- */
{
const sl=$('#s1'),G=stage(1);
const ERAS=[[1917,1924,'Lenin',lenin],[1924,1953,'Stalin',stalin],[1953,1964,'Khrushchev',khrush],[1964,1982,'Brezhnev',brezh],[1982,1985,'',suit],[1985,1991,'Gorbachev',gorby]];
const steps=[
 {lab:'1917',ft:'1917: two revolutions',h:'The Tsar falls, then the liberals',p:'In March 1917 the Tsar was overthrown and a liberal Provisional Government took over. In November the Bolsheviks, led by Lenin, overthrew it in turn.',w:'The first communist state in the world was born.',e:0},
 {lab:'1922',ft:'1922: the Soviet Union',h:'A union of republics',p:'After three years of civil war, the Bolsheviks founded the Union of Soviet Socialist Republics in December 1922. One party, the Communist Party, ruled it.',w:'A new kind of state, ruled in the name of the workers.',e:0},
 {lab:'1924',ft:'1924 to 1953: Stalin',h:'Stalin’s dictatorship',p:'After Lenin’s death in 1924, Stalin won the struggle to succeed him. He industrialised the country by force, collectivised farming and purged millions. Under him the Soviet Union helped defeat Nazi Germany.',w:'The Soviet Union became a superpower, at a terrible cost.',e:1},
 {lab:'1953',ft:'1953 to 1964: Khrushchev',h:'The Thaw',p:'Khrushchev denounced Stalin’s crimes, relaxed the terror and spoke of peaceful coexistence with the West, but crushed the Hungarian rising of 1956.',w:'De-Stalinisation, within limits.',e:2},
 {lab:'1964',ft:'1964 to 1982: Brezhnev',h:'Stagnation',p:'Brezhnev’s long rule brought stability, détente with the West and a vast arms build-up, but the economy slowed to a standstill. In 1979 he sent the army into Afghanistan.',w:'The system stopped growing.',e:3},
 {lab:'1985',ft:'1985 to 1991: Gorbachev',h:'Reform',p:'Gorbachev tried to save the system by reforming it: perestroika and glasnost. In 1989 communism fell across Eastern Europe.',w:'Reform released forces no one could control.',e:5},
 {lab:'1991',ft:'December 1991: the end',h:'Fifteen states',p:'In December 1991 the Soviet Union broke up into fifteen independent states, and Gorbachev resigned.',w:'The Cold War was over.',e:5}];
chain(sl,steps,i=>{
 const x0=60,x1=660,y=110,X=t=>yx(t,1917,1991,x0,x1);
 let s=sheetD(),L=[];
 ERAS.forEach(([a,b,t],j)=>{s+=`<rect x="${X(a)}" y="${y-26}" width="${X(b)-X(a)}" height="52" fill="${j===steps[i].e?'#c4451c':'#e9dccb'}" stroke="${INK}" stroke-width="2"/>`;});
 s+=`<path d="M${x0},${y+40}H${x1}" stroke="${INK}" stroke-width="3"/>`;
 [1920,1930,1940,1950,1960,1970,1980,1990].forEach(t=>{s+=`<path d="M${X(t)},${y+32}V${y+48}" stroke="${INK}" stroke-width="2.5"/>`;L.push([X(t),y+66,''+t,'sm'])});
 const c=steps[i];const xx=X(+c.lab);s+=`<path d="M${xx},${y+30}V${y+90}" stroke="#9b2c12" stroke-width="4"/>`;
 if(i===0){s+=redflag(280,240,1.3)+lenin(470,400,1.6);L.push([470,420,'Lenin','sm'])}
 else if(i===1){s+=redflag(240,240,1.1)+star(470,320,60,RDF)}
 else if(i===6){s+=redflag(360,250,1.2)+cross(420,300,60,12)}
 else{const [a,b,t,f]=ERAS[c.e];s+=f(360,400,1.8);L.push([360,420,t+', '+a+' to '+b,'sm'])}
 L.push([X(+c.lab),y-46,c.lab,'yr red']);
 G.dia(DW,DH,s,labs(L));
});
}


/* ---------- the old slide 31: its steps for 1939-40 and 1941-45 are told in The Second World War;
   the step for 1945-48 (the Soviet satellites) and its map (COLD) belong to the Cold War ---------- */
/* ---------- slide 31: from the League to the Soviet bloc ---------- */
{
const sl=$('#s31'),G=stage(31);
const vEu=vE(19,51,1500,1150),vEE=vE(24,53,1050,850);
const steps=[
 {lab:'1934',ft:'September 1934: joining the League',h:'Collective security',p:'As Hitler’s Germany grew stronger, Stalin turned to cooperation with the Western powers. In September 1934 the Soviet Union joined the League of Nations.',w:'The communist state joined the ‘League of victors’ it had once despised.'},
 {lab:'1935',ft:'May 1935: a pact with France',h:'An ally in the West',p:'In May 1935 the Soviet Union signed a pact of mutual assistance with France.',w:'Germany now faced the old nightmare of enemies on two fronts.'},
 {lab:'1936',ft:'1936: the Spanish Civil War',h:'Help for the Republic',p:'When civil war broke out in Spain in 1936, Stalin sent arms and advisers to the socialist-led Republic, against the Nationalists, who were backed by Hitler and Mussolini.',w:'The Republic lost in 1939.'},
 {lab:'Aug 1939',ft:'August 1939: the Nazi-Soviet Pact',h:'A deal with Hitler',p:'Stalin came to believe the West wanted Hitler to turn east and destroy the Soviet Union. In August 1939 he signed a pact with Hitler: neither would attack the other, and a secret protocol divided Eastern Europe into spheres of influence.',w:'A week later Hitler invaded Poland.'},
 {lab:'1939–40',ft:'1939 to 1940: Poland divided, the Baltic annexed',h:'The spoils',p:'In September 1939 Germany and the Soviet Union divided Poland between them. In 1940 Stalin annexed Estonia, Latvia, Lithuania and Bessarabia.',w:'The Soviet Union pushed its border west.'},
 {lab:'1941–45',ft:'1941 to 1945: the war',h:'Fascism defeated',p:'In June 1941 Hitler invaded the Soviet Union. More than twenty million Soviet people died, but in 1945 the Red Army took Berlin.',w:'Victory earned the Soviet Union great goodwill around the world.'},
 {lab:'1945–48',ft:'1945 to 1948: the Soviet satellites',h:'The Soviet bloc',p:'After the war, communist governments loyal to Moscow were set up in East Germany, Poland, Hungary, Czechoslovakia, Bulgaria and Romania, each with one party, central planning and state ownership. From 1955 they were bound to Moscow in the Warsaw Pact. Communist Yugoslavia broke with Moscow in 1948, and Albania in 1961.',w:'The way they were imposed cost the Soviet Union its goodwill: the Cold War began.'}];
chain(sl,steps,i=>{
 if(i===0||i===1){G.map(vEu,EU({su:RUSF,fr2:i?GREENF:PALE}),B23+(i?go(G.m,['moscow','paris']):go(G.m,['moscow','geneva'])),M.mk('moscow','Moscow','r','cap')+(i?M.mk('paris','Paris','l'):M.mk('geneva','Geneva','l','big'))+M.lab(vEu,[40,60.5],'Soviet Union','tag'));return}
 if(i===2){G.map(vEu,EU({su:RUSF,es:'#e6c0c0'}),B23+go(G.m,['moscow',[22,45],[5,40],'madrid']),M.mk('moscow','Moscow','r','cap')+M.mk('madrid','Madrid','r','big')+M.lab(vEu,[-4,42.5],'Spain','tag'));return}
 if(i===3){G.map(vEE,EU({su:RUSF,fi:RUS2,ee:RUS2,lv:RUS2,pl39s:RUS2,bess:RUS2,pl39g:'#c9ccd4',lt2:'#c9ccd4',de2:GERF,de39:GERF}),B23,M.mk('moscow','Moscow','r','cap')+M.mk('berlin','Berlin','r','cap')+M.lab(vEE,[37,60],'Soviet sphere','tag')+M.lab(vEE,[10.5,49.6],'German sphere','tag'));return}
 if(i===4){G.map(vEE,EU({su:RUSF,ee:RUSF,lv:RUSF,lt2:RUSF,pl39s:RUSF,bess:RUSF,pl39g:GERF,de2:GERF,de39:GERF}),B23,M.mk('moscow','Moscow','r','cap')+M.mk('warsaw','Warsaw','l')+M.lab(vEE,[37,60],'Soviet Union','tag')+M.lab(vEE,[12,51],'Germany','tag'));return}
 if(i===5){G.map(vEE,EU({su:RUSF,de2:GERF,de39:GERF}),B23+go(G.m,[[18,53],[30,54.5],[36,55.5]])+go(G.m,[[30,50],[38,49],[44,48.7]])+go(G.m,[[37.5,54.5],[26,53.5],[14.2,52.5]],'',true,'a'),M.mk('moscow','Moscow','r','cap')+M.mk('stalingrad','Stalingrad','l')+M.mk('berlin','Berlin','l','cap big'));return}
 G.map(vEu,COLD(),BCW,M.mk('moscow','Moscow','r','cap')+M.lab(vEu,[40,60.5],'Soviet Union','tag')+M.lab(vEu,[19.5,50.8],'satellites','tag')+M.lab(vEu,[19.2,43.6],'Yugoslavia','tag sm')+M.lab(vEu,[3,47],'the West','tag'));
});
}

/* ---------- slide 32: Khrushchev ---------- */
{
const sl=$('#s32'),G=stage(32);
const vG=vW(-125,150,70,-5);
const steps=[
 {lab:'Mar 1953',ft:'March 1953: Stalin dies',h:'Collective leadership',p:'Stalin died in March 1953 without naming a successor. The Presidium, as the Politburo was then called, ruled as a collective leadership.',w:'For a time no one man ruled.'},
 {lab:'Sept 1953',ft:'September 1953: Khrushchev leads the party',h:'First Secretary',p:'Nikita Khrushchev became First Secretary of the party, and gradually emerged as the leader of the Soviet Union.',w:'He led until 1964.'},
 {lab:'1955',ft:'1955: the Geneva Summit',h:'Peaceful coexistence',p:'Khrushchev believed the two superpowers and their systems could live side by side without war. In 1955 he went to the summit in Geneva with the leaders of the United States, Britain and France.',w:'The Cold War thawed a little.'},
 {lab:'Feb 1956',ft:'February 1956: the Secret Speech',h:'Stalin denounced',p:'At a closed session of the Twentieth Party Congress, Khrushchev condemned Stalin’s cult of personality, his purges and his conduct of the war, and spoke of ‘different roads to socialism’.',w:'A milestone: the Thaw at home, and hopes of more freedom in the satellites.'},
 {lab:'1959',ft:'1959: Camp David',h:'A visit to America',p:'In 1959 Khrushchev travelled to the United States and met President Eisenhower at Camp David.',w:'The first visit of a Soviet leader to the United States.'},
 {lab:'1960',ft:'From 1956 to 1960: the split with China',h:'The Sino-Soviet split',p:'Mao Zedong, who still believed war with the capitalist world was inevitable, called Khrushchev a revisionist who had strayed from the path of Lenin and Stalin. By 1960 the two communist giants had split.',w:'The communist world was divided.'}];
chain(sl,steps,i=>{
 const SU=k=>['Russia','Ukraine','Belarus','Moldova','Lithuania','Latvia','Estonia','Georgia','Armenia','Azerbaijan','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan'].includes(k)?RUSF:'';
 if(i===2||i===4){G.world(vG,k=>SU(k)||(k==='United States of America'?WESTF:''),WM.go(G.m,i===2?['moscow','geneva']:['moscow',[-30,58],'campdavid']),WM.mk('moscow','Moscow','r','cap')+(i===2?WM.mk('geneva','Geneva','l','big'):WM.mk('campdavid','Camp David','b','big')));return}
 if(i===5){G.world(vG,k=>SU(k)||(k==='China'?'#e8b0a0':''),'',WM.mk('moscow','Moscow','r','cap')+WM.mk('beijing','Beijing','b','cap'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=stalin(130,390,1.4)+cross(130,250,50,9);[300,390,480,570].forEach((x,j)=>s+=suit(x,390,1.3,{coat:['#3a3a40','#4a4a50','#2a2a2e','#3a3a40'][j]}));L=[[130,80,'Stalin dies','yr'],[435,80,'the Presidium','yr']]}
 if(i===1){s+=khrush(360,390,2.1);L=[[360,80,'Khrushchev','yr'],[360,420,'First Secretary','sm']]}
 if(i===3){s+=khrush(170,390,1.7,{arms:'fwd'})+desk(170,330,160);for(let j=0;j<8;j++)s+=suit(380+(j%4)*70,j<4?300:390,.9);s+=stalin(560,190,.8)+cross(560,140,40,8);L=[[170,80,'the Secret Speech','yr'],[480,80,'delegates, February 1956','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slides 33 to 40: 1956 to 1988 ---------- */

/* ---------- slide 33: Poland and Hungary, 1956 ---------- */
{
const sl=$('#s33'),G=stage(33);
const vP=vE(20,50.5,760,600),vH=vE(20.5,47.6,520,400);
const steps=[
 {lab:'June 1956',ft:'June 1956: Poznań',h:'‘Bread and freedom’',p:'In June 1956 the industrial workers of Poznań, in Poland, went on general strike for ‘bread and freedom’. Polish troops put the rising down.',w:'Khrushchev’s talk of different roads to socialism was being tested.'},
 {lab:'Oct 1956',ft:'October 1956: Gomułka, and Soviet tanks',h:'A compromise',p:'In October the Polish communists chose a reformer, Władysław Gomułka, as their leader. Soviet tanks moved towards Warsaw, but Khrushchev accepted Gomułka when he promised that Poland would stay communist and in the Warsaw Pact.',w:'Poland won a little freedom by staying loyal.'},
 {lab:'Rákosi',ft:'Hungary under Rákosi',h:'‘Stalin’s best Hungarian disciple’',p:'Hungary had been ruled by Mátyás Rákosi, who called himself Stalin’s best Hungarian disciple. Thousands were purged, tortured and imprisoned in camps like the Gulag.',w:'Hatred of the regime ran deep.'},
 {lab:'23 Oct',ft:'23 October 1956: Budapest rises',h:'Stalin’s statue falls',p:'Encouraged by the Secret Speech and by Poland, students and workers took to the streets of Budapest and toppled a huge statue of Stalin. Khrushchev accepted a reformer, Imre Nagy, as Hungary’s leader.',w:'But the protests went on.'},
 {lab:'1 Nov',ft:'1 November 1956: neutrality',h:'Out of the Warsaw Pact',p:'On 1 November Nagy declared Hungary neutral and announced that it was leaving the Warsaw Pact.',w:'This Moscow would not allow.'},
 {lab:'4 Nov',ft:'4 November 1956: the Soviet invasion',h:'The rising crushed',p:'On 4 November Soviet tanks invaded Hungary and crushed the rising. About 2,500 Hungarians were killed and some 200,000 fled to Austria. Nagy was later executed, and the hard-liner János Kádár ruled Hungary.',w:'The limit of de-Stalinisation: no satellite could leave the bloc.'}];
chain(sl,steps,i=>{
 if(i<2){G.map(vP,COLD({pol:FOCUS}),BCW+(i===1?go(G.m,[[26,53.6],[22,52.4]])+go(G.m,[[16.2,51.2],[19.8,52.0]]):''),M.mk('poznan','Poznań','l',i?'':'agg big')+M.mk('warsaw','Warsaw','r',i?'agg big':'cap')+M.lab(vP,[19,51.4],'Poland','tag')+(i?M.lab(vP,[27.4,54.6],'Soviet tanks','tag sm'):''));return}
 if(i>=4){G.map(vH,COLD({hun:i===4?FOCUS:FOCUS}),BCW+(i===5?go(G.m,[[23.6,48.4],[21.2,47.7]])+go(G.m,[[22.8,46.3],[21.0,47.0]])+go(G.m,[[20.4,47.0],[19.2,47.4]]):''),M.mk('budapest','Budapest','r','cap big')+M.mk('vienna','Vienna','l')+M.lab(vH,[19.4,46.3],i===5?'Hungary':'Hungary: neutral?','tag')+(i===5?M.lab(vH,[16.0,46.5],'200,000 refugees','tag sm'):''));return}
 let s=sheetD(),L=[];
 if(i===2){s+=man(200,390,1.8,{coat:'#3a3a40',hair:'#2a2a2a'})+tower(500,400,1.2)+wire(410,620,380);L=[[200,80,'Rákosi','yr'],[500,80,'camps','yr']]}
 if(i===3){s+=`<g transform="rotate(-24 470 380)"><rect x="440" y="370" width="60" height="20" fill="#9a9488" stroke="${INK}" stroke-width="2"/>${stalin(470,370,2.2,{coat:'#8a857a',legs:'#8a857a',skin:'#a9a397',hair:'#8a857a',mo:'#6b665c'})}</g>`+worker(160,390,1.3,{arms:'up'})+man(240,390,1.3,{coat:'#4a5560',arms:'up'});L=[[200,80,'students and workers','yr'],[480,80,'Stalin’s statue','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 34: the Thaw ---------- */
{
const sl=$('#s34'),G=stage(34);
const vV=vR(70,52,420,320);
const steps=[
 {lab:'1954',ft:'1954: The Thaw',h:'A novel names an era',p:'Ilya Ehrenburg’s novel The Thaw (1954) showed Soviet life more truthfully than the officially approved works, and gave its name to the freer years under Khrushchev.',w:'Ice was melting after Stalin’s winter.'},
 {lab:'1956–61',ft:'1956 to 1961: Stalin’s shadow removed',h:'De-Stalinisation',p:'Prison conditions improved, arbitrary arrests and executions of Stalin’s time were investigated, the secret police was reined in, and places named after Stalin were renamed: Stalingrad became Volgograd in 1961. Stalin’s body was taken out of Lenin’s Mausoleum.',w:'The changes to Soviet society could not be undone.'},
 {lab:'1962',ft:'Books from abroad, and the camps described',h:'More freedom in the arts',p:'Many foreign films, books and music were allowed; Ernest Hemingway was published. In 1962 Aleksandr Solzhenitsyn’s One Day in the Life of Ivan Denisovich described life in a labour camp.',w:'Soviet readers could read about the Gulag for the first time.'},
 {lab:'1954',ft:'From 1954: the Virgin Lands',h:'Grain from the steppe',p:'To grow more food, huge areas of steppe in Kazakhstan and Siberia were ploughed for the first time from 1954. Khrushchev also had maize planted there.',w:'Good harvests at first, then dust storms and failures.'},
 {lab:'Consumers',ft:'Consumer goods and housing',h:'A better life',p:'For the first time the plans stressed consumer goods, such as radios, refrigerators and washing machines, and a vast housing programme began. Living standards rose, but stayed far behind those of the West.',w:'People had more, but not enough.'},
 {lab:'Oct 1964',ft:'October 1964: Khrushchev removed',h:'‘Advanced age and ill health’',p:'In October 1964 the Central Committee removed Khrushchev, officially for his age and health. In fact his farm policy had failed, the Cuban Missile Crisis of 1962 had damaged his prestige, and the quarrel with China had deepened. Leonid Brezhnev became First Secretary.',w:'For the first time, a Soviet leader was retired, not killed.'}];
chain(sl,steps,i=>{
 if(i===3){G.rus(vV,RU.rg('su45',RUS2)+RU.rg('virgin','#e2c45a')+RNB({}),RU.bl(),RU.lab(vV,[72,52.8],'Virgin Lands','tag')+RU.lab(vV,[68,46],'Kazakhstan','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=book(250,260,1.4,'#2f4f93')+`<circle cx="520" cy="200" r="60" fill="#f2d27a" stroke="${INK}" stroke-width="3"/>`+`<path d="M420,330H640" stroke="#b5cbd9" stroke-width="20" stroke-linecap="round"/>`;L=[[250,80,'The Thaw, 1954','yr'],[520,80,'spring after winter','yr']]}
 if(i===1){s+=`<rect x="120" y="180" width="200" height="70" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/>`+arr('M220,260V300','#9b2c12',5,'ahr')+`<rect x="120" y="310" width="200" height="70" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/>`+stalin(520,390,1.6)+cross(520,260,60,10);L=[[220,215,'Stalingrad','sm'],[220,345,'Volgograd, 1961','sm red'],[520,80,'out of the Mausoleum','yr']]}
 if(i===2){s+=book(200,260,1.1,'#2f6b3a')+book(480,260,1.1,'#7a2a18');L=[[200,80,'Hemingway','yr'],[480,80,'Solzhenitsyn, 1962','yr'],[480,360,'One Day in the Life of Ivan Denisovich','sm']]}
 if(i===4){s+=`<rect x="90" y="180" width="140" height="200" fill="#e8e2d0" stroke="${INK}" stroke-width="3"/>${Array.from({length:12},(_,j)=>`<rect x="${104+(j%3)*42}" y="${196+Math.floor(j/3)*44}" width="28" height="30" fill="#b5cbd9" stroke="${INK}" stroke-width="1.5"/>`).join('')}`+`<rect x="320" y="200" width="100" height="180" rx="8" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M320,270H420" stroke="${INK}" stroke-width="2"/>`+`<g transform="translate(560,300)"><rect x="-60" y="-44" width="120" height="88" rx="10" fill="#7a5a3a" stroke="${INK}" stroke-width="3"/><circle cx="-22" cy="0" r="26" fill="#d9cdb4" stroke="${INK}" stroke-width="2"/></g>`;L=[[160,80,'flats','yr'],[370,80,'fridges','yr'],[560,80,'radios','yr']]}
 if(i===5){s+=khrush(180,390,1.7)+arr('M270,260H330','#9b2c12',5,'ahr');[['farms failed',110],['Cuba, 1962',190],['China',270]].forEach(([t,y])=>{s+=box(470,y,200,60,'#fbf7ee');L.push([470,y,t,'sm'])});L.push([180,80,'Khrushchev','yr'],[470,350,'Brezhnev takes over','sm red'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 35: Brezhnev at home ---------- */
{
const sl=$('#s35'),G=stage(35);
const steps=[
 {lab:'1964',ft:'1964: Brezhnev takes over',h:'Eighteen years',p:'Leonid Brezhnev led the Soviet Union from 1964 until his death in 1982, longer than anyone but Stalin. His policies were much like Khrushchev’s.',w:'Growth and prosperity at first; corruption and stagnation later.'},
 {lab:'1965',ft:'1965: reforms from the centre',h:'Re-centralisation',p:'The economy was re-centralised under ministries in Moscow, prices were reformed, and factories were given incentives, with material rewards for good performance.',w:'Small changes, not a new system.'},
 {lab:'Halted',ft:'The hardliners halt reform',h:'No risks',p:'Brezhnev was reluctant to take big initiatives, and hardliners in the party, afraid that reform would weaken its power, halted the reforms. Industry became notorious for slowness, poor quality and red tape.',w:'Without flexibility, the economy stagnated.'},
 {lab:'Farms',ft:'The collective farms',h:'Quantity, not quality',p:'The collective farms kept their centrally set quotas, and farming took 27 per cent of all state investment. But skilled workers were short, and pay rewarded quantity rather than quality.',w:'Output stayed low.'},
 {lab:'1980s',ft:'By the early 1980s: stagnation',h:'Behind the West',p:'By the early 1980s the economy had stopped growing: too little investment in light industry and consumer goods, falling productivity, poor discipline, huge military spending and poor harvests. A country with the best farmland in Europe had to import grain from America.',w:'The ‘era of stagnation’.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=brezh(360,390,2.1);L=[[360,80,'Brezhnev, 1964 to 1982','yr']]}
 if(i===1){s+=hall(220,380,.8,'#e9dccb')+arr('M330,260H420','#9b2c12',5,'ahr');[480,560,640].forEach(x=>s+=factory(x,380,.6));s+=star(560,200,18,GOLD);L=[[220,80,'ministries in Moscow','yr'],[560,80,'incentives','yr']]}
 if(i===2){s+=suit(150,390,1.4)+suit(230,390,1.4)+cross(450,250,60,10)+sheet(450,250,1.2);L=[[190,80,'hardliners','yr'],[450,80,'reforms halted','yr']]}
 if(i===3){s+=`<rect x="100" y="200" width="300" height="160" fill="#c9b06a" stroke="${INK}" stroke-width="3"/>`+tractor(250,340,.8)+bar(450,220,200,40,27,100,'#c4451c');L=[[250,80,'collective farm','yr'],[550,180,'27% of investment','sm'],[250,390,'quotas from Moscow','sm']]}
 if(i===4){s+=`<path d="M80,350L200,250L320,210L440,195L560,192L660,192" fill="none" stroke="#c4451c" stroke-width="7" stroke-linecap="round"/>`+ship(560,330,.5,'old','#5b616b')+wheat(620,330,.8);L=[[360,80,'growth flattens out','yr'],[590,370,'grain from America','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 36: the Prague Spring ---------- */
{
const sl=$('#s36'),G=stage(36);
const vC=vE(18,50,700,540);
const steps=[
 {lab:'Jan 1968',ft:'January 1968: Alexander Dubček',h:'A reformer',p:'Alexander Dubček, a reformer, became leader of the Czechoslovak Communist Party and spoke of ‘socialism with a human face’.',w:'Communism without fear, he hoped.'},
 {lab:'Spring',ft:'The Prague Spring',h:'Freedom for eight months',p:'From January to August 1968 Czechoslovakia enjoyed liberalisation and decentralisation, with freedom of the press, of assembly and of travel.',w:'Brezhnev saw it as counter-revolution.'},
 {lab:'20 Aug',ft:'20 to 21 August 1968: the invasion',h:'Tanks in Prague',p:'On the night of 20 to 21 August, Soviet troops, with those of Poland, Hungary and Bulgaria, invaded Czechoslovakia.',w:'The reforms were crushed and reversed.'},
 {lab:'1969',ft:'1969: Dubček removed',h:'Normalisation',p:'Dubček was removed, and a hard-line communist, Gustáv Husák, took his place in 1969.',w:'Czechoslovakia stayed frozen until 1989.'},
 {lab:'Doctrine',ft:'The Brezhnev Doctrine',h:'A common concern',p:'Brezhnev declared that if socialism was in danger in any communist country, it became ‘a common problem and concern of all socialist countries’. The Soviet Union claimed the right to intervene against ‘counter-revolution’.',w:'Its critics called it the doctrine of limited sovereignty.'},
 {lab:'Effect',ft:'What the doctrine did',h:'The bloc held together',p:'The Brezhnev Doctrine stopped reform in the Soviet bloc and kept the communist parties in control of the satellites until Gorbachev abandoned it in the 1980s.',w:'Fear held the bloc together for twenty years.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vC,COLD({cssr:FOCUS}),BCW+go(G.m,[[24,50],[19,49.4]])+go(G.m,[[18,52.6],[16.4,50.6]])+go(G.m,[[19.5,47.2],[18.6,48.4]]),M.mk('prague','Prague','l','cap big')+M.lab(vC,[17.2,48.8],'Czechoslovakia','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){s+=suit(360,390,2.1,{coat:'#3a3a40'});L=[[360,80,'Dubček','yr'],[360,420,'‘socialism with a human face’','sm']]}
 if(i===1){s+=news(160,260,1.5)+man(330,390,1.4,{arms:'up'})+man(400,390,1.4,{arms:'up',coat:'#7a2a18'})+train(590,340,.8,'#2f6b3a');L=[[160,80,'press','yr'],[365,80,'assembly','yr'],[590,80,'travel','yr']]}
 if(i===3){s+=suit(200,390,1.7)+cross(200,250,55,9)+suit(500,390,1.7,{coat:'#2a2a2e',specs:true});L=[[200,80,'Dubček removed','yr'],[500,80,'Husák','yr']]}
 if(i===4){s+=star(360,240,70,RDF);[[130,170],[130,330],[590,170],[590,330]].forEach(([x,y])=>{s+=box(x,y,140,80,'#f6dcd2')+arr(`M${x<360?x+80:x-80},${y}L${x<360?290:430},${y<240?215:265}`,'#9b2c12',4,'ahr')});L=[[360,80,'Moscow may intervene','yr'],[360,240,'USSR','sm wt']]}
 if(i===5){[[180,'#f0c9a8'],[300,'#f0c9a8'],[420,'#f0c9a8'],[540,'#f0c9a8']].forEach(([x,c])=>s+=box(x,250,100,100,c));s+=`<rect x="100" y="180" width="520" height="140" rx="14" fill="none" stroke="#9b2c12" stroke-width="6"/>`;L=[[360,80,'the satellites, held in place','yr'],[360,370,'until Gorbachev','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 37: détente and the arms build-up ---------- */
{
const sl=$('#s37'),G=stage(37);
const vEu=vE(22,52,1500,1100),vG=vW(-120,62,62,25);
const steps=[
 {lab:'Two prongs',ft:'Two policies at once',h:'Détente and arms',p:'Brezhnev tried to ease tension with West Germany and the United States, and at the same time built up Soviet military power on a vast scale.',w:'Talks with the West, and arms against it.'},
 {lab:'1970',ft:'1970: the Moscow Treaty',h:'West Germany accepts the borders',p:'In 1970 West Germany signed a treaty with the Soviet Union recognising the borders drawn in Eastern Europe after the war.',w:'The Soviet Union won recognition of its post-war conquests.'},
 {lab:'May 1972',ft:'May 1972: Nixon in Moscow, SALT I',h:'Limiting the missiles',p:'Richard Nixon became the first American President to visit Moscow. He and Brezhnev signed SALT I, the Strategic Arms Limitation Treaty, limiting their long-range missiles and anti-ballistic missile systems.',w:'For the first time in the Cold War, the superpowers agreed to limit nuclear weapons.'},
 {lab:'1975',ft:'July 1975: Apollo meets Soyuz',h:'A handshake in space',p:'The 1972 summit also agreed a joint space flight. In July 1975 an American Apollo spacecraft docked with a Soviet Soyuz in orbit.',w:'A symbol of détente.'},
 {lab:'1979',ft:'June 1979: SALT II',h:'A treaty never ratified',p:'In Vienna in June 1979 Brezhnev and Jimmy Carter signed SALT II, to limit each side’s strategic weapons carriers to 2,250. Neither country ratified it.',w:'Within months, the invasion of Afghanistan ended détente.'},
 {lab:'Build-up',ft:'The great build-up',h:'The largest army in the world',p:'The Soviet army, more than five million strong, became the largest in the world. New aircraft and missiles gave the Soviet Union parity with the United States, and the navy grew from a coastguard into a great ocean fleet.',w:'Military power was bought at a crippling price.'},
 {lab:'1982',ft:'1982: the cost',h:'A heavy burden',p:'The Soviet economy was only half the size of America’s, yet it spent more on defence. In 1982, when Brezhnev died, defence took about 15 per cent of the Soviet national product.',w:'The arms race drained an economy that had stopped growing.'}];
chain(sl,steps,i=>{
 const SU=k=>['Russia','Ukraine','Belarus','Moldova','Lithuania','Latvia','Estonia','Georgia','Armenia','Azerbaijan','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan'].includes(k)?RUSF:'';
 if(i===1){G.map(vEu,COLD({frg:'#a7c48a'}),BCW+go(G.m,['bonn','moscow']),M.mk('bonn','Bonn','l')+M.mk('moscow','Moscow','r','cap')+M.lab(vEu,[10,48.4],'West Germany','tag sm'));return}
 if(i===2||i===4){G.world(vG,k=>SU(k)||(k==='United States of America'?WESTF:''),WM.go(G.m,i===2?['washington',[-30,58],'moscow']:['washington',[-20,50],'vienna']),WM.mk('washington','Washington','b')+(i===2?WM.mk('moscow','Moscow','b','cap big'):WM.mk('vienna','Vienna','b','big')));return}
 let s=sheetD(),L=[];
 if(i===0){s+=brezh(360,390,1.8)+arr('M300,250H180','#2f6b3a',6,'ahg')+arr('M420,250H540','#9b2c12',6,'ahr')+missile(620,390,1);L=[[140,200,'talks','yr'],[620,80,'arms','yr']]}
 if(i===3){s+=`<g transform="translate(250,230)"><rect x="-70" y="-30" width="120" height="60" rx="10" fill="#fbf7ee" stroke="${INK}" stroke-width="3"/><path d="M-70,-12L-110,-40V40L-70,12" fill="#d9cdb4" stroke="${INK}" stroke-width="2"/></g><g transform="translate(470,230)"><rect x="-50" y="-26" width="110" height="52" rx="10" fill="#9aa86a" stroke="${INK}" stroke-width="3"/><path d="M60,-30H140V30H60M-50,-30H-130V30H-50" fill="#2f4f93" stroke="${INK}" stroke-width="2"/></g>`;L=[[230,330,'Apollo','sm'],[480,330,'Soyuz','sm'],[360,80,'docked in orbit, July 1975','yr']]}
 if(i===5){for(let j=0;j<6;j++)s+=soldier(80+j*44,390,1);s+=missile(420,390,1.2)+missile(470,390,1.2)+ship(600,330,.7,'dread','#5b616b');L=[[180,80,'army','yr'],[445,80,'missiles','yr'],[600,80,'navy','yr']]}
 if(i===6){[['economy: USSR','half the US',50,'#8b93a3'],['economy: US','',100,'#6b7a99'],['defence spending','more than the US',100,'#c4451c']].forEach(([t,v,f],j)=>{s+=bar(250,110+j*95,240,46,f,100,['#8b93a3','#b9d3a6','#c4451c'][j]);L.push([235,133+j*95,t,'sm l2'],[250+240*f/100+8,133+j*95,v,'sm l'])});L.push([360,60,'about 15 per cent of GNP on defence, 1982','yr'])}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 38: Afghanistan ---------- */
{
const sl=$('#s38'),G=stage(38);
const vA=vW(56,78,41,28);
const AF=(o={})=>k=>({Afghanistan:o.af||'#e8d49a',Uzbekistan:RUSF,Tajikistan:RUSF,Turkmenistan:RUSF,Kazakhstan:RUSF,Kyrgyzstan:RUSF,Pakistan:o.pk||PALE2,Iran:PALE2}[k]||'');
const steps=[
 {lab:'April 1978',ft:'April 1978: the Saur Revolution',h:'Communists seize Kabul',p:'In April 1978 the communist People’s Democratic Party of Afghanistan overthrew the government of Mohammed Daud Khan. The new government under Nur Muhammad Taraki forged close ties with the Soviet Union.',w:'A communist state on the Soviet border.'},
 {lab:'Reforms',ft:'Reforms, and resistance',h:'The mujahideen',p:'The new government raised a red flag, declared the sexes equal, began land and social reforms, and purged its opponents ruthlessly. The deeply traditional, Muslim population rose against it; the rebels were called the mujahideen.',w:'Civil war spread across the country.'},
 {lab:'Sept 1979',ft:'September 1979: Amin takes power',h:'Communists divided',p:'The communists split into factions. In September 1979 the prime minister, Hafizullah Amin, deposed President Taraki and had him killed.',w:'Moscow did not trust Amin.'},
 {lab:'Dec 1979',ft:'December 1979: the Soviet invasion',h:'The army goes in',p:'Brezhnev sent the Soviet army into Afghanistan in December 1979, applying his doctrine to prop up the communist government. Soviet troops killed Amin and installed another communist, Babrak Karmal, as president.',w:'Meant as a small, short intervention.'},
 {lab:'Stalemate',ft:'The 1980s: stalemate',h:'Cities and countryside',p:'More than 100,000 Soviet troops held the cities and main towns; the mujahideen held the countryside and fought a guerrilla war of hit-and-run.',w:'The ‘Soviet Union’s Vietnam’.'},
 {lab:'Aid',ft:'Help for the mujahideen',h:'Outside help',p:'The United States, Pakistan, China and Saudi Arabia aided the mujahideen, much of it through Pakistan, and money came from private donors across the Muslim world. Muslim volunteers, mostly Arabs, came to fight alongside them.',w:'The war became part of the Cold War.'}];
chain(sl,steps,i=>{
 if(i===0||i===3||i===4||i===5){
  const ov=i===3?WM.go(G.m,[[67.3,37.6],[68.6,36.0],'kabul'])+WM.go(G.m,[[62.3,35.6],[62.2,34.4],[65.7,31.6]]):i===5?WM.go(G.m,['islamabad',[71,34.2],[69.8,34.0]]):'';
  G.world(vA,AF({pk:i===5?'#b9d3a6':PALE2}),ov,WM.mk('kabul','Kabul','r','cap big')+WM.lab(vA,[66,33.5],'Afghanistan','tag')+WM.lab(vA,[65,39.4],'Soviet Union','tag')+(i===5?WM.mk('islamabad','Pakistan','r'):'')+(i===4?WM.mk('herat','Herat','b')+WM.mk('kandahar','Kandahar','b')+WM.lab(vA,[69,31.5],'mujahideen in the hills','tag sm'):'')+(i===3?WM.lab(vA,[63.5,37.6],'from Kushka and Termez','tag sm'):''));return}
 let s=sheetD(),L=[];
 if(i===1){s+=flag(120,150,[RDF],100,64)+sheet(330,250,1.2)+man(500,390,1.4,{coat:'#8a7a5a',hat:'turban',beard:'#3a2a1a'})+man(580,390,1.4,{coat:'#6b6248',hat:'turban',hatc:'#c9b98a',beard:'#3a2a1a',rifle:true});L=[[170,80,'red flag, reforms','yr'],[540,80,'the mujahideen','yr']]}
 if(i===2){s+=suit(200,390,1.7)+cross(200,250,55,9)+suit(500,390,1.7,{coat:'#2a2a2e'});L=[[200,80,'Taraki, killed','yr'],[500,80,'Amin','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 39: Solidarity ---------- */
{
const sl=$('#s39'),G=stage(39);
const vP=vE(19.5,52,700,560);
const steps=[
 {lab:'1945–70',ft:'1945 to 1970: communist Poland',h:'Resigned cooperation',p:'A communist-controlled government was set up in Warsaw in 1945, and Poland became a Soviet satellite, the Polish People’s Republic. Many Poles resigned themselves to it, but rose in protest in 1956, 1968 and 1970.',w:'Discontent never died.'},
 {lab:'Aug 1980',ft:'August 1980: the Gdańsk shipyard',h:'A strike at the Lenin Shipyard',p:'In 1980 food prices rose, and the workers of the huge Lenin Shipyard in Gdańsk went on strike. An electrician, Lech Wałęsa, became their leader.',w:'Strikes spread along the coast.'},
 {lab:'Sept 1980',ft:'September 1980: Solidarity',h:'A free trade union',p:'The workers presented 21 demands, including the right to form a trade union independent of the party. Solidarity was founded in September 1980.',w:'The first free trade union in the Soviet bloc.'},
 {lab:'10 million',ft:'Ten million members',h:'A nation behind it',p:'About ten million workers, most of Poland’s workforce, joined Solidarity. Pope John Paul II, the first Polish pope, gave it his moral support.',w:'Solidarity challenged the party’s authority.'},
 {lab:'Opponents',ft:'Three kinds of opposition',h:'Why Poles opposed the system',p:'Some Poles opposed communism as the enemy of liberty and democracy, some because it had not kept its economic promises, and some because it was hostile to their national and Christian values.',w:'Solidarity united them all, demanding free elections and a say for unions.'},
 {lab:'Dec 1981',ft:'December 1981: martial law',h:'Solidarity crushed',p:'Under pressure from Moscow, the Polish government of General Jaruzelski declared martial law in December 1981, outlawed Solidarity and arrested its leaders, Wałęsa among them. This time the Soviet army did not invade, fearing massive national resistance.',w:'Solidarity went underground, and survived.'}];
chain(sl,steps,i=>{
 if(i===1){G.map(vP,COLD({pol:FOCUS}),BCW,M.mk('gdansk','Gdańsk','r','agg big')+M.mk('warsaw','Warsaw','r','cap')+M.lab(vP,[19.2,51.5],'Poland','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){[['1956',170],['1968',360],['1970',550]].forEach(([y,x])=>{s+=worker(x,390,1.5,{arms:'up'});L.push([x,110,y,'yr red'])});L.push([360,60,'protests in communist Poland','yr'])}
 if(i===2){s+=sheet(200,250,1.8)+flag(420,150,['#fbf7ee','#c4271c'],150,90,false);L=[[200,80,'21 demands','yr'],[495,80,'Solidarność','yr red']]}
 if(i===3){s+=dots(80,140,10,'#c4271c',5,40,15)+dots(80,240,6,'#d9cdb4',5,40,15)+man(520,390,1.9,{robe:true,coat:'#fbf7ee',hat:'scarf',hatc:'#fbf7ee'});L=[[330,160,'members: about 10 million','sm l'],[520,80,'Pope John Paul II','yr']]}
 if(i===4){[['freedom',150],['broken promises',360],['faith and nation',570]].forEach(([t,x])=>{s+=box(x,250,190,120,'#fbf7ee');L.push([x,250,t,'sm'])});L.push([360,80,'three kinds of opposition','yr'])}
 if(i===5){s+=tank(220,340,.9,'#6b7552')+soldier(400,390,1.4)+man(560,390,1.6,{coat:'#4a5560',mo:true})+cross(560,250,50,8);L=[[220,80,'Polish troops','yr'],[560,80,'Solidarity banned','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 40: Gorbachev and perestroika ---------- */
{
const sl=$('#s40'),G=stage(40);
const steps=[
 {lab:'1982–85',ft:'1982 to 1985: two elderly leaders',h:'Andropov and Chernenko',p:'After Brezhnev died in 1982, two elderly men led the Soviet Union in turn: Yuri Andropov (1982 to 1984) and Konstantin Chernenko (1984 to 1985).',w:'The leadership was as old and tired as the system.'},
 {lab:'Mar 1985',ft:'March 1985: Gorbachev',h:'A new generation',p:'When Chernenko died in March 1985, the Politburo chose Mikhail Gorbachev as General Secretary. At 54 he was by far its youngest member, and the first party leader born after the revolution.',w:'He set a new course, and abandoned the Brezhnev Doctrine.'},
 {lab:'Acceleration',ft:'Uskoreniye: acceleration',h:'Speeding up',p:'Gorbachev knew the regime depended on economic success. He first tried uskoreniye, acceleration: modern technology, higher productivity and a more efficient bureaucracy.',w:'Small changes brought no results.'},
 {lab:'Perestroika',ft:'Perestroika: restructuring',h:'A humane, democratic socialism',p:'Perestroika, restructuring, was to replace a system still basically Stalinist with a humane and democratic socialism. Central planning was reduced, factories could make decisions, and Gosplan was to set only general guidelines.',w:'Reform without giving up socialism.'},
 {lab:'1987',ft:'1987: the Law on State Enterprises',h:'Factories on their own feet',p:'State enterprises could set their output by demand, and had to pay their way from their own revenues.',w:'The first step away from the command economy.'},
 {lab:'1988',ft:'1987 to 1988: cooperatives, joint ventures and trade',h:'A little private enterprise',p:'From 1987 foreigners could invest in joint ventures, and in 1988 the Law on Cooperatives allowed private ownership in services, manufacturing and foreign trade, with a small free market in farming. Ministries and enterprises could trade abroad themselves.',w:'Bits of a market economy grew inside the old system.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=brezh(150,390,1.4)+cross(150,250,45,8)+suit(360,390,1.4,{coat:'#2a2a2e',specs:true})+suit(560,390,1.4,{coat:'#4a4a50',hair:'#c9c4b8'});L=[[150,80,'Brezhnev, 1982','yr'],[360,80,'Andropov','yr'],[560,80,'Chernenko','yr']]}
 if(i===1){s+=gorby(360,390,2.1);L=[[360,80,'Gorbachev, 54','yr'],[360,420,'General Secretary, March 1985','sm']]}
 if(i===2){[['technology',170],['productivity',360],['bureaucracy',550]].forEach(([t,x])=>{s+=box(x,250,170,100,'#fbf7ee')+arr(`M${x},${320}V${370}`,'#9b2c12',4,'ahr');L.push([x,250,t,'sm'])});L.push([360,80,'acceleration','yr'])}
 if(i===3){s+=hall(180,380,.7,'#e9dccb')+arr('M290,260H400','#9b2c12',5,'ahr');[470,560,650].forEach(x=>s+=factory(x,380,.55));L=[[180,80,'Gosplan: guidelines only','yr'],[560,80,'factories decide','yr']]}
 if(i===4){s+=factory(250,380,1.3)+coins(470,380,8)+arr('M360,300H420','#2f6b3a',5,'ahg');L=[[250,80,'output by demand','yr'],[470,80,'self-financing','yr']]}
 if(i===5){s+=`<rect x="90" y="200" width="160" height="120" fill="#e8d49a" stroke="${INK}" stroke-width="3"/>`+globe(380,260,70)+ship(590,320,.6,'old','#5b616b');L=[[170,80,'cooperatives','yr'],[380,80,'joint ventures','yr'],[590,80,'foreign trade','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slides 41 to 50: Gorbachev's reforms and the revolutions of 1989 ---------- */
const SUW=k=>['Russia','Ukraine','Belarus','Moldova','Lithuania','Latvia','Estonia','Georgia','Armenia','Azerbaijan','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan'].includes(k)?RUSF:'';

/* ---------- slide 41: glasnost ---------- */
{
const sl=$('#s41'),G=stage(41);
const steps=[
 {lab:'Glasnost',ft:'Glasnost: openness',h:'Openness',p:'Glasnost meant openness and candour in government, and room for different views in politics, the press and culture: Soviet society could examine its past and present problems and look for solutions.',w:'A society long silenced began to speak.'},
 {lab:'Taboos',ft:'Taboo subjects in the papers',h:'Bad news allowed',p:'Censorship was relaxed. Joblessness, crime, drug abuse and decaying cities, all taboo until then, began to be reported.',w:'People learned how much had been hidden.'},
 {lab:'Dec 1986',ft:'December 1986: dissidents set free',h:'Sakharov comes home',p:'Well-known dissidents were released or allowed back to Moscow; the physicist Andrei Sakharov returned from exile in Gorky in December 1986.',w:'Critics of the system could speak again.'},
 {lab:'Banned works',ft:'Banned books and films, and criticism of Brezhnev',h:'The past reopened',p:'Long-banned anti-Stalin films and novels appeared, Pravda printed an article criticising Brezhnev, and the Union of Writers replaced its reactionary leaders with independent-minded ones.',w:'All of it unthinkable a few years before.'},
 {lab:'April 1986',ft:'April 1986: Chernobyl',h:'A disaster discussed',p:'When the reactor at Chernobyl, in Ukraine, exploded in April 1986, the disaster was in the end reported and discussed with new frankness. Gorbachev cited it as evidence of shoddy work and inertia.',w:'Glasnost was used to expose failings and win support for reform.'},
 {lab:'A weapon',ft:'‘The crucial, irreplaceable weapon of perestroika’',h:'Why glasnost',p:'Gorbachev called glasnost the weapon of perestroika: by showing people how deep the country’s problems were, it would mobilise them behind his reforms.',w:'Once people could speak, they did not stop at what he wanted.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){[[150,'#4a5560'],[260,'#7a2a18'],[370,'#2f6b3a'],[480,'#3a3a40'],[590,'#8a63a8']].forEach(([x,c])=>s+=man(x,390,1.3,{coat:c,arms:x%2?'one':'fwd'}));L=[[360,80,'different views, openly','yr']]}
 if(i===1){s+=news(250,260,2)+news(470,260,2);L=[[360,80,'joblessness, crime, drugs','yr']]}
 if(i===2){s+=man(360,390,2,{coat:'#3a3a40',hair:'#c9c4b8'});L=[[360,80,'Andrei Sakharov','yr'],[360,420,'back in Moscow, December 1986','sm']]}
 if(i===3){s+=book(160,260,1)+news(360,260,1.5)+brezh(560,390,1.2)+cross(560,300,35,7);L=[[160,80,'anti-Stalin novels','yr'],[360,80,'Pravda','yr'],[560,80,'Brezhnev criticised','yr']]}
 if(i===4){s+=reactor(360,400,1.5,true);L=[[360,60,'Chernobyl, 26 April 1986','yr red']]}
 if(i===5){s+=news(200,260,1.6)+arr('M280,260H400','#9b2c12',6,'ahr')+gorby(520,390,1.6);L=[[200,80,'glasnost','yr'],[540,80,'perestroika','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 42: democratisation ---------- */
{
const sl=$('#s42'),G=stage(42);
const steps=[
 {lab:'1987',ft:'From 1987: real elections',h:'Choice, at last',p:'Members of the local soviets were to be elected by the people instead of appointed by the party; voters could choose between several candidates, though not several parties; party posts and factory managers were chosen by secret ballot.',w:'Before, voters had only approved the party’s chosen candidate.'},
 {lab:'The old',ft:'The old Supreme Soviet',h:'A rubber stamp',p:'The old parliament, the Supreme Soviet, had 1,500 deputies and met for about two weeks a year.',w:'It approved whatever the party decided.'},
 {lab:'1989',ft:'1989: the Congress of People’s Deputies',h:'A working parliament',p:'A new Congress of People’s Deputies, elected in March 1989, had 2,250 members. It chose a smaller Supreme Soviet of 542, which sat for about eight months a year, a proper working parliament.',w:'For the first time, real debates were broadcast to the nation.'},
 {lab:'May 1989',ft:'May 1989: Gorbachev heads the state',h:'Chairman',p:'In May 1989 the Congress elected Gorbachev Chairman of the Supreme Soviet, the head of state.',w:'His power now rested on the state as well as the party.'},
 {lab:'Mar 1990',ft:'March 1990: President, and Article 6 abolished',h:'The end of the one-party state',p:'In March 1990 the Congress made Gorbachev the first President of the USSR, with wide powers and a Presidential Council that in effect replaced the Politburo. It also abolished Article 6 of the constitution, which guaranteed the party’s monopoly of power.',w:'Other parties could now be legal.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=ballot(200,360,1.4,'#c4451c');[400,480,560].forEach((x,j)=>{s+=suit(x,380,1.2,{coat:['#3a3a40','#4a5560','#7a2a18'][j]})});L=[[200,80,'secret ballot','yr'],[480,80,'several candidates','yr']]}
 if(i===1){s+=hall(240,380,1,'#e9dccb')+dots(430,170,30,'#c9c0a8',6,36,12);L=[[240,80,'1,500 deputies','yr'],[520,80,'two weeks a year','yr']]}
 if(i===2){s+=hall(200,380,.95,'#f6dcd2')+arr('M320,260H400','#9b2c12',6,'ahr')+hall(520,380,.7,'#e9dccb');L=[[200,80,'Congress: 2,250','yr'],[520,80,'Supreme Soviet: 542','yr'],[520,410,'eight months a year','sm']]}
 if(i===3){s+=gorby(360,390,2);L=[[360,80,'Chairman of the Supreme Soviet','yr']]}
 if(i===4){s+=gorby(200,390,1.8)+sheet(500,250,1.6)+cross(500,250,60,10);L=[[200,80,'President of the USSR','yr'],[500,80,'Article 6 abolished','yr'],[500,380,'one-party rule ends','sm red']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 43: new thinking ---------- */
{
const sl=$('#s43'),G=stage(43);
const vG=vW(-125,125,68,15);
const steps=[
 {lab:'Why',ft:'Why ‘new thinking’?',h:'A safer world, a cheaper one',p:'Gorbachev was shocked at the danger of nuclear war, knew the Soviet Union could not win the arms race, and needed money for his reforms. That meant more trade, foreign technology, lower military spending and less aid abroad.',w:'Reform at home needed calm abroad.'},
 {lab:'Nov 1985',ft:'November 1985: Geneva',h:'Talking to Reagan',p:'Gorbachev met President Ronald Reagan for the first time at Geneva in November 1985, and floated proposals for arms control.',w:'The two leaders began to trust each other.'},
 {lab:'Dec 1987',ft:'December 1987: the INF Treaty',h:'A class of weapons abolished',p:'In Washington in December 1987, Gorbachev and Reagan signed the Intermediate-range Nuclear Forces Treaty, to destroy all their intermediate-range nuclear missiles.',w:'For the first time, nuclear weapons were not just limited but destroyed.'},
 {lab:'1988–89',ft:'1988 to 1989: troops withdrawn',h:'Pulling back',p:'Gorbachev cut defence spending, withdrew some troops from Eastern Europe, and in 1988 to 1989 brought the army home from Afghanistan.',w:'The Soviet Union stopped trying to hold everything by force.'},
 {lab:'1989',ft:'1989: Beijing and the Vatican',h:'Old quarrels ended',p:'Gorbachev visited Britain, France and West Germany, met Deng Xiaoping in Beijing in May 1989, ending the long quarrel with China, and met Pope John Paul II in December 1989.',w:'The Cold War was ending.'}];
chain(sl,steps,i=>{
 if(i>0){const P={1:['geneva','Geneva'],2:['washington','Washington'],3:['kabul','Kabul'],4:['beijing','Beijing']}[i];
  G.world(vG,k=>SUW(k)||({1:{Switzerland:'#e8d49a'},2:{'United States of America':WESTF},3:{Afghanistan:'#e8d49a'},4:{China:'#e8b0a0',Italy:'#e8d49a','United Kingdom':WESTF,France:WESTF,Germany:WESTF}}[i][k]||''),
   i===3?WM.go(G.m,['kabul',[67.3,37.6]]):WM.go(G.m,i===2?['moscow',[-30,58],P[0]]:['moscow',P[0]]),WM.mk('moscow','Moscow','r','cap')+WM.mk(P[0],P[1],i===4?'l':'b','big')+(i===4?WM.mk('vatican','Vatican','b'):''));return}
 let s=sheetD(),L=[];
 s+=missile(150,390,1.1)+cross(150,300,45,8)+coins(360,390,6)+factory(560,380,1);L=[[150,80,'nuclear danger','yr'],[360,80,'money','yr'],[560,80,'reform at home','yr']];
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 44: leaving Afghanistan ---------- */
{
const sl=$('#s44'),G=stage(44);
const vA=vW(56,78,41,28);
const steps=[
 {lab:'Feb 1989',ft:'15 February 1989: the last troops leave',h:'Home across the bridge',p:'Neither Karmal’s government nor the Soviet army could end the war. The last Soviet troops crossed the bridge over the Amu Darya at Termez on 15 February 1989.',w:'Ten years of war ended without victory.'},
 {lab:'1992',ft:'April 1992: the communist government falls',h:'Najibullah overthrown',p:'The Soviet-backed government survived three more years. In 1992 the rebels overthrew it, and its leader, Mohammed Najibullah.',w:'The war had been for nothing.'},
 {lab:'Guerrillas',ft:'Why the army failed: a guerrilla war',h:'The wrong kind of war',p:'The Soviet army was trained for large-scale battles. In Afghanistan’s hills, guerrillas struck and vanished; the army had poor intelligence and could not hold ground once taken.',w:'Victory in battle did not mean control.'},
 {lab:'Hearts',ft:'Why the army failed: the people',h:'A war of national liberation',p:'Violence against civilians turned Afghans against the Soviet army. The mujahideen fought a war of national liberation against a regime installed by Moscow, with support from Muslims around the world.',w:'The more force was used, the stronger the resistance grew.'},
 {lab:'The cost',ft:'The cost: ‘the Soviet Union’s Vietnam’',h:'Ten years of war',p:'A small intervention grew into a ten-year war. More than 14,000 Soviet soldiers died and many more were wounded, and great numbers of aircraft and tanks were lost.',w:'It became known as the Soviet Union’s Vietnam.'},
 {lab:'Morale',ft:'An army humbled',h:'The glue of the union',p:'The army was seen as the glue that held the diverse republics together and the main defender of communism. Its failure in Afghanistan put the survival of the Soviet Union itself in question.',w:'A defeat abroad weakened the union at home.'}];
chain(sl,steps,i=>{
 const AF=k=>({Afghanistan:'#e8d49a',Uzbekistan:RUSF,Tajikistan:RUSF,Turkmenistan:RUSF,Kazakhstan:RUSF,Kyrgyzstan:RUSF,Pakistan:PALE2,Iran:PALE2}[k]||'');
 if(i<2){G.world(vA,AF,i===0?WM.go(G.m,['kabul',[68.7,35.5],[67.3,37.0],'termez']):'',WM.mk('kabul','Kabul','r','cap big')+(i===0?WM.mk('termez','Termez','r','big'):'')+WM.lab(vA,[66,33.5],'Afghanistan','tag')+WM.lab(vA,[65,39.4],'Soviet Union','tag'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=tank(200,350,1,'#6b7552')+`<path d="M380,390L450,250L520,330L590,210L680,390Z" fill="#b5a27a" stroke="${INK}" stroke-width="3"/>`+man(530,320,.8,{coat:'#6b6248',hat:'turban',hatc:'#c9b98a',rifle:true});L=[[200,80,'built for big battles','yr'],[530,80,'hit and run','yr']]}
 if(i===3){s+=man(220,390,1.6,{coat:'#8a7a5a',hat:'turban',beard:'#3a2a1a'})+man(300,390,1.6,{robe:true,coat:'#5a6b8a',hat:'scarf',hatc:'#5a6b8a'})+arr('M380,280H460','#9b2c12',6,'ahr')+man(540,390,1.6,{coat:'#6b6248',hat:'turban',hatc:'#c9b98a',beard:'#3a2a1a',rifle:true});L=[[260,80,'villagers','yr'],[540,80,'join the resistance','yr']]}
 if(i===4){s+=dots(90,140,14,'#3a3a40',7,40,14);L=[[400,200,'more than 14,000 dead','sm l'],[360,80,'ten years, 1979 to 1989','yr'],[360,380,'each dot: 1,000 soldiers','sm']]}
 if(i===5){s+=soldier(360,390,1.6);[[130,170],[130,330],[590,170],[590,330]].forEach(([x,y])=>s+=box(x,y,120,70,'#f0c9a8'));s+=`<path d="M190,170L300,260M190,330L300,290M530,170L420,260M530,330L420,290" stroke="${INK}" stroke-width="3" stroke-dasharray="8 6"/>`;L=[[360,80,'the army held the republics together','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 45: what the Afghan war did ---------- */
{
const sl=$('#s45'),G=stage(45);
const vO=vW(-125,155,72,-40);
const BOY=['United States of America','Canada','Japan','China','Kenya','Norway','Turkey','Pakistan','Saudi Arabia','Egypt','Argentina','Chile','Israel','South Korea','Indonesia','Malaysia','Philippines','Thailand','Iran'];
const steps=[
 {lab:'Republics',ft:'The Red Army can be beaten',h:'The republics take heart',p:'The war showed that the Red Army was not invincible. That emboldened the non-Russian republics to demand independence, and gave their movements a common cause.',w:'The cracks between the republics and Moscow widened.'},
 {lab:'Limits',ft:'The limits of force',h:'A lesson for Moscow',p:'The war opened the eyes of the Soviet leaders to the limits of using the army to hold an empire together, or to intervene abroad.',w:'In 1989 Moscow would not send tanks into Eastern Europe.'},
 {lab:'1980',ft:'January 1980: sanctions',h:'Condemned',p:'The United Nations and much of the world condemned the invasion. The United States stopped grain sales to the Soviet Union and imposed other sanctions.',w:'Détente was over.'},
 {lab:'July 1980',ft:'July 1980: the Moscow Olympics boycotted',h:'Empty places',p:'The United States led a boycott of the Olympic Games held in Moscow in 1980; dozens of countries stayed away.',w:'A blow to Soviet prestige.'},
 {lab:'Reform',ft:'The war opens the way for reform',h:'Hardliners weakened',p:'The war disrupted unity at home and weakened the conservative, anti-reform forces, which paved the way for glasnost and perestroika.',w:'One of the causes of the break-up of the Soviet Union.'},
 {lab:'Afgantsy',ft:'The Afgantsy',h:'Veterans against the party',p:'The growing number of Afghan war veterans, the Afgantsy, spread a mood against militarism. Their own organisations challenged the party’s legitimacy and drove a wedge between the army and the party.',w:'The soldiers came home disillusioned.'}];
chain(sl,steps,i=>{
 if(i===3){G.world(vO,k=>SUW(k)||(BOY.includes(k)?'#c9ccd4':''),'',WM.mk('moscow','Moscow','r','cap big')+WM.lab(vO,[-100,40],'boycott','tag'));return}
 let s=sheetD(),L=[];
 if(i===0){['#e6a58c','#e8d49a','#a7d1b0','#cbb8e0','#f0c9a8','#c9d6a0'].forEach((c,j)=>{s+=box(140+(j%3)*220,190+Math.floor(j/3)*120,170,90,c)});L=[[360,80,'the republics','yr'],[360,410,'the Red Army is not invincible','sm red']]}
 if(i===1){s+=tank(250,350,1,'#6b7552')+cross(250,300,60,10)+kremlin(520,390,1);L=[[250,80,'force','yr'],[520,80,'Moscow learns','yr']]}
 if(i===2){s+=wheat(200,390,1.6)+cross(200,300,55,9)+hall(500,380,.8,'#dce8f5');L=[[200,80,'US grain embargo','yr'],[500,80,'United Nations','yr']]}
 if(i===4){s+=suit(170,390,1.4)+suit(240,390,1.4)+arr('M310,280H400','#2f6b3a',6,'ahg')+gorby(520,390,1.6);L=[[205,80,'hardliners weakened','yr'],[520,80,'reform','yr']]}
 if(i===5){[150,230,310].forEach(x=>s+=soldier(x,390,1.3,{rifle:false}));s+=redflag(480,150,.8)+cross(520,220,45,8);L=[[230,80,'the Afgantsy','yr'],[520,80,'the party challenged','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 46: 1989, Poland ---------- */
{
const sl=$('#s46'),G=stage(46);
const vEu=vE(20,50,1200,950);
const steps=[
 {lab:'1985–89',ft:'Gorbachev drops the Brezhnev Doctrine',h:'‘The right of every people’',p:'Gorbachev urged the Eastern European states to make their own reforms, and backed away from the Brezhnev Doctrine, speaking of ‘the right of every people to choose the paths and forms of its own development’.',w:'Moscow would no longer send the tanks.'},
 {lab:'Discontent',ft:'A discontented bloc',h:'Why the peoples rose',p:'The peoples of the bloc were tired of authoritarian rule, economic misery and low living standards, and saw how much better people lived in the West.',w:'In 1989 communism was overthrown across the region: the ‘Autumn of Nations’.'},
 {lab:'Feb 1989',ft:'February to April 1989: the Round Table',h:'Talks with Solidarity',p:'Solidarity had survived underground. After new waves of strikes in 1988, the government had to negotiate with the opposition at a Round Table, make Solidarity legal again and hold free elections in June 1989.',w:'Poland led the way for the whole bloc.'},
 {lab:'June 1989',ft:'June 1989: the elections',h:'Solidarity wins',p:'Some seats were still reserved for the communists, but Solidarity won almost every seat it was allowed to contest, and the communists lost their majority.',w:'The voters had judged communism.'},
 {lab:'Aug 1989',ft:'August 1989: a non-communist prime minister',h:'Mazowiecki',p:'Tadeusz Mazowiecki of Solidarity became prime minister of a coalition: the first non-communist-led government in Eastern Europe since 1948.',w:'And Moscow accepted it.'},
 {lab:'1990–91',ft:'1990 to 1991: Wałęsa, and free elections',h:'A democracy',p:'In December 1990 Lech Wałęsa was elected president of Poland, and in October 1991 entirely free parliamentary elections completed the change to a Western-style democracy.',w:'From shipyard strike to presidency in ten years.'}];
chain(sl,steps,i=>{
 if(i===0||i===4){G.map(vEu,COLD(i===4?{pol:FREE}:{}),BCW,M.mk('moscow','Moscow','r','cap')+M.mk('warsaw','Warsaw','r','cap big')+M.lab(vEu,[19,51.4],'Poland','tag')+(i===0?M.lab(vEu,[22,46.8],'choose your own path','tag sm'):''));return}
 let s=sheetD(),L=[];
 if(i===1){s+=tower(160,400,1.1)+coins(360,390,2,'#c9c0a8')+bread(360,300,.8)+arr('M460,250H560','#2f6b3a',6,'ahg')+factory(620,380,.7);L=[[160,80,'repression','yr'],[360,80,'poverty','yr'],[600,80,'the West','yr']]}
 if(i===2){s+=`<ellipse cx="360" cy="270" rx="200" ry="80" fill="#a8845a" stroke="${INK}" stroke-width="3"/>`;[[220,'#3a3a40'],[300,'#3a3a40'],[420,'#c4271c'],[500,'#c4271c']].forEach(([x,c])=>s+=suit(x,250,1,{coat:c}));L=[[260,120,'government','sm'],[460,120,'Solidarity','sm red'],[360,400,'the Round Table, 1989','sm']]}
 if(i===3){s+=bar(250,130,340,50,161,161,'#c4271c')+bar(250,240,340,50,99,100,'#c4271c');L=[[235,155,'free seats in the Sejm','sm l2'],[600,155,'161 of 161','sm l'],[235,265,'Senate','sm l2'],[600,265,'99 of 100','sm l'],[360,70,'Solidarity’s share of the seats it could fight','yr'],[360,380,'June 1989','sm']]}
 if(i===5){s+=man(220,390,1.8,{coat:'#4a5560',mo:true})+ballot(500,360,1.3,'#c4271c');L=[[220,80,'Wałęsa, president 1990','yr'],[500,80,'free elections, 1991','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 47: Hungary opens; the Wall falls ---------- */
{
const sl=$('#s47'),G=stage(47);
const vC=vE(15,50,880,700),vG2=vE(12.5,52,420,340);
const steps=[
 {lab:'1989',ft:'1989: Hungary changes peacefully',h:'A republic',p:'Hungary followed Poland with round-table talks. In October 1989 parliament passed laws for multiparty elections and a directly elected president, guaranteed civil rights, and turned the People’s Republic into the Republic of Hungary. The communist party dissolved itself.',w:'Soviet troops left Hungary in 1990 and 1991.'},
 {lab:'May 1989',ft:'From May 1989: a hole in the Iron Curtain',h:'The border opens',p:'In May 1989 Hungary began removing its border fence with Austria. Thousands of East Germans travelled to Hungary and escaped to the West.',w:'The Iron Curtain had a hole in it.'},
 {lab:'Honecker',ft:'East Germany: Honecker says no',h:'Banning Soviet magazines',p:'East Germany’s hard-line leader, Erich Honecker, refused Soviet-style reforms and even banned Soviet publications as dangerously subversive. The government restricted travel to Hungary.',w:'East Germans would not be kept in.'},
 {lab:'Autumn',ft:'Autumn 1989: Leipzig and Dresden',h:'The streets fill',p:'Demonstrations spread through Dresden, Leipzig and other cities, demanding freedom, the right to emigrate, Honecker’s resignation, legal opposition and an end to communism.',w:'The ruling party gave way.'},
 {lab:'Oct 1989',ft:'October 1989: Honecker goes',h:'Krenz',p:'In mid-October the ruling party, the SED, replaced Honecker with Egon Krenz.',w:'Too little, too late.'},
 {lab:'9 Nov',ft:'9 November 1989: the Wall opens',h:'The Berlin Wall falls',p:'On 9 November 1989 the government ended travel restrictions and opened the Berlin Wall. Hundreds of thousands of people streamed through, hacked at the Wall with hammers and celebrated with West Berliners.',w:'The symbol of the Cold War had fallen.'},
 {lab:'1990',ft:'1990: one Germany',h:'Unification',p:'In March 1990 East Germans voted in their first free elections since 1933, and the SED was routed. A monetary union followed in July, and on 3 October 1990 East Germany joined the Federal Republic.',w:'In December 1990 Helmut Kohl won the first elections of united Germany.'}];
chain(sl,steps,i=>{
 if(i===0||i===1){G.map(vC,COLD({hun:i?FOCUS:FREE,aut:i?WESTF:PALE}),BCW+(i===1?go(G.m,[[13.4,52.3],[15.8,49.6],[18.0,47.9],[16.6,48.1]],'',true):''),M.mk('budapest','Budapest','r','cap')+M.mk('berlin','East Berlin','r')+(i===1?M.mk('sopron','open border','l','agg'):'')+M.lab(vC,[19.4,46.6],'Hungary','tag sm'));return}
 if(i===3){G.map(vG2,COLD({gdr:FOCUS}),BCW,M.mk('leipzig','Leipzig','l','agg')+M.mk('dresden','Dresden','r','agg')+M.mk('berlin','East Berlin','r','cap')+M.lab(vG2,[12,53.3],'East Germany','tag sm'));return}
 if(i===6){G.map(vC,COLD({frg:FREE,gdr:FREE}),M.bl('b91'),M.mk('berlin','Berlin','r','cap big')+M.mk('bonn','Bonn','l')+M.lab(vC,[9.5,51.0],'Germany','tag'));return}
 let s=sheetD(),L=[];
 if(i===2){s+=suit(200,390,1.8,{coat:'#3a3a40',specs:true})+news(480,250,1.5,1);L=[[200,80,'Honecker','yr'],[480,80,'Soviet magazines banned','yr']]}
 if(i===4){s+=suit(200,390,1.7,{specs:true})+cross(200,250,55,9)+suit(500,390,1.7);L=[[200,80,'Honecker','yr'],[500,80,'Krenz','yr']]}
 if(i===5){s+=wallB(80,640,380,120);[[140,'#4a5560',1],[220,'#7a2a18',1],[300,'#2f6b3a',1],[430,'#3a3a40',1],[520,'#8a63a8',1]].forEach(([x,c])=>s+=man(x,250,1.1,{coat:c,arms:'up'}));L=[[360,70,'9 November 1989','yr red'],[360,330,'the Berlin Wall','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 48: the Velvet Revolution ---------- */
{
const sl=$('#s48'),G=stage(48);
const vC=vE(17.5,49.6,520,400);
const steps=[
 {lab:'1980s',ft:'Czechoslovakia in trouble',h:'Next in line',p:'Czechoslovakia, one of the most successful economies of Eastern Europe, had run into trouble by the 1980s. The turmoil in East Germany spilled over the border.',w:'The ground for revolution was ready.'},
 {lab:'17 Nov',ft:'17 November 1989: the students march',h:'A march in Prague',p:'Students marched in Prague to mark fifty years since the Nazis crushed a student protest in 1939. The police broke up the march, and demonstrations spread across the country.',w:'The Velvet Revolution began.'},
 {lab:'19 Nov',ft:'19 November 1989: Civic Forum',h:'Havel',p:'Václav Havel, a playwright and co-author of Charter 77, founded Civic Forum to unite the opposition.',w:'A dissident became the revolution’s leader.'},
 {lab:'27 Nov',ft:'27 November 1989: a general strike',h:'The country stops',p:'A general strike demanded free elections and an end to one-party rule. The government had to negotiate.',w:'The communists gave up power.'},
 {lab:'29 Dec',ft:'29 December 1989: President Havel',h:'From prison to the castle',p:'Havel was chosen interim president on 29 December 1989. The first free elections since 1946 followed in June 1990, and Havel was elected president.',w:'Democracy, and a market economy, followed.'},
 {lab:'June 1991',ft:'June 1991: the Soviet troops leave',h:'Free of the bloc',p:'The last Soviet troops left Czechoslovakia in June 1991.',w:'Twenty-three years after the invasion of 1968.'},
 {lab:'1993',ft:'1 January 1993: the Velvet Divorce',h:'Two states',p:'On 1 January 1993 Czechoslovakia divided peacefully into the Czech Republic and Slovakia.',w:'Bloodless like the revolution: the ‘Velvet Divorce’.'}];
chain(sl,steps,i=>{
 if(i===0){G.map(vC,COLD({cssr:FOCUS}),BCW,M.mk('prague','Prague','r','cap big')+M.lab(vC,[17.5,49.2],'Czechoslovakia','tag'));return}
 if(i===5){G.map(vC,COLD({cssr:FREE}),BCW+go(G.m,[[17.6,49.4],[24,50.2]]),M.mk('prague','Prague','r','cap')+M.lab(vC,[17.5,48.8],'Czechoslovakia','tag'));return}
 if(i===6){G.map(vC,E91({cz:FREE,sk:'#e8d49a'}),B91,M.mk('prague','Prague','l','cap')+M.mk('bratislava','Bratislava','l','cap')+M.lab(vC,[15.6,49.2],'Czech Republic','tag sm')+M.lab(vC,[20.0,49.0],'Slovakia','tag sm'));return}
 let s=sheetD(),L=[];
 if(i===1){[120,180,240,300].forEach(x=>s+=man(x,390,1.2,{coat:['#4a5560','#7a2a18','#2f6b3a','#3a3a40'][x%4]}));s+=man(520,390,1.4,{coat:'#3a4a6a',hat:'cap',hatc:'#2a2a2e'})+man(600,390,1.4,{coat:'#3a4a6a',hat:'cap',hatc:'#2a2a2e'});L=[[210,80,'students','yr'],[560,80,'police','yr']]}
 if(i===2){s+=man(220,390,1.9,{coat:'#3a3a40',mo:'#6b4a2e',hair:'#8a6a4a'})+sheet(480,250,1.5);L=[[220,80,'Václav Havel','yr'],[480,80,'Civic Forum','yr']]}
 if(i===3){for(let j=0;j<9;j++)s+=worker(90+j*66,390,1.05,{arms:j%2?'up':'down'});s+=factory(150,230,.6,true)+factory(570,230,.6,true);L=[[360,80,'general strike','yr']]}
 if(i===4){s+=man(360,390,2,{coat:'#3a3a40',mo:'#6b4a2e',hair:'#8a6a4a',sash:'#2f4f93'});L=[[360,80,'President Havel','yr'],[360,420,'29 December 1989','sm']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 49: Bulgaria, Albania and Romania ---------- */
{
const sl=$('#s49'),G=stage(49);
const vB=vE(23,43.5,820,620);
const steps=[
 {lab:'Nov 1989',ft:'November 1989: Zhivkov ousted',h:'Bulgaria',p:'In Bulgaria the communist leader Todor Zhivkov, in power since 1954, was ousted by his own Politburo under pressure for reform.',w:'A palace coup opened the way to change.',k:'bgr'},
 {lab:'June 1990',ft:'June 1990: Bulgaria votes',h:'Free elections',p:'Round-table talks agreed a transition to democracy, and free elections were held in June 1990. The Bulgarian Socialist Party, the renamed communists, won.',w:'Bulgaria changed without bloodshed.',k:'bgr'},
 {lab:'Dec 1990',ft:'December 1990: students in Tirana',h:'Albania',p:'Albania, communist since 1945, was the poorest and most backward country in Europe. Students demonstrated for reform in Tirana in December 1990, and protests spread to other cities.',w:'Even the most closed state in Europe opened.',k:'alb'},
 {lab:'Mar 1992',ft:'March 1992: Albania’s communists lose',h:'A non-communist government',p:'In free elections in March 1992 a non-communist government came to power in Albania.',w:'Albania’s long isolation ended.',k:'alb'},
 {lab:'Ceaușescu',ft:'Romania under Ceaușescu',h:'The harshest regime',p:'Nicolae Ceaușescu, in power since 1965, ran the most brutal regime in the bloc. His secret police crushed all dissent. To pay off foreign debt in the 1980s he exported food and goods, leaving Romanians short of food, fuel and medicine.',w:'Misery bred unrest.',k:'rou'},
 {lab:'16 Dec',ft:'16 December 1989: Timișoara',h:'Revolution begins',p:'The revolution began in Timișoara on 16 December 1989 and spread across the country. The army refused to fire on the protesters and joined them.',w:'Here, unlike elsewhere, many people died.',k:'rou'},
 {lab:'25 Dec',ft:'25 December 1989: the Ceaușescus executed',h:'A bloody end',p:'Ceaușescu and his wife Elena, the deputy prime minister, were captured trying to flee, tried by a military court and shot on 25 December 1989.',w:'Forty-two years of communist rule in Romania were over.',k:'rou'}];
chain(sl,steps,i=>{
 const k=steps[i].k,lab={bgr:['sofia','Sofia',[25.6,42.6],'Bulgaria','l'],alb:['tirana','Tirana',[20.0,40.3],'Albania','r'],rou:[i===5?'timisoara':'bucharest',i===5?'Timișoara':'Bucharest',[24.5,47.2],'Romania','r']}[k];
 G.map(vB,COLD({[k]:i===1||i===3||i===6?FREE:FOCUS}),BCW,M.mk(lab[0],lab[1],lab[4],'cap big')+M.lab(vB,lab[2],lab[3],'tag'));
});
}

/* ---------- slide 50: Tito's Yugoslavia ---------- */
{
const sl=$('#s50'),G=stage(50);
const vY=vE(19,43.8,620,500);
const RC={svn:'#a7d1b0',hrv:'#e8d49a',bih:'#cbb8e0',srb:'#e6a58c',mne:'#f0c9a8',mkd:'#c9d6a0',kos:'#f3cdbd',voj:'#f3cdbd'};
const steps=[
 {lab:'1918',ft:'1918: the land of the South Slavs',h:'A new state',p:'Yugoslavia, the ‘land of the South Slavs’, became an independent state after the First World War.',w:'A state of many peoples from the start.',m:0},
 {lab:'Republics',ft:'Six republics and two provinces',h:'A federation',p:'Socialist Yugoslavia was a federation of six republics: Serbia, Croatia, Montenegro, Slovenia, Bosnia-Herzegovina and Macedonia. Two provinces of Serbia, Kosovo and Vojvodina, were self-governing, to protect their Albanians and Magyars.',w:'Each nation had its own republic, or province.',m:1},
 {lab:'1941–45',ft:'1941 to 1945: Tito’s partisans',h:'Resistance',p:'In the Second World War its peoples fought a heroic resistance against the Nazi occupation under Josip Broz Tito, who made Yugoslavia a socialist country after the war.',w:'Tito’s communists freed their country largely by themselves.',m:2},
 {lab:'National',ft:'National communism, outside the Warsaw Pact',h:'Its own road',p:'Yugoslavia was ruled by its Communist Party, but stayed outside the Warsaw Pact and followed its own ‘national communism’. Under Tito it was stable, grew fast and was a founder of the Non-Aligned Movement.',w:'Proof that there were ‘different roads to socialism’.',m:3},
 {lab:'1980',ft:'After 1980: crisis',h:'Rich north, poor south',p:'After Tito died in 1980 came high inflation, huge foreign debt, unemployment and low productivity. Wealthier Slovenia and Croatia resented paying for wasteful projects in the poorer south and east.',w:'For them, independence meant prosperity.',m:4}];
chain(sl,steps,i=>{
 const m=steps[i].m;
 if(m===0){G.map(vY,EU({yu:'#e6a58c'}),B23,M.mk('belgrade','Belgrade','r','cap big')+M.lab(vY,[18,44.2],'Yugoslavia','tag'));return}
 if(m===1){G.map(vY,COLD(RC),M.bl('b91'),M.mk('belgrade','','r','cap')+M.lab(vY,[14.6,46.3],'Slovenia','tag sm')+M.lab(vY,[15.6,45.2],'Croatia','tag sm')+M.lab(vY,[17.8,44.0],'Bosnia','tag sm')+M.lab(vY,[21.0,43.9],'Serbia','tag sm')+M.lab(vY,[18.3,42.4],'Montenegro','tag sm')+M.lab(vY,[21.8,41.4],'Macedonia','tag sm')+M.lab(vY,[21.4,42.8],'Kosovo','tag sm')+M.lab(vY,[20.0,45.6],'Vojvodina','tag sm'));return}
 if(m===2){G.map(vY,EU({yu:'#e6a58c',de2:GERF,de39:GERF,at:GERF,it2:'#c9ccd4'}),B23,M.mk('belgrade','Belgrade','r','cap')+M.lab(vY,[18,44.2],'Yugoslavia','tag'));return}
 if(m===3){G.map(vE(20,48,1300,1000),COLD({yug:'#e8d49a'}),BCW,M.mk('belgrade','Belgrade','r','cap big')+M.mk('moscow','Moscow','r','cap')+M.lab(vE(20,48,1300,1000),[19,42.5],'Yugoslavia','tag'));return}
 G.map(vY,COLD({svn:FREE,hrv:FREE,bih:'#f0c9a8',srb:'#f0c9a8',mne:'#f0c9a8',mkd:'#f0c9a8',kos:'#f0c9a8',voj:'#f0c9a8'}),M.bl('b91'),M.lab(vY,[15.6,45.8],'richer north','tag sm')+M.lab(vY,[20.8,42.6],'poorer south','tag sm'));
});
}

/* ---------- slides 51 to 59: the break-up, why it happened, the legacy and the recall cards ---------- */

/* ---------- slide 51: Yugoslavia breaks up ---------- */
{
const sl=$('#s51'),G=stage(51);
const vY=vE(19,43.8,620,500),vEu=vE(18,49,1500,1150);
const RC={svn:'#cbb8e0',hrv:'#e8d49a',bih:'#c9d6a0',srb:'#e6a58c',mne:'#f0c9a8',mkd:'#b8d0c0'};
const steps=[
 {lab:'Split',ft:'Two visions of Yugoslavia',h:'Looser or tighter?',p:'The communist leadership split: Croatia and Slovenia wanted a looser, decentralised federation, while Serbia wanted a more centralised one, to protect the interests of Serbs everywhere.',w:'The federation could not satisfy both.'},
 {lab:'Kosovo',ft:'Kosovo and the quarrels of peoples',h:'Peoples apart',p:'Quarrels grew between Serbs, Croats, Albanians, Bosniaks and Slovenes. The Albanians of Kosovo demanded a republic of their own, which the Serbs strongly opposed.',w:'Old ethnic hatreds came back to life.'},
 {lab:'1989–90',ft:'1989 to 1990: the world changes',h:'No outside glue',p:'The fall of communism in Eastern Europe and the unification of Germany fuelled discontent. With the Soviet threat gone, nationalists grew bolder, and the West lost interest in Yugoslavia as a buffer between the blocs.',w:'Nothing from outside held Yugoslavia together any longer.'},
 {lab:'1990',ft:'1990: free elections',h:'The communists lose',p:'Free elections in 1990 brought non-communist governments to power in the republics.',w:'Nationalists won in most republics.'},
 {lab:'June 1991',ft:'June 1991: Slovenia and Croatia leave',h:'Independence',p:'Slovenia and Croatia declared independence in June 1991.',w:'Fighting broke out at once, worst in Croatia.'},
 {lab:'1991–92',ft:'1991 to 1992: Macedonia and Bosnia',h:'More republics leave',p:'Macedonia declared independence later in 1991, and Bosnia and Herzegovina in March 1992.',w:'Bosnia, where Serbs, Croats and Bosniaks lived side by side, became the scene of the worst war.'},
 {lab:'April 1992',ft:'April 1992: the end of Yugoslavia',h:'A new, smaller Yugoslavia',p:'In April 1992 Serbia and Montenegro formed a new, smaller Federal Republic of Yugoslavia. The break-up brought the bitter Yugoslav Wars.',w:'Yet another ‘Balkanisation’, and the bloodiest of the break-ups of 1989 to 1992.'}];
chain(sl,steps,i=>{
 if(i===2){G.map(vEu,COLD({yug:FOCUS,gdr:FREE,pol:FREE,cssr:FREE,hun:FREE,rou:FREE,bgr:FREE}),BCW,M.lab(vEu,[19.5,43.5],'Yugoslavia','tag')+M.lab(vEu,[20,51.5],'communism gone','tag sm'));return}
 let o={},lb='';
 if(i===0){o={svn:FREE,hrv:FREE,srb:FOCUS,mne:FOCUS,kos:FOCUS,voj:FOCUS};lb=M.lab(vY,[15.6,45.6],'looser','tag')+M.lab(vY,[21.0,43.9],'tighter','tag')}
 if(i===1){o={kos:FOCUS,srb:'#f0c9a8',voj:'#f0c9a8'};lb=M.lab(vY,[21.4,42.6],'Kosovo','tag')+M.lab(vY,[21.0,44.2],'Serbia','tag sm')}
 if(i===3){o=RC;lb=M.lab(vY,[18,44.0],'six republics','tag')}
 if(i>=4){o={svn:FREE,hrv:FREE};if(i>=5){o.mkd=FREE;o.bih=FREE}if(i===6){o.srb=FOCUS;o.mne=FOCUS}
  lb=M.lab(vY,[14.6,46.3],'Slovenia','tag sm')+M.lab(vY,[15.6,45.2],'Croatia','tag sm')+(i>=5?M.lab(vY,[17.6,44.2],'Bosnia','tag sm')+M.lab(vY,[21.8,41.4],'Macedonia','tag sm'):'')+(i===6?M.lab(vY,[21.2,43.1],'Serbia and Montenegro','tag sm'):'')}
 G.map(vY,COLD(o),M.bl('b91'),M.mk('belgrade','Belgrade','r','cap')+lb);
});
}

/* ---------- slide 52: the republics break away; the coup ---------- */
{
const sl=$('#s52'),G=stage(52);
const vU=vE(32,52,1450,1150),vBa=vE(24.5,57,520,420),vC=vE(36,47,820,640);
const SR={ru91:'#e6a58c',ua91:'#e8d49a',by:'#a7d1b0',md:'#cbb8e0',lt:'#f0c9a8',lv:'#c9d6a0',ee:'#e0b8c8',geo:'#d6c29a',arm:'#b8d0c0',aze:'#e8c4a0',kaz:'#d0b0d8'};
const steps=[
 {lab:'Republics',ft:'Fifteen republics, a hundred nationalities',h:'A union of nations',p:'The Soviet Union was a union of 15 republics, each with its own parliament, and more than a hundred nationalities. Russians were the largest; in the other fourteen republics, other peoples were the majority.',w:'Many had been conquered by the Tsars, or annexed after 1917.'},
 {lab:'1989',ft:'1989: the republics stir',h:'Moscow’s grip loosens',p:'Gorbachev’s reforms weakened the centre’s control, and the fall of communism in Eastern Europe in 1989 encouraged many republics to seek independence.',w:'By 1990 it was clear the union could not continue as it was.'},
 {lab:'Mar 1990',ft:'March 1990: Lithuania leads',h:'The Baltic republics',p:'In March 1990 Lithuania declared its independence, and Estonia and Latvia followed. The three had been annexed by the Soviet Union in 1940.',w:'The first republics to break away.'},
 {lab:'1991',ft:'1991: a new union treaty',h:'A looser union',p:'To prevent a break-up, Gorbachev negotiated a new treaty with the leaders of the republics, for a decentralised union with more power for the republics.',w:'The hardliners saw it as the end of the Soviet Union.'},
 {lab:'19 Aug',ft:'19 August 1991: the coup',h:'Gorbachev held prisoner',p:'On 19 August 1991, the day before the treaty was to be signed, hard-line communists declared a state of emergency and held Gorbachev and his family under house arrest at his holiday home at Foros, in the Crimea.',w:'They expected the people to support them.'},
 {lab:'Yeltsin',ft:'Yeltsin faces down the plotters',h:'Resistance in Moscow',p:'The plotters failed to arrest Boris Yeltsin, President of the Russian republic. He rallied resistance from the Russian parliament building in Moscow, and most of the public, and even the army, opposed the coup.',w:'Yeltsin, not Gorbachev, became the hero of the hour.'},
 {lab:'21 Aug',ft:'21 August 1991: the coup collapses',h:'The party disgraced',p:'On 21 August the coup leaders gave up and were arrested. Gorbachev resigned as General Secretary of the Communist Party, and its activities were suspended.',w:'A party that took power by a coup in 1917 collapsed after another coup in 1991.'}];
chain(sl,steps,i=>{
 if(i<2){G.map(vU,E91(i===0?SR:Object.fromEntries(Object.keys(SR).map(k=>[k,k==='ru91'?RUSF:FOCUS]))),B91,M.mk('moscow','Moscow','r','cap')+M.lab(vU,[42,58],'Russia','tag')+(i===0?M.lab(vU,[31,49.2],'Ukraine','tag sm')+M.lab(vU,[28,53.4],'Belarus','tag sm'):M.lab(vU,[30,50],'the republics stir','tag sm')));return}
 if(i===2){G.map(vBa,E91({ru91:RUSF,by:RUS2,lt:FOCUS,lv:FOCUS,ee:FOCUS}),B91,M.mk('vilnius','Vilnius','r','cap big')+M.mk('riga','Riga','l','cap')+M.mk('tallinn','Tallinn','r','cap')+M.lab(vBa,[23.5,55.4],'Lithuania','tag sm')+M.lab(vBa,[26.6,56.6],'Latvia','tag sm')+M.lab(vBa,[25.8,58.7],'Estonia','tag sm'));return}
 if(i===4){G.map(vC,E91({ru91:RUSF,ua91:'#e8d49a'}),B91,M.mk('foros','Foros: Gorbachev held','r','agg big'));return}
 let s=sheetD(),L=[];
 if(i===3){s+=gorby(150,390,1.5)+desk(400,320,300);[310,370,430,490].forEach(x=>s+=suit(x,300,1));s+=sheet(400,220,.9);L=[[150,80,'Gorbachev','yr'],[400,80,'the republics’ leaders','yr']]}
 if(i===5){s+=tank(320,360,1.4,'#6b7552')+man(320,250,1.3,{coat:'#3a3a40',hair:'#d9d2bf',arms:'one'})+palace(590,380,.42,'#f1ebdd');L=[[300,80,'Yeltsin on a tank','yr'],[590,250,'parliament','sm']]}
 if(i===6){s+=redflag(220,130,1)+cross(270,220,60,10)+gorby(530,390,1.6);L=[[230,80,'party suspended','yr'],[530,80,'Gorbachev resigns','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}

/* ---------- slide 53: December 1991 ---------- */
{
const sl=$('#s53'),G=stage(53);
const C15=['#e6a58c','#e8d49a','#a7d1b0','#cbb8e0','#f0c9a8','#c9d6a0','#e0b8c8','#d6c29a','#b8d0c0','#e8c4a0','#d0b0d8','#f2d6a8','#b9c6a5','#e6b7a5','#c8c0e0'];
const AA=['rus','ukr','blr','mda','kaz','uzb','tkm','kgz','tjk','arm','aze'];
const steps=[
 {lab:'1 Dec',ft:'1 December 1991: Ukraine votes to leave',h:'Ukraine',p:'In a referendum on 1 December 1991, 90 per cent of the voters of Ukraine, the second largest republic, chose independence.',w:'Without Ukraine, there could be no union.'},
 {lab:'8 Dec',ft:'8 December 1991: the Belavezha Accords',h:'Three Slav republics',p:'The leaders of Russia, Ukraine and Belarus met in a forest lodge in Belarus and signed the Belavezha Accords, founding the Commonwealth of Independent States and dissolving the USSR.',w:'Gorbachev was not consulted.'},
 {lab:'21 Dec',ft:'21 December 1991: Alma-Ata',h:'Eleven republics',p:'At Alma-Ata, in Kazakhstan, the leaders of eleven republics signed the founding declarations of the Commonwealth of Independent States.',w:'The Baltic states and Georgia stayed out.'},
 {lab:'25 Dec',ft:'25 December 1991: Gorbachev resigns',h:'The Soviet Union ends',p:'On 25 December 1991 Gorbachev resigned as president, the red flag was lowered over the Kremlin, and the Soviet Union ceased to exist.',w:'Sixty-nine years after its founding.'},
 {lab:'Fifteen',ft:'Fifteen independent states',h:'The successors',p:'Fifteen independent states took the Soviet Union’s place: Armenia, Azerbaijan, Belarus, Estonia, Georgia, Kazakhstan, Kyrgyzstan, Latvia, Lithuania, Moldova, Tajikistan, Turkmenistan, Ukraine, Uzbekistan and Russia.',w:'The largest of them, Russia, was still the largest country in the world.'},
 {lab:'UN',ft:'Russia takes the Soviet seat',h:'At the United Nations',p:'The Russian Federation took over the Soviet Union’s membership of the United Nations and its permanent seat on the Security Council.',w:'Russia became the Soviet Union’s heir.'}];
chain(sl,steps,i=>{
 if(i===3){let s=sheetD()+kremlin(300,400,1.3)+`<path d="M520,390V100" stroke="#5b4a3a" stroke-width="6"/><path d="M520,330Q560,320 600,334V384Q560,370 520,380Z" fill="${RDF}" stroke="${INK}" stroke-width="2"/>`+arr('M560,180V280','#9b2c12',5,'ahr');G.dia(DW,DH,s,labs([[300,70,'the Kremlin','yr'],[560,70,'the red flag lowered','yr']]));return}
 let fill;
 if(i===0)fill=RU.rg('su45',RUS2)+RU.rg('ukr',FOCUS);
 else if(i===1)fill=RU.rg('su45',RUS2)+['rus','ukr','blr'].map(k=>RU.rg(k,FOCUS)).join('');
 else if(i===2)fill=RU.rg('su45',RUS2)+AA.map(k=>RU.rg(k,FOCUS)).join('');
 else if(i===4)fill=SOV15.map((k,j)=>RU.rg(k,C15[j])).join('');
 else fill=RU.rg('su45',RUS2)+RU.rg('rus',RUSF);
 G.rus(VUSSR,fill+RNB({}),RU.bl(),(i===0?RU.mk('kiev','Kiev','b','cap'):'')+(i===1?RU.mk('minsk','Belarus','b'):'')+(i===2?RU.mk('almaty','Alma-Ata','r','cap'):'')+(i===5?RU.mk('moscow','Moscow','r','cap')+RU.lab(VUSSR,[100,64],'Russian Federation','tag'):'')+(i===4?RU.lab(VUSSR,[100,64],'Russia','tag')+RU.lab(VUSSR,[67,48],'Kazakhstan','tag sm'):''));
});
}

/* ---------- slides 54 to 57: why the Soviet Union collapsed ---------- */
const causeD=(rows,hi,title)=>{let s=sheetD(),L=[[360,62,title,'yr']];rows.forEach((t,j)=>{const y=120+j*Math.min(64,300/rows.length*1.05),on=j===hi;s+=box(360,y,480,48,on?'#f6c9b5':'#fbf7ee');L.push([360,y,t,on?'sm red':'sm'])});return [s,L]};
{
const sl=$('#s54'),G=stage(54);
const steps=[
 {lab:'Many causes',ft:'A great event with many causes',h:'Next to the world wars',p:'Next to the two world wars, the break-up of the Soviet Union was the great event of the century. It began with Eastern Europe leaving the Soviet bloc, and ended with the union itself breaking up in 1991.',w:'No single cause explains it: there were many, internal and external.'},
 {lab:'Glasnost',ft:'Reform opens the floodgates',h:'Reforms that ran out of control',p:'Gorbachev knew the institutions were failing. But instead of renewing communism, his reforms opened the whole Soviet system to criticism. With glasnost the party lost its grip on the media, and people lost faith in the system.',w:'The party’s social base eroded.'},
 {lab:'Sinatra',ft:'From the Brezhnev Doctrine to the ‘Sinatra Doctrine’',h:'‘My Way’',p:'Gorbachev replaced the Brezhnev Doctrine with what was jokingly called the Sinatra Doctrine, after the song My Way: the Warsaw Pact states could go their own way. Communist governments fell across Eastern Europe in 1989.',w:'The upheaval echoed inside the Soviet Union.'},
 {lab:'Baltic',ft:'National movements awaken',h:'From protest to independence',p:'National consciousness revived in the republics. Mass peaceful protests, as in the Baltic states, grew into independence movements.',w:'The pace of break-up quickened.'},
 {lab:'Split',ft:'A party split down the middle',h:'Radicals and conservatives',p:'Radicals such as Boris Yeltsin, the Moscow party leader, demanded drastic reforms; traditional communists such as Yegor Ligachev thought the changes went too far. Gorbachev was caught between them.',w:'The party split at the most dangerous moment.'}];
const ROWS=['reform and glasnost','the ‘Sinatra Doctrine’','national movements','a divided party'];
chain(sl,steps,i=>{const [s,L]=causeD(ROWS,i-1,'political causes');G.dia(DW,DH,s,labs(L))});
}
{
const sl=$('#s55'),G=stage(55);
const steps=[
 {lab:'Weaknesses',ft:'A system with built-in weaknesses',h:'An economy in decline',p:'The command economy killed local initiative, the stress on heavy industry left shops short of consumer goods, and the focus on space and defence research left the rest of technology behind.',w:'The system could no longer deliver.'},
 {lab:'Oil',ft:'The 1980s: oil prices fall',h:'Less money from abroad',p:'The Soviet Union was one of the world’s largest producers of oil and natural gas, and their export had driven its growth. When oil prices fell in the 1980s, the money from abroad dried up.',w:'The crisis deepened.'},
 {lab:'Inflation',ft:'Strikes, shortages and printed money',h:'Inflation',p:'Labour unrest, shortages and hoarding became everyday. Higher wages were paid with printed money, and prices spiralled.',w:'The rouble lost its value.'},
 {lab:'Half-reforms',ft:'Reforms not radical enough',h:'Half measures',p:'Price controls and state ownership of most industry stayed. Subsidies for consumer prices and for loss-making firms swelled government spending, the anti-alcohol campaign cut tax revenues, and the republics began keeping their taxes for themselves.',w:'Reform made the economy worse before it could make it better.'},
 {lab:'Queues',ft:'Long queues, and miners on strike',h:'Disillusion',p:'Soap, washing powder, televisions and food ran short, and long queues formed in the cities. In 1989 coal miners in Siberia went on strike against scarcity and poverty, and strikes spread to other mining and industrial centres.',w:'People blamed Gorbachev’s reforms.'},
 {lab:'No fear',ft:'The fear is gone',h:'‘Killing the fear’',p:'Under glasnost people could voice their anger openly. As one observer put it, Gorbachev dealt the final blow by killing the people’s fear: the fear left over from Stalin’s times that had held the country together.',w:'Without fear, the system had no hold.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=factory(150,380,1)+`<rect x="300" y="200" width="140" height="180" fill="#e8d49a" stroke="${INK}" stroke-width="3"/>`+cross(370,290,40,8)+missile(580,390,1.1);L=[[150,80,'heavy industry','yr'],[370,80,'empty shops','yr'],[580,80,'defence first','yr']]}
 if(i===1){s+=barrel(220,380,1.6)+arr('M330,180L450,330','#9b2c12',7,'ahr')+coins(560,380,2);L=[[220,80,'oil and gas','yr'],[560,80,'less money','yr']]}
 if(i===2){s+=worker(150,390,1.5,{arms:'up'})+coins(330,380,9,'#d9c27a')+`<path d="M450,380L520,300L580,250L640,140" fill="none" stroke="#c4451c" stroke-width="8" stroke-linecap="round"/>`;L=[[150,80,'strikes','yr'],[330,80,'printed money','yr'],[560,80,'prices soar','yr']]}
 if(i===3){[['price controls',130],['subsidies',260],['less alcohol tax',390],['republics keep taxes',520]].forEach(([t,y],j)=>{});[['price controls',170,170],['subsidies',550,170],['alcohol tax cut',170,320],['republics keep taxes',550,320]].forEach(([t,x,y])=>{s+=box(x,y,240,90,'#fbf7ee');L.push([x,y,t,'sm'])});L.push([360,80,'half-reforms','yr'])}
 if(i===4){for(let j=0;j<8;j++)s+=(j%2?baba:worker)(110+j*62,390,1.05);s+=`<rect x="600" y="210" width="80" height="180" fill="#e8d49a" stroke="${INK}" stroke-width="3"/>`;L=[[360,80,'queues for soap and food','yr'],[640,420,'empty','sm']]}
 if(i===5){s+=stalin(200,390,1.4)+cross(200,250,50,8)+man(470,390,1.6,{arms:'up'})+man(560,390,1.6,{arms:'up',coat:'#7a2a18'});L=[[200,80,'the fear of Stalin’s times','yr'],[515,80,'gone','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}
{
const sl=$('#s56'),G=stage(56);
const steps=[
 {lab:'SDI',ft:'1983: Reagan’s ‘Star Wars’',h:'The arms race',p:'Soviet military spending rose still faster in answer to President Reagan’s Strategic Defense Initiative. Even when the economy stagnated, the military was kept well funded.',w:'The Soviet Union could not afford the race.'},
 {lab:'The cost',ft:'Arms instead of goods',h:'A balance of power, at a price',p:'Spending on arms and space research kept the balance of power in the Cold War, but diverted huge resources from productive and essential sectors.',w:'The people paid for parity with America.'},
 {lab:'Afghanistan',ft:'Afghanistan, ‘the graveyard of empires’',h:'A quagmire',p:'Ten years of occupation cost the Soviet Union heavily in lives, money and morale, and strengthened the forces pulling the union apart.',w:'The army returned defeated.'},
 {lab:'Brothers',ft:'A war on their own kin',h:'Tajiks, Uzbeks and Balts',p:'Of Afghanistan’s three largest peoples, the Pashtuns, Tajiks and Uzbeks, the last two also lived in the Soviet Union; Soviet soldiers from Central Asia saw the war as a war on their own kin. To the Baltic republics, it was a picture of the Russian occupation of their own lands.',w:'The war fed the independence movements.'},
 {lab:'Society',ft:'Society: corruption, controls and new ideas',h:'Faith lost',p:'The Soviet public was disgusted by corruption and controls. Once glasnost and perestroika brought new ideas and opportunities, people questioned the system’s faults, and communism lost its popular base.',w:'People stopped believing.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=missile(180,390,1.2)+missile(240,390,1.2)+`<circle cx="500" cy="200" r="50" fill="#f2d27a" stroke="${INK}" stroke-width="3"/><path d="M500,250L420,380M500,250L580,380" stroke="#c4271c" stroke-width="5" stroke-dasharray="10 6"/>`;L=[[210,80,'Soviet missiles','yr'],[500,80,'Star Wars','yr']]}
 if(i===1){s+=scales(360,400,1.2,18,'#c4451c','#e8d49a');L=[[230,80,'arms','yr'],[490,80,'goods','yr']]}
 if(i===2){s+=`<path d="M100,390L230,220L330,320L450,180L620,390Z" fill="#b5a27a" stroke="${INK}" stroke-width="3"/>`+tank(360,390,.7,'#6b7552')+cross(360,360,40,8);L=[[360,80,'the graveyard of empires','yr']]}
 if(i===3){s+=soldier(200,390,1.5,{skin:'#d9b08a'})+arr('M280,280H420','#9b2c12',6,'ahr')+man(500,390,1.5,{coat:'#8a7a5a',hat:'turban',beard:'#3a2a1a'});L=[[200,80,'a Soviet Tajik or Uzbek','yr'],[500,80,'Tajiks and Uzbeks','yr']]}
 if(i===4){s+=coins(180,380,5)+cross(180,330,40,7)+news(360,250,1.4)+man(560,390,1.6,{arms:'one'});L=[[180,80,'corruption','yr'],[360,80,'new ideas','yr'],[560,80,'questions','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}
{
const sl=$('#s57'),G=stage(57);
const steps=[
 {lab:'The bloc',ft:'The cost of an empire',h:'The Cold War was too expensive',p:'Holding the bloc together cost a fortune: crushing unrest in Eastern Europe, aiding friendly states in the third world, and keeping a huge army.',w:'‘The Soviet system, in harness with communism, destroyed the Soviet economy.’'},
 {lab:'April 1986',ft:'26 April 1986: Chernobyl',h:'Disaster',p:'The reactor at Chernobyl, in Ukraine, exploded in April 1986, releasing about 400 times the fallout of the atomic bomb dropped on Hiroshima. The authorities tried to cover it up, but the world soon knew.',w:'It exposed shoddy standards and real conditions in the Soviet Union.'},
 {lab:'Credibility',ft:'A ruined credibility',h:'The façade destroyed',p:'Chernobyl destroyed the façade that everything Soviet was great, and questioned the honesty of glasnost itself. The state lost its credibility abroad and with its own newly empowered citizens; Gorbachev pushed glasnost harder.',w:'And glasnost hastened the end.'},
 {lab:'Gorbachev',ft:'Gorbachev’s own verdict',h:'The real cause?',p:'Gorbachev later said that the disaster, more than perestroika, was the real cause of the end of the Soviet Union.',w:'One accident exposed a whole system.'},
 {lab:'Nations',ft:'Internationalism against the nations',h:'Nationalism',p:'Socialist internationalism and the interests of the nations had often clashed, as in Czechoslovakia in 1968 and Poland in 1980. The fall of communism in Eastern Europe made national feeling inside the Soviet Union stronger and more radical.',w:'The reforms released long-suppressed national feelings.'},
 {lab:'1991',ft:'The republics demand their freedom',h:'The union dissolves',p:'The republics demanded more and more freedom in their internal and external affairs, until the union broke apart.',w:'The empire of the Tsars, held together by the Soviets, came apart along the lines of its nations.'}];
chain(sl,steps,i=>{
 let s=sheetD(),L=[];
 if(i===0){s+=tank(150,350,.9,'#6b7552')+coins(360,380,7)+soldier(530,390,1.2)+soldier(590,390,1.2);L=[[150,80,'crushing unrest','yr'],[360,80,'aid abroad','yr'],[560,80,'a huge army','yr']]}
 if(i===1){s+=reactor(360,400,1.5,true);L=[[360,60,'Chernobyl, April 1986','yr red'],[360,410,'400 times the fallout of Hiroshima','sm']]}
 if(i===2){s+=palace(360,330,.9,'#d9cdb4')+`<path d="M260,240L300,300L280,330M420,250L460,320" stroke="${INK}" stroke-width="4" fill="none"/>`;L=[[360,80,'the façade cracks','yr']]}
 if(i===3){s+=gorby(200,390,1.8)+reactor(500,400,1,true);L=[[200,80,'Gorbachev','yr'],[500,80,'‘the real cause’','yr']]}
 if(i===4){s+=star(360,250,70,RDF);[[130,170,'Czechoslovakia, 1968'],[590,170,'Poland, 1980']].forEach(([x,y,t])=>{s+=flag(x-45,y-30,['#fbf7ee','#2f4f93'],90,50,false);L.push([x,y+110,t,'sm red'])});L.push([360,80,'nations against internationalism','yr'])}
 if(i===5){['#e6a58c','#e8d49a','#a7d1b0','#cbb8e0','#f0c9a8','#c9d6a0','#e0b8c8','#d6c29a'].forEach((c,j)=>{const a=j*Math.PI/4;s+=box(360+Math.cos(a)*230,250+Math.sin(a)*130,110,60,c)});s+=`<circle cx="360" cy="250" r="40" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="8 8"/>`;L=[[360,250,'union','sm'],[360,70,'the republics break away','yr']]}
 G.dia(DW,DH,s,labs(L));
});
}


/* ---------- the recall cards on the years after 1945 ---------- */
 ['What did Khrushchev’s Secret Speech of 1956 do?','It condemned Stalin’s cult of personality and crimes, began the Thaw, and helped cause the split with China.'],
 ['What was the Brezhnev Doctrine?','The Soviet claim, from 1968, to a right to intervene in any communist country where socialism was in danger.'],
 ['What were perestroika and glasnost?','Perestroika: restructuring the economy and politics. Glasnost: openness and candour in government and public life.'],
 ['What happened in August 1991?','Hard-line communists tried to overthrow Gorbachev; Yeltsin and the people of Moscow faced them down, and the coup failed within three days.'],
 ['When did the Soviet Union end?','On 25 December 1991, when Gorbachev resigned; fifteen independent states took its place.'],
 ['Give four causes of the collapse of the Soviet Union.','Reforms and glasnost that ran out of control, a declining economy, the burden of the arms race and Afghanistan, Chernobyl, and nationalism in the republics.'],
