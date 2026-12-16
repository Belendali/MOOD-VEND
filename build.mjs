import fs from 'node:fs'
import {fontStyles} from './src/type.mjs'
import {deflateRawSync} from 'node:zlib'
import {samples,stories} from './src/catalog.mjs'
// Run one build in a short-lived process so offline exports need no long-lived service.
process.env.ESBUILD_WORKER_THREADS='0'
const {buildSync}=await import('esbuild')
const turnaround=process.argv.includes('--turnaround')
const preview=turnaround||process.argv.includes('--test')
const embedded=new Set(samples.flat())
const encode=f=>deflateRawSync(fs.readFileSync(f),{level:9}).toString('base64')
const ao=stories.map((_,i)=>encode('src/'+i+'.ao'))
const low=stories.map((_,i)=>!preview&&embedded.has(i)?encode('src/'+i+'.low'):null)
const result=buildSync({entryPoints:['src/'+(turnaround?'turnaround':preview?'review':'app')+'.mjs'],write:false,bundle:true,define:{LOW:JSON.stringify(low),AO:JSON.stringify(ao)},format:'iife',minify:true,legalComments:'inline',target:'es2020'})
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
fs.mkdirSync('preview',{recursive:true})
let page=preview?(turnaround?'<style>'+fontStyles()+'</style>':'')+'<body style="margin:0">@@':fs.readFileSync('src/page.html','utf8').replace('/* OFFLINE_FONTS */',()=>fontStyles())
fs.writeFileSync(turnaround?'.drafts/turnaround.html':preview?'preview/check.html':'index.html',page.replace('@@',()=>'<script>/*! '+license+' */\n'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'))
