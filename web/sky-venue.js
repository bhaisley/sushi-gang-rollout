// Counter Escape. All kitchen surfaces, sign lettering and lanterns are drawn
// into local canvases. The only ingredients are the original toy mesh library.
import * as T from './vendor/three.module.js'
import {Batch,canvasTexture,ink,red,cream,brass,lemon} from './sky-paint.js'
import {frame,markers as M,TAU,clamp,mix} from './sky-track.js'
import {makeDish,plateKinds} from './sky-food.js'
import {details,animateDetails} from './sky-details.js'

const PI=Math.PI,{sin,cos}=Math
const wood=0xd19052,edge=0x663f32,mahogany=0x552e25,indigo=0x182b51,stool=0xbf2936,iron=0x4a4f64,steel=0xb1c0c6,ceramic=0xffefd0
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function woodMaterial(){
 const map=canvasTexture(1024,1024,(c,w,h)=>{
  const r=random(2143)
  c.fillStyle='#e9b566';c.fillRect(0,0,w,h)
  for(let i=0;i<5;i++){
   const y=h*i/5
   c.fillStyle=['#ffd9aa','#f8c882','#ffdb9e','#f7be7c','#fed09e'][i]
   c.fillRect(0,y,w,h/5)
   for(let j=0;j<109;j++){
    const v=r()*h/5
    c.beginPath()
    for(let x=0;x<=w;x+=8){
     const p=x/w*TAU,t=y+v+sin(p+v*.042+i)*2.56+sin(2*p+i)*1.9+sin(6*p+v*.035+i)
     if(!x)c.moveTo(x,t)
     else c.lineTo(x,t)
    }
    c.lineWidth=.66+3*r()**3;c.strokeStyle=r()>.4?'#a2481a20':'#ffffeb36';c.stroke()
   }
   c.strokeStyle='#8c421d44';c.lineWidth=1.52
   for(let j=0;j<3;j++){
     const x=95+r()*(w-190),v=y+30+r()*(h/5-60)
     for(let k=0;k<4;k++){
       c.beginPath();c.ellipse(x,v,10+15*k,1+5*k,0,0,TAU);c.stroke()
     }
   }
   c.fillStyle='#7a311e63';c.fillRect(0,y,w,2)
   c.fillStyle='#fff7c58a';c.fillRect(0,y+2,w,2)
  }
 })
 const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.FrontSide,roughness:.54,metalness:.017})
 m.shininess=14;m.name='Brushed hinoki'
 return m
}
function timber(b,color,x,y,z,w,h,d,angle=0){
 const n=b.uv.length
 b.box(color,x,y,z,w,h,d,0,angle)
 const sizes=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]
 for(let k=0;k<6;k++)for(let j=0;j<4;j++){
   const i=n+8*k+2*j,[a,v]=sizes[k]
   b.uv[i]*=a/54;b.uv[i+1]*=v/42
 }
}
function lampTexture(){
 const t=canvasTexture(256,256,(ctx,w,h)=>{
   let g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
   g.addColorStop(0,'#fff4d2');g.addColorStop(.5,'#ffc26466');g.addColorStop(1,'#ff681400')
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 })
 return t
}

const wordList=[
 ['回転寿司','SUSHI',0],['寿司','SUSHI',1],['厨房','KITCHEN',1],['お茶','TEA BAR',0],
 ['出 口','EXIT',2],['お届け','DELIVERY',2],['お持ち帰り','TAKEOUT',1],['営業中','OPEN',0],
 ['サーモン','SALMON',0],['まぐろ','TUNA',1],['えび','SHRIMP',0],['たまご','EGG',2],
 ['わさび','WASABI',2],['のり','NORI',1],['巻き寿司','MAKI',0],['かに','CRAB',1]
]
const textFont='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",sans-serif'
function boardsMaterial(){
 const texture=canvasTexture(2048,2048,(c,w,h)=>{
  const r=random(2478)
  for(let i=0;i<16;i++){
    c.save();c.translate(i%4*512,Math.floor(i/4)*512)
    const [word,en,k]=wordList[i]
    const fg=['#fff1c2','#2b2340','#ffe7ba'][k],bg=['#172956','#ffc968','#ad2829'][k]
    c.fillStyle=bg;c.fillRect(0,0,512,512)
    for(let j=0;j<3100;j++){
     c.fillStyle=j%2?'#fff5cc12':'#15062c12'
     c.fillRect(r()*512,r()*512,1+r()*6,1+r()*5)
    }
    c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(14,14,484,484)
    c.lineWidth=2;c.strokeRect(24,24,464,464)
    // Little two-tone fish crest.
    c.fillStyle=k===1?'#e84034':'#ffd545'
    c.beginPath();c.ellipse(248,96,59,38,0,0,TAU);c.fill()
    c.beginPath();c.moveTo(286,95);c.lineTo(339,62);c.lineTo(339,131);c.fill()
    c.fillStyle=bg;c.beginPath();c.arc(214,88,8,0,TAU);c.fill()
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font='900 169px '+textFont;c.fillText(word,256,250,426)
    c.fillRect(79,356,354,5)
    c.font='italic 1000 65px "Arial Black",Arial,sans-serif'
    c.fillText(en,256,416,407)
    c.restore()
  }
 })
 const mat=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide})
 mat.color.multiplyScalar(1.24)
 return mat
}
function card(b,index,x,y,z,w,h,yaw=0){
 b.origin(x,y,z,yaw)
 const n=b.uv.length
 b.quad(0xffffff,[w/2,h/2,0],[-w/2,h/2,0],[-w/2,-h/2,0],[w/2,-h/2,0])
 const u=(index%4)/4,v=1-Math.floor(index/4)/4,border=.003
 b.uv.splice(n,8,u+border,v-border,u+.25-border,v-border,u+.25-border,v-.25+border,u+border,v-.25+border)
}
function panel(b,col,x,y,z,w,h,d){b.box(col,x,y,z,w,h,d)}
function lantern(b,lit,x,y,z,r=5,c=0xff5d33,hang=154,angle=0){
 const h=r*1.35,n=10
 b.origin(x,y,z,angle);lit.origin(x,y,z,angle)
 const p=(a,v)=>[cos(a)*r*Math.sqrt(1-v*v*.57),h*v,sin(a)*r*Math.sqrt(1-v*v*.57)]
 for(let k=0;k<6;k++){
   const v=k/3-1,u=(k+1)/3-1
   for(let j=0;j<n;j++){
    const a=j*TAU/n,f=(j+1)*TAU/n
    const col=j%4===1?0xffab5c:c
    lit.quad(col,p(a,v),p(f,v),p(f,u-.027),p(a,u-.027))
    b.quad(0x6f3227,p(a,u-.027),p(f,u-.027),p(f,u),p(a,u))
   }
 }
 for(let q of [-1,1]){
   b.cyl(0x311f2f,0,q*h,0,r*.72,r*.28)
   if(y<55)b.cyl(brass,0,q*h*.9,0,r*.761,r*.081)
 }
 if(hang>y+h)b.box(mahogany,0,(hang-y+h)*.5,0,.22,hang-y-h,.22)
 b.cyl(stool,0,-h-r*.41,0,r*.16,r*.62)
}

function ceiling(stage){
 const woodwork=new Batch(stage.root,stage.timber),lights=new Batch(stage.root,stage.light)
 // The counter stands 72 units over the parquet floor. The warm grid is
 // particularly visible during the climb up the conveyor loop.
 timber(woodwork,0xb38471,-18,-60,-151,584,3,806)
 timber(woodwork,0xb18073,-18,166,-151,584,3,806)
 for(let z=-535;z<259;z+=44)timber(woodwork,0x87503e,-18,159,z,584,11,3.8)
 for(let x=-289;x<272;x+=52)timber(woodwork,0x673336,x,156,-151,4,12,806)
 for(let x=-251;x<261;x+=104)for(let z=-462;z<231;z+=88){
   timber(woodwork,0x9f7651,x,160,z,35,3,17)
   lights.box(0xffe298,x,157.8,z,31.5,2.2,14.2)
   for(let i=-2;i<=2;i++)timber(woodwork,0x573c3a,x+i*6.25,156.5,z,.35,.55,14.4)
 }
 const m=woodwork.finish('Timber roof and floor',false)
 m.material.userData.noShadow=true
 lights.finish('Paper ceiling lights',false)
}

function wall(stage,x,z,width,angle){
 const woodwork=new Batch(stage.root,stage.timber).origin(x,0,z,angle)
 const b=new Batch(stage.root,stage.toy).origin(x,0,z,angle)
 const lit=new Batch(stage.root,stage.light).origin(x,0,z,angle)
 const lettering=new Batch(stage.root,stage.boards)
 timber(woodwork,0x875146,0,49,0,width,218,5)
 timber(woodwork,0x9f604a,0,11,-4,width,5,4)
 timber(woodwork,0x804136,0,108,-4,width,8,5)
 const count=Math.round(width/49),unit=width/count
 for(let i=0;i<count;i++){
   const px=-width*.5+(i+.5)*unit
   const col=i%4===0?0xffb359:i%4===1?0xffdf87:0xf28d48
   b.box(ink,px,59,-4,unit-3,81,2.3)
   lit.box(col,px,59,-5.24,unit-6,77,.56)
   // Shoji sash. The thin lattice is seen only from the room side.
   for(let j=-1;j<=1;j++){
     const u=px+j*unit*.226
     b.quad(mahogany,[u-.52,20,-6],[u-.52,98,-6],[u+.52,98,-6],[u+.52,20,-6])
   }
   for(let j=-3;j<=3;j++){
     const y=59+j*10,l=px-unit/2+3,r=px+unit/2-3
     b.quad(edge,[l,y-.56,-6.12],[l,y+.56,-6.12],[r,y+.56,-6.12],[r,y-.56,-6.12])
   }
   timber(woodwork,0xa9775e,px-unit*.5,49,-4,4.26,218,6)
   b.box(0x40242c,px,130,-4,unit-5,37,2.25)
   const p=worldAt(x,z,angle,px,-5.28)
   card(lettering,8+(i%8),p.x,130,p.z,unit-8,34,angle)
 }
 woodwork.finish('Shoji lintels',false)
 b.finish('Shoji frames',false)
 lit.finish('Warm paper screens',false)
 lettering.finish('Handwritten menu',false)
}
function worldAt(x,z,a,u,v){return {x:x+u*cos(a)+v*sin(a),z:z+v*cos(a)-u*sin(a)}}

function noren(stage,x,y,z,w,h,yaw,n=5,words=[1,8,0,9,1]){
 const b=new Batch(stage.root,stage.toy).origin(x,y,z,yaw)
 const text=new Batch(stage.root,stage.boards)
 b.box(edge,0,h*.5,0,w+6,2.05,1.79)
 for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*(w/n)
   const tone=i%2?0x253466:indigo
   b.box(tone,u,0,0,w/n-.82,h,.97)
   b.box(0x47507f,u,h*.5-3,0,w/n-.91,2.74,1.22)
   b.box(0xd0b48b,u,-h*.5+2,0,w/n-.84,.42,1.14)
   for(let s of [-1,1])b.box(ink,u+s*w/n*.412,h*.48,0,w/n*.099,5,2.58)
   const p=worldAt(x,z,yaw,u,-.55)
   card(text,words[i%words.length],p.x,y-.27,p.z,w/n*.77,h*.66,yaw)
 }
 b.finish('Indigo noren')
 text.finish('Noren crests',false)
}

function island(stage,x,y,z,w,d,trim=red){
 const b=new Batch(stage.root,stage.toy).origin(x,0,z)
 const t=new Batch(stage.root,stage.timber).origin(x,0,z)
 const h=y+58
 timber(t,0x915f4f,0,y-h/2-4,0,w-8,h-4,d-8)
 timber(t,0xffebcf,0,y-2,0,w,4,d)
 b.box(mahogany,0,y-4.3,0,w+.5,1.12,d+.5)
 b.box(trim,0,y-7.6,0,w-5,1.84,d-5)
 b.box(ink,0,y-10.33,0,w-5,1.14,d-5)
 for(const side of [-1,1])for(let u=-d/2+11;u<d/2-5;u+=18){
   b.box(edge,side*(w/2-3.8),y-h/2-8,u,1.21,h-16,.96)
 }
 t.finish('Counter • hinoki boards')
 b.finish('Counter • lacquer edge')
}

function stools(stage){
 for(const [x,z,n,dx,dz] of [[-165,-190,4,0,35],[-35,-165,4,0,37],[74,-298,7,0,42],[-94,-412,5,45,0],[-256,-211,5,0,43]]){
  const b=new Batch(stage.root,stage.toy)
  for(let j=0;j<n;j++){
    const px=x+j*dx,pz=z+j*dz
    b.origin(px,0,pz,j*.25)
    b.cyl(iron,0,-57,0,12,1.5)
    b.cyl(steel,0,-31,0,2.4,52)
    b.cyl(iron,0,-35,0,8,1.3)
    b.cyl(mahogany,0,-6.7,0,14,3.15)
    b.cyl(stool,0,-3.88,0,13.8,4.2)
    b.cyl(0xef5652,0,-1.8,0,13.28,.71)
    b.box(mahogany,0,1.18,12.7,18,18,2.19)
    b.box(stool,0,8.77,12.11,21,7,4.05)
  }
  b.finish('Counter stools').userData.serviceRange=168
 }
}

function candles(stage){
 const positions=[
  [-126,29,-119,4.6],[-74,29,-119,4.6],[-123,32,-90,6],[-77,32,-90,6],
  [-129,55,-39,7.1],[-44,59,-39,7.1],[-146,86,-18,10],[-24,92,-36,10],
  [-106,79,28,8.8],[-22,74,22,8.1],[31,74,95,6.5],[86,77,109,6.5],
  [145,58,48,8.6],[101,56,36,7.3],[-170,42,-223,7.3],[-207,49,-79,7.3]
 ]
 for(let i=0;i<7;i++)positions.push([186,63,-37-i*47,6.3],[84,56,-39-i*47,6.3])
 for(let i=0;i<7;i++)positions.push([-92+i*36,91,-488,8.2])
 for(let k=0;k<positions.length;k+=9){
  const b=new Batch(stage.root,stage.toy),lit=new Batch(stage.root,stage.light)
  for(const [x,y,z,r] of positions.slice(k,k+9))lantern(b,lit,x,y,z,r)
  b.finish('Pendant cords');lit.finish('Paper lanterns',false)
 }
}

function conveyor(stage,x,y,z,length,yaw,speed,count,scale=1){
 const b=new Batch(stage.root,stage.toy).origin(x,y,z,yaw)
 b.box(iron,0,-.63,0,17.3*scale,1.54,length)
 b.box(ink,0,.18,0,16.82*scale,.24,length)
 for(let d of [-1,1]){
  b.box(steel,d*8.51*scale,.31,0,.61,.64,length)
  b.box(0xe09c4a,d*8.51*scale,.66,0,.48,.13,length)
  const end=length*.5*d
  b.box(ink,0,4.55,end,18*scale,11,3.3)
  b.box(red,0,10.41,end,19*scale,1.56,4.1)
  b.box(brass,0,8.87,end,18*scale,.72,3.61)
 }
 for(let d=-length/2;d<length/2;d+=3.2){
   const r=8.4*scale
   b.quad(0x586178,[-r,.315,d],[-r,.315,d+.17],[r,.315,d+.17],[r,.315,d])
 }
 b.finish('Service belt')
 for(let i=0;i<count;i++){
  const order=x===-79?[4,2,6,1,3,5,4,0]:x===-121?[5,0,3,4,1,6,0,2]:null
  stage.food.push({kind:plateKinds[order?order[i]:(i+count+(speed<0?2:0))%plateKinds.length],x,y:y+.30,z,length,yaw,speed,phase:(i+.5)/count,scale:scale*.99,angle:yaw+.9+.45*sin(i*5.13)})
 }
}
function addFood(stage,kind,x,y,z,scale=1,angle=0){
 stage.food.push({kind,x,y,z,scale,angle})
 if(kind==='tea'||kind==='miso')stage.steam.push([x,y+(kind==='tea'?11:6.82)*scale,z,scale])
}
function kitchen(stage){
 const b=new Batch(stage.root,stage.toy).origin(28,0,29)
 const lit=new Batch(stage.root,stage.light).origin(28,0,29)
 b.box(steel,0,3.4,0,161,2.95,29)
 b.box(iron,0,-25,0,150,60,26)
 for(let i=-3;i<=3;i++){
   const x=i*21
   b.box(ink,x,4.96,0,19.72,.51,21)
   lit.cyl(0x4ce7ff,x,5.62,0,7.94,.87)
   b.cyl(iron,x,6.16,0,7.55,1.31)
   b.box(steel,x,-7,13.5,18,17,.69)
   b.cyl(red,x,-6,14.5,2.35,2.64,PI/2)
   addFood(stage,i%2?'miso':'tea',28+x,6.82,29,i%2?1.01:1.4,0)
 }
 b.box(iron,0,41,0,165,2,26)
 b.box(steel,0,46,0,150,9,19)
 for(let j=0;j<3;j++)b.box(steel,-53+j*53,96,0,21,103,19)
 lit.box(0xffe45e,0,39.78,1,146,.92,14)
 b.finish('Hot kitchen and extractor');lit.finish('Burners',false)
}

function bar(stage){
 const b=new Batch(stage.root,stage.toy).origin(6,0,-509)
 const lit=new Batch(stage.root,stage.light).origin(6,0,-509)
 const rand=random(123)
 b.box(indigo,0,25,0,285,225,6)
 for(let i=0;i<4;i++){
   const y=2+i*28
   b.box(edge,0,y,7,270,2.51,20.4)
   lit.box(0xffba63,0,y+2,7.7,269,2.22,15.2)
   for(let j=0;j<21;j++){
    const x=-117+j*11.62
    const top=11+5.1*rand(),col=[0x1b6654,0x42497f,0xad5425,0x447faa,0x255e45][Math.floor(rand()*5)]
    b.box(col,x,y+top*.5+2.99,9,7.8,top,7.66)
    b.box(col,x,y+top+5.15,9,3.78,5.64,3.65)
    b.box(j%2===0?brass:red,x,y+top+8.01,9,4.31,1.71,4.31)
    b.box(j%3===0?cream:j%3===1?red:lemon,x,y+top*.5+3.46,12.76,5.02,7,.64)
    b.box(ink,x+.08,y+top*.5+3.46,13.13,1.56,4.5,.35)
   }
 }
 b.finish('Tea and soda display')
 lit.finish('Backlit shelves',false)
}
function delivery(stage){
 // Bright, numbered cubbies give the transparent tube a stable vertical cue.
 const b=new Batch(stage.root,stage.toy).origin(183,0,-182)
 const lit=new Batch(stage.root,stage.light).origin(183,0,-182)
 const text=new Batch(stage.root,stage.boards)
 b.box(indigo,0,14,0,14,150,355)
 for(let j=0;j<8;j++){
  const z=-149+j*42.7
  b.box(steel,-8,29,z,4.21,37,38)
  b.box(ink,-10.1,29,z,4,34,34)
  lit.box(j%2?0x568efe:0xdf5c41,-12.53,29,z,1.25,29,31)
  card(text,j%8+8,169.5,29,z-182,27,27,PI*.5)
  lit.box(0xffc26c,-11,51,z,3,1.92,36)
  b.box(wood,-15,12,z,13,1.39,38)
 }
 b.finish('Order cubbies');lit.finish('Dispatch lights',false);text.finish('Order signs',false)
}

function steamClouds(stage){
 const n=stage.steam.length*8
 const m=new T.MeshBasicMaterial({map:lampTexture(),transparent:true,depthWrite:false,opacity:.24})
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    mvPosition.xy+=transformed.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
    gl_Position=projectionMatrix*mvPosition;`)
 }
 const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,n)
 o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.name='Steam';o.renderOrder=940
 stage.root.add(o);stage.cloud=o
}
function setupFood(stage){
 stage.dishMeshes=new Map()
 const counts=new Map()
 for(const item of stage.food)counts.set(item.kind,(counts.get(item.kind)||0)+1)
 const shared=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.046,side:T.DoubleSide})
 shared.userData.paint=true;shared.userData.noShadow=true
 for(const [kind,n] of counts)for(let level=0;level<2;level++){
   const o=makeDish(kind,1,level).children[0]
   const inst=new T.InstancedMesh(o.geometry,shared,n)
   o.material.dispose()
   inst.count=0;inst.frustumCulled=false;inst.castShadow=false;inst.receiveShadow=true
   inst.name='Service · '+kind;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
   stage.root.add(inst);stage.dishMeshes.set(kind+level,inst)
 }
 const shadowMap=canvasTexture(128,128,(ctx,w,h)=>{
  let g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  g.addColorStop(0,'#160722ff');g.addColorStop(.57,'#140525e0');g.addColorStop(.85,'#15031e5a');g.addColorStop(1,'#00000000')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 })
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),stage.food.length)
 shadows.count=0;shadows.frustumCulled=false;shadows.renderOrder=899;stage.shadows=shadows;stage.root.add(shadows)
}

export function buildVenue(stage){
 stage.timber=woodMaterial()
 stage.light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});stage.light.color.multiplyScalar(1.8)
 stage.boards=boardsMaterial()
 stage.food=[];stage.steam=[]
 ceiling(stage)
 wall(stage,-18,249,584,0)
 wall(stage,-18,-551,584,PI)
 wall(stage,-307,-151,800,-PI/2)
 wall(stage,271,-151,800,PI/2)
 island(stage,-96,13.68,-118,104,168)
 island(stage,-63,5.4,-7,96,61)
 island(stage,26,4.6,63,207,83)
 island(stage,126,10.4,-176,72,391)
 island(stage,42,5.4,-424,218,126)
 island(stage,3,11.8,-211,108,232)
 island(stage,-190,6.26,-158,83,195)
 island(stage,-145,6.2,-260,130,62)
 stools(stage)
 noren(stage,-79,83,98,168,47,0,5,[13,8,0,10,15])
 noren(stage,-78,121,55,244,29,0,8,[9,14,11,1,8,15,10,12])
 noren(stage,32,78,168,216,44,0,6,[11,2,12,8,3,13])
 noren(stage,-134,69,-320,157,51,PI,4,[6,4,1,10])
 noren(stage,168,99,-199,261,41,PI/2,7,[8,9,5,10,14,11,15])
 noren(stage,-253,73,-146,236,54,-PI/2,6,[1,6,2,14,13,3])
 candles(stage);kitchen(stage);bar(stage);delivery(stage)
 conveyor(stage,-121,13.78,-131,140,0,-6.7,8)
 conveyor(stage,-79,13.78,-140,122,0,7.2,7)
 conveyor(stage,103,10.4,-181,345,0,11,16)
 conveyor(stage,150,10.4,-181,345,0,-12.3,16)
 conveyor(stage,-211,6.26,-153,165,0,-8.3,8)
 conveyor(stage,26,5,84,186,PI/2,9.8,9)
 conveyor(stage,28,5.45,-466,174,PI/2,-6.4,9)
 for(const [kind,x,z,a,s] of [
  ['soy',-137,-143,.55,1.26],['tea',-135,-168,0,1.54],['miso',-63,-148,.5,1.26],
  ['chopsticks',-65,-120,.2,1.29],['maki',-137,-104,-.28,1.13],['tea',-58,-92,.6,1.3],
  ['soy',-137,-72,.14,1.43],['egg',-62,-189,.05,1.04]
 ])addFood(stage,kind,x,13.71,z,s,a)
 for(let j=0;j<6;j++){
  addFood(stage,j%2?'miso':'tea',-24,11.81,-302+j*37,1.42,.2*j)
  addFood(stage,j%2?'chopsticks':'soy',47,11.81,-294+j*35,1.13,.12*j)
 }
 details(stage)
 setupFood(stage);steamClouds(stage)
 stage.range=[]
 stage.root.traverse(o=>{if(o.userData.serviceRange)stage.range.push(o)})
}
const matrix=new T.Matrix4(),q=new T.Quaternion(),yAxis=new T.Vector3(0,1,0),xyz=new T.Vector3(),scale=new T.Vector3()
export function animateVenue(stage,g){
 const t=g.t,cars=g.drivers
 animateDetails(stage,t)
 for(const item of stage.food){
   let x=item.x,z=item.z,angle=item.angle,size=item.scale
   if(item.length){
    const f=(item.phase+item.speed*t/item.length)%1
    const l=(f+.5)%1
    const d=((l+1)%1-.5)*item.length
    x+=sin(item.yaw)*d;z+=cos(item.yaw)*d
    size*=clamp((item.length*.5-Math.abs(d))/9,0,1)
   }
   item.cx=x;item.cz=z;item.size=size
 }
 const steam=stage.cloud;steam.count=0
 for(const [x,y,z,r] of stage.steam){
  if(!cars.some(p=>!p.ai&&(p.x-x)**2+(p.z-z)**2<145**2))continue
  for(let j=0;j<8;j++){
   const age=(t*.4+j*.125)%1,size=r*(3+age*11)*Math.sin(age*PI)
   matrix.makeScale(size,size*1.4,1).setPosition(x+r*sin(j*3+t*1.88)*(1+age),y+age*r*16,z+r*cos(j*3.43+t*2.1)*1.45)
   steam.setMatrixAt(steam.count++,matrix)
  }
 }
 steam.instanceMatrix.needsUpdate=true
}

// Instance lists are built per viewport. A nearby dish for player three must
// never cost full geometry on every other view or vanish from their camera.
const frustum=new T.Frustum(),clip=new T.Matrix4(),sphere=new T.Sphere()
export function focusVenue(stage,camera,width){
 const dishes=stage.dishMeshes
 camera.updateMatrixWorld()
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const o of stage.range){
   const d=o.geometry.boundingSphere
   o.visible=d.center.distanceToSquared(camera.position)<(o.userData.serviceRange+d.radius)**2
 }
 for(const inst of dishes.values())inst.count=0
 stage.shadows.count=0
 const sizeLimit=width>800?48:30
 for(const item of stage.food){
   const {cx:x,cz:z,y,size,angle,kind}=item
   if(size<.05)continue
   sphere.center.set(x,y+4*size,z);sphere.radius=13*size+1
   const d2=sphere.center.distanceToSquared(camera.position)
   if(d2>240**2||!frustum.intersectsSphere(sphere))continue
   const o=dishes.get(kind+(d2<sizeLimit**2?0:1))
   matrix.compose(xyz.set(x,y,z),q.setFromAxisAngle(yAxis,angle),scale.setScalar(size))
   o.setMatrixAt(o.count++,matrix)
   if(d2>132**2)continue
   const radius=size*(kind==='soy'||kind==='tea'?13:20)
   matrix.makeRotationX(-PI/2).scale(scale.set(radius,radius,1)).setPosition(x,y+.034,z)
   stage.shadows.setMatrixAt(stage.shadows.count++,matrix)
 }
 for(const inst of dishes.values()){
   inst.visible=inst.count>0
   if(inst.visible)inst.instanceMatrix.needsUpdate=true
 }
 stage.shadows.visible=stage.shadows.count>0
 if(stage.shadows.visible)stage.shadows.instanceMatrix.needsUpdate=true
}
