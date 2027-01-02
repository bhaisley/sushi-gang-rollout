// The moon rabbit: a statue as tall as a tower which pounds mochi all night.
// Everything here is drawn in local metres and looks along +z.
import * as T from '../vendor/three.module.js'
import {Batch} from '../sky-paint.js'
import {orb,wheel,ring,lathe,white,gold,mint,violet,dark,rice} from './moon-parts.js'
import {rabbitHill} from './moon-land.js'
const {sin,cos,PI,max}=Math,fur=0xfdfaf6,shade=0xe3dcec,rose=0xff9fb0,coat=0x3b41b4,trim=0xffc845,wood=0xb9773f
const big=new T.SphereGeometry(1,44,30),fine=new T.SphereGeometry(1,30,20)
// How far the hammer is lifted, 0 on the mochi and 1 overhead.
const swing=t=>{const k=(t*.52)%1;return k<.62?sin(k/.62*PI/2)**1.4:k<.72?1:1-((k-.72)/.28)**2.6}
export function rabbit(stage){
 const o=new T.Group(),{x,y,z}=rabbitHill,skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,side:T.DoubleSide});skin.name='Rabbit fur'
 o.position.set(x,y-.5,z);o.rotation.y=-.32;stage.root.add(o)
 const s=new Batch(o,skin),b=new Batch(o,stage.toy),l=new Batch(o,stage.glow)
 s.origin();b.origin();l.origin()
 // A lacquered stage with steps of light.
 b.mesh(lathe([[0,0],[43,0],[43,2.2],[40,2.6],[40,5],[36.5,5.4],[0,5.4]],56),white,0,0,0,1,1,1);b.mesh(lathe([[43.2,.5],[43.3,1.7]],56),0x4b46b8,0,0,0,1,1,1)
 l.mesh(ring,mint,0,2.5,0,41.5,41.5,5,PI/2);l.mesh(ring,gold,0,5.3,0,38,38,5,PI/2);b.mesh(wheel,0xd9cbe6,0,5.5,0,30,.4,30)
 for(let i=0;i<24;i++){const a=i/24*PI*2;b.cyl(white,cos(a)*38.3,7,sin(a)*38.3,.5,3.6);l.mesh(orb,i%2?0xffdf9a:violet,cos(a)*38.3,9.3,sin(a)*38.3,1.1,1.2,1.1)}
 // Body, happi coat and sash.
 const Y=5.6
 for(const d of [-1,1]){s.mesh(fine,fur,d*10,Y+3.4,8.5,6.3,4.2,11.5,0,d*.2);for(const i of [-1,0,1])s.mesh(orb,rose,d*(11.8)+i*2.7,Y+3.9,18.6-Math.abs(i)*.7,1.05,1.3,.8);s.mesh(fine,fur,d*11,Y+10,0,8.4,9.4,10.4)}
 s.mesh(lathe([[0,0],[13,.5],[17.4,5],[18.6,13],[16.4,24],[12.4,33],[8,39],[0,41]],44),fur,0,Y,-2,1,1,.92)
 const robe=(r,y)=>[r,y],open=.62
 s.mesh(new T.LatheGeometry([robe(20.6,7),robe(20.1,13),robe(18,23),robe(14.2,33),robe(9.6,39.5)].map(p=>new T.Vector2(...p)),44,open,PI*2-open*2),coat,0,Y,-2,1,1,.94)
 s.mesh(new T.LatheGeometry([new T.Vector2(20.9,6.4),new T.Vector2(20.8,9.4)],44,open,PI*2-open*2),trim,0,Y,-2,1,1,.94)
 for(const d of [-1,1]){let old;for(let i=0;i<=7;i++){const k=i/7,yy=7+k*32.5,r=[20.6,20.2,19.3,18,16.3,14.2,11.8,9.6][i]+.25,a=open,p=[d*r*sin(a),Y+yy,-2+r*cos(a)*.94];if(old)s.rod(trim,old,p,1.15);old=p}}
 s.mesh(wheel,0xffffff,0,Y+19,-2,19.6,3.2,18.5);s.mesh(wheel,0xef5a54,0,Y+19,-2,19.8,1.3,18.7);for(const d of [-1,1])s.mesh(orb,0xef5a54,d*2.6,Y+19,17,2.6,1.9,1.3,0,0,d*.35)
 // A full moon crest on his back, and a round tail below.
 s.mesh(wheel,0xffffff,0,Y+28,-18.1,6.4,1,6.4,PI/2+.27);s.mesh(wheel,coat,0,Y+28,-18.5,5.1,1,5.1,PI/2+.27);s.mesh(wheel,trim,0,Y+28,-18.9,3.7,1,3.7,PI/2+.27);s.mesh(fine,fur,0,Y+7.5,-21,6.2,6,5.4)
 // Head.
 const H=Y+52
 s.mesh(big,fur,0,H,1,18,15.6,15.6);for(const d of [-1,1]){s.mesh(fine,fur,d*7.6,H-5.4,8.6,8.4,6.8,7.6);s.mesh(orb,rose,d*13,H-3.8,10.4,3,2,1.7,0,d*.75)}
 for(const d of [-1,1]){s.mesh(fine,0x1a1e3c,d*7.2,H+2,14.5,2.9,3.9,1.7,-.05,d*.36);s.mesh(orb,0xffffff,d*7.2-.9,H+3.7,16.1,1.05,1.3,.5);s.mesh(orb,0xffffff,d*7.2+.9,H+.5,16.1,.5,.6,.35);s.rod(0x8a7fa6,[d*4.6,H+8.3,15],[d*9,H+8.9,13.6],.5)}
 s.mesh(orb,0xff7d96,0,H-2,17.1,1.9,1.25,1)
 for(const d of [-1,1]){let p=[0,H-3.2,17.3];for(let i=1;i<=5;i++){const a=i/5*PI*.85,q=[d*(1.9-1.9*cos(a)),H-4-1.7*sin(a),17.2-i*.13];s.rod(0x8a5a72,p,q,.32);p=q}}
 s.box(0xffffff,0,H-6.4,16.4,2.3,2.2,.8);s.box(shade,0,H-6.4,16.85,.15,2.1,.1)
 // Headband with a knot.
 s.mesh(ring,0xffffff,0,H+7.2,1,16.7,14.6,15,PI/2-.1);s.mesh(ring,0xef5a54,0,H+7.2,1,16.95,14.85,5,PI/2-.1);s.mesh(orb,0xffffff,14,H+9,9,2,2,2);for(const q of [-.5,.5])s.mesh(orb,0xffffff,16.6,H+10+q*5,10.4,3.4,1.2,1.5,0,-.5,q*1.5)
 // One ear stands, the other folds over.
 for(const [d,lean] of [[-1,.12],[1,-.2]]){
  const at=(h,w)=>[d*7+sin(-lean)*h,H+13+cos(lean)*h,-1+w]
  s.mesh(fine,fur,...at(13,0),5.1,16,3.1,0,0,lean);s.mesh(fine,rose,...at(13,2.1),3,12.4,1.5,0,0,lean)
 }
 s.finish('Moon rabbit')
 // Mortar with a bright rim.
 const mz=39
 b.mesh(lathe([[0,0],[9,0],[9.6,1.6],[7,5],[7.4,7],[11.6,12],[12.4,16],[11.4,16.6],[9.6,15],[8,12.4],[0,11.4]],36),wood,0,5.4,mz-9,1,1,1);b.mesh(ring,trim,0,5.4+15.9,mz-9,12.2,12.2,6,PI/2);b.mesh(ring,0x7d4a2a,0,11.6,mz-9,7.4,7.4,10,PI/2)
 // Ready mochi on two trays for the visitors.
 for(const d of [-1,1]){b.box(0x4b46b8,d*26,7.6,19,11,1,8);b.box(trim,d*26,8.3,19,11.6,.4,8.6);for(let i=0;i<10;i++){const u=i<6?[i%3-1,(i/3|0)-.5,0]:i<9?[i-7,0,1]:[0,0,2];b.mesh(orb,[rice,0xffc4d4,0xb9efc4][(i+(d>0?1:0))%3],d*26+u[0]*3.3,10+u[2]*2.4,19+u[1]*3.2,1.8,1.45,1.8)}}
 b.finish('Rabbit stage');l.finish('Rabbit stage lights',false)
 // The mochi dips below every blow.
 const m=new Batch(o,skin);m.base.identity();m.mesh(fine,0xffffff,0,0,0,8.9,4.4,8.9);m.mesh(fine,0xffffff,3,1.6,2,4.4,3.4,4.2);const mochi=m.finish('Mochi');mochi.matrixAutoUpdate=true;mochi.position.set(0,19.6,mz-9)
 // Both arms and the hammer turn about the shoulders.
 const arm=new T.Group();arm.position.set(0,Y+33,2);o.add(arm)
 const a=new Batch(arm,skin);a.origin()
 const hand=[0,-5.5,17],end=[0,-7.5,29]
 for(const d of [-1,1]){
  const S=[d*13,0,0],E=[d*14.5,-7,8],G=[d*1.6,hand[1]+d*.3,hand[2]-d*2.6]
  a.mesh(fine,coat,...S,6,6,6);a.rod(coat,S,E,5);a.mesh(fine,coat,...E,5.3,5.3,5.3);a.rod(coat,E,[(E[0]+G[0])/2,(E[1]+G[1])/2,(E[2]+G[2])/2],5);a.mesh(ring,trim,(E[0]+G[0])/2,(E[1]+G[1])/2,(E[2]+G[2])/2,4.7,4.7,12,0,-d*.95);a.rod(fur,E,G,3.5);a.mesh(fine,fur,...G,4,3.7,4)
 }
 a.rod(0xe2b070,[0,-3.6,6],[0,-7.9,33],1.25);a.mesh(wheel,wood,...[end[0],end[1]-1,end[2]+.2],5.9,17,5.9,.12);for(const q of [-7.4,5.6])a.mesh(wheel,trim,0,end[1]+q-.4,end[2]+.2+q*.12,6.15,1.5,6.15,.12)
 a.finish('Rabbit hammer')
 // A ring of light leaps out of the mortar on every hit.
 const burst=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:0xfff0b0,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));burst.name='Mochi ring';burst.userData.effects=true;burst.rotation.x=-PI/2;burst.position.set(0,22.6,mz-9);o.add(burst)
 stage.updates.push(t=>{
  const k=swing(t),q=(t*.52+.0)%1,hit=max(0,1-q/.22)
  arm.rotation.x=-1.75*k+.1
  mochi.scale.set(1+.14*hit,1-.34*hit,1+.14*hit)
  burst.visible=q<.3;const e=12+q*70;burst.scale.set(e,e,1);burst.material.opacity=max(0,.75*(1-q/.3))
 })
 return o
}
