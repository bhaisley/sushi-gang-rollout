// Building blocks of the harbour: lofted bodies, planks, fish, boats, signs.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture,ink,red,brass,lemon,cream} from '../sky-paint.js'
import {clamp,mix,smooth} from '../course-kit.js'
import {random,prop,near,path,lowPath,widthAt} from './kit.js'
export const {sin,cos,PI,hypot}=Math,TAU=PI*2
export const SEA=2,QUAY=5.4
export const timber=0xb87a45,oak=0x8a5632,tar=0x3a2d33,white=0xfff6e6,steel=0xa9bcc6,iron=0x46536a,
 rust=0xe8642c,coral=0xff6a4d,jade=0x1f9d8f,sky=0x8fdcf2,navy=0x1d3a66,rope=0xe9c98c,stone=0x8d8f9c
// Everything that shares one clock in the shaders.
export const clock={value:0}
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,20,14),pole=new T.CylinderGeometry(1,1,1,14)
const q=new T.Quaternion(),m4=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),e=new T.Euler()

const stub=new T.CylinderGeometry(.8,1,1,5,1,true)
// Small balls get by with far fewer faces.
export const ball=(b,c,x,y,z,r,ry=r,rz=r,ax=0,ay=0,az=0)=>{
 const big=Math.max(r,ry,rz)
 if(big<.62)b.dot(c,x,y,z,r,ry,rz,ax,ay,az)
 else if(big<3.2)b.oval(c,x,y,z,r,ry,rz,ax,ay,az)
 else b.mesh(round,c,x,y,z,r,ry,rz,ax,ay,az)
}
export const drum=(b,c,x,y,z,r,h,ax=0,ay=0,az=0)=>b.mesh(pole,c,x,y,z,r,h,r,ax,ay,az)
// A square beam between two points, h tall and w wide.
export function beam(b,c,a,z,w,h=w){
 Z.set(z[0]-a[0],z[1]-a[1],z[2]-a[2]);const length=Z.length();Z.divideScalar(length)
 X.set(0,1,0).cross(Z);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();Y.crossVectors(Z,X)
 q.setFromRotationMatrix(m4.makeBasis(X,Y,Z))
 b.mesh(cube,c,(a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2,w,h,length,0,0,0,q)
}
// A cheap tapered stem for things drawn in hundreds.
export function stem(b,c,a,z,w,shape=stub){
 Y.set(z[0]-a[0],z[1]-a[1],z[2]-a[2]);const length=Y.length()
 q.setFromUnitVectors(Z.set(0,1,0),Y.divideScalar(length))
 b.mesh(shape,c,(a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2,w,length,w,0,0,0,q)
}
// Would a straight piece from a to z reach into the space of the cars?
export function free(a,z,r=.5){
 const n=Math.ceil(hypot(z[0]-a[0],z[1]-a[1],z[2]-a[2])/2)
 for(const points of [path,lowPath])for(let i=0;i<points.length;i+=3){
  const p=points[i]
  if(Math.abs(p.x-(a[0]+z[0])/2)+Math.abs(p.z-(a[2]+z[2])/2)>n*2+20)continue
  const w=widthAt(p.s,points===lowPath)+.4+r
  for(let k=0;k<=n;k++){
   const x=mix(a[0],z[0],k/n)-p.x,y=mix(a[1],z[1],k/n)-p.y,v=mix(a[2],z[2],k/n)-p.z
   if(Math.abs(x*p.fx+y*p.fy+v*p.fz)>1.9)continue
   const h=x*p.ux+y*p.uy+v*p.uz
   if(h>-.9-r*.6&&h<9.5+r&&Math.abs(x*p.lx+y*p.ly+v*p.lz)<w)return false
  }
 }
 return true
}
// Rotate and scale whatever the batch draws next.
export function turn(b,x=0,y=0,z=0,s=1){
 b.base.multiply(m4.makeRotationFromEuler(e.set(x,y,z,'YXZ')));if(s!==1)b.base.multiply(m4.makeScale(s,s,s))
 return b
}
export const shift=(b,x,y,z)=>{b.base.multiply(m4.makeTranslation(x,y,z));return b}
// A skin over a grid of points. at(u,v) gives a point, tint(u,v) a colour for
// each face, so bands of colour stay crisp while the shading is smooth.
export function loft(b,rows,cols,at,tint){
 const p=[],n=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)p.push(new T.Vector3(...at(i/rows,j/cols)))
 const wrap=p[cols].distanceTo(p[0])+p[(cols+1)*(rows>>1)].distanceTo(p[(cols+1)*(rows>>1)+cols])<1e-4
 const P=(i,j)=>p[clamp(i,0,rows)*(cols+1)+(wrap?(j+cols)%cols:clamp(j,0,cols))]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  // A ring which closes to a point borrows the direction of its neighbour.
  X.subVectors(P(i+1,j),P(i-1,j)).normalize()
  Y.subVectors(P(i,j+1),P(i,j-1))
  if(Y.lengthSq()<1e-8)Y.subVectors(P(i?i-1:1,j+1),P(i?i-1:1,j-1))
  n.push(new T.Vector3().crossVectors(X,Y.normalize()).normalize())
 }
 const c=new T.Color(),w=new T.Vector3()
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const at0=b.p.length/3;c.set(tint((i+.5)/rows,(j+.5)/cols))
  for(const k of [i*(cols+1)+j,(i+1)*(cols+1)+j,(i+1)*(cols+1)+j+1,i*(cols+1)+j+1]){
   w.copy(p[k]).applyMatrix4(b.base);b.p.push(w.x,w.y,w.z)
   w.copy(n[k]).transformDirection(b.base);b.n.push(w.x,w.y,w.z)
   b.c.push(c.r,c.g,c.b);b.uv.push(0,0)
  }
  b.indices.push(at0,at0+1,at0+2,at0,at0+2,at0+3)
 }
}
// A round body turned on the y axis. profile: [[radius,height,colour]...]
export function turned(b,x,z,profile,n=18){
 const last=profile.length-1
 loft(b,last,n,(u,v)=>{const [r,y]=profile[Math.round(u*last)];return [x+r*cos(v*TAU),y,z-r*sin(v*TAU)]},u=>profile[Math.min(last,Math.floor(u*last)+1)][2])
}
// A flat plate cut from an outline. map(x,y,d) places it, d is the side.
export function plate(b,c,outline,map,edge=c){
 const n=outline.length,mid=outline.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0])
 for(let i=0;i<n;i++){
  const a=outline[i],z=outline[(i+1)%n]
  for(const d of [-1,1])b.quad(c,map(...mid,d),map(...a,d),map(...z,d),map(...z,d))
  b.quad(edge,map(...a,-1),map(...z,-1),map(...z,1),map(...a,1))
 }
}
export const curve=table=>u=>{
 let i=1;while(i<table.length-1&&table[i][0]<u)i++
 const [a,x]=table[i-1],[z,y]=table[i]
 return mix(x,y,clamp((u-a)/(z-a),0,1))
}

// Planks with a painted grain. Boxes get uvs in metres.
export function woodMaterial(){
 const map=canvasTexture(512,512,(c,w,h)=>{
  const r=random(611)
  for(let i=0;i<8;i++){
   const y=i*64
   c.fillStyle=['#fff1dc','#f0dabf','#fbe6ca','#e6cdb0'][i*5%4];c.fillRect(0,y,w,64)
   for(let j=0;j<46;j++){
    const v=y+r()*62,a=r()*6
    c.strokeStyle=r()<.5?'#7a45221f':'#ffffff30';c.lineWidth=.8+r()*2.4;c.beginPath()
    for(let x=0;x<=w;x+=16)c[x?'lineTo':'moveTo'](x,v+2*sin(x/w*TAU+a)+sin(x/w*TAU*3+a))
    c.stroke()
   }
   c.fillStyle='#3a1d1470';c.fillRect(0,y,w,4);c.fillStyle='#ffffff60';c.fillRect(0,y+4,w,2)
   const x=r()*w;c.fillStyle='#3a1d1460';c.fillRect(x,y,4,64)
   for(const k of [-9,13])for(const g of [14,48]){c.fillStyle='#35231f90';c.beginPath();c.arc(x+k,y+g,3,0,TAU);c.fill()}
  }
 })
 const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.72,metalness:.02})
 m.shininess=14;m.name='Wharf planks'
 return m
}
// along: boards run along x or z
export function plank(b,c,x,y,z,w,h,d,yaw=0,along='x',size=18){
 const at=b.uv.length
 b.box(c,x,y,z,w,h,d,0,yaw)
 const faces=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]
 for(let k=0;k<6;k++)for(let j=0;j<4;j++){
  const i=at+8*k+2*j,[a,v]=faces[k],s=b.uv[i]*a/size,t=b.uv[i+1]*v/size
  if((k===2||k===3)&&along==='z'){b.uv[i]=t;b.uv[i+1]=s}else{b.uv[i]=s;b.uv[i+1]=t}
 }
}

// Painted boards. The short Japanese words are all plain market vocabulary.
const words=[
 ['魚市場','FISH MARKET',0],['大漁','BIG CATCH',1],['氷','ICE',2],['まぐろ','TUNA',0],
 ['えび','SHRIMP',1],['かに','CRAB',3],['いか','SQUID',2],['港','HARBOR',0],
 ['たこ','OCTOPUS',3],['鮮魚','FRESH FISH',2],['朝市','MORNING MARKET',1],['さけ','SALMON',3],
 ['貝','SHELLFISH',1],['海','SEA',2],['大漁丸','BIG CATCH NO. 1',0],['','SUSHI GANG',3]
]
export function boardMaterial(){
 const map=canvasTexture(2048,1024,(c,w,h)=>{
  for(let i=0;i<16;i++){
   const [word,en,k]=words[i]
   c.save();c.translate(i%4*512,Math.floor(i/4)*256)
   const bg=['#1b3a68','#e5432f','#0d86ad','#ffc93d'][k],fg=['#fff3d5','#fff3d5','#ffffff','#27304d'][k]
   c.fillStyle=bg;c.fillRect(0,0,512,256)
   c.strokeStyle=fg;c.lineWidth=8;c.strokeRect(13,13,486,230)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   if(word){
    c.font='900 132px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans CJK JP","Noto Sans JP",sans-serif'
    c.fillText(word,256,104,440)
    c.font='italic 1000 46px "Arial Black",Arial,sans-serif';c.fillText(en,256,204,430)
   }else{c.font='italic 1000 74px "Arial Black",Arial,sans-serif';c.fillText(en,256,132,440)}
   c.restore()
  }
 })
 const m=new T.MeshBasicMaterial({map,side:T.DoubleSide});m.name='Harbour boards'
 return m
}
export const WORD={market:0,catch:1,ice:2,tuna:3,shrimp:4,crab:5,squid:6,harbor:7,octopus:8,fresh:9,morning:10,salmon:11,shell:12,sea:13,ship:14,gang:15}
// The front faces local -z.
export function board(b,word,x,y,z,w,h,yaw=0){
 const i=WORD[word],n=b.uv.length,c=cos(yaw),s=sin(yaw),p=(u,v)=>[x+u*c,y+v,z-u*s]
 b.quad(0xffffff,p(w/2,h/2),p(-w/2,h/2),p(-w/2,-h/2),p(w/2,-h/2))
 const u=i%4/4,v=1-Math.floor(i/4)/4,k=.004
 b.uv.splice(n,8,u+k,v-k,u+.25-k,v-k,u+.25-k,v-.25+k,u+k,v-.25+k)
}

const skins={
 tuna:{back:0x17336e,line:0x2f78c4,side:0xbfd6e4,belly:0xf7f7ef,fin:0x1d3f7c,small:0xffc928},
 salmon:{back:0xf0603f,line:0xff8a5c,side:0xffb394,belly:0xfff0e0,fin:0xd9452f,small:0xd9452f},
 mackerel:{back:0x178a8f,line:0x0f5d72,side:0xa9e3dc,belly:0xf6fbf0,fin:0x137280,small:0x137280},
 bream:{back:0xe33a3c,line:0xf35a50,side:0xff8d7a,belly:0xffe6d6,fin:0xc9262f,small:0xff6a50}
}
const body=curve([[0,.03],[.03,.24],[.08,.46],[.16,.74],[.27,.95],[.38,1],[.5,.93],[.62,.74],[.75,.47],[.86,.23],[.94,.11],[1,.08]])
// A fish of length L with its head at +z. bend curls it into a leap.
export function fish(b,L,{kind='tuna',bend=0,fat=1,lod=0}={}){
 const s=skins[kind],H=L*.145*fat,W=L*.105*fat,R=bend?L/bend:0
 const at=(u,x,y)=>{const a=(.5-u)*bend;return bend?[x,R*(cos(a)-1)+y*cos(a),R*sin(a)+y*sin(a)]:[x,y,(.5-u)*L]}
 loft(b,lod?9:20,lod?8:16,(u,v)=>{const r=body(u);return at(u,-W*r*sin(v*TAU),H*r*cos(v*TAU)*(cos(v*TAU)<0?.92:1))},(u,v)=>{
  const k=cos(v*TAU)
  if(kind==='mackerel'&&k>.1&&sin(u*72+k*3)>.3)return s.line
  return k>.42?s.back:k>.16?s.line:k>-.45?s.side:s.belly
 })
 const fin=(c,points,t=.006)=>plate(b,c,points,(u,y,d)=>at(u,d*L*t,y*L))
 fin(s.fin,[[.3,.12],[.4,.245],[.43,.24],[.43,.13]])
 fin(s.small,[[.53,.1],[.63,.245],[.655,.235],[.6,.09]])
 fin(s.small,[[.55,-.1],[.64,-.21],[.66,-.2],[.62,-.08]])
 // The tail is a crescent.
 fin(s.fin,[[.96,0],[1.045,.17],[1.1,.205],[1.055,.08],[1.035,0]])
 fin(s.fin,[[.96,0],[1.045,-.17],[1.1,-.205],[1.055,-.08],[1.035,0]])
 if(!lod)for(let i=0;i<6;i++)for(const d of [-1,1]){
  const u=.67+i*.045,y=d*(body(u)*.145*fat)
  fin(s.small,[[u,y-.004*d],[u+.022,y+.03*d],[u+.03,y-.004*d]],.004)
 }
 for(const d of [-1,1]){
  // Side fins, eyes, gills and a small smile.
  plate(b,s.fin,[[.25,0],[.41,-.05],[.44,-.035],[.28,.035]],(u,y,k)=>at(u,d*(W*.93+(u-.25)*L*.42+k*L*.004),y*L-H*.12))
  const r=body(.1)
  const [ex,ey,ez]=at(.1,d*W*r*.93,H*.13)
  const eye=lod?'dot':'oval'
  b[eye](white,ex,ey,ez,L*.008,L*.021,L*.021)
  b[eye](0x10182c,ex+d*L*.006,ey,ez,L*.005,L*.0125,L*.0125)
  if(lod)continue
  for(let i=0;i<5;i++){
   const a=-.8+i*.36,f=k=>{const g=body(.215)*1.012;return at(.215-.018*cos(k),d*W*g*cos(k*.95),H*g*sin(k*.95))}
   b.rod(s.fin,f(a),f(a+.36),L*.0035)
  }
  b.rod(0x23304f,at(.012,d*W*.1,-H*.05),at(.062,d*W*.38,-H*.17),L*.003)
 }
}
// A box of crushed ice with fish on top.
export function iceCrate(b,w,d,h,kinds,seed=1,colour=0x2b86c5){
 const r=random(seed*977+5)
 b.box(colour,0,h/2,-d/2,w,h,.5);b.box(colour,0,h/2,d/2,w,h,.5)
 b.box(colour,-w/2,h/2,0,.5,h,d);b.box(colour,w/2,h/2,0,.5,h,d)
 for(const k of [-1,1]){b.box(white,0,h*.72,k*(d/2+.27),w*.5,h*.16,.12);b.box(0x17507e,0,h-.1,k*d/2,w+.9,.4,.9);b.box(0x17507e,k*w/2,h-.1,0,.9,.4,d+.9)}
 b.box(0xdff6ff,0,h*.8,0,w-.5,.4,d-.5)
 const n=Math.round(w*d/5)
 for(let i=0;i<n;i++)b.box(i%3?0xf3fdff:0xbfe9fa,(r()-.5)*(w-1.6),h*.86+r()*.7,(r()-.5)*(d-1.6),1.2+r(),1+r()*.7,1.2+r(),r()*3,r()*3)
 kinds.forEach((kind,i)=>{
  const base=b.base.clone(),k=kinds.length
  shift(b,(i-(k-1)/2)*(w/k)*.86,h+.75,0);turn(b,-.08,(r()-.5)*.3,(r()-.5)*.35)
  fish(b,d*1.2,{kind,lod:1,fat:Math.min(1.15,w/k/d*3.2)});b.base.copy(base)
 })
}
// A round paper lantern. The renderer adds the glow and the light.
export function lantern(stage,lit,b,x,y,z,r,light=true){
 const h=r*1.35,n=10,p=(a,v)=>[x+cos(a)*r*Math.sqrt(1-v*v*.57),y+h*v,z+sin(a)*r*Math.sqrt(1-v*v*.57)]
 for(let k=0;k<6;k++)for(let j=0;j<n;j++){
  const v=k/3-1,u=v+1/3,a=j*TAU/n,f=(j+1)*TAU/n
  lit.quad(j%4===1?0xffab5c:0xff5d33,p(a,v),p(f,v),p(f,u),p(a,u))
 }
 for(const d of [-1,1])b.cyl(0x311f2f,x,y+d*h,z,r*.72,r*.28)
 if(light)stage.root.userData.lanterns.push([x,y,z,r])
}

// Fishing boats. One drawing per type, shared by every boat of that type.
const sheer=u=>.72+.2*(1-u)**2+.95*u**2.4
export function hull(b,L,B,H,{paint=0x1f74c9,band=white,low=0xc93a30,deck=0xd9a566}={}){
 const wide=curve([[0,.8],[.15,.95],[.4,1],[.62,.93],[.78,.72],[.9,.4],[1,.035]])
 const point=(u,v,k=1)=>{
  const a=(v-.5)*PI,w=B/2*wide(u)*k,top=H*sheer(u)
  const x=w*Math.sign(a)*Math.abs(sin(a))**.62,y=top-(top+H*.55)*Math.abs(cos(a))**.85
  const rake=(u-.5)*L+(u>.7?(u-.7)*L*.42*(y/H):0)
  return [x,y,rake]
 }
 loft(b,16,14,(u,v)=>point(u,v),(u,v)=>{const y=point(u,v)[1]/H/sheer(u);return y<.12?low:y>.78?band:paint})
 const n=12
 for(let i=0;i<n;i++){
  const p=(k,d)=>{const [x,y,z]=point(k/n,d<0?0:1,.97);return [x,y-H*.24,z]},a=k=>point(k/n,0),z=k=>point(k/n,1)
  b.quad(deck,p(i,-1),p(i,1),p(i+1,1),p(i+1,-1))
  beam(b,timber,a(i),a(i+1),.55,.5);beam(b,timber,z(i),z(i+1),.55,.5)
 }
 const [,ty]=point(0,0),w=B*.4
 b.box(paint,0,ty*.42,-L/2+.25,w*1.98,ty*1.16,.5);b.box(band,0,ty*.9,-L/2+.1,w*1.9,ty*.22,.5)
 for(let i=0;i<4;i++)for(const d of [0,1]){const [x,y,z]=point(.18+i*.14,d);b.cyl(0x22252f,x*1.05,y-1.5,z,1,.55,0,0,PI/2)}
}
function fishingBoat(kind){
 const o=new T.Group(),toy=new Batch(o,null),glow=new Batch(o,null),L=26,B=8.6,H=4
 const c=[{paint:0xfff3df,band:0x1d7fd0,roof:0x1d7fd0},{paint:0x1c9a8d,band:white,roof:0xff8a3c},{paint:0xe8432f,band:white,roof:0x23406e}][kind]
 hull(toy,L,B,H,c)
 const b=toy,y=2.5
 // Wheelhouse with a raked windscreen.
 b.box(white,0,y+2.3,-4.4,5,4.8,6);b.box(c.roof,0,y+4.95,-4.1,5.9,.6,7.4)
 b.box(0x1c3a55,0,y+3.3,-1.35,4.3,1.7,.25);for(const d of [-1,1]){b.box(0x1c3a55,d*2.53,y+3.3,-4,.15,1.6,3.8);b.box(white,d*.75,y+3.3,-1.2,.25,1.8,.2)}
 b.box(0xbfeaf5,-1.2,y+3.7,-1.2,1.2,.4,.1)
 b.cyl(0xffc53a,0,y+6.2,-6,.55,2.2);b.cyl(ink,0,y+7.3,-6,.62,.5)
 const top=y+13.5
 b.rod(steel,[0,y+5,-4],[0,top,-4],.24);b.rod(steel,[0,y+10,-4],[0,y+7.4,8.5],.17);b.rod(steel,[0,top-.4,-4],[0,y+7.4,8.5],.07)
 b.rod(steel,[0,top-.4,-4],[0,4.6,-12.6],.07);b.rod(steel,[0,top-.4,-4],[0,6.9,14.6],.07)
 b.rod(steel,[0,y,8.5],[0,y+7.4,8.5],.2)
 // A streamer of signal flags on the forestay.
 for(let i=0;i<7;i++){const t=(i+1)/8,fy=mix(top-.5,7,t),fz=mix(-4,14.5,t);b.quad([red,white,lemon,0x2f9ce0,coral][i%5],[0,fy,fz-.55],[0,fy-.3,fz+.55],[.25,fy-1.5,fz+.1],[.25,fy-1.5,fz+.1])}
 if(kind===2)for(const d of [-1,1])for(let i=0;i<7;i++){glow.dot(0xfff3c0,d*2.6,y+8,-2.5+i*1.9,.5,.72,.5);if(!i)b.rod(iron,[d*2.6,y+8.9,-3.4],[d*2.6,y+8.9,10],.14)}
 if(kind===2)for(const z of [-3.4,10])b.rod(iron,[-2.6,y+8.9,z],[2.6,y+8.9,z],.12)
 const base=b.base.clone()
 shift(b,0,y-.7,3.6);iceCrate(b,4.4,3.6,1.5,['mackerel','salmon'],kind+3,[0xffb02e,0x2b86c5,0x35b08c][kind]);b.base.copy(base)
 ball(b,coral,-2.2,y+.5,8,1);ball(b,0xffb02e,-1.1,y+.3,9.4,.8);b.cyl(rope,1.7,y-.1,8.3,1.3,.8);b.cyl(oak,1.7,y+.3,8.3,.8,.3)
 glow.dot(0x6dffb0,2.6,y+4.2,-1.6,.25);glow.dot(0xff5a4a,-2.6,y+4.2,-1.6,.25)
 const a=toy.finish('Fishing boat'),g=glow.finish('Boat lamps',false)
 o.remove(a,g)
 for(const k of [a.geometry,g.geometry])k.computeBoundingSphere()
 return [a.geometry,g.geometry]
}
export function boat(stage,x,z,yaw,kind=0,size=1,range=330){
 const o=new T.Group();o.position.set(x,SEA-.55*size,z);o.rotation.y=yaw;stage.root.add(o)
 const made=kind===1&&prop(stage,'fishing-boat',x,SEA-.8,z,19*size,yaw)
 if(made){made.removeFromParent();made.position.set(0,-.3,0);made.rotation.y=0;o.add(made);near(stage,made,range)}
 else{
  stage.boatKit??=[];const [body,lamps]=stage.boatKit[kind]??=fishingBoat(kind)
  const a=new T.Mesh(body,stage.toy),g=new T.Mesh(lamps,stage.glow)
  a.name='Fishing boat';a.castShadow=a.receiveShadow=true;g.name='Boat lamps'
  o.scale.setScalar(size);o.add(a,g);near(stage,a,range);near(stage,g,80)
 }
 stage.bobbing.push({o,x,y:o.position.y,z,yaw,a:x*.13+z*.07,roll:.045,lift:.32})
 return o
}
// A craggy boulder. Flat faces, lighter on top.
let crag
export function rock(b,c,x,y,z,r,h=r,d=r,yaw=0){
 if(!crag){
  const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position
  for(let i=0;i<p.count;i++){const a=p.getX(i),v=p.getY(i),z=p.getZ(i),k=1+.17*sin(a*7.1+v*4.3)+.13*cos(z*6.7-a*3.9);p.setXYZ(i,a*k,v*k,z*k)}
  g.computeVertexNormals();g.setIndex([...Array(p.count).keys()]);crag=g
 }
 b.mesh(crag,c,x,y,z,r,h,d,0,yaw)
}
export const rockShape=()=>{rock(new Batch(null,null),0,0,0,0,1);return crag.clone()}
export {Batch,canvasTexture,ink,red,brass,lemon,cream,clamp,mix,smooth,T}
