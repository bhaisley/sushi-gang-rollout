// The station along the road: launch deck, promenade, the great wheel which
// turns around the road, rings of light and the drifting cargo.
import * as T from '../vendor/three.module.js'
import {Batch} from '../sky-paint.js'
import {markers as M,branchRatio,widthAt} from '../sky-track.js'
import {path,lowPath,frame,clearance,random} from './kit.js'
import {beside} from './moon-land.js'
import * as P from './moon-parts.js'
const {sin,cos,PI,hypot}=Math,{white,shell,grey,dark,mint,violet,gold,sky,food,wheel,ring,orb}=P
const torus=(r,n,m)=>new T.TorusGeometry(1,r,n,m)
// The great wheel. Its hollow axle holds the docking road.
export const WHEEL={z:-131,y:94,r:70}
export function greatWheel(stage){
 const o=new T.Group(),b=new Batch(o,stage.toy),l=new Batch(o,stage.glow),R=WHEEL.r,z3=new T.Vector3()
 b.origin();l.origin()
 // Hub: slats of light turn around the cars, open between them.
 for(let i=0;i<12;i++){
  const a=i/12*PI*2,x=cos(a),y=sin(a)
  b.box(i%2?white:shell,x*18,y*18,0,1.5,5.4,52,0,0,a);l.box([mint,violet,gold][i%3],x*17.1,y*17.1,0,.4,1.5,50,0,0,a)
 }
 for(const z of [-27,-9,9,27]){b.mesh(torus(.075,8,48),white,0,0,z,18.6,18.6,26);l.mesh(torus(.014,6,48),Math.abs(z)>20?gold:mint,0,0,z+(z<0?-1.9:1.9),17.6,17.6,26)}
 // Spokes with lifts, then the fat rim with two rows of windows.
 for(let i=0;i<6;i++){
  const a=i/6*PI*2,x=cos(a),y=sin(a)
  b.rod(white,[x*19,y*19,0],[x*(R-5),y*(R-5),0],2.5);b.rod(i%2?0x6a5ae0:0x24b8a0,[x*34,y*34,0],[x*44,y*44,0],2.8)
  for(const s of [-1,1]){b.rod(grey,[x*19-y*s*2,y*19+x*s*2,s*16],[x*(R-7),y*(R-7),s*3],.5);l.rod(sky,[x*22-y*s*2.5,y*22+x*s*2.5,0],[x*(R-9)-y*s*2.5,y*(R-9)+x*s*2.5,0],.28)}
 }
 b.mesh(torus(.1,14,84),white,0,0,0,R,R,86);b.mesh(torus(.026,8,84),0x4b46b8,0,0,6.7,R,R,86);b.mesh(torus(.026,8,84),0x4b46b8,0,0,-6.7,R,R,86)
 for(const s of [-1,1]){l.mesh(torus(.008,5,84),mint,0,0,s*6.1,R-4.6,R-4.6,60);l.mesh(torus(.008,5,84),violet,0,0,s*6.1,R+4.6,R+4.6,60)}
 for(let i=0;i<60;i++){const a=i/60*PI*2;if(i%5)for(const s of [-1,1])l.box(i%7<5?0xffdf9a:sky,cos(a)*(R-6.6),sin(a)*(R-6.6),s*2.4,1.1,3.6,1.9,0,0,a)}
 // The rim is the conveyor: twelve plates with the sushi facing outwards.
 const dishes=[s=>food.nigiri(b,s),s=>food.maki(b,s*.9),s=>food.tamago(b,s),s=>food.roe(b,s*.84),s=>food.nigiri(b,s,0xe83f4e,0xff9aa0),s=>food.ball(b,s*.9)]
 for(let i=0;i<12;i++){
  const a=i/12*PI*2+PI/12
  for(const k of [b,l])k.base.makeRotationZ(a-PI/2).multiply(new T.Matrix4().makeTranslation(0,R+8.2,0))
  P.plate(b,l,10.4,[violet,mint,gold][i%3]);b.cyl(grey,0,-1.2,0,1.6,3)
  for(const k of [b])k.base.multiply(new T.Matrix4().makeTranslation(0,1.3,0))
  dishes[i%6](7)
 }
 const p=frame(M.dock+52);o.position.set(p.x,WHEEL.y,WHEEL.z)
 stage.root.add(o);b.finish('Great wheel');l.finish('Great wheel lights',false)
 stage.updates.push(t=>{o.rotation.z=t*.13})
}
// Fixed collars on both sides of the wheel lead into the axle.
function docking(stage,yard){
 for(const [s,c] of [[M.dock+4,mint],[M.dock+94,violet],[M.dock+104,mint]]){
  const p=frame(s),[b,l]=yard.on(p,0,4,0)
  b.mesh(torus(.07,8,40),white,0,0,0,18,18,26);l.mesh(torus(.016,6,40),c,0,0,-1.9,17.2,17.2,26);for(let i=0;i<8;i++){const a=i/8*PI*2+PI/8;b.box(0x4b46b8,cos(a)*19.2,sin(a)*19.2,0,2.6,4.4,4.4,0,0,a)}
 }
 // Trusses between the collars and the wheel, above and below the road.
 for(const a of [.7,2.44,3.84,5.58])for(const [s,e] of [[M.dock+4,M.dock+22],[M.dock+82,M.dock+104]]){
  const A=frame(s),B=frame(e),[b]=yard.at(0,0,0),q=p=>[p.x+p.lx*19.5*cos(a),p.y+4+19.5*sin(a),p.z+p.lz*19.5*cos(a)];b.base.identity();b.rod(grey,q(A),q(B),.55)
 }
}
// Hoops of light follow the ribbon while it turns over.
function hoops(stage,yard){
 const thin=torus(.022,6,44),glow=torus(.011,5,44),tones=[mint,sky,violet,0xffa8f0,gold,mint]
 const a=M.twist+22,n=11
 for(let i=0;i<n;i++){
  const p=frame(a+i*31),[b,l]=yard.on(p)
  b.mesh(thin,white,0,0,0,17,17,26);l.mesh(glow,tones[i%6],0,0,-.6,16.7,16.7,26)
  for(let k=0;k<4;k++){const u=k*PI/2+PI/4;b.mesh(orb,dark,17.4*cos(u),17.4*sin(u),0,1.2,1.2,1.5);l.mesh(orb,tones[(i+1)%6],17.4*cos(u),17.4*sin(u),-.9,.7,.7,1)}
 }
}
// Small engines hold up the floating road. The ribbon needs none.
function engines(stage,yard,land){
 const add=(s,branch)=>{
  const p=frame(s,branch);if(p.y-land.y(p.x,p.z)<14)return
  const w=widthAt(s,branch)
  for(const d of [-1,1]){const [b,l]=yard.on(p,d*(w-2.6),-2,0);b.oval(white,0,-.5,0,1.35,1,2.3);b.cyl(dark,0,-1.3,0,.9,.8);l.dot(branch?gold:sky,0,-2.1,0,.72,1.5,.95)}
  const [b]=yard.on(p,0,-2,0);b.box(grey,0,-.25,0,w*2-4,.5,1)
 }
 for(let s=8;s<M.length;s+=36)if(s<M.twist||s>M.dive)add(s,false)
 for(let s=M.fork+28;s<M.join-10;s+=36)add(s,true)
}
// Light spills from both edges of the ribbon into space.
function aura(stage,edge){
 const p=[],c=[],ix=[],k=new T.Color(),strip=(a,z,branch)=>{
  for(const d of [-1,1]){
   let old=-1
   for(let s=a;s<=z;s+=4){
    const w=widthAt(Math.min(s,M.length-.01),branch),n=p.length/3;k.set(edge(s,branch,M))
    for(const [e,h,o] of [[.1,-.1,.62],[1.3,-.5,.2],[4.2,-1.2,0]]){const f=frame(s,branch,d*(w+e),h);p.push(f.x,f.y,f.z);c.push(k.r,k.g,k.b,o)}
    if(old>=0)for(const q of [0,1])ix.push(old+q,n+q,old+q+1,old+q+1,n+q,n+q+1)
    old=n
   }
  }
 }
 strip(0,M.fork,false);strip(M.fork+40,M.join-30,false);strip(M.join,M.length,false);strip(M.fork+40,M.join-30,true)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(ix);g.computeBoundingSphere()
 const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}))
 o.name='Ribbon light';o.renderOrder=5;o.userData.effects=true;o.matrixAutoUpdate=false;stage.root.add(o)
}
// Platforms beside the road. Each entry: metre, side, metres out, size, kind.
function terraces(stage,yard,land,holo,spots){
 const menu=(x,y,z,yaw,i,w)=>{holo.origin(x,y,z,yaw);P.card(holo,i,0,0,0,w)}
 const list=[
  [22,-1,20,15,'bar',mint],[66,-1,17,11,'cabin',violet],[112,-1,19,14,'bar',gold],[30,1,18,12,'cabin',gold],[92,1,21,15,'tower',mint],[M.length-34,-1,18,12,'cabin',gold],[M.length-78,1,21,15,'bar',violet],[M.length-110,-1,21,14,'garden',mint],
  [M.orbit+66,-1,19,12,'garden',violet],[M.orbit+150,-1,21,15,'bar',mint],[M.orbit+236,-1,19,13,'cabin',gold],[M.orbit+110,1,20,13,'cabin',mint],[M.orbit+214,1,21,14,'garden',gold],
  [M.exit+20,1,23,15,'bar',violet],[M.exit+30,-1,23,17,'tower',gold],
  [M.fork+64,-1,19,14,'bar',mint],[M.fork+106,-1,18,12,'garden',gold],[M.fork+148,-1,19,14,'bar',violet],[M.fork+192,-1,18,12,'cabin',mint],[M.fork+236,-1,19,14,'bar',gold],[M.fork+280,-1,18,12,'garden',violet],
  [M.join+22,-1,20,13,'cabin',gold],[M.join+22,1,22,13,'dish',violet],
  [M.dive+20,-1,22,14,'dish',mint],[M.dive+70,1,24,13,'garden',violet],[M.dive+130,-1,22,14,'cabin',gold],[M.home+236,-1,21,13,'cabin',mint],[M.home+290,-1,21,14,'bar',gold],[M.home+330,-1,21,12,'garden',violet]
 ]
 list.forEach(([s,side,e,r,kind,tint],i)=>{
  const q=beside(s,side,e),y=q.y-1.6
  if(clearance(q.x,y-r*.6,q.z,y+9)<r+.6||y-land.y(q.x,q.z)<r*.6)return
  const [b,l]=yard.at(q.x,y,q.z,q.yaw);P.platform(b,l,r,tint,i%2?shell:0xcfd6ec)
  const put=(x,z,k=1,yaw=0)=>{const c=cos(q.yaw),n=sin(q.yaw);yard.at(q.x+x*c+z*n,y,q.z+z*c-x*n,q.yaw+yaw,k);return [q.x+x*c+z*n,q.z+z*c-x*n]}
  const people=(x,z,yaw,k)=>{const [a,c]=put(x,z);spots.push([a,y+.02,c,q.yaw+yaw,k])}
  // A low rail with lights faces the road.
  for(let a=-5;a<=5;a++){const u=a*.2;b.origin(q.x,y,q.z,q.yaw);l.base.copy(b.base);b.cyl(white,sin(u)*r*.93,.7,cos(u)*r*.93,.14,1.5);l.dot(tint,sin(u)*r*.93,1.55,cos(u)*r*.93,.26);if(a<5)b.rod(tint,[sin(u)*r*.93,1.2,cos(u)*r*.93],[sin(u+.2)*r*.93,1.2,cos(u+.2)*r*.93],.1)}
  if(kind==='bar'){
   // A curved counter with a belt of plates and a roof like a parasol.
   for(let j=0;j<9;j++){const a=(j-4)*.3,x=sin(a)*r*.5,z=cos(a)*r*.5-r*.16;b.box(j%2?0x4b46b8:0x3a3aa0,x,1.1,z,r*.16,2.2,1.7,0,a);b.box(white,x,2.3,z,r*.17,.3,2.1,0,a);l.box(tint,x,1.9,z+.9*cos(a),r*.15,.16,.1,0,a)
    if(j%2===0){b.mesh(wheel,[salmonish,0xffd24d,mint][j%3],x,2.6,z,.8,.16,.8);b.mesh(orb,P.rice,x,2.85,z,.55,.3,.4,0,a);b.mesh(orb,[P.salmon,0xffd24d,0xe83f4e][j%3],x,3.1,z,.65,.2,.45,0,a)}}
   b.cyl(white,0,3.6,-r*.3,.5,7.2);b.mesh(P.dome,[0x6a5ae0,0x1fae98,0xf2a93a][i%3],0,6.6,-r*.3,r*.62,2.6,r*.62);b.mesh(ring,white,0,6.6,-r*.3,r*.62,r*.62,3,PI/2);l.mesh(ring,0xffdf9a,0,6.3,-r*.3,r*.5,r*.5,2,PI/2)
   people(-r*.2,-r*.25,0,0);people(r*.36,-r*.3,-.2,2)
   for(const [x,z,k] of [[-.62,.5,1],[-.34,.72,2],[.02,.78,0],[.36,.7,1],[.64,.5,2]])people(x*r,z*r,x*-.3,k)
   menu(q.x,y+12.4,q.z,q.yaw+side*.5,i%16,6.4)
  }
  if(kind==='cabin'){put(0,-r*.2);P.cabin(b,l,r*1.05,r*.3,tint);put(0,-r*.2);b.base.multiply(new T.Matrix4().makeTranslation(0,r*.9,0));P.panel(b,r*1.7,r*.34,6);b.rod(grey,[0,-r*.3,0],[0,0,0],.3);people(-r*.45,r*.55,.2,1);people(r*.1,r*.66,0,0);people(r*.5,r*.52,-.2,2);menu(...[put(r*.5,r*.05)].flatMap(([x,z])=>[x,y+r*.9+4.5,z]),q.yaw+side*.5,(i+6)%16,5)}
  if(kind==='tower'){put(0,-2);P.tower(b,l,r*1.9,tint);people(-r*.6,r*.5,.2,1);people(r*.55,r*.55,-.2,0);put(-r*.5,0,.9);P.riceDome(b,l,3.4)}
  if(kind==='dish'){put(-1,-2);P.dish(b,l,r*.52,-.6,r*.6);people(r*.5,r*.5,-.2,2);people(-r*.55,r*.55,.2,1)}
  if(kind==='garden')garden(b,l,r,put,i)
 })
}
const salmonish=0xff8f6a
// A moon-viewing garden: small pines and blossoms on white gravel.
function garden(b,l,r,put,i){
 put(0,0);b.mesh(wheel,0x54b98a,0,.1,0,r*.72,.5,r*.72);b.mesh(wheel,0xece6f4,r*.12,.3,r*.1,r*.4,.3,r*.34)
 for(const [x,z,h,c] of [[-.4,-.12,8.4,i%2?0xb9a0ff:0x3fbf8d],[.38,-.34,6.4,i%2?0xd9c8ff:0x57d39d],[.1,.34,2.8,0x57d39d]]){
  put(x*r,z*r);b.rod(0x6a4a5e,[0,0,0],[h*.1,h*.5,0],h*.05);b.rod(0x6a4a5e,[h*.1,h*.5,0],[-h*.08,h*.8,0],h*.035)
  for(const [u,v,w,k] of [[.1,.62,0,.3],[-.22,.72,.08,.24],[.04,.92,-.05,.24],[.28,.78,.1,.19]])b.mesh(orb,c,u*h,v*h,w*h,k*h,k*h*.58,k*h)
 }
 put(-r*.1,r*.5);l.mesh(orb,0xffe9a8,0,1.7,0,.8,.9,.8);b.cyl(white,0,.6,0,.5,1.2);b.mesh(P.dome,white,0,2.3,0,1.3,.6,1.3)
 put(r*.42,r*.34);for(const [x,y,z] of [[-.7,.6,0],[.7,.6,0],[0,.6,.9],[0,1.6,.3]])b.mesh(orb,P.rice,x,y+.3,z,.75,.7,.75)
}
// White ribs and pipes of the cargo bay, with crates floating all around.
function cargo(stage,yard){
 const arc=new T.TorusGeometry(1,.05,6,22,PI),line=new T.TorusGeometry(1,.016,5,22,PI),r=random(8),a=[]
 for(let s=M.fork+52,n=0;s<M.join-44;s+=22,n++){
  const p=frame(s,true),free=x=>clearance(p.x+p.lx*x,p.y-2,p.z+p.lz*x,p.y+9)
  const hi=beside(s,1,0),gap=hypot(hi.p.x-p.x,hi.p.z-p.z)
  if(gap<26&&hi.p.y-p.y<17)continue
  const [b,l]=yard.on(p,0,-2,0)
  b.mesh(arc,white,0,0,0,13.6,14.4,22);l.mesh(line,n%2?gold:mint,0,0,-.9,12.9,13.7,22)
  for(const d of [-1,1]){b.box(0x4b46b8,d*13.6,1,0,2.4,4.6,3.4);b.box(gold,d*13.6,3.6,0,2.6,.5,3.6)}
  a.push(s)
 }
 for(let i=1;i<a.length;i++)if(a[i]-a[i-1]<25)for(const u of [.45,1.2,PI-1.2,PI-.45]){const q=s=>{const p=frame(s,true),x=13.9*cos(u),y=14.6*sin(u)-2;return [p.x+p.lx*x+p.ux*y,p.y+p.ly*x+p.uy*y,p.z+p.lz*x+p.uz*y]},[b]=yard.at(frame(a[i],true).x,0,frame(a[i],true).z);b.base.identity();b.rod(u<1||u>2.2?grey:0x6a5ae0,q(a[i-1]),q(a[i]),.42)}
 // Drifting crates, bottles and dropped sushi tumble slowly in the bay.
 const kinds=[b=>P.crate(b,b,1,0x4b6fe0),b=>P.crate(b,b,1,0xf2a93a),b=>P.soyFish(b,1.5),b=>{b.mesh(P.capsule,P.rice,0,-.3,0,.55,.7,.6,0,0,PI/2);b.oval(P.salmon,0,.3,0,1.45,.4,.75);for(const i of [-1,0,1])b.box(0xffd2b4,i*.5,.66-.06*i*i,0,.12,.1,1)}],put=kinds.map(()=>[])
 for(let i=0;i<260&&put.flat().length<84;i++){
  const s=M.fork+36+r()*(M.join-M.fork-70),p=frame(s,true),t=r()*PI*2,e=17+r()*26,x=p.x+p.lx*e*cos(t),y=p.y+e*.8*sin(t)+2,z=p.z+p.lz*e*cos(t),k=1+r()*1.9
  if(clearance(x,y-3*k-10,z,y+3*k)<2*k+2||put.flat().some(q=>hypot(q[0]-x,q[1]-y,q[2]-z)<7))continue
  put[Math.floor(r()**1.3*4)].push([x,y,z,k,r()*6,.12+r()*.4])
 }
 // A few more follow the whole station.
 for(let i=0;i<60;i++){const s=r()*M.fork+(i%3?0:M.home+200-M.length),p=beside(s+(s<0?M.length:0),r()<.6?-1:1,24+r()*50),y=p.y-10+r()*40,k=1+r()*1.6;if(clearance(p.x,y-16,p.z,y+4)>7)put[i%4].push([p.x,y,p.z,k,r()*6,.1+r()*.3])}
 // East and west are separate, so one half is usually out of view.
 const o=new T.Object3D(),sets=kinds.flatMap((draw,i)=>{const g=P.bake(stage.toy,draw);return [put[i].filter(q=>q[0]<20),put[i].filter(q=>q[0]>=20)].filter(list=>list.length).map(list=>{const m=new T.InstancedMesh(g,stage.toy,list.length);m.name='Drifting cargo';m.castShadow=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.root.add(m);return {m,list}})})
 const move=t=>sets.forEach(({m,list})=>{for(let i=0;i<list.length;i++){const q=list[i];o.position.set(q[0],q[1]+1.2*sin(t*.5+q[4]),q[2]);o.rotation.set(q[4]+t*q[5],q[4]*2+t*q[5]*.7,t*q[5]*.4);o.scale.setScalar(q[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true})
 move(0);for(const {m} of sets){m.computeBoundingSphere();m.boundingSphere.radius+=3}
 stage.updates.push(move)
}
export function station(stage,land,edge){
 const yard=new P.Yard(stage),holo=new Batch(stage.root,P.hologram()),spots=[]
 greatWheel(stage);docking(stage,yard);hoops(stage,yard);engines(stage,yard,land);aura(stage,edge)
 terraces(stage,yard,land,holo,spots);cargo(stage,yard)
 // Large menus hang over the bends, where drivers look far ahead.
 for(const [s,side,e,h,i,w] of [[M.orbit+190,-1,10,15,9,11],[M.exit+52,-1,13,15,7,10],[M.fork+128,-1,16,18,2,10],[M.fork+216,-1,16,18,3,10],[M.join+40,1,12,14,13,9],[M.dive+110,-1,14,15,6,10],[M.home+255,-1,14,15,15,11]]){
  const q=beside(s,side,e+w/2),f=frame(s-46),y=q.y+h;if(clearance(q.x,y-w/2,q.z,y+w/2)<w/2+.5)continue
  holo.origin(q.x,y,q.z,Math.atan2(f.x-q.x,f.z-q.z));P.card(holo,i,0,0,0,w)
 }
 const cards=holo.finish('Holographic menus',false);cards.renderOrder=12;cards.userData.effects=true
 return {yard,spots}
}
