import * as T from 'three'
import {group,box,disk,ring,mesh,mat,PI,TAU,V} from './shape.mjs'
import {board,type,circle,mono} from './ink.mjs'
import {glove} from './glove.mjs'
import {cx,cy} from './vendor.mjs'
export function payment(sc){
 let hand=group(sc),coin=group(sc)
 const pose=glove(hand)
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
  pose(p,T.MathUtils.smoothstep(move,.11,.63))
  hand.rotation.set(0,-.14*p,-.04+p*.08-out*.184)
 }
 return {hand,coin,place}
}
