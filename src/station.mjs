import * as T from 'three'
import {group,box,ball,drum,disk,ring,path,lathe,mesh,mat,PI,TAU,add} from './shape.mjs'
import {paper,black,red,sun,sea,pop,tex,flat,light,board,rnd,circle,solid,face,stripe,type,jp,mono,han,print,wear,sticker,shadow,shadowTexture} from './ink.mjs'
function tiles(floor){
 let map=tex(1536,1536,(c,w,h)=>{
 solid(c,floor?'#2c3b43':'#22494b',0,0,w,h)
 const a=floor?256:128,b=floor?128:128
 for(let y=0;y<h;y+=b) for(let x=-a;x<w;x+=a){
 let k=x+(floor&&(y/b)%2?a/2:0),f=rnd()
 solid(c,floor?'#888e90':'#7abaaa',k+1,y+1,a-3,b-2,4)
 solid(c,floor?'hsl(208,8%,'+(34+f*8)+'%)':'hsl('+(177+f*9)+',33%,'+(30+f*7)+'%)',k+3,y+4,a-5,b-6,3)
 const gr=c.createLinearGradient(0,y,0,y+b);gr.addColorStop(0,'#fffade1a');gr.addColorStop(.12,'#f4efde03');gr.addColorStop(.9,'#00000000');gr.addColorStop(1,'#09161e38');solid(c,gr,k+2,y+2,a-3,b-3)
 for(let l=0;l<24;l++)solid(c,'#f8eee30d',k+rnd()*a,y+rnd()*b,1+rnd()*2,rnd()*3)
 }
 for(let j=0;j<300;j++){
 let x=rnd()*w,y=rnd()*h;solid(c,'#13232517',x,y,1+rnd()*5,rnd()*82)
 }
 wear(c,w,h,floor?2.6:1.55)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;return map
}
function poster(k){
 let t=board(768,1080,k===0?sun:k===1?'#2453b2':'#ece4c9',(c,w,h)=>{
 if(k===0){
 type(c,'OFF',28,167,320,black,377,'left');type(c,'DUTY',734,167,320,black,342,'right')
 stripe(c,black,33,318,702,19,27)
 let limb=(a,b,x,y,u,v)=>{c.beginPath();c.strokeStyle=black;c.lineWidth=39;c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v);c.stroke()}
 limb(308,674,223,802,292,904);limb(469,676,570,716,581,824);limb(286,553,234,700,123,654);limb(489,566,566,675,648,495)
 for(let a of [[118,643,49,49],[647,480,49,49],[238,898,91,41],[636,822,91,41]]){
 c.fillStyle=paper;c.lineWidth=11;c.beginPath();c.ellipse(...a,-.16,0,TAU);c.fill();c.stroke()
 }
 c.save();c.translate(379,567);c.rotate(-.18);face(c,0,0,189,red,black,1);c.restore()
 jp(c,'おつかれさま！',212,1009,52,black,347);type(c,'TAKE IT EASY',563,1015,43,black,318,'center',mono)
 }else if(k===1){
 jp(c,'ゆっくり',380,189,182,paper,694)
 jp(c,'でいいよ',384,401,176,paper,699)
 c.save();c.translate(388,747);c.rotate(-.18);for(let i=0;i<3;i++)solid(c,paper,-261+(i*68),-80+i*94,301,38,21)
 face(c,64,0,219,paper,'#204199')
 c.restore()
 type(c,'SLOW CLUB  •  CITY WALK',384,1015,47,paper,685,'center',mono)
 }else{
 type(c,'REST',384,207,351,black,713);type(c,'AREA',384,516,345,black,713);circle(c,382,857,151,red);type(c,'↗',382,850,244,paper,232,'center',han)
 }
 for(let i=0;i<34;i++)solid(c,'#99868127',rnd()*w,0,rnd()**2*6,h)
 for(let j=0;j<4;j++)for(let i=0;i<74;i++){let d=rnd()**3*14;solid(c,'#faf6de8c',j===1?w-d:j===0?0:rnd()*w,j===2?h-d:j===3?0:rnd()*h,j<2?d:rnd()*44,j<2?rnd()*48:d)}
 solid(c,'#fff2cf39',0,539,w,5);solid(c,'#3618142b',0,544,w,3)
 },2.4)
 return t
}
export function station(sc,extension=0){
 // Cover the outer edge of the approach on wide screens at the original tile density.
 const wall=tiles(false);wall.repeat.set(12,3)
 flat(sc,mat(0xffffff,.38,.02,{map:wall,bumpMap:wall,bumpScale:.011}),0,8.79,-2.264,70.32,17.58)
 const floor=tiles(true);floor.repeat.set(12,5)
 const f=flat(sc,mat(0xa5b5bc,.45,.06,{map:floor,bumpMap:floor,bumpScale:.016}),0,0,6,80,100/3);f.rotation.x=-PI/2
 const rail=mat(0x10424a,.46,.32),iron=mat(0x627575,.39,.58),dark=mat(0x193c45,.48,.56)
 box(sc,rail,0,.21,-2.21,70,.411,.17,.02)
 for(let y of [2.58,2.95])box(sc,rail,0,y,-2.24,70,.24,.059,.014)
 box(sc,0xf8aa26,0,2.755,-2.244,70,.083,.053)
 for(let x of [-6.51-extension,-6.24-extension,3.24,3.64,6.84]){
 let r=x===3.64?.135:.074
 drum(sc,dark,x,8.8,-2.062,r,r,17.6,20)
 for(let y of [.5,2.01,4.65,6.7,8.8]){
 box(sc,iron,x,y,-2.16,r*3,.121,.19,.026);drum(sc,iron,x,y,-2.062,r+.019,r+.019,.115,24)
 }
 }
 for(let y of [6.92,7.2])box(sc,dark,0,y,-2.122,70,.095,.172,.03)
 const sign=group(sc,5.32,5.33,-2.016)
 box(sign,rail,0,0,0,2.55,1,.206,.054)
 print(sign,board(900,320,'#053f38',c=>{
 type(c,'↗',730,144,247,paper,225,'center',han);jp(c,'出口',268,108,145,paper,370)
 type(c,'EXIT   /   02',275,245,67,paper,416,'center',mono)
 }),0,0,.11,2.39,.858,0,true)
 for(let a of [[-4.68,4.47,2.05,-.046,0],[-3.06,3.12,1.441,.071,1],[-5.94,2.49,.868,-.099,2],[4.49,2.91,.892,-.054,2],[7.84,3.53,1.32,-.03,1]]){
 let [x,y,s,r,id]=a
 if(x<0)x-=extension
 let p=group(sc,x,y,-2.211+.02*id);p.rotation.z=r
 flat(p,light(0x0c1625,{transparent:true,opacity:.36}),.022,-.022,-.011,s+.049,s*1.404+.045)
 print(p,poster(id),0,0,0,s,s*1.404)
 for(let j of [-1,1])flat(p,mat(0xdfc9a1,.8,0,{transparent:true,opacity:.56}),j*s*.371,s*.687,.009,.373,.125,-j*.283)
 }
 for(let i=0;i<3;i++)path(sc,dark,.019+i*.004,[[-8,8,-1.76],[-5,6.84+i*.11,-1.741],[-2,7.22,-1.72],[2,7.3,-1.734],[4.1,6.11-i*.2,-1.714],[7,7.8,-1.74]],50,8)
 for(let [i,x,y,a,s] of [[0,-3.98,2.538,-.3,.51],[3,-5.811,4.008,.142,.471],[2,-5.47,2.112,-.23,.422],[1,4.826,2.058,-.093,.57],[4,3.962,3.748,.18,.634],[8,3.91,1.8,.18,.411],[5,-3.287,1.834,-.13,.499]])sticker(sc,i,x<0?x-extension:x,y,-2.019,s,a)
 // Glancing blue shade across the glazing and pavement.
 let shade=tex(1536,768,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,508,850)
 ;[[0,.55],[.245,.58],[.251,.05],[.323,.08],[.33,.43],[.339,.46],[.345,.08],[.514,.15],[.523,.55],[.72,.36],[1,.75]].forEach(([p,a])=>grad.addColorStop(p,'rgba(5,23,46,'+a+')'))
 solid(c,grad,0,0,w,h)
 // Blur a single half-resolution mask, not 748 full-canvas drawing operations.
 const mask=document.createElement('canvas')
 mask.width=w/2;mask.height=h/2
 const mc=mask.getContext('2d')
 mc.scale(.5,.5)
 for(let j=0;j<68;j++){let x=rnd()*w,y=rnd()*h,r=rnd()*99;for(let i=0;i<11;i++)circle(mc,x+rnd()*r,y+rnd()*r,rnd()*19,'#08223429')}
 c.filter='blur(8px)'
 c.drawImage(mask,0,0,w,h)
 c.filter='none'
 const fade=c.createLinearGradient(0,0,w,0)
 fade.addColorStop(0,'transparent');fade.addColorStop(.12,'black')
 fade.addColorStop(.88,'black');fade.addColorStop(1,'transparent')
 c.globalCompositeOperation='destination-in'
 solid(c,fade,0,0,w,h)
 })
 flat(sc,light(0xffffff,{map:shade,transparent:true,depthWrite:false}),0,4.06,-1.705,18.2,9.1)
 let s=flat(sc,light(0x061e2c,{map:shadowTexture(),transparent:true,opacity:.94,depthWrite:false}),.26-extension/2,3.04,-1.64,8.3+extension,10)
 shadow(sc,.45-extension/2,.008,-.71,8.52+extension,4.81,.9);shadow(sc,-extension/2,.009,-.79,6.24+extension,3.12,.85)
 for(let j=0;j<2;j++){
 const p=group(sc,j===0?-5.22-extension:6,0,-1.28)
 box(p,rail,0,.084,0,.598,.164,.55,.021);drum(p,dark,0,.863,0,.087,.087,1.64,20)
 for(let i=0;i<2;i++)drum(p,0xffa31d,0,1.12+i*.21,0,.091,.091,.125,20)
 ball(p,iron,0,1.665,0,.09)
 let handle=drum(p,iron,0,1.66,0,.074,.074,6,24);handle.rotation.z=PI/2;handle.position.x=j?3:-3
 }
 let strip=flat(sc,mat(0xc8893b,.72),0,.005,2.32,70,.5);strip.rotation.x=-PI/2
 for(let i=-2;i<=2;i++)box(sc,0xd19b48,0,.014,2.32+i*.096,70,.026,.057,.011)
}
