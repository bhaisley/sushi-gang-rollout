// Shared tools for the outdoor courses.
//
// A scene module exports:
//  look        lighting, fog, camera range and road colours (see counter.js)
//  gates(M)    [[s,label,colour,half width,{tint,split,finish}]] arches over the road
//  edgeLight(s,branch,M)  colour of the strip light along the road
//  curves(M)   [[start,end]] stretches with arrow boards on the outer edge
//  hazard(stage,pivot,j,branch)  the moving obstacle, about 5 wide and 2 high
//  build(stage)  all static scenery, added below stage.root
//  animate(stage,g)  optional, every frame, g.t is the race clock
//  focus(stage,camera,width,rescue)  optional, before each camera draws
//  camera(position,m,up,M)  optional, moves a blocked chase camera
//  stops       five tour views, see counter.js
// M holds the distance of every section of the course in metres.
import * as T from '../vendor/three.module.js'
import {picture,sculpture} from '../scene-assets.js'
import {path,lowPath,frame,widthAt,LENGTH,activeCourse} from '../sky-track.js'
import {canvasTexture} from '../sky-paint.js'

export function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
// Free space around the road: how far (x,y,z) is from the nearest piece of
// road which passes at this height. Positive means clear of cars and cameras.
// Keep every solid piece of scenery at clearance(x,y,z) > its own radius.
export function clearance(x,y0,z,y1=y0){
 let best=Infinity
 for(const [points,half] of [[path,11.5],[lowPath,8]])for(let i=0;i<points.length;i+=4){
  const p=points[i]
  if(y1<p.y-3.5||y0>p.y+12)continue
  const d=Math.hypot(p.x-x,p.z-z)-half
  if(d<best)best=d
 }
 return best
}
// Height of the lowest road surface above a spot, or Infinity.
export function roadAbove(x,z,r=12){
 let low=Infinity
 for(const points of [path,lowPath])for(let i=0;i<points.length;i+=3){
  const p=points[i]
  if(Math.hypot(p.x-x,p.z-z)<r)low=Math.min(low,p.y)
 }
 return low
}
// A graded dome with a painted panorama wrapped around the horizon.
// colours: zenith, sky, horizon, ground. The picture is mirrored so it tiles.
// paint(ctx,w,h,random) draws that picture (2048x512, transparent sky) by hand
// when there is no image file.
export function sky(stage,{zenith,high,horizon,ground,image='',paint=null,bottom=-4,top=34,repeat=2,turn=0,gain=1,fade=.3,radius=900,center=[0,0,-120]}){
 const g=new T.SphereGeometry(radius,48,40),p=g.attributes.position,colors=new Float32Array(p.count*3)
 const a=new T.Color(),b=new T.Color()
 for(let i=0;i<p.count;i++){
  const e=Math.asin(T.MathUtils.clamp(p.getY(i)/radius,-1,1))*180/Math.PI
  if(e<0)a.set(horizon).lerp(b.set(ground),Math.min(1,-e/14))
  else if(e<28)a.set(horizon).lerp(b.set(high),T.MathUtils.smoothstep(e,0,28))
  else a.set(high).lerp(b.set(zenith),T.MathUtils.smoothstep(e,28,80))
  colors.set([a.r*gain,a.g*gain,a.b*gain],i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 const dome=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}))
 dome.name='Sky';dome.renderOrder=-20;dome.position.set(...center);dome.frustumCulled=false
 dome.matrixAutoUpdate=false;dome.updateMatrix()
 stage.root.add(dome)
 const map=picture(image)||paint&&canvasTexture(2048,512,(c,w,h)=>paint(c,w,h,random(41)))
 if(!map)return dome
 map.wrapS=T.MirroredRepeatWrapping
 const r=radius*.97,cols=72,rows=14,pos=[],uv=[],col=[],index=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const v=j/rows,e=(bottom+(top-bottom)*v)*Math.PI/180,t=(i/cols)*Math.PI*2+turn
  pos.push(Math.cos(t)*r*Math.cos(e),r*Math.sin(e),Math.sin(t)*r*Math.cos(e))
  uv.push(i/cols*repeat,v)
  const alpha=Math.min(1,(1-v)/fade)*Math.min(1,v/.06)
  col.push(gain,gain,gain,alpha*alpha*(3-2*alpha))
  if(i<cols&&j<rows){const n=j*(cols+1)+i;index.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)}
 }
 const band=new T.BufferGeometry()
 band.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 band.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 band.setAttribute('color',new T.Float32BufferAttribute(col,4))
 band.setIndex(index)
 const painting=new T.Mesh(band,new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,side:T.DoubleSide,fog:false,depthWrite:false}))
 painting.name='Painted horizon';painting.renderOrder=-19;painting.position.set(...center);painting.frustumCulled=false
 painting.matrixAutoUpdate=false;painting.updateMatrix()
 stage.root.add(painting)
 return dome
}
// A sculpted prop. Returns nothing when its file has not arrived.
export function prop(stage,name,x,y,z,height,yaw=0,{shine=.55,glow=0,range=0}={}){
 const geometry=sculpture(name),map=picture(name)
 if(!geometry||!map)return
 stage.sculpted??=new Map()
 let m=stage.sculpted.get(name)
 if(!m){
  m=new T.MeshStandardMaterial({map,roughness:shine,metalness:.04})
  if(glow){m.emissive.set(0xffffff);m.emissiveMap=map;m.emissiveIntensity=glow}
  m.name=name;stage.sculpted.set(name,m)
 }
 const o=new T.Mesh(geometry,m)
 o.name=name;o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(height*geometry.userData.extent)
 o.castShadow=o.receiveShadow=true
 stage.root.add(o)
 if(range)near(stage,o,range)
 return o
}
// Hide small scenery beyond a distance, separately for every camera.
export function near(stage,o,range){
 if(!o)return o
 if(!stage.ranged){
  const list=stage.ranged=[]
  const center=new T.Vector3()
  stage.views.push(camera=>{
   for(const [item,d] of list){
    const s=item.isInstancedMesh?item.boundingSphere:item.geometry.boundingSphere
    center.copy(s.center).applyMatrix4(item.matrixWorld)
    item.visible=center.distanceToSquared(camera.position)<(d+s.radius*item.matrixWorld.getMaxScaleOnAxis())**2
   }
  })
 }
 if(o.isInstancedMesh)o.computeBoundingSphere()
 else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
 stage.ranged.push([o,range])
 return o
}
// Static instances, split into square tiles so distant ones cost nothing.
// places: [x,y,z,scale,yaw,colour,tilt?]
export function scatter(stage,name,geometry,material,places,{tile=130,range=0,cast=true}={}){
 const tiles=new Map(),o=new T.Object3D(),c=new T.Color(),made=[]
 for(const p of places){
  const key=Math.floor(p[0]/tile)+','+Math.floor(p[2]/tile)
  if(!tiles.has(key))tiles.set(key,[])
  tiles.get(key).push(p)
 }
 for(const list of tiles.values()){
  const mesh=new T.InstancedMesh(geometry,material,list.length)
  list.forEach(([x,y,z,s,yaw=0,tint,tilt=0],i)=>{
   o.position.set(x,y,z);o.rotation.set(tilt,yaw,0);o.scale.setScalar(s);o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix)
   if(tint!==undefined)mesh.setColorAt(i,c.set(tint))
  })
  mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
  mesh.computeBoundingSphere();stage.root.add(mesh);made.push(mesh)
  if(range)near(stage,mesh,range)
 }
 return made
}
let waves
function ripples(){
 if(waves)return waves
 const n=256,data=new Uint8Array(n*n*4),h=(x,y)=>{
  const a=x/n*Math.PI*2,b=y/n*Math.PI*2
  return Math.sin(3*a+2*b)+.7*Math.sin(5*b-2*a+1.3*Math.sin(a))+.45*Math.sin(9*a+7*b)+.3*Math.sin(14*b-11*a+Math.sin(3*b))+.2*Math.sin(23*a+17*b)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dx=h(x-1,y)-h(x+1,y),dy=h(x,y-1)-h(x,y+1),i=(y*n+x)*4,l=1/Math.hypot(dx,dy,1)
  data.set([128+127*dx*l,128+127*dy*l,128+127*l,255],i)
 }
 waves=new T.DataTexture(data,n,n)
 waves.wrapS=waves.wrapT=T.RepeatWrapping;waves.minFilter=T.LinearMipmapLinearFilter;waves.magFilter=T.LinearFilter
 waves.generateMipmaps=true;waves.anisotropy=8;waves.needsUpdate=true;waves.userData.keep=true
 return waves
}
// A sheet of moving water. It reflects the captured sky and lights.
export function water(stage,{y=0,size=1700,center=[0,-120],color=0x1c6d86,roughness=.12,metalness=.35,tile=34,strength=.5,drift=[.012,.02],opacity=1}){
 const map=ripples().clone();map.repeat.set(size/tile,size/tile);map.needsUpdate=true
 const m=new T.MeshStandardMaterial({color,roughness,metalness,normalMap:map,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity>=1})
 m.normalScale.setScalar(strength);m.userData.keepShader=true;m.userData.maps=[map]
 const o=new T.Mesh(new T.PlaneGeometry(size,size),m)
 o.rotation.x=-Math.PI/2;o.position.set(center[0],y,center[1]);o.name='Water';o.receiveShadow=true
 o.matrixAutoUpdate=false;o.updateMatrix();stage.root.add(o)
 stage.updates.push(t=>map.offset.set(t*drift[0],t*drift[1]))
 return o
}
// Soft additive halos around lamps and neon. points: [x,y,z,size,colour]
let halo
export function halos(stage,points,strength=.5,range=420){
 halo??=canvasTexture(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffff90');g.addColorStop(.5,'#ffffff24');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 halo.userData.keep=true
 const m=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:strength,blending:T.AdditiveBlending,fog:false})
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   mvPosition.xy+=transformed.xy*length(instanceMatrix[0].xyz);
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const made=scatter(stage,'Halos',new T.PlaneGeometry(1,1),m,points.map(([x,y,z,s,c])=>[x,y,z,s,0,c]),{range,cast:false})
 for(const o of made)o.renderOrder=930
 return made
}
// Drifting flakes, petals, rain or bubbles in a box that follows each camera.
export function weather(stage,{count=420,size=.16,shape=null,colors=[0xffffff],box=[70,38,70],fall=5,sway=1.4,stretch=1,opacity=.9,when=()=>true}){
 const r=random(77),material=new T.MeshBasicMaterial({transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:false,fog:true})
 const mesh=new T.InstancedMesh(shape||new T.PlaneGeometry(1,1),material,count),c=new T.Color()
 mesh.name='Weather';mesh.userData.effects=true;mesh.frustumCulled=false;mesh.renderOrder=920
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const seeds=Array.from({length:count},(_,i)=>{mesh.setColorAt(i,c.set(colors[i%colors.length]));return [r()*box[0],r()*box[1],r()*box[2],r()*6.28,.6+r()*.8]})
 stage.root.add(mesh)
 let now=0
 const o=new T.Object3D(),wrap=(v,n)=>v-Math.floor(v/n)*n
 stage.updates.push(t=>{now=t})
 stage.views.push(camera=>{
  mesh.visible=when(camera)
  if(!mesh.visible)return
  const e=camera.position
  seeds.forEach(([x,y,z,a,k],i)=>{
   const px=e.x+wrap(x+sway*Math.sin(now*.9*k+a)-e.x,box[0])-box[0]/2
   const py=e.y+wrap(y-now*fall*k-e.y,box[1])-box[1]/2
   const pz=e.z+wrap(z+sway*Math.cos(now*.7*k+a)-e.z,box[2])-box[2]/2
   o.position.set(px,py,pz);o.rotation.set(stretch>1?0:a+now*k*1.7,stretch>1?Math.atan2(e.x-px,e.z-pz):a+now*k,0)
   const near=Math.min(1,Math.max(0,(Math.hypot(px-e.x,py-e.y,pz-e.z)-3)/5))
   o.scale.set(size*k*near,size*k*stretch*near,size*k*near);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  })
  mesh.instanceMatrix.needsUpdate=true
 })
 return mesh
}
export {path,lowPath,frame,widthAt,LENGTH,activeCourse}
