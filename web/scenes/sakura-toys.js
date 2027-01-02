// Gates, towers, foxes and picnic guests of Sakura Shrine. Each draw function
// works in local metres, stands on y=0 and looks along +z.
import * as T from '../vendor/three.module.js'
import {canvasTexture,ink,brass,cream} from '../sky-paint.js'
import {roof,vermilion,dark,wood,pale} from './peak-toys.js'
const {sin,cos,PI,abs}=Math
export const orb=new T.SphereGeometry(1,20,14),ball=new T.SphereGeometry(1,12,8),wheel=new T.CylinderGeometry(1,1,1,24),ring=new T.TorusGeometry(1,.1,6,24)
const bean=new T.SphereGeometry(1,11,7),disc=new T.CylinderGeometry(1,1,1,14)
const post=new T.CylinderGeometry(1,1,1,9,1,true)
export const jade=0x2f8f7c,stone=0xb6b8c0,stone2=0x92959f,plaster=0xfff1d8
// A batch turned into one shared geometry, for instancing.
export function shape(b){
 const g=new T.BufferGeometry()
 for(const [k,v,n] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(b.indices);g.computeBoundingSphere();return g
}
// One of hundreds: light enough to stand in rows, with brush marks on the
// back of both posts. w is the half width between the posts.
export function gate(b,w,h){
 for(const s of [-1,1]){
  b.mesh(post,vermilion,s*w,h/2-1.5,0,.62,h+3,.62);b.mesh(post,ink,s*w,.2,0,.78,2.6,.78)
  for(let k=0;k<5;k++){const y=h*.3+k*1.25,x=s*w,t=(k%3-1)*.1,q=(a,c,d,e)=>b.quad(0x2a1518,[x+c,a-t,-.66],[x+d,a+t,-.66],[x+d,a+t+e,-.66],[x+c,a-t+e,-.66]);q(y,-.28,.28,.18);q(y+.25,k%2?.05:-.2,k%2?.2:-.05,.55)}
 }
 b.box(vermilion,0,h*.84,0,w*2+2.6,.85,.5);b.box(ink,0,h*.93,0,.9,1.2,.44)
 const n=6,y=u=>h+1.1*abs(u)**2.4,W=w+2.3
 for(let i=0;i<n;i++){
  const u=i/n*2-1,v=u+2/n
  for(const [c,o,t,z] of [[vermilion,0,.9,.55],[ink,.88,.45,.78]]){
   const A=[u*W,y(u)+o],B=[v*W,y(v)+o]
   for(const s of [-1,1])b.quad(c,[...A,s*z],[...B,s*z],[B[0],B[1]+t,s*z],[A[0],A[1]+t,s*z])
   b.quad(c,[A[0],A[1]+t,z],[B[0],B[1]+t,z],[B[0],B[1]+t,-z],[A[0],A[1]+t,-z]);b.quad(c,[...A,-z],[...B,-z],[...B,z],[...A,z])
  }
 }
}
// Five storeys, seventy metres to the tip of the finial.
export function pagoda(b,lit){
 for(const [w,y,h,c] of [[19,-1,5,stone2],[16,2.6,2.6,stone],[14,4.6,1.6,0xcfd0d6]])b.box(c,0,y+h/2-.8,0,w*2,h,w*2)
 for(let s=0;s<4;s++)for(let i=0;i<9;i++){const a=s*PI/2;b.box(0xcfd0d6,sin(a)*(20.6-i*.75)+0,.1+i*.6,cos(a)*(20.6-i*.75),s%2?1.3:7,.7,s%2?7:1.3)}
 let y=5.4
 for(let f=0;f<5;f++){
  const w=10.2-f*1.15,h=6.2-f*.3
  b.box(plaster,0,y+h/2,0,w*2,h,w*2)
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){const x=(i/1.5-1)*w;b.cyl(vermilion,x,y+h/2,s*(w+.05),.5,h);b.cyl(vermilion,s*(w+.05),y+h/2,x,.5,h)}
   b.box(vermilion,0,y+h-.5,s*(w+.2),w*2+1.2,.8,.6);b.box(vermilion,s*(w+.2),y+h-.5,0,.6,.8,w*2+1.2)
   for(let i=0;i<9;i++){const x=(i/4-1)*(w+1);b.box(i%2?0x3b8f76:brass,x,y+h-1.25,s*(w+.9),.55,.7,1.5);b.box(i%2?0x3b8f76:brass,s*(w+.9),y+h-1.25,x,1.5,.7,.55)}
   for(const x of [-.66,0,.66]){lit.box(x?0xffe2a0:0xfff3cf,x*w,y+h*.42,s*(w+.1),w*.4,h*.5,.15);lit.box(x?0xffe2a0:0xfff3cf,s*(w+.1),y+h*.42,x*w,.15,h*.5,w*.4);for(const k of [-.1,.1]){b.box(dark,(x+k)*w,y+h*.42,s*(w+.2),.14,h*.5,.1);b.box(dark,s*(w+.2),y+h*.42,(x+k)*w,.1,h*.5,.14)}}
   b.box(vermilion,0,y+1.5,s*(w+1.9),w*2+4,.26,.26);b.box(vermilion,s*(w+1.9),y+1.5,0,.26,.26,w*2+4)
   for(let i=0;i<=8;i++){const x=(i/4-1)*(w+1.9);b.box(vermilion,x,y+.9,s*(w+1.9),.28,1.5,.28);b.box(vermilion,s*(w+1.9),y+.9,x,.28,1.5,.28)}
  }
  b.box(0x8d4a34,0,y+.1,0,w*2+4.6,.4,w*2+4.6)
  y+=h
  const e=w+6.2-f*.25
  roof(b,jade,e,e,y-.9,f===4?7:4,{top:f===4?.05:.48,lift:2.7,trim:0x1f4f4b,ridge:f===4})
  // A bell hangs from every corner.
  for(const s of [-1,1])for(const k of [-1,1]){b.rod(dark,[s*(e-.3),y+1.6,k*(e-.3)],[s*(e-.3),y+.1,k*(e-.3)],.1);b.mesh(ball,brass,s*(e-.3),y-.3,k*(e-.3),.55,.8,.55)}
  y+=f===4?6:2.5
 }
 b.cyl(brass,0,y+1,0,1.6,1.8);b.rod(brass,[0,y,0],[0,y+17,0],.36)
 for(let i=0;i<8;i++)b.mesh(ring,brass,0,y+3.4+i*1.4,0,2.2-i*.17,2.2-i*.17,2.2,PI/2)
 for(let i=0;i<4;i++)b.box(brass,0,y+15,0,.14,3,2.6,0,i*PI/4);b.oval(brass,0,y+17.4,0,.8,1.3,.8)
}
// A stone fox with a red bib. It guards a pouch of inari sushi, h tall.
export function fox(b,h=14,side=1){
 const k=h/14,o=(c,x,y,z,a,d=a,e=a,rx=0,rz=0)=>b.mesh(orb,c,x*k,y*k,z*k,a*k,d*k,e*k,rx,0,rz)
 b.box(stone2,0,.9*k,0,7.6*k,1.8*k,10*k);b.box(stone,0,2.1*k,0,6.6*k,.8*k,9*k)
 const white=0xf4f1ea,grey=0xd9d6d4
 o(white,0,4.6,-1.6,2.5,2.5,2.9);o(white,0,6.3,.2,1.9,3.2,1.9,-.25)
 for(const s of [-1,1]){
  o(grey,s*1.9,3.8,-1.3,1,1.7,2);b.rod(white,[s*.95*k,6.4*k,1.3*k],[s*1.05*k,2.6*k,2.5*k],.62*k);o(white,s*1.05,2.8,2.9,.7,.5,1)
 }
 // Head with a fine snout and tall ears.
 o(white,0,9.9,1.3,1.9,1.7,1.8);b.rod(white,[0,9.7*k,2.2*k],[0,9.1*k,4.6*k],1.15*k,true);o(0x2a2028,0,9.25,4.35,.3)
 for(const s of [-1,1]){
  b.rod(white,[s*1.05*k,10.8*k,.8*k],[s*1.65*k,13.9*k,.4*k],.82*k,true);b.rod(0xff8f86,[s*1.08*k,11.1*k,1.25*k],[s*1.58*k,13.3*k,.75*k],.42*k,true)
  for(let i=0;i<5;i++){const a=i/4*PI;b.dot(0x3a1d26,(s*.95+cos(a)*.48)*k,(10.15-sin(a)*.3)*k,2.92*k,.15*k)}
  b.box(0xe0402e,s*1.45*k,9.6*k,2.45*k,.9*k,.16*k,.12*k,0,s*.6,s*.35);b.box(0xe0402e,s*1.4*k,9.2*k,2.45*k,.8*k,.15*k,.12*k,0,s*.6,s*.1)
 }
 // Bib, bell, tail and lunch.
 b.mesh(ring,0xe0402e,0,8.1*k,.7*k,1.75*k,1.75*k,3*k,PI/2-.25);o(0xe0402e,0,7.05,1.75,1.5,1.5,.75,-.25);b.dot(brass,0,7.7*k,2.55*k,.46*k)
 for(let i=0;i<7;i++){const t=i/6;o(i>4?0xffe2b8:white,side*(2.2+1.3*sin(t*2.6)),3.6+t*7.4,-3.2-1.5*sin(t*3),1.15+.5*sin(t*PI)-(i>5?.5:0),1.5,1.2)}
 o(0xdf9a45,side*-2.1,3.6,3.3,1.15,.95,1.5);o(0xfffdf2,side*-2.1,4.1,3.3,.8,.7,1.1);o(0xffa04a,side*-2.1,4.75,3.3,.3,.15,.3)
}
// A shrine hall with a deep blue-green roof, a thick straw rope and a coin box.
export function hall(b,lit){
 b.box(stone2,0,0,0,30,3,22);b.box(stone,0,1,0,28,2.2,20)
 for(let i=0;i<6;i++)b.box(i%2?stone:0xcfd0d6,0,1.9-i*.62,11+i*1.2,12,.7,1.6)
 b.box(plaster,0,7,-1.5,20,9.6,11);b.box(0x8d4a34,0,2.4,0,24,.5,17)
 for(const x of [-10.5,-5,5,10.5]){b.cyl(vermilion,x,7,7,.75,9.8);b.cyl(ink,x,2.9,7,.95,1.2)}
 b.box(vermilion,0,11.2,7,23,1,1);for(const s of [-1,1])b.box(vermilion,s*10.2,7,-1.5,.6,9.6,11.4)
 lit.box(0xfff0c2,0,6.2,4.1,8,7,.2);for(const x of [-7,7])lit.box(0xffe2a0,x,6.8,4.1,4.6,5,.2)
 for(let i=-3;i<4;i++)b.box(dark,i*1.3,6.2,4.25,.2,7,.2);for(const y of [4.5,6.5,8.5])b.box(dark,0,y,4.25,20,.18,.16)
 roof(b,jade,16,13,11,9.5,{lift:2.8,top:.1,trim:0x1f4f4b})
 for(const s of [-1,1])for(const d of [-1,1])b.rod(brass,[s*3.6,21,0],[s*3.6+d*2.1,23.9,0],.34)
 straw(b,[-8.5,10.6,8],[8.5,10.6,8],1.7,.85)
 b.box(wood,0,3.9,8.9,4.6,2.2,2.2);for(let i=-3;i<4;i++)b.box(dark,i*.6,5.05,8.9,.24,.2,2)
 for(const x of [-1,1])for(let i=0;i<7;i++)b.mesh(ball,i%2?0xffffff:0xe0402e,x*1.2,9.5-i*.62,8.2,.34,.34,.34)
}
// Twisted rice straw with paper lightning, from a to b.
export function straw(b,A,B,sag=1.5,r=.7){
 const n=14,at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-4*sag*t*(1-t),A[2]+(B[2]-A[2])*t]
 for(let i=0;i<n;i++){const t=(i+.5)/n,p=at(t),e=at(t+.02),a=Math.atan2(e[0]-p[0],e[2]-p[2]);b.mesh(ball,i%2?0xf0d68c:0xdcb964,...p,r*(.75+.6*sin(t*PI)),r*(.75+.6*sin(t*PI)),Math.hypot(B[0]-A[0],B[2]-A[2])/n*.72,0,a+.25)}
 for(const t of [.2,.4,.6,.8]){const p=at(t);for(let k=0;k<3;k++)b.box(0xffffff,p[0]+(k%2?.35:-.1),p[1]-1.3-k*.9,p[2]+.3,.9,1,.08,0,0,.25)}
}
// A bronze temple bell hangs at y from a rope up to the beam at top.
export function bell(b,top=14){
 const g=new T.LatheGeometry([[0,4.6],[.9,4.5],[1.5,4.1],[1.75,3.3],[1.85,1.6],[2.05,.5],[2.3,0],[1.9,0]].map(([x,y])=>new T.Vector2(x,y)),22)
 b.mesh(g,0x4f9a84,0,.55,0,1,1,1);g.dispose()
 for(const [y,r] of [[1,2.16],[2.4,1.93],[4.1,1.72]])b.mesh(ring,brass,0,y,0,r,r,1.5,PI/2)
 for(let i=0;i<16;i++){const a=i*PI/8;for(let k=0;k<2;k++)b.dot(0xc9a04a,cos(a)*1.86,3.15+k*.5,sin(a)*1.86,.16)}
 for(const z of [-1,1]){b.mesh(ball,0xffd65c,0,1.75,z*1.85,.62,.62,.22);b.box(0xffd65c,0,2.9,z*1.9,1,.9,.1)}
 b.mesh(ring,brass,0,5.5,0,.62,.62,1.6);b.rod(0xe0402e,[0,6,0],[0,top,0],.2);b.rod(cream,[0,6,0],[0,6.9,0],.34)
}
const thin=new T.CylinderGeometry(1,1,1,5,1,true),up=new T.Vector3(0,1,0),along=new T.Vector3(),turn=new T.Quaternion()
export const rung=(b,c,A,B,r)=>{along.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const l=along.length();turn.setFromUnitVectors(up,along.normalize());b.mesh(thin,c,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,r,l,r,0,0,0,turn)}
// Round picnic guests, about 3.4 tall with their little legs.
const smile=(b,y,z,k=1)=>{for(const s of [-1,1]){b.dot(0x22182a,s*.52*k,y,z,.17*k,.23*k,.1);b.dot(0xffffff,s*.52*k+.06,y+.08,z+.09,.06*k);b.dot(0xff8b97,s*.92*k,y-.3*k,z-.06,.2*k,.13*k,.08)}for(let i=0;i<3;i++){const a=PI+i/2*PI;b.dot(0x7c2732,cos(a)*.24*k,y-.24*k+sin(a)*.17*k,z+.03,.08*k)}}
const limbs=(b,c,y,w)=>{for(const s of [-1,1]){rung(b,c,[s*w*.8,y,.2],[s*(w+.75),y+1.25,.5],.14);b.dot(c,s*(w+.75),y+1.3,.5,.24);rung(b,c,[s*.55,.7,.1],[s*.6,0,.4],.15);b.dot(0xe0402e,s*.6,.1,.55,.3,.2,.42)}}
// Round guests, kept light because they come in crowds.
export const guests=[
 b=>{b.mesh(bean,0xfffaf0,0,1.55,0,1.35,1,1);b.mesh(bean,0xff7f4d,0,2.35,0,1.6,.52,1.15);for(let i=-2;i<3;i++)b.box(0xffc6a0,i*.55,2.72-.06*i*i,.1,.13,.22,1.9,0,0,-.3);smile(b,1.75,.98);limbs(b,0xffd9b8,1.5,1.3)},
 b=>{b.mesh(disc,0x1f4a38,0,1.75,0,1.35,1.5,1.35,PI/2);b.mesh(disc,0xfffaf0,0,1.75,.72,1.14,.2,1.14,PI/2);b.mesh(disc,0xff6a5a,0,2.45,.8,.42,.16,.42,PI/2);smile(b,1.75,.86,.9);limbs(b,0x2f6b4c,1.6,1.3)},
 b=>{b.mesh(bean,0xfffaf0,0,1.5,0,1.35,1,1);b.box(0xffd23f,0,2.35,0,2.7,.7,1.9,0,0,.04);b.box(0x1f4a38,0,1.9,0,.5,1.8,2.1);b.dot(0xfffaf0,0,1.7,.95,1.05,.6,.2);smile(b,1.75,1.08);limbs(b,0xffe2a0,1.5,1.3)},
 b=>{for(const [y,r] of [[1,1.5],[1.7,1.3],[2.4,.95],[2.95,.55]])b.mesh(bean,0xfffaf0,0,y,0,r,.75,.85);b.box(0x1f4a38,0,.85,0,1.3,1.1,1.75);smile(b,1.95,.84);limbs(b,0xf0e6d4,1.5,1.25)}
]
// A picnic for the gang: blue sheet, lacquer boxes, tea and dumplings.
export function picnic(b,k=0){
 b.box(k%2?0xe8546a:0x3f83d6,0,.12,0,11,.14,8.5);for(let i=-2;i<3;i++)b.box(k%2?0xffc3cd:0x9cc6f5,i*2.2,.2,0,.5,.06,8.5)
 for(let i=0;i<3;i++){b.box(i%2?0xc0342c:0x2a1a22,-1.6+i*.14,.75+i*.85,.2,2.7,.8,2.7);b.box(brass,-1.6+i*.14,1.13+i*.85,.2,2.8,.08,2.8)}
 ;[0xff7f4d,0xffd23f,0xff5f6c,0xfffaf0].forEach((c,i)=>{b.mesh(bean,0xfffaf0,-2.2+i%2*1.3+.2,2.95,-.4+(i>>1)*1.2,.5,.3,.4);b.mesh(bean,c,-2.2+i%2*1.3+.2,3.15,-.4+(i>>1)*1.2,.56,.2,.44)})
 b.mesh(disc,0xf6efe4,2.4,1,.4,.62,1.7,.62);b.mesh(disc,0xf6efe4,2.4,2.1,.4,.26,.8,.26);b.box(0xe0402e,2.4,1,.95,.7,.7,.2)
 for(const [x,z] of [[1.1,2.2],[3.4,2],[3.6,-1.6]]){b.mesh(disc,0x3f8f9b,x,.5,z,.42,.62,.42);b.mesh(disc,0xa8d14a,x,.82,z,.34,.05,.34)}
 for(let i=0;i<3;i++){const x=.5+i*.5;b.rod(pale,[x,.3,-2.6],[x,2.6,-2.9],.06);[0x9bd35c,0xfff6e6,0xff9fc0].forEach((c,j)=>b.mesh(bean,c,x,1+j*.62,-2.7-j*.07,.33,.33,.33))}
}
// A lacquer lunch box as large as a house, lid leaning on its side.
export function lunch(b){
 b.box(0x7c1420,0,2.2,0,19,4.4,13);b.box(brass,0,4.2,0,19.4,.5,13.4);b.box(0x2a1116,0,4.5,0,18,.2,12);b.box(0xd8231f,0,4.6,0,.6,1,12);b.box(0xd8231f,-4.5,4.6,0,9,1,.6)
 for(let i=0;i<3;i++){const z=-4+i*4;b.mesh(orb,0xfffaf0,4.7,5.1,z,3.4,1.3,1.5);b.mesh(orb,[0xff7f4d,0xff5f6c,0xffc39a][i],4.7,6.1,z,3.8,.8,1.65);for(let j=-2;j<3;j++)b.box(0xffe0cc,4.7+j*1.3,6.75-.1*j*j,z,.25,.25,2.4,0,.3)}
 for(let i=0;i<4;i++){const x=-6.8+i%2*4.2,z=2.2+(i>>1)*2.6;b.mesh(wheel,0x1f4a38,x,5.3,z,1.5,1.9,1.3);b.mesh(wheel,0xfffaf0,x,6.3,z,1.3,.2,1.1);b.mesh(wheel,i%2?0xff6a5a:0x9bd35c,x,6.45,z,.5,.14,.5)}
 b.box(0xffd23f,-6.4,5.5,-3.2,3.4,2,3);b.box(0xffe68a,-6.4,6.6,-3.2,3.5,.2,3.1);b.mesh(orb,0xff8a5a,-2.6,5.5,-3.3,1.6,1.3,2.2);for(let i=0;i<4;i++)b.mesh(ball,0x6cc24e,-1.3-i*1.9,5,-5.6,1.1,1.3,.5)
 b.box(0x7c1420,-10.6,5.4,0,1,12.5,13,0,0,.28);b.box(brass,-11.2,5.5,0,.3,11,11.4,0,0,.28)
 for(const y of [3,5.4,7.8])b.mesh(ball,0xffb3cd,-11.5+(y-5.4)*-.28,y,(y-5.4)*1.1,.3,1.3,1.3)
}
// A red paper parasol over a felt bench.
export function parasol(b){
 b.rod(dark,[0,0,0],[0,8.4,0],.16)
 const n=14,p=(a,r,y)=>[cos(a)*r,y,sin(a)*r]
 for(let i=0;i<n;i++){const a=i/n*PI*2,z=(i+1)/n*PI*2;b.quad(i%2?0xe5392f:0xd32c28,p(a,4.6,6.6),p(z,4.6,6.6),p(z,2.8,7.5),p(a,2.8,7.5));b.quad(0xfff3e2,p(a,2.8,7.5),p(z,2.8,7.5),p(z,2.1,7.8),p(a,2.1,7.8));b.quad(i%2?0xe5392f:0xd32c28,p(a,2.1,7.8),p(z,2.1,7.8),p(z,.1,8.3),p(a,.1,8.3))}
 b.box(0xd32c28,2.2,1.5,0,5.4,.3,2.6);for(const x of [0,4.4])b.box(wood,x,.7,0,.4,1.5,2.2)
 b.mesh(wheel,0x3f8f9b,1.4,1.95,.4,.35,.6,.35);b.mesh(ball,0xff9fc0,3,1.95,.2,.4,.34,.4)
}
// A half-moon bridge over the pond, l long, walking along x.
export function moonBridge(b,l=24,h=5.5,w=3){
 const n=14,at=i=>{const u=i/n*2-1;return [u*l/2,h*(1-u*u)]}
 for(let i=0;i<n;i++){
  const [x,y]=at(i),[u,v]=at(i+1)
  b.quad(0xc98b57,[x,y,w],[u,v,w],[u,v,-w],[x,y,-w]);b.quad(0x8d4a34,[x,y-.8,-w],[u,v-.8,-w],[u,v-.8,w],[x,y-.8,w])
  for(const s of [-1,1]){b.quad(vermilion,[x,y-.8,s*w],[u,v-.8,s*w],[u,v+.1,s*w],[x,y+.1,s*w]);b.rod(vermilion,[x,y+2,s*w],[u,v+2,s*w],.2);b.rod(vermilion,[x,y+1.1,s*w],[u,v+1.1,s*w],.12);if(i%2===0){b.rod(vermilion,[x,y-.4,s*w],[x,y+2.3,s*w],.22);b.dot(brass,x,y+2.5,s*w,.34)}}
 }
}
// A glass wind chime with its paper slip, hanging from y=0.
const glass=new T.SphereGeometry(1,9,5,0,PI*2,0,PI*.62)
export function chime(b){
 rung(b,0xffffff,[0,0,0],[0,-.8,0],.04);b.mesh(glass,0xffffff,0,-1.45,0,.72,.72,.72);b.mesh(disc,0xfff0f4,0,-1.72,0,.7,.07,.7)
 rung(b,0xffffff,[0,-1.4,0],[0,-2.3,0],.04);b.box(0xfff6e6,0,-3,0,.62,1.5,.05);b.box(0xff6f9c,0,-2.8,.04,.34,.34,.04)
}
// A koi as long as a car: white with orange saddles, looking along +z.
export function koi(b){
 const rows=12,cols=9,fat=t=>.16+1.15*sin(PI*Math.min(1,t*1.02+.06))**.75*(1-.45*t)
 const P=(i,j)=>{const t=i/rows,a=j/cols*PI*2,r=fat(t);return [sin(a)*r*.86,cos(a)*r*1.05-.1,4.6-9*t]}
 const tone=(i,j)=>{const a=j/cols*PI*2,top=cos(a)>-.35;return top&&(i>1&&i<5||i>6&&i<9||i===11)&&sin(i*1.9+j)>-.75?0xff6a2b:top&&sin(i*3.1+j*2.3)>.86?0x2b2733:cos(a)<-.6?0xfff6e8:0xffffff}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)b.quad(tone(i,j),P(i,j+1),P(i,j),P(i+1,j),P(i+1,j+1))
 for(let j=0;j<cols;j++)b.quad(0xffffff,[0,-.1,5],P(0,j),P(0,j+1),[0,-.1,5])
 const fin=0xffd0b0
 for(const s of [-1,1]){
  b.quad(fin,[0,0,-4.1],[0,s*.35,-4.4],[0,s*2.1,-7],[0,s*.25,-5.9]);b.quad(fin,[s*.8,-.5,2.3],[s*.8,-.6,1.2],[s*2.6,-1.2,.3],[s*2.3,-1,1.5])
  b.quad(fin,[s*.5,-.8,-1.6],[s*.45,-.8,-2.4],[s*1.3,-1.4,-3],[s*1.2,-1.3,-2.3])
  b.dot(0x1a1420,s*.72,.25,3.75,.2,.24,.24);b.dot(0xffffff,s*.83,.34,3.84,.07);b.rod(0xffc9a0,[s*.35,-.35,4.7],[s*.85,-.95,5.1],.06)
 }
 b.quad(fin,[0,.9,1.6],[0,.85,-2],[0,1.7,-2.3],[0,2.1,.4])
}
export {roof,vermilion,dark,wood,pale}
