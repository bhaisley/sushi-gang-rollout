// Keep one control as menus and player views are rebuilt. The document root
// contains both the WebGL canvas and every HTML overlay, including touch pads.
export function createFullscreen(notify){
 const root=document.documentElement
 const button=document.createElement('button')
 button.type='button'
 button.id='fullscreen'
 button.innerHTML='<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path/></svg><span></span>'
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 function sync(){
  const full=active()
  button.title=full?'Exit fullscreen':'Enter fullscreen'
  button.setAttribute('aria-label',button.title)
  button.querySelector('span').textContent=full?'Exit fullscreen':'Fullscreen'
  button.querySelector('path').setAttribute('d',full?
   'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':
   'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')
 }
 function failed(){
  sync()
  notify(active()?'Use the browser’s fullscreen control to exit.':'Fullscreen was blocked. Try the browser’s fullscreen control.')
 }
 button.addEventListener('click',async()=>{
  // Give Space and Enter back to the drivers immediately after activation.
  if(button.closest('#hud'))button.blur()
  const enter=root.requestFullscreen||root.webkitRequestFullscreen
  const exit=document.exitFullscreen||document.webkitExitFullscreen
  try{
   if(active())await exit.call(document)
   else if(!enter||!exit||(document.fullscreenEnabled??document.webkitFullscreenEnabled)===false)
    return notify('Fullscreen isn’t available in this browser. Try opening the game in another browser.')
   else await enter.call(root)
   sync()
  }catch{failed()}
 })
 window.addEventListener('pageshow',sync)
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,sync)
 for(const event of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(event,failed)
 sync()
 return button
}
