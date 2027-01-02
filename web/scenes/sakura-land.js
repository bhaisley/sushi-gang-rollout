// The hills of Sakura Shrine: one height field shaped from the road. Roads on
// the ground carry the grass up to their deck, the two coils and the stepping
// stones stand free above it, and the koi pond is cut in below the water line.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {markers as M,branchRatio,widthAt,clamp,mix,smooth} from '../sky-track.js'
import {path,lowPath} from './kit.js'
import {noise,GAP} from './peak-land.js'
export const WATER=8.5
const rough=(x,z)=>noise(x,z)*.6+noise(x*2.1+7,z*2.1)*.28+noise(x*4.3,z*4.3+5)*.12
// The middle of a coil, and how far its deck reaches towards it.
function middle(from){
 let x=0,z=0,n=0
 for(let s=Math.round(from)+90;s<from+437;s++,n++){x+=path[s].x;z+=path[s].z}
 x/=n;z/=n
 let r=1e9;for(let s=Math.round(from)+90;s<from+437;s++)r=Math.min(r,Math.hypot(path[s].x-x,path[s].z-z))
 return {x,z,r}
}
let marks
export const centres=()=>marks||={pagoda:{...middle(M.spiral),y:34},tree:{...middle(M.tree),y:12.5}}
// Where the road is a bridge: both coils, the chimes between them, the pond.
export const free=s=>s>M.spiral+6&&s<M.home-52
const roads=()=>{
 const list=[],add=(points,branch)=>{
  for(let i=0;i<points.length;i+=4){
   const p=points[i],s=branch?M.fork+i/branchRatio:i
   // Every third of a turn is a group of its own, so each deck of a coil counts.
   const group=branch?1:s<M.fork?0:s<M.join+20?2:s>=M.pond?s<M.home-52?3:0:4+Math.floor((s-M.spiral)/132)
   list.push({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz,c2:p.lx**2+p.lz**2,half:widthAt(s,branch),s,group,free:!branch&&free(s)})
  }
 }
 add(path,false);add(lowPath,true);return list
}
// Rolling country all around, higher behind the shrine.
const far=(x,z)=>{
 const r=Math.hypot(x,z+60)
 return 10+24*noise(x/150+3,z/150+9)+smooth((r-420)/320)*64*noise(x/130,z/130+4)**1.6+34*smooth((x-200)/90)*smooth((120-z)/120)+40*smooth((-z-330)/110)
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
 const list=roads(),{pagoda,tree}=centres(),X=axis(-292,288,4,900),Z=axis(-424,300,4,940),nx=X.length,nz=Z.length
 const Y=new Float32Array(nx*nz),E=new Float32Array(nx*nz),wet=new Float32Array(nx*nz)
 const near=Array.from({length:14},()=>({d:0,r:null}))
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=X[i],z=Z[j]
  for(const g of near)g.d=1e9
  let sum=0,all=0,e0=1e9,ground=1e9
  for(const r of list){
   const dx=x-r.x,dz=z-r.z,d=Math.sqrt(dx*dx+dz*dz)-r.half,g=near[r.group]
   if(d<g.d){g.d=d;g.r=r}
   if(d<e0)e0=d
   if(r.free)continue
   if(d<ground)ground=d
   const e=Math.max(0,d-3),a=e*e+5,w=1/(a*Math.sqrt(a));sum+=w*r.y;all+=w
  }
  const wild=rough(x/46,z/46)-.5
  let h=mix(sum/all-GAP,far(x,z),smooth((ground-26)/120))
  h+=wild*22*smooth((ground-12)/40)
  // The pagoda stands on a round hill, and the land falls away from it.
  const A=Math.hypot(x-pagoda.x,z-pagoda.z),B=Math.hypot(x-tree.x,z-tree.z)
  h=mix(h,pagoda.y-Math.max(0,A-46)*.3+wild*4*smooth((A-26)/14),1-smooth((A-58)/34))
  // Water lies all around the tree and below the stepping stones.
  const shore=Math.min(B-84,near[3].d-34+14*noise(x/34,z/34)),pool=1-smooth(shore/17+.5)
  h=mix(h,2.5,pool*smooth((ground-3)/14))
  const island=1-smooth((B-27-3*noise(x/9,z/9))/10)
  h=mix(h,tree.y+1.6*smooth(1-B/24),island)
  wet[j*nx+i]=Math.max(0,pool-island)
  for(const p of sites){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+12)h=mix(h,p.y,1-smooth((d-p.r)/10))}
  const order=near.filter(g=>g.d<40).sort((a,b)=>b.r.y-a.r.y)
  const deck=({r})=>r.y+r.ly*clamp(((x-r.x)*r.lx+(z-r.z)*r.lz)/r.c2,-r.half-2,r.half+2)-GAP
  for(const g of order)if(!g.r.free)h=mix(h,deck(g),1-smooth((g.d-2)/9))
  for(const g of order){const e=Math.max(0,g.d-3);h=Math.min(h,deck(g)-(g.r.free?4.5:0)+(e<7?e*.62:4.3+(e-7)*4))}
  Y[j*nx+i]=h;E[j*nx+i]=e0
 }
 const find=(a,v)=>{let l=0,r=a.length-2;while(l<r){const m=l+r+1>>1;if(a[m]<=v)l=m;else r=m-1}return l}
 const y=(x,z)=>{
  const i=find(X,x),j=find(Z,z),u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1),n=j*nx+i
  return u+v<1?Y[n]+(Y[n+1]-Y[n])*u+(Y[n+nx]-Y[n])*v:Y[n+nx+1]+(Y[n+nx]-Y[n+nx+1])*(1-u)+(Y[n+1]-Y[n+nx+1])*(1-v)
 }
 const edge=(x,z)=>E[find(Z,z)*nx+find(X,x)]
 const up=(x,z)=>{const a=y(x+3,z)-y(x-3,z),b=y(x,z+3)-y(x,z-3);return 6/Math.hypot(6,a,b)}
 return made={X,Z,Y,E,wet,nx,nz,y,up,edge}
}
// 1 deep inside the bamboo grove: moss below, canes above.
export const mossAt=(x,z)=>{
 let d=1e9;for(let i=16;i<lowPath.length-26;i+=7)d=Math.min(d,Math.hypot(lowPath[i].x-x,lowPath[i].z-z))
 return 1-smooth((d-30)/16)
}
// Pink ground below the blossoms.
const petalsAt=(x,z)=>{
 const {tree,pagoda}=centres(),B=Math.hypot(x-tree.x,z-tree.z),A=Math.hypot(x-pagoda.x,z-pagoda.z)
 return clamp(Math.max(1-smooth((B-34)/70),.55*(1-smooth((A-40)/40)),smooth((z-150)/50)*.72,.28+.5*smooth((noise(x/38+5,z/38)-.5)*5)),0,1)
}
function landMaterial(){
 const wrapped=(x,y,f,s)=>{const u=x*f,v=y*f,a=Math.floor(u),b=Math.floor(v),p=smooth(u-a),q=smooth(v-b),at=(i,j)=>noise(i%f*7+s,j%f*5+s*3);return mix(mix(at(a,b),at(a+1,b),p),mix(at(a,b+1),at(a+1,b+1),p),q)}
 const spots=canvasTexture(256,256,(c,w,h)=>{
  const im=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h
   im.data.set([255*(wrapped(u,v,6,1)*.55+wrapped(u,v,13,2)*.3+wrapped(u,v,29,3)*.15),255*(wrapped(u,v,24,5)*.5+wrapped(u,v,61,6)*.5),255*wrapped(u,v,9,8),255],(y*w+x)*4)
  }
  c.putImageData(im,0,0)
 })
 spots.colorSpace=T.NoColorSpace
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0})
 m.name='Hills';m.userData.maps=[spots];m.customProgramCacheKey=()=>'sakura land'
 m.onBeforeCompile=s=>{
  s.uniforms.landSpots={value:spots}
  s.vertexShader='attribute vec3 cover; varying vec3 vCover,vLand,vSlope;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCover=cover;vLand=position;vSlope=normal;')
  s.fragmentShader='uniform sampler2D landSpots; varying vec3 vCover,vLand,vSlope;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   {
    float up=normalize(vSlope).y;
    vec2 wall=vec2((vLand.x+vLand.z)*.72,vLand.y),spot=up<.6?wall.yx:vLand.xz;
    vec4 wide=texture2D(landSpots,spot*.0105),tight=texture2D(landSpots,spot.yx*.047+.31),fine=texture2D(landSpots,spot*.19);
    float n=wide.r*.62+tight.r*.38;
    vec3 c=diffuseColor.rgb*mix(.84,1.1,smoothstep(.47,.5,n))*mix(.92,1.06,smoothstep(.49,.55,tight.g));
    c*=.94+.12*smoothstep(.45,.58,fine.g);
    // Soft mounds of moss in the bamboo.
    vec3 moss=mix(vec3(.13,.27,.07),vec3(.34,.52,.12),smoothstep(.42,.56,n));
    c=mix(c,moss*(.9+.2*smoothstep(.5,.56,fine.r)),smoothstep(.3,.6,vCover.y+(tight.r-.5)*.5));
    // Petals gather in drifts, thick below the trees and thin elsewhere.
    float drift=vCover.x*1.05-.62+(wide.b-.5)*.9+(tight.g-.5)*.5;
    c=mix(c,vec3(.93,.53,.64),.62*smoothstep(-.04,.02,drift)+.3*smoothstep(.12,.16,drift));
    c=mix(c,vec3(1.,.74,.82),.75*smoothstep(.57,.6,fine.g)*smoothstep(-.3,.1,drift));
    // Fields of rice, tea and rapeseed on the plain.
    vec2 plot=mat2(.83,.56,-.56,.83)*vLand.xz+(wide.rb-.5)*16.;plot.x+=13.*floor(plot.y/27.);
    vec2 cell=floor(plot/vec2(44.,27.)),in2=fract(plot/vec2(44.,27.));
    float pick=fract(sin(dot(cell,vec2(12.99,78.23)))*437.5),bank=min(min(in2.x,1.-in2.x)*44.,min(in2.y,1.-in2.y)*27.);
    vec3 crop=pick<.34?vec3(.36,.62,.18):pick<.58?vec3(.52,.72,.24):pick<.74?vec3(.93,.78,.16):pick<.88?vec3(.45,.72,.8):vec3(.93,.58,.7);
    crop*=.92+.13*smoothstep(-.3,.3,sin(plot.y*1.7));
    crop=mix(vec3(.22,.43,.14),crop,smoothstep(1.1,1.5,bank));
    c=mix(c,crop,smoothstep(.45,.5,vCover.z+(tight.r-.5)*.2)*smoothstep(.86,.89,up));
    // Warm stone where the slope is too steep for grass, then the wet shore.
    float layer=fract(vLand.y*.13+wide.b*1.3);
    vec3 stone=mix(vec3(.4,.35,.31),vec3(.56,.5,.44),smoothstep(.42,.47,layer));
    stone=mix(stone,vec3(.3,.47,.16),smoothstep(.47,.51,n));
    c=mix(c,stone,smoothstep(-.02,.02,.56-up+(n-.5)*.3));
    c=mix(c,vec3(.72,.66,.52),smoothstep(10.2,9.4,vLand.y+(tight.r-.5)*1.5));
    c=mix(c,vec3(.1,.3,.3),smoothstep(8.5,6.,vLand.y));
    diffuseColor.rgb=c;
   }`)
 }
 return m
}
export function buildLand(stage,land){
 const {X,Z,Y,E,nx,nz}=land,m=landMaterial(),c=new T.Color()
 const grass=new T.Color(0x82cc52),deep=new T.Color(0x4ba84a),young=new T.Color(0xaee060)
 const cutX=[0,.36,.64,1].map(v=>Math.round(v*(nx-1))),cutZ=[0,.36,.64,1].map(v=>Math.round(v*(nz-1)))
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x0=cutX[a],x1=cutX[a+1],z0=cutZ[b],z1=cutZ[b+1],w=x1-x0+1,count=w*(z1-z0+1)
  const p=new Float32Array(count*3),n=new Float32Array(count*3),col=new Float32Array(count*3),cover=new Float32Array(count*3),uv=new Float32Array(count*2),ix=[]
  let k=0
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++,k++){
   const at=(u,v)=>Y[clamp(v,0,nz-1)*nx+clamp(u,0,nx-1)],x=X[i],z=Z[j],y=at(i,j)
   const sx=(at(i+1,j)-at(i-1,j))/(X[Math.min(nx-1,i+1)]-X[Math.max(0,i-1)]),sz=(at(i,j+1)-at(i,j-1))/(Z[Math.min(nz-1,j+1)]-Z[Math.max(0,j-1)]),l=1/Math.hypot(sx,1,sz)
   p.set([x,y,z],k*3);n.set([-sx*l,l,-sz*l],k*3);uv.set([x/20,z/20],k*2)
   const q=noise(x/70,z/70);c.copy(grass).lerp(q>.5?young:deep,Math.abs(q-.5)*1.6);col.set([c.r,c.g,c.b],k*3)
   const e=E[j*nx+i],out=smooth((e-60)/30)
   cover.set([petalsAt(x,z)*(1-out),mossAt(x,z),out*smooth((58-y)/12)],k*3)
   if(i<x1&&j<z1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)
  }
  const g=new T.BufferGeometry()
  for(const [name,v,size] of [['position',p,3],['normal',n,3],['color',col,3],['cover',cover,3],['uv',uv,2]])g.setAttribute(name,new T.BufferAttribute(v,size))
  g.setIndex(ix);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name='Hills';o.castShadow=false;o.receiveShadow=true;o.matrixAutoUpdate=false;stage.root.add(o)
 }
}
