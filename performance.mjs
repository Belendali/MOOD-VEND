import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
for(let file of process.argv.slice(2).length?process.argv.slice(2):['index.html']){
 const p=await b.newPage({viewport:{width:1440,height:910},deviceScaleFactor:1,offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
 await p.addInitScript(()=>{
   const original=WebGL2RenderingContext.prototype.drawElements
   window.indexCount=0;window.calls=0
   WebGL2RenderingContext.prototype.drawElements=function(mode,n,...args){
     window.indexCount+=n;window.calls++
     return original.call(this,mode,n,...args)
   }
   const observer=new MutationObserver((_,o)=>{
     if(document.querySelector('#loader.done')){window.readyAt=performance.now();o.disconnect()}
   })
   observer.observe(document,{attributes:true,subtree:true,attributeFilter:['class']})
 })
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#loader.done',{state:'attached'})
 await p.waitForTimeout(720)
 const sample=async(sec,move=false)=>await p.evaluate(async([s,move])=>{
   const cvs=document.querySelector('canvas')
   let t=0,prev=0,a=[]
   let result=await new Promise(done=>{
     function tick(ts){
       if(!t){t=ts}
       else a.push(ts-prev)
       prev=ts
       if(move) cvs.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:720+Math.sin((ts-t)*.003)*155,clientY:460,bubbles:true}))
       if(ts-t>=s*1000){
         done({fps:+(a.length*1000/(ts-t)).toFixed(1),p95:+a.toSorted((a,b)=>a-b)[Math.floor(a.length*.95)].toFixed(1),over33:a.filter(v=>v>33.4).length,frames:a.length,triangles:Math.round(window.indexCount/3),draws:window.calls})
       }else{window.indexCount=0;window.calls=0;requestAnimationFrame(tick)}
     }
     requestAnimationFrame(tick)
   })
   if(!result.draws)throw Error('No rendered frames in sample')
   return result
 },[sec,move])
 console.log(file,'load ms',await p.evaluate(()=>Math.round(window.readyAt)),await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 console.log(await p.evaluate(()=>performance.getEntriesByType('mark').map(m=>[m.name,Math.round(m.startTime)])))
 console.log('wide',await sample(2.8))
 await p.mouse.move(720,460);await p.mouse.down()
 console.log('drag',await sample(3.5,true))
 await p.mouse.move(881,460);await p.mouse.up()
 const transition=sample(1.96)
 const {x,y}=await p.locator('#guideCursor').boundingBox()
 await p.mouse.click(x,y)
 console.log('approach',await transition)
 await p.waitForSelector('body[data-step="coin"][data-busy="false"]')
 console.log('coin',await sample(2.8))
 if(errors.length)throw Error(errors[0])
 await p.close()
}
}finally{await b.close()}
