import * as T from './vendor/three.module.js'
import {frame,clamp} from './sky-track.js'

export const ink=0x15233f, navy=0x183453, red=0xed4339, brass=0xffac25, lemon=0xffdf5e, teal=0x18daf2, cream=0xfff3d5, pink=0xff5278
const origin=new T.Vector3(),left=new T.Vector3(),up=new T.Vector3(),forward=new T.Vector3()
const basis=new T.Matrix4()
export function skyPlace(o,p,dx=0,dy=0,dz=0){
 if(p.fx===undefined)p=frame(p.s||0,!!p.branch,p.lane||0,p.h||0)
 left.set(p.lx,p.ly,p.lz).normalize()
 up.set(p.ux,p.uy,p.uz).normalize()
 forward.set(p.fx,p.fy,p.fz).normalize()
 basis.makeBasis(left,up,forward)
 o.quaternion.setFromRotationMatrix(basis).normalize()
 o.position.set(p.x,p.y,p.z).addScaledVector(left,dx).addScaledVector(up,dy).addScaledVector(forward,dz)
 return o
}

const cube=new T.BoxGeometry(),gem=new T.SphereGeometry(1,10,6),blob=new T.SphereGeometry(1,7,4)
const tube=new T.CylinderGeometry(1,1,1,10),cone=new T.CylinderGeometry(.1,1,1,10)
const tmp=new T.Vector3(),v=new T.Vector3(),normal=new T.Matrix3(),color=new T.Color()
const matrix=new T.Matrix4(),local=new T.Matrix4(),quat=new T.Quaternion(),euler=new T.Euler()
const yAxis=new T.Vector3(0,1,0),sizer=new T.Vector3()

// Bake toy parts and detail lines per spatial group. Only moving props remain
// separate draws. Mesh attributes are kept indexed and in world coordinates.
export class Batch{
 constructor(parent,mat){
  this.parent=parent;this.mat=mat
  this.p=[];this.n=[];this.c=[];this.uv=[];this.indices=[]
  this.anchor=new T.Object3D();this.base=new T.Matrix4()
 }
 at(p,dx=0,dy=0,dz=0){
  skyPlace(this.anchor,p,dx,dy,dz);this.anchor.updateMatrix();this.base.copy(this.anchor.matrix);return this
 }
 origin(x=0,y=0,z=0,a=0){
  this.base.makeRotationY(a).setPosition(x,y,z);return this
 }
 mesh(shape,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,q=null){
  local.compose(tmp.set(x,y,z),q||quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),sizer.set(w,h,d))
  matrix.multiplyMatrices(this.base,local)
  normal.getNormalMatrix(matrix);color.set(col)
  const {position:p,normal:n,uv}=shape.attributes,i0=this.p.length/3
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix)
   this.p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i)
   if(v.lengthSq()<1e-12)v.fromBufferAttribute(p,i)
   if(v.lengthSq()<1e-12)v.set(0,1,0)
   v.applyNormalMatrix(normal)
   this.n.push(v.x,v.y,v.z)
   this.c.push(color.r,color.g,color.b)
   this.uv.push(uv.getX(i),uv.getY(i))
  }
  for(const i of shape.index.array)this.indices.push(i+i0)
 }
 box(...a){this.mesh(cube,...a)}
 oval(c,x,y,z,r,ry=r,rz=r,ax=0,ay=0,az=0){this.mesh(gem,c,x,y,z,r,ry,rz,ax,ay,az)}
 dot(c,x,y,z,r,ry=r,rz=r,ax=0,ay=0,az=0){this.mesh(blob,c,x,y,z,r,ry,rz,ax,ay,az)}
 cyl(c,x,y,z,r,h,ax=0,ay=0,az=0){this.mesh(tube,c,x,y,z,r,h,r,ax,ay,az)}
 rod(c,a,b,r,point=false){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length()
  if(len<.00001)return
  quat.setFromUnitVectors(yAxis,v.normalize())
  this.mesh(point?cone:tube,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,0,0,0,quat)
 }
 quad(c,a,b,d,e){
  const base=this.p.length/3;color.set(c)
  const n=tmp.fromArray(b).sub(origin.fromArray(a)).cross(v.fromArray(d).sub(origin))
  if(n.lengthSq()<1e-12)n.fromArray(d).sub(origin).cross(v.fromArray(e).sub(origin))
  if(n.lengthSq()<1e-12)n.set(0,1,0)
  else n.normalize()
  for(const p of [a,b,d,e]){
    v.fromArray(p).applyMatrix4(this.base)
    this.p.push(v.x,v.y,v.z)
    this.c.push(color.r,color.g,color.b)
    v.copy(n).transformDirection(this.base);this.n.push(v.x,v.y,v.z)
  }
  this.uv.push(0,0,1,0,1,1,0,1)
  this.indices.push(base,base+1,base+2,base,base+2,base+3)
 }
 finish(name='Counter',cast=true){
  if(!this.indices.length)return
  const g=new T.BufferGeometry()
  for(const [k,v,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.setIndex(this.indices);g.computeBoundingSphere()
  const o=new T.Mesh(g,this.mat)
  o.name=name;o.castShadow=cast;o.receiveShadow=true
  o.matrixAutoUpdate=false;this.parent.add(o);return o
 }
}

export function canvasTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d');draw(ctx,w,h)
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
const plane=new T.PlaneGeometry(1,1)
export function sign(parent,p,text,w,h,{tint='#ff5a43',split=null,finish=false,bg='#14283f',fg='#fff3d5',yaw=0}={}){
 const tw=1024,th=clamp(Math.round(tw*h/w),80,512)
 const t=canvasTexture(tw,th,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   const fork=!!split,color=finish?'#ffc634':tint
   c.strokeStyle=fork?fg:color;c.lineWidth=6;c.strokeRect(9,9,w-18,h-18)
   c.fillStyle=fg;c.font='italic 1000 '+Math.floor(h*.67)+'px "Arial Black", Arial'
   c.textAlign='center';c.textBaseline='middle'
   if(fork){
     for(const i of [0,1]){
       c.fillStyle=i?'#047aab':'#d02f2f'
       c.fillRect(17+i*w*.49,17,w*.478,h-34)
       c.fillStyle=fg;c.fillText(split[i],w*(i?.745:.255),h*.55,w*.44)
     }
   }else{
     for(const k of [-1,1]){
       c.save()
       c.translate(k>0?w-64:64,h*.5)
       if(finish){
        for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
          c.fillStyle=(i+j)%2===0?fg:'#d33934'
          c.fillRect(i*22-11,j*22-11,22,22)
        }
       }else{
        c.fillStyle=color
        c.beginPath();c.moveTo(-k*31,0);c.lineTo(k*9,-35);c.lineTo(k*30,-35);c.lineTo(-k*9,0);c.lineTo(k*30,35);c.lineTo(k*9,35);c.fill()
       }
       c.restore()
     }
     c.fillStyle='#070f24';c.fillText(text,w*.5+4,h*.55+6,w*.754)
     c.fillStyle=fg;c.fillText(text,w*.5,h*.55,w*.754)
   }
 })
 const o=new T.Mesh(plane,new T.MeshBasicMaterial({map:t}))
 skyPlace(o,p);o.rotateY(Math.PI+yaw);o.scale.set(w,h,1);parent.add(o);return o
}
export function surfaceMaterial(kind='road',paint={}){
 const pipe=kind==='pipe',low=kind==='cut'
 let seed=41
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const map=canvasTexture(1024,1024,(c,w,h)=>{
   const base=paint.base||(pipe?'#354775':low?'#9d5447':'#34404d'),edge=paint.edge||(pipe?'#293557':low?'#6f3d48':'#172637')
   const bright=paint.bright||(pipe?'#2ecde5':low?'#ff8b32':'#f14632')
   c.fillStyle=base;c.fillRect(0,0,w,h)
   // Paint stipple, compression seams, racing line wear and sketched scuffs.
   for(let i=0;i<14500;i++){
    c.fillStyle=rand()<.5?'#fcf4e416':'#061a2f1c'
    c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*2)
   }
   for(let i=0;i<21;i++){
    const x=rand()*720+150
    c.fillStyle='#20314a19';c.fillRect(x,0,Math.pow(rand(),2)*24,h)
   }
   for(let j=0;j<8;j++){
    c.fillStyle='#101722b0';c.fillRect(0,128*j,w,4)
    c.fillStyle='#cad3dc60';c.fillRect(0,128*j+4,w,2)
    c.fillStyle='#0c12182b';c.fillRect(0,128*j-7,w,7)
    for(let q=0;q<4;q++){
      c.fillStyle='#060b141c';c.fillRect(101,128*j+13+q*28,822,2)
    }
   }
   for(let s=0;s<2;s++){
    c.save()
    if(s){c.translate(w,0);c.scale(-1,1)}
    c.fillStyle=edge;c.fillRect(0,0,106,h)
    c.fillStyle=bright;c.fillRect(0,0,59,h)
    for(let j=-1;j<8;j++){
     c.fillStyle=pipe?'#83ffe2':'#fff2d5'
     c.beginPath();c.moveTo(0,j*128);c.lineTo(59,j*128+19);c.lineTo(59,j*128+83);c.lineTo(0,j*128+64);c.fill()
    }
    c.fillStyle=bright;c.fillRect(76,0,5,h)
    c.fillStyle='#ffedcc';c.fillRect(98,0,6,h)
    for(let j=0;j<8;j++){
     c.fillStyle='#99abba';c.fillRect(60,j*128+2,35,124)
     c.fillStyle='#536475';c.fillRect(60,j*128+4,6,123)
     c.fillStyle='#fff3e6';c.fillRect(89,j*128+4,4,123)
     for(let dy of [23,105]){
      c.fillStyle='#18273b';c.beginPath();c.arc(78,j*128+dy,8,0,Math.PI*2);c.fill()
      c.fillStyle='#c4dbea';c.beginPath();c.arc(78,j*128+dy-2,4,0,Math.PI*2);c.fill()
     }
    }
    for(let j=0;j<4;j++){
     c.fillStyle='#fffad64f';c.fillRect(156,256*j+17,5,94)
     c.fillStyle='#fffad63a';c.fillRect(117,256*j+11,37,4)
    }
    if(pipe){
     c.fillStyle='#83fff4';c.fillRect(128,0,11,h)
     c.fillStyle='#fa66af';c.fillRect(158,0,8,h)
    }
    c.restore()
   }
   for(let j=0;j<31;j++){
    const x=rand()*925+50,y=rand()*1024
    c.strokeStyle='#0a152739';c.lineWidth=1+rand()*1.8
    for(let k=0;k<5;k++){c.beginPath();c.moveTo(x+6*k,y-2*k);c.lineTo(x+6*k+9,y-2*k-24*rand());c.stroke()}
   }
 })
 const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:paint.roughness??(pipe?.58:.82),metalness:paint.metalness??(pipe?.26:.03)})
 mat.userData.road=true;mat.name='Conveyor '+kind
 return mat
}
export function solidMaterial(bright=false){
 return bright?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):
   new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48,metalness:.12})
}
export function disposeTree(tree){
 const mats=new Set(),geos=new Set()
 tree.traverse(o=>{
  if(o.material)mats.add(o.material)
  if(o.geometry&&o.geometry!==plane&&!o.geometry.userData.keep)geos.add(o.geometry)
 })
 for(const m of mats){
  if(m.map&&!m.map.userData.keep)m.map.dispose()
  for(const extra of m.userData.maps||[])extra.dispose()
  m.dispose()
 }
 tree.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 for(const g of geos)g.dispose()
 tree.removeFromParent()
}
