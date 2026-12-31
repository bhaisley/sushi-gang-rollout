import {printLabel} from './print.js'
// Shop paintings, drink labels, order tickets and small kitchen machinery.
// One locally drawn atlas serves both the large mural and the tiny paper goods.
import * as T from './vendor/three.module.js'
import {Batch,canvasTexture,ink,red,cream,brass,lemon,teal} from './sky-paint.js'
import {TAU} from './sky-track.js'

const {PI,cos,sin}=Math
const textFont='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",sans-serif'
const paper='#ffe9b8',blue='#152144',ruby='#ef3937',orange='#ffa42a',foam='#9ee8e6'
const iron=0x41435b,steel=0xc7dfdf,black=0x121531,copper=0xaa4035,mahogany=0x74382b
const brands=[
 ['抹茶','MATCHA','#117b5b',0x155354,0x49d087],
 ['ゆず','YUZU','#f98b29',0xc96624,0xffbd21],
 ['ラムネ','RAMUNE','#207ac6',0x2662a6,0x5fdefd],
 ['もも','PEACH','#d23d67',0xc24461,0xff9580],
 ['麦茶','BARLEY','#884231',0x642f38,0xe28132]
]

function oval(c,fill,x,y,rx,ry=rx,a=0,stroke='',width=4){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function poly(c,fill,points,stroke='',width=6){
 c.beginPath();c.moveTo(...points[0])
 for(let i=1;i<points.length;i++){
  const p=points[i]
  if(p.length===2)c.lineTo(...p)
  if(p.length===4)c.quadraticCurveTo(...p)
  if(p.length===6)c.bezierCurveTo(...p)
 }
 c.closePath();c.fillStyle=fill;c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineJoin='round';c.lineWidth=width;c.stroke()}
}
function fish(c,x,y,angle,size,main,light){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,Math.abs(size))
 poly(c,main,[[-64,-115],[-49,-196],[3,-161],[34,-195],[94,-118],[159,-138],[231,-51]],blue,12)
 poly(c,main,[[167,-11],[247,-98,353,-91],[324,-55,295,9],[343,57,359,123],[261,119,177,22]],blue,16)
 for(let j=0;j<3;j++)poly(c,light,[[194,11],[277+j*17,57+j*15],[287+j*17,77+j*15]],blue,3)
 poly(c,main,[[-272,-18],[-215,-177,46,-205,238,0],[80,171,-182,133,-267,45],[-222,31],[-281,14]],blue,16)
 poly(c,light,[[-262,45],[-96,102,114,28,226,0],[57,140,-196,132,-262,45]])
 oval(c,paper,-193,-49,34,34,0,blue,11)
 oval(c,blue,-199,-48,23)
 oval(c,'#fff',-208,-55,8)
 poly(c,light,[[-137,-81],[-97,-25,-133,55],[-102,37,-93,-41,-137,-81]],blue,4)
 for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
  const x=-58+50*i+19*j,y=-92+33*j+.00148*x*x
  poly(c,light,[[x,y],[x+19,y+2,x+12,y+24],[x+30,y+4,x,y]])
 }
 poly(c,light,[[-60,1],[48,25,155,82],[3,110,-60,1]],blue,9)
 poly(c,light,[[-222,-87],[-159,-140,-78,-130],[-160,-113,-222,-87]])
 c.restore()
}
function mural(c){
 c.save()
 c.beginPath();c.rect(0,0,2048,576);c.clip()
 c.fillStyle='#132b54';c.fillRect(0,0,2048,576)
 for(let i=0;i<5;i++)for(let j=-1;j<18;j++){
  const a=129*j+i%2*65
  for(let k=0;k<4;k++){
   c.lineWidth=5;c.strokeStyle='#23446c';c.beginPath()
   c.arc(a,i*62+83,55-12*k,PI,TAU);c.stroke()
  }
 }
 oval(c,ruby,1015,302,243,243,0,paper,9)
 for(let j=0;j<5;j++){
  const y=306+38*j
  c.fillStyle='#be2132';c.fillRect(799+j*17,y,432-34*j,13+3*j)
 }
 for(let j=0;j<3;j++){
  const x=110+j*771,y=95+26*j
  c.fillStyle=paper;c.fillRect(x,y,323,12);c.fillRect(x+47,y-20,238,10)
  oval(c,paper,x+129,y-12,58,31);oval(c,paper,x+182,y-8,76,18)
 }
 fish(c,578,254,.21,1.16,ruby,orange)
 fish(c,1467,243,-.23,-1.05,'#327cc6',foam)
 // Two broken bands of sea foam cross the sun and the lower fins.
 for(let j=0;j<2;j++)for(let i=-2;i<9;i++){
   const x=i*307-71*j,y=427+91*j+30*cos(i*2.1+j)
   poly(c,j?'#173b6d':'#2863a0',[[x-149,y+158],[x-17,y+26,x+82,y-114,x+203,y-54],
    [x+237,y-28,x+218,y-12],[x+78,y-65,x+151,y+88,x+360,y+129],[x+337,592],[x-149,592]],paper,10)
   poly(c,foam,[[x-49,y+92],[x+41,y-61,x+148,y-35],[x+23,y-12,x-49,y+92]])
   for(let k=0;k<5;k++)oval(c,paper,x+169+26*k,y-53-42*sin(k*.76),12-k*1.91)
 }
 for(let i=0;i<18;i++){
  const x=45+114*i,y=56+268*(sin(i*1.93)*.5+.5)
  if(x<225||x>1819||x>827&&x<1190){
   poly(c,orange,[[x,y-26],[x+6,y-6],[x+19,y],[x+6,y+6],[x,y+28],[x-6,y+6],[x-19,y],[x-6,y-6]])
  }
 }
 c.restore()
}
function label(c,k){
 const [name,en,col]=brands[k]
 c.fillStyle=paper;c.fillRect(0,0,256,448)
 c.fillStyle=col;c.fillRect(0,0,256,24);c.fillRect(0,412,256,36)
 oval(c,col,127,124,87,87,0,blue,7)
 if(k===0||k===4){
  for(let i=-1;i<=1;i++)oval(c,paper,123+i*33,119+Math.abs(i)*21,15,51,i*1.01)
 }else if(k===2){
  for(const [x,y,r] of [[99,139,30],[150,86,19],[166,144,15]])oval(c,foam,x,y,r,r,0,paper,6)
 }else{
  oval(c,orange,121,136,45,49,.07,paper,6)
  oval(c,'#217251',148,84,31,16,-.45,paper,5)
 }
 c.font='900 89px '+textFont;c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=blue;printLabel(c,16+k,name,128,274,221)
 c.fillStyle=col;c.fillRect(42,329,172,6)
 c.fillStyle=blue;c.font='italic 1000 42px Arial,sans-serif';c.fillText(en,128,373,205)
}
function ticket(c,k){
 c.fillStyle=paper;c.fillRect(0,0,256,448)
 c.fillStyle=[ruby,blue,'#167b7f'][k];c.fillRect(0,0,256,113)
 c.font='900 54px '+textFont;c.fillStyle=paper;c.textAlign='center';c.textBaseline='middle'
 printLabel(c,21+k,['注文','寿司','出前'][k],128,75,195)
 c.fillStyle=blue;c.font='italic 1000 128px "Arial Black",Arial,sans-serif'
 c.fillText(['27','08','15'][k],128,209,224)
 for(let j=0;j<4;j++){c.fillRect(33,293+j*31,130-j%2*31,8);c.fillRect(193,293+j*31,30,8)}
 oval(c,'#dd30304f',174,356,51,51,0,ruby,9)
 c.fillStyle=ruby;c.font='900 57px '+textFont;printLabel(c,24,'済',174,357,76)
}
export function printShop(){
 const map=canvasTexture(2048,1024,c=>{
  mural(c)
  for(let i=0;i<8;i++){
   c.save();c.translate(i*256,576)
   if(i<5)label(c,i)
   else ticket(c,i-5)
   c.restore()
  }
 })
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}
function print(batch,rect,a,b,c,d){
 const n=batch.uv.length,[x,y,w,h]=rect
 const u=x/2048,r=(x+w)/2048,v=1-y/1024,t=1-(y+h)/1024
 batch.quad(0xffffff,a,b,c,d)
 batch.uv.splice(n,8,u,v,r,v,r,t,u,t)
}
export function banner(stage,x,y,z,w,h,yaw,n){
 const b=new Batch(stage.root,stage.prints).origin(x,y,z,yaw)
 const width=w/n
 for(let i=0;i<n;i++){
   // The diners face the front. The racing line comes up behind the cloth.
   const left=(i-n*.5)*width+.51,right=left+width-1.02
   print(b,[2040*i/n+4,5,2040/n-4,565],[left,h*.5-4.5,.52],[right,h*.5-4.5,.52],
    [right,-h*.5+2.42,.52],[left,-h*.5+2.42,.52])
 }
 const o=b.finish('Sea bream and tuna • hand-painted noren',false)
 o.userData.serviceRange=221
}

function beverage(b,labels,i,j){
 const k=(i*2+Math.floor(j/3)+Math.floor(j/9))%5
 const [, ,col,glaze]=brands[k]
 const x=(j-10)*11.62,y=5.13+i*28,z=9+.74*cos(i*7+j*1.26)
 const turn=.19*sin(j*3.85+i)
 const top=10.64+1.88*(1+cos(i*1.4+k*2.41))+(j%3)*.67
 const r=k===3?4.81:4.28,neck=k===2?1.34:k===4?2.72:1.84
 const cap=k===2?teal:k===0?lemon:k===3?0xff95a4:brass
 const point=(a,r,h)=>[x+sin(a+turn)*r,y+h,z+cos(a+turn)*r]
 const n=9
 for(let u=0;u<n;u++){
   const a=(u-.5)*TAU/n,d=a+TAU/n
   const band=(color,ra,rb,h1,h2)=>b.quad(color,point(a,ra,h1),point(d,ra,h1),point(d,rb,h2),point(a,rb,h2))
   band(col,r*.91,r,0,.71)
   band(col,r,r,.71,top)
   band(glaze,r,neck,top,top+2.3)
   band(col,neck,neck,top+2.3,top+5.43)
   band(cap,neck+.24,neck+.24,top+5.43,top+6.81)
   b.quad(cap,point(a,neck+.24,top+6.81),point(d,neck+.24,top+6.81),[x,y+top+6.81,z],[x,y+top+6.81,z])
 }
 // A specular dash along the glazed bottle edge and a label that wraps
 // around three facets rather than floating in front of a rectangular prop.
 b.quad(glaze,point(-1.72,r+.05,2.1),point(-1.61,r+.05,3.1),
    point(-1.61,r+.05,top-.32),point(-1.72,r+.05,top-.62))
 for(let u=-1;u<=1;u++){
  const a=(u-.5)*TAU/n,d=a+TAU/n
  print(labels,[k*256+3+(u+1)*250/3,580,250/3,437],point(a,r+.035,top-.76),point(d,r+.035,top-.76),
       point(d,r+.035,1.18),point(a,r+.035,1.18))
 }
}

export function teaBar(stage){
 const at=mat=>new Batch(stage.root,mat).origin(6,0,-509)
 const b=at(stage.toy),lit=at(stage.light),labels=at(stage.prints)
 b.box(ink,0,25,0,285,225,6)
 for(let i=0;i<4;i++){
   const y=2+i*28
   b.box(mahogany,0,y,7,270,2.51,20.4)
   b.box(brass,0,y-.49,17.31,270,.51,.39)
   lit.box(0xffba63,0,y+2,7.7,269,2.22,15.2)
   for(let j=0;j<21;j++)beverage(b,labels,i,j)
 }
 for(let j=0;j<=7;j++){
   const x=(j-3.5)*34.86
   b.box(mahogany,x,58,7,1.2,115,19.5)
   b.box(brass,x,56,16.94,.45,114,.44)
 }
 const glass=b.finish('Glazed tea and soda bottles')
 glass.userData.serviceRange=236
 lit.finish('Backlit shelves',false)
 labels.finish('Hand-printed bottle labels',false).userData.serviceRange=172
}

export function tickets(stage){
 const b=new Batch(stage.root,stage.toy)
 const tags=new Batch(stage.root,stage.prints)
 const lit=new Batch(stage.root,stage.light)
 // Spring clips under the heat lamps. Pole centres are offset from the
 // banked kitchen cut so the tickets stay clear of a wide or reversing car.
 b.origin(33,4.6,43.9);lit.origin(33,4.6,43.9)
 b.box(iron,0,1.14,0,130,2.2,1.91)
 b.box(black,0,7.57,0,130,2.29,2.41)
 b.box(steel,0,8.46,1.18,130,.76,1.46)
 b.box(copper,0,7.41,1.28,130,.73,.33)
 for(let k=0;k<7;k++){
   b.box(steel,-63+k*21,4.2,0,.95,8.23,1.72)
   lit.box(k%3?0x42eac5:0xff7a25,-63+k*21,7.47,1.56,2.32,.71,.33)
 }
 for(let k=0;k<16;k++){
   const x=-57+k*7.5+.51*cos(k*4.98),y=7.03,z=1.61
   const a=.21+.18*sin(k*1.86),f=5.67+.66*sin(k*3.3),d=f*cos(a)
   b.cyl(iron,x,y,z,.35,2.82,0,0,PI/2)
   b.cyl(brass,x,y,z,.38,1.9,0,0,PI/2)
   tags.origin(x+33,y+4.6,z+43.9,a)
   const corner=(side,h)=>[side*1.87,-d*h,.11+sin(a)*f*h]
   print(tags,[256*(5+(k+Math.floor(k/4))%3)+4,580,248,438],corner(-1,0),corner(1,0),corner(1,1),corner(-1,1))
 }
 for(const o of [b.finish('Kitchen ticket rail'),tags.finish('Order tickets'),lit.finish('Order ready',false)])o.userData.serviceRange=121
}

function donabe(stage,b,x,h,z,style){
 b.origin(x,h,z)
 const body=style===0?0x42b79c:style===1?0xeb5137:0xffca45
 const lid=style===0?0x197e78:style===1?0x992c3f:0xa74a33
 b.cyl(iron,0,.7,0,6.45,1.4)
 b.oval(body,0,4.7,0,7.97,4.66,7.97)
 b.cyl(body,0,6.79,0,7.81,3.38)
 b.cyl(cream,0,5.3,0,7.98,.46)
 b.cyl(cream,0,6.23,0,7.9,.35)
 b.cyl(lid,0,8.59,0,8.17,.85)
 for(const side of [-1,1]){
   b.dot(lid,side*8.03,7.29,0,2.13,.89,2.25)
   b.dot(body,side*8.87,7.51,0,1.1,.72,1.43)
 }
 b.oval(cream,0,8.86,0,7.96,2.51,7.96)
 b.cyl(lid,0,11.02,0,2.21,1.36)
 b.dot(lid,0,11.83,0,2.1,.77,2.1)
 b.dot(black,3.37,10.89,2.02,.56,.15,.56)
 stage.steam.push([x+3.37,h+10.76,z+2.02,1.16])
}

function omelette(stage,b,x,h,z){
 b.origin(x,h,z)
 b.cyl(iron,0,.86,0,6.31,1.66)
 b.cyl(copper,0,1.88,0,7.45,1.5)
 b.cyl(iron,0,2.99,0,8.33,1.42)
 b.cyl(steel,0,3.67,0,8.46,.48)
 b.cyl(black,0,3.93,0,7.78,.52)
 b.rod(steel,[2,2,5],[3.3,3.6,9.61],1.23)
 b.rod(mahogany,[3.3,3.6,9.61],[4.55,5.45,13.61],1.54)
 stage.steam.push([x-3,h+4.2,z-2,.91])
 const pan=new T.Group()
 stage.root.add(pan)
 const food=new Batch(pan,stage.toy)
 food.box(lemon,0,0,0,8.53,3.23,6.12)
 for(let j=-1;j<=1;j++)food.box(j===1?0xffdd3c:0xff9e28,0,.76*j,0,8.71,.39,6.21)
 food.box(0xffeb79,0,1.51,0,8.72,.62,6.25)
 food.box(black,0,0,0,2.28,3.84,6.53)
 food.box(0x36644c,.59,0,0,.31,4.01,6.57)
 food.finish('Flying tamago')
 stage.omelettes.push({pan,x,y:h+6.24,z})
}
export function hotplate(stage){
 const b=new Batch(stage.root,stage.toy)
 stage.omelettes=[]
 for(const [j,x] of [-14,28,91].entries())donabe(stage,b,x,6.82,29,j)
 for(const x of [7,49])omelette(stage,b,x,6.82,29)
 b.finish('Earthenware and pans').userData.serviceRange=172
}
export function cook(stage,t){
 for(const [j,{pan,x,y,z}] of stage.omelettes.entries()){
   const u=Math.max(0,Math.min(1,((t*.57+j*.442)%1-.14)*1.4))
   const height=4*u*(1-u)
   pan.position.set(x+1.81*sin(TAU*u),y+15.73*height,z+2.88*height)
   pan.rotation.set(TAU*u,TAU*.034*sin(TAU*u),-.11*height)
 }
}
