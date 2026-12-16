// Short stereo cues synthesized on demand from an impact, resonant modes
// and surface noise. Only a buffer and its playback rate are needed per contact.
const tau=2*Math.PI
const lengths={slot:.31,coin:.92,pawl:.104,return:.092,grind:.11,release:1.24,flap:.412,fall:.46,land:.45,bounce:.401}
// Leave room for neighbouring cues to overlap and for the quieter unboxing audio.
const mix={slot:.66,coin:.69,pawl:.65,return:.69,grind:.7,release:.71,flap:.78,fall:.79,land:.66,bounce:.77}
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const coin=[[1987,.68,.044],[2742,.53,.027],[3612,.39,.065],[4681,.28,.033],[5313,.28,.052],[7331,.22,.018]]
const plate=[[153,1,.065],[239,.69,.041],[323,.45,.059],[498,.42,.040],[748,.27,.026],[1182,.13,.023],[1950,.085,.028]]
const catchPin=[[462,.86,.012],[883,1,.009],[1519,.53,.008],[2437,.38,.007],[3202,.23,.012]]
const toy=[[386,1,.021],[593,.77,.014],[972,.49,.018],[1698,.28,.010],[2811,.11,.008]]

function build(ctx,key){
 const sr=Math.min(44100,ctx.sampleRate),size=Math.round(lengths[key]*sr)
 const dry=new Float32Array(size)
 let seed=871+key.charCodeAt(0)*374+key.length*101
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const noise=()=>rand()*2-1
 // Separate decay for each partial keeps a common material identity at different pitches.
 function strike(at,modes,level,pitch=1,damping=1){
  const start=Math.round(at*sr)
  for(const [hz,v,decay] of modes){
   let phase=rand()*1.47,amp=level*v
   const f=tau*hz*pitch/sr,fall=Math.exp(-1/(decay*damping*sr))
   const stop=Math.min(size,start+Math.ceil(decay*damping*6.3*sr))
   for(let i=start;i<stop;i++){
    dry[i]+=Math.min(1,(i-start)/(sr*.00072))*amp*Math.sin(phase)
    phase+=f;amp*=fall
   }
  }
 }
 // Band-limited friction. A driven pair of low passes gives a moving,
 // irregular surface without the brittle white-noise edge of an oscillator.
 function rub(at,dur,level,lo,hi,attack,decay,roughness=.12){
  const start=Math.round(at*sr),n=Math.round(dur*sr)
  const a=1-Math.exp(-tau*lo/sr),b=1-Math.exp(-tau*hi/sr)
  const fall=Math.exp(-1/(sr*decay))
  let low=0,high=0,high2=0,flutter=0,energy=1
  for(let i=0;i<n&&i+start<size;i++){
   const t=i/sr
   high+=b*(noise()-high);high2+=b*(high-high2)
   low+=a*(high2-low);flutter+=.018*(noise()-flutter)
   const env=clamp(t/attack)*energy*clamp((dur-t)/Math.min(.042,dur*.36))
   energy*=fall
   dry[i+start]+=(high2-low)*level*env*clamp(1+flutter*roughness*13)*1.36
  }
 }
 function tap(at,level,pitch,material=catchPin,decay=1){
  rub(at,.03,level*1.23,870*pitch,9670,.00045,.0045)
  strike(at,material,level*.67,pitch,decay)
  strike(at+.001,plate,level*.45,pitch,.3*decay)
 }
 if(key==='slot'){
  tap(0,.168,1.33)
  strike(.001,coin,.164,1.012,.9)
  rub(.006,.167,.174,1190,8530,.014,.094,.43)
  rub(.022,.125,.24,265,2310,.039,.082,.51)
  for(let i=0;i<8;i++)tap(.022+.105*(i/8)**.77,.028+rand()*.024,.87+rand()*.28)
 }
 if(key==='coin'){
  // The token clears the slit, rolls down two guides, then rattles in the cup.
  tap(.004,.181,.85)
  strike(.012,plate,.114,1.4,.79)
  rub(.016,.205,.192,330,5200,.044,.106,.56)
  for(const [t,v,r,d] of [[.047,.12,.994,.68],[.119,.075,1.01,.48],[.219,.195,1,.99],[.311,.114,.983,.69],[.361,.081,1.036,.56],[.394,.036,.976,.45]]){
   strike(t,coin,v,r,d)
   tap(t,v*.92,1.12*r,plate,.67)
   strike(t+.001,[[717,1,.027],[1394,.43,.018],[4150,.12,.022]],v*.59,.96,.92*d)
  }
  // A short two-note receipt, with a soft, glassy attack.
  const chime=[[1,1,.1],[2.003,.197,.052],[3.99,.057,.034]]
  strike(.414,chime,.077,1046.5)
  strike(.514,chime,.084,1567.98)
 }
 if(key==='pawl'||key==='return'){
  const rev=key==='return'
  tap(0,rev ? .119 : .182,rev ? .78 : 1.04,catchPin,.68)
  strike(.0004,[[1711,1,.003],[2821,.71,.004],[4192,.42,.003]],.089,rev ? .85 : 1)
  strike(.001,plate,.051,.89,.25)
  rub(.003,.032,.113,220,4380,.001,.011)
  tap(rev ? .012 : .0075,.079,rev ? .89 : 1.27,catchPin,.46)
 }
 if(key==='grind'){
  rub(0,.107,.208,116,2010,.015,.051,.27)
  rub(.002,.094,.059,1521,6720,.011,.042,.66)
  strike(.006,plate,.028,.81,.77)
 }
 if(key==='release'){
  // A bolt retracts, a geared motor spins up, then the pack leaves the rack.
  tap(.009,.201,.69,plate,1.1)
  tap(.037,.168,.88)
  strike(.052,[[340,1,.116],[534,.62,.073],[876,.44,.06]],.054)
  let phase=0
  for(let i=0;i<size;i++){
   const t=i/sr
   const power=ease((t-.047)/.128)*ease((1.019-t)/.214)
   const rate=power*(1+.018*Math.sin(31*t)+.007*Math.sin(171*t))
   phase+=tau*rate*74/sr
   dry[i]+=power*(.054*Math.sin(phase)+.042*Math.sin(phase*1.99)+.023*Math.sin(phase*4.05)+.011*Math.sin(phase*10.1))*(.89+.11*Math.cos(.31*phase))
  }
  rub(.037,.952,.244,60,810,.154,.86,.067)
  rub(.115,.76,.084,562,2751,.174,.89,.15)
  for(let k=0;k<11;k++)tap(.151+.066*k+.014*rand(),.026+.012*rand(),.65+.08*noise(),plate,.39)
  tap(.703,.154,.93,toy)
  rub(.737,.358,.256,176,1650,.068,.248,.34)
  tap(.913,.18,.81,plate,.79)
  tap(.975,.098,1.12,toy,.78)
  rub(.953,.25,.104,722,3887,.045,.12,.4)
 }
 if(key==='flap'){
  tap(0,.174,1.08);tap(.024,.087,.84)
  rub(.008,.346,.24,71,1261,.123,.21)
  rub(.088,.273,.069,670,4618,.049,.138)
  for(let k=0;k<5;k++)strike(.043+.046*k,[[333,1,.024],[673,.53,.011],[1050,.31,.015]],.031,.91+k*.074)
  tap(.368,.093,.79,plate,.48)
 }
 if(key==='fall'){
  tap(0,.156,.81,plate,.76)
  tap(.021,.085,1.1)
  rub(.007,.316,.238,90,1460,.109,.247,.42)
  rub(.036,.301,.059,1652,6824,.04,.215,.65)
  tap(.11,.078,.76,toy,.72)
  rub(.134,.268,.38,56,742,.202,.41,.09)
  rub(.179,.221,.115,367,2182,.122,.294,.2)
 }
 if(key==='land'){
  // A compressed carton hits the tray; its contents settle just after the shell.
  rub(0,.126,.72,68,1033,.001,.035)
  rub(.001,.089,.31,737,6855,.001,.018)
  strike(0,[[96,1,.067],[122,.49,.046],[185,.54,.053],[291,.26,.024]],.211)
  strike(.005,plate,.122,1.35,1.45)
  tap(.043,.213,.79,toy,1.1)
  tap(.092,.085,1.07,toy,.73)
  rub(.038,.242,.225,204,3772,.021,.126,.53)
 }
 if(key==='bounce'){
  strike(0,plate,.131,1.11,.86)
  rub(.002,.085,.36,82,2107,.002,.029)
  tap(.019,.095,.91,toy,.88)
  rub(.014,.172,.216,443,4400,.018,.063,.49)
  tap(.093,.065,1.1,toy,.76)
  tap(.148,.046,.92,toy,.63)
  strike(.153,plate,.032,1.09,1.08)
  rub(.075,.198,.081,177,2606,.025,.087,.67)
 }
 // A few quiet, unequal reflections from the two walls of the cabinet.
 const out=ctx.createBuffer(2,size,sr)
 for(let ch=0;ch<2;ch++){
  const data=out.getChannelData(ch)
  const a=Math.round(sr*(ch ? .0059 : .0043)),b=Math.round(sr*(ch ? .0141 : .0168)),c=Math.round(sr*(ch ? .0321 : .0272))
  const amount=mix[key]
  let damp=0
  for(let i=0;i<size;i++){
   const reflected=(i>=a ? .18*dry[i-a] : 0)-(i>=b ? .117*dry[i-b] : 0)+(i>=c ? .078*dry[i-c] : 0)
   damp+=.56*(reflected-damp)
   data[i]=amount*Math.tanh(1.08*(dry[i]+damp))*clamp((size-i)/(.009*sr))
  }
 }
 return out
}

export function mechanism(ctx,output){
 const cache=new Map(),voices=new Set()
 function prepare(name){
  if(!cache.has(name))cache.set(name,build(ctx,name))
  return cache.get(name)
 }
 // Prepare one cue at a time between frames, after the first sound gesture.
 // Playback can still prepare a missing buffer if the browser is busy.
 const pending=Object.keys(lengths)
 function warm(){
  if(!pending.length)return
  const load=()=>{prepare(pending.shift());warm()}
  if(globalThis.requestIdleCallback)requestIdleCallback(load,{timeout:160})
  else setTimeout(load,45)
 }
 warm()
 function play(name,gain=1,rate=1,delay=0){
  const sound=ctx.createBufferSource(),level=ctx.createGain()
  sound.buffer=prepare(name)
  voices.add(sound)
  sound.onended=()=>voices.delete(sound)
  sound.playbackRate.value=rate;level.gain.value=gain
  sound.connect(level);level.connect(output);sound.start(ctx.currentTime+delay)
 }
 // Hysteresis keeps a hovering pointer from chattering across the same tooth.
 // Space missed teeth over a few milliseconds on fast flicks or slow devices.
 let tooth=0,last=-1,grind=-1,next=0
 function rotate(from,to){
  const now=ctx.currentTime,dt=Math.max(1/240,now-last)
  const speed=clamp(Math.abs(to-from)/(dt*1.38))
  last=now
  // Resync if the user unmuted the game halfway through a turn.
  if(Math.abs(from*24-tooth)>1.25)tooth=Math.floor(from*24)
  const fwd=to>from,angle=to*24
  const goal=fwd?Math.floor(angle+.015):Math.max(0,Math.floor(angle+.23))
  const count=(goal-tooth)*(fwd?1:-1)
  if(Math.abs(from-to)>.0003&&now-grind>.043){
   play('grind',.47+.64*speed,.63+.78*speed)
   grind=now
  }
  if(count<=0)return
  const steps=Math.min(count,4)
  for(let i=steps-1;i>=0;i--){
   const k=goal-(fwd?i:-i)
   // Never build a queue of late clicks behind an already stationary grip.
   if(next-now>.052)break
   const strength=(k%6===0 ? 1.19 : k%2===0 ? .91 : .69)*(.87+.21*speed)
   const pitch=.941+.17*speed+.075*Math.sin(3.92*k)
   const delay=Math.max(0,next-now)
   play(fwd?'pawl':'return',strength*(fwd?1:.63),pitch,delay)
   next=now+delay+.013
  }
  tooth=goal
 }
 return {
  play,rotate,
  silence(){
   for(const sound of voices)sound.stop(ctx.currentTime+.018)
   voices.clear()
   next=0
  },
  reset(){tooth=0;last=grind=-1;next=0}
 }
}
