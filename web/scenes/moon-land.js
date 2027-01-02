// The ground below the station: one height field with craters, which drops away
// to a close round horizon. The crater road is cut into it, other roads float.
import * as T from '../vendor/three.module.js'
import {markers as M,widthAt,branchRatio,clamp,mix,smooth} from '../sky-track.js'
import {path,lowPath,random,scatter,near,clearance} from './kit.js'
const {sin,cos,PI,hypot,floor,min,max,exp}=Math
const hash=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
export function noise(x,z){
 const a=floor(x),b=floor(z),u=smooth(x-a),v=smooth(z-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
// A spot beside the road. side 1 is left of the driver, e metres past the edge.
export function beside(s,side,e,branch=false){
 const i=Math.round(branch?(s-M.fork)*branchRatio:s),list=branch?lowPath:path
 const p=list[branch?clamp(i,0,list.length-1):(i+list.length)%list.length],c=hypot(p.lx,p.lz),d=side*(widthAt(p.s,branch)+e)
 return {x:p.x+p.lx/c*d,z:p.z+p.lz/c*d,y:p.y,p,yaw:Math.atan2(-side*p.lx,-side*p.lz)}
}
// The rabbit stands on a low plateau in the middle of the crater road.
export const rabbitHill={x:10,z:-96,y:15,r:45}
// Craters below the long jumps: metre of the road, radius, depth.
const spans=()=>[[M.crater+66,27,15],[M.crater+198,29,17],[M.crater+332,27,15]]
let made
export function survey(){
 if(made)return made
 const r=random(5),holes=[],low=[]
 for(const [s,R,d] of spans()){const p=path[Math.round(s)];holes.push({x:p.x,z:p.z,R,d,main:true})}
 for(let i=0;i<path.length;i+=3){const p=path[i];if(p.y<30)low.push({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz,s:i,half:widthAt(i)})}
 // Large old craters first, then many small ones on top of them.
 for(let i=0;i<330;i++){
  const big=i<26,a=r()*2*PI,q=big?150+r()*560:60+r()**1.4*520,x=10+q*cos(a),z=-96+q*sin(a),R=big?34+r()*58:5+r()*r()*24
  if(hypot(x-rabbitHill.x,z-rabbitHill.z)<rabbitHill.r+R+8)continue
  if(low.some(p=>hypot(p.x-x,p.z-z)<R*1.25+p.half+4))continue
  holes.push({x,z,R,d:R*(big?.3:.36)*(.7+.5*r())})
 }
 for(let i=0;i<70;i++){
  const a=r()*2*PI,q=54+r()*70,x=10+q*cos(a),z=-96+q*1.05*sin(a),R=3+r()*8
  if(low.some(p=>hypot(p.x-x,p.z-z)<R*1.3+p.half+3))continue
  holes.push({x,z,R,d:R*.34})
 }
 const bowl=(h,x,z)=>{
  const q=hypot(x-h.x,z-h.z)/h.R
  if(q>1.9)return 0
  return q<1?h.d*(.24*q**4-(1-q*q)*.95):h.d*.24*exp(-(((q-1)*3.2)**2))
 }
 const raw=(x,z)=>{
  const q=hypot(x-10,z+96)
  let h=mix(3,-26,smooth((q-150)/90))-q*q/8600
  h+=(noise(x/70+4,z/70)-.5)*13*smooth((q-60)/60)+(noise(x/21,z/21+8)-.5)*3.4+smooth((q-330)/300)*46*noise(x/130+2,z/130)**2
  return h
 }
 const height=(x,z)=>{
  let h=raw(x,z),e=1e9,deck=0,zone=0
  for(const p of low){
   const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)-p.half
   if(d<e){const c=hypot(p.lx,p.lz);e=d;deck=p.y+p.ly*clamp((dx*p.lx+dz*p.lz)/(c*c),-p.half-2,p.half+2)}
  }
  if(e<60)h=mix(h,deck-2.3,1-smooth((e-3)/34))
  const k=hypot(x-rabbitHill.x,z-rabbitHill.z)
  h=mix(h,rabbitHill.y,1-smooth((k-rabbitHill.r)/22))
  for(const c of holes){const v=bowl(c,x,z);if(v){h+=v;if(c.main)zone=1}}
  if(e<30)h=min(h,deck-2.1+max(0,e-3)*.55)
  return h
 }
 const axis=(lo,hi,step,end)=>{
  const mid=[],before=[],after=[]
  for(let v=lo;v<=hi;v+=step)mid.push(v)
  for(let v=lo,d=step;v>-end;){d*=1.15;v-=d;before.unshift(v)}
  for(let v=mid.at(-1),d=step;v<end;){d*=1.15;v+=d;after.push(v)}
  return [...before,...mid,...after]
 }
 const X=axis(-170,190,3.6,1350),Z=axis(-300,110,3.6,1450),nx=X.length,nz=Z.length,Y=new Float32Array(nx*nz)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)Y[j*nx+i]=height(X[i],Z[j])
 const find=(a,v)=>{let l=0,r=a.length-2;while(l<r){const m=l+r+1>>1;if(a[m]<=v)l=m;else r=m-1}return l}
 const y=(x,z)=>{
  const i=find(X,x),j=find(Z,z),u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1),n=j*nx+i
  return u+v<1?Y[n]+(Y[n+1]-Y[n])*u+(Y[n+nx]-Y[n])*v:Y[n+nx+1]+(Y[n+nx]-Y[n+nx+1])*(1-u)+(Y[n+1]-Y[n+nx+1])*(1-v)
 }
 return made={X,Z,Y,nx,nz,y,holes,spans:spans()}
}
export function buildLand(stage,land){
 const {X,Z,Y,nx,nz,holes}=land,pale=new T.Color(0xf0e8dc),dust=new T.Color(0xb9b0b4),floor_=new T.Color(0x77708f),warm=new T.Color(0xf7e2bb),c=new T.Color()
 const p=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),nrm=new Float32Array(nx*nz*3)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const n=j*nx+i,x=X[i],z=Z[j],a=max(0,i-1),b=min(nx-1,i+1),e=max(0,j-1),f=min(nz-1,j+1)
  p.set([x,Y[n],z],n*3)
  const gx=(Y[j*nx+b]-Y[j*nx+a])/(X[b]-X[a]),gz=(Y[f*nx+i]-Y[e*nx+i])/(Z[f]-Z[e]),l=1/hypot(gx,gz,1)
  nrm.set([-gx*l,l,-gz*l],n*3)
  c.copy(dust).lerp(pale,clamp(.25+.9*noise(x/46+9,z/46)*.8+.35*(noise(x/9,z/9)-.5),0,1)).lerp(warm,.3*noise(x/90,z/90+3))
  // Bowls keep violet shade, rims catch the light.
  for(const h of holes){
   const q=hypot(x-h.x,z-h.z)/h.R
   if(q<1)c.lerp(floor_,.62*(1-q**3));else if(q<1.3)c.lerp(pale,.5*(1-(q-1)/.3))
  }
  col.set([c.r,c.g,c.b],n*3)
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0});material.name='Moon dust'
 const P=new T.BufferAttribute(p,3),C=new T.BufferAttribute(col,3),N=new T.BufferAttribute(nrm,3),uv=new T.BufferAttribute(new Float32Array(nx*nz*2),2)
 // Six tiles share the same vertices.
 const cx=[0,nx>>1,nx-1],cz=[0,floor(nz/3),floor(nz*2/3),nz-1]
 for(let u=0;u<2;u++)for(let v=0;v<3;v++){
  const ix=[],box=new T.Box3(),q=new T.Vector3()
  for(let j=cz[v];j<cz[v+1];j++)for(let i=cx[u];i<cx[u+1];i++){const n=j*nx+i;ix.push(n,n+nx,n+1,n+1,n+nx,n+nx+1);box.expandByPoint(q.fromBufferAttribute(P,n))}
  const g=new T.BufferGeometry();g.setAttribute('position',P);g.setAttribute('color',C);g.setAttribute('normal',N);g.setAttribute('uv',uv);g.setIndex(ix)
  g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const o=new T.Mesh(g,material);o.name='Lunar ground';o.receiveShadow=true;o.castShadow=false;o.matrixAutoUpdate=false;stage.root.add(o)
 }
}
// Rounded boulders on the ground, and a belt of rocks adrift around the station.
export function rocks(stage,land){
 const r=random(31),make=(seed,rough,fine)=>{
  const g=new T.IcosahedronGeometry(1,fine),p=g.attributes.position,v=new T.Vector3()
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+rough*(noise(v.x*1.7+seed,v.y*1.7+v.z*1.3+seed)-.5)+rough*.4*(noise(v.z*3.3+seed,v.x*3.1-v.y*2)-.5);p.setXYZ(i,v.x*k*1.15,v.y*k*.86,v.z*k)}
  g.computeVertexNormals();const n=p.count,ix=[];for(let i=0;i<n;i++)ix.push(i);g.setIndex(ix);return g
 }
 const stone=new T.MeshStandardMaterial({roughness:.94,metalness:0,flatShading:true});stone.name='Moon rock'
 const shapes=[1,2].map(n=>[make(3,1,n),make(8,.8,n)]),ground=[[],[]],air=[[],[]],tones=[0xcdc4c6,0xaea5b4,0xe4d8c6,0x8f879f]
 for(let i=0;i<900&&ground[0].length+ground[1].length<330;i++){
  const close=i%3>0,s=M.crater-20+r()*(M.home+170-M.crater),q=close?beside(s,r()<.5?1:-1,4+r()*r()*40):{x:10+(r()-.5)*560,z:-96+(r()-.5)*620}
  const y=land.y(q.x,q.z),k=.5+r()*r()*(close?3.2:7)
  if(hypot(q.x-rabbitHill.x,q.z-rabbitHill.z)<rabbitHill.r+k+3||clearance(q.x,y,q.z,y+k)<k*1.3+2)continue
  ground[i&1].push([q.x,y+k*.25,q.z,k,r()*6,tones[i%4],r()*.5])
 }
 // Drifting rocks keep away from every road.
 const add=(x,y,z,k)=>{if(clearance(x,y-k-9,z,y+k+5)>k+6&&land.y(x,z)<y-k-3)air[floor(r()*2)].push([x,y,z,k,r()*6,tones[floor(r()*4)],r()*3])}
 for(let i=0;i<90;i++){const s=M.twist-30+r()*(M.dive+190-M.twist),p=path[Math.round(s)],a=r()*2*PI,q=24+r()*70;add(p.x+q*cos(a),p.y+(r()-.5)*70,p.z+q*sin(a),1.2+r()*r()*9)}
 for(let i=0;i<46;i++){const p=lowPath[floor(r()*lowPath.length)],a=r()*2*PI,q=18+r()*46;add(p.x+q*cos(a),p.y-14+(r()-.5)*44,p.z+q*sin(a),1+r()*r()*6)}
 for(let i=0;i<70;i++){const a=r()*2*PI,q=330+r()*330;add(q*cos(a),40+r()*190,-110+q*sin(a),4+r()*r()*19)}
 for(const i of [0,1]){scatter(stage,'Moon rocks',shapes[0][i],stone,ground[i],{tile:400,cast:false});scatter(stage,'Asteroids',shapes[1][i],stone,air[i],{tile:900,cast:false})}
}
