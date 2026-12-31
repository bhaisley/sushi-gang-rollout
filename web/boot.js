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
 timer=setTimeout(()=>help('Graphics are still unavailable. Reload the page to try again.'),12000)
})
canvas.addEventListener('webglcontextrestored',()=>clearTimeout(timer))
import('./app.js').catch(error=>{
 console.error(error)
 help('Couldn’t start the game. Check your connection and WebGL 2 support, then reload.')
})
