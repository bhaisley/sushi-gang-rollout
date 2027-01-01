import {finishFilm,reviewPanel,reviewPlayer} from './finish.js'
import {menuMove,focusMenu,backId} from './couch.js'
import {start,step,names,cars,colors,ranking,placeNumber,deadHeat,courses,traits,tuning,chassis,raceNumbers,playerColors,defaults,roster} from './sim.js'
import {render,build,releaseScene,restoreGraphics,metrics,world,setQuality,setMotion,limitedMotion,resetView,cutReview,orbitGarage,resetOrbit} from './art.js'
import {burst} from './lettering.js'
import {LENGTH} from './sky-track.js'
import {courseById} from './courses/index.js'
import {loadScene,sceneReady} from './scene-assets.js'
import {newCup,cupTable,cupCourse,cupRaces} from './cup.js'
import {cup,award,awardCup,cabinet,wins,placeSummary,elapsed} from './prizes.js'
import {stopsFor} from './tour.js'
import {playback} from './playback.js'
import {chips,explanations} from './power.js'
import {special} from './sim.js'
import {createHUD} from './hud.js'
import * as audio from './sound.js'
import * as input from './input.js'
import {badges,accents,personality,icon} from './badges.js'
import {logo} from './logo.js'
import {createFullscreen} from './fullscreen.js'
import {deployment} from './platform.js'
const {local,guest,hosted}=deployment(location)
const $=s=>document.querySelector(s),menu=$('#menu'),hud=$('#hud')
const types=['Tiny die-cast','Sports car','Monster truck','Race car','Rock crawler','Classic RC']
let saved={}
try{saved=JSON.parse(localStorage.rollingGame||'{}')||{}}catch{}
const cfg={players:saved.players||1,laps:saved.laps||1,assist:saved.assist??true,expert:saved.expert??false,course:courseById(saved.course).id,event:saved.event==='cup'?'cup':'race'}
cfg.chars=roster(saved.chars||defaults,4)
cfg.models=cfg.chars.map((c,i)=>saved.models?.[i]??chassis[c])
cfg.paint=cfg.chars.map((c,i)=>saved.paint?.[i]??playerColors[c])
const persist=()=>{if(!net)localStorage.rollingGame=JSON.stringify(cfg)}
let g,screen='home',views=[0],last=performance.now(),acc=0,garagePlayer=0,returnTo='home',toastID,latest=0,net=null
let hideAfterRender=true,frozen=false,editingPlayer=0,missingPause=false
let garageBack='home',controlsBack='settings',previewKey='',huds=[],seed=0,finalLap=false
const pouring=new Set()
let film=null,review=null,lastAwards=[],cupRun=null,staging=0
let quality=localStorage.rollingQuality||'auto'
const qualities=['auto','high','balanced','low']
const qualityNames=['Auto','High','Balanced','Fast']
function toast(str){clearTimeout(toastID);$('#toast').textContent=str;toastID=setTimeout(()=>$('#toast').textContent='',2400)}
const fullscreen=createFullscreen(toast)
const displaySlot='<span data-fullscreen></span>'
const btn=(name,id,cls='',attrs='')=>'<button data-id="'+id+'" class="'+cls+'" '+attrs+'>'+name+'</button>'
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const bar=(...a)=>'<div class="bar">'+a.join('')+'</div>'
const stack=(...a)=>'<div class="stack">'+a.join('')+'</div>'
const pill=(t,c='')=>'<div class="pill '+c+'">'+t+'</div>'
const title=t=>'<h2>'+t+'</h2>'
function panel(...a){return '<section class="panel stack">'+a.join('')+'</section>'}
const tab=(name,id,active)=>btn(name,id,active?'selected grow':'grow','aria-pressed="'+active+'"')
const counter=(label,key,n,min,max)=>bar('<b>'+label+'</b>','<div class="counter">'+btn('−',key+'-','',n<=min?'disabled':'aria-label="Remove '+label+'"')+'<b>'+n+'</b>'+btn('+',key+'+','',n>=max?'disabled':'aria-label="Add '+label+'"')+'</div>')
const humans=()=>net?2:cfg.players
const level=()=>btn('Rivals · '+(cfg.expert?'Expert':'Family'),'level',cfg.expert?'hot small':'blue small')
const people=()=>net?pill('PYH  ·  Two devices'):bar('<b>Players</b>','<div class="row seats">'+['one','two','three','four'].map((id,j)=>tab(j+1,id,cfg.players===j+1)).join('')+'</div>')
const audioBtns=()=>row(btn(icon('music')+' Music '+(audio.music?'on':'off'),'music',audio.music?'mint':''),btn(icon('sound')+' Effects '+(audio.sound?'on':'off'),'effects',audio.sound?'mint':''))
const controls=(i)=>row(btn(input.deviceName(i)+' ›','device'+i,'small grow'),input.device(i)===1?btn('Touch layout','map'+i,'blue touchSetup'):btn('Remap','map'+i,'small'))
const garageRow=(i,buttons=true)=>{
 const c=cfg.chars[i]
 return '<div class="sub stack gridCard">'+btn('<b>P'+(i+1)+'</b>'+badges[c]+'<span>'+names[c]+' <em>#'+raceNumbers[c]+'</em><small>'+cars[cfg.models[i]][0]+'</small></span>'+icon('arrow'),'car'+i,'driver','style="--pilot:'+accents[c]+';--paint:'+colors[cfg.paint[i]]+'" aria-label="P'+(i+1)+' Garage · '+names[c]+'"')+(buttons?controls(i):'')+'</div>'
}
const playerGrid=(buttons=true)=>'<div class="playersGrid seats'+humans()+'">'+Array.from({length:humans()},(_,i)=>garageRow(i,buttons)).join('')+'</div>'
function selectPet(i,c){
 const from=cfg.chars.indexOf(c),was=cfg.chars[i]
 if(c===was)return
 if(from>=0&&from!==i){
    if(net&&from<2&&(net.i||net.joined))return toast(names[c]+' is already on the grid')
    cfg.chars[from]=was
    if(cfg.models[from]===chassis[c])cfg.models[from]=chassis[was]
    if(cfg.paint[from]===playerColors[c])cfg.paint[from]=playerColors[was]
 }
 cfg.chars[i]=c
 cfg.models[i]=chassis[c]
 cfg.paint[i]=playerColors[c]
 persist()
}
function faceStrip(i,compact=false){
 return '<div class="faces'+(compact?' compact':'')+'">'+names.map((n,j)=>{
    const k=cfg.chars.indexOf(j),taken=k!==i&&k!==-1&&k<humans()&&(!net||net.i||net.joined)
    return btn(badges[j]+'<span>'+n+'</span>'+(taken?'<b>P'+(k+1)+'</b>':''),'pilot'+j,'face'+(cfg.chars[i]===j?' chosen':''),'style="--pilot:'+accents[j]+'" aria-label="'+n+' '+raceNumbers[j]+'" aria-pressed="'+(cfg.chars[i]===j)+'"'+(net&&taken?' disabled':''))
 }).join('')+'</div>'
}
function preview(i=0){
 const c=cfg.chars[i],key=[cfg.models[i],cfg.paint[i],c,i].join(',')
 if(previewKey===key)return
 previewKey=key
 g=start({preview:true,chars:[c],models:[cfg.models[i]],paint:[cfg.paint[i]]})
 build(g);views=[0];audio.theme(4)
}
function page(s,html,hero=false){
 if(s!=='review')review=null
 if(s==='home'||s==='lobby')film=null
 const oldScreen=screen,selected=menu.querySelector('.padfocus')?.dataset.id
 screen=s;menu.className=(hero?'hero ':'')+'mode-'+s;menu.innerHTML=html
 hud.innerHTML=''
 audio.drive();input.clear()
 menu.querySelector('[data-fullscreen]')?.replaceWith(fullscreen)
 focusAfter(oldScreen,selected)
}
function nameplate(i){
 const c=cfg.chars[i]
 return '<aside class="nameplate" style="--pilot:'+accents[c]+'"><b>#'+raceNumbers[c]+'</b><strong>'+names[c]+'</strong><small>'+traits[c][0]+'  /  '+cars[cfg.models[i]][0]+'</small>'+(wins(c)?cup+'<em>×'+wins(c)+'</em>':'')+'</aside>'
}
function home(){
 preview()
 garagePlayer=0;resetOrbit();audio.theme(4)
 page('home','<section class="title stack">'+logo+
 row(btn(icon('race')+' Race '+icon('arrow'),'race','primary play'))+
 row(btn(icon('car')+' Garage','car0'),btn(icon('settings')+' Settings','settings'))+
 row(hosted?btn(icon('split')+' Split screen','split','dark'):btn(icon('link')+' Two devices · PYH','link','dark'),btn('How to play','help','dark'))+
 '</section><div class="corner">'+audioBtns()+btn(cup+' Trophies','trophies')+displaySlot+'</div><div class="heroSelect">'+nameplate(0)+faceStrip(0,true)+'</div>',true)
}
function trophies(){
 page('trophies',panel(
  bar(title('Trophies'),btn('Done','home','primary')),
  '<p>Win with all six! Wins count across all race settings.</p>',
  pill(placeSummary(cfg),'dark small'),cabinet(cfg),'<p>Your best times are saved for each race setting.</p>',
  btn(icon('race')+' Race','race','primary play')))
}
function settings(){
 page('settings',panel(bar(title('Settings'),btn('Done','home','primary')),people(),'<h3>Garage & controls</h3>',playerGrid(),sharedWarning(),bar('Steering help',btn(cfg.assist?'On':'Off','assist',cfg.assist?'mint':''),level()),
 bar('Graphics',btn(qualityNames[qualities.indexOf(quality)]+' ›','quality','blue'),btn(limitedMotion()?'Reduced motion':'Full motion','motion')),
 row(btn('How to play','help','grow'),btn(icon('sound')+' Audio','volume','grow'))))
}
function volume(){
 const slider=(id,text)=>bar(btn(text+' '+((id==='music'?audio.music:audio.sound)?'on':'off'),id),
 '<input aria-label="'+text+' volume" type="range" min="0" max="100" data-level="'+id+'" value="'+Math.round(audio.levels[id]*100)+'"><output>'+Math.round(audio.levels[id]*100)+'%</output>')
 page('volume',panel(bar(title('Audio'),btn('Done','audioBack','primary')),slider('music','Music'),slider('effects','Effects')))
}
menu.addEventListener('input',e=>{
 const id=e.target.dataset.level
 if(!id)return
 audio.adjust(id,Number(e.target.value)/100)
 e.target.nextElementSibling.textContent=e.target.value+'%'
})
function devices(i){
 editingPlayer=i
 page('devices',panel(bar(title('P'+(i+1)+' · Controls'),btn('Done','controlsBack','primary')),
 ...input.choices(i).map((name,j)=>{const n=input.state.device.indexOf(j),occupied=n!==i&&j>=2&&n>=0&&n<humans()
  return btn(name+(occupied?' · Swap with P'+(n+1):''),'choose'+i+j,j===input.device(i)?'mint':'')
 }),'<p>Use separate keys on one keyboard, touch, or a controller per driver. Press a button on each controller to connect it.</p>'))
}
function sharedWarning(index=-1){
 if(net)return ''
 const pairs=input.sharedKeys(humans())
 const conflict=pairs.find(pair=>index===-1||pair.some(c=>c.i===index))
 if(!conflict)return ''
 const [{i,j},{i:k,j:b}]=conflict
 const label=escapeHTML(input.button(i,input.actions[j]))
 return index<0?btn('P'+(i+1)+' & P'+(k+1)+' share '+label+' · Remap','map'+i,'sharedWarning'):
  '<p class="lostPad">P'+(i+1)+' '+input.labels[j]+' and P'+(k+1)+' '+input.labels[b]+' both use '+label+'. Choose another key to drive separately.</p>'
}
function map(i){
 if(input.device(i)===1)return layoutEditor(i)
 const id='map'+i
 const heading=bar(title('P'+(i+1)+'  ·  '+input.deviceName(i)),btn('Done','controlsBack','primary'))
 if(input.unavailable(i)){
   page(id,panel(heading,'<p class="lostPad">Connect this controller and press a button to start remapping. You can also switch to another device.</p>',btn('Choose device','changeDevice'+i,'blue')))
   if(padMode)focusMenu(menu,screen,'changeDevice'+i)
   return
 }
 const conflicts=net?[]:input.sharedKeys(humans()).flat().filter(x=>x.i===i)
 const items=input.actions.map((name,j)=>bar(input.labels[j],btn(escapeHTML(input.button(i,name)),'bind'+i+j,conflicts.some(a=>a.j===j)?'hot':'blue')))
 page(id,panel(heading,sharedWarning(i),'<div class="bindList">'+items.join('')+'</div>',btn('Reset bindings','default'+i)))
}
function garage(i){
 garagePlayer=i;preview(i);audio.theme(0)
 const m=cfg.models[i],c=cfg.chars[i],v=tuning(c,m),stat=(label,n)=>bar(label,'<div class="stat"><i style="width:'+Math.round(Math.min(1,Math.max(.1,n))*100)+'%"></i></div>')
 page('garage',panel(bar(title('Garage'),btn('Done','garageBack','primary')),!net?row(...[0,1,2,3].map(j=>tab('P'+(j+1),'show'+j,j===i))):'',
 faceStrip(i),bar('<h3>'+names[c]+' · #'+raceNumbers[c]+'</h3>',pill(traits[c][0],'small dark')),
 bar(btn('‹','prev','blue'),stack('<h3>'+cars[m][0]+'</h3>','<p>'+types[m]+' · '+(m+1)+'/6</p>'),btn('›','next','blue')),
 '<div class="stats sub small">'+stat('Speed',(v.speed-20)/11)+stat('Launch',(v.accel-12)/13)+stat('Turn',(v.turn-1.55)/1.25)+stat('Grip',v.grip)+stat('Armor',(v.armor-.46)/.9)+stat('Recover',(v.recover-.44)/.85)+'</div>',
 '<div class="swatches">'+colors.map((v,k)=>btn('','paint'+k,cfg.paint[i]===k?'selected':'','style="background:'+v+'" aria-label="Paint '+(k+1)+'"')).join('')+'</div>',
 bar('<p>'+personality[c]+'</p>',btn('Signature car','signature','small')) )+'<div class="turnplate">'+nameplate(i)+btn('↻  Rotate','orbit','dark small')+'</div>',true)
}
let stop=0
// Wait for a course's painted sky and props once, behind the loading veil.
const attempted=new Set()
function withScene(id,next){
 const turn=++staging
 if(sceneReady(id)||attempted.has(id))return next()
 attempted.add(id)
 loading('Driving to '+courseById(id).name+'…')
 screen='staging';menu.replaceChildren();hud.innerHTML='';input.clear()
 loadScene(id).then(()=>{if(turn===staging){hideAfterRender=true;next()}})
}
// The course on the card, or the next stop of a cup in progress.
const raceCourse=()=>cfg.event==='cup'?cupCourse(cupRun||newCup()).id:cfg.course
const raceConfig=()=>({...cfg,course:raceCourse(),cup:cfg.event==='cup'?cupRun||newCup():null})
const courseCards=()=>'<div class="courses" role="group" aria-label="Course">'+courses.map(c=>btn('<img src="scenery/'+c.id+'-card.webp" alt="" loading="lazy"><b>'+c.name+'</b>','track'+c.id,'courseCard'+(cfg.event!=='cup'&&cfg.course===c.id?' chosen':''),'aria-pressed="'+(cfg.event!=='cup'&&cfg.course===c.id)+'"')).join('')+
 btn(cup+'<b>Roll Cup</b><small>All '+cupRaces+' courses</small>','trackcup','courseCard cupCard'+(cfg.event==='cup'?' chosen':''),'aria-pressed="'+(cfg.event==='cup')+'"')+'</div>'
function stageKey(){return ['grid',raceCourse(),humans(),...cfg.chars,...cfg.models,...cfg.paint].join(',')}
function setup(){
 const id=raceCourse()
 if(!sceneReady(id)&&!attempted.has(id))return withScene(id,setup)
 const key=stageKey(),stops=stopsFor(id)
 stop%=stops.length
 if(previewKey!==key){
   const family=start({...raceConfig(),players:humans(),seed})
   const sameLineup=g?.tour!==undefined&&g.cfg.course===family.cfg.course&&g.drivers.every((d,j)=>d.char===family.drivers[j].char&&d.model===family.drivers[j].model&&d.paint===family.drivers[j].paint)
   g=family
   previewKey=key;views=[0]
   if(!sameLineup)build(g)
 }
 if(g.tour!==stop){g.tour=stop;resetView()}
 const rivals=g.drivers.filter(p=>p.ai)
 const lineup='<div class="rivalList">'+icon('race')+'<b>'+rivals.length+' CPU</b>'+rivals.map(p=>'<span title="'+names[p.char]+' #'+raceNumbers[p.char]+'">'+badges[p.char]+'</span>').join('')+'<b>6 racers</b></div>'
 const tour='<aside class="courseGuide">'+bar(btn('‹','tourPrev','backStep','aria-label="Previous view"'),stack('<small>TRACK TOUR　0'+(stop+1)+' / 0'+stops.length+'</small>','<h3>'+stops[stop][0]+'</h3>','<p>'+stops[stop][1]+'</p>'),btn('›','tourNext','backStep','aria-label="Next view"'))+'</aside>'
 page('setup',panel(bar(title(cfg.event==='cup'?'Roll Cup':courseById(id).name),row(displaySlot,btn('Back','backSetup'))),courseCards(),people(),
 net?row(...[0,1].map(i=>pill(badges[cfg.chars[i]]+' P'+(i+1)+' · '+names[cfg.chars[i]],'gridName'))):playerGrid(),
 lineup,sharedWarning(),
 bar(btn(cfg.assist?'Steering help · On':'Steering help · Off','assist',cfg.assist?'mint small':'small'),level(),counter('Laps','laps',cfg.laps,1,5)),
 btn(icon('race')+(cfg.event==='cup'?' Start cup ':' Start race ')+icon('arrow'),'start','primary play'))+tour,true)
}
function runningOrder(){
 if(!g||g.preview||!g.drivers?.length)return ''
 const list=ranking(g)
 const label=g.count>0?'Starting grid':'Running order'
 const clock=g.t.toFixed(1)+' s'
 return '<section class="pitOrder">'+bar('<h3>'+label+'</h3>','<small>'+clock+'</small>')+
  '<ol>'+list.map((q,i)=>'<li style="--pilot:'+accents[q.char]+'"><em>'+placeNumber(list,i)+'</em>'+badges[q.char]+'<b>'+names[q.char]+
   '</b><small>'+(q.ai?'CPU':'P'+(q.i+1))+'</small></li>').join('')+'</ol></section>'
}
function pause(){
 input.stopHeld()
 if(net){if(!net.i)send('pause');else action('guestMenu');return}
 page('pause',panel(bar(title('Pit stop'),btn('Resume','resume','primary')),missingText(),runningOrder(),row(btn('Restart','restart','grow'),btn('Controls','pitDevices','blue grow')),audioBtns(),row(btn('Volume','volume','grow'),displaySlot),btn('How to play','help'),btn('Main menu','home')))
}
const moves=[
 ['Drift','Tap Brake while you steer at speed, then keep steering. Straighten up when the sparks turn blue or pink for a free boost.'],
 ['Air spin','Press Roll Check in the air after a ramp. Land before the spin runs out and the road gives you a boost.'],
 ['Rocket start','Press Gas just before GO!, not earlier, for a flying start.']
]
function help(){
 page('help',panel(title('How to play'),...Array.from({length:humans()},(_,i)=>'<div class="sub stack"><b>P'+(i+1)+' · '+input.deviceName(i)+'</b><p>'+(input.device(i)===1?'Open Touch layout in Settings to swap buttons. Hold Brake to reverse.':input.actions.map((a,j)=>input.labels[j]+' <strong>'+escapeHTML(input.button(i,a))+'</strong>').join('　'))+'</p></div>'),
 '<div class="moves">'+moves.map(([name,text])=>'<div class="sub"><b>'+name+'</b><p>'+text+'</p></div>').join('')+'</div>',
 '<p>Roll Check beside a rival to shove them. Brace when they attack to bounce them back. Boost to dodge. Tap or hold Shoot. Three hits pop a car. Every pop you earn readies one special attack. Grab gifts on the move for extra pieces. Choose Combo to use all your pieces at once.</p>',
 row(btn('Meet the specials','arsenal','blue grow'),btn('Got it','helpBack','primary grow'))))
}
function arsenal(){
 page('arsenal',panel(bar(title('Special attacks'),btn('Back','learn','primary')),
  ...chips.map((chip,j)=>'<div class="weaponRow">'+chip+stack('<h3>'+special[j]+'</h3>','<p>'+explanations[j]+'</p>')+'</div>'),
  '<p>Each pop charges one attack. Grab extra pieces while moving, then switch on Combo to launch them together.</p>'))
}
let winnerView=null
function cupBoard(table){
 return '<div class="cupBoard"><div class="bar"><b>'+cup+' Roll Cup</b><small>'+(table.last?'Final standings':'After race '+table.next.race+' of '+cupRaces)+'</small></div><ol>'+
  table.order.map(p=>'<li class="'+(views.includes(p.i)?'mine':'')+'" style="--pilot:'+accents[p.char]+'">'+badges[p.char]+'<b>'+table.total[p.i]+'</b><small>+'+table.gained[p.i]+'</small></li>').join('')+'</ol></div>'
}
function results(returning=false){
 input.stopHeld()
 const list=ranking(g),best=list[0]
 const table=g.cfg.cup?cupTable(g.cfg.cup,list):null
 if(table&&!net?.i)cupRun=table.next||newCup()
 if(!returning){
   lastAwards=net&&sessionStorage.rollAward===String(net.round)?[]:award(g,list,views)
   if(table?.last&&(!net||sessionStorage.rollAward!==String(net.round)))awardCup(table.champion,views)
   if(net)sessionStorage.rollAward=String(net.round)
 }
 const stamp=p=>p.ai?'CPU':'P'+(p.i+1)
 const winners=list.filter(d=>deadHeat(d,best)),shared=winners.length>1
 const previewCar=p=>start({preview:true,paint:[p.paint],models:[p.model],chars:[p.char]})
 const star=table?.last?table.champion:best
 winnerView=previewCar(star)
 for(const p of table?.last?[]:winners.slice(1)){
   const d=previewCar(p).drivers[0]
   d.i=winnerView.drivers.length
   winnerView.drivers.push(d)
 }
 winnerView.win=true;winnerView.winners=table?.last?[star]:winners;winnerView.showing=0;winnerView.since=performance.now()
 previewKey='';build(winnerView);audio.theme(1);if(!returning)audio.cue('finish')
 const prize=shared?winners.map(d=>badges[d.char]).join(''):views.includes(best.i)?wins(best.char):stamp(best)
 const rows=list.map((p,i)=>{
   const rank=placeNumber(list,i),tie=deadHeat(p,list[i-1]||{})||deadHeat(p,list[i+1]||{})
   const time=p.finish?elapsed(p,list):Math.max(0,Math.min(99,Math.floor(100*p.progress/LENGTH/g.cfg.laps)))+'%'
   return '<tr class="'+(rank===1?'goldRow':'')+'"><td>'+rank+(tie?'=':'')+'</td><td>'+badges[p.char]+' '+names[p.char]+
     '<small>'+stamp(p)+' #'+raceNumbers[p.char]+'</small></td><td>'+time+'</td><td>'+p.shots+'</td><td>'+p.hits+'</td><td>'+p.pops+'</td></tr>'
 })
 const improved=lastAwards.filter(x=>x.improved).map(x=>names[g.drivers[x.i].char]+' '+x.mark.toFixed(2)+' s')
 const summary=g.changes+(g.changes===1?' lead change · ':' lead changes · ')+g.cfg.laps+(g.cfg.laps===1?' lap':' laps')
 const heading=table?.last?names[star.char]+' wins the cup!':shared?'Tie for first!':names[best.char]+' wins!'
 const again=table?table.last?btn('New cup','restart','primary'):btn('Next · '+cupCourse(table.next).name+' '+icon('arrow'),'restart','primary'):btn('Race again','restart','primary')
 page('results',panel(bar(title(heading),'<div class="wreath">'+cup+prize+'</div>'),
 table?cupBoard(table):'',
 '<table class="standings"><thead><tr><th>Place</th><th>Driver</th><th>Time</th><th>Shots</th><th>Hits</th><th>Pops</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>',
 (improved.length?'<div class="newTime">New best · '+improved.join(' • ')+'</div>':'')+
 (film?.ready?'<div class="recap"><small>'+summary+'</small>'+btn('▷ Finish replay','replay','mint')+'</div>':pill(summary)),
 net?.i?row('Waiting for host',btn('Leave','leave')):row(again,btn(net?'Room':'Main menu','home')))+
 '<div class="champion">'+burst('やった！','YATTA!','win')+cup+'<span id="champName">'+stamp(star)+' · '+names[star.char]+'</span></div>',true)
 if(table?.next)loadScene(cupCourse(table.next).id)
}
function watchFinish(){
 if(screen!=='results'||!film?.ready)return
 input.stopHeld()
 const clip=film.open(g)
 page('review',reviewPanel(g))
 review=reviewPlayer(menu,clip)
 build(clip.read(clip.start))
 audio.theme(2)
 last=performance.now()
}
function reviewFrame(dt){
 const frame=review.tick(dt),race=frame.g,p=race.drivers[frame.who]
 if(frame.cut)cutReview(race)
 if(!frame.paused&&!frame.cut){
   for(const e of race.events)if(e.t>frame.last)soundEvent(e,race,[p.i])
 }
 audio.drive([p],-1,!frame.paused)
 render(race,frame.dt,[p.i],'',race.t)
}
const veil=$('#veil'),canvas=$('#world')
let graphicsLost=false,animation=0
canvas.addEventListener('webglcontextlost',()=>{
 graphicsLost=true
 cancelAnimationFrame(animation)
 releaseScene()
 input.stopHeld();audio.drive()
 if(review)review.command('freeze')
 if(screen==='play'&&!net)pause()
 if(net?.active&&!g.done){
   // Reuse the refresh handshake so either machine can stop the clock.
   net.graphicsHold=post('away',{token:net.token,round:net.round}).catch(()=>{})
 }
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(!graphicsLost)return
 try{
   loading('Rebuilding the sushi bar…')
   restoreGraphics(screen==='review'?review.tick(0).g:screen==='results'?winnerView:g)
   input.stopHeld()
   if(screen==='play'&&!net)pause()
   graphicsLost=false;hideAfterRender=true;frozen=true
   last=performance.now();animation=requestAnimationFrame(frame)
 }catch(error){
   console.error(error)
   loading(net?'Graphics could not restart. Reload to rejoin PYH.':'Graphics could not restart. Reload the page to play.')
 }
})
function loading(text){
 veil.hidden=false;veil.querySelector('span').textContent=text
}
function run(){
 if(net){send('start',raceConfig());return}
 persist();cfg.seed=seed++%6
 if(cfg.event==='cup')cupRun??=newCup()
 const race=raceConfig()
 if(!sceneReady(race.course)&&!attempted.has(race.course))return withScene(race.course,run)
 loading((race.cup?'Race '+(race.cup.race+1)+' of '+cupRaces+' · ':'Setting the grid · ')+courseById(race.course).name)
 screen='staging';menu.replaceChildren();input.clear()
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const reuse=previewKey===stageKey()
   g=start(race)
   views=Array.from({length:g.cfg.players},(_,i)=>i)
   previewKey='';begin(reuse)
 }))
}
function begin(reuse=false){
 film=finishFilm();review=null;lastAwards=[]
 latest=0;acc=0;finalLap=false;winnerView=null;pouring.clear()
 frozen=true;hideAfterRender=true
 if(!reuse)build(g)
 audio.race(g.cfg.course);resume(true)
}
// Share one switch at the upper right, even when two players change
// between side-by-side and stacked views during a fullscreen transition.
const sideBySide=matchMedia('(min-aspect-ratio: 27/20)')
function placeFullscreen(){
 const right=views.length===4||views.length===2&&sideBySide.matches
 hud.querySelectorAll('.tr')[right?1:0]?.append(fullscreen)
}
sideBySide.addEventListener('change',placeFullscreen)
function resume(fresh=false){
 if(!fresh)input.stopHeld()
 missingPause=false
 hud.dataset.views=views.length
 resetView()
 screen='play';menu.innerHTML='';menu.className='';if(!fresh)input.clear();last=performance.now()
 hud.innerHTML=views.map(i=>'<section class="view" id="v'+i+'"></section>').join('')
 huds=views.map(i=>createHUD($('#v'+i),g,i,touch(i),net?.i?btn('PYH','guestMenu'):btn('Ⅱ','pause','','aria-label="Pause"')))
 placeFullscreen()
 hudUpdate()
}
function hudUpdate(){
 const list=ranking(g)
 for(let update of huds)update(list)
 if(!finalLap&&list[0].progress > LENGTH*(g.cfg.laps-(g.cfg.laps>1?1:.34))){
   finalLap=true;audio.cue('lastOrder');audio.theme(2)
 }
}
const touchIcons={
 boost:'M14 1 3 14h8l-2 9 12-14h-8Z',
 check:'M3 6l6 6-6 6m18-12-6 6 6 6M12 2v3m0 14v3',
 brace:'M12 2 3 5v7q2 7 9 10 7-3 9-10V5ZM8 12l3 3 6-7',

 reset:'M3 5v6h6 M4 10a8.5 8.5 0 1 1 1 8',
 mix:'M4 6h3c4 0 6 12 10 12h4m-3-3 3 3-3 3M4 18h3l2-2m6-8 2-2h4m-3-3 3 3-3 3',
 left:'M21 12H3l8-8M3 12l8 8',right:'M3 12h18l-8-8m8 8-8 8',
 special:'M12 2l3.2 6.6 7.2 1-5.2 5 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5 7.2-1Z',
 swing:'M12 4C6 4 2 6 2 9s4 5 10 5 10-2 10-5-4-5-10-5Zm-1 10c0-5 5-5 5 0s-5 7-8 5',
 grab:'M3 14q0-3 3-1l2 2V6q0-3 3-2v7-8q0-2 3 0v8-6q3-2 3 1v6-4q3-1 3 2v5q0 6-6 6h-2q-3 0-5-3Z',
 shoot:'M12 4a8 8 0 1 1 0 16 8 8 0 1 1 0-16M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.1',
 brake:'M5 5h14v14H5ZM10 9v6m4-6v6',
 gas:'M4 12l8-8 8 8M4 20l8-8 8 8'
}
const touchColors={boost:'boostKey',brace:'braceKey',check:'checkKey',special:'primary',shoot:'hot',gas:'mint',grab:'blue'}
function touch(i,editing=false,selected=''){
 const {slots,flipped}=input.touchLayout(i)
 function button(slot){
  const a=slots[slot],label=input.labels[input.actions.indexOf(a)]
  const attrs=editing?'data-id="swap-'+slot+'" aria-pressed="'+(slot===selected)+'"':'data-touch="'+i+'-'+a+'"'
  const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+touchIcons[a]+'"/></svg>'
  return '<button '+attrs+' data-slot="'+slot+'" aria-label="'+label+'" class="'+(touchColors[a]||'')+'">'+icon+'<span>'+(a==='brake'?'Brake':a==='reset'?'Reset':a==='check'?'Check':label)+'</span></button>'
 }
 return '<div class="touch'+(flipped?' flipped':'')+'">'+
  stack(row(button('reset'),button('mix'),button('brace')),row(button('left'),button('right'),button('check')))+button('boost')+
  stack(row(button('special'),button('swing'),button('grab')),row(button('shoot'),button('brake'),button('gas')))+'</div>'
}
function layoutEditor(i,selected='',message=''){
 const current=input.touchLayout(i).slots[selected]
 const hint=selected?'Swap '+input.labels[input.actions.indexOf(current)]+' with…':'Tap two buttons to swap them'
 page('touch'+i,panel(bar(title('P'+(i+1)+' · Touch layout'),btn('Done','controlsBack','primary')),
  '<div class="padPreview stack"><h3 aria-live="polite">'+hint+'</h3>'+touch(i,true,selected)+'</div>',
  bar(btn('Switch sides','flipTouch','blue'),btn('Reset layout','resetTouch')),
  '<p role="status">'+(selected?'Tap the same button to cancel.':message||'Changes save automatically for Player '+(i+1)+'.')+'</p>'))
 menu.className='layoutEditor'
}
function editTouch(i,id){
 if(id==='resetTouch'||id==='flipTouch'){
  input.changeTouch(i,id==='resetTouch'?'reset':'flip')
  return layoutEditor(i,'',id==='resetTouch'?'Player '+(i+1)+' is back to the original layout.':'Sides switched and saved!')
 }
 const first=menu.querySelector('[aria-pressed="true"]')?.dataset.slot,second=id.slice(5)
 if(!first||first===second)return layoutEditor(i,first?'':second)
 input.changeTouch(i,'swap',first,second)
 layoutEditor(i,'','Swapped and saved for Player '+(i+1)+'!')
}
let padMode=false
const enable=$('#enable')
enable.addEventListener('click',audio.unlock)
function focusAfter(screenBefore,oldId){
 if(!padMode||screen==='play'||screen==='staging'||input.mapping())return
 const same=screenBefore===screen
 focusMenu(menu,screen,same?oldId:screen==='garage'?'':screen==='setup'&&screenBefore==='garage'?'car'+garagePlayer:'')
}
function padMenu(key,which){
 if(screen==='staging')return
 padMode=true
 // Use the first controller that confirms on a fresh title screen. Saved
 // device assignments and other players' controllers always take precedence.
 if(which&&which<6&&screen==='home'&&(key==='ok'||key==='menu')&&!localStorage.rollingControls&&!localStorage.sushiControls){
   input.choose(0,which)
   toast('P1 · '+input.deviceName(0))
 }
 if(key==='menu'){
   if(screen==='play')action('pause')
   else if(screen==='pause'||screen==='guest')action('resume')
   else if(screen==='setup')action('start')
   else if(screen==='garage')action('garageBack')
   else if(screen==='home')action('race')
   else if(screen==='review')action('filmPlay')
   else if(screen==='results'&&!net?.i)action('restart')
   return
 }
 if(key==='cancel'){
   const back=backId(screen)
   if(back&&menu.querySelector('[data-id="'+back+'"]'))action(back)
   return
 }
 menuMove(menu,screen,key)
}
function pitDevices(){
 page('pitDevices',panel(bar(title('Controls'),btn('Done','pitBack','primary')),
   ...views.map(i=>stack(bar('P'+(i+1)+' · '+names[g.drivers[i].char],input.unavailable(i)?pill('Reconnect','hot small'):''),controls(i))),
   sharedWarning(),'<p>Reconnect the controller, or choose a different device for this race. Return to the pit stop to resume.</p>'))
}
function problem(){
 return views.find(i=>input.unavailable(i))
}
function missingText(){
 const i=problem()
 return i===undefined?'':'<p class="lostPad">P'+(i+1)+' · Pad '+(input.device(i)-1)+' disconnected. Reconnect or switch controls.</p>'
}
function leaveFocus(){
 if(review)review.command('freeze')
 input.focus(false)
 if(screen==='play'&&!net)pause()
}
window.addEventListener('blur',leaveFocus)
window.addEventListener('focus',()=>input.focus(true))
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)leaveFocus()
 else input.focus(true)
})
function linkChanged(){
 if(screen.startsWith('map')){
   const i=Number(screen.at(-1))
   if(input.mapping()){if(input.unavailable(i))input.cancelRemap()}
   else map(i)
 }
 else if(screen==='lobby')lobby()
 else if(screen==='devices')devices(editingPlayer)
 else if(screen==='pause')net?netPause():pause()
 else if(screen==='pitDevices')pitDevices()
 else if(screen==='settings')settings()
 else if(screen==='setup')setup()
}
window.addEventListener('gamepadconnected',linkChanged)
window.addEventListener('gamepaddisconnected',linkChanged)
function escapeHTML(str){return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function action(id){
 if(screen==='staging')return
 audio.unlock()
 const i=Number(id.at(-1))
 if(id.startsWith('pilot'))audio.cue('choose',1,0,i)
 else if(screen!=='play'&&!['music','effects','resume'].includes(id))audio.cue('menu')
 if(id==='replay')return watchFinish()
 if(screen==='review')return id==='backBoard'?results(true):review.command(id)
 if(id==='cancelMap')return input.cancelRemap()
 if(id==='pitDevices')return pitDevices()
 if(id==='pitBack')return net?.i&&!net.paused?action('guestMenu'):net?netPause():pause()
 if(id==='controlsBack'&&controlsBack==='pitDevices')return pitDevices()
 if(id==='resume'&&problem()!==undefined)return pitDevices()
 if(id==='host'||id==='join'||id==='rejoin')return connect(id)
 if(net){
  if(id==='leave')return leave()
  if(id==='guestMenu')return page('guest',panel(bar(title('PYH · Still playing'),displaySlot),missingText(),btn('Controls','pitDevices','blue'),audioBtns(),btn('Resume','resume'),btn('Leave room','leave')))
  if(screen==='guest'&&['music','effects'].includes(id)){audio.toggle(id);return action('guestMenu')}
  if(id==='ready'){
   if(input.unavailable(net.i)){controlsBack='lobby';toast('Reconnect a pad or choose a different device');return devices(net.i)}
   return send(net.ready?'edit':'ready')
  }
  if(net.i&&net.ready&&screen==='lobby'&&/^(car|device|map)/.test(id))send('edit')
  if(id==='resume'&&screen==='pause')return net.i||net.away||!net.joined?undefined:send('resume')
  if(id==='home'||id==='lobby')return net.active?send('lobby'):lobby()
  if(id==='backSetup')return net.active?send('resume'):lobby()
  if(id==='garageBack'||id==='settings')return lobby()
  if(id==='restart')return net.ready&&net.joined&&!net.away?send('start',{...g.cfg,course:raceCourse(),cup:g.cfg.cup?cupRun||g.cfg.cup:null}):send('lobby')
 }
 if(id==='split'&&hosted){cfg.players=Math.max(2,cfg.players);stop=0;return setup()}
 if(id==='race'){stop=0;cupRun=null;return setup()}
 if(id.startsWith('track')){
  const pick=id.slice(5)
  cfg.event=pick==='cup'?'cup':'race';cupRun=null;stop=0
  if(pick!=='cup')cfg.course=courseById(pick).id
  persist();return setup()
 }
 if(id==='trophies')return trophies()
 if(id==='tourNext'||id==='tourPrev'){const n=stopsFor(raceCourse()).length;stop=(stop+(id==='tourNext'?1:n-1))%n;return setup()}
 if(id==='home'){previewKey='';cupRun=null;return home()}
 if(id==='pause')return pause()
 if(id==='resume')return resume()
 if(id==='help'){returnTo=screen;return help()}
 if(id==='arsenal')return arsenal()
 if(id==='learn')return help()
 if(id==='helpBack'||id==='audioBack')return returnTo==='pause'?pause():returnTo==='home'?home():settings()
 if(id==='controlsBack')return net?lobby():controlsBack==='setup'?setup():settings()
 if(id==='settings')return settings()
 if(screen.startsWith('touch')&&(id.startsWith('swap-')||id==='flipTouch'||id==='resetTouch'))return editTouch(Number(screen.at(-1)),id)
 const seat=['one','two','three','four'].indexOf(id)
 if(seat>=0)cfg.players=seat+1
 if(id==='quality'){
   quality=qualities[(qualities.indexOf(quality)+1)%qualities.length]
   localStorage.rollingQuality=quality;setQuality(quality)
   previewKey='';preview()
 }
 if(id==='volume'){returnTo=screen;return volume()}
 if(id==='motion'){setMotion(!limitedMotion());document.body.classList.toggle('reduced',limitedMotion())}
 if(id==='orbit'){orbitGarage(.81);resetView();return}
 if(id.startsWith('pilot'))selectPet(garagePlayer,i)
 if(id==='signature'){
   cfg.models[garagePlayer]=chassis[cfg.chars[garagePlayer]]
   cfg.paint[garagePlayer]=playerColors[cfg.chars[garagePlayer]]
 }

 if(id==='assist')cfg.assist=!cfg.assist
 if(id==='level')cfg.expert=!cfg.expert
 if(id.startsWith('laps'))cfg.laps=Math.max(1,Math.min(5,cfg.laps+(id.endsWith('+')?1:-1)))
 if(id==='start'||id==='restart'){
   const seats=net?[net.i]:Array.from({length:cfg.players},(_,i)=>i)
   const lost=seats.find(i=>input.unavailable(i))
   if(lost!==undefined){
    toast('P'+(lost+1)+' · Reconnect your pad or choose a different device')
    if(screen==='pause')return pitDevices()
    if(screen==='results')return net?send('lobby'):setup()
    controlsBack=screen;return devices(lost)
   }
   if(!net)for(let n=0;n<cfg.players;n++){
     const dev=input.device(n)
     if(dev>=2&&input.state.device.indexOf(dev)!==n){input.choose(n,0);toast('P'+(n+1)+' switched to keyboard')}
   }
   return run()
 }
 if(id==='backSetup'){
   return home()
 }
 if(id.startsWith('car')){garageBack=screen;return garage(i)}
 if(id.startsWith('show'))return garage(i)
 if(id==='garageBack'){
   audio.theme(4)
   if(garageBack==='settings')return settings()
   if(garageBack==='setup')return setup()
   return home()
 }
 if(id.startsWith('model'))cfg.models[garagePlayer]=i
 if(id.startsWith('paint'))cfg.paint[garagePlayer]=Number(id.slice(5))
 if(id==='prev'||id==='next')cfg.models[garagePlayer]=(cfg.models[garagePlayer]+(id==='next'?1:5))%6
 if(id.startsWith('changeDevice'))return devices(i)
 if(id.startsWith('device')){controlsBack=screen;return devices(i)}
 if(id.startsWith('choose')){input.choose(Number(id[6]),i);return action('controlsBack')}
 if(id.startsWith('map')){controlsBack=screen;return map(i)}
 if(id.startsWith('default')){input.reset(i);return map(i)}
 if(id.startsWith('bind')){
   const n=Number(id[4]),a=Number(id.slice(5));input.remap(n,a,()=>{map(n);if(padMode&&!input.unavailable(n))focusMenu(menu,screen,id)})
   menu.innerHTML=panel(title('Press a new '+(input.device(n)===0?'key':'button')),input.labels[a],'<p>Esc or Menu to cancel</p>',btn('Cancel','cancelMap'))
   return
 }
 if(id==='music'||id==='effects'){audio.toggle(id);if(screen==='volume')return volume()}
 if(id==='link')return online()
 persist()
 if(screen==='settings')settings()
 else if(screen==='setup')setup()
 else if(screen==='garage')garage(garagePlayer)
 else if(screen==='pause')net?netPause():pause()
 else if(screen==='lobby')lobby()
 else if(screen==='home')home()
}
document.addEventListener('click',e=>{const id=e.target.closest('[data-id]')?.dataset.id;if(id)action(id)})
document.addEventListener('pointerdown',()=>{
 padMode=false;menu.querySelector('.padfocus')?.classList.remove('padfocus')
 audio.unlock()
})
onkeydown=e=>{
 if(graphicsLost)return
 if(screen==='staging'){input.down(e);e.preventDefault();return}
 if(e.target.tagName==='INPUT'&&e.code!=='Escape'){if(e.code==='Enter'&&screen==='online')action('join');return}
 audio.unlock()
 if(e.code==='Escape'&&!input.mapping()&&(document.fullscreenElement||document.webkitFullscreenElement)){
   if(!e.repeat)fullscreen.click()
   return e.preventDefault()
 }
 if(e.code==='Tab'&&!input.mapping()&&(screen!=='play'||!views.some(i=>input.usesKey(i,'Tab')))){
   padMode=false;menu.querySelector('.padfocus')?.classList.remove('padfocus')
   // After Resume the browser's previous tab position is past the HUD.
   if(screen==='play'&&e.target===document.body){
     e.preventDefault()
     fullscreen.focus({preventScroll:true})
   }
   return
 }
 if(screen==='play'&&e.target.closest?.('.tr button')&&(e.key==='Enter'||e.key===' ')){
   if(e.repeat)e.preventDefault()
   return
 }
 if(input.down(e))return e.preventDefault()
 if(screen!=='play'&&!e.repeat&&['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.code)){
   padMenu(e.code.slice(5).toLowerCase());e.preventDefault()
 }
 if(screen!=='play'&&e.code==='Enter'&&!e.repeat&&(padMode||document.activeElement.tagName!=='BUTTON')){padMenu('ok');e.preventDefault()}
 if(screen==='play'||e.code==='Escape')e.preventDefault()
 if(e.code==='Escape'&&!e.repeat){
   if(screen==='play')pause()
   else if(screen==='pause'&&!net?.i||screen==='guest')action('resume')
   else if(screen==='garage')action('garageBack')
   else if(screen.startsWith('touch')||screen.startsWith('map')||screen==='devices')action('controlsBack')
   else if(screen==='review')action('backBoard')
   else if(screen==='pitDevices')action('pitBack')
   else if(screen==='volume')action('audioBack')
   else if(screen==='help')action('helpBack')
   else if(screen==='arsenal')action('learn')
   else if(net){if(screen==='lobby')leave();else if(!net.active)lobby()}else home()
 }
}
let rotate
menu.addEventListener('pointerdown',e=>{
 if(screen!=='garage'||e.target.closest('.panel,button'))return
 rotate=e.clientX;menu.setPointerCapture(e.pointerId)
})
menu.addEventListener('pointermove',e=>{
 if(rotate==null)return
 orbitGarage((e.clientX-rotate)*.013);rotate=e.clientX
})
menu.addEventListener('lostpointercapture',()=>rotate=null)
function feedback(){
 // Follow the bottle animation on the race clock, even through a pause.
 for(const i of views){
   const p=g.drivers[i]
   if(!p.dead||p.dead>1.34)pouring.delete(i)
   else if(!pouring.has(i)&&p.dead>.44){
    pouring.add(i)
    audio.cue('pour',views.length>2?.74:1,views.length>1?(i%2?.25:-.25):0,p.char)
   }
 }
 for(let e of g.events)if(e.id>latest){
  latest=e.id
  soundEvent(e,g,views)
 }
}
function soundEvent(e,g,views){
  const own=views.includes(e.i)||views.includes(e.by)||views.includes(e.target)
  if(own||views.some(i=>{const p=g.drivers[i];return Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)<26}))audio.cue(e.type,own?(views.length>2?.76:1):.23,views.length>1?(e.i%2?.27:-.27):0,g.drivers[e.i]?.char,e.k)
}
function update(dt){
 acc+=dt
 while(acc>=1/60&&screen==='play'){
  const inputs=views.map(i=>input.read(i));input.clearTaps()
  step(g,inputs,1/60);film.record(g)
  acc-=1/60
 }
 feedback()
 audio.drive(views.map(i=>g.drivers[i]),g.count,!g.done&&g.count<=0)
 hudUpdate()
 if(g.done)results()
}
function frame(now){
 if(graphicsLost)return
 const dt=Math.max(0,Math.min(.14,(now-last)/1000));last=now
 const binding=input.mapping()
 const lockedAudio=!!audio.needsGesture()
 if(enable.hidden===lockedAudio)enable.hidden=!lockedAudio
 input.poll();input.navigate(screen==='play',padMenu,binding)
 if(screen==='play'&&!missingPause&&problem()!==undefined){
   missingPause=true;input.stopHeld();pause()
 }
 if(screen==='play'&&!frozen){
  if(net)audio.drive([g.drivers[net.i]],g.count,!g.done&&g.count<=0)
  else update(dt)
 }
 if(screen==='review'&&review)reviewFrame(dt)
 else if(screen==='results'&&winnerView){
   const count=winnerView.winners.length
   const k=count===1?0:Math.floor((performance.now()-winnerView.since)/3000)%count
   if(winnerView.showing!==k){
     const p=winnerView.winners[k];winnerView.showing=k
     $('#champName').textContent=(p.ai?'CPU':'P'+(p.i+1))+' · '+names[p.char]
     resetView()
   }
   render(winnerView,dt,[k],'win')
 }
 else if(screen!=='staging'){
   const sceneGame=net?.active&&net.timeline&&!g.preview&&screen==='play'?net.timeline.draw(dt):g
   render(sceneGame,dt,views,g.tour!==undefined?'tour':g.preview?(screen==='garage'?'garage':'home'):'')
 }
 if(hideAfterRender&&screen!=='staging'){
   hideAfterRender=false;veil.hidden=true
   last=performance.now();frozen=false
   if(net?.active)net.loaded=true
 }
 animation=requestAnimationFrame(frame)
}
async function post(name,data){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3200)
 try{
  const r=await fetch('/api/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:controller.signal,keepalive:name==='leave'||name==='away'})
  const packet=await r.json()
  if(packet.error)throw Object.assign(new Error(packet.error),{code:r.status})
  return packet
 }finally{clearTimeout(timer)}
}
// Request a hold before a deliberate refresh. The host also stops the
// simulation after four seconds of silence if the Wi-Fi path fails outright.
window.addEventListener('pagehide',()=>{
 if(net?.active&&!g.done)post('away',{token:net.token,round:net.round}).catch(()=>{})
})
window.addEventListener('pageshow',e=>{
 if(e.persisted&&net)post('rejoin',{token:net.token}).catch(()=>{})
})
const loadout=i=>({paint:cfg.paint[i],model:cfg.models[i],char:cfg.chars[i]})
const matches=(a,b)=>a.char===b.char&&a.paint===b.paint&&a.model===b.model
function applyGrid(cars){
 if(!cars||cars.every((c,j)=>matches(c,loadout(j))))return false
 cfg.chars=roster([...cars.map(c=>c.char),...cfg.chars],4)
 for(const [j,c] of cars.entries()){cfg.models[j]=c.model;cfg.paint[j]=c.paint}
 return true
}
// Room access stays in this tab. A refresh can request the same seat without
// exposing a room code in the address bar or writing it to persistent storage.
function rememberSeat(n){
 if(sessionStorage.rollSeat!==n.token)sessionStorage.removeItem('rollAward')
 sessionStorage.rollSeat=n.token
}
function forgetSeat(){
 for(const k of ['rollSeat','rollAward','rollHost','rollGuest'])sessionStorage.removeItem(k)
}
let connecting=false
function online(){
 if(hosted)return home()
 if(net)return lobby()
 page('online',panel(bar(title('Two devices'),btn('Back','home')),
  sessionStorage.rollSeat?btn('Rejoin PYH','rejoin','mint play'):'',
  local?'<p>Host on your Mac. Connect both devices to the same trusted Wi-Fi. Keep the join code between you.</p>':'<p>Ask the host for your private six-digit code.</p>',
  local?btn('Host PYH','host','primary play'):'',
  '<input id="roomName" maxlength="8" value="PYH" aria-label="Room name"><input id="code" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="Join code" aria-label="Join code">',btn('Join as Player 2','join','mint')))
}
async function connect(name){
 if(hosted||connecting||net)return
 connecting=true
 const host=name==='host',restore=name==='rejoin'
 try{
  const data=restore?{token:sessionStorage.rollSeat}:host?{car:loadout(0),token:sessionStorage.rollHost}:
    {name:$('#roomName').value.trim().toUpperCase(),code:$('#code').value.trim(),token:sessionStorage.rollGuest,car:loadout(1)}
  const hello=await post(name,data)
  const i=hello.seat??+!host
  if(restore&&!hello.token)throw Error('Open a new room to race again.')
  const n=net={...hello,i,connected:performance.now(),round:-1,rev:-1,commands:[],before:JSON.stringify(cfg),active:false}
  rememberSeat(n)
  sessionStorage[i?'rollGuest':'rollHost']=hello.token
  applyGrid(hello.cars)
  if(hello.active){loading('Rejoining your race · PYH');screen='staging'}
  else lobby()
  exchange(n)
 }catch(e){
  if(restore&&(e.code===403||e.code===410)){forgetSeat();online()}
  toast(e.message)
 }finally{connecting=false}
}
function partner(){
 const j=1-net.i,c=cfg.chars[j]
 if(!net.i&&!net.joined)return '<p id="partner">Waiting for Player 2…</p>'
 return '<div id="partner" class="gridName rivalSeat">'+badges[c]+'<b>P'+(j+1)+' · '+names[c]+' #'+raceNumbers[c]+'</b><small>'+
 (net.i?'Host':net.away?'Reconnecting…':net.ready?'Ready!':'Choosing…')+'</small></div>'
}
function roomAddress(){
 return '<div class="sub stack"><p>Open this address on the second device</p><strong>'+escapeHTML(net.url)+'</strong>'+bar('Private code','<h2>'+escapeHTML(net.code)+'</h2>')+'</div>'
}
function lobby(){
 audio.theme(4)
 const i=net.i
 preview(i)
 page('lobby',panel(bar(title('PYH · '+(i?'Player 2':'Host')),btn('Leave','leave')),
 !i?roomAddress():'',
 garageRow(i),partner(),
 i?btn(net.ready?'Ready · tap to change':'Ready!','ready','mint'):net.ready&&!net.away?btn('Set up race','race','primary'):'',
 audioBtns()))
}
function leave(){
 const n=net;net=null
 if(n){forgetSeat();Object.assign(cfg,JSON.parse(n.before));post('leave',{token:n.token}).catch(()=>{})}
 previewKey='';home()
}
function send(action,cfg){net.commands.push({action,cfg})}
function netPause(){
 input.stopHeld()
 const waiting=!net.joined||net.away
 page('pause',panel(bar(title('PYH · Pit stop'),displaySlot),
 net.i?'<p>Waiting for the host to resume.</p>':waiting?'<p>Player 2 is away. Rejoin PYH on the other device.</p>'+roomAddress():btn('Resume','resume','primary'),
 !net.i?(!waiting&&net.ready?btn('Restart','restart'):'')+btn('Choose drivers','lobby'):'',missingText(),waiting?'':runningOrder(),btn('Controls','pitDevices','blue'),audioBtns(),btn('Leave room','leave')))
}

async function exchange(n){
 if(n!==net)return
 if(graphicsLost)return setTimeout(()=>exchange(n),350)
 const now=performance.now(),i=n.i,playing=n.active&&screen==='play'
 let u=playing?input.read(i):{}
 input.clearTaps()
 let command=n.commands.shift()
 const data={token:n.token,round:n.round,rev:n.rev,loaded:n.loaded,u,car:n.active?undefined:loadout(i),...command}
 try{
  if(n.graphicsHold){
    await n.graphicsHold
    await post('rejoin',{token:n.token})
    n.graphicsHold=null
  }
  const r=await post('sync',data)
  if(n!==net)return
  if(graphicsLost)return setTimeout(()=>exchange(n),350)
  n.connected=performance.now();n.backoff=0
  const changed=n.ready!==r.ready||n.joined!==r.joined||n.away!==r.away
  n.ready=r.ready;n.joined=r.joined;n.away=r.away
  if(!r.state){
    const unchanged=!data.car||matches(data.car,loadout(i))
    const conflict=unchanged&&data.car&&data.car.char!==r.cars[i].char
    const refreshed=unchanged&&applyGrid(r.cars)
    if(conflict)toast(names[data.car.char]+' was picked first')
    if(n.active){
     n.active=false;n.rev=-1;n.paused=false;previewKey='';lobby()
    }else if(screen==='setup'&&(!n.ready||n.away||!n.joined)){
     lobby()
    }else if(screen==='lobby'&&(changed||refreshed))lobby()
    else if(refreshed&&screen==='garage')garage(i)
    else if(refreshed&&screen==='setup')setup()
    n.round=r.round
  }else{
    let fresh=n.round!==r.round||!n.active
    if(fresh||n.rev!==r.state.rev){
      if(!r.cfg)throw Error('Waiting for game')
      n.round=r.round;n.rev=r.state.rev;n.active=true;n.loaded=false
      if(fresh){
        loading('Both drivers on the grid · PYH');input.clear()
        screen='staging'
        await Promise.all([loadScene(r.cfg.course),new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))])
        if(net!==n)return
      }
      applyGrid(r.cars)
      g=start(r.cfg)
      Object.assign(g,r.state)
      views=[i];previewKey='';n.timeline=playback(g);n.timeline.push(r.state)
      if(fresh){
        n.paused=false
        begin()
      }else build(g)
    }else if(!previewKey){
      Object.assign(g,r.state);n.timeline.push(r.state)
    }
    if(r.paused&&(!n.paused||changed&&screen==='pause')&&screen!=='results'){
      n.paused=true
      netPause()
    }else if(!r.paused&&n.paused){
      n.paused=false
      if(screen==='pause'||screen==='setup')resume()
    }
    if(screen==='play'){
      film.record(g);feedback();hudUpdate()
      if(g.done)results()
    }
  }
 }catch(e){
  if(n!==net)return
  if(e.code===410||e.code===403||performance.now()-n.connected>12000){
    if(e.code===410||e.code===403)forgetSeat()
    Object.assign(cfg,JSON.parse(n.before));net=null;previewKey='';veil.hidden=true
    home();online();toast(sessionStorage.rollSeat?'Connection lost. Tap Rejoin PYH.':'Room closed. Open a new room.');return
  }
  n.backoff=Math.min(2000,(n.backoff||125)*2)
  if(performance.now()-n.connected>1200)toast('Reconnecting to PYH…')
 }
 const live=n.active&&!n.paused&&screen!=='results'&&screen!=='review'
 setTimeout(()=>exchange(n),n.backoff||(live?Math.max(2,1000/35-performance.now()+now):170))
}

if(location.search.includes('check'))window.inspectGame=()=>({g,screen,scene:world(),metrics:metrics(),audio:audio.meters(),samples:film?.count})
document.body.classList.toggle('reduced',limitedMotion());home();if(guest)online();animation=requestAnimationFrame(frame)

