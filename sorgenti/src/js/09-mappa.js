/* Mappa dei Percorsi: personaggio al centro, ambiti, discipline, livelli e rami, con zoom e luci lungo le linee.
   Disegno e movimenti vengono dal file creato da Ale; i dati invece sono quelli veri del gioco (datiMappa).
   Sta in uno shadow DOM: stili in mappa.css, struttura e icone in mappa.html. */
const iconeMappa={Corpo:'corpo',Mente:'mente',Spirito:'benessere','Abilità':'pratica',
 'Sport di squadra':'squadra','Altro sport':'sport',Fotografia:'foto',Meditazione:'relax','Cura personale':'cura','Doccia fredda':'doccia','Senza telefono':'telefono','Liberarsi dai vizi':'vizi','Senza sigarette':'sigaretta','Senza cannabis':'foglia',
 'Primo soccorso':'aiuto','Fai da te':'artigianato',Avventura:'natura',Orientamento:'esplorazione'};
// incroci tra discipline di ambiti diversi: per ora si scoprono soltanto, senza sfida né premio
const incrociMappa=[
 {unisce:['Corsa','Orientamento'],nome:'Corsa in montagna',icona:'incrocio',scarto:0.18},
 {unisce:['Meditazione','Lettura'],nome:'Lettura consapevole',icona:'incrocio'},
 {unisce:['Cucina','Forza'],nome:'Alimentazione da atleta',icona:'incrocio',scarto:-0.18}
];
function datiMappa(){
 const gs=regions(),L=REGOLE.livelliSfida;
 // stato dei 14 nodi: Principiante, Base, poi per ogni ramo Intermedio, Avanzato, Esperto e baule
 function stati(c,j){
  const n=RPG.skill(c,j),open=RPG.skillOpen(c,j),oltre=n[2].some(Boolean);
  const nodo=(l,r)=>{
   const id=ID_LIVELLI+c*2000+j*20+l*4+r,fatti=[n[l]].flat()[r],serve=L[l].serve;
   const fatto=fatti>=(serve||1)||l<2&&oltre,aperto=[open[l]].flat()[r];
   return {code:fatto?'✓':enrolled.includes(id)||aperto&&fatti?'1':aperto?'+':'-',fatti,testo:goalQ(Q(id)),pagina:'sfide/'+id}
  };
  return [nodo(0,0),nodo(1,0),...[0,1,2].flatMap(r=>{const v=[2,3,4].map(l=>nodo(l,r));return [...v,{code:v[2].code==='✓'?'+':'-',fatti:0}]})]
 }
 return {
  nome:paths.length?one('.nameplate').firstChild.textContent.trim():'',
  stati:{chiuso:'Chiuso',pronto:'Disponibile',corso:'In corso',fatto:'Completato',baule:'Baule'},
  livelli:[...L.map(l=>({nome:l.nome,passi:l.serve,xp:l.xp})),{nome:'Baule premio',passi:0}],
  ambiti:ambitiQ().map(z=>({nome:z.nome,colore:z.colore,icona:iconeMappa[z.nome]||'carriera',discipline:ramiVisti(gs,z.scaffali).map(r=>{ // i calendari senza livelli (sigarette, cannabis) aprono la loro pagina

   const rami=r.legacy?null:ramiQ(r.c,r.j),nome=decodeQ(r.label);
   return {nome,c:r.c,j:r.j,icona:iconeMappa[nome]||(iconeNote.has(nome.toLowerCase())?nome.toLowerCase():'carriera'),pagina:'percorsi/'+r.a+'/'+r.j,rami:rami&&rami.map(v=>v[0]),stati:rami&&stati(r.c,r.j)}
  })})).filter(z=>z.discipline.length),
  incroci:incrociMappa
 }
}
const iconeNote=new Set(['corsa','nuoto','arrampicata','bicicletta','camminata','forza','danza','lettura','lingue','studio','scoperte','comunicazione','pittura','scrittura','disegno','musica','diario','sonno','social','notifiche','cucina']);
const mappa=(()=>{
const host=one('#mappa'),root=host.attachShadow({mode:'open'});
root.append(one('#mappaTpl').content.cloneNode(true));
let DATI,aperta=false;
const $=s=>root.querySelector(s), map=$('#map'),box=$('#elements'),canvas=$('canvas'),ctx=canvas.getContext('2d'),modal=$('dialog');
const svg=(id,w=24,h=w)=>'<svg width="'+w+'" height="'+h+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const areas=[],skills=[],nodes=[],links=[],objects=new Map(),painted=new Map();
const register=o=>{objects.set(o.id,o);return o};
const hero=register({kind:'hero',x:0,y:0,id:'hero',nome:'',colore:''});
function build(){
 areas.length=skills.length=nodes.length=links.length=0;
 objects.forEach((o,id)=>{if(id!=='hero')objects.delete(id)});
 DATI.ambiti.forEach((v,i)=>{
 const a=register({kind:'area',id:'a'+i,...v,ds:[]});areas.push(a);
 v.discipline.forEach((v,j)=>{
 const d=register({kind:'discipline',id:a.id+'d'+j,...v,a,ns:[]});
 skills.push(d);a.ds.push(d);
 if(!v.rami)return; // discipline create dal gruppo: non hanno livelli
 function add(k,branch,prev){
 const idx=d.ns.length,o=register({kind:'level',id:d.id+'n'+idx,...DATI.livelli[k],...v.stati[idx],k,d,branch,prev,end:k===5});
 d.ns.push(o);nodes.push(o);return o
 }
 const basic=add(1,-1,add(0,-1,null));
 v.rami.forEach((r,b)=>{let prev=basic;for(let k=2;k<6;k++)prev=add(k,b,prev)});
 // un nodo aperto rende visibili anche quelli che lo precedono
 for(const n of d.ns)if(n.code!=='-')for(let p=n;p;p=p.prev)p.vista=true
 })
 });
 DATI.incroci.forEach((v,i)=>{
 const src=v.unisce.map(n=>skills.find(d=>d.nome===n));if(!src.every(Boolean))return;
 links.push(register({...v,id:'link'+i,kind:'cross',src,code:src.every(d=>win(d.ns[1]))?'+':'-'}))
 })
}
// ✓ completato, + disponibile, 1 in corso, - chiuso
const win=n=>n.code==='✓',running=n=>n.code==='1',active=n=>win(n)||running(n);
const stat=n=>n.end?'baule':win(n)?'fatto':running(n)?'corso':n.code==='+'?'pronto':'chiuso';
const progress=n=>n.passi?win(n)&&n.fatti<n.passi?'Superato':Math.min(n.fatti,n.passi)+' / '+n.passi:n.fatti+' sett.';
const bright=d=>d.ns.some(active);
const color=o=>o.colore||o.a?.colore||o.d?.a.colore||'#e4b85c';
const pathName=o=>o.kind==='level'?[o.d.nome,o.d.rami[o.branch],o.nome].filter(Boolean).join(' · '):o.nome;
let W,H,DPR,cam={x:0,y:0,z:1},frame=0,flight=0,theme,flash='',focusId='',toastTimer;
let zx,zy,mid,near,ox,oy;
const X=x=>ox+x*zx,Y=y=>oy+y*zy;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const TAU=Math.PI*2;
let B=false,target=null,angle=0,unit=1,selected=null;
const polar=(p,r,t)=>({x:p.x+r*Math.sin(t),y:p.y-r*Math.cos(t)});
function field(o,p,r,t){Object.assign(o,polar(p,r,t),{dir:t});return o}
function layout(){
 const weights=areas.map(a=>B?Math.sqrt(a.ds.length)+4:a.ds.length+6);
 const sector=TAU/weights.reduce((x,y)=>x+y),arc=weights.map(w=>w*sector);
 let start;
 // Il primo settore di Corpo è rivolto verso nord.
 start=-arc[0]*.5;
 for(let i=0;i<areas.length;i++){
 const a=areas[i],N=a.ds.length,t=start+arc[i]/2;
 a.lo=start;a.hi=start+arc[i];start+=arc[i];field(a,hero,B?699:442,t);
 const radius= B?Math.min(116,66+N*6):650;
 a.r=radius;
 const spread=(arc[i]-.07)/N;
 a.ds.forEach((d,j)=>{
 const rank=(j+Math.floor(N/2))%N;
 const phase=B?t+j*TAU/N:t+(rank-(N-1)/2)*spread;
 const org=B?a:hero;
 field(d,org,radius,phase);
 d.origin=org;d.r=radius;d.s=B?.48:1;
 const f=d.s;
 for(const n of d.ns){
 
 const r=radius+[38,76,125,165,205,245][n.k]*f;
 const off=n.branch<0?0:(n.branch-1)*(B?24/(radius+117):Math.min(.048,spread*.445));
 field(n,org,r,phase+off);n.r=r;n.offset=off
 }
 })
 }
 for(const l of links){
 const [p,q]=l.src;
 const t=Math.atan2(Math.sin(p.a.dir)+Math.sin(q.a.dir),Math.cos(p.a.dir)+Math.cos(q.a.dir));
 field(l,hero,B?488:548,t+(l.scarto||0));l.track=l.scarto<0?510:B?451:538
 }
}
function project(p){return {x:ox+(p.x*co-p.y*si)*unit,y:oy+(p.y*co+p.x*si)*unit}}
let co=1,si=0;
function line(p,q,c,w=1,dash=false){
 const v=project(p),t=project(q);
 if(Math.max(v.x,t.x)<-5||Math.min(v.x,t.x)>W+5||Math.max(v.y,t.y)<-5||Math.min(v.y,t.y)>H+5)return;
 ctx.lineWidth=w;ctx.strokeStyle=c;if(dash)ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(t.x,t.y);ctx.stroke();if(dash)ctx.setLineDash([])
}
function ring(origin,r,from,to,c,w=1,dash=false){
 const p=project(origin),rad=r*unit;
 if(!onScreen(p.x,p.y,rad+4,rad+4)||rad>Math.hypot(Math.max(p.x,W-p.x),Math.max(p.y,H-p.y))+5)return;
 ctx.strokeStyle=c;ctx.lineWidth=w;
 if(dash)ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.arc(p.x,p.y,rad,from+angle-Math.PI/2,to+angle-Math.PI/2);ctx.stroke();
 if(dash)ctx.setLineDash([])
}
function mark(o,size,ink,solid=true,diamond=false){
 const p=project(o);
 if(!onScreen(p.x,p.y,size,size))return;
 const x=Math.round(p.x),y=Math.round(p.y);
 ctx.fillStyle=solid?ink:theme.bg;ctx.strokeStyle=ink;ctx.lineWidth=size>3?1.5:1;
 ctx.beginPath();if(diamond){ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath()}else ctx.arc(x,y,size,0,TAU);
 ctx.fill();if(!solid)ctx.stroke()
}
// Un nodo e il suo collegamento appaiono insieme quando si apre il passaggio.
function revealed(o){
 if(o.kind==='level')return !!o.vista;
 if(o.kind==='cross')return o.code!=='-';
 return true
}
function orbitInk(){
 const faint=theme.grid;
 const hair=clamp(unit*1.6,1,2.4);
 ctx.lineCap='round';
 if(!B){
 for(const r of [220,312,442,572,650])ring(hero,r,0,TAU,faint,1);
 for(let i=0;i<120;i++){
 const theta=TAU*i/120;
 line(polar(hero,937,theta),polar(hero,i%5===0?966:947,theta),i%5===0?theme.wire:faint,1)
 }
 }else{
 ring(hero,218,0,TAU,faint);ring(hero,380,0,TAU,faint);
 for(const a of areas){ring(a,a.r,0,TAU,theme.wire,1);}
 }
 for(const a of areas){
 const c=a.colore;
 const lit=a.ds.some(bright);
 ctx.globalAlpha=lit?.96:.44;
 line(hero,a,c,clamp(unit*2,1.7,4));
 if(B){
 ring(hero,286,a.lo+.024,a.hi-.024,c,1.6);
 line(polar(hero,286,a.dir),a,c,hair+1);
 }else{
 ring(hero,335,a.lo+.018,a.hi-.018,c,2);
 line(a,polar(hero,575,a.dir),c,2);
 const ts=a.ds.map(d=>d.dir);
 ring(hero,575,Math.min(...ts),Math.max(...ts),c,1.7)
 }
 mark(polar(hero,B?286:335,a.dir),clamp(unit*4,2,6),c,true,true);
 ctx.globalAlpha=1;
 for(const d of a.ds){
 const p=project(d);
 if(!onScreen(p.x,p.y,unit*330*d.s+100,unit*330*d.s+100))continue;
 ctx.globalAlpha=bright(d)?1:.49;
 line(B?a:polar(hero,575,d.dir),d,c,hair+.25);
 for(const n of d.ns){
 if(!revealed(n))continue;
 const lit=active(n);
 ctx.globalAlpha=lit?1:.57;
 const ink=c;
 if(n.k===2){
 const mid=d.r+94*d.s;
 const source=polar(d.origin,mid,d.dir);
 const q=polar(d.origin,mid,n.dir);
 line(n.prev,source,ink,hair);
 if(n.offset)ring(d.origin,mid,Math.min(d.dir,n.dir),Math.max(d.dir,n.dir),ink,hair);
 line(q,n,ink,hair)
 }else line(n.prev||d,n,ink,hair);
 }
 ctx.globalAlpha=1;
 for(const n of d.ns){
 if(!revealed(n))continue;
 const r=unit*d.s;
 const m=clamp((n.end?8:5.7)*r,n.end?1.45:1,12);
 ctx.globalAlpha=n.code==='-'?.57:1;
 mark(n,m,active(n)?c:n.code==='+'?c:theme.wire,win(n)||r<.31,n.end||B);
 }
 ctx.globalAlpha=1;
 mark(d,clamp(unit*d.s*10,2.6,12),c,bright(d),true)
 }
 }
 for(const l of links){
 if(!revealed(l))continue;
 const lit=l.code!=='-';
 const ink=lit?'#cb9d49':theme.wire;
 for(const d of l.src){
 const t=d.dir;
 const start=B?polar(d.a,d.r*.38,t):polar(hero,l.track,t);
 if(B){
 line(d,start,ink,1.5,true);line(start,l,ink,1.5,true)
 }else{
 const t1=t+Math.atan2(Math.sin(l.dir-t),Math.cos(l.dir-t));
 line(d,start,ink,1.6,true);ring(hero,l.track,Math.min(t,t1),Math.max(t,t1),ink,1.6,true);
 line(polar(hero,l.track,t1),l,ink,1.6,true)
 }
 }
 mark(l,clamp(unit*10,3.8,12),ink,true,true)
 }
}
// Flusso su un livello separato. Le coordinate si ricalcolano soltanto quando cambia la mappa.
const sparks=$('#sparks'),fx=sparks.getContext('2d');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
let flows=[],rafLight=0,lastLight=0,night=true;
function flowRoutes(){
 flows=[];night=host.classList.contains('dark');
 const close=unit*(B?.48:1)>1.65;
 function arc(o,r,t,u){
  const n=Math.ceil(Math.abs(u-t)*30);
  return Array.from({length:n},(_,i)=>polar(o,r,t+(u-t)*(i+1)/n))
 }
 function trace(points,tone,offset,endGap){
  const list=[];let total=0;
  let p=project(points[0]);
  for(let i=1;i<points.length;i++){
   const q=project(points[i]),dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
   if(len>.01){
    if(Math.max(p.x,q.x)>-12&&Math.min(p.x,q.x)<W+12&&Math.max(p.y,q.y)>-12&&Math.min(p.y,q.y)<H+12)
     list.push({x:p.x,y:p.y,dx:dx/len,dy:dy/len,from:total,to:total+len});
    total+=len
   }
   p=q
  }
  if(list.length)flows.push({list,tone,offset,limit:Math.max(total*.47,total-endGap)})
 }
 areas.forEach((a,i)=>{
  for(const d of a.ds){
   if(!bright(d))continue;
   const path=close?[d]:B?[hero,a,d]:[hero,a,polar(hero,575,a.dir),...arc(hero,575,a.dir,d.dir),d];
   const chains=new Map();
   for(const n of d.ns){
    if(!revealed(n)||!active(n))continue;
    const points=[...(chains.get(n.prev)||path)];
    if(n.k===2){
     const m=d.r+94*d.s;
     points.push(polar(d.origin,m,d.dir),...arc(d.origin,m,d.dir,n.dir))
    }
    points.push(n);chains.set(n,points);
    if(!d.ns.some(v=>v.prev===n&&active(v)&&revealed(v)))
     trace(points,a.colore,i*.19,painted.has(n.id)?30:clamp(unit*d.s*6,2,13))
   }
  }
 });
 for(const l of links){
  if(!revealed(l)||!active(l))continue;
  for(const d of l.src){
   const t=d.dir,u=t+Math.atan2(Math.sin(l.dir-t),Math.cos(l.dir-t));
   const tail=B?[polar(d.a,d.r*.38,t)]:[polar(hero,l.track,t),...arc(hero,l.track,t,u)];
   trace([d,...tail,l],'#ffc452',.36,painted.has(l.id)?25:5)
  }
 }
 paintFlow(performance.now());
}
// La texture dell'alone viene creata una sola volta per tinta.
const halos=new Map();
function halo(tone){
 const key=tone+night;
 if(halos.has(key))return halos.get(key);
 const tile=document.createElement('canvas');tile.width=tile.height=80;
 const c=tile.getContext('2d'),g=c.createRadialGradient(40,40,0,40,40,40);
 const tint=night?tone:({'#ffb25d':'#eb6700','#6acff6':'#0076ce','#a3de73':'#318600','#f6d07c':'#d56900'}[tone]||'#cb6600');
 for(const [stop,color] of [[0,'#ffffff'],[.115,'#fffef3'],[.2,tint+'fa'],[.37,tint+'9d'],[.65,tint+'40'],[1,tint+'00']])g.addColorStop(stop,color);
 c.fillStyle=g;c.fillRect(0,0,80,80);halos.set(key,tile);return tile
}
function paintFlow(now){
 fx.clearRect(0,0,W,H);
 if(!aperta||quiet.matches||document.hidden||!flows.length)return;
 const zoom=clamp(Math.log2(cam.z)/3.35,0,1);
 const intensity=zoom*zoom*(3-2*zoom);
 const alpha=.55+.45*intensity,radius=6+9*intensity;
 const step=clamp(unit*1000,150,310),speed=step/4.55;
 const seen=new Set();
 for(const {list,tone,offset,limit} of flows){
  const gap=Math.min(step,limit+speed*1.1),phase=((now/1000+offset)*speed)%gap;
  const tile=halo(tone);
  function light(seg,s,weight,scale){
   const x=seg.x+(s-seg.from)*seg.dx,y=seg.y+(s-seg.from)*seg.dy;
   const key=Math.round(x*2)*100000+Math.round(y*2);
   if(seen.has(key))return;
   seen.add(key);
   const r=radius*scale;
   fx.globalAlpha=alpha*weight;
   fx.drawImage(tile,x-r,y-r,r*2,r*2)
  }
  for(const seg of list){
   let head=phase+Math.ceil((seg.from-phase)/gap)*gap;
   for(;head<seg.to+radius*1.4&&head<=limit+radius*1.4;head+=gap){
    for(let i=8;i>=1;i--){
     const s=head-i*radius*.16;
     if(s>=seg.from&&s<seg.to&&s<limit)light(seg,s,.25*(1-i/9),.67-i*.044)
    }
    if(head<seg.to&&head<=limit)light(seg,head,1,1)
   }
   if(limit>=seg.from&&limit<seg.to){
    const age=((phase-limit%gap+gap)%gap)/speed;
    if(age<.75)light(seg,limit,1-age/.75,1+age*.42)
   }
  }
 }
 fx.globalAlpha=1;
 if(!rafLight)rafLight=requestAnimationFrame(tickLight)
}
function tickLight(t){
 rafLight=0;
 if(!aperta||document.hidden||quiet.matches){fx.clearRect(0,0,W,H);return}
 if(modal.open)return;
 if(t-lastLight>=32){lastLight=t;paintFlow(t)}
 else rafLight=requestAnimationFrame(tickLight)
}
function resumeFlow(){paintFlow(performance.now())}
quiet.addEventListener('change',resumeFlow);
document.addEventListener('visibilitychange',resumeFlow);
modal.addEventListener('close',resumeFlow);
function size(){
 W=map.clientWidth;H=map.clientHeight;DPR=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.ceil(W*DPR);canvas.height=Math.ceil(H*DPR);canvas.style.width=W+'px';canvas.style.height=H+'px';
 sparks.width=canvas.width;sparks.height=canvas.height;sparks.style.width=W+'px';sparks.style.height=H+'px';
 fx.setTransform(DPR,0,0,DPR,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);draw()
}
let onScreen=(x,y,w,h)=>x+w>=0&&y+h>=0&&x-w<W&&y-h<H;
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function themeSet(dark){
 host.classList.toggle('dark',dark);$('#theme').innerHTML=svg(dark?'isun':'imoon');
 const style=getComputedStyle($('#app'));
 theme=Object.fromEntries(['grid','wire','accent','rim','card','bg','ink'].map(n=>[n,style.getPropertyValue('--'+n)]));draw()
}
let visible;
function put(o,x,y,w,h,cls,label,tag='button',sig=cls){
 if(!onScreen(x,y,w/2+5,h/2+5))return;
 let el=painted.get(o.id);
 if(!el){
 el=document.createElement(tag);el.dataset.ref=o.id;
 if(tag==='button'){el.type='button';el.setAttribute('aria-label',pathName(o))}
 el.style.setProperty('--t',color(o));box.append(el);painted.set(o.id,el)
 }
 visible.add(o.id);
 const key=sig+'-'+w+'-'+h;
 if(el._draw!==key){
 el._draw=key;el.className=cls;el.style.width=w+'px';el.style.height=h+'px';el.innerHTML=label();
 if(o.code)el.setAttribute('aria-label',pathName(o)+', '+DATI.stati[stat(o)]+', '+progress(o))
 }
 el.style.transform='translate('+Math.round(x-w/2)+'px,'+Math.round(y-h/2)+'px)'
}
function stop(){if(flight)cancelAnimationFrame(flight);flight=0}
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let legendFor='',rects=[];
function reserve(x,y,w,h,pad=1){
 const l=x-w/2,r=x+w/2,t=y-h/2,b=y+h/2;
 if(rects.some(v=>l<v.r+pad&&r>v.l-pad&&t<v.b+pad&&b>v.t-pad))return false;
 rects.push({l,r,t,b});return true
}
function chip(o,text,x,y,dx,dy,w=100,cls=''){
 const hh=o.kind==='level'?18:text.length>13?40:23,ww=Math.min(w,Math.max(46,text.length*8.15+9));
 for(const [a,b] of [[dx,dy],[dx,-dy],[ww/2+27,0],[-ww/2-27,0],[35,43],[45,-47],[-40,47],[-38,-47],[0,62],[0,-62],...[1,-1].flatMap(sign=>[33,49,68,85].flatMap(v=>[0,18,-18,36,-36,56,-56,75,-75].map(u=>[u,v*sign])))]){
 if(x+a-ww/2<1||x+a+ww/2>W-1||y+b-hh/2<0||y+b+hh/2>H)continue;
 if(!reserve(x+a,y+b,ww,hh,2))continue;
 put({id:'lab'+o.id,colore:color(o)},x+a,y+b,ww,hh,'tag '+cls,()=>safe(text),'div',text+cls);break
 }
}
function legend(list,key){
 const el=$('#legend');el.hidden=!list;
 if(!list||key===legendFor)return;
 legendFor=key;el.innerHTML=list.map(o=>'<button data-go="'+o.id+'" style="--tone:'+color(o)+'">'+svg(o.icona,20)+'<span>'+safe(o.nome)+'</span></button>').join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>zoomTo(objects.get(b.dataset.go)))
}
const wideScreen=()=>W>=740&&H>390;
const keep=()=>wideScreen()?0:(innerHeight<=620?0:innerHeight<=745?146:155);
function base(){return Math.max(.085,Math.min((W-(wideScreen()?215:12))/1950,(H-keep()-8)/1950))}
function layoutView(){
 unit=zx=zy=base()*cam.z;co=Math.cos(angle);si=Math.sin(angle);
 const k=clamp(2-cam.z,0,1);
 ox=W/2+(wideScreen()?70:0)*k-(cam.x*co-cam.y*si)*unit;
 oy=(H-keep()*k)/2-(cam.y*co+cam.x*si)*unit
}
function draw(){
 if(!W)return;
 frame=0;visible=new Set();rects=[];layoutView();
 ctx.clearRect(0,0,W,H);orbitInk();
 const z=cam.z,overview=z<=1.25;
 const current=selected?.kind==='discipline'?selected.a:selected?.kind==='area'?selected:null;
 const display=overview?areas:null;
 legend(display,'overview'+B);
 const labels=[],routeLabels=[];
 const avatarSize=clamp(unit*258,46,87);
 if(onScreen(ox,oy,70,70)){
 reserve(ox,oy,avatarSize,avatarSize);
 put(hero,ox,oy,avatarSize,avatarSize,'hero',()=>'<svg viewBox="0 0 32 33" width="'+(avatarSize-5)+'" height="'+(avatarSize-5)+'"><use href="#iale" x="5" y="1" width="20" height="30"/><use href="#isword" x="19" y="12" width="13" height="13"/></svg>')
 }
 for(const a of areas){
 const {x,y}=project(a);
 if(!onScreen(x,y,100,100))continue;
 const u=Math.round(clamp(unit*(B?220:190),B?31:29,53)),iw=Math.round(u*.61);
 reserve(x,y,u,u);
 put(a,x,y,u,u,'oct',()=>'<span class="med">'+svg(a.icona,iw)+'</span>');
 if(z>1.3)labels.push([a,a.nome,x,y,0,u/2+19,115,'rt'])
 }
 for(const l of links){
 if(!revealed(l))continue;
 const {x,y}=project(l);
 if(unit<.33||!onScreen(x,y,60,60))continue;
 const w=unit>.72?44:24;
 if(reserve(x,y,w,w))put(l,x,y,w,w,'gem'+(glints.has(l.id)?' pop':''),()=>svg(l.icona,w*.68));
 if(unit>.68)labels.push([l,l.nome,x,y,0,43,122,''])
 }
 const sc=unit*(B?.48:1);
 const close=sc>1.65;
 if(unit>=.36){
 const toDraw=skills.filter(d=>{const p=project(d);return onScreen(p.x,p.y,unit*270*d.s+100,unit*270*d.s+100)});
 for(const d of toDraw){
 const {x,y}=project(d);
 const w=Math.round(clamp(unit*(B?44:55),22,46));
 if(reserve(x,y,w,w)&&onScreen(x,y,40,40)){
 put(d,x,y,w,w,'diamond',()=>'<span class="med">'+svg(d.icona,Math.floor(w*.49))+'</span>');
 if(unit>.52||selected===d.a)labels.push([d,d.nome,x,y,0,-w/2-14,d.nome==='Sport di squadra'?72:128,''])
 }
 }
 if(close)for(const d of toDraw.sort((a,b)=>Math.hypot(a.x-cam.x,a.y-cam.y)-Math.hypot(b.x-cam.x,b.y-cam.y))){
 const focused=selected?.kind==='discipline'&&Math.hypot(cam.x-selected.x,cam.y-selected.y)<165*selected.s;
 if(focused&&d!==selected)continue;
 for(const n of d.ns){
 if(!revealed(n))continue;
 const {x,y}=project(n);
 if(!onScreen(x,y,75,60))continue;
 const done=win(n),state=done?'won':running(n)?'running':n.code==='+'?'ready':'closed';
 const ico=n.end?'ichest':done?'icup':running(n)?'ifire':n.code==='+'?'iflag':'ilock';
 const cw=n.k<2?104:Math.min(80,Math.floor(sc*32));
 const big=reserve(x,y,cw,50);
 if(!big&&!reserve(x,y,44,44,0))continue;
 const cls='cell '+state+(glints.has(n.id)?' pop':'');
 put(n,x,y,big?cw:44,big?50:44,cls,()=> (big?'<b style="font-weight:400">'+(n.end?'Baule':n.nome)+'</b>':'')+'<span class="pair">'+svg(ico,big?17:15)+ (big?'<small>'+(n.end?'Presto':progress(n))+'</small>':'')+'</span>','button',cls+n.code+n.fatti);
 if(n.k===2){
 const q=project(polar(d.origin,n.r-22*d.s,n.dir));
 routeLabels.push([n,d.rami[n.branch],q.x,q.y,0,0,Math.min(80,sc*30),'rt'])
 }
 }
 }
 }
 labels.sort((a,b)=>Number(b[0].a===current)-Number(a[0].a===current));
 for(const row of [...routeLabels,...labels])chip(...row);
 for(const [id,el] of painted)if(!visible.has(id)){el.remove();painted.delete(id)}
 flowRoutes();
 const nearest=(list)=>list.reduce((best,d)=>Math.hypot(d.x-cam.x,d.y-cam.y)<Math.hypot(best.x-cam.x,best.y-cam.y)?d:best);
 const d=selected?.kind==='discipline'?selected:nearest(skills),a=current||nearest(areas);
 const title=overview?'Percorsi':close?d.nome:a.nome;
 const sub=overview?areas.length+' ambiti · '+skills.length+' discipline':close?d.a.nome+' · '+'Fatti '+d.ns.filter(win).length+' · Aperti '+d.ns.filter(n=>n.code!=='-'&&!win(n)).length:a.ds.length+' discipline · '+a.ds.flatMap(v=>v.ns).filter(win).length+' nodi completati';
 for(const [sel,value] of [['#title',title],['#sub',sub],['.scale',z.toLocaleString('it-IT',{maximumFractionDigits:1})+'×'],['#info',overview?(B?'Costellazioni':'Orbite')+' · Seleziona un ambito':close?'Tocca un nodo per i dettagli':'Tocca un rombo per esplorare']]){
 const el=$(sel);if(el.textContent!==value)el.textContent=value
 }
 $('#minus').disabled=z<=1;$('#plus').disabled=z>=48
}
function guard(){cam.z=clamp(cam.z,1,48);const max=Math.min(970,(cam.z-1)*950);cam.x=clamp(cam.x,-max,max);cam.y=clamp(cam.y,-max,max)}
function fly(x,y,z,theta=angle){
 stop();const c={...cam},start=performance.now(),duration=motion()?545:0,init=angle,turn=Math.atan2(Math.sin(theta-init),Math.cos(theta-init));
 function step(now){
 const t=duration?clamp((now-start)/duration,0,1):1,e=t*t*(3-2*t);
 angle=init+turn*e;
 cam={x:c.x+(x-c.x)*e,y:c.y+(y-c.y)*e,z:c.z*(z/c.z)**e};guard();draw();
 flight=t<1?requestAnimationFrame(step):0
 }
 step(start)
}
function home(){selected=null;fly(0,0,1,0)}
function zoomTo(o){
 if(o.kind==='hero'){home();return}
 selected=o;
 if(o.kind==='area'){
 const center=B?o:polar(hero,610,o.dir);
 const points=o.ds.map(d=>projectFor(d,center,-o.dir));
 const h=Math.max(B?100:175,...points.map(p=>Math.abs(p.y)));
 const w=Math.max(70,...points.map(p=>Math.abs(p.x)));
 const size=B?Math.min((W-104)/(2*w),(H-122)/(2*h),1.65):Math.min((W-115)/(2*h),(H-85)/(2*w),1.9);
 const mid=B?-o.dir:Math.PI/2-o.dir;
 fly(center.x,center.y,Math.max(1.7,size/base()),mid)
 }else if(o.kind==='discipline'){
 const span=Math.max(38,...o.ns.filter(revealed).map(n=>(n.r-o.r)/o.s));
 const p=polar(o.origin,o.r+span*.495*o.s,o.dir);
 const width=B?50:43;
 const f=Math.min((H-92)/span,(W-96)/(width*2),3.05);
 fly(p.x,p.y,Math.max(1.7,f)/(o.s*base()),Math.PI-o.dir)
 }else if(o.kind==='cross')fly(o.x,o.y,1.3/base());
}
function projectFor(p,c,t){return{x:(p.x-c.x)*Math.cos(t)-(p.y-c.y)*Math.sin(t),y:(p.y-c.y)*Math.cos(t)+(p.x-c.x)*Math.sin(t)}}
function at(px,py,z,x0=px,y0=py){
 if(x0!==px||y0!==py)selected=null;
 const from=clamp(2-cam.z,0,1),to=clamp(2-z,0,1);
 const ax=wideScreen()?70:0,ay=-keep()/2;
 const dx=(x0-W/2-ax*from)/(base()*cam.z)-(px-W/2-ax*to)/(base()*z);
 const dy=(y0-H/2-ay*from)/(base()*cam.z)-(py-H/2-ay*to)/(base()*z);
 cam.x+=dx*co+dy*si;cam.y+=dy*co-dx*si;cam.z=z;guard();
 if(z===1){angle=0;selected=null}
 schedule()
}
function adjust(sign){
 if(cam.z===1&&sign>0){zoomTo(areas[0]);return}
 if(sign>0&&selected?.kind==='area'){zoomTo(selected.ds[0]);return}
 const z=clamp(cam.z*(sign>0?1.52:1/1.52),1,48);
 if(z<1.38)home();else fly(cam.x,cam.y,z)
}
const pts=new Map();let tap=null,pendingTap=null;
function point(e){let r=map.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function gest(){
 const [a,b]=[...pts.values()];return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1}
}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;pendingTap=null;stop();const p=point(e);pts.set(e.pointerId,p);map.setPointerCapture(e.pointerId);
 tap=pts.size===1?{...p,target:e.target.closest('[data-ref]')?.dataset.ref}:null;
 map.classList.add('drag')
});
map.addEventListener('pointermove',e=>{
 if(!pts.has(e.pointerId))return;
 const last=tap?{...tap,d:1}:gest(),p=point(e);pts.set(e.pointerId,p);const g=gest();
 if(tap&&Math.hypot(p.x-tap.x,p.y-tap.y)<6)return;
 tap=null;at(g.x,g.y,clamp(cam.z*g.d/last.d,1,48),last.x,last.y)
});
function finish(e){
 if(!pts.has(e.pointerId))return;
 let id=tap?.target;
 if(tap&&!id){
 let dist=25;
 for(const o of (cam.z<=1.3?areas:[...skills,...links.filter(revealed),...areas])){
 const p=project(o),r=Math.hypot(p.x-tap.x,p.y-tap.y);
 if(r<dist){dist=r;id=o.id}
 }
 }
 tap=null;pts.delete(e.pointerId);
 if(!pts.size)map.classList.remove('drag');
 if(id&&e.type==='pointerup')pendingTap=id
}
for(const n of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(n,finish);
map.addEventListener('click',e=>{const id=pendingTap||(e.detail===0?e.target.closest('[data-ref]')?.dataset.ref:null);pendingTap=null;if(id)select(objects.get(id))});
map.addEventListener('wheel',e=>{
 e.preventDefault();stop();const p=point(e);at(p.x,p.y,clamp(cam.z*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*.0026,-.52,.52)),1,48))
},{passive:false});
map.addEventListener('dblclick',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 if(!aperta||modal.open||document.querySelector('dialog[open]'))return;
 if(e.key==='Home')home();
 if(e.key==='+'||e.key==='=')adjust(1);if(e.key==='-')adjust(-1);
 const delta={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
 if(delta){e.preventDefault();stop();cam.x+=(delta[0]*co+delta[1]*si)*110/zx;cam.y+=(delta[1]*co-delta[0]*si)*110/zy;guard();schedule()}
});
function panel(title,content){
 modal.classList.remove("book");
 if(!modal.open)modal.showModal();
 modal.innerHTML='<div class="row"><h2 id="modalName">'+safe(title)+'</h2><button id="close" aria-label="Chiudi">×</button></div>'+content;
 $('#close').onclick=()=>modal.close();modal.scrollTop=0
}
function action(text,fn,primary=false){
 const el=document.createElement('button');el.className='wide'+(primary?' primary':'');el.textContent=text;el.onclick=fn;modal.append(el)
}
function notice(text){clearTimeout(toastTimer);$('#note').hidden=false;$('#note').textContent=text;toastTimer=setTimeout(()=>$('#note').hidden=true,2400)}
function select(o){
 if(!o||!revealed(o))return;
 if(o.kind==='discipline'&&!o.rami){vai(o.pagina);return}
 if(['area','discipline','hero'].includes(o.kind)){zoomTo(o);return}
 if(o.kind==='cross'){
 panel(o.nome,'<p class="pair">'+svg(o.icona,30)+safe(o.unisce.join(' + '))+'</p><p class="testo">Hai scoperto un incrocio: si apre con il livello Base in entrambe le discipline. La sfida e il premio arriveranno presto.</p>');
 o.src.forEach(d=>action('Vai a '+d.nome,()=>{modal.close();zoomTo(d)}));return
 }
 const testa='<p class="pair">'+svg(o.d.icona,30)+safe([o.d.a.nome,o.d.nome,o.d.rami[o.branch]].filter(Boolean).join(' · '))+'</p>';
 if(o.end){panel(o.nome,testa+'<p class="testo">Sei arrivato in fondo al ramo. Il premio del baule arriverà presto.</p>');return}
 panel(o.nome,testa+'<p class="testo">'+safe(o.testo)+'</p><div class="line">Stato<b>'+DATI.stati[stat(o)]+'</b></div><div class="line">Settimane completate<b>'+(o.passi?progress(o):o.fatti)+'</b></div><div class="line">Premio<b>+'+o.xp+' XP a settimana</b></div>');
 if(o.code==='-')modal.insertAdjacentHTML('beforeend','<p class="fine">Prima completa '+safe(o.prev.nome)+'.</p>');
 else action('Vai alla sfida',()=>vai(o.pagina),true);
 action('Traguardi di '+o.d.nome,()=>vai(o.d.pagina))
}
function vai(pagina){if(modal.open)modal.close();location.hash=pagina}
let glints=new Set();
function directory(){
 panel('Indice dei percorsi','<input type="search" placeholder="Cerca ambiti, discipline o incroci" aria-label="Cerca nei percorsi"><div id="results"></div><p class="guide">Tocca un ambito per aprirlo e toccalo di nuovo per trovarlo sulla mappa.</p>');
 action('Elenco e trofei',()=>vai('percorsi/elenco'));
 modal.classList.add('book');
 const field=$('#panel input'),list=$('#results');
 const normalize=t=>t.toLocaleLowerCase('it').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const arrow=path=>'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="'+path+'" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
 const down=arrow('M3 6l5 5 5-5'),right=arrow('M6 3l5 5-5 5');
 const expanded=new Set();
 function render(reset=false){
 const q=normalize(field.value),scroll=reset?0:list.scrollTop;
 let html='';
 for(const a of areas){
 const cross=links.filter(l=>revealed(l)&&l.src.some(d=>d.a===a));
 const all=[...a.ds,...cross],matches=normalize(a.nome).includes(q);
 const children=matches?all:all.filter(d=>normalize(d.nome).includes(q));
 if(!children.length)continue;
 if(reset&&q)expanded.add(a.id);
 const open=expanded.has(a.id);
 html+='<section class="chapter '+(open?'open':'')+'" style="--tone:'+a.colore+'"><div><button class="main" data-item="'+a.id+'" aria-expanded="'+open+'">'+svg(a.icona,26)+'<span>'+safe(a.nome)+'</span>'+(open?'<small>Vai alla mappa</small>':'<small>'+children.length+'</small>')+'</button><button class="exp" data-toggle="'+a.id+'" aria-expanded="'+open+'" aria-label="'+(open?'Chiudi ':'Espandi ')+safe(a.nome)+'">'+down+'</button></div>';
 if(open)for(const d of children){
 const special=d.kind==='cross';
 html+='<button class="child" data-item="'+d.id+'">'+svg(d.icona,21)+'<span>'+safe(d.nome)+'</span>'+(special?'<small>Incrocio</small>':'')+right+'</button>'
 }
 html+='</section>'
 }
 list.innerHTML=html||'<p class="center">Nessun percorso trovato</p>';
 list.scrollTop=scroll
 }
 list.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.dataset.toggle||b.dataset.item,o=objects.get(id);
 if(b.dataset.toggle||(o.kind==='area'&&!expanded.has(id))){
 const before=b.getBoundingClientRect().top;
 if(expanded.has(id))expanded.delete(id);else expanded.add(id);
 render();
 const row=list.querySelector('[data-item="'+id+'"]'),group=row.closest('section');
 list.scrollTop+=row.getBoundingClientRect().top-before;
 if(expanded.has(id)){
 const r=group.getBoundingClientRect(),box=list.getBoundingClientRect();
 list.scrollTop+=Math.max(0,Math.min(r.top-box.top,r.bottom-box.bottom+6))
 }
 if(e.detail===0)(b.dataset.toggle?group.querySelector('.exp'):row).focus({preventScroll:true});
 return
 }
 modal.close();zoomTo(o)
 };
 field.oninput=()=>{expanded.clear();render(true)};
 render(true)
}
function help(){
 panel('Come esplorare','<p>In basso, il cerchio seleziona Orbite e i tre punti Costellazioni. Il libro apre l’indice e il mirino riporta alla mappa intera. La luce segue i progressi fino all’ultimo nodo raggiunto. Trascina per spostarti. Pizzica con due dita o usa la rotella per lo zoom. Tocca un ambito, poi una disciplina.</p>'+
 [['iflag','Disponibile · bordo colorato'],['ifire','In corso · settimane completate'],['icup','Completato · scheda piena'],['ichest','Baule · alla fine di ogni ramo'],['incrocio','Incrocio · linea tratteggiata']].map(([id,t])=>'<div class="line">'+svg(id)+t+'</div>').join('')+'<p class="fine">Completando un nodo scopri i passaggi successivi. Ogni incrocio richiede il livello Base in entrambe le discipline.</p>');
 action('Esplora Corsa',()=>{modal.close();zoomTo(skills.find(d=>d.nome==='Corsa'))},true)
}
$('#brand').innerHTML=svg('imap',34);$('#index').innerHTML=svg('ibook',23);$('#fit').innerHTML=svg('inquadra',19);
$('#fit').onclick=home;$('#index').onclick=directory;$('#help').onclick=help;
$('#minus').onclick=()=>adjust(-1);$('#plus').onclick=()=>adjust(1);
$('#theme').onclick=()=>document.querySelector('#theme').click();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
function variant(b){
 if(B===b)return;
 B=b;stop();layout();
 $('#optA').ariaPressed=String(!B);$('#optB').ariaPressed=String(B);
 try{localStorage.setItem('realLife.mappa.stile',b?'costellazioni':'orbite')}catch{}
 if(selected&&cam.z>1.3)zoomTo(selected);else home()
}
$('#optA').onclick=()=>variant(false);$('#optB').onclick=()=>variant(true);
new MutationObserver(()=>{if(aperta)themeSet(document.body.classList.contains('dark'))}).observe(document.body,{attributes:true,attributeFilter:['class']});
new ResizeObserver(()=>{if(aperta)size()}).observe(map);
try{if(localStorage.getItem('realLife.mappa.stile')==='costellazioni'){B=true;$('#optA').ariaPressed='false';$('#optB').ariaPressed='true'}}catch{} // stile scelto l'ultima volta
const chiave=n=>n.d.c+':'+n.d.j+':'+n.d.ns.indexOf(n);
function apri(c,j){
 const prima=new Map(nodes.map(n=>[chiave(n),n.code])),forma=skills.map(d=>d.c+':'+d.j).join();
 DATI=datiMappa();build();layout();
 hero.nome=DATI.nome;$('#iale').innerHTML=one('#iale').innerHTML; // aspetto scelto nell'Armadio
 painted.forEach(el=>el.remove());painted.clear();legendFor='';
 const uguale=forma===skills.map(d=>d.c+':'+d.j).join();
 selected=uguale&&selected?objects.get(selected.id)||null:null;
 aperta=true;host.hidden=false;themeSet(document.body.classList.contains('dark'));size();
 const d=skills.find(d=>d.c===c&&d.j===j);
 if(d&&d.rami)zoomTo(d);else if(!uguale)home();
 // i nodi cambiati dall'ultima volta che la mappa era aperta lampeggiano
 if(prima.size&&uguale){
  const nuovi=nodes.filter(n=>n.code!==prima.get(chiave(n))&&n.code!=='-');
  if(nuovi.length)setTimeout(()=>{
   const gruppo=glints=new Set(nuovi.map(n=>n.id));painted.forEach(el=>el._draw='');draw();
   setTimeout(()=>{if(glints===gruppo){glints=new Set();schedule()}},600)
  },d?565:0)
 }
}
function chiudi(){aperta=false;host.hidden=true;stop();if(modal.open)modal.close()}
return {apri,chiudi}
})();
