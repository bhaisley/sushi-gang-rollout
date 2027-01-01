// Four big toys which stand above the roofs and show the way: a lucky cat, a
// wheel of steamer baskets, a revolving sushi tower and carp streamers.
import * as T from '../vendor/three.module.js'
import {canvasTexture,solidMaterial} from '../sky-paint.js'
import {drawDish} from '../sky-food.js'
import {near} from './kit.js'
import {Toy,Neon,stamp,hose,TAU,night,wood,amber,pinky,aqua,gold,japanese} from './market-kit.js'
const {sin,cos,PI}=Math,cream=0xfff3d8,red=0xe5363c
export const CAT=[166,-536],WHEEL=[70,35],SUSHI=[-125,-22],CARP=[-92,-476]
// Lines of sight [x,z,x,z,half width,height]: nothing taller stands here.
export const views=[
 [226,-330,...CAT,34,33],[185,-440,...CAT,30,36],[140,-474,...CARP,24,45],
 [-26,-340,...WHEEL,26,38],[40,-252,...WHEEL,34,36],[-90,92,...WHEEL,30,21],
 [84,-60,...SUSHI,26,29],[-60,-76,...SUSHI,26,27],[-205,-130,...SUSHI,26,15]
]
export function viewCap(x,z,q=0){
 let cap=1e9
 for(const [a,b,c,d,w,h] of views){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if(Math.hypot(a+u*t-x,b+v*t-z)<w+q)cap=Math.min(cap,h)
 }
 return cap
}
// Toys at night need some light of their own.
function lit(k=.5,tone=0xffe0c8){
 const m=solidMaterial();m.emissive.set(tone);m.emissiveIntensity=k;m.roughness=.42
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor.rgb;')}
 return m
}
function drum(stage,city,x,z,q,y){
 const b=city.toy(x,0,z),n=city.neon(x,0,z);city.taken.push([x,z,q+2]);city.cast(x,0,z,0,q*1.5,y,q*1.5)
 b.cyl(0x4a3a7c,0,y/2,0,q,y);b.cyl(0x9a7fe0,0,y,0,q+1,.8);b.cyl(0x2c1e4c,0,y*.5,0,q+.3,1)
 n.cyl(amber,0,y-1.4,0,q+.5,.7);n.cyl(pinky,0,y-3.2,0,q+.3,.5)
}
function pivot(stage,x,y,z,yaw=0){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=yaw;stage.root.add(o);return o}

function cat(stage,city){
 const [x,z]=CAT,y=33,yaw=Math.atan2(214-x,-385-z),skin=lit(),home=pivot(stage,x,y,z,yaw)
 drum(stage,city,x,z,27,y)
 const b=new Toy(home,skin),n=new Neon(home,city.light)
 b.cyl(red,0,1.6,0,23,3.2);b.cyl(gold,0,3.3,0,23.6,.8);b.cyl(0xb3202f,0,4.6,0,20,2)
 b.oval(cream,0,19,0,16.5,17.5,14);b.oval(0xffa04a,-9,23,-3,9,10,11.5);b.oval(0x4a3558,9.5,16,-4,8.5,11,10.6)
 for(const q of [-1,1]){
  b.oval(cream,q*10,7.6,8,7,4.2,8.4);for(const u of [-1,0,1])b.oval(0xffd0c8,q*10+u*2.7,7.4,15.6,1.6,2,1.5)
  const c=q<0?0xffa04a:0x4a3558
  b.rod(c,[q*9.5,49,0],[q*15,65,-1],7.4,true);b.rod(0xff8fa0,[q*9.8,50,3],[q*14.2,61.5,2.2],4.5,true)
  b.oval(0xff9a9a,q*11,38,14,3.2,1.7,1.3,0,q*.5)
  // Happy closed eyes and whiskers.
  for(let i=0;i<7;i++){const e=t=>[q*7.4+(t-.5)*6.6,41.5+2.7*sin(t*PI),16.2-Math.abs(q*7.4+(t-.5)*6.6-q*5)*.16];b.rod(night,e(i/7),e((i+1)/7),.72)}
  for(let j=-1;j<=1;j++)b.rod(night,[q*12.5,37.5+j*1.6,13],[q*22.5,38.5+j*3.6,11],.34)
  b.oval(cream,q*2.3,36.6,16.6,3.3,2.5,2)
 }
 b.oval(cream,0,42,0,19,15.5,16.5);b.oval(0xffa04a,-9,51,-1,8.4,6,11);b.oval(0xff7a8a,0,38.6,18.4,1.6,1.1,1)
 b.oval(0x9a2036,0,34.3,16.4,1.9,1.8,1);b.cyl(red,0,29,0,15.6,3);b.oval(gold,0,26,15.4,3.6,3.7,3.4);b.box(night,0,25,18.7,.7,2.2,.5);b.cyl(0xb8741e,0,26.4,15.4,3.75,.6)
 // A glowing coin in the left paw.
 b.oval(cream,-11.5,20,12.4,4.6,6.6,4,.3,0,.5)
 b.cyl(0xb8741e,-3,15.5,15.6,8.4,1.8,PI/2)
 b.finish('Lucky cat',false);n.finish('Cat lights',false)
 const face=canvasTexture(256,256,(c,w)=>{
  c.fillStyle='#ffc23d';c.fillRect(0,0,w,w);c.lineWidth=12;c.strokeStyle='#fff0b0';c.beginPath();c.arc(128,128,104,0,7);c.stroke()
  c.fillStyle='#8a3410';c.textAlign='center';c.textBaseline='middle';c.font='900 138px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP","Droid Sans Fallback",sans-serif';c.fillText(japanese()?'福':'★',128,136)
 })
 const coin=new T.Mesh(new T.CircleGeometry(7.7,28),new T.MeshBasicMaterial({map:face}));coin.position.set(-3,15.5,16.62);coin.name='Lucky coin';home.add(coin)
 const arm=pivot(stage,0,0,0);home.add(arm);arm.position.set(15.5,25,5)
 const a=new Toy(arm,skin);a.oval(cream,0,8,0,5.2,12,5);a.oval(0x4a3558,.6,8,-1.6,4.9,8,4.4);a.oval(cream,0,20,1,6.2,6.6,5.6);a.oval(0xff8fa0,0,18.6,6.1,2.8,2.2,.9);for(let i=-1;i<=1;i++)a.oval(0xff8fa0,i*2.8,22.8-Math.abs(i)*.8,5.6,1.3,1.5,1)
 a.finish('Beckoning paw',false)
 stage.updates.push(t=>{arm.rotation.x=.16+.3*sin(t*1.9);arm.rotation.z=-.2})
 city.lamps.push([x+sin(yaw)*34,y+20,z+cos(yaw)*34,12]);city.halo.push([x,y+36,z,66,0xff8a4a])
}
function wheel(stage,city){
 const [x,z]=WHEEL,y=70,R=34,N=12,yaw=PI+.24,o=pivot(stage,x,y,z,yaw),skin=lit(.45)
 city.taken.push([x,z,22]);city.cast(x,0,z,yaw,24,12,20)
 // Lacquered legs, like a stand for drying noodles.
 const s=city.toy(x,0,z,yaw),l=city.neon(x,0,z,yaw)
 s.box(0x4a3a7c,0,5,0,46,10,26);s.box(0x9a7fe0,0,10.2,0,47.4,.7,27.4);l.box(aqua,0,9.2,0,46.6,.5,26.6)
 for(const q of [-1,1]){for(const e of [-1,1]){s.rod(red,[e*20,9,q*10],[0,y,q*6.4],1.7);s.rod(gold,[e*20,9.6,q*10],[e*18.6,13,q*9.7],2.2)}s.rod(0xb3202f,[-12.5,34,q*8.6],[12.5,34,q*8.6],1)}
 const b=new Toy(o,skin),n=new Neon(o,city.light),ring=(q,d)=>{const p=[];for(let i=0;i<=40;i++){const a=i/40*TAU;p.push([cos(a)*q,sin(a)*q,d])}return p}
 for(const d of [-4,4]){
  hose(b,ring(R,d),1,0xc0304a,6);hose(b,ring(R*.55,d),.6,0x8a3550,5)
  hose(n,ring(R+1.2,d+Math.sign(d)*.7),.8,(t,a)=>[pinky,amber,aqua,0xb06bff][Math.floor(t*11.99)%4],5)
  for(let i=0;i<N;i++){const a=i/N*TAU,c=cos(a),e=sin(a);b.rod(0xffb060,[c*5,e*5,d],[c*R,e*R,d],.5);n.rod(i%2?0xff8ac8:0xffd070,[c*10,e*10,d+Math.sign(d)*.7],[c*R*.95,e*R*.95,d+Math.sign(d)*.7],.22);n.dot(0xfff0b8,c*R*.78,e*R*.78,d+Math.sign(d)*.7,.8);n.dot(i%2?pinky:aqua,c*R*.55,e*R*.55,d+Math.sign(d)*.8,.8)}
  // Hub: a slice of fish cake with its pink swirl.
  b.cyl(cream,0,0,d*1.5,8.6,1.6,PI/2);for(let i=0;i<34;i++){const a=i*.34,q=.8+i*.2;b.dot(pinky,cos(a)*q,sin(a)*q,d*1.5+Math.sign(d)*.9,1.05,1.05,.5)}
  for(let i=0;i<14;i++){const a=i/14*TAU;b.oval(cream,cos(a)*8.6,sin(a)*8.6,d*1.5,1.5,1.5,.8)}
 }
 for(let i=0;i<N;i++){const a=i/N*TAU;b.rod(0xffb060,[cos(a)*R,sin(a)*R,-4],[cos(a)*R,sin(a)*R,4],.6)}
 b.finish('Steamer wheel',false);n.finish('Wheel neon',false)
 // Twelve baskets which always hang level.
 const g=new Toy(new T.Group(),skin),k=new Neon(new T.Group(),city.light)
 g.cyl(wood,0,-1.4,0,.3,3);g.cyl(0x9a5a34,0,-7.6,0,4.5,.7);g.cyl(0xf0b870,0,-6.1,0,4.3,2.6);g.cyl(0x9a5a34,0,-4.7,0,4.5,.6);for(const q of [-1,1])g.rod(wood,[q*4,-5,0],[0,0,0],.28)
 for(let i=0;i<4;i++){const a=i/4*TAU+.5;g.oval(cream,cos(a)*2,-4,sin(a)*2,1.9,1.5,1.9);g.dot(i%2?pinky:0xffa04a,cos(a)*2,-2.6,sin(a)*2,.5)}
 k.cyl(amber,0,-8.2,0,3.3,.6);k.ring(0xffe0a0,0,-6.1,0,4.4,.5)
 const sets=[g.finish('Steamer basket'),k.finish('Basket lamp')].map(mesh=>{
  const many=new T.InstancedMesh(mesh.geometry,mesh.material,N);many.name=mesh.name;many.castShadow=false;many.matrixAutoUpdate=false
  many.boundingSphere=new T.Sphere(new T.Vector3(x,y-4,z),R+12);stage.root.add(many);return many
 })
 const m=new T.Matrix4(),c=cos(yaw),e=sin(yaw)
 stage.updates.push(t=>{
  const turn=t*.09;o.rotation.set(0,yaw,turn,'YXZ')
  for(let i=0;i<N;i++){const a=i/N*TAU+turn,u=cos(a)*R;m.makeRotationY(yaw).setPosition(x+u*c,y+sin(a)*R,z-u*e);for(const s of sets)s.setMatrixAt(i,m)}
  for(const s of sets)s.instanceMatrix.needsUpdate=true
 })
 city.halo.push([x,y,z,84,0xff5aa8])
}
function sushiTower(stage,city){
 const [x,z]=SUSHI,y=15;drum(stage,city,x,z,23,y)
 const s=city.toy(x,y,z),l=city.neon(x,y,z);s.cyl(0x6b3a5c,0,26,0,5,52);for(let i=0;i<7;i++)l.cyl([aqua,pinky][i%2],0,5+i*7.4,0,5.3,.6)
 s.rod(red,[0,52,0],[0,64,0],11,true);s.cyl(gold,0,52,0,11.4,.9);l.oval(0xffe08a,0,65,0,1.6)
 const decks=[[13,19.5,7],[29,16,6],[43,12.5,5]]
 decks.forEach(([h,q,n],j)=>{
  const o=pivot(stage,x,y+h,z),b=new Toy(o,stage.toyGlow??=lit(.45)),v=new Neon(o,city.light)
  b.cyl(0x3f2f72,0,0,0,q,1.5);b.cyl(0xe0a868,0,.9,0,q-.4,.4);v.cyl([pinky,amber,aqua][j],0,0,0,q+.25,.5)
  for(let i=0;i<n;i++){
   const a=i/n*TAU,c=cos(a)*(q-4.3),e=sin(a)*(q-4.3);const d=new Toy(null,null);drawDish(d,['tuna','salmon','egg','shrimp','maki'][(i+j)%5],1);stamp(b,d,c,1.1,e,-a,.36)
  }
  for(const m of [b.finish('Revolving sushi',false),v.finish('Sushi lights',false)])near(stage,m,280)
  stage.updates.push(t=>{o.rotation.y=t*.16*(j%2?-1:1)})
 })
 city.halo.push([x,y+30,z,64,0xff6a9a])
}
function carps(stage,city){
 const [x,z]=CARP,y=40;drum(stage,city,x,z,15,y)
 const s=city.toy(x,y,z),l=city.neon(x,y,z);s.rod(0xc8a070,[0,0,0],[0,64,0],.9);l.oval(0xffe08a,0,65.5,0,1.8)
 for(let i=0;i<8;i++){const a=i/8*TAU;s.rod(i%2?gold:red,[0,62,0],[cos(a)*4.6,62+sin(a)*4.6,0],.5)}
 const skins=[[0x2438b8,0x5a8cff],[0xe01f38,0xff6a4a],[0x0a8f8a,0x3fe0b0]],skin=lit(.7)
 skins.forEach(([dark,pale],j)=>{
  const o=pivot(stage,x,y+55-j*16,z),b=new Toy(o,skin),L=36-j*5,p=[]
  for(let i=0;i<=26;i++){const t=i/26;p.push([2+t*L,-t*t*3.5,sin(t*7+j)*1.9*t])}
  hose(b,p,t=>t<.5?4.3-.6*t:4-2.6*(t-.5)/.5,(t,a)=>t<.035?cream:t<.19?dark:(a>2.75&&a<3.5)?cream:Math.floor(t*26+(Math.round(a*12/TAU)%2?1:0))%2?dark:pale,12)
  const e=p[26]
  for(const q of [-1,1]){b.oval(cream,7,1.5,q*3.9,2.1,2.1,.7);b.dot(night,7,1.5,q*4.5,1.1,1.1,.5);b.rod(dark,[L*.42,-2,q*3.6],[L*.56,-6,q*7],1.3,true);b.rod(dark,e,[e[0]+8,e[1]+q*5,e[2]],2.4,true)}
  b.rod(dark,[L*.4,3.4,0],[L*.62,8,.6],2,true);b.rod(cream,[0,1,0],[2.4,4,0],.14);b.rod(cream,[0,1,0],[2.4,-3.6,0],.14);near(stage,b.finish('Carp streamer',false),330)
  stage.updates.push(t=>{o.rotation.set(0,-.5+.2*sin(t*.8-j*.7),.07*sin(t*1.3-j))})
 })
 }
export function roofToys(stage,city){
 // Landmark lights shine through the haze.
 const bright=city.light;city.light=bright.clone();city.light.fog=false;city.light.userData={}
 cat(stage,city);wheel(stage,city);sushiTower(stage,city);carps(stage,city);city.light=bright
}
