const veil=document.querySelector('#veil')
function help(why){
 veil.hidden=false
 veil.querySelector('span').textContent=why
}
const canvas=document.querySelector('#world')
let timer
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 help('Waiting for graphics to come back…')
 timer=setTimeout(()=>help('Graphics are still unavailable. Reload to restart or rejoin PYH.'),12000)
})
canvas.addEventListener('webglcontextrestored',()=>clearTimeout(timer))
import('./app.js').catch(error=>{
 console.error(error)
 help('Couldn’t start 3D. Use the launcher, check WebGL 2 is enabled, then reload.')
})
