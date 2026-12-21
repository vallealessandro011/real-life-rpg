const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','src','js','00-regole.js'),'utf8');
function engine(today){
 const store={};const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},console};
 vm.createContext(ctx);vm.runInContext(code+';this.RPG=RPG;this.REGOLE=REGOLE;',ctx);
 let t=today;ctx.RPG.setClock(()=>t);
 return {R:ctx.RPG,set:x=>t=x,store}
}
let ok=0;const test=(n,f)=>{try{f();ok++;console.log('✓',n)}catch(e){console.log('✗',n,'\n ',e.message);process.exitCode=1}};
const blank=(R,start)=>{R.state={versione:3,giocatore:'T',inizio:start,ultimaChiusura:null,saldoIniziale:0,saldiCategorie:[0,0,0,0,0,0],
 versioniMissioni:[{dal:start,missioni:[{id:'a',nome:'A',peso:3,cat:4},{id:'b',nome:'B',peso:1,cat:0},{id:'c',nome:'C',peso:2,cat:1}]}],
 giorni:{},registro:[],imprese:{},inventario:{scudi:1,esenzioniExtra:0,titoli:[],trofei:[]},stagioniChiuse:[]}};

test('i pesi dividono sempre 100 XP',()=>{const {R}=engine('2026-12-21');
 for(const w of [[3,1,1,1,2,3],[1],[2,2,2],[3,3,1],[1,2,3,1,2,3,1,2,3,1]]){const p=R.points(w.map((peso,i)=>({id:i,peso})));assert.strictEqual(p.reduce((a,m)=>a+m.punti,0),100,w.join())}
 assert.deepStrictEqual(R.points([{peso:3},{peso:1},{peso:2}]).map(m=>m.punti),[50,17,33])});

test('spuntare e togliere una missione non accredita due volte',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.toggle('a',true);R.toggle('a',true);assert.strictEqual(R.lifetime(),50);R.toggle('a',false);assert.strictEqual(R.lifetime(),0)});

test('giorno feriale: penalità del 25% sulle missioni mancate',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.toggle('a',true);R.closeDay('2026-12-21');assert.strictEqual(R.lifetime(),50-4-8)}); // B 17→4, C 33→8

test('weekend: nessuna penalità',()=>{const {R}=engine('2026-12-19');blank(R,'2026-12-19');R.closeDay('2026-12-19');assert.strictEqual(R.lifetime(),0)});

test('esenzione: nessuna penalità e limite di 4 al mese',()=>{const {R,set}=engine('2026-12-01');blank(R,'2026-12-01');
 for(const d of ['01','02','03','04']){set('2026-12-'+d);assert.ok(R.exempt('Malattia').ok)}
 set('2026-12-07');assert.strictEqual(R.exempt('Malattia').ok,false);assert.strictEqual(R.exempt('Pigrizia').ok,false);
 R.closeDay('2026-12-01');assert.strictEqual(R.lifetime(),0)});

test('serie e moltiplicatore: 7 giorni validi danno ×1,1',()=>{const {R,set}=engine('2026-12-01');blank(R,'2026-12-01');
 for(let i=1;i<=9;i++){const d='2026-12-'+String(i).padStart(2,'0');set(d);R.toggle('a',true,d);R.toggle('c',true,d)}
 // 1..9 dic: 7 feriali + sab 5 e dom 6 neutri ma validi perché completati
 set('2026-12-10');assert.strictEqual(R.streak(),9);assert.strictEqual(R.multOn('2026-12-10'),1.1);
 R.toggle('a',true);assert.strictEqual(R.state.registro.find(m=>m.chiave==='base:2026-12-10:a').importo,55)});

test('un giorno feriale mancato azzera la serie, il weekend no',()=>{const {R,set}=engine('2026-12-01');blank(R,'2026-12-01');
 ['01','02','03','04'].forEach(d=>R.toggle('a',true,'2026-12-'+d)); // gio 3? 1 dic 2026 è martedì
 set('2026-12-07');assert.strictEqual(R.streak(),4); // sab 5, dom 6 neutri
 set('2026-12-09');assert.strictEqual(R.streak(),0)}); // 7 e 8 feriali mancati

test('sfide: tetto di 150 XP al giorno',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 assert.strictEqual(R.creditChallenge(1,{xp:60,cat:1,nome:'x'}),60);assert.strictEqual(R.creditChallenge(2,{xp:60,cat:1,nome:'y'}),60);
 assert.strictEqual(R.creditChallenge(3,{xp:60,cat:1,nome:'z'}),30);assert.strictEqual(R.creditChallenge(3,{xp:60,cat:1,nome:'z'}),0);
 assert.strictEqual(R.creditChallenge(4,{xp:300,cat:1,nome:'imp',personale:true}),300);
 assert.strictEqual(R.seasonXP(),150)});

test('sfida mancata: penalità alla chiusura della settimana',()=>{const {R}=engine('2026-12-27');blank(R,'2026-12-21');
 R.failChallenge(5,{pen:15,cat:1,nome:'Corsa'});R.failChallenge(5,{pen:15,cat:1,nome:'Corsa'});assert.strictEqual(R.lifetime(),-15)});

test('scudo: annulla una penalità e si consuma',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.closeDay('2026-12-21');const pen=R.state.registro.find(m=>m.importo<0);const before=R.lifetime();
 assert.ok(R.useShield(pen.chiave).ok);assert.strictEqual(R.lifetime(),before-pen.importo);assert.strictEqual(R.state.inventario.scudi,0);
 assert.strictEqual(R.useShield(pen.chiave).ok,false)});

test('curva: livello 10 ~ 2.850 XP, livello 50 ~ 145.000 XP',()=>{const {R}=engine('2026-12-21');
 assert.ok(Math.abs(R.totalFor(11)-2853)<3);assert.ok(Math.abs(R.totalFor(51)-144974)<5);assert.strictEqual(R.levelFrom(R.totalFor(11)).livello,11)});

test('cancello del livello 20 senza Impresa',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.state.saldoIniziale=R.totalFor(22);let h=R.hero();assert.strictEqual(h.livello,19);assert.ok(h.bloccato);
 R.completeImpresa('mezza-maratona');h=R.hero();assert.strictEqual(h.livello,22);assert.strictEqual(h.bloccato,null)});

test('decadimento dopo 3 giorni feriali inattivi, mai sotto l’inizio del rango',()=>{const {R,set}=engine('2026-12-01');blank(R,'2026-12-01');
 R.state.saldoIniziale=R.totalFor(15)+100; // livello 15, rango da livello 10
 set('2026-12-15');R.catchUp();
 const dec=R.state.registro.filter(m=>m.tipo==='decadimento');assert.ok(dec.length>0);
 assert.ok(R.lifetime()-R.state.registro.filter(m=>m.tipo==='penalita').reduce((a,m)=>a+m.importo,0)>=R.totalFor(10))});

test('pacchi mensili: percentuale della base nei feriali e premi a fine mese',()=>{const {R,set}=engine('2026-11-02');blank(R,'2026-11-01');
 let d='2026-11-01';while(d<'2026-12-01'){R.toggle('a',true,d);R.toggle('c',true,d);d=R.addDays(d,1)} // 83%
 const p=R.pack('2026-11');assert.ok(Math.abs(p.percentuale-0.83)<0.001);assert.strictEqual(p.raggiunti.join(),'Comune,Raro,Epico');
 set('2026-12-02');R.catchUp();assert.strictEqual(R.state.inventario.scudi,1+1+2);assert.strictEqual(R.state.inventario.titoli.length,1);
 R.catchUp();assert.strictEqual(R.state.inventario.scudi,4)});

test('medaglie: grado I dopo 7 giorni completati, una volta sola',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-01');
 for(let i=1;i<=8;i++)R.toggle('b',true,'2026-12-0'+(i<10?i:i));
 const m=R.state.registro.filter(x=>x.tipo==='medaglia');assert.strictEqual(m.length,1);assert.strictEqual(m[0].stagione,false)});

test('le missioni modificate valgono da domani',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 assert.ok(R.setMissions([{id:'z',nome:'Z',peso:2,cat:0}]).ok);assert.strictEqual(R.missionsFor('2026-12-21').length,3);assert.strictEqual(R.missionsFor('2026-12-22')[0].punti,100)});

test('dati dimostrativi: partenza coerente',()=>{const {R}=engine('2026-12-21');R.load();const h=R.hero();
 console.log('   livello',h.livello,h.rango,'xp',h.xp,'serie',h.serie,'×'+h.moltiplicatore,'stagione',R.seasonXP(),'base oggi',R.rawBase('2026-12-21'),'pacco',Math.round(R.pack().percentuale*100)+'%',R.pack().raggiunti.join(','));
 assert.ok(h.livello>=10&&h.livello<20)});


// ---------- oggetti ----------
test('oggetto comune: +3% XP nella sua categoria, solo se posseduto e indossato',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.state.missioni;R.state.versioniMissioni[0].missioni=[{id:'r',nome:'Lettura',peso:1,cat:0}];
 R.state.equip=[0,0,0,0,0,1,0,0,0,0,0,0]; // Lenti da lettura indossate ma non possedute
 R.toggle('r',true);assert.strictEqual(R.lifetime(),100);R.toggle('r',false);
 R.state.oggetti={'5:1':'2026-12-01'};R.toggle('r',true);assert.strictEqual(R.lifetime(),103)});
test('oggetti raro + epico si sommano ma con tetto al 30%',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.state.oggetti={'2:1':'x','1:1':'x','9:1':'x','7:1':'x'}; // spada 12% sfide, tunica 7% sfide corpo, scarpe 12% sfide corpo, polsini 3% xp corpo = 34%
 R.state.equip=[0,1,1,0,0,0,0,1,0,1,0,0];
 assert.strictEqual(R.creditChallenge(9,{xp:60,cat:1,nome:'Corsa'}),78)}); // 60 × 1,30
test('lo scudo d’acciaio riduce le penalità del 15%',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.state.oggetti={'3:1':'x'};R.state.equip=[0,0,0,1,0,0,0,0,0,0,0,0];
 R.failChallenge(3,{pen:100,cat:0,nome:'x'});assert.strictEqual(R.lifetime(),-85)});
test('sblocco automatico: serie di 7 giorni dà la Sciarpa del sonno',()=>{const {R,set}=engine('2026-12-01');blank(R,'2026-12-01');
 for(let i=1;i<=7;i++){const d='2026-12-0'+i;set(d);R.toggle('a',true,d);R.toggle('c',true,d)}
 assert.ok(R.owns('0:1'));assert.ok(!R.owns('0:2'))});
test('Impresa completata sblocca le Scarpe da gara',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 assert.ok(!R.owns('9:1'));R.completeImpresa('mezza-maratona');assert.ok(R.owns('9:1'))});

// ---------- categorie, 8 spazi, rami ----------
const typed=(R,start,tipi)=>{blank(R,start);R.state.versioniMissioni=[{dal:start,missioni:tipi.map((tipo,slot)=>({tipo,slot}))}]};
test('il traguardo quotidiano cresce con il livello della categoria',()=>{const {R}=engine('2026-12-21');typed(R,'2026-12-01',['lettura']);
 assert.strictEqual(R.missionsFor('2026-12-21')[0].nome,'Lettura · 10 minuti');
 R.state.saldiCategorie[0]=R.levelFrom(0).base+5000; // Mente sale di livello
 const lv=R.categories()[0].livello;assert.ok(lv>5);assert.notStrictEqual(R.missionsFor('2026-12-21')[0].nome,'Lettura · 10 minuti')});
test('massimo 8 missioni nella base',()=>{const {R}=engine('2026-12-21');typed(R,'2026-12-01',['sonno','acqua','risveglio','lettura','skincare','allenamento','sigarette']);
 assert.ok(R.addMission('meditazione').ok);const r=R.addMission('diario');assert.strictEqual(r.ok,false);assert.strictEqual(R.missionsFor('2026-12-22').length,8);
 assert.strictEqual(R.missionsFor('2026-12-21').length,7)}); // le aggiunte valgono da domani
test('ogni spazio si cambia gratis una volta per stagione, poi costa 50 XP',()=>{const {R}=engine('2026-12-21');typed(R,'2026-12-01',['sonno','lettura']);
 let r=R.changeSlot(1,'lingua');assert.ok(r.ok);assert.strictEqual(r.costo,0);assert.strictEqual(R.lifetime(),0);
 r=R.changeSlot(1,'studio');assert.strictEqual(r.costo,50);assert.strictEqual(R.lifetime(),-50);
 r=R.changeSlot(0,'acqua');assert.strictEqual(r.costo,0);assert.strictEqual(R.joined().join(),'3,1,0')}); // l’acqua fa parte di Corpo
const idL=(c,j,l,r=0)=>10000+c*2000+j*20+l*4+r;
const completa=(R,set,l,r,n)=>{for(let i=0;i<n;i++){R.creditChallenge(idL(0,0,l,r),{xp:15,cat:1,nome:'Corsa',c:0,j:0});set(R.addDays(R.today(),7))}};
test('cinque livelli: si aprono dopo 2, 3, 4 e 6 settimane e i rami uno alla volta',()=>{const {R,set}=engine('2026-01-05');blank(R,'2026-01-05');const s=x=>JSON.stringify(x);
 const no=[false,false,false],si=[true,true,true];
 assert.strictEqual(s(R.skillOpen(0,0)),s([true,false,no,no,no]));
 completa(R,set,0,0,2);assert.strictEqual(s(R.skillOpen(0,0)),s([true,true,no,no,no]));assert.strictEqual(R.state.nuoviRami.length,1);
 completa(R,set,1,0,3);assert.strictEqual(s(R.skillOpen(0,0)),s([true,true,si,no,no]));
 completa(R,set,2,1,1);assert.strictEqual(s(R.skillOpen(0,0)[2]),s([false,true,false]));
 completa(R,set,2,1,3);assert.strictEqual(s(R.skillOpen(0,0)),s([true,true,si,[false,true,false],no]));
 completa(R,set,3,1,6);assert.strictEqual(s(R.skillOpen(0,0)[4]),s([false,true,false]))});
test('le sfide già completate nel vecchio catalogo contano per i primi due livelli',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');
 R.state.completate={'0:0':['sfida:2026-11-02:5','sfida:2026-11-09:5','sfida:2026-11-16:6']};
 assert.strictEqual(R.skill(0,0)[0],2);assert.strictEqual(R.skill(0,0)[1],1);assert.ok(R.skillOpen(0,0)[1])});
test('prova d’ingresso: una volta sola, e se riesce si parte da Intermedio',()=>{const {R}=engine('2026-12-21');blank(R,'2026-12-21');const id=idL(0,0,2,0);
 assert.ok(R.startTest(0,0,id));assert.ok(R.isTest(0,0,id));assert.strictEqual(R.startTest(0,0,id),false);
 R.creditChallenge(id,{xp:45,cat:1,nome:'Corsa',c:0,j:0});assert.ok(R.skillOpen(0,0)[1]);assert.strictEqual(R.skillOpen(0,0)[2].join(),'true,false,false')});
test('partita nuova: si parte da zero e le prime missioni valgono da oggi',()=>{const {R}=engine('2026-12-21');R.newGame('Nico');
 assert.strictEqual(R.lifetime(),0);assert.strictEqual(R.missionsFor('2026-12-21').length,0);
 R.addMission('lettura');assert.strictEqual(R.missionsFor('2026-12-21').length,1);R.toggle('lettura',true);
 R.addMission('allenamento');assert.strictEqual(R.missionsFor('2026-12-21').length,1);assert.strictEqual(R.missionsFor('2026-12-22').length,2)});
test('primo giorno: tutte le missioni scelte prima di spuntarne una valgono da oggi',()=>{const {R}=engine('2026-12-21');R.newGame('Ale');
 ['lettura','lingua','studio'].forEach(t=>assert.strictEqual(R.addMission(t).dal,'2026-12-21'));
 assert.strictEqual(R.missionsFor('2026-12-21').map(m=>m.punti).join(),'10,10,10');
 R.changeSlot(2,null);assert.strictEqual(R.missionsFor('2026-12-21').length,2);
 R.toggle('lettura',true);const xp=R.lifetime();assert.strictEqual(R.addMission('studio').dal,'2026-12-22');assert.strictEqual(R.lifetime(),xp)});
test('dal secondo giorno le missioni aggiunte valgono da domani',()=>{const {R,set}=engine('2026-12-21');R.newGame('Ale');R.addMission('lettura');
 set('2026-12-22');assert.strictEqual(R.addMission('lingua').dal,'2026-12-23');assert.strictEqual(R.missionsFor('2026-12-22').length,1)});
test('salvataggio del primo giorno con missioni finite a domani: tornano in oggi, senza toccare gli XP',()=>{
 const l=['lettura','lingua'].map((tipo,slot)=>({tipo,slot})),old=R=>R.state.versioniMissioni=[{dal:'2026-12-21',missioni:l.slice(0,1)},{dal:'2026-12-22',missioni:l}];
 let {R}=engine('2026-12-21');R.newGame('Ale');old(R);R.save();R.load();assert.strictEqual(R.missionsFor('2026-12-21').length,2);
 ({R}=engine('2026-12-21'));R.newGame('Ale');old(R);R.toggle('lettura',true);R.load();
 assert.strictEqual(R.missionsFor('2026-12-21').length,1);assert.strictEqual(R.lifetime(),10)});
test('XP fissi: 10, 15 o 20 secondo la difficoltà, qualunque sia il numero di missioni',()=>{const {R}=engine('2026-12-21');R.newGame('Ale');
 ['lettura','cucina','sonno'].forEach(R.addMission);assert.strictEqual(R.missionsFor('2026-12-21').map(m=>m.punti).join(),'10,15,20');
 R.toggle('lettura',true);assert.strictEqual(R.lifetime(),10);R.closeDay('2026-12-21');assert.strictEqual(R.lifetime(),10-4-5)});
test('tetto di 100 XP al giorno: oltre non si guadagna e non si perde',()=>{const {R}=engine('2026-12-21');R.newGame('Ale');
 const l=['sonno','risveglio','nuovo','notte','cucina','sigarette','lettura','acqua'];l.forEach(R.addMission); // 20+15×5+10+10 = 115
 l.slice(0,7).forEach(t=>R.toggle(t,true));assert.strictEqual(R.rawBase('2026-12-21'),100);assert.strictEqual(R.lifetime(),100);
 R.toggle('sonno',false);assert.strictEqual(R.lifetime(),85);R.toggle('sonno',true);assert.strictEqual(R.lifetime(),100);
 R.closeDay('2026-12-21');assert.strictEqual(R.lifetime(),100)});
test('passaggio agli XP fissi: i giorni passati e quello in corso non cambiano',()=>{const {R,set}=engine('2026-12-21');R.newGame('Ale');delete R.state.puntiDal;
 ['lettura','lingua'].forEach(R.addMission);R.toggle('lettura',true);assert.strictEqual(R.lifetime(),50);
 R.load();assert.strictEqual(R.state.puntiDal,'2026-12-22');assert.strictEqual(R.rawBase('2026-12-21'),50);assert.strictEqual(R.lifetime(),50);
 R.toggle('lingua',true);assert.strictEqual(R.lifetime(),100);
 set('2026-12-22');R.catchUp();assert.strictEqual(R.streak(),1);R.toggle('lettura',true);assert.strictEqual(R.lifetime(),110)});
test('il livello 20 si apre con un’Impresa a scelta, una sola volta',()=>{const {R,REGOLE}=engine('2026-12-21');blank(R,'2026-12-21');
 for(const m of Object.values(R.REGOLE.imprese))assert.ok(m.cat>=0&&m.cat<6&&m.testo);
 assert.strictEqual(new Set(Object.values(R.REGOLE.imprese).map(m=>m.scaffale)).size,9);
 R.state.saldoIniziale=R.totalFor(22);assert.strictEqual(R.hero().livello,19);
 assert.ok(R.chooseImpresa('sei-libri'));assert.strictEqual(R.hero().livello,19);
 assert.ok(R.completeImpresa('sei-libri'));assert.strictEqual(R.hero().livello,22);const xp=R.lifetime();
 assert.strictEqual(R.completeImpresa('mezza-maratona'),false);assert.strictEqual(R.chooseImpresa('opera'),false);assert.strictEqual(R.lifetime(),xp)});
console.log(ok+' test superati');
