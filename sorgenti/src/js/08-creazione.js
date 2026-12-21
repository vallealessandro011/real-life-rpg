const forgeKey='realLife.forge.1',symbols=['cup','gem','map','book','fire','flag','boots','sword','block','group','chest','shield'],swatches=['#76cffa','#a7d55a','#ed9561','#dd9ae7','#fdc757','#70e2c5'];
const prizeList=['Solo XP','Sciarpa · Sole','Sciarpa · Menta','Sciarpa · Notte','Tunica · Rubino','Tunica · Prisma','Tunica · Bronzo','Trofeo personalizzato'];
const dyesQ=[['#ffdc62','#be7724'],['#54f4ab','#128466'],['#68739a','#232648'],['#ff657e','#ae2744','#6f172d'],['#daacff','#a365dc','#5f3b9c'],['#edb681','#aa6e42','#573522']];
const cleanQ=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const priceQ=q=>q.xp??rates[q.d],penQ=q=>q.pen??losses[q.d],costQ=q=>q.personal?0:priceQ(q);
const typeQ=q=>q.liv!==undefined?REGOLE.livelliSfida[q.liv].nome:q.d===3?'Epica':tiers[q.d];
let vault={cats:[],jobs:[],won:[]},savedQ=true;
function keepForge(){try{localStorage.setItem(forgeKey,JSON.stringify(vault));savedQ=true}catch{savedQ=false}}
function matchCat(name){
 const n=cleanQ(name).toLowerCase();
 return shelves.findIndex(s=>s[0].toLowerCase()===(n==='progetti'?'lavoro e progetti':n)) // il vecchio nome resta nelle sfide già create
}
function makeCat(c){
 if(matchCat(c.cat)>=0)return;
 shelves.push([cleanQ(c.cat),symbols[c.pic],c.path,swatches[c.tint],[]])
}
function installJob(v){
 const c=matchCat(v.cat),a=shelves[c][4],label=nomeAttuale(cleanQ(v.branch));
 let j=a.findIndex(row=>row[0].toLowerCase()===label.toLowerCase());
 if(j===-1){j=a.length;a.push([label])}
 catalogue.push({id:catalogue.length,c,j,name:cleanQ(v.title),unit:cleanQ(v.unit),qty:v.qty,d:v.diff,xp:v.xp,pen:v.pen,personal:v.personal,custom:v})
}
function checkV(v,catOnly=false){
 const str=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 const num=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 return v&&str(v.cat,30)&&num(v.pic,0,symbols.length-1)&&num(v.path,0,5)&&num(v.tint,0,5)&&(catOnly||(
 str(v.title,55)&&str(v.branch,30)&&str(v.desc,400)&&str(v.unit,20)&&num(v.qty,1,100000)&&num(v.diff,0,3)&&num(v.xp,1,9999)&&num(v.pen,0,9999)&&num(v.reward,0,7)&&typeof v.personal==='boolean'&&(v.personal||v.xp<=120&&v.diff!==3)&&str(v.day,16)&&['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'].includes(v.day)&&(v.reward!==7||str(v.trophy,35))&&num(v.emblem,0,symbols.length-1)))
}
try{
 const storeQ=JSON.parse(localStorage.getItem(forgeKey));
 if(storeQ&&['cats','jobs','won'].every(k=>Array.isArray(storeQ[k]))&&storeQ.cats.every(c=>checkV(c,true))&&storeQ.jobs.every(v=>checkV(v))){
 vault=storeQ;vault.cats.forEach(makeCat);vault.jobs.forEach(installJob)
 }
}catch{}
function rewardName(v){return v.reward===7?cleanQ(v.trophy):prizeList[v.reward]}
function awardArt(v,size=32){
 if(!v.reward||v.reward===7)return icon(v.reward?symbols[v.emblem]:'gem',size);
 return gear(v.reward<=3?0:1,3+(v.reward-1)%3,size)
}
function awardQ(q){
 if(!q.custom?.reward||vault.won.includes(q.id))return;
 vault.won.push(q.id);keepForge();
 show(q.custom.reward===7?symbols[q.custom.emblem]:'chest','Premio sbloccato',rewardName(q.custom)+' · +'+q.xp+' XP',q.custom.reward===7?[['Vedi i trofei',()=>location.hash='profilo']]:[['Apri Armadio',()=>openWard(q.custom.reward<=3?0:1)]])
}
function customInfo(q){
 const v=q.custom;
 return '<p class="fine note">'+cleanQ(v.desc)+'</p><p class="fine note">Entro '+v.day.toLowerCase()+' · '+(v.personal?'XP personali':'Classifica')+'</p>'+(v.reward?'<div class="pair giftQ">'+awardArt(v,24)+rewardName(v)+'</div>':'')+'<button class="textLink" data-share="'+q.id+'">Condividi regole ›</button>'
}
function pivot(c,j=-1){
 shelf=c;discipline=j;term='';grade=-1;one('#findQ').value='';one('#difficulty').value=-1;
 choose(0);scrollTo(0,0)
}
function pageQ(title,body){
 if(modal.open)modal.close();
 modal.classList.add('creator');
 modal.innerHTML='<div class="row"><h2 id="modalTitle">'+title+'</h2><button class="key exitQ" aria-label="Chiudi">×</button></div>'+body;
 modal.querySelector('.exitQ').onclick=()=>modal.close();
 modal.showModal();modal.scrollTop=0
}
function optsQ(a,i=0){return a.map((v,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+v+'</option>').join('')}
function tilesQ(index=0){return '<div class="icoQ">'+symbols.map((x,i)=>'<button type="button" aria-label="'+['Coppa','Gemma','Mappa','Libro','Fiamma','Bandiera','Stivali','Spada','Blocco','Gruppo','Baule','Scudo'][i]+'" aria-pressed="'+(index===i)+'">'+icon(x,25)+'</button>').join('')+'</div>'}
function tileEvents(){all('.icoQ button,.inkQ button').forEach(b=>b.onclick=()=>[...b.parentNode.children].forEach(t=>t.ariaPressed=String(t===b)))}
const pressedQ=x=>all(x+' button').findIndex(v=>v.ariaPressed==='true');
function menuQ(){
 pageQ('Crea e condividi','<p class="fine">Costruisci il catalogo con il tuo gruppo.</p>'+[['sword','Nuova sfida','Obiettivo, regole, XP e premio'],['chest','Nuova categoria','Crea uno spazio per le tue sfide'],['book','Importa sfida','Usa il codice di un amico']].map(([n,t,d],i)=>'<button class="box actionQ" id="cmd'+i+'">'+icon(n,32)+'<span><strong>'+t+'</strong><small>'+d+'</small></span>›</button>').join(''));
 one('#cmd0').onclick=()=>newJob();one('#cmd1').onclick=()=>newCat();one('#cmd2').onclick=importQ
}
function newCat(back){
 pageQ('Nuova categoria','<form id="categoryQ"><label>Nome<input name="cat" maxlength="30" placeholder="Es. Serate di gioco" required></label><label>Icona</label>'+tilesQ()+'<label>Colore</label><div class="inkQ">'+swatches.map((x,i)=>'<button type="button" aria-label="'+['Azzurro','Verde','Corallo','Lilla','Oro','Turchese'][i]+'" aria-pressed="'+(!i)+'" style="--inkQ:'+x+'"></button>').join('')+'</div><label>Percorso a cui assegnare gli XP<select name="path">'+optsQ(paths.map(p=>p[0]))+'</select></label><p class="warnQ"></p><button class="key active full">Crea categoria</button><button type="button" class="textLink prevQ">‹ Indietro</button></form>');
 tileEvents();one('.prevQ').onclick=()=>back?newJob(back):menuQ();
 one('#categoryQ').onsubmit=e=>{
 e.preventDefault();const f=e.target.elements,c={cat:f.cat.value.trim(),pic:pressedQ('.icoQ'),tint:pressedQ('.inkQ'),path:+f.path.value};
 if(!checkV(c,true)||matchCat(c.cat)>=0||ambiti.some(a=>a.nome.toLowerCase()===c.cat.toLowerCase())){one('.warnQ').textContent='Inserisci un nome nuovo.';return}
 vault.cats.push(c);makeCat(c);keepForge();const idx=shelves.length-1;
 if(back){newJob({...back,category:idx,branch:''});return}
 modal.close();pivot(idx);if(!savedQ)show('chest','Categoria creata','Disponibile solo in questa sessione.')
 }
}
function newJob(old={}){
 const zone=ambitiQ(),cat=zone.indexOf(zone.find(z=>z.scaffali.includes(old.category!==undefined?casaQ(+old.category,shelves[+old.category][4].findIndex(v=>v[0]===nomeAttuale(cleanQ(old.branch||'')))):casaQ(Math.max(0,shelf),discipline))));
 pageQ('Nuova sfida','<form id="createQ"><label>Categoria<select name="category">'+optsQ(zone.map(z=>z.nome),cat)+'</select></label><button type="button" class="textLink" id="addCatQ">+ Crea una categoria</button>'+
 '<label>Disciplina<input name="branch" list="libQ" required maxlength="30" placeholder="Scegli o scrivi una disciplina"></label><datalist id="libQ"></datalist>'+
 '<label>Nome della sfida<input name="title" required maxlength="55" placeholder="Es. Un acquerello al giorno"></label><label>Descrizione e regole<textarea name="desc" required maxlength="400" placeholder="Cosa conta e come verificare il risultato?"></textarea></label>'+
 '<h3>Obiettivo settimanale</h3><div class="duoQ"><label>Quantità<input type="number" min="1" max="100000" required name="qty" value="1"></label><label>Unità<input list="unitsQ" name="unit" maxlength="20" required placeholder="Es. sessioni"></label></div><datalist id="unitsQ">'+['giorni','km','pagine','minuti','sessioni','ore','volte','metri','capitoli','partite'].map(u=>'<option>'+u+'</option>').join('')+'</datalist>'+
 '<div class="duoQ"><label>Entro<select name="day">'+['Domenica','Sabato','Venerdì','Giovedì','Mercoledì','Martedì','Lunedì'].map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Difficoltà<select name="diff">'+optsQ([...tiers,'Epica'])+'</select></label></div>'+
 '<h3>Ricompensa</h3><div class="duoQ"><label>XP guadagnati<input type="number" name="xp" value="15" min="1" max="9999" required></label><label>XP persi<input type="number" name="pen" value="5" min="0" max="9999" required></label></div>'+
 '<label>Destinazione XP<select name="scope"><option value="0">Classifica e percorso</option><option value="1">Solo percorso personale</option></select></label><p class="fine" id="scopeQ"></p>'+
 '<label>Oggetto premio<select name="reward">'+optsQ(prizeList)+'</select></label><div id="badgeQ" hidden><label>Nome del trofeo<input maxlength="35" name="trophy" placeholder="Es. Pennello d’oro"></label>'+tilesQ(old.emblem||0)+'</div><div class="pair giftQ" id="giftPreview"></div><p class="warnQ"></p><button class="key active full">Rivedi e condividi ›</button></form>');
 const form=one('#createQ'),f=form.elements;
 for(const [k,v] of Object.entries(old))if(k!=='category'&&f.namedItem(k))f.namedItem(k).value=v;
 // una disciplina già esistente tiene la sua categoria interna, una nuova va in quella principale dell'ambito
 const values=()=>{
  const d=Object.fromEntries(new FormData(form)),z=zone[+d.category],nome=cleanQ(nomeAttuale(d.branch)).toLowerCase();
  return {...d,category:tutteQ(z.scaffali).find(v=>v.nome.toLowerCase()===nome)?.c??z.nuove??z.scaffali[0],emblem:pressedQ('.icoQ')}
 };
 function branchList(){one('#libQ').innerHTML=disciplineQ(zone[+f.category.value].scaffali).map(a=>'<option>'+a.nome+'</option>').join('')}
 branchList();if(!old.branch&&shelf>=0&&discipline>=0)f.branch.value=decodeQ(shelves[shelf][4][discipline][0]);
 f.category.onchange=()=>{f.branch.value='';branchList()};
 one('#addCatQ').onclick=()=>newCat(values());
 function scope(){
 const only=+f.xp.value>120||+f.diff.value===3;
 f.scope.options[0].disabled=only;if(only)f.scope.value='1';
 one('#scopeQ').textContent=only?'Le epiche e le sfide oltre 120 XP sono personali.':'Il piano competitivo ammette fino a 120 XP a settimana.'
 }
 f.diff.onchange=()=>{const i=+f.diff.value;f.xp.value=[15,30,60,300][i];f.pen.value=[5,15,30,100][i];f.scope.value=i===3?'1':'0';scope()};f.xp.oninput=scope;scope();
 function gift(){
 const r=+f.reward.value;one('#badgeQ').hidden=r!==7;f.trophy.required=r===7;
 const v={reward:r,trophy:f.trophy.value||'Il tuo trofeo',emblem:pressedQ('.icoQ')};
 one('#giftPreview').innerHTML=awardArt(v)+'<strong>'+rewardName(v)+'</strong>'
 }
 tileEvents();one('.icoQ').addEventListener('click',gift);f.reward.onchange=gift;f.trophy.oninput=gift;gift();
 form.onsubmit=e=>{
 e.preventDefault();scope();const data=values(),s=shelves[+data.category];
 const v={cat:decodeQ(s[0]),pic:Math.max(0,symbols.indexOf(s[1])),path:s[2],tint:Math.max(0,swatches.indexOf(s[3])),title:data.title.trim(),branch:data.branch.trim(),desc:data.desc.trim(),qty:+data.qty,unit:data.unit.trim(),day:data.day,diff:+data.diff,xp:+data.xp,pen:+data.pen,personal:data.scope==='1',reward:+data.reward,trophy:data.trophy.trim(),emblem:data.emblem};
 if(!checkV(v)){one('.warnQ').textContent='Controlla i campi e completa i dati mancanti.';return}
 reviewQ(v,()=>newJob(data))
 }
}
function decodeQ(x){const t=document.createElement('textarea');t.innerHTML=x;return t.value}
function summaryQ(v){
 return '<div class="box summaryQ"><span class="fine">'+(matchCat(v.cat)<0?cleanQ(v.cat):ambitoDi(matchCat(v.cat),shelves[matchCat(v.cat)][4].findIndex(d=>d[0]===nomeAttuale(cleanQ(v.branch)))).nome)+' · '+cleanQ(v.branch)+'</span><h3>'+cleanQ(v.title)+'</h3><p>'+cleanQ(v.desc)+'</p><b>'+v.qty+' '+cleanQ(v.unit)+' · Entro '+v.day.toLowerCase()+'</b><p>'+[...tiers,'Epica'][v.diff]+' · +'+v.xp+' / −'+v.pen+' XP</p><small>'+paths[v.path][0]+' · '+(v.personal?'Solo personali':'In classifica')+'</small><div class="pair giftQ">'+awardArt(v)+rewardName(v)+'</div></div>'
}
function transferQ(v){
 return '<label>Codice per gli amici<textarea readonly id="shareQ">'+cleanQ('RPG1:'+JSON.stringify(v))+'</textarea></label><button class="key full" id="copyQ">Copia codice</button><p class="fine">Gli amici possono incollarlo in Sfide → + → Importa sfida. Ogni giocatore conferma sul suo dispositivo.</p>'
}
function copyQ(){
 one('#copyQ').onclick=async()=>{
 const field=one('#shareQ'),btn=one('#copyQ');field.select();
 try{await navigator.clipboard.writeText(field.value);btn.textContent='Codice copiato'}catch{btn.textContent=document.execCommand('copy')?'Codice copiato':'Selezionato · Copia il testo'}
 }
}
function reviewQ(v,back){
 pageQ(back?'Proposta':'Condividi sfida',summaryQ(v)+transferQ(v)+(back?'<label class="agreeQ"><input type="checkbox" id="agreeQ"> Abbiamo concordato le regole e i punti</label><p class="warnQ"></p><button class="key full active" id="publishQ">Aggiungi al catalogo</button><button class="textLink prevQ">‹ Indietro</button>':''));
 copyQ();if(!back)return;one('.prevQ').onclick=back;
 one('#publishQ').onclick=()=>{
 if(!one('#agreeQ').checked){one('.warnQ').textContent='Conferma l’accordo prima di aggiungerla.';return}
 if(vault.jobs.some(j=>j.title.toLowerCase()===v.title.toLowerCase()&&j.cat.toLowerCase()===v.cat.toLowerCase())){one('.warnQ').textContent='Questo nome esiste già nella categoria.';return}
 if(matchCat(v.cat)<0){vault.cats.push({cat:v.cat,path:v.path,tint:v.tint,pic:v.pic});makeCat(v)}
 vault.jobs.push(v);installJob(v);keepForge();modal.close();
 const q=catalogue.at(-1);pivot(q.c,q.j);one('[data-q="'+q.id+'"]').closest('article').scrollIntoView({block:'center'});
 if(!savedQ)show('chest','Sfida creata','Disponibile solo in questa sessione.')
 }
}
function importQ(){
 pageQ('Importa sfida','<label>Codice ricevuto<textarea id="pasteQ" maxlength="6000" placeholder="RPG1:…"></textarea></label><p class="warnQ"></p><button class="key full" id="readQ">Controlla proposta</button>');
 one('#readQ').onclick=()=>{
 try{
 const t=one('#pasteQ').value.trim(),v=JSON.parse(t.slice(5));
 if(!t.startsWith('RPG1:')||!checkV(v))throw Error();
 const i=matchCat(v.cat);if(i>=0&&shelves[i][2]!==v.path){one('.warnQ').textContent='Una categoria con questo nome assegna gli XP a un percorso diverso.';return}
 reviewQ(v,importQ)
 }catch{one('.warnQ').textContent='Codice incompleto o non valido.'}
 }
}
one('#plusQ').onclick=menuQ;

setupQ();season(0);
