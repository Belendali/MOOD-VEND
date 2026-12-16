import {vinyl} from './finish.mjs'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {catalog} from './catalog.mjs'
import {station} from './station.mjs'
import {vendor,offset,extension,cx,cy,ky,bx,by} from './vendor.mjs'
import {mat,group,box,add,mesh,V} from './shape.mjs'
import {shadow,flat,light,tex,solid} from './ink.mjs'
export function stage(cvs){
 const r=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.08,65)
 scene.background=new T.Color(0x183740)
 const pm=new T.PMREMGenerator(r),room=new RoomEnvironment()
 const env=pm.fromScene(room,.025).texture;room.dispose();pm.dispose()
 scene.environment=env;scene.environmentIntensity=.455
 scene.fog=new T.FogExp2(0x14304a,.016)
 const ambient=add(scene,new T.HemisphereLight(0xbbdeff,0x765863,.69))
 const sun=add(scene,new T.DirectionalLight(0xffdaa4,2.52),-6,9,5)
 add(scene,sun.target,0,2.4,-1)
 sun.castShadow=true;sun.shadow.bias=-.00024;sun.shadow.normalBias=.009
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:24})
 sun.shadow.mapSize.set(2048,2048)
 add(scene,new T.DirectionalLight(0x7fb5ff,.883),5,4,-4)
 let figs=catalog(),machine=vendor(scene,figs)
 station(scene,extension)
 const prize=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.01,25)
 prize.environment=env;prize.environmentIntensity=.58;vinyl(figs.paint)
 const holder=group(prize,0,.497,0),base=group(holder,0,-.495,0)
 shadow(prize,.02,0,0,1.28,.73,.54);shadow(prize,.01,.002,.016,.608,.36,.83)
 const key=add(prize,new T.DirectionalLight(0xffe4cc,2.014),-5,5,3.5)
 add(prize,new T.DirectionalLight(0xffe2c8,2.036),2,3,-4)
 key.target=add(prize,new T.Object3D(),0,.36,0)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-.82,right:.82,top:.91,bottom:-.86,near:.1,far:15})
 key.shadow.bias=-.00029;key.shadow.normalBias=.0015
 key.shadow.autoUpdate=true
 const catcher=mesh(prize,new T.PlaneGeometry(7,7),new T.ShadowMaterial({opacity:.135,transparent:true,depthWrite:false}),0,-.003,0)
 catcher.rotation.x=-Math.PI/2;catcher.castShadow=false
 // On slower GPUs reduce the cabinet's pixel budget only after sustained slow frames.
 // Keep the original pixel density when inspecting a collectible.
 let scale=1,elapsed=0,frames=0,studio=false
 function adapt(dt,looking){
  if(studio!==looking){
   studio=looking;elapsed=frames=0
   if(scale<1)resize()
  }
  if(studio||scale<=.64||dt<=0||dt>.1)return
  elapsed+=dt;frames++
  if(elapsed<2)return
  if(frames/elapsed<35){
   scale=Math.max(.64,scale*.8)
   resize()
  }
  elapsed=frames=0
 }
 function resize(){
  const w=innerWidth,h=innerHeight
  const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3.9e6/(w*h)))
  r.setPixelRatio(studio?ratio:Math.min(ratio,Math.max(.85,ratio*scale)))
  r.setSize(w,h,false)
  camera.aspect=cam.aspect=w/h;camera.updateProjectionMatrix();cam.updateProjectionMatrix()
 }
 resize()
 return {r,scene,camera,machine,resize,adapt,cam,prize,holder,base,figs}
}
export const views={
 wide:[offset-.079,3.031,-.358,8.19,.17,.071,4.97],
 coin:[1.231,4.251,.301,2.824,.497,.152,1.885],
 twist:[1.345,3.616,.314,2.459,.317,.21,1.834],
 chute:[bx,by,.13,2.536,-.187,.299,1.841],
 open:[bx,1.19,.774,1.769,.087,.136,1.375]
}
export function frame(cam,v,az=0,tilt=0){
 let [x,y,z,h,ang,el]=v
 const ratio=cam.aspect
 const f=Math.max(h,v[6]/ratio)
 const a=ang+az,b=el+tilt,l=f/(2*Math.tan(cam.fov*Math.PI/360))
 cam.position.set(x+l*Math.sin(a)*Math.cos(b),y+l*Math.sin(b),z+l*Math.cos(a)*Math.cos(b));cam.lookAt(x,y,z)
}
