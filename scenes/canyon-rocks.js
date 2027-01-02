// Rocks, plants and small food of Ramen Canyon, and the walls of the slot.
// Shapes are moulds for a Grove: metres, standing on y=0.
import * as T from '../vendor/three.module.js'
import {Batch} from '../sky-paint.js'
import {markers as M,branchRatio,smooth,mix} from '../sky-track.js'
import {frame,random,clearance} from './kit.js'
import {mold,noise} from './peak-land.js'
import {slot} from './canyon-land.js'
const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2
export const noodle=0xffd98a,noodle2=0xf6bf62,nori=0x1f3a2b,white=0xfff8ea,pinky=0xff6f9c,chilli=0xe2321f,leaf=0x3f8f3c,pork=0xe79a7c,yolk=0xffa51f,wood=0x9a5d34,dark=0x54301f
export const orb=new T.SphereGeometry(1,20,14),wheel=new T.CylinderGeometry(1,1,1,28),ring=new T.TorusGeometry(1,.1,6,32)
export const ball=new T.SphereGeometry(1,8,6),grain=new T.SphereGeometry(1,6,4),bead=new T.OctahedronGeometry(1,0)
bead.setIndex([...Array(bead.attributes.position.count).keys()])

// A round tube through a list of points. r is a number or a function of 0..1.
const A=new T.Vector3(),B=new T.Vector3(),N=new T.Vector3(),W=new T.Vector3(),color=new T.Color(),P=new T.Vector3()
export function pipe(b,c,points,r,sides=6,closed=false){
 const n=points.length,base=b.p.length/3
 color.set(c)
 for(let i=0;i<n;i++){
  const p=points[i],q=points[closed?(i+1)%n:min(n-1,i+1)],o=points[closed?(i+n-1)%n:max(0,i-1)]
  A.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]).normalize()
  N.set(abs(A.y)>.9?1:0,abs(A.y)>.9?0:1,0);B.crossVectors(A,N).normalize();N.crossVectors(B,A)
  const k=typeof r==='function'?r(i/(n-1)):r
  for(let j=0;j<sides;j++){
   const a=j/sides*TAU
   W.copy(N).multiplyScalar(cos(a)).addScaledVector(B,sin(a))
   P.set(p[0]+W.x*k,p[1]+W.y*k,p[2]+W.z*k).applyMatrix4(b.base);W.transformDirection(b.base)
   b.p.push(P.x,P.y,P.z);b.n.push(W.x,W.y,W.z);b.c.push(color.r,color.g,color.b);b.uv.push(j/sides,i/4)
  }
 }
 for(let i=0;i<(closed?n:n-1);i++)for(let j=0;j<sides;j++){
  const u=base+i*sides,v=base+(i+1)%n*sides,k=(j+1)%sides
  b.indices.push(u+j,u+k,v+j,u+k,v+k,v+j)
 }
}
// A closed wavy loop of noodle around the y axis.
export const coil=(r,y,wave,count,phase=0,n=36)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r+wave*.5*sin(a*count+phase);return [cos(a)*k,y+wave*.45*sin(a*(count+1)+phase*2),sin(a)*k]})

// Stone stacks. outline wobbles the circle, profile is [radius,height] pairs.
function stack(profile,seed,sides=18,stretch=1){
 const out=a=>1+.13*sin(a*2+seed)+.09*sin(a*3+seed*2.3)+.06*sin(a*5+seed*4.1)+.03*sin(a*9+seed)
 return b=>{
  const at=(i,a)=>{const [r,y]=profile[i],k=r*out(a)*(1+.05*sin(a*7+y*1.3+seed));return [cos(a)*k*stretch,y,sin(a)*k]}
  for(let i=1;i<profile.length;i++)for(let j=0;j<sides;j++){const a=j/sides*TAU,c=(j+1)/sides*TAU;b.quad(0xffffff,at(i-1,c),at(i-1,a),at(i,a),at(i,c))}
  const top=profile.at(-1),last=profile.length-1
  for(let j=0;j<sides;j+=2){const a=j/sides*TAU;b.quad(0xffffff,[0,top[1]+.02,0],at(last,a+TAU*2/sides),at(last,a+TAU/sides),at(last,a))}
 }
}
const low=(x,y)=>min(1.05,.72+y*.02)
// Three sizes of butte: squat table, tall tower, twin-waisted hoodoo.
export const tables=[1.3,4.4].map(s=>mold(stack([[17,-6],[13.4,3],[11.6,5],[11.9,8.6],[10.4,9],[10,14],[10.9,14.6],[10.5,17.5],[9.1,18],[8.8,23],[9.6,23.4],[9.4,25.4],[8.6,26]],s,20,1.25),low))
export const towers=[2.2,5.9].map(s=>mold(stack([[11,-6],[7.6,4],[6.1,7],[6.4,11],[5.3,11.6],[5,20],[5.7,20.6],[5.5,24],[4.5,24.6],[4.3,33],[5.1,33.6],[4.9,36.4],[4.2,37]],s,16),low))
export const hoodoos=[.7,3.3].map(s=>mold(stack([[3.6,-3],[2.3,1.6],[1.5,3],[1.9,4.4],[1.3,5],[1.05,7.6],[1.7,8.2],[1.5,9.6],[1,10],[.9,11.6]],s,12),low))
export const boulders=[1.9,7.1].map(s=>mold(stack([[1,-.5],[1.2,.1],[1.08,.62],[.72,1],[.3,1.12]],s,10)))

// Toppings, sized for a table (r 9), a tower (r 4.4) or a hoodoo (r 1.2).
function draped(r,seed){
 return b=>{
  // A sheet of seaweed folded over the top, with torn flaps.
  const n=20,y=(a,k)=>k?-r*(.28+.24*abs(sin(a*2.5+seed))+.1*sin(a*7+seed)):0,at=(a,k)=>{const e=r*(1.06+.1*sin(a*2+seed)+.07*sin(a*3+seed*2.3))*(k===2?1.05:1);return [cos(a)*e,k===2?y(a,1):.5,sin(a)*e]}
  for(let j=0;j<n;j++){const a=j/n*TAU,c=(j+1)/n*TAU,tone=j%3?nori:0x2d5039;b.quad(0x2f5840,[0,.9,0],at(c,1),at(a,1),[0,.9,0]);b.quad(tone,at(c,2),at(a,2),at(a,1),at(c,1))}
 }
}
export const swirl=(b,x,y,z,r,t,yaw=0,lie=0)=>{
 // A slice of naruto: scalloped white disc with a pink spiral on both faces.
 const keep=b.base.clone();b.base.multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeRotationX(lie))
 const n=30,e=i=>r*(1+.055*cos(i/n*TAU*10)),at=(i,h)=>{const a=i/n*TAU;return [cos(a)*e(i),sin(a)*e(i),h]}
 for(let i=0;i<n;i++){
  b.quad(i%4<2?0xffb9cc:white,at(i,-t/2),at(i+1,-t/2),at(i+1,t/2),at(i,t/2))
  b.quad(white,[0,0,t/2],at(i,t/2),at(i+1,t/2),[0,0,t/2]);b.quad(white,[0,0,-t/2],at(i+1,-t/2),at(i,-t/2),[0,0,-t/2])
 }
 for(const s of [-1,1]){const h=s*(t/2+r*.012),m=22,q=(i,w)=>{const u=i/m,a=.4+u*TAU*2.15,k=r*(.06+.72*u)+w*r*.072*min(1,(1-u)*6);return [cos(a)*k*s,sin(a)*k,h]};for(let i=0;i<m;i++)b.quad(pinky,q(i,-1),q(i+1,-1),q(i+1,1),q(i,1))}
 b.base.copy(keep)
}
export function halfEgg(b,x,y,z,r,rx=0,ry=0,rz=0){
 const keep=b.base.clone();b.base.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z))
 b.mesh(dome,0xf7e3c4,0,0,0,r,-r*.9,r*1.22);b.mesh(wheel,0xffffff,0,r*.02,0,r,r*.05,r*1.22);b.mesh(orb,yolk,0,r*.03,-r*.08,r*.56,r*.16,r*.58);b.mesh(orb,0xffd24a,-r*.15,r*.13,-r*.2,r*.2,r*.07,r*.16)
 b.base.copy(keep)
}
const dome=new T.SphereGeometry(1,22,10,0,TAU,0,PI/2)
const nest=(r,s)=>b=>{for(let k=0;k<4;k++)pipe(b,k%2?noodle:noodle2,coil(r*(.98-k*.2),r*(.12+k*.15),r*.14,5+k%3,s+k*1.7,30),r*.1,5,true)}
const rice=(r,s)=>b=>{for(let i=0;i<30;i++){const a=i*2.4,k=Math.sqrt(i/30);b.mesh(grain,i%4?white:0xffe9cf,cos(a)*r*k*1.02,r*.34*(1-k*k)+.1*sin(i*3+s),sin(a)*r*k*1.02,r*.17,r*.15,r*.17,0,a)}b.mesh(orb,0xd9263c,0,r*.5,0,r*.2,r*.18,r*.2)}
export const caps=[1,2.4].map(s=>mold(draped(1,s)))
export const nests=[1,2.2].map(s=>mold(b=>{nest(.9,s)(b);swirl(b,.18,.95,0,.5,.13,s)}))
export const ricecaps=[1,2].map(s=>mold(rice(1,s)))
export const eggcap=mold(b=>halfEgg(b,0,.62,0,.95,.35,0,.12))
export const naruto=[mold(b=>swirl(b,0,.95,0,1,.5)),mold(b=>swirl(b,0,.24,0,1,.5,.4,PI/2-.14))]
export const meatball=mold(b=>{b.mesh(ball,0x9a4f26,0,.9,0,1,.95,1);b.mesh(dome,0x6b2c14,0,1.02,0,.99,.9,.99);for(let i=0;i<9;i++){const a=i*2.4,k=.25+.06*i;b.mesh(bead,white,cos(a)*k,1.02+.86*Math.sqrt(1-k*k),sin(a)*k,.07,.04,.05)}})

// A chilli pepper growing upwards from a point, a little bent.
function pepper(b,x,y,z,h,r,lean,c=chilli){
 const pts=Array.from({length:6},(_,i)=>{const t=i/5;return [x+lean*t*t*h*.5,y+t*h,z+.06*h*sin(t*4)]})
 pipe(b,c,pts,t=>r*Math.sqrt(max(0,1-t**2.6))*(t<.12?.8+t*1.6:1)+.02,h>1.5?6:4)
 b.mesh(h>1.5?grain:bead,leaf,x,y,z,r*1.12,r*.5,r*1.12)
}
const arm=(b,a,y,out,h,r,c)=>{const x=cos(a)*out,z=sin(a)*out;pipe(b,0x4e9a3f,[[0,y,0],[x*.55,y-.15,z*.55],[x*.95,y+.1,z*.95],[x,y+.8,z]],r*.72,7);pepper(b,x,y+.7,z,h,r,.12,c)}
const glowUp=(x,y)=>.66+min(.42,y*.07)
export const cacti=[
 mold(b=>{pipe(b,0x4e9a3f,[[0,-.6,0],[0,2,0],[.1,4.4,0]],t=>.95-.12*t,9);pepper(b,.1,4.2,0,3.6,.9,.1);arm(b,.3,2.2,2.1,2.6,.6,chilli);arm(b,3.5,2.9,1.9,2.2,.55,0xff7a22);for(let i=0;i<12;i++)b.mesh(bead,0xfff0b8,cos(i*2.4)*.92,.4+i*.32,sin(i*2.4)*.92,.1,.1,.1)},glowUp),
 mold(b=>{pipe(b,0x5aa845,[[0,-.5,0],[0,1.5,0],[-.1,3,0]],t=>.8-.1*t,9);pepper(b,-.1,2.8,0,2.9,.76,-.12,0xf0481f);arm(b,1.6,1.5,1.6,1.9,.5,chilli);arm(b,4.9,1.9,1.5,2.5,.52,chilli);arm(b,3.1,1.1,1.5,1.4,.45,0xffb32a)},glowUp)
]
export const pepperBush=mold(b=>{for(let i=0;i<5;i++){const a=i*2.4,r=.25+.12*i;pepper(b,cos(a)*r,0,sin(a)*r,.9+.25*(i%3),.2,cos(a)*.7,[chilli,0xff8a22,0x6fb63e][i%3])}},(x,y)=>.75+y*.3)
// Spring onion tufts take the place of desert grass.
export const scallion=mold(b=>{for(let i=0;i<7;i++){const a=i*2.4,l=.5+.08*i,h=1.1+.3*(i%3);pipe(b,i%3?0x6cb33c:0x9ccf52,[[cos(a)*.12,-.1,sin(a)*.12],[cos(a)*l*.4,h*.6,sin(a)*l*.4],[cos(a)*l,h,sin(a)*l]],t=>.11-.06*t,3)}},(x,y)=>.7+y*.28)
export const skull=mold(b=>{
 // A prawn tail left by the side of the road.
 for(let i=0;i<5;i++)b.mesh(ball,i%2?0xffa37a:0xff7f55,0,.5+.34*sin(i*.55),i*.5-1,.62-.07*i,.55-.06*i,.42,-.3)
 for(const s of [-1,1])b.mesh(ball,0xe8432f,s*.42,.62,1.55,.4,.12,.75,0,s*.45)})

// The slot canyon: two carved walls which swing in and out, close over the
// car in places and catch the evening sun on their upper lips.
const bulge=(i,y,d)=>1.5*sin(i*.33+y*.19+d*1.3)+1.1*sin(i*.17-y*.31+d*4)+.5*sin(i*.9+y*.6)
export function buildSlot(stage,land,stone,matte){
 const [a,b]=slot(),rows=Math.round((b-a)*branchRatio/3.2),cols=15,lit=new T.Color(),warm=new T.Color(0xffc48a),cool=new T.Color(0xe8a08c),plan=[]
 for(const d of [1,-1]){
  const p=[],c=[],ix=[]
  for(let i=0;i<=rows;i++){
   const s=a+(b-a)*i/rows,f=frame(s,true),mouth=max(0,1-min(i,rows-i)/4),l=Math.hypot(f.lx,f.lz)
   const spot=(e,y)=>[f.x+f.lx/l*e*d,y,f.z+f.lz/l*e*d],rim=spot(18,0),top=max(f.y+17,land.y(rim[0],rim[2])+.6)
   if(d>0)plan.push([s,f,top])
   for(let j=0;j<=cols;j++){
    let e,y
    if(j>cols-3){e=j===cols?21:14+mouth*3;y=j===cols?top-2.5:top}
    else{
     const t=j/(cols-3);y=mix(f.y-3.4,top-1.2,t)
     const h=y-f.y,lean=smooth((h-9)/8)*(2.6+1.6*sin(i*.21+d))
     // Never closer than the chase camera needs.
     e=max(h<12.5?8.1:4.6,9.4+bulge(i,y,d)-lean)+mouth*(2+t*4)
    }
    // The lip gives way where the mesa road runs close by.
    if(e>11)for(let n=0;n<8&&clearance(...spot(e,y))<1.6;n++)e-=1.5
    p.push(...spot(e,y))
    const t=j/cols;lit.copy(cool).lerp(warm,smooth(t*1.25)).multiplyScalar(1.75-.5*t);c.push(lit.r,lit.g,lit.b)
    if(i<rows&&j<cols){const n=i*(cols+1)+j;ix.push(...(d>0?[n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1]:[n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2]))}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
  const o=new T.Mesh(g,stone);o.name='Slot wall';o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
 }
 // Noodles and one lost pair of chopsticks span the gap above.
 const q=new Batch(stage.root,matte),r=random(61)
 plan.forEach(([s,f,top],i)=>{
  if(i<3||i>rows-3||i%5)return
  const l=Math.hypot(f.lx,f.lz),at=(e,y,z=0)=>[f.x+f.lx/l*e+f.fx*z,y,f.z+f.lz/l*e+f.fz*z];q.origin()
  for(let k=0;k<4;k++){const z=k*.8-1.2,sag=1.6+r()*2.2,h=top-1-r();pipe(q,k%2?noodle:noodle2,Array.from({length:11},(_,n)=>{const u=n/5-1;return at(u*13,max(f.y+13,h-sag*(1-u*u)+.25*sin(n*2+k)),z+.4*sin(n*1.3+k))}),.34,6)}
  if(i%10===5)for(const k of [-1,1])pipe(q,k>0?0xc8321f:0xa82418,[at(-16,top+1,k*1.3),at(16,top+2.4,k*.8)],t=>.75-.35*t,8)
 })
 q.finish('Slot noodles')
}
