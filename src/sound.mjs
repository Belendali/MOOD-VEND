let ctx,master,on=true
export function audio(){
 if(!on)return
 try{
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.58;master.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume()
 }catch{}
}
export function toggle(){on=!on;if(master)master.gain.value=on?.58:0;return on}
function note(f,gain,duration,delay=0,end=f,wave='sine'){
 if(!ctx||!on)return
 const t=ctx.currentTime+delay,vol=ctx.createGain(),osc=ctx.createOscillator()
 osc.type=wave;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(gain,t+.004);vol.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(vol);vol.connect(master);osc.start(t);osc.stop(t+duration+.01)
}
export function sfx(s){
 audio()
 if(s==='rip'||s==='snap')paperSound(s==='snap')
 if(s==='select'){note(584,.07,.113);note(785,.052,.127,.052)}
 if(s==='tick'){note(273,.145,.063,0,76,'triangle');note(1429,.037,.043,.01,431,'square')}
 if(s==='coin'){for(let j=0;j<3;j++){
 let d=[0,.09,.224][j];note(2260-j*256,.144,.164,d);note(3513-j*171,.071,.129,d);note(180,.109,.123,d+.035,48,'triangle')}
 note(897,.12,.257,.328);note(1253,.091,.256,.427)}
 if(s==='box'){note(137,.38,.36,0,39,'triangle');note(520,.05,.065,0,73,'sawtooth');note(94,.179,.224,.17,43)}
 if(s==='open'){note(283,.116,.192,0,1350,'triangle');[523,659,784,988,1175,1568].forEach((f,i)=>{note(f,.092,.874,.191+.075*i);note(f*2,.025,.644,.21+.076*i)})}
}

// Short, irregular transients occur as the perforations break, including on a slow drag.
let fibre
function paperSound(snap){
 if(!ctx||!on||!ctx.createBufferSource)return
 if(!fibre){
  fibre=ctx.createBuffer(1,Math.round(.19*ctx.sampleRate),ctx.sampleRate)
  const data=fibre.getChannelData(0)
  let seed=831,low=0
  for(let j=0;j<data.length;j++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const noise=seed/2147483648-1
   low+=.31*(noise-low)
   data[j]=(noise*.24+low*1.34)*(.66+.34*Math.sin(.0037*j))
  }
 }
 const t=ctx.currentTime,g=ctx.createGain(),clip=ctx.createBufferSource()
 clip.buffer=fibre;clip.playbackRate.value=snap?.77:.9+(t*19)%1*.48
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(snap?.49:.245,t+.002)
 g.gain.exponentialRampToValueAtTime(.0001,t+(snap?.178:.087))
 clip.connect(g);g.connect(master);clip.start(t)
}
