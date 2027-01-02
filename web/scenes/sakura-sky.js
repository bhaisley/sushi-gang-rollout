// The painted horizon: spring haze, a wide snow cone, rows of round hills with
// pink groves, and golden-edged bands of mist as on an old folding screen.
const TAU=Math.PI*2
export function paintSky(c,w,h,r){
 const base=h*.9
 const line=(amp,y,waves)=>{const a=Array.from({length:6},(_,i)=>[(.4+r()*.6)/(1+i*.8),Math.round(1+i*waves+r()*2),r()*TAU]);return x=>{let v=0;for(const [k,f,p] of a)v+=k*(.5+.5*Math.sin(Math.cos(x/w*Math.PI)*f*1.4+p));return y-amp*v/1.7}}
 const fill=(at,top,low,y1,y2=base)=>{const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,top);g.addColorStop(1,low);c.fillStyle=g;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4)c.lineTo(x,at(x));c.lineTo(w,h);c.fill()}
 // Thin high clouds, brushed sideways.
 for(let i=0;i<26;i++){const x=r()*w,y=20+r()*190,l=60+r()*190;c.fillStyle='rgba(255,255,255,'+(.16+r()*.3)+')';for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+(r()-.5)*l,y+(r()-.5)*12,l*(.3+r()*.4),2+r()*6,0,0,TAU);c.fill()}}
 fill(line(120,base-36,1.1),'#a9cbe8','#dbeaf3',base-170)
 // The great cone with its white shawl.
 const X=760,top=base-300,cone=x=>{const d=Math.abs(x-X);return d<40?top+d*.08+Math.sin(x*.35)*3:top+4+Math.pow((d-40)/620,.74)*300}
 let g=c.createLinearGradient(0,top,0,base);g.addColorStop(0,'#7fa5d6');g.addColorStop(.6,'#a9c6e6');g.addColorStop(1,'#e3edf5')
 c.fillStyle=g;c.beginPath();c.moveTo(X-660,h);for(let x=X-660;x<=X+660;x+=4)c.lineTo(x,cone(x));c.lineTo(X+660,h);c.fill()
 c.fillStyle='#ffffff';c.beginPath();c.moveTo(X-196,cone(X-196));for(let x=X-196;x<=X+196;x+=4)c.lineTo(x,cone(x)-1)
 for(let i=0,n=19;i<=n;i++){const x=X+196-392*i/n,d=1-Math.abs(x-X)/196;c.lineTo(x,cone(x)+(i%2?82:20)*d**.8+(i%3)*10*d)}c.fill()
 c.fillStyle='#c8daf0a8';c.beginPath();c.moveTo(X+14,top+3);for(let x=X+20;x<=X+196;x+=8)c.lineTo(x,cone(x));c.lineTo(X+112,cone(X+112)+30);c.lineTo(X+70,cone(X+70)+26);c.lineTo(X+46,top+92);c.fill()
 // Rows of hills, each greener than the last.
 const trees=(at,n,colors,s0,s1)=>{for(let i=0;i<n;i++){const x=i/n*w+r()*9,y=at(x)+r()*16-2,s=s0+r()*(s1-s0);c.fillStyle=colors[Math.floor(r()*colors.length)];c.beginPath();c.arc(x,y,s,0,TAU);c.arc(x+s*.9,y+s*.3,s*.7,0,TAU);c.fill()}}
 const mist=(y,n,a)=>{for(let i=0;i<n;i++){const x=r()*w,l=90+r()*220,q=7+r()*9,yy=y+(r()-.5)*26;for(const [d,color] of [[1.8,'rgba(255,221,160,'+a+')'],[0,'rgba(255,250,246,'+a+')']]){c.fillStyle=color;c.beginPath();c.roundRect(x-l-d,yy-q-d,l*2+d*2,q*2+d*2,q+d);c.roundRect(x-l*.5+40-d,yy-q*2.6-d,l+d*2,q*2+d*2,q+d);c.fill()}}}
 const a=line(92,base-14,1.7);fill(a,'#8fc0b8','#cfe3d6',base-100);trees(a,90,['#86b9ad','#f5c3d2','#9cc8b6'],5,11);mist(base-52,7,.55)
 const b=line(74,base+6,2.2);fill(b,'#76b582','#b9dba6',base-66);trees(b,170,['#64a877','#f7b1c8','#fbcbda','#7fbf84'],5,12)
 // A far pagoda and a red gate on the ridge.
 for(const [x,s] of [[1420,1],[300,.7]]){const y=b(x)+4;for(let i=0;i<5;i++){const q=(17-i*2.4)*s,v=y-i*12*s;c.fillStyle='#c65a48';c.fillRect(x-q*.5,v-12*s,q,12*s);c.fillStyle='#3f6f70';c.beginPath();c.moveTo(x-q*1.15,v-9*s);c.lineTo(x-q*.45,v-16*s);c.lineTo(x+q*.45,v-16*s);c.lineTo(x+q*1.15,v-9*s);c.fill()}c.fillRect(x-1,y-82*s,2,24*s)}
 mist(base-14,8,.6)
 const d=line(44,base+22,2.8);fill(d,'#68b25f','#9ed184',base-24);trees(d,230,['#4f9f58','#f79fbe','#fbc0d3','#ffdbe6','#67b364'],4,11)
 g=c.createLinearGradient(0,base-10,0,h);g.addColorStop(0,'#e6f0f400');g.addColorStop(1,'#dcebe4f0');c.fillStyle=g;c.fillRect(0,base-10,w,h)
}
