/* Collegamento tra il motore delle regole (00-regole.js) e l'interfaccia.
   Solo dichiarazioni di funzione: l'avvio è in fondo al file. */
function perc(){return totalsR().reduce((a,b)=>a+b,0)} // XP personali dei traguardi dei percorsi
function fmtN(n){return Math.round(n).toLocaleString('it-IT')}
function fmtK(k){return '×'+String(k).replace('.',',')}
function daysLeft(){const t=RPG.today(),d=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate();return d-Number(t.slice(8))}
function monthName(m){return ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'][Number(m.slice(5,7))-1]}

function paintHero(){
 const h=RPG.hero(perc()),pct=Math.max(0,Math.min(100,(h.xp-h.base)/Math.max(1,h.prossimo-h.base)*100));
 const lv='Lv '+h.livello,xpText=h.bloccato?fmtN(h.xp)+' XP · cancello chiuso':fmtN(h.xp)+' / '+fmtN(h.prossimo)+' XP';
 one('.bio .level').textContent=lv;const who=RPG.state.giocatore||'Ale';one('.dname')&&(one('.dname').textContent=who+' · '+lv);one('.nameplate').firstChild.textContent=who+' ';one('.nameplate span').textContent=lv;one('.bio h1').textContent=who;
 one('.bio .pixel').textContent=h.rango;
 one('.bio .track').style.setProperty('--v',(h.bloccato?100:pct)+'%');
 one('.bio .value').textContent=xpText;
 const stats=all('.strip .stat');
 stats[0].innerHTML=icon('fire',28)+'Serie di '+h.serie+(h.serie===1?' giorno ':' giorni ')+(h.moltiplicatore>1?'<b>'+fmtK(h.moltiplicatore)+'</b>':'');
 stats[1].innerHTML=icon('shield',27)+h.scudi+(h.scudi===1?' scudo':' scudi');
 const head=one('.profileHead');
 if(head){head.querySelector('h2').textContent=h.rango+' · Lv '+h.livello;head.querySelector('small').textContent=xpText;head.nextElementSibling?.style.setProperty('--v',(h.bloccato?100:pct)+'%')}
 items.shield[0]=h.scudi+(h.scudi===1?' scudo':' scudi');
 items.shield[1]='Ogni scudo annulla una penalità già ricevuta: aprila dal Registro XP. I pacchi del mese e il boss ne regalano altri.';
 items.shield[2]=[['Apri il registro XP',openLedger]];
 announceItems();
 one('header small')&&(one('header small').textContent='Mancano '+daysLeft()+(daysLeft()===1?' giorno':' giorni'));
}

function announceItems(){ // avvisa quando si sblocca un oggetto dell'Armadio
 if(announceRami())return;
 const nuovi=RPG.state.nuoviOggetti||[];if(!nuovi.length||modal.open)return;
 RPG.state.nuoviOggetti=[];RPG.save();
 const list=nuovi.map(k=>REGOLE.oggetti[k]);
 show('chest',list.length>1?'Nuovi oggetti sbloccati':'Nuovo oggetto sbloccato',list.map(o=>o.nome+' ('+o.rarita+'): '+RPG.effectText(o.effetto)).join('. ')+'. Indossalo nell’Armadio per attivarne l’effetto.',[['Apri Armadio',()=>openWard(+nuovi[0].split(':')[0])]])
}

function paintDay(){
 const box=one('#dayTools');if(!box)return;
 const t=RPG.today(),g=RPG.state.giorni[t],ms=RPG.missionsFor(t),k=RPG.multOn(t);
 const full=RPG.rawBase(t)>=REGOLE.baseGiornaliera,risk=full?0:ms.filter(m=>!g?.fatte[m.id]).reduce((a,m)=>a+RPG.penaltyOf(m),0);
 let line;
 if(!ms.length)line='Le missioni nascono dalle categorie a cui partecipi. Le prime che scegli valgono già da oggi.';
 else if(g?.esenzione)line='Giornata esentata · '+g.esenzione+'. Nessuna penalità, la serie non si interrompe.';
 else if(RPG.isRest(t))line='Weekend: niente penalità, ogni missione fatta è XP in più.';
 else if(full)line='Hai raggiunto il tetto di '+REGOLE.baseGiornaliera+' XP: le missioni rimaste non danno XP e non ne tolgono.';
 else line=risk?'Se a mezzanotte restano missioni da fare: −'+risk+' XP.':'Base completata: nessuna penalità oggi.';
 box.innerHTML='<p class="fine">'+line+(k>1?' Serie attiva: guadagni '+fmtK(k)+'.':'')+'</p><div class="dayKeys"><button class="key" id="exemptBtn"'+(g?.esenzione||RPG.isRest(t)?' disabled':'')+'>Esenzione · '+RPG.exemptionsLeft()+'</button><button class="key" id="missionsBtn">La mia base</button><button class="key" id="ledgerBtn">Registro XP</button></div>'+nextBaseHTML(ms);
 one('#exemptBtn').onclick=openExempt;one('#missionsBtn').onclick=openBase;one('#ledgerBtn').onclick=openLedger;
}

function nextBaseHTML(oggi){ // missioni già scelte che partono domani, con i punti ricalcolati
 const p=RPG.plan().missioni,ids=new Set(oggi.map(m=>m.id));
 if(p.length===oggi.length&&p.every(m=>ids.has(m.id)))return '';
 return '<div class="nextBase"><h3>Da domani</h3><p class="fine">Le missioni della tua base a partire da domani.</p>'+p.map(m=>'<div class="baseRow">'+icon(m.icona||'flag',22)+'<span><strong>'+cleanQ(m.nome)+'</strong>'+(ids.has(m.id)?'':'<small>Nuova</small>')+'</span><b class="xp">+'+m.punti+' XP</b></div>').join('')+'</div>'
}
const dalTxt=()=>RPG.startsToday()?'da oggi':'da domani';

function openExempt(){
 show('shield','Esenzione','Per oggi niente penalità e la serie resta intatta. Ne restano '+RPG.exemptionsLeft()+' questo mese. Scegli il motivo: il gruppo vedrà solo che la giornata è esentata.',
  REGOLE.motiviEsenzione.map(m=>[m,()=>{const r=RPG.exempt(m);if(!r.ok)show('lock','Esenzione non disponibile',r.motivo);score()}]))
}

function openLedger(){
 const list=RPG.movements().slice(0,60),shielded=new Set(RPG.state.registro.filter(m=>m.tipo==='scudo').map(m=>m.chiave.slice(6)));
 show('book','Registro XP','Ogni guadagno e ogni penalità, dal più recente. Scudi disponibili: '+RPG.state.inventario.scudi+'.');
 const box=document.createElement('div');box.className='ledger';
 box.innerHTML=list.map(m=>'<div class="ledgerRow"><span><strong></strong><small>'+m.data.slice(8)+'/'+m.data.slice(5,7)+(m.stagione?'':' · personale')+'</small></span><b class="'+(m.importo<0?'red':'xp')+'">'+(m.importo>0?'+':m.importo<0?'−':'')+fmtN(Math.abs(m.importo))+'</b>'+(m.importo<0&&m.tipo==='penalita'&&!shielded.has(m.chiave)&&RPG.state.inventario.scudi>0?'<button class="textLink" data-shield="'+m.chiave+'">Usa scudo</button>':'')+'</div>').join('')||'<p class="fine">Nessun movimento.</p>';
 box.querySelectorAll('.ledgerRow strong').forEach((el,i)=>el.textContent=list[i].nota||list[i].tipo);
 modal.insertBefore(box,one('dialog .close'));
 box.querySelectorAll('[data-shield]').forEach(b=>b.onclick=()=>{const r=RPG.useShield(b.dataset.shield);modal.close();if(!r.ok)show('lock','Scudo',r.motivo);else{score();openLedger()}})
}

// ---------- base: 8 spazi tra missioni comuni e missioni delle categorie ----------
function shelfName(c){return c===null||c===undefined?'Comune':ambitoDi(c).nome}
function costTxt(slot){const c=RPG.changeCost(slot);return c?'costa '+c+' XP':'gratis'}
const diffTxt=m=>tiers[m.diff??0]+' · +'+(m.punti??REGOLE.puntiMissione[m.diff??0])+' XP';
function baseTxt(){ // quanto si può arrivare a guadagnare e se basta per la serie
 const tot=RPG.plan().missioni.reduce((a,m)=>a+m.punti,0),serve=REGOLE.baseGiornaliera*REGOLE.sogliaGiornoValido;
 return 'Con la tua base arrivi a '+Math.min(tot,REGOLE.baseGiornaliera)+' XP al giorno.'+(tot<serve?' Per la serie ne servono '+serve+': aggiungi altre missioni.':'')
}
function openBase(){
 const p=RPG.plan();
 show('flag','La tua base','Fino a '+p.max+' missioni, scelte dalle categorie a cui partecipi. Facile '+REGOLE.puntiMissione[0]+' XP, media '+REGOLE.puntiMissione[1]+', difficile '+REGOLE.puntiMissione[2]+', fino a '+REGOLE.baseGiornaliera+' XP al giorno. '+baseTxt()+' Riempire uno spazio libero è gratis. Ogni spazio si può cambiare o liberare gratis una volta a stagione, poi costa '+p.costo+' XP. Le modifiche valgono '+dalTxt()+'.');
 const box=document.createElement('div');box.className='baseList';
 box.innerHTML=p.missioni.map(m=>'<div class="baseRow"><span><strong></strong><small>'+shelfName(m.scaffale)+' · '+diffTxt(m)+(m.prossimo!==undefined?' · cresce con il livello':'')+'</small></span><button class="textLink" data-swap="'+m.slot+'">Cambia</button><button class="textLink red" data-drop="'+m.slot+'"'+(p.missioni.length<2?' disabled':'')+'>Rimuovi</button></div>').join('')+
  (p.missioni.length<p.max?'<button class="key full" id="addBase">+ Aggiungi missione ('+p.missioni.length+' / '+p.max+')</button>':'<p class="fine">Base piena: cambia una missione per sceglierne un’altra.</p>');
 box.querySelectorAll('.baseRow strong').forEach((el,i)=>el.textContent=p.missioni[i].nome);
 modal.insertBefore(box,one('dialog .close'));
 box.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{const slot=+b.dataset.swap;chooseMission('Cambia missione','Il cambio '+costTxt(slot)+' e vale '+dalTxt()+'.',t=>done(RPG.changeSlot(slot,t)))});
 box.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{const slot=+b.dataset.drop;modal.close();show('flag','Rimuovi missione','Liberi lo spazio '+dalTxt()+'. Il cambio '+costTxt(slot)+'.',[['Rimuovi',()=>done(RPG.changeSlot(slot,null))]])});
 one('#addBase')&&(one('#addBase').onclick=()=>chooseMission('Aggiungi missione','Entra nella base '+dalTxt()+'.',t=>done(RPG.addMission(t))));
}
function done(r){
 modal.close();if(r.ok){if(r.dal===RPG.today())mountBase();score()}
 if(!r.ok){show('lock','Non è possibile',r.motivo);return}
 show('cup','Base aggiornata',(r.dal===RPG.today()?'Le modifiche sono già in Oggi.':'Le modifiche valgono da domani: le trovi in Oggi, sotto «Da domani».')+' '+baseTxt()+(r.costo?' Cambio pagato: −'+r.costo+' XP.':''),[['Rivedi la base',openBase]]);paintHero();
 if(location.hash.startsWith('#sfide'))picker()
}
function chooseMission(title,info,pick){
 modal.close();show('flag',title,info);modal.classList.add('creator');
 const mine=new Set(RPG.plan().missioni.map(m=>m.tipo)),groups={};
 for(const [t,d] of Object.entries(REGOLE.missioniTipi))if(!mine.has(t)&&!missioniNascoste.has(t))(groups[d.scaffale===undefined?'c':ambitoDi(d.scaffale).scaffali[0]]??=[]).push(t);
 const box=document.createElement('div');box.className='baseList';
 box.innerHTML=Object.entries(groups).map(([g,ts])=>'<h3>'+shelfName(g==='c'?null:+g)+'</h3>'+ts.map(t=>'<button class="key full pickM" data-t="'+t+'"></button>').join('')).join('');
 box.querySelectorAll('.pickM').forEach(b=>{const m=RPG.preview(b.dataset.t);b.textContent=m.nome+' · +'+REGOLE.puntiMissione[m.diff]+' XP';b.onclick=()=>pick(b.dataset.t)});
 modal.insertBefore(box,one('dialog .close'))
}
function joinBoxHTML(c,j){
 const p=RPG.plan(),mine=new Map(p.missioni.map(m=>[m.tipo,m])),oggi=new Set(RPG.missionsFor(RPG.today()).map(m=>m.tipo)),zona=ambitoDi(c,j),tipi=Object.keys(REGOLE.missioniTipi).filter(t=>zona.scaffali.includes(REGOLE.missioniTipi[t].scaffale)&&(mine.has(t)||!missioniNascoste.has(t)));
 if(!tipi.length)return '';
 const inCat=tipi.some(t=>mine.has(t)),full=p.missioni.length>=p.max;
 return '<div class="box joinQ"><div class="row"><h3>'+(inCat?'Partecipi a ':'Partecipa a ')+zona.nome+'</h3><small>'+p.missioni.length+' / '+p.max+'</small></div><p class="fine">'+(inCat?'La missione quotidiana costruisce la base della categoria e il traguardo cresce insieme al tuo livello. Puoi iscriverti alle sue sfide.':'Per partecipare scegli una missione quotidiana: entra in Oggi '+dalTxt()+' e da subito puoi iscriverti alle sfide di '+zona.nome+'.')+'</p>'+
  tipi.map(t=>{const m=RPG.preview(t),inB=mine.has(t);return '<div class="baseRow"><span><strong>'+cleanQ(m.nome)+'</strong><small>'+diffTxt(m)+' · '+(m.prossimo!==undefined?'Prossimo traguardo: '+cleanQ(REGOLE.missioniTipi[t].nome.replace('{v}',Number(m.prossimo).toLocaleString('it-IT')))+' · ogni '+REGOLE.livelliPasso+' livelli':'Traguardo fisso')+'</small></span>'+(inB?'<b class="xp">'+(oggi.has(t)?'Nella base':'Da domani')+'</b>':'<button class="key" data-join="'+t+'">'+(full?'Sostituisci':'Partecipa')+'</button>')+'</div>'}).join('')+'</div>'
}
function wireJoin(){
 all('[data-join]').forEach(b=>b.onclick=()=>{
  const t=b.dataset.join,p=RPG.plan();
  if(p.missioni.length<p.max){done(RPG.addMission(t));return}
  show('flag','Base piena','Scegli quale missione lasciare per '+RPG.preview(t).nome+'.',p.missioni.map(m=>[m.nome+' · '+costTxt(m.slot),()=>done(RPG.changeSlot(m.slot,t))]))
 })
}
// livello più alto aperto in una disciplina
function levelQ(c,j){return RPG.skillOpen(c,j).reduce((a,x,i)=>[x].flat().some(Boolean)?i:a,0)} // funzione e non costante: serve già alla prima apertura della pagina
function skillHTML(c,j){ // albero dei cinque livelli: due nel tronco, poi tre rami
 const rami=ramiQ(c,j);if(!rami)return '';
 const n=RPG.skill(c,j),open=RPG.skillOpen(c,j),L=REGOLE.livelliSfida,id=(l,r)=>ID_LIVELLI+c*2000+j*20+l*4+r;
 const nodo=(l,r,k,ok)=>{
  const s=L[l].serve,fatto=s&&k>=s,mia=enrolled.includes(id(l,r)),testo='<strong>'+L[l].nome+'</strong><small>'+(!ok?'Chiuso':mia?'In corso':s?Math.min(k,s)+' / '+s+' settimane':k+(k===1?' settimana':' settimane'))+'</small>';
  return ok?'<a class="nodoQ '+(fatto?'fatto':'aperto')+'" href="#sfide/'+id(l,r)+'">'+icon(fatto?'cup':'flag',20)+testo+'</a>':'<span class="nodoQ">'+icon('lock',20)+testo+'</span>'
 };
 return viziHTML(c,j)+'<div class="box alberoQ"><h3>Livelli di '+shelves[c][4][j][0]+'</h3><p class="fine">Completa le sfide di un livello per aprire quello dopo. Dall’Intermedio scegli un ramo: gli altri si aprono quando arrivi ad Avanzato.</p>'+(avvertenzeQ[shelves[c][4][j][0]]?'<p class="fine note">'+avvertenzeQ[shelves[c][4][j][0]]+'</p>':'')+
  '<div class="troncoQ">'+nodo(0,0,n[0],open[0])+nodo(1,0,n[1],open[1])+'</div><div class="ramiQ3">'+rami.map(([nome],r)=>'<div><em>'+nome+'</em>'+[2,3,4].map(l=>nodo(l,r,n[l][r],open[l][r])).join('')+'</div>').join('')+'</div>'+
  (RPG.testAvailable(c,j)?'<button class="textLink testQ" data-c="'+c+'" data-j="'+j+'">Hai già esperienza? Prova d’ingresso ›</button>':'')+'</div>'
}
function wireTest(){
 wireVizi();
 all('.testQ').forEach(b=>b.onclick=()=>{
  const c=+b.dataset.c,j=+b.dataset.j,ids=[0,1,2].map(r=>ID_LIVELLI+c*2000+j*20+8+r),q=Q(ids[0]),issue=eligibility(q,true);
  if(issue){show('lock','Prova d’ingresso',issue);return}
  show('flag','Prova d’ingresso','Prova subito una sfida Intermedio di '+subject(q)+': '+q.parti.slice(0,-1).map(p=>p.n+' '+p.t).join(', ')+', più la parte del ramo che scegli. Se la completi entro domenica parti da quel livello. Se non ci riesci non perdi XP. Puoi farlo una volta sola.',
   ids.map(id=>[Q(id).ramoNome+': '+(x=>x.n+' '+x.t)(Q(id).parti.at(-1)),()=>{if(!RPG.startTest(c,j,id))return;enrolled.push(id);saveQ();if(location.hash.startsWith('#sfide')){choose(1);focusQ(id)}else location.hash='sfide/'+id}]));
  const late=lateQ(q,true);if(late)one('dialog p').insertAdjacentHTML('afterend','<p class="warnQ" role="alert">'+late+'</p>')
 })
}
function announceRami(){
 const nuovi=RPG.state.nuoviRami||[];if(!nuovi.length||modal.open)return false;
 RPG.state.nuoviRami=[];RPG.save();const r=nuovi[nuovi.length-1],label=shelves[r.c]?.[4][r.j]?.[0];if(!label)return false;
 show('map','Nuovo livello aperto',label+' · '+REGOLE.livelliSfida[r.livello].nome+(r.livello===2?'. Adesso scegli il tuo ramo: ':'. ')+'Trovi le nuove sfide nel catalogo e decidi tu se iscriverti.',[['Vedi le sfide',()=>location.hash='sfide/ramo/'+r.c+'/'+r.j],['Apri il percorso',()=>location.hash='percorsi/'+regions().findIndex(g=>g.c===r.c)+'/'+r.j]]);
 return true
}

function paintMedals(){
 const host=one('#medalsM')||(()=>{one('#awards').insertAdjacentHTML('afterend','<div id="medalsM"></div>');return one('#medalsM')})();
 host.innerHTML='<h3 class="panelTitle">Traguardi delle missioni</h3>'+RPG.medals().map(m=>'<div class="medalRow"><span><strong></strong><small>'+m.giorni+(m.giorni===1?' giorno':' giorni')+(m.prossimo?' · grado '+REGOLE.gradi[m.grado]+' a '+m.prossimo:' · tutti i gradi')+'</small></span><b>'+(m.grado?REGOLE.gradi[m.grado-1]:'—')+'</b></div>').join('');
 host.querySelectorAll('.medalRow strong').forEach((el,i)=>el.textContent=RPG.medals()[i].nome)
}

function paintPack(m){
 let box=one('#packBox');
 if(!box){one('.season').insertAdjacentHTML('afterend','<div class="box" id="packBox"></div>');box=one('#packBox')}
 box.hidden=!!m;if(m)return;
 const p=RPG.pack(),pct=Math.round(p.percentuale*100);
 box.innerHTML='<div class="row"><h3>Pacco di '+monthName(p.mese)+'</h3><span class="xp">'+pct+'%</span></div><div class="track" style="--v:'+pct+'%"></div><p class="fine">'+(p.raggiunti.length?'Raggiunto: '+p.raggiunti.join(', ')+'. ':'')+(p.prossimo?'Prossimo: '+p.prossimo.nome+' al '+Math.round(p.prossimo.soglia*100)+'% della base nei giorni feriali.':'Hai raggiunto il pacco Mitico.')+' I premi arrivano a fine mese.</p><p class="fine note">Classifica: '+fmtN(RPG.seasonXP())+' XP tuoi questo mese.'+(ONLINE_BOARD?'':' Gli altri giocatori sono dati di esempio finché il gioco non è online.')+'</p>'
}

function syncChallenges(){
 const t=RPG.today();
 enrolled.forEach(id=>{
  const q=Q(id),info={xp:priceQ(q),pen:penQ(q),cat:shelves[q.c][2],nome:subject(q)+' · '+typeQ(q)+(q.ramoNome?' · '+q.ramoNome:''),personale:!!q.personal,c:q.c,j:q.j};
  if(doneQ(id))RPG.creditChallenge(id,info,t);
  else if(!settled){RPG.uncreditChallenge(id,t,q.c,q.j);RPG.reopenChallenge(id,t)}
 });
 if(!settled){ // movimenti di questa settimana di sfide che non sono più tra quelle scelte
  const wk=RPG.weekKey(t),ids=new Set(RPG.state.registro.filter(m=>m.chiave.startsWith('sfida')&&m.chiave.split(':')[1]===wk).map(m=>+m.chiave.split(':')[2]));
  ids.forEach(id=>{const q=Q(id);if(q&&!enrolled.includes(id)){RPG.uncreditChallenge(id,t,q.c,q.j);RPG.reopenChallenge(id,t)}})
 }
 paintHero()
}

function mountImpresa(){ // scheda Imprese: se ne sceglie una, si completa e si apre il cancello
 const card=cs[2],lv=REGOLE.cancelli[0].livello,xp=REGOLE.difficolta[3].xp,mia=RPG.state.impresaScelta,aperta=RPG.impresaAperta();if(!card)return;
 const fatte=Object.entries(RPG.state.imprese),day=d=>d.split('-').reverse().join('/');
 const riga=(id,extra)=>{const m=REGOLE.imprese[id];return '<div class="baseRow">'+icon(ambitoDi(m.scaffale).ico,24)+'<span><strong>'+m.nome+'</strong><small>'+ambitoDi(m.scaffale).nome+' · '+m.testo+'</small></span>'+extra+'</div>'};
 card.innerHTML='<div class="row"><b class="pair">'+icon('cup',32)+'Impresa</b><span class="xp">+'+xp+' XP</span></div>'+
  (fatte.length?'<h3>Impresa completata</h3>'+fatte.map(([id,d])=>riga(id,'<b class="xp">'+day(d)+'</b>')).join('')+'<p class="fine note">Il cancello del livello '+lv+' è aperto.</p>':'')+
  (!aperta?'':mia?'<h3>La tua Impresa</h3>'+riga(mia.id,'')+'<p class="fine note">Scelta il '+day(mia.dal)+'. Conta quello che fai da questo giorno.</p><button class="key full" id="impresaBtn">Ho completato l’Impresa</button><button class="textLink" id="impresaSwap">Cambia Impresa</button>':
  '<h3>Scegli la tua Impresa</h3><p class="fine note">Ne basta una per aprire il livello '+lv+'. Puoi cambiarla finché non l’hai completata, ma si riparte da capo.</p>'+Object.keys(REGOLE.imprese).map(id=>riga(id,'<button class="key" data-impresa="'+id+'">Scegli</button>')).join(''));
 card.querySelectorAll('[data-impresa]').forEach(b=>b.onclick=()=>{RPG.chooseImpresa(b.dataset.impresa);mountImpresa();card.scrollIntoView({block:'start'})});
 if(!mia||!aperta)return;
 const m=REGOLE.imprese[mia.id];
 one('#impresaBtn').onclick=()=>show('cup',m.nome,m.testo+' Confermi di averla completata? Ricevi '+xp+' XP e apri il cancello del livello '+lv+'. Dopo la conferma non potrai sceglierne un’altra.',[['Confermo',()=>{RPG.completeImpresa(mia.id);mountImpresa();paintHero()}]]);
 one('#impresaSwap').onclick=()=>show('flag','Cambia Impresa','Quello che hai fatto per '+m.nome+' non conterà per la nuova Impresa.',[['Scegli un’altra',()=>{delete RPG.state.impresaScelta;RPG.save();mountImpresa()}]])
}

function setupMotore(){
 const nuova=rollWeek();
 one('.daily #empty').insertAdjacentHTML('afterend','<div id="dayTools"></div>');
 mountImpresa();syncChallenges();score();
 if(nuova)nav();else if(location.hash==='#gruppo')season(0);
 // app rimasta aperta oltre la mezzanotte: si ricarica per chiudere giornata e settimana
 const newDay=()=>{if(!document.hidden&&!modal.open&&RPG.today()!==isoToday)location.reload()};
 document.addEventListener('visibilitychange',newDay);setInterval(newDay,60000);
}
nav();setupMotore();
