import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,mesh,V,PI,TAU} from './shape.mjs'
import {solid,circle,tex,face} from './ink.mjs'

const {clamp,lerp,smoothstep}=T.MathUtils
const bell=(v,c,w)=>Math.exp(-((v-c)**2)/(w*w))
const tone=(color,v)=>new T.Color(color).multiplyScalar(v)
const knit=0xf45a10,rust=0xba390d,gold=0xff8923,ivory=0xffe5aa
// Tile the two interlocking legs of each knitted stitch over the palm and fingers.
// The bump and colour samples use the same UVs, so the yarn stays attached in motion.
function yarn(bump){
 const map=tex(384,384,(c,w,h)=>{
  solid(c,bump?'#333':'#e4dacf',0,0,w,h)
  c.lineCap='round'
  for(let y=-1;y<=24;y++)for(let x=-1;x<=32;x++)for(const s of [-1,1]){
   const u=x*12+6,v=y*16
   for(const [l,a] of [[6.6,0],[4.9,1],[2.2,2]]){
    c.strokeStyle=(bump?['#474747','#9e9e9e','#e9e9e9']:['#e9e1da','#fffdf8','#fff'])[a]
    c.beginPath();c.moveTo(u-.5*s,v-2);c.quadraticCurveTo(u+s*5,v+4,u+s*3.8,v+12)
    c.lineWidth=l;c.stroke()
   }
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 if(bump)map.colorSpace=T.NoColorSpace
 return map
}
let materials,patchMaterial
function wardrobe(){
 if(materials)return materials
 const material=(roughness,options={})=>new T.MeshStandardMaterial({vertexColors:true,roughness,...options})
 materials={
  wool:material(.655,{map:yarn(false),bumpMap:yarn(true),bumpScale:.00185}),
  skin:material(.52),nail:material(.405),thread:material(.61,{side:T.DoubleSide})
 }
 return materials
}
// Loft a surface from successive sections. Share normals across the texture seam.
function sheet(rows,cols,sample,repeat=1,length=1,closed=true){
 const p=[],uv=[],color=[],ix=[],n=cols+1
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=j/rows,u=i/cols
  const [v,c]=sample(t,u)
  p.push(v.x,v.y,v.z);uv.push(repeat*u,length*t);color.push(c.r,c.g,c.b)
  if(i!==cols&&j!==rows){
   const a=j*n+i
   ix.push(a,a+n,a+1,a+1,a+n,a+n+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 const normals=geo.attributes.normal
 if(closed)for(let j=0;j<=rows;j++){
  const i=j*n,v=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,i+cols)).normalize()
  for(const k of [i,i+cols])normals.setXYZ(k,v.x,v.y,v.z)
 }
 return geo
}
// Parallel transport avoids an abrupt twist as the index curls over the pull tab.
function sweep(points,up=V(0,0,1),steps=40,softTip=false){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p.slice(0,3))))
 const radius=new T.CatmullRomCurve3(points.map(([x,y,z,r],i)=>V(i,r,0)),false,'catmullrom')
 const frames=[]
 let b=up.clone()
 for(let i=0;i<=steps;i++){
  const t=i/steps
  // Sample the joint over the width of the pad. A sharp bend in the last
  // millimetres must not turn the tip back through its own cross section.
  const k=softTip?Math.min(t,.745):t
  const span=softTip ? .265 : .092
  const tangent=curve.getPoint(Math.min(1,k+span)).sub(curve.getPoint(Math.max(0,k-span))).normalize()
  const a=V().crossVectors(tangent,b).normalize()
  b=V().crossVectors(a,tangent).normalize()
  const p=curve.getPoint(t)
  let r=radius.getPoint(t).y
  if(softTip&&t>.43){
   const tip=curve.getPoint(1),start=curve.getPoint(.5)
   const chord=tip.clone().sub(start)
   const q=clamp(p.clone().sub(start).dot(chord)/chord.lengthSq(),0,1)
   const amount=smoothstep(t,.43,.66)
   p.lerp(start.lerp(tip,q),amount)
   r=lerp(r,radius.getPoint(.5).y*Math.sqrt(Math.max(0,1-q*q)),amount)
  }
  frames.push({a,b,p,r:Math.max(.00002,r)})
 }
 return (t,u,offset=0)=>{
  const k=t*steps,j=Math.min(steps-1,Math.floor(k)),f=k-j
  const x=frames[j],y=frames[j+1],r=lerp(x.r,y.r,f)+offset
  const a=x.a.clone().lerp(y.a,f),b=x.b.clone().lerp(y.b,f)
  return x.p.clone().lerp(y.p,f).addScaledVector(a,r*Math.cos(TAU*u)).addScaledVector(b,r*Math.sin(TAU*u))
 }
}
function tube(root,points,color,r0,up,repeat=3){
 const at=sweep(points,up,28)
 const geo=sheet(28,28,(t,u)=>[at(t,u),tone(color,.77+.23*Math.sin(t*PI*.77))],repeat,r0)
 mesh(root,geo,wardrobe().wool)
 return at
}
function cord(root,pts,r,color,stitches=0){
 const c=new T.CatmullRomCurve3(pts)
 const geo=new T.TubeGeometry(c,stitches?stitches*6:Math.max(12,pts.length),r,6,false)
 const attr=geo.getAttribute('position'),col=new Float32Array(3*attr.count)
 for(let i=0;i<attr.count;i++){
  const a=Math.floor(i/7),k=stitches&&a%6<3?color[1]:stitches?color[0]:color
  new T.Color(k).toArray(col,i*3)
 }
 geo.setAttribute('color',new T.BufferAttribute(col,3))
 mesh(root,geo,wardrobe().thread)
}
const sequence=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function binding(root,at,r){
 const edge=sheet(16,48,(t,u)=>{
  const q=.776+.224*t,fold=Math.sin(PI*t)**.4
  const bump=r*(.013+.059*fold+.014*Math.cos(TAU*u*32)+.013*Math.cos(t*PI*4))
  const c=t<.19||t>.87?rust:t>.66?0xff9b36:gold
  return [at(q,u,bump),tone(c,.87+.13*fold)]
 },1, .115)
 mesh(root,edge,wardrobe().wool)
 // Roll the binding inwards until it meets the moving finger pad.
 mesh(root,sheet(7,48,(t,u)=>{
  const v=at(1,u,r*(.016-.34*t))
  v.lerp(at(.955,u,-.30*r),t**3)
  return [v,tone(t<.24?gold:rust,.95-.36*t)]
 }),wardrobe().thread)
 cord(root,sequence(48,f=>at(.846,f,r*.092)),r*.019,[rust,0xffca73],23)
}
function sleeve(root,points,up){
 const at=tube(root,points,knit,.53,up,1)
 binding(root,at,points.at(-1)[3])
}
// A slightly flattened fingertip, warmer near the pad and under the knitted hem.
function finger(points,up,withNail=false,softTip=withNail){
 const at=sweep(points,up,40,softTip)
 const main=sheet(40,32,(t,u)=>{
  const v=at(t,u,-.0018*bell(t,.337,.019))
  const c=new T.Color(0xffbe92).lerp(new T.Color(0xff997f),.43*smoothstep(t,.32,.89))
  c.multiplyScalar(1-.29*bell(t,.112,.096)-.084*bell(t,.34,.028))
  return [v,c]
 })
 if(!withNail)return [main]
 const nail=sheet(20,18,(t,u)=>{
  const z=(u-.5)*2,y=(t-.5)*2
  const d=.25+z*.077*(1-.23*y**4),q=.526+.14*y*(1-.19*z**4)
  const rise=.0001+.0036*(1-z*z)**.65*(1-y*y)**.65
  const c=new T.Color(0xffb39a).lerp(new T.Color(0xffdec0),.49*smoothstep(t,.57,.9)+.2*(1-t))
  return [at(q,d,rise),c.multiplyScalar(.98-.113*(z**8+y**8))]
 },1,1,false)
 return [main,nail]
}
function digit(root,points,up,withNail=false,softTip=withNail){
 finger(points,up,withNail,softTip).forEach((geo,i)=>mesh(root,geo,i?wardrobe().nail:wardrobe().skin))
}
function animatedDigit(root,poses,up,nail=false){
 const targets=poses.map(p=>finger(p,up,nail))
 const meshes=targets[0].map((geo,i)=>{
  for(const key of ['position','normal'])geo.morphAttributes[key]=targets.slice(1).map(parts=>parts[i].attributes[key])
  return mesh(root,geo,i?wardrobe().nail:wardrobe().skin)
 })
 if(poses.length===2)return k=>{for(const o of meshes)o.morphTargetInfluences[0]=k}
 return (twist,open)=>{
  for(const o of meshes){
   const w=o.morphTargetInfluences
   w[0]=(1-Math.abs(2*twist-1))*(1-open)
   w[1]=Math.max(0,twist*2-1)*(1-open)
   w[2]=open
  }
 }
}
function wrist(root,scale=1){
 const cuff=group(root);cuff.scale.setScalar(scale)
 const r=(t,a)=>{
  const edge=.008*bell(t,.115,.074)+.009*bell(t,.872,.06)-.022*(2*t-1)**8
  const rib=.0037*Math.cos(a*42)+.00075*Math.cos(a*84)
  return edge+rib
 }
 mesh(cuff,sheet(36,168,(t,u)=>{
  const a=TAU*u,b=r(t,a)
  const c=t<.06||t>.944?rust:(t>.23&&t<.42)||(t>.51&&t<.59)?ivory:knit
  return [V((.239+.014*t+b)*Math.cos(a),.158*t,(.167+.004*t+b)*Math.sin(a)),tone(c,.84+.16*Math.cos(a*42))]
 },3,.36),wardrobe().wool)
 mesh(cuff,sheet(6,72,(t,u)=>{
  const a=TAU*u
  return [V((.244-.157*t)*Math.cos(a),.157-.026*t*t,(.166-.094*t)*Math.sin(a)),tone(rust,.91-.46*t)]
 }),wardrobe().thread)
 for(const t of [.067,.915])cord(cuff,sequence(76,u=>{
  const a=TAU*u,b=r(t,a)+.004
  return V((.239+.014*t+b)*Math.cos(a),t*.158,(.167+.004*t+b)*Math.sin(a))
 }),.0045,gold)
 // Bottom fold turns inward, concealing the gap between the knit and the wrist.
 mesh(cuff,sheet(4,64,(t,u)=>{
  const a=TAU*u
  return [V((.131+t*.092)*Math.cos(a),.002-.004*Math.sin(PI*t),(.104+t*.047)*Math.sin(a)),tone(rust,.67+t*.27)]
 }),wardrobe().thread)
 return cuff
}
function forearm(root,points,up=V(0,0,1)){
 const at=sweep(points,up,32)
 mesh(root,sheet(32,40,(t,u)=>[at(t,u),tone(0xffb789,.68+.32*smoothstep(t,0,.215))]),wardrobe().skin)
}
function badgeMaterial(){
 if(patchMaterial)return patchMaterial
 const badge=tex(512,512,(c,w,h)=>{
  circle(c,256,256,255,'#bb3b0b');circle(c,256,256,239,'#ffedbc')
  c.strokeStyle='#e2772c';c.lineWidth=8;c.setLineDash([13,10]);c.beginPath();c.arc(256,256,212,0,TAU);c.stroke();c.setLineDash([])
  face(c,256,254,155,'#f04419','#ffefca',1)
 })
 patchMaterial=new T.MeshStandardMaterial({map:badge,alphaTest:.55,roughness:.65})
 return patchMaterial
}
// A single smooth back panel, curved over the knuckles and drawn in at the wrist.
function palmPanel(root){
 const {wool,thread}=wardrobe()
 function surface(t,u,h=0){
  const phase=u*TAU
  const x=Math.cos(phase),z=Math.sin(phase)
  const s=Math.sign(x)*Math.pow(Math.abs(x),.82)
  const f=1-.027*(1+Math.cos(24*t+3*s))*bell(t,.165,.092)
  const w=(.232+.081*smoothstep(t,.02,.46)-.031*t**4)*f
  const taper=1-.94*t**11
  const rx=.011*(1-t)-.018*t
  const depth=.153+.022*Math.sin(PI*t)
  const rz=.049*(1-t)-.019*t
  const y=-.306+.63*t-.131*Math.max(0,s)*t**2-.037*s*s*t**3
  return V(rx+s*(w+.57*h)*(1-.43*t**11),y,rz+Math.sign(z)*Math.abs(z)**.79*(depth*taper+h))
 }
 const geo=sheet(55,96,(t,u)=>{
  const rad=u*TAU
  const c=tone(knit,1-.28*bell(t,.056,.07)-.26*t**5-.09*Math.cos(rad)**4)
  return [surface(t,u),c]
 },3,1.28)
 mesh(root,geo,wool)
 mesh(root,sheet(6,64,(t,u)=>{
  const v=surface(1,u)
  return [v.lerp(V(-.003,.217,-.063),t),tone(knit,.77)]
 }),thread)
 for(const side of [-1,1]){
  const p=(f,o,h)=>surface(.063+f*.727,.25+side*(.168-.021*Math.sin(f*PI)+o),h)
  cord(root,sequence(38,f=>p(f,0,.002)),.006,rust)
  cord(root,sequence(38,f=>p(f,-.011,.004)),.0029,[knit,0xffbd68],24)
 }
 const hem=(f,offset,h)=>surface(.80-.075*Math.sin(PI*f)+offset,.081+.338*f,h)
 cord(root,sequence(48,f=>hem(f,0,.0035)),.005,rust)
 cord(root,sequence(48,f=>hem(f,-.023,.003)),.003,[knit,0xffc477],21)
 // The round twill patch follows the convex back, including its stitched border.
 const cx=-.006,cy=-.041,R=.118
 function patchPos(x,y,h){
  const t=clamp((y+.306)/.63,.1,.8)
  const p=surface(t,.25-Math.asin(clamp((x+.003)/.292,-1,1))/(2*PI))
  return V(x,y,p.z+h)
 }
 const panel=sheet(24,24,(t,u)=>{
  const x=(u-.5)*R*2,y=(.5-t)*R*2
  return [patchPos(cx+x,cy+y,.014),tone(0xffffff,1)]
 },1,1,false)
 const uv=panel.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setY(j,1-uv.getY(j))
 mesh(root,panel,badgeMaterial())
 for(const [r,h,d,c] of [[R-.003,.009,.008,rust],[R-.007,.015,.0047,ivory]])
  cord(root,sequence(72,u=>patchPos(cx+r*Math.cos(u*TAU),cy+r*Math.sin(u*TAU),h)),d,c)
}
// Keep the cloth, stitching and fixed finger pads in a few batches; only the
// two pinching fingertips need their own continuously interpolated poses.
function batch(root){
 root.updateWorldMatrix(true,true)
 const local=root.matrixWorld.clone().invert()
 for(const material of Object.values(wardrobe())){
  const parts=[],nodes=[]
  root.traverse(o=>{
   if(!o.isMesh||o.material!==material||o.morphTargetInfluences) return
   o.geometry.applyMatrix4(local.clone().multiply(o.matrixWorld))
   parts.push(o.geometry);nodes.push(o)
  })
  if(parts.length<2){
   if(parts.length===1){nodes[0].removeFromParent();mesh(root,parts[0],material)}
   continue
  }
  const combined=mergeGeometries(parts)
  if(!combined)throw Error('Incompatible glove surfaces')
  mesh(root,combined,material)
  nodes.forEach(o=>{o.removeFromParent();o.geometry.dispose()})
 }
}
function pinchingFingers(root,pinch){
 const thumbBase=[[.069,-.282,.115,.074],[.054,-.221,.104,.083],[.041,-.173,.101,.081]]
 const indexBase=[[.292,-.12,.009,.072],[.269,-.058,-.007,.074],[.235,.001,-.014,.073]]
 const thumb=tail=>{
  const chain=thumbBase.concat(tail)
  chain[2]=[lerp(.046,tail[0][0],.48),-.172,lerp(.104,tail[0][2],.52),.083]
  return chain
 }
 const index=tail=>indexBase.concat(tail)
 const front=V(.01,-.055,1)
 if(pinch){
  const holdThumb=animatedDigit(root,[
   thumb([[.008,-.144,.092,.08],[-.022,-.119,.097,.078],[-.044,-.093,.1,.071],[-.064,-.074,.105,.053],[-.078,-.062,.107,.031],[-.086,-.053,.11,0]]),
   thumb([[.026,-.121,.088,.081],[.014,-.077,.076,.078],[.009,-.044,.063,.072],[.007,-.019,.055,.055],[.009,.001,.051,.032],[.011,.01,.049,0]])
  ],front,true)
  const holdIndex=animatedDigit(root,[
   index([[.21,.064,-.028,.073],[.177,.109,-.035,.072],[.137,.137,-.049,.065],[.097,.152,-.055,.056],[.072,.157,-.056,.037],[.059,.16,-.06,0]]),
   index([[.183,.058,-.037,.072],[.132,.083,-.06,.07],[.085,.081,-.069,.064],[.056,.067,-.07,.056],[.031,.047,-.068,.036],[.019,.034,-.066,0]])
  ],V(.01,.25,1))
  return grip=>{holdThumb(grip);holdIndex(grip)}
 }
 // At the slot the index arcs over the token and the thumb rolls to its edge.
 // The last target lets the pads separate as the coin drops away.
 const moveThumb=animatedDigit(root,[
  thumb([[.028,-.125,.103,.083],[.024,-.087,.101,.081],[.024,-.061,.098,.072],[.025,-.036,.096,.056],[.028,-.021,.093,.035],[.03,-.014,.091,0]]),
  thumb([[.041,-.124,.093,.082],[.046,-.085,.089,.079],[.051,-.059,.086,.071],[.057,-.034,.082,.054],[.062,-.018,.079,.032],[.064,-.012,.077,0]]),
  thumb([[.058,-.128,.084,.082],[.07,-.089,.076,.08],[.077,-.064,.072,.074],[.084,-.039,.068,.054],[.089,-.024,.067,.032],[.091,-.018,.066,0]]),
  thumb([[.001,-.131,.091,.083],[-.021,-.097,.085,.079],[-.032,-.072,.081,.07],[-.042,-.054,.079,.054],[-.048,-.039,.077,.031],[-.05,-.033,.077,0]])
 ],front,true)
 const moveIndex=animatedDigit(root,[
  index([[.194,.059,-.038,.074],[.154,.093,-.069,.075],[.119,.104,-.082,.068],[.09,.102,-.091,.054],[.069,.097,-.094,.032],[.061,.094,-.095,0]]),
  index([[.181,.083,-.035,.074],[.118,.145,-.062,.075],[.062,.146,-.088,.068],[.027,.122,-.099,.054],[.006,.095,-.102,.033],[-.002,.083,-.104,0]]),
  index([[.162,.111,.008,.073],[.057,.179,.018,.072],[-.035,.164,.033,.069],[-.08,.116,.049,.065],[-.095,.083,.051,.042],[-.10,.067,.054,0]]),
  index([[.177,.095,.015,.073],[.117,.162,.03,.072],[.058,.185,.05,.068],[.018,.183,.053,.058],[-.012,.173,.055,.036],[-.025,.166,.054,0]])
 ],V(.02,.32,1),false)
 return (twist,release)=>{moveThumb(twist,release);moveIndex(twist,release)}
}
export function glove(root,pinch=false){
 const body=group(root,.444,-.42,.087)
 body.rotation.set(.03,.19,.48)
 palmPanel(body)
 const cuff=wrist(body)
 cuff.position.set(.005,-.425,.054)
 forearm(body,[[.004,-.36,.054,.148],[.008,-.439,.055,.161],[.048,-.68,.136,.187],[.157,-1.19,.412,.239],[.341,-1.96,.795,.303],[.62,-2.78,1.038,.35]])
 // The palm swells into the thumb saddle; the side seam follows the bend.
 const thumb=[[.349,-.521,.064,.106],[.221,-.456,.097,.132],[.129,-.376,.107,.124],[.079,-.291,.106,.111],[.058,-.239,.104,.097]]
 tube(root,[[.167,-.352,.03,.071],[.192,-.285,.012,.098],[.245,-.24,.01,.096],[.326,-.209,.009,.06]],knit,.42,V(0,0,1),1)
 sleeve(root,thumb)
 sleeve(root,[[.396,-.294,.062,.097],[.323,-.198,.043,.103],[.29,-.123,.013,.099],[.269,-.057,-.008,.089]])
 for(const [x,y,z,s] of [[.422,-.074,.027,1],[.564,-.151,.005,.96],[.675,-.262,-.014,.83]]){
  const knuckle=group(root,x,y,z);knuckle.scale.setScalar(s)
  sleeve(knuckle,[[.029,-.239,.015,.098],[.027,-.168,.027,.101],[.013,-.082,.022,.101],[0,-.032,-.033,.089]],V(.15,.41,1))
  digit(knuckle,[[.008,-.071,.012,.075],[0,-.031,-.033,.078],[-.014,-.018,-.096,.077],[-.055,-.044,-.156,.072],[-.095,-.112,-.183,.068],[-.117,-.167,-.172,.056],[-.125,-.19,-.16,.035],[-.129,-.199,-.15,0]],V(0,1,.5))
 }
 const pose=pinchingFingers(root,pinch)
 batch(root)
 return pose
}
export function support(parent){
 const hand=group(parent)
 const cuff=wrist(hand,.674)
 cuff.position.set(-.545,-.536,.226);cuff.rotation.set(-.48,-.17,-.714)
 forearm(hand,[[-.495,-.493,.20,.096],[-.588,-.604,.266,.113],[-.99,-.978,.547,.165],[-1.63,-1.57,.81,.225]],V(-.4,.5,.97))
 tube(hand,[[-.538,-.51,.211,.105],[-.452,-.421,.144,.169],[-.385,-.385,.003,.18],[-.33,-.396,-.125,.128],[-.302,-.413,-.186,.056]],knit,.968,V(.6,.9,.4),2)
 sleeve(hand,[[-.45,-.396,.176,.08],[-.461,-.319,.265,.104],[-.423,-.213,.355,.088],[-.383,-.182,.393,.075]],V(-.4,.07,1))
 digit(hand,[[-.413,-.202,.369,.063],[-.377,-.177,.396,.067],[-.344,-.158,.41,.068],[-.314,-.145,.418,.067],[-.29,-.134,.421,.06],[-.269,-.127,.422,.044],[-.255,-.122,.422,.023],[-.252,-.121,.422,0]],V(-.34,.23,1),true)
 for(let j=0;j<4;j++){
  const z=.224-j*.129,base=group(hand,0,0,z)
  const shift=-.038*Math.abs(j-1)
  sleeve(base,[[-.443,-.451,0,.08],[-.348,-.446,0,.082],[-.271,-.439,0,.075],[-.209+shift,-.422,0,.067]])
  digit(base,[[-.241+shift,-.427,0,.057],[-.197+shift,-.42,0,.062],[-.154+shift,-.417,0,.062],[-.12+shift,-.416,0,.061],[-.081+shift,-.415,0,.052],[-.057+shift,-.413,0,.034],[-.049+shift,-.412,0,0]],V(0,-1,.12),false,true)
 }
 batch(hand)
 return hand
}
