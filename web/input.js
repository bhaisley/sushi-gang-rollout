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
const oldControls=JSON.parse(localStorage.rollingControls||localStorage.sushiControls||'{}')
export const state={device:Array.from({length:4},(_,i)=>oldControls.device?.[i]??auto),maps:oldControls.maps||{},touch:oldControls.touch||{}}
for(const entry of Object.values(state.touch))for(const a of actions)entry.slots[a]??=a
let keys={},taps={},held=new Map(),touches=four(),edge=four(),old=four(),capture=null
export const device=i=>state.device[i]
const pad=i=>navigator.getGamepads?.()[device(i)-2]
export function deviceName(i){
 let n=device(i)
 return devices[n]+(n>=2?(pad(i)?isPS(i)?' · PS':' · Xbox style':' · connect'):'')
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
 if(!custom)return preset
 while(custom.length<actions.length)custom.push([preset[custom.length],...(device(i)>=2?[13,14,15,10,11,12]:['KeyX','KeyZ','KeyT','Tab'])].find(k=>!custom.includes(k)))
 return custom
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
export function connected(n){return !!navigator.getGamepads?.()[n-2]}

export function cycle(i){choose(i,(device(i)+1)%6)}
export function reset(i){delete state.maps[mapkey(i)];save()}
export function button(i,name){
 const b=bindings(i)[actions.indexOf(name)]
 if(device(i)===1)return labels[actions.indexOf(name)]
 if(device(i)>=2)return (isPS(i)?['×','○','□','△','L1','R1','L2','R2']:['A','B','X','Y','LB','RB','LT','RT'])[b]??({L:'Stick ←',R:'Stick →',10:isPS(i)?'L3':'LS',11:isPS(i)?'R3':'RS',12:'↑',13:'↓',14:'←',15:'→'})[b]??('#'+b)
 return ({ShiftRight:'R Shift',ShiftLeft:'L Shift',Backslash:'\\',Minus:'−',Equal:'=',Backquote:'~',Quote:"'",BracketRight:']',Semicolon:';',ShiftLeft:'L Shift',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Period:'.',Comma:',',Slash:'/',Backspace:'⌫'})[b]||b.replace('Key','').replace('Digit','')
}
export function remap(i,j,done){capture={i,j,done,waiting:true}}
export const mapping=()=>!!capture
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
 if(!ctrl)return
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
 let m=bindings(i),n=device(i),u={},ctrl=n>=2?pad(i):null
 actions.forEach((a,j)=>{
   const b=m[j]
   let v=n===0?+(!!(keys[b]||taps[b])):n===1?+(!!(touches[i][a]||edge[i][a])):
    b==='L'||b==='R'?Math.max(0,((ctrl?.axes[0]||0)*(b==='L'?-1:1)-.14)/.86):ctrl?.buttons[b]?.value||0
   u[a]=v&&(j<=4||!old[i][a])?v:0
   old[i][a]=v
 })
 edge[i]={}
 return {...u,turn:u.left-u.right,gas:u.gas-u.brake}
}
export function clearTaps(){taps={}}
// D-pad or stick cycles through the same menu actions as a pointer.
const navigation=new Map()
export function navigate(playing,choose){
 for(const pad of (navigator.getGamepads?.()||[])){
  if(!pad)continue
  const test=j=>pad.buttons[j]?.pressed,axis=(pad.axes[1]||0)+(pad.axes[0]||0)
  const k=test(9)?'menu':test(0)?'ok':test(1)?'cancel':test(12)||test(14)||axis<-.64?'prev':test(13)||test(15)||axis>.64?'next':''
  const previous=navigation.get(pad.index);navigation.set(pad.index,k)
  if(!k||k===previous||capture||playing&&k!=='menu')continue
  choose(k)
 }
}
