/* Motore delle regole di Real Life RPG.
   Nessun accesso al DOM: tutto il calcolo di XP, livelli, serie, penalità,
   stagioni e premi passa da qui. Lo stato si salva in un unico oggetto
   (RPG.state) che in futuro si potrà sincronizzare con un database condiviso
   sostituendo solo RPG.load() e RPG.save(). */
const REGOLE={
 baseGiornaliera:100,          // tetto giornaliero di XP della base, uguale per tutti
 puntiMissione:[10,15,20],     // XP di una missione facile, media, difficile
 diffPassi:[0,0,1,1,2],        // difficoltà dei 5 traguardi, se la missione non indica la sua (campo diff)
 penalitaMissione:0.25,        // una missione mancata toglie il 25% del suo valore
 giorniRiposo:[0,6],           // domenica e sabato: si guadagna e basta
 difficolta:[                  // sfide di categoria
  {nome:'Facile',xp:15,pen:5},{nome:'Media',xp:30,pen:15},
  {nome:'Difficile',xp:60,pen:30},{nome:'Epica',xp:300,pen:100}],
 tettoSfideGiorno:150,         // XP massimi accreditati dalle sfide in un giorno
 serie:[{giorni:100,molt:1.5},{giorni:30,molt:1.25},{giorni:7,molt:1.1}],
 sogliaGiornoValido:0.5,       // un giorno conta per la serie dal 50% della base
 esenzioniMese:4,
 motiviEsenzione:['Viaggio di 4 ore o più','Malattia','Infortunio','Imprevisto serio'],
 decadimento:{dopoGiorni:3,quota:0.05}, // dal 4º giorno feriale inattivo, −5% del salto di livello al giorno
 ranghi:['Recluta','Esploratore','Viandante','Artigiano','Veterano','Maestro','Architetto','Mentore','Pioniere','Campione','Leggenda'],
 cancelli:[{livello:20,imprese:1}], // Imprese completate in tutto per aprire il cancello: ogni giocatore sceglie quale
 // scaffale = categoria del catalogo, cat = percorso che riceve gli XP. Le prove si contano da quando si sceglie l'Impresa
 imprese:{
  'mezza-maratona':{nome:'Mezza maratona',cat:1,scaffale:0,testo:'Corri 21,1 km in una sola uscita.'},
  'sei-libri':{nome:'Sei libri',cat:0,scaffale:1,testo:'Leggi 6 libri interi.'},
  'conversazione':{nome:'Conversazione in un’altra lingua',cat:0,scaffale:1,testo:'Parla per 30 minuti con qualcuno in una lingua che stai imparando, senza tradurre.'},
  'opera':{nome:'Opera completa',cat:5,scaffale:2,testo:'Lavora almeno 40 ore a un’opera, finiscila e mostrala al gruppo.'},
  'calma':{nome:'Sessanta giorni di calma',cat:4,scaffale:3,testo:'Medita almeno 10 minuti al giorno per 60 giorni, anche non di fila.'},
  'dieci-luoghi':{nome:'Dieci luoghi nuovi',cat:2,scaffale:4,testo:'Visita 10 luoghi dove non sei mai stato e fai una foto in ognuno.'},
  'sessanta-senza':{nome:'Sessanta giorni senza',cat:3,scaffale:5,testo:'Passa 60 giorni di fila senza un’abitudine che vuoi lasciare.'},
  'volontariato':{nome:'Venti ore per gli altri',cat:4,scaffale:6,testo:'Dedica 20 ore al volontariato o a un aiuto concreto.'},
  'cinquanta-pasti':{nome:'Cinquanta pasti',cat:4,scaffale:7,testo:'Cucina 50 pasti da zero, con almeno 10 ricette nuove.'},
  'progetto':{nome:'Progetto finito',cat:0,scaffale:8,testo:'Porta a termine un tuo progetto e fallo usare ad almeno una persona.'}
 },
 traguardiMissione:[7,30,100,180,365],     // giorni completati per i gradi I–V
 premiTraguardo:[25,50,100,200,400],        // XP personali per grado
 gradi:['I','II','III','IV','V'],
 pacchi:[ // in base alla percentuale della base raggiunta nei giorni feriali del mese
  {nome:'Comune',soglia:0.5,premio:{scudi:1}},
  {nome:'Raro',soglia:0.65,premio:{scudi:2}},
  {nome:'Epico',soglia:0.8,premio:{titolo:true}},
  {nome:'Leggendario',soglia:0.9,premio:{esenzioni:1}},
  {nome:'Mitico',soglia:0.97,premio:{trofeo:true}}],
 versioneCatalogo:4,          // cresce quando si aggiungono discipline: vedi aggiunteCatalogo in 05-percorsi.js
 categorie:['Mente','Corpo','Esplorazione','Liberarsi dai vizi','Benessere','Creatività'],
 // ---- missioni della base ----
 // Ogni giocatore ha fino a 8 missioni, tutte scelte dalle categorie a cui partecipa:
 // partecipare a una categoria vuol dire avere almeno una sua missione nella base.
 // Il traguardo ({v}) cresce con il livello della categoria.
 maxMissioni:8,
 costoCambio:50,              // dopo il cambio gratuito, ogni cambio di uno spazio costa XP
 baseComune:[],               // missioni uguali per tutti: per ora nessuna
 livelliPasso:5,              // il traguardo sale ogni 5 livelli della categoria
 missioniTipi:{
  sonno:{breve:'Sonno',nome:'Sonno regolare',diff:2,peso:3,cat:4,icona:'bed',scaffale:3},
  acqua:{breve:'Acqua',nome:'2 litri d’acqua',diff:0,peso:1,cat:4,icona:'bottle',scaffale:0},
  risveglio:{breve:'Risveglio senza telefono',nome:'Niente telefono nella prima mezz’ora',diff:1,peso:2,cat:3,icona:'sun',scaffale:5},
  allenamento:{breve:'Allenamento',nome:'Allenamento · {v} minuti',passi:[10,15,20,30,45],peso:2,cat:1,icona:'sword',scaffale:0},
  camminata:{breve:'Camminata',nome:'Cammina · {v} passi',passi:[4000,6000,8000,10000,12000],peso:2,cat:1,icona:'boots',scaffale:0},
  stretching:{breve:'Stretching',nome:'Stretching · {v} minuti',passi:[5,8,10,15,20],peso:1,cat:1,icona:'flag',scaffale:0},
  lettura:{breve:'Lettura',nome:'Lettura · {v} minuti',passi:[10,15,20,30,45],peso:2,cat:0,icona:'book',scaffale:1},
  lingua:{breve:'Lingue',nome:'Lingua straniera · {v} minuti',passi:[10,15,20,25,30],peso:2,cat:0,icona:'gem',scaffale:1},
  studio:{breve:'Studio',nome:'Studio concentrato · {v} minuti',passi:[15,25,35,45,60],peso:2,cat:0,icona:'block',scaffale:1},
  disegno:{breve:'Disegno',nome:'Disegno · {v} minuti',passi:[10,15,20,30,40],peso:2,cat:5,icona:'map',scaffale:2},
  scrittura:{breve:'Scrittura',nome:'Scrittura · {v} parole',passi:[100,200,300,500,750],peso:2,cat:5,icona:'book',scaffale:2},
  musica:{breve:'Musica',nome:'Musica · {v} minuti',passi:[10,15,20,30,40],peso:2,cat:5,icona:'bell',scaffale:2},
  skincare:{breve:'Skincare',nome:'Skincare mattina e sera',diff:0,peso:1,cat:4,icona:'bottle',scaffale:0},
  meditazione:{breve:'Meditazione',nome:'Meditazione · {v} minuti',passi:[5,8,10,15,20],peso:2,cat:4,icona:'moon',scaffale:3},
  diario:{breve:'Diario',nome:'Diario · {v} righe',passi:[3,5,8,10,15],peso:1,cat:4,icona:'book',scaffale:3},
  aperto:{breve:'All’aperto',nome:'All’aperto · {v} minuti',passi:[15,20,30,45,60],peso:2,cat:2,icona:'map',scaffale:4},
  nuovo:{breve:'Posti nuovi',nome:'Un posto o una strada nuova',diff:1,peso:2,cat:2,icona:'flag',scaffale:4},
  sigarette:{breve:'Sigarette',nome:'Massimo {v} sigarette',zero:'Zero sigarette',passi:[8,6,4,2,0],diff:[1,1,2,2,2],peso:3,cat:3,icona:'shield',scaffale:5},
  social:{breve:'Social',nome:'Social sotto i {v} minuti',passi:[90,60,45,30,20],peso:2,cat:3,icona:'fire',scaffale:5},
  notte:{breve:'Sera senza schermi',nome:'Niente schermi dopo le 23',diff:1,peso:2,cat:3,icona:'moon',scaffale:5},
  amici:{breve:'Amici',nome:'Scrivi o chiama un amico',diff:0,peso:1,cat:4,icona:'group',scaffale:6},
  presenza:{breve:'Tempo insieme',nome:'Tempo con qualcuno senza telefono · {v} minuti',passi:[15,20,30,45,60],peso:2,cat:4,icona:'face',scaffale:6},
  riordino:{breve:'Riordino',nome:'Riordino · {v} minuti',passi:[10,10,15,20,30],peso:1,cat:4,icona:'block',scaffale:7},
  cucina:{breve:'Cucina',nome:'Cucina un pasto',diff:1,peso:2,cat:4,icona:'chest',scaffale:7},
  progetto:{breve:'Progetto',nome:'Lavora al tuo progetto · {v} minuti',passi:[20,30,45,60,90],peso:2,cat:0,icona:'gem',scaffale:8}
 },
 // ---- vizi proposti in Liberarsi dai vizi: ognuno può aggiungerne altri ----
 vizi:['Sigarette','Cannabis','Alcol','Cibo spazzatura','Gioco d’azzardo'],
 // ---- boss del mese: obiettivo comune del gruppo in XP di stagione ----
 boss:{nome:'Spettro glaciale',xpPerGiocatore:2000,premio:{scudi:1}},
 // ---- livelli delle sfide ----
 // serve = settimane completate a quel livello per aprire il successivo. Dal terzo livello (indice 2) ci sono tre rami.
 livelliSfida:[{nome:'Principiante',xp:15,pen:5,serve:2},{nome:'Base',xp:30,pen:15,serve:3},{nome:'Intermedio',xp:45,pen:20,serve:4},
  {nome:'Avanzato',xp:60,pen:30,serve:6},{nome:'Esperto',xp:90,pen:45,serve:0}],
 maxSfide:5,                  // sfide in classifica per settimana
 // ---- oggetti dell'Armadio con effetti ----
 // effetto.tipo: xp (missioni e sfide), sfide (solo sfide), penalita (riduce le penalità),
 // traguardi (XP delle medaglie). cat null = tutte le categorie.
 rarita:{Comune:{ordine:0},Raro:{ordine:1},Epico:{ordine:2},Leggendario:{ordine:3}},
 tettoOggetti:0.30,          // bonus massimo degli oggetti su un singolo guadagno
 tettoRiduzione:0.50,        // riduzione massima di una penalità
 oggetti:{ // chiave = slot:variante dell'Armadio
  '0:1':{nome:'Sciarpa del sonno',rarita:'Comune',effetto:{tipo:'xp',cat:4,valore:0.03},sblocco:{tipo:'serie',giorni:7}},
  '0:2':{nome:'Sciarpa della calma',rarita:'Raro',effetto:{tipo:'penalita',cat:4,valore:0.25},sblocco:{tipo:'serie',giorni:30}},
  '0:3':{nome:'Sciarpa del sole',rarita:'Comune',effetto:{tipo:'xp',cat:2,valore:0.03},sblocco:{tipo:'premio'}},
  '0:4':{nome:'Sciarpa della menta',rarita:'Comune',effetto:{tipo:'xp',cat:5,valore:0.03},sblocco:{tipo:'premio'}},
  '0:5':{nome:'Sciarpa della notte',rarita:'Raro',effetto:{tipo:'xp',cat:0,valore:0.07},sblocco:{tipo:'premio'}},
  '1:1':{nome:'Tunica del corridore',rarita:'Raro',effetto:{tipo:'sfide',cat:1,valore:0.07},sblocco:{tipo:'premio'}},
  '1:2':{nome:'Tunica del poliglotta',rarita:'Raro',effetto:{tipo:'sfide',cat:0,valore:0.07},sblocco:{tipo:'premio'}},
  '1:3':{nome:'Tunica rubino',rarita:'Comune',effetto:{tipo:'xp',cat:1,valore:0.03},sblocco:{tipo:'premio'}},
  '1:4':{nome:'Tunica prisma',rarita:'Epico',effetto:{tipo:'traguardi',cat:null,valore:0.12},sblocco:{tipo:'premio'}},
  '1:5':{nome:'Tunica di bronzo',rarita:'Comune',effetto:{tipo:'xp',cat:3,valore:0.03},sblocco:{tipo:'premio'}},
  '2:1':{nome:'Spada di cristallo',rarita:'Epico',effetto:{tipo:'sfide',cat:null,valore:0.12},sblocco:{tipo:'livello',livello:10}},
  '3:1':{nome:'Scudo d’acciaio',rarita:'Raro',effetto:{tipo:'penalita',cat:null,valore:0.15},sblocco:{tipo:'pacco',nome:'Raro'}},
  '4:1':{nome:'Visiera dell’esploratore',rarita:'Comune',effetto:{tipo:'xp',cat:2,valore:0.03},sblocco:{tipo:'categoria',cat:2,livello:10}},
  '4:2':{nome:'Berretto del pensatore',rarita:'Raro',effetto:{tipo:'xp',cat:0,valore:0.07},sblocco:{tipo:'categoria',cat:0,livello:14}},
  '5:1':{nome:'Lenti da lettura',rarita:'Comune',effetto:{tipo:'xp',cat:0,valore:0.03},sblocco:{tipo:'medaglia',cat:0,grado:1}},
  '5:2':{nome:'Lenti del lettore',rarita:'Raro',effetto:{tipo:'xp',cat:0,valore:0.07},sblocco:{tipo:'medaglia',cat:0,grado:2}},
  '6:1':{nome:'Maschera della notte',rarita:'Comune',effetto:{tipo:'penalita',cat:3,valore:0.10},sblocco:{tipo:'categoria',cat:3,livello:8}},
  '6:2':{nome:'Maschera della volpe',rarita:'Leggendario',effetto:{tipo:'traguardi',cat:null,valore:0.20},sblocco:{tipo:'pacco',nome:'Leggendario'}},
  '7:1':{nome:'Polsini della costanza',rarita:'Comune',effetto:{tipo:'xp',cat:1,valore:0.03},sblocco:{tipo:'serie',giorni:14}},
  '7:2':{nome:'Polsini di giada',rarita:'Raro',effetto:{tipo:'xp',cat:4,valore:0.07},sblocco:{tipo:'pacco',nome:'Comune'}},
  '8:1':{nome:'Pantaloni del bosco',rarita:'Comune',effetto:{tipo:'xp',cat:2,valore:0.03},sblocco:{tipo:'medaglia',cat:2,grado:1}},
  '8:2':{nome:'Pantaloni dell’artista',rarita:'Raro',effetto:{tipo:'xp',cat:5,valore:0.07},sblocco:{tipo:'categoria',cat:5,livello:5}},
  '9:1':{nome:'Scarpe da gara',rarita:'Epico',effetto:{tipo:'sfide',cat:1,valore:0.12},sblocco:{tipo:'impresa',id:'mezza-maratona'}},
  '9:2':{nome:'Scarpe del viandante',rarita:'Comune',effetto:{tipo:'xp',cat:1,valore:0.03},sblocco:{tipo:'medaglia',cat:1,grado:1}},
  '10:1':{nome:'Guanti della volontà',rarita:'Raro',effetto:{tipo:'xp',cat:3,valore:0.07},sblocco:{tipo:'medaglia',cat:3,grado:2}},
  '10:2':{nome:'Guanti arcani',rarita:'Leggendario',effetto:{tipo:'xp',cat:null,valore:0.08},sblocco:{tipo:'boss'}},
  '11:1':{nome:'Cintura solare',rarita:'Epico',effetto:{tipo:'xp',cat:4,valore:0.12},sblocco:{tipo:'pacco',nome:'Epico'}},
  '11:2':{nome:'Cintura glaciale',rarita:'Leggendario',effetto:{tipo:'sfide',cat:null,valore:0.20},sblocco:{tipo:'pacco',nome:'Mitico'}}
 }
};

const RPG=(()=>{
 const KEY='realLife.motore.1';
 const pad=n=>String(n).padStart(2,'0');
 const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
 const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
 const month=s=>s.slice(0,7);
 const isRest=s=>REGOLE.giorniRiposo.includes(parse(s).getDay());
 function weekKey(s){ // lunedì della settimana
  const d=parse(s),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)
 }
 let clock=()=>iso(new Date());
 let state=null;

 // ---------- curva dei livelli ----------
 const step=L=>Math.round(20*Math.pow(L,1.5));          // XP per passare da L a L+1
 const stepCat=L=>Math.round(10*Math.pow(L,1.5));       // curva più corta per le categorie
 function levelFrom(xp,fn=step,max=100){
  let L=1,acc=0;
  while(L<max&&xp>=acc+fn(L)){acc+=fn(L);L++}
  return {livello:L,base:acc,prossimo:L<max?acc+fn(L):acc,salto:fn(L)}
 }
 const totalFor=L=>{let t=0;for(let i=1;i<L;i++)t+=step(i);return t};
 const rankOf=L=>REGOLE.ranghi[Math.min(10,Math.floor(L/10))];

 // ---------- missioni della base ----------
 // Fino al giorno prima di state.puntiDal i pesi (1, 2, 3) dividevano i 100 XP in proporzione.
 // Da quel giorno ogni missione vale XP fissi secondo la difficoltà (REGOLE.puntiMissione), con il tetto a 100.
 function points(missions){
  const tot=missions.reduce((a,m)=>a+m.peso,0)||1;
  const raw=missions.map(m=>m.peso*REGOLE.baseGiornaliera/tot);
  const out=raw.map(Math.floor);
  let rest=REGOLE.baseGiornaliera-out.reduce((a,b)=>a+b,0);
  raw.map((v,i)=>({i,f:v-Math.floor(v)})).sort((a,b)=>b.f-a.f||a.i-b.i).forEach(({i})=>{if(rest>0){out[i]++;rest--}});
  return missions.map((m,i)=>({...m,punti:out[i]}))
 }
 function stepOf(def){ // traguardo attuale in base al livello della categoria
  if(!def.passi)return null;
  const lv=levelFrom(Math.max(0,sum(m=>m.cat===def.cat)+(state.saldiCategorie?.[def.cat]||0)),stepCat,50).livello;
  return def.passi[Math.min(def.passi.length-1,Math.floor((lv-1)/REGOLE.livelliPasso))]
 }
 function expand(m){ // una missione salvata ({tipo, slot}) diventa nome, peso, categoria e traguardo
  if(!m.tipo)return m;
  const def=REGOLE.missioniTipi[m.tipo];if(!def)return null;
  const v=stepOf(def),nome=v===0&&def.zero?def.zero:def.nome.replace('{v}',v===null?'':Number(v).toLocaleString('it-IT'));
  const diff=def.passi?(def.diff||REGOLE.diffPassi)[def.passi.indexOf(v)]:def.diff;
  const next=def.passi?def.passi.find((x,i)=>i>def.passi.indexOf(v)&&x!==v):undefined;
  return {id:m.tipo,tipo:m.tipo,slot:m.slot,nome,peso:def.peso,diff,cat:def.cat,icona:def.icona,scaffale:def.scaffale,valore:v,prossimo:next}
 }
 function versionFor(date){return state.versioniMissioni.filter(x=>x.dal<=date).sort((a,b)=>a.dal<b.dal?1:-1)[0]||state.versioniMissioni[0]}
 function missionsFor(date){ // le modifiche valgono dal giorno indicato
  const list=versionFor(date).missioni.map(expand).filter(Boolean);
  if(!fixedPoints(date))return points(list);
  const fatte=state.giorni[date]?.fatte||{}; // una missione spuntata conserva gli XP che valeva in quel momento
  return list.map(m=>({...m,punti:typeof fatte[m.id]==='number'?fatte[m.id]:REGOLE.puntiMissione[m.diff??m.peso-1]}))
 }
 const fixedPoints=date=>!!state.puntiDal&&date>=state.puntiDal;
 const penaltyOf=m=>Math.max(1,Math.round(m.punti*REGOLE.penalitaMissione));

 // ---------- oggetti equipaggiati ----------
 const owns=k=>!!state.oggetti?.[k];
 function equipped(look=state.equip){ // oggetti indossati e posseduti, con i loro dati
  return (look||[]).map((v,s)=>s+':'+v).filter(k=>REGOLE.oggetti[k]&&owns(k)).map(k=>({chiave:k,...REGOLE.oggetti[k]}))
 }
 function bonus(tipi,cat){ // somma degli effetti che valgono per questo guadagno
  const tot=equipped().filter(o=>tipi.includes(o.effetto.tipo)&&(o.effetto.cat===null||o.effetto.cat===cat)).reduce((a,o)=>a+o.effetto.valore,0);
  return Math.min(tot,tipi.includes('penalita')?REGOLE.tettoRiduzione:REGOLE.tettoOggetti)
 }
 const pctTxt=v=>Math.round(v*100)+'%';
 function gain(base,k,tipi,cat){ // guadagno con serie e oggetti, e la nota che lo spiega
  const b=bonus(tipi,cat),amount=Math.round(base*k*(1+b));
  return {amount,nota:(k>1?' ×'+String(k).replace('.',','):'')+(b>0?' · oggetti +'+pctTxt(b):'')}
 }
 function loss(base,cat){const r=bonus(['penalita'],cat);return {amount:Math.max(0,Math.round(base*(1-r))),nota:r>0?' · oggetti −'+pctTxt(r):''}}

 // ---------- registro XP ----------
 function add(chiave,dati){
  if(state.registro.some(m=>m.chiave===chiave))return false;
  state.registro.push({chiave,data:dati.data||clock(),importo:Math.round(dati.importo),tipo:dati.tipo,cat:dati.cat??null,stagione:dati.stagione!==false,nota:dati.nota||''});
  return true
 }
 function remove(chiave){const n=state.registro.length;state.registro=state.registro.filter(m=>m.chiave!==chiave);return n!==state.registro.length}
 const has=chiave=>state.registro.some(m=>m.chiave===chiave);
 const sum=f=>state.registro.filter(f).reduce((a,m)=>a+m.importo,0);

 // ---------- giornate ----------
 const log=date=>state.giorni[date]??={fatte:{},esenzione:null,chiusa:false};
 function rawBase(date){ // punti della base senza moltiplicatore
  const g=state.giorni[date];if(!g)return 0;
  return Math.min(REGOLE.baseGiornaliera,missionsFor(date).reduce((a,m)=>a+(g.fatte[m.id]?m.punti:0),0))
 }
 function dayKind(date){ // valido, neutro (weekend o esenzione), mancato
  const g=state.giorni[date];
  if(g?.esenzione)return 'neutro';
  if(rawBase(date)>=REGOLE.baseGiornaliera*REGOLE.sogliaGiornoValido)return 'valido';
  if(isRest(date))return 'neutro';
  return 'mancato'
 }
 function streakUntil(date){ // serie di giorni validi fino a date compresa (neutri non interrompono)
  let n=0,d=date;
  while(d>=state.inizio){
   const k=dayKind(d);
   if(k==='valido')n++;else if(k==='mancato')break;
   d=addDays(d,-1)
  }
  return n
 }
 function streak(){ // oggi conta se è già valido, altrimenti non interrompe
  const t=clock();
  return dayKind(t)==='valido'?streakUntil(t):streakUntil(addDays(t,-1))
 }
 const multFor=n=>(REGOLE.serie.find(s=>n>=s.giorni)||{molt:1}).molt;
 const multOn=date=>multFor(streakUntil(addDays(date,-1))); // serie a inizio giornata

 function capBase(date){ // il tetto di 100 XP si applica nell'ordine in cui le missioni sono state spuntate
  let room=REGOLE.baseGiornaliera;
  for(const [id,punti] of Object.entries(state.giorni[date].fatte)){
   const m=state.registro.find(x=>x.chiave==='base:'+date+':'+id);if(!m||m.punti===undefined)continue;
   const punt=Math.min(punti,room);room-=punt;
   if(punt!==m.punti){m.punti=punt;m.importo=Math.round(punt*m.fattore)}
  }
 }
 function toggle(missionId,done,date=clock()){
  const g=log(date);
  if(g.chiusa)return {ok:false,motivo:'Giornata già chiusa'};
  const m=missionsFor(date).find(x=>x.id===missionId);if(!m)return {ok:false};
  const key='base:'+date+':'+m.id;
  const fissi=fixedPoints(date);
  if(done){
   g.fatte[m.id]??=fissi?m.punti:true;
   const k=multOn(date),r=gain(m.punti,k,['xp'],m.cat);
   if(add(key,{data:date,importo:r.amount,tipo:'base',cat:m.cat,nota:m.nome+r.nota})&&fissi)Object.assign(state.registro.at(-1),{punti:m.punti,fattore:k*(1+bonus(['xp'],m.cat))})
  }else{delete g.fatte[m.id];remove(key)}
  if(fissi)capBase(date);
  checkMedals(date);checkItems(date);save();return {ok:true}
 }
 function exempt(motivo,date=clock()){
  const used=Object.entries(state.giorni).filter(([d,g])=>month(d)===month(date)&&g.esenzione).length;
  const extra=state.inventario.esenzioniExtra||0;
  if(state.giorni[date]?.esenzione)return {ok:false,motivo:'Giornata già esentata'};
  if(used>=REGOLE.esenzioniMese+extra)return {ok:false,motivo:'Hai usato tutte le esenzioni del mese'};
  if(!REGOLE.motiviEsenzione.includes(motivo))return {ok:false,motivo:'Motivo non previsto dalle regole'};
  log(date).esenzione=motivo;save();return {ok:true}
 }
 const exemptionsLeft=(date=clock())=>REGOLE.esenzioniMese+(state.inventario.esenzioniExtra||0)-Object.entries(state.giorni).filter(([d,g])=>month(d)===month(date)&&g.esenzione).length;

 function closeDay(date){ // penalità per le missioni mancate e decadimento
  const g=log(date);if(g.chiusa)return;
  if(!isRest(date)&&!g.esenzione&&rawBase(date)<REGOLE.baseGiornaliera){ // al tetto le missioni non fatte non costano nulla
   for(const m of missionsFor(date))if(!g.fatte[m.id]){const r=loss(penaltyOf(m),m.cat);add('malus:'+date+':'+m.id,{data:date,importo:-r.amount,tipo:'penalita',cat:m.cat,nota:m.nome+' mancata'+r.nota})}
  }
  // decadimento: conta i giorni feriali consecutivi senza nessuna missione
  let idle=0,d=date;
  while(d>=state.inizio){
   const x=state.giorni[d];
   if(x?.esenzione||isRest(d)){d=addDays(d,-1);continue}
   if(x&&Object.keys(x.fatte).length)break;
   idle++;d=addDays(d,-1)
  }
  if(idle>REGOLE.decadimento.dopoGiorni){
   const xp=lifetime(),lv=levelFrom(xp),floor=totalFor(Math.max(1,Math.floor(lv.livello/10)*10));
   const loss=Math.min(Math.round(lv.salto*REGOLE.decadimento.quota),Math.max(0,xp-floor));
   if(loss>0)add('decadimento:'+date,{data:date,importo:-loss,tipo:'decadimento',stagione:false,nota:'Inattività da '+idle+' giorni feriali'});
  }
  g.chiusa=true
 }
 function catchUp(){ // chiude da sola le giornate passate e le stagioni finite
  let d=state.ultimaChiusura?addDays(state.ultimaChiusura,1):state.inizio;
  const t=clock();
  while(d<t){closeDay(d);state.ultimaChiusura=d;d=addDays(d,1)}
  closeSeasons();save()
 }

 // ---------- sfide ----------
 function challengeToday(date){return sum(m=>m.tipo==='sfida'&&m.data===date&&m.importo>0)}
 function creditChallenge(id,{xp,cat,nome,personale,c,j},date=clock()){
  const key='sfida:'+weekKey(date)+':'+id;
  if(has(key))return 0;
  noteCompletion(c,j,key,true);
  const r=gain(xp,multOn(date),['xp','sfide'],cat),full=r.amount;
  const room=personale?full:Math.max(0,REGOLE.tettoSfideGiorno-challengeToday(date));
  const amount=Math.min(full,room);
  add(key,{data:date,importo:amount,tipo:'sfida',cat,stagione:!personale,nota:nome+r.nota+(amount<full?' (tetto giornaliero)':'')});
  checkItems(date);save();return amount
 }
 function uncreditChallenge(id,date=clock(),c,j){const key='sfida:'+weekKey(date)+':'+id,r=remove(key);if(r){noteCompletion(c,j,key,false);save()}return r}
 function failChallenge(id,{pen,cat,nome,personale},date=clock()){
  const r=loss(pen,cat);add('sfida-mancata:'+weekKey(date)+':'+id,{data:date,importo:-r.amount,tipo:'penalita',cat,stagione:!personale,nota:nome+' non completata'+r.nota});save()
 }
 function reopenChallenge(id,date=clock()){const r=remove('sfida-mancata:'+weekKey(date)+':'+id);if(r)save();return r}
 // ogni cancello richiede un'Impresa a scelta: se ne completa una per cancello, così il premio è uguale per tutti
 const impreseFatte=()=>Object.keys(state.imprese).length;
 const impresaAperta=()=>impreseFatte()<Math.max(...REGOLE.cancelli.map(c=>c.imprese));
 function chooseImpresa(id){if(!REGOLE.imprese[id]||state.imprese[id]||!impresaAperta())return false;state.impresaScelta={id,dal:clock()};save();return true}
 function completeImpresa(id,date=clock()){
  const imp=REGOLE.imprese[id];if(!imp||state.imprese[id]||!impresaAperta())return false;
  state.imprese[id]=date;delete state.impresaScelta;
  const r=gain(REGOLE.difficolta[3].xp,1,['xp','sfide'],imp.cat);
  add('impresa:'+id,{data:date,importo:r.amount,tipo:'impresa',cat:imp.cat,nota:imp.nome+r.nota});
  checkItems(date);save();return true
 }

 // ---------- traguardi delle missioni (medaglie) ----------
 function missionDays(id){return Object.values(state.giorni).filter(g=>g.fatte[id]).length}
 function checkMedals(date){
  for(const m of missionsFor(date)){
   const n=missionDays(m.id);
   REGOLE.traguardiMissione.forEach((need,i)=>{
    if(n>=need&&!has('medaglia:'+m.id+':'+i)){const r=gain(REGOLE.premiTraguardo[i],1,['traguardi'],m.cat);add('medaglia:'+m.id+':'+i,{data:date,importo:r.amount,tipo:'medaglia',cat:m.cat,stagione:false,nota:m.nome+' · grado '+REGOLE.gradi[i]+r.nota})}
   })
  }
 }
 function medals(){
  return missionsFor(clock()).map(m=>{
   const n=missionDays(m.id),g=REGOLE.traguardiMissione.filter(x=>n>=x).length;
   return {id:m.id,nome:m.nome,giorni:n,grado:g,prossimo:REGOLE.traguardiMissione[g]??null}
  })
 }

 // ---------- sblocco degli oggetti ----------
 function medalGrade(cat){ // grado più alto tra le missioni di una categoria
  return Math.max(0,...missionsFor(clock()).filter(m=>m.cat===cat).map(m=>REGOLE.traguardiMissione.filter(x=>missionDays(m.id)>=x).length))
 }
 function packsEver(){ // pacchi raggiunti nelle stagioni chiuse
  return new Set(state.stagioniChiuse.flatMap(m=>pack(m).raggiunti))
 }
 function met(c){
  switch(c.tipo){
   case 'serie':return Math.max(streak(),state.serieMax||0)>=c.giorni;
   case 'livello':return hero().livello>=c.livello;
   case 'categoria':return categories()[c.cat].livello>=c.livello;
   case 'medaglia':return medalGrade(c.cat)>=c.grado;
   case 'impresa':return !!state.imprese[c.id];
   case 'pacco':return packsEver().has(c.nome);
   case 'boss':return (state.bossVinti||0)>0;
   default:return false // 'premio': lo assegna la sfida che lo mette in palio
  }
 }
 function checkItems(date=clock()){
  state.oggetti??={};state.serieMax=Math.max(state.serieMax||0,streak());
  const nuovi=[];
  for(const [k,o] of Object.entries(REGOLE.oggetti))if(!owns(k)&&met(o.sblocco)){state.oggetti[k]=date;nuovi.push(k)}
  if(nuovi.length)state.nuoviOggetti=[...(state.nuoviOggetti||[]),...nuovi];
  return nuovi
 }
 function grantItem(k,date=clock()){if(!REGOLE.oggetti[k]||owns(k))return false;state.oggetti[k]=date;state.nuoviOggetti=[...(state.nuoviOggetti||[]),k];save();return true}
 function setEquip(look){state.equip=[...look];save()}
 function unlockText(c){
  const cat=n=>REGOLE.categorie[n];
  return {serie:'Raggiungi una serie di '+c.giorni+' giorni',livello:'Raggiungi il livello '+c.livello,categoria:'Porta '+cat(c.cat)+' al livello '+c.livello,
   medaglia:'Ottieni una medaglia di grado '+REGOLE.gradi[(c.grado||1)-1]+' in una missione di '+cat(c.cat),impresa:'Completa l’Impresa '+(REGOLE.imprese[c.id]?.nome||''),
   pacco:'Ottieni il pacco '+c.nome+' a fine mese',boss:'Sconfiggi un boss del mese con il gruppo',premio:'Premio di una sfida'}[c.tipo]||''
 }
 function effectText(e){
  const dove=e.cat===null?'tutte le categorie':REGOLE.categorie[e.cat];
  return {xp:'+'+pctTxt(e.valore)+' XP in '+dove,sfide:'+'+pctTxt(e.valore)+' XP dalle sfide di '+dove,penalita:'−'+pctTxt(e.valore)+' penalità in '+dove,traguardi:'+'+pctTxt(e.valore)+' XP dalle medaglie'}[e.tipo]
 }
 function activeEffects(look=state.equip){ // riepilogo per tipo e categoria, con i tetti applicati
  const out={};
  for(const o of equipped(look)){const k=o.effetto.tipo+':'+o.effetto.cat;out[k]=(out[k]||0)+o.effetto.valore}
  return Object.entries(out).map(([k,v])=>{const [tipo,c]=k.split(':');const cap=tipo==='penalita'?REGOLE.tettoRiduzione:REGOLE.tettoOggetti;return effectText({tipo,cat:c==='null'?null:+c,valore:Math.min(v,cap)})})
 }

 // ---------- livelli, ranghi, cancelli ----------
 function lifetime(extra=0){return state.saldoIniziale+sum(()=>true)+extra}
 function hero(extra=0){ // extra: XP personali calcolati fuori (traguardi dei percorsi)
  const xp=Math.max(0,lifetime(extra)),raw=levelFrom(xp);
  let lv=raw,gate=null;
  for(const c of REGOLE.cancelli)if(raw.livello>=c.livello&&impreseFatte()<c.imprese){lv=levelFrom(totalFor(c.livello)-1);gate=c;break}
  const next=REGOLE.cancelli.find(c=>impreseFatte()<c.imprese&&c.livello>lv.livello)||gate;
  return {xp,livello:lv.livello,rango:rankOf(lv.livello),base:lv.base,prossimo:lv.prossimo,salto:lv.salto,
   bloccato:gate?{livello:gate.livello}:null,
   cancello:next?{livello:next.livello}:null,
   serie:streak(),moltiplicatore:multFor(streak()),scudi:state.inventario.scudi}
 }
 function categories(extra=[]){
  return REGOLE.categorie.map((nome,i)=>{
   const xp=Math.max(0,sum(m=>m.cat===i)+(state.saldiCategorie[i]||0)+(extra[i]||0));
   const l=levelFrom(xp,stepCat,50);
   return {nome,xp,livello:l.livello,prossimo:l.prossimo,base:l.base}
  })
 }

 // ---------- scudi ----------
 function useShield(chiave){
  const m=state.registro.find(x=>x.chiave===chiave);
  if(!m||m.importo>=0||m.tipo==='decadimento')return {ok:false,motivo:'Lo scudo annulla solo una penalità'};
  if(state.inventario.scudi<1)return {ok:false,motivo:'Non hai scudi'};
  if(has('scudo:'+chiave))return {ok:false,motivo:'Penalità già annullata'};
  state.inventario.scudi--;
  add('scudo:'+chiave,{data:clock(),importo:-m.importo,tipo:'scudo',cat:m.cat,stagione:m.stagione,nota:'Scudo su: '+m.nota});
  save();return {ok:true}
 }

 // ---------- stagioni e pacchi ----------
 function seasonXP(mese=month(clock())){return sum(m=>m.stagione&&month(m.data)===mese)}
 function seasonDays(mese,until){ // giorni feriali del mese fino a until (compreso)
  const out=[];let d=mese+'-01';
  while(month(d)===mese&&d<=until){if(!isRest(d)&&d>=state.inizio&&!state.giorni[d]?.esenzione)out.push(d);d=addDays(d,1)}
  return out
 }
 function pack(mese=month(clock())){
  const t=clock(),last=month(t)===mese?t:addDays(addDays(mese+'-01',32).slice(0,7)+'-01',-1);
  const days=seasonDays(mese,last);
  const pct=days.length?days.reduce((a,d)=>a+Math.min(REGOLE.baseGiornaliera,rawBase(d)),0)/(days.length*REGOLE.baseGiornaliera):0;
  const reached=REGOLE.pacchi.filter(p=>pct>=p.soglia);
  const next=REGOLE.pacchi.find(p=>pct<p.soglia)||null;
  return {mese,percentuale:pct,raggiunti:reached.map(p=>p.nome),prossimo:next}
 }
 function closeSeasons(){
  const now=month(clock());
  let m=month(state.inizio);
  while(m<now){
   if(!state.stagioniChiuse.includes(m)){
    const p=pack(m),inv=state.inventario;
    REGOLE.pacchi.filter(x=>p.raggiunti.includes(x.nome)).forEach(x=>{
     if(x.premio.scudi)inv.scudi+=x.premio.scudi;
     if(x.premio.esenzioni)inv.esenzioniExtra=(inv.esenzioniExtra||0)+x.premio.esenzioni;
     if(x.premio.titolo)inv.titoli.push('Epico · '+m);
     if(x.premio.trofeo)inv.trofei.push('Mitico · '+m);
    });
    state.stagioniChiuse.push(m);checkItems()
   }
   m=month(addDays(m+'-01',32))
  }
 }

 // ---------- stato, salvataggio, dati di partenza ----------
 function fresh(){
  const t=clock(),start=month(t)+'-01';
  const missioni=[...REGOLE.baseComune,'sonno','lettura','skincare','allenamento','sigarette','acqua'].map((tipo,slot)=>({tipo,slot}));
  return {versione:3,giocatore:'Ale',inizio:start,ultimaChiusura:null,saldoIniziale:3300,
   saldiCategorie:[1400,600,2300,900,700,0],
   versioniMissioni:[{dal:start,missioni}],giorni:{},registro:[],imprese:{},
   inventario:{scudi:2,esenzioniExtra:0,titoli:[],trofei:[]},stagioniChiuse:[],
   oggetti:{},equip:[0,0,1,0,0,0,0,0,0,0,0,0],nuoviOggetti:[],serieMax:0,cambi:{},completate:{'0:0':['demo:1','demo:2','demo:3'],'1:0':['demo:4']},nuoviRami:[]}
 }
 function seedDemo(){ // storico dimostrativo del mese, solo alla prima apertura
  const t=clock();let d=state.inizio,i=0;
  const pattern=[['sonno','acqua','lettura','skincare','allenamento','sigarette'],['sonno','acqua','lettura','allenamento','sigarette'],['sonno','skincare','sigarette','acqua'],['sonno','lettura','allenamento','sigarette','skincare']];
  while(d<t){
   if(!isRest(d)||i%3===0)pattern[i%4].forEach(id=>toggle(id,true,d));
   i++;d=addDays(d,1)
  }
  ['sonno','acqua','allenamento'].forEach(id=>toggle(id,true,t))
 }
 function load(){
  try{state=JSON.parse(localStorage.getItem(KEY))}catch{state=null}
  if(!state||state.versione!==3){state=fresh();seedDemo()}
  state.cambi??={};state.completate??={};state.nuoviRami??=[];state.oggetti??={};state.equip??=[0,0,1,0,0,0,0,0,0,0,0,0];state.nuoviOggetti??=[];
  alignFirstDay();
  // passaggio agli XP fissi: da oggi, o da domani se oggi c'è già qualcosa di spuntato. I giorni passati non cambiano
  state.puntiDal??=Object.keys(state.giorni[clock()]?.fatte||{}).length?addDays(clock(),1):clock();
  catchUp();checkItems();state.nuoviOggetti=[];save();return state
 }
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
 function setMissions(missioni,dal=addDays(clock(),1)){ // valgono da domani: niente trucchi a metà giornata
  if(!missioni.length||missioni.length>REGOLE.maxMissioni)return {ok:false,motivo:'Da 1 a '+REGOLE.maxMissioni+' missioni'};
  if(missioni.some(m=>m.tipo?!REGOLE.missioniTipi[m.tipo]:![1,2,3].includes(m.peso)||!m.nome?.trim()))return {ok:false,motivo:'Missione non valida'};
  state.versioniMissioni=state.versioniMissioni.filter(v=>v.dal<dal);
  state.versioniMissioni.push({dal,missioni});save();return {ok:true,dal}
 }
 // ---------- gestione degli 8 spazi della base ----------
 const pending=()=>versionFor(addDays(clock(),1)).missioni.map(m=>({...m}));
 // primo giorno: finché la base è in costruzione e nessuna missione di oggi è spuntata, le scelte valgono subito
 function startsToday(){
  const t=clock();
  return !state.versioniMissioni.some(v=>v.dal<t&&v.missioni.length)&&!Object.keys(state.giorni[t]?.fatte||{}).length
 }
 function alignFirstDay(){ // salvataggi in cui le missioni scelte il primo giorno, dopo la prima, erano finite a domani
  if(startsToday()&&state.versioniMissioni.some(v=>v.dal>clock()))setMissions(pending(),clock())
 }
 function plan(){ // missioni di domani, con lo stato dei cambi della stagione
  const used=state.cambi?.[month(clock())]||{};
  return {missioni:missionsFor(addDays(clock(),1)),max:REGOLE.maxMissioni,cambiUsati:used,costo:REGOLE.costoCambio}
 }
 function joined(){ // categorie a cui partecipi: quelle con almeno una missione nella base (oggi o da domani)
  return [...new Set([...missionsFor(clock()),...missionsFor(addDays(clock(),1))].map(m=>m.scaffale).filter(x=>x!==null&&x!==undefined))]
 }
 function addMission(tipo){
  const list=pending();
  if(!REGOLE.missioniTipi[tipo])return {ok:false,motivo:'Missione sconosciuta'};
  if(list.some(m=>m.tipo===tipo))return {ok:false,motivo:'È già nella tua base'};
  if(list.length>=REGOLE.maxMissioni)return {ok:false,motivo:'Hai già '+REGOLE.maxMissioni+' missioni: sostituiscine una'};
  const slots=new Set(list.map(m=>m.slot));let slot=0;while(slots.has(slot))slot++;
  list.push({tipo,slot});
  return setMissions(list,startsToday()?clock():undefined)
 }
 function changeCost(slot){return state.cambi?.[month(clock())]?.[slot]?REGOLE.costoCambio:0}
 function changeSlot(slot,tipo){ // tipo nullo = rimuovi. Primo cambio della stagione gratis, poi costa XP
  const list=pending(),i=list.findIndex(m=>m.slot===slot);
  if(i<0)return {ok:false,motivo:'Spazio vuoto'};
  if(tipo&&!REGOLE.missioniTipi[tipo])return {ok:false,motivo:'Missione sconosciuta'};
  if(tipo&&list.some(m=>m.tipo===tipo))return {ok:false,motivo:'È già nella tua base'};
  if(!tipo&&list.length===1)return {ok:false,motivo:'Serve almeno una missione'};
  const cost=changeCost(slot),mm=month(clock());
  if(tipo)list[i]={tipo,slot};else list.splice(i,1);
  const r=setMissions(list,startsToday()?clock():undefined);if(!r.ok)return r;
  (state.cambi??={})[mm]??={};state.cambi[mm][slot]=true;
  if(cost)add('cambio:'+clock()+':'+slot+':'+state.registro.length,{importo:-cost,tipo:'cambio',stagione:false,nota:'Cambio di una missione della base'});
  save();return {ok:true,costo:cost,dal:r.dal}
 }

 // ---------- rami delle sfide ----------
 // Le sfide a livelli hanno identificativi da ID_LIVELLI in su: le ultime due cifre in base 20 dicono livello e ramo.
 const ID_LIVELLI=10000;
 function skill(c,j){ // settimane completate per livello (dal terzo in poi, per ramo)
  const n=[0,0,[0,0,0],[0,0,0],[0,0,0]];let altre=0;
  for(const k of state.completate?.[c+':'+j]||[]){
   const id=Number(k.split(':')[2]);
   if(id>=ID_LIVELLI){const x=(id-ID_LIVELLI)%20,l=x>>2;if(l<2)n[l]++;else n[l][x&3]++}else altre++
  }
  // le sfide del vecchio catalogo e quelle create dal gruppo valgono per i primi due livelli
  for(const l of [0,1])while(altre>0&&n[l]<REGOLE.livelliSfida[l].serve){n[l]++;altre--}
  return n
 }
 function skillOpen(c,j){ // livelli aperti, nella stessa forma: [vero, vero, [ramo, ramo, ramo], …]
  const n=skill(c,j),serve=l=>REGOLE.livelliSfida[l].serve,rami=[0,1,2];
  const iniziato=r=>n[2][r]+n[3][r]+n[4][r]>0,dentro=rami.some(iniziato); // dentro: ha già completato una sfida Intermedio
  const altri=!dentro||rami.some(r=>n[2][r]>=serve(2)); // il secondo ramo si apre quando il primo arriva ad Avanzato
  const base=n[0]>=serve(0)||n[1]>=serve(1)||dentro,bivio=n[1]>=serve(1)||dentro;
  const due=rami.map(r=>bivio&&(altri||iniziato(r))),tre=rami.map(r=>n[2][r]>=serve(2)),quattro=rami.map(r=>tre[r]&&n[3][r]>=serve(3));
  return [true,base,due,tre,quattro]
 }
 // prova d'ingresso: una sola volta per disciplina si può tentare subito una sfida Intermedio, senza penalità
 const testAvailable=(c,j)=>!state.prove?.[c+':'+j]&&!skillOpen(c,j)[2].some(Boolean);
 function startTest(c,j,id){if(!testAvailable(c,j))return false;(state.prove??={})[c+':'+j]={id,settimana:weekKey(clock())};save();return true}
 function dropTest(c,j,id){if(state.prove?.[c+':'+j]?.id===id){delete state.prove[c+':'+j];save()}}
 const isTest=(c,j,id,settimana=weekKey(clock()))=>{const p=state.prove?.[c+':'+j];return !!p&&p.id===id&&p.settimana===settimana};
 function noteCompletion(c,j,key,add){
  if(c===undefined||j===undefined)return;
  const k=c+':'+j,before=skillOpen(c,j).flat();
  (state.completate??={})[k]??=[];
  if(add){if(!state.completate[k].includes(key))state.completate[k].push(key)}
  else state.completate[k]=state.completate[k].filter(x=>x!==key);
  const nuovi=skillOpen(c,j).flat().map((x,i)=>x&&!before[i]?i:-1).filter(i=>i>=0); // 0-1 tronco, poi tre rami per livello
  if(nuovi.length)state.nuoviRami=[...(state.nuoviRami||[]),{c,j,livello:nuovi[0]<2?nuovi[0]:2+Math.floor((nuovi[0]-2)/3)}]
 }

 function newGame(nome){ // partita vera: si parte da zero, senza dati dimostrativi
  const t=clock();
  state={...fresh(),giocatore:nome,inizio:t,saldoIniziale:0,saldiCategorie:[0,0,0,0,0,0],versioniMissioni:[{dal:t,missioni:[]}],
   inventario:{scudi:0,esenzioniExtra:0,titoli:[],trofei:[]},equip:[0,0,0,0,0,0,0,0,0,0,0,0],completate:{},puntiDal:t,catalogo:REGOLE.versioneCatalogo};
  save();return state
 }
 function claimBoss(mese=month(clock())){ // premio del boss, una volta per stagione
  state.bossMesi??=[];if(state.bossMesi.includes(mese))return false;
  state.bossMesi.push(mese);state.bossVinti=(state.bossVinti||0)+1;state.inventario.scudi+=REGOLE.boss.premio.scudi;checkItems();save();return true
 }
 function reset(){state=fresh();seedDemo();catchUp()}

 return {REGOLE,load,save,reset,newGame,claimBoss,get state(){return state},set state(s){state=s},
  setClock(f){clock=f},today:()=>clock(),iso,addDays,isRest,weekKey,
  step,levelFrom,totalFor,rankOf,points,missionsFor,penaltyOf,toggle,exempt,exemptionsLeft,closeDay,catchUp,
  rawBase,streak,multFor,multOn,creditChallenge,uncreditChallenge,failChallenge,reopenChallenge,completeImpresa,chooseImpresa,impresaAperta,
  medals,hero,categories,useShield,preview:t=>expand({tipo:t}),plan,joined,startsToday,addMission,changeSlot,changeCost,ID_LIVELLI,skill,skillOpen,testAvailable,startTest,dropTest,isTest,owns,equipped,bonus,checkItems,grantItem,setEquip,unlockText,effectText,activeEffects,seasonXP,pack,setMissions,lifetime,
  movements:()=>[...state.registro].sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:0),
  tierOf:d=>REGOLE.difficolta[d]}
})();
