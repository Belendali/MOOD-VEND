import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {letters,sets} from './src/catalog.mjs'
import {execFileSync} from 'node:child_process'
fs.mkdirSync('.drafts',{recursive:true})
import {figure} from './src/figures.mjs'
import {code,stories} from './src/catalog.mjs'

const dir='preview/details'
fs.mkdirSync(dir,{recursive:true})
if(!process.argv.includes('--notes')){
execFileSync(process.execPath,['build.mjs','--turnaround'])
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({viewport:{width:2048,height:1800},offline:true})
 p.on('pageerror',e=>console.log(e))
 await p.goto(pathToFileURL('.drafts/turnaround.html').href)
 await p.evaluate(()=>Promise.all(['600 24px MVdisplay','700 24px MVlabel'].map(face=>document.fonts.load(face))))
 for(let k=0;k<sets.length;k++){
  await p.evaluate(k=>window.showSet(k),k)
  const name=dir+'/'+letters[k]+'.jpg'
  await p.screenshot({path:name,quality:95})
  console.log(name)
 }
}finally{await b.close()}
}
const details=[
 '斜挎带延伸到后背，抬起的前脚露出圆弧鞋底和防滑纹。',
 '手提包搭扣贴合翻盖，领带和西装扣保留独立的厚度。',
 '耳机包住帽子两侧，胸前的工牌补上了头像和两行小字。',
 '花盘前后有两层花瓣，鞋底沿着鞋头收圆，胸针保留凸起的笑脸。',
 '背面的软刺重新贴合弧形帽壳，双手一上一下抱着靠垫。',
 '双手握住手机，摄像头贴合机身，袖口换成两道连续的滚边。',
 '背带裤腰改成连续的弧形，后背不再露出锯齿状的白色衣角。',
 '扶月亮的手移到抱枕外面，侧面能看到手掌和袖口包住月亮。',
 '叶脉沿着两片叶子的弧度走，花盆下的鞋底也做了弧度。',
 '两只鞋的落点按滑板顶面校正，轮轴与板面之间加了支架。',
 '相机增加镜头圈、闪光灯和指示点，跪姿可以从背面看到鞋底纹路。',
 '轮滑鞋加了轮轴和轮毂中心，抬起的那条腿能看到滚轮底部。',
 '三本文件夹紧贴叠放，书脊增加标签和页边线，手里的杯子有内壁。',
 '补上便签上的清单，腕足上的吸盘向内收，背面能看到支撑道具的触手。',
 '给凳子补齐前腿和两侧横撑，抬高趴桌的手腕，减少手和桌面的重叠。',
 '圆窗的窗框和十字格相接，拉杆箱补上行李牌、中缝和轮毂。',
 '后脑勺补齐羊毛卷。篮筐侧面能看到搭在边缘的袜子。',
 '面条和点头动作共用嘴部支点，碗里增加葱花。鞋底与矮凳落在同一平面。',
 '包花纸的下端加了蝴蝶结，抬起的后脚露出防滑纹。',
 '雨滴收回到云帽表面，校正雨衣纽扣。侧面可以看到伞骨和水花。',
 '从侧面检查握琴姿势，琴弦和调音旋钮保留立体结构，鞋底随脚尖转向。',
 '盘坐的双腿压在坐垫上，袖子换成贴合手腕的窄边。',
 '伸展的手臂用袖口条纹收边，鞋底沿弧形鞋面压出双层轮廓。',
 '膝盖从泳圈上方自然弯下，双脚一高一低，薄荷色凉鞋随脚掌一起转动。'
]
const counts=stories.map((_,i)=>figure(i).geometry.index.count/3)
console.log('Triangles', Math.min(...counts),Math.max(...counts),counts.reduce((a,b)=>a+b,0))
fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MOOD VEND · 24 款模型细节</title>
<style>
@font-face{font-family:MVdisplay;src:url(../../src/fonts/display.woff2) format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:MVlabel;src:url(../../src/fonts/label.woff2) format('woff2');font-weight:700;font-display:swap}
nav a,li b{font-family:MVdisplay,MVlabel,"PingFang SC",sans-serif}
*{box-sizing:border-box}
body{background:#f3f3ef;margin:auto;color:#102733;font:16px/1.55 "Helvetica Neue","PingFang SC",sans-serif}
main{max-width:1440px;margin:auto;padding:0 3.125%}
nav{position:sticky;top:0;z-index:1;background:#102733;color:white;display:flex;flex-wrap:wrap;justify-content:center;padding:11px 0;gap:6px}
nav a{color:inherit;text-decoration:none;border-radius:60px;padding:6px 13px;font-weight:700}
nav a:hover,nav a:focus{background:#ffbf22;color:#102733}
section{scroll-margin-top:66px;padding-bottom:64px;border-bottom:1px solid #10273342}
img{display:block;width:106.66%;margin:0 -3.33%;cursor:zoom-in}
ul{display:grid;grid-template-columns:repeat(3,1fr);gap:3%;list-style:none;margin:0;padding:0}
b{font-size:1.1em}small{color:#56636a;margin-left:10px;white-space:nowrap}
p{margin:6px 0;color:#344b54;text-wrap:pretty}
footer{font-size:14px;color:#58676d;padding:27px 0 50px}
@media(max-width:1050px){nav span{display:none}nav{gap:0}nav a{padding:4px 10px}ul{font-size:14px}small{margin-left:6px}}
@media(max-width:740px){ul{grid-template-columns:1fr;gap:14px;padding:10px 5px}section{padding-bottom:25px;scroll-margin-top:64px}nav a{padding:5px 9px}}
</style>
<nav>${sets.map((s,i)=>'<a href="#'+letters[i]+'">'+letters[i]+'<span> '+s+'</span></a>').join('')}</nav><main>
${sets.map((s,k)=>'<section id="'+letters[k]+'"><a href="'+letters[k]+'.jpg"><img width="2048" height="1800" style="height:auto" loading="lazy" src="'+letters[k]+'.jpg" alt="'+s+'四面图，点击看大图"></a><ul>'+[0,1,2].map(j=>{
 const i=k*3+j
 return '<li><b>'+code(i)+'　'+stories[i][0]+'</b><small>'+counts[i].toLocaleString('en-US')+' 个三角面</small><p>'+details[i]+'</p></li>'
}).join('')+'</ul></section>').join('\n')}
<footer>四面图使用单款展示的完整精度模型。三角面数包含服装和配件，橱窗展示使用简化版本。点击图片可在浏览器中放大。</footer></main></html>`)
