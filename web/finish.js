// Instant replay keeps the winning stretch in memory. Only race objects
// live here. The static path, inputs and network credentials stay outside.
import {slide} from './playback.js'
import {clamp,LENGTH,frame} from './sky-track.js'
import {RACERS,names,raceNumbers,ranking,placeNumber,deadHeat,clockUnit} from './sim.js'
import {accents,badges,icon} from './badges.js'

const seconds=10
const copy=o=>({...o})
const car=p=>({...p,launch:p.launch&&copy(p.launch),bag:[...p.bag]})
const shot=b=>({...b,hit:b.hit?.slice()})
export function finishFilm(){
 const frames=[],events=[]
 let first=0,winner=-1,latest=-1,ended=false
 function record(g){
   if(ended||g.t<=0||g.t<=frames.at(-1)?.t)return
   const crossing=!first&&g.drivers.some(p=>p.finish)
   if(crossing){
     const leader=ranking(g)[0]
     first=leader.finish
     winner=leader.i
   }
   // 30 samples per second locally. Slower network snapshots just use the
   // timestamps they arrive with. Always retain the actual finish sample.
   ended=!!(g.done||first&&g.t>=first+.7)
   if(!ended&&!crossing&&frames.length&&g.t-frames.at(-1).t<1/30-.0001)return
   const cutoff=g.t-seconds-1
   while(frames.length>1&&frames[1].t<cutoff)frames.shift()
   while(events.length&&events[0].t<cutoff-2.85)events.shift()
   for(const e of g.events)if(e.id>latest){events.push(e);latest=e.id}
   frames.push({t:g.t,drivers:g.drivers.map(car),balls:g.balls.map(shot),
     cones:g.cones.map(copy),pickups:g.pickups.map(copy)})
 }
 function open(g){
   const start=Math.max(frames[0].t,first-seconds),end=frames.at(-1).t
   const view={...g,drivers:[],balls:[],cones:[],count:-1,done:false,events:[],review:true}
   function read(t){
     t=clamp(t,start,end)
     // Binary seeking keeps scrubbing independent of the refresh rate.
     let lo=0,hi=frames.length-1
     while(lo+1<hi){
       const j=(lo+hi)>>1
       if(frames[j].t>t)hi=j
       else lo=j
     }
     const a=frames[lo],b=frames[hi],q=clamp((t-a.t)/(b.t-a.t),0,1)
     view.t=t;view.events=events.filter(e=>e.t<=t&&e.t>t-2.85)
     view.pickups=q<.5?a.pickups:b.pickups
     for(const key of ['drivers','balls','cones']){
        const from=a[key],to=b[key],out=view[key]
        for(let i=0;i<to.length;i++){
          const next=to[i],target=out[i]??={}
          const prev=key==='balls'&&from[i]?.id!==next.id?from.find(o=>o.id===next.id):from[i]
          if(key==='drivers'&&q<.999&&(!!prev.dead!==!!next.dead||prev.cutID!==next.cutID)){
            Object.assign(target,prev)
          }else{
            slide(prev,next,target,q)
            if(key==='drivers'){
              target.progress=target.s
              if(clockUnit(next.finish)>clockUnit(t))target.finish=0
              if(next.dead&&prev.dead)target.dead=prev.dead+(next.dead-prev.dead)*q
            }
          }
        }
        out.length=to.length
     }
     // At the freeze frame, use the crossing time and center of each
     // qualifying car. Even a different camera cadence sees the same tie.
     if(clockUnit(t)===clockUnit(first)){
       for(const p of view.drivers){
         const finish=g.drivers[p.i].finish
         if(!finish||clockUnit(finish)!==clockUnit(first))continue
         p.finish=finish
         p.s=p.progress=LENGTH*g.cfg.laps
         frame(p.s,false,p.lane,p.h||0,p)
       }
     }
     view.leader=ranking(view)[0].i
     return view
   }
   return {start,end,winner,first,read}
 }
 return {record,open,get count(){return frames.length},get ready(){return first>0&&frames.length>2&&first-frames[0].t>.3}}
}

const button=(id,text,cls='',label='')=>'<button class="'+cls+'" data-id="'+id+'"'+(label?' aria-label="'+label+'"':'')+'>'+text+'</button>'
export function reviewPanel(g){
 const cameras=g.drivers.map(p=>button('ride'+p.i,badges[p.char]+'<b>'+names[p.char]+'</b>','ride','Follow '+names[p.char])).join('')
 return '<div class="filmHead"><div class="filmTag">'+icon('race')+' REPLAY</div><div id="filmRider"></div>'+
    button('backBoard','Results','primary')+'</div>'+
    '<div class="filmDeck">'+
    '<div class="cameras">'+cameras+button('stripe',icon('race')+'<b>Line cam</b>','ride line','Slow motion at the finish line')+'</div>'+
    '<div class="filmControls">'+button('filmPlay','Pause','primary')+button('filmSpeed','1×')+
    '<input type="range" id="filmSeek" min="0" max="1000" step="1" value="0" aria-label="Replay time">'+
    '<b id="filmClock"></b></div></div>'
}
export function reviewPlayer(root,film){
 const $=sel=>root.querySelector(sel)
 const riders=[...root.querySelectorAll('.ride')],play=$('[data-id=filmPlay]'),speed=$('[data-id=filmSpeed]')
 const seek=$('#filmSeek'),clock=$('#filmClock'),rider=$('#filmRider')
 const {winner,first,start,end}=film
 const lineStart=Math.max(start,first-1.21)
 let rate=1,at=start,who=winner,line=false,paused=false,change=true
 let label='',lastLabel='',lastRate=0,selected=-1
 function command(id){
   if(id.startsWith('ride')){
     who=Number(id.at(-1));line=false;change=true
     if(at>=end-.001){at=start;paused=false;rate=1}
   }else if(id==='stripe'){
     who=winner;at=lineStart
     line=true;rate=.25;paused=false;change=true
   }else if(id==='filmPlay'){
     if(at>=(line?first:end)-1e-7){at=line?lineStart:start;change=true;paused=false}
     else paused=!paused
   }else if(id==='filmSpeed'){
     rate=rate===1?.5:rate===.5?.25:1
   }else if(id==='freeze')paused=true
 }
 seek.addEventListener('input',()=>{
   paused=true;change=true
   const a=line?lineStart:start,b=line?first:end
   at=a+(b-a)*Number(seek.value)/1000
 })
 function tick(dt){
   const cut=change,last=at,from=line?lineStart:start,to=line?first:end
   if(!change&&!paused)at=Math.min(to,at+dt*rate)
   if(at>=to-1e-7){at=to;paused=true}
   const g=film.read(at)
   const p=g.drivers[who],order=ranking(g),place=placeNumber(order,order.indexOf(p)),idx=line?RACERS:who
   g.lineView=line
   if(selected!==idx){
     riders.forEach((item,j)=>{
       item.classList.toggle('active',idx===j)
       item.setAttribute('aria-pressed',String(idx===j))
       item.style.setProperty('--pet',j===RACERS?'#ffcd35':accents[g.drivers[j].char])
     })
     selected=idx
   }
   const heading=line?(at>=first?(deadHeat(order[0],order[1])?'Tie for first!':names[p.char]+' wins · '+first.toFixed(3)+'s'):'Finish line'):
     (p.ai?'CPU':'P'+(who+1))+' · '+names[p.char]+' #'+raceNumbers[p.char]+' · '+place+'/'+RACERS
   if(rider.textContent!==heading)rider.textContent=heading
   label=at>=to-1e-7?'Again':paused?'Play':'Pause'
   if(label!==lastLabel){play.textContent=label;lastLabel=label}
   if(lastRate!==rate){speed.textContent=rate+'×';lastRate=rate}
   clock.textContent=at.toFixed(3)+'s'
   seek.value=Math.round((at-from)/(to-from)*1000)
   change=false
   return {g,who,cut,last,dt:at-last,paused}
 }
 return {command,tick}
}
