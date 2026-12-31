import * as T from './vendor/three.module.js'
import {Batch,canvasTexture} from './sky-paint.js'
import {makeDish} from './sky-food.js'
import {kana} from './lettering.js'
const pi=Math.PI
let diorama
const glowMat=(color,intensity=1)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity})
const decorated=({map=null,color=0xffffff,shine=.56,metal=.03})=>new T.MeshStandardMaterial({map,color,metalness:metal,roughness:shine})
function wood(){
 const map=canvasTexture(1024,512,(c,w,h)=>{
  c.fillStyle='#a8502f';c.fillRect(0,0,w,h)
  let seed=72858
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let j=0;j<8;j++){
   const y=j*64
   c.fillStyle=['#cd753d','#e29559','#d38349','#ec9850'][j%4]
   c.fillRect(0,y,w,62)
   c.fillStyle='#ffda8d';c.fillRect(0,y+1,w,1)
   for(let k=0;k<64;k++){
    const u=rand()*1200-170,v=y+rand()*60,w=rand()*580
    c.strokeStyle=k%3?'#7d231829':'#ffca7836';c.lineWidth=rand()*2.54+.24
    c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+w*.34,v+8*rand(),u+w*.55,v-5*rand(),u+w,v+2);c.stroke()
   }
  }
 })
 map.repeat.set(3,3)
 return decorated({map,shine:.35})
}
function noren(index){
 return canvasTexture(432,560,(c,w,h)=>{
  const dark=index%2
  const gradient=c.createLinearGradient(0,0,w,0)
  ;['#1b1833','#393d74','#262952','#252950','#36396d','#232348'].forEach((v,i)=>gradient.addColorStop(i/5,v))
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  c.lineWidth=4;c.strokeStyle='#b3c1ec44'
  for(let j=0;j<4;j++)for(let i=-1;i<6;i++){
   const y=h-93+j*28,x=i*112+(j%2)*56
   for(let t=0;t<4;t++){c.beginPath();c.arc(x,y,13+t*12,pi,2*pi);c.stroke()}
  }
  c.fillStyle='#ffde86';c.fillRect(0,h-14,w,6)
  c.strokeStyle=dark?'#f2b54f':'#fcebc8'
  c.lineWidth=12;c.beginPath();c.arc(w*.5,h*.53,122,0,2*pi);c.stroke()
  if(index%3===0)kana(c,'す',w/2-90,h*.53-90,180,'#ffefd0',4)
  else if(index%3===1)kana(c,'し',w/2-90,h*.53-90,180,'#ffefd0',4)
  else{
   c.translate(w*.5,h*.53);c.rotate(-.24)
   c.fillStyle='#ffedc8'
   c.fill(new Path2D('M-87 -39L-53 -13Q23 -79 89 0Q18 69 -53 12L-87 39L-74 0Z'))
   c.fillStyle='#282250';c.beginPath();c.arc(52,-9,8,0,2*pi);c.fill()
   c.strokeStyle='#282250';c.lineWidth=8
   c.stroke(new Path2D('M25 -35Q9 0 27 31M-15 -26L-2 0L-15 24M-38 -18L-26 0L-38 18'))
  }
 })
}
export function showroom(scene,win=false){
 if(diorama){scene.add(diorama);return}
 scene.background=new T.Color(0x531e26)
 scene.fog=new T.FogExp2(0x803532,.027)
 const room=diorama=new T.Group()
 scene.add(room)
 const add=(geo,mat,x,y,z)=>{
  const o=new T.Mesh(geo,mat);room.add(o);o.position.set(x,y,z)
  o.castShadow=o.receiveShadow=true;return o
 }
 const shapes=new Batch(room,new T.MeshStandardMaterial({vertexColors:true,roughness:.43}))
 const lights=new Batch(room,new T.MeshBasicMaterial({vertexColors:true}))
 const oak=0x8b3b25,black=0x1e1932,ruby=0xc9252b,cream=0xffedc9,brass=0xffb444
 const floor=add(new T.BoxGeometry(48,.6,30),wood(),0,-.92,-2)
 floor.material.userData.wood=true
 const metal=decorated({color:0xd29732,shine:.29,metal:.73})
 const blackLacquer=decorated({color:0x191c30,shine:.23,metal:.21})
 const plate=decorated({color:0xfff0c7,shine:.29})
 const line=(y,r,h,mat)=>add(new T.CylinderGeometry(r,r-.01,h,96),mat,0,y,0)
 line(-.56,2.63,.15,blackLacquer)
 line(-.42,2.87,.17,metal)
 line(-.27,3.13,.26,blackLacquer)
 line(-.109,3.17,.13,decorated({color:0xcf3b27,shine:.25}))
 line(-.042,3.19,.024,metal)
 line(-.02,3.16,.04,plate)
 for(let r of [2.6,2.76,3.07])add(new T.TorusGeometry(r,.022,6,96),metal,0,0,0).rotation.x=pi/2
 for(let j=0;j<56;j++){
  const a=j*pi/28
  shapes.box(j%2?0xb23326:0x213763,Math.cos(a)*2.92,.006,Math.sin(a)*2.92,.254,.013,.314,0,-a,0)
 }
 for(let s of [-1,1]){
  shapes.box(oak,0,3.4,s*11,48,12,.8)
  shapes.box(oak,20*s,4,0,.6,12,30)
 }
 for(let x=-23;x<=23;x+=2){
  shapes.box(0x47252c,x,3,-10,1.9,8,.48)
  for(let j=0;j<5;j++)lights.box(j%2?0xffce7a:0xff984c,x+.9,1+j*1.54,-9.71,1.84,1.46,.08)
 }
 shapes.box(black,0,.34,-6.6,48,.42,2.45)
 shapes.box(oak,0,.59,-6.6,48,.124,2.37)
 shapes.box(brass,0,.33,-5.35,48,.04,.08)
 shapes.box(black,0,7.1,-7,48,.63,.3)
 for(let i=-7;i<6;i++){
  const x=i*3.7
  const curtain=add(new T.PlaneGeometry(3.57,5.52,24,8),decorated({map:noren(i+9),shine:.86}),x,4.5,-7.92)
  curtain.material.side=T.DoubleSide
  const points=curtain.geometry.attributes.position
  for(let k=0;k<points.count;k++){
   const u=points.getX(k),v=points.getY(k)
   points.setZ(k,.095*Math.cos(u*4+.48*i))
   points.setY(k,v+.072*Math.cos(u*2+i))
  }
  curtain.geometry.computeVertexNormals()
  curtain.rotation.z=.021*Math.cos(i*1.6)
 }
 const hoopMat=decorated({color:0x962328,shine:.9})
 const light=glowMat(0xff7d3f,1.35),red=glowMat(0xdf281c,.42)
 for(let j=-4;j<5;j++){
  const x=j*4.45-.55,y=3.94+Math.cos(j*pi)*.4,z=-5.65
  shapes.cyl(black,x,y+2.34,z,.042,2.9)
  const bulb=add(new T.SphereGeometry(.69,32,24),j%2?red:light,x,y,z);bulb.scale.y=1.57
  for(let l=-8;l<=8;l++){
   const r=Math.sqrt(1-(l/9)**2)*.69+.009
   add(new T.TorusGeometry(r+.01,.014,4,28),hoopMat,x,y+l*.12,z).rotation.x=pi/2
  }
  for(let v of [-1,1]){
   shapes.cyl(black,x,y+v*1.02,z,.384,.14)
   shapes.cyl(brass,x,y+v*1.104,z,.32,.05)
  }
  shapes.cyl(ruby,x,y-1.35,z,.051,.51)
  shapes.oval(brass,x,y-1.17,z,.084)
 }
 for(let x=-12;x<=12;x+=6){
  for(let j=0;j<5;j++){
    shapes.cyl(j%2?0x293352:cream,x, j*.16+.72,-6.3,1.5,.135)
    shapes.cyl(brass,x,j*.16+.79,-6.3,1.51,.02)
  }
 }
 for(let s of [-1,1]){
  const x=s*5.7,z=-1.14
  shapes.cyl(black,x,.35,z,.69,2.02)
  shapes.cyl(brass,x,1.39,z,.72,.08)
  shapes.cyl(ruby,x,.55,z,.712,.53)
  for(let k=0;k<9;k++){
   const angle=k*pi*.77
   const a=[x+.34*Math.sin(angle),1.39,z+.38*Math.cos(angle)]
   const b=[x+.71*Math.sin(angle),2.4+.12*(k%5),z+.74*Math.cos(angle)]
   shapes.rod(k%2?0xe8ae6e:0xe8643a,a,b,.073)
   shapes.rod(brass,b,[b[0],b[1]+.099,b[2]],.08)
  }
 }
 for(let j=0;j<5;j++){
  const x=-7.8+j*.58
  shapes.cyl(0x602124,x,.21,-3,.18,1.62);shapes.cyl(ruby,x,1.14,-3,.094,.32)
  shapes.cyl(cream,x,.44,-3,.188,.68);shapes.cyl(black,x,1.33,-3,.13,.12)
 }
 for(const [type,x,y,z,s] of [['salmon',-3.72,-.62,-2.8,.222],['maki',3.86,-.62,-2.37,.23],['shrimp',-1.47,-.62,-4.14,.184],['tea',-7.35,-.62,1,.257],['chopsticks',5.5,-.62,2,.15]]){
  const dish=makeDish(type,s)
  dish.position.set(x,y,z);dish.rotation.y=.16*x;room.add(dish)
 }
 shapes.finish('Sushi bar');lights.finish('Kitchen lights',false)
}
export function seatRoom(scene){
 if(!diorama)showroom(scene)
 else {scene.background=new T.Color(0x531e26);scene.fog=new T.FogExp2(0x803532,.027);scene.add(diorama)}
}

