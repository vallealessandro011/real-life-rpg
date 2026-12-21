function nav(){syncR();
 const dressing=location.hash==='#profilo/armadio';
 const entering=dressing&&one('#ward').hidden;
 one('#ward').hidden=!dressing;
 if(dressing){draft=[...look];paintWard();if(entering)enterRoom()}else{applyLook(look)}

 const fight=location.hash==='#gruppo/arena';
 one('#battle').hidden=!fight;one('#club').hidden=fight;
 if(fight)selectBeast(1);
 if(location.hash==='#gruppo')season(0);
 let [page,a,b]=location.hash.slice(1).split('/');
 if(!all('nav a').some(v=>v.hash==='#'+page))page='oggi';
 a=/^[0-9]+$/.test(a)?Number(a):undefined;b=/^[0-9]+$/.test(b)?Number(b):undefined;
 one('#objectives')?.remove();one('#profileCal').append(one('.cal'));
 all('[data-page]').forEach(v=>v.hidden=dressing||v.dataset.page!==page);
 one('#hero').hidden=one('.strip').hidden=dressing||!['oggi','profilo'].includes(page);
 all('nav a').forEach(v=>{if(v.hash==='#'+page)v.setAttribute('aria-current','page');else v.removeAttribute('aria-current')});
 one('.avatar').setAttribute('aria-label',page==='profilo'?'Personalizza Ale':'Apri il profilo di Ale');
 const world=one('#hero');
 if(page==='profilo'&&!dressing){
   profile();
   if(!world.classList.contains('centered'))void world.offsetWidth;
 }
 world.classList.toggle('centered',page==='profilo');
 one('#skills').inert=page!=='profilo';
 mappa.chiudi();
 if(page==='percorsi'){
 const raw=location.hash.split('/')[1];
 if(raw===undefined||raw==='mappa')mappa.apri(b,Number(location.hash.split('/')[3]));else mapView(a,b)
 }
 if(page==='sfide'){
 const raw=location.hash.split('/')[1],id=Number(raw);
 if(raw==='segrete')choose(3);
 else if(raw==='ramo'&&shelves[b]){const branch=Number(location.hash.split('/')[3]);pivot(b,shelves[b][4][branch]?branch:-1)}
 else if(raw==='impresa')choose(2);
 else if(raw!==undefined&&Q(id)&&!enrolled.includes(id)){shelf=Q(id).c;discipline=Q(id).j;term='';grade=-1;one('#findQ').value='';one('#difficulty').value=-1;choose(0)}
 else choose(raw===undefined?0:1);
 cs.forEach((v,i)=>v.classList.toggle('focus',i===id&&i<2))
 }
 if(page==='oggi'){filter='all';dashboard();drawGoals(one('#personal'))}
 scrollTo(0,0);
 if(page==='sfide'&&tabQ===1)focusQ(Number(location.hash.split('/')[1]));
}
all('nav a').forEach(v=>v.onclick=()=>{if(v.hash===location.hash)nav()});
window.onhashchange=nav;render(); // la prima nav() è in 12-motore-ui.js, quando tutto è pronto
