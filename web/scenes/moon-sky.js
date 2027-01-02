// Deep space: curtains of light, twinkling stars, Earth as a rice ball with its
// nori belt, and a far planet cut from a maki roll.
import * as T from '../vendor/three.module.js'
import {canvasTexture} from '../sky-paint.js'
import {random} from './kit.js'
const TAU=Math.PI*2,{sin,cos,PI}=Math
// Aurora curtains over soft clouds. Painted as light, without a horizon.
export function nebula(c,w,h,r){
 const blob=(x,y,q,z,col,a)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col+a);g.addColorStop(.45,col+Math.floor(parseInt(a,16)*.45).toString(16).padStart(2,'0'));g.addColorStop(1,col+'00');c.save();c.translate(x,y);c.scale(q,z);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 const river=x=>h*(.5+.2*sin(x/w*PI*2+.6)+.07*sin(x/w*PI*5+2))
 for(let i=0;i<64;i++){const x=r()*w;blob(x,river(x)+(r()-.5)*190,120+r()*210,36+r()*64,['#6a3fe0','#3a54e0','#8a4ae8','#2a7fd8'][i%4],'50')}
 for(let i=0;i<30;i++){const x=r()*w;blob(x,river(x)+(r()-.5)*80,60+r()*110,16+r()*28,['#56f0c8','#b58cff','#ffcf7a','#7fb8ff'][i%4],'46')}
 // Each curtain is a bright hem with rays which fade upwards.
 c.globalCompositeOperation='lighter'
 for(const [y0,amp,f,p,tall,col] of [[.62,.1,3.1,.4,150,'#4dffc0'],[.44,.09,2.3,2.2,120,'#a06bff'],[.74,.05,4.2,4,90,'#ffc46a']])for(let x=0;x<w;x+=3){
  const u=x/w*PI,y=h*(y0+amp*sin(u*f+p)+.02*sin(u*17+p)),a=(.5+.5*sin(u*5.3+p*2))*(.55+.45*sin(u*47+3*sin(u*13)))
  if(a<.03)continue
  const t=tall*(.6+.5*sin(u*31+p)**2),g=c.createLinearGradient(0,y-t,0,y+10)
  g.addColorStop(0,col+'00');g.addColorStop(.75,col+Math.floor(a*58).toString(16).padStart(2,'0'));g.addColorStop(.93,col+Math.floor(a*120).toString(16).padStart(2,'0'));g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(x,y-t,3.4,t+10)
 }
 c.globalCompositeOperation='source-over'
}
// Earth. A rounded triangle of ocean with rice clouds, tucked into a nori belt.
function earth(c,w){
 const r=random(12),k=w/1024;c.scale(k,k)
 const halo=c.createRadialGradient(512,540,300,512,540,510);halo.addColorStop(0,'#7fe6ffb0');halo.addColorStop(.45,'#58a8ff50');halo.addColorStop(1,'#5a7cff00');c.fillStyle=halo;c.fillRect(0,0,1024,1024)
 const shape=(q=1)=>{const p=[];for(let i=0;i<=120;i++){const a=i/120*TAU-PI/2,R=372*q*(1+.085*cos(3*(a+PI/2)))*(1-.012*cos(6*(a+PI/2)));p.push([512+R*cos(a),550+R*sin(a)*.98])}c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
 c.save();shape();c.clip()
 const sea=c.createRadialGradient(390,400,40,512,550,470);sea.addColorStop(0,'#62d4ff');sea.addColorStop(.45,'#2a86ea');sea.addColorStop(1,'#1c3fa8');c.fillStyle=sea;c.fillRect(0,0,1024,1024)
 const land=(x,y,s,seed,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,R=s*(1+.3*sin(a*2+seed)+.17*sin(a*5+seed*3)+.07*sin(a*11+seed));c.lineTo(x+R*1.2*cos(a),y+R*.8*sin(a))}c.fill()}
 for(const [x,y,s,q] of [[360,400,92,1],[470,505,52,4],[655,360,76,2.4],[735,545,110,5],[265,590,72,3.1],[560,300,26,.4],[600,585,24,2]]){land(x+5,y+7,s*1.05,q,'#8ee8d0');land(x,y,s,q,'#63c77a');land(x-8,y-8,s*.56,q+.5,'#a8dc78')}
 // The clouds are made of rice grains.
 for(const [y,x0,x1,n] of [[285,410,640,30],[355,250,480,44],[440,540,880,60],[500,170,430,46],[610,360,700,60],[655,620,880,40],[250,500,600,14]])for(let i=0;i<n;i++){
  const t=i/n,x=x0+(x1-x0)*t+(r()-.5)*30,yy=y+26*sin(t*7+y)+(r()-.5)*36*sin(t*PI)
  c.save();c.translate(x,yy);c.rotate((r()-.5)*1.1);c.fillStyle='#b8cdf0a0';c.beginPath();c.ellipse(2,5,19,9,0,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.ellipse(0,0,19,9,0,0,TAU);c.fill();c.restore()
 }
 // Nori belt with a soft sheen and woven flecks.
 const nori=c.createLinearGradient(330,0,700,0);nori.addColorStop(0,'#1f4a48');nori.addColorStop(.4,'#173638');nori.addColorStop(1,'#0c1c2c')
 c.fillStyle='#0b1a3060';c.fillRect(318,672,392,400);c.fillStyle=nori;c.beginPath();c.roundRect(326,664,376,400,16);c.fill()
 for(let i=0;i<420;i++){c.fillStyle=i%3?'#4f8f7a30':'#06121c50';c.fillRect(330+r()*366,668+r()*300,3+r()*16,2)}
 // A sleepy, happy face above the belt.
 c.strokeStyle='#12225c';c.lineWidth=15;c.lineCap='round';for(const s of [-1,1]){c.beginPath();c.arc(512+s*92,560,32,PI*1.12,PI*1.88);c.stroke()}
 c.beginPath();c.arc(512,574,26,.25,PI-.25);c.stroke();c.fillStyle='#ff9d8ac0';for(const s of [-1,1]){c.beginPath();c.ellipse(512+s*156,598,36,20,0,0,TAU);c.fill()}
 // Night side on the lower right, sunlight on the upper left.
 const night=c.createRadialGradient(330,330,240,420,430,640);night.addColorStop(0,'#0a105000');night.addColorStop(.52,'#0a105018');night.addColorStop(1,'#070a38e8');c.fillStyle=night;c.fillRect(0,0,1024,1024)
 for(let i=0;i<36;i++){const a=.1+r()*1.2,R=250+r()*90;c.fillStyle='#ffd98ad0';c.fillRect(512+R*cos(a),550+R*sin(a),4,4)}
 c.restore()
 c.lineWidth=13;c.strokeStyle='#b8f6ff90';c.beginPath();for(let i=0;i<=70;i++){const a=PI*.78+i/70*PI*.95,R=372*(1+.085*cos(3*(a+PI/2)))*(1-.012*cos(6*(a+PI/2)));c.lineTo(512+R*cos(a),550+R*sin(a)*.98)}c.stroke()
}
// A maki slice with a ring of sesame, seen a little from above.
function maki(c,w){
 const r=random(6),k=w/1024;c.scale(k,k);c.translate(512,512);c.rotate(-.3)
 const halo=c.createRadialGradient(0,0,150,0,0,420);halo.addColorStop(0,'#ffcf9060');halo.addColorStop(1,'#c080ff00');c.fillStyle=halo;c.fillRect(-512,-512,1024,1024)
 const ring=front=>{
  c.save();c.beginPath();c.rect(-600,front?0:-600,1200,600);c.clip()
  for(const [a,b,l,col] of [[470,112,34,'#ffd88ae0'],[424,98,26,'#f7a86cd0'],[388,88,16,'#fff0c8c0'],[500,121,8,'#b48cffc0']]){c.strokeStyle=col;c.lineWidth=l*.62;c.beginPath();c.ellipse(0,0,a,b,0,0,TAU);c.stroke()}
  for(let i=0;i<220;i++){const a=r()*TAU,q=385+r()*100;c.fillStyle=i%2?'#fff8e0':'#8a5a48';c.save();c.translate(q*cos(a),q*.238*sin(a));c.rotate(a);c.beginPath();c.ellipse(0,0,6,2.6,0,0,TAU);c.fill();c.restore()}
  c.restore()
 }
 ring(false)
 const disc=(x,y,q,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,q,q*.97,0,0,TAU);c.fill()}
 disc(0,0,262,'#12263a');c.lineWidth=8;c.strokeStyle='#3f7f78';c.beginPath();c.arc(0,0,256,PI*.8,PI*1.75);c.stroke()
 disc(0,0,236,'#fff6ea')
 for(let i=0;i<330;i++){const a=r()*TAU,q=100+130*Math.sqrt(r());c.save();c.translate(q*cos(a),q*sin(a));c.rotate(r()*PI);c.fillStyle=i%3?'#ffffff':'#e5d8ee';c.beginPath();c.ellipse(0,0,15,7,0,0,TAU);c.fill();c.restore()}
 disc(-42,-26,72,'#ff8258');disc(48,-34,62,'#ffd65a');disc(4,56,70,'#7fd069')
 c.strokeStyle='#ffc4a0';c.lineWidth=8;for(const o of [-26,0,26]){c.beginPath();c.moveTo(-96,-26+o);c.quadraticCurveTo(-42,-44+o,6,-26+o);c.stroke()}
 c.strokeStyle='#c8f09a';for(const q of [26,46]){c.beginPath();c.arc(4,56,q,0,TAU);c.stroke()}
 const dark=c.createRadialGradient(-110,-120,80,-40,-40,330);dark.addColorStop(0,'#1a0a5000');dark.addColorStop(.55,'#1a0a5028');dark.addColorStop(1,'#100640e0');c.fillStyle=dark;c.beginPath();c.arc(0,0,263,0,TAU);c.fill()
 ring(true)
}
// Painted bodies far behind everything else. The ground still hides them.
function body(stage,name,paint,[x,y,z],size,tilt=0){
 const o=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:canvasTexture(1024,1024,paint),transparent:true,depthWrite:false,fog:false}))
 o.name=name;o.position.set(x,y,z);o.lookAt(0,y*.4,-110);o.rotateZ(tilt);o.renderOrder=-17;o.userData.effects=true;stage.root.add(o);return o
}
function stars(stage){
 const r=random(77),map=canvasTexture(64,64,(c,w)=>{
  c.translate(32,32);const g=c.createRadialGradient(0,0,0,0,0,15);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#ffffffa0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-32,-32,64,64)
  c.fillStyle='#ffffff';for(const a of [0,PI/2]){c.save();c.rotate(a);c.beginPath();c.moveTo(-30,0);c.quadraticCurveTo(0,-2.5,0,-4);c.quadraticCurveTo(0,-2.5,30,0);c.quadraticCurveTo(0,2.5,0,4);c.quadraticCurveTo(0,2.5,-30,0);c.fill();c.restore()}
 }),time={value:0},m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending})
 m.onBeforeCompile=s=>{
  s.uniforms.starTime=time
  s.vertexShader='uniform float starTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float id=float(gl_InstanceID),beat=.72+.28*sin(starTime*(1.1+fract(id*.37)*2.)+id);
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   mvPosition.xy+=transformed.xy*length(instanceMatrix[0].xyz)*beat;
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const n=620,o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,n),k=new T.Matrix4(),c=new T.Color(),tint=[0xffffff,0xcfe0ff,0xfff0c8,0xb8ffe8,0xdcc8ff]
 for(let i=0;i<n;i++){
  const a=r()*TAU,e=-.16+1.45*r()**1.25,s=i<46?13+r()*13:2.6+r()*r()*7
  k.makeScale(s,s,s);k.setPosition(840*cos(a)*cos(e),840*sin(e),-120+840*sin(a)*cos(e));o.setMatrixAt(i,k);o.setColorAt(i,c.set(tint[i%5]))
 }
 o.name='Stars';o.frustumCulled=false;o.renderOrder=-18;o.userData.effects=true;stage.root.add(o)
 stage.updates.push(t=>{time.value=t})
}
// Streaks cross the sky now and then, one after another.
function shooting(stage){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,0,1,0,-64,0,0],3));g.setAttribute('color',new T.Float32BufferAttribute([1,1,1,1,1,1,1,1,1,.3,.6,0],4))
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending}),list=[]
 for(let i=0;i<4;i++){const o=new T.Mesh(g,m);o.name='Shooting star';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=-16;stage.root.add(o);list.push(o)}
 const d=new T.Vector3()
 stage.updates.push(t=>list.forEach((o,i)=>{
  const q=(t+i*1.9)/7.3,n=Math.floor(q),k=(q-n)*6,a=n*2.4+i*1.7
  o.visible=k<1;if(k>=1)return
  const u=(k-.5)*300,e=230+((n*67+i*41)%170)
  o.position.set(690*cos(a)-u*sin(a),e-u*.42,-120+690*sin(a)+u*cos(a))
  d.set(-sin(a),-.42,cos(a)).normalize()
  o.rotation.set(0,Math.atan2(-d.z,d.x),Math.asin(d.y),'YXZ');const s=sin(k*PI);o.scale.set(s*1.3,1.7*s,1)
 }))
}
export function space(stage){
 body(stage,'Earth',earth,[-96,150,840],640,.1)
 body(stage,'Maki planet',maki,[-300,300,-900],430)
 stars(stage);shooting(stage)
}
