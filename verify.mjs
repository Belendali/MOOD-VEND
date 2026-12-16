import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({offline:true,viewport:{width:1440,height:910}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
 const acquired=[1,4,8,10,13,17,19,21]
 await p.addInitScript(ids=>{
   const key='mood-vend.collection.v1'
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(ids))
   // Read the final frame before WebGL discards the drawing buffer.
   const draw=WebGL2RenderingContext.prototype.drawElements
   WebGL2RenderingContext.prototype.drawElements=function(...args){
    draw.apply(this,args)
    if(!document.querySelector('#book[open]')||this.getParameter(this.FRAMEBUFFER_BINDING)||window.pendingRead)return
    window.pendingRead=true
    queueMicrotask(()=>{
     window.pendingRead=false
     const {drawingBufferWidth:w,drawingBufferHeight:h}=this
     const pixels=new Uint8Array(w*h*4)
     this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,pixels)
     const b=this.canvas.getBoundingClientRect()
     window.samples=Array.from(document.querySelectorAll('#cards button'),o=>{
      const r=o.getBoundingClientRect()
      const x=Math.floor((r.x+r.width*.5-b.x)*w/b.width)
      const y=Math.floor((b.bottom-r.y-r.height*.27)*h/b.height)
      const i=(y*w+x)*4
      return Array.from(pixels.slice(i,i+4))
     })
    })
   }
 },acquired)
 const t=Date.now()
 await p.goto(pathToFileURL('index.html').href)
 await p.waitForSelector('#loader.done',{state:'attached'})
 console.log('Ready',Date.now()-t)
 await p.waitForTimeout(570)
 const series='ABCDEFGH'
 // Hit each character in the default framing and then release the selection via its matching physical button.
 for(let k=0;k<8;k++){
   const row=Math.floor(k/2),right=k%2
   for(let j=0;j<2;j++){
    await p.mouse.click([549,627,711,793][2*right+j],228+row*107)
    assert.equal(await p.locator('body').getAttribute('data-series'),series[k], 'Shelf '+k+' • '+j)
    await p.mouse.click(874+right*49,491+row*33)
    assert.equal(await p.locator('body').getAttribute('data-series'),'','Panel '+k)
   }
 }
 console.log('All 16 shelf positions and 8 controls passed')
 // Each drag rotates only its own full-detail model. A tap opens the same ID.
 await p.click('#collection')
 await p.mouse.move(10,10)
 await p.waitForTimeout(1550)
 await p.screenshot({path:'preview/collection.png'})
 const cards=p.locator('#cards button')
 assert.equal(await cards.count(),24)
 const samples=await p.evaluate(()=>window.samples)
 console.log('Head sample alpha',samples.map(a=>a[3]))
 for(const [i,pixel] of samples.entries()){
  if(acquired.includes(i))assert.equal(pixel[3],255)
  else{
   assert.ok(Math.abs(pixel[3]-127.5)<1,'Half alpha for '+i+' '+pixel)
   assert.equal(pixel[0],pixel[1]);assert.equal(pixel[0],pixel[2])
  }
 }
 assert.equal(await p.locator('#cards button:disabled').count(),24-acquired.length)
 assert.ok((await cards.allInnerTexts()).every(name=>name.length>1&&!/^[A-H]0[1-3]$/i.test(name)))
 const first=await cards.nth(0).boundingBox()
 await p.mouse.move(40,415);await p.mouse.down()
 await p.mouse.move(238,430,{steps:8});await p.mouse.up()
 await p.waitForTimeout(150)
 const turned=await cards.nth(0).boundingBox()
 assert.ok(Math.abs(turned.y-first.y)>25)
 await p.mouse.move(720,455);await p.mouse.wheel(0,-190)
 await p.waitForTimeout(280)
 const zoomed=await cards.nth(0).boundingBox()
 assert.ok(zoomed.width>first.width*1.25)
 await p.mouse.move(30,556);await p.mouse.down();await p.mouse.move(30,476,{steps:5});await p.mouse.up()
 await p.waitForTimeout(180)
 assert.ok((await cards.nth(0).boundingBox()).y<zoomed.y-50)
 await p.keyboard.press('0')
 await p.waitForTimeout(180)
 assert.ok(Math.abs((await cards.nth(0).boundingBox()).y-first.y)<.03)
 console.log('Names, table rotation, zoom, pan and reset passed')
 const lock=await cards.nth(12).boundingBox()
 const x0=lock.x+lock.width/2,y0=lock.y+lock.height/2
 await p.mouse.click(x0,y0)
 await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+38,y0,{steps:4});await p.mouse.up()
 assert.equal(await p.locator('#book[open]').count(),1)
 assert.equal(await cards.nth(12).evaluate(b=>{b.click();b.focus();return b===document.activeElement}),false)
 await p.keyboard.press('ArrowRight')
 assert.ok(await cards.nth(1).evaluate(b=>b===document.activeElement))
 await p.keyboard.press('ArrowRight')
 assert.ok(await cards.nth(4).evaluate(b=>b===document.activeElement))
 await p.locator('#close').focus()
 const rect=await cards.nth(13).boundingBox()
 const y=rect.y+rect.height/2,x=rect.x+rect.width/2
 const shots=async()=>Promise.all([12,13,14].map(async i=>{
   const {x,y,width,height}=await cards.nth(i).boundingBox()
   return p.screenshot({clip:{x:Math.round(x+.18*width),y:Math.round(y+.1*height),width:Math.floor(.64*width),height:Math.floor(.63*height)}})
 }))
 const before=await shots()
 await p.mouse.move(x,y);await p.mouse.down()
 await p.mouse.move(x+rect.width*.44,y,{steps:12})
 await p.waitForTimeout(120);await p.mouse.up()
 const after=await shots()
 const delta=await p.evaluate(async images=>{
   const read=async src=>{
    const img=new Image();img.src='data:image/png;base64,'+src;await img.decode()
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,img.width,img.height).data
   }
   const frames=await Promise.all(images.map(read))
   return frames.slice(0,3).map((a,i)=>{
    const b=frames[i+3];let count=0
    for(let k=0;k<a.length;k+=4)if(Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2])>15)count++
    return count/(a.length/4)
   })
 },[...before,...after].map(buf=>buf.toString('base64')))
 console.log('Changed fraction per model',delta)
 assert.ok(delta[1]>.15&&delta[0]<.01&&delta[2]<.01)
 await p.mouse.click(x,y)
 assert.equal(await p.innerText('#sticker'),'E02')
 await p.click('#back')
 await p.waitForSelector('#book[open]')
 await p.keyboard.press('Escape')
 await p.waitForSelector('body > #stage')
 assert.equal(await p.innerText('#score'),'8/24')
 console.log('Independent rotation, tap, return and escape passed')
 await p.evaluate(()=>localStorage.setItem('mood-vend.collection.v1',JSON.stringify(Array.from({length:24},(_,i)=>i))))
 await p.reload()
 await p.waitForSelector('#loader.done',{state:'attached'})
 await p.waitForTimeout(600)
 await p.click('#collection');await p.mouse.move(10,10);await p.waitForTimeout(1550)
 await p.screenshot({path:'preview/complete.png'})
 await p.click('#close')
 let report=await p.evaluate(async()=>{
  const $=s=>document.querySelector(s),frame=()=>new Promise(r=>requestAnimationFrame(r)),out=[]
  for(let i=0;i<24;i++){
   if(i===0)$('#collection').click()
   if(!$('#models > canvas')?.getContext('webgl2'))throw Error('Missing live model viewer')
   const card=$('#cards').children[i]
   if(!card.classList.contains('got')||card.disabled||card.textContent.includes('✓'))throw Error('Album state '+i)
   $('#cards').children[i].click()
   await frame()
   const item=$('#sticker').textContent
   if($('#title').getBoundingClientRect().right>innerWidth)throw Error('title: '+item)
   out.push(item)
   $('#back').click()
  }
  $('#close').click()
  return [out,$('#score').textContent]
 })
 for(const [width,height] of [[1118,804],[844,390],[390,844],[320,568],[768,1024],[1920,1080]]){
   await p.setViewportSize({width,height})
   await p.click('#collection')
   await p.waitForTimeout(120)
   const good=await cards.evaluateAll(nodes=>nodes.every(b=>{
    const r=b.getBoundingClientRect()
    return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
     document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('button')===b
   }))
   assert.ok(good,'Hit area in bounds '+width+'x'+height)
   await p.click('#close')
 }
 console.log(report)
 assert.equal(new Set(report[0]).size,24);assert.equal(report[1],'24/24')
 assert.deepEqual(errors,[])
}finally{await b.close()}
