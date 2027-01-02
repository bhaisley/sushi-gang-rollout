// Steam, smoke and geysers, all moved by the graphics card.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture} from '../sky-paint.js'
import {jumps,widthAt} from '../sky-track.js'
import {frame} from './kit.js'
import {clock,random} from './onsen-land.js'
// Soft cards which rise, grow and fade. puffs: x, y, z, size, climb, colour.
export function steam(stage,puffs){
 const map=canvasTexture(128,128,(c,w)=>{
  for(const [x,y,q,a] of [[64,72,52,.8],[42,56,34,.55],[86,52,34,.55],[64,38,28,.4]]){const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}
 })
 const r=random(12),list=puffs.flatMap(p=>p[4]>40?Array.from({length:7},(_,i)=>[...p,i/7]):[[...p,r()],[...p,r()]])
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.42}),o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,list.length),k=new T.Matrix4(),c=new T.Color()
 m.onBeforeCompile=s=>{
  s.uniforms.lavaTime=clock
  s.vertexShader='uniform float lavaTime;varying float vSteam;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float size=instanceMatrix[0][0],phase=instanceMatrix[1][1],climb=instanceMatrix[2][2],life=fract(phase+lavaTime*(climb>40.?.035:.1));
   vSteam=smoothstep(0.,.18,life)*(1.-smoothstep(.4,1.,life));
   vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz+vec3(life*climb*.45,life*climb,sin(phase*9.+life*4.)*2.),1.);
   mvPosition.xy+=transformed.xy*size*(.6+life*(climb>40.?2.2:1.1));
   vSteam*=smoothstep(4.,16.,-mvPosition.z);
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='varying float vSteam;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vSteam;\n#include <opaque_fragment>')
 }
 list.forEach(([x,y,z,s,climb,tint,phase],i)=>{k.makeScale(s,phase,climb);k.setPosition(x,y,z);o.setMatrixAt(i,k);o.setColorAt(i,c.set(tint))})
 o.name='Steam';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=940;stage.root.add(o)
}
// A geyser: one tall card that always faces the camera. Water streaks race up
// it and its height beats. jets: x, y, z, width, height, phase, strength.
export function geysers(stage,extra){
 const jets=[...extra],rocks=new Batch(stage.root,stage.toy),pools=new Batch(stage.root,stage.glow)
 const vent=(x,y,z,r)=>{rocks.origin(x,y,z);pools.origin(x,y,z);for(let i=0;i<9;i++){const a=i/9*6.283;rocks.dot([0x6d647a,0x8b7f92,0xd8c9b4][i%3],Math.cos(a)*r,.1,Math.sin(a)*r,r*.48,r*.42+.2*(i%2),r*.48)}pools.cyl(0x8df2e4,0,.25,0,r*.85,.2)}
 for(const [x,y,z,w] of extra)vent(x,y,z,w*.55)
 jumps.forEach(([s,,wide],i)=>{
  // Twin columns beside the pad, and a low spray right behind it.
  for(const d of [-1,1]){const f=frame(s+2,false,d*(widthAt(s)+4.4),-.7);jets.push([f.x,f.y,f.z,3.6,i?17:25,i*.31+d*.12,1]);vent(f.x,f.y-.3,f.z,1.9)}
 })
 rocks.finish('Geyser vents');pools.finish('Geyser water',false)
 const map=canvasTexture(64,256,(c,w,h)=>{
  const r=random(4);c.clearRect(0,0,w,h)
  for(let i=0;i<150;i++){const x=w/2+(r()+r()-1)*w*.46,y=r()*h,l=16+r()*60,a=.16+.5*(1-Math.abs(x/w*2-1));c.fillStyle=`rgba(${r()>.5?'255,255,255':'190,245,240'},${a})`;for(const o of [0,-h])c.fillRect(x,y+o,1.5+r()*3.5,l)}
 })
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.85}),g=new T.PlaneGeometry(1,1,1,8);g.translate(0,.5,0)
 const o=new T.InstancedMesh(g,m,jets.length),k=new T.Matrix4()
 m.onBeforeCompile=s=>{
  s.uniforms.lavaTime=clock
  s.vertexShader='uniform float lavaTime;varying vec3 vJet;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float wide=instanceMatrix[0][0],tall=instanceMatrix[1][1],phase=instanceMatrix[2][2],beat=.78+.22*sin(lavaTime*3.1+phase*20.)*sin(lavaTime*1.7+phase*9.);
   vec3 foot=instanceMatrix[3].xyz;vec2 away=normalize(cameraPosition.xz-foot.xz);
   float v=transformed.y;vec3 at=foot+vec3(away.y,0.,-away.x)*transformed.x*wide*(.55+1.1*v*v)+vec3(0.,v*tall*beat,0.);
   vec4 mvPosition=modelViewMatrix*vec4(at,1.);vJet=vec3(transformed.x*2.,v,phase);
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='uniform float lavaTime;varying vec3 vJet;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=vec2(vJet.x*.5+.5,vJet.y*1.3+vJet.z-lavaTime*1.9);vec4 jet=texture2D(map,q);
   float core=1.-vJet.x*vJet.x;diffuseColor.rgb=mix(vec3(.42,.86,.86),vec3(1.),.35+.65*jet.a);
   diffuseColor.a*=core*(.22+jet.a)*(1.-smoothstep(.55,1.,vJet.y+(jet.r-.5)*.2))*smoothstep(0.,.03,vJet.y);`)
 }
 jets.forEach(([x,y,z,w,h,p],i)=>{k.makeScale(w,h,p);k.setPosition(x,y,z);o.setMatrixAt(i,k)})
 o.name='Geysers';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=938;stage.root.add(o)
 return jets
}
// Soft light around lamps and windows, all in one draw. points: x, y, z, size, colour
export function glows(stage,points){
 const map=canvasTexture(128,128,(c,w)=>{
  const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
  for(const [at,a] of [[0,1],[.18,.56],[.5,.14],[1,0]])g.addColorStop(at,`rgba(255,255,255,${a})`)
  c.fillStyle=g;c.fillRect(0,0,w,w)
 })
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.34,blending:T.AdditiveBlending,fog:false}),o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,points.length),k=new T.Matrix4(),c=new T.Color()
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
   mvPosition.xy+=transformed.xy*instanceMatrix[0][0]*(1.-smoothstep(380.,520.,-mvPosition.z));
   gl_Position=projectionMatrix*mvPosition;`)}
 points.forEach(([x,y,z,s,tint],i)=>{k.makeScale(s,s,s);k.setPosition(x,y,z);o.setMatrixAt(i,k);o.setColorAt(i,c.set(tint))})
 o.name='Halos';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=930;stage.root.add(o)
}
