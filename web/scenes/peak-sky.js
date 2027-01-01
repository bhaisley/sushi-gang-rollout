// The painted horizon: a sea of clouds, layered ranges and one great cone.
const TAU=Math.PI*2
export function paintSky(c,w,h,r){
 const base=h*.9
 // Ridge line from a few octaves. Both ends run level, so the mirror is smooth.
 const ridge=(seed,amp,y,rag)=>{
  const a=Array.from({length:9},(_,i)=>[(r()*.7+.3)/(1+i*.75),Math.round(1+i*rag+r()*2),r()*TAU])
  return x=>{let v=0;for(const [k,f,p] of a)v+=k*Math.abs(Math.sin(Math.cos(x/w*Math.PI)*f*1.3+p+seed));return y-amp*v/2.2}
 }
 const fill=(line,top,bottom,y1)=>{
  const g=c.createLinearGradient(0,y1,0,base);g.addColorStop(0,top);g.addColorStop(1,bottom)
  c.fillStyle=g;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4)c.lineTo(x,line(x));c.lineTo(w,h);c.fill()
 }
 // A range of toy peaks: a sunny face, a shaded face and a torn snow cap.
 const peaks=(count,tall,foot,lit,shade,snow)=>{
  const list=Array.from({length:count},(_,i)=>[(i+.5+(r()-.5)*.7)/count*w,tall*(.45+.55*r())]).sort((a,b)=>a[1]-b[1]).reverse()
  const face=(x,t,d,color)=>{
   const g=c.createLinearGradient(0,foot-t,0,foot);g.addColorStop(0,color);g.addColorStop(1,'#dce8f8')
   c.fillStyle=g;c.beginPath();c.moveTo(x,foot-t);c.lineTo(x+d*t*.5,foot-t*.62);c.lineTo(x+d*t*.86,foot-t*.4);c.lineTo(x+d*t*1.75,h);c.lineTo(x-d*t*.1,h);c.lineTo(x+d*t*.16,foot-t*.5);c.lineTo(x+d*t*.02,foot-t*.72);c.fill()
  }
  for(const [x,t] of list){
   face(x,t,-1,lit);face(x,t,1,shade)
   for(const [d,color] of [[-1,snow],[1,'#c4d6f3']]){
    c.fillStyle=color;c.beginPath();c.moveTo(x,foot-t-1);c.lineTo(x+d*t*.5,foot-t*.62-1)
    for(const [u,v] of [[.37,.58],[.31,.68],[.22,.5],[.15,.66],[.1,.55],[.02,.72]])c.lineTo(x+d*t*u,foot-t*v)
    c.fill()
   }
  }
 }
 const cloud=(x,y,s,lit='#ffffff',low='#cdd8f0',alpha=1)=>{
  const puffs=[];for(let i=0;i<11;i++){const t=i/10*2-1;puffs.push([x+t*s*1.7,y-r()*s*.12,s*(.22+.34*(1-t*t)*(.6+.6*r()))])}
  c.save();c.globalAlpha=alpha;c.beginPath();c.rect(0,0,w,y+s*.1);c.clip()
  for(const [dy,color] of [[0,low],[-.13,lit]]){c.fillStyle=color;for(const [a,b,q] of puffs){c.beginPath();c.arc(a-(dy?q*.14:0),b+dy*s*.7,q*(dy?.88:1),0,TAU);c.fill()}}
  c.restore()
 }
 for(const [x,y,s] of [[250,150,54],[610,82,38],[900,190,44],[1330,120,62],[1690,200,42],[1880,80,34]])cloud(x,y,s,'#ffffff','#d5e2f7',.92)
 peaks(13,215,base,'#a9c4ec','#8fafe0','#f6faff')
 // The great cone.
 const X=1130,top=base-262
 const cone=x=>{const d=Math.abs(x-X);return d<46?top+d*.1+Math.sin(x*.3)*3:top+5+Math.pow((d-46)/560,.72)*255}
 const g=c.createLinearGradient(0,top,0,base);g.addColorStop(0,'#6f93d2');g.addColorStop(1,'#cfdcf6')
 c.fillStyle=g;c.beginPath();c.moveTo(X-620,h);for(let x=X-620;x<=X+620;x+=4)c.lineTo(x,cone(x));c.lineTo(X+620,h);c.fill()
 c.save();c.clip();c.fillStyle='#5f83c43c';c.beginPath();c.moveTo(X+8,top);c.lineTo(X+620,h);c.lineTo(X+60,h);c.fill()
 for(let i=0;i<14;i++){const k=i/13*2-1;c.fillStyle=i%2?'#ffffff30':'#5f83c42c';c.beginPath();c.moveTo(X+k*30,top+60);c.lineTo(X+k*520+30,h);c.lineTo(X+k*520-22,h);c.fill()}
 c.restore()
 c.fillStyle='#fbfdff';c.beginPath();c.moveTo(X-210,cone(X-210))
 for(let x=X-210;x<=X+210;x+=4)c.lineTo(x,cone(x)-1)
 for(let i=0,n=17;i<=n;i++){const x=X+210-420*i/n,d=1-Math.abs(x-X)/210;c.lineTo(x,cone(x)+(i%2?72:18)*d**.8+(i%3)*9*d)}
 c.fill()
 c.fillStyle='#b9cdef88';c.beginPath();c.moveTo(X+18,top+4);c.lineTo(X+210,cone(X+210));c.lineTo(X+120,cone(X+120)+34);c.lineTo(X+74,cone(X+74)+30);c.lineTo(X+52,top+84);c.fill()
 peaks(19,128,base+4,'#86aadd','#6b92cd','#ffffff')
 for(let i=0;i<13;i++)cloud(i/12*w,base-18-r()*16,40+r()*26,'#ffffff','#dbe5f8',.95)
 fill(ridge(7,64,base+2,3.4),'#6fa39b','#aacdb4',base-60)
 // Nearest hills carry a fringe of cedars and pink groves.
 const near=ridge(9,40,base+16,2.6)
 fill(near,'#5f9a72','#93c08a',base-30)
 for(let x=0;x<w;x+=7){const y=near(x),t=6+r()*11;c.fillStyle=r()>.5?'#4c8a66':'#5a976c';c.beginPath();c.moveTo(x-4,y+4);c.lineTo(x,y-t);c.lineTo(x+4,y+4);c.fill()}
 for(let i=0;i<150;i++){const x=Math.pow(r(),1.2)*w,y=near(x)+6+r()*20,s=3+r()*6;c.fillStyle=r()>.5?'#f6b3cc':'#fbcadb';c.beginPath();c.arc(x,y,s,0,TAU);c.fill()}
 // Haze softens the foot, where the painting meets the land.
 const fog=c.createLinearGradient(0,base-20,0,h);fog.addColorStop(0,'#dfe9f800');fog.addColorStop(1,'#d5e3f2e0');c.fillStyle=fog;c.fillRect(0,base-20,w,h)
}
