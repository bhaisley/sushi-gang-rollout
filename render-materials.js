// Linear lighting for the toy set. All probe and surface pixels are generated locally.
// No fetches, LDR photographs or display-space grading between the lights and the lens.
import * as T from './vendor/three.module.js'
import {trackLighting,sparkResponse,pendantLighting} from './render-accents.js'

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const tau=Math.PI*2

// A folded studio cyclorama with two banks of practical lights, paper lanterns,
// window panes, a sun disk and a colored bounce from the floor. Unit = linear white.
// Feed actual high-dynamic-range radiance to Three's GGX prefilter, not just a sky color.
function makeStudio(renderer,night,bar) {
 const w=512,h=256,rgba=new Uint16Array(w*h*4)
 const half=T.DataUtils.toHalfFloat
 const tint=night?[.22,.30,.65]:[.7,.86,1.06]
 for(let j=0;j<h;j++){
  const phi=((j+.5)/h-.5)*Math.PI,y=Math.sin(phi),rad=Math.cos(phi)
  for(let i=0;i<w;i++){
   const a=((i+.5)/w-.5)*tau,x=rad*Math.cos(a),z=rad*Math.sin(a)
   const p=(j*w+i)*4
   if(bar){
    // A lacquer bar, indigo valances and hot paper lanterns. Windows from
    // the street add cool blue highlights between the amber practicals.
    const floor=clamp((-y-.10)*3.8),canopy=clamp((y-.41)*4.)
    const window=clamp(1.-Math.abs(x-.53*z)*3.)*clamp((y+.22)*11.)*clamp((.51-y)*11.)
    const cord=(a+.164)*9/tau
    const h=Math.abs(cord-Math.round(cord))
    const l=h/.115,v=(y-.215-.066*Math.cos(4*a))/.245
    const lantern=clamp((1.14-l**4-v**4)*7)*(.91+.09*Math.cos(153*y))
    const rail=clamp(1.25-Math.abs(y+.099+.28*z*x)*18.)
    const rim=clamp(1.15-Math.abs(y-.5)*34.)*clamp(1.5-Math.abs(z+.28*x)*2.)
    const strip=y>.59&&Math.abs(x)<.66&&Math.abs(Math.sin(11.2*z))<.31?1:0
    const glow=Math.exp(-8.*l*l*.073-v*v)
    const grain=1+.12*Math.sin(31*a)*Math.sin(y*67)
    const wood=(floor*.308+canopy*.186)*grain
    rgba[p]=half(.124+wood+window*.38+lantern*6.8+glow*.79+rail*1.25+strip*5.71+rim*1.41)
    rgba[p+1]=half(.154+wood*.65+window*1.27+lantern*3.58+glow*.29+rail*.61+strip*5.73+rim*2.27)
    rgba[p+2]=half(.245+wood*.39+window*2.79+lantern*1.42+glow*.09+rail*.24+strip*6.01+rim*3.88)
    rgba[p+3]=half(1)
    continue
   }
   const floor=.27+.26*clamp(y+.85),sky=.72+.36*clamp(1-y)
   const horizontal=clamp(y*16+.4)
   const panel=Math.abs(z-.32*x)<.32 && Math.abs(y-.41)<.24
   const bars=y>.76 && Math.abs(x+.2*z)<.68 && Math.abs(Math.sin(z*13.2))<.30
   const panes=Math.abs(x+.57*z)<.49 && y>.015 && y<.52 && Math.abs(Math.cos(a*17))>.17 && Math.abs(y-.25)>.015
   const lamps=y<.03&&y>-.18 && Math.abs(Math.sin(a*12))<.87
   const s=Math.max(0,x*.450+y*.785-z*.425)
   const sun=(night?4:20)*s**750+(night?.65:2.2)*s**38
   const spec=(bars?6:0)+(panes?3.1:0)
   const bounce=panel?(night?1.8:5.6):0
   const neon=lamps?1.6:0
   const c=floor*(1-horizontal)+sky*horizontal
   rgba[p]=half(tint[0]*c+spec*(night?.36:.75)+bounce+sun+neon*.96)
   rgba[p+1]=half(tint[1]*c+spec*(night?.8:.95)+bounce*.77+sun*.86+neon*.29)
   rgba[p+2]=half(tint[2]*c+spec*1.13+bounce*.61+sun*.66+neon*(night?1.5:.18))
   rgba[p+3]=half(1)
  }
 }
 const hdr=new T.DataTexture(rgba,w,h,T.RGBAFormat,T.HalfFloatType)
 hdr.mapping=T.EquirectangularReflectionMapping
 hdr.minFilter=hdr.magFilter=T.LinearFilter
 hdr.colorSpace=T.LinearSRGBColorSpace
 hdr.needsUpdate=true
 const generator=new T.PMREMGenerator(renderer)
 const probe=generator.fromEquirectangular(hdr)
 probe.texture.name=bar?'Conveyor bar • HDR GGX':night?'Lanterns • HDR GGX':'Sunlit toy room • HDR GGX'
 generator.dispose()
 hdr.dispose()
 return probe
}

// Capture each physical set once. Keep the actual curtains, counters, lights
// and track. Omit drivers and moving orders from this static cubemap.
function venueProbe(renderer,scene,large,look){
 const hidden=[],background=scene.background
 const generator=new T.PMREMGenerator(renderer)
 try{
  scene.traverse(o=>{
   if(o.visible&&(o.userData.gang||o.userData.effects||o.userData.owned||o.isInstancedMesh&&o.instanceMatrix.usage===T.DynamicDrawUsage)){o.visible=false;hidden.push(o)}
  })
  scene.background=scene.environment
  const position=large?new T.Vector3(...look.eye):new T.Vector3(0,1.45,0)
  const probe=generator.fromScene(scene,0,large?.4:.12,large?look.far:160,{position,size:256})
  probe.texture.name=large?look.id+' • local GGX':'Counter portrait • local GGX'
  return probe
 }finally{
  scene.background=background
  for(const o of hidden)o.visible=true
  generator.dispose()
 }
}

// Tileable color-independent microgeometry. Normal RGB uses periodic central
// differences of the same height field whose valleys hold a rougher coating.
function surfaceMaps(kind) {
 const n=256,N=n*n,height=new Float32Array(N)
 const normals=new Uint8Array(N*4),rough=new Uint8Array(N*4)
 const road=kind==='rubber',wood=kind==='wood'
 let seed=75539
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,s=tau*x/n,t=tau*y/n
  let texture=(rand()-.5)*.34+.035*Math.sin(s*4+t*8)+.026*Math.sin(s*33-t*28)
  if(road)texture+=.1*Math.sin(15*s-7*t)+.14*Math.cos(t*10)*Math.cos(s*14)+(rand()>.992?.45:0)
  if(wood)texture+=.18*Math.sin(t*29+.92*Math.sin(s*2)+.35*Math.sin(s*5))+.12*Math.cos(t*7+.67*Math.cos(s))
  height[i]=texture
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,p=i*4
  const dx=height[y*n+(x+n-1)%n]-height[y*n+(x+1)%n]
  const dy=height[((y+n-1)%n)*n+x]-height[((y+1)%n)*n+x]
  const inv=1/Math.sqrt(1+dx*dx+dy*dy)
  normals[p]=128+127*dx*inv;normals[p+1]=128+127*dy*inv;normals[p+2]=128+127*inv;normals[p+3]=255
  rough[p]=rough[p+1]=rough[p+2]=clamp(220-145*height[i]+(rand()-.5)*12,35,255);rough[p+3]=255
 }
 function map(data,role){
  const m=new T.DataTexture(data,n,n,T.RGBAFormat,T.UnsignedByteType)
  m.name=kind+' / '+role
  m.wrapS=m.wrapT=T.RepeatWrapping
  m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
  m.generateMipmaps=true;m.anisotropy=4;m.needsUpdate=true
  return m
 }
 return {normal:map(normals,'normal'),rough:map(rough,'roughness')}
}

function projectedUVs(geometry,frequency){
 const a=geometry.attributes
 if(a.uv||!a.normal||!a.position)return
 const uv=new Float32Array(a.position.count*2),p=a.position,n=a.normal
 for(let i=0;i<p.count;i++){
  const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
  uv[i*2]=(x>y&&x>z?p.getZ(i):p.getX(i))*frequency
  uv[i*2+1]=(y>x&&y>z?p.getZ(i):p.getY(i))*frequency
 }
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
}

// Quantize only the diffuse response. GGX and Fresnel highlights, IBL and
// emissive lamps stay continuous. The shadow ink is anchored to object UVs.
const toon=`
  #if NUM_DIR_LIGHTS > 0
   float facing=dot(nonPerturbedNormal,directionalLights[0].direction);
   float rim=1.0-clamp(dot(nonPerturbedNormal,normalize(vViewPosition)),0.,1.);
   float lit=dot(reflectedLight.directDiffuse,vec3(.22,.69,.09))/
            max(.014,dot(diffuseColor.rgb,vec3(.22,.69,.09)));
   float transition=clamp(fwidth(facing)*.8,.024,.17);
   float band=.59 + .26*smoothstep(.015,.10,lit)
            + .12*smoothstep(.32-transition,.32+transition,facing)
            + .11*smoothstep(.71-transition,.71+transition,facing);
   vec3 cel=mix(vec3(.74,.80,1.10),vec3(1.065,1.018,.965),smoothstep(.01,.18,lit))*band;
   #ifdef USE_NORMALMAP
    vec2 paper=vNormalMapUv;
    float hatch=dot(paper,vec2(25.0,-36.));
    float footprint=fwidth(hatch);
    float pen=1.0-smoothstep(.042,.112+footprint*.36,abs(fract(hatch)-.5));
    float line=pen*(1.-smoothstep(.18,.65,footprint));
    cel*=1.0-line*.24*(1.-smoothstep(.02,.26,lit));
   #endif
   #if defined(LACQUER) || defined(COURSE_PAINT)
    cel=mix(vec3(1.),cel,.32);
   #elif !defined(CHARACTER)
    cel=mix(vec3(1.),cel,.76);
   #endif
   outgoingLight+=totalDiffuse*(cel-1.);
   #ifdef CHARACTER
    // Soft frontal bounce keeps tiny expressive faces readable in any roll.
    float portrait=(.11+.145*(1.-rim))*(1.-smoothstep(.07,.39,lit));
    outgoingLight+=portrait*diffuseColor.rgb*(1.-metalnessFactor)*vec3(1.02,.96,.91);
   #endif
   #ifdef LACQUER
    float coat=(1.-smoothstep(.31,.58,material.roughness));
    #ifdef USE_ENVMAP
     float Fcoat=.043+.957*pow(rim,5.);
     vec3 lightbox=getIBLRadiance(geometryViewDir,normal,max(.055,material.roughness*.47));
     outgoingLight=mix(outgoingLight,lightbox,.81*coat*Fcoat);
     outgoingLight+=reflectedLight.indirectSpecular*.61*coat;
    #endif
    outgoingLight+=diffuseColor.rgb*.091*(1.-metalnessFactor)*(1.-smoothstep(.05,.37,lit));
   #endif
   #ifdef GRAND_COURSE
    // Warm bounce off buildings below the overhead track and pipe.
    vec3 worldN=transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix);
    #ifdef FINISHED_PART
     // Indigo bounce outlines the pilot and wheel arches in warm pools.
     float cool=max(0.,dot(worldN,vec3(-.811,.49,-.313)));
     float thin=smoothstep(.38,.89,rim)*(.49+.73*cool);
     outgoingLight+=vec3(.088,.222,.382)*thin*(1.-.81*smoothstep(.39,.84,material.roughness));
    #endif
    #ifdef INDOORS
    #ifdef LACQUER
     // Box-projected practical lights on the varnish. Intersect the mirror
     // ray with the actual ceiling diffuser plane, then broaden its footprint
     // in proportion to surface roughness and reflected distance.
     vec3 worldRay=transformDirectionByInverseViewMatrix(reflect(-geometryViewDir,normal),viewMatrix);
     if(worldRay.y>.126&&coat>.01){
      vec3 bodyPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      float travel=max(0.,(156.7-bodyPoint.y)/worldRay.y);
      vec2 tile=vec2(104.,88.),start=vec2(-251.,-462.);
      vec2 p=bodyPoint.xz+worldRay.xz*travel;
      vec2 center=start+tile*clamp(floor(.5+(p-start)/tile),vec2(0.),vec2(4.,7.));
      vec2 span=vec2(15.72,7.1);
      float spread=.87+travel*(.008+.265*pow2(material.roughness));
      vec2 coverage=1.-smoothstep(span-spread,span+spread,abs(p-center));
      float lobe=coverage.x*coverage.y/(1.+.0041*spread*spread);
      outgoingLight+=vec3(6.79,6.95,7.17)*lobe*coat*(.041+.87*pow(rim,5.));
     }
    #endif
    #endif
    float under=1.-smoothstep(-.65,.58,worldN.y);
    outgoingLight+=diffuseColor.rgb*under*(1.-metalnessFactor)*vec3(.15,.132,.16);
   #endif
   #ifdef NEON_LIGHTS
    // Isolate the lantern, strip and rail pigments in the instanced night set.
    vec3 c=diffuseColor.rgb;
    float amber=smoothstep(.89,.98,c.r)*smoothstep(.37,.64,c.g)*(1.-smoothstep(.20,.53,c.b));
    float aqua=(1.-smoothstep(.21,.55,c.r))*smoothstep(.76,.94,min(c.g,c.b));
    float pink=smoothstep(.84,.98,c.r)*(1.-smoothstep(.21,.45,c.g))*smoothstep(.28,.46,c.b);
    outgoingLight+=c*(1.65*amber+1.48*aqua+1.22*pink);
   #endif
   outgoingLight+=vec3(.055,.079,.13)*smoothstep(.66,.89,rim)*(.29+max(facing,0.));
  #endif
`

// Correct the prefiltered lobe for position inside the captured room.
// A reflected ray exits the box, then the exit point is viewed from the probe.
const corrected=`
 uniform float localProjection;
 uniform highp samplerCube practicalMap;
 uniform vec3 roomEye,roomMin,roomMax;
 vec3 roomReflection(vec3 direction,float roughness){
   #ifdef GRAND_COURSE
    vec3 c=roomEye,a=roomMin,b=roomMax;
   #else
    const vec3 c=vec3(0.,1.45,0.),a=vec3(-20.,-.62,-11.),b=vec3(20.,8.8,11.);
   #endif
   vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 side=step(vec3(0.),direction);
   vec3 safe=(side*2.-1.)*max(vec3(.00001),abs(direction));
   vec3 distances=(mix(a,b,side)-p)/safe;
   float t=min(min(distances.x,distances.y),distances.z);
   if(t<=0.)return direction;
   vec3 hit=p+t*direction-c;
   float weight=localProjection*(1.-smoothstep(.42,.79,roughness));
   return normalize(mix(direction,normalize(hit),weight));
 }
`+T.ShaderChunk.envmap_physical_pars_fragment.replace('envMapRotation * reflectVec','envMapRotation * roomReflection(reflectVec,roughness)').replace('return envMapColor.rgb * envMapIntensity;',`
    vec3 strip=textureLod(practicalMap,reflectVec,roughnessToMip(roughness)*.88).rgb;
    return mix(envMapColor.rgb,strip,localProjection*.29)*envMapIntensity;`)

function materialHook(m,style,hasSurface,floatTargets,night,large,projection,race,pendant,indoors){
 const orig=m.onBeforeCompile,cache=m.customProgramCacheKey
 const tag=cache.call(m)
 const road=style==='road',scenery=style==='scenery',paint=style==='paint',pet=hasSurface&&!paint
 m.onBeforeCompile=function(shader,renderer){
  orig.call(this,shader,renderer)
  const defines=(hasSurface?'#define FINISHED_PART\n':'')+(large?'#define GRAND_COURSE\n':'')+(large&&indoors?'#define INDOORS\n':'')+
   (road?'#define COURSE_PAINT\n':'')+(paint?'#define LACQUER\n':'')+(pet?'#define CHARACTER\n':'')+
   (night&&(scenery||road)?'#define NEON_LIGHTS\n':'')
  shader.fragmentShader=defines+shader.fragmentShader
  // A collapsed vertex in a hand-authored triangle fan may have no
  // usable normal. Keep the adjacent triangle finite all the way to bloom.
  shader.vertexShader=shader.vertexShader.replace('#include <normal_vertex>',T.ShaderChunk.normal_vertex.replace(
   'normalize( transformedNormal )','transformedNormal * inversesqrt(max(1.e-10,dot(transformedNormal,transformedNormal)))'))
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(
   'vec3 normal = normalize( vNormal );',`
    vec3 axis=cross(dFdx(vViewPosition),dFdy(vViewPosition))*faceDirection;
    vec3 nSafe=dot(vNormal,vNormal)>1.e-9?vNormal:axis;
    vec3 normal=dot(nSafe,nSafe)>1.e-15?normalize(nSafe):vec3(0.,1.,0.);
   `))
  if(projection){
   shader.uniforms.localProjection=projection;shader.uniforms.practicalMap=projection.practical
   Object.assign(shader.uniforms,projection.room)
   shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',corrected)
  }
  if(hasSurface){
   shader.vertexShader='attribute vec2 surface; varying vec2 vSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSurface=surface;')
   shader.fragmentShader='varying vec2 vSurface;\n'+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',T.ShaderChunk.roughnessmap_fragment.replace('= roughness;', '= vSurface.x;'))
    .replace('#include <metalnessmap_fragment>',T.ShaderChunk.metalnessmap_fragment.replace('= metalness;', '= vSurface.y;'))
  }
  if(scenery){
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     if(vViewPosition.z<6.3&&abs(vViewPosition.x)<2.65&&abs(vViewPosition.y)<2.0)discard;
     #include <map_fragment>`)
  }
  if(race&&(road||m.userData.tube))race.bind(shader)
  pendant?.(shader)
  if(road){
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     // Polished conveyor rubber, with scuffed broad bands down each lane.
     #ifdef USE_ROUGHNESSMAP
       float lane=sin(12.56637*vRoughnessMapUv.x);
       roughnessFactor*=.91-.095*lane*lane;
     #endif`)
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     #ifdef USE_ROUGHNESSMAP
      float grit=texture2D(roughnessMap,vRoughnessMapUv).g;
      diffuseColor.rgb*=.84+.17*grit;
     #endif`)
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',toon+`
    #include <opaque_fragment>
    #ifdef OPAQUE
     ${floatTargets?'gl_FragColor.a=clamp(material.roughness,.055,1.);':''}
    #endif`)
 }
 m.customProgramCacheKey=()=>[tag,'print',style,hasSurface,night,large,indoors,!!projection,!!pendant,!!m.userData.tube].join('|')
 m.needsUpdate=true
 return ()=>{m.onBeforeCompile=orig;m.customProgramCacheKey=cache}
}

export function createSurfaces(renderer,floatTargets){
 const maps=new Map(),probes=new Map(),paper=pendantLighting()
 const restored=[],originals=[],converted=new Map(),patched=new Set()
 const cast=[],levels=[],lights=[]
 let race=null,originalEnv=null,environmentIntensity=1,shadowSize=0,atmosphere=null,sun=null
 function setQuality(quality){
  if(!sun)return
  const shadow=sun.shadow
  shadowSize=Math.min(renderer.capabilities.maxTextureSize,quality==='low'?1024:race&&quality==='high'?4096:2048)
  if(shadow.mapSize.x===shadowSize&&shadow.mapSize.y===shadowSize)return
  if(shadow.map){shadow.map.dispose();shadow.map=null}
  shadow.mapSize.set(shadowSize,shadowSize)
  renderer.shadowMap.needsUpdate=true
 }
 function prepare(scene,night,mode,quality,linkMotion){
  const large=mode==='showcase'||mode==='orbit'||mode==='skyway'
  const studio=mode==='preview'||mode==='garage'
  const look=large?scene.userData.look:null,indoors=!look||look.indoors!==false
  race=large?trackLighting(scene):null
  const pendant=large?paper.collect(scene,restored):null
  const projection=floatTargets&&(studio||large)?{value:0,room:look?{roomEye:{value:new T.Vector3(...look.eye)},roomMin:{value:new T.Vector3(...look.min)},roomMax:{value:new T.Vector3(...look.max)}}:{}}:null
  originalEnv=scene.environment
  environmentIntensity=scene.environmentIntensity
  if(floatTargets){
   const room=studio||large?'bar':night?'night':'day'
   if(!probes.has(room))probes.set(room,makeStudio(renderer,night,studio||large))
   scene.environment=probes.get(room).texture
   if(projection)projection.practical={value:scene.environment}
   scene.environmentIntensity=studio?.69:large?.685:night?.48:.435
  }
  if(scene.fog){
   atmosphere=scene.fog.clone()
   if(scene.fog.isFogExp2){
    scene.fog.density=large?look.fog[1]:studio?.023:night?.0098:.0078
    if(large)scene.fog.color.setHex(look.fog[0])
   }
  }else{
   atmosphere=null
   scene.fog=new T.FogExp2(scene.background?.isColor?scene.background:0xd0f9ff,large?.00175:.0075)
  }
  const key=sun=scene.children.find(l=>l.isDirectionalLight&&l.castShadow)
  if(key){
   if(large){
    key.color.setHex(look.sun[0])
    const center=new T.Vector3(...look.center),reach=look.reach
    key.position.set(...look.sunFrom).normalize().multiplyScalar(645).add(center)
    key.target.position.copy(center);key.target.updateMatrixWorld()
    Object.assign(key.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:5,far:1300})
    key.shadow.camera.updateProjectionMatrix()
   }
   if(studio){
    key.color.setHex(0xffebcf)
    key.position.set(-4.6,7.4,5.7)
    key.target.position.set(0,1.12,0)
    key.target.updateMatrixWorld()
    Object.assign(key.shadow.camera,{left:-11.2,right:11.2,top:11.2,bottom:-11.2,near:.1,far:31})
    key.shadow.camera.updateProjectionMatrix()
    const rim=new T.DirectionalLight(0x86c2ff,1.16)
    rim.position.set(5.8,4.1,-4.3)
    scene.add(rim)
    lights.push(rim)
    for(const x of [-5,3.9]){
     const lantern=new T.PointLight(0xff8037,12,7.1,2)
     lantern.position.set(x,3.8,-5.65)
     scene.add(lantern);lights.push(lantern)
    }
   }
   setQuality(quality)
   key.shadow.intensity=studio?.99:night?.84:.87
   key.shadow.radius=large?1.12:studio?2.12:1.55
   key.shadow.bias=large?-.000047:-.00017
   key.shadow.normalBias=large?.13:studio?.012:.044
   levels.push([key,key.intensity])
   key.intensity=studio?2.58:large?look.sun[1]:night?2.64:3.06
  }
  for(const light of scene.children){
   if(light.isHemisphereLight){
    levels.push([light,light.intensity])
    if(studio||large){
     light.color.setHex(studio?0xfff3e5:look.sky[0])
     light.groundColor.setHex(studio?0xd69473:look.sky[1])
    }
    light.intensity=floatTargets?(studio?.76:large?look.sky[2]:night?.57:.78):(night?1.52:2.05)
   }
  }
  scene.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes?.normal||Array.isArray(o.material))return
   const base=o.material
   if(o.userData.effects&&base.isMeshBasicMaterial&&!base.transparent&&floatTargets){
    if(!patched.has(base)){restored.push(sparkResponse(base));patched.add(base)}
    return
   }
   if(base.userData.keepShader||base.transparent&&!base.userData.tube||!(base.isMeshPhongMaterial||base.isMeshLambertMaterial||base.isMeshStandardMaterial))return
   let m=base
   const style=base.userData.road||base.shininess===9?'road':base.userData.paint||base.shininess>65?'paint':base.customProgramCacheKey()==='scenery'?'scenery':base.userData.wood||base.map&&base.shininess===14?'wood':'toy'
   const road=style==='road',paint=style==='paint',wood=style==='wood'
   projectedUVs(o.geometry,road?.18:.56)
   if(!base.isMeshStandardMaterial){
    if(!converted.has(base)){
     const next=new T.MeshStandardMaterial({
      color:base.color,vertexColors:base.vertexColors,map:base.map||null,
      emissive:base.emissive||0,emissiveIntensity:base.emissiveIntensity??1,
      roughness:paint?.30:road?.81:wood?.665:.56,metalness:paint?.23:.018,
      side:base.side,depthTest:base.depthTest,depthWrite:base.depthWrite,
      alphaTest:base.alphaTest,flatShading:base.flatShading??false
     })
     next.name='Ink '+style
     converted.set(base,next)
    }
    m=converted.get(base)
    originals.push([o,base,m])
    o.material=m
   }
   if(!patched.has(m)){
    const kind=road?'rubber':wood?'wood':'molded'
    if(!maps.has(kind))maps.set(kind,surfaceMaps(kind))
    const textures=maps.get(kind)
    const oldNormal=m.normalMap,oldRough=m.roughnessMap,scale=m.normalScale.clone()
    if(!m.normalMap){
     m.normalMap=textures.normal
     m.normalScale.setScalar(road?.53:paint?.108:wood?.33:.19)
    }
    m.roughnessMap??=textures.rough
    const undo=materialHook(m,style,!!o.geometry.attributes.surface,floatTargets,night,large,projection,race,pendant,indoors)
    if(base.isMeshStandardMaterial)restored.push(()=>{
     undo()
     m.normalMap=oldNormal;m.roughnessMap=oldRough;m.normalScale.copy(scale)
     m.needsUpdate=true
    })
    patched.add(m)
   }
   cast.push([o,o.castShadow,o.receiveShadow])
   o.receiveShadow=true
   if(base.userData.noShadow||o.userData.noShadow)o.castShadow=false
   else if(!road&&!wood&&!base.isMeshStandardMaterial)o.castShadow=true
  })
  linkMotion?.(scene)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.needsUpdate=true
  if(projection){
   const name=studio?'portrait':look.id+(look.version||'')
   if(!probes.has(name)){
    const stage=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,count:2})
    renderer.setRenderTarget(stage)
    renderer.compile(scene,new T.PerspectiveCamera())
    renderer.setRenderTarget(null)
    stage.dispose()
    probes.set(name,venueProbe(renderer,scene,large,look))
   }
   scene.environment=probes.get(name).texture
   scene.environmentIntensity=studio?.73:look.shine
   projection.value=1
   renderer.shadowMap.needsUpdate=true
  }
  race?.shadows(key,restored)
 }
 function release(scene){
  for(const [o,base,m] of originals)if(o.material===m)o.material=base
  for(const [o,c,r] of cast){o.castShadow=c;o.receiveShadow=r}
  for(const [light,value] of levels)light.intensity=value
  for(const l of lights)l.removeFromParent()
  lights.length=0
  for(const restore of restored)restore()
  for(const material of converted.values())material.dispose()
  scene.environment=originalEnv;scene.environmentIntensity=environmentIntensity
  scene.fog=atmosphere
  cast.length=levels.length=restored.length=originals.length=0
  converted.clear();patched.clear();race=null;sun=null;shadowSize=0
 }
 return {prepare,release,setQuality,update:camera=>race?.update(camera),stats:()=>({mapped:patched.size,meshes:cast.length,shadowSize,probes:probes.size,...(race?paper.stats():{})})}
}
