import {opening} from './opening.mjs'
import {gallery} from './gallery.mjs'
import {copy} from './locale.mjs'
import {performanceFor} from './reactions.mjs'
import * as T from 'three'
import {stage,frame,views} from './stage.mjs'
import {payment} from './payment.mjs'
import {V,PI,TAU} from './shape.mjs'
import {pop} from './ink.mjs'
import {cx,cy,ky,bx,by} from './vendor.mjs'
import {sets,stories,english,code,letters} from './catalog.mjs'
import {audio,sfx,toggle,machineSound,dial,resetDial} from './sound.mjs'
const $=id=>document.getElementById(id),canvas=$('stage'),book=$('book'),mobile=()=>innerWidth/innerHeight<=.9
const storageKey='mood-vend.collection.v1'
let collected=new Set()
try{collected=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(i=>stories[i]))}catch{}
performance.mark("init")
const {r,scene,camera:cam,machine:m,resize,adapt,cam:studioCam,prize,holder,base,figs}=stage(canvas)
performance.mark("cabinet")
const pay=payment(scene),ray=new T.Raycaster(),pointer=new T.Vector2()
const clamp=(a,l=0,h=1)=>Math.min(h,Math.max(l,a)),ease=p=>p*p*(3-2*p),out=p=>1-(1-p)**3
let unpack=null,autoTear=0
const languageKey='mood-vend.language.v1'
let lang='en'
try{if(localStorage.getItem(languageKey)==='zh')lang='zh'}catch{}
let ui=copy[lang]
let display=null
let selection=-1,state='wide',busy=false,chosen=0,looking=false,seen=false,returnToBook=false
let cameraKey='wide',pose=views.wide.slice(),az=0,el=0,rot=0,pitch=0,spin=0,grab=null,slide=0,turn=0
let lastTime=performance.now(),clock=0,reaction=null,toyWidth=.8
function updateScore(){
 $('score').textContent=collected.size+'/'+stories.length
 $('bookCount').textContent=collected.size+' / '+stories.length
}
const cursor=$('guideCursor')
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let arrival=reducedMotion?.matches?null:{time:0,orbit:true}
function endArrival(reset=false){
 if(!arrival)return
 arrival=null
 if(reset)pose=views.wide.slice()
 cursor.style.opacity=''
}
// The orbit leads the push, then the framing settles on the original wide shot.
// Scale both frustum limits so the push is visible even on tall phone screens.
function advanceArrival(dt){
 if(!arrival)return
 if(!grab)arrival.time+=dt
 const t=clamp(arrival.time/2.35)
 if(t>=1||reducedMotion?.matches){endArrival(true);return}
 const arc=arrival.orbit?1-ease(clamp(t/.9)):0
 const distance=1-ease(clamp((t-.045)/.955))
 const [x,y,z,h,yaw,tilt,w]=views.wide
 const pan=.055+.955*clamp((innerWidth/innerHeight-.65)/.9)
 pose[0]=x-pan*arc
 pose[1]=y-.32*distance+.135*Math.sin(PI*t)**2
 pose[2]=z
 pose[3]=h*(1+.31*distance)
 pose[4]=yaw+.368*arc
 pose[5]=tilt-.127*arc
 pose[6]=w*(1+.31*distance)
 cursor.style.opacity=document.activeElement===cursor?'1':String(ease(clamp((t-.64)/.26)))
}
function actionLabel(){
 const active=state==='wide'&&selection>=0
 cursor.setAttribute('aria-label',(active?ui.sets[selection]+' · ':'')+(ui.action[state]||ui.next))
 document.body.dataset.series=selection<0?'':letters[selection]
}
function pick(k,beep=true){
 selection=k;actionLabel()
 if(beep)sfx('select')
 for(let i=0;i<sets.length;i++){
 let enabled=i===selection
 m.buttons[i].label.position.z=enabled?.336:.343
 m.trays[i].edge.material.color.set(enabled?0xffbc0f:0xf6e2bd)
 m.buttons[i].led.color.set(enabled?0xa1ffd2:0x385553)
 m.buttons[i].ob.position.z=enabled?.295:.302
 }
}
function controls(){
 const home=state==='wide'
 document.body.dataset.step=state
 document.body.dataset.busy=String(busy)
 cursor.hidden=busy||looking||book.open
 if(!cursor.hidden&&cursor.style.transform)placeCursor()
 $('back').hidden=busy||home||state==='tear';$('collection').hidden=busy||!home
 $('viewAll').hidden=returnToBook
 $('back').setAttribute('aria-label',looking&&returnToBook?ui.return:ui.back)
 $('reveal').hidden=$('rotate').hidden=!looking
 $('studio').hidden=!looking&&state!=='tear'
 document.body.classList.toggle('show',looking)
 canvas.setAttribute('aria-label',book.open?$('guide').textContent:looking?ui.rotate+ui.stories[chosen][0]:home?ui.browse:ui.tip[state])
 actionLabel();updateScore()
}
const cards=stories.map((_,i)=>{
 const b=document.createElement('button')
 b.append(document.createElement('small'))
 $('cards').append(b)
 return b
})
function labelCards(){
 $('guide').textContent=collected.size?ui.guide:ui.empty
 cards.forEach((b,i)=>{
  const got=collected.has(i),name=ui.stories[i][0]
  b.disabled=!got
  b.classList.toggle('got',got)
  b.setAttribute('aria-label',name+' · '+(got?ui.got:ui.missing))
  b.firstChild.textContent=name
 })
}
function album(){
 if(busy||book.open)return
 endArrival(true)
 grab=null;reaction?.settle()
 display??=gallery(r,figs,prize.environment,$('models'),cards,preview)
 labelCards()
 book.showModal();controls()
 display.attach();display.render();sfx('select')
}
function dismiss(){
 display?.detach()
 book.close();resize();controls()
}
function preview(i){
 if(!book.open||!collected.has(i))return
 dismiss();sfx('select');showToy(i,true)
}
function toyCopy(){
 const i=chosen,k=Math.floor(i/3)
 $('title').textContent=ui.stories[i][0]
 $('quote').textContent=ui.stories[i][1]
 $('sticker').textContent=code(i);$('setName').textContent=ui.sets[k]
 $('en').textContent='MOOD VEND   /   '+english[k]
 $('stamp').textContent=returnToBook?ui.got:seen?ui.repeat:ui.new
 $('again').textContent=returnToBook?ui.another:ui.again
 $('viewAll').textContent=ui.view
}
// Reuse the same control within the native modal while the rest of the page is inert.
const bookLanguage=$('language').cloneNode(true)
bookLanguage.id='bookLanguage'
$('bookTitle').after(bookLanguage)
function applyLanguage(){
 ui=copy[lang]
 document.documentElement.lang=ui.html;document.title=ui.title
 for(const button of [$('language'),bookLanguage]){
  button.title=ui.language
  button.setAttribute('aria-label',ui.language)
 }
 $('collectionLabel').textContent=$('bookLabel').textContent=ui.collection
 $('collection').setAttribute('aria-label',ui.collection)
 $('close').setAttribute('aria-label',ui.close);$('sound').setAttribute('aria-label',ui.sound)
 $('rotateHint').textContent=ui.hint
 if(book.open){labelCards();display.resize()}
 if(looking)toyCopy()
 controls()
}
$('language').onclick=bookLanguage.onclick=()=>{
 lang=lang==='en'?'zh':'en'
 try{localStorage.setItem(languageKey,lang)}catch{}
 applyLanguage();sfx('tick')
}
$('sound').onclick=()=>{$('sound').setAttribute('aria-pressed',String(toggle()));sfx('select')}
$('collection').onclick=$('viewAll').onclick=()=>album()
$('close').onclick=dismiss
book.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
function setState(s,lock=false){
 if(s!=='studio'){reaction?.settle();reaction=null}
 state=s;looking=s==='studio';busy=lock;grab=null;canvas.style.cursor='grab';controls()
}
function run(ms,fn){
 return new Promise(resolve=>{
 const start=performance.now()
 function step(t){const p=clamp((t-start)/ms);fn(p);if(p===1)resolve();else requestAnimationFrame(step)}
 requestAnimationFrame(step)
 })
}
function move(k,time){
 // A tap mid-entry continues to the coin from the current camera position.
 endArrival()
 let from=pose.slice(),to=views[k],prevAz=az,prevEl=el
 cameraKey=k
 return run(time,p=>{
  let t=ease(p);az=prevAz*(1-t);el=prevEl*(1-t)
  pose=to.map((x,i)=>i===3?Math.exp(Math.log(from[i])*(1-t)+Math.log(x)*t):x*t+from[i]*(1-t))
  if(k==='coin'){pose[4]-=.102*Math.sin(t*PI);pose[1]+=.197*Math.sin(t*PI)}
  if(k==='chute')pose[3]+=.691*Math.sin(t*PI)
 })
}
function reset(){
 m.hatch.rotation.x=0;m.crank.rotation.z=.668;m.parcel.reset();autoTear=0
 m.indicator.color.set(0xa1ffd2)
 pay.coin.visible=pay.hand.visible=false
 slide=0;turn=0;resetDial()
}
async function home(toBook=false){
 if(busy)return
 const wasModel=looking
 setState('wide',true);reset()
 if(wasModel){az=el=0;pose=views.wide.slice();cameraKey='wide'}
 else await move('wide',985)
 setState('wide');if(toBook)album()
}
$('back').onclick=()=>home(looking&&returnToBook)
$('again').onclick=async()=>{
 if(returnToBook)pick(Math.floor(chosen/3))
 await home();approach()
}
async function approach(){
 if(busy||state!=='wide')return
 audio();sfx('select');setState('wide',true)
 reset()
 await move('coin',1390)
 pay.coin.visible=pay.hand.visible=true
 await run(423,p=>{pay.place(0,0,0,0,mobile());let a=(1-out(p));for(let o of [pay.hand,pay.coin])o.position.add(V(a*.58,-a*1.332,a*.37))})
 setState('coin')
}
async function insert(){
 if(busy||state!=='coin')return
 audio();setState('coin',true)
 let s=slide
 await run(526*(1-s)+92,p=>{slide=s+(1-s)*ease(p);pay.place(slide,0,0,0,mobile())})
 let touching=false,paid=false
 await run(603,p=>{
  let v=ease(clamp(p/.62));pay.place(1,v,ease(clamp((p-.23)/.77))*1.5,0,mobile())
  if(!touching&&v>=.17){touching=true;machineSound('slot')}
  if(!paid&&v>.51){machineSound('coin');paid=true;m.indicator.color.set(0xffb525)}
 })
 pay.hand.visible=pay.coin.visible=false
 await move('twist',644)
 setState('twist')
}
function rotateGrip(v){
 const next=clamp(v)
 dial(turn,next)
 turn=next;m.crank.rotation.z=.668-turn*TAU
}
async function vend(){
 if(busy||state!=='twist')return
 setState('twist',true);audio()
 const start=turn
 await run(899*(1-start)+91,p=>rotateGrip(start+(1-start)*ease(p)))
 const pool=stories.map((_,i)=>i).filter(i=>selection===-1||Math.floor(i/3)===selection),fresh=pool.filter(i=>!collected.has(i))
 const choices=fresh.length?fresh:pool
 chosen=choices[Math.floor(Math.random()*choices.length)]
 m.setBox(Math.floor(chosen/3));m.indicator.color.set(0xa1ffd2)
 machineSound('release')
 await move('chute',1180)
 machineSound('flap')
 await run(384,p=>{m.hatch.rotation.x=-1.669*ease(p)})
 m.drop.visible=true;machineSound('fall')
 let landed=false,bounced=false
 await run(805,p=>{
  const a=clamp(p/.502),rebound=clamp((p-.502)/.498),phase=rebound*1.95
  const y=1.303-.355*a*a+.063*Math.abs(Math.sin(phase*PI))*(1-rebound)
  if(!landed&&a===1){
   landed=true;machineSound('land')
   // A suspended tab may resume after both collisions.
   if(phase>=1)bounced=true
  }
  if(!bounced&&phase>=1){bounced=true;machineSound('bounce')}
  m.drop.position.set(bx+.182*(1-out(p)),y,-.227+ease(p)*.474)
  m.drop.rotation.set(-.12*Math.sin(p*PI),.143+.233*(1-ease(p)),-.104*(1-p)*Math.cos(9*p))
 })
 setState('chute')
}
function frameStudio(offset=1){
 const small=mobile(),a=innerWidth/innerHeight
 const h=small?Math.max(2.56,toyWidth*1.17/a):Math.max(1.48,toyWidth*2.24/a)
 studioCam.position.set(0,.75,h/(2*Math.tan(PI/15)))
 studioCam.lookAt(0,.49,0)
 studioCam.setViewOffset(innerWidth,innerHeight,small?0:innerWidth*.21*offset,small?innerHeight*.162*offset:0,innerWidth,innerHeight)
}
function prepareToy(i){
 const bounds=figs[i].geometry.boundingBox
 // H03's feet extend well past the ring. Centre the turning axis between
 // the heel of the float and the toes, without moving the machine samples.
 base.position.z=i===23?-(bounds.max.z+bounds.min.z)/2:0
 toyWidth=2*Math.max(bounds.max.x,-bounds.min.x,bounds.max.z+base.position.z,-bounds.min.z-base.position.z)
 const k=Math.floor(i/3)
 document.body.style.setProperty('--accent',pop[k])
 document.body.style.setProperty('--wash',['#e5b578','#e5a4a3','#96c9bb','#adcced','#c8aedb','#f5bc8e','#f3b3bd','#bee098'][k])
}
async function unbox(){
 if(busy||state!=='chute')return
 setState('tear',true);sfx('tick')
 prepareToy(chosen)
 unpack??=opening({r,scene,cam,prize,studioCam,holder,base,figs,m,frameStudio})
 unpack.start(chosen)
 await run(840,p=>unpack.arrive(p))
 autoTear=performance.now()+1550
 setState('tear')
}
async function tear(){
 if(busy||state!=='tear')return
 autoTear=0
 setState('tear',true)
 const from=unpack.progress
 await run(940*(1-from)+60,p=>{
  const u=ease(p)
  unpack.pull(from+(1-from)*(u+.004*Math.sin(64*u)*Math.sin(PI*u)))
 })
 sfx('snap')
 let opened=false
 await run(1470,p=>{
  unpack.open(p)
  if(!opened&&p>.19){opened=true;sfx('open')}
 })
 unpack.rest()
 seen=collected.has(chosen);collected.add(chosen)
 try{localStorage.setItem(storageKey,JSON.stringify([...collected]))}catch{}
 showToy(chosen,false)
}
function showToy(i,fromBook){
 chosen=i;returnToBook=fromBook
 base.clear();base.add(figs[i]);spin=0;pitch=0;rot=fromBook?-.15:-.49
 reaction?.settle()
 reaction=performanceFor(figs[i],i);reaction.play()
 prepareToy(i)
 toyCopy()
 setState('studio')
 if(!fromBook)spin=1.8
}
function action(){
 if(busy||book.open)return
 ;({wide:approach,coin:insert,twist:vend,chute:unbox,tear})[state]?.()
}
cursor.onclick=action
const project=(x,y,z)=>{let a=V(x,y,z).project(cam);return {x:innerWidth*(1+a.x)/2,y:innerHeight*(1-a.y)/2}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function guidePoint(){
 if(state==='tear')return unpack.tab()
 if(state==='coin')return project(...pay.coin.localToWorld(V(.076,-.046,.019)).toArray())
 if(state==='twist')return project(...m.crank.localToWorld(V(.226,0,.205)).toArray())
 if(state==='chute')return project(...m.drop.localToWorld(V(.216,-.089,.36)).toArray())
 return project(cx,cy,.405)
}
function placeCursor(){
 const p=guidePoint()
 cursor.style.transform='translate3d('+p.x+'px,'+p.y+'px,0)'
}
function hit(e){
 const point={x:e.clientX,y:e.clientY},p=guidePoint()
 // Keep the whole glove tappable on small screens, including the cuff.
 const u=clamp(.053*Math.min(innerHeight,innerWidth),35,51)
 const onGuide=dist(point,p)<=23||dist(point,{x:p.x+u*.48,y:p.y+u*.4})<=u*.55
 if(onGuide)return sets.length
 if(state==='tear')return dist(point,p)<Math.max(54,.22*unpack.width())?sets.length:-1
 const near=(x,y,z,radius)=>dist(point,project(x,y,z))<=Math.max(25,dist(project(x,y,z),project(x,y+radius,z)))
 if(state==='coin')return near(...pay.coin.position.toArray(),.214)||near(cx,cy,.4,.3)?sets.length:-1
 if(state==='twist')return near(cx,ky,.48,.46)?sets.length:-1
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,cam)
 if(state==='chute'){
  // Ignore the hidden hands and paper particles between successive openings.
  return ray.intersectObject(m.drop,true).some(({object})=>{
   for(let o=object;o!==m.drop;o=o.parent)if(!o.visible)return false
   return true
  })?sets.length:-1
 }
 if(near(cx,cy,.38,.36)||near(cx,ky,.4,.416))return sets.length
 for(let j=0;j<sets.length;j++)if(ray.intersectObject(m.trays[j],false).length||ray.intersectObject(m.buttons[j].ob,false).length)return j
 return -1
}
canvas.addEventListener('pointerdown',e=>{
 if(busy||grab||book.open||e.button!==0)return
 const j=looking?-1:hit(e)
 if(!looking&&state!=='wide'&&j<0)return
 audio();canvas.setPointerCapture(e.pointerId)
 cursor.hidden=true
 let middle=project(cx,ky,.584),angle=Math.atan2(e.clientY-middle.y,e.clientX-middle.x)
 let pos=project(...pay.coin.position.toArray()),to=project(cx,cy,.388)
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,t:e.timeStamp,az,el,pitch,rot,middle,angle,to,pos,j}
 if(state==='tear'){autoTear=0;grab.width=unpack.width();grab.peel=unpack.progress}
 spin=0;canvas.style.cursor='grabbing'
})
canvas.addEventListener('pointermove',e=>{
 if(book.open)return
 if(!grab){
  if(!busy&&!looking&&e.pointerType==='mouse')canvas.style.cursor=hit(e)>=0?'pointer':state==='wide'?'grab':'default'
  return
 }
 if(grab.id!==e.pointerId||busy)return
 let dx=e.clientX-grab.x,dy=e.clientY-grab.y
 if(state==='wide'){
  // Hand over the current angle to the drag without snapping to the end pose.
  if(arrival?.orbit&&Math.hypot(dx,dy)>=9){
   grab.az+=pose[4]-views.wide[4];grab.el+=pose[5]-views.wide[5]
   arrival.orbit=false
  }
  az=clamp(grab.az-1.67*dx/innerWidth,-.772,.48);el=clamp(grab.el+dy/innerHeight*.86,-.139,.259)
 }else if(state==='coin'){
  let {to,pos}=grab,xx=to.x-pos.x,yy=to.y-pos.y
  slide=clamp((dx*xx+dy*yy)/(xx*xx+yy*yy))
 }else if(state==='twist'){
  let {middle}=grab,a=Math.atan2(e.clientY-middle.y,e.clientX-middle.x)
  rotateGrip(turn+Math.atan2(Math.sin(a-grab.angle),Math.cos(a-grab.angle))/TAU);grab.angle=a
 }else if(state==='tear'){
  unpack.pull(Math.max(unpack.progress,grab.peel+Math.max(0,dx-.18*dy)/grab.width))
 }else if(looking){
  let scale=TAU/Math.min(640,innerWidth)
  rot=grab.rot+dx*scale;pitch=clamp(grab.pitch+dy*.006,-.474,.434)
  spin=clamp((e.clientX-grab.prev)*scale*1000/Math.max(10,e.timeStamp-grab.t),-7,7)
  grab.prev=e.clientX;grab.t=e.timeStamp
 }
})
function release(e){
 if(!grab||e.pointerId!==grab.id)return
 const g=grab;grab=null;canvas.style.cursor='grab';cursor.hidden=busy||looking||book.open
 if(busy)return
 let click=Math.hypot(e.clientX-g.x,e.clientY-g.y)<9
 if(state==='wide'&&click){
 if(g.j>=0&&g.j<sets.length)pick(selection===g.j?-1:g.j)
 if(g.j===sets.length)approach()
 }else if(state==='coin'&&(click||slide>.58))insert()
 else if(state==='twist'&&(click||turn>.28))vend()
 else if(state==='chute'&&click)unbox()
 else if(state==='tear')tear()
 else if(looking&&click){spin=0;reaction?.play();sfx('tick')}
 else if(looking&&e.timeStamp-g.t>120)spin=0
}
canvas.addEventListener('pointerup',release)
function cancelGrab(){if(state==='tear'&&!busy)autoTear=performance.now()+540;grab=null;spin=0;cursor.hidden=busy||looking||book.open}
canvas.addEventListener('pointercancel',cancelGrab)
canvas.addEventListener('lostpointercapture',()=>{if(grab)cancelGrab()})
window.addEventListener('keydown',e=>{
 if(book.open){
  if(!e.metaKey&&!e.ctrlKey&&['+','=','-','0'].includes(e.key)){
   e.preventDefault();display.zoomKey(e.key);return
  }
  if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   if(!collected.size)return
   const i=cards.indexOf(document.activeElement),cols=display.columns,rows=cards.length/cols
   const vertical=e.key==='ArrowUp'||e.key==='ArrowDown'
   const dir=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
   const order=vertical?Array.from({length:cards.length},(_,k)=>(k%rows)*cols+Math.floor(k/rows)):cards.map((_,j)=>j)
   let k=i<0?(dir>0?-1:0):order.indexOf(i)
   for(let step=0;step<order.length;step++){
    k=(k+dir+order.length)%order.length
    if(!cards[order[k]].disabled){cards[order[k]].focus();break}
   }
  }
  return
 }
 if(e.key==='Escape'&&!busy){if(state==='tear'){tear();return}if(looking||state!=='wide')home(looking&&returnToBook);else {endArrival(true);az=0;el=0}}
 if((e.key===' '||e.key==='Enter')&&document.activeElement?.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();action()}
 if(!busy&&state==='wide'&&letters.includes(e.key.toUpperCase())&&e.key.length===1){const k=letters.indexOf(e.key.toUpperCase());pick(k===selection?-1:k)}
 if(looking&&e.key===' ')reaction?.play()
 if(looking&&['ArrowLeft','ArrowRight'].includes(e.key))rot+=e.key==='ArrowLeft'?-.23:.23
})
window.addEventListener('resize',()=>book.open?display.resize():resize())
function render(t){
 requestAnimationFrame(render)
 const elapsed=(t-lastTime)/1000,dt=Math.min(.068,elapsed);lastTime=t;clock+=dt
 if(document.hidden)return
 if(book.open){display.render(dt);return}
 if(unpack?.active){
  unpack.render()
  if(!cursor.hidden)placeCursor()
  if(!busy&&!grab&&autoTear&&performance.now()>=autoTear)tear()
  return
 }
 adapt(elapsed,looking)
 if(looking){
  if(!grab){rot+=spin*dt;spin*=Math.exp(-dt*4.16)}
  holder.rotation.set(pitch,rot+.093*Math.sin(clock*.96),0,'YXZ')
  reaction?.step(dt)
  frameStudio()
  r.shadowMap.needsUpdate=true;r.render(prize,studioCam)
 }else{
  if(!busy&&state==='coin'){if(!grab)slide*=Math.exp(-dt*13);pay.place(slide,0,0,Math.sin(clock*2.7)*.012,mobile())}
  if(!busy&&state==='twist'&&!grab&&turn>.00001)rotateGrip(turn*Math.exp(-dt*11))
  if(arrival)advanceArrival(Math.max(0,dt))
  const drift=state==='wide'&&!busy&&!reducedMotion?.matches
  const a=drift ? .018*Math.sin(clock*.54) : 0
  frame(cam,pose,az+a,el)
  r.render(scene,cam)
  if(!cursor.hidden)placeCursor()
 }
}
pick(-1,false);applyLanguage()
advanceArrival(0)
frame(cam,pose)
async function start(){
 // Submit the cabinet materials for parallel compilation before the first visible frame.
 performance.mark("compile")
 try{await r.compileAsync(scene,cam)}catch(e){console.warn('预加载材质',e.message)}
 performance.mark("compiled")
 r.render(scene,cam)
 placeCursor()
 performance.mark("rendered")
 r.shadowMap.autoUpdate=false
 $('loader').classList.add('done')
 lastTime=performance.now()
 requestAnimationFrame(render)
}
start()
