// The landmarks: lighthouse, leaping tuna, trophy tuna, puffer fish gate,
// sashimi ship, big gull, wedded rocks and the ice house.
import {sin,cos,PI,TAU,SEA,QUAY,timber,oak,tar,free,white,steel,iron,rust,coral,navy,rope,stone,ball,drum,beam,turn,shift,loft,turned,plate,curve,plank,
 board,fish,iceCrate,lantern,hull,rock,Batch,ink,red,brass,lemon,cream,mix,smooth,T} from './harbor-parts.js'
import {prop,near,halos,frame,clearance,random,lowPath} from './kit.js'
import {markers as M} from '../sky-track.js'
import {singleNigiri} from '../sky-food.js'

const grass=0x6fb04a,leaf=0x3f8f4c
function pine(b,x,y,z,s,lean=.3){
 let px=x,py=y,pz=z
 for(let i=0;i<4;i++){const nx=px+lean*s*(1.6-i*.5),ny=py+s*2.1,nz=pz+lean*s*sin(i*2);b.rod(0x7a4a38,[px,py,pz],[nx,ny,nz],s*(.5-.09*i));px=nx;py=ny;pz=nz
  if(i)for(const d of [-1,1]){const r=s*(2.5-.35*i);ball(b,i%2?leaf:0x57a552,px+d*r*.55,py+d*s*.3,pz+d*r*.35,r,r*.38,r*.9)}}
 ball(b,0x69b558,px,py+s*.5,pz,s*1.7,s*.8,s*1.6)
}
export function lighthouse(stage,x,z){
 const b=new Batch(stage.root,stage.toy).origin(x,0,z),g=new Batch(stage.root,stage.glow).origin(x,0,z),r=random(8)
 // A green headland on a skirt of rocks.
 loft(b,9,26,(u,v)=>{const a=v*TAU,k=1+.12*sin(a*3)+.08*sin(a*5+1),q=curve([[0,1],[.3,.93],[.55,.84],[.75,.6],[1,0]])(u);return [cos(a)*46*k*q,-4+[0,6,11,13.5,15,16,16.6,17,17.2,17.3][Math.round(u*9)],-sin(a)*34*k*q]},(u,v)=>u<.3?0x9a7b78:u<.42?0xb89483:grass)
 for(let i=0;i<30;i++){const a=i/30*TAU+r()*.1,k=44+r()*12,s=4+r()*6;rock(b,[0x8b8397,0xa2939c,0x766f88][i%3],cos(a)*k*1.06,1+r()*2,-sin(a)*k*.8,s,s*(.7+r()*.6),s,r()*6)}
 const y=13,tall=72
 const made=prop(stage,'lighthouse',x,y,z,tall,-2.2)
 if(!made){
  const R=t=>mix(8.6,5.3,t),rows=[[10.5,y-1,stone],[10.5,y+2.4,stone],[10.5,y+2.4,0xb9b3ba],[9.6,y+2.8,0xb9b3ba],[9.6,y+2.8,white]]
  for(let i=0;i<=6;i++){const t=i/6,c=i%2?red:white;rows.push([R(t),y+3+t*44,i%2?white:red]);rows.push([R(t),y+3+t*44,i%2?red:white])}
  rows.splice(5,1);turned(b,0,0,rows,24)
  const top=y+47
  turned(b,0,0,[[5.3,top-2,navy],[8.1,top+.6,navy],[8.1,top+.6,ink],[8.1,top+1.7,ink],[8.1,top+1.7,0xd8c9bb],[0,top+1.7,0xd8c9bb]],24)
  for(let i=0;i<14;i++){const a=i/14*TAU;b.rod(white,[7.7*cos(a),top+1.7,7.7*sin(a)],[7.7*cos(a),top+4.5,7.7*sin(a)],.16);for(const h of [3.1,4.5])b.rod(white,[7.7*cos(a),top+h,7.7*sin(a)],[7.7*cos(a+TAU/14),top+h,7.7*sin(a+TAU/14)],.14)}
  drum(b,red,0,top+3,0,4.9,2.6)
  for(let i=0;i<8;i++){const a=i/8*TAU;b.rod(ink,[4.6*cos(a),top+4,4.6*sin(a)],[4.6*cos(a),top+11,4.6*sin(a)],.24)}
  turned(b,0,0,[[6,top+10.6,red],[6,top+11.4,red],[6,top+11.4,red],[4.9,top+14,red],[2.6,top+16,0xff6a52],[.7,top+16.9,brass],[.7,top+18.4,brass],[0,top+19,brass]],20)
  b.rod(ink,[0,top+18,0],[0,top+24,0],.2)
  drum(g,0xfff0b5,0,top+7.2,0,3.5,6.4)
  // Windows and the door face the road.
  for(const [h,a] of [[10,2.6],[24,2.2],[38,2.6]]){const k=R(h/44)+.05,q=b.base.clone();turn(b,0,a,0);b.box(ink,k,y+h,0,.7,4.4,2.9);b.box(0xffd98a,k+.2,y+h,0,.5,3.4,2);b.box(white,k+.5,y+h-2.4,0,1,.5,3.6);b.base.copy(q)}
  const q=b.base.clone();turn(b,0,2.5,0);b.box(ink,9.3,y+6.4,0,1.5,7.6,5);b.box(0x2d6fb0,9.8,y+6,0,1.1,6.4,3.8);ball(b,brass,10.5,y+6,1.1,.3);b.base.copy(q)
 }
 // The keeper's house.
 for(const [a,c,d] of [[white,0,0]]){
  const q=b.base.clone();shift(b,-22,13.4,7);turn(b,0,.5,0)
  b.box(a,0,3.6,0,13,7.6,9);for(const k of [-1,1]){b.quad(0xd8503c,[-7.5,7,k*5.6],[7.5,7,k*5.6],[7.5,11.6,0],[-7.5,11.6,0]);b.quad(a,[k*6.5,7.4,-4.5],[k*6.5,7.4,4.5],[k*6.5,11.2,0],[k*6.5,11.2,0])}
  for(const k of [-1,1]){b.box(0x2d6fb0,k*3.6,4.2,0,2.4,2.8,9.2);b.box(0xffd98a,k*3.6,4.2,0,1.8,2.2,9.4)}
  b.box(0x9a5138,0,3,0,2.6,5.6,9.3);b.box(0xb9665a,3.6,11,1.6,1.8,4,1.8);b.base.copy(q)
 }
 pine(b,24,13,-5,2.6,.5);pine(b,-32,11,-6,2.2,-.45);pine(b,14,13,15,1.9,.4)
 b.finish('Lighthouse rock');g.finish('Lighthouse lamp',false)
 // Two turning beams. Brightest at the lamp, gone at the far end.
 const shape=new T.BufferGeometry(),pos=[],col=[],n=20,lamp=y+54
 for(const s of [-1,1])for(let i=0;i<n;i++){
  const a=i/n*TAU,k=(i+1)/n*TAU,p=(t,f)=>{const w=mix(1.9,17,t);return [s*mix(3,190,t),w*sin(f),w*cos(f)]}
  for(const [t,f] of [[0,a],[1,a],[1,k],[0,a],[1,k],[0,k]]){pos.push(...p(t,f));const v=t?0:.5;col.push(v,v*.86,v*.55)}
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setAttribute('color',new T.Float32BufferAttribute(col,3));shape.computeBoundingSphere()
 const beamLight=new T.Mesh(shape,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}))
 beamLight.name='Lighthouse beam';beamLight.renderOrder=925;beamLight.position.set(x,lamp,z);beamLight.rotation.z=-.03
 stage.root.add(beamLight);stage.above.push(beamLight)
 stage.updates.push(t=>{beamLight.rotation.y=t*.42})
 stage.glows.push([x,lamp,z,30,0xffdf9a])
}
// A thirty metre tuna clears the harbour basin in one leap.
export function leapingTuna(stage,x,z){
 if(!prop(stage,'tuna',x,SEA-3,z,50,1.1)){
  const b=new Batch(stage.root,stage.toy).origin(x,SEA+25,z,-.55)
  turn(b,.06);fish(b,68,{bend:1.45,fat:1.2})
  b.finish('Leaping tuna')
 }
 // Crowns of spray where it left the water and where it lands.
 const w=new Batch(stage.root,stage.toy).origin(x,SEA,z,-.55),r=random(5)
 for(const [dz,s] of [[31,1.05],[-31,.9]])for(let i=0;i<22;i++){
  const a=i/22*TAU,k=s*(5.5+r()*2),h=s*(5+r()*8),o=1.5+.25*r()
  const c=i%3?0xf4fdff:0xbdeaf2
  w.rod(c,[k*cos(a),-1,dz+k*sin(a)],[k*o*cos(a),h,dz+k*o*sin(a)],s*(.9+r()*.9),true)
  w.dot(c,k*o*1.12*cos(a),h+1+r()*2,dz+k*o*1.12*sin(a),s*(.5+r()*.6))
  if(i%2)w.dot(0xffffff,k*1.15*cos(a),0,dz+k*1.15*sin(a),2.9*s,1.1*s,2.9*s)
 }
 w.finish('Spray',false)
}
// The catch of the day, hung up by its tail beside the grid.
export function trophy(stage,x,z,yaw){
 const b=new Batch(stage.root,stage.toy).origin(x,QUAY,z,yaw),w=new Batch(stage.root,stage.planks).origin(x,QUAY,z,yaw),s=new Batch(stage.root,stage.boards).origin(x,QUAY,z,yaw)
 const H=33
 plank(w,0xd9a566,0,.9,0,25,1.8,12);plank(w,oak,0,2.1,0,21,.8,9)
 for(const d of [-1,1]){drum(b,red,d*10.5,H/2,0,1,H);drum(b,ink,d*10.5,2.4,0,1.35,2.6);drum(b,brass,d*10.5,H-3.5,0,1.15,.6);beam(b,red,[d*10.5,H-8,0],[d*5.5,H-1.2,0],1,1)}
 b.box(ink,0,H+.9,0,29,1.3,3);b.box(red,0,H-.7,0,27,1.9,2.2);b.box(brass,0,H+1.7,0,30,.4,3.3)
 b.rod(rope,[0,H-1,0],[0,H-4.3,0],.4);drum(b,rope,0,H-4.6,0,.9,1.4)
 const q=b.base.clone();shift(b,0,H/2-.4,0);turn(b,PI/2,0,0);turn(b,0,0,PI/2);fish(b,23.5,{fat:1.16});b.base.copy(q)
 board(s,'catch',0,H+5.2,-.2,16,7.4);board(s,'catch',0,H+5.2,.2,16,7.4,PI)
 b.box(ink,0,H+5.2,0,16.8,8.1,.3)
 for(const d of [-1,1]){b.cyl(0xf7f0df,d*14.8,1.9,-3,2,3.8);for(const h of [1,2.9])b.cyl(rope,d*14.8,h,-3,2.08,.45)}
 b.finish('Trophy tuna');w.finish('Trophy stand');s.finish('Trophy board',false)
}
// A cheerful puffer fish swallows the mouth of the glass tube.
export function puffer(stage){
 const p=frame(M.pipe+27),b=new Batch(stage.root,stage.toy).at(p,0,14.5,0),r=random(19)
 const skin=curve([[0,15.9],[.05,17.6],[.1,18.6],[.15,17.6],[.2,17.4],[.36,22.5],[.55,24.6],[.72,23],[.88,18.6],[1,15.9]])
 const Z=u=>-10+44*u
 // The body bends with the tube inside it.
 const along=(k,a,z)=>{const f=frame(M.pipe+27+z,false,0,0),x=k*sin(a),y=14.5+k*cos(a);return [f.x+f.lx*x+f.ux*y,f.y+f.ly*x+f.uy*y,f.z+f.lz*x+f.uz*y]}
 const face=b.base.clone();b.origin()
 loft(b,26,36,(u,v)=>{const a=v*TAU,k=skin(u);return along(k*(cos(a)<0&&u>.2&&u<.9?.97:1),a,Z(u))},(u,v)=>{
  const k=cos(v*TAU)
  if(u<.19)return 0xff4b5c
  if(k>.25&&sin(u*24+2)*sin(v*TAU*5)>.52)return 0xa94a24
  return k>.12?0xf59a2c:k>-.08?0xffc65a:0xfff4dc
 })
 // Inside it is all tongue pink, seen through the glass.
 loft(b,10,30,(u,v)=>along(15.5,v*TAU,-9.5+43*u),(u)=>Math.round(u*10)%2?0xd9546a:0xe9697a)
 b.base.copy(face)
 for(let i=0;i<9;i++){const a=(i-4)*.17;const q=b.base.clone();turn(b,0,0,-a);b.box(white,0,16.35,-9.5,2.5,1.5,1.6);b.base.copy(q)}
 b.origin()
 for(let i=0;i<64;i++){
  const u=.32+.6*r(),a=(r()-.5)*TAU,k=skin(u);if(cos(a)<-.75)continue
  b.rod(cos(a)>0?0xffe0a0:white,along(k-.4,a,Z(u)),along(k+2.6,a,Z(u)+1.5),.7,true)
 }
 b.base.copy(face)
 for(const d of [-1,1]){
  // The eyes sit wide, clear of the gate and the flared glass.
  ball(b,0xf59a2c,d*24,10,2,9.6,10,8);ball(b,0xffffff,d*25,10.6,-4,7,8,4);ball(b,ink,d*24,10.4,-7,4,5.2,1.7);ball(b,0xffffff,d*24+1.7,12.9,-8.4,1.6,1.9,.7);ball(b,0xe88420,d*25.4,18,-2.6,8,2.4,5.6,-.3,0,d*-.16)
  ball(b,0xff7f86,d*23,-4,-1.6,4,2.6,1.4,0,d*.5)
  plate(b,0xffb33f,[[0,-5],[9,-9],[12,-3],[11.4,2],[12,7],[8,8],[0,5]],(u,v,k)=>[d*(23+u),v,12+u*.5+k*.5],0xd9771d)
 }
 plate(b,0xffb33f,[[0,23],[6,32],[10,33],[13,30.5],[16,31],[18,22]],(u,v,k)=>[k*.6,v,8+u],0xd9771d)
 b.finish('Puffer fish gate')
}
// A wooden sashimi ship under sail, filled with sushi.
export function sashimiShip(stage,x,z,yaw){
 const g=new T.Group();g.position.set(x,SEA,z);g.rotation.y=yaw;stage.root.add(g)
 const b=new Batch(g,stage.toy),L=92,B=30,H=10,w=new Batch(g,stage.planks),s=new Batch(g,stage.boards)
 hull(b,L,B,H,{paint:0xa85f36,band:0xe2aa62,low:0x6d3a2c,deck:0xf0c98b})
 // Curled prow and stern posts.
 for(const [z0,d] of [[46,1],[-44,-1]])for(let i=0;i<7;i++){const a=i*.34,f=k=>[0,11+k*3.4,z0+d*(4+6*sin(k*.34))];b.rod(i>4?red:0xc47a45,f(i),f(i+1),1.7-.17*i)}
 const deck=7.4
 const put=(x,z,yaw,s,draw)=>{const q=b.base.clone();shift(b,x,deck,z);turn(b,0,yaw,0,s);draw();b.base.copy(q)}
 for(let i=0;i<5;i++){const z=-25+i*12.5;for(const d of [-1,1]){const k=i===4?.78:1;put(d*6.3*k,z,d*.16,1.55*k,()=>singleNigiri(b,(i+(d>0))%2===0))}}
 // Cucumber fans, lemon slices, a wasabi rose and salmon roe cups.
 for(const [x,z] of [[0,-36],[0,36]]){drum(b,0x1c3a34,x,deck+2.6,z,3.6,5);for(let i=0;i<14;i++){const a=i*2.4,k=2.9*Math.sqrt(i/14);ball(b,i%3?0xff7a1c:0xff5527,x+k*cos(a),deck+5.6-.1*k,z+k*sin(a),1)}}
 for(const d of [-1,1])for(let i=0;i<4;i++){drum(b,lemon,d*(12.4-.5*i*(i>2)),deck+1.6,-19+i*12.5,2.5,.6,PI/2,.5*d,.2);drum(b,0xfff6c9,d*(12.4-.5*i*(i>2)),deck+1.6,-19+i*12.5,2.05,.75,PI/2,.5*d,.2)}
 // The mast carries a big-catch flag.
 const mast=-4;drum(b,0x9b5a36,0,30,mast,1.1,48);ball(b,brass,0,54.6,mast,1.7)
 beam(b,0x9b5a36,[-15,49,mast],[15,49,mast],1,1);beam(b,0x9b5a36,[-15,24,mast],[15,24,mast],1,1)
 const bands=[0xe9402f,white,0x1f79c8,lemon]
 loft(b,10,12,(u,v)=>[(v-.5)*28,48.4-u*23.6,mast-1.4-4.6*sin(u*PI)*cos((v-.5)*2.4)],(u,v)=>{const X=(v-.5)*28,Y=12-u*23.6;return X*X+Y*Y<50?red:bands[u<.12||u>.88?2:u<.24||u>.76?3:1]})
 for(const d of [-1,1]){b.rod(rope,[d*15,49,mast],[d*9,8,-36],.16);b.rod(rope,[0,53,mast],[d*5,10,40],.16)}
 for(let i=0;i<9;i++){const t=(i+1)/10;b.quad(bands[i%4],[0,mix(53,16,t),mix(mast,46,t)-1.4],[0,mix(53,16,t)-1,mix(mast,46,t)+1.4],[0,mix(53,16,t)-4.6,mix(mast,46,t)+.2],[0,mix(53,16,t)-4.6,mix(mast,46,t)+.2])}
 // A paddle, a lifebuoy and boards along the side.
 for(const d of [-1,1]){board(s,'catch',d*15.2,6.2,-3,10,4.6,-d*PI/2)}
 b.finish('Sashimi ship');w.finish();s.finish('Ship boards',false)
 stage.bobbing.push({o:g,x,y:SEA,z,yaw,a:2,roll:.012,lift:.35})
}
// A very large gull keeps watch from a cluster of piles.
export function bigGull(stage,x,z,yaw,top=27){
 const b=new Batch(stage.root,stage.toy).origin(x,0,z)
 for(let i=0;i<7;i++){const a=i/6*TAU,k=i<6?4.4:0;const h=top-(i%3)*.9;b.rod([timber,oak,0x9f6238][i%3],[k*1.35*cos(a),-3,k*1.35*sin(a)],[k*cos(a),h,k*sin(a)],2.1);b.cyl(0xf2e3c8,k*cos(a),h,k*sin(a),2.14,.5);b.cyl(tar,k*1.33*cos(a),3,k*1.33*sin(a),2.35,4)}
 for(const h of [10,20])drum(b,rope,0,h,0,7.2,1.8)
 b.origin(x,top,z,yaw)
 for(const d of [-1,1]){b.rod(0xffa21f,[d*2.2,0,0],[d*2.4,5,-1],.55);for(const k of [-1,0,1])b.rod(0xffa21f,[d*2.2,.5,0],[d*2.2+k*1.7,.35,3.2],.42);b.dot(0xffa21f,d*2.2,.5,1.6,2,.3,2)}
 loft(b,14,18,(u,v)=>{const k=curve([[0,.1],[.1,.55],[.3,.95],[.5,1],[.75,.66],[.92,.28],[1,.06]])(u),a=v*TAU;return [-5*k*sin(a),9.6+k*5.2*cos(a)+u*-1.5,8-20*u]},(u,v)=>white)
 for(const d of [-1,1]){
  loft(b,10,10,(u,v)=>{const k=sin(Math.min(1,u*1.15)*PI*.86+.2),a=v*TAU;return [d*(5-1.4*u)+d*.9*k*sin(a),10.8-3.4*u+3.9*k*cos(a)*(1-.45*u),5-21*u]},u=>u>.74?0x2c3448:0x9db2c4)
 }
 b.finish('Gull on the piles')
 const head=new T.Group();head.position.set(x,top+14.5,z);stage.root.add(head)
 const h=new Batch(head,stage.toy)
 ball(h,white,0,-1,5.2,3.3,5,3.4,.35);ball(h,white,0,4.1,6.6,4.1,4,4.3)
 h.rod(0xffb01f,[0,3.3,9.6],[0,2.5,16.4],1.45,true);ball(h,0xffb01f,0,2.6,15,.8,1,1.6);ball(h,red,0,1.9,14.6,.6,.5,.9)
 for(const d of [-1,1]){ball(h,0xffffff,d*3.1,5,8.7,1,1.35,1.35);ball(h,ink,d*3.6,5,9.2,.7,.95,.95);h.box(0x6b7787,d*3.3,6.5,8.9,1.2,.5,2.6,.1,0,d*-.3);ball(h,0xffb7a8,d*3.3,3,8.2,.7,.6,1)}
 h.finish('Gull head')
 stage.updates.push(t=>{head.rotation.y=yaw+.75*Math.sin(t*.4)*smooth(.5+Math.sin(t*.9));head.rotation.z=.12*Math.sin(t*.55)})
}
// A tall mast on a raft flies three carp streamers, level with the high road.
export function carpStreamers(stage,x,z,tall){
 const b=new Batch(stage.root,stage.toy).origin(x,SEA,z),w=new Batch(stage.root,stage.planks).origin(x,SEA,z)
 plank(w,0xd2a06a,0,1.6,0,17,1,17);for(const a of [-6,0,6])b.cyl(0xe5503c,a,.4,0,1.5,16.5,PI/2)
 for(const [a,c] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.rod(rope,[a*7.5,2,c*7.5],[0,tall*.52,0],.16)
 b.rod(white,[0,1,0],[0,tall,0],.75);for(let i=1;i<6;i++)b.cyl(red,0,tall*i/6,0,.95,1.4)
 ball(b,brass,0,tall+1.2,0,1.5);for(let i=0;i<8;i++){const a=i/8*TAU;b.rod(i%2?lemon:red,[0,tall-2.5,0],[3.4*cos(a),tall-2.5+3.4*sin(a),0],.3,true)}
 b.finish('Streamer mast');w.finish('Streamer raft');stage.foam.push([x,z,13])
 const fly=[[0x2c3550,0x56648c,18],[0xee4630,0xff8a5e,15.5],[0x2374cf,0x63b4ee,13]].map(([c,d,L],i)=>{
  const o=new T.Group(),f=new Batch(o,stage.toy),R=L*.155,k=curve([[0,1],[.2,1.06],[.6,.82],[.85,.5],[1,.62]])
  // Rows of scales, a white mouth ring and round eyes.
  loft(f,15,14,(u,v)=>[1.4+u*L,R*k(u)*cos(v*TAU)-.9*sin(u*3),R*k(u)*sin(v*TAU)*.8+.9*sin(u*5+i)*u],(u,v)=>u<.07?white:cos(v*TAU)<-.55?0xfff3df:u<.24?c:(Math.floor(u*15)+Math.floor(v*14))%2?c:d)
  const q=[1.4+L,-.9*sin(3),.9*sin(5+i)];for(const s of [-1,1])f.quad(c,[q[0]-.4,q[1],q[2]],[q[0]-.4,q[1]+s*R*.5,q[2]],[q[0]+L*.17,q[1]+s*R*1.35,q[2]+.5],[q[0]+L*.08,q[1],q[2]])
  for(const s of [-1,1]){ball(f,white,1.4+L*.14,R*.25,s*R*.84,R*.34,R*.34,.3);ball(f,ink,1.4+L*.14,R*.25,s*(R*.84+.26),R*.18,R*.18,.16)}
  f.finish('Carp streamer',false);o.position.set(x,SEA+tall-8-i*9.5,z);stage.root.add(o);return o
 })
 stage.updates.push(t=>fly.forEach((o,i)=>{o.rotation.set(.1*sin(t*2.1+i),.22*sin(t*.7+i*1.3)+.35,-.1+.08*sin(t*1.7+i*2))}))
}
// Two rocks joined by a sacred rope, with a red gate on the larger one.
export function weddedRocks(stage,x,z){
 const b=new Batch(stage.root,stage.toy).origin(x,SEA,z),r=random(31)
 // Split stone: flat facets, dark and weedy at the tide line, warm on top.
 const cliff=(px,pz,R,H,seed)=>{
  const rows=9,n=15,lean=[1.2,1.08,1.02,.9,.92,.78,.74,.6,.5,0],p=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){
   const u=i/rows,a=(j+(i%2)*.5)/n*TAU,k=R*lean[i]*(1+.14*sin(a*3+seed)+.3*(r()-.5)*(i<rows)),y=-4+(H+4)*Math.min(1,u*1.1)+(r()-.5)*1.6*(i<rows-1)
   p.push([px+k*cos(a),y,pz-k*sin(a)*.86])
  }
  const tone=[[0x3f5a55,0x4a5f63],[0x5c5468,0x665c70],[0x85707f,0x786578],[0x9c8189,0x8b7280],[0xab8e8d,0x977d86],[0xb89a92,0xa2878a],[0xc4a698,0xad9290],[grass,0x7fbe55],[grass,0x62a247]]
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const q=(a,c)=>p[a*n+(c%n)];b.quad(tone[i][(j*7+i*3+seed)%3?0:1],q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j))}
  for(let j=0;j<7;j++){const a=j/7*TAU+r(),k=R*.56;ball(b,j%2?leaf:0x57a552,px+k*cos(a),H*.86,pz-k*sin(a)*.86,2+r()*1.4,1.5,2+r())}
 }
 cliff(0,0,21,36,1);cliff(42,7,12,21,4)
 for(let i=0;i<14;i++){const a=r()*TAU,k=23+r()*9,s=2.5+r()*3.6;rock(b,[0x8d7f92,0x7c7188,0xa38f97][i%3],k*cos(a),0,k*sin(a),s,s*.9,s,r()*6)}
 const sag=t=>[mix(13,34,t),mix(25,15.5,t)-9*t*(1-t)*1.6,mix(2,6,t)]
 for(let i=0;i<12;i++){b.rod(i%2?0xe6c684:0xd6ae67,sag(i/12),sag((i+1)/12),1.15);b.dot(0xefd69b,...sag((i+.5)/12),1.35)}
 for(let i=1;i<5;i++){const [a,y,c]=sag(i/5);b.rod(0xefd69b,[a,y-4.4,c],[a,y,c],.9,true);b.quad(0xffffff,[a+1.3,y-1,c],[a+2.6,y-1.4,c],[a+2.2,y-4,c],[a+1,y-3.6,c])}
 // The gate.
 const y=34
 for(const d of [-1,1]){b.rod(red,[d*6,y-4,-2],[d*5.2,y+13,-2],.95);b.cyl(ink,d*6,y-1,-2,1.3,2.6)}
 b.box(red,0,y+9,-2,14.5,1.2,1.1);b.box(red,0,y+13.2,-2,18,1.5,1.7);b.box(ink,0,y+14.3,-2,20,.9,2.3);for(const d of [-1,1])b.box(ink,d*9.8,y+14.7,-2,3.6,.9,2.3,0,0,d*.22)
 b.box(ink,0,y+11.1,-2,1.9,2.9,.9);b.box(brass,0,y+11.1,-2.3,1.2,2.2,.7)
 pine(b,-11,29,5,2.3,-.5);pine(b,42,19,9,1.7,.4)
 b.finish('Wedded rocks')
}
// The ice house, and arches of clear ice over the belt.
export function iceHouse(stage){
 const b=new Batch(stage.root,stage.toy),w=new Batch(stage.root,stage.planks),g=new Batch(stage.root,stage.glow),s=new Batch(stage.root,stage.boards)
 const clear=new Batch(stage.root,stage.ice),frozen=new Batch(stage.root,stage.frozen),r=random(77)
 const block=(x,y,z,a,l,h,d,i)=>{
  clear.box([0xb5ecff,0x8adcfb,0xdcf9ff][i%3],x,y,z,l,h,d,0,a)
  if(i%5!==1)return
  const q=b.base.clone();frozen.base.copy(shift(b,x,y,z).base);b.base.copy(q)
  turn(frozen,0,a+(i%2)*PI,0);fish(frozen,l*.98,{kind:['salmon','bream','tuna'][i%3],lod:1,fat:1.55})
 }
 const from=M.fork+62,to=M.fork+178
 // Arches every twelve metres, walls of ice between them on the left side.
 for(let m=from,i=0;m<to;m+=14,i++){
  const half=5.7,f=frame(m,true,0,0),yaw=Math.atan2(f.fx,f.fz)
  for(const q of [b,w,g,clear,s])q.at(f)
  for(const d of [-1,1]){
   for(let k=0;k<4;k++)block(d*(half+2.1+(k%2?.15:0)),k*3-.3,0,0,3.1,2.9,3.4,i+k*2+(d>0))
  }
  for(let k=-2;k<=2;k++)block(k*3.25,11.5+(k%2?0:.3),0,0,3.1,2.9,3.5,i+k+4)
  const A=frame(m,true,-4,13),B=frame(m,true,4,17.5)
  if(i%3===0&&free([A.x,A.y,A.z],[B.x,B.y,B.z])){board(s,'ice',0,15.4,-1.2,7,3.5);board(s,'ice',0,15.4,-1,7,3.5,PI);b.box(ink,0,15.4,-1.1,7.5,4,.15)}
 }
 for(let m=from+4,i=0;m<to-4;m+=5.4,i++){
  const f=frame(m,true,8.4,0);for(const q of [b,clear])q.at(f)
  for(let k=0;k<(i%4===3?1:2);k++)block(0,k*2.9+.1,0,PI/2,4.6,2.8,3,i*2+k)
 }
 for(const q of [b,w,g,clear,s])q.origin()
 // A deck on piles carries the whole row.
 for(let m=M.fork+34;m<M.fork+190;m+=9){
  const f=frame(m,true,0,-2.35)
  w.at({...f});plank(w,0xc99660,0,-.3,4,26,.7,9.6,0,'x')
  w.origin();for(const d of [-10.5,10.5]){const p=frame(m,true,d,-3);w.rod(oak,[p.x,-3,p.z],[p.x,p.y,p.z],1);stage.foam.push([p.x,p.z,2.7])}
 }
 // The shed itself stands just inside the curve, a shaved ice on its roof.
 const x=110,z=78,yaw=-2.29,base=6
 for(const q of [b,w,g,s,clear])q.origin(x,base,z,yaw)
 plank(w,0xc99660,0,-.6,0,48,1.2,36);for(const px of [-22,-7,8,22])for(const pz of [-15,0,15])b.rod(oak,[px,-9,pz],[px,-1,pz],1.1)
 b.box(0xe9f6f8,0,9,2,40,18,26)
 for(let i=-4;i<=4;i++)for(const d of [-1,1])b.box(0x9fc6d8,i*4.8,9,2+d*13.1,.8,18,.5)
 for(const k of [-1,1])b.quad(0x2b86c5,[-23,16.6,2+k*17],[23,16.6,2+k*17],[23,25.5,2],[-23,25.5,2])
 for(const k of [-1,1])b.quad(0xe9f6f8,[k*20,18,-11],[k*20,18,15],[k*20,24.8,2],[k*20,24.8,2])
 for(let i=-6;i<=6;i++)for(const k of [-1,1])b.rod(0x1e6ba6,[i*3.7,16.8,2+k*17],[i*3.7,25.7,2],.3)
 b.box(0x1e6ba6,0,25.8,2,47,1,1.8)
 // The open side faces the belt.
 b.box(0x12344f,0,6.8,-11.2,24,13.6,.6);g.box(0x7fe3ff,0,13.9,-11.7,24,.5,.5)
 for(let i=0;i<7;i++)for(let k=0;k<(i%2?3:2);k++)clear.box(i%2?0xc9f4ff:0xa6e6fb,-9.6+i*3.2,1.5+k*3,-13.6,3,2.8,3.2)
 board(s,'ice',0,20.6,-15.6,15,7.5);b.box(ink,0,20.6,-15.3,15.8,8.2,.4);board(s,'ice',20.4,9,2,13,6.5,-PI/2)
 const top=26
 drum(b,0x2b86c5,0,top+1,2,5,2.4)
 turned(b,0,2,[[4,top+2,0xfafdff],[6,top+3,0xfafdff],[11,top+8.6,0x4aa8e0],[11.6,top+10,0xfafdff],[11,top+10,0xfafdff],[0,top+9,0xfafdff]],24)
 loft(b,10,22,(u,v)=>{const a=v*TAU,k=10.6*cos(u*PI/2)**.8*(1+.05*sin(a*7+u*9));return [k*cos(a),top+9+15*sin(u*PI/2),2-k*sin(a)]},(u,v)=>u>.45+.13*sin(v*TAU*4)?0xff3f55:0xf5fdff)
 ball(b,0xe7232f,0,top+25.4,2,2.3);b.rod(0x5f8f3a,[0,top+27,2],[1.6,top+30.6,2],.25)
 b.rod(steel,[7,top+14,-2],[13,top+27,-6],.6);ball(b,steel,6,top+12.6,-1.4,2,.6,2.6,.4)
 for(const q of [b,w,g,s,clear])q.origin()
 b.finish('Ice house');w.finish('Ice house deck');g.finish('Ice house lights',false);s.finish('Ice boards',false)
 const o=clear.finish('Ice blocks',false);o.renderOrder=2
 // Drawn after the ice, so the catch inside keeps its bright colours.
 const f=frozen.finish('Frozen catch',false);if(f){f.renderOrder=3;near(stage,f,190)}
}
