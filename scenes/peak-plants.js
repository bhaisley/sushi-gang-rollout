// Trees, rocks and field crops of Wasabi Peak, each a small mold for the Grove.
import * as T from '../vendor/three.module.js'
import {mold} from './peak-land.js'
const ball=new T.IcosahedronGeometry(1,1),puff=new T.SphereGeometry(1,8,6),stone=new T.IcosahedronGeometry(1,1)
const index=g=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g}
index(ball);index(stone)
// Stones get flat facets and uneven corners.
for(let i=0,p=stone.attributes.position;i<p.count;i++){
 const k=.86+.24*Math.abs(Math.sin(p.getX(i)*7.1+p.getY(i)*4.3+p.getZ(i)*9.7));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)
}
stone.computeVertexNormals()
const skirt=new T.ConeGeometry(1,1,8,1,true),crown=new T.SphereGeometry(1,8,5),trunk=new T.CylinderGeometry(.7,1,1,6,1,true)
// One tall unit equals one metre at scale 1.
const cedar=(snow,greens)=>mold(b=>{
 b.mesh(trunk,0x6b4331,0,1.3,0,.62,2.8,.62)
 const n=4
 for(let i=0;i<n;i++){
  const t=i/(n-1),r=3.9*(1-t*.74),y=3.5+i*3.2,h=4.9-t*.8
  b.mesh(skirt,greens[i%2],0,y,0,r,h,r,0,i*.7)
  if(snow)b.mesh(skirt,0xf4f8ff,0,y+h*.16,0,r*.8,h*.76,r*.8,0,i*.7)
 }
},(x,y,z)=>{
 // Branch tips catch the light, the inside stays deep.
 const k=Math.hypot(x,z)/3.9
 return snow?.94+.06*k:[.72+.62*k,.78+.5*k,.8+.2*k]
})
export const cedars=[cedar(false,[0x2f7a4c,0x3c8f52]),cedar(false,[0x3b8a48,0x54a552])]
export const snowCedars=[cedar(true,[0x2d6e62,0x387f6c]),cedar(true,[0x3a7f74,0x2f7068])]
// A blossom crown: lumpy clusters, deep rose below and nearly white on top.
const puffs=[2,1].map(n=>{
 const tuft=new T.IcosahedronGeometry(1,n),rows=tuft.attributes.position
 for(let i=0;i<rows.count;i++){
  const x=rows.getX(i),y=rows.getY(i),z=rows.getZ(i),k=.9+.13*Math.sin(x*6.3+1)*Math.sin(y*5.7+2)*Math.sin(z*6.1)+.06*Math.sin(x*3.1+z*4.7)
  rows.setXYZ(i,x*k,y*k,z*k)
 }
 return weld(tuft)
})
// Shared corners, so a faceted solid becomes a smooth one with few vertices.
function weld(g){
 const at=new Map(),p=[],ix=[],q=g.attributes.position
 for(let i=0;i<q.count;i++){
  const v=[q.getX(i),q.getY(i),q.getZ(i)],k=v.map(n=>Math.round(n*1e3)).join()
  if(!at.has(k)){at.set(k,p.length/3);p.push(...v)}
  ix.push(at.get(k))
 }
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 o.setIndex(ix);o.computeVertexNormals();return o
}
const sakura=(seed,colors,puffy=puffs[0])=>mold(b=>{
 const bark=0x70443f
 b.rod(bark,[0,-.6,0],[.5,3.1,.2],.55);b.rod(bark,[.5,2.7,.2],[-2.4,6,.7],.33);b.rod(bark,[.5,2.9,.2],[2.9,6.2,-.5],.33);b.rod(bark,[.4,2.9,.2],[.3,6.5,-1.9],.28)
 const at=[[0,8.2,0,2.9,2.1],[-3.4,6.7,.9,2.3,1.5],[3.5,7,-.6,2.4,1.6],[.7,6.5,3.1,2.3,1.5],[-.6,6.9,-3.2,2.3,1.5],[1.6,9.7,.4,1.8,1.35]]
 at.forEach(([x,y,z,r,h],i)=>b.mesh(puffy,colors[(i+seed)%colors.length],x,y,z,r,h,r,0,i*1.3+seed))
},(x,y,z,n)=>{
 if(y<5&&Math.hypot(x,z)<2.3)return 1
 const k=Math.min(1,Math.max(0,n*.5+.5))*.65+Math.min(1,Math.max(0,(y-4.8)/5.5))*.35
 return [.9+.14*k,.66+.48*k,.76+.34*k]
})
const rose=[0xff9ec0,0xffb4cf,0xff8cb4],milk=[0xffbcd4,0xffcfe0,0xffa6c6]
export const sakuras=[sakura(0,rose),sakura(1,milk)],farSakuras=[sakura(0,rose,puffs[1]),sakura(1,milk,puffs[1])]
export const bush=mold(b=>{for(const [x,y,z,r] of [[0,.9,0,1.3],[1,.7,.4,.95],[-.9,.65,-.3,1]])b.mesh(ball,0x66b84c,x,y,z,r,r*.85,r)},(x,y)=>.7+.26*y)
export const rock=mold(b=>b.mesh(stone,0xffffff,0,.3,0,1,.8,1,.3,.4))
// Wasabi: glossy round leaves on pale stalks around a knobbly root.
const leaf=new T.CircleGeometry(1,7)
export const wasabi=mold(b=>{
 b.mesh(ball,0x9ccf58,0,.35,0,.4,.6,.4)
 for(let i=0;i<7;i++){
  const a=i*2.399,r=.5+.13*i,x=Math.cos(a)*r,z=Math.sin(a)*r,y=1.9-.14*i
  b.quad(0xbfe08a,[-.07*z,.5,.07*x],[.07*z,.5,-.07*x],[x+.07*z,y,z-.07*x],[x-.07*z,y,z+.07*x])
  b.mesh(leaf,i%2?0x58b945:0x3f9e4d,x,y+.05,z,.72,.72,.72,-1.15,Math.PI/2-a)
 }
})
// A tuft of round toy blossoms, each with five petals and a yellow heart.
const petals=new T.CircleGeometry(1,10),pp=petals.attributes.position
for(let i=1;i<pp.count;i++){const k=i%2?1:.72;pp.setXYZ(i,pp.getX(i)*k,pp.getY(i)*k,.16)}
petals.computeVertexNormals()
const clump=index(new T.IcosahedronGeometry(1,0)),heart=new T.CircleGeometry(1,5)
export const flower=mold(b=>{
 b.mesh(clump,0x63ad45,0,.1,0,1.05,.56,1.05)
 for(let i=0;i<5;i++){
  const a=i*2.4,r=.36*Math.sqrt(i)*1.25,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.92-.28*r
  b.mesh(petals,0xffffff,x,y,z,.46,.46,.46,-1.15,Math.PI/2-a);b.mesh(heart,0xffb52e,x+.05*Math.cos(a),y+.08,z+.05*Math.sin(a),.15,.15,.15,-1.15,Math.PI/2-a)
 }
})
// A clump of bamboo: pale joints on tall canes, feathery tops.
const blade=new T.ConeGeometry(1,1,5)
export const bamboo=mold(b=>{
 for(let i=0;i<5;i++){
  const a=i*2.4,r=.55*Math.sqrt(i)*1.3,x=Math.cos(a)*r,z=Math.sin(a)*r,h=8+i*37%4,u=x*1.5,v=z*1.5,at=t=>[x+(u-x)*t,h*t-.5,z+(v-z)*t]
  for(let k=0;k<4;k++)b.rod(k%2?0x8ecb4a:0x7cb93f,at(k/4),at((k+.94)/4),.2)
  for(let k=0;k<4;k++){const q=at(.62+k*.12),e=a+k*2.1;b.mesh(blade,k%2?0x67b53c:0x8fd24e,q[0]+Math.cos(e)*.9,q[1]+.3,q[2]+Math.sin(e)*.9,.8,2.6,.45,1.95,Math.PI/2-e)}
 }
},(x,y)=>.72+.035*y)
// A farmhouse for the valley, seen from far above.
export const hut=mold(b=>{
 b.box(0xf3e3c4,0,1.6,0,6,3.4,4.4);b.box(0x6b4331,0,1.1,2.3,1.4,2.2,.2)
 for(const s of [-1,1])b.quad(0x4c6384,[-3.9,2.9,s*3.2],[3.9,2.9,s*3.2],[3.1,5.9,0],[-3.1,5.9,0])
 for(const s of [-1,1])b.quad(0xf3e3c4,[s*3,3,-2.4],[s*3,3,2.4],[s*3,5.6,0],[s*3,5.6,0])
})
export const cloud=mold(b=>{
 for(const [x,y,z,r] of [[0,.55,0,1.15],[1.25,.3,.2,.85],[-1.2,.35,-.1,.9],[2.15,.05,0,.55],[-2.05,.08,.1,.6],[.45,.35,.75,.8],[-.5,.3,-.8,.75],[.7,1.05,-.2,.7]])b.mesh(puff,0xffffff,x,y,z,r,r*.82,r)
})
// A hot spring boulder with a wet foot.
export const boulder=mold(b=>{b.mesh(stone,0x8b8794,0,.42,0,1,.72,1,.2,1);b.mesh(stone,0x6b6a80,0,.05,0,1.04,.5,1.04,.1,1)})
export const snowball=mold(b=>{b.mesh(stone,0x6f7c9c,0,.35,0,1,.8,1,.1);b.mesh(puff,0xf4f8ff,0,.72,0,.86,.52,.86)})
