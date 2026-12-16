import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(...v)=>new T.Vector3(...v), PI=Math.PI, TAU=PI*2
// Only reduce curve tessellation during synchronous construction of display copies.
export let shelfMode=false
export function forShelf(create){
 const previous=shelfMode
 shelfMode=true
 try{return create()}finally{shelfMode=previous}
}
const mats=new Map(),cache=new Map()
export function mat(c,r=.39,m=0,o={}){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})}
function cached(k,fn){if(!cache.has(k)) cache.set(k,fn());return cache.get(k)}
export function add(g,obj,x=0,y=0,z=0){if(g)g.add(obj);obj.position.set(x,y,z);return obj}
export const group=(g,...p)=>add(g,new T.Group(),...p)
export function mesh(g,geo,c,...p){
 if(!c?.isMaterial){if(!mats.has(c))mats.set(c,mat(c));c=mats.get(c)}
 const a=add(g,new T.Mesh(geo,c),...p);a.castShadow=a.receiveShadow=true;return a
}
export function box(g,c,x,y,z,w,h,d,r=0,s=3){if(shelfMode)s=Math.max(1,Math.round(.4*s));return mesh(g,cached('b'+[w,h,d,r,s],()=>r?mergeVertices(new RoundedBoxGeometry(w,h,d,s,r)):new T.BoxGeometry(w,h,d)),c,x,y,z)}
export function ball(g,c,x,y,z,w,h=w,d=w,n=24){
 if(shelfMode)n=Math.max(8,Math.round(n*.51))
 const a=mesh(g,cached('s'+n,()=>new T.SphereGeometry(1,n,Math.floor(n*.72))),c,x,y,z); a.scale.set(w,h,d);return a
}
export function drum(g,c,x,y,z,rt,rb,h,n=48){if(shelfMode)n=Math.max(10,Math.round(.44*n));return mesh(g,cached('d'+[rt,rb,h,n],()=>new T.CylinderGeometry(rt,rb,h,n)),c,x,y,z)}
export function disk(g,c,x,y,z,r,h,n=48){let a=drum(g,c,x,y,z,r,r,h,n);a.rotation.x=PI/2;return a}
export function ring(g,c,x,y,z,r,t,n=48){const m=shelfMode?6:10;if(shelfMode)n=Math.max(12,Math.round(.47*n));return mesh(g,cached('r'+[r,t,n,m],()=>new T.TorusGeometry(r,t,m,n)),c,x,y,z)}
export function path(g,c,r,ps,n=18,sides=8,cap=true){
 if(shelfMode){n=Math.max(6,Math.round(.55*n));sides=Math.max(5,Math.round(.7*sides))}
 const curve=new T.CatmullRomCurve3(ps.map(p=>V(...p)))
 if(cap)for(let p of [ps[0],ps.at(-1)]) ball(g,c,...p,r,r,r,10)
 return mesh(g,new T.TubeGeometry(curve,n,r,sides,false),c)
}
export function lathe(g,c,x,y,z,points,n=48){
 if(shelfMode)n=Math.max(12,Math.round(.5*n))
 return mesh(g,new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a,b)),n),c,x,y,z)
}
// Rolled rubber cupsole, with a recessed welt and tread following the toe contour.
export function sole(g,c,base,z,w,d){
 const p=group(g,0,base,z)
 const outer=lathe(p,c,0,0,0,[[0,.006],[w*.84,.006],[w*.938,.01],[w*.995,.019],
  [w,.03],[w,.048],[w*.977,.052],[w,.056],[w*.972,.064],[w*.906,.071],[0,.071]],36)
 outer.scale.z=d/w
 if(!shelfMode)for(let j=-2;j<=2;j++){
  const span=w*(1.36-.102*j*j)
  box(p,c,0,.005,j*d*.295,span,.01,.025,.004,1)
 }
 return p
}
// Each section of a limb is swept perpendicular to the centre line. Radius is independent of curvature.
export function limb(g,c,points,n=25,N=18) {
 if(shelfMode){n=Math.max(9,Math.round(n*.6));N=Math.max(8,Math.round(N*.55))}
 const line=new T.CatmullRomCurve3(points.map(p=>V(...p.slice(0,3))))
 const rad=new T.CatmullRomCurve3(points.map((p,i)=>V(i,p[3],0)),false,'catmullrom')
 let tangent=line.getTangent(0),b=Math.abs(tangent.z)<.9?V(0,0,1):V(0,1,0),a=V(),pos=[],ix=[]
 for(let j=0;j<=n;j++){
  const t=j/n,p=line.getPoint(t),r=Math.max(.0001,rad.getPoint(t).y);tangent=line.getTangent(t)
  a.crossVectors(b,tangent).normalize();b.crossVectors(tangent,a).normalize()
  for(let i=0;i<N;i++){
   let u=i*TAU/N,v=p.clone().addScaledVector(a,r*Math.cos(u)).addScaledVector(b,r*Math.sin(u));pos.push(...v.toArray())
   if(j){let k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,l,k+N,k+N,l,l+N)}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals()
 return mesh(g,geo,c)
}
// Bake the local transforms and paint into vertex attributes for one draw call per sculpture.
export function sculpture(root,material=mat(0xffffff,.36,0,{vertexColors:true})){
 const parts=[];let joint=null,nverts=0
 root.updateMatrixWorld(true)
 root.traverse(o=>{
 if(!o.isMesh)return
 let geo=o.geometry.clone().applyMatrix4(o.matrixWorld)
 for(let a of Object.keys(geo.attributes)) if(a!=='normal'&&a!=='position')geo.deleteAttribute(a)
 if(!geo.index) geo=mergeVertices(geo)
 let parent=o.parent
 while(parent&&!parent.userData.joint)parent=parent.parent
 if(parent){
   joint??={pivot:V(...parent.userData.joint).applyMatrix4(parent.matrixWorld),start:nverts,end:0}
   joint.end=nverts+geo.attributes.position.count
 }
 nverts+=geo.attributes.position.count
 let cols=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<cols.length;i+=3)o.material.color.toArray(cols,i)
 geo.setAttribute('color',new T.BufferAttribute(cols,3));parts.push(geo)
 })
 let geo=mergeGeometries(parts)
 const obj=mesh(null,geo,material);obj.headJoint=joint;return obj
}
