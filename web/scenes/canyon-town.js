// The frontier noodle town, its cowboys, and everything built of timber and
// chopsticks: the gorge bridge, the mine cart trestle and the carts on it.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture,ink,red,brass,cream} from '../sky-paint.js'
import {markers as M,widthAt} from '../sky-track.js'
import {frame,near,clearance,random} from './kit.js'
import {beside} from './peak-land.js'
import {shape} from './canyon-bowl.js'
import {ball,bead,pipe,coil,swirl,orb,wheel,ring,noodle,noodle2,nori,white,yolk,wood,dark} from './canyon-rocks.js'
const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2

// One atlas of hand-painted boards, two columns of eight.
const words=[['NOODLE SALOON','#7a2318','#ffe2a0'],['SHERIFF','#17545c','#fff3d5'],['MISO BANK','#8a4a1c','#fff0c8'],['GYOZA JAIL','#4a2a22','#ffd27a'],['SOY & SONS','#1f3d33','#fff3d5'],['BROTH WORKS','#b5431f','#fff3d5'],['HOT TUBS','#17545c','#ffe2a0'],['STATION','#7a2318','#fff3d5'],
 ['TONKOTSU INN','#8a4a1c','#ffe9c0'],['CHOPSTICKS','#4a2a22','#fff3d5'],['EGG POST','#c26a1c','#fff8e4'],['DOCTOR WASABI','#3f6b2c','#fff3d5'],['WANTED: SALMON','#e8cf98','#5b2a1c'],['OPEN ALL NIGHT','#b5431f','#fff3d5'],['MINE Nº 9','#4a2a22','#ffd27a'],['SLURP CITY','#17545c','#fff3d5']]
export function boards(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,map:canvasTexture(1024,1024,(c,w)=>{
  words.forEach(([text,bg,fg],i)=>{
   c.save();c.translate(i%2*512,Math.floor(i/2)*128)
   c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle='#00000020';for(let k=1;k<4;k++)c.fillRect(0,k*32,512,3)
   c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(9,9,494,110)
   c.fillStyle=fg;c.font='900 66px Rockwell,"Roboto Slab","Arial Black",Arial,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,68,440)
   for(const x of [26,486]){c.beginPath();c.arc(x,64,7,0,TAU);c.fill()}
   c.restore()
  })
 })})
 m.name='Painted boards';return m
}
function card(b,i,x,y,z,w,h=w/4){
 const n=b.uv.length,u=i%2/2,v=1-Math.floor(i/2)/8,e=.003
 b.quad(0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]);b.uv.splice(n,8,u+e,v-.125+e,u+.5-e,v-.125+e,u+.5-e,v-e,u+e,v-e)
}
// A false-fronted wooden house. It stands on y=0 and looks along +z.
function house(b,lit,text,{w=7,d=5,h=8,top=0,word=0,paint=0xc9764a,trim=0xfff0cf,roof=0x6f3a2c,tub=0}){
 const shade=new T.Color()
 b.box(0x7a4a2e,0,-2,1.6,w*2+1.4,4.9,d*2+4.6);b.box(0xb47b4a,0,.5,d+2,w*2+1.6,.24,4)
 b.box(shade.set(paint).multiplyScalar(.72),0,h/2,0,w*2,h,d*2)
 for(let i=0,n=Math.round(w*1.5);i<n;i++)b.box(shade.set(paint).multiplyScalar(i%2?.94:1.06),((i+.5)/n*2-1)*w,h*.5+.3,d+.12,w*2/n-.08,h+.4,.3)
 for(const s of [-1,1])for(let k=0;k<4;k++)b.box(shade.set(paint).multiplyScalar(k%2?.8:.9),s*(w+.05),(k+.5)*h/4,0,.2,h/4-.1,d*2)
 b.quad(roof,[-w-.4,h+.2,d],[w+.4,h+.2,d],[w+.4,h*.82,-d-.8],[-w-.4,h*.82,-d-.8])
 // The parapet: stepped, rounded like an egg, or a pointed gable.
 const y=h+.2
 if(top===0){b.box(paint,0,y+1,d+.1,w*2+.5,2.3,.6);b.box(paint,0,y+2.9,d+.1,w*1.25,1.8,.6);b.box(trim,0,y+3.9,d+.2,w*1.25+.6,.4,1);for(const s of [-1,1])b.box(trim,s*w*.82,y+2.25,d+.2,w*.4+.3,.38,1)}
 else if(top===1){b.box(paint,0,y+.9,d+.1,w*2+.5,2.1,.6);b.cyl(paint,0,y+1.4,d+.1,w*.62,.6,PI/2);b.mesh(ring,trim,0,y+1.4,d+.3,w*.62,w*.62,3);b.cyl(white,0,y+2.6,d+.5,w*.3,.2,PI/2);b.cyl(yolk,0,y+2.5,d+.6,w*.17,.25,PI/2)}
 else{b.quad(paint,[-w-.2,y-.2,d+.3],[w+.2,y-.2,d+.3],[w*.2,y+4.2,d+.3],[-w*.2,y+4.2,d+.3]);for(const s of [-1,1])b.rod(trim,[s*(w+.5),y-.2,d+.3],[s*w*.15,y+4.5,d+.3],.3)}
 b.box(trim,0,h*.62,d+.35,w*2+.6,.32,.5)
 for(const s of [-1,1])b.box(trim,s*w,h/2,d+.3,.45,h+.6,.5)
 card(text,word,0,h*.82,d+.62,min(w*1.75,11.5),h*.27)
 // Porch: posts, a striped awning and a rail.
 for(const s of [-1,-.38,.38,1]){b.box(trim,s*(w-.2),h*.28,d+3.6,.34,h*.56,.34);b.box(wood,s*(w-.2),h*.5,d+3.3,.9,.3,.9)}
 for(let i=0,n=8;i<n;i++){const a=(i/n*2-1)*(w+.5),e=((i+1)/n*2-1)*(w+.5),c=i%2?cream:roof===0x6f3a2c?0xc8321f:roof;b.quad(c,[a,h*.53,d+4.2],[e,h*.53,d+4.2],[e,h*.64,d+.3],[a,h*.64,d+.3]);b.quad(c,[a,h*.47,d+4.25],[e,h*.47,d+4.25],[e,h*.53,d+4.2],[a,h*.53,d+4.2])}
 for(const s of [-1,1]){b.box(wood,s*w*.69,1.7,d+3.6,w*.6,.2,.2);for(let k=0;k<4;k++)b.box(wood,s*w*(.45+.16*k),1.1,d+3.6,.16,1.2,.16)}
 // Swing doors and warm windows.
 lit.box(0xffc55e,0,2.3,d+.3,2.5,3.5,.16)
 for(const s of [-1,1]){b.box(0x8a3a22,s*.66,2.1,d+.5,1.15,2,.16,0,s*.35);b.box(trim,s*w*.6,2.9,d+.3,2.5,2.9,.2);lit.box(0xffd98a,s*w*.6,2.9,d+.38,1.9,2.3,.16);b.box(trim,s*w*.6,2.9,d+.5,.16,2.3,.1);b.box(trim,s*w*.6,2.9,d+.5,1.9,.16,.1)}
 if(tub)for(const s of [-1,1]){const x=s*(w+2.2);b.cyl(wood,x,1.1,d+1,1.3,2.2);b.cyl(0x6f3a2c,x,1.5,d+1,1.36,.3);b.cyl(0xe58a26,x,2.2,d+1,1.15,.14)}
}
// Water tower in the shape of a soy sauce bottle, 36 tall.
function bottle(b,text){
 for(const s of [-1,1])for(const t of [-1,1]){b.rod(wood,[s*6.4,-3,t*6.4],[s*4,13,t*4],.6);b.rod(dark,[s*6,1,t*6],[-s*4.5,11,t*4.4],.28);b.rod(dark,[t*6,1,s*6],[t*4.4,11,-s*4.5],.28)}
 b.cyl(wood,0,13.3,0,7.2,1);for(let i=0;i<12;i++){const a=i/12*TAU;b.rod(dark,[cos(a)*7,13.5,sin(a)*7],[cos(a)*7,15.4,sin(a)*7],.16)}
 b.mesh(ring,wood,0,15.4,0,7,7,2,PI/2)
 const g=new T.LatheGeometry([[0,0],[4.9,0],[5.3,.7],[5.3,9.6],[4.9,11.4],[3.3,13.6],[2.3,15],[2.2,16.6]].map(p=>new T.Vector2(...p)),24);b.mesh(g,0x42160f,0,14,0,1,1,1);g.dispose()
 b.mesh(wheel,0xe0301f,0,31.1,0,2.9,1.7,2.9);b.mesh(orb,0xe0301f,0,32,0,2.6,1.5,2.6);b.rod(0xe0301f,[0,32,0],[0,33,3.6],.8,true);b.rod(0xe0301f,[0,32,0],[0,33,-3.6],.8,true)
 b.mesh(wheel,cream,0,18.9,0,5.42,5.8,5.42);b.mesh(wheel,0xc8321f,0,21.3,0,5.5,.6,5.5);b.mesh(wheel,0xc8321f,0,16.5,0,5.5,.6,5.5)
 for(const s of [-1,1]){const k=text.base.clone();text.base.multiply(new T.Matrix4().makeRotationY(s>0?0:PI));card(text,4,0,18.9,5.75,8.6,2.9);text.base.copy(k)}
 b.rod(0x6f5a58,[4,13,0],[7.8,6.4,0],.4)
}
// A sushi cowboy, one unit tall, hat included.
const coin=new T.CylinderGeometry(1,1,1,12)
export function cowboy(b,{fish=0xff7f50,stripe=0xffc9a4,hat=0x8a5230,scarf=0xd22b2b,lasso=false,fine=false}={}){
 const egg=fine?orb:ball,disc=fine?wheel:coin
 b.mesh(egg,white,0,.34,0,.3,.22,.2);for(let i=0;i<(fine?60:0);i++){const a=i*2.4,y=(i/60)*2-1,r=Math.sqrt(1-y*y);b.dot(i%3?white:0xffeed6,cos(a)*r*.285,.34+y*.2,sin(a)*r*.19,.055,.04,.045)}
 b.mesh(egg,fish,0,.56,0,.37,.1,.24);for(let i=-2;i<3;i++)b.mesh(egg,stripe,i*.13,.6,0,.022,.066,.2,0,0,i*-.1)
 b.box(nori,0,.43,0,.16,.42,.44)
 b.mesh(disc,hat,0,.68,0,.4,.03,.33);for(const s of [-1,1])b.mesh(egg,hat,s*.36,.71,0,.07,.05,.25);b.mesh(egg,hat,0,.77,0,.2,.13,.17);b.mesh(disc,0xffd27a,0,.71,0,.205,.035,.175);b.mesh(egg,0x5f3520,0,.89,0,.05,.03,.12)
 for(const s of [-1,1]){b.mesh(fine?ball:bead,0x1b1520,s*.1,.4,.195,.033,.045,.02);if(fine)b.dot(0xffffff,s*.1+.012,.418,.212,.011);b.mesh(bead,0xff8f9a,s*.19,.335,.17,.035,.02,.02);b.rod(0x3a1d14,[0,.32,.215],[s*.11,.3,.2],.022);b.rod(0x3a1d14,[s*.11,.3,.2],[s*.15,.345,.18],.014)}
 b.box(scarf,0,.21,.17,.34,.07,.08);b.quad(scarf,[-.12,.22,.215],[.12,.22,.215],[.03,.08,.225],[-.03,.08,.225])
 for(const s of [-1,1]){b.box(0x6f3a2c,s*.12,.1,.02,.09,.16,.09);b.box(0x6f3a2c,s*.12,.02,.07,.1,.06,.2)}
 b.rod(white,[.27,.34,0],[.44,lasso?.56:.27,.08],.045);b.rod(white,[-.27,.34,0],[-.42,.22,.1],.045)
 if(lasso)pipe(b,noodle,[[.44,.54,.08],[.5,.8,.1],...Array.from({length:15},(_,i)=>{const a=-PI/2+i/14*TAU;return [.56+cos(a)*.34,1.06+.1*sin(a),.1+sin(a)*.2+.2]})],.017,5)
}
const looks=[{},{fish:0xd92f4a,stripe:0xff8f9a,hat:0x3b2b30,scarf:0x18a79c},{fish:0xffc83a,stripe:0xffe58a,hat:0xe8cf98,scarf:0xc8321f},{fish:0xfff0e0,stripe:0xff9a6a,hat:0x17545c,scarf:0xffb32a}]

// Things in a list share one batch for each material.
function set(stage,list,draw,range=0,name='Scenery',mats=[stage.matte,stage.glow,stage.words]){
 const k=mats.map(m=>new Batch(stage.root,m))
 for(const p of [list].flat()){for(const b of k)b.origin(p.x,p.y,p.z,p.yaw);draw(...k,p)}
 const made=k.map((b,i)=>b.finish(name+['',' lights',' signs'][i],!i));if(range)for(const o of made)near(stage,o,range)
}
// Where the houses stand: metre, side (1 is left), metres from the kerb.
export const plots=()=>[
 ['saloon',66,-1,16,{w:9,d:6,h:10,word:0,top:0,paint:0xc8643c}],['sheriff',42,-1,15,{w:5.6,d:5,h:7.4,word:1,top:2,paint:0x2f9a94,roof:0x17545c}],['bank',20,-1,16,{w:6.4,d:5,h:8.8,word:2,top:1,paint:0xe0a85c}],['jail',100,-1,15,{w:6.4,d:5,h:7.6,word:3,top:0,paint:0x9a6a4e,tub:1}],
 ['inn',76,1,16,{w:7.6,d:5.4,h:10.4,word:8,top:2,paint:0xe3b06a}],['works',46,1,16,{w:7.2,d:5,h:8,word:5,top:0,paint:0xb9502e,tub:1}],['tubs',18,1,15,{w:6,d:5,h:7.8,word:6,top:1,paint:0x3aa79f,roof:0x17545c}],
 ['post',M.length-24,-1,15,{w:5.6,d:4.6,h:7.4,word:10,top:1,paint:0xf0c27a}],['stock',M.length-54,-1,16,{w:7,d:5,h:8.6,word:9,top:0,paint:0xa8583a}],['doctor',M.length-36,1,16,{w:6.2,d:5,h:8,word:11,top:2,paint:0x86a65a,roof:0x3f6b2c}],['city',M.length-72,1,16,{w:7.6,d:5.4,h:9,word:15,top:0,paint:0xd58a4a}]
].map(([id,s,side,e,o])=>{const p=beside(s,side,e),f=frame(s-5);return {id,o,s,side,x:p.x,y:p.y-.6,z:p.z,r:9,yaw:Math.atan2(f.x-p.x,f.z-p.z)}})
export function town(stage,places,land,lamps){
 for(const d of [-1,1])set(stage,places.filter(p=>p.o&&p.side===d),(b,lit,text,p)=>house(b,lit,text,p.o),420,'Noodle town')
 const tower=places.find(p=>p.id==='tower');set(stage,tower,(b,lit,text)=>bottle(b,text),0,'Soy tower',[stage.toy,stage.glow,stage.words])
 const big=places.find(p=>p.id==='statue')
 set(stage,big,b=>{b.mesh(wheel,0x7a4a2e,0,.4,0,15,3,12);b.mesh(wheel,0xb47b4a,0,2,0,14,.5,11);b.base.scale(new T.Vector3(36,36,36));b.base.multiply(new T.Matrix4().makeTranslation(0,.06,0));cowboy(b,{lasso:true,fine:true})},0,'Giant sushi cowboy',[stage.toy,stage.glow,stage.words])
 // Lantern posts of crossed chopsticks along the main street.
 const b=new Batch(stage.root,stage.matte),lit=new Batch(stage.root,stage.glow)
 const hang=(s,d)=>{const q=beside(s,d,3.6),y=land.y(q.x,q.z);b.origin(q.x,y,q.z,q.yaw);lit.origin(q.x,y,q.z,q.yaw);b.rod(0xc2301f,[0,-1,0],[0,9,0],.36);b.rod(0xc2301f,[d*.6,7.2,0],[-d*2.6,8.8,0],.2);b.cyl(brass,0,8.4,0,.42,.4)
  const x=-d*2.2;b.rod(dark,[x,8.6,0],[x,7.5,0],.06);lit.mesh(orb,0xff8a3c,x,6.4,0,1,1.15,1);lit.mesh(wheel,0xffc46a,x,6.4,0,1.02,.5,1.02);b.cyl(dark,x,7.5,0,.6,.24);b.cyl(dark,x,5.3,0,.6,.24)
  lamps.push([q.x+cos(q.yaw)*x,y+6.4,q.z-sin(q.yaw)*x,1.1])}
 for(const s of [8,30,54,88,116,M.length-14,M.length-44,M.length-64,M.length-92])for(const d of [-1,1])hang(s,d)
 near(stage,b.finish('Lantern posts'),330);near(stage,lit.finish('Lanterns',false),330)
}
export function crowd(stage,places,land){
 const made=looks.map(o=>[shape(b=>cowboy(b,o),stage.matte),[]]),spots=[],r=random(33)
 const stand=(s,d,e,h=4.2)=>{const q=beside(s,d,e),y=land.y(q.x,q.z),f=frame(s-9);if(clearance(q.x,y,q.z,y+h)>2&&!places.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r-1))spots.push([q.x,y,q.z,h,Math.atan2(f.x-q.x,f.z-q.z)])}
 for(const s of [12,27,36,52,58,84,92,108,120,M.length-10,M.length-30,M.length-46,M.length-62,M.length-82])for(const d of [-1,1])stand(s+r()*4,d,7.4+r()*2.2)
 for(const [a,d] of [[M.exit+20,1],[M.exit+34,-1],[M.join+30,-1],[M.join+36,1],[M.leap-14,1],[M.out+86,1],[M.out+98,1],[M.out+160,-1],[M.home+60,-1],[M.home+130,-1],[M.home+136,-1],[M.home+230,1],[M.home+286,1]])for(let k=0;k<2;k++)stand(a+k*4.4,d,4.4+k*1.5+r()*2,4.6)
 spots.forEach((p,i)=>made[i%4][1].push([...p,i]))
 const o=new T.Object3D(),zones=[p=>p[0]>150&&p[2]<250,p=>p[2]<80&&p[0]<=150,p=>p[2]>=80&&(p[0]<=150||p[2]>=250)],sets=made.flatMap(([g,all])=>zones.map(z=>[g,all.filter(z)])).filter(([,l])=>l.length).map(([g,list])=>{const m=new T.InstancedMesh(g,stage.matte,list.length);m.name='Sushi cowboys';stage.root.add(m);return [m,list]})
 const hop=t=>{for(const [m,list] of sets){for(let i=0;i<list.length;i++){const [x,y,z,h,yaw,n]=list[i];o.position.set(x,y+max(0,sin(t*6+n*1.7))*.55-.05,z);o.rotation.set(0,yaw+.2*sin(t*2+n),.09*sin(t*6+n*2));o.scale.setScalar(h);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}}
 hop(0);stage.updates.push(hop)
 for(const [m] of sets)near(stage,m,120)
}

const on=(s,x,h,branch=false)=>{const f=frame(s,branch);return [f.x+f.lx*x+f.ux*h,f.y+f.ly*x+f.uy*h,f.z+f.lz*x+f.uz*h]}
// The gorge bridge: noodle cables slung between giant crossed chopsticks.
export function gorgeBridge(stage,land){
 const posts=[M.leap+6,M.leap+112,M.out-6],deck=new Batch(stage.root,stage.matte),b=new Batch(stage.root,stage.toy)
 deck.origin();b.origin()
 for(const s of posts){
  const f=frame(s),low=min(f.y-30,land.y(f.x,f.z)-2)
  for(const d of [-1,1]){
   // Each tower is a pair of chopsticks, thick end down, lashed with seaweed.
   const w=widthAt(s)+3.1,foot=s===posts[1]?6:low
   for(const k of [-1,1]){pipe(b,k>0?0xc2301f:0xa3261a,[[f.x+d*(w+2.4),foot,f.z+k*7],[f.x+d*w,f.y+10,f.z+k*1.4],[f.x+d*(w-.6),f.y+33,f.z-k*5]],t=>1.75-.95*t,9);const q=.9;b.mesh(wheel,0xffc53a,f.x+d*(w-.6+.0),f.y+31,f.z-k*4.5,1.1,.9,1.1,k*-.28)}
   for(const y of [10,11.3,12.6])b.mesh(ring,nori,f.x+d*w,f.y+y,f.z,1.6,2.9,6,PI/2)
  }
  b.rod(0xc2301f,[f.x-15,f.y+18,f.z],[f.x+15,f.y+19,f.z],1);b.rod(0xa3261a,[f.x-15,f.y+20.4,f.z],[f.x+15,f.y+20,f.z],.8)
 }
 for(let k=0;k<2;k++)for(const d of [-1,1]){
  const s0=posts[k],s1=posts[k+1],n=22,line=e=>Array.from({length:n+1},(_,i)=>{const u=i/n,s=s0+(s1-s0)*u,f=frame(s),w=d*(widthAt(s)+2.5),y=mix2(frame(s0).y,frame(s1).y,u)+4.2+19*(2*u-1)**2;return [f.x+w+e*.5,y+e*.5,f.z]})
  for(const e of [-1,0,1])pipe(deck,e?noodle:noodle2,line(e*.9),.52,6)
  const pts=line(0);for(let i=1;i<n;i++){const s=s0+(s1-s0)*i/n,e=on(s,d*(widthAt(s)+1.5),-.6);deck.rod(noodle,pts[i],e,.17)}
 }
 // Planks poke out from under the kerb. Two long beams carry them.
 for(let s=M.leap+2;s<M.out-1;s+=3.1){const f=frame(s),w=widthAt(s)+2.3;deck.at(f,0,-1.75,0);deck.box(Math.round(s)%2?0xa96a3c:0x8a5230,0,0,0,w*2,.5,2.1)}
 for(const x of [-6,6])pipe(deck,0x7a2318,Array.from({length:30},(_,i)=>on(M.leap-2+(M.out-M.leap+4)*i/29,x,-2.9)),1.15,7)
 deck.finish('Gorge bridge');b.finish('Chopstick towers')
}
const mix2=(a,b,t)=>a+(b-a)*t
// The mine cart line: timber bents below, rails and sleepers outside the kerb.
export function trestle(stage,land){
 const a=M.mine+6,z=M.bowl-4,half=(a+z)/2
 for(const [s0,s1] of [[a,half],[half,z]]){
  const b=new Batch(stage.root,stage.matte);b.origin()
  for(let s=s0;s<s1;s+=13){
   const f=frame(s),w=widthAt(s)-1,foot=[]
   for(const d of [-1,1]){
    const top=on(s,d*w,-1.5),g=land.y(top[0],top[2]),tall=top[1]-min(g,top[1]-3),e=[top[0]+d*tall*.13,0,top[2]];e[1]=land.y(e[0],e[2])-1.5
    b.rod(0x9a5d34,e,top,.62);foot.push([e,top])
   }
   const [[p,q],[u,v]]=foot,lerp=(m,n,k)=>m.map((x,i)=>x+(n[i]-x)*k),n=max(1,Math.round((q[1]-max(p[1],u[1]))/10))
   for(let i=0;i<=n;i++){const k=i/n*.96+.03;b.rod(0xb47444,lerp(p,q,k),lerp(u,v,k),.42);if(i){const l=(i-1)/n*.96+.03;b.rod(0x7a4a2e,lerp(p,q,l),lerp(u,v,k),.28)}}
   if(s+13<s1)for(const d of [-1,1])b.rod(0x8a5230,on(s,d*(w-1),-1.9),on(s+13,d*(w-1),-1.9),.5)
  }
  for(let s=s0;s<s1;s+=2.6){const w=widthAt(s);b.at(frame(s),0,-1.3,0);for(const d of [-1,1])b.box(Math.round(s)%3?0x9a5d34:0x7d4828,d*(w+1.5),0,0,5.4,.45,1.1)}
  for(const d of [-1,1])for(const e of [1.3,3.3])pipe(b,0xd9c6b2,Array.from({length:Math.ceil((s1-s0)/3)+1},(_,i,l)=>on(min(s1,s0+i*3),d*(widthAt(min(s1,s0+i*3))+e),-.9)),.17,5)
  b.finish('Mine trestle')
 }
 // Carts full of treasure race along beside the cars.
 const cart=(fill)=>shape(b=>{
  b.quad(0x6f5a58,[-1.25,2.4,2],[1.25,2.4,2],[.95,.6,1.5],[-.95,.6,1.5]);b.quad(0x6f5a58,[1.25,2.4,-2],[-1.25,2.4,-2],[-.95,.6,-1.5],[.95,.6,-1.5])
  for(const s of [-1,1]){b.quad(0x8a706a,[s*1.25,2.4,-2],[s*1.25,2.4,2],[s*.95,.6,1.5],[s*.95,.6,-1.5]);b.box(brass,s*1.25,2.4,0,.2,.25,4.2);for(const z of [-1,1]){b.cyl(0x3b2b30,s*1,.42,z,.45,.24,0,0,PI/2)}}
  for(const z of [-2,2])b.box(brass,0,2.4,z,2.6,.25,.2);b.box(0x3b2b30,0,.55,0,1.8,.2,3)
  for(let i=0;i<9;i++)b.mesh(ball,fill[i%fill.length],((i*37)%10/10-.5)*1.7,2.3+.35*(i%3),((i*53)%11/11-.5)*3,.62,.5,.62)
 },stage.matte)
 const sets=[[0xfff8ea,0xffe9cf],[yolk,0xffd24a]].map((f,k)=>{const m=new T.InstancedMesh(cart(f),stage.matte,5);m.name='Mine carts';stage.root.add(m);return [m,k?-1:1]}),o=new T.Object3D(),q={},K=new T.Matrix4(),L=new T.Vector3(),U=new T.Vector3(),F=new T.Vector3()
 const move=t=>{for(const [m,d] of sets){for(let i=0;i<5;i++){
  const u=((t*.075*(d>0?1:.8)+i/5+(d>0?0:.1))%1+1)%1,s=a+2+(z-a-4)*(d>0?u:1-u);frame(s,false,d*(widthAt(s)+2.3),-.7,q)
  L.set(q.lx,q.ly,q.lz).normalize();U.set(q.ux,q.uy,q.uz).normalize();F.set(q.fx,q.fy,q.fz).normalize();K.makeBasis(L,U,F).setPosition(q.x,q.y+.05*abs(sin(t*14+i)),q.z);const e=min(1,min(u,1-u)*25);K.scale(F.set(e,e,e));m.setMatrixAt(i,K)
 }m.instanceMatrix.needsUpdate=true}}
 move(0);stage.updates.push(move)
 // The bounding spheres must cover the whole line.
 for(const [m] of sets){near(stage,m,90);const f=frame((a+z)/2);m.boundingSphere.center.set(f.x,f.y,f.z);m.boundingSphere.radius=(z-a)/2+12}
}
// Seaweed vultures turn in slow circles. Their wings beat in the shader.
export function vultures(stage){
 const clock={value:0},m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8})
 m.customProgramCacheKey=()=>'vulture'
 m.onBeforeCompile=s=>{s.uniforms.flapTime=clock;s.vertexShader='uniform float flapTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float w=abs(position.x);float beat=sin(flapTime*3.+instanceMatrix[3].y)*smoothstep(-.3,.6,sin(flapTime*.7+instanceMatrix[3].y*2.));transformed.y+=max(0.,w-.6)*(.28+.5*beat);}')}
 const g=shape(b=>{
  for(const s of [-1,1]){b.quad(0x2b4d3a,[s*.4,0,1],[s*3.4,0,1.25],[s*3.4,0,-.9],[s*.4,0,-1]);b.quad(nori,[s*3.4,0,1.25],[s*6.6,0,.5],[s*6.2,0,-.8],[s*3.4,0,-.9]);for(let i=0;i<3;i++)b.quad(0x16291e,[s*(6.4-i*.9),0,.5-i*.1],[s*(6.1-i*.9),0,-.7],[s*(6.9-i*.9),0,-2.1],[s*(7.2-i*.9),0,-1.9])}
  b.mesh(orb,nori,0,0,0,.75,.6,1.9);b.quad(0x16291e,[-.5,0,-1.5],[.5,0,-1.5],[1,0,-3.2],[-1,0,-3.2]);b.rod(white,[0,.1,1.5],[0,.5,2.6],.28);b.mesh(orb,0xff9a86,0,.6,2.8,.42,.4,.5);b.rod(yolk,[0,.55,3.1],[0,.3,3.9],.2,true)
 },m),o=new T.Object3D(),n=9,mesh=new T.InstancedMesh(g,m,n);mesh.name='Nori vultures';mesh.frustumCulled=false;stage.root.add(mesh)
 const homes=[[-120,104,320,26],[30,100,-20,54],[190,76,-60,24],[-110,112,-90,40],[150,78,190,30]]
 const fly=t=>{clock.value=t;for(let i=0;i<n;i++){const [x,y,z,r]=homes[i%5],a=-t*(.34-.03*i%.1)-i*2.2,k=r*(1+.2*(i%2));o.position.set(x+cos(a)*k,y+(i%3)*5+2*sin(t*.4+i),z+sin(a)*k);o.rotation.set(0,-a+PI,.28,'YXZ');o.scale.setScalar(1.25);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)}mesh.instanceMatrix.needsUpdate=true}
 fly(0);stage.updates.push(fly)
}
// Tumbleweeds of dried instant noodles blow along beside the road.
export const weed=b=>{for(let i=0;i<9;i++){const q=new T.Matrix4().makeRotationFromEuler(new T.Euler(i*1.3,i*2.1,i*.7)),k=b.base.clone();b.base.multiply(q);pipe(b,i%2?noodle:noodle2,coil(1,0,.34,6,i,22),.1,4,true);b.base.copy(k)}b.mesh(ball,0xc9822e,0,0,0,.78,.78,.78)}
export function tumbleweeds(stage,land){
 const lanes=[[M.home+70,M.home+150,1,6],[M.home+112,M.home+200,-1,8],[M.home+214,M.home+300,-1,7],[M.rise+20,M.rise+120,-1,7],[M.out+30,M.out+150,1,7],[M.exit-60,M.fork-4,-1,7]].map(([a,b,d,e])=>Array.from({length:25},(_,i)=>{const q=beside(a+(b-a)*i/24,d,e+2.4*sin(i*.7));return [q.x,land.y(q.x,q.z),q.z]}))
 const m=new T.InstancedMesh(shape(weed,stage.matte),stage.matte,12),o=new T.Object3D(),axis=new T.Vector3(),spin=new T.Quaternion();m.name='Noodle tumbleweeds';m.frustumCulled=false;stage.root.add(m)
 const roll=t=>{for(let i=0;i<12;i++){const line=lanes[i%6],u=(t*.055*(1+.13*(i%4))+i*.37)%1,k=u*23.99,j=Math.floor(k),f=k-j,p=line[j],q=line[j+1],r=1.3+.3*(i%3),e=min(1,min(u,1-u)*12);o.position.set(mix2(p[0],q[0],f),mix2(p[1],q[1],f)+r*.9+abs(sin(t*3.4+i))*1.5,mix2(p[2],q[2],f));axis.set(q[2]-p[2],0,p[0]-q[0]).normalize();o.quaternion.setFromAxisAngle(axis,t*4.5+i);o.scale.setScalar(r*e+.001);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}
 roll(0);stage.updates.push(roll)
}
// Obstacles. Each rolls on its own round body, so it turns with its swing.
export function obstacle(stage,pivot,j,branch){
 const turning=(draw,r)=>{const g=new T.Group();g.position.y=r;pivot.add(g);const b=new Batch(g,stage.toy);draw(b);b.finish('Rolling obstacle');g.userData.r=r;return g}
 const b=new Batch(pivot,stage.toy);let body
 if(branch||j===2){
  // A thick slice of naruto rolling on its edge.
  body=turning(b=>{const keep=b.base.clone();swirl(b,0,0,0,2.35,2.6);b.base.copy(keep)},2.35)
 }else if(j===3||j===5)body=turning(b=>{b.base.scale(new T.Vector3(2.3,2.3,2.3));weed(b)},2.2)
 else{
  // A runaway noodle cart with a striped awning.
  b.box(0x9a5d34,0,1.55,0,4.6,1.5,2.5);b.box(0x149a94,0,1.5,1.3,4.7,.9,.16);b.box(0x149a94,0,1.5,-1.3,4.7,.9,.16);b.box(cream,0,2.4,0,5,.22,2.9)
  for(const x of [-2.1,2.1])for(const z of [-1.1,1.1])b.box(dark,x,3.4,z,.18,2.1,.18)
  for(let i=0;i<7;i++){const x=(i-3)*.76,c=i%2?cream:red;for(const s of [-1,1]){b.quad(c,[x-.38,4.95,0],[x+.38,4.95,0],[x+.38,4.3,s*1.8],[x-.38,4.3,s*1.8]);b.quad(c,[x-.38,4.3,s*1.8],[x+.38,4.3,s*1.8],[x+.38,3.9,s*1.84],[x-.38,3.9,s*1.84])}}
  b.mesh(wheel,0xc8321f,-1,2.85,0,.95,.7,.95);b.mesh(wheel,0xe58a26,-1,3.15,0,.85,.2,.85);b.mesh(orb,noodle,-1,3.2,0,.6,.3,.6);b.mesh(wheel,0xc8321f,1.15,2.75,.1,.75,.55,.75);b.mesh(orb,white,1.15,3,.1,.6,.35,.6)
  const wheels=[-1.6,1.6].flatMap(x=>[-1.45,1.45].map(z=>{const g=new T.Group();g.position.set(x,.95,z);pivot.add(g);const k=new Batch(g,stage.toy);k.mesh(ring,dark,0,0,0,.85,.85,2);for(let i=0;i<3;i++)k.box(brass,0,0,0,1.6,.16,.16,0,0,i*PI/3);k.finish('Cart wheel',false);g.userData.r=.95;return g}));body=wheels
  b.finish('Rolling obstacle')
 }
 return [body].flat()
}
