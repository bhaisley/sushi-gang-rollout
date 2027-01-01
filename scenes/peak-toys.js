// Buildings, giant food and figures of Wasabi Peak. Each draw function works in
// local metres, stands on y=0 and looks along +z.
import * as T from '../vendor/three.module.js'
import {canvasTexture,ink,red,brass,cream} from '../sky-paint.js'
const {sin,cos,PI,abs}=Math
const wood=0x9b6238,dark=0x573528,pale=0xd9a566,snowy=0xf3f8ff,slate=0x3c4f6b,warm=0xffcf7a,vermilion=0xe8442f
const orb=new T.SphereGeometry(1,24,16),wheel=new T.CylinderGeometry(1,1,1,28),ring=new T.TorusGeometry(1,.1,6,28)
export const shapes={orb,wheel,ring}

// Painted boards: one atlas of simple words, sixteen cells.
const words=[['旅館','INN'],['温泉','HOT SPRING'],['ゆ',''],['お茶','TEA'],['わさび','WASABI'],['神社','SHRINE'],['氷','ICE'],['山頂','SUMMIT'],
 ['だるま','DARUMA'],['桜','SAKURA'],['いらっしゃいませ','WELCOME'],['茶屋','TEA HOUSE'],['福',''],['雪','SNOW'],['足湯','FOOT BATH'],['営業中','OPEN']]
const tones=[['#6b2a24','#ffe9c0'],['#17356b','#fff3d5'],['#1b3f86','#ffffff'],['#2f6e37','#fff3d5']]
const tone=[0,1,2,3,3,0,1,1,0,0,1,3,0,1,2,0]
const face='"Hiragino Mincho ProN","Hiragino Sans","Yu Gothic","Meiryo","Noto Serif CJK JP","Noto Sans CJK JP",sans-serif'
export function boards(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,map:canvasTexture(1024,1024,(c,w)=>{
  const n=w/4
  words.forEach(([jp,en],i)=>{
   c.save();c.translate(i%4*n,Math.floor(i/4)*n)
   const [bg,fg]=tones[tone[i]]
   c.fillStyle=bg;c.fillRect(0,0,n,n);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(10,10,n-20,n-20)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='900 '+(en?[0,138,104,70,70][Math.min(4,jp.length)]:190)+'px '+face
   c.fillText(jp,n/2,en?n*.42:n*.53,n*.84)
   if(en){c.font='900 34px "Arial Black",Arial,sans-serif';c.fillText(en,n/2,n*.8,n*.8)}
   c.restore()
  })
 })})
 m.name='Painted boards';return m
}
// A board facing +z. It uses the current origin of its batch.
export function card(b,i,x,y,z,w,h=w,back=false){
 const n=b.uv.length,u=i%4/4,v=1-Math.floor(i/4)/4,e=.004,l=u+e,r=u+.25-e,t=v-e,d=v-.25+e
 b.quad(0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
 b.uv.splice(n,8,l,d,r,d,r,t,l,t)
 if(back){b.quad(0xffffff,[x+w/2,y-h/2,z-.1],[x-w/2,y-h/2,z-.1],[x-w/2,y+h/2,z-.1],[x+w/2,y+h/2,z-.1]);b.uv.splice(n+8,8,l,d,r,d,r,t,l,t)}
}
// Curved hip roof with lifted corners. w and d are half sizes of the eaves.
export function roof(b,color,w,d,y,h,{top=.12,lift=1.2,snow=0,trim=0x2a3348,ridge=true}={}){
 const at=(side,u,v,o=0)=>{
  const k=1-v*(1-top),long=side%2?d:w,deep=side%2?w:d,keep=w>d?w-d:0
  const a=side%2?u*long*k:u*(keep*(1-top)*v*.9+long*k),e=side%2?deep*k+keep*(1-top)*v*.9:deep*k
  const yy=y+h*(v*.62+v*v*.38)+lift*abs(u)**3*(1-v)**2+o
  return side===0?[a,yy,e]:side===1?[e,yy,-a]:side===2?[-a,yy,-e]:[-e,yy,a]
 }
 const us=[-1,-.72,-.3,.3,.72,1],vs=[0,.3,.65,1]
 for(let s=0;s<4;s++){
  for(let i=0;i<5;i++){
   for(let j=0;j<3;j++)b.quad(color,at(s,us[i],vs[j]),at(s,us[i+1],vs[j]),at(s,us[i+1],vs[j+1]),at(s,us[i],vs[j+1]))
   b.quad(trim,at(s,us[i],0,-.5),at(s,us[i+1],0,-.5),at(s,us[i+1],0,.06),at(s,us[i],0,.06))
   b.quad(0x8d5a3a,at(s,us[i+1],0,-.5),at(s,us[i],0,-.5),at(s,us[i]*.8,.3,-1),at(s,us[i+1]*.8,.3,-1))
   if(snow)for(let j=0;j<3;j++){
    const ease=j?0:.1+.07*sin(i*2.3+s*1.7)
    const v=[Math.max(ease,vs[j]),vs[j+1]]
    b.quad(snowy,at(s,us[i]*.97,v[0],snow),at(s,us[i+1]*.97,v[0],snow),at(s,us[i+1]*.97,v[1],snow),at(s,us[i]*.97,v[1],snow))
    if(!j)b.quad(0xc9dcf4,at(s,us[i]*.97,v[0],0),at(s,us[i+1]*.97,v[0],0),at(s,us[i+1]*.97,v[0],snow),at(s,us[i]*.97,v[0],snow))
   }
  }
  for(const q of [0,1,2])b.rod(snow?snowy:trim,at(s,1,q/3,.1+snow),at(s,1,(q+1)/3,.1+snow),.26)
 }
 const len=(w>d?w-d:0)*.9+w*top
 if(ridge)b.box(snow?snowy:trim,0,y+h+.25+snow*.5,0,len*2+.6,.9,d*top*2+.6)
}
// Stone footing with leaning walls.
function footing(b,w,d,h,color=0x8f8f9f){
 const q=(s,y)=>[[-w*s,y,-d*s],[w*s,y,-d*s],[w*s,y,d*s],[-w*s,y,d*s]],low=q(1.14,-h*1.6),high=q(1,h)
 for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(color,low[j],low[i],high[i],high[j])}
 b.quad(0xb9b6bd,high[3],high[2],high[1],high[0])
 for(let i=0;i<4;i++)for(let k=0;k<5;k++)for(let r=0;r<2;r++){
  const a=(k+.5+(r%2)*.4)/5.6*2-1,long=i%2?d:w,deep=i%2?w:d,y=h*(.2+.5*r),x=a*long,z=deep*(1.01+.07*(1-y/h))
  const p=i===0?[x,y,z]:i===1?[z,y,x]:i===2?[x,y,-z]:[-z,y,x]
  b.box((k+r+i)%3?0xa5a3b0:0x7c7e92,...p,i%2?.4:long*.3,h*.42,i%2?long*.3:.4)
 }
}
// A timber inn. Storeys step back; paper windows glow.
export function inn(b,lit,sign,{w=9,d=6.5,floors=2,roofs=slate,snow=0,word=0,cloth=0x24468c}={}){
 footing(b,w+.7,d+.7,1)
 let y=1
 for(let f=0;f<floors;f++){
  const k=1-f*.14,W=w*k,D=d*k,h=5.6
  b.box(f?0xf7e7c6:pale,0,y+h/2,0,W*2,h,D*2)
  for(const s of [-1,1]){
   b.box(dark,0,y+.3,s*(D+.08),W*2+.3,.7,.3);b.box(dark,0,y+h-.35,s*(D+.08),W*2+.3,.6,.3)
   b.box(dark,s*(W+.08),y+h-.35,0,.3,.6,D*2+.3);b.box(dark,s*(W+.08),y+.3,0,.3,.7,D*2+.3)
   const n=Math.round(W/1.7)
   for(let i=0;i<=n;i++)b.box(wood,(i/n*2-1)*W,y+h/2,s*(D+.12),.42,h,.42)
   for(let i=0;i<n;i++){
    const x=((i+.5)/n*2-1)*W,ww=W*2/n-.9
    if(f===0&&s>0&&abs(x)<2.4)continue
    lit.box((i+f)%4===2?0xffe7b0:warm,x,y+h*.5,s*(D+.06),ww,h*.5,.16)
    b.box(dark,x,y+h*.5,s*(D+.18),ww,.14,.1);b.box(dark,x,y+h*.5,s*(D+.18),.14,h*.5,.1)
   }
   const m=Math.round(D/1.9)
   for(let i=0;i<m;i++){const z=((i+.5)/m*2-1)*D,ww=D*2/m-1;lit.box(warm,s*(W+.06),y+h*.5,z,.16,h*.46,ww);b.box(dark,s*(W+.18),y+h*.5,z,.1,.14,ww);b.box(dark,s*(W+.18),y+h*.5,z,.1,h*.46,.14)}
  }
  if(f){
   // Veranda with a red rail.
   b.box(wood,0,y+.1,D+.9,W*2+1.6,.3,1.9)
   b.box(vermilion,0,y+1.5,D+1.7,W*2+1.6,.22,.22);b.box(vermilion,0,y+.85,D+1.7,W*2+1.6,.14,.14)
   for(let i=0;i<=8;i++)b.box(vermilion,(i/4-1)*(W+.75),y+.85,D+1.7,.22,1.5,.22)
  }
  y+=h
  const last=f===floors-1
  roof(b,roofs,W+2.1,D+2.1,y-.5,last?4.4:1.9,{top:last?.1:.68,lift:.9,snow:last?snow:snow*.7,ridge:last})
  y+=last?0:.7
 }
 // Door curtain and name board.
 b.box(0x3a2420,0,3.2,d+.1,4.6,4.3,.3);lit.box(0xffb55a,0,2.9,d+.2,3.9,3.6,.2)
 b.box(dark,0,5.5,d+.95,5.6,.3,.3)
 for(let i=0;i<3;i++)b.box(i%2?0x2f57a5:cloth,(i-1)*1.75,4.4,d+.95,1.6,2.1,.12)
 card(sign,2,0,4.35,d+1.05,1.5)
 b.box(wood,-w+2.2,5,d+1.5,3.3,3.3,.3);card(sign,word,-w+2.2,5,d+1.7,2.9)
}
export function torii(b,w,h,{color=vermilion,r=.62,snow=0}={}){
 for(const s of [-1,1]){
  b.rod(color,[s*(w+.9),0,0],[s*w,h,0],r);b.cyl(ink,s*(w+.9),.5,0,r*1.35,1.5);b.cyl(0x9a98a6,s*(w+.95),-1,0,r*1.7,2)
 }
 b.box(color,0,h*.83,0,w*2+3.4,.75,.6);b.box(ink,0,h*.915,0,.95,1.3,.5)
 const n=8,y=u=>h+1.25*abs(u)**2.4
 for(let i=0;i<n;i++){
  const u=i/n*2-1,v=u+2/n,W=w+3
  for(const [c,o,t,z] of [[color,0,.9,.62],[ink,.85,.5,.85]].concat(snow?[[snowy,1.3,.45,.75]]:[])){
   const A=[u*W,y(u)+o],B=[v*W,y(v)+o]
   for(const s of [-1,1])b.quad(c,[...A,s*z],[...B,s*z],[B[0],B[1]+t,s*z],[A[0],A[1]+t,s*z])
   b.quad(c,[A[0],A[1]+t,z],[B[0],B[1]+t,z],[B[0],B[1]+t,-z],[A[0],A[1]+t,-z]);b.quad(c,[...A,-z],[...B,-z],[...B,z],[...A,z])
  }
 }
}
export function pagoda(b,lit){
 footing(b,11,11,5)
 let y=5
 for(let f=0;f<5;f++){
  const w=7.6-f*.95,h=5.1-f*.25
  b.box(0xfbeed2,0,y+h/2,0,w*2,h,w*2)
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){const x=(i/1.5-1)*w;b.cyl(vermilion,x,y+h/2,s*(w+.05),.42,h);b.cyl(vermilion,s*(w+.05),y+h/2,x,.42,h)}
   b.box(vermilion,0,y+h-.5,s*(w+.15),w*2+1,.7,.5);b.box(vermilion,s*(w+.15),y+h-.5,0,.5,.7,w*2+1)
   for(const x of [-.66,0,.66]){lit.box(x?0xffc96a:0xffe3a2,x*w,y+h*.46,s*(w+.08),w*.42,h*.5,.15);lit.box(x?0xffc96a:0xffe3a2,s*(w+.08),y+h*.46,x*w,.15,h*.5,w*.42)}
   b.box(vermilion,0,y+1.2,s*(w+1.3),w*2+2.6,.2,.2);b.box(vermilion,s*(w+1.3),y+1.2,0,.2,.2,w*2+2.6)
  }
  b.box(dark,0,y+.15,0,w*2+3,.35,w*2+3)
  y+=h
  roof(b,0x2f6b74,w+4.4,w+4.4,y-.7,f===4?5:2.9,{top:f===4?.06:.5,lift:2,snow:.5,ridge:f===4})
  y+=f===4?4.4:1.7
 }
 b.cyl(brass,0,y+1,0,1.2,1.4);b.rod(brass,[0,y,0],[0,y+12,0],.28)
 for(let i=0;i<6;i++)b.mesh(ring,brass,0,y+3+i*1.15,0,1.5-i*.13,1.5-i*.13,1.6,PI/2)
 b.oval(brass,0,y+11.6,0,.75,1.1,.75)
}
// The daruma: a painted front on a round, bottom-heavy body, one unit tall.
const face2d=(c,w,h)=>{
 const r=(x,y,a,b,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
 c.fillStyle='#d8231f';c.fillRect(0,0,w,h)
 for(let i=0;i<260;i++){c.strokeStyle=i%2?'#ff5a4418':'#8a0d1420';c.lineWidth=10;c.beginPath();c.arc(w/2,h*.45,i*3.1,i,i+1.1);c.stroke()}
 // Gold folds of the robe.
 c.lineCap='round'
 for(const s of [-1,1]){
  c.save();c.translate(w/2,0);c.scale(s,1)
  for(const [o,l,color] of [[0,26,'#ffc22e'],[36,12,'#fff0c0'],[64,16,'#ffc22e']]){c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.moveTo(390+o*.55,250);c.bezierCurveTo(480+o*.4,560,330+o,760,70,870+o);c.stroke()}
  c.fillStyle='#ffc22e';for(let i=0;i<3;i++){c.beginPath();c.arc(384-i*64,905+i*26-i*i*8,15,0,7);c.fill()}
  c.restore()
 }
 // Face.
 c.fillStyle='#8f1216';r(w/2,392,322,262);c.fillStyle='#ffe3c4';r(w/2,392,300,240);c.fillStyle='#ffd0ac';r(w/2,530,190,80)
 for(const s of [-1,1]){
  c.save();c.translate(w/2,0);c.scale(s,1)
  c.fillStyle='#ffab94';r(196,470,58,38)
  c.fillStyle='#ffffff';r(122,372,92,88);c.lineWidth=13;c.strokeStyle='#17121c';c.stroke()
  c.fillStyle='#17121c';r(112,380,50,56);c.fillStyle='#ffffff';r(s>0?94:130,358,18,20)
  // Brushed crane eyebrows and turtle whiskers.
  c.strokeStyle='#17121c'
  for(let i=0;i<6;i++){c.lineWidth=27-i*2;c.beginPath();c.moveTo(42+i*8,262-i*3);c.quadraticCurveTo(130+i*10,158-i*13,238+i*7,272-i*27);c.stroke()}
  for(let i=0;i<5;i++){c.lineWidth=17-i*2;c.beginPath();c.moveTo(38,500+i*7);c.quadraticCurveTo(138+i*18,474+i*26,206+i*13,548+i*17);c.stroke()}
  c.restore()
 }
 c.fillStyle='#f0a07f';r(w/2,448,32,24)
 c.strokeStyle='#a31d20';c.lineWidth=15;c.beginPath();c.arc(w/2,500,58,.35,2.8);c.stroke()
 // Good fortune on the belly.
 c.fillStyle='#ffc22e';c.font='900 250px '+face;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=20;c.strokeStyle='#7c0f14';c.strokeText('福',w/2,790);c.fillText('福',w/2,790)
}
// Every daruma of a stage shares one shape and one painted face.
export function darumaMesh(stage,height){
 const made=stage.daruma||=darumaParts(),o=new T.Mesh(made.g,made.m)
 o.scale.setScalar(height);o.castShadow=o.receiveShadow=true;o.name='Giant daruma'
 return o
}
function darumaParts(){
 const g=new T.SphereGeometry(1,56,40),p=g.attributes.position,uv=g.attributes.uv
 const keep=[]
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const wide=1+.07*Math.max(0,-y)-.1*Math.max(0,y)**2
  const dent=z>0?.09*Math.exp(-(((x/.5)**2+((y-.27)/.4)**2)**2)):0
  uv.setXY(i,.5+x*.5*.96,.5+y*.5*.96)
  p.setXYZ(i,x*.46*wide,y<-.86?0:.5+y*.58,(z*wide-dent)*.46)
 }
 g.computeVertexNormals()
 // Triangles behind the middle take one plain red texel.
 const a=g.index.array,n=g.toNonIndexed(),q=n.attributes.position,t=n.attributes.uv,norm=n.attributes.normal
 for(let i=0;i<q.count;i+=3)if(q.getZ(i)+q.getZ(i+1)+q.getZ(i+2)<-.02)for(let k=0;k<3;k++)t.setXY(i+k,.02,.98)
 g.dispose();n.computeBoundingSphere()
 return {g:n,m:new T.MeshStandardMaterial({map:canvasTexture(1024,1024,face2d),roughness:.34,metalness:.05})}
}
// A monkey enjoying its bath, about 30 tall with the tub.
export function monkey(b,steam){
 const fur=0xc08a5c,fur2=0xe0b585,skin=0xff9d8a,tub=0xd79a58
 b.mesh(wheel,0xb97c42,0,5,0,15,10,15);b.mesh(wheel,0x8fe3e6,0,10.1,0,13.9,.6,13.9);b.mesh(wheel,0xe9fbf8,0,10.3,0,9.4,.5,9.4);b.mesh(wheel,0x7fdbe0,0,10.45,0,8.5,.5,8.5)
 for(let i=0;i<30;i++){const a=i*PI/15;b.box(i%2?tub:0xe8b06c,sin(a)*14.9,5.9,cos(a)*14.9,2.9,11.8+(i%3)*.25,.9,0,a)}
 for(const y of [2.6,9])b.mesh(ring,0xe0b04b,0,y,0,15.5,15.5,4.2,PI/2)
 b.mesh(orb,fur,0,12,-.8,8.6,8,7.6)
 b.mesh(orb,fur,0,22,0,7.5,6.9,6.9)
 b.mesh(orb,fur2,0,24.4,.2,6.7,5.3,6.6)
 // Pale ruff around the face and down the chest.
 b.mesh(orb,0xf3dcb8,0,15.4,3.2,5.4,4.6,4.2)
 for(let i=0;i<13;i++){const a=-.9+i/12*(PI+1.8);b.mesh(orb,i%2?0xf3dcb8:fur2,cos(a)*6,21.9+sin(a)*5,3.9,1.5,1.5,1.1)}
 for(const s of [-1,1]){
  b.mesh(orb,fur,s*6.8,14.8,1.8,2.7,2.6,2.5);b.mesh(orb,fur2,s*9,13.4,9.6,2.25,2.1,2.2)
  b.mesh(orb,fur,s*7.4,22,-.3,1.9,2.3,1.2);b.mesh(orb,skin,s*7.5,22,.4,1.25,1.6,.9)
  b.mesh(orb,skin,s*2.5,23.2,5.2,3.1,3,2)
  // Closed, smiling eyes.
  for(let i=0;i<7;i++){const a=i/6*PI;b.dot(0x3a1d1c,s*2.6+cos(a)*1.25,23.1+sin(a)*.85,7.15-.12*abs(i-3)*.3,.3)}
  b.mesh(orb,0xff7f78,s*4.3,21,5,1.15,.8,.9)
  // Arms over the rim.
  b.rod(fur,[s*7,14.6,2],[s*9,13.4,9.6],2.2);b.rod(fur,[s*9,13.4,9.6],[s*6.6,12.2,14],1.9);b.mesh(orb,skin,s*6.2,12.3,14.8,1.8,1.15,1.5)
  for(let i=-1;i<2;i++)b.mesh(orb,skin,s*6.2+i*1.05,11.5,16,.55,1.1,.55)
 }
 b.mesh(orb,skin,0,20,5.6,3.6,2.5,2.6);b.dot(0x8c3e3d,-.55,20.9,8.1,.34);b.dot(0x8c3e3d,.55,20.9,8.1,.34)
 for(let i=0;i<7;i++){const a=PI+i/6*PI;b.dot(0x8c2f34,cos(a)*1.5,19.7+sin(a)*.75,7.95,.24)}
 // Folded towel.
 b.box(0xffffff,0,29.5,0,8.6,1.3,5.4,0,.1);b.box(0xf3f6ff,.1,30.7,0,8.2,1.2,5,0,.1);b.box(0x3f83d6,2.5,30.15,0,.7,2.65,5.6,0,.1);b.box(0x3f83d6,-2.5,30.15,0,.7,2.65,5.6,0,.1)
 // A floating bath duck.
 b.mesh(orb,0xffc928,-9.5,11.4,5.5,1.9,1.4,2.3);b.mesh(orb,0xffc928,-9.3,13.2,6.8,1.2,1.2,1.2);b.box(0xff7a2a,-9.2,13,8.1,.9,.4,.8)
}
export function onigiri(b,h=14){
 // Rounded triangle from overlapping rice.
 const shape=new T.Shape(),R=.3,pts=[[0,.62],[-.56,-.34],[.56,-.34]]
 pts.forEach(([x,y],i)=>{const a=[PI/2,PI*7/6,PI*11/6][i];shape.absarc(x*.72,y*.72,R,a-PI/3,a+PI/3)})
 const g=new T.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:3,curveSegments:6})
 g.translate(0,.65,-.15);g.setIndex([...Array(g.attributes.position.count).keys()])
 const k=h/1.5
 b.mesh(g,0xfffdf4,0,0,0,k,k,k)
 // Seaweed below, a cheerful face on the rice above it.
 b.box(0x1f4a3a,0,h*.14,0,h*.5,h*.34,h*.405);b.box(0x2f6b4c,0,h*.14,0,h*.36,h*.3,h*.42)
 for(const q of [-1,1])for(const s of [-1,1]){
  b.dot(0x1b1b28,s*h*.105,h*.47,q*h*.185,h*.032,h*.04,h*.02);b.dot(0xffffff,s*h*.105+h*.01,h*.485,q*h*.203,h*.011)
  b.dot(0xff8fa0,s*h*.185,h*.405,q*h*.18,h*.033,h*.02,h*.02)
  b.rod(0x1b1b28,[s*h*.036,h*.405,q*h*.195],[0,h*.39,q*h*.197],h*.009)
 }
 b.mesh(orb,0xe9384e,0,h*.72,0,h*.085,h*.085,h*.235)
 g.dispose()
}
export function dango(b,h=20){
 b.rod(0xd9a860,[0,0,0],[h*.12,h,0],h*.022)
 ;[0x9bd35c,0xfff6e6,0xff9fc0].forEach((c,i)=>{const y=h*(.3+i*.235);b.mesh(orb,c,h*.12*y/h,y,0,h*.145,h*.13,h*.145)})
 const y=h*.77,x=h*.092
 for(const s of [-1,1])b.dot(0x3a2030,x+s*h*.045,y+h*.01,h*.14,h*.015,h*.021)
 b.dot(0xff6f8f,x,y-h*.028,h*.143,h*.018,h*.01)
}
export function teapot(b){
 const clay=0xb9513a,lip=0x8f3a2d
 b.mesh(orb,clay,0,5.2,0,7,5.4,7);b.cyl(lip,0,.5,0,4.6,1.1);b.cyl(lip,0,10.2,0,3.5,.7);b.mesh(orb,clay,0,10.5,0,3.3,1.3,3.3);b.mesh(orb,brass,0,12.2,0,1,1,1)
 b.rod(clay,[6,5,0],[10.6,10.2,0],1.1);b.cyl(lip,10.7,10.3,0,1.35,.6,0,0,-.7)
 b.rod(lip,[0,6.4,6.4],[0,7.8,13],.95);b.mesh(orb,brass,0,7.9,13.2,1.1,1.1,1.1)
 b.mesh(ring,0xffd89a,0,7.2,0,6.6,6.6,2.6,PI/2)
 // Two cups of green tea.
 for(const [x,z] of [[9.5,9],[14.6,5.5]]){b.mesh(wheel,0x3f8f9b,x,2,z,2.5,4,2.5);b.mesh(wheel,cream,x,3.9,z,2.62,.4,2.62);b.mesh(wheel,0x9ccc3c,x,4.05,z,2.2,.3,2.2)}
}
// A whole wasabi root, standing like a totem.
const frond=new T.SphereGeometry(1,10,6,0,PI*2,0,PI/2)
export function root(b,h=17){
 for(let i=0;i<9;i++){const t=i/8,r=h*.13*(.62+.5*sin(.4+t*2.3));b.mesh(orb,i%2?0x8fc552:0x7ab443,sin(i*2)*.3,h*(.04+t*.62),cos(i*3)*.3,r,h*.062,r)}
 for(let i=0;i<16;i++){const t=(i+.5)/16,a=i*2.4,r=h*.13*(.62+.5*sin(.4+t*2.3))*.95;b.dot(0x5f9a3a,cos(a)*r,h*.62*t+.4,sin(a)*r,h*.022)}
 for(let i=0;i<8;i++){
  const a=i*2.4,l=h*(.17+.012*i),y=h*(.98-.03*i),x=cos(a)*l,z=sin(a)*l
  b.rod(0xc8e694,[0,h*.64,0],[x,y,z],h*.014)
  b.mesh(frond,i%2?0x4fae47:0x66c552,x,y,z,h*.135,h*.05,h*.135,.42*sin(a),0,-.42*cos(a))
 }
 for(const s of [-1,1])b.mesh(orb,0x18242c,s*h*.045,h*.45,h*.155,h*.016,h*.026,h*.016)
 b.mesh(orb,0xff8f8a,0,h*.405,h*.157,h*.025,h*.012,h*.01)
}
export function shiitake(b,h=11,c=0x8a5233){
 b.cyl(0xf6e6c8,0,h*.33,0,h*.13,h*.7);b.cyl(0xe6cfa6,0,h*.62,0,h*.43,h*.07)
 b.mesh(frond,c,0,h*.62,0,h*.52,h*.36,h*.52)
 for(const a of [0,PI/3,PI*2/3]){const q=new T.Quaternion().setFromEuler(new T.Euler(0,a,0));b.mesh(orb,0xffefcf,0,h*.965,0,h*.2,h*.022,h*.035,0,0,0,q)}
 for(const s of [-1,1])b.dot(0x2b1a1c,s*h*.05,h*.36,h*.125,h*.016,h*.024)
}
export function snowman(b,h=14){
 b.mesh(orb,snowy,0,h*.3,0,h*.34,h*.32,h*.34);b.mesh(orb,snowy,0,h*.7,0,h*.25,h*.235,h*.25)
 b.mesh(wheel,vermilion,0,h*.53,0,h*.225,h*.07,h*.225);b.box(vermilion,h*.1,h*.42,h*.3,h*.08,h*.22,h*.04,-.2)
 for(const s of [-1,1]){b.dot(0x1b2233,s*h*.09,h*.75,h*.225,h*.025);b.rod(0x6b4331,[s*h*.28,h*.4,0],[s*h*.5,h*.58,h*.08],h*.014)}
 b.rod(0xff8a2a,[0,h*.69,h*.22],[0,h*.68,h*.4],h*.035,true)
 b.mesh(wheel,0xc98f4b,0,h*.95,0,h*.17,h*.16,h*.17);b.mesh(ring,0xe0b04b,0,h*.9,0,h*.175,h*.175,h*.3,PI/2)
}
export function koinobori(b,h=22){
 b.cyl(pale,0,h/2,0,.32,h);b.mesh(orb,brass,0,h+.5,0,.9,.9,.9)
 ;[[0x2b3c66,0x6f8fd0,1],[0xe8453c,0xffb3a0,.86],[0x2f9fd0,0xb5ecff,.72]].forEach(([c,belly,k],i)=>{
  const y=h-2.2-i*3.7,L=10*k,n=6
  for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n,r=v=>(1.35-.75*v)*k,at=(v,a)=>[.5+v*L,y+sin(v*5+i)*.5+cos(a)*r(v),sin(a)*r(v)*.75+sin(v*6+i)*.5]
   for(let q=0;q<8;q++){const a=q*PI/4,e=a+PI/4;b.quad(j===0?0xffffff:abs(q-3.5)<1?belly:j%2?c:belly===0xffb3a0?0xff6a55:c,at(t,a),at(u,a),at(u,e),at(t,e))}
  }
  for(const s of [-1,1]){b.dot(0xffffff,1.3*k+.5,y+.55*k+sin(i)*.5,s*1.02*k,.48*k);b.dot(ink,1.3*k+.4,y+.55*k+sin(i)*.5,s*1.2*k,.3*k)}
  for(const s of [-1,1]){const q=y+sin(5+i)*.5,z=sin(6+i)*.5;b.quad(c,[.1+L,q-.4*s,z],[L+2.2*k,q+s*.1,z],[L+3.4*k,q+s*2*k,z*.5],[.3+L,q+s*.6,z])}
 })
}
// Stone lantern by the path.
export function toro(b,lit,snow=0){
 b.cyl(0x9fa3b2,0,.3,0,1,.6);b.cyl(0xb4b7c4,0,1.7,0,.42,2.6);b.box(0x9fa3b2,0,3.1,0,1.7,.4,1.7);lit.box(0xffc766,0,3.85,0,1.05,1.1,1.05)
 for(const x of [-1,1])for(const z of [-1,1])b.box(0xa9adbb,x*.58,3.85,z*.58,.22,1.15,.22)
 b.cyl(0x8a8fa2,0,4.55,0,1.35,.35);b.rod(snow?snowy:0xa2a6b6,[0,4.7,0],[0,5.7,0],1.1,true);b.dot(0xa2a6b6,0,5.8,0,.3)
}
// A round paper lantern like those at the sushi bar, hung from y+top.
export function paperLantern(b,lit,x,y,z,r,hang=0){
 const h=r*1.35,n=10,p=(a,v)=>[x+cos(a)*r*Math.sqrt(1-v*v*.57),y+h*v,z+sin(a)*r*Math.sqrt(1-v*v*.57)]
 for(let k=0;k<6;k++){const v=k/3-1,u=(k+1)/3-1;for(let j=0;j<n;j++){const a=j*PI*2/n,f=(j+1)*PI*2/n;lit.quad(j%4===1?0xffab5c:0xff5d33,p(a,v),p(f,v),p(f,u),p(a,u))}}
 for(const q of [-1,1])b.cyl(0x311f2f,x,y+q*h,z,r*.72,r*.28)
 b.cyl(red,x,y-h-r*.4,z,r*.16,r*.6)
 if(hang)b.rod(dark,[x,y+h,z],[x,y+h+hang,z],.06)
}
// A snow hut with a warm room inside, door towards +z.
const dome=new T.SphereGeometry(1,20,10,0,PI*2,0,PI/2),disc=new T.CircleGeometry(1,20),lump=new T.SphereGeometry(1,8,6)
export function kamakura(b,lit,r=5){
 b.mesh(dome,snowy,0,-.3,0,r,r*.92,r)
 for(let i=0;i<13;i++){const a=i/12*PI;b.mesh(lump,i%2?0xdbe8fb:0xffffff,cos(a)*r*.46,sin(a)*r*.56+.3,r*.9,r*.13,r*.13,r*.2)}
 lit.mesh(disc,0xffb04e,0,.2,r*.97,r*.4,r*.54,1);lit.mesh(disc,0xffe09a,0,.2,r*.985,r*.27,r*.36,1)
 b.box(0xb97c42,0,.5,r*.99,r*.3,r*.16,r*.1);b.mesh(orb,0xff8a2a,0,r*.2,r,r*.09,r*.075,r*.05);b.box(0x5fae48,0,r*.29,r,r*.03,r*.05,r*.03)
}
// A mountain of shaved ice with strawberry syrup in a blue glass bowl.
export function shavedIce(b,h=18){
 b.cyl(0x3f8fd8,0,h*.03,0,h*.24,h*.06);b.cyl(0x3f8fd8,0,h*.09,0,h*.09,h*.1)
 const g=new T.LatheGeometry([[.1,.12],[.3,.2],[.43,.34],[.47,.42],[.43,.42],[.3,.3]].map(([x,y])=>new T.Vector2(x,y)),24)
 b.mesh(g,0x7cc8f4,0,0,0,h,h,h);g.dispose();b.mesh(ring,0xe9f8ff,0,h*.42,0,h*.45,h*.45,h*.3,PI/2)
 b.mesh(orb,0xffffff,0,h*.44,0,h*.43,h*.2,h*.43);b.mesh(orb,0xffffff,0,h*.58,0,h*.33,h*.24,h*.33)
 b.mesh(orb,0xff4f7a,0,h*.72,0,h*.25,h*.2,h*.25)
 for(let i=0;i<9;i++){const a=i*PI/4.5,l=.12+.07*(i%3);b.mesh(orb,0xff4f7a,cos(a)*h*.26,h*(.66-l*.45),sin(a)*h*.26,h*.075,h*l,h*.075)}
 b.dot(0xd8203c,0,h*.95,0,h*.075);b.rod(0x4f9a45,[0,h*.99,0],[h*.05,h*1.1,0],h*.012)
 for(const s of [-1,1]){b.dot(0x243044,s*h*.1,h*.27,h*.385,h*.028,h*.038);b.dot(0xff9eb0,s*h*.19,h*.235,h*.34,h*.035,h*.02)}
 b.rod(0xffd65c,[h*.2,h*.5,-h*.1],[h*.46,h*1.02,-h*.24],h*.022);b.dot(0xffd65c,h*.47,h*1.04,-h*.245,h*.06,h*.08,h*.03)
}
// A maki roll cabin for the ropeway. It hangs from y=0 and travels along x.
export function cabin(b,lit){
 b.box(0x2a3348,0,-.1,0,2.4,.8,.6);b.rod(0x2a3348,[0,-.4,0],[0,-3.2,0],.22)
 b.mesh(wheel,0x1d4435,0,-5.6,0,2.7,5.6,2.7,0,0,PI/2)
 for(const s of [-1,1]){
  b.mesh(wheel,0xfffdf4,s*2.75,-5.6,0,2.35,.3,2.35,0,0,PI/2);b.mesh(wheel,0xff7a4a,s*2.92,-5.5,.1,1.05,.2,1.05,0,0,PI/2);b.box(0x9bd35c,s*2.95,-6.5,0,.25,.6,1.8)
  b.box(red,0,-5.1,s*2.62,4.3,2.5,.5);lit.box(0xffe3a2,0,-5.1,s*2.86,3.5,1.7,.14);b.box(red,0,-5.1,s*2.92,.3,1.8,.14)
 }
}
// One step of a limestone bath: a scalloped white wall, full to the brim.
export function basin(b,lit,x,z,r,y0,y1){
 const n=26,rim=(i,k)=>{const a=i/n*PI*2,e=r*k*(1+.05*sin(a*5+r)+.03*sin(a*9));return [x+cos(a)*e,z+sin(a)*e]}
 for(let i=0;i<n;i++){
  const p=(k,y,j)=>{const [u,v]=rim(i+j,k);return [u,y,v]},tone=i%3?0xf4efe2:0xdfe9e6
  b.quad(tone,p(1.1,y0,1),p(1.1,y0,0),p(1,y1,0),p(1,y1,1));b.quad(0xffffff,p(1,y1,1),p(1,y1,0),p(.88,y1,0),p(.88,y1,1))
  lit.quad(0x8ff0e4,p(.88,y1-.12,1),p(.88,y1-.12,0),p(.66,y1-.12,0),p(.66,y1-.12,1));lit.quad(0x35cbd2,p(.66,y1-.12,1),p(.66,y1-.12,0),[x,y1-.12,z],[x,y1-.12,z])
  // Water spills over the lip in bright threads.
  if(i%3===0)lit.quad(0xc9fbf4,p(1.115,y0+.2,.8),p(1.115,y0+.2,.1),p(1.012,y1+.05,.1),p(1.012,y1+.05,.8))
 }
}
export {vermilion,wood,dark,snowy,pale,warm,slate}
