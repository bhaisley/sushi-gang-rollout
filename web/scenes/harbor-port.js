// The working port: quays, road piers, market halls, crane, ship and cargo.
import {sin,cos,PI,TAU,hypot,SEA,QUAY,timber,oak,tar,white,steel,iron,rust,coral,jade,navy,rope,stone,ball,drum,beam,turn,shift,loft,turned,plate,curve,plank,free,stem,
 board,fish,iceCrate,lantern,hull,boat,rock,Batch,canvasTexture,ink,red,brass,lemon,cream,mix,smooth,T} from './harbor-parts.js'
import {near,scatter,frame,widthAt,clearance,random,LENGTH} from './kit.js'
import {markers as M} from '../sky-track.js'

// Solid ground: [x0,x1,z0,z1]. Everything else is open water.
export const land=[[-400,64,128,345],[-400,-304,-70,128]]
export const ground=(x,z)=>land.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)?QUAY:-3
const wood=[timber,0xa86a3e,0xc08a52]

export function crab(b,s=1,c=0xe83a2c){
 const q=b.base.clone();turn(b,0,0,0,s)
 loft(b,9,16,(u,v)=>{const a=v*TAU,k=sin(u*PI)**.7;return [2.1*k*cos(a),1.15+.95*-cos(u*PI)*.8,-1.5*k*sin(a)]},(u)=>u<.42?0xffc9a0:c)
 for(const d of [-1,1]){
  for(let i=0;i<4;i++){const z=-1+i*.62;b.rod(c,[d*1.6,1,z],[d*2.75,1.75-.1*i,z*1.5],.2);b.rod(0xff6a45,[d*2.75,1.75-.1*i,z*1.5],[d*3.2,0,z*1.8],.17,true)}
  b.rod(c,[d*1.5,1.2,1.1],[d*2.7,1.9,2.1],.26);ball(b,c,d*2.8,2.25,2.6,.72,.95,.8)
  b.rod(0xff7a50,[d*2.55,2.7,2.7],[d*2.1,3.9,3],.42,true);b.rod(0xff7a50,[d*3.1,2.7,2.7],[d*3.25,3.9,3],.36,true)
  b.rod(c,[d*.6,1.7,1.1],[d*.7,2.35,1.4],.12);ball(b,0xffffff,d*.7,2.5,1.45,.34);ball(b,ink,d*.7,2.5,1.74,.17)
  for(let i=0;i<2;i++)ball(b,0xffb08a,d*(.5+i*.7),1.83-.2*i,-.3,.2,.1,.2)
 }
 b.rod(ink,[-.35,1,1.56],[0,.88,1.62],.06);b.rod(ink,[.35,1,1.56],[0,.88,1.62],.06)
 b.base.copy(q)
}
export function octopus(b,s=1,c=0xe8503f){
 const q=b.base.clone();turn(b,0,0,0,s)
 loft(b,12,18,(u,v)=>{const a=v*TAU,k=curve([[0,.9],[.16,.82],[.3,1.02],[.6,1.25],[.85,.8],[1,0]])(u);return [1.5*k*cos(a),.5+4.2*u,-1.5*k*sin(a)-.5*u]},()=>c)
 for(let i=0;i<8;i++){
  const a=(i+.5)/8*TAU,f=t=>[cos(a+t*.5)*(1+t*2.6),.75*(1-t)**2+.28+.75*Math.max(0,t-.65)**2*9,sin(a+t*.5)*(1+t*2.6)]
  for(let k=0;k<6;k++){b.rod(k%2?c:0xf0654f,f(k/6),f((k+1)/6),.48-.06*k);if(k>1)ball(b,0xffd2bd,...f((k+.5)/6).map((v,n)=>n===1?v+.27:v),.18,.12,.18)}
 }
 for(const d of [-1,1]){ball(b,0xffffff,d*.72,2.1,1.25,.52,.62,.4);ball(b,ink,d*.72,2.05,1.6,.26,.34,.16);ball(b,0xff9a88,d*1.15,1.45,1.16,.3,.18,.2)}
 b.cyl(0xf0654f,0,1.35,1.5,.42,.7,PI/2);b.cyl(ink,0,1.35,1.87,.25,.06,PI/2)
 // A twisted headband, as worn at the market.
 for(let i=0;i<12;i++){const a=i/12*TAU;ball(b,i%2?0x2b62b5:0xffffff,1.72*cos(a),3.15,-.35+1.72*sin(a),.5,.3,.42,0,-a)}
 b.base.copy(q)
}
function kit(stage){
 const r=stage.root
 return {b:new Batch(r,stage.toy),w:new Batch(r,stage.planks),g:new Batch(r,stage.glow),s:new Batch(r,stage.boards),
  origin(...a){for(const k of ['b','w','g','s'])this[k].origin(...a);return this},
  finish(name,range=0,cast=true){const made=[this.b.finish(name,cast),this.w.finish(name+' timber'),this.g.finish(name+' lights',false),this.s.finish(name+' boards',false)];if(range)for(const o of made)near(stage,o,range);return made}}
}

// An open market hall. It faces local -z, toward the road.
export function hall(k,x,y,z,yaw,W,{D=25,H=17,roof=0x1f86a8,word='market',topper='',awning=red}={}){
 k.origin(x,y,z,yaw);const {b,w,g,s}=k
 plank(w,0x9b6a48,0,H/2,D/2,W,H,1,0);for(const d of [-1,1])plank(w,0x8a5a3e,d*(W/2-.4),H/2,D*.16,.8,H,D*.68)
 b.box(0x3b3550,0,H*.52,D/2-.8,W-2,H*.9,.4)
 // A painted crest and a big wooden fish on each gable wall.
 for(const d of [-1,1]){const r0=Math.min(D*.27,H*.42);drum(b,red,d*(W/2+.15),H*.55,D*.16,r0,.5,0,0,PI/2);drum(b,white,d*(W/2+.3),H*.55,D*.16,r0*.86,.5,0,0,PI/2);const q=b.base.clone();shift(b,d*(W/2+1),H*.55,D*.16);turn(b,.16,0,0);fish(b,D*.62,{kind:{tuna:'tuna',morning:'salmon',market:'tuna',fresh:'bream'}[word],lod:1,fat:1.35});b.base.copy(q)}
 const n=Math.round(W/12)
 for(let i=0;i<=n;i++){const px=-W/2+i*W/n;w.box(oak,px,H/2,-D/2+.8,1.3,H,1.3);b.box(stone,px,.8,-D/2+.8,2,1.6,2);beam(b,oak,[px,H-4,-D/2+1],[px,H-.4,-D/2+5],.7)}
 plank(w,timber,0,H-.3,-D/2+.8,W+2,1.6,1.6)
 // A gable with ribs of roof tile.
 const top=H+8.6,e=D/2+3.4,ridge=1
 for(const d of [-1,1]){
  b.quad(roof,[-W/2-2.5,H-.4,ridge+d*e],[W/2+2.5,H-.4,ridge+d*e],[W/2+2.5,top,ridge],[-W/2-2.5,top,ridge])
  b.quad(0x6a4434,[-W/2-2.2,H-1.1,ridge+d*e],[W/2+2.2,H-1.1,ridge+d*e],[W/2+2.2,top-.8,ridge],[-W/2-2.2,top-.8,ridge])
  b.box(white,0,H-.6,ridge+d*e,W+5.4,.9,.6)
  b.quad(0xffe2b0,[d*(W/2-.2),H,ridge-D/2],[d*(W/2-.2),H,ridge+D/2],[d*(W/2-.2),top-1.6,ridge],[d*(W/2-.2),top-1.6,ridge])
  for(let px=-W/2-1.5;px<W/2+2;px+=3.1)b.rod(new T.Color(roof).multiplyScalar(.72),[px,H-.2,ridge+d*e],[px,top+.2,ridge],.34)
 }
 b.box(white,0,top+.3,ridge,W+6,1.1,2);for(const d of [-1,1])ball(b,brass,d*(W/2+2.8),top+1.4,ridge,1.2)
 // Striped awning, lamps and the name over the front.
 const m=Math.round(W/3.4)
 for(let i=0;i<m;i++){const a=-W/2+i*W/m,z0=a+W/m,c=i%2?awning:white;b.quad(c,[a,H-3.2,-D/2],[z0,H-3.2,-D/2],[z0,H-6,-D/2-4.6],[a,H-6,-D/2-4.6]);b.quad(c,[a,H-6,-D/2-4.6],[z0,H-6,-D/2-4.6],[z0,H-7.3,-D/2-4.6],[(a+z0)/2,H-7.9,-D/2-4.6])}
 g.box(0xffdf9a,0,H-2.6,0,W-5,.5,1.4);g.box(0xffdf9a,0,H-2.6,D*.28,W-5,.5,1.4)
 const sw=Math.min(W*.5,20);b.box(ink,0,H+1.9,-D/2-2.9,sw+1,sw*.5+.8,.7);board(s,word,0,H+1.9,-D/2-3.35,sw,sw*.47)
 // Counters full of ice and today's fish.
 for(let i=0;i<n;i++){
  const px=-W/2+(i+.5)*W/n
  plank(w,0xd9a566,px,1.5,-D/2+4.5,W/n-2.4,3,5)
  const q=b.base.clone();shift(b,px,3,-D/2+4.5);iceCrate(b,W/n-3.4,4.6,1.5,i%3===1?['bream','salmon']:i%3?['tuna']:['mackerel','mackerel','salmon'],i+Math.round(x),[0x2b86c5,0xffa52e,0x2fa58c][i%3]);b.base.copy(q)
  board(s,['tuna','fresh','salmon','squid','shrimp','shell','crab'][(i*2+Math.round(Math.abs(x)))%7],px,H*.58,D/2-1.1,W/n-3,(W/n-3)*.5)
 }
 if(topper){const q=b.base.clone();shift(b,0,top+.6,ridge);turn(b,0,PI,0);topper(b);b.base.copy(q)}
}

// Two legs under the road every few metres, braced like a wooden coaster.
function piers(stage,from,to,step,branch,style){
 const reach=130
 for(let s=from;s<to-1;s+=reach){
  const k=kit(stage),end=Math.min(to,s+reach),{b,w}=k
  let old=null
  for(let m=s;m<=end+step*.6&&m<=to;m+=step){
   const f=frame(m,branch),half=widthAt(m,branch),row=[]
   for(const d of [-1,1]){
    const t=frame(m,branch,d*(half-1.9),-2),o=(t.y-SEA)*.07+1,x=t.x+f.lx*d*o,z=t.z+f.lz*d*o,y=ground(x,z)
    if(Math.abs(x)>395||!free([x,y,z],[t.x,t.y,t.z],1.4))continue
    row.push({d,top:[t.x,t.y,t.z],foot:[x,y,z],wet:y<SEA})
   }
   if(row.length){
    const a=frame(m,branch,-half+.6,-2.15),z=frame(m,branch,half-.6,-2.15)
    if(free([a.x,a.y,a.z],[z.x,z.y,z.z],.3))beam(style==='stone'?b:w,style==='stone'?0xd9cfc4:oak,[a.x,a.y,a.z],[z.x,z.y,z.z],1.5,1.3)
   }
   for(const p of row){
    if(style==='stone'){
     b.rod(0xe4dacd,p.foot,p.top,1.5);const g=mix(p.foot[1],p.top[1],.55)
     if(p.wet){b.cyl(0x4b4a58,p.foot[0],SEA+.3,p.foot[2],1.9,2.6);b.cyl(0xff7a3a,p.foot[0],SEA+2.2,p.foot[2],1.74,1.3)}
    }else{
     w.rod(wood[(m|0)%3],p.foot,p.top,.95)
     if(p.wet&&p.top[1]>SEA+4.5){b.cyl(tar,p.foot[0],SEA+.4,p.foot[2],1.16,3);b.cyl(0xb9c9a0,p.foot[0],SEA+2.1,p.foot[2],1.2,.5)}
    }
    if(p.wet)stage.foam.push([p.foot[0],p.foot[2],style==='stone'?4:2.9])
   }
   const brace=(b,c,a,z,w,h)=>{if(free(a,z,.6))beam(b,c,a,z,w,h)}
   if(row.length===2){
    const [l,r]=row,at=(p,t)=>p.foot.map((v,i)=>mix(v,p.top[i],t)),high=l.top[1]-l.foot[1],n=Math.max(1,Math.round(high/11)),c=style==='teal'?0x35a79c:style==='stone'?0xd9cfc4:0x9f6238
    if(high>6)for(let i=0;i<n;i++){
     const lo=i?i/n:Math.max(.0,(SEA+1.5-l.foot[1])/high),hi=(i+1)/n-.03
     if(i)brace(style==='stone'?b:w,c,at(l,lo),at(r,lo),.75,.85)
     if(style!=='stone'){brace(b,c,at(l,lo),at(r,hi),.55,.55);brace(b,c,at(r,lo),at(l,hi),.55,.55)}
    }
    if(old&&high>8&&style!=='stone')for(const j of [0,1]){
     const A=old[j],B=row[j]
     for(let i=1;i<n;i++)brace(b,c,at(A,i/n),at(B,i/n),.5,.6)
     brace(b,c,at(A,n>1?(n-1)/n:.3),at(B,.97),.5,.5)
    }
    old=row
   }else old=null
  }
  k.finish('Road piers',380)
 }
}
// Boards beside the kerb with bollards, ropes, coils and lamps.
function boardwalk(stage,from,to,sides,branch=false){
 for(let s=from;s<to-1;s+=72){
  const k=kit(stage),{b,w,g}=k
  for(let m=s;m<Math.min(to,s+72)-.5;m+=6)for(const d of sides){
   const half=widthAt(m,branch),f=frame(m+3,branch,d*(half+2.5),-.95)
   w.at(f);plank(w,[0xd2a06a,0xc08f5c,0xddb07a][Math.round(m/6)%3],0,-.2,0,3.4,.5,5.85,0,'x')
   b.at(f);const i=Math.round(m/6)
   b.cyl(i%2?0x31405a:red,d*1,.95,0,.42,2);b.cyl(i%2?0xffc63d:white,d*1,1.7,0,.47,.42)
   const n=frame(m+9,branch,d*(half+2.5),-.95),t=[n.x-f.x,n.y-f.y,n.z-f.z]
   b.origin();const a=frame(m+3,branch,d*(half+3.5),.65),z=frame(m+9,branch,d*(half+3.5),.65),c=[(a.x+z.x)/2,(a.y+z.y)/2-.55,(a.z+z.z)/2]
   if(m+9<to){b.rod(rope,[a.x,a.y,a.z],c,.13);b.rod(rope,c,[z.x,z.y,z.z],.13)}
   b.at(f)
   if(i%7===2){b.cyl(rope,d*.1,.35,1.8,.9,.7);b.cyl(oak,d*.1,.5,1.8,.5,.5)}
   if(i%7===4){b.box([0x2b86c5,0xffa52e,0x2fa58c][i%3],0,.7,1.4,2,1.3,3);b.box(0xe6faff,0,1.35,1.4,1.7,.4,2.7);shift(b,0,1.85,1.4);turn(b,0,d*.2,.3);fish(b,3,{kind:['bream','salmon','tuna'][i%3],lod:1,fat:1.35});b.at(f)}
   if(i%7===6){ball(b,coral,0,.7,1.5,.7);ball(b,0xffb02e,0,.55,.2,.55)}
   if(i%5===0){b.rod(ink,[d*1,0,1.2],[d*1,7.4,1.2],.2);b.rod(ink,[d*1,7.2,1.2],[-d*.2,7.2,1.2],.16);b.cyl(0x1f6f9a,-d*.2,6.9,1.2,.85,.3);g.at(f);g.dot(0xffe39a,-d*.2,6.5,1.2,.55,.6,.55)}
  }
  k.finish('Boardwalk',130)
 }
}
// Poles with strings of bright flags along the high pier.
function bunting(stage,from,to,step=17){
 const tones=[0xff5a43,0xffffff,0x23b5c4,0xffc93d,0xff8fb0]
 for(let s=from;s<to-1;s+=102){
  const b=new Batch(stage.root,stage.toy)
  for(let m=s;m<Math.min(to,s+102)-.5;m+=step)for(const d of [-1,1]){
   const p=u=>frame(u,false,d*(widthAt(u)+1.7),-.9),f=p(m),n=p(m+step)
   b.at(f);b.cyl(white,0,3.6,0,.24,8.4);for(const h of [1.2,3.6,6])b.cyl(red,0,h,0,.27,1);ball(b,brass,0,8,0,.48)
   b.box(ink,0,-.3,0,1.3,.9,1.3)
   if(m+step>to)continue
   b.origin();const at=t=>{const q=p(m+step*t),h=7.6-1.9*4*t*(1-t);return [q.x+q.ux*h,q.y+q.uy*h,q.z+q.uz*h]}
   for(let i=0;i<9;i++){const a=at(i/9+.01),z=at((i+1)/9-.015),c=[(a[0]+z[0])/2,(a[1]+z[1])/2-1.35,(a[2]+z[2])/2];b.quad(tones[(i+Math.round(m/step))%5],a,z,c,c)}
   for(let i=0;i<5;i++)b.rod(0x6a5a5a,at(i/5),at((i+1)/5),.06)
  }
  near(stage,b.finish('Bunting',false),260)
 }
}

function quays(stage){
 const k=kit(stage),{b,w}=k
 const edge=(x,z,ex,ez)=>{
  // Timber fenders, a stone lip and mooring bollards.
  const L=hypot(ex-x,ez-z),n=Math.round(L/7),yaw=Math.atan2(-(ez-z),ex-x)
  b.origin((x+ex)/2,0,(z+ez)/2,yaw);b.box(0xc9b9ab,0,QUAY-.2,0,L+1.6,1.2,2.4);b.box(0x9b8a8c,0,.8,0,L,8,1.2);b.box(0x4a5a58,0,SEA-.2,0,L,1.8,1.5)
  b.origin()
  for(let i=0;i<=n;i++){const px=mix(x,ex,i/n),pz=mix(z,ez,i/n);w.cyl(oak,px,2.2,pz,.75,8);if(i%4===1&&clearance(px,QUAY,pz,QUAY+3)>1){b.cyl(0x2c3a52,px,QUAY+.9,pz,.8,1.5);b.cyl(lemon,px,QUAY+1.7,pz,1.15,.5)}
   if(i%4===3){b.mesh(tyre,0x23242e,px,3.6,pz,1.7,1.7,1.7,0,yaw)}}
 }
 for(const [x0,x1,z0,z1] of land){
  const nx=Math.ceil((x1-x0)/58),nz=Math.ceil((z1-z0)/58)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const c=(i+j)%2?0xd8b48a:0xcfa67c,w0=(x1-x0)/nx,d0=(z1-z0)/nz
   plank(w,z0<100?0xb9aca6:c,x0+w0*(i+.5),QUAY-.6,z0+d0*(j+.5),w0,1.2,d0,0,(i+j)%2?'x':'z',26)
  }
 }
 edge(64,128,-304,128);edge(64,128,64,345);edge(-304,128,-304,-70);edge(-304,-70,-400,-70)
 k.finish('Quay')
}
const tyre=new T.TorusGeometry(1,.36,7,14)

// The dockside crane. Its gantry carries the loop on eight arms.
function crane(stage){
 const k=kit(stage),{b,g,s}=k,c=rust,hi=84
 const legs=[[-98,207],[4,207],[-98,121],[4,121]]
 for(const [x,z] of legs){
  const y=z<128?-3:QUAY
  beam(b,c,[x,y,z],[x,hi,mix(z,164,.14)],4,4);b.box(ink,x,Math.max(y,SEA)+2,z,8,3.6,8);b.box(lemon,x,Math.max(y,SEA)+4.3,z,6.6,1.2,6.6)
  if(z<128){b.cyl(0xb7a9a5,x,1,z,6.5,8);stage.foam.push([x,z,13])}
  for(let i=0;i<5;i++)b.box(i%2?ink:lemon,x,y+10+i*2,mix(z,164,(8+i*2)/hi*.14),4.25,2,4.25)
 }
 for(const x of [-98,4]){
  for(const y of [37,62,hi]){const t=y/hi*.14;beam(b,c,[x,y,mix(207,164,t)],[x,y,mix(121,164,t)],3.2,3.6)}
  beam(b,c,[x,37,mix(207,164,.06)],[x,62,mix(121,164,.1)],1.8);beam(b,c,[x,62,mix(207,164,.1)],[x,hi,mix(121,164,.14)],1.8)
  b.box(white,x,37,mix(190,164,.06),3.5,1.4,24);
 }
 for(const z of [201,127])beam(b,c,[-98,hi,z],[4,hi,z],3.4,4)
 // Arms from the gantry grip the outside of the ring.
 for(let i=0;i<9;i++){
  const t=.14+.72*i/8,f=frame(mix(M.loop,M.exit,t),false,0,-1.5)
  const a=frame(mix(M.loop,M.exit,t),false,-8.6,-2.5),z=frame(mix(M.loop,M.exit,t),false,8.6,-2.5)
  beam(b,0x2f4468,[a.x,a.y,a.z],[z.x,z.y,z.z],1.8,1.4)
  const out=f.x>-48?4:f.x<-52?-98:0
  for(const p of [a,z]){
   const from=[p.x-f.ux*1.3,p.y-f.uy*1.3,p.z-f.uz*1.3],pz=Math.max(128,Math.min(198,p.z))
   const to=out&&f.y<56&&f.y>20?[out,f.y>46?62:37,pz]:f.y>=56?[p.x,hi,p.z]:null
   if(to&&free(from,to,.7))beam(b,c,from,to,1.5,1.5)
  }
 }
 beam(b,c,[-98,hi,171.5],[4,hi,171.5],2,3);beam(b,c,[-98,hi,154.5],[4,hi,154.5],2,3)
 // The long boom reaches out over the basin.
 const x=-62,y=hi+4,a=222,z=-2
 for(const d of [-1,1]){
  beam(b,c,[x+d*4.5,y,a],[x+d*4.5,y,z],1.5,2);beam(b,white,[x+d*4.5,y+7,a],[x+d*2.5,y+5,z+6],1,1.2)
  for(let i=0;i<20;i++){const u=mix(a,z+6,i/20),v=mix(a,z+6,(i+1)/20),m=(u+v)/2;b.rod(c,[x+d*4.5,y+.6,u],[x+d*4.5,y+6.5-.1*i,m],.42);b.rod(c,[x+d*4.5,y+6.5-.1*i,m],[x+d*4.5,y+.6,v],.42)}
 }
 for(let i=0;i<=14;i++)b.box(c,x,y,mix(a,z,i/14),9.4,.8,.8)
 const peak=[x,y+34,150]
 for(const d of [-1,1]){for(const pz of [170,127])beam(b,c,[x+d*7,hi,pz],[x+d*1.5,peak[1],150],2.2,2.2);for(const pz of [a-3,66,12])b.rod(steel,[x+d*1.5,peak[1],150],[x+d*4,y+5,pz],.4)}
 b.box(red,x,peak[1]+1,150,6,3,5);ball(g,0xff5040,x,peak[1]+3.8,150,1.2);b.box(iron,x,y+6.4,207,14,11,20);b.box(white,x,y+12.3,207,15,1,21);b.box(0x243b5e,x,y+7.5,196.8,10,5,.4)
 for(let i=0;i<4;i++)b.box(0xffd98a,x-7.1,y+7,200+i*4.6,.4,3.4,2.8)
 b.box(ink,x-7.4,y+1,120,.6,9,42);board(s,'gang',x-7.9,y+1,120,40,8.4,PI/2);b.box(ink,x+7.4,y+1,120,.6,9,42);board(s,'gang',x+7.9,y+1,120,40,8.4,-PI/2)
 // Driver's cab.
 b.box(white,x+8,y-5,70,6,6,7);b.box(0x1c3a55,x+8,y-5,66.3,5,3.6,.4);b.box(0x1c3a55,x+11.1,y-5,70,.4,3.6,5.6);b.box(red,x+8,y-1.6,70,6.8,1,7.8)
 const made=k.finish('Gantry crane')
 // A giant shrimp nigiri... in a cargo net: the trolley runs on the boom.
 const load=new T.Group(),l=new Batch(load,stage.toy);stage.root.add(load)
 l.box(ink,0,y-1.6,0,10.5,1.6,9);l.box(lemon,0,y-2.8,0,8,1.2,7)
 for(const dx of [-3.4,3.4])for(const dz of [-3.4,3.4])l.rod(ink,[dx,y-3,dz],[dx*1.5,y-29,dz*1.5],.17)
 l.box(rust,0,y-29.6,0,13,1.2,13);l.origin(0,y-44,0);for(const dx of [-1,1])for(const dz of [-1,1])l.rod(ink,[dx*6,14,dz*6],[dx*6.6,1,dz*6.6],.17)
 l.origin(0,y-46.5,0);iceCrate(l,15,15,5,['tuna','bream'],9,0xffa52e)
 l.finish('Crane load');load.position.set(x,0,60)
 stage.updates.push(t=>{load.position.z=58+30*sin(t*.16);load.rotation.y=.05*sin(t*.7)})
}

const boxShades=[0xf0563a,0xffb52e,0x2492c9,0x2fa887,0xf7efe0,0xff8d6d,0x6a66c9]
function containers(stage){
 const map=canvasTexture(512,256,(c,w,h)=>{
  c.fillStyle='#f4f4f4';c.fillRect(0,0,w,h)
  for(let x=14;x<w-14;x+=22){c.fillStyle='#9c9fb0';c.fillRect(x,16,9,h-32);c.fillStyle='#ffffff';c.fillRect(x+9,16,4,h-32)}
  c.fillStyle='#c5c7d2';c.fillRect(0,0,w,15);c.fillRect(0,h-15,w,15);c.fillRect(0,0,13,h);c.fillRect(w-13,0,13,h)
  c.fillStyle='#6d7088';c.fillRect(0,14,w,3);c.fillRect(0,h-18,w,3)
  // A little fish mark.
  c.fillStyle='#ffffff';c.beginPath();c.ellipse(236,128,86,44,0,0,TAU);c.moveTo(306,128);c.lineTo(378,82);c.lineTo(362,128);c.lineTo(378,174);c.fill()
  c.fillStyle='#4a4f6a';c.beginPath();c.arc(186,116,9,0,TAU);c.fill()
 })
 const m=new T.MeshStandardMaterial({map,roughness:.5,metalness:.1});m.name='Container'
 const list=[],r=random(53),put=(x,y,z,yaw,n,i)=>{for(let k=0;k<n;k++)list.push([x+(r()-.5)*.5,y+3.2+k*6.45,z+(r()-.5)*.4,1,yaw+(r()-.5)*.03,boxShades[Math.floor(r()*7)]])}
 // West yard: rows with wide aisles, low next to the road.
 for(let z=-58;z<118;z+=8.2)for(let j=0;j<4;j++){if(Math.round(z/8.2)%5===0)continue;const x=-319-j*19;if(r()<.13)continue;put(x,QUAY,z,0,1+Math.floor(r()*2+j*.75),0)}
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)put(-388+i*19,QUAY,206+j*8.4+i%2*.8,0,1+Math.floor(r()*3),0)
 for(const [x,z,yaw,n] of [[22,222,.1,2],[41,224,-.06,3],[30,231,.02,3],[50,214,1.5,1]])put(x,QUAY,z,yaw,n)
 // Deck cargo of the big freighter.
 for(let i=0;i<5;i++)for(let j=-1;j<=1;j++)put(-149+i*17.4,11.6,-277+j*7.6,0,2+Math.floor(r()*2.4))
 scatter(stage,'Containers',new T.BoxGeometry(15.5,6.4,7.2),m,list.filter(p=>clearance(p[0],p[1]-3,p[2],p[1]+3)>9),{tile:150})
}
function freighter(stage,x,z){
 const g=new T.Group(),b=new Batch(g,stage.toy).origin(x,SEA,z,PI/2),s=new Batch(g,stage.boards).origin(x,SEA,z,PI/2),l=new Batch(g,stage.glow).origin(x,SEA,z,PI/2);stage.root.add(g)
 hull(b,152,33,13.5,{paint:0x1d5f9e,band:white,low:0xd03a2f,deck:0x5a8f7a})
 b.box(white,0,20,-52,27,22,15);b.box(0xeadfd0,0,33,-51,31,5.5,11);b.box(0x17324c,0,33.2,-45.3,29,3,.4);b.box(white,0,36.6,-51,33,1.4,13)
 for(let y=12;y<29;y+=5)for(let i=-3;i<=3;i++)l.box(0xffe3a0,i*3.5,y,-44.3,1.8,2.2,.3)
 for(const d of [-1,1]){for(let y=12;y<29;y+=5)for(let i=0;i<3;i++)l.box(0xffe3a0,d*13.6,y,-57+i*4.6,.3,2.2,1.8);b.box(rust,d*15.4,21,-52,3,3,10)}
 drum(b,0xff6a3a,0,43,-57,4,15);drum(b,white,0,45,-57,4.1,3);drum(b,ink,0,50.4,-57,4.15,1.6)
 b.rod(steel,[0,37,-48],[0,58,-48],.5);b.rod(steel,[-6,51,-48],[6,51,-48],.3);b.rod(steel,[0,12,64],[0,27,64],.6);ball(l,0xff5040,0,58.6,-48,.8);ball(l,0xfff0b0,0,27.5,64,.9)
 for(const d of [-1,1]){board(s,'ship',d*16.7,8.3,30,18,7,-d*PI/2);board(s,'gang',d*16.9,7.6,-18,24,6.6,-d*PI/2);b.cyl(ink,d*13.5,10.5,58,1,2.4,0,0,PI/2)}
 // Hand rails make the scale clear.
 for(const d of [-1,1])for(let z0=-40;z0<54;z0+=6){b.rod(white,[d*15.6,11.6,z0],[d*15.6,14.6,z0],.16);b.rod(white,[d*15.6,14.5,z0],[d*15.6,14.5,z0+6],.14)}
 b.finish('Freighter');s.finish('Freighter name',false);l.finish('Freighter lights',false)
}

function market(stage){
 const top={crab:b=>crab(b,3.5),tako:b=>octopus(b,2.9),tuna:b=>{shift(b,0,4.4,0);turn(b,0,PI/2);b.cyl(ink,0,-3.4,5,.7,5);b.cyl(ink,0,-3.4,-5,.7,5);fish(b,32,{fat:1.1,lod:0})},bream:b=>{shift(b,0,4.4,0);turn(b,0,PI/2);b.cyl(ink,0,-3.4,4,.7,5);b.cyl(ink,0,-3.4,-4,.7,5);fish(b,25,{kind:'bream',fat:1.35})}}
 let k=kit(stage)
 hall(k,-196,QUAY,224,0,62,{word:'market',topper:top.crab});k.finish('Market hall')
 k=kit(stage);hall(k,-46,QUAY,226,0,58,{roof:0xd9523a,word:'morning',awning:0x2583b9,topper:top.tako});k.finish('Auction hall')
 k=kit(stage);hall(k,36,QUAY,188,0,44,{D:20,H:14,roof:0x2f9b86,word:'fresh',awning:0xff9d2e,topper:top.bream});k.finish('Fresh fish hall')
 // A market pier on stilts, beside the high wharf.
 k=kit(stage);k.origin(150,0,192,-.24)
 plank(k.w,0xcf9d68,0,9,-1,70,1.4,42,0,'z');for(let i=-3;i<=3;i++)for(const d of [-18,0,18]){k.w.rod(oak,[i*10.5,-3,d],[i*10.5,9,d],1.1)}
 hall(k,150,9.7,194,-.24,54,{D:24,H:15,roof:0xf08a2c,word:'tuna',awning:0x2583b9,topper:top.tuna});k.finish('Market pier')
 // Stalls, crates and barrels between the road and the water.
 k=kit(stage);const {b,w,g,s}=k,r=random(12)
 const kinds=[['tuna'],['salmon','salmon'],['bream','mackerel'],['mackerel','mackerel','mackerel'],['salmon','tuna']]
 const crate=(x,z,a,n,i,y=QUAY)=>{b.origin(x,y,z,a);iceCrate(b,n,n*.72,n*.34,kinds[i%5],i+1,[0x2b86c5,0xffa52e,0x2fa58c,0xe5503c][i%4])}
 for(const [i,[x,z,a,n]] of [[-205,155,.2,11],[-190,149,-.15,8],[-164,153,.1,12],[-146,147,-.3,8],[-122,154,.08,10],[-14,131,.1,7],[14,131,-.1,7],[37,131,.15,6],[-222,152,.5,8],[-250,118,0,9],[-132,207,.2,8],[-238,206,-.3,10],[-252,212,.4,8]].entries())if(clearance(x,QUAY,z,QUAY+6)>n*.55)crate(x,z,a,n,i,ground(x,z))
 // Spaced barrels and piles of net with cork floats.
 for(const [x,z] of [[-178,144],[-134,140],[-106,148],[-208,142],[-150,206],[-112,200],[-2,133],[54,133]])for(let i=0;i<3;i++){
  const px=x+i*3.5-3,pz=z+(i%2)*3;if(clearance(px,QUAY,pz,QUAY+5)<2)continue
  b.origin(px,QUAY,pz);b.cyl([0x2b86c5,timber,0xe5503c][i],0,2,0,1.5,4);for(const h of [.8,3.2])b.cyl(i===1?iron:white,0,h,0,1.56,.35);b.cyl(i===1?oak:0x1d4f7c,0,4.05,0,1.3,.15)
 }
 for(const [x,z,R] of [[-214,133,5],[-158,138,6],[-118,136,5]]){b.origin(x,QUAY,z);ball(b,0x2fa58c,0,0,0,R,R*.5,R*.7);ball(b,0x258a80,R*.5,0,R*.3,R*.7,R*.55,R*.6);for(let i=0;i<9;i++){const a=i*2.4;ball(b,i%2?0xff7a2c:lemon,cos(a)*R*.8,R*.3+.5*(i%3),sin(a)*R*.55,.8)}}
 // Festival lanterns over the grid.
 for(const x of [-150,-118]){
  const q=[[x,161.5],[x,198.5]];b.origin()
  for(const [px,pz] of q){drum(b,0x2b3f63,px,QUAY+12,pz,.55,25);drum(b,red,px,QUAY+1.6,pz,1,3.2);ball(b,brass,px,QUAY+25,pz,1)}
  const at=t=>[x,QUAY+24.2-7*t*(1-t)*.7*4/2,mix(161.5,198.5,t)]
  for(let i=0;i<8;i++)b.rod(ink,at(i/8),at((i+1)/8),.1)
  for(let i=0;i<5;i++){const p=at((i+.5)/5);lantern(stage,stage.lit,b,p[0],p[1]-3.2,p[2],2.1,i%2===0)}
 }
 k.finish('Market goods',280)
}

// The little round-nosed carts which buzz about every fish market.
function cart(b,c,load){
 b.box(ink,0,1,-.6,4,.7,8.6);b.box(0xd9a566,0,1.6,-1.6,4.4,.5,6.6);for(const z of [-3.6,2.4])for(const d of [-1,1])b.cyl(0x22252f,d*1.9,.9,z,.9,.7,0,0,PI/2)
 drum(b,c,0,2.3,3.4,1.5,3.4);drum(b,white,0,3.4,3.4,1.54,.5);b.cyl(ink,0,4.3,3.4,.4,.8);b.mesh(tyre,ink,0,4.8,3.4,1.25,1.25,1.25,PI/2);ball(b,0xfff3b0,0,2.3,4.9,.5,.5,.25)
 shift(b,0,3,-1.6);load()
}
// The tuna auction: frozen giants in rows on the quay, each with its number.
function auction(stage){
 const k=kit(stage),{b,w,g,s}=k,r=random(29)
 const row=(x,z,n,yaw)=>{for(let i=0;i<n;i++){
  const px=x-i*6.6,pz=z+(r()-.5)*.8;if(clearance(px,QUAY,pz,QUAY+5)<7)continue
  k.origin(px,QUAY,pz,yaw+(r()-.5)*.08);plank(w,0xd9a566,0,.25,0,5,.5,13,0,'z');b.box(0xeafaff,0,.6,0,4.2,.3,11.6)
  shift(b,0,2,0);turn(b,0,0,.22);fish(b,11.5,{lod:1,fat:1.5});b.origin(px,QUAY,pz,yaw)
  b.cyl([red,lemon,0x2fa58c][i%3],0,3.45,1,.95,.25)
 }}
 row(-284,136,8,0);row(-287,154,8,0);row(-291,172,7,0);row(-291,190,7,0);row(-293,226,6,0);row(-292,244,7,0)
 // The auctioneer's box and a few carts.
 k.origin(-318,QUAY,208,-PI/2);plank(w,0xb87a45,0,1.4,0,9,2.8,6);b.box(red,0,2.9,0,9.4,.4,6.4);for(const d of [-1,1])b.rod(red,[d*4.2,2.8,2.6],[d*4.2,14,2.6],.4);b.box(ink,0,13,2.6,14.6,7.2,.5);board(s,'morning',0,13,2.2,14,6.6)
 for(const [x,z,a,c,kind] of [[-286,209,1.2,0xffb02e,'tuna'],[-300,212,-1.9,0x2492c9,'salmon'],[-252,232,.5,0xe5503c,'bream'],[-92,206,1.5,0xffb02e,'salmon']]){
  if(clearance(x,QUAY,z,QUAY+5)<6)continue
  b.origin(x,QUAY,z,a);cart(b,c,()=>{fish(b,7,{kind,lod:1,fat:1.5})})
 }
 k.finish('Tuna auction',260)
}

// Warehouses and a wooded hill close the view behind the market.
function town(stage){
 const b=new Batch(stage.root,stage.toy),r=random(91),roofs=[0xc9503e,0x2d7fa0,0x3f9a80,0xe0943a,0x6b6fa8]
 for(let i=0;i<24;i++){
  const x=-392+i*19.4,z=286+(i%2)*26+r()*6,w=15+r()*6,d=16,h=12+r()*12+(i%2)*7,c=[0xffe9c9,0xf7d0a8,0xe8eef0,0xffd9c4][i%4]
  b.origin(x,QUAY,z,(r()-.5)*.1);b.box(c,0,h/2,0,w,h,d);const roof=roofs[i%5]
  for(const k of [-1,1]){b.quad(roof,[-w/2-1,h-.4,k*(d/2+1.3)],[w/2+1,h-.4,k*(d/2+1.3)],[w/2+1,h+6,0],[-w/2-1,h+6,0]);b.quad(c,[k*w/2,h,-d/2],[k*w/2,h,d/2],[k*w/2,h+5.3,0],[k*w/2,h+5.3,0])}
  for(let y=5;y<h-2;y+=5.4)for(let j=-1;j<=1;j++){b.box(0x3b4f6e,j*w*.29,y,-d/2-.1,w*.17,2.9,.3);if((i+j+y|0)%3)b.box(0xffd68a,j*w*.29,y,-d/2-.2,w*.13,2.3,.3)}
  b.box(roof,0,3.4,-d/2-1.3,w*.9,.5,2.6)
 }
 b.origin()
 for(let i=0;i<9;i++){const x=-430+i*66;loft(b,6,14,(u,v)=>{const a=v*TAU,k=cos(u*PI/2)**.7*(1+.08*sin(a*4+i));return [x+62*k*cos(a),(30+17*sin(i*2.1))*sin(u*PI/2),372-46*k*sin(a)]},(u,v)=>[0x5d9c5a,0x6cab5c,0x4f8c5a][Math.floor(u*6+v*14)%3])}
 b.finish('Harbour town',false)
}

// Concrete tetrapods guard the breakwater road from the open sea.
function breakwater(stage){
 const leg=new T.CylinderGeometry(.3,.4,1,8),t=new Batch(stage.root,stage.toy);for(const p of [[0,1,0],[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]])stem(t,0xffffff,[0,0,0],p,1,leg);t.dot(0xffffff,0,0,0,.44)
 const o=t.finish('x');o.removeFromParent();const r=random(67),list=[]
 for(let s=M.out+6;s<M.out+330;s+=5.2)for(let j=0;j<3;j++){
  const f=frame(s,false,-(20.5+j*6.6+r()*2.5)),y=[2.6,3.4,.6][j]+r()
  if(clearance(f.x,y-5,f.z,y+5)>6.2)list.push([f.x,y,f.z,4.2+r()*1.1,r()*6,(j===2?[0x56707a,0x4f6a6c,0x66747f]:[0xa29fab,0x8d8f9f,0xb3a9ab])[Math.floor(r()*3)],r()*.9-.3])
 }
 scatter(stage,'Tetrapods',o.geometry,stage.toy,list,{range:420,tile:110})
 const k=kit(stage),{b,g}=k
 // A harbour beacon at the knee of the breakwater.
 const f=frame(M.out+168,false,-46);k.origin(f.x,0,f.z)
 turned(b,0,0,[[9,-2,stone],[8,6,stone],[8,6,stone],[3.6,6.2,stone],[3.6,6.2,white],[3,18,white],[3,18,jade],[2.7,26,jade],[2.7,26,ink],[4.3,27,ink],[4.3,28,ink],[0,28,ink]],16)
 drum(g,0xbfffcf,0,30.2,0,1.9,4);turned(b,0,0,[[2.8,32,jade],[2.8,32.8,jade],[0,35.4,jade]],14);stage.glows.push([f.x,30,f.z,13,0x9dffc2]);k.finish('Harbour beacon')
}

function floats(stage){
 const k=kit(stage),{b,w,g}=k
 // Mussel rafts and ring nets in the sheltered water.
 for(const [x,z,a] of [[-150,60,.2],[-205,20,.5],[-20,-290,.3],[40,-310,-.2],[-205,-120,0],[250,120,.3]]){
  if(clearance(x,0,z,6)<20)continue
  k.origin(x,SEA,z,a)
  for(let i=-3;i<=3;i++){w.box(oak,i*3.6,.9,0,.6,.5,19);w.box(timber,0,1.3,i*3,23,.5,.6)}
  for(let i=0;i<8;i++)b.cyl([0x2b86c5,0xff8a2c][i%2],-10+i%4*6.6,.3,i<4?-7:7,1.4,4,PI/2)
  b.box(white,5,3.4,2,5,4,4);b.box(0xe5503c,5,5.7,2,6,.7,5.2)
 }
 for(const [x,z,R] of [[-120,20,10],[-190,70,11],[-88,82,9],[150,-60,11],[160,-20,8],[-30,-325,11],[-200,-210,9]]){
  if(clearance(x,0,z,5)<R+3)continue
  for(let i=0;i<20;i++){const a=i/20*TAU,c=(i+1)/20*TAU;b.origin();b.rod(i%5===0?white:0xff7a2c,[x+R*cos(a),SEA+.4,z+R*sin(a)],[x+R*cos(c),SEA+.4,z+R*sin(c)],.75);if(i%2)stem(b,iron,[x+R*cos(a),SEA,z+R*sin(a)],[x+R*.94*cos(a),SEA+3,z+R*.94*sin(a)],.15);stem(b,0x3c7f84,[x+R*.94*cos(a),SEA+3,z+R*.94*sin(a)],[x+R*.94*cos(c),SEA+3,z+R*.94*sin(c)],.14)}
 }
 k.finish('Fish farm',0,false)
 // Channel buoys rock on the swell.
 const red0=new Batch(stage.root,stage.toy)
 const buoy=c=>{const t=new Batch(stage.root,stage.toy);turned(t,0,0,[[0,-1,c],[3,-.6,c],[3.2,1,c],[3.2,1,white],[3,2,white],[3,2,c],[1.1,3.4,c],[1.1,3.4,ink],[0,3.4,ink]],14);for(let i=0;i<4;i++){const a=i/4*TAU;t.rod(c,[2*cos(a),2.6,2*sin(a)],[.7*cos(a),9,.7*sin(a)],.22)}t.cyl(c,0,9.3,0,1.1,.6);ball(t,lemon,0,10.6,0,.9);t.box(white,0,6,0,1.8,1.6,1.8);const o=t.finish('Buoy');o.removeFromParent();return o.geometry}
 const kinds=[buoy(0xe8402f),buoy(0x1ea06a),buoy(0xffb41f)]
 const spots=[[248,-75,0],[165,-95,1],[245,-130,0],[166,-140,1],[80,70,2],[-5,118,2],[-165,-440,0],[-95,-365,1],[-70,-430,0],[-310,-330,0],[-320,-240,1],[-330,-150,2],[-210,-95,2],[-20,-95,2],[150,-90,2],[175,-215,0],[-140,95,2],[-240,70,0],[90,-20,2],[-180,-20,1],[240,175,2],[100,215,0],[-60,-120,1],[-310,-100,0]]
 for(const [x,z,i] of spots){if(clearance(x,0,z,13)<4)continue;const o=new T.Mesh(kinds[i],stage.toy);o.name='Buoy';o.position.set(x,SEA,z);stage.root.add(o);near(stage,o,220);stage.bobbing.push({o,x,y:SEA,z,yaw:x,a:x+z,roll:.16,lift:.5});stage.foam.push([x,z,6.4])}
}

function fleet(stage){
 const list=[[-196,112,1.45,1],[-158,110,1.7,0],[-120,97,1.5,2],[20,108,1.62,0],[50,112,1.5,1],[72,88,.4,2],[-80,50,2.4,1],[-225,40,.3,0],[140,-35,2.2,1],[165,0,.2,0],[152,-120,1.1,2],[250,70,2.9,2],[232,158,.6,1],[195,178,2.1,0],[92,188,1.7,2],[270,-120,2.5,0],[-60,-330,1.9,1],[-190,-330,2.4,2],[-215,-225,.6,0],[-290,-400,.9,2],[-325,-290,2.9,1],[-20,-75,2.6,0],[-150,-10,1.2,2],[-170,-118,.5,1],[130,-215,2.2,1],[-340,-170,.3,2],[90,20,1.1,0],[-48,-262,1.2,2],[18,-282,2.2,1],[95,-262,.7,0],[-330,-20,.1,1]]
 for(const [x,z,a,i] of list)if(clearance(x,0,z,18)>15&&ground(x,z)<0)boat(stage,x,z,a,i,1.05)
}

export function port(stage){
 quays(stage)
 piers(stage,-90,M.loop-12,15,false,'wood')
 piers(stage,M.exit+4,M.fork,15,false,'wood')
 piers(stage,M.fork+8,M.join+44,15,false,'wood')
 piers(stage,M.fork+8,M.fork+34,12,true,'wood')
 piers(stage,M.fork+190,M.join-4,12,true,'wood')
 piers(stage,M.out-22,M.city-20,21,false,'stone')
 piers(stage,M.city-6,M.home+30,16,false,'teal')
 piers(stage,M.home+40,LENGTH-95,15,false,'wood')
 boardwalk(stage,M.fork+42,M.join-38,[-1]);boardwalk(stage,M.join+14,M.pipe-10,[-1,1])
 boardwalk(stage,M.home+36,LENGTH-84,[-1,1]);boardwalk(stage,12,M.loop-22,[-1,1]);boardwalk(stage,M.exit+12,M.fork-40,[-1,1])
 bunting(stage,M.city+6,M.home+24);bunting(stage,M.out+40,M.out+300)
 crane(stage);containers(stage);freighter(stage,-130,-277)
 market(stage);auction(stage);town(stage);breakwater(stage);floats(stage);fleet(stage)
}
