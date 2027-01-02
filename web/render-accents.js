// Moving pools of direct light on the road, in the reference frame of each
// car. A single receiver shader covers the banks, the loop and the glass.
import * as T from './vendor/three.module.js'

const illumination=`
uniform int carCount;
uniform vec4 originLength[6],directionWidth[6],throttle[6];
uniform int helpers;
uniform vec4 helper[9];
uniform int shots;
uniform vec3 shotPosition[8],shotColor[8];
vec3 raceLight(vec3 color){
 if(vViewPosition.z>58.)return color;
 vec3 surfacePoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec3 direct=vec3(0.);
 float shadow=0.;
 for(int i=0;i<6;i++){
  if(i>=carCount)break;
  vec3 d=surfacePoint-originLength[i].xyz;
  float r2=dot(d,d);
  if(r2>81.)continue;
  float z=dot(d,directionWidth[i].xyz);
  float x=sqrt(max(.0,r2-z*z));
  float halfWidth=directionWidth[i].w;
  float halfLength=originLength[i].w;
  float brake=throttle[i].x,boost=throttle[i].y,height=throttle[i].z;
  float side=(x-halfWidth*.73);
  float contact=1./(1.+1.34*height*height);
  if(z<0.){
   float tail=-z-halfLength;
   float q=.95*side*side+.28*tail*tail;
   float glow=smoothstep(-.81,.17,tail)/(1.+3.4*q+5.8*q*q);
   direct+=vec3(1.,.029,.012)*(.084+.67*brake)*glow*contact;
   if(boost>0.){
    float dx=x-halfWidth*.51;
    float dz=tail-1.42;
    float tip=1./(1.+4.35*dx*dx+.66*dz*dz);
    direct+=vec3(.009,.85,1.58)*tip*tip*boost*contact*smoothstep(-.63,.65,tail);
   }
  }else{
   // Twin headlamps soften and spread as the beams meet the road.
   float front=z-halfLength;
   float beam=side/(.74+.22*max(0.,front));
   float q=beam*beam+.11*(front-1.36)*(front-1.36);
   float strength=.199*smoothstep(-.15,.88,front)*(1.-smoothstep(4.,6.2,front));
   direct+=vec3(.81,.88,1.)*(strength*contact/(1.+q+q*q));
  }
  float pad=smoothstep(.0,.9,1.-x*x/(1.92*halfWidth*halfWidth)-z*z/(1.57*halfLength*halfLength));
  shadow=max(shadow,.35*pad/(1.+.69*height));
 }
 for(int k=0;k<9;k++){
  if(k>=helpers)break;
  vec3 d=surfacePoint-helper[k].xyz;
  float q=dot(d,d);
  shadow=max(shadow,helper[k].w/(1.+3.7*q+4.6*q*q));
 }
 for(int k=0;k<8;k++){
  if(k>=shots)break;
  vec3 d=surfacePoint-shotPosition[k];
  float q=dot(d,d);
  if(q<7.2){
   float gleam=(1.-smoothstep(4.,7.2,q))/(.51+q+q*q);
   direct+=shotColor[k]*(.33*gleam);
  }
 }
 return color*(1.-shadow)+direct*(1.-smoothstep(43.,58.,vViewPosition.z));
}
`
const vectors=(count,n=4)=>Array.from({length:count},()=>n===4?new T.Vector4():new T.Vector3())
const unit=new T.Vector3(),point=new T.Vector3(),up=new T.Vector3(),eye=new T.Vector3()
function feetPosition(a){
 a.updateWorldMatrix(true,false)
 const m=a.matrixWorld
 up.setFromMatrixColumn(m,1).normalize()
 return point.setFromMatrixPosition(m).addScaledVector(up,-1.076)
}

export function trackLighting(scene){
 const cars=[],feet=[]
 let shots=null
 scene.traverse(o=>{
  if(o.userData.rig&&o.userData.high)cars.push(o)
  if(o.userData.pet)feet.push(o)
  if(o.userData.effects&&o.geometry?.type==='SphereGeometry'&&o.material?.isMeshStandardMaterial)shots=o
 })
 // Ten cars are too many to light one by one. The six nearest the camera get
 // the lamp and contact light, everyone else the sun and the painted road.
 const nearest=(a,b)=>a.userData.eyeDistance-b.userData.eyeDistance
 // A car further off casts the one-piece silhouette as well, instead of a
 // dozen separate parts nobody can tell apart in a shadow.
 const parts=new Map(cars.map(car=>{
  const u=car.userData,list=[u.low,...u.wheels]
  u.coarse.traverse(o=>{if(o.isMesh)list.push(o)})
  return [car,{list,on:true}]
 }))
 function simplify(car,on){
  const p=parts.get(car)
  if(p.on===on)return
  p.on=on
  for(const o of p.list)o.castShadow=on
 }
 // Three can restrict a light's shadow camera to its own layers. The first
 // split may have hidden a car that is right under another player's camera.
 // Reuse that car's far silhouette in the key pass only, once per frame.
 const proxies=[]
 function shadows(key,restore){
  if(!key)return
  const layers=key.shadow.camera.layers,was=layers.mask
  layers.enable(30)
  for(const car of cars){
   const distant=car.userData.far
   if(!distant?.isMesh)continue
   const proxy=new T.Mesh(distant.geometry,distant.material)
   proxy.layers.set(30);proxy.visible=false;proxy.castShadow=true
   proxy.matrixAutoUpdate=proxy.matrixWorldAutoUpdate=false
   proxy.matrixWorld=distant.matrixWorld
   proxy.name='Offscreen silhouette'
   scene.add(proxy);proxies.push({car,proxy})
  }
  restore.push(()=>{
   layers.mask=was
   for(const p of proxies){simplify(p.car,true);p.proxy.removeFromParent()}
  })
 }
 const uniforms={
  carCount:{value:0},originLength:{value:vectors(6)},directionWidth:{value:vectors(6)},throttle:{value:vectors(6)},
  helpers:{value:0},helper:{value:vectors(9)},
  shots:{value:0},shotPosition:{value:vectors(8,3)},shotColor:{value:vectors(8,3)}
 }
 function bind(shader){
  Object.assign(shader.uniforms,uniforms)
  shader.fragmentShader=shader.fragmentShader
   .replace('void main() {',illumination+'\nvoid main() {')
   .replace('#include <opaque_fragment>','outgoingLight=raceLight(outgoingLight);\n#include <opaque_fragment>')
 }
 function update(camera){
  for(const {car,proxy} of proxies){
   const far=!car.userData.high.visible
   proxy.visible=(!car.visible||far&&!car.userData.far.visible)&&!car.userData.rescuing
   simplify(car,!far)
  }
  eye.setFromMatrixPosition(camera.matrixWorld)
  for(const m of cars){m.updateWorldMatrix(true,false);m.userData.eyeDistance=point.setFromMatrixPosition(m.matrixWorld).distanceToSquared(eye)}
  cars.sort(nearest)
  let i=0
  for(const m of cars){
   if(!m.visible||i===6)continue
   if(m.userData.eyeDistance>63*63)break
   point.setFromMatrixPosition(m.matrixWorld)
   unit.setFromMatrixColumn(m.matrixWorld,2).normalize()
   const u=m.userData,r=u.rig
   uniforms.originLength.value[i].set(point.x,point.y,point.z,r.L*.5)
   uniforms.directionWidth.value[i].set(unit.x,unit.y,unit.z,r.W*.5)
   uniforms.throttle.value[i].set(Math.min(1,u.braking||0),Math.min(1,(u.boost||0)*4.7),Math.max(0,u.high.position.y),0)
   i++
  }
  uniforms.carCount.value=i
  i=0
  for(const a of feet){
   if(!a.parent.visible||i===9)continue
   const p=feetPosition(a)
   if(p.distanceToSquared(eye)>26*26)continue
   uniforms.helper.value[i++].set(p.x,p.y,p.z,.80-.55*a.position.y)
  }
  uniforms.helpers.value=i
  i=0
  if(shots?.visible&&shots.instanceColor){
   shots.updateWorldMatrix(true,false)
   const attr=shots.instanceMatrix.array
   for(let j=0;j<shots.count&&i<8;j++){
    point.fromArray(attr,16*j+12).applyMatrix4(shots.matrixWorld)
    if(point.distanceToSquared(eye)>47*47)continue
    uniforms.shotPosition.value[i].copy(point)
    uniforms.shotColor.value[i].fromBufferAttribute(shots.instanceColor,j)
    i++
   }
  }
  uniforms.shots.value=i
 }
 return {bind,update,shadows}
}

// Mark short-lived flashes as reactive. Their visible width is often a single
// pixel, so temporal feedback would leave ghosts or erase them completely.
export function sparkResponse(m){
 const hook=m.onBeforeCompile,key=m.customProgramCacheKey,tag=key.call(m)
 m.onBeforeCompile=function(shader,renderer){
  hook.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight*=2.63;
    #include <opaque_fragment>
    gl_FragColor.a=2.;
   `)
 }
 m.customProgramCacheKey=()=>tag+'|spark'
 m.needsUpdate=true
 return ()=>{m.onBeforeCompile=hook;m.customProgramCacheKey=key;m.needsUpdate=true}
}

// A tiny, static world-space light grid for the warm paper pendants. Each
// closed cell keeps every emitter whose falloff sphere touches the cell,
// regardless of which player is looking. No sorting or reassignment on pans.
const lanternShader=`
uniform highp sampler3D paperGrid;
uniform vec4 paperLantern[48];
`
const lanternLight=`
 vec3 positionBar=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 ivec3 cell=ivec3(floor((positionBar+vec3(312.,66.,558.))/12.));
 if(all(greaterThanEqual(cell,ivec3(0)))&&all(lessThan(cell,ivec3(50,20,68)))){
  ivec4 ids=ivec4(texelFetch(paperGrid,cell,0)*255.+.5);
  for(int lamp=0;lamp<8;lamp++){
   if(lamp==4)ids=ivec4(texelFetch(paperGrid,cell+ivec3(0,0,68),0)*255.+.5);
   int id=ids[lamp%4]-1;
   if(id<0)break;
   vec4 pendant=paperLantern[id];
   vec3 toPaper=pendant.xyz-positionBar;
   float d2=max(.00001,dot(toPaper,toPaper));
   float rho2=d2/(pendant.w*pendant.w);
   if(rho2>=56.25)continue;
   IncidentLight ray;
   ray.direction=mat3(viewMatrix)*toPaper*inversesqrt(d2);
   if(dot(geometryNormal,ray.direction)<=0.)continue;
   // Inverse square with the luminous radius as a finite source. Broaden
   // the GGX lobe by the angular extent of the paper rather than reflecting
   // a pinprick, then let the surface's own metal and Fresnel respond.
   float aperture=inversesqrt(1.+rho2);
   float flux=18.7*aperture*aperture*(1.-smoothstep(15.,56.25,rho2));
   ray.visible=true;
   ray.color=vec3(1.,.368,.134)*flux;
   PhysicalMaterial surface=material;
   surface.roughness=sqrt(min(1.,material.roughness*material.roughness+.34*aperture));
   RE_Direct_Physical(ray,geometryPosition,geometryNormal,geometryViewDir,
    geometryClearcoatNormal,surface,reflectedLight);
   #ifdef LACQUER
    // The polished outer varnish resolves the actual lantern disk, distinct
    // from the wider lobe of the colored enamel underneath. Convolve its
    // solid angle with the clearcoat, attenuating as its angular size falls.
    float clear=1.-smoothstep(.32,.55,material.roughness);
    vec3 mirror=reflect(-geometryViewDir,geometryNormal);
    float angle2=max(0.,2.*(1.-dot(ray.direction,mirror)));
    float size2=aperture*aperture;
    float width2=.00087+size2+1.62*pow4(material.roughness);
    float footprint=size2*exp(-angle2/(1.05*width2))/width2;
    float varnish=.043+.957*pow(1.-saturate(dot(geometryViewDir,geometryNormal)),5.);
    reflectedLight.directSpecular+=vec3(12.24,6.85,2.91)*(footprint*clear*varnish*(1.-smoothstep(15.,56.25,rho2)));
   #endif

  }
 }
`

export function pendantLighting(){
 const w=50,h=20,d=68,bytes=new Uint8Array(w*h*d*8)
 const grid=new T.Data3DTexture(bytes,w,h,d*2)
 grid.name='Counter Escape • paper lantern grid'
 grid.minFilter=grid.magFilter=T.NearestFilter
 grid.generateMipmaps=false
 const uniforms={paperGrid:{value:grid},paperLantern:{value:new Float32Array(48*4)}}
 let count=0,overlap=0
 function collect(scene,restore){
  const positions=scene.children.find(o=>o.userData.lanterns)?.userData.lanterns
  if(!positions?.length)return null
  dressLights(scene,positions,restore)
  count=Math.min(positions.length,48)
  overlap=0;bytes.fill(0)
  for(let j=0;j<count;j++){
   const pos=positions[j]
   uniforms.paperLantern.value.set(pos,j*4)
   const x=(pos[0]+312)/12,y=(pos[1]+66)/12,z=(pos[2]+558)/12,r=pos[3]*.625
   for(let k=Math.max(0,Math.floor(z-r));k<Math.min(d,z+r);k++){
    const dz=Math.max(0,Math.abs(k+.5-z)-.5)
    for(let v=Math.max(0,Math.floor(y-r));v<Math.min(h,y+r);v++){
     const dy=Math.max(0,Math.abs(v+.5-y)-.5)
     for(let u=Math.max(0,Math.floor(x-r));u<Math.min(w,x+r);u++){
      const dx=Math.max(0,Math.abs(u+.5-x)-.5)
      if(dx*dx+dy*dy+dz*dz>=r*r)continue
      const start=4*((k*h+v)*w+u)
      const second=start+4*w*h*d
      let n=0
      while(n<8&&bytes[n<4?start+n:second+n-4])n++
      overlap=Math.max(overlap,n+1)
      if(n<8)bytes[n<4?start+n:second+n-4]=j+1
     }
    }
   }
  }
  grid.needsUpdate=true
  return bind
 }
 function bind(shader){
  Object.assign(shader.uniforms,uniforms)
  shader.fragmentShader=lanternShader+shader.fragmentShader.replace('#include <lights_fragment_end>',
   '#include <lights_fragment_end>\n'+lanternLight)
 }
 return {collect,stats:()=>({lanterns:count,lightOverlap:overlap})}
}

// The lantern material keeps the illustrated ribs while letting light fall
// off through the curved paper. The same shader covers the shoji and roof
// diffusers. Its coordinates are baked per panel, independent of the camera.
const paperGlow=`
 vec3 v=vPaperLocal.xyz;
 float edge=dot(v.xy,v.xy);
 if(vPaperLocal.w<1.5){
  vec3 normalPaper=normalize(vec3(v.x,.32*v.y,v.z));
  float heightPaper=abs(v.y)*.74074;
  float facingPaper=abs(dot(normalPaper,normalize(vPaperEye)));
  float litPaper=(1.-smoothstep(.21,.99,heightPaper))*(.18+.82*facingPaper);
  float rib=1.-smoothstep(.068,.15,abs(fract(v.y*13.3333+.5)-.5));
  float visiblePaper=1.-smoothstep(.1,.51,fwidth(v.y*13.3333));
  float fibre=.97+.021*sin(v.y*133.)+.009*sin(v.y*76.+19.*v.x);
  vec3 redPaper=outgoingLight*vec3(.83,.47,.31)*(.61+.58*facingPaper);
  vec3 hotPaper=vec3(4.28,1.34,.29)*litPaper*litPaper+outgoingLight*.47*litPaper;
  outgoingLight=(redPaper+hotPaper)*mix(1.,fibre-.097*rib,visiblePaper);
 }else if(vPaperLocal.w<2.5){
  float p=v.y+.31;
  float lamp=exp(-.63*v.x*v.x-1.61*p*p);
  float fibre=1.+.031*sin(v.y*114.+6.*v.x)+.016*sin(v.x*72.+v.y*157.);
  vec3 orange=outgoingLight*vec3(.49,.21,.19)+vec3(.026,.009,.011);
  outgoingLight=mix(orange,1.25*outgoingLight,lamp)*fibre;
 }else{
  outgoingLight*=.74+1.51*exp(-1.07*edge);
 }
`
function dressLights(scene,positions,restore){
 let paper
 const emitters=[]
 scene.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.material?.isMeshBasicMaterial)return
  const part=mesh.name==='Paper lanterns'?1:mesh.name==='Warm paper screens'?2:mesh.name==='Paper ceiling lights'?3:0
  if(!part)return
  if(!paper){
   paper=mesh.material.clone()
   paper.customProgramCacheKey=()=>'paper light'
   paper.onBeforeCompile=shader=>{
    const vars='varying vec4 vPaperLocal; varying vec3 vPaperEye;\n'
    shader.vertexShader=vars+'attribute vec4 paperLocal;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vPaperEye=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;
     vPaperLocal=paperLocal;`)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <opaque_fragment>',paperGlow+'\n#include <opaque_fragment>')
   }
  }
  const {position:p,uv}=mesh.geometry.attributes
  const data=new Float32Array(p.count*4)
  for(let j=0;j<p.count;j++){
   if(part===1){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    let best=Infinity
    for(const a of positions){
     const dx=x-a[0],dy=y-a[1],dz=z-a[2],q=dx*dx+dy*dy+dz*dz
     if(q>=best)continue
     best=q
     data[4*j]=dx/a[3];data[4*j+1]=dy/a[3];data[4*j+2]=dz/a[3]
    }
   }else{
    data[4*j]=uv.getX(j)*2-1;data[4*j+1]=uv.getY(j)*2-1
   }
   data[4*j+3]=part
  }
  mesh.geometry.setAttribute('paperLocal',new T.BufferAttribute(data,4))
  emitters.push([mesh,mesh.material]);mesh.material=paper
 })
 if(paper)restore.push(()=>{
  for(const [mesh,material] of emitters)mesh.material=material
  paper.dispose()
 })
}
