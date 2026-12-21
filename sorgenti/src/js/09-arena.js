const names=['Guardiano delle rocce','Spettro glaciale','Barone della palude','Cervo delle ceneri'];
const palettes=[['#201929','#a96b5e','#f9c883','#392c41','#261e36'],['#11132c','#285798','#74e7ff','#16304f','#101e38'],['#11222c','#256652','#cbef78','#1b463f','#102a2c'],['#29172f','#aa4b48','#ffb467','#522941','#291932']];
const textures=artSources.map(()=>document.createElement('canvas'));
let chosen=1;
function drawSprite(canvas,i){
 const tex=textures[i];canvas.width=tex.width;canvas.height=tex.height;canvas.getContext('2d').drawImage(tex,0,0)
}
artSources.forEach((url,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',names[i]);b.innerHTML='<canvas data-beast="'+i+'"></canvas>';one('#gallery').append(b);b.onclick=()=>selectBeast(i);
 const img=new Image();
 img.onload=()=>{
 const [ox,oy,w,h]=[[0,24,301,318],[9,39,455,437],[17,18,554,466],[18,4,621,624]][i];
 const tex=textures[i];tex.width=w;tex.height=h;
 const ctx=tex.getContext('2d');ctx.drawImage(img,ox,oy,w,h,0,0,w,h);
 const bit=ctx.getImageData(0,0,w,h),d=bit.data;
 for(let j=0;j<d.length;j+=4){
 const x=j/4%w+ox,y=Math.floor(j/4/w)+oy,r=d[j],g=d[j+1],b=d[j+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
 const clear=[hi-lo<12&&lo>49&&hi<118,Math.abs(r-132)<14&&Math.abs(g-127)<13&&Math.abs(b-134)<15||x>445&&y>446,g>r+35&&b>r+31&&g>80||x<96&&y>421||x>510&&y>434,lo>232||x<236&&y>575||x>569&&y>479][i];
 if(clear)d[j+3]=0
 }
 ctx.putImageData(bit,0,0);
 all('canvas[data-beast="'+i+'"]').forEach(c=>drawSprite(c,i));if(chosen===i)drawSprite(one('#boss'),i)
 };img.src=url
});
const field=one('#landscape'),pen=field.getContext('2d');
function scene(i){
 const [night,sky,lit,rock,shade]=palettes[i];
 let seed=442;const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
 function box(x,y,w,h,c){pen.fillStyle=c;pen.fillRect(x,y,w,h)}
 const bg=pen.createLinearGradient(0,0,0,146);bg.addColorStop(0,night);bg.addColorStop(.8,sky);bg.addColorStop(1,lit);box(0,0,180,200,bg);
 for(let j=0;j<80;j++)box(rand(180),rand(110),1,1,lit+'aa');
 for(let y=-33;y<=33;y++){const r=Math.floor(Math.sqrt(1089-y*y));box(90-r,81+y,2*r,1,lit+'88')}
 for(let j=0;j<23;j++){const x=rand(180),y=rand(60)+54;box(x,y,rand(32)+3,2,sky+'a0')}
 for(let layer=0;layer<2;layer++)for(let x=0;x<180;x+=5){
 const y=95+layer*14+Math.round(Math.sin(x*.09)*7)+rand(10),c=layer?shade:rock;
 box(x,y,5,148-y,c);for(let z=0;z<6;z++)box(x-z,y-15+z*3,2*z+1,3,c)
 }
 for(const flip of [false,true]){
 pen.save();if(flip){pen.translate(180,0);pen.scale(-1,1)}
 for(let j=0;j<3;j++){
 const x=j*13,y=35+j*26+rand(8);box(x,y,12,148-y,shade);box(x+9,y,3,144-y,rock);box(x-2,y,16,5,rock);box(x-2,y,16,1,lit+'99');
 for(let k=y+8;k<142;k+=9){box(x,k,12,1,night);box(x+rand(8),k+2,2,3,rock)}
 }
 box(12,115,13,4,night);box(16,119,5,26,shade);box(15,107,7,8,lit);box(18,103,3,9,lit);box(17,111,3,4,'#fff8c4');pen.restore()
 }
 box(0,136,180,64,night);
 for(let y=136;y<201;y+=7)for(let x=-(y%2)*10;x<180;x+=20){
 box(x,y,19,6,rand(3)?shade:rock);box(x,y,18,1,sky+'99');box(x+rand(9),y+3,4,1,night+'88')
 }
 for(let j=0;j<44;j++)box(rand(180),rand(83)+52,1,2,lit);
}
one('#team').innerHTML=['luca','ale','marco'].map((v,i)=>'<div class="fighter"><svg viewBox="0 0 34 31" aria-hidden="true"><use href="#i'+v+'" x="4" width="20" height="30"/><use href="#i'+(i===2?'shield':'sword')+'" x="19" y="12" width="14" height="14"/></svg><span>'+['Luca','Ale','Nico'][i]+'</span></div>').join('');
function selectBeast(i){
 chosen=i;one('#mode').textContent=i===1?'Dicembre · Boss del mese':'Anteprima boss';
 one('#enemy').textContent=names[i];one('#remain').textContent=i===1?'28 km al traguardo':'Bestiario';
 one('.bossTitle .track').hidden=i!==1;one('#battle .quest').hidden=i!==1;one('.previewInfo').hidden=i===1;
 one('#boss').style.setProperty('--glow',palettes[i][2]+'85');drawSprite(one('#boss'),i);scene(i);
 all('#gallery button').forEach((b,j)=>b.ariaPressed=String(i===j))
}
one('#resume').onclick=()=>selectBeast(1);

