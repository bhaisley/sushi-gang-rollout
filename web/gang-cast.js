// Ten original three-dimensional sculpts. Geometry is shared by all members of
// a cheering family, and the animated hero keeps separate eyes and hands.
import * as T from './vendor/three.module.js'
import {PI,TAU,Sculpt,group,material,tint,blend,white,blush,gold,neon,plush,vinyl,lens,chrome,enamel} from './gang-mesh.js'
import {crewFaces,rescueFace,setExpression,depth as skinZ,mouth,eyelid,faceSpot,eyeGap,takoRing,fuguSize,eggSkin,riceEdge,riceSkin} from './gang-faces.js'

const coral=0xff4b20, ruby=0xc72929, choco=0x31171e
const green=0x29982b, spring=0x59c136
const {sin,cos,abs,max,min,pow,sqrt}=Math
const signPow=(n,e)=>Math.sign(n)*pow(abs(n),e)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
const sides=[-1,1]
const h=(i)=>{let x=sin(i*8351.74+777)*1973.19;return x-Math.floor(x)}
const darkInk=0x160f21
const saturate=x=>min(1,max(0,x))
function ease(a,b,t){
 const v=saturate((t-a)/(b-a))
 return v*v*(3-2*v)
}

// Round irises use two highlights and a colored lower edge even on the small
// trackside figures. The eye group blinks independently of the face.
function happyFace(ctx,x,y,z,r,iris,depth,{gap=1.76,yaw=.175,brow=0,lid,cheek=1,say}={}){
 const b=ctx.body
 ctx.part('eyes',x,y,z,e=>{
  for(let s of sides){
   e.push(s*r*gap,0,0,0,s*yaw)
   if(!ctx.tiny){
    e.oval(0,.007,-.008,r*1.12,r*1.31,r*.535,darkInk,vinyl,14,8)
    e.oval(0,-.003,.008,r*1.014,r*1.17,r*.534,white,vinyl,12,7)
    e.oval(0,.005,.025,r*.885,r*1.117,r*.53,(u,v)=>blend(iris,darkInk,Math.min(1,pow(v,1.35)*1.71)),lens,14,8)
   }else e.oval(0,.01,.017,r*1.065,r*1.278,r*.55,darkInk,vinyl,10,6)
   e.oval(.002,r*.138,.05,r*.637,r*.84,r*.42,ctx.tiny?0x16284b:0x101226,lens)
   e.oval(-r*.29,r*.53,.049+r*.34,r*.257,r*.276,r*.156,0xffffff,lens,8,5)
   if(!ctx.tiny)e.oval(r*.4,-r*.341,.053+r*.3,r*.115,r*.147,r*.12,0xfffdf5,lens,6,4)
   if(!ctx.tiny)e.arc(0,-.001,.033+r*.327,r*.77,.011,iris,lens,PI*1.27,PI*1.73,7)
   if(lid)eyelid(e,r,lid)
   e.pop()
   if(!ctx.tiny)e.tube(seq(7,t=>[s*r*(gap-.5+t*.98),r*(1.84+.21*sin(t*PI)+brow*(t-.5)),.008]).map(p=>say?[p[0],p[1],depth(x+p[0],y+p[1])-z+.009]:p),[.01,.019,.022,.023,.023,.016,.007],darkInk)
  }
 })
 for(let s of sides){
  const q=x+s*r*(gap+.78),d=depth(q,y-r*1.066)
  b.push(q,y-r*1.066,d,0,s*(yaw+.134))
  b.oval(0,0,0,r*.82*cheek,r*.45*cheek,.034,blush,plush)
  b.oval(s*.013,.011,.03,.017,.016,.011,white,vinyl,6,4)
  b.pop()
 }
 if(ctx.crew)return
 // Open smile with raised corners.
 const voice=ctx.voice||b
 if(say)return say(voice)
 const smile=(t,q)=>{
  const top=.553+.103*sin(PI*t),bottom=.589+1.026*pow(max(0,sin(PI*t)),.52)
  const a=x+r*1.478*(t-.5)
  return [a,y-r*(top+(bottom-top)*q),depth(a)+.02]
 }
 voice.grid(ctx.tiny?6:12,ctx.tiny?1:3,(u,v)=>smile(u,1-v),0x541b24)
 if(ctx.tiny)return
 voice.grid(8,3,(u,v)=>{
  const a=smile(.18+.64*u,.997-v*.364*sin(PI*u))
  a[2]+=.004;return a
 },0xff7b81)
 voice.tube(seq(12,t=>smile(t,0)),.008,darkInk,plush,4)
}
function knowingEye(e,x,y,z,a,sclera,upper,r,depth=1){
 e.push(x,y,z,0,0,a,1,1,depth)
 e.oval(0,-.006,-.004,r*1.027,r*.935,r*.81,choco,vinyl,14,8)
 e.oval(0,-.013,.006,r*.959,r*.824,r*.849,sclera,vinyl,14,8)
 e.oval(r*.297,-r*.137,r*.61,r*.41,r*.564,r*.267,0x402025,lens)
 e.oval(r*.314,-r*.174,r*.737,r*.268,r*.34,r*.181,0x1a1220,lens)
 e.oval(r*.408,-r*.174,r*.89,r*.088,r*.095,r*.069,white,lens,6,4)
 // Inclined, sculpted brow caps shade the upper half of each eye.
 e.grid(e.simple?8:16,e.simple?3:6,(u,v)=>{
  const t=TAU*u,f=PI*.499*v
  return [r*1.08*sin(t)*cos(f),r*sin(f),r*1.133*cos(t)*cos(f)]
 },upper,vinyl,{wrapX:true})
 e.tube(seq(9,t=>[r*1.074*sin(PI*(t-.5)),0,r*1.14*cos(PI*(t-.5))]),r*.087,0x4a1c20,vinyl,5)
 e.pop()
}
// A shallow molded brow area sits between the diagonally rising folds.
const faceZ=(x,y)=>.349-.091*y-.7*(x-.069)**2
function slyFace(ctx,x,y,r,cap){
 const z=faceZ(x,y)
 ctx.part('eyes',x,y,z,e=>{
  knowingEye(e,-r*1.42,-.027,-.026,-.085,0xffebc7,cap,r,.644)
  knowingEye(e, r*1.38, .045,-.033,.45,0xffebc7,cap,r,.644)
  e.tube([[-.252,.08,-.016],[-.148,.071,.018],[-.05,.054,.022]], [.009,.016,.012],0x5f2b0d)
  e.tube([[.051,.123,.012],[.157,.193,.006],[.239,.162,-.029]],[.013,.019,.008],0x5f2b0d)
 })
 const b=ctx.body
 if(!ctx.crew)(ctx.voice||b).tube(seq(10,t=>{
  const a=x-.086+.19*t,v=y-.145+.09*t-.044*sin(PI*t)
  return [a,v,faceZ(a,v)+.008]
 }),[.007,.011,.011,.012,.012,.013,.012,.012,.011,.006],choco)
 for(let s of sides)for(let j=0;j<2;j++){
  let q=x+s*(.231+.049*j),v=y-.221+.019*j+(s>0?.078:0),a=q-s*.039
  b.rod([q,v,faceZ(q,v)+.008],[a,v+.068,faceZ(a,v+.068)+.008],.015,neon,vinyl,6)
 }
}
function beanFeet(b,c,x=.29,y=-.71,z=.09){
 for(let s of sides)b.push(s*x,y,z,0,s*.42).oval(0,0,0,.132,.092,.191,c,vinyl).pop()
}

// Nori is a thick folded sheet. A double-sided scalloped rim and raised,
// irregular veins keep the leafy curl identifiable from the chase camera.
function nori(ctx){
 const b=ctx.body
 const f=(u,v,side)=>{
  const X=2*u-1,Y=2*v-1,x=X*(.427+.032*sin(23*v+.4*X)+.019*sin(v*41+X*2)+.04*Y*Y)
  const edge=pow(abs(X),4),top=pow(abs(Y),4)
  const y=.649*Y+.047+.038*top*sin(18*u+v*2.4)+.011*sin(11*u+7*v)
  const ridge=.042*sin(21*u+3*sin(v*8))+.026*cos(33*u-5*v)
  const z=side*(.16-.072*edge-.055*top+.018*cos(5*v))+.052*edge*sin(33*v+2*X)+ridge*max(edge,top)+.025*sin(x*4)
  return [x,y,z]
 }
 const nx=ctx.tiny?11:28,ny=ctx.tiny?14:37
 for(let side of sides){
  const leafTone=(u,v)=>{
   const band=sin(19*u+sin(9*v)*1.82)+.32*sin(53*u-v*22)
   return tint(blend(0x0c5628,0x36aa22,.48+.324*band+.138*cos(v*8)),1.05+.18*cos(64*u-9*v)+.14*sin(53*v))
  }
  b.grid(nx,ny,(u,v)=>f(u,v,side),leafTone,plush,{reverse:side<0})
  b.grid(nx,1,(u,v)=>f(u,side>0?1:0,1-2*v),0x147924,plush,{reverse:side<0})
  b.grid(ny,1,(u,v)=>f(side>0?1:0,u,1-2*v),0x147924,plush,{reverse:side>0})
  for(let edge of [0,1]){
   b.tube(seq(ny+1,t=>f(edge,t,side)),.027,side>0?0x93d939:0x45ae26,vinyl,4)
   b.tube(seq(nx+1,t=>f(t,edge,side)),.03,edge?0xc8f046:0x64b92f,vinyl,4)
  }
 }
 for(let s of sides){
  const end=f(s>0?1:0,.994,1)
  if(!ctx.tiny)b.tube(seq(16,t=>[end[0]-s*(.041-.043*cos(TAU*t)),end[1]+.055*sin(t*PI)-.038*t,end[2]+.046*sin(TAU*t)]),seq(16,t=>.041-t*.024),0x96ca32)
  if(!ctx.tiny)for(let j=0;j<2;j++){
   const path=seq(8,t=>f(.5+s*(.097+.121*j+.013*sin(t*8)),.733+t*.246,1))
   b.tube(path,.008,j?0x459c23:0x75be26,plush,4)
  }
  if(!ctx.tiny)for(let j=0;j<2;j++){
   const x=.5+s*(.195+j*.097)
   b.tube(seq(14,t=>{const [a,d,e]=f(x+.03*sin(t*11),t,-1);return [a,d,e-.006]}),.011,j?0x88cc20:0x14802c,plush,4)
  }
  ctx.part(s<0?'left':'right',s*.424,-.16,.009,a=>{
   a.push(.119*s,.041,.018,0,0,-s*.779)
   a.oval(0,0,0,.091,.169,.086,green)
   a.oval(.015,0,.051,.062,.126,.04,spring)
   a.pop()
  })
 }
 happyFace(ctx,-.01,.005,.172,.115,0x3ad83c,x=>.161+.021*sin(x*4)-.067*x*x)
 if(!ctx.driving)beanFeet(b,green,.229)
}
function tail(b){
 for(let j=-1;j<=1;j++){
  b.push(j*.05,.039,0,0,0,.53*j)
  b.oval(0,.168,0,.085,.185,.077,coral,vinyl,12,7)
  b.oval(-.025,.225,.061,.016,.081,.009,0xffb279,vinyl,6,5)
  b.pop()
 }
 b.oval(0,.033,0,.137,.093,.106,ruby)
 b.oval(0,.074,0,.119,.077,.108,coral)
}
function heartLeaf(b){
 // A radial fan with a high midrib and lowered tips.
 const at=(u,r)=>{
  const a=u*TAU,e=sin(a)
  return [.433*r*e**3,.383*r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16,.083*(1-r*r)+.027*sin(7*a)*r*r-.051*abs(e)*r+.007*r*sin(a*19)]
 }
 const count=b.simple?14:40
 for(let s of sides)b.grid(count,b.simple?3:6,(u,v)=>{
  const [x,y,z]=at(u,.002+.998*v);return [x,y,z+.009*s]
 },(u,v)=>tint(blend(0x0f5f21,0x659c21,1-v),1.03+.19*sin(u*88+v)),plush,{wrapX:true,reverse:s<0})
 b.tube(seq(count+1,t=>at(t,1)),.012,0x67962a,plush,4)
 for(let side of sides){
  b.tube(seq(10,t=>{let [x,y,z]=at(.5,t);return [x,y,z+.013*side]}),.013,0xc6d840,plush,4)
  if(!b.simple)for(let u of [.10,.19,.29,.395,.61,.71,.81,.9]){
   const branch=(t,w=0)=>{
    const [x,y,z]=at(u+.022*sin(PI*t)+w,t*.963)
    return [x,y,z+.016*side]
   }
   b.tube(seq(8,t=>branch(t)),seq(8,t=>.009-.007*t),0x94bd38,plush,4)
   if(side>0)for(let j=1;j<=3;j++){
    b.tube(seq(5,t=>branch(.11+j*.16+t*.31,.034*t)),[.004,.004,.003,.002,.001],0x72af41,plush,3)
   }
  }
 }
}
function rootShape(ctx,ebi){
 const b=ctx.body,skin=ebi?0xfba920:0xa8ba30,shine=ebi?0xffd067:0xcadd45
 const rib=(a,v)=>{
  const phase=(ebi?10:9)*PI*v+1.45-1.54*sin(a)+.421*sin(5*a+v*21)+.19*sin(10*a+v*15)
  return pow(.5+.5*sin(phase),ebi?2.74:1.69)
 }
 const point=(u,v)=>{
  const a=TAU*u,phase=sin(4*a+3*v),crest=rib(a,v)
  const fall=sqrt(max(0,1-max(0,1-v/.126,(v-.842)/.158)**2))
  const y=-.633+1.147*v+.016*phase*fall
  const grain=ebi?.016*sin(16*a+v*9)+.013*cos(19*a-v*57):.003*cos(a*9)
  const r=(.452-.236*v+(ebi?.082:.062)*crest+grain)*fall
  const x=.367*v-.169+r*sin(a),z=r*cos(a)*.977
  // Wrap the face onto the crown without flattening the irregular back.
  const offset=x-.05,diagonal=y-.242*offset
  const mask=ease(.025,.172,z)*ease(.396,.242,abs(offset))*ease(-.193,-.072,diagonal)*ease(.362,.257,diagonal)
  return [x,y,z+(faceZ(x,y)-z)*mask]
 }
 b.grid(ctx.tiny?16:ebi?44:34,ctx.tiny?18:41,point,(u,v,p)=>{
  const f=.64+.53*rib(u*TAU,v)
  const face=ease(.256,.379,p[2])*ease(.29,.11,abs(p[1]-.104))
  return tint(skin,f+(1.05-f)*face+.061*sin(90*u+v*8))
 },plush,{wrapX:true})
 // Battered crags or knuckles along the successive root folds.
 for(let j=0;j<(ctx.tiny?15:ebi?86:44);j++){
  let u=h(j+11)*.996,v=.065+h(j+54)*.906
  if(v>.319&&v<.844&&(u<.196||u>.804))continue
  const [x,y,z]=point(u,v)
  const r=ebi?.018+.031*h(j):.014+.014*h(j)
  b.oval(x,y,z,r,r*(ebi?.88:.73),r*.89,j%3===1?shine:skin,plush,6,4)
 }
 if(!ctx.driving)for(let a of sides){
  b.rod([a*.181-.135,-.514,.032],[a*.30-.069,-.713,.062],.102,skin,plush,9,.079)
  b.push(a*.30-.069,-.711,.06,0,a*.417)
  b.oval(0,0,0,.142,.094,.162,skin)
  b.pop()
 }
 slyFace(ctx,.052,.101,.119,skin)
 if(ebi){
  ctx.part('crest',.189,.46,-.018,o=>{
   o.push(0,0,0,0,0,-.467);tail(o);o.pop()
  })
  ctx.part('left',-.351,-.156,.15,a=>{
   a.oval(-.093,-.053,.166,.107,.103,.207,skin);a.rod([.021,0,.026],[-.093,-.059,.314],.097,skin)
   a.oval(-.086,-.073,.359,.067,.069,.063,skin)
  })
  ctx.part('cup',-.331,-.144,.463,a=>{
   a.rod([0,-.138,0],[0,0,0],.063,0x142b34,enamel,14,.12)
   a.rod([0,0,0],[0,.012,0],.122,0x2ba3aa,enamel,14,.116)
   a.rod([0,.011,0],[0,.021,0],.096,0x31141a,[.32,.03],14)
   if(!ctx.tiny){
    a.oval(.023,.023,.032,.026,.004,.013,0xffcf74,lens,8,5)
    a.oval(-.023,.023,-.057,.011,.004,.008,0xffcf74,lens,6,4)
   }
  })
 }else{
  ctx.part('crest',.174,.427,-.02,l=>{
   l.tube([[0,0,0],[.004,.124,0],[-.037,.195,0],[-.119,.259,.028],[-.221,.281,.057],[-.313,.233,.098]], [.079,.057,.049,.048,.042,.047],0x509631,plush,9)
   l.push(.077,.108,.004,0,0,-.6).oval(0,0,0,.046,.081,.047,0x6fbc39).pop()
   l.push(-.304,.267,.144,-.36,.116,-.28,.922,.918,.91)
   heartLeaf(l)
   l.pop()
  })
  ctx.part('left',-.301,-.145,.143,a=>{
   a.rod([-.004,0,0],[-.163,.061,.227],.075,skin)
   a.oval(-.163,.061,.227,.106,.107,.104,skin)
   a.rod([-.163,.061,.227],[-.214,.207,.26],.054,skin)
   a.oval(-.214,.207,.26,.054,.061,.059,shine)
   a.oval(-.093,.091,.304,.065,.041,.071,shine)
  })
 }
 ctx.part('right',.293,-.069,.03,a=>{
  a.tube([[0,0,0],[.117,-.059,.062],[.143,-.118,.121],[.09,-.194,.193]],.072,skin)
  a.oval(.086,-.194,.202,.091,.085,.101,skin)
 })
}
function sweep(a,points,widths,density,c){
 if(a.simple){a.tube(points,widths,c,vinyl,9);return}
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const n=(points.length-1)*density+1
 const shape=seq(n,t=>curve.getPoint(t).toArray())
 const radii=seq(n,t=>{
  const k=t*(widths.length-1),i=Math.floor(k)
  return widths[i]+((widths[i+1]??widths[i])-widths[i])*(k-i)
 })
 a.tube(shape,radii,c,vinyl,12)
}
function thumb(a){
 sweep(a,[[-.094,.078,0],[.041,.121,.044],[.104,.213,.069],[.134,.325,.059],[.102,.463,.044]], [.137,.148,.123,.088,.009],3,coral)
}
function pincer(a,small=false){
 // Full pincers have a rigid crescent and a blunt, hinged second jaw.
 a.oval(-.013,.099,.011,.201,.194,.161,coral,vinyl,14,8)
 sweep(a,[[-.02,.08,0],[-.142,.122,.003],[-.211,.233,.005],[-.244,.36,.019],[-.21,.524,.035],[-.131,.651,.034],[-.019,.736,.023],[.064,.733,.014]],
  [.137,.17,.174,.152,.128,.095,.058,.009],2,small?ruby:coral)
 if(a.simple||small)thumb(a)
 if(!a.simple){
  for(let [x,y] of [[-.068,.323],[-.086,.45],[-.048,.551],[.003,.64]])a.oval(x,y,.026,.038,.051,.054,ruby,vinyl,8,5)
  a.tube([[-.31,.237,.133],[-.314,.37,.151],[-.293,.484,.131],[-.202,.609,.102],[-.115,.688,.089]], [.009,.018,.017,.012,.002],0xff925e)
 }
}
function kani(ctx){
 const b=ctx.body
 // Six tapered, bent legs emerging from the segmented cream belly.
 if(!ctx.driving)for(let s of sides)for(let j=0;j<3;j++){
  const z=(j-1)*.21,x=s*(.52-j*.115)
  const knee=[x*1.32,-.371-.023*j,z+.048]
  b.tube([[x*.68,-.288,z],knee,[x*1.44,-.477,z+.105],[x*1.521,-.562,z+.15],[x*1.541,-.678,z+.163],[x*1.473,-.797,z+.175]], [.095,.091,.112,.081,.048,.007],coral,vinyl,8)
  b.oval(...knee,.093,.087,.087,ruby,vinyl,8,6)
  if(!ctx.tiny)b.tube([[x*1.398,-.437,z+.176],[x*1.443,-.491,z+.224],[x*1.494,-.581,z+.233],[x*1.504,-.68,z+.206]], [.008,.015,.011,.003],0xff9e62)
 }
 b.oval(.033,-.239,0,.553,.331,.401,0xffd393,plush,18,10)
 for(let j=-1;j<=1;j++)b.oval(.04+j*.173,-.286,.266-.048*abs(j),.14,.211,.143,0xffe0ad,vinyl)
 b.oval(.021,-.102,-.02,.607,.236,.446,coral,vinyl,20,10)
 for(let s of sides){
  const x=.043+s*.194,eyeY=s<0?.366:.428
  b.rod([x*.75,-.005,.061],[x,eyeY,.065],.058,ruby,vinyl,8,.038)
  b.oval(x*.73,.057,.069,.103,.061,.093,coral)
  for(let j=0;j<2;j++){
   let a=.32+.062*j
   b.rod([s*a+.021,-.092,.355-j*.038],[s*(a-.073)+.021,.024,.321-j*.029],.021,neon,vinyl,6)
  }
 }
 ctx.part('eyes',.043,.379,.072,e=>{
  knowingEye(e,-.194,-.008,.017,-.18,0xffffdf,coral,.168)
  knowingEye(e,.194,.049,.021,.414,0xffffdf,coral,.168)
 })
 if(!ctx.crew)(ctx.voice||b).tube(seq(10,t=>[-.041+t*.18,-.051+.02*t-.028*sin(PI*t),.427]),.012,choco)
 const claw=ctx.part('left',-.411,-.183,.16,a=>{
  a.oval(-.097,.061,.07,.168,.176,.142,ruby)
  a.push(-.197,.094,.097,-.075,0,-.178,1.089,1.086,1.081)
  pincer(a)
  a.pop()
 })
 if(claw){
  const finger=new Sculpt()
  thumb(finger)
  const jaw=finger.mesh(claw,claw.material)
  jaw.name='jaw'
  jaw.position.set(-.197,.094,.097)
  jaw.rotation.set(-.075,0,-.178,'YXZ')
  jaw.scale.set(1.089,1.086,1.081)
 }
 ctx.part('right',.46,-.159,.02,a=>{
  a.tube([[0,0,0],[.134,-.022,.024],[.219,-.131,.131]],.079,ruby)
  a.push(.229,-.137,.147,-.245,.2,-2.648,.57,.494,.611);pincer(a,true);a.pop()
 })
}
function crabCharm(o){
 o.arc(0,.103,0,.063,.014,gold,chrome,0,TAU,12)
 o.oval(0,-.033,0,.079,.067,.053,coral)
 for(let s of sides){
  o.oval(s*.097,.007,0,.038,.043,.031,coral)
  o.oval(s*.03,-.014,.049,.01,.013,.007,darkInk)
  o.rod([s*.049,-.047,0],[s*.102,-.093,0],.017,coral,vinyl,5)
  if(!o.simple)o.rod([s*.038,-.069,0],[s*.053,-.107,0],.013,coral,vinyl,5)
 }
}
function fillings(b){
 // A domed cut with a curved rind. Continue the fine bands over the crown
 // so the salmon remains easy to recognize from the chase view.
 b.push(-.095,.612,.04,0,.26)
 if(b.simple){
  b.box(0,0,0,.504,.074,.537,0xff6b2c,.032,vinyl)
  for(let j=-1;j<=1;j++)b.push(0,.038,.13*j,0,.26)
    .box(0,0,0,.408,.011,.029,0xffc075).pop()
 }else{
  const salmon=(x,z)=>[x,.055-.216*x*x-.231*z*z+.002*sin(19*x+7*z),z]
  const cut=a=>[.27*signPow(sin(a),.541),.26*signPow(cos(a),.56)]
  b.grid(28,5,(u,v)=>{
   const [x,z]=cut(u*TAU),q=1-.999*v
   return salmon(x*q,z*q)
  },(u,v,a)=>tint(0xff6923,.92+.13*sin(a[0]*39-a[2]*8)),vinyl,{wrapX:true})
  b.grid(28,3,(u,v)=>{
   const [x,z]=cut(u*TAU),q=.945+.055*sin(v*PI*.536)
   const y=salmon(x,z)[1]
   return [q*x,y-(1-v)*.106,q*z]
  },(u,v)=>blend(0xc53326,0xff7329,v),vinyl,{wrapX:true})
  for(let j=-1;j<=1;j++)b.grid(15,2,(u,v)=>{
   const x=(u-.5)*(.497-abs(j)*.055)
   const z=.124*j+.093-.192*u+.031*sin(4*u+j*.45)+(.5-v)*(.021+.009*cos(5*u+j))
   const p=salmon(x,z)
   p[1]+=.003
   return p
  },0xffcb8a,vinyl)
 }
 b.pop()
 // Dark avocado skin, green flesh, pale yellow core.
 b.push(.226,.606,-.032,0,.142)
 b.box(.016,0,0,.17,.112,.476,0x4a881d,.034,plush)
 b.box(-.01,.036,0,.156,.078,.442,0x91cd33,.026,plush)
 b.box(-.047,.054,0,.093,.05,.38,0xd4ed68,.018,plush)
 b.pop()
}
function maki(ctx){
 const b=ctx.body
 // The toasted wrap folds over itself on the back of the roll. Break up
 // the large cylindrical highlight with small ridges under the paper grain.
 const rings=[[-.689,.514],[-.664,.608],[-.59,.651],[-.505,.661]]
 if(!ctx.tiny)for(let i=1;i<13;i++)rings.push([-.505+i*.076,.661])
 rings.push([.483,.661],[.556,.651],[.598,.623],[.601,.599],[.512,.595])
 const wrap=(a,y,r)=>{
  const mask=max(0,.26-.74*cos(a))*ease(.57,.47,abs(y))
  const seam=a-PI-.438+.182*y
  const overlap=max(0,1-abs(seam)*11)
  const crinkle=.009*sin(17*a+y*13)+.005*cos(29*a+sin(y*16))+.004*sin(47*a+y*56)
  return r+mask*(crinkle+.025*overlap)
 }
 b.grid(ctx.tiny?14:36,rings.length-1,(u,v)=>{
  const [y,r]=rings[Math.round(v*(rings.length-1))]
  const a=u*TAU,w=wrap(a,y,r)
  return [w*sin(a),y,w*.925*cos(a)]
 },(u,v)=>tint(0x201e29,1+.196*sin(56*u+v*7)+.183*cos(v*35+u*19)),plush,{wrapX:true,tileX:3})
 if(!ctx.tiny)for(let j=0;j<17;j++){
  const angle=h(j+14)*4.65+.819,y=-.45+.79*h(j+61)
  b.tube(seq(4,t=>{
   const a=angle+.009*sin(t*9+j)+t*.059
   const z=y+t*(.073+.074*h(j+7)),r=wrap(a,z,.663)
   return [r*sin(a),z,r*.929*cos(a)]
  }),[.004,.013,.009,.003],j%4?0x353143:0x171728,plush,3)
 }
 b.rod([0,-.691,0],[0,-.61,0],.57,darkInk,plush,14)
 b.push(0,0,0,0,0,0,1,1,.924)
 b.rod([0,.513,0],[0,.588,0],.607,white,plush,24)
 for(let j=0;j<(ctx.tiny?12:55);j++){
  const a=j*TAU/(ctx.tiny?12:55),r=.468+.051*cos(a*22)
  b.push(r*sin(a),.585,.978*r*cos(a),0,a+.67*sin(j))
  b.oval(0,0,0,.051,.027,.095,blend(white,0xe9d8bd,h(j)*.71),plush,6,4)
  b.pop()
 }
 fillings(b)
 b.pop()
 // Inlaid rice panel wraps the cylinder rather than floating in front.
 b.grid(ctx.tiny?18:32,4,(u,v)=>{
  const a=u*TAU,q=.001+.999*v
  const x=.538*signPow(sin(a),.686)*q,y=.311*signPow(cos(a),.639)*q
  return [x,y+.011,.61*Math.sqrt(max(.008,1-x*x/.447))+.034+.025*(1-q*q)]
 },white,plush,{wrapX:true})
 happyFace(ctx,0,.028,.6,.118,0x158af1,x=>.674-.81*x*x)
 b.rod([0,-.24,.627],[0,-.379,.649],.016,gold,chrome,6)
 b.oval(0,-.292,.662,.023,.023,.019,gold,chrome,8,5)
 b.rod([0,-.476,.613],[0,-.476,.659],.143,0x171929,enamel,16)
 b.arc(0,-.476,.663,.142,.017,gold,chrome)
 for(let s of sides)b.tube([[s*.061,-.443,.668],[s*.104,-.473,.67],[s*.061,-.509,.672]],.009,white)
 b.rod([-.017,-.536,.672],[.017,-.413,.672],.009,white)
 for(let s of sides){
  ctx.part(s<0?'left':'right',s*.578,-.136,.043,a=>{
   a.oval(s*.071,.013,.023,.146,.144,.146,0x1a1622,plush)
   a.oval(s*.145,.013,.083,.103,.119,.13,white,plush)
  })
 }
 b.rod([.549,.461,.281],[.716,.456,.233],.023,gold,chrome,7)
 ctx.part('crest',.699,.453,.234,a=>{
  a.push(.031,-.205,.006,0,.421,0,1.238,1.215,1.184)
  crabCharm(a)
  a.pop()
 })
 if(!ctx.driving)beanFeet(b,0x1b1527,.312,-.736,.269)
}

function same(ctx){
 const b=ctx.body,blue=0x3475d9,ocean=0x2353ae,sky=0x68aff8,navy=0x151f53,indigo=0x67299f,ice=0xe9f4ff
 const garment=0xf7f7ff,fold=0xbccbe6
 // Broad head and blunt, upturned snout. The saddle of the gills wraps
 // behind the cheeks, leaving a clear blue silhouette in profile.
 b.oval(0,.353,-.043,.448,.343,.384,(u,v)=>blend(ocean,sky,.13+.76*v),vinyl,24,14)
 b.oval(0,.289,.102,.447,.26,.347,ice,plush,20,12)
 b.oval(0,.411,.194,.37,.177,.276,blue,vinyl,18,10)
 b.oval(0,.315,.251,.399,.141,.253,ice,vinyl,22,11)
 const mouth=(x,y)=>[x,.272+.092*(x/.30)**2-y*(.14-.12*(x/.30)**2),.519-.945*x*x-.059*y*y]
 const voice=ctx.voice||b
 if(!ctx.crew)voice.grid(16,5,(u,v)=>mouth((u-.5)*.593,1-v),0x531c32,plush)
 if(!ctx.crew)voice.tube(seq(17,t=>mouth((t-.5)*.597,0)),seq(17,t=>.006+.008*sin(PI*t)),0x33192c)
 if(!ctx.crew)voice.grid(9,4,(u,v)=>{
  const x=(u-.5)*.29
  const p=mouth(x,1-v*.35*(1-(x/.151)**2))
  p[2]+=.009;return p
 },0xff7379,vinyl)
 if(!ctx.crew)for(let j=-3;j<=3;j++){
  const x=j*.072
  const line=(dx,y)=>{let v=mouth(x+dx,y);v[2]+=.009;return v}
  voice.face([line(-.033,0),line(0,.279+(j%2?0:.092)),line(.033,0)],0xffffff,lens)
 }
 for(let s of sides){
  b.oval(s*.072,.399,.462,.014,.011,.011,navy,vinyl,7,4)
  for(let j=0;j<3;j++){
   b.tube(seq(6,t=>{
    const a=.862+j*.163+.103*sin(PI*t),y=.256+.141*t+.027*j
    const k=sqrt(1-((y-.289)/.26)**2)
    return [s*k*.454*sin(a),y,.102+k*.35*cos(a)]
   }),[.005,.012,.013,.012,.009,.004],navy,vinyl,5)
  }
 }
 ctx.part('eyes',0,.489,.344,e=>{
  for(let s of sides){
   e.push(s*.194,0,0,0,s*.51,s*.093)
   e.oval(0,.001,.007,.101,.111,.064,0x183570,lens)
   e.oval(0,-.011,.023,.093,.093,.066,0xfdfdff,lens)
   e.oval(-s*.016,-.019,.063,.06,.076,.049,0x0872d1,lens)
   e.oval(-s*.022,-.018,.084,.043,.056,.042,navy,lens)
   e.oval(-s*.024-.015,.014,.12,.015,.016,.012,0xfcfeff,lens,6,4)
   e.tube([[-s*.103,.013,.081],[-s*.046,.051,.082],[s*.039,.095,.052],[s*.097,.081,.014]],[.012,.021,.017,.005],navy)
   e.pop()
  }
 })
 // Oversized swept dorsal fin and the forked tail.
 ctx.part('crest',-.066,.519,-.256,f=>{
  f.tube([[-.025,-.016,0],[-.104,.08,-.043],[-.227,.184,-.119],[-.36,.248,-.193],[-.501,.253,-.221],[-.606,.214,-.244]],
   [.204,.205,.165,.112,.054,.004],blue,vinyl,14)
  f.tube([[-.141,.244,-.058],[-.285,.309,-.097],[-.401,.323,-.157],[-.57,.251,-.218]],[.012,.019,.016,.002],sky)
 })
 b.tube([[0,-.197,-.086],[-.199,-.245,-.255],[-.421,-.248,-.394],[-.575,-.209,-.406]],[.134,.124,.097,.089],blue,vinyl,10)
 for(let s of sides)b.tube([[-.542,-.214,-.41],[-.61,-.209+s*.084,-.415],[-.673,-.204+s*.143,-.422],[-.754,-.19+s*.191,-.428],[-.807,-.188+s*.207,-.431]],[.077,.084,.053,.031,.003],blue,vinyl,8)
 // Double-wrapped dogi with lavender seam, belt knot and hanging ends.
 b.rod([0,-.407,0],[0,.109,0],.293,garment,plush,16,.25)
 b.oval(0,-.001,0,.314,.173,.236,garment,plush,14,8)
 for(let s of sides){
  b.push(s*.123,-.088,.216+s*.015,0,0,s*(-.72))
  b.box(0,0,0,.11,.411,.094,fold,.023,plush)
  b.box(-s*.017,0,.014,.106,.413,.094,ice,.021,plush)
  b.pop()
  if(ctx.driving)continue
  const x=.39*s
  b.rod([s*.115,-.33,0],[s*.378,-.626,.055],.144,garment,plush,12,.163)
  b.rod([s*.354,-.6,.049],[x,-.653,.064],.175,fold,plush,12,.163)
  b.oval(x,-.699,.102,.151,.097,.153,blue)
  for(let j=-1;j<=1;j++)b.oval(x+.082*j,-.741,.197,.052,.053,.076,ice)
 }
 b.rod([0,-.288,0],[0,-.187,0],.294,indigo,plush,18,.287)
 b.box(.044,-.238,.286,.138,.114,.08,indigo,.025,plush)
 for(let s of sides)b.push(.037+s*.086,-.381,.306,-.123,0,s*.33)
      .box(0,0,0,.091,.298,.046,indigo,.011,plush)
      .box(0,-.121,.023,.092,.019,.005,0x934ccf,.002,plush).pop()
 for(let s of sides)ctx.part(s<0?'left':'right',s*.246,.019,.024,a=>{
  const target=[s*(s<0?.158:.205),s<0?.056:.096,s<0?.421:.189]
  const cuff=target.map(v=>v*.643),sleeve=target.map(v=>v*.765)
  a.rod([0,0,0],cuff,.124,garment,plush,12,.153)
  a.rod(cuff,sleeve,.161,fold,plush,12,.16)
  a.rod(sleeve,target,.143,blue,vinyl,12,.121)
  a.oval(...target,.134,.127,.124,blue)
  for(let j=-1;j<=1;j++){
    a.oval(target[0]+.061*j,target[1]+.033,target[2]+.076,.044,.065,.054,blue,vinyl,8,5)
  }
  a.oval(target[0]-s*.081,target[1]-.041,target[2]+.074,.071,.052,.048,sky)
 })
}

// The second table: an octopus, a pufferfish, an omelette and a rice ball.
// Their belts, bands and grains are laid on the skins shared with the faces.
const takoSkin=0xd46cec, fuguFin=0xffc940, riceWhite=0xf7f0f3, noriInk=0x1d2a25
const sucker=0xffc9e9
function tentacle(b,points,thick,tip,out,cups=8,c=takoSkin){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const n=b.simple?points.length+1:15,rad=t=>thick+(tip-thick)*pow(t,1.18)
 b.tube(seq(n,t=>curve.getPoint(t).toArray()),seq(n,rad),c,plush,8)
 b.oval(...points.at(-1),tip*1.03,tip*1.03,tip*1.03,c,plush,7,5)
 b.oval(...points[0],thick*1.02,thick*1.02,thick*1.02,c,plush,8,5)
 if(b.simple)return
 // Suckers follow the inside of each curl.
 const side=new T.Vector3(...out),bend=new T.Vector3(),way=new T.Vector3()
 for(let j=0;j<cups;j++){
  const t=.24+.71*j/(cups-1),r=rad(t),p=curve.getPoint(t)
  curve.getTangent(t,way)
  bend.copy(curve.getTangent(min(1,t+.07))).sub(curve.getTangent(max(0,t-.07))).addScaledVector(side,.26)
  bend.addScaledVector(way,-bend.dot(way)).normalize()
  p.addScaledVector(bend,r*.84)
  b.oval(p.x,p.y,p.z,r*.53,r*.53,r*.53,sucker,vinyl,6,4)
 }
}
function tako(ctx){
 const b=ctx.body
 const at=(a,y,w=0)=>{
  const [x,z,r]=takoRing(y)
  return [x+(r+w)*sin(a),y,z+.95*(r+w)*cos(a)]
 }
 const shade=y=>blend(0xf583d2,0xa24be6,saturate((y+.34)/.86))
 b.grid(ctx.tiny?14:34,ctx.tiny?9:22,(u,v)=>{
  const k=v<.5?1.2*v:.6+.4*sin((v-.5)*PI)
  return at(u*TAU,-.42+1.2*min(k,.99999))
 },(u,v,p)=>tint(shade(p[1]),1+.05*sin(u*38+v*9)),vinyl,{wrapX:true})
 b.oval(-.017,-.415,-.01,.357,.13,.34,0xf583d2,plush,18,6)
 // Freckles cluster over the crown, where the chase camera sees them.
 const freckles=[[2.75,.5,.082],[3.5,.44,.058],[2.35,.35,.05],[3.16,.16,.071],[3.82,.19,.05],[2.5,.08,.045],[4.5,.47,.06],[1.45,.5,.052],[3.05,.335,.037]]
 for(const [a,y,r] of ctx.tiny?freckles.slice(0,4):freckles){
  const p=at(a,y,-.006),q=at(a,y+.02,-.006)
  const pitch=-Math.atan2(.02,Math.hypot(p[0],p[2])-Math.hypot(q[0],q[2]))+PI/2
  b.push(...p,-pitch,a).oval(0,0,0,r,r*.88,.016,0x8434cf,vinyl,15,4).pop()
 }
 // Two strands twist around a slanted brow line. The seam hides in the knot.
 const lift=a=>.322+.083*cos(a),angle=2.62
 const strand=(t,phase)=>{
  const a=angle+t*TAU,k=a*9+phase
  return at(a,lift(a)+.034*sin(k),.027+.031*cos(k))
 }
 if(ctx.tiny)for(let j=0;j<12;j++)b.tube(seq(2,t=>{const a=angle+(j+t)*TAU/12;return at(a,lift(a),.022)}),.062,j%2?0xff5038:white,plush,6)
 else for(let j=0;j<2;j++)b.tube(seq(61,t=>strand(t,j*PI)),.043,j?0xff5038:white,plush,5)
 const knot=at(angle,lift(angle),.07)
 ctx.part('crest',...knot,e=>{
  e.push(0,0,0,0,angle)
  e.oval(0,0,.018,.104,.097,.084,white,plush,12,8)
  if(!e.simple)e.tube([[-.03,.078,.05],[.012,.02,.094],[.034,-.067,.066]],[.012,.03,.014],0xff5038,plush,6)
  for(const s of sides){
   e.push(0,0,0,0,0,-s*.66,1,1,.44)
   e.tube([[0,.03,.02],[s*.03,.14,.06],[s*.015,.26,.02],[s*.03,.37,.06],[s*.06,.43,.12],[s*.064,.447,.13]],[.046,.085,.108,.101,.056,.004],white,plush,9)
   e.tube([[s*.018,.245,.022],[s*.014,.275,.021]],[.112,.1135],0xff5038,plush,9)
   e.tube([[s*.021,.308,.036],[s*.025,.33,.045]],[.112,.11],0xff5038,plush,9)
   e.pop()
  }
  e.pop()
 })
 const [x,y,z,r]=faceSpot[6]
 happyFace(ctx,x,y,z,r,0xf29a12,(a,b)=>skinZ(6,a,b),{gap:eyeGap(6),cheek:1.08,say:v=>mouth(v,6,'')})
 // The spare arms ride behind the shoulders and curl over the seat.
 ctx.part('tail',0,-.27,-.17,e=>{
  for(const s of sides){
   const k=s>0?1:.86
   tentacle(e,[[s*.1,-.1,.06],[s*.4,-.04,-.03],[s*.66,.1*k,-.1],[s*.8,.31*k,-.1],[s*.76,.5*k,-.06],[s*.62,.53*k,-.02],[s*.58,.42*k,.01],[s*.665,.37*k,.02]],.118,.034,[-s,.2,.5],9)
   tentacle(e,[[s*.07,-.13,.04],[s*.21,.03,-.2],[s*.35,.24,-.36],[s*.47,.34,-.42],[s*.6,.28,-.45],[s*.6,.17,-.45],[s*.52,.18,-.44]],.104,.03,[0,-.7,-.5],7)
  }
 })
 for(const s of sides){
  if(!ctx.driving){
   tentacle(b,[[s*.14,-.39,.1],[s*.2,-.56,.25],[s*.29,-.67,.39],[s*.43,-.68,.48],[s*.5,-.6,.5],[s*.44,-.54,.49]],.125,.034,[0,1,.2],7)
   tentacle(b,[[s*.23,-.4,-.02],[s*.43,-.58,.04],[s*.63,-.69,.07],[s*.79,-.66,.11],[s*.8,-.55,.13],[s*.72,-.54,.14]],.122,.034,[0,1,.2],7)
  }
  ctx.part(s<0?'left':'right',s*.335,-.225,.115,e=>
   tentacle(e,[[0,0,0],[s*.16,-.08,.1],[s*.32,-.01,.18],[s*.42,.15,.2],[s*.39,.29,.19],[s*.27,.3,.18],[s*.25,.21,.18]],.108,.032,[-s,0,.5],9))
 }
}
function spike(b,x,y,z,nx,ny,nz,size){
 const l=Math.hypot(nx,ny,nz),p=k=>[x+nx/l*k*size,y+ny/l*k*size,z+nz/l*k*size]
 if(b.simple)return b.rod(p(-.2),p(1.05),size*.63,y<-.1?0xffeecb:0x8ff0dd,plush,7,size*.1)
 b.tube([p(-.24),p(.3),p(.66),p(.92),p(1.05)],[.73*size,.61*size,.44*size,.26*size,.003],y<-.1?0xffeecb:0x8ff0dd,plush,6)
}
function fin(b,long,spread,c,rim,tip=5){
 // A webbed sail. Raised rays meet the points of its scalloped edge.
 const nx=b.simple?6:tip*4,ny=b.simple?2:4
 const at=(u,v,k)=>{
  const a=(u-.5)*spread,web=cos(u*TAU*(tip-1)),r=long*v*(1+(b.simple?0:.045*web)-.16*(2*u-1)**2)
  return [r*sin(a),r*cos(a),long*(k*(.055-.045*v*v)*(1-.55*(2*u-1)**2)*(1+.34*web)+.1*v*v*sin(a*2+.5))]
 }
 for(const k of sides){
  b.grid(nx,ny,(u,v)=>at(u,.05+.95*v,k),(u,v)=>tint(blend(c,rim,ease(.5,1,v)),1+.1*cos(u*TAU*(tip-1))),vinyl,{reverse:k>0})
 }
 b.tube([...seq(4,t=>at(0,.08+.9*t,0)),...seq(nx+1,t=>at(t,1,0)),...seq(4,t=>at(1,.98-.9*t,0))],long*.04,rim,vinyl,5)
}
function fugu(ctx){
 const b=ctx.body,[w,h0,d]=fuguSize
 const point=(u,v,k=1)=>{
  const a=u*TAU,f=(v-.5)*PI*.9999
  return [k*w*sin(a)*cos(f),k*h0*sin(f),k*d*cos(a)*cos(f)]
 }
 const coat=(a,y)=>ease(-.085,.035,y-.03*sin(a*5+1.2)+.085*max(0,cos(a))**3)
 b.grid(ctx.tiny?16:40,ctx.tiny?10:28,(u,v)=>point(u,v),(u,v,p)=>{
  const top=blend(0x35c9bb,0x128f9d,saturate(p[1]*1.9))
  return blend(0xfff0cf,top,coat(u*TAU,p[1]))
 },vinyl,{wrapX:true})
 // Saddle spots, then soft spikes in a sunflower spiral around them.
 const spots=[[3.14,.19,.13],[2.35,.13,.1],[3.93,.13,.1],[2.72,.38,.085],[3.6,.39,.075],[1.72,.19,.082],[4.56,.19,.082]]
 for(const [a,y,r] of ctx.tiny?spots.slice(0,3):spots){
  const f=Math.asin(y/h0),p=[w*sin(a)*cos(f)*.992,y,d*cos(a)*cos(f)*.992]
  b.push(...p,-f,a).oval(0,0,0,r,r*.86,.019,0x0c6c84,vinyl,18,4).pop()
 }
 const total=ctx.tiny?30:84
 for(let j=0;j<total;j++){
  const y=1-2*(j+.5)/total,q=sqrt(1-y*y),a=j*2.39996
  const X=w*q*sin(a),Y=h0*y,Z=d*q*cos(a)
  if(Y<-.44||Y>.49||Z>.2&&abs(X)<.47&&Y<.4||Z<-.45&&abs(X)<.11&&abs(Y-.06)<.16)continue
  if(abs(Y+.07)<.12&&abs(X)>.44&&Z>-.1)continue
  spike(b,X,Y,Z,X/w/w,Y/h0/h0,Z/d/d,.098+.018*h(j))
 }
 const [x,y,z,r]=faceSpot[7]
 happyFace(ctx,x,y,z,r,0x7446f2,(a,b)=>skinZ(7,a,b),{gap:eyeGap(7),yaw:.36,cheek:1.34,say:v=>mouth(v,7,'')})
 ctx.part('crest',0,.515,-.04,e=>{e.push(0,-.05,0,-.12);fin(e,.285,1.5,fuguFin,0xff8f3c,5);e.pop()})
 ctx.part('tail',0,.06,-.5,e=>{
  // One notched tail, cocked to the side so it never mirrors the face.
  e.push(0,0,0,0,0,-.5)
  e.rod([0,-.02,.04],[0,.1,-.17],.15,0x1d9fa5,vinyl,10,.062)
  for(const s of sides){e.push(s*.012,.05,-.165+s*.012,-.2,0,-s*.5);fin(e,.56,.98,fuguFin,0xff8f3c,4);e.pop()}
  e.pop()
 })
 for(const s of sides)ctx.part(s<0?'left':'right',s*.545,-.075,.1,e=>{
  e.push(s*.01,-.01,.02,0,-s*.3,-s*1.24);fin(e,.31,1.25,fuguFin,0xff8f3c,4);e.pop()
  e.oval(s*.02,0,.02,.085,.095,.085,0x2dbdb2,vinyl,10,6)
 })
 if(!ctx.driving)beanFeet(b,fuguFin,.24,-.61,.15)
}
// Walk out from a point inside a closed skin until it is crossed.
function castRay(skin,o,dir,level=1){
 let lo=0,hi=1.5
 for(let i=0;i<22;i++){
  const k=(lo+hi)/2
  skin(o[0]+dir[0]*k,o[1]+dir[1]*k,o[2]+dir[2]*k)<level?lo=k:hi=k
 }
 return o.map((v,i)=>v+dir[i]*lo)
}
// A strip of nori around the middle of a skin. Its edges tuck underneath.
function noriStrip(b,skin,y,half,from,to,lengths,flare=()=>1,raise=.018){
 const n=b.simple?lengths>>1:lengths,m=b.simple?4:8
 b.grid(m,n,(u,v)=>{
  const a=from+(to-from)*v,x=(u*2-1)*half*flare(v)
  const edge=(u===0||u===1||v===0||v===1)?b.simple?raise:-raise*.8:raise*(b.simple?1.6:1)+.004*sin(v*47+u*9)
  const ray=[0,sin(a),cos(a)],p=castRay(skin,[x,y,0],ray)
  return p.map((q,i)=>q+ray[i]*edge)
 },(u,v)=>tint(noriInk,1+.28*sin(v*61+u*7)*cos(u*19)+.2*h(Math.floor(v*53+u*11))),plush,{reverse:to<from})
}
// Individually turned grains. Each one is half sunk into the packed rice.
function grain(b,p,yaw,pitch,roll,k){
 b.push(...p,pitch,yaw,roll)
 b.oval(0,0,0,.032*k,.066*k,.024*k,blend(0xfffaf5,0xe4d6e2,h(p[0]*91+p[1]*37)*.8),plush,7,4)
 b.pop()
}
function tamago(ctx){
 const b=ctx.body,[a0,b0,c0]=[.6,.395,.42]
 const block=(u,v,e=.44)=>{
  const a=u*TAU,f=(v-.5)*PI*.9998,q=signPow(cos(f),e)
  const x=signPow(sin(a),e)*q
  return [a0*x,.175+b0*signPow(sin(f),e)-.11*x*x,c0*signPow(cos(a),e)*q]
 }
 // Glossy egg, toasted where the pan touched its shoulders.
 b.grid(ctx.tiny?16:44,ctx.tiny?10:24,(u,v)=>block(u,v),(u,v,p)=>{
  const top=ease(.3,.56,p[1]+.1*(p[0]/a0)**2)
  const toast=saturate(top*.5+.34*top*sin(p[0]*13+sin(p[2]*11)*1.7)+.2*ease(.4,.6,abs(p[0]))*top)
  const layer=.045*sin(p[1]*44+p[0]*2)
  return tint(blend(0xffd92f,0xe38d13,toast),1+layer)
 },[.2,.05],{wrapX:true})
 // The roll's end grain.
 if(!ctx.tiny)for(const s of sides){
  const coil=seq(50,t=>{
   const a=t*TAU*2.7+.9,r=.05+.95*t
   const p=castRay(eggSkin,[0,.1+.27*r*sin(a),.3*r*cos(a)],[s,0,0]);p[0]+=s*.002;return p
  })
  b.tube(coil,seq(50,t=>.011+.011*sin(PI*min(1,t*1.02))),0xe08b12,plush,5)
 }
 // The last fold overlaps across the back and slips below the belt.
 if(!ctx.tiny)for(const [y,r,c] of [[.03,.027,0xffe052],[.005,.013,0xd98712],[.27,.012,0xe9a021]])for(const s of sides)b.tube(seq(12,t=>{
  const a=PI-s*(.39+t*.82),f=castRay(eggSkin,[0,y,0],[sin(a),0,cos(a)])
  return castRay(eggSkin,[0,y+.012*sin(t*8)-.1*(f[0]/a0)**2,0],[sin(a),0,cos(a)])
 }),seq(12,t=>r*min(1,(1-t)*5+.1)),c,vinyl,6)
 // Hand-pressed rice under the omelette.
 const rice=(x,y,z)=>pow(abs(x/.535),4)+pow(abs((y+.4)/.29),4)+pow(abs(z/.385),4)
 b.grid(ctx.tiny?12:26,ctx.tiny?5:10,(u,v)=>{
  const a=u*TAU,f=(v-.5)*PI*.9998,q=signPow(cos(f),.5)
  return [.535*signPow(sin(a),.5)*q,-.4+.29*signPow(sin(f),.5),.385*signPow(cos(a),.5)*q]
 },riceWhite,plush,{wrapX:true})
 for(let j=0;j<(ctx.tiny?12:98);j++){
  const a=h(j+5)*TAU,y=-.63+.48*h(j+71),p=castRay(rice,[0,y,0],[sin(a),0,cos(a)])
  if(abs(p[0])<.21)continue
  const face=Math.atan2((p[0]/.535)**3/.535,(p[2]/.385)**3/.385)
  grain(b,p,face,0,h(j+33)*PI,1)
 }
 // One belt runs over the crown and under the rice. It opens for the face.
 const body=(x,y,z)=>min(eggSkin(x,y,z),rice(x,y,z))
 noriStrip(b,body,.0,.185,.86,4.28,34)
 noriStrip(b,body,-.3,.185,-1.3,.17,9)
 const [x,y,z,r]=faceSpot[8]
 happyFace(ctx,x,y,z,r,0xc26a0c,(a,b)=>skinZ(8,a,b),{gap:eyeGap(8),lid:0xffcf2c,brow:-.5,say:v=>v.tube(seq(11,t=>{
  const a=-.07+.16*t,q=-.062+.055*t*t-.032*sin(PI*t);return [a,q,skinZ(8,a,q)+.006]
 }),[.006,.01,.012,.012,.012,.012,.012,.012,.012,.01,.006],0x6b3410)})
 // A loose corner of nori falls over the brow like a cool fringe.
 ctx.part('crest',0,.475,.4,e=>{
  e.grid(e.simple?3:6,e.simple?3:7,(u,v)=>{
   const X=(u-.5)*2,drop=v*(.155+.055*cos(X*2.1+.8)+.016*sin(u*19))
   return [X*(.183-.03*v)+.035*v*v,.03-drop,.021-.03*(1-v)**2+.045*sin(v*2.7)+.02*v]
  },noriInk,plush,{reverse:true})
  e.grid(e.simple?3:6,e.simple?3:7,(u,v)=>{
   const X=(u-.5)*2,drop=v*(.155+.055*cos(X*2.1+.8)+.016*sin(u*19))
   return [X*(.183-.03*v)+.035*v*v,.03-drop,-.002-.03*(1-v)**2+.045*sin(v*2.7)+.02*v+.022*(v===1||u===0||u===1)]
  },0x27362f,plush)
 })
 for(const s of sides)ctx.part(s<0?'left':'right',s*.55,-.17,.1,e=>{
  e.tube([[0,0,0],[s*.1,-.03,.05],[s*.18,.0,.12]],[.1,.1,.085],0xffcf35,vinyl,10)
  e.oval(s*.205,.02,.15,.1,.103,.1,riceWhite,plush,12,8)
 })
 if(!ctx.driving)beanFeet(b,0xffcf35,.28,-.7,.12)
}
function musubi(ctx){
 const b=ctx.body,T0=.335
 const side=a=>1/riceEdge(1.06*sin(a),cos(a)-.2)
 const point=(u,v)=>{
  const s=2*v-1,q=pow(cos(s*PI/2)+1e-6,.588),a=u*TAU,r=side(a)*q
  return [1.06*r*sin(a),r*cos(a)-.2,-T0*signPow(sin(s*PI/2),.588)]
 }
 b.grid(ctx.tiny?18:42,ctx.tiny?8:20,point,(u,v,p)=>tint(blend(0xfff9f4,0xe9dced,saturate(.2-p[1]*.75)),1+.025*sin(u*71+v*53)),plush,{wrapX:true})
 // Grain relief fades out around the features and below the seaweed.
 const normal=p=>{
  const e=.004,f=(x,y,z)=>riceSkin(x,y,z)
  return [0,1,2].map(i=>{const q=[...p],r=[...p];q[i]+=e;r[i]-=e;return f(...q)-f(...r)})
 }
 for(let j=0;j<(ctx.tiny?20:236);j++){
  const a=h(j+3)*TAU,tilt=(h(j+90)-.5)*PI*.97
  const p=castRay(riceSkin,[0,-.17,0],[sin(a)*cos(tilt),cos(a)*cos(tilt),sin(tilt)*.7])
  if(p[2]>.1&&p[1]<.17&&p[1]>-.27&&abs(p[0])<.35||abs(p[0])<.33&&p[1]<(p[2]>0?-.25:.03))continue
  if(p[1]<-.52||p[1]>.42)continue
  const [x,y,z]=normal(p),yaw=Math.atan2(x,z),pitch=-Math.atan2(y,Math.hypot(x,z))
  grain(b,p,yaw,pitch,h(j+41)*PI,.94+.22*h(j+6))
 }
 // Low at the front and high at the back, a proper hand hold.
 noriStrip(b,riceSkin,-.3,.3,.05,-3.99,26,v=>1-.1*sin(v*PI))
 const [x,y,z,r]=faceSpot[9]
 happyFace(ctx,x,y,z,r,0xd3265c,(a,b)=>skinZ(9,a,b),{gap:eyeGap(9),brow:.82,cheek:1.12,say:v=>mouth(v,9,'')})
 // A salted plum with puckered skin and two shiso leaves.
 ctx.part('crest',0,.49,0,e=>{
  e.grid(e.simple?10:26,e.simple?6:12,(u,v)=>{
   const a=u*TAU,f=(v-.5)*PI*.999,dip=max(0,sin(f))**9
   const r=1+(.05*sin(6*a+2.6*sin(f*3))+.03*cos(11*a-f*5)+.018*sin(f*17+a*3))*cos(f)
   return [.187*r*cos(f)*sin(a),.175+.137*sin(f)-.055*dip,.183*r*cos(f)*cos(a)]
  },(u,v)=>tint(blend(0x8f0c30,0xd92746,v),1+.14*sin(u*TAU*7+v*5)),[.42,.03],{wrapX:true})
  // The ruffled leaf lies flat below it, like a small beret.
  for(const k of sides)e.grid(e.simple?10:28,e.simple?2:4,(u,v)=>{
   const a=u*TAU,r=(.002+.998*v)*(.265+.07*max(0,cos(a-2.3))**3+(e.simple?0:.017*sin(a*14)))
   return [r*sin(a),.086-.82*r*r+v*v*.021*sin(a*5+.6)+k*.007,r*cos(a)*.93]
  },(u,v)=>tint(blend(0x8fce45,0x318d35,v),1+.1*sin(u*88)),plush,{wrapX:true,reverse:k<0})
 })
 for(const s of sides)ctx.part(s<0?'left':'right',s*.475,-.25,.08,e=>{
  e.tube([[0,0,0],[s*.1,.0,.06],[s*.185,.07,.13]],[.1,.093,.084],riceWhite,plush,10)
  e.rod([s*.105,.006,.065],[s*.165,.052,.113],.1,noriInk,plush,11,.095)
  e.oval(s*.21,.1,.155,.103,.107,.1,riceWhite,plush,12,8)
 })
 if(!ctx.driving)beanFeet(b,noriInk,.27,-.665,.1)
}
function farCaptain(b,id){
 if(id===6){
  b.grid(10,7,(u,v)=>{
   const [x,z,r]=takoRing(-.42+1.2*min(.9999,v<.5?1.2*v:.6+.4*sin((v-.5)*PI))),a=u*TAU
   return [x+r*sin(a),-.42+1.2*(v<.5?1.2*v:.6+.4*sin((v-.5)*PI)),z+r*cos(a)]
  },(u,v)=>blend(0xf583d2,0xa24be6,v),plush,{wrapX:true})
  const [x,z,r]=takoRing(.32)
  b.push(x,.322,z,.17).rod([0,-.055,0],[0,.055,0],r+.075,white,plush,11).pop()
  for(const s of sides)b.push(.34,.3,-.62,0,0,-s*.68).box(0,.17,0,.16,.31,.06,white).pop()
  for(const s of sides)b.tube([[s*.2,-.3,-.15],[s*.62,-.2,-.25],[s*.8,.08,-.25],[s*.66,.25,-.2]],[.12,.1,.08,.03],takoSkin,plush,6)
 }else if(id===7){
  b.oval(0,0,0,...fuguSize,(u,v)=>v>.5?0x26b3ab:0xfff0cf,plush,11,7)
  for(let j=0;j<12;j++){
   const a=j*TAU/6+(j>5?.52:0),y=j>5?.36:.12,q=sqrt(1-(y/.545)**2)
   if(cos(a)<.5)spike(b,.6*q*sin(a),y,.55*q*cos(a),sin(a),y,cos(a),.13)
  }
  for(const s of sides)b.push(0,.1,-.66,-.2,0,-s*.5-.5).oval(0,.3,0,.19,.29,.05,s<0?0xffb43a:fuguFin).pop()
  b.oval(0,.62,-.05,.12,.13,.05,fuguFin)
 }else if(id===8){
  b.box(0,-.4,0,1.04,.56,.75,riceWhite,.1)
  b.box(0,.15,0,1.18,.74,.83,0xffd026,.13)
  b.box(0,.05,-.02,.36,1.07,.85,noriInk)
  b.box(0,.12,.37,.9,.36,.12,0xffdc3e)
 }else{
  const ring=z=>seq(13,t=>{const a=t*TAU,r=.96/riceEdge(1.06*sin(a),cos(a)-.2);return [1.06*r*sin(a),r*cos(a)-.2,z]})
  const f=ring(.2),g=ring(-.2)
  for(let i=0;i<12;i++){
   b.face([f[i],g[i],g[i+1],f[i+1]],riceWhite,plush)
   b.face([f[i],f[i+1],[0,-.15,.33]],riceWhite,plush,true)
   b.face([g[i],g[i+1],[0,-.15,-.33]],riceWhite,plush)
  }
  b.box(0,-.34,0,.58,.68,.71,noriInk)
  b.rod([0,.49,0],[0,.535,0],.26,0x57ab3c,plush,10,.19)
  b.oval(0,.645,0,.19,.155,.185,0xdc2940,vinyl,9,6)
 }
}

// Rest pose of the steering shaft in each driver's own coordinate system.
// Hands are fitted to the turning rim at runtime; expressive non-driving
// hands, e.g. Ebi's cup and Wasabi's raised finger, remain free to gesture.
export const wheelMount=[
 [.266,-.319,.348], [.269,-.309,.455], [.274,-.216,.474],
 [.277,-.318,.452], [.318,-.344,.581], [.248,-.107,.398],
 [.262,-.338,.53], [.272,-.334,.585], [.286,-.322,.515], [.272,-.345,.455]
]
const drivingArm=(id,key)=>key==='right'||key==='left'&&(id===0||id>3)
function pilotArm(a,id,key,x,y,z){
 const side=key==='left'?-1:1
 const [r,v,w]=wheelMount[id],tx=side*r-x,ty=v-y,tz=w-z
 const c=[green,0xfba920,coral,0xb3c534,0x211c2c,0x3475d9,takoSkin,0x2dbdb2,0xffcf35,riceWhite][id]
 const mid=[side*(id===4?.071:.123),ty*.61-.04,tz*.527]
 if(id===5){
  a.rod([0,0,0],mid,.123,white,plush,9,.139)
  a.rod(mid,[mid[0]-.025*side,mid[1]+.01,mid[2]+.046],.146,0xd2dfed,plush,9,.141)
  a.rod(mid,[tx,ty,tz],.105,c,plush)
  a.oval(tx,ty,tz,.097,.1,.099,c)
  for(let j=-1;j<=1;j++)a.oval(tx+.049*j,ty+.05,tz+.064,.039,.049,.044,c,vinyl,7,5)
  a.oval(tx-.068*side,ty,tz+.079,.041,.046,.052,0x6faffd)
 }else if(id===6){
  // The tip winds once around the rim.
  tentacle(a,[[0,0,0],[mid[0]*.9,mid[1]*.55,mid[2]*.56],[mid[0]*1.15,mid[1],mid[2]],[tx*.5+mid[0]*.6,ty*.72,tz*.86],
   ...seq(a.simple?3:7,t=>[tx+side*.064*cos(t*5.6),ty-.045+.1*t,tz+.064*sin(t*5.6)])],.104,.037,[0,-.4,1],8)
  a.oval(tx,ty,tz,.073,.071,.079,c,plush)
 }else{
  const radius=id===4?.114:id===8?.099:.089
  a.tube([[0,0,0],[mid[0]*.816,mid[1]*.516,mid[2]*.56],mid,
          [tx*.386+mid[0]*.614,ty*.386+mid[1]*.614,tz*.774],[tx,ty,tz]],
          [radius,radius+.014,radius+.013,radius-.014,radius-.018],c,plush,8)
  if(id>6)a.oval(0,0,0,radius*1.03,radius*1.03,radius*1.03,c,plush)
  if(id===2){
   a.oval(tx,ty+.028,tz,.115,.09,.115,coral)
   a.tube([[tx,ty+.027,tz],[tx+.023,ty,tz+.124],[tx+.043,ty-.12,tz+.152]], [.079,.068,.008],coral)
   a.tube([[tx,ty,tz],[tx-.067,ty-.026,tz+.066],[tx-.041,ty-.12,tz+.081]], [.069,.046,.01],coral)
  }else{
   a.oval(tx,ty,tz,.089,.103,.113,id===4?white:id===0?spring:id===7?fuguFin:id===8?riceWhite:c,plush)
   if(id===7&&!a.simple)for(let j=-1;j<2;j++)a.oval(tx+side*.022,ty+.058*j+.018,tz+.082,.05,.034,.066,j?0xffdc62:0xffe88c,plush,8,5)
   if(id===9){
    // A strip of nori keeps the white mitts readable against the rice.
    const at=k=>[tx*k+mid[0]*(1-k),ty*k+mid[1]*(1-k),tz*k+mid[2]*(1-k)]
    a.rod(at(.46),at(.78),.099,noriInk,plush,9,.094)
   }
   if(id===0)a.oval(tx-.041*side,ty+.061,tz+.058,.039,.041,.052,0x9ae447)
  }
 }
}
const rimTarget=new T.Vector3(),inverseHead=new T.Quaternion(),wristTurn=new T.Quaternion()
const extend=new T.Matrix4(),gesture=new T.Quaternion()
// Rotate the shoulder and stretch only down the arm's original length axis.
// This preserves the bent elbows and avoids a skinned draw for every mitten.
export function steerPet(pet,rim,grip){
 const {hands}=pet.userData
 if(!hands)return
 const radius=wheelMount[pet.userData.id][0]
 inverseHead.copy(pet.quaternion).invert()
 for(const data of hands){
  const {arm,side,rest,length,target,reach}=data
  const weight=reach+grip*(1-reach)
  if(weight<=.001){arm.matrixAutoUpdate=true;continue}
  arm.matrixAutoUpdate=false
  rimTarget.set(radius*side,0,0).multiply(rim.scale).applyQuaternion(rim.quaternion).add(rim.position)
    .sub(pet.position).applyQuaternion(inverseHead).divide(pet.scale)
  if(reach){
   rimTarget.lerp(target,reach/weight)
   // Sweep beside the cheek on the way over the windscreen. The wider roll
   // needs an extra hand-width of clearance during a shoulder check.
   const arc=reach*(1-reach)*4
   rimTarget.y+=arc*(pet.userData.id===4?.216:.169)
   rimTarget.x+=side*arc*(pet.userData.id===4?.193:pet.userData.id===5?.106:.151)
  }
  rimTarget.sub(arm.position)
  const k=(rimTarget.length()/length-1)*weight
  wristTurn.setFromUnitVectors(rest,rimTarget.normalize())
  gesture.copy(arm.quaternion).slerp(wristTurn,weight)
  const {x,y,z}=rest
  extend.set(1+k*x*x,k*x*y,k*x*z,0,
    k*y*x,1+k*y*y,k*y*z,0,
    k*z*x,k*z*y,1+k*z*z,0,0,0,0,1)
  arm.matrix.makeRotationFromQuaternion(gesture).multiply(extend).setPosition(arm.position)
  arm.matrixWorldNeedsUpdate=true
 }
}

const sculptors=[nori,ctx=>rootShape(ctx,true),kani,ctx=>rootShape(ctx,false),maki,same,tako,fugu,tamago,musubi]
const petLibrary=new Map()
// At the far end of the counter, the whole driver is only a few pixels
// high. Bake a silhouette with the actual captain's signature top and color
// into the traffic shell. The closer models retain their full expressions.
export function distantPilot(b,id){
 if(id===0){
  for(const s of sides)b.grid(5,8,(u,v)=>{
   const x=(u-.5)*(.91+.126*sin(v*29)),y=(v-.5)*1.27+.046+.067*sin(u*15)
   return [x,y,s*.139+.021*sin(v*9)]
  },(u,v)=>u<.1||u>.9||v>.94?0x8fcc37:0x198029,plush,{reverse:s<0})
  for(let s of sides)b.box(s*.389,-.113,0,.113,.37,.27,green)
 }else if(id===1||id===3){
  b.grid(7,8,(u,v)=>{
   const a=u*TAU,w=(.452-.235*v)*(1+.123*cos(v*4*PI))
   return [(.353*v-.159)+sin(a)*w,v*1.06-.613,cos(a)*w]
  },id===1?0xf8ad23:0xb6c829,plush,{wrapX:true})
  if(id===1){
   for(let j=-1;j<=1;j++)b.rod([.163,.371,0],[.356+j*.126,.721-j*.052,-.038],.072,coral,vinyl,6,.096)
  }else{
   b.rod([.147,.279,0],[-.091,.654,0],.086,green)
   b.oval(-.22,.661,0,.379,.302,.061,0x4ba62d,plush)
  }
 }else if(id===2){
  b.oval(0,-.121,0,.608,.248,.445,coral)
  for(let s of sides){
   b.rod([s*.142,0,0],[s*.185,.375,0],.049,ruby)
   b.oval(s*.187,.4,0,.203,.177,.192,coral)
  }
  b.tube([[-.412,-.126,0],[-.649,.099,.044],[-.731,.425,.038],[-.577,.627,.003],[-.486,.681,0]],[.107,.214,.152,.102,.009],coral)
 }else if(id===4){
  b.rod([0,-.59,0],[0,.59,0],.657,0x201e29,plush,15)
  b.rod([0,.578,0],[0,.607,0],.593,white,plush,12)
  b.box(-.062,.625,0,.485,.076,.461,coral)
  b.box(.218,.625,-.025,.146,.088,.479,0x8ec13c)
  b.oval(0,0,.469,.555,.329,.209,white,plush)
 }else if(id>5){
  farCaptain(b,id)
 }else{
  b.rod([0,-.359,0],[0,.24,0],.318,white)
  b.oval(0,.343,0,.463,.327,.437,0x408ded,vinyl,14,8)
  b.oval(0,.24,.191,.38,.193,.303,white)
  b.tube([[0,.491,-.067],[-.211,.633,-.202],[-.43,.746,-.36],[-.691,.742,-.564]],[.189,.193,.117,.017],0x2361bd)
 }
}
function build(id,tiny,driving,crew){
 const base=new Sculpt(tiny,plush),mat=material()
 const root=group(null)
 const voice=driving&&!tiny?new Sculpt(false,plush):null
 const ctx={tiny,driving,crew,body:base,voice,part:(key,x,y,z,draw)=>{
  if(crew&&key==='eyes')return
  if(driving&&drivingArm(id,key))draw=s=>pilotArm(s,id,key,x,y,z)
  if(tiny){base.push(x,y,z);draw(base);base.pop();return}
  const b=new Sculpt(false,plush);draw(b)
  const m=b.mesh(root,mat);m.position.set(x,y,z);m.name=key
  return m
 }}
 sculptors[id](ctx)
 const body=base.mesh(root,mat);body.name='body'
 if(voice)voice.mesh(root,mat).name='voice'
 if(crew||voice)crewFaces(root,mat,id)
 return root
}
export function makePet(parent,id,small=false,driving=false){
 const family=small==='family'
 if(family)small=false
 if(!sculptors[id])id=4
 const key=id+(small?10:0)+(driving?20:0)+(family?40:0)
 if(!petLibrary.has(key))petLibrary.set(key,build(id,small,driving,family))
 const g=petLibrary.get(key).clone()
 parent?.add(g)
 g.userData={id,small}
 for(let m of g.children)g.userData[m.name]=m
 if(id===7&&!small){
  g.userData.skins=[...g.children]
  for(const m of g.children)m.userData.rest=m.position.clone()
 }
 if(id===2&&!small)g.userData.jaw=g.userData.left.getObjectByName('jaw')
 if(!small&&driving){
  const [r,y,z]=wheelMount[id]
  g.userData.hands=[];g.userData.mood=''
  for(const key of ['left','right'])if(drivingArm(id,key)){
   const arm=g.userData[key],side=key==='left'?-1:1
   const rest=new T.Vector3(side*r,y,z).sub(arm.position),length=rest.length()
   const hand={arm,side,rest:rest.normalize(),length,target:new T.Vector3(),reach:0}
   g.userData.hands.push(hand)
   g.userData[key+'Hand']=hand
  }
 }
 if(family){
  g.userData.mood='cheer'
  g.userData.mini=makePet(g,id,true)
  setPetDetail(g,60)
 }
 return g
}
export function setPetDetail(g,distance){
 const u=g.userData,near=distance<20
 if(u.mini&&u.detail!==near){
   u.detail=near
   for(const m of g.children)m.visible=m===u.mini?!near:near&&(!m.userData.expression||m.name===u.mood)
 }
 return near
}
// Every layer of Fugu grows from the same center, while the arms stay slim
// and the solver keeps both fins on the wheel.
function inflate(u,t,goal){
 const dt=min(.05,max(0,t-(u.puffAt??t)))
 u.puffAt=t
 u.puff=u.puff===undefined?goal:u.puff+(goal-u.puff)*(1-Math.exp(-dt*17))
 const k=1+u.puff
 for(const m of u.skins){
  m.position.copy(m.userData.rest).multiplyScalar(k)
  if(m!==u.left&&m!==u.right)m.scale.set(k,k*(m===u.eyes?m.scale.y:1),k)
 }
}
export function animatePet(g,t,pose='idle',role=1,phase=0){
 const {id,small,eyes,left,right,crest,cup,tail}=g.userData
 const rescuing=pose==='rescue',expression=rescuing?rescueFace(role,phase):'cheer'
 const happy=pose==='win'||pose==='cheer'||rescuing&&phase>=1.774
 const racing=pose==='race',strike=pose==='attack',hurt=pose==='hurt',brace=pose==='brace'
 if(small)return
 if(g.userData.mini?.visible){
  const pulse=sin(7.3*t+id)*.053
  g.userData.mini.scale.set(1-pulse*.47,1+pulse,1-pulse*.29)
  g.userData.mini.position.y=.78*pulse
  return
 }
 const time=t+id*.481
 const blink=(time*1.21)%4.71
 if(eyes){
  eyes.scale.y=hurt?.157:brace?.682:Math.min(1,.041+abs(blink-.137)*16)
  eyes.rotation.z=brace?-.075:strike?.053:0
 }else setExpression(g,expression)
 const mood=happy?.67+.34*sin(11*time):hurt?-.29:racing?-.065:0
 const sway=sin(time*4.352),energy=happy?.61:racing?.061:.184
 left.rotation.y=.12+energy*.37*sway
 right.rotation.y=-.06-energy*.38*sway
 left.rotation.z=-(mood+.091+energy*sway+(strike?.76:0))
 right.rotation.z=mood+.053-energy*sway+(strike?.76:0)
 left.rotation.x=right.rotation.x=0
 if(id===1){
  // Ebi toasts with the dipping cup, keeping the liquid upright.
  left.rotation.z=happy?-.111+sin(time*6)*.21:0
  left.rotation.x=happy?-.545-sway*.27:strike?-.253:.044
  left.rotation.y=happy?-.28+.13*sway:-.121
  right.rotation.z*=.5
 }else if(id===2){
  left.rotation.z=-.16+.32*mood+.09*sway
  if(strike){left.rotation.x=.77;left.rotation.z=-.42}
  if(happy)right.rotation.z+=.86
 }else if(id===3){
  left.rotation.z=happy?-.349+.426*sway:strike?.38:-.103
  left.rotation.x=happy?-.401:-.082
  right.rotation.z*=.5
 }else if(id===4){
  // The code charm stays centered while both gloves wave.
  if(happy){left.rotation.x=-.88;right.rotation.x=-.58}
 }else if(id===5){
  // Same's lead fist punches forward as the other fist guards.
  left.rotation.z=-.24-.28*mood
  right.rotation.z=.18+.39*mood
  if(happy){
   left.rotation.x=-.425-.32*sin(time*8)
   right.rotation.x=-.68+.25*sin(time*8)
  }
 }else if(id===6){
  // Two long arms conduct while the others ripple over the seat.
  left.rotation.z-=happy?.31*sin(time*8):0
  right.rotation.z-=happy?.31*sin(time*8+1.6):0
 }else if(id===7){
  // Little fins paddle fast. The body swells after a knock or a win.
  left.rotation.y+=(racing?.06:.21)*sin(time*13)
  right.rotation.y-=(racing?.06:.21)*sin(time*13)
  inflate(g.userData,t,hurt||brace?.17:happy?.085+.085*sin(time*7.4):rescuing&&expression==='worry'?.12:.014+.014*sin(time*2.6))
 }else if(id===8){
  // Unhurried. Even the blink takes its time.
  if(eyes&&!hurt&&!brace)eyes.scale.y=min(1,.06+abs(blink-.3)*4.6)
  left.rotation.z*=.62;right.rotation.z*=.62
 }else if(id===9){
  // Both fists up, straight from the shoulder.
  if(happy){left.rotation.x=right.rotation.x=-.3-.2*abs(sin(time*5.5))}
 }
 if(tail){
  tail.rotation.z=(racing?.055:.09)*sin(time*(racing?7.1:3.4))
  tail.rotation.x=(racing?.11:.06)*sin(time*(racing?9.3:4.1)+.7)-(hurt?.24:0)
  if(id===7)tail.rotation.y=(racing?.31:.44)*sin(time*(racing?10.5:5.2))
 }
 if(crest){
  crest.rotation.z=(energy*.47*sway+(strike?.272:0))*(id===9?.42:1)
  crest.rotation.x=.09*cos(time*3.49)+(brace&&id!==9?.248:0)
 }
 if(rescuing){
  const anxious=expression==='worry'
  if(anxious){
   left.rotation.y=.637;right.rotation.y=-.637
   left.rotation.x=right.rotation.x=-.269+.083*sin(t*18)
   left.rotation.z=id===2?-.22:-.675+.163*sway
   right.rotation.z=.642+.128*sway
  }else if(expression==='focus'){
   left.rotation.y=-.115;left.rotation.x=-.313
   right.rotation.z=.355;right.rotation.y=-.537
  }else if(expression==='relief'){
   left.rotation.x=right.rotation.x=-.411
   left.rotation.y=.517;right.rotation.y=-.517
   left.rotation.z=id===2?-.36:-.241
   right.rotation.z=.253
  }else if(expression==='wink'){
   left.rotation.z=-.058
   right.rotation.z=.802+.401*sin(time*9)
   right.rotation.x=-.524
  }
  if(id===1||id===3)left.rotation.y=-.165+.043*sway
  if(id===5){
   left.rotation.y=-.172+.125*sway
   right.rotation.y=.26+.179*sway
   left.rotation.x=anxious?-.138:expression==='focus'?.021:-.34
   right.rotation.x=anxious?-.243:expression==='focus'?.033:-.453
  }
  if(id===6){left.rotation.y*=.25;right.rotation.y*=.25}
  if(crest&&anxious&&id!==9)crest.rotation.z=.129+.082*sin(time*19)
 }
 if(cup){
  cup.position.set(.02,.012,.313).applyQuaternion(left.quaternion).add(left.position)
  cup.rotation.x=.056*sin(time*7)
  cup.rotation.z=.083*cos(time*4)
 }
 if(g.userData.jaw)g.userData.jaw.rotation.z=-.181+(happy?.257:crewGrip(pose))*pow(.5+.5*sin(time*(happy?13:6)),2)
}
const crewGrip=pose=>pose==='attack'||pose==='brace'?.371:.116
