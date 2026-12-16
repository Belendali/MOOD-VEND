import {mechanism} from './foley.mjs'
let ctx,master,machine,on=true
export function audio(){
 if(!on)return
 try{
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.58;master.connect(ctx.destination);machine=mechanism(ctx,master)}
 if(ctx.state==='suspended')ctx.resume()
 }catch{}
}
export function toggle(){
 on=!on
 if(master){
  master.gain.setTargetAtTime(on ? .58 : 0,ctx.currentTime,.003)
  if(!on)machine.silence()
 }
 return on
}
function note(f,gain,duration,delay=0,end=f,wave='sine'){
 if(!ctx||!on)return
 const t=ctx.currentTime+delay,vol=ctx.createGain(),osc=ctx.createOscillator()
 osc.type=wave;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(gain,t+.004);vol.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(vol);vol.connect(master);osc.start(t);osc.stop(t+duration+.01)
}
export function machineSound(name){
 audio()
 if(on&&machine)machine.play(name)
}
export function dial(from,to){
 if(on&&machine&&from!==to)machine.rotate(from,to)
}
export function resetDial(){machine?.reset()}
export function sfx(s){
 audio()
 if(s==='rip'||s==='snap')paperSound(s==='snap')
 if(s==='select'){note(584,.07,.113);note(785,.052,.127,.052)}
 if(s==='tick'){note(273,.145,.063,0,76,'triangle');note(1429,.037,.043,.01,431,'square')}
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
