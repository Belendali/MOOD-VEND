// Exercise the production Web Audio graph without playing through the speakers.
import {chromium} from 'playwright'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

const bundle=buildSync({entryPoints:['src/sound.mjs'],write:false,bundle:true,format:'iife',globalName:'sound'})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 for(const sampleRate of [44100,48000]){
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(async sr=>{
   let time=0
   const ctx=new OfflineAudioContext(2,8*sr,sr),events=[]
   window.AudioContext=class {
    get sampleRate(){return sr}
    get currentTime(){return time}
    get destination(){return ctx.destination}
    createBuffer(...args){return ctx.createBuffer(...args)}
    createGain(){return ctx.createGain()}
    createBufferSource(){
     const source=ctx.createBufferSource(),start=source.start.bind(source)
     source.start=t=>{events.push({buffer:source.buffer,delay:t-time});start(t)}
     return source
    }
   }
   const at=(t,action)=>{time=t;sound.machineSound(action)}
   at(0,'slot');at(.105,'coin')
   const first=events.length
   for(let i=1;i<=96;i++){
    time=1.2+i/96
    sound.dial((i-1)/96,i/96)
   }
   // The first movement hasn't crossed a tooth and only creates friction.
   const grind=events[first].buffer
   const teeth=()=>events.slice(first).filter(e=>e.buffer!==grind).length
   const forward=teeth()
   for(let i=1;i<=96;i++){
    time=2.5+i/96
    sound.dial(1-(i-1)/96,1-i/96)
   }
   const reverse=teeth()-forward
   at(3.8,'release');at(4.98,'flap');at(5.36,'fall');at(5.77,'land');at(5.98,'bounce')
   time=6.6
   const beforeFlick=teeth()
   sound.resetDial()
   sound.dial(0,.99)
   const flick=teeth()-beforeFlick
   time=6.78
   sound.toggle()
   const before=events.length
   at(7,'coin');sound.dial(.99,.1);at(7.2,'land')
   const muted=events.length===before
   const rendered=await ctx.startRendering()
   const left=rendered.getChannelData(0),right=rendered.getChannelData(1)
   function rms(a,b){
    let energy=0
    for(let i=Math.round(a*sr);i<Math.round(b*sr);i++)energy+=left[i]**2
    return Math.sqrt(energy/((b-a)*sr))
   }
   let peak=0,stereo=false
   for(let i=0;i<left.length;i++){
    peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
    if(Math.abs(left[i]-right[i])>.0001)stereo=true
   }
   return {forward,reverse,flick,muted,peak,stereo,delay:Math.max(...events.map(e=>e.delay)),
    dial:rms(1.2,2.2),back:rms(2.5,3.5),silent:rms(7,8),
    cues:[[0,.1],[.12,.66],[3.8,4.8],[4.98,5.36],[5.4,5.77],[5.77,5.96],[5.98,6.25]].map(([a,b])=>rms(a,b))}
  },sampleRate)
  assert.equal(result.forward,24)
  assert.equal(result.reverse,24)
  assert.ok(result.flick>0&&result.flick<=4&&result.delay<=.0521)
  assert.ok(result.muted&&result.silent===0)
  assert.ok(result.peak<1&&result.stereo&&result.cues.every(v=>v>.001))
  assert.ok(result.dial>result.back&&result.back>.001)
  console.log(sampleRate,'Hz, 24 clicks each direction, peak',result.peak.toFixed(3),'· passed')
  await page.close()
 }
}finally{await browser.close()}
