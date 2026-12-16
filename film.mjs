import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import os from 'node:os'
const folder=fs.mkdtempSync(os.tmpdir()+'/mvend-')
const fps=24,duration=28,total=fps*duration
const b=await chromium.launch({channel:'chrome',headless:true})
const page=await b.newPage({viewport:{width:1280,height:800}})
let errors=[]
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,680));errors.push(e.text())}})
page.on('pageerror',e=>{console.log(e);errors.push(String(e))})
await page.addInitScript(()=>{
 // Only the movie starts with a partly collected set. F03 is already owned.
 localStorage.setItem('mood-vend.collection.v1','[1,4,8,10,17,19,21]')
 const samples=new OfflineAudioContext(2,44100*28,44100)
 window.mvSound=samples
 window.AudioContext=class{
  get sampleRate(){return samples.sampleRate}
  createBuffer(...args){return samples.createBuffer(...args)}
  createBufferSource(){return samples.createBufferSource()}
  get destination(){return samples.destination}
  get currentTime(){return window.mvTime/1000}
  createGain(){return samples.createGain()}
  createOscillator(){return samples.createOscillator()}
  resume(){}
 }
 let callbacks=[]
 window.mvTime=0
 Object.defineProperty(performance,'now',{value:()=>window.mvTime})
 window.requestAnimationFrame=cb=>callbacks.push(cb)
 window.tick=async t=>{
  window.mvTime=t
  const current=callbacks;callbacks=[]
  for(let f of current){f(t);await Promise.resolve()}
 }
})
await page.goto(pathToFileURL('index.html').href)
await page.waitForFunction(()=>document.querySelector('#loader.done')!==null,null,{polling:80})
await page.addStyleTag({content:'#loader{display:none!important}button{transition:none!important;outline:none!important}'})
await page.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}));Math.random=()=>.476})
const video=spawn(ffmpeg.path,['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',folder+'/film.mp4'],{stdio:['pipe','ignore','inherit']})
try{
for(let f=0;f<total;f++){
 const t=f*1000/fps
 await page.evaluate(async ([f,t])=>{
   const $=s=>document.querySelector(s)
   // Sample at 48 Hz so the 24 fps export does not simulate a slow GPU.
   if(f)await window.tick(t-1000/48)
   await window.tick(t)
   if([27,100,164,271].includes(f)){
    if($('#guideCursor').hidden)throw Error('Inactive controls at '+t)
    $('#guideCursor').click()
   }
   const drag=(el,start,end,x,y)=>{
    if(f<start||f>end)return
    if(f===start)el.setPointerCapture=()=>{}
    const event=f===start?'pointerdown':f===end?'pointerup':'pointermove'
    el.dispatchEvent(new PointerEvent(event,{pointerId:9,clientX:x,clientY:y,bubbles:true,button:0}))
   }
   const ease=(a,b)=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,(f-a)/(b-a)))))*.5
   if(f===310){
     if(document.body.dataset.step!=='tear'||$('#guideCursor').hidden)throw Error('Missing pull tab')
     const tip=$('#guideCursor').getBoundingClientRect()
     window.startTab=[tip.left,tip.top]
   }
   if(f>=310&&f<=341){
    const u=ease(310,343)
    drag($('#stage'),310,341,window.startTab[0]+620*u,window.startTab[1]-81*u)
   }
   if(f===387&&!document.body.classList.contains('show'))throw Error('Box failed to open')
   drag($('#stage'),395,441,363+62*(1-Math.cos((f-395)/46*Math.PI*2)),427)
   if(f===458)$('#viewAll').click()
   if(f>=495&&f<=520){
    drag($('#models'),495,520,190-167*ease(495,520),351)
   }
   if(f>=517&&f<545){
    const b=$('#cards').children[17].getBoundingClientRect()
    $('#models').dispatchEvent(new WheelEvent('wheel',{clientX:b.x+b.width/2,clientY:b.y+b.height/2,deltaY:-410*(ease(516,544)-ease(517,545))}))
   }
   if(f>=548&&f<=577){
    const slot=$('#cards').children[17],b=slot.getBoundingClientRect()
    drag(slot,548,577,b.x+b.width*(.5-.84*ease(548,577)),b.y+b.height/2)
   }
   if(f===581)$('#bookLanguage').click()
   if(f===588){
    const model=$('#cards').children[17]
    if(model.disabled)throw Error('F03 is locked')
    model.click()
   }
   if(f===646)$('#back').click()
   if(f===649)window.dispatchEvent(new KeyboardEvent('keydown',{key:'0'}))
   for(const a of document.getAnimations()){
    if(['tap','ripple','pullRight'].includes(a.animationName)){
     a.pause();a.currentTime=t%(a.animationName==='pullRight'?1100:1650)
    }
   }
 },[f,t])
 if(errors.length)throw Error('Render failed')
 const data=await page.screenshot({type:'jpeg',quality:95,timeout:12000})
 if(!video.stdin.write(data))await once(video.stdin,'drain')
 if(f%48===0)console.log('Rendered',f,'of',total)
}
video.stdin.end()
if((await once(video,'exit'))[0]!==0) throw Error('Encoder failure')
const pcm=await page.evaluate(async ()=>{
 const a=await window.mvSound.startRendering()
 const stereo=new Float32Array(a.length*2)
 for(let i=0;i<2;i++){
  const ch=a.getChannelData(i)
  for(let j=0;j<a.length;j++)stereo[2*j+i]=ch[j]
 }
 const x=new Uint8Array(stereo.buffer)
 let s='';for(let j=0;j<x.length;j+=8192)s+=String.fromCharCode(...x.subarray(j,j+8192))
 return btoa(s)
})
fs.writeFileSync(folder+'/audio.raw',Buffer.from(pcm,'base64'))
execFileSync(ffmpeg.path,['-v','error','-y','-i',folder+'/film.mp4','-f','f32le','-ar','44100','-ac','2','-i',folder+'/audio.raw','-c:v','copy','-c:a','aac','-b:a','192k','-af','volume=2','-movflags','+faststart','preview/MOOD-VEND.mp4'])
// Frame-aligned cuts for auditioning the mechanism and inspecting the tear.
for(const [name,start,frames] of [['mechanics',98,165],['tear',258,162]]){
 execFileSync(ffmpeg.path,['-v','error','-y','-ss',String(start/fps),'-i','preview/MOOD-VEND.mp4','-t',String(frames/fps),'-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','preview/'+name+'.mp4'])
}
console.log('Done')
fs.rmSync(folder,{recursive:true})
}finally{video.stdin.end();await b.close()}
