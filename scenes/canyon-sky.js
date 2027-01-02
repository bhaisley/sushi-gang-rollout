// The painted horizon: rows of layered mesas in the evening haze, and the sun
// of the noodle west, which is of course a boiled egg.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
const TAU=Math.PI*2
export function paintSky(c,w,h,r){
 const base=h*.93
 // Long flat clouds, like strips of pork belly.
 for(let i=0;i<15;i++){
  const x=r()*w,y=h*(.1+.5*r()),l=90+r()*230,t=5+r()*11
  for(const [dy,k,color] of [[0,1,'#ffb07a'],[-t*.5,.93,'#ffe9c6'],[t*.45,.8,'#f58f6c']]){c.fillStyle=color+'c8';c.beginPath();c.ellipse(x+dy*2,y+dy,l*k,t*.62,0,0,TAU);c.fill();c.beginPath();c.ellipse(x+l*.4,y+dy-t*.7,l*.45*k,t*.5,0,0,TAU);c.fill()}
 }
 // One row of mesas. Each is a stack of bands with a shaded flank.
 const row=(count,tall,foot,bands,haze)=>{
  for(let i=0;i<count;i++){
   const x=(i+.5+(r()-.5)*.8)/count*w,t=tall*(.45+.55*r()),W=t*(.35+r()*1.1),spire=r()<.22
   const half=spire?t*.16:W,n=9,steps=[];for(let k=0;k<=n;k++)steps.push(half*(1+.42*(1-k/n)**2)+(k%2?t*.018:0)+(r()-.5)*t*.03)
   for(let k=0;k<n;k++){
    const y=foot-t*k/n,q=t/n+1
    c.fillStyle=bands[(k*3+i)%bands.length];c.fillRect(x-steps[k],y-q,steps[k]*2,q)
    c.fillStyle='#6a1f2a30';c.fillRect(x-steps[k],y-q,steps[k]*.62,q)
    c.fillStyle='#fff0c83c';c.fillRect(x+steps[k]*.72,y-q,steps[k]*.28,q)
   }
   c.fillStyle=haze?'#a8604a':'#2e3a2c';c.fillRect(x-steps[n]-2,foot-t-4,steps[n]*2+4,6)
   // Talus at the foot.
   c.fillStyle=bands[0];c.beginPath();c.moveTo(x-half*1.9,foot+4);c.lineTo(x-half*1.3,foot-t*.2);c.lineTo(x+half*1.3,foot-t*.2);c.lineTo(x+half*1.9,foot+4);c.fill()
  }
  const g=c.createLinearGradient(0,foot-tall,0,foot);g.addColorStop(0,'#ffcf9000');g.addColorStop(1,haze);c.fillStyle=g;c.globalCompositeOperation='source-atop';c.fillRect(0,foot-tall,w,tall+6);c.globalCompositeOperation='source-over'
 }
 row(15,175,base-10,['#e59b78','#edb08a','#f6cfa4','#e08f70'],'#ffd9a0c8')
 row(13,142,base,['#cf7350','#de8f60','#f3c48c','#b95c44'],'#ffc98a90')
 row(11,92,base+8,['#b04a30','#cc6a3c','#eeb878','#8f3626'],'#ffb87850')
 c.fillStyle='#e59a5c';c.fillRect(0,base+4,w,h)
 const fog=c.createLinearGradient(0,base-34,0,h);fog.addColorStop(0,'#ffd9a000');fog.addColorStop(1,'#f4b878f0');c.fillStyle=fog;c.fillRect(0,base-34,w,h)
}
// Half an egg, standing on the horizon behind the painted mesas.
export function eggSun(stage,{turn=0,height=52,size=330,radius=880,center=[0,0,0]}={}){
 const map=canvasTexture(512,512,(c,w)=>{
  const m=w/2,disc=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()}
  const glow=c.createRadialGradient(m,m,w*.2,m,m,w*.5);glow.addColorStop(0,'#fff1c0d8');glow.addColorStop(.35,'#ffdf9c70');glow.addColorStop(1,'#ffd08000');c.fillStyle=glow;c.fillRect(0,0,w,w)
  disc(m,m+6,140,160,'#ffd9a0');disc(m,m,138,158,'#fffbee')
  const yolk=c.createRadialGradient(m-22,m+6,10,m,m+22,92);yolk.addColorStop(0,'#fff07a');yolk.addColorStop(.6,'#ffb628');yolk.addColorStop(1,'#ff8a1c')
  disc(m,m+22,92,92,'#ffe29a');disc(m,m+22,86,86,yolk);disc(m-30,m-10,20,13,'#fffce0')
 })
 const o=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false}))
 o.position.set(center[0]+Math.sin(turn)*radius,height,center[2]-Math.cos(turn)*radius);o.rotation.y=-turn
 o.name='Egg sun';o.renderOrder=-19.5;o.frustumCulled=false;o.userData.effects=true;o.updateMatrix();o.matrixAutoUpdate=false;stage.root.add(o)
}
