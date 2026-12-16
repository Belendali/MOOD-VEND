import * as T from 'three'
import fs from 'node:fs'
import {deflateRawSync} from 'node:zlib'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {catalog,sets,code} from './src/catalog.mjs'
import validator from 'gltf-validator'
globalThis.AO=Array.from({length:24},(_,i)=>deflateRawSync(fs.readFileSync('src/'+i+'.ao')).toString('base64'))
globalThis.FileReader=class {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(data=>{this.result=data;this.onloadend()})}
}
const dir='models/'
fs.mkdirSync(dir,{recursive:true})
const full=new T.Scene(),all=catalog()
async function save(scene,name){
 const out=new Uint8Array(await new GLTFExporter().parseAsync(scene,{binary:true}))
 const v=await validator.validateBytes(out,{uri:name})
 console.log(name,out.length,v.issues.numErrors,'errors',v.issues.numWarnings,'warnings')
 if(v.issues.numErrors||v.issues.numWarnings){console.log(v.issues.messages.slice(0,2));if(v.issues.numErrors)throw Error(name)}
 fs.writeFileSync(dir+name+'.glb',out)
}
for(let k=0;k<sets.length;k++){
 const line=new T.Group()
 line.name=sets[k]
 full.add(line)
 for(let j=0;j<3;j++){
  const i=k*3+j,obj=all[i]
  obj.material.roughness=.41
  obj.material.name='Satin vinyl'
  obj.geometry.normalizeNormals()
  obj.scale.setScalar(.09)
  await save(obj,code(i))
  obj.position.set((j-1)*.107+(k%2-.5)*.369,0,(Math.floor(k/2)-1.5)*.151)
  line.add(obj)
 }
}
await save(full,'MOOD-VEND')
