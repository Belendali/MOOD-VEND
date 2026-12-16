import {sets,stories,english} from './catalog.mjs'

// Labels printed on the cabinet and box stay in Japanese and English.
export const jpSeries=['朝の通勤','社交バッテリー','仕事帰り','週末トリップ','職場サバイバル','賃貸日記','小さなロマン','充電タイム']
export const jpNames=[
 '急いでるよ','電車でうとうと','静かな通勤',
 '接客スマイル','ぎゅっとして','入力中…',
 'ひとりの朝食','あと５分','遅咲きの芽',
 '街乗り','春みっけ','後ろ滑り',
 'あと１分','手が足りない','お昼寝中',
 '家ごと引越し','洗濯日和','卵をひとつ',
 'ついでに花を','水たまり','寝室ライブ',
 '１５分オフ','のびのび','ぷかぷか'
]
const enStories=[
 ['On the Run','Seven seconds left on the crossing light. My breakfast and I made a run for it.'],
 ['Three Stops','I dozed off for three stops and quit my job twice in my dreams.'],
 ['Quiet Commute','Nothing’s playing in my headphones. I just want twenty quiet minutes.'],
 ['Service Smile','My smile clocked in on time. The rest of me is still loading.'],
 ['Hold Me Tight','My friends asked why I skipped the party. I had a date with a very good hug.'],
 ['Typing…','Typed it. Deleted it. Typed it again. Sent a cat instead.'],
 ['Table for One','I slept till noon. I’m still calling this breakfast.'],
 ['Five More Minutes','Everyone else got my whole day. These last five minutes are mine.'],
 ['Late Bloomer','Another promotion in the class chat. I grew my second leaf today.'],
 ['Sidewalk Surf','On weekdays I rush to work. On Saturdays I take the long way for this one hill.'],
 ['Tiny Spring','I crouched on the curb and took twenty photos of the first flower in the cracks.'],
 ['In Reverse','I just learned to brake. Now I’m waving at every dog I roll past.'],
 ['One More Minute','One minute till I clock out. My coffee’s cold. My chair’s still spinning.'],
 ['All Hands Full','On a call, answering messages. Four extra hands and still no free hand for lunch.'],
 ['Do Not Disturb','Before I put my head down, I set three alarms. Two minutes apart.'],
 ['Home in a Bag','My fifth move. The quilt Mum sent me still goes in the suitcase first.'],
 ['Laundry Day','The wash is done. One sock has been waiting a week for the other.'],
 ['Add an Egg','Cooking for one still counts. Tonight my instant noodles get two eggs.'],
 ['Just Passing By','I went three blocks out of my way for flowers. “The shop was on my way,” I said.'],
 ['Puddle Jump','As a kid I stepped around puddles. I buy my own shoes now. I can jump.'],
 ['Bedroom Encore','Two knocks on the wall. I turned it down and gave myself an encore.'],
 ['Offline for 15','I put my phone face down. When I opened my eyes, the cat was breathing in time with me.'],
 ['Big Stretch','Today’s workout started with an eight-second yawn.'],
 ['Adrift','Nobody in the pool is asking what I plan to do next.']
]
export const copy={
 en:{
  html:'en',title:'MOOD VEND · Blind Box Vending Machine',language:'Switch to Chinese',sound:'Sound effects',
  collection:'Collection',close:'Close collection',got:'Collected',missing:'Not yet',new:'New find!',repeat:'Hello again!',
  sets:english.map(s=>s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase())),stories:enStories,
  back:'Machine',return:'Back',next:'Continue',again:'Draw again',choose:'Pick this series',view:'Collection',
  hint:'Drag to rotate · Tap to animate',guide:'Drag the table to turn · Scroll or pinch to zoom · Tap a figure to view',empty:'Open a blind box to collect your first figure',
  browse:'Drag to look around. Tap a figure to select its series.',rotate:'Drag to rotate ',
  action:{wide:'Move closer',coin:'Insert coin',twist:'Turn knob',chute:'Pick up the box',tear:'Pull the seal to the right'},
  tip:{tear:'Drag the red tab to the right, or tap to tear',coin:'Drag the coin to the slot or tap it',twist:'Turn clockwise or tap the knob',chute:'Tap the box to meet today’s mood'}
 },
 zh:{
  html:'zh-Hans',title:'MOOD VEND · 青年状态贩售机',language:'切换到英文',sound:'音效',
  collection:'玩偶图鉴',close:'关闭图鉴',got:'已收集',missing:'未抽到',new:'新收集！',repeat:'又见面了！',
  sets,stories,back:'全景',return:'返回图鉴',next:'继续',again:'再抽一次',choose:'选这套去抽',view:'查看图鉴',
  hint:'拖动旋转 · 轻点互动',guide:'拖动桌面旋转 · 滚轮或双指缩放 · 轻点已获得的玩偶查看',empty:'打开盲盒，收集第一只玩偶',
  browse:'拖动环视，点击玩偶选择所在系列',rotate:'拖动旋转 ',
  action:{wide:'靠近投币口',coin:'投一枚币',twist:'转动旋钮',chute:'取出盲盒',tear:'向右撕开封条'},
  tip:{tear:'拖动红色拉片向右撕开，或轻点一下',coin:'拖动硬币到投币口，或轻点硬币',twist:'顺时针转动旋钮，或轻点一下',chute:'点击盒子，看看今天的你'}
 }
}
