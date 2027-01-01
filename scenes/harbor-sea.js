// Water from above and below, and the sea bed around the glass tube.
import {sin,cos,PI,TAU,SEA,clock,white,coral,jade,oak,timber,tar,ball,drum,beam,turn,shift,loft,plate,curve,hull,fish,rock,rockShape,stem,lantern,Batch,canvasTexture,ink,red,brass,lemon,mix,smooth,clamp,T} from './harbor-parts.js'
import {octopus} from './harbor-port.js'
import {water,scatter,frame,path,clearance,random,halos} from './kit.js'
import {markers as M,CIRCLE,RADIUS} from '../sky-track.js'
export const deep={fog:0x128aa6,density:.0070,low:0x0a4a78}
const under=new T.Color(deep.fog)

// Lit by rippling sunlight and always seen through teal water, so the sea
// bed looks right even from a camera which is still above the surface.
const murk=`
 float seaFar=length(vSeaEye);
 float seaFog=1.-exp(-seaFar*seaFar*${(deep.density**2).toFixed(8)});
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(SEALOW),vec3(SEAFOG),smoothstep(-44.,-4.,vSea.y)),seaFog);`
export function seaMaterial({sway=0,wiggle=0,lit=true,...options}={}){
 const m=lit?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82,metalness:.02,...options}):new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...options})
 const rgb=c=>new T.Color(c).toArray().map(v=>v.toFixed(4)).join(',')
 m.onBeforeCompile=shader=>{
  shader.uniforms.seaTime=clock
  shader.vertexShader='uniform float seaTime;varying vec3 vSea;varying vec3 vSeaEye;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
    vec3 root=instanceMatrix[3].xyz;
   #else
    vec3 root=modelMatrix[3].xyz;
   #endif
   ${sway?`float bend=max(0.,position.y);transformed.x+=sin(seaTime*1.1+root.x*.17+position.y*.9)*bend*${sway.toFixed(3)};transformed.z+=cos(seaTime*.8+root.z*.21+position.y*.7)*bend*${(sway*.7).toFixed(3)};`:''}
   ${wiggle?`transformed.x+=sin(seaTime*7.+root.y*3.+position.z*2.2)*.16*smoothstep(.6,-1.3,position.z);`:''}`).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 seaWorld=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    seaWorld=instanceMatrix*seaWorld;
   #endif
   vSea=(modelMatrix*seaWorld).xyz;vSeaEye=mvPosition.xyz;`)
  shader.fragmentShader='uniform float seaTime;varying vec3 vSea;varying vec3 vSeaEye;\n'+shader.fragmentShader
   .replace('#include <fog_fragment>',murk.replace('SEALOW',rgb(deep.low)).replace('SEAFOG',rgb(deep.fog)))
   .replace(lit?'#include <emissivemap_fragment>':'@',`#include <emissivemap_fragment>
   vec2 cp=vSea.xz*.17;float web=0.;
   for(int i=0;i<3;i++){cp+=vec2(sin(cp.y*1.7+seaTime*.55+float(i)*2.),cos(cp.x*1.5-seaTime*.47+float(i)))*.62;web+=abs(sin(cp.x+cp.y*.6)*cos(cp.y-cp.x*.3));}
   web=pow(clamp(1.-abs(web-1.25)*1.25,0.,1.),5.);
   totalEmissiveRadiance+=diffuseColor.rgb*(.12+web*.95*smoothstep(-60.,-6.,vSea.y))*vec3(.75,1.05,.95);`)
 }
 m.customProgramCacheKey=()=>['sea',sway,wiggle,lit].join()
 return m
}

// How deep the sand lies. It dips into a valley along the tube.
const spine=[]
export function bed(x,z){
 if(!spine.length)for(let s=Math.ceil(M.pipe)+14;s<M.out-6;s+=6){const a=frame(s),b=frame(s,false,CIRCLE/2);spine.push([(a.x+b.x)/2,a.y,(a.z+b.z)/2,(a.y+b.y)/2,s])}
 let d=1e9,y=0
 for(const p of spine){const k=(p[0]-x)**2+(p[2]-z)**2;if(k<d){d=k;y=p[1]}}
 d=Math.sqrt(d)
 const wavy=-25+4.5*sin(x*.031+1)*cos(z*.027)+2.2*sin(x*.07+z*.05)
 const valley=Math.min(y-5,-17)-.9*sin(x*.13)*cos(z*.11)
 return Math.min(mix(valley,Math.max(wavy,valley-2),smooth((d-21)/46)),-9)+.35*sin(x*.5+z*.3)
}
// The outline where the surface meets the glass, so the tube stays dry.
function mouths(R){
 const groups=[[],[]]
 for(let s=M.pipe+8;s<M.out;s+=2){
  const a=frame(s),h=SEA-(a.y+RADIUS*a.uy),c=h*Math.hypot(a.fx,a.fz)
  if(Math.abs(c)>=R)continue
  const w=Math.sqrt(R*R-c*c),k=Math.hypot(a.lx,a.lz),x=a.x+RADIUS*a.ux,z=a.z+RADIUS*a.uz
  groups[s<(M.pipe+M.out)/2?0:1].push([x,z,a.lx/k*w,a.lz/k*w])
 }
 return groups.map(g=>[...g.map(p=>[p[0]+p[2],p[1]+p[3]]),...g.reverse().map(p=>[p[0]-p[2],p[1]-p[3]])])
}
function surface(stage,size,holes){
 const s=new T.Shape([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new T.Vector2(x*size/2,y*size/2)))
 for(const h of holes)s.holes.push(new T.Path(h.map(([x,z])=>new T.Vector2(x,-z))))
 const g=new T.ShapeGeometry(s),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/size+.5,p.getY(i)/size+.5)
 return g
}

// Painted water: three turning layers of waves, slow patches of light and
// deep teal, and a net of bright crests close to the camera.
function ripple(m){
 m.onBeforeCompile=shader=>{
  shader.uniforms.seaTime=clock
  shader.vertexShader='varying vec3 vSea;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSea=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='uniform float seaTime;varying vec3 vSea;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 wp=vSea.xz;float wide=length(vSea-cameraPosition);
   vec2 wq=mat2(.80,.60,-.60,.80)*wp,wr=mat2(.28,-.96,.96,.28)*wp;
   vec2 wave=(texture2D(normalMap,wp/83.+seaTime*vec2(.006,.011)).xy*2.-1.)*.9;
   wave+=(texture2D(normalMap,wq/37.-seaTime*vec2(.013,.008)).xy*2.-1.)*.7;
   wave+=(texture2D(normalMap,wr/151.+seaTime*vec2(.004,-.003)).xy*2.-1.)*.8;
   float patchy=.5+.5*sin(wp.x*.021+1.7*sin(wp.y*.017+seaTime*.05))*cos(wp.y*.026-1.3*sin(wp.x*.013));
   patchy=clamp(patchy+wave.x*.35,0.,1.);
   diffuseColor.rgb=mix(vec3(.004,.125,.20),vec3(.012,.36,.37),smoothstep(.15,.85,patchy));
   vec2 cp=wp*.12+wave*.5;float web=0.;
   for(int i=0;i<3;i++){cp+=vec2(sin(cp.y*1.7+seaTime*.5+float(i)*2.),cos(cp.x*1.5-seaTime*.43+float(i)))*.6;web+=abs(sin(cp.x+cp.y*.6)*cos(cp.y-cp.x*.3));}
   float crest=smoothstep(.72,.9,1.-abs(web-1.2)*1.6)*(1.-smoothstep(50.,210.,wide));
   diffuseColor.rgb+=crest*vec3(.05,.17,.16);`)
   .replace('#include <normal_fragment_maps>',`
   float flat0=mix(.5,.1,smoothstep(10.,380.,wide));
   normal=normalize((viewMatrix*vec4(wave.x*flat0,1.,wave.y*flat0,0.)).xyz);`)
 }
 m.customProgramCacheKey=()=>'harbour water'
}

export function sea(stage){
 const holes=mouths(RADIUS+.35),size=3600
 const top=water(stage,{y:SEA,color:0x12798c,size,center:[0,0],tile:46,strength:.42,roughness:.23,metalness:.3,drift:[.5,.8].map(v=>v*.03)})
 top.geometry.dispose();top.geometry=surface(stage,size,holes)
 ripple(top.material)
 // The same sheet from below: bright ripples and a soft pool of sun.
 const ceiling=new T.Mesh(surface(stage,1500,holes),new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}))
 ceiling.material.onBeforeCompile=shader=>{
  shader.uniforms.seaTime=clock
  shader.vertexShader='varying vec3 vSea;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSea=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='uniform float seaTime;varying vec3 vSea;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=vSea-cameraPosition;float far=length(ray);ray/=far;
   vec2 cp=vSea.xz*.085;float web=0.;
   for(int i=0;i<4;i++){cp+=vec2(sin(cp.y*1.8+seaTime*.5+float(i)*1.7),cos(cp.x*1.6-seaTime*.42+float(i)*2.3))*.55;web+=abs(sin(cp.x+cp.y*.5)*cos(cp.y-cp.x*.35));}
   float glint=pow(clamp(1.-abs(web-1.6)*.9,0.,1.),4.);
   float window=smoothstep(.12,.8,ray.y);
   vec3 sun=normalize(vec3(.75,.62,-.4));
   vec3 col=mix(vec3(.018,.30,.40),vec3(.18,.72,.74),window)+glint*mix(vec3(.05,.3,.3),vec3(.75,.85,.62),window);
   col+=vec3(1.5,1.05,.55)*pow(max(0.,dot(ray,sun)),18.)*(.45+glint);
   float murk=1.-exp(-far*far*${(deep.density**2*.62).toFixed(8)});
   outgoingLight=mix(col,vec3(${under.toArray().map(v=>v.toFixed(4)).join()}),murk);
   #include <opaque_fragment>`)
 }
 ceiling.material.customProgramCacheKey=()=>'sea ceiling'
 ceiling.rotation.x=-PI/2;ceiling.position.y=SEA;ceiling.name='Water';ceiling.visible=false;ceiling.matrixAutoUpdate=false;ceiling.updateMatrix();stage.root.add(ceiling)
 // Below the horizon everything fades to teal. Higher up this dome is clear,
 // so the two dry mouths of the tube show the real morning sky.
 const g=new T.SphereGeometry(820,32,48),col=[],c=new T.Color(),p=g.attributes.position
 for(let i=0;i<p.count;i++){const e=p.getY(i)/820;c.set(deep.fog).lerp(new T.Color(deep.low),smooth(-e*2.2));col.push(c.r,c.g,c.b,1-smooth((e-.05)/.12))}
 g.setAttribute('color',new T.Float32BufferAttribute(col,4))
 const dome=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.BackSide,fog:false,depthWrite:false}))
 dome.name='Sky';dome.renderOrder=-17;dome.visible=false;dome.frustumCulled=false;dome.position.set(60,0,-240);stage.root.add(dome)

 // Everything on the sea bed is hidden while the surface covers it.
 const deepSea=new T.Group();deepSea.name='Sea bed';stage.root.add(deepSea)
 const inside={root:deepSea,views:stage.views}
 seaBed(stage,inside);creatures(stage,deepSea);effects(stage,deepSea)
 const ends=[M.pipe+72,M.out-44].map(s=>frame(s))
 const look=stage.scenery.look,air=new T.Color(look.fog[0]),back=new T.Color(look.background)
 stage.views.push(camera=>{
  const e=camera.position,wet=e.y<SEA,scene=stage.scene
  const close=e.y<40&&ends.some(p=>Math.hypot(p.x-e.x,p.z-e.z)<62)
  top.visible=!wet;ceiling.visible=dome.visible=wet
  for(const o of stage.above)o.visible=!wet
  deepSea.visible=wet||close
  scene.fog.color.copy(wet?under:air);scene.fog.density=wet?deep.density:look.fog[1]
  if(scene.background?.isColor)scene.background.copy(wet?under:back)
 })
 return dome
}

function seaBed(stage,inside){
 const sand=seaMaterial(),r=random(404)
 const step=7,x0=-190,x1=330,z0=-540,z1=-50,ca=new T.Color(0xe0a04e),cb=new T.Color(0xb87442),cc=new T.Color(0x6d9a86),c=new T.Color()
 for(let X=x0;X<x1;X+=173.4)for(let Z=z0;Z<z1;Z+=245){
  const nx=25,nz=35,pos=[],col=[],ix=[],uv=[]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=X+173.4*i/nx,z=Z+245*j/nz,y=bed(x,z);pos.push(x,y,z);uv.push(x*.05,z*.05)
   c.copy(ca).lerp(cb,.5+.5*sin(x*.35+2*sin(z*.16))).lerp(cc,smooth((y+30)/14)*.75);col.push(c.r,c.g,c.b)
   if(i<nx&&j<nz){const n=j*(nx+1)+i;ix.push(n,n+nx+1,n+1,n+1,n+nx+1,n+nx+2)}
  }
  const g=new T.BufferGeometry();for(const [k,v,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
  const o=new T.Mesh(g,sand);o.name='Sea bed';o.receiveShadow=true;o.matrixAutoUpdate=false;inside.root.add(o)
 }
 // near(d) picks a spot d metres beside the tube.
 const spot=(s,d)=>{const a=frame(s),k=Math.hypot(a.lx,a.lz),x=a.x+a.lx/k*d,z=a.z+a.lz/k*d;return [x,bed(x,z),z]}
 const from=M.pipe+50,to=M.out-36,any=(a,z)=>{for(let i=0;i<20;i++){const side=r()<.5?-1:1,p=spot(mix(from,to,r()),side*(a+(z-a)*r()**1.5));if(clearSea(...p)>a-16.5)return p}return null}
 const clearSea=(x,y,z)=>{let d=1e9;for(const p of spine)d=Math.min(d,Math.hypot(p[0]-x,p[2]-z));return d-15.6}
 const fill=(n,a,z,f)=>Array.from({length:n},()=>{const p=any(a,z);return p&&f(p)}).filter(Boolean)
 const plain=seaMaterial({flatShading:false}),put=(name,g,m,list)=>scatter(inside,name,g,m,list,{tile:170,cast:false})
 const tintless=g=>{g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g}
 put('Sea rocks',tintless(rockShape()),plain,fill(120,23,70,([x,y,z])=>{const s=2+r()*r()*8;return [x,y+s*.2,z,s,r()*6,[0x7d86a8,0x9a8fb0,0x6a7f9c,0xa99aa6][Math.floor(r()*4)],r()*.4]}))
 const shape=f=>{const b=new Batch(inside.root,plain);f(b);const o=b.finish('x');o.removeFromParent();return o.geometry}
 const branch=shape(b=>{const grow=(x,y,z,a,t,l,w,n)=>{const q=[x+l*sin(a)*cos(t),y+l*cos(a),z+l*sin(a)*sin(t)];stem(b,n?0xffffff:0xffe9e0,[x,y,z],q,w);if(!n)b.dot(0xffffff,...q,w*1.1);if(n)for(let i=0;i<3;i++)grow(...q,a*.5+.5+.15*i,t+i*2.1+n,l*.72,w*.74,n-1)};grow(0,-.2,0,.12,0,1.5,.34,2)})
 const fan=shape(b=>{for(let i=0;i<9;i++){const a=(i-4)*.24;for(let k=0;k<2;k++){const f=t=>[sin(a*(1+t*.12))*t*3.4,cos(a)*t*3.4,.12*sin(i+t*4)];stem(b,0xffffff,f(k/2),f((k+1)/2),.2-.06*k)}}for(let j=1;j<5;j++)for(let i=0;i<8;i++){const a=(i-4)*.24,z=a+.24,t=j*.72;stem(b,0xffe3ec,[sin(a)*t,cos(a)*t,0],[sin(z)*t,cos(z)*t,0],.09)}})
 const brain=shape(b=>{loft(b,7,14,(u,v)=>{const a=v*TAU,k=sin(u*PI*.55)*(1+.07*sin(a*7+u*11));return [1.5*k*cos(a),1.15*cos(u*PI*.55),-1.5*k*sin(a)]},(u,v)=>sin(v*TAU*7+u*11)>0?0xffffff:0xe2cfd6)})
 const tubes=shape(b=>{for(let i=0;i<7;i++){const a=i*2.4,k=.28*i**.5*1.2,h=1.3+1.3*((i*37%10)/10);b.cyl(0xffffff,k*cos(a)*1.6,h/2,k*sin(a)*1.6,.36,h);b.cyl(0x6b4a66,k*cos(a)*1.6,h,k*sin(a)*1.6,.25,.06)}})
 const warm=[0xff5f74,0xff8a3c,0xffc43a,0xff74b8,0xb06cf0,0x3fd6b4]
 for(const [name,g,n,lo,hi] of [['Branch coral',branch,120,1,2.4],['Fan coral',fan,70,1,2.6],['Brain coral',brain,80,1.2,3],['Tube sponge',tubes,70,1,2.6]])
  put(name,g,plain,fill(n,19,56,([x,y,z])=>[x,y-.1,z,mix(lo,hi,r()),r()*6,warm[Math.floor(r()*6)]]))
 // Kelp stands in groves, so open water remains between them.
 const blade=shape(b=>{for(let s=0;s<3;s++){const a=s*2.1;for(let i=0;i<9;i++){const y=i/9*5,n=(i+1)/9*5,w=.28*(1-i/10)+.05,f=(v,k)=>[cos(a)*.35+k*cos(a+v*.5)*w+.18*sin(v*1.3+s),v*(1-.12*s),sin(a)*.35+k*sin(a+v*.5)*w];b.quad(i%2?0xffffff:0xd5e8c0,f(y,-1),f(y,1),f(n,1),f(n,-1));if(i>1)for(const d of [-1,1]){const p=f(n,0);b.quad(0xe9f5c8,p,[p[0]+d*.35,p[1]+.2,p[2]],[p[0]+d*.95,p[1]+.75,p[2]+.1],[p[0]+d*.3,p[1]+.42,p[2]])}}}})
 const [wx,,wz]=spot(M.pipe+284,-46),groves=[],kelp=[];for(let i=0;i<9;i++)groves.push([mix(from+20,to-10,i/8),(i%2?1:-1)*(43+8*r())])
 for(const [s,d] of groves)for(let i=0;i<14;i++){const [x,y,z]=spot(s+(r()-.5)*26,d+(r()-.5)*19);if(clearSea(x,y,z)>6.5&&y<-12&&Math.hypot(x-wx,z-wz)>34)kelp.push([x,y-.3,z,2.6+r()*Math.min(3,(-y-6)/7),r()*6,[0x6fae3c,0x4f9a4c,0x9ab53a,0x3c8f5c][Math.floor(r()*4)]])}
 put('Kelp',blade,seaMaterial({sway:.1}),kelp)

 // A little sunken trawler with an octopus captain and lit portholes.
 const b=new Batch(inside.root,plain),g=new Batch(inside.root,seaMaterial({lit:false}))
 const [x,y,z]=spot(M.pipe+284,-46);b.origin(x,y+1.5,z,.55);g.origin(x,y+1.5,z,.55);turn(b,-.12,0,.3);turn(g,-.12,0,.3)
 hull(b,48,15,8,{paint:0x8a5a4a,band:0xc9a88a,low:0x5c4a5c,deck:0x8f7a5c});b.box(0xb98f6c,0,10,-9,9,8,11);b.box(0x7f4a3c,0,14.4,-9,11,1,13);b.rod(0x7a5a48,[0,6,4],[1,30,6],.7);b.rod(0x7a5a48,[-7,24,5.5],[8,22,5.8],.5);b.quad(0xd9c7a0,[-6,23.5,5.4],[1,22.8,5.4],[.5,14,6.4],[-4,17,7])
 for(let i=0;i<3;i++)for(const d of [-1,1]){b.cyl(brass,d*4.6,10.6,-12.6+i*3.6,1.3,.5,0,0,PI/2);g.cyl(0xffd777,d*4.75,10.6,-12.6+i*3.6,.95,.5,0,0,PI/2)}
 const q=b.base.clone();shift(b,0,15,-9);turn(b,.1,-.6,-.28);octopus(b,2.9,0xf06a8a);b.base.copy(q)
 // A chest of gold, amphoras and a giant clam with its pearl.
 {const [x,y,z]=spot(M.pipe+214,27);b.origin(x,y,z,-1.1);b.box(0x8a5230,0,1.7,0,6.4,3.4,4);for(const d of [-1,0,1])b.box(brass,d*2.7,1.7,0,.6,3.6,4.2);b.box(0x8a5230,0,4.7,2.3,6.4,.8,4,-1.1);g.origin(x,y,z,-1.1);for(let i=0;i<26;i++)g.dot(i%3?0xffd23c:0xffef9a,(r()-.5)*5,3.4+r()*.9,(r()-.5)*3,.55,.3,.55)}
 {const [x,y,z]=spot(M.pipe+378,-27);b.origin(x,y+.6,z,2);for(const d of [0,1])loft(b,8,18,(u,v)=>{const a=(v-.5)*PI*1.1,k=u*6*(1+.07*cos(a*16)*u),h=2.2*(1-u*u)*(d?1:-1);const Y=d?h+k*cos(a)*.62+.4:h;return [k*sin(a),Y,-3+k*cos(a)*(d?.75:1)]},(u,v)=>u>.8?0xffb0c4:d?0x9f7be0:0x8a66d0);ball(b,0xfff3ea,0,1.9,-.6,1.7)}
 b.finish('Sunken trawler',false);g.finish('Porthole glow',false)
}

const one=new T.Object3D()
function creatures(stage,parent){
 const made=(name,m,f)=>{const b=new Batch(parent,m);f(b);return b.finish(name,false)}
 // Schools of small fish turn around slow circles.
 const small=seaMaterial({wiggle:1}),r=random(88),shape=made('x',small,b=>{
  const k=curve([[0,.1],[.2,.8],[.42,1],[.75,.45],[1,.12]])
  loft(b,5,6,(u,v)=>[-.3*k(u)*sin(v*TAU),.5*k(u)*cos(v*TAU),1.3-2.2*u],(u,v)=>cos(v*TAU)>.2?0xffffff:cos(v*TAU)>-.6?0xd8e6ee:0xffffff)
  b.quad(0xffffff,[0,0,-.8],[0,.62,-1.45],[0,0,-1.2],[0,-.62,-1.45]);b.quad(0xe6e6e6,[0,.4,.4],[0,.85,-.1],[0,.4,-.5],[0,.4,-.5])
  for(const d of [-1,1])b.box(0x10182c,d*.23,.12,.85,.06,.16,.16)
 }).geometry
 parent.children.at(-1).removeFromParent()
 const schools=[]
 for(const [s,d,h,n,R,tint] of [[850,-23,6,26,11,0xffd24a],[905,23,4,30,11,0xff7d5c],[970,-23,9,34,12,0xffe27a],[1035,24,10,30,12,0xff86b4],[1095,-23,6,32,11,0xffd24a],[1150,23,6,28,11,0xff9a5c],[1000,23,6,24,10,0xff9a3c],[1060,-24,4,26,11,0xa7f0ff]]){
  const a=frame(s),k=Math.hypot(a.lx,a.lz),x=a.x+a.lx/k*(d+Math.sign(d)*(R-3)),z=a.z+a.lz/k*(d+Math.sign(d)*(R-3)),y=Math.max(Math.min(a.y+8+h*.5,-6),bed(x,z)+5)
  const o=new T.InstancedMesh(shape,small,n);o.name='School of fish';o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false
  const t=new T.Color();for(let i=0;i<n;i++)o.setColorAt(i,t.set(tint).offsetHSL(0,0,(r()-.5)*.12))
  parent.add(o);schools.push({o,x,y,z,R,dir:s%2?1:-1,seed:Array.from({length:n},()=>[r()*1.7,.62+r()*.38,(r()-.5)*11,1+r()*.7])})
 }
 // A whale shark keeps the tube company, first on one side, then the other.
 const giant=new T.Group();parent.add(giant)
 const gm=seaMaterial(),b=new Batch(giant,gm),L=46,prof=curve([[0,.5],[.02,.68],[.07,.86],[.18,1],[.32,1],[.5,.82],[.68,.5],[.84,.24],[1,.1]])
 const tail=new T.Group();giant.add(tail);const tb=new Batch(tail,gm)
 const at=(u,v)=>{const a=v*TAU,k=prof(u);return [5.6*k*sin(a),4.5*k*cos(a)*(cos(a)<0?.8:1),(.5-u)*L]}
 const skin=(u,v)=>cos(v*TAU)<-.28?0xfff6e4:0x5451c4
 loft(b,22,20,(u,v)=>at(u*.72,v),(u,v)=>skin(u,v));tail.position.z=(.5-.72)*L;tb.origin(0,0,-tail.position.z)
 loft(tb,8,16,(u,v)=>at(.72+.28*u,v),(u,v)=>skin(u,v))
 plate(tb,0x4540ab,[[0,-.5],[3,7.5],[6,10.5],[5,3],[3.4,0],[4.4,-4],[3.4,-6]],(u,v,d)=>[d*.35,v,-L/2+1.6-u])
 plate(b,0x4540ab,[[0,3.4],[3,8.4],[5.4,8.8],[6,2.6]],(u,v,d)=>[d*.35,v,-3-u])
 for(const d of [-1,1]){plate(b,0x4540ab,[[0,0],[10,-3],[11.5,-5],[9,-5.6],[0,-5]],(u,v,k)=>[d*(4.6+u),-1.6-u*.28+k*.3,9+v]);ball(b,0xffffff,d*4.05,.5,20.6,.85,.95,1);ball(b,ink,d*4.55,.55,20.9,.5,.62,.6);for(let i=0;i<4;i++)b.box(0x37328f,d*5.45,.4,12-i*1.2,.3,3.6-.3*i,.35)}
 // A wide friendly mouth and white spots in rows.
 for(let i=0;i<8;i++){const f=t=>{const a=(t-.5)*2.2;return [3.1*sin(a),-.4-.9*cos(a),L/2+.12-.35*sin(a)**2]};b.rod(0x1d3f5c,f(i/8),f((i+1)/8),.2)}
 for(let i=0;i<22;i++)for(let j=-3;j<=3;j++){const u=.05+i*.034+.014*(j&1),v=j*.072,[x,y,z]=at(u,(v+1)%1),s=.42-.2*u;(u<.72?b:tb).dot(0xffffff,x*1.005,y*1.01,z,s,s*.45,s,0,0,-v*TAU)}
 b.finish('Whale shark',false);tb.finish('Whale shark tail',false)
 // Her calf follows half a lap behind.
 const calf=giant.clone(),calfTail=calf.children[0];calf.scale.setScalar(.56);parent.add(calf)
 // Each waits near the mouth, races along beside the first car to dive and
 // swims home when the tube is empty again.
 const first=M.pipe+112,last=M.out-118,v=new T.Vector3(),ahead=new T.Vector3()
 const berth=(s,d,out)=>{
  const f=frame(s),k=Math.hypot(f.lx,f.lz),x=f.x+f.lx/k*d,z=f.z+f.lz/k*d
  return out.set(x,Math.max(Math.min(f.y+10,-8.5),bed(x,z)+6.5),z)
 }
 const swimmers=[[giant,tail,30,58,0],[calf,calfTail,-27,50,2]].map(([o,fin,side,lead,a])=>({o,fin,side,lead,a,s:first+40,way:1}))
 let before=0
 stage.updates.push((t,g)=>{
  if(!parent.visible&&t)return
  for(const {o,x,y,z,R,dir,seed} of schools){seed.forEach(([p,k,h,s],i)=>{const a=dir*(t*.34*(.9+.1*s)+p*1.5);one.position.set(x+R*k*cos(a),y+h*.5+.7*sin(t*.8+p*6),z+R*k*sin(a));one.rotation.set(0,dir>0?-a:PI-a,0);one.scale.setScalar(s);one.updateMatrix();o.setMatrixAt(i,one.matrix)});o.instanceMatrix.needsUpdate=true}
  const dt=clamp(t-before,0,.4),guest=g?.drivers?.find(p=>!p.ai&&!p.branch&&p.s>M.pipe+20&&p.s<M.out-60);before=t
  for(const w of swimmers){
   const goal=guest?clamp(guest.s+w.lead,first,last):first+44+26*sin(t*.17+w.a),gap=goal-w.s
   if(guest&&Math.abs(gap)>240)w.s=goal-90
   const step=clamp(gap*.9+(goal<last&&guest?.v||0),guest?-10:-16,80)*dt;w.s+=step
   w.way=clamp(w.way+(step<-.02?-1:1)*dt*.7,-1,1)
   berth(w.s,w.side+3*sin(t*.3+w.a),w.o.position);berth(w.s+3,w.side+3*sin(t*.3+w.a),ahead);v.copy(ahead).sub(w.o.position)
   // Turn around in a wide half circle rather than flipping over.
   const turn=Math.atan2(v.x,v.z)+PI*(.5-.5*w.way)
   w.o.rotation.set(-Math.atan2(v.y,Math.hypot(v.x,v.z))*w.way,turn,.07*sin(t*.5+w.a),'YXZ');w.o.position.y+=.8*sin(t*.6+w.a)
   w.fin.rotation.y=.3*sin(t*1.6+w.a)
  }
 })
}

function effects(stage,parent){
 const r=random(15)
 // Shafts of sun lean through the water, soft at every edge.
 const map=canvasTexture(64,256,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2-1,v=y/h,a=(1-u*u)**2*(1-v)**1.3*Math.min(1,v*12)*(.72+.28*sin(x*.7)*sin(x*.31+1));im.data.set([190,255,232,255*Math.max(0,a)],(y*w+x)*4)}c.putImageData(im,0,0)})
 const m=new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,opacity:.24,fog:false})
 const pos=[],uv=[],ix=[]
 for(let i=0;i<22;i++){
  const s=mix(M.pipe+110,M.out-90,i/21),d=(i%2?1:-1)*(20+r()*22),f=frame(s),k=Math.hypot(f.lx,f.lz),x=f.x+f.lx/k*d,z=f.z+f.lz/k*d,y=bed(x,z),w=4+r()*6,h=SEA-y,a=r()*PI
  for(const t of [a,a+PI/2]){const n=pos.length/3,c=cos(t)*w,q=sin(t)*w;pos.push(x-c*.6+h*.28,SEA-.3,z-q*.6-h*.15,x+c*.6+h*.28,SEA-.3,z+q*.6-h*.15,x+c*1.4,y,z+q*1.4,x-c*1.4,y,z-q*1.4);uv.push(0,1,1,1,1,0,0,0);ix.push(n,n+1,n+2,n,n+2,n+3)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere()
 const shafts=new T.Mesh(g,m);shafts.name='Light shafts';shafts.renderOrder=940;shafts.matrixAutoUpdate=false;parent.add(shafts)
 stage.updates.push(t=>{m.opacity=.22+.05*sin(t*.6)})
 // Columns of bubbles rise beside the tube. The shader moves them.
 const disc=canvasTexture(64,64,(c,w)=>{const k=c.createRadialGradient(28,26,4,32,32,30);k.addColorStop(0,'#ffffff38');k.addColorStop(.72,'#d9fff650');k.addColorStop(.88,'#ffffffe0');k.addColorStop(1,'#ffffff00');c.fillStyle=k;c.fillRect(0,0,w,w);c.fillStyle='#ffffff';c.beginPath();c.arc(23,20,5,0,TAU);c.fill()})
 const bubble=new T.MeshBasicMaterial({map:disc,transparent:true,depthWrite:false,opacity:.85,fog:true})
 bubble.onBeforeCompile=shader=>{shader.uniforms.seaTime=clock;shader.vertexShader='uniform float seaTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec4 mid=instanceMatrix*vec4(0.,0.,0.,1.);float size=length(instanceMatrix[0].xyz);
  float rise=mod(seaTime*(2.4+size*2.)+mid.x*7.3+mid.z*3.1,${(1).toFixed(1)}*(1.5-mid.y));
  mid.y+=rise;mid.x+=.7*sin(rise*.5+mid.z);mid.z+=.7*cos(rise*.43+mid.x);
  vec4 mvPosition=modelViewMatrix*mid;mvPosition.xy+=transformed.xy*size;gl_Position=projectionMatrix*mvPosition;`)}
 bubble.customProgramCacheKey=()=>'bubbles'
 const list=[];for(let i=0;i<20;i++){const s=mix(M.pipe+90,M.out-60,i/19),f=frame(s),k=Math.hypot(f.lx,f.lz),d=(i%2?-1:1)*(19.5+r()*9);for(let j=0;j<11;j++){const x=f.x+f.lx/k*d+(r()-.5)*2.4,z=f.z+f.lz/k*d+(r()-.5)*2.4;list.push([x,bed(x,z),z,.3+r()*r()*1.3,0,0xffffff])}}
 const made=scatter({root:parent,views:stage.views},'Bubbles',new T.PlaneGeometry(1,1),bubble,list,{tile:140,cast:false})
 for(const o of made){o.renderOrder=941;o.frustumCulled=false}
}
