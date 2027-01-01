// Life along the road: food stalls, paper lanterns, onlookers, vending
// machines, the covered alley and the two big toys at the corners.
import {drawDish} from '../sky-food.js'
import {markers as M,cycle} from '../sky-track.js'
import {random,clearance,frame,prop,widthAt} from './kit.js'
import {Toy,Neon,stamp,hose,smoothLine,facing,at,TAU,night,wood,dark,paper,amber,pinky,aqua,leaf,coral,gold} from './market-kit.js'
const r=random(808),pick=a=>a[Math.floor(r()*a.length)],{sin,cos,PI}=Math
const cream=0xfff3d8,red=0xe5363c,indigo=0x2a3f8f

function dish(kind){const b=new Toy(null,null);drawDish(b,kind,1);return b}
const ball=(b,x,y,z,k)=>{b.oval(0xd98436,x,y,z,k);b.oval(0x7a3418,x,y+k*.34,z,k*.86,k*.72,k*.86);b.oval(0xfff0c8,x+k*.2,y+k*.98,z,k*.5,k*.16,k*.3);b.dot(leaf,x-k*.3,y+k*.97,z+k*.2,k*.14)}
// Something huge to eat on every roof, so each stall reads from far away.
const toppers={
 ramen(b){
  b.cyl(red,0,1.5,0,2.9,2.2);b.cyl(red,0,.3,0,1.6,.8);b.cyl(cream,0,2.65,0,3.05,.34);b.cyl(0xffb84d,0,2.72,0,2.6,.3)
  for(let i=0;i<6;i++)b.rod(0xffe28a,[-1.4+i*.5,2.9,-.9],[-1+i*.5,3.05,1.1],.2)
  b.oval(cream,1.2,3,.8,.8,.35,.6);b.oval(0xff9a2e,1.2,3.25,.8,.38,.2,.34);b.box(0x1b3038,-1.4,3.6,-1.2,1.5,1.8,.14,.3)
  for(const q of [0,.7])b.rod(wood,[.4+q,2.8,-1],[2.8+q,6.6,-2.6],.18)
 },
 tako(b){for(const q of [-2,0,2])ball(b,q,1.6,0,1.45);b.rod(0xf0c27a,[-4.3,1.6,0],[4.6,1.6,0],.2)},
 sushi(b){stamp(b,dish('shrimp'),0,0,0,PI/2,.52)},
 dango(b){b.rod(0xf0c27a,[-4.4,1.6,0],[4.2,1.6,0],.22);[[-2.2,0xff8fb8],[0,cream],[2.2,0x8fdc78]].forEach(([x,c])=>b.oval(c,x,1.6,0,1.35))},
 rice(b){b.oval(cream,0,1.7,0,2.3,1.9,1.2);b.oval(cream,0,3.1,0,1.3,1.5,1.05);b.box(0x1c2c3a,0,.95,0,2.2,1.9,2.5)},
 fish(b){
  b.oval(0xf3a34d,0,2,0,3,1.7,1);b.rod(0xf3a34d,[2.2,2,0],[4.6,2,0],1.5,true);for(const q of [-1,1])b.rod(0xd9822e,[3,2,0],[4.9,2+q*1.9,0],.5)
  for(let i=0;i<3;i++)b.oval(0xc8742a,-.4+i*.9,2,0,.3,1.25,1.08);b.dot(night,-2,2.5,.75,.3);b.dot(night,-2,2.5,-.75,.3)
 }
}
const menu=[['ramen','ramen',red,cream],['tako','balls',0xff7a2e,cream],['sushi','sushi',indigo,cream],['dango','tea',pinky,cream],['rice','open',0x2f9a72,cream],['fish','fish',0x7a3df0,0xffe06b]]
// A yatai: counter, striped awning, curtain, stools and a hot warm inside.
function yatai([top,card,a,b2]){
 const b=new Toy(null,null),n=new Neon(null,null),d=new Toy(null,null)
 b.box(0x4a2b45,0,.25,0,10.6,.5,6.2);b.box(wood,0,1.9,1.6,10,3,2.2);b.box(0xe0a868,0,3.5,1.9,10.6,.36,3.2);b.box(a,0,1.9,2.78,9.6,2,.14)
 for(let i=-2;i<=2;i++)d.box(cream,i*1.9,1.9,2.88,.9,1.5,.06)
 for(const x of [-4.9,4.9])for(const z of [-2.6,2.9])b.box(0x6b3a3c,x,4.1,z,.42,7.8,.42)
 n.card('shop',0,5.2,-2.5,9.6,4);b.box(0x4a2b45,0,4,-2.9,10.2,7.4,.4)
 // Awning: stripes, a scalloped hem and a ridge.
 for(let i=0;i<10;i++){
  const c=i%2?b2:a,x=-5.75+i*1.15,X=x+1.15
  b.quad(c,[x,6.9,4.9],[X,6.9,4.9],[X,9,0],[x,9,0]);b.quad(c,[x,9,0],[X,9,0],[X,7.4,-3.6],[x,7.4,-3.6])
  b.oval(c,x+.575,6.8,4.86,.575,.62,.1)
 }
 b.box(0x6b3a3c,0,9.05,0,11.8,.4,.5)
 n.box(0xffd58a,0,6.9,1,9,.2,.5)
 for(let i=0;i<4;i++){b.box(i%2?a:indigo,-3.45+i*2.3,6,3,2.1,1.5,.1);d.dot(cream,-3.45+i*2.3,6,3.1,.42,.42,.06)}
 for(const x of [-3.6,0,3.6]){d.cyl(red,x,1.9,5,.95,.4);d.cyl(0x8d93b8,x,.9,5,.18,1.8);d.cyl(0x544a80,x,.14,5,.7,.28)}
 for(const x of [-3,-.6,1.8,3.8]){d.cyl(pick([red,cream,0x3fa7c4]),x,4,1.9,.62,.55);d.cyl(0xffc058,x,4.3,1.9,.5,.06)}
 const wide=card==='open'||card==='tea',h=wide?2.4:0
 if(wide){b.box(night,0,9.6,1.2,5.3,2.9,.5);n.card(card,0,9.6,1.5,4.9,2.45)}
 else if(card==='balls'||card==='fish'){b.box(night,-5.1,5.5,3.6,.4,4.2,4.2);n.card(card,-5.35,5.5,3.6,3.8,3.8,-PI/2);n.card(card,-4.85,5.5,3.6,3.8,3.8,PI/2)}
 else{b.box(night,-5.6,6,4.4,.4,7.2,2);n.card(card,-5.85,6,4.4,1.7,6.8,-PI/2);n.card(card,-5.35,6,4.4,1.7,6.8,PI/2)}
 const t=new Toy(null,null);toppers[top](t);stamp(b,t,0,wide?10.9:9.1,-.4,0,1.15)
 for(const x of [-4.6,4.6]){n.lamp(0xff5a3a,x,5.6,5,.8,1);b.cyl(0x2c1a30,x,6.5,5,.4,.2);b.cyl(0x2c1a30,x,4.7,5,.4,.2)}
 return [b,n,d]
}
// Onlookers: little rice balls, mochi and prawns who came out to watch.
function friend(kind){
 const b=new Toy(null,null),skin=[cream,0xffc2d4,0xcdebb0,0xffb36b][kind]
 if(kind===0){b.oval(skin,0,1.5,0,1.25,1.2,.85);b.oval(skin,0,2.5,0,.75,.95,.7);b.box(0x1c2c3a,0,.85,0,1.3,1.1,1.7)}
 else if(kind===3){b.oval(skin,0,1.9,0,.9,1.7,.8);for(let i=0;i<3;i++)b.oval(coral,0,1.1+i*.75,0,.97,.18,.87);b.rod(coral,[0,3.3,0],[.9,4.4,0],.34,true);b.rod(coral,[0,3.3,0],[-.9,4.4,0],.34,true)}
 else{b.oval(skin,0,1.5,0,1.25,1.25,1.05);b.oval(kind===1?pinky:leaf,0,2.7,0,.5,.26,.5)}
 for(const q of [-1,1]){b.dot(night,q*.38,2,.82,.16,.22,.12);b.oval(0xff8a8a,q*.7,1.6,.78,.2,.13,.1);b.oval(skin,q*1.25,1.9,.1,.34,.5,.34,0,0,q*.7);b.oval(0x4a2b45,q*.5,.2,.1,.4,.25,.55)}
 b.box(0x7a2436,0,1.6,.98,.34,.2,.08)
 return b
}
const kit={}
function models(){
 kit.stalls=menu.map(yatai)
 kit.folk=[0,1,2,3].map(friend)
 const v=new Toy(null,null),n=new Neon(null,null)
 v.box(0xe9416a,0,3.1,0,3.9,6.2,2.4);v.box(night,0,.3,0,4,.6,2.5);n.card('vend',0,3.3,1.23,3.5,5.2);v.box(cream,0,6.35,0,4.1,.3,2.6)
 kit.vend=[v,n]
 const crate=new Toy(null,null);crate.box(0xd9a13c,0,.7,0,2.4,1.4,1.7);crate.box(0x3f86c4,.3,2.1,0,2.4,1.4,1.7);for(let i=0;i<4;i++)crate.cyl(0x3a7a4a,-.5+i*.5,3,0,.2,.8)
 kit.crate=crate
 const u=new Toy(null,null)
 u.rod(0x6b3a3c,[0,0,0],[0,5,0],.16);for(let i=0;i<10;i++){const a=i*TAU/10,e=a+TAU/10;u.quad(i%2?cream:red,[0,6,0],[3*cos(a),4.9,3*sin(a)],[3*cos(e),4.9,3*sin(e)],[0,6,0])}
 kit.umbrella=u
}
function add(city,model,x,y,z,yaw,k=1,toy='stall',neon='neon'){
 const [a,b,c]=Array.isArray(model)?model:[model]
 stamp(city[toy](x,z),a,x,y,z,yaw,k);if(b)stamp(city[neon](x,z),b,x,y,z,yaw,k);if(c)stamp(city.bits(x,z),c,x,y,z,yaw,k)
}
// A spot on the level street beside the road.
function street(s,lane,branch=false){
 const p=frame(s,branch),side=Math.sign(lane),w=widthAt(cycle(s),branch)+.24,e=frame(s,branch,side*w,-1.42),q=Math.hypot(p.lx,p.lz),d=Math.abs(lane)-w
 const x=e.x+p.lx/q*side*d,z=e.z+p.lz/q*side*d
 return {x,y:e.y-.1,z,yaw:facing(x,z,e),p}
}
// Stalls shoulder to shoulder. spots: [s,lane]
export function stalls(stage,city,runs){
 models()
 let k=0
 for(const [from,to,side,lane=19] of runs)for(let s=from;s<to;s+=14.5){
  const o=street(s,side*(lane+r()*1.2))
  if(clearance(o.x,o.y,o.z,o.y+12)<4.8)continue
  const what=k++%9
  if(what===4||what===8){
   // A gap in the row: machines, crates, umbrellas and a seat in the dry.
   for(let i=-1;i<=1;i++){const q=street(s+i*4.3,side*(lane+2));if(i<(what===4?1:0))add(city,kit.vend,q.x,q.y,q.z,q.yaw,1.15);else add(city,kit.crate,q.x,q.y,q.z,q.yaw+.3,1.2,'bits')}
   const q=street(s+3,side*(lane-2));add(city,kit.umbrella,q.x,q.y,q.z,0,1.1,'bits')
   city.pools.push([o.x,o.y+.16,o.z,18,20,o.yaw,0x58c8ff])
  }else{
   const i=(k*5+(k>>2))%6;add(city,kit.stalls[i],o.x,o.y,o.z,o.yaw+(r()-.5)*.1,1);city.cast(o.x,o.y,o.z,o.yaw,10,8,5)
   const c=[0xff8a3a,0xffa84a,0x7fa0ff,0xff6ab0,0x6affb0,0xb48aff][i],f=street(s,side*(lane-5.5))
   city.pools.push([f.x,f.y+.16,f.z,15,13,o.yaw,c])
   city.halo.push([o.x,o.y+7,o.z,15,0xff9a4a])
   if(k%3===0)city.steam.push([o.x+r()*2,o.y+9,o.z,3.4])
  }
  for(let i=0;i<3;i++)if(r()<.62){const f=street(s-5+i*4.6,side*(lane-6.6-r()*1.6));if(clearance(f.x,f.y,f.z,f.y+3)>1.1)add(city,kit.folk[Math.floor(r()*4)],f.x,f.y,f.z,f.yaw+(r()-.5),.9+r()*.5,'bits')}
 }
}
// A ring of stalls feeds everyone at the foot of the giant bowl.
export function plaza(city,x,z,y,q,n=13){
 for(let i=0;i<n;i++){
  const a=i/n*TAU,c=x+cos(a)*q,d=z+sin(a)*q,yaw=PI/2-a
  add(city,kit.stalls[i%6],c,y,d,yaw,1.15);city.cast(c,y,d,yaw,11,9,5.5);city.halo.push([c,y+7,d,20,0xff9a4a]);city.pools.push([c+cos(a)*6,y+.5,d+sin(a)*6,20,13,yaw,i%2?0xff8a3a:0xff5aa8])
 }
}
function lampBody(b,n,x,y,z,k,c){
 n.lamp(c,x,y,z,k*1.04)
 b.cyl(0x2c1a30,x,y+k*1.16,z,k*.5,k*.26);b.cyl(0x2c1a30,x,y-k*1.16,z,k*.5,k*.26)
}
// Strings of lanterns over the road. The big one in the middle really shines.
export function strings(stage,city,list){
 const hero=new Neon(stage.root,city.light)
 for(const [s,tone=0,branch=false,high=15] of list){
  const p=frame(s,branch),half=widthAt(cycle(s),branch)+3.4,b=city.toy(p.x,p.z),n=city.neon(p.x,p.z)
  b.at(p);n.at(p)
  const top=high+4.4,y=u=>top-2.6*(1-u*u)
  for(const q of [-1,1]){
   b.cyl(0x8a3550,q*half,top/2-1,0,.5,top+2);b.cyl(gold,q*half,top+.2,0,.72,.4);b.cyl(night,q*half,.2,0,.85,2.6)
   for(let i=0;i<3;i++)b.cyl(gold,q*half,3+i*.7,0,.56,.16)
   n.dot(0xffe2a0,q*half,top+1.1,0,.7)
  }
  for(let i=0;i<10;i++){const u=i/5-1,v=u+.2;b.rod(0x2c1a30,[u*half,y(u),0],[v*half,y(v),0],.13)}
  const colors=[[0xff4f3a,0xffa030],[0xff4f9a,0x9a6bff],[0x35d0f0,0xff5aa0],[0xffb02e,0xff5a3a]][tone%4]
  for(let i=0;i<7;i++){
   if(i===3)continue
   const u=(i-3)/3.45;lampBody(b,n,u*half,y(u)-1.9,0,1.12,colors[i%2])
  }
  const big=3,c=frame(s,branch,0,high-1)
  b.rod(0x2c1a30,[0,high+3,0],[0,top-2.6,0],.16);b.cyl(0x2c1a30,0,high+2.6,0,1.9,.6);b.cyl(0x2c1a30,0,high-4.5,0,1.9,.6);b.cyl(gold,0,high-5,0,.3,.8)
  // The body keeps to the renderer's paper lantern shape.
  hero.origin(c.x,c.y,c.z,p.a)
  for(let k=0;k<8;k++)for(let j=0;j<14;j++){
   const v=k/4-1,w=v+.25,pt=(j,v)=>{const a=j/14*TAU,q=big*Math.sqrt(1-v*v*.57);return [cos(a)*q,v*big*1.25,sin(a)*q]}
   hero.quad(j%7===0?0xffc070:colors[0],pt(j+1,v),pt(j,v),pt(j,w),pt(j+1,w))
  }
  if(city.lamps.length<44)city.lamps.push([c.x,c.y,c.z,big])
  city.halo.push([c.x,c.y,c.z,22,0xff8a3a])
 }
 const o=hero.finish('Paper lanterns',false)
}
// Floor lanterns along the curb and small tables where the street is wide.
export function curb(city,runs){
 for(const [from,to,side] of runs)for(let s=from,i=0;s<to;s+=13,i++){
  const o=street(s,side*13.1);if(clearance(o.x,o.y,o.z,o.y+4)<.9)continue
  const b=city.bits(o.x,o.y,o.z,o.yaw),n=city.neon(o.x,o.y,o.z,o.yaw)
  b.box(0x4a2436,0,.25,0,1.5,.5,1.5);n.box([amber,0xff7a5a][i%2],0,1.5,0,1.1,2,1.1);b.box(0x4a2436,0,2.6,0,1.5,.24,1.5)
  for(const x of [-.58,.58])for(const z of [-.58,.58])b.box(0x4a2436,x,1.5,z,.16,2.1,.16)
  city.pools.push([o.x,o.y+.15,o.z,8,8,o.yaw,0xff9a4a])
 }
}
export function tables(city,list){
 for(const [s,lane] of list){
  const o=street(s,lane);if(clearance(o.x,o.y,o.z,o.y+7)<3.6)continue
  add(city,kit.umbrella,o.x,o.y,o.z,r()*3,1.25,'bits')
  const b=city.bits(o.x,o.y,o.z,r()*3),n=city.neon(o.x,o.y,o.z,0);b.cyl(0xe0a868,0,2.5,0,2,.3);b.cyl(red,0,2.3,0,2.05,.2)
  for(let i=0;i<3;i++){const a=i*TAU/3;b.cyl([red,0x3fa7c4,0xffc23d][i],cos(a)*3.2,1.5,sin(a)*3.2,.85,.4);b.cyl(0x544a80,cos(a)*3.2,.7,sin(a)*3.2,.2,1.4);b.cyl(cream,cos(a)*1.1,2.8,sin(a)*1.1,.5,.4)
   const f=kit.folk[Math.floor(r()*4)];if(i<2)stamp(city.bits(o.x,o.z),f,o.x+cos(a)*4.4,o.y,o.z+sin(a)*4.4,-a-PI/2,.95)}
  n.lamp(amber,0,5.2,0,.6);city.pools.push([o.x,o.y+.16,o.z,16,16,0,[0xff9a4a,0xff5aa8,0x58c8ff][Math.floor(r()*3)]])
 }
}
// A stall up on a flat roof, with a string of bulbs: the locals' favourite.
export function roofBar(city,x,y,z,yaw,w,d){
 add(city,kit.stalls[Math.floor(r()*6)],x-sin(yaw)*(d*.5-5.5),y,z-cos(yaw)*(d*.5-5.5),yaw,.95)
 const b=city.bits(x,y,z,yaw),n=city.neon(x,y,z,yaw),q=w*.42,e=d*.4
 for(const i of [-1,1])b.rod(0x8a3550,[i*q,0,e],[i*q,7,e],.2)
 for(let i=0;i<6;i++){const u=i/5*2-1;n.lamp([coral,amber,aqua][i%3],u*q,6.4-1.3*(1-u*u),e,.55)}
 for(const i of [-1,1]){const g=kit.folk[Math.floor(r()*4)],a=i*w*.2,c=e-2.2;stamp(city.bits(x,z),g,x+a*cos(yaw)+c*sin(yaw),y,z-a*sin(yaw)+c*cos(yaw),yaw,1.15)}
 city.halo.push([x,y+6,z,18,0xff9a4a]);city.pools.push([x+sin(yaw)*2,y+.5,z+cos(yaw)*2,w*.9,d*.7,yaw,0xff8a4a])
}
// The back alley runs under tin roofs between two rows of tiny bars.
export function alley(stage,city){
 const a=M.fork+74,z=M.fork+248,signs=['yakitori','ramen','gyoza','oden','karaoke','udon','tako','sushi']
 let i=0
 for(let s=a;s<z;s+=9.5,i++){
  const p=frame(s,true),b=city.toy(p.x,p.z),n=city.neon(p.x,p.z),w=widthAt(s,true)
  for(const side of [-1,1]){
   const o=street(s,side*(w+5.2),true)
   if(clearance(o.x,o.y,o.z,o.y+10)<2.3)continue
   const B=b.origin(o.x,o.y,o.z,o.yaw),N=n.origin(o.x,o.y,o.z,o.yaw),c=pick([0x8a3f5c,0x3f5a9a,0x8a5638,0x4f3f8a,0x2f7a80])
   B.box(c,0,6,-2.2,10.6,12,3);city.cast(o.x-sin(o.yaw)*2.2,o.y,o.z-cos(o.yaw)*2.2,o.yaw,9.6,11.6,2);B.box(0x2c1a40,0,.3,-.5,10.6,.7,2)
   const kind=(i+side+3)%4
   N.card(['shop','shelf','shutter','shop'][kind],0,3.6,-.66,8.6,5.6)
   if(kind===3)add(city,kit.vend,o.x+p.fx*5,o.y,o.z+p.fz*5,o.yaw,.95)
   B.origin(o.x,o.y,o.z,o.yaw);B.box(pick([red,0x2f9a72,indigo,0xff9a2e]),0,7.3,.2,9.6,.3,2.6,.34);B.box(cream,0,6.8,1.4,9.6,.5,.12)
   B.box(0xaab4d8,3.4,9.5,-.2,2.6,1.9,1.3);B.cyl(0x29305a,3,9.5,.5,.7,.12,PI/2)
   B.rod(0x9a7fe0,[-5.1,0,-.4],[-5.1,12,-.4],.24);B.rod(coral,[-5.3,10.6,-.3],[5.3,10.6,-.3],.2)
   N.origin(o.x,o.y,o.z,o.yaw)
   if(i%2===(side>0?1:0)){
    // Blade signs over the curb, just outside the driving line.
    const k=signs[i%8],g=clearance(o.x,o.y,o.z,o.y+9);B.box(night,-2.6,8.5,1,.5,7,2.1);N.card(k,-2.32,8.5,1,1.7,6.6,PI/2);N.card(k,-2.88,8.5,1,1.7,6.6,-PI/2)
    city.halo.push([o.x,o.y+8.5,o.z,11,pick([pinky,aqua,amber])])
   }else N.lamp(0xff6a3a,-2.6,6.2,1.1,.88,1.1)
   const f=street(s,side*(w+1.6),true);city.pools.push([f.x,f.y+.14,f.z,11,9,o.yaw,pick([0xff9a4a,0xff5aa8,0x58c8ff])])
  }
  // Roof: ribbed tin over the lane, with every third panel left open.
  b.at(p);n.at(p)
  const half=w+4.4
  b.box(0x5a3550,0,12.3,0,half*2,.5,.6)
  if(i%3!==2)for(const q of [-1,1]){
   b.box(i%2?0x3c6f9a:0x7a4a9a,q*half/2,13.6,4.7,half+.4,.24,9.4,0,0,-q*.17)
   for(let k=0;k<5;k++)b.box(0x9ab4e8,q*(half*(k+.5)/5),13.95-(k-2)*half/5*.17,4.7,.22,.2,9.4)
  }else for(let k=-2;k<=2;k++){lampBody(b,n,k*2.6,10.9,4.7,.8,k%2?0xff5a3a:0xffb02e)}
  n.box(0xffd58a,0,11.9,0,5,.22,.4)
  if(i%4===1){const l=frame(s+4,true,0,10.8);city.lamps.push([l.x,l.y,l.z,2.1])}
  if(i%5===2)city.steam.push([...at(s,w+2,0,true),3])
 }
}
// Big bent pipes blow steam beside the road before the twist.
export function vents(stage,city){
 let i=0
 for(let s=M.join+6;s<M.twist-28;s+=13)for(const side of [-1,1]){
  const [x,y,z]=at(s,side*15,-2),p=frame(s)
  if(clearance(x,y,z,y+9)<2.4)continue
  const b=city.toy(x,y,z,p.a+(side>0?-PI/2:PI/2)),n=city.neon(x,y,z,p.a)
  const tone=i++%2?0x2f9aa0:0xd0703a
  b.box(0x4a3a7c,0,-1,0,6.5,2.4,8);b.box(0x8d6bd0,0,.3,0,6.9,.4,8.4);b.cyl(tone,0,3,-1,1.7,6);for(const h of [1,3.3,5.6])b.cyl(0xffc06a,0,h,-1,1.95,.5)
  b.oval(tone,0,6.3,-1,1.8);b.cyl(tone,0,7,-.2,1.7,3.4,1.1);b.cyl(0xffe0a0,0,7.9,1.5,2.15,.6,1.1);b.cyl(0x7a2436,0,8,1.75,1.7,.5,1.1)
  for(let k=-1;k<=1;k++)b.box(0xffc06a,k*.95,8.15,1.98,.24,.16,2.8,1.1)
  const k=-(y-2);b.rod(0x4a3a7c,[2,0,0],[2,k,0],.8);b.rod(0x4a3a7c,[-2,0,0],[-2,k,0],.8)
  n.box(0xff9a3a,0,.35,0,3,.3,8.8)
  city.steam.push([x,y+8,z,5.5]);city.halo.push([x,y+2,z,12,0xff7a4a])
 }
}
// Takoyaki stand with an octopus who cooks with every arm.
export function octopus(stage,city,x,y,z,yaw,size=36){
 const b=city.toy(x,0,z,yaw);b.cyl(0x45366f,0,y/2,0,19,y);b.cyl(0x8d6bd0,0,y+.1,0,19.6,.6)
 city.taken.push([x,z,19]);city.cast(x,y,z,yaw,22,34,10);city.lamps.push([x+sin(yaw)*19,y+17,z+cos(yaw)*19,6])
 city.halo.push([x+sin(yaw)*12,y+13,z+cos(yaw)*12,46,0xff8a3a])
 if(prop(stage,'octopus-stall',x,y,z,size,yaw,{glow:.35}))return
 const n=city.neon(x,y,z,yaw),k=size/36;b.origin(x,y,z,yaw)
 b.box(wood,0,4,4,25*k,7,8);b.box(0xe0a868,0,7.8,4.6,27*k,.9,10.5);b.box(red,0,4.2,8.2,24*k,4,.3)
 for(let i=-4;i<=4;i++)b.box(cream,i*2.6,4.2,8.4,1.2,3,.2)
 b.box(dark,0,8,-7,25*k,16,1.4);n.card('shop',0,11.8,-6.1,22*k,7)
 for(const q of [-1,1])for(const w of [-6.6,8])b.box(0x6b3a3c,q*12*k,8,w,1,16,1)
 // The griddle, full of dumplings.
 b.box(0x2a2440,0,8.6,5,17,.9,6);n.box(0xff7a2e,0,8.2,5,17.4,.4,6.4)
 for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)ball(b,i*2.3,9.6,3.6+j*2.7,1.02)
 for(let i=0;i<14;i++){
  const c=i%2?cream:red,u=-15.4+i*2.2,v=u+2.2
  b.quad(c,[u,14.6,13],[v,14.6,13],[v,18.4,2],[u,18.4,2]);b.quad(c,[u,18.4,2],[v,18.4,2],[v,15,-8.6],[u,15,-8.6]);b.oval(c,u+1.1,14.5,12.9,1.1,1.1,.2)
 }
 b.box(night,0,14.8,14.2,17,4.6,.7);n.card('balls',-6.4,14.8,14.6,4.1,4.1);n.card('balls',6.4,14.8,14.6,4.1,4.1,0);n.card('open',0,14.8,14.6,7.8,3.9)
 const skin=0xff6a58,light=0xffa78c,Y=y+18
 b.oval(skin,0,26.6,-1,8.6,9.2,8);b.oval(skin,0,20.4,0,7.2,4.2,6.6)
 for(const q of [-1,1]){b.oval(cream,q*3.2,23.6,6.2,2.5,3,1.7);b.oval(night,q*2.9,23.5,7.6,1.25,1.7,.6);b.dot(0xffffff,q*2.5,24.3,8.1,.5);b.oval(0xff9aa8,q*5.9,21,5.6,1.3,.8,.6);b.rod(0x8c2340,[q*1.7,27.6,7.1],[q*4.8,27,6.5],.4)}
 b.oval(0x8c2340,0,20.6,6.6,1.5,1.3,.8);b.oval(0xff9a7a,0,20.5,7.1,.9,.7,.7)
 b.cyl(cream,0,29.6,-1,8.2,1.9,-.08);b.oval(red,0,29.9,6.9,1.3,1.3,.4);b.rod(cream,[7.2,29.5,-2],[11,32,-3],1,true);b.rod(cream,[7.2,29.5,-2],[11,27.4,-3],1,true)
 const world=(a,e,f)=>[x+a*cos(yaw)+f*sin(yaw),y+e,z-a*sin(yaw)+f*cos(yaw)]
 for(let i=0;i<8;i++){
  const q=i%2?1:-1,j=i>>1,X=q*(3+j*2.2),tip=[[9,12.4,13.6],[15.5,20,9],[18.5,29,3],[16,12,-3]][j]
  const line=smoothLine([world(X*.7,20,3-j*2),world(X+q*2.4,20.2,8-j*3),world(q*(8+j*2.4),18.6-j*.3+(j===2?4:0),11-j*3.4),world(q*tip[0],tip[1],tip[2]),world(q*(tip[0]+1.4),tip[1]+2.6,tip[2]+1)],18)
  hose(b,line,t=>2-1.25*t,(t,a)=>a>2&&a<4.3?light:skin,8)
  if(j===1||j===2){const e=world(q*(tip[0]+1.6),tip[1]+4.6,tip[2]+1);b.origin(e[0],e[1],e[2],yaw);b.rod(0xf0c27a,[0,-3,0],[0,5,0],.24);for(let m=0;m<(j===2?3:1);m++)ball(b,0,m*2.3,0,1.4);b.origin(x,y,z,yaw)}
 }
 city.steam.push([...world(-4,11,5),5],[...world(5,11,5),5])
}
// Three timber floors stacked like lunch boxes, all lit from inside.
export function lanternTower(stage,city,x,y,z,yaw,size=74){
 const b=city.toy(x,0,z,yaw);b.cyl(0x3d2f66,0,y/2,0,23,y);b.cyl(0x8d6bd0,0,y+.1,0,23.7,.7)
 city.taken.push([x,z,33]);city.cast(x,y,z,yaw,size*.3,size*.9,size*.3);city.lamps.push([x,y+15,z+19,7],[x,y+15,z-19,7])
 city.halo.push([x,y+size*.36,z,size*1.15,0xff7a3a])
 if(prop(stage,'neon-tower',x,y,z,size,yaw,{glow:.5}))return
 const k=size/74,n=city.neon(x,y,z,yaw);b.origin(x,y,z,yaw)
 const W=v=>v*k,kawara=0x2f4f9a
 b.box(0x5b5480,0,W(1.2),0,W(31),W(2.4),W(31));b.box(0x8d6bd0,0,W(2.6),0,W(32),W(.5),W(32))
 let base=2.8
 ;[[24,17],[19.5,15],[15,13]].forEach(([w,h],f)=>{
  const q=w/2
  n.box(f===1?0xff9a52:0xffb45a,0,W(base+h/2),0,W(w-1.4),W(h),W(w-1.4))
  for(let side=0;side<4;side++){
   const a=side*PI/2,c=cos(a),s=sin(a),P=(u,v,d)=>[W(u*c+d*s),W(base+v),W(-u*s+d*c)]
   for(let i=0;i<=6;i++)b.rod(i%3?0x8a3f3c:0x5a2436,P(-q+i*w/6,0,q),P(-q+i*w/6,h,q),W(i%3?.26:.7))
   for(const v of [.4,h*.33,h*.62,h-.5])b.rod(v>h*.5?0x5a2436:0x8a3f3c,P(-q,v,q),P(q,v,q),W(v===h*.33||v===h*.62?.25:.7))
   // Balcony, then a roof whose corners turn up.
   b.rod(0xff5a4a,P(-q-2,2.6,q+2),P(q+2,2.6,q+2),W(.34));b.rod(0xff5a4a,P(-q-2,.2,q+2),P(q+2,.2,q+2),W(.5));for(let i=0;i<=8;i++)b.rod(0xff5a4a,P((i/4-1)*(q+2),0,q+2),P((i/4-1)*(q+2),2.6,q+2),W(.18))
   const e=q+5.4,cols=8,up=u=>h-.6+2.9*Math.abs(u)**3,inn=q*.62
   for(let i=0;i<cols;i++){
    const u=i/4-1,v=u+.25,lo=P(u*e,up(u),e),lp=P(v*e,up(v),e),hi=P(u*inn,h+5.4,inn),hp=P(v*inn,h+5.4,inn)
    b.quad(i%2?kawara:0x3b62b4,lo,lp,hp,hi);n.quad(0xff4f9a,lo,lp,lp.map((x,m)=>x+(m===1?W(.75):0)),lo.map((x,m)=>x+(m===1?W(.75):0)))
    b.rod(0x1f2f6a,lo,hi,W(.28))
   }
   const t=P(e*.97,up(1)-2.6,e*.97);lampBody(b,n,t[0],t[1],t[2],W(1.7),f%2?0xffb02e:0xff4a3a)
   if(f<2){const m=P(0,h*.5,q+.9);b.origin(x,y,z,yaw)
    const g=yaw+a,X=x+m[0]*cos(yaw)+m[2]*sin(yaw),Z=z-m[0]*sin(yaw)+m[2]*cos(yaw);n.origin(X,y+m[1],Z,g);b.origin(X,y+m[1],Z,g)
    const name=f?['sushi','ramen','oden','udon'][side]:['bowl','fish','balls','sticks'][side],sw=f?W(3.1):W(8.4),sh=f?W(12.4):W(8.4)
    b.box(night,0,0,-.1,sw+.9,sh+.9,.7);n.card(name,0,0,.4,sw,sh);b.origin(x,y,z,yaw);n.origin(x,y,z,yaw)}
  }
  base+=h+(f<2?4.6:5)
 })
 b.rod(gold,[0,W(base),0],[0,W(base+8),0],W(.55));for(let i=0;i<4;i++)b.cyl(gold,0,W(base+1.5+i*1.5),0,W(1.7-i*.3),W(.4));n.oval(0xffe08a,0,W(base+8.6),0,W(1.5))
}
