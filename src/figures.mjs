import {expanded} from './poses.mjs'
import * as T from 'three'
import {shelfMode,forShelf,V,group,box,ball,drum,disk,ring,sole,limb,path,lathe,mesh,sculpture,PI,TAU} from './shape.mjs'
const ink=0x281d22,skin=0xffba89,rose=0xf98c6b,red=0xb42d2c,hair=0x362425,cream=0xfff1d5,yellow=0xffbc07,orange=0xfa5416,navy=0x22253c,blue=0x388fd2,teal=0x00988d,purple=0x997cad,pink=0xef557d,leaf=0xaac616,green=0x536525,cobalt=0x223b9c,clay=0xcc5026,toast=0xdc841f
const pair=[-1,1], capColors=[orange,blue,purple,yellow,pink,0x59cdb3,0xffc778,cobalt,leaf]
const tops=[0xe64a16,0x325782,0x427c64,0x54812a,0xfc7c91,teal,cream,cobalt,green],pants=[navy,0x345378,0xb6a0cf,0x456c9c,0x5b305d,0xffe5b1,0xe99619,cobalt,green]
const boots=[orange,ink,cream,0xd7282b,0x77467e,cobalt,0x874122,yellow,cream]
const arc=(g,c,r,...points)=>path(g,c,r,points,12,7)
const oval=(g,c,x,y,z,w,h,d,a=0,n=24)=>{let o=ball(g,c,x,y,z,w,h,d,n);o.rotation.z=a;return o}
function hood(g,id,c,w,h,b=.06,k=1){
 const spow=(a,p)=>Math.sign(a)*Math.pow(Math.abs(a),p)
 // Continuous softly rolled edge, returning inside the hood around the face.
 const curves=[
 [.231,.182,.293,0,0],[.241,.19,.347,0,.03],[.249,.2,.38,0,.08],[.262,.212,.394,0,.15],[.28,.227,.393,.002,.23],
 [.28+.21*(w-.28),.227+.21*(h-.227),.383,.14*b,.33],[.28+.5*(w-.28),.227+.5*(h-.227),.344,.44*b,.68],
 [.28+.75*(w-.28),.227+.75*(h-.227),.287,.72*b,.91],[w*.976,h*.974,.192,b*.96,1],[w,h,.092,b,1],[w*.997,h*.99,0,b,1],
 [w*.94,h*.95,-.137,b,1],[w*.82,h*.83,-.24,b,1],[w*.65,h*.66,-.315,b,1],[w*.44,h*.46,-.37,b,1],[w*.23,h*.23,-.395,b,1],[.0002,.0002,-.405,b,1]]
 let v=[],ix=[],N=shelfMode?36:64
 curves.forEach(([rx,ry,z,cy,f],j)=>{
  for(let i=0;i<N;i++){
    let a=TAU*i/N, sin=Math.sin(a),u=spow(Math.cos(a),.92+f*(k-.92)),t=spow(sin,.92+f*(k-.92))
    const taper=id===2?1-.19*t*f:id===7?1-.14*t*f:id===0?1-.08*t*f:1
    v.push(u*rx*taper,cy+t*ry,z)
    if(j){let m=(j-1)*N+i,n=(j-1)*N+(i+1)%N;ix.push(m,m+N,n,n,m+N,n+N)}
  }
 })
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(g,geo,c)
}
function expression(g,id){
 const faceZ=(x,y)=>.278+Math.sqrt(Math.max(.01,1-(x/.294)**2-(y/.248)**2))*.178
 ball(g,skin,0,0,.278,.294,.248,.178,48)
 let strand=[[-.191,.125,.359,.045,.102,-.68],[-.11,.158,.393,.052,.109,-.71],[-.015,.17,.401,.059,.114,id===1?-.44:.39],[.093,.169,.387,.055,.107,.68],[.187,.13,.361,.047,.107,.72]]
 for(let p of strand)oval(g,hair,p[0],p[1],p[2],p[3],p[4],.044,p[5])
 for(let s of pair){
 const cheek=oval(g,rose,s*.164,-.071,faceZ(.164,.071)-.007,.048,.037,.010)
 cheek.rotation.y=s*.44;cheek.rotation.x=.23
 const x=.105*s,y=id===8?.019:-.012
 const line=(pts,r=.006,c=ink)=>path(g,c,r,pts.map(([a,b])=>[a,b,faceZ(a,b)+.002]),10,8)
 if([9,11,18,19].includes(id))line([[x-.032,y-.006],[x,y+.013],[x+.032,y-.006]],.007)
 else if([1,7,14,20,21,22,23].includes(id))line([[x-.044,y+.006],[x,y-.006],[x+.044,y+.006]],.0067)
 else {
 if(id===8)oval(g,cream,x,y-.008,faceZ(x,y)+.0004,.021,.038,.005).rotation.y=s*.22
 line([[x,y-.021],[x,y+.015]],.008)
 if(id===3)line([[x-.034,y+.023],[x+.034,y+.023]],.006)
 if([0,4,5,13,15].includes(id))line([[x-.024*s,y+.054],[x,y+.054+(id===0?.015:-.011)],[x+.025*s,y+.057+(id===0?.031:-.019)]],.005)
 }
 if(id===6){
 for(let t=0;t<3;t++)ball(g,0xb66936,s*(.14+t*.018),-.061+(t===1?.013:-.004),faceZ(.14+t*.018,.061)+.002,.004)
 for(let t=-1;t<2;t++)arc(g,0x854422,.006,[s*.225,-.08+t*.024,.398],[s*.34,-.08+t*.041,.382])
 }
 }
 if(id===17){
  oval(g,0xb43d2b,0,-.101,.44,.041,.03,.012).rotation.x=.29
  oval(g,0x511f20,0,-.101,.45,.032,.022,.009).rotation.x=.29
 }
 else if([0,13,20,22].includes(id))oval(g,red,0,-.091,.445,.017,.025,.006,-.19)
 else if(id===2)oval(g,red,0,-.079,.448,.019,.009,.007)
 else {
 let pts=[3,9,10,11,16,18,19,21,23].includes(id)?[[-.034,-.078],[0,-.093],[.034,-.078]]:id===5?[[-.04,-.097],[-.02,-.083],[0,-.094],[.02,-.083],[.04,-.097]]:[[-.02,-.094],[0,-.08],[.02,-.094]]
 arc(g,red,.0058,...pts.map(([x,y])=>[x,y,faceZ(x,y)+.003]))
 }
}
function star(g,x,y,z,r,rot=0){
 let s=new T.Shape()
 for(let i=0;i<10;i++){let a=i*PI/5,rr=i%2?r*.47:r;s[i?'lineTo':'moveTo'](rr*Math.sin(a),rr*Math.cos(a))}
 s.closePath()
 let o=mesh(g,new T.ExtrudeGeometry(s,{depth:.003,bevelSegments:2,bevelThickness:.002,bevelSize:.002}),yellow,x,y,z);o.rotation.set(-y*1.8,x*2.11,rot,'YXZ')
}
function face(g,id){
 let w=[.375,.474,.395,.315,.446,.502,.475,.455,.424][id],h=[.31,.371,.409,.296,.398,.38,.37,.405,.351][id]
 const c=capColors[id],hc=[.016,.062,.081,0,.065,.099,.046,.102,.02][id]
 hood(g,id,c,w,h,hc,[.85,.87,.78,1,.99,.58,.45,.85,.92][id]);expression(g,id)
 if(id===0){
 let hat=group(g,.005,.267,.012);hat.rotation.z=-.068;hat.rotation.x=-.105
 lathe(hat,c,0,0,0,[[0,-.048],[.402,-.048],[.444,-.042],[.46,-.024],[.462,-.008],[.46,.005],[.444,.018],[.379,.023],[.105,.652],[.099,.664],[.089,.674],[.066,.681],[0,.681]],64)
 for(let y of [.202,.458]) {let r=.381-(y-.023)*.436;drum(hat,cream,0,y,0,r-.023,r+.023,.105,64)}
 } else if(id===1){
 for(let s of pair){
 let eye=group(g,s*.203,.333,.289);eye.rotation.set(-.67,s*.45,0)
 ball(eye,cream,0,0,0,.085,.082,.045); ball(eye,ink,0,.01,.035,.042,.043,.017)
 for(let j=0;j<3;j++)oval(g,0x2986bd,s*(.399+j*.021),-.13+j*.048,.225,.051,.111,.081,s*.63)
 for(let j=0;j<3;j++)ball(g,cream,s*(.348+j*.031),.2-j*.075,.308-j*.024,.021,.024,.019)
 }
 for(let s of [-1,0,1])oval(g,c,.534,.043+s*.085,-.051,.159,.077,.077,s*.55)
 arc(g,0xe87e6a,.019,[-.09,.296,.374],[0,.327,.363],[.09,.296,.374],[0,.305,.375],[-.09,.296,.374])
 }else if(id===2){
 for(let s of pair){
 oval(g,cream,s*.168,.304,.353,.032,.047,.021,.38*s)
 oval(g,ink,s*.166,.305,.369,.019,.03,.013,.38*s)
 for(let j=0;j<3;j++)oval(g,0x805b98,s*(.34+j*.036),-.092-j*.047,.232-j*.033,.032,.076,.041,s*.58)
 let plug=group(g,.396*s,.104,0);plug.rotation.y=PI/2*s
 disk(plug,navy,0,0,0,.15,.139);disk(plug,orange,0,0,.054,.154,.034)
 ball(plug,navy,0,0,.073,.14,.14,.078)
 }
 let pts=Array.from({length:17},(_,j)=>[.425*Math.cos(j*PI/16),.1+.417*Math.sin(j*PI/16),0])
 path(g,navy,.031,pts,34,12)
 limb(g,orange,[[0,.304,.302,.04],[0,.294,.367,.079],[0,.249,.439,.038],[0,.223,.447,.001]])
 }else if(id===3){
 for(let j=0;j<11;j++){let a=j*TAU/11;let o=group(g,Math.sin(a)*.345,Math.cos(a)*.345,0);o.rotation.z=-a
 oval(o,0xffc120,0,0,.01,.131,.206,.131);oval(o,0xffcd30,0,.036,.077,.117,.166,.079)}
 }else if(id===4){
 for(let s of pair){let ear=group(g,.317*s,.377,.087);ear.rotation.y=s*.568
 ball(ear,0xfb91a1,0,0,0,.112,.111,.079);ring(ear,0xfb8d96,0,0,.056,.071,.03);ball(ear,0xed5366,0,0,.071,.055,.055,.015)}
 for(let j=0;j<5;j++){let t=[.13,.573,.877,-.41,-.965][j],count=[14,12,10,13,9][j]
 for(let i=0;i<count;i++){
 let a=(i+j*.51)*TAU/count,x=Math.cos(a)*Math.cos(t),y=Math.sin(a)*Math.cos(t),z=Math.sin(t)
 if(j===2 && y<.48 || j===0 && y<-.8)continue
 let p=group(g,x*.43,.065+y*.39,z*(j===4?.438:.459))
 p.quaternion.setFromUnitVectors(V(0,1,0),V(x,y,z).normalize())
 lathe(p,i%3===1?0xff93a3:0xf86a82,0,0,0,[[.061,-.023],[.062,-.009],[.056,.013],[.023,.074],[.015,.082],[0,.086]],14)
 }}
 }else if(id===5){
 for(let j=-1;j<=1;j++)disk(g,cream,j*.116,.31,.377,.042,.021)
 disk(g,0xf32a33,.384,.374,.31,.128,.085)
 arc(g,cream,.018,[.384,.44,.362],[.384,.371,.362]);ball(g,cream,.384,.322,.365,.019)
 limb(g,c,[[-.31,-.164,.021,.13],[-.365,-.22,.059,.104],[-.471,-.302,.14,.043],[-.516,-.331,.184,.001]])
 }else if(id===6){
 box(g,0xb35d14,0,.044,-.039,.99,.786,.571,.165,6)
 for(let s of pair){
 oval(g,0xe99a36,s*.313,.237,.02,.223,.20,.289)
 limb(g,toast,[[s*.21,.251,0,.135],[s*.292,.398,0,.148],[s*.342,.531,0,.068],[s*.35,.56,0,.001]])
 oval(g,0xffbe90,s*.31,.414,.113,.056,.087,.026,-.257*s)
 }
 }else if(id===7){
 limb(g,c,[[0,.202,-.01,.32],[.033,.379,-.01,.224],[.191,.497,0,.149],[.349,.444,.002,.104],[.476,.257,.013,.042]],40,36)
 ball(g,yellow,.489,.251,.03,.089)
 for(let p of [[-.363,.157,.322,.046],[-.354,-.074,.326,.039],[-.228,.324,.313,.04],[.015,.314,.364,.046],[.283,.291,.298,.039],[.397,.065,.302,.044],[.091,.517,.153,.036]])star(g,...p,.13)
 }else {
 arc(g,green,.032,[0,.3,0],[0,.511,0])
 for(let s of pair){
 let a=group(g,0,.411,0);a.rotation.z=-s*1.057
 oval(a,leaf,0,.192,0,.129,.252,.076)
 const vein=(x,y)=>[x,y,.076*Math.sqrt(1-(x/.129)**2-((y-.192)/.252)**2)+.001]
 arc(a,0xe2f079,.007,...[.01,.08,.16,.24,.31,.37].map(y=>vein(0,y)))
 for(let j of pair)arc(a,0xe2f079,.005,vein(0,.147),vein(j*.041,.196),vein(j*.08,.232))
 }
 }
}
function clothes(g,id){
 const c=tops[id],p=pants[id],shoe=boots[id],under=[0,1,3,8].includes(id)?0xefe4d4:cream
 ball(g,c,0,.984,0,.184,.163,.168)
 let body=lathe(g,c,0,0,0,[[0,.503],[.224,.503],[.263,.512],[.272,.53],[.271,.566],[.294,.594],[.299,.617],[.287,.702],[.266,.842],[.237,.945],[.192,.99],[.128,1.031],[0,1.055]])
 body.scale.z=.798
 if(id===6){
  const overalls=lathe(g,p,0,0,0,[[0,.358],[.148,.358],[.25,.404],[.302,.492],[.313,.558],[.311,.677],[.303,.691],[0,.691]])
  overalls.scale.z=.815
  const hem=ring(g,0xcd7f19,0,.657,0,.309,.007);hem.rotation.x=PI/2;hem.scale.y=.815
  box(g,p,0,.722,.156,.423,.274,.119,.049)
  box(g,0xe1830a,0,.678,.227,.21,.159,.043,.021)
 }
 if(id===8){
 let pot=lathe(g,clay,0,0,0,[[0,.44],[.327,.44],[.356,.447],[.365,.467],[.28,.873],[.357,.874],[.379,.89],[.382,.983],[.373,1.009],[.339,1.018],[0,1.018]]);pot.scale.z=.845
 for(let j=0;j<5;j++)oval(g,cream,.054*Math.sin(j*TAU/5),.685+.054*Math.cos(j*TAU/5),.274,.035,.042,.021,-j*TAU/5)
 ball(g,yellow,0,.685,.292,.027)
 }
 if([0,4,5,7].includes(id)){
 arc(g,id===0?0xd7cac0:cream,.011,[0,.514,.216],[0,.634,.239],[0,.902,.204],[0,1,.133])
 box(g,0xb2a692,0,id===4?.551:.932,id===4?.224:.215,.037,.065,.024,.008)
 }
 if(id===1){
 box(g,cream,0,.953,.164,.211,.128,.081,.04).rotation.z=.78
 for(let j of [0,1])disk(g,ink,0,.573+j*.079,.234,.02,.012)
 limb(g,yellow,[[0,.947,.245,.044],[0,.893,.239,.026],[.006,.794,.263,.047],[.009,.732,.273,.048],[.01,.682,.27,0]]).scale.z=.955
 }
 if(id===2){
 for(let s of pair){
 oval(g,c,s*.155,.961,.026,.169,.091,.203,-s*.3)
 arc(g,cream,.012,[s*.106,.944,.204],[s*.115,.848,.224],[s*.145,.752,.223]);ball(g,cream,s*.145,.754,.227,.018)
 }
 arc(g,orange,.012,[-.112,.976,.196],[0,.767,.251],[.112,.979,.192])
 box(g,0x283433,0,.689,.249,.141,.107,.023,.009);box(g,0xebefe6,0,.689,.262,.12,.077,.01,.004)
 box(g,0x81878a,0,.76,.258,.028,.046,.024,.009)
 disk(g,0x3f867f,-.032,.701,.269,.012,.005)
 box(g,0x3f867f,-.032,.676,.269,.034,.017,.004,.001)
 for(let j=0;j<2;j++)box(g,0x687788,.02,.694-j*.017,.267,.046-j*.016,.006,.005)
 }
 if(id===3){
 let badge=group(g,.13,.831,.19);badge.rotation.y=.412;disk(badge,yellow,0,0,0,.064,.032)
 for(let s of pair)oval(badge,ink,.022*s,.018,.016,.007,.014,.006)
 arc(badge,ink,.005,[-.033,-.009,.016],[0,-.032,.017],[.033,-.009,.016])
 }
 if(id===0){
 const b=group(g,-.265,.511,.212);b.rotation.z=-.236
 box(b,navy,0,0,0,.254,.203,.148,.034);box(b,0x30334d,0,.032,.063,.248,.108,.048,.022)
 box(b,0xc0bfbc,0,-.019,.091,.057,.066,.016,.007)
 let strap=[[-.334,.523,.186],[-.304,.534,-.011],[-.243,.565,-.142],[-.114,.66,-.223],
  [.049,.82,-.211],[.173,.935,-.129],[.198,.979,.015],[.153,.983,.129],[.055,.85,.219],[-.04,.733,.237],[-.213,.554,.198]]
 for(let j=-3;j<=3;j++)path(g,navy,.012,strap.map(([x,y,z])=>[x+j*.009,y-j*.006,z]),36,6)
 box(g,cream,.03,.826,.237,.08,.021,.012,.005).rotation.z=-.56
 }
 if(id===4){
 let a=group(g,0,.773,.259);a.rotation.z=.16
 box(a,0xab80d8,0,0,0,.407,.407,.198,.093,7)
 for(let s of pair)for(let q of pair)oval(a,0xab80d8,s*.165,q*.168,0,.054,.086,.057,-s*q*.73)
 }
 if(id===5){
 box(g,0x212327,0,.787,.299,.177,.242,.037,.018)
 for(let s of [-1,0,1])disk(g,0x0e0f12,-.044+(s===1?.042:0),.865-(s===0?.047:0),.322,.019,.012)
 }
 if(id===6){
 lathe(g,0xc72715,-.159,.664,.37,[[0,0],[.078,0],[.091,.018],[.097,.185],[.095,.191],[.083,.19],[.08,.17],[0,.17]])
 drum(g,0x42221a,-.159,.836,.37,.081,.081,.004)
 ring(g,0xb31a12,-.256,.756,.37,.059,.017)
 }
 if(id===7){
 const m=group(g,.029,.788,.305);m.rotation.z=.216
 let pts=[];for(let j=0;j<=24;j++){let a=j/24*PI*1.27-PI*.635;pts.push([-.196*Math.cos(a),.196*Math.sin(a),0,Math.sin(j*PI/24)**.68*.104])}
 limb(m,yellow,pts,40,24)
 let piping=ring(g,cream,0,.536,0,.274,.011);piping.rotation.x=PI/2;piping.scale.y=.801
 for(let y of [.601,.851])disk(g,cream,.063,y,y>.7?.217:.224,.023,.024)
 }
 for(let s of pair){
 if(id===6){box(g,p,s*.16,.895,.176,.069,.22,.047,.021).rotation.z=-s*.14;disk(g,0xab5214,.157*s,.816,.212,.022,.024)}
 if(id===1){box(g,c,s*.187,.646,.184,.1,.052,.041,.013);box(g,0x284577,.133*s,.88,.175,.071,.192,.054,.024).rotation.z=-s*.52}
 const stride=id===0,leg=group(g,s*(id===8?.143:.137),.534,0)
 leg.rotation.x=stride?s*.552:0
 leg.rotation.z=stride?s*.194:s*.029
 const thin=(id===8?.8:1)
 ball(leg,p,0,-.02,0,.14*thin,.126,.144*thin)
 let legM=limb(leg,p,[[0,.106,0,.08],[0,0,0,.14],[s*.003,-.1,0,.145],[.009*s,-.22,.006,.159],[0,-.286,.015,.155],[0,-.333,.005,.126],[0,-.372,0,.13],[0,-.395,0,.117],[0,-.402,0,.017]])
 legM.scale.x=legM.scale.z=thin
 if(id===7)ring(leg,cream,0,-.329,0,.129,.01).rotation.x=PI/2
 const foot=group(leg,0,-.434,.041)
 foot.rotation.y=s*.086;foot.rotation.x=stride?s*.13:0
 sole(foot,id===8?green:id===1?ink:under,-.115,.015,.137,.193)
 oval(foot,shoe,0,-.007,.017,.136,.101,.188)
 if(id<6){
  oval(foot,id===1?0x857467:shoe,0,.038,.027,.104,.079,.13)
  for(let j=0;j<2;j++)arc(foot,under,.008,[-.056,.09-j*.021,.106+j*.023],[0,.106-j*.022,.106+j*.023],[.056,.09-j*.021,.106+j*.023])
 }
 let e=[s*.278,.759,.01],f=[s*.311,.579,.048],a=[s*.307,.516,.065]
 if(id===0){e=s===-1?[-.314,.781,.121]:[.349,.86,-.131];f=s===-1?[-.354,.872,.287]:[.425,.753,-.218];a=s===-1?[-.349,.913,.342]:[.456,.707,-.237]}
 if(id===2 || id===6&&s===1){e=[s*.324,.737,.018];f=[s*.258,.643,.154];a=[s*.21,.625,.143]}
 if([4,5,7].includes(id)){
  let y=(id===4?.734-s*-.052:id===7?.684:.731)
  e=[s*.302,.728,.157];f=[s*(id===4?.112:.178),y,.313];a=[s*(id===4?.046:.11),y,.36]
 }
 if(id===7&&s<0){f=[-.235,.685,.353];a=[-.173,.687,.445]}
 if(id===6&&s===-1){e=[-.322,.733,.111];f=[-.307,.749,.242];a=[-.285,.761,.314]}
 if(id===8){e=[s*.321,.752,0];f=[s*.373,.629,0];a=[s*.382,.574,0]}
 let start=[s*.174,.934,0],should=[s*.239,.862,.018],mid=V(...e).lerp(V(...f),.79).toArray(),end=V(...f).lerp(V(...a),.32).toArray()
 limb(g,c,[[...start,.062],[...should,.096],[...e,.106],[...mid,.106],[...f,.09],[...end,.078]],30)
 let cuff=group(g,...f);cuff.quaternion.setFromUnitVectors(V(0,1,0),V(...a).sub(V(...f)).normalize())
 drum(cuff,id===4?pink:c,0,0,0,.091,.098,.051,24)
 if(id===7)ring(cuff,cream,0,-.026,0,.102,.008).rotation.x=PI/2
 if(id===5){
  drum(cuff,cream,0,-.009,0,.101,.104,.014)
  drum(cuff,cream,0,.015,0,.094,.099,.009)
 }
 ball(g,skin,...a,.068,.075,.068)
 if(id===1&&s===-1){
 ring(g,ink,-.315,.43,.043,.076,.014)
 box(g,0x49322b,-.33,.301,.052,.27,.231,.127,.021)
 box(g,0x503730,-.33,.369,.118,.271,.101,.024,.009)
 box(g,0xd8c2a7,-.33,.321,.135,.051,.043,.013,.004)
 }
 }
}
export function figure(i,mat){
 const main=group(),body=group(main)
 if(i>=9)expanded(body,i,hood,expression)
 else {
 const head=group(body,0,[1.269,1.295,1.3,1.375,1.338,1.305,1.321,1.311,1.327][i],.021)
 head.rotation.z=[-.067,.067,-.112,.037,.108,-.047,.073,.11,-.12][i]
 head.rotation.y=[-.07,-.032,.069,.031,.041,-.038,.061,-.06,.07][i]
 head.userData.joint=[0,-.25,0];face(head,i);clothes(body,i)
 }
 const obj=sculpture(main,mat);let geo=obj.geometry;geo.computeBoundingBox();const b=geo.boundingBox
 const bottom=b.min.y,scale=1/(b.max.y-bottom)
 geo.translate(0,-bottom,0);geo.scale(scale,scale,scale);geo.computeBoundingBox()
 const joint=obj.headJoint
 if(joint){joint.pivot.y-=bottom;joint.pivot.multiplyScalar(scale)}
 return obj
}

export function shelfFigure(i,mat){return forShelf(()=>figure(i,mat))}
