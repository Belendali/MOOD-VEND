import * as T from 'three'
import {glove} from './payment.mjs'
import {group,box,mat,limb,ring,drum,V,PI} from './shape.mjs'
import {sfx} from './sound.mjs'

const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=T.MathUtils.lerp
// Thumb rests on the front of the carton, with the fingers curling up under its base.
function support(parent){
 const hand=group(parent),fabric=mat(0xf15917,.56),edge=mat(0xff832e,.58),skin=mat(0xffb486,.49)
 limb(hand,skin,[[-1.52,-1.51,.8,.23],[-.987,-.946,.611,.185],[-.53,-.536,.243,.144],[-.392,-.432,.125,.139]])
 const palm=group(hand,-.413,-.391,.079);palm.rotation.z=-.64
 box(palm,fabric,0,0,0,.38,.376,.541,.151,6)
 box(palm,edge,0,-.14,0,.366,.123,.462,.061,5)
 for(let k=-4;k<=4;k++)box(palm,fabric,k*.032,-.14,.227,.018,.096,.012,.006)
 limb(hand,fabric,[[-.45,-.402,.206,.101],[-.462,-.303,.269,.106],[-.424,-.213,.35,.088],[-.384,-.181,.373,.075]])
 limb(hand,skin,[[-.409,-.201,.366,.062],[-.358,-.165,.395,.068],[-.319,-.148,.405,.066],[-.289,-.135,.408,.057],[-.266,-.126,.41,.037],[-.258,-.122,.41,.018],[-.255,-.121,.41,0]],32,26)
 const cuff=group(hand,-.384,-.181,.373)
 cuff.quaternion.setFromUnitVectors(V(0,1,0),V(.051,.036,.029).normalize())
 drum(cuff,edge,0,0,0,.077,.08,.024,36)
 ring(cuff,fabric,0,.01,0,.072,.0055).rotation.x=PI/2
 for(let j=0;j<4;j++){
  const z=.24-j*.135,end=-.036+Math.abs(j-1)*-.039
  limb(hand,fabric,[[-.393,-.431,z,.077],[-.297,-.442,z,.078],[-.194,-.434,z,.069]])
  limb(hand,skin,[[-.21,-.436,z,.064],[-.128,-.422,z,.064],[end-.054,-.399,z,.056],[end-.012,-.396,z,.031],[end,-.396,z,0]])
 }
 return hand
}
function confetti(parent){
 const g=group(parent)
 const bits=Array.from({length:52},(_,i)=>{
  const a=i*2.4,j=(Math.sin(254*i)+1)/2
  const piece=box(g,[0xffc31e,0xff5c33,0x4ac6c4,0xff88b9,0xfff1c9][i%5],0,0,0,.018+j*.012,.044+j*.032,.003)
  piece.castShadow=piece.receiveShadow=false
  return {piece,a,j}
 })
 return t=>{
  g.visible=t>0&&t<1
  if(!g.visible)return
  for(const {piece,a,j} of bits){
   const u=clamp((t-.085*j)*1.1)
   const r=.16+(1.4+j)*u
   piece.position.set(r*Math.cos(a),.434+(2.46+2.36*j)*u-4.72*u*u,.54*r*Math.sin(a))
   piece.rotation.set(a+u*11,u*18+a,u*(j*31-14))
   piece.scale.setScalar(smooth(u*12)*(1-smooth((u-.65)/.35)))
  }
 }
}
// The cardboard box travels from the hatch into a close-up under the prize lights.
// The same camera and the same toy then continue into the turntable view.
export function opening({r,scene,cam,prize,studioCam,holder,base,figs,m,frameStudio}){
 const parcel=m.parcel,box3=parcel.root,home=box3.parent
 const floors=prize.children.filter(o=>o.isMesh).map(o=>({o,opacity:o.material.opacity}))
 const bg=document.createElement('canvas')
 bg.id='stationBlur';bg.setAttribute('aria-hidden','true')
 const left=support(box3),right=group(box3)
 glove(right,true);right.scale.setScalar(.565)
 const burst=confetti(prize)
 const dust=Array.from({length:24},(_,i)=>box(box3,i%2?0xffdc8c:0xfff1ce,0,0,0,.008+(i%4)*.002,.004,.003))
 const glow=new T.PointLight(0xffbc50,0,1.18,2)
 prize.add(glow)
 let active=false,from,arrival=0,progress=0,escape=0,release=0,grip=0,tick=0,angle=0
 function rest(){
  if(active)home.add(box3)
  bg.remove();bg.width=bg.height=1;active=false
  parcel.reset()
  for(const o of [left,right,...dust])o.visible=false
  burst(0);glow.intensity=0
  holder.visible=true;holder.scale.setScalar(1);holder.position.set(0,.497,0)
  for(const {o,opacity} of floors){o.visible=true;o.material.opacity=opacity}
  studioCam.fov=24;studioCam.updateProjectionMatrix()
  document.body.classList.remove('opening')
 }
 rest()
 function start(index){
  from=cam.clone()
  from.position.sub(box3.position).add(V(0,.49,0))
  angle=box3.rotation.y
  box3.visible=false
  r.render(scene,cam)
  bg.width=Math.min(1200,r.domElement.width)
  bg.height=Math.round(bg.width*r.domElement.height/r.domElement.width)
  bg.getContext('2d').drawImage(r.domElement,0,0,bg.width,bg.height)
  r.domElement.before(bg)
  prize.add(box3);box3.visible=true
  holder.visible=false;base.clear();base.add(figs[index])
  for(const {o} of floors)o.visible=false
  document.body.classList.add('opening')
  active=true
  arrival=progress=escape=release=grip=tick=0
  update()
 }
 function update(){
  const t=smooth(arrival),p=progress,f=escape,u=release
  const lift=smooth((u-.19)/.62),lean=Math.sin(p*PI)
  const fall=smooth((u-.24)/.57)
  const follow=smooth((p-.1)/.9)*(1-smooth(u/.32))
  box3.position.set(-.035*t-.048*lean-.235*follow+.021*f-.12*fall,.49-.069*t+.083*Math.sin(t*PI)-.026*lean-2.66*fall,.013*t)
  box3.rotation.set(.04*t+.073*lean-.189*fall,mix(angle,-.221,t)+.22*lean-.046*f,.019*t-.047*lean+.021*Math.sin(24*p)*lean-.145*fall)
  left.visible=t>.001&&fall<1
  const approach=1-smooth(arrival/.77)
  left.position.set(-approach*.65,-approach*.84,approach*.346)
  const end=parcel.zip.bend(p,grip,f)
  right.visible=arrival>.12&&f<1
  const reach=1-smooth((arrival-.12)/.88)
  right.position.copy(end).add(V(-.009+reach*1.22,-.012-reach*.142+.004*lean,.003+reach*.44))
  right.rotation.set(-.05,.13+lean*.15,.42-.135*lean+.118*f)
  const stop=Math.floor(p*24)
  if(stop>tick){sfx('rip');tick=stop}
  dust.forEach((bit,i)=>{
   const age=(p-(i+.15)/24)*4+f
   bit.visible=age>0&&age<1
   if(!bit.visible)return
   bit.position.set(-.35+i*.0294+.045*Math.sin(i*79)*age,.294+(i%2?.04:-.04)+(.112*Math.cos(i*13)-.27*age)*age,.365+.19*age)
   bit.rotation.set(15*age,i+age*6,i+age*18)
   bit.scale.setScalar(1-age*age)
  })
  const gate=smooth(u/.395)
  parcel.fold(gate+.034*Math.sin((u-.395)*39)*Math.exp(-Math.max(0,u-.395)*11)*gate)
  const light=smooth((u-.085)*7)*(1-smooth((u-.31)*4))
  glow.position.copy(box3.position).add(V(0,.452,.075));glow.intensity=light*.72
  burst(clamp((u-.23)/.77))
  holder.visible=u>.09
  const rise=smooth((u-.22)/.515),land=clamp((u-.687)/.313)
  const jump=.196*Math.sin(PI*land)*Math.exp(-2.84*land)
  holder.position.y=mix(.398,.497,lift)+.268*Math.sin(PI*rise)+jump
  holder.position.x=-.035*(1-lift)
  const scale=.522+.478*smooth((u-.38)/.379)
  holder.scale.setScalar(scale)
  holder.rotation.set(.097*(1-lift),-.27-.58*Math.sin(PI*lift)-.22*lift,.128*Math.sin(lift*2*PI),'YXZ')
  for(const {o,opacity} of floors){
   o.visible=u>.61
   o.material.opacity=opacity*smooth((u-.61)/.16)
  }
  box3.visible=fall<1
  bg.style.transform='scale('+(1+t*56/Math.min(innerWidth,innerHeight))+')'
  bg.style.filter='blur('+(t*12)+'px) brightness('+(1-.43*t)+')'
  bg.style.opacity=String((1-.12*t)*(1-smooth((u-.115)/.529)))
 }
 function render(){
  const t=smooth(arrival),u=smooth((release-.225)/.766)
  const aspect=innerWidth/innerHeight,range=Math.max(1.38,1.83/aspect)+.085*smooth((progress-.36)/.64)+.25*smooth(release/.27)
  const target=V(0,.518,0),dist=range/(2*Math.tan(PI/15))
  const point=V(.008,Math.sin(.193)*dist,Math.cos(.193)*dist).add(target)
  studioCam.clearViewOffset()
  studioCam.position.copy(point);studioCam.lookAt(target)
  if(u>0){
   const q=studioCam.quaternion.clone()
   frameStudio(u)
   studioCam.position.lerp(point,1-u)
   studioCam.quaternion.slerp(q,1-u)
  }else{
   studioCam.position.lerp(from.position,1-t)
   studioCam.quaternion.slerp(from.quaternion,1-t)
   studioCam.fov=mix(from.fov,24,t)
   studioCam.updateProjectionMatrix()
  }
  r.shadowMap.needsUpdate=true;r.render(prize,studioCam)
 }
 function project(v){
  const p=box3.localToWorld(v.clone()).project(studioCam)
  return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2}
 }
 return {start,render,rest,get active(){return active},get progress(){return progress},
  tab:()=>project(parcel.zip.end),width:()=>1.63*Math.abs(project(V(.35,.29,.365)).x-project(V(-.35,.29,.365)).x),
  arrive(v){arrival=v;grip=smooth((v-.58)/.42)*.36;update()},
  pull(v){grip=.36+.64*smooth(v/.11);progress=clamp(v);update()},
  open(v){escape=smooth(v/.25);release=v;update()}}
}
