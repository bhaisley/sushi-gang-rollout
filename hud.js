import {RACERS,names,raceNumbers,colors,ranking,special,prompt,placeNumber,deadHeat} from './sim.js'
import {badges,icon,accents} from './badges.js'
import {elapsed} from './prizes.js'
import {windshield} from './splash.js'
import {burst} from './lettering.js'
import * as input from './input.js'
import {path,lowPath,LENGTH,roadGap,activeCourse,markers as M} from './sky-track.js'

import {slideTiers,aimSpecial,specialRange,specialDistance} from './sky.js'
import {projectDriver} from './art.js'
import {chips as paper} from './power.js'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
// One map per course, traced from the same path the cars follow.
const radars=new Map()
function radar(){
 if(radars.has(activeCourse))return radars.get(activeCourse)
 const lines=[path,lowPath].map(points=>points.filter((_,j)=>j%5===0).map(p=>[-p.x,-p.z].map(Math.round).join(',')).join(' '))
 const xs=path.concat(lowPath).map(p=>-p.x),ys=path.concat(lowPath).map(p=>-p.z)
 const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top
 const nx=path[0].fz*22,ny=-path[0].fx*22
 const svg='<svg class="map" viewBox="'+[left-45,top-46,width+90,height+92].join(' ')+'"><polygon points="'+lines[0]+'" fill="none" stroke="#14162d" stroke-width="25" stroke-linejoin="round"/><polygon points="'+lines[0]+'" fill="none" stroke="#fffdf3" stroke-width="13"/><polyline points="'+lines[1]+'" stroke="#ffca39" stroke-width="11" fill="none"/>'+
  '<path d="M'+(-path[0].x-nx)+' '+(-path[0].z-ny)+' l'+2*nx+' '+2*ny+'" stroke="#ff5a43" stroke-width="16"/>'+
  Array.from({length:RACERS},(_,i)=>'<circle class="mapDot" data-num="'+i+'" r="13" stroke="#101933" stroke-width="5"/>').join('')+
  '<path class="selfDot" d="M0 -23L17 18 0 10 -17 18Z" stroke="#fff" stroke-width="6"/></svg>'
 radars.set(activeCourse,svg)
 return svg
}
const thump={
 boost:['ビューン！','BOOST','zoom'],inverted:['すごい！','SUGOI!','invert'],graze:['すごい！','SO CLOSE!','invert'],
 skid:['キキーッ！','','skrrt'],smack:['ドカン！','ROLL CHECK','impact'],rebound:['ドカン！','COUNTER!','repel'],pop:['ドカン！','POP!','impact']
}
const makeText=(node,s)=>{if(node.textContent!==String(s))node.textContent=s}
const makeMarkup=(node,s)=>{if(node.raw!==s){node.innerHTML=s;node.raw=s}}
// Local players cross the line at different times. Turn just their own
// controls into a live order ticket. The other cameras keep racing.
function finishBoard(v,g,p){
 const board=document.createElement('section')
 board.className='orderTicket'
 const row=q=>'<div class="finishRow'+(q.i===p.i?' mine':'')+'"><em></em>'+badges[q.char]+
   '<b>'+names[q.char]+' <small>'+(q.ai?'CPU':'P'+(q.i+1))+'</small></b><strong></strong></div>'
 board.innerHTML='<div class="finishTop">'+icon('race')+'<b>'+names[p.char]+' · Finish</b><strong>'+p.finish.toFixed(2)+'s</strong></div>'+
   '<div class="finishOrder">'+g.drivers.map(row).join('')+'</div>'
 const personal=board.querySelector('.finishTop strong')
 const lines=[...board.querySelectorAll('.finishRow')].map(b=>({b,place:b.querySelector('em'),time:b.querySelector('strong')}))
 v.classList.add('finished')
 v.appendChild(board)
 let next=-1
 return (order)=>{
   if(g.t<next)return
   next=g.t+.125
   makeText(personal,elapsed(p,order))
   const tied=order.some(q=>p.i!==q.i&&deadHeat(q,p))
   makeText(board.querySelector('.finishTop b'),names[p.char]+(tied?' · Tied':' · Finish'))
   order.forEach((d,k)=>{
    const {b,place,time}=lines[d.i]
    if(b.style.order!==String(k))b.style.order=k
    makeText(place,placeNumber(order,k))
    makeText(time,d.finish?elapsed(d,order):Math.ceil(Math.max(0,g.cfg.laps*LENGTH-d.progress))+'m left')
   })
 }
}
export function createHUD(v,g,i,touchHTML,pauseButton){
 const $=sel=>v.querySelector(sel)
 const p=g.drivers[i],touch=input.device(i)===1
 const k=name=>'<kbd>'+esc(input.button(i,name))+'</kbd>'
 const control=(a,label)=>k(a)+(touch?'':' '+label)
 const guide=text=>(text||'').replaceAll('← or →','{left} or {right}').replace(/\{(left|right|gas|brake|check)\}/g,(_,a)=>{
   if(touch)return {gas:'Gas',left:'Left',right:'Right',brake:'Brake',check:'Check'}[a]
   if(input.device(i)>=2&&input.button(i,a).includes('Stick'))return '<kbd>'+esc(input.button(i,a).slice(-1))+'</kbd>'
   return k(a)
 })
 v.style.setProperty('--pilot',accents[p.char])
 v.style.setProperty('--paint',colors[p.paint])
 v.classList.toggle('tablet',touch)
 const hotkeys=touch?'':'<div class="keys"><div class="keyShoot">'+control('shoot','Shoot ∞')+'　'+control('grab','Grab')+'</div><div class="keyCheck">'+control('check','Check')+'　'+control('brace','Brace')+'</div></div>'
 v.innerHTML='<div class="speedHalo"></div><div class="hurt"></div><div class="soy" hidden></div>'+
 '<section class="score"><div class="rank"></div><div class="racer">'+badges[p.char]+'<div><b>P'+(i+1)+' · '+names[p.char]+'</b><span class="hearts"></span></div></div></section>'+
 '<div class="lap"><small>LAP</small> <b></b><div class="progress"><i></i></div></div>'+
 '<div class="mini">'+radar()+'<strong></strong></div><div class="tr">'+pauseButton+'</div>'+
 '<div class="speed"><b>0</b><em>km/h</em><div class="charge"></div><div class="slideMeter" hidden><i></i></div></div>'+hotkeys+
 '<div class="lock" hidden></div><div class="gap"></div><div class="hand"></div><div class="hint"></div><div class="callout"></div><div class="raceText"></div><div class="tips"></div>'+
 (touch?'<div class="touchbar">'+touchHTML+'</div>':'')
 const el=Object.fromEntries(['lock','gap','rank','hearts','speed','charge','hand','hint','callout','raceText','tips','selfDot','hurt','soy','speedHalo','slideMeter'].map(c=>[c,$('.'+c)]))
 const slideBar=$('.slideMeter i')
 const speed=$('.speed b'),lap=$('.lap b'),lapTag=$('.lap small'),lapPanel=$('.lap'),progress=$('.progress i'),pops=$('.mini strong'),dots=Array.from(v.querySelectorAll('.mapDot'))
 const buttons=Object.fromEntries(Array.from(v.querySelectorAll('[data-touch]')).map(b=>[b.dataset.touch.split('-')[1],b]))
 const tap=(a,ready)=>{if(buttons[a])buttons[a].classList.toggle('ready',!!ready)}
 const checkKey=buttons.check||$('.keyCheck kbd'),braceKey=buttons.brace||$('.keyCheck kbd:last-child')
 const recover=(key,seconds,available)=>{
   if(!key)return
   const cooling=seconds>0
   key.classList.toggle('charging',cooling)
   key.classList.toggle('counterReady',available)
   if(cooling){
    const band=Math.round((1-seconds/2)*100)
    if(key.percent!==band){key.style.setProperty('--charge',band+'%');key.percent=band}
   }
 }
 const burstTimes={}
 let watch=null
 let lastBurst=-10,until=-1,caption='',captionEnd=-1,priority=0,radarAt=0,seq=g.t>0?g.events.at(-1)?.id||0:0,lastPlace=0
 const say=(text,secs,level)=>{
   if(priority>level&&g.t<captionEnd)return
   caption=text;priority=level;captionEnd=g.t+secs
 }
 function event(e){
   const own=e.i===i,affected=e.target===i
   if(!own&&!affected&&e.by!==i)return
   if(own){
     if(e.type==='earn')say(touch?'Pop! Special charged':'Pop! '+paper[e.k]+' ready',.82,5)
     if(e.type==='special')say(paper[e.k]+' '+special[e.k]+'!',.68,3)
     if(e.type==='slide'&&e.k)say(e.k>1?'Super drift!':'Drift boost!',.7,2)
     if(e.type==='rocket')say('Rocket start!',.9,4)
     if(e.type==='stunt')say('Nice spin!  +Boost',.8,3)
     if(e.type==='grab')say(paper[e.k]+' '+special[e.k]+' added',.78,2)
     if(e.type==='revive')say('Back in the race!',.76,4)
     if(e.type==='wait')say('Get within '+specialRange(g.drivers[i])+' m',.68,1)
     if(e.type==='lead')say('You took the lead!',.76,2)
     if(e.type==='miss')say('Missed!  −20% speed',.69,3)
     if(e.type==='hit'&&e.by>=0)say(names[g.drivers[e.by].char]+' hit you!',.49,2)
   }
   if(e.type==='hit'&&e.by===i)say('Hit '+names[g.drivers[e.i].char]+'!',.4,1)
   if(affected&&e.type==='rebound')say('Countered!',.77,3)
   if(!own&&!['rebound','smack'].includes(e.type))return
   const words=thump[e.type]
   if(!words||g.t-(burstTimes[e.type]??-10)<(e.type==='skid'?6:1.26)||g.t-lastBurst<.92&&e.type!=='pop')return
   burstTimes[e.type]=lastBurst=g.t;until=g.t+(e.type==='skid'?.39:.72)
   el.callout.innerHTML=burst(words[0],!own?'BAM!':words[1],words[2])
 }
 return (order)=>{
   const p=g.drivers[i],t=g.t,near=prompt(g,p),place=placeNumber(order,order.indexOf(p))
   for(const e of g.events)if(e.id>seq){event(e);seq=e.id}
   if(t>until&&el.callout.firstChild)el.callout.replaceChildren()
   if(place!==lastPlace){
    makeMarkup(el.rank,place+'<small>/'+RACERS+'</small>')
    el.rank.classList.toggle('first',place===1)
    lastPlace=place
   }
   if(p.finish){
     if(g.done)return
     if(!watch)watch=finishBoard(v,g,p)
     watch(order)
     return
   }
   const remaining=Math.ceil(g.cfg.laps*LENGTH-p.progress)
   const closing=remaining>0&&remaining<=220
   const currentLap=Math.min(g.cfg.laps,1+Math.floor(Math.max(0,p.progress)/LENGTH))
   lapPanel.classList.toggle('lastDash',closing)
   lapPanel.classList.toggle('lastLap',!closing&&g.cfg.laps>1&&currentLap===g.cfg.laps)
   makeMarkup(lapTag,closing?icon('race'):currentLap===g.cfg.laps&&g.cfg.laps>1?'FINAL':'LAP')
   makeText(lap,closing?remaining+' m':currentLap+' / '+g.cfg.laps)
   progress.style.transform='scaleX('+Math.max(0,Math.min(1,(p.progress/LENGTH-(currentLap-1))))+')'
   makeMarkup(el.hearts,'♥'.repeat(Math.max(0,p.hp))+'<i>'+'♥'.repeat(3-Math.max(0,p.hp))+'</i>')
   makeText(speed,Math.round(Math.abs(p.v)*3.6))
   makeText(pops,p.pops+(p.pops===1?' pop':' pops'))
   const cooldown=p.dash>0?Math.ceil(p.dash)+'s':touch?'Ready':'Boost'
   makeMarkup(el.charge,(touch?icon('boost'):k('boost'))+' '+(p.boost?'BOOST!':p.draft?'Draft':cooldown))
   el.charge.classList.toggle('charged',!p.dash||!!p.boost)
   const sliding=p.slide&&!p.dead
   if(el.slideMeter.hidden===!!sliding)el.slideMeter.hidden=!sliding
   if(sliding){
    const tier=slideTiers.filter(x=>p.slideTime>x).length
    slideBar.style.transform='scaleX('+Math.min(1,p.slideTime/slideTiers.at(-1))+')'
    el.slideMeter.dataset.tier=tier
   }
   el.speedHalo.style.opacity=p.boost?'.72':p.v>58?'.27':'0'
   el.hurt.style.opacity=p.hurt?String(Math.min(.76,p.hurt*2.85)):'0'
   if(p.soy){
    if(el.soy.hidden){
     if(!el.soy.firstChild)el.soy.innerHTML=windshield(i)
     el.soy.style.setProperty('--facing',((p.i+p.hits+p.shots)&1)?'-1':'1')
     el.soy.hidden=false
    }
    el.soy.style.opacity=String(Math.min(.953,p.soy*4.48))
   }else if(!el.soy.hidden)el.soy.hidden=true
   if(radarAt<=t){
    radarAt=t+.075
    dots.forEach((dot,j)=>{
     const other=g.drivers[j]
     dot.style.display=i===j?'none':''
     dot.setAttribute('cx',-other.x);dot.setAttribute('cy',-other.z);dot.setAttribute('fill',colors[other.paint])
    })
    el.selfDot.setAttribute('transform','translate('+(-p.x)+' '+(-p.z)+') rotate('+(-p.a*180/Math.PI)+')')
    el.selfDot.setAttribute('fill',colors[p.paint])
   }
   const canBrace=!!(p.braceNow&&!p.braceCD&&!p.check&&!p.dead&&!p.finish&&!p.launch)
   const canCheck=!!(p.checkNear&&!p.checkCD&&!p.brace&&!p.bodyHit&&!p.dead&&!p.finish&&!p.launch&&p.v>3&&!canBrace)
   recover(checkKey,p.checkCD,canCheck)
   recover(braceKey,p.braceCD,canBrace)
   if(touch){
     tap('special',p.attack&&aimSpecial(g,p));tap('swing',p.hook>=0);tap('grab',near);tap('check',canCheck);tap('brace',canBrace);tap('boost',p.dash<=0)
   }
   const locked=aimSpecial(g,p)
   const focus=locked&&projectDriver(i,locked)
   el.lock.hidden=!focus
   if(focus){
    el.lock.style.left=focus[0]+'%';el.lock.style.top=focus[1]+'%'
    makeMarkup(el.lock,'<b>'+names[locked.char]+'</b><i></i>')
   }
   let opponent=place===1?order[1]:order[place-2]
   const separated=Math.abs(opponent.progress-p.progress)
   const nearest=place===1?' behind':' ahead'
   const line=p.draft?'Slipstream':opponent.finish?'':names[opponent.char]+' '+Math.round(separated)+'m'+nearest
   const lockText=locked?names[locked.char]+' · '+Math.ceil(specialDistance(p,locked))+'m'+(roadGap(p,locked)<-.7?' back':''):p.attack?'Range · '+specialRange(p)+'m':''
   makeText(el.gap,t<1||p.dead||p.finish?'':lockText||line)
   el.gap.classList.toggle('acquired',!!locked)
   const cards='<i class="itemList">'+p.bag.map(j=>paper[j]).join('')+'</i>'
   makeMarkup(el.hand,p.bag.length?(p.attack?'<b>'+(touch?special[p.bag[0]]:control('special',special[p.bag[0]]))+' '+cards+'</b>'+(p.bag.length>1?'<small>'+control('mix','Combo')+' '+(p.mix?'ON':'OFF')+'</small>':''):'<small>'+cards+' Pop to charge</small>'):'')
   const count=g.count>0||t<.7
   const trapped=p.stuck||g.drivers.some(q=>q.hook===p.i&&!q.dead&&q.hookTime>0)
   const breakFree=trapped&&!p.dash&&!p.dodge
   const roadSign=p.sign==='Last order!'&&currentLap<g.cfg.laps?
     (currentLap+1===g.cfg.laps?'Final lap ahead!':'Lap '+(currentLap+1)+' ahead!'):p.sign
   const hint=p.dead?'Pit crew rescue!':p.finish?'Finished · '+p.finish.toFixed(2)+'s':p.launch?'Flying out!':p.wrong?'Wrong way!':p.hook>=0?control('swing','Swing')+'!':
    trapped?(p.stuck?'Sticky rice':'Lasso')+(breakFree?' · '+control('boost','Break free'):'!'):p.soy?'Soy splat!':
    canBrace?(p.braceNow>0?'← ':'')+control('brace','Brace')+'!'+(p.braceNow<0?' →':''):p.sign&&p.s%LENGTH>M.fork-91&&p.s%LENGTH<M.fork+4?guide(roadSign):near?control('grab','Grab')+' '+paper[near.k]:p.warning&&!p.dash?control('boost','Dodge')+'!':guide(roadSign)
   v.classList.toggle('braceAlert',canBrace&&g.count<=0)
   el.hint.classList.toggle('escape',!!breakFree&&!p.dead&&!p.finish&&p.hook<0)
   makeMarkup(el.hint,count&&!(canBrace&&g.count<=0)?'':hint)
   const check=t>.72&&canCheck
   makeMarkup(el.tips,count?(touch?'Hold Gas':k('gas')+' Gas　'+k('left')+k('right')+' Steer　'+control('shoot','Shoot')):
    p.dead?'':p.brace?'Braced!':t<captionEnd?caption:check?(p.checkNear>0?'← ':'')+control('check','Roll Check')+(p.checkNear<0?' →':''):p.inv>.6?'Shielded':'')
   makeMarkup(el.raceText,count?'<div class="big">'+(g.count>0?Math.ceil(g.count):'GO!')+'</div>':'')
 }
}

