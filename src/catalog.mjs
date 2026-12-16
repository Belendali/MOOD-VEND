import {inflateSync} from 'three/addons/libs/fflate.module.js'
import {mat} from './shape.mjs'
import {figure,shelfFigure} from './figures.mjs'
export const sets=['早八漂流','社交电量','下班以后','周末出逃','工位求生','租房日记','偶尔浪漫','原地充电']
export const english=['MORNING SHIFT','SOCIAL BATTERY','CLOCKED OUT','WEEKEND ESCAPE','DESK LIFE','RENTAL DIARIES','SMALL ROMANCES','RECHARGE']
export const letters='ABCDEFGH'
export const stories=[
 ['别催，跑着呢','绿灯还剩七秒，我和早餐一起冲过了斑马线。'],
 ['浅睡区','地铁上眯了三站，梦里已经辞了两次职。'],
 ['通勤候鸟','耳机里没放歌。只是想让这二十分钟安静一点。'],
 ['笑容在岗','今天的笑容已打卡，本人还在加载。'],
 ['抱紧一点','朋友问我怎么不去聚会。我说，今晚的拥抱有约了。'],
 ['正在输入','打了又删，删了又打。最后回了一只猫。'],
 ['一人份早餐','睡到中午，也坚持把第一顿叫作早餐。'],
 ['再借五分钟','白天的时间都给了别人，睡前这五分钟想留给自己。'],
 ['慢半拍发芽','同学群里又有人升职了。今天，我长出了第二片叶子。'],
 ['陆地冲浪','工作日怕迟到，周六特意绕远路，去滑那段长长的坡。'],
 ['蹲一个春天','蹲在马路牙子上，给砖缝里的第一朵小花拍了二十张。'],
 ['倒着也会滑','刚学会刹车，就敢跟路过的小狗挥手了。'],
 ['再等一分钟','离下班还有一分钟。咖啡已经凉了，椅子还在转。'],
 ['分身乏术','一边开会一边回消息。多长了四只手，也没腾出一只来吃饭。'],
 ['午休请静音','趴下之前定了三个闹钟，每一个都比上一个晚两分钟。'],
 ['带着家走','第五次搬家，最先装进行李箱的，还是妈妈寄来的那床被子。'],
 ['周日大洗','洗衣机停了。晾衣杆上的那只袜子，等了一周也没等到另一只。'],
 ['加个蛋吧','一个人也要开火。今晚的泡面，加了两颗蛋。'],
 ['顺路买了花','绕了三条街才碰到花店，见面却只说了句，顺路。'],
 ['踩一下水','小时候绕着水坑走。现在鞋是自己买的，可以跳进去了。'],
 ['卧室主唱','隔壁刚敲了两下墙。我把音量拧小，给自己加了一首安可。'],
 ['离线十五分','把手机扣在地上。睁开眼，发现小猫也在跟着呼吸。'],
 ['舒展一下','今天的运动量，从一个长达八秒的哈欠开始。'],
 ['漂一会儿','泳池里没人追问我，下一步打算去哪儿。']
]
// The window holds two samples per series. The full set of three stays available in the draw and album.
export const samples=[[0,1],[3,4],[7,8],[9,10],[13,14],[15,17],[18,20],[21,23]]
export const code=i=>letters[Math.floor(i/3)]+'0'+(i%3+1)
function shadeModel(o,i,file){
 const cols=o.geometry.attributes.color
 const raw=atob(file),bytes=new Uint8Array(raw.length)
 for(let k=0;k<raw.length;k++)bytes[k]=raw.charCodeAt(k)
 const ao=inflateSync(bytes)
 if(ao.length!==cols.count)throw Error('Rebake shading for '+code(i))
 for(let v=0;v<cols.count;v++){
  const shade=ao[v]/255
  cols.setXYZ(v,cols.getX(v)*shade,cols.getY(v)*shade**1.08,cols.getZ(v)*shade**1.13)
 }
 o.name=code(i)+' '+stories[i][0]
 return o
}
export function catalog(){
 const paint=mat(0xffffff,.365,0,{vertexColors:true})
 const figures=[],aoFiles=AO,displayFiles=typeof LOW==='undefined'?[]:LOW
 for(let i=0;i<stories.length;i++){
  Object.defineProperty(figures,i,{configurable:true,enumerable:true,get(){
   const o=shadeModel(figure(i,paint),i,aoFiles[i])
   Object.defineProperty(figures,i,{value:o,enumerable:true})
   return o
  }})
 }
 figures.paint=paint
 figures.sample=i=>shadeModel(shelfFigure(i,paint),i,displayFiles[i])
 return figures
}
