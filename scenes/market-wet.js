// Rain on everything: reflections in the asphalt, a moon which has broken
// through the clouds, and paper lanterns which rise above the roofs.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {random,clearance,near} from './kit.js'

// Lights beside the road as the wet ground sees them: 96 metres of soft signs,
// stalls and windows, 26 metres high.
function streetLights(){
 const map=canvasTexture(1024,256,(c,w,h)=>{
  const r=random(61);c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter'
  const lamp=(x,y,q,z,col,a)=>{for(const o of [0,-w,w]){
   c.save();c.translate(x+o,h-y/26*h);c.scale(q,z);const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,col);g.addColorStop(.45,col+'88');g.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }}
  for(let i=0;i<7;i++)lamp(70+i*147,4,62,44,['#ff8a2e','#ffb048','#ff5a4a'][i%3],.62)
  for(let i=0;i<9;i++)lamp(40+i*114+r()*24,13+r()*4,24+r()*12,78,['#ff3f9a','#28d8ff','#ffb02e','#9a5bff','#38f0a0'][i%5],.9)
  for(let i=0;i<22;i++)lamp(r()*w,6+r()*15,8,13,['#ffc76a','#ff9ac8'][i%2],.5)
 })
 map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;return map
}
// Every road piece gets a second skin of the same shape. Its shader follows the
// mirrored view to two walls of light beside the road, so reflections slide
// past the car as real ones do.
export function wetRoad(stage){
 const m=new T.MeshBasicMaterial({map:streetLights(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  const vars='varying vec3 vSpot,vSide,vUp,vAlong;varying vec3 vWet;\n'
  shader.vertexShader=vars+'attribute vec3 side,wet;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vSpot=position;vSide=side;vUp=normal;vAlong=cross(side,normal);vWet=wet;`)
  shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 see=vSpot-cameraPosition;float far=length(see);see/=far;
   float s=vWet.x,x=vWet.y;
   // Rough stones break a reflection up, mostly along the view.
   float rough=sin(s*5.1+x*1.7)*sin(s*2.3-x*3.1)+.6*sin(s*11.+x*6.3),shake=.6*sin(s*7.3+x*13.)*sin(s*17.-x*9.);
   vec3 v=vec3(dot(see,vSide)+.006*shake,abs(dot(see,vUp))+.022*rough*(1.-min(.8,far/90.)),dot(see,vAlong));
   v.y=max(v.y,.012);
   float wall=max(1.,v.x>0.?vWet.z-x:vWet.z+x)/max(abs(v.x),.001),t=min(wall,120.),end=smoothstep(70.,120.,wall);
   float lod=1.+far*.02;
   vec3 a=textureLod(map,vec2((s+v.z*t)/96.+(v.x>0.?.37:0.),v.y*t/26.),lod).rgb;
   vec3 b=textureLod(map,vec2((x+v.x*120.)/96.+floor(s/120.)*.23,v.y*120./26.),lod).rgb;
   float shine=.05+.95*pow(1.-min(1.,v.y),5.);
   diffuseColor.rgb=2.9*mix(a*step(v.y*t,26.),b*.5*step(v.y*120.,26.),end)*shine*exp(-far*.004);`)
 }
 const skins=[]
 for(const road of stage.root.children){
  if(road.name!=='Main conveyor'&&road.name!=='Short cut')continue
  const from=road.geometry,p=from.attributes.position,n=p.count,side=new Float32Array(n*3),wet=new Float32Array(n*3),g=new T.BufferGeometry()
  const a=new T.Vector3(),b=new T.Vector3(),old=new T.Vector3();let s=0
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+2);const half=a.distanceTo(b)/2;b.sub(a).normalize()
   a.fromBufferAttribute(p,i+1);if(i)s+=a.distanceTo(old);old.copy(a)
   for(let k=0;k<3;k++){side.set([b.x,b.y,b.z],(i+k)*3);wet.set([s,(k-1)*half,road.name==='Short cut'?10:20],(i+k)*3)}
  }
  g.setAttribute('position',p.clone());g.setAttribute('normal',from.attributes.normal.clone());g.setAttribute('uv',from.attributes.uv.clone())
  g.setAttribute('side',new T.BufferAttribute(side,3));g.setAttribute('wet',new T.BufferAttribute(wet,3));g.setIndex(from.index.clone());g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name='Wet road';o.renderOrder=1;o.matrixAutoUpdate=false;skins.push(o)
 }
 for(const o of skins)stage.root.add(o),near(stage,o,170)
}
// The hare in the moon is pounding rice cakes, as everyone here knows.
export function moon(stage,dir,size=84){
 const map=canvasTexture(512,512,(c,w)=>{
  let g=c.createRadialGradient(256,256,120,256,256,256);g.addColorStop(0,'#ffc8e890');g.addColorStop(.4,'#e88ae040');g.addColorStop(1,'#a04bd000');c.fillStyle=g;c.fillRect(0,0,w,w)
  g=c.createRadialGradient(220,210,20,256,256,150);g.addColorStop(0,'#fffbe6');g.addColorStop(.7,'#ffe9c0');g.addColorStop(1,'#ffc4b0');c.fillStyle=g;c.beginPath();c.arc(256,256,144,0,7);c.fill()
  c.fillStyle='#e8a9a8a0';const e=(x,y,a,b,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
  c.beginPath();c.ellipse(238,290,46,40,0,0,7);c.ellipse(262,236,27,24,0,0,7);c.ellipse(250,190,9,34,-.25,0,7);c.ellipse(276,188,9,34,.2,0,7);c.ellipse(288,278,30,9,-.5,0,7);c.fill()
  e(336,318,30,20);c.fillRect(326,262,18,58);e(180,180,16,12);e(160,258,12,18);e(210,360,26,10)
 })
 const o=new T.Mesh(new T.PlaneGeometry(size*3.5,size*3.5),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}))
 const d=new T.Vector3(...dir).normalize();o.position.copy(d).multiplyScalar(860);o.position.z-=120;o.lookAt(0,0,-120)
 o.material.color.multiplyScalar(1.35);o.name='Moon';o.renderOrder=-18;o.matrixAutoUpdate=false;o.updateMatrix();stage.root.add(o)
}
// Wishes on paper. They rise on the graphics card and fade out high above.
export function wishes(stage,count=120){
 const r=random(404),g=new T.CylinderGeometry(1,.72,2.3,7,3),p=g.attributes.position,tone=new Float32Array(p.count*3),c=new T.Color()
 for(let i=0;i<p.count;i++){const k=(1.15-p.getY(i))/2.3;c.set(0xc23a2a).lerp(new T.Color(0xffe08a),k*k*.9+.1);tone.set([c.r*1.5,c.g*1.5,c.b*1.5],i*3)}
 g.setAttribute('color',new T.BufferAttribute(tone,3))
 const time={value:0},m=new T.MeshBasicMaterial({vertexColors:true}),seeds=[],x=new T.Matrix4()
 m.onBeforeCompile=shader=>{
  shader.uniforms.time=time
  shader.vertexShader='uniform float time;attribute vec2 seed;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   float rise=fract(time*seed.y+seed.x),size=1.5*smoothstep(0.,.06,rise)*(1.-smoothstep(.8,1.,rise));
   vec4 mvPosition=vec4(transformed*size,1.);
   mvPosition=modelViewMatrix*(instanceMatrix*mvPosition+vec4(sin(time*.5+seed.x*40.)*2.,rise*190.,cos(time*.4+seed.x*31.)*2.,0.));
   gl_Position=projectionMatrix*mvPosition;`)
 }
 for(let i=0;i<900&&seeds.length<count;i++){
  const a=r()*Math.PI*2,q=Math.sqrt(r()),X=30+Math.cos(a)*q*260,Z=-190+Math.sin(a)*q*330
  if(clearance(X,0,Z,200)<7)continue
  seeds.push([X,12,Z,r(),.008+r()*.007])
 }
 const o=new T.InstancedMesh(g,m,seeds.length),seed=new Float32Array(seeds.length*2)
 seeds.forEach(([X,Y,Z,a,b],i)=>{o.setMatrixAt(i,x.makeTranslation(X,Y,Z));seed.set([a,b],i*2)})
 g.setAttribute('seed',new T.InstancedBufferAttribute(seed,2))
 o.name='Wish lanterns';o.userData.effects=true;o.frustumCulled=false;o.matrixAutoUpdate=false;stage.root.add(o)
 stage.updates.push(t=>{time.value=t})
}
