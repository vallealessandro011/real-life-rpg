const artSources=["data:image/webp;base64,@@guardiano.webp@@", "data:image/webp;base64,@@spettro.webp@@", "data:image/webp;base64,@@barone.webp@@", "data:image/webp;base64,@@cervo.webp@@"];
const months=['Dicembre','Novembre','Ottobre','Settembre','Agosto','Luglio','Giugno','Maggio','Aprile','Marzo','Febbraio','Gennaio'],original=one('#standing').innerHTML,historyData={},players=['Luca','Tu (Ale)','Nico'];
let month=0;
function season(m){
 month=m;one('#period').textContent=months[m]+' 2026';
 one('#status').textContent=m?'Stagione conclusa':'In corso · '+daysLeft()+(daysLeft()===1?' giorno rimasto':' giorni rimasti');
 one('#prev').disabled=m===11;one('#next').disabled=!m;one('#past').hidden=!m;one('.encounter').hidden=!!m;
 one('#enter').textContent=historyData[m]?'Modifica risultati':'Inserisci risultati';
 const board=!m&&ONLINE_BOARD?ONLINE_BOARD.map(p=>({x:p.xp,nome:cleanQ(p.nome)+(p.me?' (tu)':''),me:p.me})):(!m?[1870,RPG.seasonXP(),1610]:historyData[m]||[]).map((x,i)=>({x,nome:players[i],me:i===1}));
 one('#standing').innerHTML=!m||historyData[m]?board.sort((a,b)=>b.x-a.x).map(({x,nome,me},j,arr)=>'<div class="rank row '+(me?'me':'')+'"><span class="pair"><span class="pixel">'+(arr.findIndex(e=>e.x===x)+1)+'.</span> '+nome+'</span><span class="pixel">'+new Intl.NumberFormat('it-IT',{useGrouping:'always'}).format(x)+'</span></div>').join(''):'<p class="fine">Nessun risultato registrato per questa stagione.</p>';
 paintPack(m);
}
one('#prev').onclick=()=>season(month+1);one('#next').onclick=()=>season(month-1);one('#now').onclick=()=>season(0);
one('#archive').onclick=()=>{
 show('cup','Stagioni 2026','Scegli una classifica mensile.');
 const grid=document.createElement('div');grid.id='months';modal.insertBefore(grid,one('.close'));
 months.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v;b.className='key'+(i===month?' active':'');b.onclick=()=>{season(i);modal.close()};grid.append(b)})
};
one('#enter').onclick=()=>{
 show('cup',months[month]+' 2026','Inserisci i punti finali. I risultati restano fino al ricaricamento.');
 const f=document.createElement('form');f.id='balances';
 f.innerHTML=players.map((v,i)=>'<label>'+v+'<input type="number" step="1" min="-999999" max="9999999" value="'+(historyData[month]?.[i]??'')+'" required></label>').join('')+'<button class="key">Mostra classifica</button>';
 modal.insertBefore(f,one('.close'));f.onsubmit=e=>{e.preventDefault();historyData[month]=[...f.querySelectorAll('input')].map(v=>v.valueAsNumber);modal.close();season(month)}
};
