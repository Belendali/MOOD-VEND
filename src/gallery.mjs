import * as T from 'three'
import {add,group,mesh} from './shape.mjs'
import {tex,light,flat} from './ink.mjs'

// A single tabletop, lit by the same studio environment as the prize view.
const yaw=[.37,-.29,-.21,.31,.06,-.41, -.19,.43,-.22,.37,-.39,-.23,
           .25,-.21,.38,-.18,.32,-.27, -.36,.19,-.41,.24,-.26,.33]
const lift=[-.025,.038,-.02,.026,-.015,.021, .025,-.025,.035,-.008,.028,-.02,
           -.023,.018,-.021,.032,-.028,.018, .032,-.022,.019,-.019,.01,-.02]
const elevation=.84,sin=Math.sin(elevation),cos=Math.cos(elevation)
// Resolve visibility with normal depth writes. Only the foremost vinyl surface
// contributes its half-alpha sample to the premultiplied browser canvas.
function uncollected(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
 m.customProgramCacheKey=()=>'frosted-vinyl'
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',`
   float grey=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
   float tone=.205+.53*grey+.045*grain;
   gl_FragColor=vec4(vec3(tone)*.5,.5);
  `)
 }
 return m
}
function texturePaper(slot){
 const grain=document.createElement('canvas')
 grain.width=grain.height=160
 const g=grain.getContext('2d'),paper=g.createImageData(160,160)
 for(let i=0;i<paper.data.length;i+=4){
  paper.data.fill(255*Math.random(),i,i+3);paper.data[i+3]=255
 }
 g.putImageData(paper,0,0)
 slot.closest('dialog').style.setProperty('--grain','url('+grain.toDataURL()+')')
}
function makeView(scene,f,i,button){
 const pivot=group(scene),angle=yaw[i]+.135
 const center=f.geometry.boundingBox.getCenter(new T.Vector3())
 const attr=f.geometry.attributes.position
 let radius=0,top=-Infinity,bottom=Infinity
 // Measure the projected silhouette, including the props, before fitting to a cell.
 const a=Math.cos(angle),b=Math.sin(angle)
 for(let j=0;j<attr.count;j++){
  const x=attr.getX(j)-center.x,z=attr.getZ(j)-center.z
  radius=Math.max(radius,x*x+z*z)
  const up=cos*attr.getY(j)-sin*(a*z-b*x)
  top=Math.max(top,up);bottom=Math.min(bottom,up)
 }
 radius=Math.sqrt(radius)
 // A contact patch follows the specific shoe or support shapes as the toy turns.
 const size=radius*2+.26
 const map=tex(128,128,(ctx,w,h)=>{
  const mask=document.createElement('canvas')
  mask.width=w;mask.height=h
  const c=mask.getContext('2d')
  c.fillStyle='#182331'
  for(let j=0;j<attr.count;j++){
   const y=attr.getY(j)
   if(y>.115)continue
   const x=(attr.getX(j)-center.x)*w/size,z=(attr.getZ(j)-center.z)*h/size
   c.globalAlpha=.8*(1-y/.115)**3
   c.fillRect(61+x,61+z,6,6)
  }
  for(const [blur,alpha] of [[7,.38],[2,.58]]){
   ctx.filter='blur('+blur+'px)';ctx.globalAlpha=alpha;ctx.drawImage(mask,0,0)
  }
 })
 const contact=flat(pivot,light(0xffffff,{map,transparent:true,depthWrite:false}),0,.001,0,size,size)
 contact.rotation.x=-Math.PI/2;contact.renderOrder=1
 const toy=mesh(pivot,f.geometry,f.material,-center.x,0,-center.z)
 return {pivot,button,angle,radius,top,bottom,toy,contact,speed:0}
}
export function gallery(r,figs,environment,slot,cards,preview){
 const canvas=r.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,70)
 const marker=document.createComment('stage')
 scene.environment=environment
 scene.environmentIntensity=.58
 camera.position.set(0,30*sin,30*cos);camera.lookAt(0,0,0)
 const key=add(scene,new T.DirectionalLight(0xffedd4,2.83),-10,16,6)
 add(scene,new T.DirectionalLight(0xfff7e4,1.41),2,3,-4)
 key.castShadow=true
 key.target=add(scene,new T.Object3D(),0,.37,0)
 key.shadow.mapSize.set(2048,2048)
 key.shadow.bias=-.00013;key.shadow.normalBias=.003
 const floor=flat(scene,new T.ShadowMaterial({color:0x273343,opacity:.23,transparent:true,depthWrite:false}),0,-.002,0,60,60)
 floor.rotation.x=-Math.PI/2
 texturePaper(slot)
 const frost=uncollected()
 const table=group(scene)
 const views=cards.map((button,i)=>makeView(table,figs[i],i,button))
 let grab=null,dirty=true,attached=false,columns=6
 const clamp=T.MathUtils.clamp
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let angle=0,zoom=1,panX=0,panY=0,w=0,h=0,unit=1,start=0,entry=false
 const fingers=new Map()
 let fitTurn=()=>1
 let pinch=null,lastTap=null,ignoreClicks=false,label=10,caption=100,prevZoom=null
 function center(){
  panX=panY=angle=0;zoom=1;entry=false;dirty=true
 }
 function constrain(){
  const x=.5*w*Math.max(0,zoom-.9)
  const y=.5*h*Math.max(0,zoom-.9)
  panX=zoom<=1?0:clamp(panX,-x,x);panY=zoom<=1?0:clamp(panY,-y,y)
 }
 function magnify(value,x=w/2,y=h/2){
  entry=false
  const z=clamp(value,.78,2.55)
  panX=(panX+w/2-x)*z/zoom+x-w/2
  panY=(panY+h/2-y)*z/zoom+y-h/2
  zoom=z;constrain();dirty=true
 }
 function zoomKey(key){if(key==='0')center();else magnify(zoom*(key==='-'?1/1.22:1.22))}
 function projectTable(){
  const t=entry?clamp((performance.now()-start)/1350,0,1):1
  const turn=angle-.074*(1-t*t*(3-2*t))
  if(t===1)entry=false
  table.rotation.y=turn
  // Leave a border for the outer names as the long diagonal swings toward the edge.
  const size=zoom*fitTurn(turn)
  camera.zoom=size
  const dx=-panX/(unit*size),dy=panY/(unit*size)
  camera.left=dx-w/(2*unit);camera.right=dx+w/(2*unit)
  camera.top=dy+h/(2*unit);camera.bottom=dy-h/(2*unit)
  camera.updateProjectionMatrix()
  const ca=Math.cos(turn),sa=Math.sin(turn)
  const factor=unit*size
  if(prevZoom!==size){
   const scale=Math.min(1.32,size)
   slot.style.setProperty('--label',label*scale+'px')
   slot.style.setProperty('--caption',caption*scale+'px')
   prevZoom=size
  }
  // Project the same world-space anchor for the mesh, pointer target and caption.
  for(const v of views){
   const {pivot,button}=v,p=pivot.position
   const x=w/2+panX+(ca*p.x+sa*p.z)*factor
   const y=h/2+panY+((ca*p.z-sa*p.x)*sin-v.offset)*factor
   const style=button.style
   style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
   if(v.prevZoom!==size){
    style.width=v.width*factor+'px';style.height=v.height*factor+'px'
    style.setProperty('--baseline',((v.height+v.silhouette-v.gap)*.5*factor+Math.min(7,4.8*size))+'px')
    v.prevZoom=size
   }
  }
 }
 let initialized=false
 function attach(){
  for(const v of views){
   v.toy.material=v.button.disabled?frost:figs.paint
   v.contact.material.opacity=v.button.disabled?.46:1
  }
  canvas.before(marker);slot.prepend(canvas)
  attached=true
  if(!initialized){entry=!reduceMotion.matches;initialized=true;start=performance.now()}
  resize()
 }
 function resize(){
  if(!attached)return
  w=slot.clientWidth;h=slot.clientHeight
  if(!w||!h)return
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(4.5e6/(w*h))))
  r.setSize(w,h,false)
  columns=w/h<.88?4:w/h>2.13?8:6
  const rows=views.length/columns
  // Turn the whole grid on its horizontal plane, then fit all four projected corners.
  // Preserve room below the vinyls for upright, localized names.
  const tilt=columns===4?.103:columns===8?.157:.221
  const ca=Math.cos(tilt),sa=Math.sin(tilt)
  const dy=1.3,dx=dy*T.MathUtils.clamp((w/h)*(rows/columns),.725,1.27)
  const spanX=columns*dx*ca+(rows-1)*dy*sa/sin
  const spanY=rows*dy*ca+(columns-1)*dx*sa*sin
  unit=Math.min((columns===4?.932:.867)*w/spanX,.926*h/spanY)
  fitTurn=turn=>{
   const a=Math.abs(tilt+turn)
   if(a<=tilt)return 1
   const c=Math.cos(a),s=Math.sin(a)
   return Math.min(1,spanX/(columns*dx*c+(rows-1)*dy*s/sin),spanY/(rows*dy*c+(columns-1)*dx*s*sin))
  }
  constrain()
  key.position.set(-Math.min(8.1,Math.max(4,(dx-.6)*8)),16,6.2)
  label=clamp(Math.min(w,h)*.016,Math.min(10.5,Math.max(8.5,unit*.17)),Math.max(9,Math.min(14,unit*.19)))
  const hasWrap=document.documentElement.lang==='en'&&dx*unit<label*10
  const gap=Math.min(.515,(label*(hasWrap?2.26:1.2)+6)/unit)
  caption=Math.max(55,dx*unit*.955)
  prevZoom=null
  const extent=Math.hypot(columns*dx,rows*dy/sin)*.5+.85
  Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:45})
  key.shadow.camera.updateProjectionMatrix()
  views.forEach((item,i)=>{
   const {pivot,radius,top,bottom}=item
   const row=Math.floor(i/columns),col=i%columns
   const u=(col+.5-columns/2)*dx,v=(row+.5-rows/2+lift[i]*.39)*dy
   const x=u*ca+v*sa/sin
   const y=v*ca-u*sa*sin
   const scale=Math.min((dy*.884-gap)/(top-bottom),dx*.406/radius)
   const anchor=y-gap/2+(top+bottom)*.5*scale
   pivot.position.set(x,0,anchor/sin);pivot.scale.setScalar(scale)
   Object.assign(item,{width:Math.min(.88*dx,2*radius*scale+.24),height:dy*.885,
    silhouette:(top-bottom)*scale,gap,offset:anchor-y,prevZoom:null})
  })
  dirty=true
 }
 function render(dt=0){
  if(!attached)return
  for(const v of views){
   if(Math.abs(v.speed)<.03)continue
   v.angle+=dt*v.speed;v.speed*=Math.exp(-5*dt);dirty=true
  }
  if(!dirty&&!entry)return
  projectTable()
  for(const v of views)v.pivot.rotation.y=v.angle
  r.shadowMap.needsUpdate=true
  r.render(scene,camera)
  dirty=false
 }
 function detach(){
  if(!attached)return
  attached=false;grab=pinch=lastTap=null;fingers.clear();ignoreClicks=false
  for(const v of views)v.speed=0
  marker.replaceWith(canvas);canvas.style.cursor='grab'
 }
 const point=e=>{const b=slot.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
 function pair(){
  const [a,b]=fingers.values()
  return {distance:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
 }
 slot.addEventListener('wheel',e=>{
  e.preventDefault()
  const p=point(e),d=e.deltaMode?e.deltaY*18:e.deltaY
  magnify(zoom*Math.exp(-clamp(d*(e.ctrlKey?.008:.00165),-.5,.5)),p.x,p.y)
 },{passive:false})
 slot.addEventListener('pointerdown',e=>{
  if(e.button!==0||fingers.size>=2)return
  const p=point(e),button=e.target.closest('button:enabled')
  // Capture on the button for native tap activation, or on the tabletop for empty space.
  ;(button||slot).setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,p)
  if(fingers.size===2){
   pinch=pair();grab=null;ignoreClicks=true;lastTap=null;return
  }
  const v=views[cards.indexOf(button)]
  if(v)v.speed=0
  ignoreClicks=false
  grab={id:e.pointerId,v,start:p,prev:p,t:e.timeStamp,rotation:v?v.angle:angle,
   pan:!v&&zoom>1.01&&!e.shiftKey,panX,panY,speed:0,drag:false}
 })
 slot.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId))return
  const p=point(e)
  fingers.set(e.pointerId,p)
  if(pinch&&fingers.size===2){
   const next=pair()
   magnify(zoom*next.distance/pinch.distance,pinch.x,pinch.y)
   panX+=next.x-pinch.x;panY+=next.y-pinch.y;constrain();pinch=next;return
  }
  if(!grab||grab.id!==e.pointerId)return
  const g=grab,dx=p.x-g.start.x,dy=p.y-g.start.y
  if(Math.hypot(dx,dy)>5)g.drag=ignoreClicks=true
  if(!g.drag)return
  entry=false
  if(g.v){
   const scale=Math.PI*1.1/(g.v.width*unit*camera.zoom)
   g.v.angle=g.rotation+dx*scale
   g.speed=clamp((p.x-g.prev.x)*scale*1000/Math.max(12,e.timeStamp-g.t),-6,6)
  }else if(g.pan){
   panX=g.panX+dx;panY=g.panY+dy;constrain()
  }else{
   // Table turns are deliberately restrained to keep the back row in view.
   const max=columns===4?.13:columns===8?.18:.25
   angle=clamp(g.rotation+(dx/w-dy/h*.24)*.86,-max*1.6,max*.55)
  }
  dirty=true;g.prev=p;g.t=e.timeStamp
 })
 function release(e){
  if(!fingers.delete(e.pointerId))return
  if(pinch)pinch=null
  if(!grab||grab.id!==e.pointerId)return
  const g=grab;grab=null
  if(e.type!=='pointerup')return
  if(g.drag&&g.v&&!reduceMotion.matches&&e.timeStamp-g.t<90)g.v.speed=g.speed
  if(!g.v&&!g.drag){
   const tap=point(e)
   if(lastTap&&e.timeStamp-lastTap.t<350&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<24){center();lastTap=null}
   else lastTap={...tap,t:e.timeStamp}
  }else lastTap=null
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])slot.addEventListener(name,release)
 cards.forEach((button,i)=>{
  button.onclick=e=>{if(!button.disabled&&(!ignoreClicks||e.detail===0))preview(i)}
  button.addEventListener('focus',()=>{
   if(button.matches(':focus-visible')&&!fingers.size&&zoom>1.01)center()
  })
  button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')ignoreClicks=false})
 })
 return {attach,resize,render,detach,zoomKey,get columns(){return columns}}
}
