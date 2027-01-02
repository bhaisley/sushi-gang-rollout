// The koi pond: stepping stones under the road, lilies, petal rafts and the
// giant koi, which swim in rings and take turns leaping across the road.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture} from '../sky-paint.js'
import {markers as M} from '../sky-track.js'
import {frame,clearance,widthAt,random,near,water} from './kit.js'
import {beside,Grove,mold,noise} from './peak-land.js'
import {WATER,centres} from './sakura-land.js'
import * as plants from './sakura-plants.js'
import {koi,shape,moonBridge} from './sakura-toys.js'
const {sin,cos,PI,hypot}=Math
const raft=(()=>{const g=new T.CircleGeometry(1,16);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=1;i<p.count;i++){const k=.74+.26*sin(i*2.1)*cos(i*.9);p.setXYZ(i,p.getX(i)*k,0,p.getZ(i)*k)}return mold(b=>{b.mesh(g,0xffb9d0,0,0,0,1,1,1);b.mesh(g,0xffe0ea,.1,.03,.05,.6,1,.55,0,1)})})()
// A great flat stone, thick and worn, with moss on its shoulder.
function slab(b,r,deep,seed){
 const n=18,rim=i=>{const a=i/n*PI*2;return r*(1+.07*sin(a*3+seed)+.05*sin(a*5+seed*2))},P=(i,k,y)=>{const a=i/n*PI*2,e=rim(i%n)*k;return [cos(a)*e,y,sin(a)*e]}
 for(let i=0;i<n;i++){
  b.quad(i%3?0x9fa39a:0xadb0a5,P(i,0,0),P(i,0,0),P(i+1,.93,0),P(i,.93,0));b.quad(0x86b455,P(i,.9,.06),P(i+1,.9,.06),P(i+1,1,-.55),P(i,1,-.55))
  b.quad(i%2?0x8b8d8b:0x7c7f80,P(i,1,-.55),P(i+1,1,-.55),P(i+1,.97,-2.6),P(i,.97,-2.6));b.quad(i%2?0x6f7376:0x62666b,P(i,.97,-2.6),P(i+1,.97,-2.6),P(i+1,.86,-deep),P(i,.86,-deep))
 }
}
export function pond(stage,land,leafy){
 const r=random(88),{tree}=centres()
 water(stage,{y:WATER,size:1500,center:[0,-60],color:0x2f9f9b,roughness:.09,metalness:.3,tile:58,strength:.3,drift:[.006,.011]})
 const stones=new Batch(stage.root,stage.matte)
 for(let s=M.pond+20,i=0;s<M.home-44;s+=24.5,i++){const f=frame(s);stones.at(f,0,-1.5,0);slab(stones,widthAt(s)+4.6-i%2*.9,13,i)}
 const deco=new Grove(stage,Batch,leafy,{tile:300,name:'Lilies',cast:false})
 const wet=(x,z,q)=>land.y(x,z)<WATER-1.2&&clearance(x,WATER,z,WATER+4)>q
 // Small stones lead from the shore to the island, lilies rest between them.
 for(let i=0;i<34;i++){const a=r()*6.28,e=44+r()*48,x=tree.x+cos(a)*e,z=tree.z+sin(a)*e;if(!wet(x,z,4))continue;const q=1.5+r()*2;stones.origin(x,WATER+.5+r()*.6,z,a);slab(stones,q,5,i)}
 stones.finish('Stepping stones')
 for(let i=0;i<2600;i++){
  const x=-262+r()*360,z=-262+r()*420
  if(noise(x/22+4,z/22)<.5||!wet(x,z,1))continue
  const k=r();if(k<.55)deco.add(plants.lilies[r()<.34?1:0],x,WATER+.05,z,1.3+r()*1.8,r()*6);else if(k<.78)deco.add(raft,x,WATER+.1,z,1.5+r()*4,r()*6)
 }
 for(let i=0;i<1700;i++){const x=-270+r()*370,z=-262+r()*430,y=land.y(x,z);if(y>WATER-1&&y<WATER+1.1&&clearance(x,y,z,y+3)>1.4)deco.add(plants.iris,x,y-.1,z,.9+r()*.6,r()*6)}
 for(const o of deco.finish())near(stage,o,240)
 // Moon bridges reach the island of the old tree.
 const red=new Batch(stage.root,stage.toy)
 for(const a of [.75,3.5]){red.origin(tree.x+cos(a)*39,WATER+1.2,tree.z+sin(a)*39,-a);moonBridge(red,30,4.6,2.4)}
 red.finish('Moon bridges')
 fish(stage,tree,land)
}
function fish(stage,tree,land){
 const shapeOf=new Batch(null,null);koi(shapeOf)
 const time={value:0},m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.3,metalness:.05,emissive:0xffffff,emissiveIntensity:.05})
 m.customProgramCacheKey=()=>'sakura koi'
 m.onBeforeCompile=s=>{s.uniforms.koiTime=time;s.vertexShader='uniform float koiTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float wag=max(0.,2.5-position.z)*.16;transformed.x+=wag*wag*.9*sin(koiTime*6.5+float(gl_InstanceID)*1.9+position.z*.42);`)}
 // Leapers: [place, half span, peak, size, pace]. The first few clear the road.
 const jumps=[]
 for(const [i,s] of [M.pond+74,M.pond+118,M.pond+176,M.pond+222,M.pond+284].entries()){const f=frame(s),l=hypot(f.lx,f.lz),d=i%2?1:-1;jumps.push({x:f.x,z:f.z,ux:f.lx/l*d,uz:f.lz/l*d,span:27,peak:f.y+17.5,size:1.5,at:i*.37})}
 for(let i=0,k=0;i<60&&k<7;i++){const q=beside(M.pond+30+i*41%290,i%2?1:-1,17+i%3*5),a=i*1.7;if(land.y(q.x,q.z)>WATER-2)continue;k++;jumps.push({x:q.x,z:q.z,ux:cos(a),uz:sin(a),span:7,peak:WATER+7+i%3*2,size:.9,at:i*.29})}
 const rings=[];for(const [a,e] of [[.3,58],[1.5,70],[2.6,62],[3.9,72],[5.2,60]])rings.push([tree.x+cos(a)*e,tree.z+sin(a)*e])
 for(const k of [.3,.55,.8]){const q=beside(M.pond+k*300,k===.55?-1:1,22);rings.push([q.x,q.z])}
 const calm=rings.filter(([x,z])=>land.y(x,z)<WATER-2),n=jumps.length+calm.length*4,mesh=new T.InstancedMesh(shape(shapeOf),m,n),o=new T.Object3D(),c=new T.Color()
 for(let i=0;i<n;i++)mesh.setColorAt(i,c.set([0xffffff,0xffffff,0xffe38a,0xffffff,0xffc2b0][i%5]))
 mesh.name='Giant koi';mesh.userData.effects=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(mesh)
 // White rings where a koi breaks the surface.
 const map=canvasTexture(128,128,c=>{for(const [R,l,a] of [[54,6,.9],[40,5,.6],[24,9,.5]]){c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=l;c.beginPath();c.arc(64,64,R,0,7);c.stroke()}})
 const plane=new T.PlaneGeometry(2,2);plane.rotateX(-PI/2)
 const foam=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.8}),jumps.length*2)
 foam.name='Splashes';foam.userData.effects=true;foam.frustumCulled=false;foam.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(foam)
 // Tall sprays of water on both ends of a leap.
 const drop=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xe9fbff}),jumps.length*12)
 drop.name='Spray';drop.userData.effects=true;drop.frustumCulled=false;drop.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(drop)
 stage.updates.push(t=>{
  time.value=t
  jumps.forEach((j,i)=>{
   const life=(t*.19+j.at)%1,u=life/.36*2-1,low=WATER-4,air=u<=1
   o.position.set(j.x+j.ux*j.span*u,air?low+(j.peak-low)*(1-u*u):low-6,j.z+j.uz*j.span*u)
   o.rotation.set(Math.atan2(2*u*(j.peak-low),j.span),Math.atan2(j.ux,j.uz),.25*sin(u*2+i),'YXZ');o.scale.setScalar(air?j.size:.001);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
   const hit=Math.sqrt(1-(WATER-low)/(j.peak-low))
   for(const [k,d] of [[0,-1],[1,1]]){
    const a=(u-d*hit)*.9,on=a>0&&a<1;o.position.set(j.x+j.ux*j.span*hit*d,WATER+.14,j.z+j.uz*j.span*hit*d);o.rotation.set(0,0,0);o.scale.setScalar(on?j.size*(2+9*a):.001);o.updateMatrix();foam.setMatrixAt(i*2+k,o.matrix)
    for(let q=0;q<6;q++){const v=q*1.05+i,e=j.size*(1+a*5);o.position.set(j.x+j.ux*j.span*hit*d+cos(v)*e,WATER+j.size*(1+a*(15+q%3*5)-a*a*26),j.z+j.uz*j.span*hit*d+sin(v)*e);o.scale.setScalar(on&&a<.75?j.size*(.5-.4*a):.001);o.updateMatrix();drop.setMatrixAt(i*12+k*6+q,o.matrix)}
   }
  })
  calm.forEach(([x,z],i)=>{for(let k=0;k<4;k++){const d=i%2?1:-1,a=t*.16*d+k*1.57+i,e=9+k%2*3;o.position.set(x+cos(a)*e,WATER-.45+.18*sin(t+k),z+sin(a)*e);o.rotation.set(0,d>0?-a:PI-a,0,'YXZ');o.scale.setScalar(.72+k%3*.14);o.updateMatrix();mesh.setMatrixAt(jumps.length+i*4+k,o.matrix)}})
  for(const q of [mesh,foam,drop])q.instanceMatrix.needsUpdate=true
 })
}
