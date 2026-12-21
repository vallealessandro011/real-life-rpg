function drawGoals(el,key){
 const entries=key?Object.entries(extra).filter(([k])=>k===key):Object.entries(extra);
 el.replaceChildren();
 if(!entries.some(([,g])=>g.length))return;
 el.innerHTML='<h3 class="panelTitle">Obiettivi personali</h3>';
 const list=document.createElement('div');list.className='box';el.append(list);
 entries.forEach(([k,goals])=>goals.forEach(g=>{
 const b=document.createElement('button');b.className='goal';b.ariaPressed=String(g.done);
 b.innerHTML='<i class="tick">'+icon('check',18)+'</i><span></span>';
 b.querySelector('span').textContent=g.name;
 b.onclick=()=>{g.done=!g.done;b.ariaPressed=String(g.done)};
 list.append(b)
 }))
}
const level=p=>p[2]?'Lv '+p[2]:'';
