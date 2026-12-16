import * as T from 'three'
import {group,box,ball,drum,disk,ring,path,lathe,mesh,mat,PI,TAU,add,limb,V} from './shape.mjs'
import {black,paper,red,sun,tex,print,board,wear,solid,type,circle,mono} from './ink.mjs'
import {cx,cy} from './vendor.mjs'
export function glove(o,pinch=false){
 const weave=tex(384,384,(c,w,h)=>{
 solid(c,'#484848',0,0,w,h)
 for(let i=0;i<96;i++) for(let j=0;j<64;j++){
 const x=(j%2)*2+i*4,y=j*6;solid(c,'#dfdfdf',x,y,3,5,1);solid(c,'#898989',x,y,2,2)
 }
 })
 weave.colorSpace=T.NoColorSpace
 const skin=mat(0xffb389,.467),fabric=mat(0xf56216,.65,0,{bumpMap:weave,bumpScale:.006}),seam=mat(0xad360a,.659),hem=mat(0xff7c1d,.51)
 function shape(p,d){
 let a=limb(o,p,d,32,26)
 let uv=[]
 for(let j=0;j<=32;j++)for(let i=0;i<26;i++)uv.push(i/26,j/32)
 a.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return a
 }
 // Wrist, padded palm and rib knit cuff.
 const arm=[[.574,-.69,.177,.237],[.791,-.963,.224,.206],[1.29,-1.497,.635,.245],[1.79,-2.023,.93,.306]]
 if(pinch)arm.push([2.49,-2.74,1.18,.363])
 shape(skin,arm)
 const palm=group(o,.431,-.449,.101);palm.rotation.set(.113,.067,.549)
 let core=box(palm,fabric,0,-.013,0,.607,.687,.355,.166,7)
 box(palm,hem,0,-.292,.001,.575,.135,.357,.067,4)
 for(let i=-6;i<=6;i++)box(palm,fabric,i*.038,-.297,.174,.022,.105,.021,.01)
 const finger=(points,parts)=>{
  if(pinch){
   const thumb=points.at(-1)[2]>0,index=points.at(-1)[0]<.08&&!thumb
   if(index)points=[
    [.371,-.283,.051,.075],[.291,-.091,-.014,.076],[.18,.064,-.048,.079],
    [.108,.089,-.057,.075],[.07,.077,-.057,.063],[.046,.06,-.054,.048],
    [.031,.045,-.052,.032],[.023,.038,-.051,.016],[.021,.036,-.051,0]]
   if(thumb)points=[
    [.256,-.501,.135,.088],[.149,-.419,.122,.094],[.071,-.281,.109,.088],
    [.036,-.166,.092,.082],[.014,-.084,.074,.077],[.009,-.041,.059,.06],
    [.01,-.022,.051,.043],[.011,-.011,.046,.024],[.012,-.006,.043,0]]
  }
  shape(skin,points);shape(fabric,parts)
  const end=parts.at(-1),v=V(...end.slice(0,3)),dir=v.clone().sub(V(...parts.at(-2).slice(0,3))).normalize()
  let q=group(o,...v.toArray());q.quaternion.setFromUnitVectors(V(0,1,0),dir)
  drum(q,hem,0,0,0,end[3]+.004,end[3]+.004,.029,32)
  ring(q,seam,0,.013,0,end[3]-.004,.008).rotation.x=PI/2
 }
 finger([[.371,-.283,.051,.081],[.291,-.091,-.014,.078],[.175,.084,-.076,.078],[.108,.125,-.08,.069],[.065,.116,-.076,.055],[.033,.096,-.063,.022],[.031,.094,-.061,0]],[[.396,-.351,.051,.081],[.335,-.181,.031,.104],[.279,-.079,-.015,.091]])
 for(let j=0;j<3;j++){
 const x=.397+j*.126,y=-.046-j*.069,z=.033-j*.019
 finger([[x+.089,y-.27,z+.041,.081],[x+.037,y-.105,z,.083],[x,y-.029,z-.05,.076],[x-.065,y-.076,z-.148,.067],[x-.088,y-.144,z-.146,.046],[x-.096,y-.169,z-.134,0]],
 [[x+.093,y-.304,z+.034,.082],[x+.045,y-.151,z+.03,.104],[x+.017,y-.072,z+.005,.091],[x,y-.036,z-.042,.087]])
 }
 finger([[.282,-.563,.169,.117],[.149,-.419,.143,.108],[.071,-.281,.121,.095],[.026,-.138,.103,.081],[.013,-.091,.093,.073],[.01,-.044,.079,.059],[.014,-.017,.069,.028],[.016,-.011,.067,0]],[[.315,-.585,.131,.112],[.17,-.446,.119,.143],[.092,-.32,.115,.116],[.057,-.24,.108,.101]])
 for(let i=0;i<3;i++)path(palm,seam,.004,[[.115+i*.021,.205,.171],[.1+i*.021,.07,.183],[.075+i*.021,-.049,.184]],16,5)
}
export function payment(sc){
 let hand=group(sc),coin=group(sc)
 glove(hand)
 let gold=mat(0xffca62,.257,.827),rim=mat(0xffe4a6,.211,.93)
 disk(coin,gold,0,0,0,.173,.031,80)
 for(let j=0;j<72;j++){
 let a=j*TAU/72;box(coin,rim,.173*Math.cos(a),.173*Math.sin(a),0,.004,.006,.028).rotation.z=a
 }
 const face=board(512,512,'#d5a145',c=>{
 circle(c,256,256,247,'#86501c');circle(c,256,256,240,'#ffc965')
 for(let i=0;i<48;i++){let a=i*TAU/48;circle(c,256+220*Math.sin(a),256+220*Math.cos(a),6,'#bd772e')}
 type(c,'1',253,263,315,'#a1641e');type(c,'1',258,259,315,'#ffefb9')
 type(c,'★',112,256,62,'#ae7321');type(c,'★',400,256,62,'#ae7321')
 type(c,'MOOD',256,98,47,'#95551c',230,'center',mono)
 type(c,'TOKEN',256,422,45,'#95551c',244,'center',mono)
 })
 for(let s of [-1,1]){
 let side=group(coin);side.rotation.y=s===1?0:PI
 ring(side,rim,0,0,.014,.161,.008,64)
 const badge=mesh(side,new T.CircleGeometry(.159,80),mat(0xfff4cc,.315,.514,{map:face,bumpMap:face,bumpScale:.013}),0,0,.017)
 }
 hand.visible=coin.visible=false
 const start=V(cx+.488,cy-.283,1.027),align=V(cx,cy,.645),finish=V(cx,cy,.213)
 function place(p,move=0,lift=0,float=0,sm=0){
  const a=sm?V(cx+.319,cy-.359,.949):start
  const v=a.clone().lerp(align,p)
  v.y+=Math.sin(p*PI)*.077+float
  coin.position.copy(v).lerp(finish,move)
  coin.rotation.set(-.13*(1-p),.041+(PI/2-.041)*p,.117*(1-p),'YXZ')
  const out=lift+Math.max(0,move-.34)*.31
  hand.position.copy(v);hand.position.x+=out*.859;hand.position.y-=out*1.03;hand.position.z+=out*.463-Math.min(move,.24)*.394
  hand.rotation.set(0,-.26*p,-.04+p*.08-out*.184)
 }
 return {hand,coin,place}
}
