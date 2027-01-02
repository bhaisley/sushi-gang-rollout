// The colossal stone dragon, asleep round its volcano. The road runs in over
// its tongue, through the belly and out between bare ribs.
import * as T from '../vendor/three.module.js'
import {Batch,cream} from '../sky-paint.js'
import {markers as M,RADIUS,CIRCLE,clamp,mix,smooth} from '../sky-track.js'
import {frame} from './kit.js'
import {cracks,clock,noise,tail} from './onsen-land.js'
const {sin,cos,abs,PI,max,min,hypot}=Math
const jade=[0x258a80,0x37a394,0x1d7472,0x4fb39a],belly=0xb79a72,bone=0xe2cfa6,bone2=0xc9b084,dark=0x2a3a40,gold=0xffb53a,mane=0xd8552f,mane2=0xf08a3a
const orb=new T.SphereGeometry(1,20,14),low=new T.SphereGeometry(1,10,7),spike=new T.ConeGeometry(1,1,7)
// Skin covers the first part of the tube, ribs the rest.
export const skin=()=>[M.pipe+18,M.out-132]
// A point around the tube. a runs from the belly (0) over the left side to the
// spine (pi), r is metres from the axis.
const ring=new Map()
function at(s,a,r){
 const key=Math.round(s*100);let f=ring.get(key);if(!f)ring.set(key,f=frame(s))
 const x=sin(a)*r,y=RADIUS-cos(a)*r
 return [f.x+f.lx*x+f.ux*y,f.y+f.ly*x+f.uy*y,f.z+f.lz*x+f.uz*y]
}
// Windows between the scales let the evening in on both sides.
const window=(u,a)=>{const k=u-26,n=((k%48)+48)%48;return k>0&&k<176&&n<15&&abs(abs(a-PI)-PI*.44)<.36}
const girth=s=>{const [a,b]=skin(),t=(s-a)/(b-a);return 20.2+2.3*sin(PI*clamp(t*1.1,0,1))}
// Loft of quads through rows of points, closed or open.
function loft(b,rows,cols,f,color){
 const p=Array.from({length:rows+1},(_,i)=>Array.from({length:cols+1},(_,j)=>f(i/rows,j/cols)))
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const c=color(i,j);if(c!==null)b.quad(c,p[i][j],p[i+1][j],p[i+1][j+1],p[i][j+1])}
}
function stone(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,metalness:.02});m.name='Dragon stone'
 m.customProgramCacheKey=()=>'onsen dragon'
 m.onBeforeCompile=s=>{
  s.uniforms.spots={value:cracks()}
  s.vertexShader='varying vec3 vStone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStone=position;')
  s.fragmentShader='uniform sampler2D spots;varying vec3 vStone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 q=vec2((vStone.x+vStone.z)*.7,vStone.y);vec4 a=texture2D(spots,q*.03),b=texture2D(spots,q.yx*.11);
   diffuseColor.rgb*=mix(.74,1.15,smoothstep(.36,.6,a.r*.6+b.b*.4))*mix(.7,1.,smoothstep(.0,.09,b.g+a.b*.1));}`)
 }
 return m
}
// The inside: a lava tube, black rock with embers deep in its cracks.
function throat(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.7,metalness:.05});m.name='Lava tube';m.userData.noShadow=true
 m.customProgramCacheKey=()=>'onsen throat'
 m.onBeforeCompile=s=>{
  s.uniforms.spots={value:cracks()};s.uniforms.lavaTime=clock
  s.vertexShader='varying vec2 vWall;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWall=uv;')
  s.fragmentShader='uniform sampler2D spots;uniform float lavaTime;varying vec2 vWall;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec2 q=vWall;float n=texture2D(spots,q*.37).r,seam=1.-smoothstep(.02,.2,texture2D(spots,q).g+(n-.5)*.25);
   float beat=.72+.28*sin(lavaTime*1.6-q.y*5.);
   totalEmissiveRadiance+=vec3(1.9,.46,.05)*seam*beat+vec3(.07,.012,.016)*(.4+n);}`)
 }
 return m
}
function body(stage){
 const [a0,a1]=skin(),rows=Math.round((a1-a0)/5),cols=26,parts=Math.ceil(rows/16)
 for(let q=0;q<parts;q++){
  const b=new Batch(stage.root,stage.stone);b.origin()
  for(let i=q*16;i<min(rows,q*16+16);i++)for(let j=0;j<cols;j++){
   // Staggered plates, each lifted at its back edge over the next one.
   const s=a0+(a1-a0)*i/rows,z=a0+(a1-a0)*min(rows,i+1)/rows,o=i%2*.5,l=(j+o)/cols*PI*2,r=(j+1+o)/cols*PI*2,m=(l+r)/2
   if(window(s-a0,m)||window(z-a0,m))continue
   const under=cos(m)>.55,g=girth(s),h=girth(z),lift=under?.5:1.5,c=under?(i%2?belly:0xa88a66):jade[(j*3+i*5+Math.floor(noise(i,j)*4))%4]
   b.quad(c,at(s,l,g),at(z,l,h+lift*.6),at(z,m,h+lift),at(s,m,g));b.quad(c,at(s,m,g),at(z,m,h+lift),at(z,r,h+lift*.6),at(s,r,g))
   b.quad(dark,at(z,l,h-.4),at(z,l,h+lift*.6),at(z,m,h+lift),at(z,m,h-.4));b.quad(dark,at(z,m,h-.4),at(z,m,h+lift),at(z,r,h+lift*.6),at(z,r,h-.4))
  }
  b.finish('Dragon body')
 }
 // The lining, with the same windows cut out of it.
 const p=[],uv=[],col=[],ix=[],c=new T.Color(),n=Math.round((a1-a0)/5),k=36
 for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
  const s=a0+(a1-a0)*i/n,a=j/k*PI*2,bump=noise(i*.8,(j%k)*.9);p.push(...at(s,a,16.5+bump*1.5));uv.push(j/k*4,(s-a0)/26)
  c.set(0x120c12).lerp(new T.Color(0x2a1a1f),bump);col.push(c.r,c.g,c.b)
  if(i<n&&j<k&&!window(s-a0+2.5,(j+.5)/k*PI*2)){const v=i*(k+1)+j;ix.push(v,v+k+1,v+1,v+1,v+k+1,v+k+2)}
 }
 const g=new T.BufferGeometry();for(const [name,v,w] of [['position',p,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,w))
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 const o=new T.Mesh(g,throat());o.name='Lava tube';o.matrixAutoUpdate=false;stage.root.add(o)
 // Gold rims around the windows, and the ragged end of the skin.
 const trim=new Batch(stage.root,stage.stone);trim.origin()
 for(let u=26;u<26+176;u+=48)for(const side of [-1,1]){
  const s0=a0+Math.ceil(u/5)*5-.5,s1=a0+Math.floor((u+15)/5)*5+.5
  for(let i=0;i<14;i++){const e=i/14*PI*2,f=(i+1)/14*PI*2,q=e=>at((s0+s1)/2+cos(e)*(s1-s0+2)/2,PI+side*(PI*.44+.43*sin(e)),19.6);trim.rod(i%2?bone:bone2,q(e),q(f),1.15)}
 }
 for(let j=0;j<26;j++){const a=(j+.5)/26*PI*2,z=a1+2+5*noise(j*2.3,4),c=jade[j%4];trim.quad(c,at(a1-1,a-.13,girth(a1)),at(a1-1,a+.13,girth(a1)),at(z,a+.05,19),at(z,a-.05,19));trim.quad(dark,at(a1-1,a-.13,17),at(a1-1,a+.13,17),at(z,a+.05,18.6),at(z,a-.05,18.6))}
 // A crest of flame-shaped fins from the neck to the last vertebra.
 for(let s=a0+12,i=0;s<M.out-24;s+=8.5,i++){
  const ribs=s>a1,r=ribs?19.5:girth(s)+.5,h=(ribs?5.5:10)*(.75+.25*sin(i*1.7)),f=(d,y,w)=>at(s+d,PI+w/20,r+y)
  for(const w of [-1,1]){const c=i%2?mane:mane2;trim.quad(c,f(-4,-.6,w*1.3),f(3.6,-.6,w*1.3),f(6,h*.5,0),f(0,h*.55,0));trim.quad(c,f(0,h*.55,0),f(6,h*.5,0),f(7.5,h,0),f(5,h*.96,0))}
 }
 trim.finish('Dragon crest')
}
function ribs(stage){
 const [,a1]=skin(),end=M.out-20
 const b=new Batch(stage.root,stage.stone);b.origin()
 for(let s=a1+13,i=0;s<end;s+=12.5,i++){
  const n=12,far=s>end-26
  for(const side of [-1,1])for(let k=0;k<n;k++){
   // Ribs hang from the spine and thin out towards the ground.
   const v=k/n,w=(k+1)/n,A=PI-side*(.12+v*2.3),B=PI-side*(.12+w*2.3),t=q=>mix(1.9,.75,q),r=q=>18.6+1.2*sin(q*PI),c=(k+i)%3?bone:bone2,d=1.7-v*.7,e=1.7-w*.7,lean=q=>s+q*q*5
   const P=(a,q,o,z)=>at(lean(q)+z,a,r(q)+o)
   b.quad(c,P(A,v,t(v),-d),P(B,w,t(w),-e),P(B,w,t(w),e),P(A,v,t(v),d));b.quad(bone2,P(A,v,-.6,-d),P(B,w,-.6,-e),P(B,w,-.6,e),P(A,v,-.6,d))
   for(const z of [-1,1])b.quad(z<0?bone:bone2,P(A,v,-.6,z*d),P(B,w,-.6,z*e),P(B,w,t(w),z*e),P(A,v,t(v),z*d))
  }
  // Vertebra
  for(const z of [0,6.2]){const q=at(s+z,PI,20.2);b.mesh(orb,z?bone2:bone,...q,z?2.1:3,z?1.9:2.6,z?2.1:3)}
 }
 b.finish('Dragon ribs')
}
// The head, in the frame of the road at the start of the tube. z runs into the
// mouth, so the snout is at z=-40.
const line=(list,z)=>{let i=1;while(i<list.length-1&&list[i][0]<z)i++;const a=list[i-1],b=list[i],t=smooth(clamp((z-a[0])/(b[0]-a[0]),0,1));return a.map((v,k)=>mix(v,b[k],t))}
// z, half width, height of the lip, height of the top
const upper=[[-46,8,19.5,23],[-42,13.5,18.5,28.5],[-34,16,18.5,28.5],[-20,15.5,20,28.5],[-9,18,22,33],[1,22.5,25,43],[12,25.5,24,48.5],[24,25.5,12,47],[38,22,8,39]]
function head(stage,lamps){
 const f=frame(M.pipe),b=new Batch(stage.root,stage.stone).at(f),lit=new Batch(stage.root,stage.glow).at(f)
 const over=(z,v,o=0)=>{const [,w,lip,top]=line(upper,z),a=PI*v,q=max(0,sin(a));return [cos(a)*(w+o)*(1-.16*q**3),lip+(top+o-lip)*q**.72,z]}
 loft(b,34,20,(u,v)=>over(-46+84*u,v,(u*34|0)%2*.35),(i,j)=>j<2||j>17?0x1b6264:jade[(i*3+j*(j>9?-1:1)+40)%4])
 // Palate and the closed front of the snout.
 loft(b,16,8,(u,v)=>{const z=-46+62*u,[,w,lip,top]=line(upper,z),x=1-2*v;return [x*w,mix(lip,min(top-3,lip+9),smooth((1-abs(x))*1.6))+u*3,z]},(i,j)=>i%2?0xa8434a:0x8f3340)
 b.mesh(orb,jade[3],0,24.6,-43.5,6,4.2,3.6);b.mesh(orb,gold,0,30,-30,2.2,1.6,9);b.mesh(orb,gold,0,33.5,-13,2,1.6,7)
 for(const s of [-1,1]){
  // Nostrils, and below them the teeth.
  b.mesh(orb,jade[1],s*7.8,28,-41,4.2,3.2,4.6,0,0,s*-.3);b.mesh(orb,0x11262a,s*8.2,27.4,-44.3,2.3,1.1,1.8,0,0,s*-.5)
  // Upper teeth. All tips end above the highest car.
  for(let i=0;i<9;i++){const z=-38+i*5.6,[,w,lip]=line(upper,z),h=i===0?8.6:i%2?5.4:7;b.mesh(spike,i%2?0xf6e9c8:cream,s*(w-1.6),lip+1-h/2,z,1.9,h,1.9,PI)}
  b.mesh(spike,cream,s*13.4,13.4,-41.5,2.5,15,2.5,PI,0,s*.08)
  // A heavy brow over a half-closed eye.
  b.mesh(orb,0x1b6a66,s*17.5,40,-2.5,8.4,7.4,6.6)
  lit.mesh(orb,0xffd24a,s*17.6,39.2,-5.6,7,6,5.6);lit.mesh(orb,0xff8a1f,s*17.4,38.8,-9,3.3,4.2,2.8);lit.mesh(orb,0x1a0d10,s*17.2,38.6,-11,1,3.5,1.2)
  for(let i=0;i<7;i++)b.mesh(orb,i%2?mane:mane2,s*(10+i*2.4),46.6+2.4*sin(i*.5)-i*.35,-6-2.2*sin(i*.55),2.6,2.1+.5*(i%2),3.1,0,0,s*.3)
  b.mesh(orb,jade[0],s*18,32.6,-5,7.4,2.6,6.2)
  // Cheek curls, ears and a mane that streams along the neck.
  for(let i=0;i<4;i++)b.mesh(orb,jade[i%4],s*(21+i*1.4),29-i*4,4+i*5,5,4.4,4.6)
  b.mesh(spike,jade[2],s*29,42,22,4,17,2.6,.9,0,-s*1.05);b.mesh(spike,0xd98a70,s*29,41.5,20.6,2.6,13,1.8,.9,0,-s*1.05)
  for(let i=0;i<9;i++){const a=.3+i*.27,x=s*cos(a)*26,y=15+sin(a)*29;b.mesh(spike,i%2?mane:mane2,x*1.1,y+4,42+i%3*2,5.2,25,3.4,1.15,s*-.35,-s*(.9-a*.55))}
  // Antlers.
  const horn=[[9,46,14],[14,55,24],[21,62,36],[27,72,44],[29,84,46]].map(([x,y,z])=>[s*x,y,z])
  for(let i=1;i<horn.length;i++){b.rod(i%2?bone:bone2,horn[i-1],horn[i],3.1-i*.55);b.dot(bone,...horn[i],3-i*.55)}
  b.rod(bone2,horn[2],[s*33,66,28],1.5,true);b.rod(bone2,horn[3],[s*20,82,37],1.3,true);b.rod(bone,horn[4],[s*33,95,42],1.1,true)
  // Long whiskers drift out to both sides.
  let old=[s*12,25,-43];for(let i=1;i<=12;i++){const t=i/12,q=[s*(12+34*t),25+9*sin(t*4.2)-3*t,-43-9*sin(t*2.4)+26*t*t];b.rod(gold,old,q,.95*(1-t)+.22);old=q}
 }
 // The lower jaw lies under the road. Its lips rise in front of the tube only.
 const jaw=[[-42,17,1],[-35,17.5,4.5],[-20,18,4],[-5,19,3.5],[1,21,-2],[18,24,-2.4]]
 for(const s of [-1,1]){
  loft(b,14,5,(u,v)=>{const z=-40+58*u,[,w,lip]=line(jaw,z),q=[[w-4,-1.9],[w-3,lip-1],[w-.5,lip],[w+1.5,lip-3],[w-1,-7],[0,-10]][Math.round(v*5)];return [s*q[0],min(q[1],q[1]),z]},(i,j)=>j<2?0xa8434a:jade[(i+j)%4])
  for(let i=0;i<7;i++){const z=-35+i*5.2,[,w,lip]=line(jaw,z),h=i===1?10:i%2?5.6:7;if(z<-1)b.mesh(spike,i%2?0xf6e9c8:cream,s*(w-1.6),lip-1+h/2,z,1.7,h,1.7)}
 }
 loft(b,10,6,(u,v)=>[(1-2*v)*(13+4*u),-2.2-.3*sin(v*PI),-43+46*u],(i,j)=>j===2||j===3?0xc24b55:0xd8636a)
 b.quad(jade[1],[-14,-1.6,-42],[14,-1.6,-42],[10,-10,-38],[-10,-10,-38])
 // A bather never forgets the towel.
 for(const [y,w,c] of [[49.4,13.5,0xffffff],[51.6,12.8,0xf1f4ff]]){b.box(c,0,y,13,w*2,2.3,17,0,.1);for(const x of [-.66,.66])b.box(0x1fb5b8,x*w,y,13,1.6,2.45,17.3,0,.1)}
 b.finish('Dragon head');lit.finish('Dragon eyes',false)
 for(const s of [-1,1])lamps.push([...local(f,s*18,39,-10),26,0xffb03a])
 // Lids blink now and then, and a bubble swells at the nose with every snore.
 const lids=new T.Group();lids.position.set(f.x,f.y,f.z)
 const lid=new Batch(lids,stage.stone);lid.at({...f,x:0,y:0,z:0})
 for(const s of [-1,1])lid.mesh(new T.SphereGeometry(1,20,8,0,PI*2,0,PI/2),0x2a8a80,s*17.6,39.8,-5.6,7.6,6.9,6.4)
 lid.finish('Dragon lids',false);stage.root.add(lids)
 const bubble=new T.Mesh(orb,new T.MeshStandardMaterial({color:0xbff4ff,transparent:true,opacity:.5,roughness:.05,metalness:.1,emissive:0x2a8f9a,emissiveIntensity:.5,depthWrite:false}))
 bubble.geometry.userData.keep=true;bubble.name='Snore bubble';bubble.userData.effects=true;stage.root.add(bubble)
 stage.updates.push(t=>{
  const k=smooth(.5+.5*sin(t*.9)),r=1.2+5.2*k;bubble.scale.set(r,r*1.06,r);const q=local(f,8.2,27.4+r*.3,-46-r*.95,spot);bubble.position.set(q[0],q[1],q[2])
  const open=max(0,sin(t*.37))**6,y=-1.9*(1-open);lids.position.set(f.x+f.ux*y,f.y+f.uy*y,f.z+f.uz*y)
 })
}
const spot=[0,0,0]
const local=(f,x,y,z,out=[])=>{out[0]=f.x+f.lx*x+f.ux*y+f.fx*z;out[1]=f.y+f.ly*x+f.uy*y+f.fy*z;out[2]=f.z+f.lz*x+f.uz*y+f.fz*z;return out}
// The tail curls on around the cone, with a fin of flame at its tip.
function rest(stage,land){
 const b=new Batch(stage.root,stage.stone);b.origin()
 const curve=new T.CatmullRomCurve3(tail.map(([x,y,z])=>new T.Vector3(x,y,z))),n=74,up=new T.Vector3(0,1,0)
 const P=Array.from({length:n+1},(_,i)=>{const t=i/n,p=curve.getPointAt(t),d=curve.getTangentAt(t),l=new T.Vector3().crossVectors(up,d).normalize(),u=new T.Vector3().crossVectors(d,l),k=t*(tail.length-1),j=min(tail.length-2,Math.floor(k));return {p,l,u,r:mix(tail[j][3],tail[j+1][3],k-j)}})
 const q=(i,a,o=0)=>{const {p,l,u,r}=P[i],x=sin(a)*(r+o),y=-cos(a)*(r+o);return [p.x+l.x*x+u.x*y,p.y+l.y*x+u.y*y,p.z+l.z*x+u.z*y]}
 for(let i=0;i<n;i++)for(let j=0;j<16;j++){const a=(j+i%2*.5)/16*PI*2,z=a+PI/8,m=(a+z)/2,o=P[i].r*.08,c=jade[(j*3+i*5)%4];b.quad(c,q(i,a),q(i+1,a,o*.5),q(i+1,m,o),q(i,m));b.quad(c,q(i,m),q(i+1,m,o),q(i+1,z,o*.5),q(i,z))}
 for(let i=1;i<n-3;i+=2){const r=P[i].r,c=i%4===1?mane:mane2;for(const w of [-1,1])b.quad(c,q(i,PI+w*.12),q(i+2,PI+w*.12),q(min(n,i+3),PI,r*.5),q(i+1,PI,r*.55))}
 const e=P[n].p;for(let i=0;i<9;i++){const a=(i-4)*.3;b.mesh(spike,i%2?mane:mane2,e.x+sin(a)*6,e.y+7+cos(a)*5,e.z+2,3.1,19-abs(i-4)*1.6,2.2,.25,0,-a)}
 // One paw rests by the gate, claws on the gravel.
 const s=M.pipe-20,f=frame(s),w=-34,x=f.x+f.lx*w,z=f.z+f.lz*w,y=land.y(x,z)
 b.origin(x,y-1,z,Math.atan2(-f.fx,-f.fz))
 b.mesh(orb,jade[0],0,5,-9,9,8,13);b.mesh(orb,jade[1],0,11,-22,9,11,11)
 for(let i=0;i<4;i++){const k=(i-1.5)*5.2;b.mesh(orb,jade[i%2+1],k,3.4,2-abs(i-1.5)*2,3.1,3.6,6);b.mesh(orb,jade[3],k,3,7-abs(i-1.5)*2,2.7,2.9,3.4);b.mesh(spike,cream,k,2.4,12-abs(i-1.5)*2,1.7,7,1.7,PI/2+.25)}
 b.finish('Dragon tail')
}
export function dragon(stage,land,lamps){
 ring.clear();stage.stone=stone()
 body(stage);ribs(stage);head(stage,lamps);rest(stage,land)
}
