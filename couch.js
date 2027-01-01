// Menu navigation on the same DOM controls used by pointer and touch.
// Keep a selection through a grid redraw and follow the actual responsive layout.
const selectable='button:not(:disabled),input[type=range]'
const items=menu=>Array.from(menu.querySelectorAll(selectable)).filter(el=>el.getClientRects().length)
const keyOf=el=>el?.dataset.id||el?.dataset.level
const firstChoice={
 review:'filmPlay',home:'race',setup:'start',garage:'.chosen',pause:'resume',results:'restart',
 settings:'car0',trophies:'race',devices:'.mint',volume:'music',guest:'resume',
 online:'host',invited:'join',linking:'cancelLink',lobby:'.driver',help:'helpBack',arsenal:'learn',pitDevices:'device0'
}
const back={
 review:'backBoard',setup:'backSetup',garage:'garageBack',settings:'home',pause:'resume',guest:'resume',
 devices:'controlsBack',volume:'audioBack',trophies:'home',online:'home',invited:'home',linking:'cancelLink',
 help:'helpBack',arsenal:'learn',pitDevices:'pitBack',results:'home'
}
export function defaultId(screen){
 return firstChoice[screen]||(/^(touch|map)/.test(screen)?'controlsBack':'')
}
export function backId(screen){
 return back[screen]||(/^(touch|map)/.test(screen)?'controlsBack':'')
}
function preferred(list,key){
 return key?.startsWith('.')?list.find(b=>b.matches(key)):list.find(b=>keyOf(b)===key)
}
function show(list,button){
 if(!button)return
 for(const other of list)other.classList.toggle('padfocus',button===other)
 button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
}
export function focusMenu(menu,screen,key){
 const list=items(menu)
 show(list,preferred(list,key)||preferred(list,defaultId(screen))||list[0])
}
function point(el){
 const box=el.getBoundingClientRect()
 return [box.left+.5*box.width,box.top+.5*box.height,box.width*.5,box.height*.5]
}
export function menuMove(menu,screen,key){
 const list=items(menu)
 if(!list.length)return
 const current=list.find(b=>b.classList.contains('padfocus'))||preferred(list,defaultId(screen))||list[0]
 if(key==='ok'){
  if(current.tagName==='BUTTON')current.click()
  return
 }
 const horizontal=key==='left'||key==='right',direction=key==='left'||key==='up'||key==='prev'?-1:1
 if(horizontal&&current.tagName==='INPUT'){
   current.value=Number(current.value)+direction*(screen==='review'?24:5)
   return current.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const cycle=()=>list[(list.indexOf(current)+direction+list.length)%list.length]
 if(key==='prev'||key==='next')return show(list,cycle())
 const origin=point(current),a=horizontal?0:1,b=1-a
 let best,rank=Infinity
 for(const item of list){
  if(item===current)continue
  const pos=point(item),advance=(pos[a]-origin[a])*direction,shift=Math.abs(pos[b]-origin[b])
  if(advance<5)continue
  const gap=Math.max(0,shift-origin[b+2]-pos[b+2])
  // Favor controls in the same row or column, including large Start buttons.
  const overlap=advance<origin[a+2]+pos[a+2]-4
  if(overlap&&shift>origin[b+2]+pos[b+2])continue
  const score=advance+gap*3.25+shift*.51
  if(score<rank){rank=score;best=item}
 }
 show(list,best||current)
}
