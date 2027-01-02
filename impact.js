import * as T from './vendor/three.module.js'
import {Batch,skyPlace} from './sky-paint.js'
import {frame,clamp,traceTether} from './sky-track.js'
import {colors} from './sim.js'
import {slideTiers} from './sky.js'
const {sin,cos,abs,PI,max,min}=Math
const scratch=new T.Object3D(),color=new T.Color(),V=new T.Vector3(),B=new T.Vector3(),UP=new T.Vector3(0,1,0)
const vanilla=0xfff9e1,honey=0xffcf17,red=0xff4223,aqua=0x21fff3,ink=0x191431
const basic=new T.MeshBasicMaterial(),soft=new T.MeshLambertMaterial({transparent:true,opacity:.49,depthWrite:false})
const painted=new T.MeshStandardMaterial({roughness:.39,metalness:.14})
const wheelTint=new T.MeshStandardMaterial({roughness:.56,vertexColors:true})
// Keep debris behind the player out of that player's windshield. This is
// evaluated per camera, so the very same wheel remains visible to a pursuer.
for(const material of [basic,soft,painted,wheelTint]){
 material.customProgramCacheKey=()=>'impactDepth'
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
     float centerDepth = -(modelViewMatrix * instanceMatrix[3]).z;
     transformed *= smoothstep(3.9,7.9,centerDepth);
    #endif
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
    #include <clipping_planes_fragment>
    if (gl_FragCoord.w > 0.212) discard;
  `)
 }
}
const shapes={
 flashes:new T.OctahedronGeometry(1),bars:new T.BoxGeometry(),rice:new T.SphereGeometry(1,7,4),
 puffs:new T.IcosahedronGeometry(1,0),ring:new T.TorusGeometry(1,.043,4,32),ball:new T.SphereGeometry(1,12,9),
 line:new T.CylinderGeometry(1,1,1,8)
}
// Sharp, hand-cut outlines. Two depths on either side let both the
// attacker and the car ahead see the ink and the white centre of a burst.
function silhouette(points){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return new T.ShapeGeometry(shape)
}
const path=[]
for(let j=0;j<30;j++){
 const a=PI*2*j/30+.027*sin(j*44.8)
 const len=j%2===1?.31+.07*sin(2*j):.87+.21*sin(4.7*j)
 path.push([sin(a)*len,cos(a)*len])
}
shapes.star=silhouette(path)
shapes.wedge=silhouette([[-.79,.92],[-.1,.97],[.79,0],[-.12,-.98],[-.79,-.92],[-.12,0]])
shapes.spark=silhouette([[0,1],[.16,.2],[.82,0],[.16,-.14],[0,-1],[-.16,-.14],[-.82,0],[-.16,.2]])
const motifs=[
 [[-.88,-.5],[-.65,.42],[-.1,.81],[.83,.82],[.55,-.2],[-.1,-.59],[-.71,-.45],[.22,.36]],
 [[0,-.8],[-.81,-.03],[-.82,.71],[-.16,.39],[0,-.15],[.16,.39],[.82,.71],[.81,-.03]],
 [[-.22,-.87],[-.74,-.31],[-.77,.49],[-.31,.91],[-.35,.09],[.1,-.08],[.13,.65],[.73,.24],[.54,-.47]],
 [[0,1],[.29,.35],[.89,.49],[.57,-.27],[.19,-.81],[-.21,-.81],[-.57,-.27],[-.89,.49],[-.29,.35]],
 [[.09,-.83],[-.76,0],[.09,.83],[.79,0],[.35,0],[.08,.28],[-.2,0],[.08,-.3],[.43,-.16]],
 [[-.91,-.56],[-.63,.33],[-.26,.8],[.73,.94],[.24,.39],[.31,-.07],[.98,-.52]],
 // Octopus, pufferfish, folded omelette and rice ball.
 [[-.52,.86],[.52,.86],[.79,.3],[.55,-.16],[.9,-.8],[.34,-.44],[.17,-.94],[0,-.46],[-.17,-.94],[-.34,-.44],[-.9,-.8],[-.55,-.16],[-.79,.3]],
 [[0,1],[.22,.66],[.66,.72],[.6,.3],[.98,.08],[.62,-.22],[.66,-.72],[.2,-.62],[0,-1],[-.2,-.62],[-.66,-.72],[-.62,-.22],[-.98,.08],[-.6,.3],[-.66,.72],[-.22,.66]],
 [[-.9,-.5],[-.9,.3],[-.66,.62],[.66,.62],[.9,.3],[.9,-.5],[.24,-.5],[.24,-.72],[-.24,-.72],[-.24,-.5]],
 [[0,.9],[.26,.76],[.92,-.5],[.8,-.76],[.3,-.76],[.3,-.3],[-.3,-.3],[-.3,-.76],[-.8,-.76],[-.92,-.5],[-.26,.76]]
]
motifs.forEach((a,k)=>shapes['mark'+k]=silhouette(a))
const sig=[0x57ec87,0xffc13b,0xff6141,0x92ed30,0xff9664,0x47c5ff,0xd58bff,0x3fdccb,0xffe14f,0xf3f0ff]
const flatInk=new T.MeshBasicMaterial({side:T.DoubleSide})
flatInk.customProgramCacheKey=basic.customProgramCacheKey
flatInk.onBeforeCompile=basic.onBeforeCompile
const bases=new Map()
function template(kind){
 if(bases.has(kind))return bases.get(kind)
 const model=new T.Group(),b=new Batch(model,wheelTint)
 if(kind==='tire'){
  b.cyl(ink,0,0,0,.45,.41)
  for(let i of [-1,1]){b.cyl(0xc5c6e0,0,i*.218,0,.308,.044);b.cyl(red,0,i*.246,0,.165,.056)}
 }else if(kind==='tempura'){
  for(let i of [-1,1]){b.box(honey,.38,0,i*.72,.57,.43,1.76,0,.51*i);b.box(red,.84,0,i*1.52,.68,.46,.62,0,.51*i);b.box(vanilla,.68,0,i*1.22,.69,.478,.17,0,.51*i)}
 }else{
  b.cyl(0xbd6038,0,1.3,0,.162,2.98);b.box(0xff9fba,0,3,0,3.1,1.69,1.69)
  for(let i of [-1,1]){b.box(0xd42b55,i*1.05,3,0,.18,1.75,1.74);b.box(honey,i*1.53,3,0,.17,1.75,1.74)}
 }
 const m=b.finish(kind,false)
 bases.set(kind,m.geometry);return m.geometry
}
const strength={pop:1,rebound:.72,smack:.86,bump:.25,hit:.53,cone:.32,revive:.6,grab:.26,jump:.43,land:.42,graze:.23,check:.4,brace:.18,finish:.9,slide:.44,stunt:.72,rocket:.7}
const sparks=[0xffd24a,0x37c8ff,0xff5fb0]
function pool(root,kind,n,material=basic){
 const mesh=new T.InstancedMesh(shapes[kind]||template(kind),material,n)
 mesh.name='Effects · '+kind
 mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.userData.effects=true
 root.add(mesh);return mesh
}
function set(mesh,c){
 if(mesh.count>=mesh.instanceMatrix.count)return
 scratch.updateMatrix()
 mesh.setMatrixAt(mesh.count,scratch.matrix)
 if(c!==undefined)mesh.setColorAt(mesh.count,color.set(c))
 mesh.count++
}
function place(mesh,col,p,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 skyPlace(scratch,p,x,y,z)
 if(rx)scratch.rotateX(rx)
 if(ry)scratch.rotateY(ry)
 if(rz)scratch.rotateZ(rz)
 scratch.scale.set(w,h,d);set(mesh,col)
}
function line(mesh,c,x,y,z,dx,dy,dz,w){
 scratch.position.set(x+dx*.5,y+dy*.5,z+dz*.5)
 V.set(dx,dy,dz)
 scratch.scale.set(w,V.length(),w);scratch.quaternion.setFromUnitVectors(UP,V.normalize())
 set(mesh,c)
}
export function makeEffects(scene,g){
 const root=new T.Group()
 scene.add(root)
 const burst=pool(root,'flashes',560),bars=pool(root,'bars',460),rice=pool(root,'rice',340,painted),smoke=pool(root,'puffs',150,soft)
 const ring=pool(root,'ring',150),orb=pool(root,'ball',150,painted),link=pool(root,'line',340)
 const wheel=pool(root,'tire',36,wheelTint),tempura=pool(root,'tempura',36,wheelTint),mallet=pool(root,'hammer',12,wheelTint)
 const star=pool(root,'star',96,flatInk),spark=pool(root,'spark',180,flatInk)
 const wedge=pool(root,'wedge',66,flatInk)
 const marks=motifs.map((_,k)=>pool(root,'mark'+k,38,flatInk))
 const where={}
 function effects(e,age){
  const pow=e.type==='slide'&&!e.k?0:strength[e.type]||0
  if(!pow)return
  const p=g.drivers[e.i],big=e.type==='pop',defend=e.type==='rebound'||e.type==='brace'||e.type==='revive'||e.type==='stunt'||e.type==='rocket'||e.type==='slide'
  const contact=e.type==='smack'||e.type==='rebound'
  const damage=e.type==='hit'||contact||e.type==='bump',crush=pow>=.6
  const tint=e.k===1?0x52213c:e.k===0?0xfff3c2:contact&&defend?aqua:red
  const n=big?38:crush?24:damage?13:7,duration=big?.84:crush?.51:.32
  const k=age/duration
  if(k>=1&&(!big||age>1.66))return
  const point=frame(e.s??p.s,!!e.branch,e.lane??0,0,where)
  point.x=e.x;point.y=e.y;point.z=e.z
  // The wheel burst follows the local tangent even when its owner is inverted.
  if(big)for(let j=0;j<4;j++){
    const a=j*PI*.5+1.12,h=.44+abs(sin(age*5.9))*max(0,4.6-age*2.62)
    const r=1.02+age*3.96
    place(wheel,undefined,point,sin(a)*r,h,cos(a)*r,1,1,1,age*5.154,a+age*3.42,age*9)
  }
  if(k>=1)return
  const r=1+pow*(1.87+3.1*(1-(1-k)**3))
  const direction=contact?Math.sign(g.drivers[e.target]?.kick||p.checkSide||1):e.id%2===1?1:-1
  // Short heavy ink flash anchored between the two bumpers, not over the HUD.
  if((big||contact||e.k===4)&&age<.255){
    const scale=(big?3.87:contact?2.73:2.07)*min(1,.57+age*10)*min(1,(.255-age)*8)
    const dx=contact?direction*1.28:0,dy=1.8+k*.9,rot=e.id*.533+direction*age*.83
    const at=(col,r,z)=>place(star,col,point,dx,dy,z,r*scale,r*scale*.8,.01,0,0,rot)
    at(ink,1.01,0)
    for(let side of [-1,1]){
      at(tint,.91,.026*side)
      at(defend?0xa4ffff:0xffdd36,.72,.055*side)
      at(vanilla,.48,.08*side)
    }
  }
  if(crush||damage||e.type==='land'){
    place(ring,defend?aqua:honey,point,0,.24+k*.38,0,r,r,.75,PI/2)
    if(crush&&age<.32)place(ring,vanilla,point,0,1.3,0,r*.59,r*.53,r*.2)
  }
  for(let j=0;j<n;j++){
    const a=j*2.4+e.id*.234,dist=(.93+pow*(2+j%6)*k)
    const x=sin(a)*dist+(contact?direction*k*2.84:0),z=cos(a)*dist,size=(1-k)*pow
    const y=.64+sin(k*PI)*(j%4+2)*pow
    const tone=defend?[aqua,vanilla,0x82ef4b][j%3]:[vanilla,honey,red,0xff8336][j%4]
    if(crush&&j%5===0)place(spark,j%2?vanilla:defend?aqua:honey,point,x*1.25,y+.34,z,size*.52,size*.84,.1,0,0,a+k*2.8)
    else place(burst,tone,point,x,y,z,size*.139,size*.131,size*(1.44+.28*(j%4)),k*.72-.45,a)
    if(crush&&j%5===1)place(bars,ink,point,x*1.1,y*1.08,z*.88,.066*size,.061*size,1.61*size,k*.28-.38,a)
    if(e.type==='hit'&&e.k===1)place(orb,0x401b22,point,x*.91,y,z*.64,size*.34,size*.78,size*.33,age*4,0,a)
    if(big||crush&&j%2===0)place(rice,vanilla,point,x*.91,y*1.17,z*.91,.117,.145,.28,age*9,a,j*.4)
    if(crush&&j%3===0)place(bars,colors[(j+p.paint)%16],point,x*1.26,y*1.53,z,size*.28,size*.29,size*.04,age*9,a,age*5)
    if(j%3===1&&age<.31&&!defend)place(smoke,0xffdc9e,point,x,.61+k,z,size*.82)
  }
 }
 function update(game,t,dt,reduced){
  g=game
  for(const m of root.children)m.count=0
  for(const p of g.drivers){
    if(p.dead)continue
    const speed=abs(p.v),boost=!!p.boost
    if(!reduced&&(boost||speed>39||p.draft)){
     const n=boost?18:7
     for(let j=0;j<n;j++){
      const a=(g.t*3.38+j*.151)%1,x=(j%2?-1:1)*(2.63+(j%6)*.47)
      place(bars,boost?(j%3?aqua:vanilla):vanilla,p,x,.2+.52*(j%5),6-a*13,.036,.029,sin(PI*a)*(boost?4.3:1.76))
     }
    }
    // A thin pair of curling stripes resolves into full boost flames.
    if(!reduced&&p.draft&&!boost){
      for(const side of [-1,1])for(let j=0;j<14;j++){
        const u=(g.t*1.95+j/14)%1,amp=sin(PI*u)
        const dx=side*(1.42+.19*sin(u*5.71)+u*.64)
        const y=.33+.5*amp+sin(u*4.1)*.34,z=3.9-u*8.6
        place(bars,j%4?0x6decff:0xfbfde5,p,dx,y,z,.05*amp,.059*amp,.44,-.26*cos(u*PI),-.12*side)
      }
    }
    if(boost)for(let s of [-1,1]){
     const v=1+.48*sin(t*61+s),len=(2.78+.51*v)*min(1,p.boost*5)
     place(burst,0x00aaff,p,s*.47,.58,-1.68-len*.41,.26,.25,len*.76,0,p.yaw*.4)
     place(burst,aqua,p,s*.47,.58,-1.62-len*.23,.18,.18,len*.56,0,p.yaw*.4)
    }
    // Ink chevrons on the attacking flank give the opponent a visual tell.
    if((p.telegraph||p.check>.12&&!p.checked)&&p.checkSide){
      const side=p.checkSide,amount=reduced?.55:p.telegraph?(.16-p.telegraph)/.34:1-min(1,(p.check-.12)/.36)
      for(let n=0;n<2;n++){
       const x=side*(1.42+n*.45+.32*amount),y=1.14+(reduced?0:.13*sin(amount*PI))
       const a=side<0?PI:0,glow=n?honey:0xff5726
       place(wedge,ink,p,x,y,-.98,.39,.55,.01,0,0,a)
       for(const dz of [-1,1])place(wedge,glow,p,x,y,-.98+.047*dz,.28,.39,.01,0,0,a)
      }
    }
    if(p.brace||p.inv>.4){
      place(ring,p.brace?0x5fc7ff:honey,p,0,.56,0,2.28,2.28,.97,PI/2)
      if(p.brace)place(ring,aqua,p,0,1.34,0,2.3,2.3,.7,PI/2)
    }
    if(p.stuck){
     // Pressed onigiri clings to the tires. A tapered thread of mochi
     // stretches back down to the road, then snaps under load.
     const life=min(1,p.stuck*5)
     for(let n=0;n<4;n++){
      const side=n%2?-1:1,z=n>1?1.09:-1.27
      const a=reduced?.33:(g.t*2.7+n*.37)%1
      const stretch=life*(.12+a*.84)*min(1,speed/13)
      const x=side*(1.18+.055*sin(a*PI))
      place(orb,0xffe6ba,p,x,.47,z,.34*life,.47*life,.58*life,.15)
      for(let k=0;k<6;k++){
       const theta=k*1.047+a*.9
       place(rice,k%2?vanilla:0xffffff,p,x+side*.21,.49+sin(theta)*.32,z+cos(theta)*.38,
        .145*life,.18*life,.254*life,theta+.76)
      }
      place(rice,vanilla,p,x,.3,z-.29-stretch*.79,.14*life,.137*life,.39+stretch*1.01,-.13)
      place(orb,vanilla,p,x,.16,z-.36-stretch*1.64,.19*life,.143*life,.27*life)
      if(!reduced)place(rice,vanilla,p,x+side*a*.56,.4+.91*sin(PI*a),z-.34-a*2.2,.083*life,.125*life,.069*life,a*8,a*4)
     }
    }
    if(p.hook!==-1){
      const q=g.drivers[p.hook]
      traceTether(p,q,(x,y,z,dx,dy,dz,u)=>line(link,u<.95?honey:vanilla,x,y,z,dx,dy,dz,.135),reduced?0:g.t)
      place(ring,honey,q,0,.99,0,1.73,1.73,1.46,PI/2)
      place(ring,vanilla,q,0,1.45,0,1.48,1.48,1.35,PI/2+.13)
    }
    // Drift sparks fan out behind the tyres. Their colour is the charge.
    if(p.slide&&p.h<.3){
      const tier=slideTiers.filter(x=>p.slideTime>x).length,hue=sparks[tier],n=reduced?6:12+tier*5
      for(let j=0;j<n;j++){
       const a=(g.t*(3.1+tier*.5)+j*.618)%1,side=j%2?-1:1
       const x=side*(1.12+a*.5)-p.slide*a*(1.1+j%3*.5),y=.22+sin(a*PI)*(.5+(j%4)*.24+tier*.2),z=-1.35-a*(2.1+j%3)
       place(burst,j%4===0?vanilla:hue,p,x,y,z,.075*(1-a*.6),.07*(1-a*.6),(.3+.16*tier)*(1-a*.55),-.5+a,-p.slide*.5)
      }
      for(const side of [-1,1]){
       const pulse=.3+.06*sin(t*40+side)+tier*.07
       place(burst,hue,p,side*1.14,.25,-1.33,pulse,pulse*.8,pulse)
      }
      if(!reduced)for(let j=0;j<6;j++){
       const a=(t*2.2+j*.37)%1
       place(smoke,vanilla,p,(j%2?-1:1)*(1.1+a*.4)-p.slide*a*1.4,.2+a*.7,-1.9-a*4,sin(a*PI)*.5)
      }
    }
    // Wet or icy road throws a low rooster tail.
    if(p.slick&&speed>14&&p.h<.1&&!reduced)for(let j=0;j<12;j++){
      const a=(g.t*2.9+j*.271)%1,side=j%2?-1:1
      place(rice,j%3?0xcdf4ff:vanilla,p,side*(1.05+a*(.7+j%3*.35)),.1+sin(a*PI)*(.55+j%4*.17),-1.2-a*3.6,.09*(1-a),.1*(1-a),.22*(1-a),a*4,j)
    }
    // A curling ribbon follows a spin through the air.
    if(p.trick&&!reduced)for(let j=0;j<16;j++){
      const a=j/16,q=p.trickSide*(g.t*11-a*3.1)
      place(bars,sparks[j%3],p,cos(q)*2.35,1+sin(q)*1.9,-.4-a*3.4,.07*(1-a),.07*(1-a),.42)
    }
    if(p.skidding&&!reduced&&p.h<.1)for(let j=0;j<8;j++){
      const a=(t*2.88+j*.31)%1,size=sin(a*PI)*.46
      place(smoke,vanilla,p,(j%2?-1:1)*(1+a),a+.13,-1.7-a*5,size)
    }
  }
  for(const b of g.balls){
    const p=g.drivers[b.i],c=b.k===0?vanilla:b.k===1?0x261326:b.k===3?honey:colors[p.paint]
    if(b.k===3)place(tempura,undefined,b,0,0,0,1,1,1,.16,b.life*15,0)
    else{
      place(orb,c,b,0,0,0,.49)
      if(b.k===-1){
        const side=b.ds<0?1:-1,r=.32
        place(marks[p.char],ink,b,0,0,side*.506,r*1.18,r*1.18,.01,0,0,b.life*4)
        place(marks[p.char],sig[p.char],b,0,0,side*.528,r,r,.01,0,0,b.life*4)
        const a=b.life*11
        place(spark,sig[p.char],b,.54*sin(a),.54*cos(a),side*.03,.13,.25,.01,0,0,a)
      }else if(b.k===0){
        for(let n=0;n<6;n++)place(rice,vanilla,b,.442*sin(n*1.04),.44*cos(n*1.04),.13*sin(n),.224,.261,.263,b.life*12,n)
      }
      place(ring,b.k===1?red:vanilla,b,0,0,0,.494,.494,2,b.life*7,b.life*9)
    }
    line(link,b.k<0?sig[p.char]:c,b.x,b.y,b.z,-b.vx*.035,-b.vy*.035,-b.vz*.035,.131)
  }
  for(const e of g.events){
    const age=g.t-e.t
    if(e.type==='special'&&e.k===4&&e.target>=0&&age<.53){
      const victim=g.drivers[e.target]
      place(mallet,undefined,victim,0,2.96,.14,1,1,1,min(PI*.86,age*7))
    }
    if(!reduced||e.type==='pop')effects(e,reduced?age*2.4:age)
  }
  for(const m of root.children){
    m.visible=m.count>0
    if(m.visible){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
 }
 function kick(c,p,g){
   let maxShake=0
   for(let e of g.events){
    const age=g.t-e.t
    if(age>.27||!(e.i===p.i||e.target===p.i))continue
    const power=strength[e.type]||0
    if(power<.2)continue
    maxShake=max(maxShake,(power-.14)*(1-age/.27)**2)
   }
   if(maxShake>0){
     c.rotateZ(sin(g.t*114)*.034*maxShake)
     c.translateX(.22*maxShake*sin(g.t*87));c.translateY(.12*maxShake*cos(g.t*73))
   }
 }
 return {update,kick,dispose(){for(let m of root.children)m.dispose();root.removeFromParent()}}
}

