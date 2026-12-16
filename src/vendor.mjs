import {carton} from './carton.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sunlight} from './finish.mjs'
import * as T from 'three'
import {group,box,drum,disk,ring,mat,PI,TAU,add,V} from './shape.mjs'
import {paper,black,red,sun,sea,pop,tex,flat,light,board,rnd,circle,solid,face,stripe,type,jp,mono,print,wear,sticker,shadowTexture,marquee,shelf} from './ink.mjs'
import {english,letters,samples} from './catalog.mjs'
export const extension=.21,offset=-extension/2
export const cx=1.463,cy=4.496,ky=3.505,bx=-.416,by=.96
const enamel=mat(0xe34a22,.312,.26),rubber=mat(0x101b24,.5,.17),deep=mat(0x083b49,.339,.34),steel=mat(0xbbc5c1,.33,.79),chrome=mat(0xe2e4df,.171,.945),trim=mat(0xf6dfb6,.29,.31),led=light(0xfff6dc)
const scratch=tex(512,512,(c,w,h)=>{
 solid(c,'#838180',0,0,w,h);wear(c,w,h,2.14)
 for(let i=0;i<500;i++){c.lineWidth=.3+rnd()*.38;c.strokeStyle='#463d3390';let a=rnd()*w,b=rnd()*h;c.beginPath();c.moveTo(a,b);c.lineTo(a+rnd()**6*130,b+rnd()*8);c.stroke()}
})
scratch.colorSpace=T.NoColorSpace
for(let m of [enamel,trim,chrome,steel,deep]){
 m.bumpMap=scratch;m.bumpScale=m===steel?.008:.004
}
for(let m of [enamel,trim,steel,chrome,deep])sunlight(m,m===chrome||m===steel)
function screw(g,x,y,z,s=.024){
 disk(g,rubber,x,y,z,s*1.21,.008,12)
 disk(g,steel,x,y,z+.009,s,.017,14)
 box(g,rubber,x,y,z+.018,s*1.438,s*.243,.003).rotation.z=rnd()*PI
}
function border(g,x,y,z,w,h,d,c,r=.08){
 box(g,c,x-w/2,y,z,r,h+r,d,r*.41);box(g,c,x+w/2,y,z,r,h+r,d,r*.41)
 for(let s of [-1,1])box(g,c,x,y+s*h/2,z,w+.02,r,d,r*.39)
}
function glass(){
 return tex(1024,1280,(c,w,h)=>{
 const t=c.createLinearGradient(0,0,1032,568)
 ;[[0,.18],[.063,.03],[.17,.21],[.174,.035],[.403,.05],[.405,.145],[.447,.12],[.449,.017],[.73,.012],[.732,.071],[.84,.1],[.86,.017],[1,.16]].forEach(([x,a])=>t.addColorStop(x,'rgba(203,244,255,'+a+')'))
 solid(c,t,0,0,w,h)
 let gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#13264139');gr.addColorStop(.181,'#13264101');gr.addColorStop(.71,'#08294410');gr.addColorStop(1,'#08325955');solid(c,gr,0,0,w,h)
 for(let i=0;i<1726;i++)circle(c,rnd()*w,rnd()*h,rnd()**3*1.91,'#f1fcff69')
 for(let i=0;i<37;i++){c.strokeStyle='#e2e8ff4a';c.lineWidth=.55+rnd()*.771;let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*20,y+rnd()**4*80);c.stroke()}
 })
}
function rear(row){
 return tex(500,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#fff5cc');g.addColorStop(.19,['#f8cd86','#ffc2af','#c0ebe0','#b5d8ef','#cabcec','#ffd49f','#ffc5ce','#d6e8a1'][row]);g.addColorStop(.93,['#94654c','#a25b5e','#608588','#526984','#76669e','#a26950','#925962','#4e745c'][row]);g.addColorStop(1,'#3b4846')
 solid(c,g,0,0,w,h)
 for(let i=0;i<w;i+=9)solid(c,'#ffffff15',i,0,2,h)
 for(let j=0;j<2;j++) {c.save();c.translate(125+250*j,169);c.scale(.96,1.31);const b=c.createRadialGradient(0,0,0,0,0,105);b.addColorStop(0,'#31181f72');b.addColorStop(1,'#12182800');solid(c,b,-120,-120,240,240);c.restore()}
 })
}
function optic(g,x,y,z){
 let o=flat(g,light(0xffdc96,{map:shadowTexture(),transparent:true,blending:T.AdditiveBlending,opacity:.48,depthWrite:false}),x,y,z,3.7+extension,.385)
 o.material.color.setRGB(2,1.54,.81)
}
// Batch only opaque, fixed parts of each assembly. Handles, buttons and hit planes stay independent.
function batchHardware(parent,exclude=[]){
 const byMaterial=new Map()
 for(const part of parent.children){
  if(!part.isMesh||!part.castShadow||!part.receiveShadow||exclude.includes(part))continue
  const m=part.material
  if(m.transparent||!m.visible||!part.geometry.index)continue
  if(!byMaterial.has(m))byMaterial.set(m,[])
  byMaterial.get(m).push(part)
 }
 for(const [material,parts] of byMaterial){
  if(parts.length<3)continue
  const geometry=mergeGeometries(parts.map(part=>{
   part.updateMatrix()
   return part.geometry.clone().applyMatrix4(part.matrix)
  }))
  const combined=new T.Mesh(geometry,material)
  combined.castShadow=combined.receiveShadow=true
  parent.remove(...parts);parent.add(combined)
 }
}
// A pair fits inside a local unit cube. Pack the static copy only.
function packShelf(geometry){
 for(const [name,ArrayType,scale] of [['position',Int16Array,32767],['normal',Int8Array,127],['color',Uint16Array,65535]]){
  const values=geometry.attributes[name].array
  const compact=new ArrayType(values.length)
  for(let i=0;i<values.length;i++)compact[i]=Math.round(Math.max(-1,Math.min(1,values[i]))*scale)
  geometry.setAttribute(name,new T.BufferAttribute(compact,3,true))
 }
 return geometry
}
export function vendor(sc,figs){
 const g=group(sc),trays=[],buttons=[],x=-.52+offset
 box(g,enamel,offset,3.37,-1.363,4.266+extension,6.43,1.212,.161,5)
 box(g,rubber,offset,.174,-.941,4.011+extension,.195,1.712,.052)
 for(let s of [-1,1])for(let z of [-.21,-1.68])drum(g,rubber,offset+s*(1.832-offset),.103,z,.13,.112,.206)
 // The casing is open to the display and the collection tray.
 for(let s of [-1,1]){
 box(g,enamel,offset+s*(2.011-offset),3.382,-.492,.247,6.401,1.063,.093,4)
 box(g,0x742c1c,offset+s*(2.136-offset),3.378,-.816,.012,6.113,.031)
 }
 box(g,enamel,offset,6.037,-.489,4.211+extension,1.079,1.04,.108)
 box(g,enamel,1.49,3.636,-.48,1.222,4.113,1.055,.069)
 box(g,enamel,offset,1.557,-.46,4.16+extension,.234,1.04,.059)
 box(g,enamel,offset,.367,-.451,4.17+extension,.421,1.011,.074)
 box(g,enamel,1.475,.978,-.468,1.193,1.077,1.032,.053)
 box(g,enamel,-1.937+offset,.968,-.468,.295+extension,1.09,1.033,.062)
 box(g,deep,offset,6.04,.02,3.963+extension,.861,.122,.063)
 box(g,trim,offset,6.04,.087,3.898+extension,.792,.089,.043)
 print(g,marquee(),offset,6.039,.135,3.775+extension,.623,0,true)
 for(let s of [-1,1])for(let t of [-1,1])screw(g,offset+(1.899-offset)*s,6.041+.351*t,.135,.017)
 // Window, lighting and printed stock numbers.
 border(g,x,3.612,.033,2.902+extension,3.986,.131,rubber,.111)
 border(g,x,3.612,.069,2.875+extension,3.942,.123,trim,.079)
 border(g,x,3.612,.121,2.791+extension,3.869,.018,chrome,.021)
 let cream=mat(0xf6e2b9,.389,.14,{emissive:0x544634,emissiveIntensity:.64})
 for(let s of [-1,1])box(g,cream,x+s*(1.421-offset),3.626,-.388,.046,3.932,.824)
 // Each half-shelf is one selectable series and one draw for the pair.
 const span=2.78+extension,step=span/4
 const labels=english.map((name,k)=>board(380,180,pop[k],c=>{
  type(c,letters[k],71,96,139,black,104)
  const words=name.split(' ')
  if(words.length===1)type(c,name,236,94,69,black,193)
  else{
   type(c,words[0],236,57,68,black,195)
   type(c,words[1],236,127,68,black,195)
  }
 }))
 const shelfPaint=figs.paint.clone()
 // Compress the brightest highlights on white vinyl directly beneath the shelf lights.
 shelfPaint.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 high=max(outgoingLight-.62,vec3(0.));
    outgoingLight=min(vec3(.62),outgoingLight)+high/(1.+high*2.18);
    #include <opaque_fragment>
  `)
 }
 const contact=tex(1024,256,(c,w,h)=>{
  for(let j=0;j<4;j++){
   c.save()
   c.translate(128+256*j,128)
   c.scale(1,.64)
   for(let r of [127,76]){
    const gradient=c.createRadialGradient(0,0,0,0,0,r)
    gradient.addColorStop(0,'#1c0e17e8');gradient.addColorStop(.43,'#2010209c');gradient.addColorStop(1,'#25122600')
    solid(c,gradient,-r,-r,2*r,2*r)
   }
   c.restore()
  }
 })
 for(let i=0;i<4;i++){
  const y=4.683-.958*i
  box(g,cream,x,y-.058,-.347,2.842+extension,.116,.755,.021)
  box(g,steel,x,y-.062,.019,2.827+extension,.125,.051,.017)
  box(g,led,x,y+.818,-.329,2.752+extension,.027,.59,.01)
  box(g,led,x,y+.815,-.038,2.766+extension,.023,.036,.009)
  optic(g,x,y+.816,.073)
  add(g,new T.PointLight(0xffead0,.64,2.09,1.68),x,y+.853,.446)
  print(g,contact,x,y+.004,-.293,span,.692,0,true,true).rotation.x=-PI/2
  box(g,trim,x,y+.366,-.017,.023,.943,.145,.009)
  for(let side=0;side<2;side++){
   const k=2*i+side,mid=x+(side-.5)*span/2,parts=[]
   print(g,rear(k),mid,y+.431,-.746,span/2+.016,.959,0,true)
   print(g,shelf(k),mid,y-.061,.049,span/2-.012,.114,0,true)
   const hit=flat(g,light(0xffffff,{visible:false}),mid,y+.36,.053,span/2,.955)
   hit.edge=flat(g,light(0xf6e2bd),mid,y+.801,.056,span/2-.037,.033)
   trays.push(hit)
   for(let j=0;j<samples[k].length;j++){
    const geometry=figs.sample(samples[k][j]).geometry
    geometry.rotateY([.128,-.117][j])
    const bounds=geometry.boundingBox,center=bounds.getCenter(V()),size=bounds.getSize(V())
    const scale=Math.min([.612,.629,.618,.6][i],(step-.04)/size.x,.638/size.z)
    geometry.scale(scale,scale,scale)
    geometry.translate((j-.5)*step-center.x*scale,.005,-.298-center.z*scale)
    parts.push(geometry)
   }
   const pair=new T.Mesh(packShelf(mergeGeometries(parts)),shelfPaint)
   pair.name=letters[k]+' '+english[k]
   add(g,pair,mid,y,0)
  }
 }
 print(g,glass(),x,3.609,.094,2.795+extension,3.867,0,true,true).renderOrder=6
 // Separate metal control strip.
 const p=group(g,cx,0,0)
 box(p,trim,0,3.611,.085,.992,4.008,.166,.081)
 box(p,deep,0,3.611,.152,.921,3.929,.116,.05)
 print(p,board(572,262,black,c=>{
 solid(c,paper,24,24,524,4);solid(c,paper,24,232,524,4)
 type(c,'1 TOKEN',276,107,150,paper,495)
 jp(c,'コイン投入口 ▼',287,195,43,sun,446)
 }),0,5.222,.22,.786,.36)
 for(let s of [-1,1])for(let t of [-1,1])screw(p,s*.386,3.613+t*1.858,.212,.022)
 box(p,rubber,0,4.008,.211,.817,1.948,.087,.043)
 box(p,steel,0,4.008,.256,.762,1.894,.034,.017)
 for(let s of [-1,1])for(let y of [3.132,4.883])screw(p,s*.323,y,.274,.019)
 disk(p,rubber,0,cy,.275,.338,.038);disk(p,chrome,0,cy,.312,.303,.071,72)
 ring(p,steel,0,cy,.353,.27,.022,72)
 const coinPlate=mat(0xcaccbd,.274,.747);sunlight(coinPlate,true);disk(p,coinPlate,0,cy,.352,.244,.03)
 box(p,0x283735,0,cy,.37,.088,.442,.046,.021);box(p,0x050506,0,cy,.397,.052,.403,.016,.008)
 for(let j=0;j<48;j++){let a=j*TAU/48
 if(Math.abs(Math.cos(a))>.35)box(p,chrome,.222*Math.cos(a),cy+.222*Math.sin(a),.368,j%4===0?.019:.011,.003,.002).rotation.z=a}
 for(let s of [-1,1])screw(p,.174*s,cy,.369,.023)
 const indicator=light(0xa1ffd2)
 box(p,rubber,0,4.101,.289,.384,.068,.017,.008);box(p,indicator,0,4.101,.301,.292,.032,.011,.005)
 disk(p,rubber,0,ky,.269,.413,.1);disk(p,steel,0,ky,.342,.384,.082)
 ring(p,chrome,0,ky,.376,.361,.024)
 disk(p,deep,0,ky,.38,.316,.012)
 const crank=group(p,0,ky,.379)
 for(let i=0;i<24;i++){let a=i*TAU/24;box(crank,steel,.274*Math.cos(a),.274*Math.sin(a),.013,.035,.009,.01).rotation.z=a}
 disk(crank,steel,0,0,.026,.24,.063);box(crank,chrome,0,0,.101,.699,.183,.164,.055,4)
 box(crank,trim,0,0,.181,.647,.137,.028,.014)
 box(crank,enamel,.226,0,.198,.142,.028,.012,.006)
 crank.rotation.z=.668
 for(let i=0;i<english.length;i++){
  const y=2.816-Math.floor(i/2)*.289,x=(i%2-.5)*.418
  box(p,rubber,x,y,.244,.409,.244,.091,.042)
  const ob=box(p,steel,x,y,.302,.381,.201,.075,.033)
  const label=print(p,labels[i],x-.016,y,.343,.319,.159,0,true)
  const led=light(0x485957)
  disk(p,rubber,x+.144,y,.344,.034,.023,20);disk(p,led,x+.144,y,.359,.023,.018,20)
  buttons.push({ob,led,label})
 }
 print(p,board(568,110,black,c=>{type(c,'CHOOSE SERIES',284,59,78,paper,519)}),0,1.737,.22,.671,.117,0,true)
 // Pick up bay.
 box(g,rubber,bx,by,-.608,2.674,1.007,.146)
 for(let s of [-1,1]){
 box(g,deep,bx+s*1.28,by,-.24,.145,1.035,.735)
 box(g,deep,bx,by+s*.46,-.245,2.684,.112,.764)
 }
 border(g,bx,by,.111,2.64,1.028,.195,trim,.117)
 border(g,bx,by,.163,2.482,.916,.111,deep,.062)
 box(g,steel,bx,.536,.029,2.441,.104,.496,.035)
 box(g,led,bx,1.375,-.029,2.322,.031,.041,.011)
 const hatch=group(g,bx,1.38,-.034)
 box(hatch,deep,0,-.388,0,2.386,.766,.051,.025)
 print(hatch,board(1056,270,black,(c,w,h)=>{
 type(c,'PICK UP',529,117,164,paper)
 jp(c,'商品取出口',529,226,47,paper,331)
 stripe(c,sun,46,84,188,104,6);stripe(c,sun,825,84,188,104,6)
 }),0,-.394,.032,2.293,.575)
 for(let j=0;j<6;j++)box(g,rubber,1.491,.588+.101*j,.055,.75,.043,.064,.02)
 print(g,board(730,180,paper,c=>{
 type(c,'MV–24    •    MADE FOR THE CITY',33,53,39,black,669,'left',mono)
 for(let j=0;j<105;j++)solid(c,black,30+j*6.4,89,1+5*rnd(),61)
 }),1.492,.376,.073,.741,.182)
 sticker(g,0,1.749,1.376,.105,.45,-.27)
 sticker(g,2,1.214,1.374,.104,.471,.076)
 sticker(g,8,-1.701-extension,5.41,.153,.426,.2)
 sticker(g,5,.827,1.616,.206,.288,-.154)
 sticker(g,1,1.89,4.848,.296,.349,-.255)
 sticker(g,3,1.084,4.017,.287,.276,.191)
 sticker(g,6,1.88,3.058,.314,.355,-.316)
 sticker(g,9,-1.866-extension,2.116,.153,.246,-.157)
 for(let s of [-1,1]){
 let side=group(g,offset+s*(2.139-offset),0,-1.175);side.rotation.y=s*PI/2
 for(let j=0;j<11;j++)box(side,rubber,0,.515+j*.073,.004,1.061,.034,.017,.008)
 for(let i=0;i<8;i++)sticker(side,[4,9,2,5,8,0,3,1][i],rnd()*.61-.283,2+i*.506,.014+i*.002,.45+rnd()*.441,rnd()-.5)
 }
 const parcel=carton(g,bx)
 batchHardware(g)
 batchHardware(p,buttons.map(button=>button.ob))
 batchHardware(crank)
 return {trays,buttons,crank,hatch,drop:parcel.root,parcel,indicator,setBox:parcel.setBox}
}
