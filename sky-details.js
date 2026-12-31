import {printLabel} from './print.js'
// Signature restaurant props and moving service pieces. Geometry is batched
// per station. Only the paw, chef's chopsticks and dishes need transforms.
import * as T from './vendor/three.module.js'
import {Batch,canvasTexture,cream,brass,ink,lemon,red,navy} from './sky-paint.js'
import {singleNigiri} from './sky-food.js'
import {TAU,markers as M,frame,path,lowPath} from './sky-track.js'

const PI=Math.PI,{cos,sin}=Math
const pearl=0xfff1d6,black=0x231b30,gold=0xffb71a,orange=0xf28726,
 cherry=0xc01c32,rose=0xff796f,teal=0x177771,bamboo=0xd68a4e,wood=0x7b4132
function station(stage,x,y,z,yaw=0){
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=yaw;stage.root.add(g)
 return g
}
function disc(parent,x,y,z,r,text,light='#ffe08f',dark='#9e241e'){
 const texture=canvasTexture(256,256,(c,w,h)=>{
   c.fillStyle=light;c.fillRect(0,0,w,h)
   c.strokeStyle=dark;c.lineWidth=12
   c.beginPath();c.arc(128,128,113,0,TAU);c.stroke()
   c.fillStyle=dark;c.textAlign='center';c.textBaseline='middle'
   c.font='900 153px "Hiragino Sans", "Noto Sans CJK JP", sans-serif'
   printLabel(c,text==='福'?25:26,text,128,130,168)
 })
 const mesh=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({map:texture}))
 mesh.position.set(x,y,z);mesh.rotation.y=PI;parent.add(mesh)
}
function tray(b,r,accent=cherry){
 b.cyl(black,0,.62,0,r,1.22)
 b.cyl(accent,0,.86,0,r+.04,.58)
 b.cyl(gold,0,1.22,0,r-.13,.18)
 b.cyl(black,0,1.42,0,r-.29,.42)
}
function luckyCat(stage){
 // A ceramic maneki-neko sits on the final outside counter. Its beckoning
 // paw follows an independent hinge while the mounted coin stays still.
 const node=station(stage,-162,6.26,-211,2.4)
 const b=new Batch(node,stage.toy)
 tray(b,13.25)
 b.oval(pearl,0,11,0,9.8,11.8,8.37)
 b.oval(orange,5,11.5,2.7,5.9,7.71,6.42)
 b.oval(black,-5.1,9.3,3.2,5.2,6.8,6.5)
 for(const d of [-1,1]){
   b.oval(pearl,d*6.3,4.01,-3.31,4.1,2.64,5.21)
   for(const u of [-1,0,1])b.oval(cream,d*6.3+u*1.65,3.18,-7.45,1.16,1.42,1.47)
 }
 b.oval(cherry,0,17.23,0,10.19,2.1,8.89)
 b.oval(gold,0,15.93,-8.97,1.93,2.04,1.85)
 b.oval(black,0,15.64,-10.71,.55,.48,.22)
 b.oval(pearl,0,24.32,0,12.2,9.79,10.72)
 // Calico glaze, folded ears and pink ear insets.
 for(const d of [-1,1]){
   const a=d>0?orange:black
   b.oval(a,d*6.85,30,1.14,5.41,5.62,8.1,0,0,d*.72)
   b.rod(a,[d*7.3,28.1,-.83],[d*10.56,39.77,-.73],4.88,true)
   b.rod(rose,[d*8.27,30.4,-4.24],[d*10.36,37.75,-2.06],2.9,true)
   b.oval(rose,d*6.59,22.83,-8.52,2.01,.94,.46,0,-d*.41,d*.18)
   // Bent, smiling eyes.
   for(let i=0;i<6;i++){
     const pt=t=>[d*4.52+(t-.5)*4.04,24.65+1.52*sin(t*PI),-10.34+d*.74*(t-.5)]
     b.rod(black,pt(i/6),pt((i+1)/6),.39)
   }
   for(let j=-1;j<=1;j++)b.rod(black,[d*7.93,23.4+j,-8.21],[d*13.8,23.7+j*2.6,-8.66],.18)
   b.oval(cream,d*1.37,22.37,-10.22,1.97,1.4,1.02)
 }
 b.oval(black,0,23.16,-11.3,1.03,.62,.47)
 b.oval(cherry,0,21.21,-10.06,1.3,1.27,.46)
 b.oval(rose,0,20.88,-10.31,.93,.61,.29)
 b.cyl(gold,-2.2,9.04,-9.05,5.71,1.75,PI*.5)
 b.oval(pearl,-7.43,11.5,-8.85,3.4,4.07,2.55,.27,.18,-.39)
 disc(node,-2.2,9.04,-9.99,5.01,'福')
 b.finish('Beckoning shop cat')
 const hinge=new T.Group();hinge.position.set(12.1,13.51,-4.49);node.add(hinge)
 const paw=new Batch(hinge,stage.toy)
 paw.oval(pearl,0,4.5,0,3.75,8.55,3.68)
 paw.oval(orange,.53,5.73,2.4,2.84,3.45,2.67)
 paw.oval(pearl,0,12.68,-.83,4.07,4.86,3.75)
 paw.oval(rose,0,11.84,-4.18,1.96,1.49,.62)
 for(let i=-1;i<=1;i++)paw.oval(rose,i*1.82,14.56-Math.abs(i)*.59,-3.88,.88,1.09,.76)
 paw.finish('Maneki-neko paw')
 stage.waving=hinge
}

function chef(stage,x,y,z,yaw,mult,maguro){
 const grab=station(stage,x,y,z,yaw)
 grab.scale.setScalar(mult)
 const b=new Batch(grab,stage.toy)
 singleNigiri(b,maguro)
 for(let d of [-1,1]){
   const p=t=>[d*(1.86+t*2.79)+t*10.2,1.57+t*53.6,t*12.8]
   b.rod(0xffcd8a,p(0),p(.58),.45)
   b.rod(0xd6914b,p(.28),p(.61),.56)
   b.rod(black,p(.57),p(1),.76)
   for(const t of [.61,.634,.936,.97])b.rod(gold,p(t),p(t+.013),.82)
   b.rod(cherry,p(.68),p(.899),.8)
   for(let j=0;j<4;j++)b.rod(cream,p(.72+j*.013),p(.725+j*.013),.84)
 }
 b.finish('Giant chef chopsticks')
 stage.chefs.push({grab,y,x,z,mult,phase:maguro?3.14:0})
}
function stack(b,x,z,n){
 for(let i=0;i<n;i++){
   const y=.61+i*1.3,c=[0xe31836,0x1b7293,0xfbbc37,0x264472][i%4]
   b.cyl(c,x,y,z,8.05,.97)
   b.cyl(cream,x,y+.48,z,8.16,.24)
 }
 b.cyl(pearl,x,n*1.3,z,7.6,.41)
}
function chopCup(b,x,z,n=8){
 b.cyl(black,x,7.4,z,6.55,14.8)
 b.cyl(cherry,x,9,z,6.7,8.96)
 for(let y of [2.4,3.15,13.53])b.cyl(gold,x,y,z,6.65,.36)
 for(let j=0;j<n;j++){
   const a=TAU*j/n
   const tip=[x+10.4*cos(a),29.4+3.72*cos(j*3.64),z+10.4*sin(a)]
   b.rod(0xffcb86,[x+cos(a),5,z+sin(a)],tip,.82)
   const end=t=>[tip[0]+t*cos(a),tip[1]+t*2.67,tip[2]+t*sin(a)]
   b.rod(j%3?black:cherry,end(-1.46),end(.12),.95)
   b.rod(gold,end(-.26),end(-.09),1.05)
 }
}
function kettle(stage){
 const pot=station(stage,17,5.41,-407,-.71)
 const b=new Batch(pot,stage.toy)
 tray(b,21)
 b.oval(teal,0,12,0,15.61,11.63,14.82)
 b.cyl(0x16444a,0,19.38,0,11.84,2.21)
 b.cyl(gold,0,20.27,0,11.97,.76)
 b.oval(0x30a074,0,21,0,10.63,3.58,10.57)
 b.oval(gold,0,24.55,0,3.25,2.51,3.38)
 b.rod(teal,[-9,12,-1],[-17,15,-3],5.43)
 b.rod(teal,[-16.64,14.71,-3],[-23.13,24.4,-4.4],3.71)
 b.cyl(0x102938,-23.42,24.78,-4.42,3.17,.46,0,0,.56)
 b.cyl(gold,-23,24.17,-4.36,3.82,.87,0,0,.56)
 const arch=a=>[14.5*cos(a),16+21.5*sin(a),0]
 for(let i=0;i<15;i++)b.rod(i>=4&&i<=10?bamboo:black,arch(PI*i/15),arch(PI*(i+1)/15),i>=4&&i<=10?1.92:1.2)
 for(let j=0;j<8;j++){
   const a=TAU*j/8
   b.dot(gold,cos(a)*15,13,sin(a)*14.31,1.03,.86,1.03)
 }
 disc(pot,0,11.91,-14.92,6.72,'茶','#ffdd91','#203f49')
 b.finish('Tea counter teapot')
 const spout=new T.Vector3(-23,25,-4.42).applyAxisAngle(new T.Vector3(0,1,0),-.71)
 stage.steam.push([17+spout.x,31,-407+spout.z,1.52])
}
function tables(stage){
 for(const [x,y,z,kind,n] of [
   [-137,13.69,-186,'cup',8],[-54,13.69,-114,'stack',6],
   [-38,11.81,-187,'cup',8],[-40,11.81,-243,'stack',9],
   [46,11.81,-208,'stack',7],[45,11.81,-137,'cup',6],
   [-162,6.27,-123,'stack',10],[-164,6.27,-74,'cup',9],
   [103,5.42,-401,'stack',8],[80,5.42,-388,'cup',8],
   [-138,6.21,-280,'cup',9]
 ]){
   const b=new Batch(stage.root,stage.toy).origin(x,y,z)
   if(kind==='cup')chopCup(b,0,0,n)
   else stack(b,0,0,n)
   b.finish(kind==='cup'?'Lacquer chopstick cup':'Plate stack').userData.serviceRange=202
 }
}

// Trussed supports sit below the exact road frame. Omit any where a lower
// route passes through so the deck below always has a clear driving line.
function bridgeLegs(stage){
 const all=path.concat(lowPath)
 for(let start=M.out;start<M.length;start+=325){
   const b=new Batch(stage.root,stage.toy)
   for(let s=start+18;s<Math.min(start+325,M.length);s+=55){
     const q=frame(s)
     if(q.y<17)continue
     if(all.some(p=>p.y<q.y-8&&(q.x-p.x)**2+(q.z-p.z)**2<19**2))continue
     b.at(q)
     b.box(black,0,-2.62,0,17.62,2.52,3.6)
     b.box(red,0,-3.66,0,17.74,.61,3.67)
     b.origin(q.x,0,q.z,q.a)
     for(let d of [-1,1]){
       const h=q.y+d*q.ly*4-3
       b.box(black,4*d,(h-58)/2,0,3.04,h+58,3.01)
       b.box(wood,4*d,(h-59)/2,0,2.66,h+47,3.23)
       b.box(gold,4*d,h-4,0,3.48,1.4,3.5)
     }
   }
   b.finish('Conveyor trestles')
 }
 const b=new Batch(stage.root,stage.toy)
 for(let s=M.loop+4;s<M.exit;s+=7.8){
   const p=frame(s)
   b.at(p)
   b.cyl(black,0,-2.51,0,1.43,20.65,0,0,PI/2)
   for(let d of [-1,1]){
     b.cyl(red,d*10.43,-2.51,0,1.68,1.42,0,0,PI/2)
     b.cyl(gold,d*11.3,-2.51,0,.81,.84,0,0,PI/2)
   }
 }
 const rollers=b.finish('Conveyor loop rollers')
 rollers.userData.serviceRange=168
}
export function details(stage){
 stage.chefs=[]
 luckyCat(stage);kettle(stage);tables(stage);bridgeLegs(stage)
 chef(stage,-79,17.86,-105,.53,1.38,false)
 chef(stage,14,8.42,84,1.07,1.83,true)
}
export function animateDetails(stage,t){
 const paw=stage.waving
 paw.rotation.x=-.44+.48*cos(3.82*t)
 paw.rotation.z=-.09+.065*sin(t*1.91)
 for(const {grab,x,y,z,mult,phase} of stage.chefs){
   const a=t*.93+phase,lift=(.5+.5*sin(a))**2
   grab.position.set(x+mult*1.34*cos(a),y+mult*lift*7.62,z+mult*5.52*cos(a))
   grab.rotation.z=.17*sin(a*.49)
   grab.rotation.x=.085*cos(a*.66)
 }
}
