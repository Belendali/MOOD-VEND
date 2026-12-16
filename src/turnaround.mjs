import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {catalog,code,sets,stories,english} from './catalog.mjs'
import {vinyl} from './finish.mjs'
import {pop,black,logo} from './ink.mjs'

// Render the sculpt itself, independently of the player's unlock state.
const figs=catalog(),scene=new T.Scene()
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(480,480)
const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
scene.environment=pm.fromScene(room,.025).texture;scene.environmentIntensity=.63
pm.dispose();room.dispose()
const sun=new T.DirectionalLight(0xffeee0,2.22),rim=new T.DirectionalLight(0xffe5d5,1.8)
sun.position.set(-3,5,4);rim.position.set(4,5,-2)
scene.add(sun,rim);vinyl(figs.paint)
const cam=new T.OrthographicCamera(-.6,.6,.6,-.6,.01,30)
const out=document.createElement('canvas')
out.width=2048;out.height=1800;document.body.append(out)
const ctx=out.getContext('2d')
function label(text,x,y,size,col=black,align='left'){
 ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle'
 ctx.font='bold '+size+'px "Helvetica Neue", "PingFang SC", sans-serif'
 ctx.fillText(text,x,y)
}
window.showSet=k=>{
 ctx.fillStyle='#f3f3ef';ctx.fillRect(0,0,out.width,out.height)
 logo(ctx,326,83,.38)
 label(english[k]+'    /    '+sets[k],1984,85,41,black,'right')
 ctx.fillStyle=black;ctx.fillRect(64,146,1920,4)
 const views=[[0,.06],[-1.41,.24],[Math.PI,.04],[1.31,-.09]]
 ;['正面','左侧 · 俯视','背面','右侧 · 仰视'].forEach((t,j)=>label(t,304+j*480,190,24,'#56636a','center'))
 for(let j=0;j<3;j++){
  const i=k*3+j,f=figs[i],bounds=f.geometry.boundingBox
  const mid=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
  const scale=Math.min(1,.99/Math.hypot(size.x*.97,size.z*.32)),y=214+j*518
  scene.add(f)
  f.scale.setScalar(scale)
  views.forEach(([angle,pitch],v)=>{
   cam.position.set(0,6*Math.sin(pitch),6*Math.cos(pitch));cam.lookAt(0,0,0)
   f.rotation.set(0,angle,0)
   f.position.copy(mid).multiplyScalar(-scale).applyQuaternion(f.quaternion)
   renderer.render(scene,cam)
   ctx.drawImage(renderer.domElement,64+480*v,y)
  })
  scene.remove(f)
  ctx.fillStyle=pop[k];ctx.beginPath();ctx.roundRect(64,y+2,94,42,8);ctx.fill()
  label(code(i),111,y+24,26,black,'center')
  label(stories[i][0],64,y+77,23)
  ctx.fillStyle='#a5b0b3';ctx.fillRect(64,y+496,1920,1)
 }
}
