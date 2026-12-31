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
  eye.setFromMatrixPosition(camera.matrixWorld)
  let i=0
  for(const m of cars){
   if(!m.visible||i===6)continue
   m.updateWorldMatrix(true,false)
   point.setFromMatrixPosition(m.matrixWorld)
   if(point.distanceToSquared(eye)>63*63)continue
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
 return {bind,update}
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
