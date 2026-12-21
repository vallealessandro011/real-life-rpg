/* Gioco online tra amici con Firebase (Authentication email e password + Firestore).
   Se FIREBASE_CONFIG è null il gioco resta in modalità locale con la partita dimostrativa.
   Ogni giocatore salva i suoi dati in giocatori/{uid}; il gruppo si legge con il codice gruppo. */
const FIREBASE_CONFIG={ // progetto Firebase del gruppo (non è un dato segreto)
 apiKey:'AIzaSyBm0bUyfRbJLK01X0w56dZvSIiGd2EYxD4',
 authDomain:'rwrpg-fd41b.firebaseapp.com',
 projectId:'rwrpg-fd41b',
 storageBucket:'rwrpg-fd41b.firebasestorage.app',
 messagingSenderId:'793391912362',
 appId:'1:793391912362:web:f8eb98fe7be18cfd60c7d3'
}; // per tornare alla versione locale con la partita dimostrativa: const FIREBASE_CONFIG=null;
const FIREBASE_SDK='https://www.gstatic.com/firebasejs/13.2.0/';
var ONLINE=null; // var: usata anche dalle funzioni che girano prima di questo file
var ONLINE_BOARD=null;

function onlineKeys(){return Object.keys(localStorage).filter(k=>k.startsWith('realLife.')&&!k.startsWith('realLife.cloud.'))}
function onlineSummary(){
 const h=RPG.hero(perc()),m=RPG.today().slice(0,7);
 return {livello:h.livello,rango:h.rango,xp:h.xp,serie:h.serie,stagione:{[m]:RPG.seasonXP()},look:[...look],categorie:[...new Set(RPG.joined().map(c=>ambitoDi(c).nome))]}
}
let pushTimer=null;
function schedulePush(){if(!ONLINE)return;clearTimeout(pushTimer);pushTimer=setTimeout(pushNow,2500)}
async function pushNow(){
 if(!ONLINE)return;
 const {doc,setDoc}=ONLINE.fb,ts=Number(localStorage.getItem('realLife.cloud.ts'))||Date.now();
 const dati={};onlineKeys().forEach(k=>dati[k.replaceAll('.','_')]=localStorage.getItem(k));
 try{
  await setDoc(doc(ONLINE.db,'giocatori',ONLINE.uid),{nome:ONLINE.nome,gruppo:ONLINE.gruppo,aggiornato:ts,riepilogo:onlineSummary(),dati});
  paintOnline('Salvato alle '+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}))
 }catch(e){paintOnline('Salvataggio non riuscito: riprovo alla prossima azione')}
}
function watchLocalWrites(){ // ogni scrittura dei dati di gioco programma un salvataggio online
 const original=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  original.call(this,k,v);
  if(this===localStorage&&String(k).startsWith('realLife.')&&!String(k).startsWith('realLife.cloud.')){original.call(this,'realLife.cloud.ts',String(Date.now()));schedulePush()}
 }
}

function loginScreen(msg=''){
 let box=one('#onlineGate');
 if(!box){document.body.insertAdjacentHTML('beforeend','<div id="onlineGate" role="dialog" aria-modal="true" aria-labelledby="gateTitle"></div>');box=one('#onlineGate')}
 box.innerHTML='<form class="box" id="loginForm"><h1 id="gateTitle">Real Life RPG</h1><p class="fine">Accedi per giocare con il tuo gruppo. La prima volta crea l’account con la tua email.</p>'+
  '<label for="gEmail">Email</label><input id="gEmail" type="email" autocomplete="email" required>'+
  '<label for="gPass">Password (almeno 6 caratteri)</label><input id="gPass" type="password" autocomplete="current-password" minlength="6" required>'+
  '<p class="fine red" id="gMsg" aria-live="polite">'+msg+'</p><button class="key full" data-mode="in">Accedi</button><button class="key full" data-mode="up" type="button">Crea account</button><button class="textLink" type="button" id="gReset">Password dimenticata</button></form>';
 const f=one('#loginForm'),{auth,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail}=ONLINE.fb;
 const err=e=>({'auth/invalid-credential':'Email o password non corrette.','auth/email-already-in-use':'Esiste già un account con questa email: usa Accedi.','auth/weak-password':'La password deve avere almeno 6 caratteri.','auth/invalid-email':'Email non valida.','auth/too-many-requests':'Troppi tentativi: riprova tra qualche minuto.'}[e.code]||'Errore: '+(e.code||e.message));
 f.onsubmit=async e=>{e.preventDefault();one('#gMsg').textContent='Accesso…';try{await signInWithEmailAndPassword(auth,one('#gEmail').value.trim(),one('#gPass').value)}catch(x){one('#gMsg').textContent=err(x)}};
 f.querySelector('[data-mode=up]').onclick=async()=>{if(!f.reportValidity())return;one('#gMsg').textContent='Creo l’account…';try{await createUserWithEmailAndPassword(auth,one('#gEmail').value.trim(),one('#gPass').value)}catch(x){one('#gMsg').textContent=err(x)}};
 one('#gReset').onclick=async()=>{const m=one('#gEmail').value.trim();if(!m){one('#gMsg').textContent='Scrivi prima la tua email.';return}try{await sendPasswordResetEmail(auth,m);one('#gMsg').textContent='Ti ho mandato un’email per reimpostare la password.'}catch(x){one('#gMsg').textContent=err(x)}};
}
function newPlayerScreen(){
 const box=one('#onlineGate');
 box.innerHTML='<form class="box" id="newForm"><h1 id="gateTitle">Nuova partita</h1><p class="fine">Scegli il nome che vedranno gli amici e inserisci il codice del gruppo: deve essere identico per tutti. Si parte da zero.</p>'+
  '<label for="gName">Il tuo nome</label><input id="gName" maxlength="20" required autocomplete="nickname">'+
  '<label for="gGroup">Codice del gruppo (almeno 6 caratteri)</label><input id="gGroup" minlength="6" maxlength="30" required autocomplete="off" autocapitalize="none">'+
  '<p class="fine red" id="gMsg" aria-live="polite"></p><button class="key full">Inizia a giocare</button><button class="textLink" type="button" id="gOut">Esci</button></form>';
 one('#gOut').onclick=()=>ONLINE.fb.signOut(ONLINE.fb.auth);
 one('#newForm').onsubmit=async e=>{
  e.preventDefault();const nome=one('#gName').value.trim(),gruppo=one('#gGroup').value.trim().toLowerCase();
  if(!nome||gruppo.length<6){one('#gMsg').textContent='Controlla nome e codice.';return}
  one('#gMsg').textContent='Preparo la partita…';
  // si azzera tutto: niente dati dimostrativi nella partita vera
  onlineKeys().forEach(k=>localStorage.removeItem(k));
  RPG.newGame(nome);
  localStorage.setItem(ledger,JSON.stringify({fixedQ:false,enrolled:[],recordsQ:{},settled:false,progress:[0,0],settimana:RPG.weekKey(RPG.today())}));
  localStorage.setItem(closetKey,JSON.stringify({wear:[0,0,0,0,0,0,0,0,0,0,0,0],unlock:[false,false]}));
  localStorage.setItem('realLife.cloud.uid',ONLINE.uid);
  Object.assign(ONLINE,{nome,gruppo});
  try{await pushNow();location.reload()}catch(x){one('#gMsg').textContent='Non riesco a salvare: controlla la connessione e le regole di Firestore.'}
 }
}

async function startOnline(){
 if(!FIREBASE_CONFIG)return;
 let app,authMod,storeMod;
 try{
  [app,authMod,storeMod]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(FIREBASE_SDK+f)));
 }catch(e){show('lock','Gioco offline','Non riesco a collegarmi al server del gruppo. Controlla la connessione: per ora i progressi restano su questo telefono.');return}
 const fbApp=app.initializeApp(FIREBASE_CONFIG),auth=authMod.getAuth(fbApp),db=storeMod.getFirestore(fbApp);
 ONLINE={fb:{...authMod,...storeMod,auth},db};
 document.body.classList.add('gated');loginScreen();
 watchLocalWrites();
 authMod.onAuthStateChanged(auth,async user=>{
  if(!user){ONLINE.uid=null;document.body.classList.add('gated');loginScreen();return}
  ONLINE.uid=user.uid;
  let snap;
  try{snap=await storeMod.getDoc(storeMod.doc(db,'giocatori',user.uid))}catch(e){loginScreen('Non riesco a leggere i dati: controlla le regole di Firestore.');return}
  if(!snap.exists()){newPlayerScreen();return}
  const d=snap.data(),localTs=Number(localStorage.getItem('realLife.cloud.ts'))||0,sameUser=localStorage.getItem('realLife.cloud.uid')===user.uid;
  Object.assign(ONLINE,{nome:d.nome,gruppo:d.gruppo});
  if(!sameUser||d.aggiornato>localTs){ // i dati online sono più recenti: li porto su questo dispositivo
   onlineKeys().forEach(k=>localStorage.removeItem(k));
   for(const [k,v] of Object.entries(d.dati||{}))localStorage.setItem(k.replaceAll('_','.'),v);
   localStorage.setItem('realLife.cloud.ts',String(d.aggiornato));localStorage.setItem('realLife.cloud.uid',user.uid);
   location.reload();return
  }
  document.body.classList.remove('gated');one('#onlineGate')?.remove();
  pushNow(); // anche a parità di data: all'apertura si chiudono giornate e settimane e la classifica va aggiornata
  RPG.state.giocatore=d.nome;paintHero();
  storeMod.onSnapshot(storeMod.query(storeMod.collection(db,'giocatori'),storeMod.where('gruppo','==',d.gruppo)),qs=>{
   const m=RPG.today().slice(0,7);
   ONLINE_BOARD=qs.docs.map(x=>({uid:x.id,nome:x.data().nome,xp:x.id===user.uid?RPG.seasonXP():(x.data().riepilogo?.stagione?.[m]||0),me:x.id===user.uid,look:x.data().riepilogo?.look}));
   paintBoss();if(location.hash==='#gruppo')season(0);
  },()=>paintOnline('Classifica non disponibile: controlla le regole di Firestore'));
  paintOnline('Online · gruppo '+d.gruppo);
 })
}

function paintOnline(text){
 if(!ONLINE?.uid)return;
 let el=one('#onlineBar');
 if(!el){one('#club')?.insertAdjacentHTML('afterbegin','<div class="row" id="onlineBar"><small></small><button class="textLink" id="logout">Esci</button></div>');el=one('#onlineBar');if(!el)return;one('#logout').onclick=()=>{pushNow().finally(()=>ONLINE.fb.signOut(ONLINE.fb.auth))}}
 el.querySelector('small').textContent=(ONLINE.nome?ONLINE.nome+' · ':'')+text
}
function paintBoss(){
 if(!ONLINE_BOARD)return;
 const tot=ONLINE_BOARD.reduce((a,p)=>a+Math.max(0,p.xp),0),target=REGOLE.boss.xpPerGiocatore*Math.max(1,ONLINE_BOARD.length),pct=Math.min(100,tot/target*100);
 all('.quest').forEach(q=>{q.querySelector('h3').textContent='XP del gruppo questo mese';q.querySelector('.xp').textContent=fmtN(tot)+' / '+fmtN(target);q.querySelector('.track').style.setProperty('--v',pct+'%');q.querySelector('.pair')&&(q.querySelector('.pair').lastChild.textContent='Premio · 1 scudo a testa')});
 one('#remain')&&(one('#remain').textContent=tot>=target?'Sconfitto!':fmtN(target-tot)+' XP al traguardo');
 one('.bossTitle .track')?.style.setProperty('--v',(100-pct)+'%');
 const names=ONLINE_BOARD.slice(0,3).map(p=>p.nome);all('#team .fighter span').forEach((s,i)=>{s.textContent=names[i]||'';s.parentElement.hidden=!names[i]});
 if(tot>=target&&RPG.claimBoss())show('shield','Boss sconfitto!','Il gruppo ha battuto lo '+REGOLE.boss.nome+'. Hai ricevuto uno scudo.')
}
startOnline();
// app installabile: il service worker funziona solo sul sito pubblicato (https)
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
