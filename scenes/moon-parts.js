// Toy parts of the orbital sushi bar. Each draw function takes a toy batch b and
// a light batch l which share one origin, stands on y=0 and looks along +z.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture} from '../sky-paint.js'
const {sin,cos,PI}=Math
export const white=0xf4f6fb,shell=0xdde3f0,grey=0x8d97b5,dark=0x232a55,mint=0x5dffc9,violet=0xa98bff,gold=0xffcf5a,sky=0x8fdcff,rice=0xfffbf0,salmon=0xff8257,nori=0x16303a,wasabi=0x8fd95a
export const orb=new T.SphereGeometry(1,12,8),fine=new T.SphereGeometry(1,24,16),wheel=new T.CylinderGeometry(1,1,1,24),ring=new T.TorusGeometry(1,.1,5,28),dome=new T.SphereGeometry(1,20,6,0,PI*2,0,PI/2),cup=new T.SphereGeometry(1,20,6,0,PI*2,PI/2,PI/2)
export const lathe=(points,n=28)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)
export const capsule=new T.CapsuleGeometry(1,1,4,14)
const saucer=lathe([[0,-1],[.2,-.96],[.34,-.72],[.62,-.42],[1,-.16],[1,0],[.92,.02],[0,.02]],32)
const grain=new T.SphereGeometry(1,6,4),bead=new T.SphereGeometry(1,8,5),hoop=new T.TorusGeometry(1,.1,3,14),arch=new T.TorusGeometry(1,.1,4,12,PI),pill=new T.CapsuleGeometry(1,1,2,9),drum=new T.CylinderGeometry(1,1,1,12)
// Scenery is baked into a few large pieces, one per quarter of the map.
export class Yard{
 constructor(stage,name='Station',cast=true){this.stage=stage;this.name=name;this.cast=cast;this.map=new Map()}
 at(x,y,z,yaw=0,k=1){
  const key=(x>45)+','+(z>-130),s=this.stage
  let q=this.map.get(key)
  if(!q)this.map.set(key,q=[new Batch(s.root,s.toy),new Batch(s.root,s.glow)])
  for(const b of q){b.origin(x,y,z,yaw);if(k!==1)b.base.scale(new T.Vector3(k,k,k))}
  return q
 }
 on(p,dx=0,dy=0,dz=0){const q=this.at(p.x,p.y,p.z);for(const b of q)b.at(p,dx,dy,dz);return q}
 finish(){for(const [b,l] of this.map.values()){b.finish(this.name,this.cast);l.finish(this.name+' lights',false)}}
}
// A floating plate, like a saucer with an engine.
export function platform(b,l,r,glow=mint,top=shell){
 const h=r*.62
 b.mesh(saucer,top,0,-.05,0,r,h,r);b.mesh(ring,white,0,-h*.08,0,r*.985,r*.985,r*.55,PI/2)
 l.mesh(ring,glow,0,-h*.25,0,r*.86,r*.86,r*.24,PI/2);l.mesh(orb,sky,0,-h*1,0,r*.17,r*.3,r*.17)
}
const stripe=(b,c,y,r,h)=>b.mesh(wheel,c,0,y,0,r,h,r)
// A lying cabin with round ends and a row of windows.
export function cabin(b,l,len,r,tint=mint,lamp=0xffd98a){
 b.mesh(capsule,white,0,r*1.15,0,r,len/2,r,0,0,PI/2)
 for(const x of [-1,1]){b.mesh(ring,tint,x*len*.25,r*1.15,0,r*1.01,r*1.01,r*.7,0,PI/2);b.mesh(ring,dark,x*len*.33,r*1.15,0,r*1.0,r*1.0,r*.35,0,PI/2)}
 const n=Math.max(2,Math.round(len*.42/r*1.4))
 for(let i=0;i<n;i++)for(const s of [-1,1]){const x=((i+.5)/n-.5)*len*.44;b.mesh(wheel,dark,x,r*1.4,s*r*.95,r*.27,.3,r*.27,PI/2+s*.25);l.mesh(wheel,lamp,x,r*1.4,s*r*.99,r*.2,.3,r*.2,PI/2+s*.25)}
 for(const x of [-1,1])for(const s of [-1,1])b.rod(grey,[x*len*.24,0,s*r*.7],[x*len*.2,r*.6,s*r*.45],r*.09)
}
// Habitat dome shaped like a rice ball with a nori door.
export function riceDome(b,l,r){
 b.mesh(lathe([[1,0],[.99,.25],[.86,.62],[.58,1.02],[.3,1.2],[0,1.25]],22),rice,0,0,0,r,r,r)
 b.box(nori,0,r*.32,r*.76,r*.72,r*.66,r*.5,-.2);l.box(0xffd98a,0,r*.27,r*1.02,r*.4,r*.5,.12)
 b.mesh(ring,mint,0,r*.06,0,r*1.02,r*1.02,r*.7,PI/2)
 for(const s of [-1,1])l.mesh(orb,sky,s*r*.68,r*.66,r*.56,r*.13,r*.13,r*.08)
 b.rod(grey,[0,r*1.2,0],[0,r*1.7,0],r*.03);l.dot(0xff6a5a,0,r*1.72,0,r*.07)
}
export function dish(b,l,r,tilt=-.7,h=r*1.1){
 b.cyl(grey,0,h*.45,0,r*.13,h);b.cyl(dark,0,.3,0,r*.42,.6)
 const c=[0,h+r*.15,0]
 b.mesh(cup,white,c[0],c[1]+r*.3*cos(tilt),c[2]-r*.5*sin(tilt),r,r*.5,r,-tilt)
 const e=[0,c[1]+r*.75*cos(tilt),-r*1.0*sin(tilt)];b.rod(grey,c,e,r*.035);l.dot(gold,...e,r*.1)
}
export function tower(b,l,h,tint=mint){
 b.mesh(lathe([[1,0],[.52,.1],[.38,.5],[.42,1]],18),white,0,0,0,h*.16,h,h*.16)
 for(const y of [.3,.45,.6])stripe(b,tint,h*y,h*.068,h*.02)
 b.mesh(saucer,white,0,h*1.02,0,h*.27,h*.2,h*.27)
 for(let i=0;i<16;i++){const a=i/16*PI*2;l.box(i%4?0xffe2a0:sky,cos(a)*h*.2,h*1.075,sin(a)*h*.2,h*.062,h*.07,h*.02,0,PI/2-a)}
 b.mesh(wheel,dark,0,h*1.075,0,h*.195,h*.1,h*.195);b.mesh(wheel,white,0,h*1.14,0,h*.25,h*.03,h*.25);b.mesh(dome,white,0,h*1.15,0,h*.17,h*.12,h*.17)
 b.rod(grey,[0,h*1.25,0],[0,h*1.52,0],h*.008);l.dot(0xff6a5a,0,h*1.53,0,h*.022)
 l.mesh(ring,tint,0,h*1.025,0,h*.262,h*.262,h*.08,PI/2)
}
// Solar wings, blue cells in white frames.
export function panel(b,w,h,cols=4){
 b.box(white,0,0,0,w,h,.25)
 for(const s of [-1,1])for(let i=0;i<cols;i++)for(const y of [-1,1])b.box(i%2?0x3a62d8:0x2f4fbe,((i+.5)/cols-.5)*w*.96,y*h*.24,s*.16,w/cols*.84,h*.43,.1)
}
// Giant food. s is about half its length.
export const food={
 nigiri(b,s,top=salmon,line=0xffd2b4){
  b.mesh(capsule,rice,0,s*.34,0,s*.42,s*.56,s*.46,0,0,PI/2)
  b.mesh(fine,top,0,s*.72,0,s*1.12,s*.3,s*.56);for(let i=-3;i<4;i++)b.mesh(arch,line,i*s*.25,s*.7,0,s*.5*Math.sqrt(1-(i*.22)**2),s*.31*Math.sqrt(1-(i*.22)**2),s*.5,0,PI/2,0)
 },
 tamago(b,s){food.nigiri(b,s,0xffd24d,0xffe79a);b.box(nori,0,s*.5,0,s*.34,s*1.06,s*1.12)},
 maki(b,s,fill=salmon){
  b.mesh(wheel,nori,0,s*.5,0,s*.82,s,s*.82);b.mesh(wheel,rice,0,s*.52,0,s*.72,s*1.03,s*.72)
  b.mesh(wheel,fill,-s*.16,s*.54,-s*.1,s*.27,s*1.05,s*.27);b.mesh(wheel,wasabi,s*.18,s*.54,-s*.06,s*.22,s*1.05,s*.22);b.mesh(wheel,0xffd65a,0,s*.54,s*.22,s*.22,s*1.05,s*.22)
 },
 roe(b,s){
  b.mesh(wheel,nori,0,s*.5,0,s*.95,s,s*.62);b.mesh(wheel,rice,0,s*.5,0,s*.86,s*1.02,s*.54)
  for(let i=0;i<17;i++){const a=i*2.4,q=Math.sqrt(i/17);b.mesh(orb,i%3?0xff7a2e:0xff9d4a,cos(a)*q*s*.68,s*(1.1+.16*(1-q)),sin(a)*q*s*.4,s*.19,s*.19,s*.19)}
 },
 ball(b,s){
  b.mesh(lathe([[0,0],[.72,.02],[.86,.14],[.8,.5],[.52,1.02],[.22,1.26],[0,1.3]],24),rice,0,0,0,s,s,s*.72);b.box(nori,0,s*.28,0,s*.66,s*.58,s*1.3)
 }
}
export const plate=(b,l,r,c=violet)=>{b.mesh(lathe([[0,.02],[.55,0],[.62,.05],[1,.2],[1,.25],[.6,.12],[0,.1]],30),white,0,0,0,r,r,r);b.mesh(ring,c,0,r*.225,0,r*.97,r*.97,r*.3,PI/2);l.mesh(ring,c,0,r*.02,0,r*.5,r*.5,r*.25,PI/2)}
// The lunch box fish full of soy sauce.
export function soyFish(b,s){
 b.mesh(orb,0x55290f,0,0,0,s,s*.56,s*.4);b.mesh(orb,0x8a4a1e,-s*.12,s*.14,0,s*.84,s*.44,s*.37);b.mesh(wheel,0xff5240,s*1.08,0,0,s*.2,s*.34,s*.2,0,0,PI/2)
 for(const d of [-1,1]){b.mesh(orb,0x8a4a1e,-s*1.12,d*s*.24,0,s*.36,s*.16,s*.09,0,0,-d*.7);b.mesh(grain,white,s*.55,s*.12,d*s*.33,s*.13,s*.13,s*.07);b.mesh(grain,0x10182c,s*.57,s*.12,d*s*.39,s*.07,s*.07,s*.04)}
}
// A cargo crate with a painted lid and straps.
export function crate(b,l,s,c=0x4b6fe0){
 b.box(c,0,0,0,s*2,s*2,s*2);for(const x of [-1,1])for(const z of [-1,1]){b.box(white,x*s,0,z*s,s*.28,s*2.16,s*.28);b.box(white,0,x*s,z*s,s*2.16,s*.28,s*.28);b.box(white,x*s,z*s,0,s*.28,s*.28,s*2.16)}
 for(const d of [-1,1]){b.mesh(drum,rice,0,0,d*s*1.02,s*.62,s*.1,s*.62,PI/2);b.mesh(drum,salmon,0,0,d*s*1.07,s*.4,s*.08,s*.4,PI/2);b.mesh(drum,rice,d*s*1.02,0,0,s*.62,s*.1,s*.62,0,0,PI/2);b.mesh(drum,wasabi,d*s*1.07,0,0,s*.4,s*.08,s*.4,0,0,PI/2);l.box(mint,0,s*1.03,d*s*.55,s*1.2,s*.06,s*.14)}
}
// Crystals of frozen wasabi.
export function crystals(b,l,s){
 for(const [x,z,h,a,c] of [[0,0,1.9,.05,0x8ff2b8],[.5,.15,1.25,-.35,0x6fe0a8],[-.45,.2,1.4,.3,0xb4ffd2],[.1,-.5,1.05,.2,0x58cf98],[-.15,.55,.8,-.1,0xa4f8c8]]){
  const at=[x*s,h*s*.38,z*s];(c===0x8ff2b8?l:b).mesh(gem,c,...at,s*.27,h*s*.5,s*.27,a*.6,h,a)
 }
}
const gem=lathe([[0,-1],[1,-.9],[1,.45],[0,1]],6)
// Sushi folk in space suits. Kept light, they are drawn by the dozen.
export function folk(b,kind){
 const suit=[0x6fd8ff,0xffcf5a,0xb79bff][kind]
 b.mesh(pill,white,0,.82,0,.5,.36,.44);b.box(suit,0,.92,.36,.52,.42,.24)
 for(const s of [-1,1]){b.mesh(bead,white,s*.26,.2,.06,.25,.24,.34);b.mesh(bead,suit,s*.68,1.5,.04,.17,.19,.17);b.mesh(grain,white,s*.55,1.24,.02,.13,.26,.13,0,0,-s*.5)}
 b.mesh(hoop,suit,0,1.32,0,.5,.44,.9,PI/2)
 if(kind===0){b.mesh(bead,rice,0,1.84,0,.62,.5,.5);b.mesh(bead,salmon,0,2.2,0,.72,.24,.54);for(const i of [-1,0,1])b.box(0xffd2b4,i*.3,2.42-.05*i*i,0,.07,.06,.7)}
 if(kind===1){b.mesh(drum,nori,0,1.95,0,.62,1,.62);b.mesh(drum,rice,0,1.98,0,.54,1.04,.54);b.mesh(bead,salmon,0,2.5,0,.24,.07,.24)}
 if(kind===2){b.mesh(lathe([[0,0],[.66,.06],[.72,.2],[.5,.74],[.2,1.02],[0,1.05]],10),rice,0,1.45,0,1,1,.76);b.box(nori,0,1.66,0,.5,.42,1.1)}
 const z=kind===1?.6:kind===2?.56:.47,y=1.9
 for(const s of [-1,1]){b.mesh(grain,kind===0?0x1a2038:kind===1?white:0x1a2038,s*.2,y+(kind===2?.12:0),z,.075,.1,.05);b.mesh(grain,0xff9aa0,s*.36,y-.14,z-.04,.1,.06,.05)}
 // Helmet: only its collar and a highlight, so faces stay clear.
 b.mesh(hoop,0xe8f4ff,0,1.98,0,.92,.92,.35);b.mesh(grain,0xffffff,-.5,2.45,.55,.13,.22,.05,0,0,-.6)
 b.box(grey,0,2.98,0,.05,.3,.05);b.mesh(grain,suit,0,3.16,0,.11,.11,.11)
}
// Bake a small model which is then drawn many times.
export function bake(mat,draw){
 const made=[],b=new Batch({add:o=>made.push(o)},mat);b.origin();draw(b);b.finish();return made[0].geometry
}
// Holographic menus: an atlas of sixteen cards on clear light.
const cards=[['本日','TODAY'],['月見','MOON VIEW'],['鮪','TUNA'],['鮭','SALMON'],['玉子','EGG'],['餅','MOCHI'],['無重力','ZERO G'],['巻','MAKI'],['営業中','OPEN'],['地球','EARTH'],['宇宙','SPACE'],['出前','DELIVERY'],['荷物','CARGO'],['入港','DOCK'],['回転','SPIN'],['満月','FULL MOON']]
export function hologram(){
 const map=canvasTexture(1024,1024,(c,w)=>{
  const n=w/4,face='"Hiragino Sans","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif'
  cards.forEach(([jp,en],i)=>{
   const col=['#6dffd2','#bda2ff','#ffd877','#8fdcff'][(i+(i>>2))%4]
   c.save();c.translate(i%4*n,(i>>2)*n);c.beginPath();c.rect(0,0,n,n);c.clip()
   c.fillStyle=col+'2c';c.fillRect(8,8,n-16,n-16);c.fillStyle='#0a103c70';c.fillRect(8,8,n-16,n-16)
   for(let y=10;y<n-8;y+=6){c.fillStyle=col+'1c';c.fillRect(8,y,n-16,2)}
   c.strokeStyle=col;c.lineWidth=5;c.strokeRect(12,12,n-24,n-24);c.lineWidth=12;for(const [x,y,a,b] of [[12,12,1,1],[n-12,12,-1,1],[12,n-12,1,-1],[n-12,n-12,-1,-1]]){c.beginPath();c.moveTo(x+a*34,y);c.lineTo(x,y);c.lineTo(x,y+b*34);c.stroke()}
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';c.shadowColor=col;c.shadowBlur=18
   c.font='900 '+[0,138,98,68][jp.length]+'px '+face;c.fillText(jp,n/2,n*.42,n*.8);c.fillStyle=col;c.font='900 36px "Arial Black",Arial,sans-serif';c.fillText(en,n/2,n*.8,n*.8);c.restore()
  })
 })
 const m=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false});m.name='Hologram';return m
}
// A card facing +z at the batch origin, readable from that side.
export function card(b,i,x,y,z,w,h=w){
 const n=b.uv.length,u=i%4/4,v=1-(i>>2)/4,e=.003
 b.quad(0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]);b.uv.splice(n,8,u+e,v-.25+e,u+.25-e,v-.25+e,u+.25-e,v-e,u+e,v-e)
}
