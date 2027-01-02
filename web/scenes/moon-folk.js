// Life around the station: visitors in space suits, saucers on delivery duty,
// rocket chopsticks, satellites, and the camp on the lunar ground.
import * as T from '../vendor/three.module.js'
import {Batch,ink} from '../sky-paint.js'
import {markers as M,clamp,smooth} from '../sky-track.js'
import {clearance,random,frame,path,near as within} from './kit.js'
import {beside,rabbitHill} from './moon-land.js'
import * as P from './moon-parts.js'
const {sin,cos,PI,hypot,floor,abs}=Math,{white,shell,grey,dark,mint,violet,gold,sky,food,orb,wheel,ring,dome}=P
// Everybody hops in low gravity. The jump happens on the graphics card.
export function crowd(stage,spots){
 const time={value:0},m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,metalness:.05});m.name='Visitors'
 m.onBeforeCompile=s=>{s.uniforms.hopTime=time;s.vertexShader='uniform float hopTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float who=float(gl_InstanceID)*1.618;float hop=max(0.,sin(hopTime*(1.5+fract(who)*.9)+who*5.));
  transformed.y+=hop*.95;transformed.x+=sin(hopTime*1.9+who*3.)*.07*transformed.y;`)}
 m.customProgramCacheKey=()=>'moon visitors'
 const o=new T.Object3D()
 // Small groups, drawn only when a camera is close enough to see faces.
 const shapes=[0,1,2].map(k=>P.bake(m,b=>P.folk(b,k))),groups=new Map()
 for(const s of spots){const k=floor((s[0]+40)/140)+','+floor((s[2]+30)/140)+','+s[4];groups.set(k,[...(groups.get(k)||[]),s])}
 for(const list of groups.values()){
  const k=list[0][4]
  const mesh=new T.InstancedMesh(shapes[k],m,list.length)
  list.forEach(([x,y,z,a,,s=1],i)=>{o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.setScalar(s*1.25);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
  mesh.computeBoundingSphere();mesh.name='Visitors';mesh.castShadow=false;mesh.receiveShadow=true;stage.root.add(mesh);within(stage,mesh,125)
 }
 stage.updates.push(t=>{time.value=t})
}
// Saucers fly round the station, each with an order under a glass dome.
export function saucers(stage){
 const toy=P.bake(stage.toy,b=>{
  b.mesh(P.lathe([[0,-.9],[1.5,-.7],[4.2,.1],[4.4,.35],[4.1,.6],[1.9,1.1],[0,1.15]],26),white,0,0,0,1,1,1);b.mesh(ring,0x6a5ae0,0,.34,0,4.35,4.35,3,PI/2);b.mesh(wheel,0x4b46b8,0,1.16,0,1.95,.25,1.95)
  b.base.makeTranslation(0,1.3,0);food.nigiri(b,1.35);b.base.identity()
 }),lit=P.bake(stage.glow,b=>{for(let i=0;i<10;i++){const a=i/10*PI*2;b.mesh(orb,[mint,gold,0xffffff][i%3],3.5*cos(a),-.05,3.5*sin(a),.33,.25,.33)}b.mesh(ring,mint,0,-.8,0,1,1,1.5,PI/2)})
 const n=11,list=[];for(let i=0;i<n;i++){const s=path[floor((i+.3)/n*M.length)];list.push([s.x,Math.max(s.y,30)+30+i%3*7,s.z,13+i%4*6,i*1.7,(i%2?1:-1)*(.3+.05*(i%4))])}
 const meshes=[[toy,stage.toy],[lit,stage.glow]].map(([g,mat])=>{const m=new T.InstancedMesh(g,mat,n);m.name='Delivery saucers';m.frustumCulled=false;m.castShadow=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(m);return m}),o=new T.Object3D()
 const move=t=>{list.forEach(([x,y,z,r,a,v],i)=>{const u=a+t*v;o.position.set(x+r*cos(u),y+2*sin(t*.9+a),z+r*1.5*sin(u));o.rotation.set(.22*sin(u),t*.8+a,.22*cos(u));o.scale.setScalar(1.15);o.updateMatrix();for(const m of meshes)m.setMatrixAt(i,o.matrix)});for(const m of meshes)m.instanceMatrix.needsUpdate=true}
 move(0);stage.updates.push(move)
}
// Chopsticks with engines leave their pads one pair after the other.
export function rockets(stage,yard,land){
 const pads=[[-292,70],[-258,212],[-44,236],[150,236],[-176,-46]],ships=[]
 const body=P.bake(stage.toy,b=>{
  const stick=P.lathe([[0,0],[.95,0],[1,1],[.92,13],[.5,25],[.16,27],[0,27.2]],14)
  for(const d of [-1,1]){b.mesh(stick,0xd8483e,d*1.35,0,0,1,1,1,0,0,d*.035);for(const y of [3,5])b.mesh(wheel,gold,d*(1.35-y*.03),y,0,1.08,.5,1.08);b.mesh(wheel,0x2b2f6e,d*1.2,9,0,1.02,3,1.02)}
  b.mesh(wheel,white,0,1.5,0,2.9,2.2,1.5);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.box(0x4b46b8,cos(a)*2.9,.4,sin(a)*2,.3,3.4,2.2,0,-a)}
 }),fire=P.bake(stage.glow,b=>{for(const d of [-1,1]){b.mesh(orb,0xffd66a,d*1.35,-2,0,.9,2.8,.9);b.mesh(orb,0xffffff,d*1.35,-1.1,0,.55,1.6,.55)}})
 pads.forEach(([x,z],i)=>{
  const low=land.y(x,z),y=i===4?low:54+i*4,[b,l]=yard.at(x,y,z)
  if(i===4){b.mesh(wheel,shell,0,.2,0,9,1.6,9);l.mesh(ring,gold,0,1,0,8,8,3,PI/2)}else P.platform(b,l,9,gold)
  for(const d of [-1,1]){b.rod(grey,[d*6,0,-4],[d*5,13,-3],.35);b.rod(grey,[d*6,0,-7],[d*5,13,-3],.3);b.rod(0xffcf5a,[d*5,12,-3],[d*2.6,12,0],.3)}
  ships.push([x,y+2,z,i*3.1])
 })
 const mesh=[[body,stage.toy],[fire,stage.glow]].map(([g,mat])=>{const m=new T.InstancedMesh(g,mat,pads.length);m.name='Rocket chopsticks';m.frustumCulled=false;m.castShadow=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(m);return m}),o=new T.Object3D()
 const move=t=>{ships.forEach(([x,y,z,a],i)=>{
  const k=(t+a)%15.5,fly=Math.max(0,k-5),h=fly*fly*5.2,shake=k>3.6&&fly<1?.12*sin(t*60):0,gone=h>420
  o.position.set(x+shake,y+(gone?0:h),z);o.rotation.set(0,i,gone?0:fly*.018);o.scale.setScalar(gone?smooth((k-14)/1.5):1);if(gone&&k<14)o.scale.setScalar(.0001);o.updateMatrix();mesh[0].setMatrixAt(i,o.matrix)
  const f=k>3.6&&!gone?.7+.3*sin(t*41+i)+Math.min(1,fly)*.7:.0001;o.scale.set(f,f*1.6,f);o.updateMatrix();mesh[1].setMatrixAt(i,o.matrix)
 });for(const m of mesh)m.instanceMatrix.needsUpdate=true}
 move(0);stage.updates.push(move)
}
// The camp on the crater road, and the public around the rabbit.
export function camp(stage,yard,land,spots){
 const r=random(44),taken=[]
 const place=(s,side,e,R,draw,turn=0)=>{
  const q=beside(s,side,e),y=land.y(q.x,q.z)
  if(clearance(q.x,y,q.z,y+R)<R+1||taken.some(p=>hypot(p[0]-q.x,p[1]-q.z)<p[2]+R)||hypot(q.x-rabbitHill.x,q.z-rabbitHill.z)<rabbitHill.r+R-4)return
  taken.push([q.x,q.z,R]);const [b,l]=yard.at(q.x,y-.3,q.z,q.yaw+turn);draw(b,l,q,y);return q
 }
 const near=(s,side,e,k)=>{const q=beside(s,side,e),y=land.y(q.x,q.z);if(clearance(q.x,y,q.z,y+3)>1.2)spots.push([q.x,y,q.z,q.yaw,k,1.15])}
 // Rice ball huts with gardens of crystal between them.
 for(const [s,side,e,R] of [[24,1,18,8],[60,-1,20,10],[118,-1,15,7],[168,-1,18,9],[176,-1,40,12],[246,-1,18,8],[262,1,15,6],[352,-1,19,9],[388,-1,17,7],[410,-1,38,11],[470,-1,20,9],[520,-1,17,7],[528,1,16,6]])place(M.crater+s,side,e,R,(b,l)=>P.riceDome(b,l,R))
 for(const [s,side,e,R] of [[88,-1,26,11],[300,-1,24,12],[440,1,20,8],[560,-1,20,10]])place(M.crater+s,side,e,R,(b,l)=>P.dish(b,l,R,-.75))
 for(const [s,side] of [[14,-1],[140,-1],[228,-1],[372,-1],[500,-1],[590,-1],[-10,1]])place(M.crater+s,side,11,4,(b,l)=>{
  // A flag with a full moon, stiff with wire.
  b.rod(grey,[0,0,0],[0,15,0],.25);b.dot(gold,0,15.3,0,.6);const c=[0x4b46b8,0x1fae98,0xf2a93a][floor(s/50+1)%3]
  for(let i=0;i<5;i++){const a=i*1.7,w=x=>.5*sin(x*.9);for(const d of [1])b.quad(c,[a,9,w(a)],[a+1.7,9,w(a+1.7)],[a+1.7,14.6,w(a+1.7)],[a,14.6,w(a)])}
  for(const d of [-1,1])b.mesh(wheel,0xfff6e0,4.2,11.8,w0(4.2)+d*.15,1.7,.12,1.7,PI/2)
 },s%2?.4:-.4)
 // Giant food which fell off the belt is now a sight.
 const sights=[[200,-1,64,13,(b)=>{b.base.multiply(new T.Matrix4().makeRotationZ(.16));food.tamago(b,12)}],[46,-1,42,13,b=>{b.base.multiply(new T.Matrix4().makeRotationZ(-.25));food.maki(b,13)}],[330,-1,58,14,b=>{b.base.multiply(new T.Matrix4().makeRotationX(.14));food.roe(b,12)}],[545,-1,44,12,b=>food.nigiri(b,12)]]
 for(const [s,side,e,R,draw] of sights)place(M.crater+s,side,e,R,draw,.5)
 place(M.crater+282,-1,48,10,(b,l)=>lander(b,l));place(M.crater+104,1,15,6,(b,l)=>rover(b,l),1.2);place(M.crater+404,1,14,6,(b,l)=>rover(b,l),-1.3);place(M.crater+488,1,16,6,(b,l)=>rover(b,l),2)
 for(let i=0;i<150&&taken.length<78;i++){const s=M.crater-30+r()*(M.home+190-M.crater),k=1.6+r()*2.8;place(s,r()<.62?-1:1,6+r()*r()*40,k*1.1,(b,l)=>P.crystals(b,l,k),r()*6)}
 for(const s of [8,30,76,100,124,148,182,212,236,260,300,318,360,392,420,446,476,508,540,574])for(let i=0;i<3;i++)near(M.crater+s+i*3,i===1&&s%4===0?1:-1,5.4+r()*5,(s+i)%3)
 // The crowd on the steps of the stage looks up at the hammer.
 for(let i=0;i<26;i++){const a=-.32+(i/25-.5)*3.6,R=rabbitHill.r-9+i%3*3.4,x=rabbitHill.x+R*sin(a),z=rabbitHill.z+R*cos(a);spots.push([x,rabbitHill.y+(R<39.5?4.8:R<43?2:land.y(x,z)-rabbitHill.y),z,a+PI,i%3,1.7])}
}
const w0=x=>.5*sin(x*.9)
// A sushi boat which came down on legs.
function lander(b,l){
 for(const [x,z] of [[-7,-4],[7,-4],[-7,4],[7,4]]){b.rod(grey,[x*1.25,0,z*1.4],[x*.8,5,z*.7],.4);b.mesh(wheel,gold,x*1.25,.3,z*1.4,1.6,.5,1.6)}
 const hull=[];for(let i=0;i<=8;i++){const u=i/8*2-1,w=4.6*(1-abs(u)**2.6*.82),y=6.5+2.8*abs(u)**2.4;hull.push([u*12,y,w])}
 for(let i=0;i<8;i++){const [x,y,w]=hull[i],[X,Y,W]=hull[i+1];for(const d of [-1,1]){b.quad(0xc98a52,[x,y-2,d*w*.55],[X,Y-2,d*W*.55],[X,Y+1.6,d*W],[x,y+1.6,d*w]);b.rod(0x8a5430,[x,y+1.6,d*w],[X,Y+1.6,d*W],.4)}b.quad(0xa86b3e,[x,y-2,-w*.55],[X,Y-2,-W*.55],[X,Y-2,W*.55],[x,y-2,w*.55]);b.quad(0xf0c48a,[x,y+.9,-w*.96],[x,y+.9,w*.96],[X,Y+.9,W*.96],[X,Y+.9,-W*.96])}
 const k=b.base.clone();[[-5.5,b=>food.nigiri(b,2.4)],[0,b=>food.maki(b,2.5)],[5.2,b=>food.tamago(b,2.4)]].forEach(([x,f])=>{b.base.copy(k).multiply(new T.Matrix4().makeTranslation(x,7.8,0));f(b)});b.base.copy(k)
 b.rod(grey,[-9,9,0],[-9,17,0],.25);b.quad(0xfff4e0,[-9,16.6,0],[-2.5,15.8,.6],[-2.5,11.6,.6],[-9,11.2,0]);l.mesh(orb,sky,0,3.4,0,2.2,1.2,2.2)
}
function rover(b,l){
 b.box(white,0,2.3,0,4,1,6.4);b.box(0x1fae98,0,2.9,0,4.1,.35,6.5);for(const x of [-2.5,2.5])for(const z of [-2.3,0,2.3]){b.mesh(wheel,dark,x,1.2,z,1.2,.9,1.2,0,0,PI/2);b.mesh(wheel,gold,x*1.12,1.2,z,.6,.5,.6,0,0,PI/2)}
 b.rod(grey,[1.2,3,-2.6],[1.2,6.5,-2.6],.14);b.mesh(P.cup,white,1.2,6.6,-2.4,1.3,.7,1.3,.8);b.box(grey,-.6,3.6,-1.8,2.2,1.2,1.6);for(const d of [-1,1])l.mesh(orb,0xffe9a8,d*1.3,2.5,3.3,.42,.34,.2)
 const k=b.base.clone();b.base.multiply(new T.Matrix4().makeTranslation(0,3,.9));b.base.scale(new T.Vector3(1.2,1.2,1.2));P.folk(b,1);b.base.copy(k)
}
// Fixed satellites between the roads: giant food with solar wings.
export function satellites(stage,yard){
 for(const [x,y,z,s,yaw,k] of [[-290,118,-40,11,.9,0],[-120,104,232,10,2.6,1],[60,142,246,12,3,2],[296,140,92,12,-1.6,3],[316,118,-290,13,-.9,0],[120,150,-480,13,.3,1],[-60,128,-486,11,.2,2],[-210,120,-420,12,.8,3],[86,120,-318,9,-2.5,1]]){
  if(clearance(x,y-20,z,y+10)<s*3)continue
  const [b,l]=yard.at(x,y,z,yaw),b0=b.base.clone()
  b.rod(grey,[-s*2.7,s*.5,0],[s*2.7,s*.5,0],s*.06);for(const d of [-1,1]){b.base.copy(b0).multiply(new T.Matrix4().makeTranslation(d*s*2.3,s*.5,0)).multiply(new T.Matrix4().makeRotationX(-.5));P.panel(b,s*1.7,s*.95,5)}
  b.base.copy(b0).multiply(new T.Matrix4().makeTranslation(0,s*.1,0)).multiply(new T.Matrix4().makeRotationX(k%2?.95:.2));[food.nigiri,food.maki,food.tamago,food.roe][k](b,s);b.base.copy(b0);b.rod(grey,[0,s*.9,0],[0,s*1.9,0],s*.03);l.mesh(orb,0xff6a5a,0,s*1.95,0,s*.08,s*.08,s*.08);l.mesh(ring,[mint,gold,violet,sky][k],0,s*.02,0,s*1.05,s*1.05,s*.4,PI/2)
 }
}
// Obstacles: crates in the bay, a sushi satellite or a cleaning robot elsewhere.
export function hazard(stage,pivot,j,branch){
 const b=new Batch(pivot,stage.toy),l=new Batch(pivot,stage.glow)
 b.origin();l.origin()
 // All of them hover on the same striped skirt.
 b.mesh(wheel,dark,0,.75,0,2.55,.55,2.55);l.mesh(ring,branch?gold:mint,0,.3,0,2.2,2.2,2.4,PI/2)
 for(let i=0;i<14;i++){const a=i/14*PI*2;b.box(i%2?0xffd24d:white,2.5*cos(a),.78,2.5*sin(a),.28,.62,1.1,0,-a)}
 if(branch){b.base.makeTranslation(0,2.75,0);l.base.copy(b.base);P.crate(b,l,1.55,j%2?0xf2a93a:0x4b6fe0)}
 else if(j%2){
  // Cleaning robot: a round helper with a brush, one eye and an order to go.
  b.mesh(wheel,white,0,1.6,0,2.3,1.2,2.3);b.mesh(ring,0x6a5ae0,0,2.1,0,2.25,2.25,2.6,PI/2);b.mesh(P.fine,white,0,2.2,0,2,1.5,2)
  for(const d of [-1,1]){b.mesh(orb,ink,0,2.75,d*1.55,1.05,.62,.5);l.mesh(orb,mint,d*.35,2.8,d*1.92,.24,.3,.14);l.mesh(orb,mint,-d*.35,2.8,d*1.92,.24,.3,.14)}
  for(let i=0;i<10;i++)b.rod(0x6fd8ff,[-2.2+i*.49,1.2,2.2],[-2.3+i*.51,.2,2.9],.12);b.rod(grey,[1.2,3.3,0],[1.2,4.6,0],.08);l.mesh(orb,0xff6a5a,1.2,4.7,0,.22,.22,.22);b.rod(0xe2b070,[-1.4,2.8,0],[-2.3,5,0],.1);b.mesh(orb,0xffd24d,-2.4,5.1,0,.5,.7,.3)
 }else{
  // Nigiri satellite between two solar wings.
  for(const d of [-1,1]){b.base.makeTranslation(d*2.15,2.1,0).multiply(new T.Matrix4().makeRotationX(.45*d));P.panel(b,1.25,3.4,2)}
  b.base.makeTranslation(0,1.05,0);food[j%4?'tamago':'nigiri'](b,1.5);b.base.identity();b.rod(grey,[0,2.5,0],[0,3.9,0],.07);l.mesh(orb,0xff6a5a,0,4,0,.22,.22,.22)
 }
 b.finish('Station hazard');l.finish('Hazard lights',false)
}
