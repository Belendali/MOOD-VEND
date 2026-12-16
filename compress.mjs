import fs from 'node:fs'
import {chromium} from 'playwright'
import {letters} from './src/catalog.mjs'
// Keep the originals. Only the smaller WebP copies are embedded in the offline viewer.
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({offline:true})
 for(const key of letters){
  const photo=fs.readFileSync('design/'+key+'.jpg')
  const url=await page.evaluate(async src=>{
   const img=new Image()
   img.src=src;await img.decode()
   const canvas=document.createElement('canvas')
   canvas.width=Math.min(img.width,1152)
   canvas.height=Math.round(canvas.width*img.height/img.width)
   const ctx=canvas.getContext('2d')
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(img,0,0,canvas.width,canvas.height)
   return canvas.toDataURL('image/webp',.83)
  },'data:image/jpeg;base64,'+photo.toString('base64'))
  if(!url.startsWith('data:image/webp;'))throw Error('WebP unavailable')
  const out=Buffer.from(url.split(',')[1],'base64')
  fs.writeFileSync('design/'+key+'.webp',out)
  console.log(key,photo.length,'=>',out.length)
 }
}finally{await browser.close()}
