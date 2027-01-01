export const actions=['gas','brake','left','right','shoot','grab','special','swing','mix','reset','boost','check','brace']
export const labels=['Gas','Brake / back','Left','Right','Shoot','Grab','Special','Swing','Combo','Reset car','Boost','Roll Check','Brace']
const devices=['Keyboard','Touch','Pad 1','Pad 2','Pad 3','Pad 4']
const defaults=[
 ['KeyW','KeyS','KeyA','KeyD','Space','KeyE','KeyQ','KeyF','KeyC','KeyR','ShiftLeft','KeyG','KeyV'],
 ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','ShiftRight','Slash','Period','Comma','Backspace','Backslash','BracketRight','Quote'],
 ['KeyI','KeyK','KeyJ','KeyL','KeyU','KeyO','KeyY','KeyH','KeyM','KeyP','KeyN','KeyB','Semicolon'],
 ['Digit5','Digit2','Digit1','Digit3','Digit4','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal','Backquote'],
 [7,6,'L','R',0,2,3,1,4,5,12,10,11]
]
const four=()=>[{}, {}, {}, {}]
const auto=matchMedia('(pointer:coarse)').matches?1:0
let oldControls={}
try{oldControls=JSON.parse(localStorage.rollingControls||localStorage.sushiControls||'{}')||{}}catch{}
export const state={device:Array.from({length:4},(_,i)=>oldControls.device?.[i]??auto),maps:oldControls.maps||{},touch:oldControls.touch||{}}
for(const entry of Object.values(state.touch))if(entry?.slots)for(const a of actions)entry.slots[a]??=a
for(let i=0;i<4;i++)if(!Number.isInteger(state.device[i])||!devices[state.device[i]])state.device[i]=auto
let keys={},taps={},held=new Map(),touches=four(),edge=four(),old=four(),capture=null
export const device=i=>state.device[i]
function pads(){
 try{return navigator.getGamepads?.()||[]}catch{return []}
}
const pad=i=>pads()[device(i)-2]
export function deviceName(i){
 let n=device(i)
 return devices[n]+(n>=2?(connected(n)?isPS(i)?' · PS':' · Xbox style':' · connect'):'')
}
const isPS=i=>/054c|dualsense|playstation|^wireless controller/i.test(pad(i)?.id||'')
const save=()=>localStorage.rollingControls=JSON.stringify(state)
// Each physical slot starts with its namesake action. A layout never loses an action.
export function touchLayout(i){
 const saved=state.touch?.[i]
 if(saved&&actions.every(a=>actions.includes(saved.slots?.[a]))&&new Set(actions.map(a=>saved.slots[a])).size===actions.length)return saved
 return {slots:Object.fromEntries(actions.map(a=>[a,a])),flipped:false}
}
export function changeTouch(i,op,a,b){
 const layout=touchLayout(i)
 if(op==='swap') [layout.slots[a],layout.slots[b]]=[layout.slots[b],layout.slots[a]]
 if(op==='flip')layout.flipped=!layout.flipped
 state.touch??={}
 if(op==='reset')delete state.touch[i]
 else state.touch[i]=layout
 clear();save()
}
function mapkey(i){return i+'/'+device(i)+(device(i)>=2&&pad(i)?'/'+pad(i).id:'')}
function bindings(i){
 const preset=defaults[device(i)>=2?4:i],custom=state.maps[mapkey(i)]
 if(!Array.isArray(custom))return preset
 while(custom.length<actions.length)custom.push([preset[custom.length],...(device(i)>=2?[13,14,15,10,11,12]:['KeyX','KeyZ','KeyT','Tab',...defaults[0],...defaults[1]])].find(k=>!custom.includes(k)))
 return custom
}
export const usesKey=(i,code)=>device(i)===0&&bindings(i).includes(code)
// Do not silently replace another player's saved keys. Flag overlaps among
// the occupied local keyboard seats and let the family resolve them in Remap.
export function sharedKeys(count){
 const used=new Map(),conflicts=[]
 for(let i=0;i<count;i++)if(device(i)===0){
  bindings(i).slice(0,actions.length).forEach((k,j)=>{
   if(used.has(k))conflicts.push([used.get(k),{i,j}])
   else used.set(k,{i,j})
  })
 }
 return conflicts
}
export function choose(i,n){
 const other=n>=2?state.device.indexOf(n):-1
 if(other>=0&&other!==i)state.device[other]=device(i)
 state.device[i]=n;clear();save()
}
export function choices(i){
 const original=state.device[i]
 const list=devices.map((_,j)=>{state.device[i]=j;return deviceName(i)})
 state.device[i]=original
 return list
}
export function connected(n){const p=pads()[n-2];return !!p&&p.connected!==false}

export function cycle(i){choose(i,(device(i)+1)%6)}
export function reset(i){delete state.maps[mapkey(i)];save()}
const keycaps={
 ShiftRight:'R Shift',ShiftLeft:'L Shift',Backslash:'\\',Minus:'−',Equal:'=',Backquote:'~',Quote:"'",BracketRight:']',BracketLeft:'[',Semicolon:';',
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Period:'.',Comma:',',Slash:'/',Backspace:'⌫',
 ControlLeft:'L Ctrl',ControlRight:'R Ctrl',AltLeft:'L Alt',AltRight:'R Alt',MetaLeft:'L ⌘',MetaRight:'R ⌘',CapsLock:'Caps',PageUp:'PgUp',PageDown:'PgDn',
 NumpadAdd:'Num +',NumpadSubtract:'Num −',NumpadMultiply:'Num ×',NumpadDivide:'Num ÷',NumpadDecimal:'Num .',NumpadEnter:'Num ↵',
 IntlBackslash:'Intl \\',NumLock:'Num',Delete:'Del',Insert:'Ins'
}
export function button(i,name){
 const b=bindings(i)[actions.indexOf(name)]
 if(device(i)===1)return labels[actions.indexOf(name)]
 if(device(i)>=2)return (isPS(i)?['×','○','□','△','L1','R1','L2','R2']:['A','B','X','Y','LB','RB','LT','RT'])[b]??({L:'Stick ←',R:'Stick →',10:isPS(i)?'L3':'LS',11:isPS(i)?'R3':'RS',12:'↑',13:'↓',14:'←',15:'→'})[b]??('#'+b)
 return keycaps[b]||String(b).replace('Key','').replace('Digit','').replace('Numpad','Num ')

}
export function remap(i,j,done){capture={i,j,done,waiting:true}}
export const mapping=()=>!!capture
export function cancelRemap(){if(capture)assign(null)}
function assign(value){
 let {i,j,done}=capture
 if(value!=null){
   let b=bindings(i).slice(),index=b.indexOf(value)
   if(index>=0)b[index]=b[j]
   b[j]=value;state.maps[mapkey(i)]=b;save()
 }
 capture=null;clear();done()
}
export function clear(){
 for(const [,,b] of held.values())b.classList.remove('pressed')
 keys={};taps={};held.clear();touches=four();edge=four();old=four()
}
onblur=clear
export function down(e){
 if(e.repeat&&!keys[e.code])return true
 if(capture){
  if(e.code==='Escape')assign(null)
  else if(device(capture.i)===0&&!e.repeat)assign(e.code)
  return true
 }
 if(!keys[e.code])taps[e.code]=true
 keys[e.code]=true
}
onkeyup=e=>delete keys[e.code]
export function poll(){
 if(!capture||device(capture.i)<2)return
 let ctrl=pad(capture.i)
 if(!ctrl||ctrl.connected===false)return assign(null)
 if(ctrl.buttons[9]?.pressed&&!capture.waiting)return assign(null)
 let b=ctrl.buttons.findIndex(v=>v.pressed)
 if(b===-1&&Math.abs(ctrl.axes[0])<.4)capture.waiting=false
 if(!capture.waiting){
   if(b!==-1&&b!==9)assign(b)
   else if(Math.abs(ctrl.axes[0])>.72)assign(ctrl.axes[0]<0?'L':'R')
 }
}
document.addEventListener('pointerdown',e=>{
 let b=e.target.closest('[data-touch]')
 if(!b)return
 e.preventDefault()
 let [i,k]=b.dataset.touch.split('-')
 b.setPointerCapture(e.pointerId)
 held.set(e.pointerId,[i,k,b])
 touches[i][k]=edge[i][k]=true;b.classList.add('pressed')
})
function up(e){
 let v=held.get(e.pointerId);if(!v)return
 let [i,k,b]=v;held.delete(e.pointerId)
 for(const [,,other] of held.values())if(other===b)return
 delete touches[i][k];b.classList.remove('pressed')
}
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)
document.addEventListener('lostpointercapture',up)
export function read(i){
 if(suspended)return {turn:0,gas:0}
 let m=bindings(i),n=device(i),u={},ctrl=n>=2?pad(i):null
 actions.forEach((a,j)=>{
   const b=m[j]
   let v=n===0?+(!!(keys[b]||taps[b])):n===1?+(!!(touches[i][a]||edge[i][a])):
    b==='L'||b==='R'?Math.max(0,((ctrl?.axes[0]||0)*(b==='L'?-1:1)-.14)/.86):ctrl?.buttons[b]?.value||0
   if(ctrl&&(ctrl.connected===false||locked.get(ctrl.index)?.has(b==='L'||b==='R'?'stick':b)))v=0
   u[a]=v&&(j<=4||!old[i][a])?v:0
   old[i][a]=v
 })
 edge[i]={}
 return {...u,turn:u.left-u.right,gas:u.gas-u.brake}
}
export function clearTaps(){taps={}}

// Each transition consumes a menu button until release. Normal driving
// remains analog, with a release gate for controls held across a pause.
const navigation=new Map(),locked=new Map(),reconnect=new Set()
let suspended=false
export function stopHeld(){
 clear()
 for(const gamepad of pads()){
   if(!gamepad)continue
   const block=new Set(gamepad.buttons.map((b,k)=>b.value>.14?k:-1).filter(k=>k>=0))
   if(stickStrength(gamepad)>.36)block.add('stick')
   locked.set(gamepad.index,block)
 }
}
export function focus(active){
 suspended=!active
 stopHeld()
}
export function unavailable(i){
 return device(i)>=2&&!connected(device(i))
}
const stickStrength=ctrl=>Math.max(Math.abs(ctrl.axes[0]||0),Math.abs(ctrl.axes[1]||0))
function navKey(ctrl,block){
 const b=j=>!block?.has(j)&&ctrl.buttons[j]?.pressed,x=block?.has('stick')?0:ctrl.axes[0]||0,y=block?.has('stick')?0:ctrl.axes[1]||0
 if(b(9))return 'menu'
 if(b(0))return 'ok'
 if(b(1))return 'cancel'
 if(b(4))return 'prev'
 if(b(5))return 'next'
 if(b(12))return 'up'
 if(b(13))return 'down'
 if(b(14))return 'left'
 if(b(15))return 'right'
 if(Math.max(Math.abs(x),Math.abs(y))<.61)return ''
 return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'
}
export function navigate(playing,choose,reset=false){
 const devices=pads(),t=performance.now()
 for(let n of navigation.keys())if(!devices[n]||devices[n].connected===false){navigation.delete(n);reconnect.add(n)}
 for(const ctrl of devices){
  if(!ctrl||ctrl.connected===false)continue
  const n=ctrl.index
  if(reconnect.delete(n)){
    const held=new Set(ctrl.buttons.map((b,k)=>b.value>.14?k:-1).filter(k=>k>=0))
    if(stickStrength(ctrl)>.36)held.add('stick')
    locked.set(n,held)
  }
  const prev=navigation.get(n),block=locked.get(n),k=navKey(ctrl,block)
  if(block){
   for(const id of block)if(id==='stick'?stickStrength(ctrl)<.25:!(ctrl.buttons[id]?.value>.12))block.delete(id)
   if(!block.size)locked.delete(n)
  }
  const repeat=prev?.k===k
  if(!repeat)navigation.set(n,{k,again:t+420})
  else if(!k||playing||k==='menu'||k==='ok'||k==='cancel'||t<prev.again)continue
  if(!k||suspended||reset||capture||playing&&k!=='menu')continue
  if(repeat)prev.again=t+158
  choose(k,n+2)
 }
}
