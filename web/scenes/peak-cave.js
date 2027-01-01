// The ice cave: a faceted tunnel around the short cut. Its inside stays ten
// metres above the road and three metres clear of both edges.
import * as T from '../vendor/three.module.js'
import {Batch} from '../sky-paint.js'
import {markers as M,branchRatio} from '../sky-track.js'
import {frame,near} from './kit.js'
import {cave,noise} from './peak-land.js'
const place=(f,x,y,z=0)=>{const c=Math.hypot(f.lx,f.lz);return [f.x+f.lx/c*x+f.fx*z,f.y+y,f.z+f.lz/c*x+f.fz*z]}
export function buildCave(stage){
 const [a,b]=cave(),rows=Math.round((b-a)*branchRatio/4.4),cols=13
 const ice=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.24,metalness:.06,side:T.DoubleSide,emissive:0x2f7fd0,emissiveIntensity:.3})
 ice.name='Ice'
 const snow=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:T.DoubleSide});snow.name='Cave snow'
 const inner=[],outer=[],frames=[]
 for(let i=0;i<=rows;i++){
  const s=a+(b-a)*i/rows,f=frame(s,true);frames.push([s,f])
  const mouth=Math.max(0,1-Math.min(i,rows-i)/3),row=[],shell=[]
  for(let j=0;j<=cols;j++){
   const t=j/cols,w=Math.PI*(1.06-1.12*t),n=noise(i*.83+j*3.1,j*1.7+i*.31)
   const rx=9.7+n*1.7+mouth*1.2,ry=12.8+n*1.9+mouth*1.2
   const x=-Math.cos(w)*rx,y=Math.sin(w)*ry+.4
   row.push(place(f,x,y))
   const k=1+.2*mouth*Math.sin(j*2.1+i)
   shell.push(place(f,x*1.27,Math.max(-4,y*1.2*k+.9+noise(i*.4,j*.5)*1.4),i===0?-1.6-n*2:i===rows?1.6+n*2:0))
  }
  inner.push(row);outer.push(shell)
 }
 const solid=(list,mat,name,paint)=>{
  const p=[],c=[],color=new T.Color()
  for(let i=0;i<list.length-1;i++)for(let j=0;j<list[i].length-1;j++){
   const q=[list[i][j],list[i+1][j],list[i+1][j+1],list[i][j+1]],tris=(i+j)%2?[0,1,2,0,2,3]:[0,1,3,1,2,3]
   for(let k=0;k<2;k++){
    color.set(paint(i,j,k))
    for(const v of tris.slice(k*3,k*3+3)){p.push(...q[v]);c.push(color.r,color.g,color.b)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
  g.computeVertexNormals();g.computeBoundingSphere()
  const o=new T.Mesh(g,mat);o.name=name;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
  stage.root.add(o);return o
 }
 const blues=[0x58b4ee,0x7fd2fa,0x3f8fdc,0xa4e6ff,0x4f9fe6,0x6cc4f4]
 const inside=solid(inner,ice,'Ice cave',(i,j,k)=>blues[Math.floor(noise(i*1.9+k*.7,j*2.3)*9)%6])
 inside.userData.noShadow=true
 solid(outer,snow,'Cave roof',(i,j)=>j<1||j>cols-2?0x86a8d8:noise(i,j)>.62?0xdce9fb:0xf7faff)
 // Thick ragged lips close both mouths.
 for(const [n,end] of [[0,0],[1,rows]])solid([inner[end],outer[end]],ice,'Cave mouth '+n,(i,j,k)=>k?0xd8f4ff:0x9fe0ff)
 const shade=new Batch(stage.root,ice),glow=new Batch(stage.root,stage.glow)
 const spike=new T.ConeGeometry(1,1,5),gem=crystalShape()
 // One crystal: six flat faces up to a slanted point. Lit ones shade themselves.
 const crystal=(f,x,y,h,r,tilt,turn,tone,lit)=>{
  const b=lit?glow:shade,c=Math.hypot(f.lx,f.lz),from=b.c.length
  b.origin(...place(f,x,y),Math.atan2(-f.lz/c,f.lx/c));b.mesh(gem,tone,0,0,0,r,h,r,0,turn,tilt)
  for(let i=from,k=0;i<b.c.length;i++,k++){
   const v=Math.floor(k/3),face=Math.floor(v/9),high=gem.attributes.position.getY(v)
   b.c[i]=Math.min(1,b.c[i]*(.62+.16*(face*5%4))*(.72+.4*high)+(lit?.1:.14)*high)
  }
 }
 for(let i=0;i<=rows;i++){
  const [s,f]=frames[i],end=i===0||i===rows
  // Icicles stay above the chase camera and hug the sides.
  for(let k=0;k<(end?9:4);k++){
   const u=(k+.5)/(end?9:4)*2-1,n=noise(i*7.3+k,3),x=u*7.6,top=Math.sqrt(1-(x/10.4)**2)*13.2+1.2,h=Math.min(top-11.5,1.3+n*2.6)
   if(h<.5)continue
   shade.origin(...place(f,x,top-h/2),0);shade.mesh(spike,0xcdf3ff,0,0,0,.3+.16*h*n,h,.3+.16*h*n,Math.PI)
  }
  if(i%2||end)continue
  for(const d of [-1,1]){
   const n=noise(i*3.7,d*9),big=i%6===(d>0?0:2),tone=[0x4fe6ff,0xff86d8,0xa58cff][(i/2)%3]
   // Clusters fan out from one foot, like a bouquet.
   crystal(f,d*(8.3+n*.3),-1.9,big?6.6:3.6+n*1.6,big?1.05:.75,d*-.1,n*6,big?tone:0x8fdcff,big)
   crystal(f,d*(8.5+n*.3),-1.9,big?4.6:2.6+n,big?.75:.55,d*-.42,n*9,big?tone:0xb4ecff,big)
   crystal(f,d*(8.1+n*.3),-1.9,big?3.2:1.9,.5,d*.22,n*4,0xd4f6ff,false)
  }
 }
 shade.finish('Icicles and crystals',false)
 near(stage,glow.finish('Glowing crystals',false),240)
}
// A six-sided crystal, one unit tall, standing on y=0.
function crystalShape(){
 const p=[],n=[],ring=(i,r)=>[Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r]
 for(let i=0;i<6;i++){
  const [a,b]=ring(i,.7),[c,d]=ring(i+1,.7),[e,f]=ring(i,1),[g,h]=ring(i+1,1),y=.7+.07*Math.sin(i*2.1),z=.7+.07*Math.sin((i+1)%6*2.1)
  p.push(a,0,b,e,y,f,g,z,h,a,0,b,g,z,h,c,0,d,e,y,f,.12,1,.08,g,z,h)
  const u=Math.cos((i+.5)*Math.PI/3),v=Math.sin((i+.5)*Math.PI/3);for(let k=0;k<9;k++)n.push(u,k<6?0:.6,v)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex([...Array(p.length/3).keys()]);return g
}
