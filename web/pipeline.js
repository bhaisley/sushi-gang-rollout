// The lens runs after WebGLRenderer draws a linear, scene-referred color/depth
// buffer. Within each frame only scratch images are shared between cameras.
// Color history, depth, transforms, sample jitter and validity belong to a slot.
import * as T from './vendor/three.module.js'
import {createSurfaces} from './render-materials.js'
import {createPrintPasses,velocityVertex,velocityFragment} from './render-post.js'

const names=['low','balanced','high']
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const samples=Array.from({length:8},(_,i)=>{
 function halton(k,b){let v=0,p=1;while(k){p/=b;v+=(k%b)*p;k=Math.floor(k/b)}return v}
 return [halton(i+1,2)-.5,halton(i+1,3)-.5]
})

function target(name,w,h,depth=false,count=1,nearest=false){
 const filter=nearest?T.NearestFilter:T.LinearFilter
 const rt=new T.WebGLRenderTarget(w,h,{
  depthBuffer:depth,count,type:T.HalfFloatType,format:T.RGBAFormat,
  minFilter:filter,magFilter:filter,generateMipmaps:false
 })
 rt.texture.name=name
 if(depth){
  rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
  rt.depthTexture.name='Camera depth'
 }
 if(count>1){
  const velocity=rt.textures[1]
  velocity.name='Motion vectors and predicted depth'
  velocity.minFilter=velocity.magFilter=T.NearestFilter
 }
 return rt
}

function createBuffers(w,h){
 const qw=Math.max(1,Math.ceil(w/4)),qh=Math.max(1,Math.ceil(h/4))
 const main=target('Scene radiance',w,h,true)
 const motion=target('Moving object vectors',w,h,false,1,true)
 const edges=target('Ink and occlusion',w,h,false,2)
 const glow=target('Bloom isolate',qw,qh),soft=target('Bloom blur',qw,qh)
 return {main,motion,edges,glow,soft,pixel:new T.Vector2(1/w,1/h),
  dx:new T.Vector2(1/qw,0),dy:new T.Vector2(0,1/qh),
  dispose(){for(const t of [main,motion,edges,glow,soft])t.dispose()}}
}

function createSlot(w,h){
 const history=[target('Temporal history A',w,h),target('Temporal history B',w,h)]
 return {w,h,read:0,history,lastVP:new T.Matrix4(),eye:new T.Vector3(),rotation:new T.Quaternion(),
  lastFrame:-2,lastFov:-1,jitter:new T.Vector2(),samples:0,cuts:0,valid:false,
  dispose(){for(const t of history)t.dispose()}}
}

// A sparse velocity pass draws only rigid meshes whose model matrix changed.
// Testing against the original camera depth makes occluded fragments ineligible.
// Rigid body, wheels and independent character pieces therefore retain their
// own motion, even when the camera follows the car almost perfectly.
function movingObjects(renderer){
 const scene=new T.Scene(),cache=new Map(),moved=[]
 const uniforms={lastModel:{value:null},lastVP:{value:null},sceneDepth:{value:null},pixel:{value:null}}
 const material=new T.ShaderMaterial({
  name:'Rigid velocity',uniforms,vertexShader:velocityVertex,fragmentShader:velocityFragment,
  depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.NoBlending,toneMapped:false
 })
 const clear=new T.Color()
 function inspect(o){
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.material||o.material.transparent||o.material.depthWrite===false)return
  let state=cache.get(o)
  if(!state){
   state={mesh:o,last:o.matrixWorld.clone(),proxy:null}
   cache.set(o,state)
  }
  if(state.last.equals(o.matrixWorld))return
  if(!state.proxy){
   const proxy=state.proxy=new T.Mesh(o.geometry,material)
   proxy.matrixAutoUpdate=proxy.matrixWorldAutoUpdate=false
   proxy.matrixWorld=o.matrixWorld
   proxy.onBeforeRender=()=>{
    uniforms.lastModel.value=state.last
    material.uniformsNeedUpdate=true
   }
   scene.add(proxy)
  }
  state.proxy.geometry=o.geometry
  moved.push(state)
 }
 function isVisible(mesh){
  for(let p=mesh;p;p=p.parent)if(!p.visible)return false
  return true
 }
 function draw(scratch,view,camera){
  if(!moved.length)return false
  let count=0
  for(const state of moved){
   state.proxy.visible=isVisible(state.mesh)
   if(state.proxy.visible)count++
  }
  if(!count)return false
  uniforms.lastVP.value=view.lastVP
  uniforms.sceneDepth.value=scratch.main.depthTexture
  uniforms.pixel.value=scratch.pixel
  const alpha=renderer.getClearAlpha()
  renderer.getClearColor(clear)
  renderer.setRenderTarget(scratch.motion)
  renderer.setClearColor(0,0);renderer.clearColor()
  renderer.setClearColor(clear,alpha)
  renderer.render(scene,camera)
  return true
 }
 return {
  scan(source){source.traverse(inspect)},
  draw,
  finish(){
   for(const s of moved){s.last.copy(s.mesh.matrixWorld);s.proxy.visible=false}
   moved.length=0
  },
  clear(){scene.clear();cache.clear();moved.length=0;uniforms.sceneDepth.value=null},
  get count(){return moved.length}
 }
}

export function createPipeline(renderer){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const mobile=matchMedia('(pointer: coarse)').matches
 const surfaces=createSurfaces(renderer,hdr),passes=createPrintPasses(),motion=movingObjects(renderer)
 const cameras=[],buffers=new Map(),vp=new T.Matrix4(),oldFromClip=new T.Matrix4()
 const inverseClip=new T.Vector2(),lens=new T.Vector4(),jitterShift=new T.Vector2()
 const position=new T.Vector3(),quaternion=new T.Quaternion()
 const clear=new T.Color()
 let coldRace=false
 let requested='auto',autoLevel=mobile?1:2,level=autoLevel,layout='',scale=1,spanX=1,spanY=1
 let night=false,studio=false,frame=0,frameDt=1/60,scanned=false,moving=0,baseClearAlpha=0,wasAuto=true
 let reduced=reduce.matches||localStorage.rollingMotion==='reduce'
 let budgetFrames=0,budgetMisses=0,good=0
 renderer.toneMapping=hdr?T.NoToneMapping:T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.8

 function setQuality(q){
  if(q!=='auto'&&!names.includes(q))return
  requested=q
  budgetFrames=budgetMisses=good=0
  level=q==='auto'?autoLevel:names.indexOf(q)
 }
 function setReduced(value){reduced=!!value}
 function reset(){
  for(const view of cameras)if(view)view.valid=false
 }
 function release(scene){
  reset()
  surfaces.release(scene)
  motion.clear()
 }
 function prepare(scene,isNight,mode){
  night=!!isNight
  studio=mode==='preview'||mode==='garage'
  renderer.setRenderTarget(null);renderer.setScissorTest(false)
  surfaces.prepare(scene,night,mode,names[level])
  coldRace=mode==='orbit'
  if(coldRace){
   // The first projectile lazily allocates instanceColor. Allocate it with a
   // neutral multiplier now so its exact material compiles on the grid.
   const white=new T.Color(0xffffff)
   scene.traverse(o=>{
    if(o.isInstancedMesh&&o.userData.effects&&!o.instanceColor&&!o.material.vertexColors&&o.instanceMatrix.count)o.setColorAt(0,white)
   })
  }
  reset()
 }
 function clearBuffers(){
  for(const data of buffers.values())data.dispose()
  for(const state of cameras)if(state)state.dispose()
  buffers.clear();cameras.length=0
 }
 function tune(dt){
  if(requested!=='auto'||dt<=0||document.hidden)return
  if(dt>.024)budgetMisses++
  if(++budgetFrames<120&&(budgetFrames<30||budgetMisses<budgetFrames*.8))return
  if(budgetMisses>33){
   autoLevel=Math.max(0,autoLevel-1)
   good=0
  }else if(budgetMisses<3){
   if(++good>=4){autoLevel=Math.min(mobile?1:2,autoLevel+1);good=0}
  }else good=0
  level=autoLevel
  budgetFrames=budgetMisses=0
 }
 function start(w,h,views,dt){
  frame++
  frameDt=dt||1/60
  scanned=false
  tune(frameDt)
  // Keep display density separate from the more expensive HDR shading rate.
  // On Retina the ink remains sharp even when the temporal pass is scaled.
  const pixels=Math.max(1,w*h)
  const maxOutput=mobile?3300000:requested==='auto'?6400000:8294400
  const density=level===2&&hdr?Math.min(devicePixelRatio||1,mobile?1.5:2,Math.sqrt(maxOutput/pixels)):1
  const ratio=Math.max(1,Math.floor(density*4)*.25)
  if(renderer.getPixelRatio()!==ratio)renderer.setDrawingBufferSize(w,h,ratio)
  const key=w+'x'+h+'-'+views.join('.')+'-'+level+'-'+requested+'-'+ratio+'-'+studio
  if(key!==layout){
   clearBuffers()
   layout=key
   spanX=w;spanY=h
   surfaces.setQuality(names[level])
   const cap=[720000,1600000,mobile?2160000:requested==='auto'?3050000:2560*1440][level]
   // Portraits are a small fixed set. Spend the spare budget on fine details
   // like the illustrated eyes, wheel spokes and tiny number decals.
   const factor=studio?[.86,1,1.36][level]:[.72,.89,1.18][level]
   scale=Math.min(factor*ratio,Math.sqrt(cap/pixels))
  }
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  renderer.setViewport(0,0,w,h)
  renderer.getClearColor(clear)
  baseClearAlpha=renderer.getClearAlpha()
  wasAuto=renderer.autoClear
  renderer.setClearColor(0x111224,1)
  renderer.clear()
  if(level===2||frame%(level===1?2:3)===0)renderer.shadowMap.needsUpdate=true
 }
 // Uneven CSS sizes can produce four slightly different quadrant sizes.
 // Share a single scratch set for the grid while retaining one exact final
 // viewport and an independent history for every camera.
 function sampleCount(size,total){
  const n=Math.round(total/size)
  const shared=n>1&&Math.abs(size*n-total)<n?total/n:size
  return Math.max(16,Math.round(shared*scale))
 }
 function blit(x,y,w,h){
  renderer.setRenderTarget(null)
  renderer.setScissorTest(true)
  // Quantize shared boundaries once. Rounding each viewport width separately
  // can omit a row or sample another player's edge at fractional display DPI.
  const d=renderer.getPixelRatio(),canvas=renderer.domElement
  const l=Math.round(x*d),b=Math.round(y*d)
  const r=Math.min(canvas.width,Math.round((x+w)*d)),t=Math.min(canvas.height,Math.round((y+h)*d))
  renderer.setViewport(l/d,b/d,(r-l)/d,(t-b)/d)
  renderer.setScissor(l/d,b/d,(r-l)/d,(t-b)/d)
 }
 function draw(scene,camera,slot,x,y,width,height){
  camera.updateWorldMatrix(true,false)
  surfaces.update(camera)
  if(!hdr){
   blit(x,y,width,height)
   renderer.render(scene,camera)
   return
  }
  const w=sampleCount(width,spanX),h=sampleCount(height,spanY)
  const key=w+'x'+h
  let view=cameras[slot],scratch=buffers.get(key)
  if(!view||view.w!==w||view.h!==h){
   view?.dispose()
   view=cameras[slot]=createSlot(w,h)
  }
  if(!scratch){
   scratch=createBuffers(w,h)
   buffers.set(key,scratch)
  }
  const {main,edges,pixel,glow,soft}=scratch
  const proj=camera.projectionMatrix,me=proj.elements
  const x0=me[8],y0=me[9]
  position.setFromMatrixPosition(camera.matrixWorld)
  quaternion.setFromRotationMatrix(camera.matrixWorld)
  const valid=!!(view.valid&&frame-view.lastFrame===1&&frameDt<.114&&!camera.userData.cut&&
   view.eye.distanceToSquared(position)<144&&Math.abs(quaternion.dot(view.rotation))>.894&&Math.abs(camera.fov-view.lastFov)<11)
  camera.userData.cut=false
  if(!valid){view.samples=0;view.cuts++}
  const jitter=samples[view.samples%8]
  const jx=jitter[0]*pixel.x,jy=jitter[1]*pixel.y
  jitterShift.set(view.jitter.x-jx,view.jitter.y-jy)
  me[8]=x0-2*jx;me[9]=y0-2*jy
  camera.projectionMatrixInverse.copy(proj).invert()
  vp.multiplyMatrices(proj,camera.matrixWorldInverse)
  oldFromClip.copy(vp).invert().premultiply(view.lastVP)
  inverseClip.set(1/camera.near,1/camera.far)
  lens.set(1/me[0],1/me[5],me[8],me[9])
  renderer.setScissorTest(false)
  renderer.setRenderTarget(main)
  if(coldRace){
   coldRace=false
   renderer.compile(scene,camera)
  }
  renderer.autoClear=true
  renderer.render(scene,camera)
  renderer.autoClear=false
  if(!scanned){motion.scan(scene);scanned=true;moving=motion.count}
  const vectors=valid&&motion.draw(scratch,view,camera)
  me[8]=x0;me[9]=y0
  camera.projectionMatrixInverse.copy(proj).invert()

  renderer.setRenderTarget(edges)
  passes.run(renderer,'surface',{
   source:main.texture,zBuffer:main.depthTexture,objectVelocity:vectors?scratch.motion.texture:main.texture,
   oldFromClip,pixel,inverseClip,lens,nearWeight:level===0?.88:.99,quality:level,moving:vectors,valid
  })
  const previous=view.history[view.read],next=view.history[1-view.read]
  renderer.setRenderTarget(next)
  passes.run(renderer,'temporal',{
   source:edges.texture,history:valid?previous.texture:edges.texture,velocity:edges.textures[1],
   pixel,jitterShift,quality:level,valid
  })
  if(level>0){
   renderer.setRenderTarget(glow)
   passes.run(renderer,'threshold',{source:next.texture,pixel})
   renderer.setRenderTarget(soft)
   passes.run(renderer,'gaussian',{source:glow.texture,stride:scratch.dx})
   renderer.setRenderTarget(glow)
   passes.run(renderer,'gaussian',{source:soft.texture,stride:scratch.dy})
  }
  blit(x,y,width,height)
  const viewMatrix=camera.matrixWorldInverse.elements
  passes.run(renderer,'present',{
   source:next.texture,velocity:edges.textures[1],glow:level>0?glow.texture:next.texture,
   focus:studio&&level>0?Math.max(0,-viewMatrix[6]*1.45-viewMatrix[14]):0,
   shutter:reduced||!valid||!level?0:clamp(.00435/frameDt,.065,.53),
   bloom:!level?0:night?.165:.083,quality:level,pixel,jitterShift,toneMappingExposure:night?.91:.81
  })
  view.eye.copy(position);view.rotation.copy(quaternion)
  view.jitter.set(jx,jy)
  view.lastVP.copy(vp);view.lastFov=camera.fov;view.lastFrame=frame
  view.valid=true;view.read=1-view.read;view.samples++
 }
 function finish(){
  if(scanned)motion.finish()
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  renderer.setClearColor(clear,baseClearAlpha)
  renderer.autoClear=wasAuto
 }
 function stats(){
  let bytes=0
  for(const b of buffers.values())bytes+=36*b.main.width*b.main.height+16*b.glow.width*b.glow.height
  for(const view of cameras)if(view)bytes+=16*view.w*view.h
  return {hdr,quality:requested,effective:names[level],scale,outputRatio:renderer.getPixelRatio(),moving,...surfaces.stats(),
   scratchSets:buffers.size,postMiB:Math.round(bytes/104857.6)/10,
   slots:cameras.map(v=>v&&({width:v.w,height:v.h,history:v.samples,cuts:v.cuts}))}
 }
 return {prepare,release,start,draw,finish,setQuality,setReduced,reset,stats}
}
