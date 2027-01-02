// Blossoms, bamboo and pond plants of Sakura Shrine, as molds for the Grove.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {random} from './kit.js'
import {mold} from './peak-land.js'
const {sin,cos,PI,sqrt,hypot,min,max}=Math
// One smooth lumpy ball from a faceted solid, with shared corners.
function puff(detail,seed){
 const g=new T.IcosahedronGeometry(1,detail),q=g.attributes.position,at=new Map(),p=[],ix=[]
 for(let i=0;i<q.count;i++){
  const v=[q.getX(i),q.getY(i),q.getZ(i)],k=v.map(n=>Math.round(n*1e3)).join()
  if(!at.has(k)){
   const [x,y,z]=v,s=.93+.13*sin(x*6.1+seed)*sin(y*5.3+2)*sin(z*5.9+seed)+.07*sin(x*3+z*4.4+seed)
   at.set(k,p.length/3);p.push(x*s,y*s,z*s)
  }
  ix.push(at.get(k))
 }
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3))
 o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));o.setIndex(ix);o.computeVertexNormals();return o
}
const soft=puff(2,1),round=puff(1,2),tuft=puff(0,3)
// Painted leaves: dabs of blossom over every crown, and light shining through.
export function leafMaterial(){
 const dabs=canvasTexture(256,256,(c,w)=>{
  const r=random(5);c.fillStyle='#808080';c.fillRect(0,0,w,w)
  for(let i=0;i<1500;i++){
   const x=r()*w,y=r()*w,s=3+r()*6,v=Math.floor(70+r()*185);c.fillStyle='rgb('+v+','+v+','+v+')'
   for(const a of [-w,0,w])for(const b of [-w,0,w]){if(x+a<-9||x+a>w+9||y+b<-9||y+b>w+9)continue;c.beginPath();c.ellipse(x+a,y+b,s,s*.62,r()*3,0,7);c.fill()}
  }
 })
 dabs.colorSpace=T.NoColorSpace
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide})
 m.name='Blossom paint';m.userData.maps=[dabs];m.customProgramCacheKey=()=>'sakura leaves'
 m.onBeforeCompile=s=>{
  s.uniforms.dabs={value:dabs}
  s.vertexShader='varying vec3 vSpot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSpot=position;')
  s.fragmentShader='uniform sampler2D dabs; varying vec3 vSpot;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float rosy=smoothstep(.06,.25,diffuseColor.r-diffuseColor.g)*smoothstep(.2,.4,diffuseColor.b);
    float dab=texture2D(dabs,vec2(vSpot.x+vSpot.z*.7,vSpot.y+vSpot.z*.45)*.085).r*.6+texture2D(dabs,vec2(vSpot.z-vSpot.x*.6,vSpot.y*.9+vSpot.x*.3)*.19).r*.4;
    diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.36*dab),mix(diffuseColor.rgb*vec3(.97,.76,.86),mix(diffuseColor.rgb,vec3(1.,.93,.96),.55),smoothstep(.4,.62,dab)),rosy);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*(.06+.25*rosy);`)
 }
 return m
}
const cane=new T.CylinderGeometry(1,1,1,6,1,true)
const up=new T.Vector3(0,1,0),d=new T.Vector3(),q=new T.Quaternion()
const stick=(b,c,A,B,r)=>{d.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const l=d.length();q.setFromUnitVectors(up,d.normalize());b.mesh(cane,c,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,r,l,r,0,0,0,q)}
const bark=0x6e4640
const shadeBlossom=(low,tall)=>(x,y,z,n)=>{
 if(y<low&&hypot(x,z)<tall*.24)return 1
 const k=min(1,max(0,n*.5+.5))*.6+min(1,max(0,(y-low)/(tall-low)))*.4
 return [.88+.16*k,.62+.52*k,.73+.38*k]
}
// A cherry tree 11 high. near ones carry loose sprigs, which break the outline.
const cherry=(seed,colors,near)=>mold(b=>{
 const r=random(seed*97+11),lean=seed%2?1:-1
 stick(b,bark,[0,-.8,0],[.4*lean,2.2,.2],.62);stick(b,bark,[.4*lean,2,.2],[.1,4,-.1],.46)
 const at=[[0,8.9,0,2.9,2],[-3.5,7,.8,2.5,1.5],[3.6,7.3,-.7,2.6,1.6],[.8,6.9,3.2,2.4,1.45],[-.7,7.2,-3.3,2.4,1.5],[1.7,10.2,.5,1.8,1.3],[-2,9,1.9,1.9,1.3]]
 at.slice(1,5).forEach(([x,y,z])=>stick(b,bark,[.2*lean,2.9,.1],[x*.85,y-.9,z*.85],.27))
 at.forEach(([x,y,z,w,h],i)=>{
  b.mesh(near&&(i===0||i>4)?soft:round,colors[(i+seed)%colors.length],x,y,z,w,h,w,0,i*1.3+seed)
  if(near)for(let k=0;k<3;k++){const a=r()*6.28,e=(r()-.35)*1.1,q=.35+r()*.4;b.mesh(tuft,colors[(i+k)%colors.length],x+cos(a)*cos(e)*w*1.02,y+sin(e)*h*1.02,z+sin(a)*cos(e)*w*1.02,q*1.3,q,q*1.3,0,a)}
 })
},shadeBlossom(4.8,11))
// A tree for the hills: three clumps on a stick. flat ones are mere specks.
const speck=(colors,lump,tall=1)=>mold(b=>{
 stick(b,bark,[0,-.8,0],[.1,7.4*tall,0],.5)
 for(const [i,[x,y,z,w,h]] of [[-1.9,6.9,.9,3.2,1.9],[2.1,7.1,-.8,3.2,2],[.2,8.9,.1,3,2.1]].entries())b.mesh(lump,colors[i%colors.length],x,y*tall,z,w,h*tall,w,0,i*1.7)
},shadeBlossom(4.6,11))
const rose=[0xff9ec2,0xffb5d1,0xff8fb8],milk=[0xffc4da,0xffd7e6,0xffb0cd],deep=[0xf77fae,0xff93ba,0xf06ca0]
export const cherries=[cherry(0,rose,true),cherry(1,milk,true),cherry(2,deep,true)],hillCherries=[rose,milk,deep].map(c=>speck(c,round)),farCherries=[rose,milk,deep].map(c=>speck(c,tuft))
// Fresh round trees and a slim pine give the pink something to stand against.
const green=(seed,colors)=>mold(b=>{
 stick(b,0x6b4a35,[0,-.8,0],[.2,4.4,0],.5)
 for(const [i,[x,y,z,w,h]] of [[0,7.6,0,3.2,2.7],[-2.2,5.9,.7,2.2,1.7],[2.3,6.2,-.5,2.3,1.8],[.4,5.7,2.3,2,1.5],[.6,9.6,.3,2,1.7]].entries())b.mesh(round,colors[(i+seed)%2],x,y,z,w,h,w,0,i+seed)
},(x,y,z,n)=>y<4?1:.66+.24*(n*.5+.5)+.3*min(1,max(0,(y-5)/6)))
export const greens=[green(0,[0x6cc24e,0x85d158]),green(1,[0x4fae55,0x63bd58])]
export const hillGreens=[[0x6cc24e,0x85d158],[0x4fae55,0x63bd58],[0x3f9a5a,0x56ad5c]].map(c=>speck(c,round)),farGreens=[[0x6cc24e,0x85d158],[0x4fae55,0x63bd58],[0x3f9a5a,0x56ad5c]].map(c=>speck(c,tuft))
const pad=new T.SphereGeometry(1,8,4,0,PI*2,0,PI/2)
export const pine=mold(b=>{
 stick(b,0x7a4a36,[0,-1,0],[1.2,3.4,0],.5);stick(b,0x7a4a36,[1.2,3.2,0],[-.2,8.6,.4],.38)
 for(const [x,y,z,w] of [[3.2,4.4,.4,2.5],[-2.5,5.5,-.5,2.5],[1.5,7,1.2,2.2],[-.3,8.7,.3,2.4]]){stick(b,0x7a4a36,[.6,y-1,.2],[x,y,z],.2);b.mesh(pad,0x2f8a55,x,y,z,w,1.1,w*.9)}
},(x,y,z,n)=>.8+.3*max(0,n))
// Bamboo: four tall canes with pale joints, bowing under feathery tops.
const grove=seed=>mold(b=>{
 const r=random(seed+3)
 for(let i=0;i<4;i++){
  const a=i*2.4+seed,e=1.7*sqrt(i+.4)*.9,x=cos(a)*e,z=sin(a)*e,h=17+r()*6,bow=1.2+r()*1.8,w=.3+r()*.12,tone=[0x86c94a,0x6fb63f,0xa3d65b][i%3]
  const at=t=>[x+cos(a)*bow*t*t*t,h*t-.6,z+sin(a)*bow*t*t*t]
  for(let k=0;k<5;k++){stick(b,tone,at(k/5),at((k+1)/5),w*(1-k*.08));if(k<4)stick(b,0xdff0a4,at((k+.955)/5),at((k+1)/5),w*1.14*(1-k*.08))}
  for(let k=0;k<11;k++){
   const o=at(.56+k*.042),f=a+k*2.4,l=2.1+r()*1.5,u=cos(f),v=sin(f),n=.42,y=o[1]+.5
   b.quad(k%2?0x77c445:0x9bdc5a,[o[0]-v*n,y,o[2]+u*n],[o[0]+v*n,y+.1,o[2]-u*n],[o[0]+u*l+v*n*.7,y-l*.42,o[2]+v*l-u*n*.7],[o[0]+u*l-v*n*.7,y-l*.46,o[2]+v*l+u*n*.7])
  }
 }
},(x,y)=>.6+.022*y)
export const bamboos=[grove(0),grove(1)]
// A fresh shoot for the foot of the grove.
const cone=new T.ConeGeometry(1,1,7)
export const shoot=mold(b=>{for(let i=0;i<5;i++)b.mesh(cone,i%2?0xa8793f:0x7d5a33,0,.5+i*.42,0,.62-i*.1,1.1,.62-i*.1,0,i*.5);b.mesh(cone,0x9fd35a,0,2.9,0,.16,.8,.16)})
// Lily pads with a notch, some with an open lotus.
const leaf=(()=>{const g=new T.CircleGeometry(1,14,.25,5.8);g.rotateX(-PI/2);return g})(),petal=new T.ConeGeometry(1,1,4)
const lily=flower=>mold(b=>{
 b.mesh(leaf,0x4fae52,0,.06,0,1,1,1);b.mesh(leaf,0x86d166,0,.09,0,.74,1,.74)
 if(flower)for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=i*PI*2/7+k*.45,e=.34-.14*k;b.mesh(petal,k?0xffd9e8:0xff8fbd,cos(a)*e+.1,.26+k*.1,sin(a)*e,.1,.5,.16,.0,-a,-.9+k*.4)}
 if(flower)b.dot(0xffcf3f,.1,.34,0,.11)
})
export const lilies=[lily(false),lily(true)]
// Irises stand in the shallows.
export const iris=mold(b=>{
 for(let i=0;i<7;i++){const a=i*2.4,e=.45*sqrt(i),x=cos(a)*e,z=sin(a)*e,h=1.5+i%3*.4;b.quad(i%2?0x4fa84a:0x6cc054,[x-.1,0,z],[x+.1,0,z],[x+.25+cos(a)*.5,h,z+sin(a)*.5],[x+.2+cos(a)*.5,h,z+sin(a)*.5])}
 for(let i=0;i<3;i++){const a=i*2.1,x=cos(a)*.6,z=sin(a)*.6,y=2+i*.3;b.quad(0x5aa84c,[x-.05,0,z],[x+.05,0,z],[x+.05,y,z],[x-.05,y,z]);for(let k=0;k<4;k++)b.mesh(tuft,k%2?0x8d6bea:0xb79cff,x+cos(k*1.57)*.2,y+(k%2)*.16,z+sin(k*1.57)*.2,.24,.2,.24)}
})
// The old cherry tree. Its crown is a roof over the whole coil, so the lowest
// boughs stay well above the highest road. Works in metres from its foot.
export function oldTree(wood,pink,{reach=70,floor=46}={}){
 const r=random(400),tip=(a,e,y)=>[cos(a)*e,y,sin(a)*e]
 const limb=(c,points,r0,r1)=>{for(let i=1;i<points.length;i++){const k=(i-.5)/(points.length-1);wood.rod(c,points[i-1],points[i],r0+(r1-r0)*k);wood.mesh(tuft,c,...points[i],...[1,1,1].map(()=>(r0+(r1-r0)*k)*1.04))}}
 // Gnarled trunk: eleven strands wound around each other, roots and all.
 for(let i=0;i<11;i++){
  const a=i/11*PI*2,pts=[];for(let k=0;k<=9;k++){const t=k/9,e=(3.2+5*max(0,1-t*3.6)**1.7)*(1+.12*sin(i*2.1+k));pts.push(tip(a+t*1.9+.16*sin(k+i),e,-2+t*(floor-3)))}
  limb(i%3?0x75483f:0x87564a,pts,2.5,1.7)
 }
 for(let i=0;i<15;i++){const a=i/15*6.283+.2,l=12+r()*9;limb(0x6a4139,[tip(a,6,4.5),tip(a+.1,9.5,1.8),tip(a+.2,l,.2),tip(a+.15,l+5,-1.6)],1.6,.5)}
 // Limbs spread like an umbrella.
 const ends=[]
 for(let i=0;i<13;i++){
  const a=i*2.4,l=reach*(.45+.5*((i*7)%13)/12),top=floor+13+r()*9
  const pts=[tip(a*.3+i,2.4,floor-9),tip(a,l*.24,floor+1),tip(a+.08,l*.55,top-3),tip(a-.05,l,top+2)];limb(0x75483f,pts,2.1,.7)
  for(const s of [-1,1])limb(0x7f5046,[pts[2],tip(a+s*.24,l*.85,top+4)],.9,.4);ends.push(pts[3])
 }
 const colors=[0xff94bd,0xffa9ca,0xffbfd7,0xff7fae,0xffcbde]
 const clump=(x,y,z,w,h,k)=>{
  pink.mesh(soft,colors[k%5],x,y,z,w,h,w,0,k*1.7)
  for(let n=0;n<11;n++){const a=r()*6.28,e=-.75+r()*1.9,s=.45+r()*.6;pink.mesh(tuft,colors[(k+n)%5],x+cos(a)*cos(e)*w,y+sin(e)*h,z+sin(a)*cos(e)*w,s*1.4,s,s*1.4,0,a)}
 }
 const N=118
 for(let i=0;i<N;i++){
  const t=(i+.5)/N,e=reach*sqrt(t),a=i*2.39996,dome=sqrt(max(0,1-(e/(reach*1.05))**2)),w=7.5+r()*4+3*dome
  clump(...[tip(a,e,floor+16+34*dome+(r()-.5)*5)].flat(),w,w*.62,i)
 }
 // A lower ring of boughs, seen from the road as a pink ceiling.
 for(let i=0;i<54;i++){const e=reach*sqrt((i+.5)/54)*.93,w=6.5+r()*3.5;clump(...tip(i*2.39996+1,e,floor+13.5+r()*3+(e<20?4:0)),w,w*.5,i+2)}
}
// Colours deepen below and brighten on top, as on the small trees.
export function bloom(batch,low,high){
 for(let i=0;i<batch.c.length;i+=3){
  const n=batch.n[i+1],k=min(1,max(0,n*.5+.5))*.6+min(1,max(0,(batch.p[i+1]-low)/(high-low)))*.4
  ;[.9+.14*k,.66+.48*k,.77+.34*k].forEach((v,j)=>{batch.c[i+j]=min(1,batch.c[i+j]*v)})
 }
}
