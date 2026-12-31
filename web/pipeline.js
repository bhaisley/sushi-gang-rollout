// The lens runs after WebGLRenderer draws a linear, scene-referred color/depth
// buffer. Within each frame only scratch images are shared between cameras.
// Color history, depth, transforms, sample jitter and validity belong to a slot.
import * as T from './vendor/three.module.js'
import {createSurfaces} from './render-materials.js'
import {createPrintPasses} from './render-post.js'

const names=['low','balanced','high']
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const samples=Array.from({length:8},(_,i)=>{
 function halton(k,b){let v=0,p=1;while(k){p/=b;v+=(k%b)*p;k=Math.floor(k/b)}return v}
 return [halton(i+1,2)-.5,halton(i+1,3)-.5]
})

function target(name,w,h,depth=false,count=1){
 const rt=new T.WebGLRenderTarget(w,h,{
  depthBuffer:depth,count,type:T.HalfFloatType,format:T.RGBAFormat,
  minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false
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
 const main=target('Scene radiance',w,h,true,2)
 const edges=target('Ink and occlusion',w,h,false,2)
 const glow=target('Bloom isolate',qw,qh),soft=target('Bloom blur',qw,qh)
 return {main,edges,glow,soft,pixel:new T.Vector2(1/w,1/h),
  dx:new T.Vector2(1/qw,0),dy:new T.Vector2(0,1/qh),
  dispose(){for(const t of [main,edges,glow,soft])t.dispose()}}
}

function createSlot(w,h){
 const history=[target('Temporal history A',w,h),target('Temporal history B',w,h)]
 return {w,h,read:0,history,lastVP:new T.Matrix4(),eye:new T.Vector3(),rotation:new T.Quaternion(),
  lastFrame:-2,lastFov:-1,jitter:new T.Vector2(),samples:0,cuts:0,valid:false,
  dispose(){for(const t of history)t.dispose()}}
}

// Share a small transform palette per material. Each rigid part contributes
// three affine rows. Its vertex id indexes the palette, so the visible fragment
// writes its own true previous projection alongside this frame's color.
function movingObjects(){
 // WebGL 2 guarantees 256 vertex uniform vectors. Reserve enough for the
 // scene matrices, key shadow, normal and material transform uniforms.
 const limit=64
 const main=/void\s+main\s*\(\s*(?:void\s*)?\)\s*\{/
 const palettes=new WeakMap()
 let generation=0
 const groups=[],undo=[],pixel={value:new T.Vector2()},prevVP={value:new T.Matrix4()}
 function attach(m,palette,reactive=false){
  const previous=m.onBeforeCompile,key=m.customProgramCacheKey,tag=key.call(m)
  m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   const prefix='layout(location=1) out highp vec4 priorMotion;\n'
   if(palette){
    shader.uniforms.oldRows=palette
    shader.uniforms.priorClip=prevVP
    shader.uniforms.pixelStep=pixel
    shader.vertexShader=`
     uniform mat4 priorClip;
     uniform vec4 oldRows[${limit*3}];
     attribute float rigidPart;
     varying vec4 oldPosition;
    `+shader.vertexShader.replace(main,`void main() {
     oldPosition=vec4(0.);
     if(rigidPart>.5){
      int i=(int(rigidPart+.5)-1)*3;
      vec4 P=vec4(position,1.);
      oldPosition=priorClip*vec4(dot(P,oldRows[i]),dot(P,oldRows[i+1]),dot(P,oldRows[i+2]),1.);
     }`)
    shader.fragmentShader=prefix+'uniform vec2 pixelStep; varying vec4 oldPosition;\n'+shader.fragmentShader.replace(main,`void main() {
     priorMotion=vec4(0.);
     if(oldPosition.w>.01){
       vec2 offset=.5+.5*oldPosition.xy/oldPosition.w-gl_FragCoord.xy*pixelStep;
       priorMotion=vec4(clamp(offset,-2.,2.),oldPosition.w,1.);
     }`)
   }else{
    // Confetti and pooled debris can change identity from one frame to
    // the next. Their negative marker rejects obsolete temporal history.
    const value=reactive?'vec4(0.,0.,0.,-1.)':'vec4(0.)'
    shader.fragmentShader=prefix+shader.fragmentShader.replace(main,'void main() { priorMotion='+value+';')
   }
  }
  m.customProgramCacheKey=()=>tag+(palette?'|moving':reactive?'|reactive':'|still')
  m.needsUpdate=true
  undo.push(()=>{m.onBeforeCompile=previous;m.customProgramCacheKey=key;m.needsUpdate=true})
 }
 function tag(mesh,row){
  // Wheel and character instances share their buffers. Keep the
  // per-draw ordinal local without copying any vertex or index data.
  const original=mesh.geometry,g=new T.BufferGeometry()
  g.index=original.index;g.attributes={...original.attributes}
  g.boundingBox=original.boundingBox;g.boundingSphere=original.boundingSphere
  g.drawRange=original.drawRange;g.groups=original.groups
  g.setAttribute('rigidPart',new T.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(row),1))
  mesh.geometry=g
  undo.push(()=>{g.dispose();mesh.geometry=original})
 }
 function prepare(scene){
  generation++
  const materials=new Map(),also=[],reactive=new Set()
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
   if(!mesh.material||!mesh.geometry)return
   const m=mesh.material
   if(Array.isArray(m)){for(const mat of m)if(!materials.has(mat))materials.set(mat,[]);return}
   if(!materials.has(m))materials.set(m,[])
   if(!m.transparent&&mesh.userData.effects)reactive.add(m)
   const fixed=!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||m.transparent||!m.depthWrite
     ||m.userData.wood||m.userData.road
     ||!mesh.matrixAutoUpdate&&!mesh.userData.owned&&!mesh.userData.gang&&mesh.parent?.parent?.isScene
   if(fixed){also.push(mesh);return}
   materials.get(m).push(mesh)
  })
  for(const [mat,list] of materials){
   if(!list.length){attach(mat,null,reactive.has(mat));continue}
   const original=mat.onBeforeCompile,key=mat.customProgramCacheKey
   for(let first=0;first<list.length;first+=limit){
    const batch=list.slice(first,first+limit),material=first?mat.clone():mat
    if(first){
     material.onBeforeCompile=original;material.customProgramCacheKey=key
     for(const mesh of batch)mesh.material=material
     undo.push(()=>{for(const mesh of batch)mesh.material=mat;material.dispose()})
    }
    // Three caches a linked shader on the shared material. Reuse its
    // uniform object across model swaps and race restarts, even when
    // this batch contains a different number or order of parts.
    let palette=palettes.get(material)
    if(!palette){palette={value:null};palettes.set(material,palette)}
    palette.value=new Float32Array(12*batch.length)
    batch.forEach((mesh,row)=>tag(mesh,row+1))
    groups.push({batch,palette})
    attach(material,palette)
   }
  }
  for(const mesh of also)if(materials.get(mesh.material)?.length)tag(mesh,0)
  capture()
 }
 // Chase cameras independently raise gate tops and choose visible details.
 // Bind this camera's previous poses before drawing. Capture its new poses
 // immediately afterward, before the next camera adjusts any of the same parts.
 function update(view,step){
  if(view.rigVersion!==generation){
   view.rigVersion=generation
   view.poses=groups.map(g=>g.palette.value.slice())
  }
  for(let i=0;i<groups.length;i++)groups[i].palette.value=view.poses[i]
  pixel.value.copy(step);prevVP.value.copy(view.lastVP)
 }
 function capture(){
  let moved=0
  for(const {batch,palette} of groups){
   const out=palette.value
   let i=0
   for(const mesh of batch){
    const m=mesh.matrixWorld.elements
    let different=false
    for(let k=0;k<3;k++){
     const a=Math.fround(m[k]),b=Math.fround(m[k+4]),c=Math.fround(m[k+8]),d=Math.fround(m[k+12])
     different||=out[i]!==a||out[i+1]!==b||out[i+2]!==c||out[i+3]!==d
     out[i++]=a;out[i++]=b;out[i++]=c;out[i++]=d
    }
    if(different)moved++
   }
  }
  return moved
 }
 return {
  prepare,update,capture,
  clear(){for(const reset of undo)reset();undo.length=groups.length=0}
 }
}

export function createPipeline(renderer){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const mobile=matchMedia('(pointer: coarse)').matches
 const surfaces=createSurfaces(renderer,hdr),passes=createPrintPasses(),motion=movingObjects()
 const cameras=[],buffers=new Map(),vp=new T.Matrix4(),oldFromClip=new T.Matrix4()
 const inverseClip=new T.Vector2(),lens=new T.Vector4(),jitterShift=new T.Vector2()
 const position=new T.Vector3(),quaternion=new T.Quaternion()
 const clear=new T.Color()
 const warmEffects=[]
 let coldRace=false
 let requested='auto',autoLevel=mobile?1:2,level=autoLevel,layout='',scale=1,spanX=1,spanY=1
 let night=false,studio=false,frame=0,frameDt=1/60,moving=0,baseClearAlpha=0,wasAuto=true
 let reduced=reduce.matches||localStorage.rollingMotion==='reduce'
 let budgetFrames=0,budgetMisses=0,good=0,settle=4,lastRise=-Infinity
 renderer.toneMapping=hdr?T.NoToneMapping:T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.8

 function setQuality(q){
  if(q!=='auto'&&!names.includes(q))return
  requested=q
  budgetFrames=budgetMisses=good=0;settle=4;lastRise=-Infinity
  level=q==='auto'?autoLevel:names.indexOf(q)
 }
 function setReduced(value){reduced=!!value}
 function reset(){
  for(const view of cameras)if(view)view.valid=false
 }
 function release(scene){
  reset()
  warmEffects.length=0
  motion.clear()
  surfaces.release(scene)
 }
 function prepare(scene,isNight,mode){
  night=!!isNight
  studio=mode==='preview'||mode==='garage'
  renderer.setRenderTarget(null);renderer.setScissorTest(false)
  warmEffects.length=0
  coldRace=mode==='orbit'
  if(coldRace||studio){
   // The first projectile lazily allocates instanceColor. Allocate it with a
   // neutral multiplier now so its exact material compiles on the grid.
   const white=new T.Color(0xffffff)
   scene.traverse(o=>{
    if(!o.isInstancedMesh||!o.userData.effects||!o.instanceMatrix.count)return
    if(!o.instanceColor&&!o.material.vertexColors)o.setColorAt(0,white)
    if(coldRace)warmEffects.push(o)
   })
  }
  surfaces.prepare(scene,night,mode,names[level],hdr?motion.prepare:null)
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
  budgetFrames++
  // A sustained miss can exhaust the budget before the full 120-frame
  // window. In that case respond after 30 frames even at a steady 30 Hz.
  const severe=budgetFrames>=30&&budgetMisses>=budgetFrames*.8
  if(!severe&&budgetFrames<120)return
  const cap=mobile?1:2
  if(severe||budgetMisses>33){
   if(autoLevel>0){
    // If a higher resolution immediately missed its budget, back off
    // before retrying. Avoid repeated jumps in density on marginal GPUs.
    if(frame-lastRise<241)settle=Math.min(32,settle*2)
    lastRise=-Infinity;autoLevel--
   }
   good=0
  }else if(autoLevel===cap){
   if(frame-lastRise>1200)settle=4
   good=0
  }else if(budgetMisses<3){
   if(++good>=settle){autoLevel++;good=0;lastRise=frame}
  }else good=0
  level=autoLevel
  budgetFrames=budgetMisses=0
 }
 function start(w,h,views,dt){
  frame++
  frameDt=dt||1/60
  moving=0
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
   scale=hdr?Math.min(factor*ratio,Math.sqrt(cap/pixels)):1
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
 function shade(scene,camera){
  renderer.autoClear=true
  if(coldRace){
   coldRace=false
   renderer.compile(scene,camera)
   // Compile alone defers the backend pipeline for an empty instance pool.
   // Submit a clipped instance for each pool once, during the countdown.
   const parked=new T.Matrix4().makeTranslation(0,-10000,0),saved=[]
   for(const mesh of warmEffects){
    if(mesh.count)continue
    const first=new T.Matrix4()
    mesh.getMatrixAt(0,first);saved.push({mesh,first,visible:mesh.visible})
    mesh.visible=true;mesh.count=1;mesh.setMatrixAt(0,parked);mesh.instanceMatrix.needsUpdate=true
   }
   try{renderer.render(scene,camera)}
   finally{
    for(const {mesh,first,visible} of saved){
     mesh.visible=visible;mesh.count=0;mesh.setMatrixAt(0,first);mesh.instanceMatrix.needsUpdate=true
    }
    warmEffects.length=0
   }
  }else renderer.render(scene,camera)
  renderer.autoClear=false
 }
 function draw(scene,camera,slot,x,y,width,height){
  camera.updateWorldMatrix(true,false)
  surfaces.update(camera)
  if(!hdr){
   blit(x,y,width,height)
   shade(scene,camera)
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
  motion.update(view,pixel)
  renderer.setRenderTarget(main)
  shade(scene,camera)
  moving=Math.max(moving,motion.capture())
  me[8]=x0;me[9]=y0
  camera.projectionMatrixInverse.copy(proj).invert()

  renderer.setRenderTarget(edges)
  passes.run(renderer,'surface',{
   source:main.texture,zBuffer:main.depthTexture,objectVelocity:main.textures[1],
   oldFromClip,pixel,inverseClip,lens,nearWeight:level===0?.88:.99,quality:level,valid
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
   bloom:!level?0:night?.165:studio?.083:.131,quality:level,pixel,jitterShift,toneMappingExposure:night?.91:.81
  })
  view.eye.copy(position);view.rotation.copy(quaternion)
  view.jitter.set(jx,jy)
  view.lastVP.copy(vp);view.lastFov=camera.fov;view.lastFrame=frame
  view.valid=true;view.read=1-view.read;view.samples++
 }
 function finish(){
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
