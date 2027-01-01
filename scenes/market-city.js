// The city itself: wet ground, street terraces along the road, crooked
// towers, roofs, billboards, the columns under the road and the canal.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {markers as M,cycle} from '../sky-track.js'
import {random,clearance,roadAbove,frame,widthAt,water,path,LENGTH} from './kit.js'
import {viewCap} from './market-roofs.js'
import {roofBar} from './market-street.js'
import {Toy,at,hose,bezier,night,paper,amber,pinky,aqua,leaf,coral,steel} from './market-kit.js'
export const BOWL=[112,-345]
const r=random(5150),pick=a=>a[Math.floor(r()*a.length)]
const neonColors=[pinky,aqua,amber,leaf,0xb06bff,coral]

// Blocks of streets seen from the roofs, with lamps and little cars.
export function ground(stage){
 const light=document.createElement('canvas');light.width=light.height=1024
 const e=light.getContext('2d');e.fillStyle='#050210';e.fillRect(0,0,1024,1024)
 const map=canvasTexture(1024,1024,(c,w,h)=>{
  c.fillStyle='#2a2352';c.fillRect(0,0,w,h)
  for(let i=0;i<5200;i++){c.fillStyle=i%2?'#ffffff0a':'#00001418';c.fillRect(r()*w,r()*h,2+r()*8,1+r()*4)}
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const x=i*512,y=j*512
   c.fillStyle='#1b1740';c.fillRect(x,y,512,120);c.fillRect(x,y,120,512)
   c.fillStyle='#5b4f8e';c.fillRect(x+120,y+120,392,7);c.fillRect(x+120,y+120,7,392);c.fillRect(x+120,y+505,392,7);c.fillRect(x+505,y+120,7,392)
   c.fillStyle='#f4d48a';for(let k=0;k<9;k++){c.fillRect(x+136+k*42,y+57,22,6);c.fillRect(x+57,y+136+k*42,6,22)}
   c.fillStyle='#d9cfff';for(let k=0;k<6;k++){c.fillRect(x+124,y+8+k*18,24,10);c.fillRect(x+8+k*18,y+124,10,24)}
   for(let k=0;k<7;k++){
    const a=x+150+r()*330,b=y+(k%2?30:88),col=k%2?'#ff3b58':'#ffe9b0'
    for(const [px,py] of [[a,b],[x+(k%2?30:88),y+150+r()*330]]){
     const g=e.createRadialGradient(px,py,0,px,py,26);g.addColorStop(0,col);g.addColorStop(1,'#00000000');e.fillStyle=g;e.fillRect(px-26,py-26,52,52)
    }
   }
   for(let k=0;k<12;k++){
    const along=130+r()*380,side=k%2?118:500,px=k%4<2?x+along:x+side,py=k%4<2?y+side:y+along,q=46+r()*40
    const g=e.createRadialGradient(px,py,0,px,py,q);g.addColorStop(0,pick(['#ff4fa088','#38d8ff77','#ffb02e88','#a05bff77']));g.addColorStop(1,'#00000000');e.fillStyle=g;e.fillRect(px-q,py-q,q*2,q*2)
   }
  }
 })
 const glow=new T.CanvasTexture(light);glow.colorSpace=T.SRGBColorSpace;glow.wrapS=glow.wrapT=T.RepeatWrapping;glow.anisotropy=4
 map.repeat.set(9,9);glow.repeat.set(9,9)
 const m=new T.MeshStandardMaterial({map,emissiveMap:glow,emissive:0xffffff,emissiveIntensity:.9,roughness:.34,metalness:.18})
 m.userData.maps=[glow]
 const o=new T.Mesh(new T.PlaneGeometry(1750,1750),m)
 o.rotation.x=-Math.PI/2;o.position.set(0,0,-180);o.name='Wet streets';o.receiveShadow=true;o.matrixAutoUpdate=false;o.updateMatrix();stage.root.add(o)
}
function pavement(){
 const map=canvasTexture(512,512,(c,w,h)=>{
  c.fillStyle='#3d3566';c.fillRect(0,0,w,h)
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const x=i*128+(j%2)*64,y=j*64
   c.fillStyle=pick(['#4d4379','#453b70','#564a84','#413868']);for(const q of [0,-w]){c.fillRect(x+q+2,y+2,124,60);c.fillStyle='#ffffff14';c.fillRect(x+q+3,y+3,122,3);c.fillStyle='#4a4076'}
  }
  for(let i=0;i<900;i++){c.fillStyle='#ffffff10';c.fillRect(r()*w,r()*h,3,2)}
 })
 const m=new T.MeshStandardMaterial({map,color:0xc4c0dc,roughness:.3,metalness:.2,side:T.DoubleSide});m.name='Wet pavement';return m
}
// A raised street beside the road: it leaves the curb just below the road
// edge, turns level and ends in a wall. half(s,side) is how far it reaches.
export function terrace(stage,city,from,to,half,branch=false,material=city.paving??=pavement()){
 for(let a=from;a<to;a+=300){
  const b=Math.min(to,a+300),n=Math.ceil((b-a)/5),pos=[],uv=[],index=[],wall=new Toy(stage.root,stage.toy)
  for(const side of [-1,1]){
   let old=null
   for(let i=0;i<=n;i++){
    const s=a+(b-a)*i/n,w=widthAt(cycle(s),branch)+.24,out=Math.max(w+.2,half(s,side)),p=frame(s,branch,side*w,-1.42),base=pos.length/3
    const q=Math.hypot(p.lx,p.lz),x=p.lx/q*side,z=p.lz/q*side,row=[]
    for(const [d,u] of [[0,0],[3,.25],[out-w,(out-w)/12]]){row.push([p.x+x*d,p.y-(d?.12:0),p.z+z*d]);uv.push(u,s/12)}
    pos.push(...row.flat())
    if(i)for(let j=0;j<2;j++){const k=base+j-3;index.push(k,k+1,k+3,k+1,k+4,k+3)}
    const [ex,ey,ez]=row[2]
    if(old){
     const [ox,oy,oz]=old,c=i%2?0x3a2c63:0x45366f
     wall.quad(c,[ox,0,oz],[ex,0,ez],[ex,ey,ez],[ox,oy,oz])
     wall.quad(0x8d6bd0,[ox,oy-.2,oz],[ex,ey-.2,ez],[ex,ey+.5,ez],[ox,oy+.5,oz])
    }
    old=row[2]
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const normal=g.attributes.normal;for(let i=0;i<normal.count;i++)if(normal.getY(i)<0)normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i))
  const o=new T.Mesh(g,material);o.name='Terrace';o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
  wall.finish('Terrace wall',false)
 }
}
// Is this footprint clear of every road and of earlier buildings?
export function fits(city,x,z,yaw,w,d,y0,y1,gap=1.2){
 const q=Math.max(w,d)*.58
 for(const [a,b,c] of city.taken)if((a-x)**2+(b-z)**2<(c+q)**2)return false
 const c=Math.cos(yaw),s=Math.sin(yaw)
 for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0],[0,0]]){
  const u=i*w/2,v=j*d/2
  if(clearance(x+u*c+v*s,y0,z-u*s+v*c,y1)<gap)return false
 }
 city.taken.push([x,z,q]);return true
}
// Houses at the road are bright, the blocks behind them fade to violet.
const dim=[0x8f86c8,0x9a7fb8,0x7f8ac4,0xa08ab0]
const tints=[0xffffff,0xffd9f0,0xd9e4ff,0xffe6cf,0xe6d4ff]
// A stack of slightly crooked toy blocks. see is the height of the road
// beside it: detail is only made where drivers can look at it.
export function tower(city,x,z,yaw,w,d,y1,see=null,k=Math.floor(r()*8),bar=false){
 const n=Math.max(1,Math.round(y1/24)),step=y1/n,toy=city.toy(x,z),wall=city.wall(x,z),piping=see!==null&&!bar&&r()<.34?pick(neonColors):0,tint=pick(see===null?dim:tints),trim=pick([0x6a4fb0,0xa8456e,0x3b7f9c,0xc27a3a])
 let top=yaw,cx=x,cz=z
 city.cast(x,0,z,yaw,w-2.4,y1-.6,d-2.4)
 for(let i=0;i<n;i++){
  top=yaw+(r()-.5)*.09;cx=x+(r()-.5)*.8;cz=z+(r()-.5)*.8
  const a=w*(1-.045*i),b=d*(1-.045*i),y=i*step,lean=(r()-.5)*.7
  wall.origin(cx,y,cz,top)
  const v=Math.floor(r()*8)/8,rise=Math.max(1,Math.round(step/4.6))/8
  const side=(p,q,col,c=k)=>{
   wall.quad(col,[p[0],0,p[1]],[q[0],0,q[1]],[q[0]+lean,step,q[1]],[p[0]+lean,step,p[1]])
   const u=c/8+.002,m=wall.uv.length-8;wall.uv.splice(m,8,u,v,u+.121,v,u+.121,v+rise,u,v+rise)
  }
  side([-a/2,b/2],[a/2,b/2],tint);side([a/2,b/2],[a/2,-b/2],tint);side([a/2,-b/2],[-a/2,-b/2],tint);side([-a/2,-b/2],[-a/2,b/2],tint)
  toy.origin(cx,y,cz,top)
  toy.box(trim,lean,step-.3,0,a+1.3,1.1,b+1.3);toy.box(night,lean,step-1.1,0,a+.7,.7,b+.7)
  if(piping){
   // Neon tubes trace the corners and the cornice.
   const n=city.neon(cx,y,cz,top);for(const q of [-1,1])n.box(piping,q*(a/2+.35)+lean*.5,step/2,b/2+.35,.42,step-1.6,.42)
   n.box(piping,lean,step+.4,b/2+.75,a+1.4,.36,.36)
  }
  if(see!==null)trimmings(city,cx,y,cz,top,a,b,step,see)
 }
 const open=clearance(cx,y1,cz,y1+13)>Math.max(w,d)*.5
 roof(city,cx,y1,cz,top,w*.9,d*.9,open,see!==null&&y1<see+34,bar)
 return top
}
function trimmings(city,x,y,z,yaw,w,d,h,see){
 const b=city.bits(x,y,z,yaw),near=v=>y+v>see-14&&y+v<see+30
 for(let v=5;v<h-4;v+=7){
  if(!near(v))continue
  const u=(r()-.5)*(w-7),what=r()
  if(what<.4){
   b.box(0x5d4a92,u,v,d/2+1.1,6.2,.5,2.4)
   for(let i=0;i<6;i++)b.box(0xb9a4f2,u-2.8+i*1.12,v+1,d/2+2.1,.18,1.8,.18)
   b.box(0xd9c8ff,u,v+1.95,d/2+2.1,6.2,.24,.3)
   if(r()<.6)for(let i=0;i<4;i++)b.box(pick([coral,paper,aqua,leaf,pinky]),u-2.2+i*1.4,v+3.3,d/2+2,1.1,1.7,.12)
  }else if(what<.8){
   b.box(0xaab4d8,u,v,d/2+.9,2.9,2,1.5);b.cyl(0x29305a,u-.45,v,d/2+1.7,.75,.12,Math.PI/2);b.box(0x29305a,u,v-1.3,d/2+.9,2.3,.3,1.6)
   b.rod(0x6d6598,[u+1.4,v,d/2+.6],[u+1.4,0,d/2+.4],.16)
  }else{
   b.box(pick([0xff5a6e,0x39b6d0,0xffb638]),u,v+1.6,d/2+1.1,5.4,.3,2.8,.38);b.box(paper,u,v+1,d/2+2.35,5.4,.5,.16)
  }
 }
 for(const q of [-1,1])b.rod(0x6b5a9c,[q*(w/2+.4),0,d*.2*q],[q*(w/2+.4),h,d*.2*q],.3)
}
function roof(city,x,y,z,yaw,w,d,open,rich,bar){
 const toy=city.toy(x,y,z,yaw)
 for(const q of [-1,1]){toy.box(0x3a2c66,q*w/2,0.9,0,.6,1.6,d);toy.box(0x3a2c66,0,.9,q*d/2,w,1.6,.6)}
 toy.box(0x4d4484,0,.16,0,w,.3,d)
 if(bar)return roofBar(city,x,y+.3,z,yaw,w,d)
 if(!open)return
 if(!rich){if(r()<.5){toy.rod(steel,[0,0,0],[0,9,0],.25);city.neon(x,y,z,yaw).dot(0xff4a5a,0,9.4,0,.55)}return}
 const b=city.bits(x,y,z,yaw),u=(r()-.5)*w*.4,v=(r()-.5)*d*.4
 if(r()<.62){
  // Wooden water tank on legs.
  const c=pick([0xb4643f,0x3d8ea6,0x9a4f86])
  for(const i of [-1,1])for(const j of [-1,1])toy.rod(0x3a2848,[u+i*1.7,0,v+j*1.7],[u+i*1.5,3.4,v+j*1.5],.24)
  toy.cyl(c,u,5.9,v,2.7,5);toy.cyl(0x2c1e3f,u,4.2,v,2.8,.35);toy.cyl(0x2c1e3f,u,7.2,v,2.8,.35)
  toy.rod(0x6b3550,[u,8.3,v],[u,10.6,v],3.2,true)
 }
 const a=-u*1.3,e=-v*1.3
 b.box(0xa7b0d6,a,1.5,e,3.6,2.6,2.6);b.cyl(0x252b52,a-.7,2.9,e,.9,.14);b.cyl(0x252b52,a+.9,2.9,e,.9,.14)
 b.rod(steel,[w*.36,0,-d*.34],[w*.36,7,-d*.34],.15);for(let i=0;i<3;i++)b.box(steel,w*.36,4.6+i,-d*.34,3-i*.7,.14,.14)
 if(r()<.5){
  // Washing left out in the rain.
  const q=d*.3;for(const i of [-1,1])b.rod(0x8f7fc8,[i*w*.3,0,q],[i*w*.3,4.4,q],.16)
  b.rod(0xd9c8ff,[-w*.3,4.2,q],[w*.3,4.2,q],.06);for(let i=0;i<5;i++)b.box(pick([coral,paper,aqua,leaf,pinky]),(i-2)*w*.12,3.1,q,w*.09,2,.1)
 }
}
// A vertical neon sign on an arm, readable from both directions of travel.
export function blade(city,x,y,z,yaw,name,h=17,color=pick(neonColors)){
 const w=h/4,t=city.toy(x,y,z,yaw),n=city.neon(x,y,z,yaw)
 t.box(night,w/2+.7,0,0,w+.9,h+.9,.9)
 for(const q of [-1,1])t.box(0x6b5a9c,.1,q*h*.34,0,1.6,.4,.5)
 n.card(name,w/2+.7,0,.5,w,h);n.card(name,w/2+.7,0,-.5,w,h,Math.PI)
 city.halo.push([x+Math.cos(yaw)*w/2,y,z-Math.sin(yaw)*w/2,h*1.35,color])
}
const words=['ramen','oden','tako','sushi','yakitori','udon','karaoke','gyoza'],icons=['bowl','fish','balls','sticks']
const signColor={ramen:0xff4a3d,oden:0xffb02e,tako:0xff4fa0,sushi:0x38e8ff,yakitori:0xff7a2e,udon:0x6dffb0,karaoke:0xb06bff,gyoza:0xffd34d,bowl:0xff6a4d,fish:0x38e8ff,balls:0xffb02e,sticks:0x6dffb0}
let word=0,icon=0,turn=0
// Rows of houses on both sides of the road, then blocks which fill the rest.
export function streets(stage,city){
 const bowlSide=p=>(BOWL[0]-p.x)*p.lx+(BOWL[1]-p.z)*p.lz>0?1:-1
 const row=(s,side,off,w,d,y1,see,street)=>{
  const p=frame(s),q=Math.hypot(p.lx,p.lz),x=p.x+p.lx/q*side*off,z=p.z+p.lz/q*side*off,yaw=Math.atan2(-p.lx*side,-p.lz*side)
  y1=Math.min(y1,viewCap(x,z,w*.4))
  if(street&&y1<see+8)return false
  if(!fits(city,x,z,yaw,w,d,0,y1,.9))return false
  tower(city,x,z,yaw,w,d,y1,see,undefined,y1<see-4&&s>M.fork&&turn++%2===0)
  const high=y1>see+19,c=Math.cos(yaw),n=Math.sin(yaw)
  if(high){
   // The sign hangs on the corner which traffic reaches first.
   const back=p.fx*c-p.fz*n>0?-1:1,u=back*(w/2-1.6),v=d/2+.5,sx=x+u*c+v*n,sz=z-u*n+v*c
   const tip=[sx+n*4.8,sz+c*4.8],free=clearance(tip[0],see+4,tip[1],see+24)>.5,name=words[word++%8]
   if(free&&word%4)blade(city,sx,see+13,sz,yaw-Math.PI/2,name,16,signColor[name])
   else{
    const pic=icons[icon++%4],e=back*(w/2+.55),face=yaw+back*Math.PI/2,ix=x+e*c+d*.1*n,iz=z-e*n+d*.1*c,size=Math.min(11,d*.72)
    city.toy(ix,see+15,iz,face).box(night,0,0,-.1,size+1,size+1,.8);city.neon(ix,see+15,iz,face).card(pic,0,0,.42,size,size)
    city.halo.push([ix+Math.sin(face)*2,see+15,iz+Math.cos(face)*2,20,signColor[pic]])
   }
  }
  return true
 }
 for(let s=0;s<LENGTH;s+=21){
  const p=frame(s),y=p.y,inner=bowlSide(p)
  for(const side of [-1,1]){
   const w=16+r()*4,d=14+r()*5,street=s<M.fork||s>2240
   if(street)row(s,side,36+d/2+r()*3,w,d,y+24+r()*30,y-1.5,true)
   else if(s<M.join)side>0?0:row(s,side,15+d/2,w,d,r()<.42?y+24+r()*22:y-5-r()*6,y)
   else if(s<M.city)continue
   else{
    // Groups of four: a wall of houses, then open roofs with a view.
    const group=Math.floor((s-M.city)/84),low=side===inner&&s<1750||group%2===(side===inner?0:1)||Math.floor(s/21)%4===(side>0?1:3)
    row(s,side,15+d/2+r()*2,w,d,low?y-5-r()*8:y+24+r()*34,y)||row(s,side,15+d/2+r()*6,w*.8,d*.8,low?y-9:y+22,y)
   }
  }
 }
 // Fill every remaining block. Low towards the bowl, tall at the back.
 for(let gz=-620;gz<260;gz+=25)for(let gx=-350;gx<370;gx+=25){
  const x=gx+r()*6,z=gz+r()*6,w=15+r()*5,d=15+r()*5,yaw=Math.round(r()*3)*Math.PI/2+(r()-.5)*.2
  if(x>158&&x<372&&z>-326&&z<-102)continue
  let best=1e9,road,street
  for(let i=0;i<path.length;i+=8){const p=path[i],q=(p.x-x)**2+(p.z-z)**2;if(q<best){best=q;road=p;street=i/path.length*LENGTH}}
  best=Math.sqrt(best)
  const inside=Math.hypot(x-BOWL[0],z-BOWL[1]),edge=Math.max(Math.abs(x-20)-215,Math.abs(z+185)-300,0)
  let y1=edge>0?36+edge*.24+r()*r()*62:inside<230?14+r()*13:26+r()*26
  if(best<46&&y1>road.y-5&&y1<road.y+20)y1=road.y-6-r()*5
  y1=Math.min(y1,viewCap(x,z,w*.5))
  // No roofs or aerials through the pavement of the raised streets.
  if(best<48&&(street<M.fork+20||street>2225)&&y1<road.y+6)continue
  if(!fits(city,x,z,yaw,w,d,0,y1)){y1=Math.min(y1,roadAbove(x,z,24)-6.5);if(y1<9||!fits(city,x,z,yaw,w,d,0,y1))continue}
  tower(city,x,z,yaw,w,d,y1,best<70?road.y:null)
 }
}
// Columns below the raised road. Skipped wherever another road passes below.
export function columns(stage,city){
 const list=[]
 for(let s=M.fork+22;s<2240;s+=36)if(s<M.twist-4||s>M.city+8)list.push([s,false])
 for(const [s,branch] of list){
  const p=frame(s,branch),y=p.y-4.2
  if(Math.abs(p.ly)>.45||y<8)continue
  if(clearance(p.x,0,p.z,y)<4)continue
  const b=city.toy(p.x,0,p.z,p.a),n=city.neon(p.x,0,p.z,p.a);city.cast(p.x,0,p.z,p.a,13,y-1,2)
  for(const q of [-1,1]){
   const h=p.y+q*p.ly*5.4-3.6
   b.box(0x4a3a7c,q*5.4,h/2,0,2.6,h,2.6);b.box(0x7a5fc0,q*5.4,h-2.6,0,3.3,1,3.3);b.box(0x2a1f4c,q*5.4,1.6,0,4,3.2,4)
   n.box(q*((s/36|0)%2?1:-1)>0?0xb03a86:0x2b8fb0,q*5.4,h-3.7,0,2.9,.5,2.9)
  }
  b.at(p);b.box(0x3a2c63,0,-2.3,0,15.6,1.7,3.4);b.box(0x7a5fc0,0,-3.2,0,14.6,.4,3.6)
  b.origin(p.x,0,p.z,p.a);for(let h=6;h<y-12;h+=12){b.rod(0x5a4690,[-5.4,h,0],[5.4,h+8,0],.5);b.rod(0x5a4690,[5.4,h,0],[-5.4,h+8,0],.5)}
 }
}
// Posters on steel frames. [s,lane,height,width,poster,turn]
export function billboards(stage,city,list){
 for(const [s,lane,h,w,name,turn=0] of list){
  const p=frame(s),q=Math.hypot(p.lx,p.lz),x=p.x+p.lx/q*lane,z=p.z+p.lz/q*lane,y=p.y+h,yaw=p.a+Math.PI-Math.sign(lane)*(.5+turn),hh=w/2
  const free=clearance(x,y-hh/2-1,z,y+hh/2)
  if(free<w*.42){console.warn('billboard',s,lane,free);continue}
  const b=city.toy(x,y,z,yaw),n=city.neon(x,y,z,yaw)
  b.box(night,0,0,-.6,w+1.4,hh+1.4,1);b.box(0xb9a4f2,0,hh/2+.9,-.5,w+2,.5,1.4);b.box(0xb9a4f2,0,-hh/2-.9,-.5,w+2,.5,1.4)
  n.card(name,0,0,.02,w,hh);n.card(name,0,0,-1.22,w,hh,Math.PI)
  for(let i=-2;i<=2;i++){b.rod(steel,[i*w*.2,hh/2+1,0],[i*w*.2,hh/2+1.6,2.6],.14);n.box(0xfff0c2,i*w*.2,hh/2+1.5,2.7,1.6,.4,.6)}
  // Legs stand on a roof if there is one, otherwise on the ground.
  const down=-Math.min(y-1,60)
  for(const i of [-.36,.36]){b.rod(0x5a4690,[i*w,-hh/2,-1],[i*w,down,-1],.55);b.rod(0x5a4690,[i*w,-hh/2,-1],[i*w*.2,-hh/2-9,-1],.3)}
  city.halo.push([x,y,z,w*1.7,name==='octo'?0x38c8ff:0xff5a9a])
 }
}
// Dark water below the twist, with paper boats which carry candles.
export function canal(stage,city){
 water(stage,{y:.7,size:190,center:[268,-214],color:0x1a2a6a,roughness:.1,metalness:.5,tile:64,strength:.3,drift:[.01,.014]})
 const b=city.toy(200,-200)
 for(const [x,z,w,d] of [[172.5,-214,3,194],[268,-310.5,194,3],[268,-117.5,194,3]]){b.origin(x,0,z);b.box(0x54458a,0,1.5,0,w,3,d);b.box(0x9a7fe0,0,3.1,0,w+.8,.5,d+.8)}
 for(let i=0;i<70;i++){
  const x=180+r()*150,z=-305+r()*182,c=pick([amber,0xff7a4a,pinky,0xffd98a]),q=city.neon(x,1,z,r()*3),t=city.toy(x,1,z,r()*3)
  t.box(0x6b3a3a,0,.1,0,2.6,.4,2.6);q.box(c,0,1.3,0,1.9,2.2,1.9);t.box(0x4a2436,0,2.5,0,2.2,.25,2.2)
  if(i%3===0)city.halo.push([x,2.4,z,8,c])
 }
}
// Bundles of cable which sag across the street, high above every kart.
export function cables(stage,city,list){
 for(const [s,h] of list){
  const p=frame(s)
  for(let i=0;i<3;i++){
   const a=frame(s+i*2.2,false,-27,0),b=frame(s-4+i*3.1,false,27,0),y=p.y+h+i*1.4,l=[a.x,y+3,a.z],q=[b.x,y+2,b.z]
   hose(city.bits(p.x,p.z),bezier(l,[l[0]*.66+q[0]*.34,y-1.5,l[2]*.66+q[2]*.34],[l[0]*.34+q[0]*.66,y-1.5,l[2]*.34+q[2]*.66],q,8),.13,0x120b28,4)
  }
 }
}
