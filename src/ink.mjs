import * as T from 'three'
import {mesh,mat,PI,TAU} from './shape.mjs'
import {jpSeries,jpNames} from './locale.mjs'
import {english,code,samples} from './catalog.mjs'
export const paper='#fff1cc',black='#102735',red='#f34620',sun='#ffbc0f',sea='#46c6c0'
export const pop=[sun,'#ff8198','#73d3c5','#a5cbff','#cdadf8','#ffae68','#ff9eaa','#b1d973']
let seed=982
export function rnd(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
export function tex(w,h,fn){
 const a=document.createElement('canvas');a.width=w;a.height=h;let c=a.getContext('2d',{willReadFrequently:true});fn(c,w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export const solid=(c,col,x,y,w,h,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
export function type(c,str,x,y,size,color=black,max,align='center',face='Impact, "Arial Black", sans-serif',weight=900){
 c.fillStyle=color;c.textBaseline='middle';c.font=weight+' '+size+'px '+face;c.textAlign=align;c.fillText(str,x,y,max||5000)
}
export const han='"PingFang SC","Microsoft YaHei",sans-serif'
export const mono='"Courier New",monospace'
export function txt(c,s,x,y,z,col,max,align='center'){type(c,s,x,y,z,col,max,align,han)}
const japanese='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif'
export function jp(c,s,x,y,z,col,max,align='center'){
 type(c,s,x,y,z,col,max,align,japanese,900)
}
export function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
export function stripe(c,col,x,y,w,h,n){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=col
 for(let j=-2;j<=n+2;j++){let a=x+w*j/n;c.beginPath();c.moveTo(a,y);c.lineTo(a+w/n*.54,y);c.lineTo(a+w/n*.54-h*.61,y+h);c.lineTo(a-h*.61,y+h);c.fill()}c.restore()
}
export function face(c,x,y,r,col=sun,line=black,k=0){
 c.save();c.translate(x,y);c.scale(r/100,r/100)
 if(k){for(let j=0;j<10;j++){c.rotate(TAU/10);circle(c,0,-82,31,col)}}
 circle(c,0,0,94,col);circle(c,0,0,k?74:89,line);circle(c,0,0,k?67:82,col)
 for(let s of [-1,1])solid(c,line,s*23-6,-37,13,39,7)
 c.strokeStyle=line;c.lineCap='round';c.lineWidth=7;c.beginPath();c.arc(0,1,43,.27,PI-.28);c.stroke();c.restore()
}
export function wear(c,w,h,power=1){
 const im=c.getImageData(0,0,w,h),d=im.data
 for(let i=0;i<d.length;i+=4){
  const s=(rnd()-.5)*23*power;d[i]+=s;d[i+1]+=s;d[i+2]+=s
 }c.putImageData(im,0,0)
 for(let i=0;i<w*h*.001*power;i++){
 c.fillStyle=rnd()<.48?'#17101339':'#fff8de55';c.fillRect(rnd()*w,rnd()*h,1+rnd()**5*9,1+rnd())
 }
}
export function flat(g,m,x,y,z,w,h,a=0){
 let o=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);o.castShadow=false;o.rotation.z=a;return o
}
export const light=(color,opt={})=>new T.MeshBasicMaterial({color,...opt})
export function print(g,t,x,y,z,w,h,a=0,lit=false,clear=false){
 const o={map:t,transparent:clear,depthWrite:!clear}
 return flat(g,lit?light(0xffffff,o):mat(0xffffff,.49,0,o),x,y,z,w,h,a)
}
export const board=(w,h,col,fn,p=.63)=>tex(w,h,(c,w,h)=>{if(col)solid(c,col,0,0,w,h);fn(c,w,h);if(p)wear(c,w,h,p)})
export function logo(c,x,y,s){
 c.save();c.translate(x,y);c.transform(s,0,-.115*s,s,0,0)
 type(c,'MOOD',-385,0,295,black,570);type(c,'VEND',398,0,295,red,545)
 face(c,0,0,103,red,paper,1);c.restore()
}
export function marquee(){
 return board(2048,320,paper,(c,w,h)=>{
 logo(c,813,157,1.115)
 solid(c,black,1614,44,6,232)
 jp(c,'きぶんの',1824,96,80,black,341)
 jp(c,'自動販売機',1824,185,79,black,346)
 type(c,'8 SERIES    •    24 TOYS',1822,261,24,red,327,'center',mono)
 const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#40221351');gr.addColorStop(.18,'#fff6dc00');gr.addColorStop(.8,'#fff6dc00');gr.addColorStop(1,'#40221351');solid(c,gr,0,0,w,h)
 })
}
export function shelf(row){
 return board(1024,96,paper,(c,w,h)=>{
 for(let j=0;j<samples[row].length;j++){
 let x=j*512,i=samples[row][j]
 solid(c,pop[row],x+10,8,140,80,9);type(c,code(i),x+80,50,62,black,122)
 jp(c,jpNames[i],x+165,49,58,black,330,'left')
 if(j)solid(c,'#a2927d',x,0,3,h)
 }
 })
}
const decals=[]
export function decal(i){
 if(decals[i])return decals[i]
 const a=board(384,384,null,(c,w,h)=>{
 c.save();c.translate(192,192)
 if(i===0){circle(c,0,0,189,paper);face(c,0,0,194,sun,black)}
 if(i===1){solid(c,paper,-188,-128,376,256,9);solid(c,red,-179,-119,358,238);type(c,'NO',0,-51,128,paper);type(c,'SIGNAL',0,60,125,paper,325)}
 if(i===2){solid(c,paper,-146,-188,292,376);type(c,'OFF',0,-92,158,black,264);type(c,'DUTY',0,46,146,black,264);stripe(c,black,-126,125,252,41,9)}
 if(i===3){circle(c,0,0,191,paper);circle(c,0,0,179,'#2934af');type(c,'24',0,-28,216,paper,257);type(c,'HOURS',0,97,58,paper,275,'center',mono)}
 if(i===4){solid(c,sun,-184,-148,368,296,12);jp(c,'読込中',0,-56,92,black,310);type(c,'LOADING...',0,41,74,black,310);stripe(c,black,-152,90,304,29,14)}
 if(i===5){for(let j=0;j<10;j++){c.rotate(TAU/10);circle(c,0,-131,57,paper)}face(c,0,0,153,'#ff7591',black,1)}
 if(i===6){solid(c,paper,-180,-98,360,196,75);solid(c,black,-172,-90,344,180,68);type(c,'zzz',0,-21,193,sea,274)}
 if(i===7){solid(c,'#ff533b',-159,-182,318,364);type(c,'!',0,-42,269,black);type(c,'CAUTION',0,113,60,black,282);solid(c,black,-119,-145,12,205);solid(c,black,107,-145,12,205)}
 if(i===8){solid(c,paper,-182,-115,364,230);type(c,'LATE',0,-29,156,black,331);type(c,'AGAIN • AGAIN',0,72,35,red,334,'center',mono)}
 if(i===9){circle(c,0,0,187,paper);circle(c,0,0,170,black);type(c,'✳',0,7,285,sea,298,'center',han)}
 c.restore()
 },1.36);decals[i]=a;return a
}
export function sticker(g,i,x,y,z,s,a){return print(g,decal(i),x,y,z,s,s,a,false,true)}
export function pack(row,side){
 return board(768,768,pop[row],(c,w,h)=>{
 if(side){
 solid(c,paper,46,48,676,679,13);logo(c,380,144,.45)
 jp(c,jpSeries[row],385,297,78,black,611)
 for(let i=0;i<3;i++){circle(c,180+204*i,461,84,pop[row]);type(c,'?',180+204*i,467,125,black)}
 for(let i=0;i<77;i++)solid(c,black,123+i*6.8,594,1+5*rnd(),81)
 }else{
 solid(c,black,0,0,w,110);logo(c,384,172,.484)
 type(c,'SERIES   /   0'+(row+1),36,55,41,paper,410,'left',mono)
 type(c,'1 OF 3',719,55,48,paper,210,'right')
 face(c,381,418,145,black,pop[row],1)
 jp(c,jpSeries[row],384,646,85,black,688)
 type(c,english[row],384,724,36,black,653,'center',mono)
 }
 })
}
export function shadowTexture(){
 return tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#150e12ee');g.addColorStop(.38,'#150e1297');g.addColorStop(.72,'#140e132f');g.addColorStop(1,'#0b091600');solid(c,g,0,0,128,128)})
}
const shade=shadowTexture()
export function shadow(g,x,y,z,w,d,opacity=.74){
 let a=flat(g,light(0xffffff,{map:shade,transparent:true,opacity,depthWrite:false}),x,y,z,w,d);a.rotation.x=-PI/2;return a
}
