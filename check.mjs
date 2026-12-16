import fs from 'node:fs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
fs.mkdirSync('.drafts',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true})
const p=await b.newPage({viewport:{width:2400,height:2280}})
p.on('console',m=>console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log(e))
await p.goto(pathToFileURL('preview/check.html').href)
await p.waitForTimeout(600);await p.screenshot({path:'preview/24.png'})
await p.evaluate(()=>window.turn());await p.screenshot({path:'.drafts/angles24.png'})
await b.close()
