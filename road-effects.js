// Moving belts and slippery patches, drawn from the same lists the
// simulation reads. What looks slippery is slippery.
import * as T from './vendor/three.module.js'
import {canvasTexture} from './sky-paint.js'
import {frame,flows,slicks,widthAt,branchRatio} from './sky-track.js'

// A ruled sheet just above the road. half(u) shapes the outline of a puddle.
function sheet(s,length,lane,width,branch,lift,cols,shape=()=>1){
 const pos=[],uv=[],normal=[],index=[],metres=branch?length*branchRatio:length
 const rows=Math.max(2,Math.ceil(metres/1.6))
 for(let i=0;i<=rows;i++){
  const v=i/rows,at=s+length*v
  for(let j=0;j<=cols;j++){
   const u=j/cols*2-1,w=widthAt(at,branch)-.9
   const x=Math.max(-w,Math.min(w,lane+u*width/2*shape(v,Math.sign(u))))
   const f=frame(at,branch,x,lift)
   pos.push(f.x,f.y,f.z);normal.push(f.ux,f.uy,f.uz);uv.push(1-j/cols,metres*v/6)
   if(i<rows&&j<cols){const n=i*(cols+1)+j;index.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}
function arrows(sideways,tint){
 return canvasTexture(256,256,(c,w,h)=>{
  c.fillStyle='#0f2f3a';c.fillRect(0,0,w,h)
  c.fillStyle='#ffffff12';for(let y=0;y<h;y+=32)c.fillRect(0,y,w,3)
  c.translate(w/2,h/2)
  if(sideways)c.rotate(sideways>0?-Math.PI/2:Math.PI/2)
  for(const y of [-64,64]){
   for(const [grow,color] of [[12,'#04151c'],[0,tint]]){
    c.fillStyle=color;c.beginPath()
    c.moveTo(0,y-46-grow);c.lineTo(82+grow,y+20+grow*.4);c.lineTo(82+grow,y+46+grow*.4);c.lineTo(0,y-16+grow);c.lineTo(-82-grow,y+46+grow*.4);c.lineTo(-82-grow,y+20+grow*.4);c.fill()
   }
  }
 })
}
export function roadEffects(stage){
 const look=stage.scenery.look,belts=stage.belts=[]
 for(const [s,length,lane,width,branch=false,push=0,side=0] of flows){
  const map=arrows(side,side?'#ffd34d':'#3ff0b0')
  const mesh=new T.Mesh(sheet(s,length,lane,width,branch,.06,4),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  mesh.name='Moving belt';mesh.userData.course=true;mesh.matrixAutoUpdate=false
  stage.root.add(mesh)
  belts.push({map,push:push/6*.55,side})
 }
 if(!slicks.length)return
 const ice=look.slick==='ice'
 const m=new T.MeshStandardMaterial(ice?{color:0xc4f3ff,roughness:.07,metalness:.12,transparent:true,opacity:.62}:
  {color:0x0a1630,roughness:.035,metalness:.55,transparent:true,opacity:.8})
 m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.userData.noShadow=true;m.name=ice?'Ice':'Puddle'
 for(const [s,length,lane,width,branch=false] of slicks){
  const shape=(v,d)=>Math.sqrt(Math.max(0,1-(2*v-1)**4))*(.86+.09*Math.sin(v*17+s+d)+.05*Math.sin(v*41-d*2+s))
  const mesh=new T.Mesh(sheet(s,length,lane,width,branch,.035,10,shape),m)
  mesh.name=m.name;mesh.renderOrder=3;mesh.receiveShadow=true;mesh.userData.course=true;mesh.matrixAutoUpdate=false
  stage.root.add(mesh)
  // A pale broken rim makes the edge readable from far away.
  const rim=new T.BufferGeometry(),pts=[],ix=[]
  const rows=Math.ceil(length/1.6)
  for(const d of [-1,1])for(let i=0;i<=rows;i++){
   const v=i/rows,w=widthAt(s+length*v,branch)-.9,n=pts.length/3
   for(const grow of [0,.24]){
    const x=Math.max(-w,Math.min(w,lane+d*(width/2*shape(v,d)+grow))),f=frame(s+length*v,branch,x,.045)
    pts.push(f.x,f.y,f.z)
   }
   if(i<rows&&i%5<4)ix.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  rim.setAttribute('position',new T.Float32BufferAttribute(pts,3));rim.setIndex(ix);rim.computeBoundingSphere()
  const edge=new T.Mesh(rim,new T.MeshBasicMaterial({color:ice?0xffffff:0x57c9ff,side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false}))
  edge.name='Slippery edge';edge.renderOrder=4;edge.userData.course=true;edge.matrixAutoUpdate=false;stage.root.add(edge)
 }
}
export function animateRoad(stage,t){
 for(const {map,push,side} of stage.belts){
  if(side)map.offset.x=(Math.sign(side)*t*.9)%1
  else map.offset.y=(-t*push)%1
 }
}
