// Playback is unlocked synchronously in the first click or key gesture.
let bank,moves,stem,popClip,ctx,musicBus,fx,master,loop,room=4,playing=-1,serial=0,lastCount=0
// Garage, podium, final dash, race and title, all original local ACE and YuE cues.
const themes=['crown','victory','express','welcome','sprint','market-theme','harbor-theme','peak-theme','sakura-theme','canyon-theme','onsen-theme','moon-theme'],gain=[.65,.67,.72,.68,.68,.56,.6,.61,.67,.59,.46,.57],cache={}
export let music=localStorage.rollingMusic!=='off',sound=localStorage.rollingFx!=='off'
export const levels={music:.68,effects:.83}
try{
 const saved=JSON.parse(localStorage.rollVolume||'{}')
 for(const k of ['music','effects'])if(Number.isFinite(saved[k]))levels[k]=Math.min(1,Math.max(0,saved[k]))
}catch{}
export function adjust(k,v){
 levels[k]=v
 localStorage.rollVolume=JSON.stringify(levels)
 if(ctx)(k==='music'?musicBus:fx).gain.setTargetAtTime((k==='music'?music:sound)?v:0,ctx.currentTime,.034)
}
function load(name){
 return cache[name]??=fetch(name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
}
function bus(parent,vol=1){
 const a=ctx.createGain();a.gain.value=vol;a.connect(parent);return a
}
// Match the downbeats of each original master, then blend a short pickup
// directly into the end of the decoded buffer. One source loops sample-accurately
// even if a device throttles animation callbacks.
const loops=[[1.278,30.941],[13.565,32.765],[2.396,36.666],[5.984,47.219],[0.878,63.489],[10.832,81.774],[3.988,54.69],[15.482,72.695],[15.43,65.585],[12.51,72.51],[2.891,71.462],[31.994,73.146]]
const prepared=new WeakSet()
function join(buf,n){
 if(prepared.has(buf))return
 const [a,b]=loops[n],hz=buf.sampleRate,start=Math.round(a*hz),end=Math.round(b*hz),fade=Math.round(.139*hz)
 if(end>buf.length||start<fade)return
 for(let k=0;k<buf.numberOfChannels;k++){
  const data=buf.getChannelData(k)
  for(let j=0;j<fade;j++){
   const i=end-fade+j,q=j*Math.PI/(2*fade)
   data[i]=Math.cos(q)*data[i]+Math.sin(q)*data[start-fade+j]
  }
 }
 prepared.add(buf)
}
function play(buf,out,volume,repeat=false,offset=0,cueId=-1){
 const s=ctx.createBufferSource();s.buffer=buf;s.loop=repeat
 if(cueId>=0&&prepared.has(buf)){
  s.loopStart=loops[cueId][0];s.loopEnd=loops[cueId][1]
 }
 s.connect(bus(out,volume));s.start(0,offset);return s
}
export function needsGesture(){
 return ctx&&ctx.state!=='running'&&(music||sound)
}
export function unlock(){
 if(ctx){if(ctx.state!=='running')ctx.resume();return}
 ctx=new AudioContext()
 ctx.resume()
 master=ctx.createDynamicsCompressor();master.threshold.value=-10;master.knee.value=5;master.ratio.value=7
 master.connect(ctx.destination)
 musicBus=bus(master,music?levels.music:0);fx=bus(master,sound?levels.effects:0)
 for(let j=0;j<4;j++)motors.push(motor(j))
 load('strikes').then(b=>bank=b)
 load('pop').then(b=>popClip=b)
 load('moves').then(b=>moves=b)
 theme(room)
}
export async function theme(n){
 room=n
 if(!ctx||playing===room)return
 if(themes[playing]===themes[n]){playing=n;return}
 let version=++serial
 const buf=await load(themes[n])
 if(version!==serial||room!==n)return
 const t=ctx.currentTime
 if(loop){
   stem.gain.cancelScheduledValues(t)
   stem.gain.setValueAtTime(stem.gain.value,t)
   stem.gain.linearRampToValueAtTime(0,t+.135)
   loop.stop(t+.14)
 }
 stem=bus(musicBus,0)
 stem.gain.setValueAtTime(0,t)
 stem.gain.linearRampToValueAtTime(gain[n],t+.21)
 join(buf,n)
 loop=play(buf,stem,1,true,n===3?3.15:0,n);playing=n
 // Keep just the current cue and the most likely next cue in memory.
 for(const name of themes)if(name!==themes[n]&&name!==themes[n>2?2:4]&&name!==upcoming)delete cache[name]
}
const raceThemes={market:5,harbor:6,peak:7,sakura:8,canyon:9,onsen:10,moon:11}
export const race=course=>theme(raceThemes[course]??3)
// Fetch the next race's tune while somebody is still reading the menu.
let upcoming=''
export function prepare(course){
 if(!ctx||!music)return
 upcoming=themes[raceThemes[course]??3];load(upcoming).catch(()=>{delete cache[upcoming]})
}
export function toggle(k){
 unlock()
 if(k==='music'){music=!music;localStorage.rollingMusic=music?'on':'off';musicBus.gain.setTargetAtTime(music?levels.music:0,ctx.currentTime,.02)}
 else{sound=!sound;localStorage.rollingFx=sound?'on':'off';fx.gain.setTargetAtTime(sound?levels.effects:0,ctx.currentTime,.02);cue('grab')}
}
const motors=[]
function loopPart(name,start,end,destination){
 const level=bus(destination,0),part={level,source:null}
 load(name).then(b=>{
   let n=Math.floor(b.sampleRate*(end-start)),fade=Math.floor(b.sampleRate*.05),from=Math.floor(b.sampleRate*start)
   let clip=ctx.createBuffer(1,n,b.sampleRate),out=clip.getChannelData(0),data=b.getChannelData(0)
   for(let j=0;j<n;j++){
    const mix=Math.min(j/fade,1)
    out[j]=j<fade?data[from+j]*mix+data[from+j+n]*(1-mix):data[from+j]
   }
   part.source=play(clip,level,1,true)
 })
 return part
}
function motor(index){
 const pan=ctx.createStereoPanner();pan.connect(fx)
 const volume=bus(pan,0)
 const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.25;filter.connect(volume)
 const body=loopPart('engine',2.43,4.54,filter)
 const tires=loopPart('road',1.14,5.86,volume)
 const brakes=loopPart('brake',.43,1.83,volume)
 const skid=loopPart('brake',.82,1.74,volume)
 const rc=loopPart('motor',7.42,7.88,filter)
 const growl=bus(filter),pulse=ctx.createOscillator()
 const harmonic=[0,.8,.6,.23,.4,.16,.12,.14,.06,.1,.03,.012]
 pulse.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonic.length),new Float32Array(harmonic)))
 pulse.connect(growl);pulse.start()
 return {pan,volume,filter,body,tires,brakes,skid,rc,pulse,growl,gear:0,change:0,shifts:0}
}
function control(param,value,delay=.048){
 param.setTargetAtTime(value,ctx.currentTime,delay)
}
function mixPart(part,level,pitch){
 control(part.level.gain,level,.029)
 if(part.source)control(part.source.playbackRate,pitch,.052)
}
export function drive(drivers=[],count=-2,active=false){
 if(!ctx)return
 const t=ctx.currentTime
 for(let j=0;j<4;j++){
  let m=motors[j],p=drivers[j]
  if(!p||!active||p.dead||p.finish){
    control(m.volume.gain,0,.03);if(!active)m.gear=0
    continue
  }
  const speed=Math.abs(p.v),load=p.braking?0:Math.abs(p.throttle||0),fast=Math.min(1,speed/68)
  const limits=[12,23,35,47,58,76]
  let gear=m.gear
  if(t-m.change>.25){
   if(gear<5&&speed>limits[gear])gear++
   if(gear>0&&speed<limits[gear-1]*.77)gear--
   if(gear!==m.gear){m.shifts++;m.change=t;cue('shift',.55);m.gear=gear}
  }
  const cut=Math.max(0,1-(t-m.change)/.146)
  const floating=p.h>.32,mult=[1.16,1,.76,1.26,.83,1.31,1.1,.94,.72,1.05][p.model]
  const rpm=(.34+speed/limits[gear]*1.02+load*.23+(floating?.14:0)-cut*.182+.019*Math.sin(t*18+j))*mult
  control(m.volume.gain,drivers.length>2?.41:drivers.length>1?.63:.89,.055)
  control(m.pan.pan,drivers.length>1?(j%2?.38:-.38):0)
  control(m.filter.frequency,510+load*2940+speed*24)
  control(m.pulse.frequency,Math.max(25,91*rpm),.065)
  control(m.growl.gain,(.026+load*.05+fast*.015)*(1-cut*.79))
  mixPart(m.body,(.35+load*.64+fast*.17)*(1-cut*.78),Math.max(.28,rpm))
  mixPart(m.rc,(p.model===5?2.7:.48)*load,.45+rpm*.55)
  mixPart(m.tires,fast*(floating?.47:1.14),.83+fast*.66)
  const brake=p.v>1&&!floating?(p.braking||0)*Math.min(1,speed/9):0
  mixPart(m.brakes,brake*.55,.67+fast*.46)
  mixPart(m.skid,p.slide&&!floating?.3+.1*Math.min(2,p.slideTime||0):!floating&&!brake?Math.max(0,Math.abs(p.turn)*speed-13)*.005:0,.41+fast*.22)
 }
 const tick=Math.ceil(count)
 if(tick>=0&&tick!==lastCount){cue(tick?'tick':'go');lastCount=tick}
}
// Sample offsets in the original SuperCollider bank, plus local gain and
// minimum retrigger interval. Multiple views don't multiply the same impact.
const bankCues={
 bump:[0,.49,.065],hit:[1,.45,.055],smack:[2,.89,.048],rebound:[3,1,.043],pop:[4,1,.07],
 brace:[5,.57,.09],boost:[6,.5,.12],fire:[7,.31,.068],bounce:[8,.22,.135],land:[9,.76,.075],
 revive:[10,.82,.19],grab:[11,.7,.12],earn:[12,.79,.1],special:[13,.85,.09],miss:[14,.64,.15],
 tick:[15,.84,.09],go:[16,.9,.22],finish:[17,.97,.6],graze:[18,.77,.09],shift:[19,.29,.08],
 jump:[20,.72,.14],check:[21,.58,.07],swing:[22,.92,.093],cone:[23,.9,.06],
 return:[29,.72,.12],pour:[32,.72,.18],menu:[33,.53,.074],choose:[34,.61,.116],lastOrder:[35,.64,.6],inverted:[18,.3,.85],lead:[12,.32,3]
}
// Newer moves live in their own bank, one cue every 1.1 seconds.
const moveCues={rocket:[0,.9,.3],drift:[3,.5,.25],trick:[4,.66,.1],stunt:[5,.72,.12],slick:[6,.55,.5]}
const charges=[null,[1,.62,.12],[2,.78,.12]]
const throws=[[24,.92,.09],[25,.72,.09],[26,.91,.09],[27,.77,.09],[28,.81,.09]]
const impacts=[[31,.76,.056],[30,.64,.059],[1,.27,.05],[2,.51,.06],[1,.23,.07]]
const lastPlayed={},cueCounts={},slots={}
// Leave the first launch and single ricochets clear. As the room fills
// with fire, tuck repeated background transients under the engines, the
// melody, and the less frequent attacks that need a player's attention.
const chatter={bounce:.55,fire:.45,shift:.31,boost:.25,hit:.27,lead:.42,revive:.22,earn:.24,land:.15}
let activity=0,busyAt=0
export function cue(k,vol=1,side=0,pet=4,kind=-1){
 if(!ctx||!sound||k==='slide'&&!kind)return
 const move=k==='slide'?charges[kind]:moveCues[k]
 const entry=move||(k==='special'?throws[kind]:k==='hit'?impacts[kind]:null)||bankCues[k]
 if(!entry)return
 const [slot,volume,gate]=entry,t=ctx.currentTime
 const elapsed=t-(lastPlayed[k]??-10)
 if(elapsed<gate)return
 activity*=Math.exp(-4.3*(t-busyAt))
 const density=Math.min(1,Math.max(0,(activity-1.1)/3.4))
 if(chatter[k])vol*=1-density*chatter[k]
 if(k==='fire'&&elapsed<.325)vol*=.73
 if(k==='bounce'&&elapsed<.42)vol*=.68
 if(k==='boost'&&elapsed<.52)vol*=.73
 if(k==='pop'&&elapsed<.46)vol*=.73
 busyAt=t;activity+=Math.min(1,vol*1.6)
 lastPlayed[k]=t
 if(move){
   if(!moves)return
   const source=ctx.createBufferSource(),pan=ctx.createStereoPanner()
   pan.pan.value=side;source.buffer=moves;source.playbackRate.value=.97+.06*Math.random()
   source.connect(pan);pan.connect(bus(fx,volume*vol));source.start(t,.05+1.1*slot,1.06)
   cueCounts[k]=(cueCounts[k]||0)+1
   return
 }
 if(bank){
   const source=ctx.createBufferSource(),pan=ctx.createStereoPanner()
   const timbre=([1.09,1.22,.76,.95,1,.86,.9,1.3,.82,1.14][pet]||1)
   // Tiny variations on rapid repeats. Important start and finish signals
   // stay at concert pitch and each special uses its own physical sound.
   const shift=k==='fire'?timbre*(.965+.07*Math.random()):
      k==='choose'||k==='pop'?(.56+.44*timbre)*(.984+.032*Math.random()):
      ['tick','go','finish','lastOrder'].includes(k)?1:
      k==='special'?.965+.07*Math.random():.93+.14*Math.random()
   pan.pan.value=side
   source.buffer=bank;source.playbackRate.value=shift
   source.connect(pan);pan.connect(bus(fx,volume*vol))
   source.start(t,.092+1.25*slot,1.209)
   cueCounts[k]=(cueCounts[k]||0)+1
   slots[slot]=(slots[slot]||0)+1
 }
 if(k==='pop'&&popClip)play(popClip,fx,.29*vol)
 if(!bank&&k==='tick'){
   const tone=ctx.createOscillator(),envelope=bus(fx,.16*vol)
   tone.frequency.value=737;tone.connect(envelope)
   envelope.gain.setTargetAtTime(0,t+.012,.022);tone.start(t);tone.stop(t+.2)
 }
}
export function meters(){
 if(!ctx)return {}
 const result={context:ctx.state,cues:{...cueCounts},slots:{...slots},bank:!!bank,theme:themes[playing],loop:loop?[loop.loopStart,loop.loopEnd]:[],motors:motors.map(m=>({pitch:m.body.source?.playbackRate.value,brake:m.brakes.level.gain.value,gear:m.gear+1,shifts:m.shifts,road:m.tires.level.gain.value,skid:m.skid.level.gain.value}))}
 for(let [k,v] of Object.entries({music:musicBus,effects:fx,mix:master})){
    if(!v.meter){v.meter=ctx.createAnalyser();v.connect(v.meter)}
    const data=new Float32Array(2048);v.meter.getFloatTimeDomainData(data)
    result[k]=Math.sqrt(data.reduce((a,b)=>a+b*b,0)/data.length)
 }
 return result
}
