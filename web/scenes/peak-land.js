// The mountain of Wasabi Peak: one height field, shaped from the road itself.
// Every road pulls the ground up to just below its deck, lower roads carve
// through higher ground, and bridges only keep the ground down.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {markers as M,branchRatio,widthAt,clamp,mix,smooth} from '../sky-track.js'
import {path,lowPath,random} from './kit.js'

const GAP=2.2,STEP=3.3,LEDGE=13
const hash=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
export function noise(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
const rough=(x,z)=>noise(x,z)*.6+noise(x*2.1+7,z*2.1)*.28+noise(x*4.3,z*4.3+5)*.12
// Ice cave, in metres of the main road.
export const cave=()=>[M.fork+75,M.join-66]
export const isBridge=s=>s>M.join-10&&s<M.summit+14||s>M.out-46&&s<M.out+136
// A spot beside the road. side 1 is left of the driver, e metres past the edge.
export function beside(s,side,e,branch=false){
 const i=Math.round(branch?(s-M.fork)*branchRatio:s),list=branch?lowPath:path
 const p=list[clamp(i,0,list.length-1)],c=Math.hypot(p.lx,p.lz),d=side*(widthAt(s,branch)+e)
 return {x:p.x+p.lx/c*d,z:p.z+p.lz/c*d,y:p.y,p,yaw:Math.atan2(-p.fx,-p.fz)}
}
function roads(){
 const list=[],add=(points,branch)=>{
  for(let i=0;i<points.length;i+=4){
   const p=points[i],s=branch?M.fork+i/branchRatio:i,[a,b]=cave()
   const group=branch?1:s<M.fork?0:s<M.join?2:s<M.out?3:s<M.home?4:0
   const tunnel=branch?6.3*smooth(Math.min(s-a+12,b+12-s)/12):0
   list.push({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz,c2:p.lx**2+p.lz**2,half:widthAt(s,branch)+tunnel,s,group,bridge:!branch&&isBridge(s),branch,tunnel})
  }
 }
 add(path,false);add(lowPath,true)
 return list
}
// Distant valley with hills and a few lakes.
const far=(x,z)=>{
 const r=Math.hypot(x,z+40)
 return -7+28*noise(x/190+3,z/190+9)+smooth((r-430)/300)*55*noise(x/120,z/120+4)**2
}
const axis=(lo,hi,step,end)=>{
 const mid=[],low=[],high=[]
 for(let v=lo;v<=hi;v+=step)mid.push(v)
 for(let v=lo,d=step;v>-end;){d*=1.24;v-=d;low.unshift(v)}
 for(let v=mid.at(-1),d=step;v<end;){d*=1.24;v+=d;high.push(v)}
 return [...low,...mid,...high]
}
let made
export function survey(sites){
 if(made)return made
 const list=roads(),X=axis(-276,276,4,900),Z=axis(-336,292,4,900),nx=X.length,nz=Z.length
 const Y=new Float32Array(nx*nz),E=new Float32Array(nx*nz),tea=new Float32Array(nx*nz)
 const near=Array.from({length:5},()=>({d:0,r:null}))
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=X[i],z=Z[j]
  for(const g of near)g.d=1e9
  let sum=0,all=0,e0=1e9,climb=null,ec=1e9
  for(const r of list){
   const dx=x-r.x,dz=z-r.z,d=Math.sqrt(dx*dx+dz*dz)-r.half,g=near[r.group]
   if(d<g.d){g.d=d;g.r=r}
   if(d<e0)e0=d
   if(r.bridge)continue
   const e=Math.max(0,d-3),a=e*e+5,w=1/(a*Math.sqrt(a))
   sum+=w*r.y;all+=w
  }
  const wild=rough(x/46,z/46)-.5
  // The summit inside the spiral.
  const inside=Math.hypot((x-36)/104,(z+92)/120),top=near[3].d
  let h=mix(sum/all-GAP,far(x,z),smooth((e0-34)/120)*smooth((inside-1)*4))
  if(inside<1&&top>5)h+=62*Math.pow(Math.min(1,(top-5)/78),1.15)*(1+wild*.3)*smooth((1-inside)*5)
  h+=wild*30*smooth((e0-12)/34)
  // Broken ledges instead of smooth cones.
  const q=h/LEDGE+wild*1.5,f=q-Math.floor(q),ledge=(Math.floor(q)+smooth((f-.4)/.24)-wild*1.5)*LEDGE
  h=mix(h,ledge,.86*smooth((e0-8)/9))
  // Tea and wasabi terraces step away from the lower climb.
  climb=near[0].r;ec=near[0].d
  if(climb&&climb.s>M.climb+14&&climb.s<M.climb+400){
   const side=(x-climb.x)*climb.lx+(z-climb.z)*climb.lz>0?1:-1
   const k=smooth((climb.s-M.climb-14)/24)*smooth((M.climb+400-climb.s)/30)*(1-smooth((ec-(side>0?17+22*noise(x/24+8,z/24):35))/7))
   const n=Math.floor((ec-4)/8),t=smooth(((ec-4)/8-n)*3.2)
   if(ec>4){h=mix(h,climb.y-GAP+side*(n?1+(n-1+t)*STEP:t),k);tea[j*nx+i]=side*k}
  }
  for(const p of sites){
   const d=Math.hypot(x-p.x,z-p.z)
   if(d<p.r+12)h=mix(h,p.y,1-smooth((d-p.r)/(p.soft||10)))
  }
  const crag=sites.some(p=>p.crag&&Math.hypot(x-p.x,z-p.z)<p.r+3)
  const order=near.filter(g=>g.d<40).sort((a,b)=>b.r.y-a.r.y)
  const deck=({r},d)=>{
   const t=clamp(((x-r.x)*r.lx+(z-r.z)*r.lz)/r.c2,-r.half-2,r.half+2)
   return r.y+r.ly*t-GAP
  }
  for(const g of order)if(!g.r.bridge)h=mix(h,deck(g),1-smooth((g.d-2)/9))
  for(const g of order){
   const e=Math.max(0,g.d-3)
   h=Math.min(h,deck(g)-(g.r.bridge?6:0)+(g.r.tunnel>1?Math.max(0,g.d-.5)*5:e<(crag?3:7)?e*.62:4.3+(e-7)*4+(crag?(e-3)*30:0)))
  }
  // A gully under the snow bridge.
  const v=smooth(1-Math.abs(x-16)/17)*smooth(1-Math.abs(z-52)/46)
  if(v)h=Math.min(h,mix(h,66-.35*(z-34),v))
  Y[j*nx+i]=h;E[j*nx+i]=e0
 }
 const find=(a,v)=>{let l=0,r=a.length-2;while(l<r){const m=l+r+1>>1;if(a[m]<=v)l=m;else r=m-1}return l}
 const y=(x,z)=>{
  const i=find(X,x),j=find(Z,z),u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1),n=j*nx+i
  return u+v<1?Y[n]+(Y[n+1]-Y[n])*u+(Y[n+nx]-Y[n])*v:Y[n+nx+1]+(Y[n+nx]-Y[n+nx+1])*(1-u)+(Y[n+1]-Y[n+nx+1])*(1-v)
 }
 const edge=(x,z)=>E[find(Z,z)*nx+find(X,x)]
 const up=(x,z)=>{const a=y(x+3,z)-y(x-3,z),b=y(x,z+3)-y(x,z-3);return 6/Math.hypot(6,a,b)}
 return made={X,Z,Y,E,tea,nx,nz,y,up,edge}
}
// 0 below the snow, 1 deep in it. The descent stays green for longer.
export const snowAt=(x,y,z)=>{
 const cut=smooth(1.9-1.9*Math.hypot((x+95)/125,(z+12)/108))*smooth((z+108)/24)*44
 return clamp((y+cut-(z>70?88:74))/20,0,1)
}
export const pinkAt=(x,y,z)=>clamp(Math.max(smooth((z-55)/50),smooth((x-150)/40)*smooth((z+70)/50))*smooth((94-y)/16),0,1)

function landMaterial(){
 const spots=canvasTexture(256,256,(c,w,h)=>{
  const im=c.createImageData(w,h),wrapped=(x,y,f,s)=>{
   const u=x/w*f,v=y/h*f,a=Math.floor(u),b=Math.floor(v),p=smooth(u-a),q=smooth(v-b),at=(i,j)=>hash(i%f+s,j%f+s*3)
   return mix(mix(at(a,b),at(a+1,b),p),mix(at(a,b+1),at(a+1,b+1),p),q)
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const big=wrapped(x,y,6,1)*.55+wrapped(x,y,13,2)*.3+wrapped(x,y,29,3)*.15,fine=wrapped(x,y,24,5)*.6+wrapped(x,y,61,6)*.4
   im.data.set([big*255,fine*255,wrapped(x,y,9,8)*255,255],(y*w+x)*4)
  }
  c.putImageData(im,0,0)
 })
 spots.colorSpace=T.NoColorSpace
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0})
 m.name='Mountain';m.userData.maps=[spots]
 m.customProgramCacheKey=()=>'peak land'
 m.onBeforeCompile=shader=>{
  shader.uniforms.landSpots={value:spots}
  shader.vertexShader='attribute vec3 cover; varying vec3 vCover,vLand,vSlope;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCover=cover;vLand=position;vSlope=normal;')
  shader.fragmentShader='uniform sampler2D landSpots; varying vec3 vCover,vLand,vSlope;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   {
    float up=normalize(vSlope).y;
    // Cliffs take the pattern from the side, so that it never smears.
    vec2 wall=vec2((vLand.x+vLand.z)*.72,vLand.y),spot=up<.62?wall.yx:vLand.xz;
    vec4 wide=texture2D(landSpots,spot*.0105),tight=texture2D(landSpots,spot.yx*.047+.31);
    float n=wide.r*.62+tight.r*.38;
    vec3 c=diffuseColor.rgb*mix(.86,1.1,smoothstep(.47,.5,n));
    c*=mix(.93,1.05,smoothstep(.5,.56,tight.g));
    float drift=vCover.y*.62-.56+(wide.b-.5)*1.1+(tight.g-.5)*.4;
    c=mix(c,vec3(.9,.5,.6),.5*smoothstep(-.04,.0,drift)+.34*smoothstep(.08,.11,drift));
    // Rice, tea, rapeseed and flooded paddies with green banks between them.
    vec2 plot=mat2(.83,.56,-.56,.83)*vLand.xz+(wide.rb-.5)*16.;
    plot.x+=13.*floor(plot.y/25.);
    vec2 cell=floor(plot/vec2(41.,25.)),in2=fract(plot/vec2(41.,25.));
    float pick=fract(sin(dot(cell,vec2(12.99,78.23)))*437.5),bank=min(min(in2.x,1.-in2.x)*41.,min(in2.y,1.-in2.y)*25.);
    vec3 crop=pick<.3?vec3(.36,.6,.16):pick<.5?vec3(.54,.7,.2):pick<.66?vec3(.86,.72,.16):pick<.82?vec3(.4,.68,.78):pick<.91?vec3(.9,.5,.62):vec3(.24,.47,.17);
    crop*=.92+.13*smoothstep(-.3,.3,sin(plot.y*1.7))*(pick>.66&&pick<.82?0.:1.);
    crop=mix(vec3(.2,.4,.13),crop,smoothstep(1.1,1.5,bank));
    c=mix(c,crop,smoothstep(.45,.5,vCover.z+(tight.r-.5)*.2)*smoothstep(.86,.89,up));
    // Layered rock: two stones, a dark seam and a sunlit lip.
    float side=texture2D(landSpots,vec2(wall.x*.015,wall.y*.03)).r;
    float layer=fract(vLand.y*.105+side*1.5+wide.b*.8);
    vec3 warm=mix(vec3(.37,.27,.215),vec3(.5,.385,.3),smoothstep(.42,.47,layer));
    vec3 cold=mix(vec3(.2,.245,.37),vec3(.3,.355,.49),smoothstep(.42,.47,layer));
    vec3 stone=mix(warm,cold,smoothstep(.2,.55,vCover.x));
    stone*=1.-.3*smoothstep(.34,.4,layer)*(1.-smoothstep(.42,.46,layer));
    stone*=1.+.2*smoothstep(.9,.94,layer);
    // Moss and ivy cling to the lower cliffs.
    float ivy=smoothstep(.0,.03,side*.6+tight.g*.4-.53-vCover.x)*step(.3,up+wide.b*.5);
    stone=mix(stone,mix(vec3(.19,.36,.13),vec3(.3,.5,.17),smoothstep(.5,.54,tight.r)),ivy);
    float rock=smoothstep(-.02,.02,.74-up+(n-.5)*.3);
    c=mix(c,stone,rock);
    float snow=smoothstep(-.02,.025,vCover.x-.5+(n-.5)*1.1+min(0.,up-.72)*.9);
    vec3 white=mix(vec3(.66,.76,.93),vec3(.9,.94,1.),smoothstep(.4,.46,n+(up-.8)*.5));
    c=mix(c,white,snow);
    diffuseColor.rgb=c;
   }`)
 }
 return m
}
export function buildLand(stage,land){
 const {X,Z,Y,E,tea,nx,nz}=land,m=landMaterial()
 const grass=new T.Color(0x86c64c),deep=new T.Color(0x4f9a45),young=new T.Color(0xa6d95a),soil=new T.Color(0x9fbf55),bed=new T.Color(0x6fb0a0),c=new T.Color()
 const cutX=[0,.36,.64,1].map(v=>Math.round(v*(nx-1))),cutZ=[0,.36,.64,1].map(v=>Math.round(v*(nz-1)))
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x0=cutX[a],x1=cutX[a+1],z0=cutZ[b],z1=cutZ[b+1],w=x1-x0+1,count=w*(z1-z0+1)
  const p=new Float32Array(count*3),n=new Float32Array(count*3),col=new Float32Array(count*3),cover=new Float32Array(count*3),ix=[]
  let k=0
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++,k++){
   const at=(u,v)=>Y[clamp(v,0,nz-1)*nx+clamp(u,0,nx-1)],x=X[i],z=Z[j],y=at(i,j)
   const sx=(at(i+1,j)-at(i-1,j))/(X[Math.min(nx-1,i+1)]-X[Math.max(0,i-1)]),sz=(at(i,j+1)-at(i,j-1))/(Z[Math.min(nz-1,j+1)]-Z[Math.max(0,j-1)]),l=1/Math.hypot(sx,1,sz)
   p.set([x,y,z],k*3);n.set([-sx*l,l,-sz*l],k*3)
   c.copy(grass).lerp(noise(x/70,z/70)>.5?young:deep,Math.abs(noise(x/70,z/70)-.5)*1.5)
   const t=tea[j*nx+i]
   if(t)c.lerp(t<0&&z<-150?bed:soil,Math.abs(t)*.9)
   col.set([c.r,c.g,c.b],k*3)
   // Patchwork fields fill the valley floor away from the road.
   cover.set([snowAt(x,y,z),pinkAt(x,y,z),smooth((E[j*nx+i]-46)/26)*smooth((42-y)/10)*(1-snowAt(x,y,z))],k*3)
   if(i<x1&&j<z1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3))
  g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('cover',new T.BufferAttribute(cover,3))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2).map((_,i)=>p[Math.floor(i/2)*3+(i%2?2:0)]/20),2))
  g.setIndex(ix);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name='Mountain';o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
  stage.root.add(o)
 }
}

// Toys baked into one mesh per tile, so a forest costs a handful of draws.
// shade(x,y,z,ny) paints light into the colours, so round shapes keep depth.
export function mold(draw,shade=null){
 const keep=[]
 return {make(Batch){
  if(!keep[0]){
   const b=new Batch(null,null);draw(b)
   if(shade)for(let i=0;i<b.c.length;i+=3){const k=shade(b.p[i],b.p[i+1],b.p[i+2],b.n[i+1]);for(let j=0;j<3;j++)b.c[i+j]=Math.min(1,b.c[i+j]*(k[j]??k))}
   keep[0]={p:new Float32Array(b.p),n:new Float32Array(b.n),c:new Float32Array(b.c),i:b.indices}
  }
  return keep[0]
 }}
}
export class Grove{
 constructor(stage,Batch,material,{tile=170,name='Grove',cast=true}={}){Object.assign(this,{stage,Batch,material,tile,name,cast,tiles:new Map()})}
 // tint multiplies the painted colours, flat squashes the height.
 add(shape,x,y,z,s=1,yaw=0,tint=null,flat=1,lean=0){
  const key=Math.floor(x/this.tile)+','+Math.floor(z/this.tile)
  if(!this.tiles.has(key))this.tiles.set(key,[])
  this.tiles.get(key).push([shape.make(this.Batch),x,y,z,s,yaw,tint,flat,lean])
 }
 finish(){
  const meshes=[],c=new T.Color(0xffffff)
  for(const list of this.tiles.values()){
   let verts=0,count=0
   for(const [s] of list){verts+=s.p.length/3;count+=s.i.length}
   const P=new Float32Array(verts*3),N=new Int8Array(verts*4),C=new Uint8Array(verts*4),I=new Uint32Array(count)
   let v=0,k=0
   for(const [g,x,y,z,s,yaw,tint,flat,lean] of list){
    const co=Math.cos(yaw),si=Math.sin(yaw),cl=Math.cos(lean),sl=Math.sin(lean)
    c.set(tint??0xffffff)
    for(const i of g.i)I[k++]=i+v
    for(let i=0;i<g.p.length;i+=3,v++){
     const spin=(a,b,d,m,out,o,w)=>{const e=b*flat**(w?-1:1),q=e*cl-d*sl,r=e*sl+d*cl;out[o]=(a*co+r*si)*m;out[o+1]=q*m;out[o+2]=(r*co-a*si)*m}
     spin(g.p[i],g.p[i+1],g.p[i+2],s,P,v*3);P[v*3]+=x;P[v*3+1]+=y;P[v*3+2]+=z
     spin(g.n[i],g.n[i+1],g.n[i+2],110/Math.hypot(g.n[i],g.n[i+1]/flat,g.n[i+2]),N,v*4,true)
     C[v*4]=Math.min(1,g.c[i]*c.r)*255;C[v*4+1]=Math.min(1,g.c[i+1]*c.g)*255;C[v*4+2]=Math.min(1,g.c[i+2]*c.b)*255;C[v*4+3]=255
    }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true))
   g.setAttribute('color',new T.BufferAttribute(C,4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(verts*2),2))
   g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere()
   const o=new T.Mesh(g,this.material)
   o.name=this.name;o.castShadow=this.cast;o.receiveShadow=true;o.matrixAutoUpdate=false
   this.stage.root.add(o);meshes.push(o)
  }
  return meshes
 }
}
export {random,GAP,STEP}
