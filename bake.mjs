import {figure,shelfFigure} from './src/figures.mjs'
import {MeshBVH} from 'three-mesh-bvh'
import * as T from 'three'
import fs from 'node:fs'
function occlude(geo){
 const bvh=new MeshBVH(geo,{maxLeafTris:6})
 let {normal:n,position:p}=geo.attributes,ao=new Uint8Array(p.count),r=new T.Ray(),a=new T.Vector3(),b=a.clone(),d=a.clone(),t=a.clone()
 const samples=34
 let hemi=Array.from({length:samples},(_,j)=>{let y=(j+.5)/samples,s=Math.sqrt(1-y);return [s*Math.sin(j*2.4),s*Math.cos(j*2.4),Math.sqrt(y)]})
 for(let i=0;i<p.count;i++){
  a.fromBufferAttribute(n,i).normalize()
  t.set(0,0,1);if(Math.abs(a.z)>.97)t.set(0,1,0)
  b.crossVectors(a,t).normalize()
  d.crossVectors(a,b).normalize()
  r.origin.fromBufferAttribute(p,i).addScaledVector(a,.00045)
  let sum=0
  for(let [x,y,z] of hemi){
   r.direction.copy(a).multiplyScalar(z).addScaledVector(b,x).addScaledVector(d,y)
   let h=bvh.raycastFirst(r,T.DoubleSide,.00012,.158)
   if(h)sum+=Math.exp(-h.distance*17)
  }
  ao[i]=Math.round(255*Math.max(.175,Math.pow(1-.96*sum/samples,1.45)))
 }
 return ao
}
const low=process.argv[2]==='--shelf'
const ids=process.argv.slice(low?3:2)
for(let i of (ids.length?ids.map(Number):Array.from({length:24},(_,i)=>i))){
 console.time('sculpt '+i)
 const a=occlude((low?shelfFigure:figure)(i).geometry)
 fs.writeFileSync('src/'+i+(low?'.low':'.ao'),a)
 console.timeEnd('sculpt '+i)
}
