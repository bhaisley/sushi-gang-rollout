// Close-up rescue expressions. Five small, mutually exclusive face meshes per
// sculpt let the medic and two flag bearers tell a little story during a pop.
import {PI,Sculpt,white,plush,vinyl,lens,blend} from './gang-mesh.js'
const {sin,cos,sqrt,max,min,abs,pow}=Math
const ink=0x1b1228,coral=0xff5027,peach=0xff7f7e
const eyeColors=[0x4ed636,0x873918,0x8f2e17,0x7e4416,0x1885ff,0x1366e8,0xf29a12,0x7446f2,0xc26a0c,0xd3265c]
const sides=[-1,1]
const points=(n,at)=>Array.from({length:n},(_,i)=>at(i/(n-1),i))
const faceNames=['worry','focus','relief','wink','cheer']
const story=[
 ['worry','focus','wink'],
 ['worry','focus','relief'],
 ['relief','wink','cheer'],
 ['cheer','relief','wink']
]
export function rescueFace(role,phase){
 return story[phase<1.23?0:phase<1.774?1:phase<2.317?2:3][role]
}

function sparkle(b,x,y,z,r,c){
 b.push(x,y,z)
 for(let k=0;k<4;k++){
  b.push(0,0,0,0,0,k*PI*.5)
  b.face([[-r*.284,r*.277,0],[0,0,0],[r*.284,r*.277,0],[0,r,.013]],c,lens)
  b.pop()
 }
 b.pop()
}
function tear(b,x,y,z,size){
 b.push(x,y,z,0,0,.008,size,size,size)
 b.oval(0,-.028,0,.051,.044,.025,0x10bff6,lens,9,6)
 b.rod([0,-.022,0],[.004,.086,0],.049,0x42dcff,lens,8,.004)
 b.oval(.018,-.026,.038,.012,.019,.009,white,lens,7,4)
 b.pop()
}

// Skins of the later captains. Faces, patches and grains all sit on the same
// exact surface, so nothing floats when an eye or a belt is moved.
export function takoRing(y){
 // Center line and radius of a bulb that leans back and to one side.
 const v=min(1,max(0,(y+.42)/1.2)),k=min(1,v/.6)
 const r=v<.6?.37+.185*k*k*(3-2*k):.555*sqrt(max(0,1-((v-.6)/.4)**2))
 return [.21*v*v-.018,-.11*v*v-.01,r]
}
export const fuguSize=[.6,.545,.55]
export const eggSize=[.6,.395,.42]
export const eggSkin=(x,y,z)=>abs(x/.6)**5+abs((y-.175+.11*(x/.6)**2)/.395)**5+abs(z/.42)**5
// Three soft-edged sides, pillowed towards the front and back.
export const riceEdge=(x,y)=>{
 let n=0
 x/=1.06;y+=.2
 for(const [a,b] of [[0,-1],[.866,.5],[-.866,.5]])n+=max(0,a*x+b*y)**3.3
 return pow(n,1/3.3)/.452
}
export const riceSkin=(x,y,z)=>pow(riceEdge(x,y),3.4)+pow(abs(z)/.335,3.4)
const wide=[1.76,1.76,1.76,1.76,1.76,1.76,1.72,2.12,1.84,1.7]
// Eye line, height, depth and radius of each new face.
export const faceSpot=[,,,,,,[.02,.035,.418,.117],[0,.125,.487,.117],[0,.118,.396,.113],[0,-.005,.306,.108]]
export const eyeGap=id=>wide[id]
// A pursed siphon. Its lip and dark bore stay round from every angle.
export function spout(b,x,y,z,r,long=1,turn=0){
 b.push(x,y,z,-.09,turn)
 b.tube([[0,0,-.03],[0,0,.036*long],[0,0,.082*long],[0,0,.117*long]],[r*1.52,r*1.2,r*1.06,r*1.17],0xf57fd0,plush,12)
 b.arc(0,0,.117*long,r*.9,r*.37,0xff9ddb,vinyl,0,PI*2,14)
 b.oval(0,0,.112*long,r*.77,r*.77,.012,0x4b1543,plush,10,4)
 b.pop()
}
function socket(id,s){
 if(id>5){
  const [x,y,z,r]=faceSpot[id]
  return [x+s*r*wide[id],y,z,r,s*(id===7?.36:.175)]
 }
 // Eye center, iris radius and local yaw. Kani's eyes sit on raised stalks.
 if(id===0)return [s*.205-.01,.005,.174+s*.014,.113,s*.186]
 if(id===4)return [s*.206,.028,.636,.117,s*.271]
 if(id===5)return [s*.19,.489,.367,.102,s*.503]
 if(id===2)return [.043+s*.194,.398+s*.03,.079,.165,0]
 return [.052+s*.168,.104+s*.028,.311,.113,s*.205]
}
// Heavy lid over the upper part of a large eye. Unit eye, before scaling.
export function eyelid(b,r,c,puff=1.05,cut=.13){
 const n=b.simple?8:16
 b.grid(n,b.simple?2:5,(u,v)=>{
  const a=u*PI*2,f=cut+(PI/2-cut)*v*.999
  return [r*1.19*sin(a)*cos(f),r*(1.36*sin(f)-.02),r*(.1+puff*cos(a)*cos(f))]
 },c,vinyl,{wrapX:true})
 b.tube(points(9,t=>[r*1.2*sin(PI*(t-.5)),r*(1.36*sin(cut)-.02),r*(.1+(puff+.03)*cos(PI*(t-.5)))]),points(9,t=>r*(.05+.055*sin(PI*t))),0x6b3410,vinyl,5)
}
function eyes(b,id,mood){
 const worried=mood==='worry',focus=mood==='focus',cheer=mood==='cheer'
 const iris=eyeColors[id],crab=id===2,root=id===1||id===3
 for(const s of sides){
  const [x,y,z,r,yaw]=socket(id,s)
  const closed=mood==='relief'||mood==='wink'&&s>0
  b.push(x,y,z,0,yaw,0,r,r,r)
  const level=focus?.82:1
  const forward=crab?.941:.649
  const color=crab?coral:root?0x783314:id===5?0x142352:id===8?0x6b3410:ink
  if(crab){
   b.oval(0,0,0,1.068,1.018,1.061,(u,v,p)=>p[2]>.008&&v<(closed?.42:.63)?0xfff5da:coral,vinyl,16,12)
  }
  if(closed){
   const h=crab?1.155:.369
   const stroke=crab?0x4c2024:color
   b.tube(points(11,t=>[(t-.5)*1.689,.04+.491*sin(PI*t),h-.203*(t-.5)**2]),
    [.066,.111,.131,.139,.139,.139,.139,.139,.13,.091,.052],stroke,vinyl,7)
   b.tube([[s*.803,.087,h-.041],[s*1.087,.259,h-.064]], [.09,.016],stroke,vinyl)
  }else{
   b.push(0,0,0,0,0,0,1,level,1)
   if(!crab){
    b.oval(0,.019,0,1.063,1.137,.508,color,vinyl,14,8)
    b.oval(0,-.013,.083,.964,1.043,.544,white,vinyl,14,8)
   }
   const radius=(crab?.597:root?.67:.862)*(worried?.923:1)
   const center=-s*(focus?.176:.087),cy=worried?.101:0
   b.oval(center,cy,forward,radius,radius*1.092,.337,(u,v)=>blend(iris,ink,min(1,v*1.507)),lens,14,8)
   b.oval(center,cy+.112,forward+.107,radius*.75,radius*.839,.309,ink,lens,10,6)
   if(cheer){
    sparkle(b,center,cy,forward+.44,radius*.92,0xffe334)
    sparkle(b,center-.193,cy+.252,forward+.459,radius*.434,0xfff9cf)
   }else{
    b.oval(center-.249,cy+.381,forward+.374,.209,.214,.101,0xfffdf5,lens,8,5)
    b.oval(center+.233,cy-.217,forward+.413,.104,.117,.058,0xffffff,lens,7,4)
    b.tube(points(7,t=>[center+radius*.741*cos(PI*(1.216+t*.571)),cy+radius*.888*sin(PI*(1.216+t*.571)),forward+.241]),.072,iris,lens,5)
   }
   b.pop()
  }
  // Tamago opens up for surprises only.
  if(id===8&&mood==='wink'&&!closed)eyelid(b,1,0xffd12e,1.22)
  // Distinct brows survive the same compressed field of view as the HUD.
  const z0=crab?1.343:focus?.926:.436
  if(focus){
   const upper=crab?coral:id===5?0x3c86e9:id===1?0xffb324:id===3?0xb3c639:id===8?0xffd12e:color
   b.push(0,0,0,0,0,s*.414)
   if(crab||root||id===5||id===8)b.oval(0,.691,z0-.145,1.094,.439,.193,upper,vinyl,12,7)
   b.tube([[-1.081,.402,z0-.071],[-.452,.349,z0+.066],[.451,.349,z0+.066],[1.081,.402,z0-.071]],
    [.068,.164,.164,.068],crab?ink:color,plush,7)
   b.pop()
  }else if(!closed){
   const ht=crab?.884:root?1.072:1.283
   b.tube(points(7,t=>[s*(t-.476)*1.467,ht+(worried?.288-.584*t:.034)+.19*sin(PI*t),z0-.087*t]),
    [.071,.096,.114,.124,.101,.078,.048],crab?ink:color,plush,6)
  }
  b.pop()
  if(worried&&s===1)tear(b,x+.539*r,y-.988*r,z+r*(crab?1.037:.599),crab?1.157:.979)
  if(cheer&&s===-1)sparkle(b,x-r*.944,y+.979*r,z+r*forward,.066,0xffd726)
 }
}
export function depth(id,x,y){
 if(id===6){
  const [a,b,r]=takoRing(y)
  return b+.95*sqrt(max(0,r*r-(x-a)**2))
 }
 if(id===7)return .55*sqrt(max(0,1-(x/.6)**2-(y/.545)**2))
 if(id===8)return .42*pow(max(0,1-eggSkin(x,y,0)),.2)
 if(id===9)return .335*pow(max(0,1-pow(riceEdge(x,y),3.4)),1/3.4)
 if(id===0)return .183+.021*sin(x*4)-.067*x*x
 if(id===4)return .693-.81*x*x
 if(id===5)return .523-.87*x*x-.924*max(0,.305-y)**2
 if(id===2)return .441-.579*(x-.021)**2-1.769*(y+.102)**2
 return .364-.091*y-.7*(x-.069)**2
}
export function mouth(b,id,mood){
 if(id===6){
  // Tako kisses, puffs and whistles instead of smiling.
  const [x,y]=[.018,-.142],r={worry:.047,focus:.04,relief:.058,wink:.054,cheer:.079}[mood]||.061
  const turn=mood==='wink'?-.42:mood==='focus'?.27:0
  return spout(b,x,y,depth(6,x,y)-.008,r,mood==='focus'?1.28:mood==='worry'?.78:1,turn)
 }
 const crab=id===2,shark=id===5,worried=mood==='worry',focused=mood==='focus'
 const x=[-.01,.052,.048,.052,0,0,0,0,.01,0][id],y=[-.136,-.054,-.087,-.054,-.132,.232,0,-.066,-.058,-.148][id]
 const w=(shark?.263:crab?.124:id===7?.074:id===8?.087:.108)*(worried?.606:focused?.963:mood==='cheer'?1.22:1)
 const h=(shark?.105:crab?.061:.068)*(focused?.595:1)
 const at=(u,v,offset=0)=>{
  const a=u*2-1,q=x+w*a,arc=sqrt(max(0,1-a*a))
  const roof=worried?arc:focused?.848-.66*a*a:.572+.331*a*a
  const floor=worried?-arc:focused?-.79:-1+1.704*a*a
  const Y=y+h*(roof*(1-v)+floor*v)
  return [q,Y,depth(id,q,Y)+offset]
 }
 b.grid(16,3,(u,v)=>at(u,1-v),0x532032,plush)
 if(id===7){
  // Fleshy lips around a small beak.
  for(const v of [0,1])b.tube(points(15,t=>at(t,v,.006)),points(15,t=>.008+.006*sin(PI*t)),0xff8f6e,vinyl,6)
 }else b.tube(points(17,t=>at(t,0,.002)),points(17,t=>.004+.007*sin(PI*t)),ink,vinyl,5)
 if(focused){
  b.grid(12,2,(u,v)=>at(.066+.868*u,.839-.648*v,.005),0xfff2d9,vinyl)
  b.tube([at(.5,.23,.008),at(.5,.82,.008)],.004,0x963b42,plush,4)
 }else{
  b.grid(9,3,(u,v)=>at(.19+.62*u,.985-.374*v*sin(PI*u),.006),peach,vinyl)
  if(id===7&&!worried)for(const s of sides)b.face([at(.5+s*.11-.085,.43,.009),at(.5+s*.11+.085,.43,.009),at(.5+s*.11+.1,.04,.009),at(.5+s*.11-.1,.04,.009)],0xfffbef,lens)
  if(shark&&!worried)for(let j=0;j<7;j++){
   const a=.146+j*.117
   b.face([at(a-.048,0,.009),at(a,.296,.009),at(a+.048,0,.009)],0xffffff,lens)
  }
 }
}
const expressionLibrary=new Map()
export function crewFaces(root,mat,id){
 if(!expressionLibrary.has(id))expressionLibrary.set(id,faceNames.map(mood=>{
  const b=new Sculpt(false,plush)
  eyes(b,id,mood)
  mouth(b,id,mood)
  const m=b.mesh(null,mat)
  m.name=mood
  m.userData.expression=true
  m.visible=false
  return m
 }))
 for(const proto of expressionLibrary.get(id)){
  const m=proto.clone()
  m.material=mat;root.add(m)
 }
}
export function setExpression(pet,expression){
 const u=pet.userData
 if(expression===u.mood||expression&&!u[expression])return
 if(u.mood)u[u.mood].visible=false
 if(expression)u[expression].visible=true
 if(u.voice)u.voice.visible=u.eyes.visible=!expression
 u.mood=expression
}
