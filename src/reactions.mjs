import * as T from 'three'
// Per-toy neck movement: pitch, yaw, tilt, cycles, duration.
const movement=[
 [.126,-.24,-.07,2,.96],[.233,.041,.107,1,1.9],[-.048,.325,.138,2,1.66],
 [.086,-.125,.178,2,.92],[.133,.023,.118,1,1.409],[-.114,.177,-.052,3,1.16],
 [.12,.124,-.084,1,1.3],[.188,0,.151,1,1.892],[-.21,-.112,.091,1,1.273],
 [.081,.261,.196,2,1.313],[.095,-.306,.041,1,1.18],[-.065,-.248,-.146,2,1.163],
 [.148,.174,-.063,1,1.5],[.044,.182,.122,3,1.18],[-.127,-.074,-.129,1,2.188],
 [-.076,.256,-.086,1,1.141],[.097,-.159,.158,2,1.346],[.028,.024,-.021,3,.847],
 [.082,.124,-.117,1,1.44],[-.077,-.114,.131,2,1.191],[.164,.086,-.155,3,1.291],
 [.119,.002,.018,1,2.46],[-.113,.087,-.056,1,1.939],[.056,.129,.137,1,2.086]
]
export function performanceFor(obj,i){
 const {start,end,pivot}=obj.headJoint
 const {position,normal}=obj.geometry.attributes
 const p=position.array.slice(3*start,3*end),n=normal.array.slice(3*start,3*end)
 const [x,y,z,cycles,sec]=movement[i],rot=new T.Matrix4(),v=new T.Vector3()
 let t=sec,reset=true
 function set(rx,ry,rz){
  rot.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  for(let j=0;j<p.length;j+=3){
   v.fromArray(p,j).sub(pivot).applyMatrix4(rot).add(pivot).toArray(position.array,3*start+j)
   v.fromArray(n,j).applyMatrix4(rot).toArray(normal.array,3*start+j)
  }
  position.needsUpdate=normal.needsUpdate=true
 }
 function settle(){
  if(!reset){
   position.array.set(p,3*start);normal.array.set(n,3*start)
   position.needsUpdate=normal.needsUpdate=true;reset=true
  }
 }
 return {play(){t=0;reset=false},settle,step(dt){
  if(reset)return
  t+=dt
  if(t>=sec){settle();return}
  const q=t/sec,b=Math.sin(Math.PI*q),f=Math.sin(Math.PI*q*(2*cycles-1))*b
  set(x*(cycles===1?b*b:f),y*Math.sin(q*2*Math.PI)*b,z*f)
 }}
}
