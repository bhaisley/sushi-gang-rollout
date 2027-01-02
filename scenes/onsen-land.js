// The volcano of Dragon Onsen: one height field shaped from the road, and all
// the lava that runs over it. The ground dips below the lava, so every shore
// is a real edge. Lava always lies well below the road.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {markers as M,branchRatio,widthAt,clamp,mix,smooth} from '../sky-track.js'
import {path,lowPath,random} from './kit.js'
import {noise,beside} from './peak-land.js'
export {noise,beside,random}
export const clock={value:0}
export const CONE=[2,-70],RIM=54
const {sin,cos,abs,hypot,min,max,PI}=Math
// Lakes: x, z, radius, level. The crater comes first.
export const lakes=[[CONE[0],CONE[1],43,99],[124,50,43,20.5],[-52,86,33,12],[-106,384,21,8],[154,-176,25,40],[-102,-232,21,42]]
// Rivers join the lakes: x, z, half width, level.
const river=[[-58,112,9,12],[-82,146,8,11.4],[-100,196,7.5,10.6],[-98,250,8,9.8],[-108,310,7.5,9],[-106,370,9,8]]
// Falls start here and look for the steepest way down to a lake.
const springs=[[-20,-10,10,2],[66,38,7,1],[109,20,5,1],[112,-136,6,4],[-58,-248,5,5]]
// The tail of the dragon lies on the western slope: x, y, z, thickness.
export const tail=[[48,74,-352,13],[-30,77,-346,13],[-104,66,-310,12],[-166,54,-240,10.5],[-204,45,-150,8.5],[-216,40,-60,6.5],[-206,39,14,4.6],[-184,48,58,2.8]]
export const bridge=s=>s>M.out+128&&s<M.crater-22||s>M.crater-1&&s<M.spiral-3
const gapAt=s=>s>M.pipe-44&&s<M.out?mix(4.6,9.5,smooth((M.pipe+34-s)/20))*smooth((s-M.pipe+44)/8)+2.2*(1-smooth((s-M.pipe+44)/8)):2.2

const rough=(x,z)=>noise(x,z)*.6+noise(x*2.1+7,z*2.1)*.28+noise(x*4.3,z*4.3+5)*.12
function roads(){
 const list=[],add=(points,branch)=>{
  for(let i=0;i<points.length;i+=4){
   const p=points[i],s=branch?M.fork+i/branchRatio:i,pipe=s>=M.pipe&&s<M.out
   const group=branch?1:s<M.join?0:s<M.out?2:s<M.spiral?3:s<M.home?4:5
   list.push({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz,c2:p.lx**2+p.lz**2,half:pipe?s<M.pipe+19?30:12:widthAt(s,branch),s,group,bridge:!branch&&bridge(s),gap:branch?2:gapAt(s)})
  }
 }
 add(path,false);add(lowPath,true)
 return list
}
// Nearest point of a polyline: distance past its edge and its value there.
function along(list,x,z){
 let d=1e9,v=0
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i],u=b[0]-a[0],w=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*w)/(u*u+w*w),0,1)
  const e=hypot(a[0]+u*t-x,a[1]+w*t-z)-mix(a[2],b[2],t)
  if(e<d){d=e;v=mix(a[3],b[3],t)}
 }
 return [d,v]
}
const shore=(x,z,r)=>r*(1+.09*sin(3*Math.atan2(z,x)+r)+.05*sin(7*Math.atan2(z,x)))
const axis=(lo,hi,step,end)=>{
 const mid=[],low=[],high=[]
 for(let v=lo;v<=hi;v+=step)mid.push(v)
 for(let v=lo,d=step;v>-end;){d*=1.26;v-=d;low.unshift(v)}
 for(let v=mid.at(-1),d=step;v<end;){d*=1.26;v+=d;high.push(v)}
 return [...low,...mid,...high]
}
let made
export function survey(sites){
 if(made)return made
 const list=roads(),X=axis(-262,316,4.5,1000),Z=axis(-388,484,4.5,1000),nx=X.length,nz=Z.length
 const Y=new Float32Array(nx*nz),E=new Float32Array(nx*nz),heat=new Float32Array(nx*nz)
 const near=Array.from({length:6},()=>({d:0,r:null})),[cx,cz]=CONE
 const pins=tail.map(([x,y,z,r])=>[x,y-r*.75,z]);for(let i=0;i<20;i++)pins.push([cx+cos(i*PI/10)*(RIM+3),120,cz+sin(i*PI/10)*(RIM+3)])
 const tails=tail.map(([x,y,z,r])=>[x,z,r*.7,y-r*.75])
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=X[i],z=Z[j],rc=hypot(x-cx,z-cz)
  for(const g of near)g.d=1e9
  let sum=0,all=0,e0=1e9
  for(const r of list){
   const dx=x-r.x,dz=z-r.z,d=Math.sqrt(dx*dx+dz*dz)-r.half,g=near[r.group]
   if(d<g.d){g.d=d;g.r=r}
   if(d<e0)e0=d
   if(r.bridge)continue
   const e=max(0,d-3),a=e*e+6,w=1/(a*Math.sqrt(a))
   sum+=w*r.y;all+=w
  }
  for(const [a,b,c] of pins){const e=(a-x)**2+(c-z)**2+20,w=5/(e*Math.sqrt(e));sum+=w*b;all+=w}
  const wild=rough(x/44,z/44)-.5
  // Low hills outside, higher ones at the back.
  const far=4+18*noise(x/170+3,z/170+9)+smooth((rc-380)/320)*70*noise(x/130,z/130+4)**2
  let h=mix(sum/all-2.4,far,smooth((e0-30)/110)*smooth((rc-150)/90))
  h+=wild*26*smooth((e0-11)/32)
  // Old flows froze in broad steps.
  const q=h/12+wild*1.5,f=q-Math.floor(q),step=(Math.floor(q)+smooth((f-.42)/.26)-wild*1.5)*12
  h=mix(h,step,.8*smooth((e0-8)/9))
  // The crater: a ragged lip, then a wall down to the lake.
  const ring=rc+3*sin(5*Math.atan2(z-cz,x-cx))
  if(ring<RIM+9&&rc<RIM+14)h=mix(h,ring<RIM-1?90:121.5+wild*9,ring<RIM-1?smooth((RIM+1-ring)/7):smooth((RIM+9-ring)/8))
  // Two horns rise on either side of the saddle which carries the road.
  const horn=smooth((abs(x-cx)-16)/34)*smooth(1-abs(ring-RIM-15)/(ring<RIM+15?17:46))*smooth((e0-9)/24)
  h+=horn*(x<cx?62:50)*(1+wild*.5)
  for(const p of sites){
   const d=hypot(x-p.x,z-p.z)
   if(d<p.r+13)h=mix(h,p.y,1-smooth((d-p.r)/(p.soft||11)))
  }
  const lie=along(tails,x,z);if(lie[0]<14)h=mix(h,min(h+3,lie[1]),1-smooth(lie[0]/14))
  const order=near.filter(g=>g.d<40).sort((a,b)=>b.r.y-a.r.y)
  const deck=({r})=>{
   const t=clamp(((x-r.x)*r.lx+(z-r.z)*r.lz)/r.c2,-r.half-2,r.half+2)
   return r.y+r.ly*t-r.gap
  }
  for(const g of order)if(!g.r.bridge)h=mix(h,deck(g),1-smooth((g.d-(g.r.group===1?1:2))/(g.r.group===1?6:9)))
  for(const g of order){
   const e=max(0,g.d-3)
   h=min(h,deck(g)-(g.r.bridge?6:0)+(e<6?e*.62:3.7+(e-6)*4.5))
  }
  // Lava carves its bed last, but it never undermines a road.
  let warm=0
  const pour=(d,level)=>{
   const hold=smooth((e0-1.5)/5)
   if(d<16&&e0>1.5)h=mix(h,min(h,level-3.4+max(0,d+5)*.62+max(0,d)*1.1),hold)
   warm=max(warm,(1-smooth((d+2)/20))*(1-smooth((h-level-2)/22)))
  }
  lakes.forEach(([a,b,r,y])=>{const d=hypot(x-a,z-b)-shore(x-a,z-b,r);if(d<30)pour(d,y)})
  const flow=along(river,x,z);if(flow[0]<30)pour(...flow)
  Y[j*nx+i]=h;E[j*nx+i]=e0;heat[j*nx+i]=warm
 }
 const find=(a,v)=>{let l=0,r=a.length-2;while(l<r){const m=l+r+1>>1;if(a[m]<=v)l=m;else r=m-1}return l}
 const y=(x,z)=>{
  const i=find(X,x),j=find(Z,z),u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1),n=j*nx+i
  return u+v<1?Y[n]+(Y[n+1]-Y[n])*u+(Y[n+nx]-Y[n])*v:Y[n+nx+1]+(Y[n+nx]-Y[n+nx+1])*(1-u)+(Y[n+1]-Y[n+nx+1])*(1-v)
 }
 const edge=(x,z)=>E[find(Z,z)*nx+find(X,x)],hot=(x,z)=>heat[find(Z,z)*nx+find(X,x)]
 const up=(x,z)=>{const a=y(x+3,z)-y(x-3,z),b=y(x,z+3)-y(x,z-3);return 6/hypot(6,a,b)}
 return made={X,Z,Y,E,heat,nx,nz,y,up,edge,hot}
}

// One small tiling picture: soft noise, cracks between cells, a second noise.
let pattern
export function cracks(){
 if(pattern)return pattern
 const n=256,data=new Uint8Array(n*n*4),r=random(5),k=8,seeds=Array.from({length:k*k},()=>[r(),r(),r()])
 const wrapped=(x,y,f,s)=>{
  const u=x/n*f,v=y/n*f,a=Math.floor(u),b=Math.floor(v),p=smooth(u-a),q=smooth(v-b),at=(i,j)=>noise(i%f+s*17,j%f+s*31)
  return mix(mix(at(a,b),at(a+1,b),p),mix(at(a,b+1),at(a+1,b+1),p),q)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const bend=wrapped(x,y,16,3)-.5,u=x/n*k+bend*.5,v=y/n*k+(wrapped(x,y,16,4)-.5)*.5,a=Math.floor(u),b=Math.floor(v);let d1=9,d2=9
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
   const s=seeds[((b+j+k)%k)*k+(a+i+k)%k],d=hypot(a+i+s[0]-u,b+j+s[1]-v)
   if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d
  }
  data.set([(wrapped(x,y,6,1)*.6+wrapped(x,y,16,2)*.4)*255,min(1,(d2-d1)*1.5)*255,(wrapped(x,y,24,5)*.6+wrapped(x,y,64,6)*.4)*255,255],(y*n+x)*4)
 }
 pattern=new T.DataTexture(data,n,n)
 pattern.wrapS=pattern.wrapT=T.RepeatWrapping;pattern.minFilter=T.LinearMipmapLinearFilter;pattern.magFilter=T.LinearFilter
 pattern.generateMipmaps=true;pattern.anisotropy=4;pattern.needsUpdate=true;pattern.userData.keep=true
 return pattern
}
function basalt(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0})
 m.name='Volcano'
 m.customProgramCacheKey=()=>'onsen land'
 m.onBeforeCompile=shader=>{
  shader.uniforms.spots={value:cracks()};shader.uniforms.lavaTime=clock
  shader.vertexShader='attribute vec3 cover;varying vec3 vCover,vLand,vSlope;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCover=cover;vLand=position;vSlope=normal;')
  shader.fragmentShader='uniform sampler2D spots;uniform float lavaTime;varying vec3 vCover,vLand,vSlope;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float up=normalize(vSlope).y;
   vec2 wall=vec2((vLand.x+vLand.z)*.72,vLand.y),spot=up<.62?wall:vLand.xz;
   vec4 wide=texture2D(spots,spot*.0105),tight=texture2D(spots,spot.yx*.041+.31);
   {
    float n=wide.r*.6+tight.b*.4;
    vec3 c=diffuseColor.rgb*mix(.8,1.16,smoothstep(.46,.52,n));
    // Fallen maple leaves drift over the gravel.
    c=mix(c,mix(vec3(.42,.07,.05),vec3(.7,.2,.05),step(.52,tight.b)),vCover.y*smoothstep(.5,.56,tight.r*.55+wide.b*.45));
    // Basalt columns on the cliffs, layered slabs elsewhere.
    float column=texture2D(spots,vec2(wall.x*.06,wall.y*.006)).g,layer=fract(vLand.y*.1+wide.r*1.6);
    vec3 stone=mix(vec3(.085,.075,.1),vec3(.2,.165,.2),smoothstep(.1,.5,column));
    stone*=mix(.78,1.2,smoothstep(.45,.5,layer));
    stone+=vec3(.12,.06,.05)*smoothstep(.9,.95,layer);
    c=mix(c,stone,smoothstep(-.03,.03,.76-up+(n-.5)*.3));
    diffuseColor.rgb=c;
   }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {
    // Light from the lava climbs its banks. The thin crust glows in its cracks.
    float pulse=.85+.15*sin(lavaTime*1.3+vLand.x*.07+vLand.z*.05);
    vec2 q=vLand.xz*.052;float seam=1.-smoothstep(.03,.17,texture2D(spots,q).g+.09*(tight.r-.5));
    float fine=1.-smoothstep(.02,.1,texture2D(spots,q*2.3+.4).g);
    totalEmissiveRadiance+=vec3(1.,.2,.03)*vCover.x*vCover.x*(.16+.3*tight.b)*pulse;
    totalEmissiveRadiance+=(vec3(2.3,.62,.07)*seam+vec3(.9,.16,.02)*fine)*vCover.z*pulse*step(.5,up);
   }`)
 }
 return m
}
export function buildLand(stage,land){
 const {X,Z,Y,E,heat,nx,nz}=land,m=basalt(),c=new T.Color(),ash=new T.Color(0x3b343f),soil=new T.Color(0x51402f),moss=new T.Color(0x4a5a33),black=new T.Color(0x241f2a)
 const cutX=[0,.5,1].map(v=>Math.round(v*(nx-1))),cutZ=[0,.5,1].map(v=>Math.round(v*(nz-1)))
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){
  const x0=cutX[a],x1=cutX[a+1],z0=cutZ[b],z1=cutZ[b+1],w=x1-x0+1,count=w*(z1-z0+1)
  const p=new Float32Array(count*3),n=new Float32Array(count*3),col=new Float32Array(count*3),cover=new Float32Array(count*3),ix=[]
  let k=0
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++,k++){
   const at=(u,v)=>Y[clamp(v,0,nz-1)*nx+clamp(u,0,nx-1)],x=X[i],z=Z[j],y=at(i,j)
   const sx=(at(i+1,j)-at(i-1,j))/(X[min(nx-1,i+1)]-X[max(0,i-1)]),sz=(at(i,j+1)-at(i,j-1))/(Z[min(nz-1,j+1)]-Z[max(0,j-1)]),l=1/hypot(sx,1,sz)
   p.set([x,y,z],k*3);n.set([-sx*l,l,-sz*l],k*3)
   const park=green(x,z,y),h=heat[j*nx+i],u=noise(x/38,z/38)
   c.copy(ash).lerp(black,h*.8).lerp(u>.5?moss:soil,park*(1-h)*(.55+.45*u));col.set([c.r,c.g,c.b],k*3)
   cover.set([h,park*(1-h),crust(x,z,y)*smooth((E[j*nx+i]+6)/5)],k*3)
   if(i<x1&&j<z1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)
  }
  const g=new T.BufferGeometry()
  for(const [q,v] of [['position',p],['normal',n],['color',col],['cover',cover]])g.setAttribute(q,new T.BufferAttribute(v,3))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2).map((_,i)=>p[Math.floor(i/2)*3+(i%2?2:0)]/20),2))
  g.setIndex(ix);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name='Volcano';o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
  stage.root.add(o)
 }
}
// Where moss, maples and gardens grow: low, and away from the crater.
export const green=(x,z,y)=>smooth((64-y)/24)*smooth((z-60)/50+max(0,x-212)/40+max(0,-x-120)/40)*(1-smooth(crust(x,z,0)*3))
// The glowing crust lies around the short cut, and on the flanks of the crater.
export const crust=(x,z,y)=>{
 let d=1e9;for(let i=20;i<lowPath.length-20;i+=6)d=min(d,hypot(lowPath[i].x-x,lowPath[i].z-z))
 const r=hypot(x-CONE[0],z-CONE[1])
 return max(1-smooth((d-19)/12),.6*smooth((124-r)/34)*smooth((y-36)/16))
}

// Lava flows in the shader: bright seams, dark drifting plates.
export function lavaMaterial(){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,fog:true});m.userData.keepShader=true;m.name='Lava'
 m.customProgramCacheKey=()=>'onsen lava'
 m.onBeforeCompile=shader=>{
  shader.uniforms.spots={value:cracks()};shader.uniforms.lavaTime=clock
  shader.vertexShader='attribute vec3 flow;varying vec3 vFlow;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFlow=flow;')
  shader.fragmentShader='uniform sampler2D spots;uniform float lavaTime;varying vec3 vFlow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   float fast=smoothstep(2.,9.,vFlow.z);
   vec2 q=vec2(vFlow.x,(vFlow.y-lavaTime*vFlow.z)*mix(1.,.34,fast))*.03;
   vec2 warp=texture2D(spots,q*.43+lavaTime*.006).rb-.5;
   float seam=texture2D(spots,q+warp*.16).g,small=texture2D(spots,q*2.7-warp*.2+.3).g,slow=texture2D(spots,q*.31-lavaTime*.004).r;
   float plate=smoothstep(.1,.42,seam+(slow-.5)*.5)*mix(.94,.62,fast),skin=smoothstep(.05,.4,small);
   vec3 hot=mix(vec3(1.5,.34,.03),vec3(1.9,.98,.24),smoothstep(.55,.15,seam+(slow-.5)*.7));
   vec3 dark=mix(vec3(.62,.085,.015),vec3(.16,.03,.03),skin);
   diffuseColor.rgb=mix(hot,dark,plate);`)
 }
 return m
}
export function buildLava(stage,land){
 const p=[],flow=[],ix=[],put=(x,y,z,u,v,s)=>{p.push(x,y,z);flow.push(u,v,s);return p.length/3-1}
 for(const [x,z,r,y] of lakes){
  const n=30,mid=put(x,y,z,x,z,.5),R=r*1.2+5;let first
  for(let i=0;i<n;i++){const a=i/n*PI*2,k=put(x+cos(a)*R,y,z+sin(a)*R,x+cos(a)*R,z+sin(a)*R,.5);first??=k;ix.push(mid,first+(i+1)%n,k)}
 }
 const ribbon=(rows,speed,y)=>{
  let run=0
  rows.forEach(([x,z,w,h],i)=>{
   const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v)||1
   if(i)run+=hypot(x-a[0],z-a[1],h-a[3])
   const ids=[-1,0,1].map(s=>{const X=x-v/l*w*s,Z=z+u/l*w*s;return put(X,y?y(X,Z,h,s):h,Z,s*w+x*.3,run,speed)})
   if(i)for(const q of [0,1])ix.push(ids[q]-3,ids[q],ids[q]-2,ids[q]-2,ids[q],ids[q]+1)
  })
 }
 const fine=[];river.slice(1).forEach((b,i)=>{const a=river[i];for(let k=0;k<(i===river.length-2?9:8);k++)fine.push(a.map((v,j)=>mix(v,b[j],k/8)+(j===2?5:j===3?.05:0)))})
 ribbon(fine,2.4)
 stage.splash=[]
 for(const [X,Z,wide,to] of springs){
  let x=X,z=Z,y=land.y(x,z),dx=0,dz=0;const rows=[],[lx,lz,,level]=lakes[to]
  for(let i=0;i<90&&y>level;i++){
   const gx=land.y(x+2.5,z)-land.y(x-2.5,z),gz=land.y(x,z+2.5)-land.y(x,z-2.5),l=hypot(gx,gz)||1,t=hypot(lx-x,lz-z)
   dx=dx*.5-gx/l*.2+(lx-x)/t*.42;dz=dz*.5-gz/l*.2+(lz-z)/t*.42
   const k=hypot(dx,dz)||1;rows.push([x,z,wide*(.55+.13*sin(i*.7)+min(.35,i*.02)),y])
   x+=dx/k*2;z+=dz/k*2;y=land.y(x,z)
  }
  rows.push([x,z,wide,level])
  ribbon(rows,11,(a,b,h,s)=>max(level-.5,land.y(a,b),h-2)+(s?.25:1.1))
  stage.splash.push([x,level,z,wide])
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('flow',new T.Float32BufferAttribute(flow,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 const o=new T.Mesh(g,lavaMaterial());o.name='Lava';o.matrixAutoUpdate=false;stage.root.add(o)
}
// The fountain of the crater, and small splashes where the falls land.
export function fountains(stage){
 const list=[[CONE[0]-25,99,CONE[1]+4,13,230,1]];for(const [x,y,z,w] of stage.splash)list.push([x,y,z,w*.5,14,.45])
 const r=random(8),n=list.reduce((a,l)=>a+l[4],0),g=new T.IcosahedronGeometry(1,0),m=new T.MeshBasicMaterial({color:0xffffff});m.userData.keepShader=true
 const o=new T.InstancedMesh(g,m,n),q=new T.Matrix4();let k=0
 m.onBeforeCompile=s=>{
  s.uniforms.lavaTime=clock
  // The matrix carries start, sideways speed, lift, size and phase.
  s.vertexShader='uniform float lavaTime;varying float vLife;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec3 from=instanceMatrix[3].xyz,push=instanceMatrix[0].xyz;float size=instanceMatrix[1].x,phase=instanceMatrix[1].y,span=push.y/11.;
   float t=fract(phase+lavaTime/span)*span;vLife=t/span;
   vec3 at=from+vec3(push.x*t,push.y*t-11.*t*t,push.z*t);
   float close=smoothstep(7.,45.,distance(at,cameraPosition));
   vec4 mvPosition=modelViewMatrix*vec4(at+transformed*size*close*(1.15-.6*vLife),1.);
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='varying float vLife;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(vec3(2.1,1.35,.42),vec3(1.1,.16,.02),smoothstep(.1,.95,vLife));')
 }
 for(const [x,y,z,w,count,power] of list)for(let i=0;i<count;i++){
  const a=r()*6.283,b=r(),s=(.6+6*b)*power,up=(power===1?24+r()*30:13+r()*7)
  q.set(cos(a)*s,(power*.6+.3)*(.7+r()*1.6)*(power===1?.85:.8),0,x+(r()-.5)*w*.3, up,r(),0,y, sin(a)*s,0,0,z+(r()-.5)*w*.3, 0,0,0,1);o.setMatrixAt(k++,q)
 }
 o.name='Lava fountain';o.userData.effects=true;o.frustumCulled=false;o.castShadow=false;stage.root.add(o)
}
// Loose plates of crust float on the lakes and turn slowly with the flow.
export function rafts(stage){
 const r=random(31),g=new T.CylinderGeometry(1,.86,.5,7,1),m=new T.MeshStandardMaterial({color:0x2c2530,roughness:.95,flatShading:true}),list=[]
 for(const [x,z,R,y] of lakes)for(let i=0;i<R*.5;i++){const a=r()*6.28,e=R*.94*Math.sqrt(r());list.push([x+cos(a)*e,y+.05,z+sin(a)*e,1.1+r()*3.1,a])}
 for(const [x,z,w,y] of river)for(let i=0;i<5;i++)list.push([x+(r()-.5)*w*1.6,y+.05,z+(r()-.5)*30,.9+r()*1.5,r()*6])
 const o=new T.InstancedMesh(g,m,list.length),q=new T.Object3D()
 list.forEach(([x,y,z,s,a],i)=>{q.position.set(x,y,z);q.rotation.y=a;q.scale.set(s,1.2,s*(.6+.4*r()));q.updateMatrix();o.setMatrixAt(i,q.matrix)})
 o.name='Lava crust';o.receiveShadow=true;o.castShadow=false;o.computeBoundingSphere();stage.root.add(o)
}
