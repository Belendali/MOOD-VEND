import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import {jpSeries,jpNames} from './locale.mjs'
import { catalog,english,code } from './catalog.mjs'
import {pop,shadow,black,red,logo,jp,type,mono,solid} from './ink.mjs'
import {vinyl} from './finish.mjs'
const w=2400,h=2280,W=380,H=514,step=.002965
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})
r.setSize(w,h)
const out=document.createElement('canvas');out.width=w;out.height=h;document.body.append(out)
const c=out.getContext('2d')
const sc=new T.Scene(),cam=new T.OrthographicCamera(-w/2*step,w/2*step,h/2*step,-h/2*step,.01,20)
sc.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.03).texture
sc.environmentIntensity=.63
const sun=new T.DirectionalLight(0xffead3,1.92);sun.position.set(-4,5,3)
const rim=new T.DirectionalLight(0xfff2e0,2.2);rim.position.set(2,4,-4)
sc.add(sun,rim)
cam.position.z=7
let figs=catalog();vinyl(figs[0].material)
function layout(back=false){
 solid(c,'#fff6e6',0,0,w,h)
 logo(c,464,96,.58)
 jp(c,'きぶんの自動販売機',909,96,58,black,523,'left')
 type(c,'8 SERIES   /   24 FIGURES',2330,101,43,black,795,'right',mono)
 solid(c,black,60,179,2280,5)
 for(let i=0;i<8;i++){
   let x=60+(i%2)*1140,y=204+Math.floor(i/2)*H
   solid(c,pop[i],x+5,y,1130,59,6)
   type(c,'ABCDEFGH'[i],x+52,y+31,41,black,50)
   jp(c,jpSeries[i],x+100,y+30,32,black,360,'left')
   type(c,english[i],x+1107,y+32,30,black,645,'right',mono)
 }
 figs.forEach((o,i)=>{
  const xx=60+(i%6+.5)*W,yy=204+Math.floor(i/6)*H+432
  const size=o.geometry.boundingBox.getSize(new T.Vector3())
  o.scale.setScalar(Math.min(1.005,.955/Math.max(size.x,size.z)))
  const mid=o.geometry.boundingBox.getCenter(new T.Vector3())
  const x=(xx-w/2)*step,y=(h/2-yy)*step
  o.rotation.set(.055,back?(i%2?-1.34:1.358):[.177,.007,-.194][i%3],0,'YXZ')
  o.position.set(x-mid.x*o.scale.x,y,0)
  if(!back){sc.add(o);let shade=shadow(sc,x,y-.012,0,.89,.113,.56);shade.rotation.x=0;shade.position.z=-1}
  type(c,code(i),xx-97,yy+42,29,red,67,'center',mono)
  jp(c,jpNames[i],xx+36,yy+42,29,black,214)
 })
 r.render(sc,cam)
 c.drawImage(r.domElement,0,0)
}
layout();window.turn=()=>layout(true)
