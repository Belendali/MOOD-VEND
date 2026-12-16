// Coordinates for the 15 new sculpts are in the same local space as the first collection.
// Keep each joint, held object and support in a single coordinate frame.
import * as T from 'three'
import {V,group,box,ball,drum,disk,ring,sole,limb,path,lathe,mesh,PI,TAU} from './shape.mjs'
const ink=0x302233,skin=0xffba89,cream=0xfff1d5,white=0xfffcf0,yellow=0xffbc06,orange=0xff6425,navy=0x222b47,blue=0x438bce,teal=0x019994,lilac=0xb79ce2,purple=0x8551b7,pink=0xff829e,leaf=0xaac634,green=0x306752,olive=0x538863,cobalt=0x2945a6,red=0xe33625,gold=0xe39f21,brown=0x873c24,tan=0xe9aa64,gray=0xb8c6d1,cyan=0x28aebb,coral=0xf95d59,mint=0x6ed9b6
const sides=[-1,1],mix=(a,b,t)=>V(...a).lerp(V(...b),t).toArray()
function oval(p,c,x,y,z,a,b,d,roll=0){const o=ball(p,c,x,y,z,a,b,d);o.rotation.z=roll;return o}
function band(p,c,r,a,b){
 const d=V(...b).sub(V(...a)),m=mix(a,b,.5)
 const q=drum(p,c,...m,r,r,d.length(),20)
 q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q
}
const pipe=(p,c,r,...arr)=>path(p,c,r,arr,15,9)
function flank(g,c,w,h,d,x,y,z,rot){let o=box(g,c,x,y,z,w,h,d,.02);o.rotation.z=rot;return o}
function daisy(g,x,y,z,r,c,center){
 const a=group(g,x,y,z);a.scale.setScalar(r)
 for(let i=0;i<7;i++){
 let u=i*TAU/7
 oval(a,c,.6*Math.sin(u),.6*Math.cos(u),0,.29,.43,.19,-u)
 }
 ball(a,center,0,0,.113,.38,.38,.24)
}
function headwear(h,i,hood,expr){
 const t=i-9
 const c=[cyan,cream,mint,red,0x9b6acf,cream,0xffdf9c,cream,red,0xfc6085,0x89c5f8,yellow,0x85c03b,white,0x64bce2][t]
 const w=[.436,.403,.4,.42,.434,.445,.446,.387,.463,.43,.415,.355,.435,.411,.454][t]
 const b=[.05,.04,.058,.046,.09,.06,.065,.055,.05,.044,.052,.035,.055,.064,.043][t]
 const k=[.83,.9,.91,1,.94,.85,.37,.94,.9,1,1,.98,.93,.96,.88][t]
 hood(h,i,c,w,.385,b,k);expr(h,i)
 if(i===9){
  for(let s of sides){
   oval(h,navy,s*.262,.24,.306,.03,.047,.019,.37*s)
   oval(h,cream,s*.259,.258,.319,.009,.015,.008)
   oval(h,c,.405*s,-.015,-.071,.072,.177,.095,s*.95)
  }
  for(let j=-3;j<=3;j++){
   let a=j*.364,pt=group(h,.24*Math.sin(a),.195*Math.cos(a),.397)
   pt.rotation.z=-a
   drum(pt,white,0,0,0,.045,.003,.074,12)
  }
  limb(h,c,[[0,.309,-.02,.108],[0,.448,-.04,.105],[0,.568,-.091,.052],[0,.604,-.129,0]]).scale.x=.56
 }else if(i===10){
  oval(h,cream,0,.225,0,.531,.132,.429)
  let top=lathe(h,red,0,0,0,[[0,.207],[.506,.207],[.555,.216],[.575,.246],[.571,.277],[.537,.328],[.425,.443],[.324,.524],[.222,.577],[.096,.605],[0,.611]],64);top.scale.z=.86
  for(let j=0;j<9;j++){
   let a=j*TAU/9, dot=group(h,.468*Math.sin(a),.391,.405*Math.cos(a))
   dot.rotation.order='YXZ';dot.rotation.y=a;dot.rotation.x=-.755
   oval(dot,white,0,0,0,.075,.094,.018)
  }
  for(let j of sides)oval(h,white,j*.16,.573,.084,.075,.018,.08,-j*.421)
 }else if(i===11){
  for(let s of sides){
   const ear=group(h,s*.17,.371,0);ear.rotation.z=-s*(s<0?.44:.162)
   oval(ear,c,0,.151,0,.122,.271,.078);oval(ear,pink,0,.166,.051,.072,.187,.031)
   oval(h,ink,s*.125,.292,.347,.013,.023,.012)
  }
  oval(h,pink,0,.253,.384,.038,.025,.014)
 }else if(i===12){
  for(let s of sides){
   const bell=group(h,s*.281,.402,0);bell.rotation.z=-s*.512
   drum(bell,brown,0,0,0,.022,.022,.185)
   oval(bell,gold,0,.063,0,.16,.126,.153)
   drum(bell,yellow,0,.032,0,.162,.171,.046)
  }
  pipe(h,tan,.019,[-.121,.367,0],[-.101,.531,0],[0,.556,0],[.106,.527,0],[.121,.39,0])
  for(let j=0;j<12;j++){
   let a=j*PI/6
   let notch=group(h,.29*Math.sin(a),.249*Math.cos(a),.374)
   notch.rotation.z=-a
   box(notch,cream,0,0,0,.018,.042,.021,.008)
  }
  disk(h,cream,0,.317,.332,.095,.042)
  pipe(h,navy,.009,[-.054,.339,.358],[0,.314,.363],[.014,.382,.358])
 }else if(i===13){
  for(let s of sides){
   ball(h,cream,s*.124,.317,.334,.056,.061,.038);ball(h,ink,s*.118,.315,.367,.024,.034,.014)
  }
  ring(h,0xed8ec7,0,.266,.379,.035,.014)
  for(let j=0;j<9;j++){
   let a=TAU*(j+.5)/9;if(Math.cos(a)>.6)continue
   oval(h,c,.357*Math.sin(a),-.122,.325*Math.cos(a),.095,.151,.097,.26*Math.sin(a))
  }
 }else if(i===14){
  for(let j=0;j<10;j++){
   let a=j*TAU/10;oval(h,white,.333*Math.cos(a),.058+.272*Math.sin(a),.017,.155,.147,.293)
  }
  oval(h,yellow,-.018,.371,0,.266,.163,.254)
 }else if(i===15){
  for(let s of sides){
   flank(h,0xd74727,.616,.118,.85,s*.248,.451,0,-s*.46)
   box(h,0x82bcd0,s*.36,.007,.3,.087,.139,.018,.007)
  }
  box(h,brown,.282,.561,-.131,.127,.339,.144,.021)
  box(h,red,.282,.732,-.131,.157,.051,.173,.013)
  disk(h,blue,0,.376,.366,.078,.039)
  ring(h,white,0,.376,.386,.066,.01)
  for(let j=0;j<2;j++)box(h,cream,0,.376,.389,.119,.009,.015).rotation.z=j*PI/2
 }else if(i===16){
  for(let j=0;j<14;j++){let a=j*TAU/14
   oval(h,white,.351*Math.cos(a),.066+.314*Math.sin(a),.091,.118,.124,.246)
  }
  for(let j=0;j<6;j++){
   const t=(j+.4)*TAU/6
   oval(h,white,.145*Math.sin(t),.058+.117*Math.cos(t),-.327,.122,.116,.102)
  }
  oval(h,cream,0,.059,-.367,.106,.099,.09)
  for(let s of sides){
   oval(h,tan,s*.409,.097,.143,.138,.158,.139)
   let spiral=[];for(let j=0;j<29;j++){let r=.011+j*.00378,a=j*.29;spiral.push([s*(.411+Math.sin(a)*r),.107+Math.cos(a)*r,.278-r*.33])}
   path(h,brown,.014,spiral,32)
   oval(h,pink,s*.463,-.022,.026,.113,.048,.058,-s*.49)
  }
  for(let j=-1;j<=1;j++)ball(h,white,j*.112,.326-.018*Math.abs(j),.296,.097)
  for(let j=0;j<9;j++){
   const t=j*TAU/9
   oval(h,cream,.258*Math.sin(t),.058+.225*Math.cos(t),-.209,.129,.121,.153)
  }
 }else if(i===17){
  for(let j=0;j<6;j++){let a=group(h,0,.416,0);a.rotation.y=j*TAU/6
   oval(a,green,0,0,.142,.063,.029,.174).rotation.x=.24}
  pipe(h,green,.027,[0,.407,0],[.009,.512,0],[.044,.559,0])
 }else if(i===18){
  for(let s of sides)oval(h,c,s*.216,.234,-.006,.286,.292,.362,-s*.44)
  oval(h,c,0,-.211,-.018,.267,.181,.268)
  daisy(h,.324,.348,.322,.099,white,yellow)
 }else if(i===19){
  for(let j=-2;j<=2;j++){
   oval(h,c,j*.179,.383-.045*j*j,0,.174,.176,.322)
  }
  for(let s of sides){
   oval(h,c,.389*s,.031,-.031,.164,.156,.257)
   for(let j=0;j<2;j++)oval(h,blue,s*(.322+j*.054),-.107-.014*j,.273-j*.048,.029,.057,.039,-.205)
  }
 }else if(i===20){
  for(let j=0;j<5;j++){
   let a=j*TAU/5;let p=group(h,0,.036,0);p.rotation.z=-a
   limb(p,c,[[0,.133,0,.225],[0,.285,0,.194],[0,.491,0,.098],[0,.579,0,.05],[0,.604,0,0]],22,22)
  }
 }else if(i===21){
  for(let s of sides){
   ball(h,c,s*.221,.362,.051,.173,.173,.187)
   oval(h,cream,s*.221,.377,.207,.102,.095,.054)
   oval(h,ink,s*.221,.372,.252,.048,.063,.029)
   ball(h,white,s*.204,.394,.278,.012)
  }
  for(let s of sides)ball(h,green,.043*s,.269,.361,.012)
 }else if(i===22){
  for(let s of sides){
   ball(h,ink,s*.308,.373,0,.157,.158,.117)
   oval(h,ink,s*.322,-.015,.155,.101,.135,.148,-s*.41)
  }
  const tie=drum(h,orange,0,.275,0,.371,.408,.094,56);tie.scale.z=1.036
  oval(h,ink,0,.207,.39,.048,.029,.023)
 }else{
  for(let s of sides){
   oval(h,navy,s*.137,.292,.331,.022,.034,.016)
   oval(h,cream,s*.044,.246,.369,.061,.041,.017)
   oval(h,c,s*.44,0,.003,.141,.062,.111,-s*.74)
   for(let j=-1;j<=1;j++)pipe(h,navy,.005,[s*.314,j*.039,.324],[s*.51,j*.071,.287])
  }
  oval(h,navy,0,.274,.392,.038,.026,.02)
 }
}
function shoe(g,c,x,y,z,rx=0,ry=0,rz=0,skate=false){
 let f=group(g,x,y,z);f.rotation.set(rx,ry,rz,'YXZ')
 sole(f,cream,-.107,.032,.126,.184)
 oval(f,c,0,.004,.031,.125,.101,.183)
 oval(f,c,0,.078,-.016,.117,.105,.106)
 for(let j=0;j<2;j++)pipe(f,white,.009,[-.049,.111-j*.022,.068+j*.028],[0,.124-j*.022,.082+j*.028],[.049,.111-j*.022,.068+j*.028])
 if(skate){
  box(f,purple,0,-.113,.039,.186,.042,.291,.02)
  for(let s of sides)band(f,gray,.017,[-.111,-.149,.031+s*.115],[.111,-.149,.031+s*.115])
  for(let s of sides)for(let k of sides){
   let wheel=group(f,s*.101,-.151,.031+k*.115);wheel.rotation.y=s*PI/2
   disk(wheel,lilac,0,0,0,.057,.041,20)
   disk(wheel,yellow,0,0,.023,.032,.009,16)
   disk(wheel,gray,0,0,.029,.012,.005,12)
  }
 }
 return f
}
function leg(g,c,b,s,k,a,rx=0,ry=s*.15,rz=0,skate=false){
 const hip=[.118*s,0,0],ankle=a.slice(0,3)
 let mid=mix(hip,k,.48),calf=mix(k,ankle,.638)
 limb(g,c,[[...hip,.114],[...mid,.135],[...k,.126],[...calf,.115],[...ankle,.092]],26)
 band(g,c,.115,mix(k,ankle,.61),mix(k,ankle,.81))
 return shoe(g,b,...ankle,rx,ry,rz,skate)
}
function arm(g,c,s,e,a,edge=c,mitten=skin){
 let b=[s*.174,.353,0],u=mix(b,e,.34),v=mix(e,a,.72),w=mix(e,a,.857)
 limb(g,c,[[...b,.08],[...u,.099],[...e,.099],[...v,.089],[...w,.076]],26)
 const cuff=group(g,...mix(e,a,.736))
 cuff.quaternion.setFromUnitVectors(V(0,1,0),V(...a).sub(V(...e)).normalize())
 if(c!==skin)lathe(cuff,edge,0,0,0,[[0,-.026],[.095,-.026],[.101,-.02],[.099,.016],[.094,.025],[0,.025]],24)
 ball(g,mitten,...a,.077,.081,.073)
 oval(g,mitten,a[0]-s*.052,a[1]+.024,a[2]+.023,.037,.043,.035)
}
function outfit(g,c,p,mode=0){
 oval(g,p,0,.013,0,.253,.132,.193)
 let top=lathe(g,c,0,0,0,[[0,-.004],[.223,-.004],[.245,.005],[.263,.021],[.26,.079],[.274,.105],[.264,.22],[.242,.342],[.198,.415],[.144,.464],[.109,.48],[0,.484]],36);top.scale.z=.801
 ball(g,c,0,.443,0,.159,.138,.161)
 if(mode===1){
  pipe(g,cream,.01,[0,.019,.208],[0,.176,.219],[0,.368,.182],[0,.415,.112])
  for(let s of sides)oval(g,c,s*.125,.392,.055,.143,.083,.144,-s*.392)
 }else if(mode===2){
  for(let s of sides)flank(g,cream,.113,.148,.051,s*.073,.362,.165,-s*.52)
  for(let j=0;j<3;j++)disk(g,cream,0,.093+j*.077,.211,.018,.016,16)
 }else if(mode===3){
  for(let j=0;j<3;j++){
   let o=ring(g,cream,0,.095+.078*j,0,.266-j*.004,.015);o.rotation.x=PI/2;o.scale.y=.812
  }
 }
}
function eyes(g,hood,expr,i,pos,angle){
 let h=group(g,...pos)
 h.rotation.set(...angle,'YXZ');h.userData.joint=[0,-.26,-.01]
 headwear(h,i,hood,expr)
 return h
}
export function expanded(root,i,hood,expr){
 const body=(x,y,z,roll=0,bend=0)=>{let g=group(root,x,y,z);g.rotation.z=roll;g.rotation.x=bend;return g}
 const head=(g,az=0,roll=0,tilt=0,x=0,y=.753,z=.007)=>eyes(g,hood,expr,i,[x,y,z],[tilt,az,roll])
 if(i===9){
  const g=body(.017,.665,0,-.116,.163)
  outfit(g,coral,0x416a9c,1);head(g,-.366,.25,-.108,-.055)
  arm(g,coral,-1,[-.431,.294,.059],[-.628,.464,.123],cream)
  arm(g,coral,1,[.392,.202,-.03],[.617,.184,-.097],cream)
  for(let s of sides){
   const ankle=V(s*.332-.017,-.387+.041*s,.031)
   ankle.y+=(.309-g.position.y-ankle.clone().applyQuaternion(g.quaternion).y)/V(0,1,0).applyQuaternion(g.quaternion).y
   const boot=leg(g,0x416a9c,coral,s,[s*.238,-.099,.143],ankle.toArray())
   boot.quaternion.copy(g.quaternion).invert().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.413*s))
  }
  const deck=group(root,0,.169,0)
  box(deck,yellow,0,0,0,1.105,.066,.373,.031)
  for(let s of sides){
   let lip=group(deck,s*.55,.017,0);lip.rotation.z=.211*s
   box(lip,yellow,0,0,0,.212,.064,.367,.032)
   oval(deck,yellow,s*.626,.036,0,.084,.03,.163,.195*s)
   box(deck,navy,s*.395,-.044,0,.092,.054,.109,.009)
   band(deck,navy,.027,[s*.395,-.072,-.16],[s*.395,-.072,.16])
   for(let j of sides){
    disk(deck,coral,s*.395,-.081,j*.149,.087,.074,24)
    disk(deck,cream,s*.395,-.081,j*.188,.037,.011,24)
   }
  }
 }else if(i===10){
  let g=body(0,.322,0,.055,.041)
  outfit(g,gold,green,1);head(g,.214,-.156,-.093,.009,.768)
  leg(g,green,brown,-1,[-.268,-.188,.112],[-.291,-.166,-.188],.971,-.364)
  leg(g,green,brown,1,[.299,.045,.283],[.241,-.261,.244],.035,.359)
  for(let s of sides)arm(g,gold,s,[s*.324,.195,.112],[s*.195,.352,.371],olive)
  let a=group(g,0,.358,.412);a.rotation.y=.122
  box(a,ink,0,0,0,.389,.237,.155,.035)
  box(a,gray,0,.079,.004,.412,.079,.153,.017)
  box(a,ink,-.01,.117,0,.119,.054,.092,.012)
  drum(a,red,-.123,.127,0,.025,.026,.025)
  for(let [r,z,c] of [[.108,.081,gray],[.096,.124,navy],[.076,.159,ink],[.06,.164,0x21508c]])disk(a,c,.019,-.014,z,r,.052)
  ball(a,white,.004,.003,.195,.012)
  ring(a,gray,.019,-.014,.188,.068,.005)
  box(a,cream,.132,.074,.083,.072,.043,.012,.006)
  disk(a,red,-.126,.022,.078,.014,.009)
  pipe(g,brown,.012,[-.194,.375,.39],[-.251,.274,.292],[0,.045,.242],[.249,.257,.281],[.194,.375,.397])
 }else if(i===11){
  const g=body(0,.655,0,.101)
  outfit(g,pink,0xdf547c,1);head(g,.167,.063,-.057)
  leg(g,0xdf547c,white,-1,[-.167,-.201,.033],[-.125,-.436,-.008],0,-.24,-.098,true)
  leg(g,0xdf547c,white,1,[.215,-.194,.005],[.441,-.071,-.176],.286,.458,.905,true)
  arm(g,pink,-1,[-.439,.44,0],[-.529,.759,.023],white)
  arm(g,pink,1,[.386,.252,.014],[.524,.116,-.056],white)

  daisy(g,.113,.244,.182,.056,yellow,red)
 }else if(i===12){
  let g=body(0,.508,.138,-.062)
  outfit(g,0x79b8db,navy,2);head(g,-.128,-.164,.01)
  limb(g,red,[[0,.414,.19,.035],[0,.351,.201,.027],[.028,.177,.24,.043],[.053,.096,.224,0]])
  for(let s of sides){
   leg(g,navy,ink,s,[s*.149,-.035,.271],[s*.154,-.306,.323],-.201,s*.11)
  }
  arm(g,0x79b8db,1,[.307,.136,.131],[.285,.104,.286],white)
  arm(g,0x79b8db,-1,[-.309,.186,.121],[-.363,.332,.334],white)
  const a=group(g,-.474,.335,.369)
  lathe(a,white,0,0,0,[[0,-.087],[.087,-.087],[.096,-.075],[.105,.101],[.094,.11],[.087,.097],[.088,.069],[0,.069]])
  drum(a,brown,0,.078,0,.089,.087,.008)
  ring(a,cream,.109,.002,0,.051,.016)
  for(let j=0;j<3;j++){
   let p=group(root,0,.068+.123*j,-.024)
   p.rotation.y=[.097,-.082,.013][j]
   let color=[blue,gold,coral][j]
   box(p,cream,0,0,0,.854,.115,.579,.02)
   for(let s of sides)box(p,color,0,.052*s,0,.882,.02,.61,.01)
   box(p,color,0,0,.289,.885,.124,.063,.03)
   box(p,white,-.072,0,.321,.307,.066,.008)
   disk(p,ink,.295,0,.322,.029,.009)
   for(let n=0;n<2;n++)box(p,navy,-.153+n*.104,0,.326,.052+n*.025,.012,.003)
   for(let s of sides)box(p,tan,.427*s,.006,0,.003,.006,.556)
  }
 }else if(i===13){
  let g=body(0,.487,0,-.036)
  outfit(g,purple,0x5d449d,2);head(g,.13,.091,.027)
  for(let s of sides){
   leg(g,0x5d449d,orange,s,[s*.229,-.187,.014],[s*.292,-.378,.022],.027,s*.439,.034)
   arm(g,purple,s,[s*.309,.15,.097],[s*.218,.14,.336],lilac)
   for(let j=0;j<2;j++){
    let h=j?.778:.06
    limb(g,0x9f68d5,[[s*.11,.252,-.083,.077],[s*.351,.31,-.11,.073],[s*.532,j?.503:.148,-.031,.064],[s*.62,h,.073,.047],[s*.571,h+.048,.113,.025],[s*.55,h+.031,.124,0]])
    for(let n=0;n<3;n++)ball(g,0xfba9c9,s*(.43+n*.063),.383+(j?.061:-.093)*n-(j?0:.15),.001,.022,.021,.022)
   }
  }
  let pen=group(g,-.585,.121,.142);pen.rotation.z=.627
  drum(pen,navy,0,0,0,.019,.019,.231);drum(pen,gray,0,-.14,0,.019,.002,.055)
  let lower=group(g,.601,.134,.142);lower.rotation.z=-.22
  box(lower,cream,0,0,0,.145,.178,.021,.01);box(lower,navy,0,.077,.015,.064,.039,.021,.009)
  for(let j=0;j<3;j++)box(lower,blue,0,.028-.035*j,.011,.091-j*.013,.009,.004)
  let phone=group(g,-.602,.834,.085);phone.rotation.z=.287
  box(phone,navy,0,0,0,.156,.256,.037,.017);box(phone,cyan,0,0,.018,.128,.205,.008,.004)
  for(let j=0;j<3;j++)box(phone,white,0,.055-.047*j,.023,.092,.024,.003)
  let memo=group(g,.621,.863,.081);memo.rotation.z=-.192
  box(memo,yellow,0,0,0,.213,.218,.033,.012)
  for(let j=0;j<3;j++)box(memo,brown,-.008,.057-.042*j,.018,.127,.01,.006)
  box(g,gray,0,.167,.323,.511,.022,.262,.011)
  box(g,gray,0,.267,.43,.514,.269,.034,.016).rotation.x=.163
  disk(g,white,0,.265,.449,.036,.008)
 }else if(i===14){
  const g=body(0,.414,-.181,0,.404)
  outfit(g,teal,blue,3)
  eyes(root,hood,expr,i,[-.031,1.124,.271],[.098,.11,.594])
  for(let s of sides){
   leg(g,blue,brown,s,[s*.154,.021,.299],[s*.159,-.178,.193],-.41,.21*s)
   arm(g,teal,s,[s*.349,.373,.301],[-s*.064,.543,.506],cream)
  }
  box(root,mint,0,.619,.307,.991,.082,.526,.041)
  box(root,0x429884,0,.532,.425,.845,.126,.049,.011)
  for(let s of sides)for(let a of [-.225,.217]){
   band(root,olive,.029,[s*.412,.022,.31+a],[s*.377,.615,.31+a])
   ball(root,brown,s*.412,.029,.31+a,.041)
  }
  box(root,navy,0,.271,-.161,.811,.088,.451,.034)
  for(let s of sides){
   for(let z of [-.32,-.012])box(root,navy,s*.322,.133,z,.063,.286,.065,.016)
   box(root,navy,s*.322,.118,-.163,.035,.034,.299,.01)
  }
 }
 else if(i===15){
  const g=body(.124,.518,0,-.132)
  outfit(g,yellow,navy,0);head(g,.197,.056,-.038,.017,.753,.012)
  oval(g,navy,0,.036,.009,.271,.168,.21)
  box(g,navy,0,.176,.167,.368,.218,.101,.05)
  for(let s of sides){
   flank(g,navy,.047,.273,.036,s*.158,.3,.16,-s*.13)
   disk(g,gold,.149*s,.245,.223,.02,.014)
  }
  arm(g,yellow,-1,[-.326,.27,-.03],[-.447,.117,.029],gold)
  arm(g,yellow,1,[.318,.213,.064],[.303,.346,.239],gold)
  leg(g,navy,cobalt,1,[.219,-.164,.132],[.307,-.317,.291],-.397,.28,.026)
  leg(g,navy,cobalt,-1,[-.169,-.202,-.145],[-.222,-.443,-.283],.266,-.41,.035)
  let suitcase=group(root,-.427,.278,.027);suitcase.rotation.z=-.295
  box(suitcase,blue,0,0,0,.361,.431,.243,.069)
  for(let j=-1;j<=1;j++)box(suitcase,0x8bc8ed,j*.091,0,.118,.023,.337,.021,.011)
  for(let s of sides){
   band(suitcase,gray,.012,[s*.061,.173,0],[s*.061,.377,0])
   disk(suitcase,navy,s*.114,-.226,.009,.045,.171)
  }
  box(suitcase,ink,0,.379,0,.196,.045,.054,.021)
  for(let s of sides){
   box(suitcase,navy,s*.178,0,0,.009,.306,.016,.003)
   disk(suitcase,gray,s*.114,-.226,.097,.017,.008)
  }
  const tag=group(suitcase,.057,.286,.021);tag.rotation.z=.237
  box(tag,red,0,0,0,.061,.104,.018,.008)
  box(tag,cream,0,0,.01,.041,.053,.003)
 }else if(i===16){
  const g=body(0,.343,-.021,.011)
  outfit(g,0x85acf1,lilac,2);head(g,-.139,-.062,.055)
  const a=group(root)
  drum(a,yellow,0,.053,0,.436,.403,.098)
  for(let j=0;j<18;j++){
    let t=TAU*j/18;const p=group(a);p.rotation.y=t
    const strut=box(p,yellow,0,.312,.463,.062,.506,.054,.026);strut.rotation.x=.149
  }
  for(let j=0;j<3;j++){
   let y=[.056,.311,.569][j]
   let o=ring(a,yellow,0,y,0,.425+j*.037,j===2?.047:.029,64);o.rotation.x=PI/2
  }
  for(let j=0;j<4;j++)for(let k=0;k<6;k++){
   let t=k*PI/3+j*.532
   oval(a,[pink,mint,lilac,cream][(k+j)%4],.262*Math.sin(t),.14+.097*j,.262*Math.cos(t),.167,.112,.163)
  }
  for(let s of sides)arm(g,0x84aff0,s,[s*.281,.245,.184],[s*.152,.248,.467],cream)
  let sock=group(a,.319,.581,.421);sock.rotation.y=.61
  limb(sock,cream,[[0,-.015,-.117,.057],[0,.032,.012,.063],[0,-.069,.076,.062],[0,-.193,.079,.061],[-.087,-.224,.089,.048],[-.111,-.216,.089,0]])
  for(let j=0;j<2;j++)drum(sock,pink,0,-.061-j*.041,.074,.065,.065,.019)
  oval(sock,pink,-.087,-.215,.086,.055,.051,.057)
  limb(a,lilac,[[-.305,.458,.11,.089],[-.426,.621,.168,.109],[-.505,.521,.237,.093],[-.508,.41,.251,.061]])
 }else if(i===17){
  const g=body(0,.31,-.041)
  outfit(g,cream,gold,0)
  const h=head(g,-.062,.044,.099,0,.743,.011)
  // The mouth stays on the strands through the small slurping motion.
  h.userData.joint=[0,-.101,.454]
  h.updateMatrix()
  const lip=V(...h.userData.joint).applyMatrix4(h.matrix)
  const stool=lathe(g,teal,0,0,-.051,[[0,-.327],[.257,-.327],[.269,-.313],[.269,-.156],[.248,-.116],[0,-.116]])
  stool.scale.z=.84
  oval(g,0x197373,0,-.129,-.051,.285,.053,.24)
  for(let s of sides){
   oval(g,gold,s*.162,-.035,.117,.113,.109,.19).rotation.y=s*.315
   lathe(g,gold,s*.21,0,.254,[[0,-.132],[.084,-.132],[.092,-.123],[.098,-.091],[.111,-.065],[.116,-.033],[.112,-.003],[.102,.024],[.086,.044],[.066,.061],[.041,.073],[.02,.077],[0,.078]])
   drum(g,cream,s*.21,-.123,.254,.093,.09,.035)
   const foot=group(g,s*.21,-.22,.26)
   foot.rotation.y=s*.205
   const sole=lathe(foot,cream,0,0,.049,[[0,-.107],[.096,-.107],[.116,-.103],[.128,-.091],[.129,-.055],[.123,-.044],[.103,-.038],[0,-.038]])
   sole.scale.z=1.55
   oval(foot,cobalt,0,-.028,.055,.124,.092,.182)
   oval(foot,cobalt,0,.028,-.014,.107,.096,.114)
   drum(foot,0x233a84,0,.098,-.007,.107,.107,.036)
   for(let j=0;j<2;j++) {
    const y=.081-j*.023,z=.09+j*.028
    pipe(foot,white,.008,[-.051,y-.014,z-.005],[0,y,z+.011],[.051,y-.014,z-.005])
   }
   for(let d of sides)pipe(foot,cream,.008,[d*.087,.024,-.056],[d*.112,.002,.011],[d*.12,-.015,.065])
  }
  arm(g,cream,-1,[-.332,.235,.115],[-.292,.412,.394],white)
  arm(g,cream,1,[.31,.148,.102],[.153,.213,.416],white)
  const bowl=group(g,0,.193,.412)
  lathe(bowl,white,0,0,0,[[0,-.034],[.104,-.034],[.115,0],[.162,.043],[.186,.102],[.203,.165],[.193,.179],[.172,.163],[0,.152]])
  drum(bowl,red,0,.124,0,.196,.189,.019)
  drum(bowl,0xd68a25,0,.164,0,.184,.18,.006)
  for(const [x,z] of [[.054,.107],[-.024,.128],[.065,-.086],[-.084,-.081],[.004,-.043]]){
   ring(bowl,olive,x,.169,z,.013,.004,14).rotation.x=PI/2
  }
  for(let j=-1;j<=1;j++){
   const x=j*.016
   pipe(g,0xffbf1b,.008,[lip.x+x,lip.y-.002,lip.z],[lip.x+x,.567,.476],
    [x-.017,.51,.488],[x-.028,.458,.489],[x-.034,.401,.462],[x-.026,.353,.446])
  }
  for(let j of [-1,1]){
   band(g,brown,.0095,[-.393,.382+j*.028,.431],[.023,.475+j*.004,.489+j*.019])
   oval(bowl,cream,j*.109,.179,.027,.063,.032,.054)
   oval(bowl,yellow,j*.109,.201,.048,.032,.019,.031)
  }
 }else if(i===18){
  let g=body(-.066,.326,-.019,.113)
  outfit(g,0xc73934,cream,2);head(g,.32,.123,-.082,-.008,.733,.003)
  leg(g,cream,red,-1,[-.177,-.178,.048],[-.313,-.138,-.197],.973,-.682)
  leg(g,cream,red,1,[.211,.031,.202],[.249,-.283,.298],.043,.14,-.097)
  arm(g,0xc73934,-1,[-.227,.203,.227],[.074,.281,.412],red)
  arm(g,0xc73934,1,[.347,.195,.125],[.309,.291,.378],red)
  let flowers=group(g,.219,.291,.409);flowers.rotation.z=-.477
  drum(flowers,tan,0,.046,0,.228,.067,.378)
  drum(flowers,cream,0,-.034,0,.138,.12,.034)
  for(let s of sides){
   const loop=ring(flowers,red,.029*s,-.031,.138,.026,.007)
   loop.scale.y=.58;loop.rotation.z=s*.38
   pipe(flowers,red,.006,[0,-.034,.137],[s*.017,-.071,.114],[s*.039,-.103,.107])
  }
  for(let j=0;j<7;j++){
   let a=j*TAU/7,x=.179*Math.sin(a),z=.15*Math.cos(a)
   oval(flowers,green,x,.241,z,.054,.135,.057,-Math.sin(a)*.513)
  }
  for(let [j,[x,y,z]] of [[-.071,.319,.052],[.074,.327,.041],[-.149,.242,.12],[.031,.226,.191],[.154,.252,.14]].entries())
   daisy(flowers,x,y,z,.103,j%2?white:yellow,j%2?yellow:orange)
 }else if(i===19){
  const g=body(-.047,.612,0,.144)
  outfit(g,yellow,cream,2);head(g,.096,.111,-.021,-.04,.773)
  let coat=drum(g,yellow,0,.049,0,.252,.316,.211);coat.scale.z=.804
  for(let j=0;j<3;j++)disk(g,white,0,.237-j*.106,.225,.023,.026)
  arm(g,yellow,-1,[-.379,.251,.111],[-.547,.301,.204],gold)
  arm(g,yellow,1,[.389,.368,.088],[.467,.631,.213],gold)
  leg(g,cream,orange,1,[.092,-.223,0],[.073,-.448,.042],.112,.42,-.42)
  leg(g,cream,orange,-1,[-.214,-.158,.009],[-.421,-.118,-.144],.921,-.426,-.36)
  const a=group(g,.465,.645,.20);a.rotation.z=-.423
  band(a,gray,.014,[0,-.077,0],[0,.565,0])
  pipe(a,red,.021,[0,.047,0],[0,-.084,0],[.062,-.113,0],[.104,-.051,0])
  lathe(a,red,0,.274,0,[[0,.278],[.112,.257],[.224,.22],[.323,.124],[.396,-.009],[.414,-.002],[.378,.099],[.32,.179],[.226,.252],[.127,.289],[0,.304]],48)
  for(let j=0;j<8;j++){
   let rib=group(a,0,.273,0);rib.rotation.y=j*PI/4
   pipe(rib,coral,.007,[0,.303,0],[.135,.29,0],[.31,.199,0],[.421,-.009,0])
   ball(rib,coral,.413,-.003,0,.021)
  }
  drum(a,red,0,.61,0,.011,.018,.107)
  oval(root,0x4dc2e9,.079,.049,0,.367,.058,.276)
  for(let j=0;j<8;j++){
   const q=group(root,.079,.047,0);q.rotation.y=j*PI/4
   limb(q,0x4dc2e9,[[.145,0,0,.043],[.242,.045,0,.034],[.306,.14+.029*(j%3),0,.021],[.314,.151+.029*(j%3),0,0]])
   ball(q,0x4dc2e9,.308,.139+.029*(j%3),0,.027)
  }
 }else if(i===20){
  let g=body(.032,.458,.016,.27,-.084)
  outfit(g,navy,ink,2);head(g,.197,.147,-.177,.004,.81)
  leg(g,ink,navy,-1,[-.306,-.101,.027],[-.503,-.222,.038],.024,-.461,-.262)
  leg(g,ink,navy,1,[.351,-.167,.054],[.322,-.439,.02],0,.39,-.261)
  const a=group(g,-.094,.13,.266);a.rotation.z=.673
  for(let s of sides){
   oval(a,teal,-.089,s*.085,0,.186,.136,.071)
   oval(a,teal,.082,s*.071,0,.141,.118,.069)
  }
  oval(a,cream,.032,0,.065,.142,.117,.017)
  box(a,brown,.352,0,.04,.608,.088,.031,.013)
  for(let n=0;n<11;n++)box(a,gray,.143+n*.044,0,.057,.006,.083,.005)
  box(a,teal,.721,0,.041,.187,.129,.051,.023)
  for(let j=0;j<3;j++)for(let s of sides)disk(a,gray,.671+.049*j,s*.063,.058,.019,.037,12)
  for(let j=-1;j<=1;j++)band(a,cream,.004,[-.113,j*.021,.084],[.765,j*.021,.084])
  box(a,gray,-.104,0,.084,.047,.141,.017,.005)
  arm(g,navy,-1,[-.326,.161,.166],[-.102,.143,.364],ink)
  arm(g,navy,1,[.317,.167,.147],[.302,.414,.32],ink)
 }else if(i===21){
  let g=body(0,.301,0)
  outfit(g,teal,teal,1);head(g,0,-.047,-.041)
  oval(root,lilac,0,.104,0,.491,.117,.368)
  let piping=ring(root,purple,0,.108,0,.484,.012);piping.rotation.x=PI/2;piping.scale.y=.744
  for(let s of sides){
   limb(g,teal,[[s*.113,.031,0,.122],[s*.28,-.005,.082,.125],[s*.327,-.036,.181,.141],[s*.256,-.011,.257,.123],[s*.072,-.006,.291,.085]])
   band(g,cream,.091,[s*.122,-.008,.292],[s*.064,-.004,.292])
   oval(g,cream,s*.043,.011,.311,.063,.074,.111,-s*.452)
   arm(g,teal,s,[s*.324,.172,.043],[s*.345,.14,.268],green)
   oval(g,skin,s*.354,.147,.302,.094,.052,.065,s*.339)
   band(g,cream,.099,[s*.333,.157,.141],[s*.334,.155,.153])
  }
 }else if(i===22){
  let g=body(.054,.588,0,.204)
  outfit(g,orange,ink,1);head(g,.011,.193,-.159,-.021,.777,.064)
  for(let s of sides){
   let x=s===-1?-.369:.087,y=s===-1?-.413:-.512
   band(g,skin,.082,[.119*s,-.098,0],[x,y,.02])
   band(g,ink,.138,[.113*s,.017,0],[.143*s-.04,-.19,0])
   band(g,white,.096,[x,y,.025],mix([x,y,.025],[.113*s,0,0],.333))
   band(g,orange,.101,mix([x,y,.025],[.113*s,0,0],.228),mix([x,y,.025],[.113*s,0,0],.271))
   shoe(g,orange,x,y,.019,0,s*.113,-.204)
   let joints=[[s*.164,.31,-.019,.092],[s*.332,.554,-.117,.094],[s*.409,.926,-.119,.087],[s*.296,1.215,-.056,.092],[s*.134,1.346,0,.076]]
   limb(g,orange,joints,36)
   band(g,cream,.077,[s*.158,1.327,0],[s*.105,1.371,.001])
   oval(g,skin,s*.062,1.358,.01,.092,.063,.081,-.11*s)
   band(g,cream,.085,[s*.189,1.302,-.01],[s*.172,1.315,-.005])
  }
 }else if(i===23){
  const g=body(0,.302,-.031,0,-.222)
  outfit(g,yellow,yellow);head(g,-.095,-.094,-.111,.007,.757,.051)
  let ringRoot=group(root,0,.249,0)
  for(let j=0;j<16;j++){
   const a=group(ringRoot);a.rotation.x=PI/2;a.rotation.z=j*TAU/16
   mesh(a,new T.TorusGeometry(.411,.211,22,12,TAU/16+.0004),j%2?coral:cream)
  }
  ring(ringRoot,0xe57e73,0,0,0,.619,.011,64).rotation.x=PI/2
  // Model the seated pose in the float's frame. The torso leans back, but
  // the ankles are set by the shins, independent of the pitch of the chest.
  for(const s of sides){
   // Let each palm settle into the curved top of the inflatable.
   limb(root,skin,[
    [s*.161,.617,-.098,.074],[s*.265,.625,-.091,.101],
    [s*.397,.578,-.043,.096],[s*.482,.516,.021,.078],
    [s*.516,.471,.069,.069],[s*.525,.461,.105,.074],
    [s*.524,.458,.154,.052],[s*.521,.457,.177,0]
   ],30)
   oval(root,skin,s*.469,.468,.12,.038,.037,.041)
   const lift=s<0?.068:0
   const ankle=V(s*.194,.386+lift,.703-lift*.46)
   limb(root,skin,[
    [s*.112,.364,.05,.102],
    [s*.136,.469,.189,.112],
    [s*.157,.558+lift*.45,.319,.109],
    [s*.164,.576+lift*.55,.397,.101],
    [s*.169,.527+lift*.83,.506,.093],
    [s*.182,.447+lift,.611,.085],
    [...ankle.toArray(),.066]
   ],33,20)
   // +Z runs from the heel to the toes. Rotate the entire sandal with the foot.
   const foot=group(root,...ankle.toArray())
   foot.rotation.set(s<0?-.74:-.55,s*.185,-s*.13,'YXZ')
   oval(foot,skin,0,.009,-.005,.078,.079,.085)
   oval(foot,skin,0,.006,.066,.094,.066,.133)
   sole(foot,cream,-.101,.056,.109,.163)
   const strap=lathe(foot,mint,0,0,.101,[
    [0,-.051],[.091,-.051],[.1,-.047],[.106,-.036],
    [.106,.036],[.1,.047],[.091,.051],[0,.051]
   ],32)
   strap.rotation.x=PI/2
   const vertices=strap.geometry.attributes.position
   for(let j=0;j<vertices.count;j++){
    const z=vertices.getZ(j)
    vertices.setZ(j,z>0?Math.min(.037,z):z*.83)
   }
   strap.geometry.computeVertexNormals()
   drum(foot,cream,0,.087,.105,.032,.034,.012,22)
   oval(foot,yellow,0,.095,.105,.024,.009,.024)
  }
 }
}
