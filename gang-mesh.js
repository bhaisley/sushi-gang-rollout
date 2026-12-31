// Sculpting primitives for the cast and fleet. One indexed buffer per animated
// part. Coordinates are metres, +Z forward. Surface stores roughness, metalness.
import * as T from './vendor/three.module.js'

export const PI=Math.PI, TAU=2*PI
export const ink=0x15132d, charcoal=0x211f38, white=0xfff9e8, blush=0xff7361, gold=0xffb11b, neon=0x31e2ff
export const plush=[.63,.015], vinyl=[.32,.04], enamel=[.25,.36], chrome=[.23,.85], lens=[.13,.14], glass=[.12,.62], rubber=[.83,.02]
export const V=(...v)=>new T.Vector3(...v)
export const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g
}
const axisY=V(0,1,0)
const cCache=new Map()
function color(c){
 if(c.isColor)return c
 if(!cCache.has(c))cCache.set(c,new T.Color(c))
 return cCache.get(c)
}
export const tint=(c,l)=>color(c).clone().multiplyScalar(l)
export const blend=(a,b,t)=>color(a).clone().lerp(color(b),t)
export const material=(paint=false)=>{
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:paint?.29:.48,metalness:paint?.32:.045})
 if(paint)mat.userData.paint=true
 return mat
}
function addMesh(parent,g,mat){
 const m=new T.Mesh(g,mat)
 m.userData.gang=true
 m.castShadow=m.receiveShadow=true
 parent?.add(m)
 return m
}
export class Sculpt{
 constructor(simple=false,def=vinyl){
  this.simple=simple;this.def=def;this.pos=[];this.nor=[];this.rgb=[];this.uv=[];this.surf=[];this.idx=[]
  this.matrix=new T.Matrix4();this.normal=new T.Matrix3();this.stack=[]
 }
 push(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  this.stack.push(this.matrix.clone())
  this.matrix.multiply(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz)))
  this.normal.getNormalMatrix(this.matrix)
  return this
 }
 pop(){
  this.matrix=this.stack.pop()
  this.normal.getNormalMatrix(this.matrix)
  return this
 }
 vertex(p,n,c,s=this.def,u=0,v=0){
  const pc=color(c),m=this.matrix.elements,r=this.normal.elements
  const [x,y,z]=p,[i,j,k]=n
  this.pos.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])
  const a=r[0]*i+r[3]*j+r[6]*k,b=r[1]*i+r[4]*j+r[7]*k,d=r[2]*i+r[5]*j+r[8]*k,inv=1/(Math.hypot(a,b,d)||1)
  this.nor.push(a*inv,b*inv,d*inv)
  this.rgb.push(pc.r,pc.g,pc.b)
  this.uv.push(u,v);this.surf.push(s[0],s[1])
 }
 // Convex patch, vertices ordered counterclockwise from the outside.
 face(pts,c,s,reverse=false){
  const base=this.pos.length/3
  const a=V(...pts[0]),b=V(...pts[1]).sub(a),d=V(...pts.at(-1)).sub(a),n=b.clone().cross(d).normalize()
  if(reverse)n.negate()
  b.normalize();d.copy(n).cross(b)
  const vec=V()
  for(let i=0;i<pts.length;i++){
   const p=pts[i]
   vec.fromArray(p).sub(a)
   this.vertex(p,n.toArray(),c,s,vec.dot(b),vec.dot(d))
   if(i>=2)this.idx.push(base,base+i-(reverse?0:1),base+i-(reverse?1:0))
  }
  return this
 }
 grid(nx,ny,f,c,s,opts={}){
  const base=this.pos.length/3,W=nx+1
  const points=[]
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)points.push(f(x/nx,y/ny))
  const a=V(),b=V(),n=V(),tmp=V()
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const i=y*W+x,p=points[i]
   const u=x/nx,v=y/ny,cy=opts.wrapX?y*W+(x===0?nx-1:x-1):Math.max(y*W,i-1)
   const cx=opts.wrapX?y*W+(x===nx?1:x+1):Math.min(y*W+nx,i+1)
   const cn=opts.wrapY?(y===0?ny-1:y-1)*W+x:Math.max(0,y-1)*W+x
   const cp=opts.wrapY?(y===ny?1:y+1)*W+x:Math.min(ny,y+1)*W+x
   a.fromArray(points[cx]).sub(tmp.fromArray(points[cy]))
   b.fromArray(points[cp]).sub(tmp.fromArray(points[cn]))
   n.crossVectors(a,b).normalize()
   if(n.lengthSq()<.001)n.set(0,y?1:-1,0)
   if(opts.reverse)n.negate()
   const cc=typeof c==='function'?c(u,v,p):c
   this.vertex(p,n.toArray(),cc,s,u*(opts.tileX||1),v*(opts.tileY||1))
   if(x<nx&&y<ny){
    const j=base+i
    if(opts.reverse)this.idx.push(j,j+W,j+1,j+W,j+W+1,j+1)
    else this.idx.push(j,j+1,j+W,j+W,j+1,j+W+1)
   }
  }
  return this
 }
 oval(x,y,z,w,h,d,c,s,n=10,m=6){
  if(this.simple){n=Math.max(5,Math.ceil(n*.62));m=Math.max(3,Math.ceil(m*.6))}
  const base=this.pos.length/3
  for(let j=0;j<=m;j++){
   const v=j/m,b=(v-.5)*PI,cb=Math.cos(b),sy=Math.sin(b)
   for(let i=0;i<=n;i++){
    const u=i/n,a=u*TAU,sx=Math.sin(a)*cb,sz=Math.cos(a)*cb
    const p=[x+w*sx,y+h*sy,z+d*sz]
    this.vertex(p,[sx/w,sy/h,sz/d],typeof c==='function'?c(u,v,p):c,s,u,v)
    if(i<n&&j<m){
      const k=base+j*(n+1)+i
      if(j>0)this.idx.push(k,k+1,k+n+1)
      if(j<m-1)this.idx.push(k+n+1,k+1,k+n+2)
    }
   }
  }
  return this
 }
 // A beveled stamp has flat panels surrounding its 12 returning edges.
 box(x,y,z,w,h,d,c,r=0,s){
  const dim=[w/2,h/2,d/2],mid=[x,y,z]
  r=Math.min(r,w*.48,h*.48,d*.48)
  if(this.simple&&r<.052)r=0
  const P=(sign,axis)=>dim.map((n,j)=>mid[j]+(n-(j===axis?0:r))*sign[j])
  const S=(a,f,b,g,d,h)=>{const p=[];p[a]=f;p[b]=g;p[d]=h;return p}
  for(let i=0;i<3;i++){
   const a=(i+1)%3,b=(i+2)%3
   for(let k of [-1,1]){
    this.face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>P(S(i,k,a,p,b,q),i)),c,s,k<0)
    if(r)for(let l of [-1,1]){
     const q=S(a,k,b,l,i,-1),t=S(a,k,b,l,i,1)
     this.face([P(q,a),P(q,b),P(t,b),P(t,a)],c,s,k*l<0)
    }
   }
  }
  if(r)for(let i of [-1,1])for(let j of [-1,1])for(let k of [-1,1]){
   const q=[i,j,k]
   this.face([P(q,0),P(q,1),P(q,2)],c,s,i*j*k<0)
  }
  return this
 }
 rod(from,to,r,c,s,n=8,r2=r,caps=true){
  n=this.simple?Math.max(4,Math.ceil(n*.65)):n
  const axis=V(...to).sub(V(...from)),len=axis.length()
  if(len<1e-6)return this
  const q=new T.Quaternion().setFromUnitVectors(axisY,axis.normalize())
  const base=this.pos.length/3,pt=V(),norm=V()
  let top=[],bottom=[]
  for(let j=0;j<2;j++)for(let i=0;i<=n;i++){
   const a=i*TAU/n,x=Math.sin(a),z=Math.cos(a),rad=j?r2:r
   const p=pt.set(x*rad,len*j,z*rad).applyQuaternion(q).toArray().map((v,i)=>v+from[i])
   const normal=norm.set(x,(r-r2)/len,z).applyQuaternion(q).toArray()
   this.vertex(p,normal,c,s,i/n,j)
   if(!j&&i<n){
    const k=base+i
    this.idx.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
   }
   if(caps&&i<n)(j?top:bottom).push(p)
  }
  if(caps){if(r>.00001)this.face(bottom,c,s,true);if(r2>.00001)this.face(top,c,s)}
  return this
 }
 // A parallel-transport sweep prevents twists in bent stalks and tubes.
 tube(points,r,c,s,n=6){
  n=this.simple?Math.max(3,Math.ceil(n*.65)):n
  const verts=points.map(p=>V(...p)),L=verts.length
  const a=V(),b=V(),nrm=V(),t=V(),pt=V()
  const base=this.pos.length/3
  for(let j=0;j<L;j++){
   t.copy(verts[Math.min(j+1,L-1)]).sub(verts[Math.max(0,j-1)]).normalize()
   if(j===0||Math.abs(a.dot(t))>.999)a.set(0,0,1)
   if(Math.abs(a.dot(t))>.999)a.set(1,0,0)
   b.crossVectors(t,a).normalize();a.crossVectors(b,t)
   const rad=Array.isArray(r)?r[j]:r
   for(let i=0;i<=n;i++){
    const theta=i*TAU/n
    nrm.copy(a).multiplyScalar(Math.cos(theta)).addScaledVector(b,Math.sin(theta))
    pt.copy(verts[j]).addScaledVector(nrm,rad)
    this.vertex(pt.toArray(),nrm.toArray(),c,s,i/n,j/(L-1))
    if(i<n&&j<L-1){
     const k=base+j*(n+1)+i
     this.idx.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
    }
   }
  }
  return this
 }
 arc(x,y,z,r,thickness,c,s,a=0,b=TAU,n=18){
  const k=this.simple?Math.max(4,Math.ceil(n*.7)):n
  return this.tube(Array.from({length:k+1},(_,i)=>{
   const t=a+(b-a)*i/k;return [x+Math.cos(t)*r,y+Math.sin(t)*r,z]
  }),thickness,c,s)
 }
 mesh(parent,mat=material()){
  const g=new T.BufferGeometry()
  for(let [key,val,k] of [['position',this.pos,3],['normal',this.nor,3],['color',this.rgb,3],['uv',this.uv,2],['surface',this.surf,2]])g.setAttribute(key,new T.Float32BufferAttribute(val,k))
  g.setIndex(this.idx)
  g.computeBoundingSphere()
  return addMesh(parent,g,mat)
 }
}
