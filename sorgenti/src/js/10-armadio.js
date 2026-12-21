const closetKey='realLife.wardrobe.v1',slotNames=['Sciarpa','Tunica','Spada','Scudo','Cappello','Occhiali','Maschera','Polsi','Pantaloni','Scarpe','Guanti','Cintura'];
const clothes=[['Rubino','Ghiaccio','Ametista'],['Bosco','Tramonto','Oceano'],['Nessuna','Cristallo'],['Nessuno','Acciaio'],['Nessuno','Visiera','Berretto'],['Aviatore','Sole','Neon'],['Nessuna','Ombra','Volpe'],['Base','Ambra','Giada'],['Denim','Foresta','Grafite'],['Stivali','Sprint','Deserto'],['Nessuno','Acciaio','Arcani'],['Cuoio','Solare','Glaciale']];
const palettesWard=[[['#f1513f','#942e38'],['#45c8ff','#254d98'],['#e89bff','#6f348b']],[['#95d543','#408141','#246045'],['#ffb44c','#e66631','#8c3424'],['#65e9ff','#247ac4','#253e87']]];
const racks=[[4,5,6,0],[1,7,8,9],[2,3,10,11]],rackNames=['Testa','Abiti','Accessori'];
const baseInk={k:'#211c28',w:'#fff4d3',l:'#a5adb6',b:'#7c4330',d:'#452729',y:'#ffcd52',f:'#f9b772',t:'#9e5733'};
const dyes=[
 ['#72d7ff','#3970ac','#233b62'],['#ffca4f','#d06928','#832f25'],['#7aebc8','#218a83','#15434a'],['#db97ff','#844bb9','#472c64'],['#db6777','#9c324d','#4d263e'],['#799460','#41643c','#293e30'],['#abb6c9','#444762','#242537']
];
function pix(x,y,rows,dye=0){
 const [a,c,e]=dyes[dye],inks={...baseInk,a,c,e},parts={};
 rows.split(' ').forEach((row,j)=>[...row].forEach((v,i)=>{if(inks[v])parts[v]=(parts[v]||'')+'M'+(x+i)+' '+(y+j)+'h1v1h-1z'}));
 return Object.entries(parts).map(([v,d])=>'<path fill="'+inks[v]+'" d="'+d+'"/>').join('')
}
const cut={
 4:[2,0,18,8],5:[5,8,15,4],6:[6,11,13,4],7:[3,19,17,3],
 8:[6,23,11,4],9:[5,26,13,4],10:[3,21,17,3],11:[7,20,9,3]
};
function layer(s,v){
 switch(s){
 case 4:return pix(2,0,v===1?'....kkkkkkkkk ...kaaaaacccck ..kaaaaaaccccek .kcccccccccceeek .keeeeeeeeeeeeek .kcccccccccccccckk ..kkkkkkkkkkkkkkkk':'.......kkkk .....kkaaaakk ...kkaaaaaacck ..kaaaaaaccccek .kaccccccccceeek .keeeeeeeeeeeeek .kacaacaaacaacek ..kkkkkkkkkkkkk',v===1?4:6);
 case 5:return pix(5,8,v===0?'kkkkkkkkkkkkkk kywcyykywccyyk kyccCckycCCcck kkkkkkkkkkkkkk'.replaceAll('C','e'):v===1?'..kkkkkk.kkkkkk kkkwaacekkwaack ..kaccce.kaccce ...kkkk...kkkk':'..kkkkkkkkkkkkk kkkaawaaaaaccek ..kacccccceeek ...kkkkkkkkkk',v===2?3:0);
 case 6:return pix(6,11,v===1?'..kkkkkkkkkk .kaccccccccek ..kceeeeecek ....kkkkkk':'..kkkkkkkkkk .kaaycacyaack ..kekwkwecek ....kkkkkk',v===1?6:1);
 case 7:return pix(3,19,'kaaak.......kaaak kawck.......kawck keeek.......keeek',v===1?1:2);
 case 8:return pix(6,23,'kaccckkacck kaceekkacek kcccekkccck keeek.kkeek',[0,5,6][v]);
 case 9:return pix(5,26,v===1?'.kccck..kcck. kawaackkawack kaaaackkaaaak kkkkkkkkkkkkk':'.kccck..kcck. kccaackkccaak keeeeekkeeeek kkkkkkkkkkkkk',v===1?4:1);
 case 10:return pix(3,21,'kccck.......kccck kaack.......kaack .kkk.........kkk',v===1?6:3);
 case 11:return pix(7,20,'kcccaccck kaakykack keeakaeek',v===1?1:0)
 }
 return ''
}
function dress(set){
 const original=set[4]===0&&set[5]===0;
 let bits=original?'':pix(3,4,'kbbbbbdbbddddddd kbbbdbbbdbbbdddk kbbddbbddbbdbddk kddddbdddddddddk');
 for(let s=4;s<12;s++)if(set[s]||s===5&&!original)bits+=layer(s,set[s]);
 const base=one('#iale');
 base.querySelector('.added')?.remove();
 const group=document.createElementNS('http://www.w3.org/2000/svg','g');
 group.setAttribute('class','added');group.innerHTML=bits;base.append(group)
}
function mini(s,v,size){
 const [x,y,w,h]=cut[s];
 let art=layer(s,v);
 if(s===7||s===10) return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 11 8"><g transform="translate(-3 '+(2-y)+')">'+pix(3,y,s===7?'kaaak.kaaak kawck.kawck keeek.keeek':'kccck.kccck kaack.kaack .kkk...kkk',s===7?(v===1?1:2):(v===1?6:3))+'</g></svg>';
 return '<svg aria-hidden="true" width="'+size+'" height="'+Math.round(size*.72)+'" preserveAspectRatio="none" viewBox="'+[x,y,w,h].join(' ')+'">'+art+'</svg>'
}
function switchSlot(i){
 if(!available(slot,draft[slot]))draft[slot]=look[slot];
 slot=i;paintWard()
}
function renderRack(){
 const index=racks.findIndex(l=>l.includes(slot)),ids=racks[index];
 one('#racks').innerHTML=rackNames.map((name,i)=>'<button class="key" aria-pressed="'+(index===i)+'">'+name+'</button>').join('');
 all('#racks button').forEach((b,i)=>b.onclick=()=>switchSlot(racks[i][0]));
 one('#slots').innerHTML=ids.map(i=>'<button aria-pressed="'+(i===slot)+'">'+slotNames[i]+'</button>').join('');
 all('#slots button').forEach((b,j)=>b.onclick=()=>{switchSlot(ids[j]);all('#slots button')[j].focus({preventScroll:true})})
}

clothes[0].push('Sole','Menta','Notte');clothes[1].push('Rubino','Prisma','Bronzo');
palettesWard[0].push(...dyesQ.slice(0,3));palettesWard[1].push(...dyesQ.slice(3));
let slot=4,look=[0,0,1,0,0,0,0,0,0,0,0,0],draft=[],unlocked=[false,false],canStore=false;
// Un oggetto con effetto si indossa solo se posseduto. Le tuniche e le sciarpe vinte con le sfide passano al motore.
function available(s,v){
 const k=s+':'+v;
 if(s<2&&v>=3){const won=vault.won.some(id=>Q(id)?.custom?.reward===s*3+v-2);if(won)RPG.grantItem(k);return won||RPG.owns(k)}
 if(s===1&&v){if(unlocked[v-1])RPG.grantItem(k);return unlocked[v-1]||RPG.owns(k)}
 if(REGOLE.oggetti[k])return RPG.owns(k);
 return true
}
const itemOf=(s,v)=>REGOLE.oggetti[s+':'+v];
try{
 const saved=JSON.parse(localStorage.getItem(closetKey));
 if(saved?.unlock?.length===2)unlocked=[saved.unlock[0]===true,saved.unlock[1]===true];
 if(Array.isArray(saved?.wear)&&[4,12].includes(saved.wear.length)&&saved.wear.every((v,s)=>Number.isInteger(v)&&clothes[s][v]&&available(s,v)))look=saved.wear.concat(look.slice(saved.wear.length));
 canStore=true
}catch{}
RPG.setEquip(look);
function persistLook(){
 RPG.setEquip(look);
 try{localStorage.setItem(closetKey,JSON.stringify({wear:look,unlock:unlocked}));canStore=true}catch{canStore=false}
}
function openWard(s){slot=s;location.hash='profilo/armadio'}
function applyLook(set){dress(set);
 for(let s=0;s<2;s++)palettesWard[s][0].forEach((base,i)=>{
 one('#iale path[data-color="'+base+'"]').setAttribute('fill',palettesWard[s][set[s]][i])
 });
 const arena=one('#team .fighter:nth-child(2) svg');
 if(!arena.querySelector('.guard')){
  arena.querySelector('use:last-child').classList.add('blade');
  arena.insertAdjacentHTML('beforeend','<use class="guard" href="#ishield" x="1" y="15" width="10" height="10"/>')
 }
 for(const v of all('.blade,.land use[href="#isword"]'))v.style.display=set[2]?'inline':'none';
 for(const v of all('.guard,#wear'))v.style.display=set[3]?'inline':'none';
}
function gear(s,v,size=34,rack=false){
 if(s>=4&&(v||[5,8,9,11].includes(s)||rack))return mini(s,v||([5,8,9,11].includes(s)?0:1),size);
 if(s>1)return v?icon(s===2?'sword':'shield',size):'<svg width="'+size+'" height="'+size+'" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2H14V14H2ZM3 13L13 3" fill="none" stroke="currentColor" opacity=".6"/></svg>';
 const [a,b,c]=palettesWard[s][v];
 const art=s?'<path fill="'+b+'" d="M5 2h2v2h3V2h2v1h2v2h2v5h-3v5H4v-5H1V5h2V3h2Z"/><path fill="'+a+'" d="M5 2h2v2h3V2h2v4H5ZM2 6h2v3H2zm11 0h2v3h-2zM5 7h3v4H5Z"/><path fill="'+c+'" d="M10 6h2v8h-2z"/><path fill="#603230" d="M4 10h9v2H4Z"/><path fill="#ffdd61" d="M7 10h3v2H7Z"/>':'<path fill="'+b+'" d="M2 2h12v2h1v5H8v5H3V8H1V4h1Z"/><path fill="'+a+'" d="M2 3h12v3H2ZM4 8h3v5H4Z"/><path fill="#fff5c3" d="M4 11h3v1H4Z"/>';
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 17 17"><g stroke="#27202a" stroke-width="1.5">'+art.split('/>')[0]+'/></g>'+art+'</svg>'
}
function paintWard(){
 applyLook(draft);
 const v=draft[slot],ok=available(slot,v);
 renderRack();
 one('#options').setAttribute('aria-label',slotNames[slot]);
 one('#owned').textContent=clothes[slot].filter((_,j)=>available(slot,j)).length+' / '+clothes[slot].length+' disponibili';
 one('#options').innerHTML=clothes[slot].map((n,i)=>{
 const owned=available(slot,i);
 const it=itemOf(slot,i);
 return '<button aria-pressed="'+(v===i)+'" class="'+(owned?'':'locked')+(it?' rar r'+it.rarita:'')+'">'+gear(slot,i,37)+n+(it?'<em>'+it.rarita+'</em>':'')+'<small>'+(owned?(look[slot]===i?'In uso':i===0&&[2,3,4,6,10].includes(slot)?'Rimuovi':'Disponibile'):'Da sbloccare')+'</small>'+(owned?'':icon('lock',17))+'</button>'
 }).join('');
 all('#options button').forEach((b,i)=>b.onclick=()=>{draft[slot]=i;paintWard();tryOn();all('#options button')[i].focus({preventScroll:true})});
 one('#hint').innerHTML=ok?'<strong>'+ (v===look[slot]?'In uso':'Anteprima')+'</strong>'+['Scegli il colore della sciarpa.','Le sfide completate sbloccano nuove tuniche.','La spada è un accessorio estetico.','Indossare lo scudo non consuma le protezioni.','Scegli un copricapo.','Cambia la montatura.','Copri la parte bassa del viso.','Scegli i polsini.','Scegli i pantaloni.','Scegli le calzature.','Abbina i guanti ai polsini.','Cambia la fibbia.'][slot]:'<strong>Anteprima · '+clothes[slot][v]+'</strong>'+(v===1?'Completa la corsa di 5 km entro domenica.':'Completa 30 minuti di inglese per 5 giorni.')+'<a class="textLink" href="#sfide/'+(v-1)+'">Vai alla sfida ›</a>';
 if(!ok&&slot<2&&v>=3){
 const job=catalogue.find(q=>q.custom?.reward===slot*3+v-2);
 one('#hint').innerHTML=job?'Completa '+job.name+'<a class="textLink" href="#sfide/'+job.id+'">Vai alla sfida ›</a>':'Scegli questo oggetto come premio in Sfide → + Crea.'
 }
 const it=itemOf(slot,v);
 if(it)one('#hint').innerHTML='<strong class="r'+it.rarita+'">'+it.nome+' · '+it.rarita+'</strong>'+RPG.effectText(it.effetto)+'.'+(ok?'':' <b>Come si ottiene:</b> '+RPG.unlockText(it.sblocco)+'.')+(!ok&&slot<2&&v?one('#hint').querySelector('a')?.outerHTML||'':'');
 else if(ok&&v===0)one('#hint').insertAdjacentHTML('beforeend',' Nessun effetto.');
 paintEffects();
 one('#saveLook').disabled=!ok;one('#saveLook').textContent=ok?'Salva e torna al profilo':'Oggetto da sbloccare';
 one('#localNote').textContent=canStore?'Aspetto e oggetti sbloccati vengono salvati in questo browser.':'Aspetto e oggetti restano disponibili fino al ricaricamento.'
}
one('#saveLook').onclick=()=>{
 if(!draft.every((v,s)=>available(s,v)))return;
 look=[...draft];persistLook();location.hash='profilo';
 if(!canStore)show('chest','Aspetto applicato','Il browser non permette il salvataggio locale. Le modifiche restano fino al ricaricamento.')
};
one('#undo').onclick=()=>location.hash='profilo';
function paintEffects(){
 if(!one('#effectsW'))one('#hint').insertAdjacentHTML('afterend','<details id="effectsW"><summary></summary><div></div></details>');
 const now=RPG.activeEffects(look),next=RPG.activeEffects(draft),changed=draft.some((v,i)=>v!==look[i]);
 const list=changed?next:now;
 one('#effectsW summary').textContent='Effetti '+(changed?'con questa scelta':'attivi')+' ('+list.length+')';
 one('#effectsW div').innerHTML=(list.map(t=>'<div class="fx">'+t+'</div>').join('')||'<p class="fine">Nessun effetto: indossa un oggetto sbloccato.</p>')+'<p class="fine">Gli effetti valgono sui guadagni da quando indossi l’oggetto. Bonus massimo +'+Math.round(REGOLE.tettoOggetti*100)+'% su ogni guadagno, riduzione massima delle penalità −'+Math.round(REGOLE.tettoRiduzione*100)+'%.</p>'
}
function syncInventory(){
 if(!one('#looksRow'))one('.stash').insertAdjacentHTML('afterend','<div id="looksRow"></div><p class="fine" id="effectsP"></p>');
 const fx=RPG.activeEffects();one('#effectsP').textContent=fx.length?'Effetti attivi: '+fx.join(' · ')+'.':'Nessun effetto attivo: indossa un oggetto dall’Armadio.';
 one('#looksRow').innerHTML=look.map((v,i)=>'<button class="key" aria-label="'+slotNames[i]+' '+clothes[i][v]+'">'+gear(i,v,26,true)+slotNames[i]+'</button>').join('')+'<a class="textLink" href="#profilo/armadio">Armadio ›</a>';
 all('#looksRow button').forEach((b,i)=>b.onclick=()=>openWard(i))
}
function rewardTag(i){
 const b=cs[i].querySelector('.rewardTag');
 b.innerHTML=gear(1,i+1,28)+'<span>Tunica '+clothes[1][i+1]+' · '+(unlocked[i]?'Sbloccata':'Premio')+'</span> ›';
 b.onclick=()=>openWard(1)
}
cs.slice(0,2).forEach((el,i)=>{el.insertAdjacentHTML('beforeend','<button class="textLink rewardTag"></button><a class="textLink" href="#percorsi/'+(i?'0/2':'1/0')+'">Vedi traguardi ›</a>');rewardTag(i)})

// Casetta dell'Armadio: lampada, entrata e saltello quando si prova un oggetto.
const roomMotion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
one('#lampSwitch').onclick=()=>{
 const off=one('.dressing').classList.toggle('dim');
 one('#lampSwitch').setAttribute('aria-pressed',String(!off))
};
function tryOn(){
 if(roomMotion())one('.model').animate([{transform:'translateY(0)'},{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:270,easing:'steps(6)'})
}
function enterRoom(){
 if(roomMotion())one('.dressing').animate([{opacity:0,transform:'translateY(18px) scale(.93)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.15,.7,.25,1)'})
}
