
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],modal=one('dialog'),tabs=all('.tabs button');
let tasks=[];
RPG.load();
function show(n,title,info,actions=[]){modal.classList.remove("creator");
 modal.innerHTML='<svg width="68" height="68"><use href="#i'+n+'"/></svg><h2 id="modalTitle">'+title+'</h2><p>'+info+'</p>';
 for(const [text,callback] of actions){
 const b=document.createElement('button');b.className='key';b.textContent=text;b.onclick=()=>{modal.close();callback()};modal.append(b)}
 const close=document.createElement('button');close.className='close';close.textContent='Chiudi';close.onclick=()=>modal.close();modal.append(close);modal.showModal()
}
one('#theme').onclick=()=>document.body.classList.toggle('dark');

const items={
 sword:['Spada di cristallo','Accessorio estetico dell’esploratore.',[['Apri Armadio',()=>openWard(2)]]],
 shield:['2 scudi','Ogni scudo annulla una penalità. Con il boss del mese potete vincerne uno a testa.',[['Apri Armadio',()=>openWard(3)]]],
 book:['Libro delle missioni','Registra la lettura di un capitolo nella Base di oggi per ottenere 10 XP.',[['Vai alle missioni',()=>location.hash='oggi']]],
 gem:['Gemma dei percorsi','Anteprima di un oggetto collezionabile. Ogni categoria ha un livello indipendente.',[['Vedi i percorsi',()=>location.hash='percorsi']]],
 cup:['Trofei e imprese','Completa un’Impresa a tua scelta: +300 XP e si apre il livello 20.',[['Vedi le Imprese',()=>location.hash='sfide/impresa']]],
 chest:['Baule dei premi','Boss del mese · 100 km corsi insieme. Al traguardo ogni giocatore riceve uno scudo.',[['Anteprima ricompensa',()=>show('shield','Premio del gruppo','Uno scudo a testa al raggiungimento dei 100 km. Annulla una penalità.',[['Prova sull’avatar',()=>openWard(3)]])],['Vedi il gruppo',()=>location.hash='gruppo']]],
 bell:['Notifiche','Mancano 10 giorni alla fine della stagione di dicembre.']};
all('#iale path').forEach(p=>p.dataset.color=p.getAttribute('fill'));
all('[data-item]').forEach(b=>b.onclick=()=>b.dataset.item==='ale'?openWard(4):show(b.dataset.item,...items[b.dataset.item]));
const isoToday=RPG.today(),today=Number(isoToday.slice(8)),records=[{},{},{},{}];
// il calendario delle abitudini collegate a una missione si legge dal motore
for(const [d,g] of Object.entries(RPG.state.giorni))if(d.slice(0,7)===isoToday.slice(0,7))for(const m of RPG.missionsFor(d))if(m.cal!=null&&g.fatte[m.id])records[m.cal][Number(d.slice(8))]=1;
function mountBase(){
 const g=RPG.state.giorni[isoToday]||{fatte:{}};
 one('.tasklist').innerHTML=RPG.missionsFor(isoToday).map(m=>'<button class="task" data-id="'+m.id+'" data-x="'+m.punti+'"'+(m.cal!=null?' data-cal="'+m.cal+'"':'')+' aria-pressed="'+!!g.fatte[m.id]+'"><svg aria-hidden="true" width="27" height="27"><use href="#i'+(m.icona||'flag')+'"/></svg><span></span><strong class="xp">+'+m.punti+' XP</strong><i class="tick"><svg aria-hidden="true" width="18" height="18"><use href="#icheck"/></svg></i></button>').join('');
 tasks=all('.task');
 tasks.forEach((b,i)=>{b.querySelector('span').textContent=RPG.missionsFor(isoToday)[i].nome;b.onclick=()=>{
  const done=b.getAttribute('aria-pressed')!=='true',r=RPG.toggle(b.dataset.id,done);
  if(!r.ok){show('lock','Giornata chiusa',r.motivo||'Non puoi più modificare questa giornata.');return}
  b.setAttribute('aria-pressed',done);
  if(b.dataset.cal!==undefined)records[+b.dataset.cal][today]=done?1:0;
  score();render()
 }})
}
mountBase();
let cat=0;
const dates=Array.from({length:31},(_,i)=>{
 const d=i+1,b=document.createElement('button');b.textContent=d;b.disabled=d>today;
 if(d===today)b.className='today';
 b.onclick=()=>show('block',d+' dicembre · '+tabs[cat].textContent,'Hai raggiunto il tuo obiettivo?',[['Sì, fatto',()=>mark(d,1)],['Obiettivo mancato',()=>mark(d,-1)],['Rimuovi registrazione',()=>mark(d,0)]]);
 one('.days').append(b);return b
});
function mark(d,v){
 records[cat][d]=v;
 const linked=tasks.find(b=>b.dataset.cal===String(cat));
 if(d===today&&linked){RPG.toggle(linked.dataset.id,v===1);linked.setAttribute('aria-pressed',String(v===1));score()}
 syncR(true);if(!one('[data-page=profilo]').hidden)profile();render();if(location.hash.startsWith('#percorsi/'))nav()
}
function render(){
 const r=records[cat];
 tabs.forEach((b,j)=>{b.classList.toggle('active',j===cat);b.setAttribute('aria-pressed',j===cat)});
 dates.forEach((b,i)=>{
 let v=r[i+1];b.classList.toggle('yes',v===1);b.classList.toggle('no',v===-1);
 b.setAttribute('aria-label',(i+1)+' dicembre, '+(v===1?'fatto':v===-1?'mancato':b.disabled?'futuro':'non segnato'))});
 let k=r[today]?today:today-1,s=0;
 while(k>0&&r[k--]===1)s++;
 const vals=Object.values(r),yes=vals.filter(v=>v===1).length,no=vals.filter(v=>v===-1).length;
 one('#series').innerHTML='<svg width="20" height="22"><use href="#ifire"/></svg>Serie · '+(yes+no?s+(s===1?' giorno':' giorni'):'—');
 one('#count').textContent=yes+no?yes+' sì · '+no+' no':'Da registrare'
}
tabs.forEach((b,i)=>b.onclick=()=>{cat=i;render()});
function score(){
 const x=RPG.rawBase(isoToday);
 one('#score').textContent=x+' / 100 XP';one('.base').style.setProperty('--v',x+'%');paintDay();paintHero();dashboard();if(!one('[data-page=profilo]').hidden)profile()
}
const icon=(n,s=28)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'"><use href="#i'+n+'"/></svg>';
const paths=[
 ['Mente','book',8,[['Lettura','book','cal3'],['Lingue','gem','ch1'],['Concentrazione','fire']]],
 ['Corpo','boots',5,[['Corsa','boots','ch0'],['Forza','sword'],['Mobilità','shield']]],
 ['Esplorazione','map',11,[['Città','block'],['Natura','map'],['Nuovi luoghi','flag']]],
 ['Liberarsi dai vizi','gem',6,[['Senza sigarette','shield','cal0'],['Senza cannabis','gem','cal1'],['Tempo sullo schermo','moon']]],
 ['Benessere','bottle',null,[['Sonno','bed','cal2'],['Cura personale','bottle','skin'],['Meditazione','moon']]],
 ['Creatività','chest',null,[['Disegno','map'],['Scrittura','book'],['Musica','gem']]]
];
const extra={},cs=all('[data-page="sfide"] article'),progress=[3.2,2],labels=['Corsa','Inglese'],fmt=i=>progress[i].toLocaleString('it-IT')+' / 5 '+(i?'giorni':'km');
let filter='all';
function dashboard(){
 let n=tasks.filter(b=>b.ariaPressed==='true').length;
 all('.daily .filters button').forEach((b,j)=>{
 b.ariaPressed=String(b.dataset.filter===filter);
 b.textContent=['Tutte','Da fare','Fatte'][j]+' '+[tasks.length,tasks.length-n,n][j]
 });
 tasks.forEach(b=>b.hidden=filter!=='all'&&(filter==='done')!==(b.ariaPressed==='true'));
 one('#empty').hidden=tasks.some(b=>!b.hidden);
 one('#empty').textContent=!tasks.length?'Non hai ancora missioni: vai in Sfide, apri una categoria e premi Partecipa.':filter==='done'?'Nessuna missione completata.':'Hai completato le missioni in elenco.';
 const live=enrolled.filter(id=>!doneQ(id)&&!settled);
 const hiddenRuns=recentR().filter(o=>o.state===1);one('.summary h3').textContent=live.length||hiddenRuns.length?'Sfide in corso':settled?'Settimana chiusa':enrolled.length?'Sfide completate':'Scegli una sfida';
 one('#quick').innerHTML=(lastWeek&&!enrolled.length?'<p class="fine">'+lastWeekTxt()+'</p>':'')+live.map(id=>{
 const q=Q(id),s=shelves[q.c];
 return '<a class="mini" href="#sfide/'+id+'">'+icon(s[1])+'<span><strong>'+subject(q)+'</strong><div class="track" style="--v:'+(valueQ(id)/q.qty*100)+'%;--fill:'+s[3]+'"></div></span><small>'+formatQ(id)+'</small></a>'
 }).join('')+hiddenRuns.map(({r,i})=>'<a class="mini" href="#sfide/segrete">'+icon('chest')+'<span><strong>'+prizeR(r,i)+'</strong><small>Sfida segreta</small></span><b class="xp">+'+bonus[i]+' XP</b></a>').join('');
}
all('.daily .filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;dashboard()});
