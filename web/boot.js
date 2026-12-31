const veil=document.querySelector('#veil')
function help(why){
 veil.hidden=false
 veil.querySelector('span').textContent=why
}
document.querySelector('#world').addEventListener('webglcontextlost',()=>{
 help('Graphics interrupted. Reload the page to restart the game.')
})
import('./app.js').catch(error=>{
 console.error(error)
 help('Couldn’t start 3D. Use the launcher, check WebGL 2 is enabled, then reload.')
})
