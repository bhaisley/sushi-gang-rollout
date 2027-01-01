// The landmark: a dragon curled around a giant bowl of ramen. Chopsticks lift
// noodles out of it, and the road of the Noodle Twist rolls inside them.
import * as T from '../vendor/three.module.js'
import {canvasTexture,solidMaterial} from '../sky-paint.js'
import {markers as M,mix,smooth,clamp} from '../sky-track.js'
import {random,frame,prop} from './kit.js'
import {Toy,Neon,hose,bezier,smoothLine,japanese,TAU,night,amber,pinky,aqua,leaf,gold} from './market-kit.js'
import {BOWL} from './market-city.js'
const {sin,cos,PI}=Math,[CX,CZ]=BOWL,BASE=22
const noodle=0xffd452,noodle2=0xffe27a,jade=0x21b38a,deep=0x0f6f72,belly=0xffe3a0,mane=0xff5a7a
const outline=[[30,0],[32,7],[44,13],[56,25],[63,41],[66,58],[67.5,60]]
function wide(y){
 for(let i=1;i<outline.length;i++)if(y<=outline[i][1]){const [a,b]=outline[i-1],[c,d]=outline[i];return mix(a,c,(y-b)/(d-b))}
 return 67.5
}
const round=(a,q,y)=>[CX+cos(a)*q,BASE+y,CZ+sin(a)*q]

function glaze(){
 const art=(c,w,h,light)=>{
  c.fillStyle=light?'#2a0508':'#c4242f';c.fillRect(0,0,w,h)
  if(!light)for(let i=0;i<900;i++){c.fillStyle=i%2?'#ffffff10':'#40001014';c.fillRect(i*7.3%w,(i*i*.37)%h,18,3)}
  const line=light?'#ffb648':'#ffd98a'
  c.fillStyle=line;for(const [y,q] of [[14,10],[118,8],[430,8]])c.fillRect(0,y,w,q)
  // Square spirals, as on every ramen bowl.
  c.strokeStyle=line;c.lineWidth=9
  for(let x=0;x<w;x+=128){c.beginPath();c.moveTo(x+8,108);c.lineTo(x+8,38);c.lineTo(x+108,38);c.lineTo(x+108,94);c.lineTo(x+38,94);c.lineTo(x+38,62);c.lineTo(x+82,62);c.lineTo(x+82,76);c.stroke()}
  for(let i=0;i<4;i++){
   const x=256+i*512
   c.fillStyle=line;c.beginPath();c.arc(x,270,104,0,TAU);c.fill();c.fillStyle=light?'#5a0c10':'#8f1526';c.beginPath();c.arc(x,270,90,0,TAU);c.fill()
   c.fillStyle=line;c.textAlign='center';c.textBaseline='middle';c.font='900 126px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif'
   c.strokeStyle=line;c.lineWidth=6;const word=japanese()?'麺':'♨';c.fillText(word,x,276);c.strokeText(word,x,276)
   for(const d of [-1,1]){c.lineWidth=10;c.beginPath();for(let k=0;k<3;k++)c.arc(x+d*(168+k*34),300-k*18,26-k*4,d>0?PI:0,d>0?PI*2.2:-PI*1.2,d<0);c.stroke()}
  }
 }
 const map=canvasTexture(2048,512,(c,w,h)=>art(c,w,h,false)),light=canvasTexture(2048,512,(c,w,h)=>art(c,w,h,true))
 const m=new T.MeshStandardMaterial({map,emissiveMap:light,emissive:0xffffff,emissiveIntensity:.8,roughness:.3,metalness:.08,side:T.DoubleSide})
 m.userData.maps=[light];return m
}
// Three lit steps lift the bowl above the roofs.
function steps(stage,city){
 const b=new Toy(stage.root,stage.toy).origin(CX,BASE,CZ),n=new Neon(stage.root,city.light).origin(CX,BASE,CZ)
 for(const [q,y,h,c] of [[90,-18,8,0x3f2f72],[85,-10.5,7,0x4f3a86],[79,-3.5,7,0x5b3f8c]]){b.cyl(c,0,y,0,q,h);b.cyl(0x9a7fe0,0,y+h/2,0,q+1,.9);n.cyl(y<-12?pinky:y<-6?aqua:0xffb648,0,y+h/2-1,0,q+.5,.7)}
 b.finish('Bowl steps',false);n.finish('Step lights',false)
}
function soup(stage,city){
 const shell=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),56),uv=shell.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,clamp(shell.attributes.position.getY(i)/60,0,1))
 const o=new T.Mesh(shell,glaze());o.position.set(CX,BASE,CZ);o.name='Ramen bowl';o.castShadow=o.receiveShadow=true;stage.root.add(o)
 const b=new Toy(stage.root,stage.toy).origin(CX,BASE,CZ),n=new Neon(stage.root,city.light).origin(CX,BASE,CZ),r=random(66)
 b.cyl(0xc4242f,0,1.4,0,34,3)
 // Rim, broth with fat drops, folded noodles and generous toppings.
 const rim=[];for(let i=0;i<=48;i++)rim.push(round(i/48*TAU,67.2,60));hose(b,rim,1.7,0xffd98a,6)
 n.cyl(0xe8862e,0,53.4,0,64,.8)
 for(let i=0;i<34;i++){const a=r()*TAU,q=20+r()*42,k=1.4+r()*2.6;n.cyl(0xffc060,cos(a)*q,53.9,sin(a)*q,k,.2)}
 for(let i=0;i<17;i++){
  const a=r()*TAU,q=r()*34,line=[]
  for(let j=0;j<=20;j++){const t=j/20*TAU,k=9+r()*1;line.push([CX+cos(a)*q+cos(t)*k*(1.5+i%3*.4),BASE+54.2+1.6*sin(t*2+i)+i*.16,CZ+sin(a)*q+sin(t)*k])}
  hose(b,line,1.15,i%2?noodle:noodle2,5)
 }
 for(const [a,q] of [[1.1,42],[1.75,46]]){const x=cos(a)*q,z=sin(a)*q;b.oval(0xfff8e8,x,57.5,z,11,6,8.5,0,-a);b.oval(0xff9a2e,x,61.3,z,5.6,2.6,4.6,0,-a);n.oval(0xffb648,x,62.4,z,4.2,1.9,3.4,0,-a)}
 for(const [a,q] of [[3.3,40],[3.95,42],[4.6,40]]){const x=cos(a)*q,z=sin(a)*q;b.cyl(0xc26a55,x,57,z,13,3,.14,0,.1);b.cyl(0xf0a890,x,58.2,z,10.5,1.4,.14,0,.1);b.cyl(0xa84a44,x,58.8,z,5,1,.14,0,.1)}
 for(const [a,q] of [[2.6,44],[.15,38]]){const x=cos(a)*q,z=sin(a)*q;b.cyl(0xfff6ee,x,58,z,9,2.4,.2,0,-.16);for(let i=0;i<14;i++){const t=i*.62,k=1+i*.42;b.dot(pinky,x+cos(t)*k,59.5,z+sin(t)*k,1.3,.6,1.3)}}
 for(let i=0;i<3;i++)b.box(0x17353c,-38+i*9,69,-43+i*2,15,30,1.2,.22,-.7+i*.1)
 for(let i=0;i<46;i++){const a=r()*TAU,q=r()*52;b.cyl(i%2?leaf:0x9fe86a,cos(a)*q,56.2,sin(a)*q,1.9,1.3,r(),0,r())}
 b.finish('Ramen toppings',false);n.finish('Ramen broth',false)
 for(let i=0;i<7;i++){const a=i*.9;city.steam.push([CX+cos(a)*30,BASE+58,CZ+sin(a)*30,19])}
}
// Scales on the flanks, plates on the belly, drawn once around the body.
function skin(){
 const map=canvasTexture(512,128,(c,w,h)=>{
  c.fillStyle='#0d5f66';c.fillRect(0,0,w,h)
  for(let j=5;j>=-1;j--)for(let i=-1;i<17;i++){
   const x=i*32+(j&1)*16,y=j*32,mid=Math.abs(x/w*2-1),col=mid>.82?['#17868a','#0f6f78']:['#2fd39a','#1fae86']
   c.fillStyle='#07404c';c.beginPath();c.arc(x+16,y+4,21,0,TAU);c.fill();c.fillStyle=col[i+j&1];c.beginPath();c.arc(x+16,y,19,0,TAU);c.fill()
   c.fillStyle='#b6ffdc70';c.beginPath();c.arc(x+12,y+4,6,0,TAU);c.fill()
  }
  for(let j=0;j<4;j++){c.fillStyle='#b5662e';c.fillRect(172,j*32,168,32);c.fillStyle=j%2?'#ffe3a0':'#ffd27a';c.fillRect(176,j*32+3,160,25);c.fillStyle='#fff6d8';c.fillRect(176,j*32+3,160,5)}
 })
 const m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.2,roughness:.36,metalness:.1,side:T.DoubleSide});return m
}
function dragon(stage,city){
 const s=new Toy(stage.root,skin());let b=new Toy(stage.root,stage.toy),n=new Neon(stage.root,city.light)
 // Tail low at the back, one and a half turns up, then a proud neck.
 const face=1.02,path=[],turns=1.5,start=face-.55-turns*TAU
 for(let i=0;i<=26;i++){const t=i/26,y=7+49*t**1.15;path.push(round(start+turns*TAU*t,wide(y)+6.5+(1-t)*3,y))}
 path.push(round(face-.3,77,68),round(face-.1,84,82),round(face,80,97),round(face+.03,70,106),round(face+.02,74,113),round(face,82,113.5))
 const line=smoothLine(path,210),N=line.length
 const thick=t=>t<.25?1.1+5.9*smooth(t/.25):t>.9?7.1-1.5*smooth((t-.9)/.1):7.1
 const out=t=>{const p=line[Math.min(N-1,Math.round(t*(N-1)))],up=clamp((t-.84)/.1,0,1);const x=p[0]-CX,z=p[2]-CZ,q=Math.hypot(x,z);return up?[mix(x/q,-x/q,up),.8,mix(z/q,-z/q,up)]:[x/q*.75,.66,z/q*.75]}
 hose(s,line,thick,0xffffff,14,out)
 for(let i=6;i<N-8;i+=4){
  const p=line[i],t=i/(N-1),q=thick(t),u=out(t),f=line[i+1],g=[f[0]-p[0],f[1]-p[1],f[2]-p[2]],l=Math.hypot(...g),m=Math.hypot(...u)
  const at=(k,d)=>p.map((v,j)=>v+u[j]/m*k+g[j]/l*d)
  b.rod(i%8<4?gold:mane,at(q*.8,0),at(q*1.75,-q*.55),q*.38,true)
 }
 // Two arms hold the rim.
 for(const d of [-1,1]){
  const a=face-.3+d*.34,hand=round(a,67,62.5),arm=smoothLine([round(face-.3+d*.08,77,66),round(a+d*.03,82,71),hand],10)
  hose(s,arm,t=>3.3-1.1*t,0xffffff,9)
  b.origin(...hand);b.oval(jade,0,0,0,3.4,2.6,3.4)
  for(let i=-1;i<=1;i++){const c=a+i*.045;b.origin(0,0,0);b.rod(gold,round(c,67.5,63.2),round(c,58.5,58.5),1.1,true)}
 }
 // Flame on the tail.
 const tail=line[0];for(let i=0;i<7;i++){const a=i-3;b.origin(0,0,0);b.rod(i%2?gold:mane,tail,[tail[0]-10+Math.abs(a)*1.6,tail[1]+4+a*2.4,tail[2]-4+a*1.5],1.5,true)}
 // Head. Its front looks along +z and tips slightly down to the road.
 const H=round(face,86,115),yaw=PI/2-face,O=[0,0,0],neck=new T.Group()
 // The head is a toy of its own, so it can look around and breathe.
 b.finish('Dragon spikes',false);neck.position.set(...H);neck.rotation.order='YXZ';stage.root.add(neck)
 b=new Toy(neck,stage.toy).origin(0,0,0,yaw);n=new Neon(neck,city.light).origin(0,0,0,yaw)
 stage.updates.push(t=>{neck.rotation.set(.05*sin(t*.9),.16*sin(t*.37),.05*sin(t*.53));neck.position.y=H[1]+.7*sin(t*.9)})
 b.oval(jade,0,1,0,9.6,8,10.5);b.oval(jade,0,-.5,12,6.6,4.5,10.5,.1);b.oval(0x3fd6a4,0,2.4,12,5,3,9,.1);b.oval(deep,0,7.4,-3,5,2.6,7)
 b.oval(belly,0,-7.6,9,5.6,2.3,10,.3);b.oval(0xb5203c,0,-5.2,9.5,4.7,2.2,9,.2);b.oval(0xff7a8a,0,-5.3,12,2.6,1.1,7,.24)
 n.oval(0xff8a3a,0,-3.6,5,4,2,4)
 for(const q of [-1,1]){
  b.oval(0xfffaf0,q*5.7,5.4,5.6,3.5,3.7,3.2);n.oval(0xffd23a,q*6.3,5.3,7.4,2.3,2.7,1.7);b.oval(night,q*6.5,5.2,8.7,1,2.1,.7);n.dot(0xffffff,q*6,6.5,9.1,.6)
  b.rod(gold,[q*2,9.3,8.4],[q*9.4,9.8,3.4],1.25);b.oval(mane,q*3.2,3.2,20.4,2.1,1.7,1.9);b.dot(night,q*3.4,3.5,22,.8)
  const horn=[[q*4.4,7,-3],[q*7,14,-8],[q*6.6,20,-14],[q*9.4,26,-16]].map(p=>world(O,yaw,p))
  hose(b,smoothLine(horn,14),t=>1.9-1.5*t,t=>t*12%2<1?gold:0xffe6a0,7)
  b.rod(gold,[q*6.9,17,-11],[q*12.6,21,-12],1.1,true);b.oval(jade,q*11,5,-3,1.9,4.6,2.6,-.5,0,-q*.95);b.oval(mane,q*11.2,5,-2,1.1,3.3,1.6,-.5,0,-q*.95)
  for(let i=0;i<5;i++){b.rod(0xfffaf0,[q*(4.9-i*.3),-2.3,19-i*3.3],[q*(4.9-i*.3),-5.4+(i%2),19-i*3.3],.8,true);b.rod(0xfffaf0,[q*4.3,-5.8-i*.4,17-i*3.2],[q*4.3,-3.2-i*.4,17-i*3.2],.7,true)}
  for(let i=0;i<7;i++)b.rod(i%2?mane:gold,[q*7,4-i*1.9,-4],[q*(14+i%2*3),7-i*3.2,-15-i%3*2],2.1,true)
  const hair=[[q*4.5,1,20],[q*11,3,27],[q*17,-3,25],[q*21,3,19],[q*25,-1,14]].map(p=>world(O,yaw,p));hose(b,smoothLine(hair,18),t=>.9-.7*t,gold,6)
  for(let i=0;i<3;i++)b.rod(mane,[q*(1+i*1.4),-8.6,13-i*3],[q*(1.4+i*1.8),-15+i*1.6,10-i*3],1.1,true)
 }
 for(let i=0;i<5;i++)b.rod(i%2?gold:mane,[0,8.4-i*.6,1-i*3],[0,15-i*.6,-6-i*3.4],2.2,true)
 b.finish('Dragon head',false);s.finish('Ramen dragon');n.finish('Dragon eyes',false)
}
const world=(H,a,[x,y,z])=>[H[0]+x*cos(a)+z*sin(a),H[1]+y,H[2]-x*sin(a)+z*cos(a)]
const GRIP=[170,122,-332]
function sticks(stage){
 const b=new Toy(stage.root,stage.toy),d=[.3,.86,-.4],l=Math.hypot(...d)
 for(const q of [-1,1]){
  const at=t=>[GRIP[0]+d[0]/l*t+q*(3.4+t*.035)*.55,GRIP[1]+d[1]/l*t,GRIP[2]+d[2]/l*t+q*(3.4+t*.035)*.84]
  b.rod(0xffcb86,at(-13),at(26),1.9);b.rod(0xe34a3c,at(22),at(96),2.9);b.rod(0x2a1638,at(92),at(128),3.3)
  for(const t of [22,26,62,66,92,96,122])b.rod(gold,at(t),at(t+1.6),3.5)
  for(let i=0;i<5;i++)b.rod(0xffe7b8,at(-11+i*3.2),at(-10.2+i*3.2),2.05)
 }
 b.finish('Giant chopsticks',false)
}
function twister(stage,city){
 const a=M.twist-15,z=M.city-4,rows=Math.round((z-a)/2.6),R=17.6,spin=s=>1-smooth((z-s)/44)
 // Long strands. Two batches, so a view from either end culls the other.
 const parts=[0,1].map(()=>new Toy(stage.root,stage.noodle)),lift=new Toy(stage.root,stage.noodle)
 for(let i=0;i<8;i++){
  const phi=(i+.5)*TAU/8-PI,line=[],goal=phi*.3+.62
  for(let j=0;j<=rows;j++){
   const s=a+(z-a)*j/rows,p=frame(s),q=mix(phi,goal,spin(s)),k=R+8*(1-smooth((s-a)/15))+.8*sin(s*.11+i*2),c=cos(q)*k,u=sin(q)*k
   line.push([p.x+p.lx*c+p.ux*u,p.y+p.ly*c+p.uy*u,p.z+p.lz*c+p.uz*u])
  }
  const cut=Math.round(rows*.5),col=i%2?noodle:noodle2
  hose(parts[0],line.slice(0,cut+1),t=>1.45*Math.min(1,.5+t*12),col,7);hose(parts[1],line.slice(cut),1.45,col,7)
  parts[0].origin(0,0,0);parts[0].oval(col,...line[0],1.2)
  const e=line[rows],g=[GRIP[0]-2+(i%4)*1.3,GRIP[1]+2-(i>>2)*2,GRIP[2]-2.4+(i%3)*2]
  hose(lift,bezier(e,[e[0]-3,e[1]+5,e[2]-16],[g[0]+26,g[1]-22,g[2]+3],g,26),1.45,col,7)
  const f=[136+i%4*3.4,BASE+54,-344+(i>>2)*6]
  hose(lift,bezier(g,[g[0]-10,g[1]+7,g[2]-1],[f[0]+4,f[1]+34,f[2]],f,18),1.45,col,7)
 }
 const n=new Neon(stage.root,city.light),b=new Toy(stage.root,stage.toy)
 // Rings turn with the road: the gap with the star is always overhead.
 const colors=[pinky,aqua,amber,0xb06bff]
 for(let k=0,s=M.twist-1;s<M.city-26;s+=18,k++){
  const p=frame(s),ring=q=>{const c=[],m=28;for(let i=0;i<=m;i++){const t=PI/2+.16+(TAU-.32)*i/m;c.push([p.x+(p.lx*cos(t)+p.ux*sin(t))*q,p.y+(p.ly*cos(t)+p.uy*sin(t))*q,p.z+(p.lz*cos(t)+p.uz*sin(t))*q])}return c}
  hose(n,ring(15.3),.34,(t,i)=>colors[(k+(t*4|0)%2*2)%4],5);hose(b,ring(16),.62,0x35225c,5)
  n.at(p);n.box(0xfff0b0,0,15.6,0,2.4,.9,1);n.box(colors[k%4],0,16.5,0,1.2,1.4,1)
  if(k%2===0){
   // Legs stand in the canal and carry the ring on both sides.
   b.origin(p.x,0,p.z);for(const q of [-1,1]){b.cyl(0x8a3550,q*17.2,p.y/2+1,0,1.15,p.y+2);b.cyl(gold,q*17.2,p.y+2.2,0,1.5,.7);b.cyl(0x2a1638,q*17.2,1.6,0,2,4);b.cyl(gold,q*17.2,4,0,1.5,.5)}
   b.box(0x8a3550,0,p.y-17.4,0,38,1.7,1.9);b.box(0x2a1638,0,p.y-16.3,0,41,.7,2.3)
  }
  if(k%2)city.lamps.push([p.x+p.ux*16,p.y+p.uy*16,p.z+p.uz*16,3.2])
 }
 // Fish cake, egg and spring onion got carried along.
 for(let i=0;i<9;i++){
  const s=M.twist+12+i*17,p=frame(s),t=i*2.4+.4,c=cos(t)*19.4,u=sin(t)*19.4,o=[p.x+p.lx*c+p.ux*u,p.y+p.ly*c+p.uy*u,p.z+p.lz*c+p.uz*u]
  const q=Math.atan2(p.ly*c+p.uy*u,p.lx*c+p.ux*u);b.origin(...o)
  if(i%3===0){b.cyl(0xfff6ee,0,0,0,3.3,1,0,0,q-PI/2);for(let k=0;k<9;k++){const e=k*.7,m=.3+k*.27,x=cos(e)*m,z=sin(e)*m;b.dot(pinky,-cos(q)*.55-sin(q)*x,-sin(q)*.55+cos(q)*x,z,.44)}}
  else if(i%3===1){b.oval(0xfff8e8,0,0,0,2.2,2.2,3);b.oval(0xff9a2e,-cos(q)*1.3,-sin(q)*1.3,0,1.3,1.3,1.8)}
  else b.cyl(leaf,0,0,0,1.8,1.5,0,0,q-PI/2)
 }
 parts.forEach(o=>o.finish('Twisting noodles',false));lift.finish('Lifted noodles',false);b.finish('Ring frames',false);n.finish('Neon rings',false)
}
export function ramen(stage,city){
 // Noodles keep a little warmth of their own in the shade.
 const m=stage.noodle=solidMaterial();m.emissive.set(0x946a1c);m.emissiveIntensity=.6;m.roughness=.38
 city.taken.push([CX,CZ,91],[GRIP[0]+8,GRIP[2],14])
 steps(stage,city)
 if(!prop(stage,'dragon-bowl',CX,BASE,CZ,130,PI/2-1.02,{glow:.45})){soup(stage,city);dragon(stage,city)}
 city.lamps.push([CX+36,BASE+78,CZ+34,13],[CX-30,BASE+74,CZ-30,11])
 city.halo.push([CX,BASE+62,CZ,190,0xff7a3a])
 sticks(stage);twister(stage,city)
}
