const mapKey='realLife.progression.1',baseOrder=[1,0,4,5,3,2],points=[15,30,60,100],bonus=[10,20,30,50],metals=['Bronzo','Argento','Oro','Cristallo'];
let memory={},reliable=true;
try{memory=JSON.parse(localStorage.getItem(mapKey))||{}}catch{reliable=false}
// Quando una categoria riceve discipline nuove, quelle create dal gruppo cambiano posizione: qui si spostano con i loro progressi
const aggiunteCatalogo=[[2,1,2],[3,3,2],[3,8,2],[4,3,1],[4,4,2],[4,5,1],[4,7,1]]; // [versione, categoria, quante discipline aggiunte in fondo]
if(RPG.state.catalogo!==REGOLE.versioneCatalogo){
 let create=[];try{create=JSON.parse(localStorage.getItem('realLife.forge.1'))?.jobs||[]}catch{}
 const da=RPG.state.catalogo||1,sposta={},basso=v=>nomeAttuale(v).trim().toLowerCase();
 for(const c of new Set(aggiunteCatalogo.map(v=>v[1]))){
  const nuove=aggiunteCatalogo.reduce((n,[versione,k,quante])=>n+(k===c&&versione>da?quante:0),0);if(!nuove)continue;
  const dopo=shelves[c][4].map(v=>basso(v[0])),inizio=dopo.length-nuove,prima=dopo.slice(0,inizio);
  const nomi=[basso(shelves[c][0]),...(c===8?['progetti']:[])];
  for(const v of create)if(nomi.includes(basso(v.cat)))for(const a of [prima,dopo])if(!a.includes(basso(v.branch)))a.push(basso(v.branch));
  sposta[c]=j=>j<inizio?j:prima[j]?dopo.indexOf(prima[j]):j+nuove
 }
 const slitta=(o,segno)=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>{const [c,j]=k.split(segno);return [sposta[c]&&/^\d+$/.test(j)?c+segno+sposta[c](+j):k,v]}));
 memory=slitta(memory,'_');RPG.state.completate=slitta(RPG.state.completate,':');if(RPG.state.prove)RPG.state.prove=slitta(RPG.state.prove,':');
 RPG.state.nuoviRami=[];RPG.state.catalogo=REGOLE.versioneCatalogo;RPG.save();if(Object.keys(memory).length)saveMap()
}
function saveMap(){try{localStorage.setItem(mapKey,JSON.stringify(memory))}catch{reliable=false}}
const clock=['minuti',[30,120,300,600]],dayScale=['giorni',[3,7,14,30]];
const specs={
 'Corsa':['km',[5,15,30,50],['Primi 5 km','Passo costante','Orizzonte','Atlante'],['Disegna il tuo percorso su una mappa e segna tre punti di riferimento.','Prova un itinerario diverso dal solito, al tuo ritmo.','Confronta due uscite e annota cosa ti ha fatto stare meglio.','Organizza un’uscita di gruppo con un percorso adatto a tutti.']],
 'Lettura':['libri',[1,3,6,12],['Prima pagina','Scaffale','Biblioteca','Archivista'],['Scrivi una recensione del libro in cinque righe.','Leggi un racconto di un genere che non scegli di solito.','Confronta due personaggi di libri diversi in dieci righe.','Prepara una guida di lettura con tre titoli per un amico.']],
 'Lingue':['lingue',[1,2,3,4],['Prima voce','Interprete','Ambasciatore','Poliglotta'],['Registrati mentre ti presenti per un minuto nella lingua imparata.','Descrivi lo stesso luogo in due lingue diverse.','Scrivi un dialogo breve alternando tre lingue.','Racconta la stessa storia in quattro lingue, con una versione di almeno un minuto per lingua.']],
 'Scacchi':['partite',[1,5,15,30],['Pedone','Alfiere','Torre','Regina'],['Ricostruisci l’ultima partita e trova una mossa alternativa.','Risolvi tre problemi di matto in una mossa.','Gioca una partita con un’apertura nuova e commentala.','Spiega un finale di partita a un altro giocatore.']],
 'Bicicletta':['km',[10,30,75,150]],'Camminata':['km',[3,10,25,50]],'Nuoto':['metri',[200,500,1500,3000]]
};
const actions=[
 ['disegna una mappa del tuo percorso','prova una tecnica che conosci e descrivila','studia una via e disegnane le prese','pianifica un itinerario panoramico','fotografa tre dettagli lungo un percorso','inventa un esercizio da fare in squadra','disegna la sequenza della tua routine','crea una sequenza di otto passi','spiega una regola dello sport che pratichi'],
 ['scrivi un breve riassunto','analizza una posizione','registra un breve dialogo','crea una scheda con cinque domande','inventa un enigma con soluzione','spiega in cinque righe una cosa che non sapevi','registra un intervento di due minuti'],
 ['dipingi un paesaggio usando solo tre colori','scrivi una storia di cento parole','disegna un oggetto senza staccare la matita','componi una melodia di quattro battute','realizza un trittico fotografico'],
 ['prepara una routine essenziale con ciò che hai già','crea una breve playlist rilassante','scrivi una lettera al tuo io futuro','progetta una serata senza schermi','scrivi quale emozione hai provato oggi e perché','racconta in cinque righe una scelta che rifaresti','annota come ti senti prima e dopo una doccia fredda'],
 ['disegna la mappa di un quartiere','annota tre specie che hai osservato','racconta la storia di un luogo in cinque righe','prepara la lista di uno zaino per una giornata fuori','disegna a memoria la mappa della tua zona'],
 ['dedica una pausa a un’attività offline','crea un profilo di notifiche essenziali','scrivi tre alternative a un’abitudine che vuoi cambiare','scegli tre cose da fare nelle ore senza telefono'],
 ['prepara una domanda per conoscere meglio un amico','proponi un’iniziativa per il quartiere','offri aiuto in un compito scelto insieme'],
 ['prepara una ricetta con ingredienti già disponibili','dai una seconda vita a un oggetto','pianifica tre priorità per la prossima settimana','spiega in cinque passi una manovra di primo soccorso'],
 ['crea una piccola funzione e provane due casi','realizza un prototipo con materiale di recupero','confronta due fonti sulla stessa domanda','descrivi in cinque righe il lavoro che vorresti fare','elenca tre spese che potresti ridurre']
];
function regions(){
 return [...baseOrder,...shelves.map((s,i)=>i).slice(6)].map((c,a)=>{
 const sh=shelves[c],priorBranches=a<6?paths[a][3]:[];
 let branches=sh[4].map((row,j)=>{
 const label=row[0],old=priorBranches.find(v=>v[0]===label);
 const recipe=c<9&&j<actions[c].length?specs[label]:null;
 const unit=recipe?.[0]||row[2]||catalogue.find(q=>q.c===c&&q.j===j)?.unit||'sessioni';
 const goals=recipe?.[1]||(unit==='giorni'?dayScale[1]:unit==='minuti'?clock[1]:[1,3,7,15]);
 return {a,c,j,label,unit,goals,recipe,ico:old?.[1]||sh[1],cal:old?.[2],key:c+'_'+j}
 });
 for(const [label,ico,cal] of priorBranches)if(!branches.some(r=>r.label===label)){
 const j=branches.length;
 branches.push({a,c,j,label,ico,cal,key:c+'_old_'+label,unit:cal?.startsWith('cal')?'giorni':'sessioni',goals:cal?.startsWith('cal')?dayScale[1]:[1,3,7,15],legacy:true,vizio:{cal0:'Sigarette',cal1:'Cannabis'}[cal]})
 }
 return {a,c,sh,branches}
 })
}
function info(r){return memory[r.key]??={extra:0,n:0,quests:[0,0,0,0]}}
function sources(r){
 if(r.legacy)return [];
 return enrolled.filter(id=>Q(id).c===r.c&&Q(id).j===r.j)
}
const calendariR={cal0:'v:Sigarette',cal1:'v:Cannabis',cal2:'m:sonno',cal3:'m:lettura'};
function automatic(r){
 if(r.cal?.startsWith('cal')&&r.unit==='giorni')return Math.max(info(r).calendar||0,giorniFatti(calendariR[r.cal]));
 return sources(r).reduce((sum,id)=>sum+(Q(id).parti?partQ(id).reduce((a,v,i)=>a+(Q(id).parti[i].u===r.unit.toLowerCase()?v:0),0):Q(id).unit.toLowerCase()===r.unit.toLowerCase()?valueQ(id):0),0)
}
function totalR(r){return Math.round((info(r).extra+automatic(r))*100)/100}
const nf=x=>x.toLocaleString('it-IT',{maximumFractionDigits:2});
function amountR(r,x){
 const singles={libri:'libro',lingue:'lingua',giorni:'giorno',partite:'partita',sessioni:'sessione',minuti:'minuto',temi:'tema',interventi:'intervento',scelte:'scelta',passi:'passo',uscite:'uscita',percorsi:'percorso',tecniche:'tecnica'};
 return nf(x)+' '+(x===1&&Object.hasOwn(singles,r.unit)?singles[r.unit]:r.unit)
}
function prizeR(r,i){return r.recipe?.[2]?.[i]||r.label+' · '+metals[i]}
function questR(r,i){
 const act=actions[r.c]?.[r.j]||'realizza una piccola prova pratica di '+r.label;
 return r.recipe?.[3]?.[i]||[act[0].toUpperCase()+act.slice(1)+'.','Cambia prospettiva. '+act+' con un amico, poi confrontate i risultati.','Prova due varianti diverse. Per ciascuna, '+act+' e annota le differenze.','Prepara una mini guida in tre passi. Come esempio, '+act+' e spiega cosa hai imparato.'][i]
}
function allR(){return regions().flatMap(g=>g.branches)}
function gainedR(r){const v=info(r);return points.slice(0,v.n).reduce((a,b)=>a+b,0)+v.quests.reduce((a,b,i)=>a+(b===2?bonus[i]:0),0)}
function recentR(){
 return allR().flatMap(r=>Array.from({length:info(r).n},(_,i)=>({r,i,state:info(r).quests[i]})))
}
function totalsR(){
 const vals=paths.map(()=>0);
 for(const r of allR())vals[shelves[r.c][2]]+=gainedR(r);
 return vals
}
function syncR(announce=false){
 const fresh=[];
 for(const r of allR()){
 const v=info(r);
 if(r.cal?.startsWith('cal')&&r.unit==='giorni'&&automatic(r)>(v.calendar||0)){v.calendar=automatic(r);saveMap()}
 while(v.n<4&&totalR(r)>=r.goals[v.n])fresh.push({r,i:v.n++})
 }
 if(fresh.length)saveMap();
 const count=recentR().filter(o=>o.state!==2).length;
 one('#secretTab').textContent='Segrete'+(count?' · '+count:'');
 if(announce&&fresh.length){
 const {r,i}=fresh.at(-1),sum=fresh.reduce((t,o)=>t+points[o.i],0);
 const notify=()=>show('cup',fresh.length===1?prizeR(r,i):fresh.length+' traguardi raggiunti','+'+sum+' XP personali · '+(fresh.length===1?'Hai sbloccato una sfida segreta.':'Hai sbloccato '+fresh.length+' sfide segrete.'),[['Scopri le sfide',()=>goR('sfide/segrete')],['Apri il ramo',()=>goR('percorsi/'+r.a+'/'+r.j)]]);
 if(modal.open){const el=document.createElement('p');el.textContent='Traguardo · '+decodeQ(prizeR(r,i))+' · +'+sum+' XP. Nuova sfida in Sfide → Segrete.';modal.insertBefore(el,modal.querySelector('button'))}else notify()
 }
}
function goR(route){if(location.hash==='#'+route)nav();else location.hash=route}
function setTotal(r){
 const min=automatic(r);
 show(r.ico,'Registra · '+r.label,'Totale cumulativo, incluse le attività già contate. Il minimo è '+amountR(r,min)+'. I premi già ottenuti restano sbloccati anche dopo una correzione.');
 const f=document.createElement('form');
 f.innerHTML='<label for="lifeQ">Totale in '+r.unit+'</label><input id="lifeQ" required type="number" step="'+(r.unit==='km'?'0.01':'1')+'" min="'+min+'" max="10000000" value="'+totalR(r)+'"><button class="key">Registra totale</button>';
 modal.insertBefore(f,one('.close'));
 f.onsubmit=e=>{e.preventDefault();const extra=Math.round((one('#lifeQ').valueAsNumber-min)*100)/100;if(extra>info(r).extra&&!r.legacy)notaAttivita(r.c,r.j);info(r).extra=extra;render();saveMap();modal.close();syncR(true);nav()}
}
function unlockAction(r,i){
 const v=info(r);if(i>=v.n)return;
 const state=v.quests[i];
 show(state===2?'cup':'chest',prizeR(r,i),questR(r,i)+' Premio personale +'+bonus[i]+' XP.',state===2?[]:[[state?'Conferma completamento':'Accetta la sfida',()=>{
 if(v.quests[i]!==state)return;
 v.quests[i]++;saveMap();syncR();nav();
 if(state)show('cup','Sfida segreta completata','Hai guadagnato '+bonus[i]+' XP personali in '+paths[shelves[r.c][2]][0]+'.')
 }]])
}
function secretList(){
 const box=one('#mysteries'),list=recentR().sort((x,y)=>x.state-y.state);
 box.innerHTML='<div class="box introR"><h3>'+icon('chest')+'Sfide segrete</h3><p class="fine">'+(list.length?'Premi personali, senza scadenza né penalità.':'Raggiungi uno scalino nei Percorsi per rivelare la prima sfida. Per esempio, completa i 5 km di Corsa.')+'</p><a class="textLink" href="#percorsi">Apri Percorsi ›</a></div>'+list.map(({r,i,state})=>'<article class="box"><div class="row"><small>'+r.label+' · '+metals[i]+'</small><b class="xp">+'+bonus[i]+' XP</b></div><h3>'+prizeR(r,i)+'</h3><p>'+questR(r,i)+'</p><button class="key full questR">'+['Accetta sfida','Segna completata','Completata · Dettagli'][state]+'</button><a class="textLink" href="#percorsi/'+r.a+'/'+r.j+'">Vedi il ramo ›</a></article>').join('');
 all('.questR').forEach((el,k)=>el.onclick=()=>unlockAction(list[k].r,list[k].i))
}
function road(r){
 const v=info(r),now=totalR(r),target=r.goals[Math.min(3,v.n)],pct=Math.min(100,100*now/target);
 return '<div class="box introR"><div class="row"><h3>'+icon(r.ico)+r.label+'</h3><span class="xp">'+v.n+' / 4</span></div><div class="track" style="--v:'+pct+'%"></div><div class="row"><b>'+amountR(r,now)+'</b><small>'+(v.n===4?'Ramo completato':'Prossimo · '+amountR(r,target))+'</small></div><p class="fine">'+(r.label==='Lingue'?'Conta ogni lingua una volta quando riesci a sostenere una conversazione autonoma.':r.label==='Lettura'?'Conta i libri finiti. I minuti di lettura e i capitoli non si convertono in libri.':'Progressi cumulativi. Dai dati collegati risultano '+amountR(r,automatic(r))+'.')+'</p><button class="key full" id="registerR">Registra progressi</button></div>'+
 '<div class="treeLine">'+r.goals.map((threshold,i)=>{
 const won=i<v.n,open=i===v.n;
 return '<div class="stepR '+(won?'wonR':open?'nextR':'laterR')+'"><i>'+icon(won?'cup':open?'flag':'lock',24)+'</i><div class="box"><div class="row"><small>'+['I','II','III','IV'][i]+' · '+metals[i]+'</small><b class="xp">+'+points[i]+' XP</b></div><h3>'+amountR(r,threshold)+'</h3><small>'+(won?'Trofeo · '+prizeR(r,i):open?'Mancano '+amountR(r,Math.round((threshold-now)*100)/100):'Richiede '+amountR(r,r.goals[i-1]))+'</small>'+(won?'<button class="key full revealR" data-step="'+i+'">'+icon('chest',22)+['Svela la sfida','Sfida in corso','Sfida completata'][v.quests[i]]+' ›</button>':'<div class="pair sealed">'+icon('lock',16)+'Sfida segreta</div>')+'</div></div>'
 }).join('')+'</div>'
}
// rami da mostrare in un ambito. Sigarette e cannabis si aprono da Liberarsi dai vizi; quelli nascosti e i vecchi rami senza calendario solo se hanno già dei progressi
function ramiVisti(gs,scaffali){return scaffali.flatMap(k=>gs.flatMap(g=>g.branches.filter(z=>(z.legacy?z.c:casaQ(z.c,z.j))===k))).filter(z=>!z.vizio&&(info(z).n||totalR(z)||(z.legacy?z.cal:!hiddenQ(z.c,z.j))))}
function mapView(a,b){
 RPG.categories(totalsR()).forEach((x,i)=>paths[i][2]=x.livello); // livelli veri, non quelli della partita dimostrativa
 const t=one('#tree'),gs=regions(),g=gs[a],r=g?.branches[b];
 if(!g){
 const list=recentR();
 t.innerHTML='<a class="back" href="#percorsi">‹ Mappa</a><div class="row"><h2>'+icon('map')+'Percorsi</h2><a class="textLink routeQ" href="#sfide/segrete">'+icon('chest',22)+'Segrete ›</a></div><div class="box introR"><div class="row"><b class="pair">'+icon('cup')+list.length+' trofei</b><span class="xp">+'+totalsR().reduce((a,b)=>a+b,0)+' XP</span></div><p class="fine">Ogni scalino rivela una sfida segreta. Gli XP vanno al percorso, senza cambiare la classifica.'+(reliable?'':' Salvataggio locale non disponibile.')+'</p></div>'+
 ambitiQ().map(({nome,sotto,ico,scaffali})=>{const rami=ramiVisti(gs,scaffali);return '<a class="box path" href="#percorsi/'+gs.findIndex(g=>g.c===scaffali[0])+'"><i class="medal">'+icon(ico,33)+'</i><span><strong>'+nome+'</strong><small>'+(sotto?sotto+' · ':'')+rami.length+(rami.length===1?' ramo':' rami')+' · '+rami.reduce((t,r)=>t+info(r).n,0)+' / '+rami.length*4+' traguardi</small></span></a>'}).join('');return
 }
 const zona=ambitoDi(g.c,r&&!r.legacy?r.j:undefined),name=zona.nome;
 if(!r){
 t.innerHTML='<a class="back" href="#percorsi/elenco">‹ Tutti i percorsi</a><div class="box root topR">'+icon(zona.ico,34)+'<span><strong>'+name+'</strong><small>'+(zona.sotto||'XP · '+paths[g.sh[2]][0])+'</small></span></div>'+
 '<div class="grove">'+ramiVisti(gs,zona.scaffali).map(z=>'<a class="box sprout" href="#percorsi/'+z.a+'/'+z.j+'">'+icon(z.ico,28)+'<strong>'+z.label+'</strong><div class="ticks">'+z.goals.map((x,i)=>'<i class="'+(i<info(z).n?'found':'')+'"></i>').join('')+'</div><small>'+(info(z).n===4?'Completato':nf(totalR(z))+' / '+amountR(z,z.goals[info(z).n]))+'</small>'+(z.legacy||!ramiQ(z.c,z.j)?'':'<em class="ramoTag">'+REGOLE.livelliSfida[levelQ(z.c,z.j)].nome+'</em>')+'</a>').join('')+'</div><a class="key full" href="#sfide/ramo/'+g.c+'">Sfide · '+name+' ›</a>';return
 }
 const key=r.key,id=r.cal||'';
 t.innerHTML='<div class="row"><a class="back" href="'+(r.vizio?paginaVizi()+'">‹ Liberarsi dai vizi':'#percorsi/'+gs.findIndex(x=>x.c===zona.scaffali[0])+'">‹ '+name)+'</a>'+(r.legacy||!ramiQ(g.c,r.j)?'':'<a class="back" href="#percorsi/mappa/'+g.c+'/'+r.j+'">Vedi sulla mappa ›</a>')+'</div>'+road(r);
 if(!r.legacy){t.querySelector('.row').insertAdjacentHTML('afterend',skillHTML(g.c,r.j));wireTest()}
 one('#registerR').onclick=()=>setTotal(r);
 all('.revealR').forEach(btn=>btn.onclick=()=>unlockAction(r,+btn.dataset.step));
 t.querySelector('.introR').insertAdjacentHTML('beforeend',sources(r).map(q=>'<a class="textLink" href="#sfide/'+q+'">Sfida · '+formatQ(q)+' ›</a>').join('')+'<a class="textLink" href="#sfide/ramo/'+g.c+(r.legacy?'':'/'+b)+'">'+(r.legacy?'Catalogo · '+name:'Sfide di '+r.label)+' ›</a>');
 calInPagina(r.vizio||decodeQ(r.label));
 if(id==='ch0')t.insertAdjacentHTML('beforeend','<a class="key full" href="#sfide/impresa">Scegli la tua Impresa ›</a>');
 if(id==='skin')t.insertAdjacentHTML('beforeend','<a class="key full" href="#oggi">Skincare · Apri Oggi ›</a>');
 const container=one('[data-page="percorsi"]');
 container.insertAdjacentHTML('beforeend','<div id="objectives"><div id="goals"></div><form class="box"><label for="goal">Aggiungi un obiettivo per oggi</label><input id="goal" maxlength="60" required autocomplete="off" placeholder="Scrivi il tuo obiettivo"><button class="key full">Aggiungi a Oggi</button><p class="fine note">Gli obiettivi personali non modificano gli XP. Restano fino al ricaricamento.</p></form></div>');
 drawGoals(one('#goals'),key);
 one('#objectives form').onsubmit=e=>{
 e.preventDefault();let name=one('#goal').value.trim();if(!name)return;
 (extra[key]??=[]).push({name,done:false});one('#goal').value='';drawGoals(one('#goals'),key)
 }
}
