// The painted horizon: a sleeping volcano, misty ridges and a port town.
import {TAU,sin,PI} from './harbor-parts.js'
export function horizon(c,w,h,r){
 const base=h*34/36
 // Long soft clouds, lit from below by the sun.
 const cloud=(x,y,s,a)=>{
  for(const [dy,color] of [[-5,'#fff6e8'],[0,'#ffe0c0'],[7,'#f3a99a']]){
   c.fillStyle=color;c.globalAlpha=a*(dy===7?.55:.85);c.beginPath()
   for(let i=0;i<7;i++){const t=i/6-.5,k=1-4*t*t;c.moveTo(x+t*s*2.1+s*.34*k+6,y+dy);c.ellipse(x+t*s*2.1,y+dy-k*s*.06*(1+i%2),s*.34*k+6,(s*.105*k+3)*(1+.35*(i%3===1)),0,0,TAU)}
   c.fill()
  }
  c.globalAlpha=1
 }
 for(let i=0;i<9;i++)cloud(90+i*232+r()*80,110+r()*170,70+r()*80,.34+r()*.24)
 for(let i=0;i<12;i++){c.globalAlpha=.3;c.fillStyle='#fff0d8';c.beginPath();c.ellipse(r()*w,300+r()*110,120+r()*170,3+r()*5,0,0,TAU);c.fill()}
 c.globalAlpha=1
 const ridge=(y,a,fill,f,seed)=>{
  const g=c.createLinearGradient(0,y-a,0,base+12);g.addColorStop(0,fill[0]);g.addColorStop(1,fill[1])
  c.fillStyle=g;c.beginPath();c.moveTo(0,h)
  // Flat at both ends, so the mirrored copy joins without a kink.
  for(let x=0;x<=w;x+=4){const u=Math.cos(x/w*PI);c.lineTo(x,y-a*(.5+.28*sin(u*f+seed)+.16*sin(u*f*2.7+seed*3)+.07*sin(u*f*7.9+seed)+.03*sin(u*f*21)))}
  c.lineTo(w,h);c.fill()
 }
 ridge(base-34,78,['#c5a4bd','#f3c0ae'],9,1)
 // The mountain.
 const mx=w*.37,top=base-238,slope=x=>{const d=Math.abs(x-mx)/330;return top+(base-top)*Math.min(1,d)**.72*(.995)+(d<.07?5*sin(x*.4):0)}
 const g=c.createLinearGradient(0,top,0,base);g.addColorStop(0,'#8f86ba');g.addColorStop(.55,'#b69bbd');g.addColorStop(1,'#f0bdb0')
 c.fillStyle=g;c.beginPath();c.moveTo(mx-330,base);for(let x=mx-330;x<=mx+330;x+=3)c.lineTo(x,Math.max(top+6,slope(x)));c.fill()
 c.fillStyle='#fff3ea';c.beginPath()
 for(let x=mx-74;x<=mx+74;x+=3)c.lineTo(x,Math.max(top+6,slope(x)))
 for(let x=mx+74,i=0;x>=mx-74;x-=12.33,i++)c.lineTo(x,slope(x)+(i%2?30:2)*(1-Math.abs(x-mx)/92))
 c.fill()
 c.globalAlpha=.32;c.fillStyle='#8f7fb6';c.beginPath();c.moveTo(mx-8,top+8);for(let x=mx;x<=mx+330;x+=6)c.lineTo(x,slope(x));c.lineTo(mx+110,base);c.fill();c.globalAlpha=1
 ridge(base-14,62,['#8fa0b8','#dcb3b0'],13,4.2)
 ridge(base-2,44,['#5d8c9d','#b8aeb0'],17,2.3)
 // Warehouses, chimneys and masts along the waterline.
 const tone=['#4d7486','#587f8c','#67858f','#7c7f93']
 for(let x=20;x<w-20;){
  const k=sin(x/w*PI*3+.8)+.25,bw=10+r()*34,bh=k>0?7+r()*19+k*12:4+r()*6
  c.fillStyle=tone[Math.floor(r()*4)];c.fillRect(x,base+5-bh,bw,bh+8)
  if(r()<.4){c.beginPath();c.moveTo(x-3,base+5-bh);c.lineTo(x+bw/2,base-3-bh);c.lineTo(x+bw+3,base+5-bh);c.fill()}
  if(r()<.16)c.fillRect(x+bw*.4,base-bh-24,4,30)
  if(r()<.12){c.lineWidth=2.4;c.strokeStyle='#b06a66';c.beginPath();c.moveTo(x,base);c.lineTo(x+7,base-50);c.lineTo(x+15,base);c.moveTo(x-20,base-37);c.lineTo(x+38,base-50);c.stroke()}
  c.fillStyle='#ffe7a4';for(let i=0;i<bh*bw/110;i++)c.fillRect(x+3+r()*(bw-6),base+8-bh+r()*(bh-6),2,2.4)
  x+=bw+(k>0?r()*7:20+r()*60)
 }
 // Morning haze over the sea.
 const mist=c.createLinearGradient(0,base-46,0,base+14);mist.addColorStop(0,'#ffd0a800');mist.addColorStop(1,'#ffcfa8d0')
 c.fillStyle=mist;c.fillRect(0,base-46,w,h)
}
