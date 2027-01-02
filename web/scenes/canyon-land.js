// The ground of Ramen Canyon: one height field of flat-topped mesas. The road
// pulls the sand up to its deck, the broth river saws a stepped gorge through
// it, and a round pit holds the giant bowl.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {markers as M,branchRatio,widthAt,clamp,mix,smooth} from '../sky-track.js'
import {path,lowPath} from './kit.js'
import {noise} from './peak-land.js'

export const GAP=2.2,BROTH=2,BOWL={x:30,z:-20,rim:37,r:76}
// Middle of the river and half its width.
const river=[[30,20,26],[25,80,25],[2,124,25],[-58,158,28],[-120,158,34],[-185,152,40],[-290,162,50],[-450,120,60],[-1000,40,90]]
export const slot=()=>[M.fork+66,M.join-62]
export const isBridge=s=>s>M.leap+3&&s<M.out-3||s>M.mine+12&&s<M.bowl-12
const rough=(x,z)=>noise(x,z)*.6+noise(x*2.1+7,z*2.1)*.28+noise(x*4.3,z*4.3+5)*.12
export function stream(x,z){
 let best=1e9
 for(let i=1;i<river.length;i++){
  const [a,b,w]=river[i-1],[c,d,v]=river[i],u=c-a,q=d-b,t=clamp(((x-a)*u+(z-b)*q)/(u*u+q*q),0,1)
  best=Math.min(best,Math.hypot(a+u*t-x,b+q*t-z)-mix(w,v,t))
 }
 return best
}
// Points down the middle of the river, for things which float in it.
export function afloat(t,side=0){
 const k=clamp(t,0,.999)*6,i=Math.floor(k),f=k-i,[a,b,w]=river[i],[c,d,v]=river[i+1],l=Math.hypot(c-a,d-b)
 return [mix(a,c,f)-(d-b)/l*side*mix(w,v,f),mix(b,d,f)+(c-a)/l*side*mix(w,v,f)]
}
function roads(){
 const list=[],add=(points,branch)=>{
  for(let i=0;i<points.length;i+=4){
   const p=points[i],s=branch?M.fork+i/branchRatio:i
   const group=branch?1:s<M.fork?0:s<M.leap?2:s<M.mine?3:s<M.bowl-12?4:s<M.home+30?5:s<M.home+300?6:0
   list.push({x:p.x,y:p.y,z:p.z,lx:p.lx,ly:p.ly,lz:p.lz,c2:p.lx**2+p.lz**2,half:widthAt(s,branch)*Math.hypot(p.lx,p.lz),s,group,bridge:!branch&&isBridge(s),branch})
  }
 }
 add(path,false);add(lowPath,true)
 return list
}
const axis=(lo,hi,step,end)=>{
 const mid=[],low=[],high=[]
 for(let v=lo;v<=hi;v+=step)mid.push(v)
 for(let v=lo,d=step;v>-end;){d*=1.22;v-=d;low.unshift(v)}
 for(let v=mid.at(-1),d=step;v<end;){d*=1.22;v+=d;high.push(v)}
 return [...low,...mid,...high]
}
let made
export function survey(sites){
 if(made)return made
 const list=roads(),X=axis(-262,262,4,1000),Z=axis(-262,410,4,1000),nx=X.length,nz=Z.length
 const Y=new Float32Array(nx*nz),E=new Float32Array(nx*nz),near=Array.from({length:7},()=>({d:0,r:null})),[slot0,slot1]=slot()
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=X[i],z=Z[j]
  for(const g of near){g.d=1e9;g.r=null}
  let sum=0,all=0,e0=1e9
  for(const r of list){
   const dx=x-r.x,dz=z-r.z,d=Math.sqrt(dx*dx+dz*dz)-r.half,g=near[r.group]
   if(d<g.d){g.d=d;g.r=r}
   if(d<e0)e0=d
   if(r.bridge||r.branch)continue
   const e=Math.max(0,d-3),a=e*e+5,w=1/(a*Math.sqrt(a))
   sum+=w*r.y;all+=w
  }
  const wild=rough(x/46,z/46)-.5,plate=rough(x/108+3,z/108+11),r0=Math.hypot(x-60,z-90)
  // Flat desert, then mesas with sharp edges rising in two or three steps.
  const floor=11+noise(x/80,z/80)*6+wild*3
  let h=mix(sum/all-GAP,floor,smooth((e0-24)/50))
  const away=smooth((e0-17)/8)
  h+=away*(23*smooth((plate-.5)/.022)+21*smooth((plate-.575)/.02)+(r0>330?20*smooth((plate-.63)/.02):0))+wild*4*smooth((e0-9)/16)
  const cut=near[1]
  // High ground hides the slot canyon.
  if(cut.r){const k=smooth((cut.r.s-slot0+20)/30)*smooth((slot1+20-cut.r.s)/30)*(1-smooth((cut.d-26)/14));h=mix(h,Math.max(h,63+wild*12),k)}
  for(const p of sites){
   const d=Math.hypot(x-p.x,z-p.z)
   if(d<p.r+12)h=mix(h,p.y,1-smooth((d-p.r)/(p.soft||8)))
  }
  const order=near.filter(g=>g.d<44).sort((a,b)=>b.r.y-a.r.y)
  const deck=({r})=>{
   const t=clamp(((x-r.x)*r.lx+(z-r.z)*r.lz)/r.c2,-r.half-2,r.half+2)
   return r.y+r.ly*t-GAP
  }
  for(const g of order)if(!g.r.bridge)h=mix(h,deck(g),1-smooth((g.d-3)/8))
  for(const g of order){
   const e=Math.max(0,g.d-3),narrow=g.r.branch&&g.r.s>slot0&&g.r.s<slot1
   h=Math.min(h,g.r.bridge?deck(g)-7+Math.max(0,e-6)*3:deck(g)+(narrow?Math.max(0,g.d-5.2)*30:e<5?e*.5:2.5+(e-5)*5))
  }
  // The stepped walls of the gorge, and the pit of the bowl.
  const q=stream(x,z)+wild*9,step=(a,k)=>k*smooth((q-a)/4)
  h=Math.min(h,-5+step(-2,8)+step(7,17)+step(19,18)+step(32,19)+step(43,90))
  const pit=Math.hypot(x-BOWL.x,z-BOWL.z)-79
  if(pit<3)h=Math.min(h,Math.max(0,pit)*12)
  Y[j*nx+i]=h;E[j*nx+i]=e0
 }
 const find=(a,v)=>{let l=0,r=a.length-2;while(l<r){const m=l+r+1>>1;if(a[m]<=v)l=m;else r=m-1}return l}
 const y=(x,z)=>{
  const i=find(X,x),j=find(Z,z),u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1),n=j*nx+i
  return u+v<1?Y[n]+(Y[n+1]-Y[n])*u+(Y[n+nx]-Y[n])*v:Y[n+nx+1]+(Y[n+nx]-Y[n+nx+1])*(1-u)+(Y[n+1]-Y[n+nx+1])*(1-v)
 }
 const edge=(x,z)=>E[find(Z,z)*nx+find(X,x)]
 const up=(x,z)=>{const a=y(x+3,z)-y(x-3,z),b=y(x,z+3)-y(x,z-3);return 6/Math.hypot(6,a,b)}
 return made={X,Z,Y,E,nx,nz,y,up,edge}
}

// Painted noise shared by the ground, the slot walls and the sculpted buttes.
let spots
function speckle(){
 if(spots)return spots
 spots=canvasTexture(256,256,(c,w,h)=>{
  const im=c.createImageData(w,h),loop=(x,y,f,s)=>{
   const u=x/w*f,v=y/h*f,a=Math.floor(u),b=Math.floor(v),p=smooth(u-a),q=smooth(v-b),at=(i,j)=>noise(i%f+s*17,j%f+s*31)
   return mix(mix(at(a,b),at(a+1,b),p),mix(at(a,b+1),at(a+1,b+1),p),q)
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)im.data.set([(loop(x,y,6,1)*.55+loop(x,y,13,2)*.3+loop(x,y,29,3)*.15)*255,(loop(x,y,24,5)*.6+loop(x,y,61,6)*.4)*255,loop(x,y,9,8)*255,255],(y*w+x)*4)
  c.putImageData(im,0,0)
 })
 spots.colorSpace=T.NoColorSpace;spots.userData.keep=true
 return spots
}
// Miso sandstone. Bands of stone follow the height of the world, so every
// cliff in the canyon shows the same layers: miso, noodles, broth and nori.
export function stoneMaterial(name='Miso stone',options={}){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,side:T.DoubleSide,...options})
 m.name=name
 m.customProgramCacheKey=()=>'canyon stone'
 m.onBeforeCompile=shader=>{
  shader.uniforms.landSpots={value:speckle()}
  shader.vertexShader='varying vec3 vLand,vSlope;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLand=(modelMatrix*vec4(position,1.)).xyz;vSlope=normal;')
  shader.fragmentShader='uniform sampler2D landSpots; varying vec3 vLand,vSlope;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   {
    float up=abs(normalize(vSlope).y);
    vec2 wall=vec2((vLand.x+vLand.z)*.72,vLand.y);
    vec4 wide=texture2D(landSpots,vLand.xz*.0092),tight=texture2D(landSpots,vLand.zx*.043+.31),side=texture2D(landSpots,wall*vec2(.009,.018));
    // Sand on top: warm drifts, wind ripples like combed noodles, and sesame.
    vec3 sand=mix(vec3(.76,.27,.075),vec3(.91,.45,.15),smoothstep(.42,.56,wide.r*.7+tight.r*.3));
    float comb=sin(vLand.x*.62+vLand.z*1.15+(wide.r-.5)*34.+(tight.r-.5)*4.);
    sand*=1.+.07*smoothstep(.1,.75,comb)*smoothstep(.5,.62,wide.b);
    sand*=mix(.9,1.06,smoothstep(.46,.53,tight.g));
    // Cliffs: thirty metre stacks of ten bands with wavy seams.
    float lie=vLand.y+(side.r-.5)*7.+(wide.b-.5)*5.;
    float p=fract(lie/31.)*10.,n=floor(p),f=fract(p);
    vec3 miso=vec3(.56,.155,.055),clay=vec3(.38,.075,.035),noodle=vec3(.93,.62,.27),broth=vec3(.78,.30,.075),nori=vec3(.045,.085,.05),cream=vec3(.95,.74,.47);
    vec3 c=n<1.?clay:n<3.?miso:n<4.?noodle:n<5.?broth:n<6.?miso:n<7.?cream:n<8.?broth:n<9.?clay:miso;
    // Noodle bands are bundles of strands, each round and lit from above.
    if((n>2.5&&n<3.5)||(n>5.5&&n<6.5)){
     float strand=fract(f*3.+.22*sin(wall.x*.55+n)+.12*sin(wall.x*1.4));
     c*=.62+.48*smoothstep(0.,.55,strand)-.25*smoothstep(.8,1.,strand);
    }else{
     c*=.93+.14*smoothstep(.47,.53,side.g*.6+tight.g*.4);
     c*=1.-.28*smoothstep(.16,.0,f);
    }
    if(n>7.5&&n<8.5)c=mix(c,nori,smoothstep(.28,.32,f)*smoothstep(.78,.74,f));
    c*=1.+.16*smoothstep(.86,.95,f);
    // Rain has drawn soft streaks of soy down the walls.
    float streak=texture2D(landSpots,vec2(wall.x*.05,wall.y*.004)).g;
    c*=1.-.22*smoothstep(.53,.62,streak);
    float cliff=smoothstep(.015,-.015,up-.80+(tight.r-.5)*.25);
    diffuseColor.rgb*=mix(sand,c,cliff);
   }`)
 }
 return m
}
export function buildLand(stage,land,m){
 const {X,Z,Y,E,nx,nz}=land,c=new T.Color(),white=new T.Color(0xffffff),shade=new T.Color(0xcf9f93),gold=new T.Color(0xffe2b0)
 const cuts=n=>[0,.34,.66,1].map(v=>Math.round(v*(n-1))),cutX=cuts(nx),cutZ=cuts(nz)
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x0=cutX[a],x1=cutX[a+1],z0=cutZ[b],z1=cutZ[b+1],w=x1-x0+1,count=w*(z1-z0+1)
  const p=new Float32Array(count*3),n=new Float32Array(count*3),col=new Float32Array(count*3),ix=[]
  let k=0
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++,k++){
   const at=(u,v)=>Y[clamp(v,0,nz-1)*nx+clamp(u,0,nx-1)],x=X[i],z=Z[j],y=at(i,j)
   const sx=(at(i+1,j)-at(i-1,j))/(X[Math.min(nx-1,i+1)]-X[Math.max(0,i-1)]),sz=(at(i,j+1)-at(i,j-1))/(Z[Math.min(nz-1,j+1)]-Z[Math.max(0,j-1)]),l=1/Math.hypot(sx,1,sz)
   p.set([x,y,z],k*3);n.set([-sx*l,l,-sz*l],k*3)
   // Ground below its neighbours lies in their shade, high rims catch gold.
   const hollow=(at(i-2,j)+at(i+2,j)+at(i,j-2)+at(i,j+2))/4-y
   c.copy(white).lerp(hollow>0?shade:gold,Math.min(1,Math.abs(hollow)/(hollow>0?11:16)))
   col.set([c.r,c.g,c.b],k*3)
   if(i<x1&&j<z1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(col,3))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2).map((_,i)=>p[Math.floor(i/2)*3+(i%2?2:0)]/20),2))
  g.setIndex(ix);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name='Canyon';o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
  stage.root.add(o)
 }
}
