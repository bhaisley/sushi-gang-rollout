// The painted horizon: a crimson dusk behind black ridges and sleeping cones.
const TAU=Math.PI*2
export function paintSky(c,w,h,r){
 const base=h*.9
 const glow=(x,y,a,b,col,mid)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.5,mid);g.addColorStop(1,col.slice(0,7)+'00');c.save();c.translate(x,y);c.scale(a,b);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 for(let i=0;i<7;i++)glow(i/6*w,base,360,250,'#ff7a3c70','#ff4a4a2c')
 glow(560,base-20,520,300,'#ffb45cb0','#ff5f3c50')
 // The sun has almost gone.
 c.fillStyle='#ffd98a';c.beginPath();c.arc(560,base-52,46,0,TAU);c.fill();c.fillStyle='#ffedb8';c.beginPath();c.arc(560,base-52,38,0,TAU);c.fill()
 // Long flat clouds, lit from below.
 for(let i=0;i<34;i++){
  const x=r()*w,y=40+r()**.7*310,l=90+r()*230,t=5+r()*13,near=y/350
  for(const [dy,k,col] of [[0,1,near>.55?'#8f2f58':'#5b2a66'],[t*.45,.86,near>.55?'#ff7f52':'#c24468']]){
   c.fillStyle=col;c.globalAlpha=.72;c.beginPath()
   for(let n=0;n<6;n++){const u=n/5*2-1;c.ellipse(x+u*l*.72*k,y+dy+(r()-.5)*t*.5,l*.34*k,t*(1-.6*u*u)*(dy?.45:1),0,0,TAU)}
   c.fill()
  }
 }
 c.globalAlpha=1
 const ridge=(amp,y,rag,col,low)=>{
  const a=Array.from({length:8},(_,i)=>[(r()*.7+.3)/(1+i*.7),Math.round(1+i*rag+r()*2),r()*TAU])
  const line=x=>{let v=0;for(const [k,f,p] of a)v+=k*Math.abs(Math.sin(Math.cos(x/w*Math.PI)*f*1.3+p));return y-amp*v/2.1}
  const g=c.createLinearGradient(0,y-amp,0,h);g.addColorStop(0,col);g.addColorStop(1,low);c.fillStyle=g
  c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4)c.lineTo(x,line(x));c.lineTo(w,h);c.fill();return line
 }
 ridge(120,base-6,2.6,'#7c2c50','#b8485a')
 // Two distant volcanoes, one with a lit crater and a smoke trail.
 for(const [x,t,s,hot] of [[1240,210,1.5,1],[1780,140,1.7,0],[180,120,1.6,0]]){
  const top=base-t,g=c.createLinearGradient(0,top,0,base);g.addColorStop(0,'#4a1c40');g.addColorStop(1,'#93395a');c.fillStyle=g
  c.beginPath();c.moveTo(x-t*s*1.3,h);c.quadraticCurveTo(x-t*.34,base-t*.34,x-t*.13,top);c.lineTo(x-t*.04,top+6);c.lineTo(x+t*.06,top+4);c.lineTo(x+t*.13,top);c.quadraticCurveTo(x+t*.34,base-t*.34,x+t*s*1.3,h);c.fill()
  if(hot){
   glow(x,top-8,70,46,'#ffae4cd0','#ff5a2c60')
   for(let i=0;i<15;i++){const k=i/14;c.fillStyle=i%2?'#5f2a56':'#7d3358';c.globalAlpha=.85-.6*k;c.beginPath();c.arc(x+k*k*240+(r()-.5)*16,top-12-k*120,9+k*36,0,TAU);c.fill()}
   c.globalAlpha=1;c.strokeStyle='#ffa03c';c.lineWidth=3;c.beginPath();c.moveTo(x-4,top+5);c.lineTo(x+8,top+46);c.lineTo(x-2,top+80);c.lineTo(x+14,top+118);c.stroke()
  }
 }
 const mid=ridge(80,base+2,3.4,'#4a1b3c','#7a2c48')
 const near=ridge(46,base+16,2.7,'#260f26','#431a30')
 // Pines and tiny lit windows on the nearest hills.
 for(let x=0;x<w;x+=6){const y=near(x),t=7+r()*14;c.fillStyle='#1f0c20';c.beginPath();c.moveTo(x-4,y+5);c.lineTo(x,y-t);c.lineTo(x+4,y+5);c.fill()}
 for(let i=0;i<90;i++){const x=r()*w,y=(i%3?near(x)+8:mid(x)+6)+r()*16;c.fillStyle=['#ffc766','#ff9a48','#ffe2a0'][i%3];c.fillRect(x,y,3,4)}
 const fog=c.createLinearGradient(0,base-10,0,h);fog.addColorStop(0,'#7a2f4a00');fog.addColorStop(1,'#5a2440e8');c.fillStyle=fog;c.fillRect(0,base-10,w,h)
}
