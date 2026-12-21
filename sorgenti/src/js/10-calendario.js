/* Calendario del profilo: un pulsante per ogni attività a cui il giocatore partecipa.
   Un'attività può venire da una missione della base, da una disciplina con sfide attive o da un vizio scelto.
   I giorni delle missioni si leggono dal motore. Gli altri stanno in RPG.state.calendari[chiave][data] = 1 oppure -1.
   Solo dichiarazioni di funzione: lo stato (calAtt, calMese) è in 01-oggi.js. */
function vizi(){return RPG.state.vizi||allR().filter(r=>r.vizio&&(info(r).calendar||info(r).n)).map(r=>r.vizio)} // chi aveva già giorni senza sigarette o cannabis li ritrova scelti
function segniCal(chiave){return RPG.state.calendari?.[chiave]||{}}
function segnaCal(chiave,data,v){
 const tutti=RPG.state.calendari??={},g=tutti[chiave]??={};
 if(v)g[data]=v;else delete g[data];
 RPG.save()
}
function notaAttivita(c,j){segnaCal('d:'+c+':'+j,isoToday,1)} // aggiornare una sfida o un ramo segna il giorno
function sfidaDaChiave(chiave){const id=/^sfida:[^:]+:(\d+)$/.exec(chiave)?.[1];return id===undefined?undefined:Q(+id)}
function attivitaCal(){
 const lista=new Map(),prendi=(nome,ico)=>{const k=nome.toLowerCase();if(!lista.has(k))lista.set(k,{k,nome,ico});return lista.get(k)};
 const missione=id=>{const d=REGOLE.missioniTipi[id];if(!d)return null;const a=prendi(d.breve,d.icona);a.missione=id;return a};
 const disciplina=(c,j)=>{const v=shelves[c]?.[4][j];if(!v)return null;const a=prendi(decodeQ(v[0]),shelves[c][1]);a.c=c;a.j=j;return a};
 for(const m of [...RPG.missionsFor(isoToday),...RPG.plan().missioni]){const a=missione(m.id);if(a)a.attiva=true}
 for(const id of enrolled){const q=Q(id),a=q&&disciplina(q.c,q.j);if(a)a.attiva=true}
 for(const v of vizi()){const a=prendi(v,'shield');a.vizio=v;a.attiva=true}
 // attività lasciate: restano visibili nei mesi in cui hanno almeno un giorno fatto
 for(const [d,g] of Object.entries(RPG.state.giorni))if(d.startsWith(calMese))for(const id of Object.keys(g.fatte))missione(id);
 for(const [k,g] of Object.entries(RPG.state.calendari||{}))if(k.startsWith('d:')&&Object.keys(g).some(d=>d.startsWith(calMese)))disciplina(...k.split(':').slice(1).map(Number));
 for(const m of RPG.state.registro)if(m.tipo==='sfida'&&m.data.startsWith(calMese)){const q=sfidaDaChiave(m.chiave);if(q)disciplina(q.c,q.j)}
 // una missione e una disciplina con lo stesso nome sono la stessa attività
 for(const a of lista.values()){
  if(!a.missione){const t=Object.entries(REGOLE.missioniTipi).find(([,d])=>d.breve.toLowerCase()===a.k);if(t)a.missione=t[0]}
  if(a.c===undefined){const c=shelves.findIndex(s=>s[4].some(v=>decodeQ(v[0]).toLowerCase()===a.k));if(c>=0){a.c=c;a.j=shelves[c][4].findIndex(v=>decodeQ(v[0]).toLowerCase()===a.k)}}
 }
 return [...lista.values()].sort((a,b)=>!!b.attiva-!!a.attiva)
}
function giorniCal(a){ // data → 1 fatto, -1 mancato. I giorni assenti sono liberi o non segnati
 const g={};
 if(a.missione){
  const versioni=[...RPG.state.versioniMissioni].sort((x,y)=>x.dal<y.dal?-1:1);
  for(let d=RPG.state.inizio;d<=isoToday;d=RPG.addDays(d,1)){
   const x=RPG.state.giorni[d];
   if(x?.fatte[a.missione])g[d]=1;
   else if(d<isoToday&&!x?.esenzione&&!RPG.isRest(d)&&(versioni.findLast(v=>v.dal<=d)||versioni[0])?.missioni.some(m=>(m.tipo||m.id)===a.missione))g[d]=-1
  }
 }
 if(a.c!==undefined){
  Object.assign(g,segniCal('d:'+a.c+':'+a.j));
  for(const m of RPG.state.registro)if(m.tipo==='sfida'&&m.importo>=0){const q=sfidaDaChiave(m.chiave);if(q&&q.c===a.c&&q.j===a.j)g[m.data]=1}
 }
 if(a.vizio)Object.assign(g,segniCal('v:'+a.vizio));
 return g
}
function contiCal(a,g){ // serie in corso, serie migliore e totale
 const date=Object.keys(g).sort(),fatti=date.filter(d=>g[d]===1),aSettimane=!a.missione&&!a.vizio;
 let serie=0,record=0;
 if(fatti.length&&aSettimane){ // le sfide sono settimanali: contano le settimane di fila con almeno un giorno
  const fatte=new Set(fatti.map(RPG.weekKey)),ora=RPG.weekKey(isoToday);
  for(let w=RPG.weekKey(fatti[0]);w<=ora;w=RPG.addDays(w,7)){if(fatte.has(w))record=Math.max(record,++serie);else if(w<ora)serie=0}
 }else if(fatti.length)for(let d=date[0];d<=isoToday;d=RPG.addDays(d,1)){
  if(g[d]===1)record=Math.max(record,++serie);
  // nei vizi conta solo ciò che si segna; nelle missioni weekend ed esenzioni non interrompono
  else if(g[d]===-1||a.vizio&&!a.missione&&d<isoToday)serie=0
 }
 return {serie,record,totale:fatti.length,unita:n=>aSettimane?(n===1?' settimana':' settimane'):(n===1?' giorno':' giorni')}
}
function giorniFatti(chiave){ // per i traguardi dei percorsi legati al calendario
 const [tipo,nome]=chiave.split(':'),g=tipo==='v'?{...segniCal(chiave)}:{};
 const id=tipo==='m'?nome:nome==='Sigarette'?'sigarette':null;
 if(id)for(const [d,x] of Object.entries(RPG.state.giorni))if(x.fatte[id])g[d]??=1;
 return Object.values(g).filter(v=>v===1).length
}
function render(){
 const box=one('#calBody'),lista=attivitaCal(),a=lista.find(x=>x.k===calAtt)||lista[0],oggiMese=isoToday.slice(0,7);
 calAtt=a?.k;
 const [anno,mese]=calMese.split('-').map(Number),sposta=n=>RPG.iso(new Date(anno,mese-1+n,1)).slice(0,7);
 const primo=[RPG.state.inizio,...Object.values(RPG.state.calendari||{}).flatMap(Object.keys)].sort()[0].slice(0,7);
 one('#calMonth').innerHTML='<button data-m="-1" aria-label="Mese precedente"'+(calMese<=primo?' disabled':'')+'>‹</button><span>'+monthName(calMese)+' '+anno+'</span><button data-m="1" aria-label="Mese successivo"'+(calMese>=oggiMese?' disabled':'')+'>›</button>';
 all('#calMonth button').forEach(b=>b.onclick=()=>{calMese=sposta(+b.dataset.m);render()});
 one('#calTabs').innerHTML=lista.map(x=>'<button data-k="'+cleanQ(x.k)+'" aria-pressed="'+(x===a)+'"'+(x.attiva?'':' class="passata"')+'>'+icon(x.ico,20)+cleanQ(x.nome)+'</button>').join('')+'<a href="'+paginaVizi()+'">+ Vizio</a>';
 all('#calTabs button').forEach(b=>b.onclick=()=>{calAtt=b.dataset.k;render()});
 if(!a){box.innerHTML='<p class="fine">Qui compaiono le attività a cui partecipi. Scegli una missione, una sfida o un vizio da lasciare.</p><a class="key full" href="#sfide">Scegli un’attività ›</a>';return}
 const g=giorniCal(a),n=contiCal(a,g),nomi=a.vizio?['Senza','Ceduto','Non segnato']:a.missione?['Fatto','Mancato','Libero']:['Fatto','','Libero'];
 const vuoti=(new Date(anno,mese-1,1).getDay()+6)%7,quanti=new Date(anno,mese,0).getDate();
 let celle='';
 for(let i=1;i<=quanti;i++){
  const d=calMese+'-'+String(i).padStart(2,'0'),v=g[d];
  celle+='<button data-d="'+d+'" class="'+(d===isoToday?'today ':'')+(v===1?'yes':v===-1?'no':'')+'"'+(d>isoToday?' disabled':'')+' aria-label="'+i+' '+monthName(calMese)+', '+(d>isoToday?'futuro':(v===1?nomi[0]:v===-1?nomi[1]:nomi[2]).toLowerCase())+'">'+i+'</button>'
 }
 const nelMese=Object.keys(g).filter(d=>d.startsWith(calMese)&&g[d]===1).length;
 box.innerHTML='<div class="calStats" aria-live="polite"><div><b>'+icon('fire',20)+n.serie+'</b><small>Serie · '+n.unita(n.serie).trim()+'</small></div><div><b>'+icon('cup',20)+n.record+'</b><small>Serie migliore</small></div><div><b>'+nelMese+'</b><small>Giorni nel mese</small></div><div><b>'+n.totale+'</b><small>Giorni in tutto</small></div></div>'+
  '<div class="days">'+['L','M','M','G','V','S','D'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(vuoti)+celle+'</div>'+
  '<div class="legend"><span><i class="yes"></i>'+nomi[0]+'</span>'+(nomi[1]?'<span><i class="no"></i>'+nomi[1]+'</span>':'')+'<span><i></i>'+nomi[2]+'</span></div>'+
  '<p class="fine">'+(a.vizio?'Tocca un giorno per segnare com’è andata.':a.missione?'I giorni si segnano da soli quando spunti la missione in Oggi.':'I giorni si segnano da soli quando aggiorni una sfida.')+'</p>';
 box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>apriGiorno(a,b.dataset.d,g[b.dataset.d]))
}
function apriGiorno(a,d,v){
 const titolo=Number(d.slice(8))+' '+monthName(d.slice(0,7))+' · '+cleanQ(a.nome),oggi=d===isoToday;
 const inBase=a.missione&&RPG.missionsFor(d).some(m=>m.id===a.missione);
 if(a.vizio)return show('shield',titolo,'Com’è andata?',[['Senza',()=>mark(a,d,1)],['Ho ceduto',()=>mark(a,d,-1)],['Togli il segno',()=>mark(a,d,0)]]);
 if(oggi&&inBase)return show(a.ico,titolo,v===1?'Missione completata.':'Hai completato la missione?',[v===1?['Togli la spunta',()=>mark(a,d,0)]:['Sì, fatto',()=>mark(a,d,1)]]);
 show(a.ico,titolo,v===1?'Fatto.':v===-1?'Missione mancata.':oggi?'Non ancora registrato: aggiorna una sfida di questa attività e il giorno si segna da solo.':'Nessuna attività registrata, oppure giorno libero.')
}
function mark(a,d,v){
 if(a.missione&&d===isoToday&&RPG.missionsFor(d).some(m=>m.id===a.missione)){
  const r=RPG.toggle(a.missione,v===1);
  if(!r.ok){show('lock','Giornata chiusa',r.motivo||'Non puoi più modificare questa giornata.');return}
  mountBase();score()
 }
 if(a.vizio)segnaCal('v:'+a.vizio,d,v);
 syncR(true);if(!one('[data-page=profilo]').hidden)profile();render();if(location.hash.startsWith('#percorsi/'))nav()
}
function calInPagina(k){ // mostra il calendario di un'attività nella pagina del suo percorso
 calMese=isoToday.slice(0,7);
 const a=attivitaCal().find(x=>x.k===k.toLowerCase());if(!a)return;
 calAtt=a.k;render();one('#calHost').append(one('.cal'))
}

// ---------- vizi da lasciare, dentro la disciplina Liberarsi dai vizi ----------
function postoVizi(){return [5,shelves[5][4].findIndex(v=>v[0]==='Liberarsi dai vizi')]}
function paginaVizi(){const [c,j]=postoVizi();return '#percorsi/'+regions().findIndex(g=>g.c===c)+'/'+j}
function cambiaVizi(lista){RPG.state.vizi=lista;RPG.save();render()}
function viziHTML(c,j){
 const [vc,vj]=postoVizi();if(c!==vc||j!==vj)return '';
 const mostra=[...new Set([...REGOLE.vizi,...vizi()])],conTraguardi=allR().filter(r=>r.vizio&&vizi().includes(r.vizio));
 return '<div class="box viziQ"><h3>Quali vizi vuoi lasciare?</h3><p class="fine">Tocca quelli su cui vuoi lavorare. Ognuno ha il suo calendario nel Profilo.</p><div class="chipsQ">'+mostra.map(v=>'<button data-vizio="'+cleanQ(v)+'" aria-pressed="'+vizi().includes(v)+'">'+cleanQ(v)+'</button>').join('')+'<button data-altro>+ Altro</button></div>'+
  conTraguardi.map(r=>'<a class="textLink" href="#percorsi/'+r.a+'/'+r.j+'">Calendario e traguardi · '+r.vizio+' ›</a>').join('')+(vizi().length?'<a class="textLink" href="#profilo">Apri il calendario ›</a>':'')+'</div>'
}
function wireVizi(){
 const box=one('[data-page]:not([hidden]) .viziQ');if(!box)return;
 const [c,j]=postoVizi(),ridisegna=()=>{all('.viziQ').forEach(b=>b.outerHTML=viziHTML(c,j));wireVizi()};
 box.querySelectorAll('[data-vizio]').forEach(b=>b.onclick=()=>{const v=b.dataset.vizio;cambiaVizi(vizi().includes(v)?vizi().filter(x=>x!==v):[...vizi(),v]);ridisegna()});
 box.querySelector('[data-altro]').onclick=()=>{
  show('shield','Aggiungi un vizio','Scrivi quale abitudine vuoi lasciare.');
  const f=document.createElement('form');f.innerHTML='<label for="vizioN">Nome</label><input id="vizioN" maxlength="24" required autocomplete="off"><button class="key">Aggiungi</button>';
  modal.insertBefore(f,one('.close'));
  f.onsubmit=e=>{e.preventDefault();const n=one('#vizioN').value.trim();if(!n)return;modal.close();const gia=[...REGOLE.vizi,...vizi()].find(v=>v.toLowerCase()===n.toLowerCase())||n;if(!vizi().includes(gia))cambiaVizi([...vizi(),gia]);ridisegna()}
 }
}
