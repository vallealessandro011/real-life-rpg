let fixedQ=false,enrolled=[0,1],recordsQ={},settled=false,tabQ=0,shelf=-1,discipline=-1,grade=-1,term='',weekQ=RPG.weekKey(RPG.today()),lastWeek=null;
const ledger='realLife.challenges.2026-12-21';
function saveQ(){
 try{localStorage.setItem(ledger,JSON.stringify({fixedQ,enrolled,recordsQ,settled,progress,settimana:weekQ,esito:lastWeek}))}catch{}
 if(typeof syncChallenges==='function')syncChallenges()
}
function loadQ(){
 try{
 const v=JSON.parse(localStorage.getItem(ledger));
 if(!v||!Array.isArray(v.enrolled)||!v.enrolled.every(Number.isInteger))return;
 fixedQ=!!v.fixedQ;enrolled=v.enrolled.filter(id=>Q(id));recordsQ=v.recordsQ;settled=v.settled;lastWeek=v.esito||null;
 // i salvataggi più vecchi non dicono la settimana: si ricava dall'ultima modifica
 const ts=Number(localStorage.getItem('realLife.cloud.ts'));
 weekQ=v.settimana||RPG.weekKey(ts?RPG.iso(new Date(ts)):RPG.today());
 v.progress.forEach((x,i)=>{progress[i]=x;refresh(i)})
 }catch{}
}
function rollWeek(){ // domenica a mezzanotte: penalità per le sfide mancate, poi si riparte senza iscrizioni
 const now=RPG.weekKey(RPG.today());if(weekQ>=now)return false;
 const end=RPG.addDays(weekQ,6),missed=enrolled.filter(id=>!doneQ(id));
 if(enrolled.length){
  const prima=RPG.lifetime();
  if(!settled)missed.filter(id=>!Q(id).personal&&!RPG.isTest(Q(id).c,Q(id).j,id,weekQ)).forEach(id=>{const q=Q(id);RPG.failChallenge(id,{pen:penQ(q),cat:shelves[q.c][2],nome:subject(q)+' · '+typeQ(q)},end)});
  lastWeek={fatte:enrolled.length-missed.length,mancate:missed.length,xp:RPG.lifetime()-prima}
 }else lastWeek=null;
 // i progressi della settimana restano nei Percorsi anche dopo l'azzeramento
 for(const r of allR())if(!(r.cal?.startsWith('cal')&&r.unit==='giorni')){const x=automatic(r);if(x)info(r).extra=Math.round((info(r).extra+x)*100)/100}
 saveMap();
 enrolled=[];recordsQ={};fixedQ=settled=false;weekQ=now;progress.forEach((_,i)=>{progress[i]=0;refresh(i)});
 saveQ();return true
}
function lastWeekTxt(){
 if(!lastWeek)return '';
 const n=(x,a,b)=>x+' '+(x===1?a:b);
 return 'Settimana scorsa: '+n(lastWeek.fatte,'sfida completata','sfide completate')+', '+n(lastWeek.mancate,'mancata','mancate')+(lastWeek.xp<0?' ('+String(lastWeek.xp).replace('-','−')+' XP)':'')+'. Scegli le sfide di questa settimana.'
}
const weekDays=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
function lateQ(q,senzaPen=false){ // avviso quando per completare la sfida resta meno di metà settimana
 const oggi=(new Date(RPG.today()+'T12:00').getDay()+6)%7,fine=q.custom?weekDays.indexOf(q.custom.day):6,left=fine-oggi+1;
 const giorni=q.parti?Math.max(0,...q.parti.filter(p=>['giorni','notti'].includes(p.u)).map(p=>p.n)):q.unit==='giorni'?q.qty:0;
 if(left>3&&giorni<=left)return '';
 const tempo=left<1?'il termine di '+q.custom.day.toLowerCase()+' è già passato':left===1?'questo è l’ultimo giorno':(left>3?'mancano ':'mancano solo ')+left+' giorni, oggi compreso';
 const troppi=left>0&&giorni>left?' Questa sfida chiede '+giorni+' giorni: non fai più in tempo a completarla.':'';
 return 'Attenzione: '+tempo+'. Le sfide si chiudono ogni domenica a mezzanotte e lunedì si riparte.'+troppi+(q.personal||senzaPen?'':' Se non la completi perdi '+penQ(q)+' XP.')
}
const Q=id=>livelliQ.get(id)||catalogue[id],allQ=()=>[...livelliQ.values(),...catalogue],used=()=>enrolled.reduce((t,id)=>t+costQ(Q(id)),0),partQ=id=>Q(id).parti.map((p,i)=>Number(recordsQ[id]?.[i])||0),
 valueQ=id=>id<2?progress[id]:Q(id).parti?partQ(id).reduce((a,v,i)=>a+Math.min(1,v/Q(id).parti[i].n),0)/Q(id).parti.length*100:Number(recordsQ[id])||0,
 doneQ=id=>id>=2&&Q(id).parti?partQ(id).every((v,i)=>v>=Q(id).parti[i].n):valueQ(id)>=Q(id).qty;
const netQ=id=>doneQ(id)?priceQ(Q(id)):settled?-penQ(Q(id)):0;
const gainedQ=()=>enrolled.reduce((a,id)=>a+(Q(id).personal?0:netQ(id)),0);
const formatQ=id=>Q(id).parti?(Q(id).parti.length===1?partQ(id)[0]+' / '+Q(id).parti[0].n+' '+Q(id).parti[0].u:partQ(id).filter((v,i)=>v>=Q(id).parti[i].n).length+' / '+Q(id).parti.length+' obiettivi'):valueQ(id).toLocaleString('it-IT')+' / '+Q(id).qty+' '+Q(id).unit;
const subject=q=>shelves[q.c][4][q.j][0];
const other=q=>enrolled.find(id=>Q(id).c===q.c&&Q(id).j===q.j);
// una sfida si vede nel catalogo se il suo livello è aperto; le vecchie solo se già in corso, quelle create dal gruppo sempre
const openQ=q=>q.liv===undefined?!!q.custom||enrolled.includes(q.id):[RPG.skillOpen(q.c,q.j)[q.liv]].flat()[q.r];
const hiddenQ=(c,j)=>nascosteQ.has(c+':'+j)&&!(RPG.state.completate[c+':'+j]||[]).length&&!enrolled.some(id=>Q(id).c===c&&Q(id).j===j)&&!catalogue.some(q=>q.c===c&&q.j===j&&openQ(q));
function eligibility(q,prova=false){
 if(enrolled.includes(q.id))return 'Iscrizione attiva';
 if(settled)return 'Settimana chiusa';
 if(q.liv>0&&!prova&&!openQ(q))return 'Livello ancora chiuso.';
 if(!partecipiA(q.c,q.j))return 'Per iscriverti partecipa a '+ambitoDi(q.c,q.j).nome+': scegli una sua missione quotidiana.';
 if(other(q)!==undefined)return 'Hai già scelto una sfida di '+subject(q).toLowerCase()+'.';
 if(!q.personal&&enrolled.filter(id=>!Q(id).personal).length>=REGOLE.maxSfide)return 'Hai già '+REGOLE.maxSfide+' sfide questa settimana: è il massimo.';
 return ''
}
function rulesQ(){
 show('cup','Regole delle sfide','La base vale fino a 100 XP al giorno per tutti. Le sfide si scelgono liberamente, una per disciplina e al massimo '+REGOLE.maxSfide+' a settimana: completate danno XP, mancate tolgono XP. La settimana si chiude da sola ogni domenica a mezzanotte e lunedì si scelgono sfide nuove. Dalle sfide si accreditano al massimo '+REGOLE.tettoSfideGiorno+' XP al giorno. La serie di giorni consecutivi moltiplica i guadagni (×1,1 dopo 7 giorni, ×1,25 dopo 30, ×1,5 dopo 100). Dopo il primo aggiornamento puoi ancora aggiungere sfide, ma non sostituirle.');
 one('dialog p').insertAdjacentHTML('afterend','<div class="ruleTable">'+REGOLE.livelliSfida.map(l=>'<div class="row"><b>'+l.nome+'</b><span>+'+l.xp+' / −'+l.pen+' XP</span></div>').join('')+'<div class="row"><b>Epica</b><span>+300 / −100 XP</span></div></div><p class="fine">Un livello si apre completando le sfide di quello prima: 2 settimane da Principiante, 3 da Base, 4 da Intermedio, 6 da Avanzato. Non devono essere di fila. Dall’Intermedio scegli uno dei tre rami; gli altri si aprono quando arrivi ad Avanzato. Le Imprese valgono come sfide epiche e sbloccano i cancelli di livello. Le sfide segnate come personali danno XP solo al tuo percorso e non entrano in classifica. Nel weekend la base non dà penalità.</p>')
}
function budget(){
 const cap=REGOLE.tettoSfideGiorno,day=RPG.state.registro.filter(m=>m.tipo==='sfida'&&m.data===RPG.today()&&m.stagione&&m.importo>0).reduce((a,m)=>a+m.importo,0);
 one('#budget').innerHTML='<div class="row"><h3>'+(settled?'Settimana chiusa':'Sfide della settimana')+'</h3><button class="textLink" id="rulesQ">Regole ›</button></div><div class="barQ">'+Array.from({length:10},(_,i)=>'<i class="'+((i+1)*15<=day?'filled':'')+'" style="--percent:'+Math.min(100,Math.max(0,(day-i*15)/15*100))+'%"></i>').join('')+'</div><div class="row"><small>'+day+' / '+cap+' XP accreditati oggi</small><span class="xp">'+(settled?gainedQ()+' XP netti':enrolled.filter(id=>!Q(id).personal).length+' / '+REGOLE.maxSfide+' sfide')+'</span></div>';
 one('#rulesQ').onclick=rulesQ;
 if(tabQ===1&&!settled)one('#budget').insertAdjacentHTML('beforeend','<p class="fine note">'+(fixedQ?'Scelte confermate. Puoi aggiungere altre sfide, ma non sostituire quelle scelte.':'Al primo aggiornamento dei progressi le sfide scelte diventano definitive.')+'</p>')
}
function picker(){
 const wrap=one('#picker');
 const search=term.trim().toLowerCase(),zona=shelf>=0?ambitoDi(shelf,discipline):null;
 const found=allQ().filter(q=>openQ(q)&&!hiddenQ(q.c,q.j)&&(shelf<0||(discipline<0?zona.scaffali.includes(casaQ(q.c,q.j)):q.c===shelf&&q.j===discipline))&&(grade<0||grade===gradeQ(q))&&[subject(q),ambitoDi(q.c,q.j).nome,shelves[q.c][0],q.name].join(' ').toLowerCase().includes(search));
 if(shelf<0&&!search&&grade<0){
 wrap.innerHTML='<div class="rackQ">'+ambitiQ().map(({nome,sotto,ico,colore,scaffali})=>{const vis=disciplineQ(scaffali);return '<button class="box topic" data-topic="'+scaffali[0]+'" style="--tint:'+colore+'">'+icon(ico,32)+'<span><strong>'+nome+'</strong>'+(sotto?'<em class="ramoTag">'+sotto+'</em>':'')+(partecipiA(scaffali[0])?'<em class="ramoTag">Partecipi</em>':'')+'<small>'+(vis.length?vis.slice(0,4).map(v=>v.nome).join(' · ')+(vis.length>4?'…':''):'Aggiungi la prima sfida')+'</small></span><i>›</i></button>'}).join('')+'</div>';
 all('[data-topic]').forEach(b=>b.onclick=()=>{shelf=+b.dataset.topic;discipline=-1;picker();scrollTo(0,0)});return
 }
 let head='<button id="allQ" class="back">‹ Tutte le categorie</button>';
 if(shelf>=0){
 head+='<h2>'+icon(zona.ico)+zona.nome+'</h2><div class="chipsQ"><button data-c="'+zona.scaffali[0]+'" data-j="-1" aria-pressed="'+(discipline<0)+'">Tutte</button>'+disciplineQ(zona.scaffali).map(v=>'<button data-c="'+v.c+'" data-j="'+v.j+'" aria-pressed="'+(shelf===v.c&&discipline===v.j)+'">'+v.nome+'</button>').join('')+'</div>'
 }
 wrap.innerHTML=head+'<div class="fine">'+found.length+(found.length===1?' sfida':' sfide')+'</div>'+found.map(q=>cardQ(q,false)).join('')+(!found.length?'<p class="fine note">Usa + Crea per aggiungere una sfida o cambia i filtri.</p>':'');
 one('#allQ').onclick=()=>{shelf=discipline=grade=-1;term='';one('#findQ').value='';one('#difficulty').value=-1;picker()};
 all('.chipsQ button').forEach(b=>b.onclick=()=>{discipline=+b.dataset.j;if(b.dataset.c)shelf=+b.dataset.c;picker()});
 wireQ(wrap);
 if(shelf>=0){one('#picker .fine').insertAdjacentHTML('beforebegin',(discipline>=0?skillHTML(shelf,discipline):'')+joinBoxHTML(shelf,discipline));wireJoin();wireTest()}
 if(shelf>=0)one('#picker h2').insertAdjacentHTML('afterend','<a class="textLink" href="#percorsi/'+regions().findIndex(g=>g.c===shelf)+(discipline<0?'':'/'+discipline)+'">Albero abilità ›</a>')
}
const gradeQ=q=>q.liv??[0,1,3,4][q.d]; // le sfide create dal gruppo hanno quattro difficoltà
function goalQ(q){return q.parti||q.id<2?q.name:q.name+' · '+q.qty+' '+(q.qty===1?'giorno':q.unit)}
function cardQ(q,mine){
 let id=q.id,active=enrolled.includes(id),s=shelves[q.c],price=priceQ(q);
 return '<article class="box entryQ" style="--fill:'+s[3]+'"><div class="row"><b class="pair">'+icon(s[1],23)+subject(q)+'</b><span class="xp">+'+price+' XP</span></div>'+(q.ramoNome?'<small class="ramoTag">Ramo '+q.ramoNome+'</small>':'')+'<h3>'+goalQ(q)+'</h3>'+(q.custom?customInfo(q):'')+'<div class="row"><small>'+ambitoDi(q.c,q.j).nome+' · '+typeQ(q)+'</small><small class="red">'+(active&&RPG.isTest(q.c,q.j,id)?'Prova d’ingresso · nessuna penalità':'Se fallisci −'+penQ(q)+' XP')+'</small></div>'+(mine&&q.parti?'<ul class="partiQ">'+q.parti.map((p,i)=>{const v=partQ(id)[i];return '<li'+(v>=p.n?' class="xp-ok"':'')+'><span>'+p.t+'</span><b>'+v+' / '+p.n+'</b></li>'}).join('')+'</ul>':'')+(mine?'<div class="track" style="--v:'+(valueQ(id)/q.qty*100)+'%"></div><div class="row"><small>'+formatQ(id)+'</small><small>'+(doneQ(id)?'Completata':settled?'Mancata':'In corso')+'</small></div>':'')+'<button class="key full" data-q="'+id+'">'+(mine?(settled?'Risultato':doneQ(id)?'Completata · Modifica':'Aggiorna progressi'):active?'Nelle mie sfide ›':'Dettagli e iscrizione ›')+'</button>'+ (mine&&!fixedQ&&!settled&&!doneQ(id)?'<button class="textLink dropQ" data-drop="'+id+'">Sostituisci</button>':'')+'</article>'
}
function wireQ(box){
 box.querySelectorAll('[data-q]').forEach(btn=>{const q=Q(+btn.dataset.q);btn.insertAdjacentHTML('afterend','<a class="textLink" href="#percorsi/'+regions().findIndex(g=>g.c===q.c)+'/'+q.j+'">Vedi traguardi ›</a>')});box.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>reviewQ(Q(+b.dataset.share).custom));
 box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{
 const id=+b.dataset.q,q=Q(id),s=shelves[q.c];
 if(enrolled.includes(id)){if(tabQ===0){choose(1);focusQ(id)}else updateQ(q);return}
 const issue=eligibility(q);
 show(s[1],subject(q)+' · '+typeQ(q),goalQ(q)+'. Entro '+(q.custom?.day||'domenica')+'. Premio +'+priceQ(q)+' XP, penalità −'+penQ(q)+' XP. Ambito '+ambitoDi(q.c,q.j).nome+'. '+issue,issue?(partecipiA(q.c,q.j)?[['Gestisci le mie sfide',()=>choose(1)]]:[['Partecipa a '+ambitoDi(q.c,q.j).nome,()=>{shelf=q.c;discipline=-1;grade=-1;term='';one('#findQ').value='';one('#difficulty').value=-1;choose(0);one('.joinQ')?.scrollIntoView({block:'center'})}]]):[['Partecipa · +'+priceQ(q)+' XP',()=>{enrolled.push(id);saveQ();choose(1);focusQ(id)}]]);
 const late=issue?'':lateQ(q);if(late)one('dialog p').insertAdjacentHTML('afterend','<p class="warnQ" role="alert">'+late+'</p>')
 })
}
function focusQ(id){const c=id<2?cs[id]:one('#mine [data-q="'+id+'"]')?.closest('article');c?.scrollIntoView({block:'center'})}
function updateQ(q){
 if(settled){show('cup',subject(q),formatQ(q.id)+' · '+netQ(q.id)+' XP');return}
 show(shelves[q.c][1],subject(q),(q.parti?'Inserisci quanto hai fatto in tutto questa settimana.'+(q.ramoNome?' La parte del ramo '+q.ramoNome+' può essere una delle altre.':''):goalQ(q)+'. Inserisci il totale raggiunto questa settimana.'));
 const f=document.createElement('form');
 f.innerHTML=(fixedQ?'':'<p class="fine">Aggiornando confermi tutte le sfide già scelte. Potrai aggiungerne altre.</p>')+(q.parti?q.parti.map((p,i)=>'<label for="part'+i+'">'+p.t[0].toUpperCase()+p.t.slice(1)+' (su '+p.n+')</label><input class="partI" id="part'+i+'" type="number" inputmode="numeric" step="1" min="0" value="'+partQ(q.id)[i]+'" required>').join(''):'<label for="qtotal">Totale in '+q.unit+'</label><input id="qtotal" type="number" step="1" min="0" max="'+q.qty+'" value="'+valueQ(q.id)+'" required>')+'<button class="key">Aggiorna</button>';
 modal.insertBefore(f,one('.close'));f.onsubmit=e=>{e.preventDefault();fixedQ=true;const prima=valueQ(q.id);recordsQ[q.id]=q.parti?all('.partI').map(x=>x.valueAsNumber):one('#qtotal').valueAsNumber;if(valueQ(q.id)>prima)notaAttivita(q.c,q.j);render();modal.close();saveQ();choose(1);focusQ(q.id);if(doneQ(q.id))awardQ(q);syncR(true)}
}
function replaceQ(id){
 show('map','Sostituisci sfida','La sfida esce dalla settimana e il progresso verrà azzerato.',[['Rimuovi e scegli',()=>{
 enrolled=enrolled.filter(x=>x!==id);RPG.dropTest(Q(id).c,Q(id).j,id);if(id<2){progress[id]=0;refresh(id)}else delete recordsQ[id];
 saveQ();shelf=discipline=grade=-1;term='';one('#findQ').value='';one('#difficulty').value=-1;choose(0);scrollTo(0,0)
 }]])
}
function choose(j){
 tabQ=j;budget();one("#mysteries").hidden=j!==3;if(j===3)secretList();
 all('#cf button').forEach((b,i)=>b.ariaPressed=String(i===j));
 one('#discovery').hidden=j!==0;one('#mine').hidden=one('#recap').hidden=j!==1;one('#budget').hidden=j>=2;
 cs.forEach((c,i)=>{c.hidden=i===2?j!==2:j!==1||!enrolled.includes(i);
 if(i<2){c.querySelector('.dropQ').hidden=fixedQ||settled||doneQ(i);c.querySelector('button.full').disabled=settled;c.querySelector('button.full').textContent=settled?fmt(i)+' · '+netQ(i)+' XP':doneQ(i)?'Completata · Modifica':'Aggiorna progressi'}});
 if(j===0)picker();
 if(j===1){
 one('#mine').innerHTML=enrolled.filter(id=>id>=2).map(id=>cardQ(Q(id),true)).join('');
 wireQ(one('#mine'));
 one('#recap').innerHTML='<p class="fine note">'+enrolled.filter(doneQ).length+' di '+enrolled.length+' completate · '+gainedQ()+' XP in classifica</p><button class="key full" id="moreQ">Esplora il catalogo</button>'+'<p class="fine note">'+(settled?'Settimana già chiusa: lunedì scegli le sfide nuove.':'Le sfide si chiudono da sole domenica a mezzanotte.')+(lastWeek?' '+lastWeekTxt():'')+'</p>';
 one('#moreQ').onclick=()=>{choose(0);scrollTo(0,0)};
 all('[data-drop]').forEach(b=>b.onclick=()=>replaceQ(+b.dataset.drop))
 }
 dashboard()
}
function setupQ(){
 loadQ();
 cs.slice(0,2).forEach((c,i)=>c.insertAdjacentHTML('beforeend','<button class="textLink dropQ" data-drop="'+i+'">Sostituisci</button>'));
 one('#findQ').oninput=e=>{term=e.target.value;picker()};
 one('#difficulty').onchange=e=>{grade=+e.target.value;picker()};
 all('#cf button').forEach((b,i)=>b.onclick=()=>choose(i));
}
function edit(i){
 show(i?'book':'boots',labels[i],i?'Quanti giorni hai completato in totale?':'Quanti chilometri hai corso in totale?');
 const f=document.createElement('form');
 f.innerHTML=(fixedQ?'':'<p class="fine">Aggiornando confermi tutte le sfide già scelte. Potrai aggiungerne altre.</p>')+'<label for="amount">'+(i?'Giorni':'Chilometri')+'</label><input id="amount" type="number" min="0" max="5" step="'+(i?1:0.1)+'" value="'+progress[i]+'" required><button class="key">Aggiorna</button>';
 modal.insertBefore(f,one('.close'));
 f.onsubmit=e=>{e.preventDefault();fixedQ=true;if(one('#amount').valueAsNumber>progress[i])notaAttivita(Q(i).c,Q(i).j);progress[i]=one('#amount').valueAsNumber;render();if(progress[i]===5){unlocked[i]=true;persistLook();rewardTag(i)}modal.close();refresh(i);saveQ();dashboard();choose(1);syncR(true)}
}
function refresh(i){
 const c=cs[i];c.querySelector('small').textContent=fmt(i);
 c.querySelector('.track').style.setProperty('--v',progress[i]*20+'%');
 c.querySelector('button').textContent=progress[i]===5?'Completata · Modifica':'Aggiorna progressi'
}
progress.forEach((_,i)=>{let b=document.createElement('button');b.className='full key';cs[i].append(b);b.onclick=()=>edit(i);refresh(i)});
cs[2].insertAdjacentHTML('beforeend','<a class="textLink" href="#percorsi/1/0">Apri Corpo · Corsa ›</a>');
