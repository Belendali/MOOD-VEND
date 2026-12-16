import * as T from 'three'
import {V,group,box,mat,mesh,PI} from './shape.mjs'
import {board,black,paper,red,sun,solid,type,face,pack,print,wear,mono,stripe,jp} from './ink.mjs'

const clamp=T.MathUtils.clamp
// The first 8 cm in model coordinates form a loose tongue. The rest is held
// flat by the two perforations until the moving crease reaches it.
function zipper(parent){
 const graphic=board(1536,176,sun,(c,w,h)=>{
  solid(c,red,0,0,236,h)
  type(c,'PULL',113,90,84,paper,188)
  for(let j of [0,1]){
   const x=265+j*46
   c.beginPath();c.moveTo(x,47);c.lineTo(x+38,88);c.lineTo(x,129)
   c.lineWidth=15;c.strokeStyle=black;c.stroke()
  }
  stripe(c,black,366,57,242,65,7)
  jp(c,'ここからあける',888,86,65,black,470)
  stripe(c,black,1160,57,343,65,10)
  for(let i=245;i<w;i+=35)for(let y of [8,163])solid(c,'#795324',i,y,22,5,2)
  wear(c,w,h,.62)
 })
 const n=144,rows=4
 const xyz=new T.BufferAttribute(new Float32Array((n+1)*rows*3),3).setUsage(T.DynamicDrawUsage)
 const geo=new T.BufferGeometry(),uv=[],ix=[]
 for(let j=0;j<=n;j++)for(let k=0;k<rows;k++){
  const a=j*rows+k
  uv.push(j/n,k/(rows-1))
  if(k&&j)ix.push(a-rows-1,a-1,a,a-rows-1,a,a-rows)
 }
 geo.setIndex(ix);geo.setAttribute('position',xyz)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const label=mat(0xffffff,.63,0,{map:graphic,side:T.DoubleSide})
 // Brown kraft fibres are visible on the reverse when the label folds over.
 label.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
  '#include <map_fragment>\n if(!gl_FrontFacing){diffuseColor.rgb=mix(vec3(.82,.54,.26),diffuseColor.rgb,.145);}') }
 const strip=mesh(parent,geo,label)
 strip.frustumCulled=false
 const end=V(),d=.792/n,initial=.705
 const points=Array.from({length:n+1},()=>V())
 function bend(p,grip=0,free=0){
  const cut=initial*(1-p)
  let x=.352,y=.294,z=.365
  // Integrating the unit tangent keeps the length of the paper constant.
  for(let j=n;j>=0;j--){
   const s=(n-j)*d-cut
   points[j].set(x,y,z)
   if(!j)break
   const a=clamp((s+d*.5)/.093,0,1)
   const pull=clamp(grip+p*6,0,1)
   const angle=a*(.28+pull*2.25)+Math.max(0,s)*.38+.075*Math.sin(11*p-13*s)*a*pull+free*a*(.84+Math.sin(15*s))
   const up=(.27+Math.sin(6*p)*.125)*a*pull+free*.23
   x-=d*Math.cos(angle)*Math.cos(up);y+=d*Math.sin(up);z+=d*Math.sin(angle)*Math.cos(up)
  }
  end.copy(points[4])
  for(let i=0;i<=n;i++){
   const a=points[i],s=(n-i)*d-cut,t=clamp(s/.16,0,1)
   const turn=t*(grip*.22+Math.sin(p*5-s*6)*.11+free*.6)
   for(let k=0;k<rows;k++){
    let h=(k/3-.5)*.083
    if(i<3)h*=.69+i*.103
    if(i>15&&s>0&&(k===0||k===3))h+=Math.sin(i*771+k*8)*.0033
    xyz.setXYZ(i*rows+k,a.x-h*Math.sin(turn),a.y+h*Math.cos(turn),a.z+Math.sin(k*PI/3)*t*.003)
   }
  }
  xyz.needsUpdate=true;geo.computeVertexNormals()
  strip.position.set(free*1.36,free*.38-free*free*.52,free*.16)
  end.add(strip.position)
  strip.visible=free<.99
  return end
 }
 bend(0)
 return {bend,strip,end}
}
export function carton(parent,x){
 const root=group(parent,x,1,-.052)
 const boardMat=mat(0xf5d59e,.78),inside=mat(0xd7a36c,.95),trim=mat(0x112936,.54)
 const panels=[],wrap=[]
 box(root,inside,0,-.344,0,.706,.024,.705,.004)
 for(let j=0;j<4;j++){
  const wall=group(root);wall.rotation.y=j*PI/2
  box(wall,boardMat,0,-.048,.347,.709,.615,.014,.003)
  box(wall,inside,0,-.048,.339,.686,.61,.004)
  panels.push(print(wall,null,0,-.048,.355,.706,.612))
  if(j>0)box(wall,trim,0,.293,.347,.708,.079,.015,.003)
 }
 // The torn top edge stays on the box when the lid releases.
 const edge=board(1024,120,'#a47143',(c,w,h)=>{
  solid(c,'#66452e',0,0,w,h*.55)
  for(let j=0;j<w;j+=3){
   const y=48+Math.sin(j*.98)*6+Math.cos(j*.31)*8+(j%17)*.48
   solid(c,'#efca93',j,y,3,h-y)
   solid(c,'#ffebc6',j,y,3,8+Math.sin(j)*6)
  }
  wear(c,w,h,1.85)
 })
 box(root,inside,0,.281,.335,.698,.081,.012,.003)
 print(root,edge,0,.286,.35,.704,.085)
 const lid=group(root,0,.356,-.355)
 box(lid,trim,0,.007,.355,.724,.023,.724,.006)
 box(lid,boardMat,0,-.006,.355,.703,.009,.696,.004)
 print(lid,board(768,768,black,(c,w,h)=>{
  face(c,384,373,215,sun,black,1)
  type(c,'MOOD VEND    /    きぶんの自動販売機',384,688,30,paper,605,'center',mono)
  wear(c,w,h,.58)
 }),0,.02,.355,.708,.708).rotation.x=-PI/2
 const liner=print(lid,board(768,768,'#f6dcac',(c,w,h)=>{
  face(c,384,365,128,red,'#f6dcac',1)
  type(c,'HELLO, MOOD!',384,563,59,black,583)
  wear(c,w,h,.6)
 }),0,-.011,.355,.693,.692)
 liner.rotation.x=PI/2
 box(lid,trim,0,-.009,.71,.722,.033,.013,.003)
 const flaps=[]
 for(const s of [-1,1]){
  const flap=group(root,s*.349,.33,0)
  box(flap,boardMat,-s*.167,0,0,.337,.014,.662,.006)
  box(flap,inside,-s*.034,.008,0,.006,.002,.645)
  flaps.push(flap)
 }
 const zip=zipper(root)
 function fold(t){
  lid.rotation.x=-(2.08*t+.09*Math.sin(PI*t))
  flaps.forEach((f,i)=>{
   const u=clamp((t-.26-.12*i)/.59,0,1)
   f.rotation.z=(i? -1:1)*1.96*u*u*(3-2*u)
  })
 }
 function reset(){
  root.scale.setScalar(1);root.rotation.set(0,.143,0)
  root.visible=false;fold(0);zip.bend(0)
 }
 function setBox(i){
  reset()
  wrap[i]??=[pack(i,false),pack(i,true)]
  panels.forEach((panel,j)=>{panel.material.map=wrap[i][j%2];panel.material.needsUpdate=true})
 }
 reset()
 return {root,zip,fold,setBox,reset}
}
