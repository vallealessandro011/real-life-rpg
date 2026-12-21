const prior=RPG.state.saldiCategorie.map(v=>v||null);
// XP per categoria: registro del motore + saldi iniziali + traguardi dei percorsi
function earned(){return RPG.categories(totalsR()).map(c=>c.xp)}
const integer=n=>n.toLocaleString('it-IT');
function balances(){
 show('book','Saldi iniziali','Inserisci gli XP per categoria accumulati prima di iniziare a giocare. Restano salvati su questo dispositivo.');
 const form=document.createElement('form');form.id='balances';
 form.innerHTML=paths.map(([name],i)=>'<label>'+name+'<input type="number" step="1" min="0" max="9999999" inputmode="numeric" placeholder="—" value="'+(prior[i]??'')+'"></label>').join('')+'<button class="key">Applica saldi</button>';
 modal.insertBefore(form,one('.close'));
 form.onsubmit=e=>{e.preventDefault();all('#balances input').forEach((v,i)=>{prior[i]=v.value===''?null:v.valueAsNumber;RPG.state.saldiCategorie[i]=prior[i]||0});RPG.save();modal.close();profile();paintHero()}
}
one('#historyBtn').onclick=balances;
one('.avatar').onclick=()=>location.hash==='#profilo'?openWard(4):location.hash='profilo';
function profile(){
 const cats=RPG.categories(totalsR());syncInventory();
 one('#skills').innerHTML=paths.map(([name,id],i)=>{
 paths[i][2]=cats[i].livello;
 return '<a class="skill" href="#percorsi/'+i+'" style="--stripe:'+['#78cfe5','#f09d54','#9ace60','#52d5bf','#db96e8','#f6c258'][i]+'"><span class="pair">'+icon(id,23)+'<strong>'+name+'</strong></span><span class="row"><em>'+integer(cats[i].xp)+' XP</em><small>Lv '+cats[i].livello+'</small></span></a>'
 }).join('');
 one('#explain').textContent='Ogni categoria ha il suo livello: contano missioni della base, sfide, traguardi dei percorsi e saldi iniziali.';
 all('#skills .skill').forEach(el=>el.classList.toggle('wide',el.querySelector('em').textContent.length>7));const h=RPG.hero(perc()),nx=REGOLE.serie.slice().reverse().find(x=>x.giorni>h.serie);
 const badges=[['fire','Serie',h.serie+(h.serie===1?' giorno':' giorni'),'Serie di '+h.serie+' giorni','Moltiplicatore attuale ×'+String(h.moltiplicatore).replace('.',',')+'.'+(nx?' A '+nx.giorni+' giorni sale a ×'+String(nx.molt).replace('.',',')+'.':'')+' Un giorno conta se completi almeno metà della base; weekend ed esenzioni non interrompono la serie.'],['cup',h.rango,'Lv '+h.livello,'Rango '+h.rango,'Sei al livello '+h.livello+' con '+integer(h.xp)+' XP totali.'+(h.bloccato?' Il cancello del livello '+h.bloccato.livello+' è chiuso: completa un’Impresa a tua scelta.':h.cancello?' Il prossimo cancello è al livello '+h.cancello.livello+': si apre con un’Impresa a tua scelta.':'')],['shield','Boss','72 / 100 km','Boss del mese','Correte 100 km insieme per ottenere uno scudo a testa.']];
 one('#awards').innerHTML=badges.map(([id,n,v],i)=>'<button class="prize '+(i===2?'locked':'')+'">'+icon(id,37)+n+'<small>'+v+'</small></button>').join('');
 all('.prize').forEach((v,i)=>v.onclick=()=>{let [id,n,x,t,d]=badges[i];show(id,t,d,i===2?[['Vai al gruppo',()=>location.hash='gruppo']]:[])});
 one('#gateIcon').innerHTML=icon(RPG.state.imprese['mezza-maratona']?'cup':'lock',26);paintMedals();
 const stamps=recentR();
 one('#collectionR').innerHTML='<summary>Trofei dei percorsi · '+stamps.length+'</summary>'+(stamps.map(({r,i,state})=>'<a href="#percorsi/'+r.a+'/'+r.j+'">'+icon('cup',23)+'<span>'+prizeR(r,i)+'<small>'+r.label+' · '+amountR(r,r.goals[i])+'</small></span><b class="xp">+'+(points[i]+(state===2?bonus[i]:0))+' XP</b></a>').join('')||'<a href="#percorsi">Scopri il primo traguardo ›</a>');
 one('#wonQ').innerHTML=vault.won.map(id=>Q(id)?.custom).filter(v=>v?.reward===7).map(v=>'<div class="pair giftQ">'+awardArt(v)+rewardName(v)+'</div>').join('')
}
const measure=()=>document.documentElement.style.setProperty('--menuH',Math.ceil(one('nav').getBoundingClientRect().height)+'px');
measure();new ResizeObserver(measure).observe(one('nav'));

