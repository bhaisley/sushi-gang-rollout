// Maples, black pines and charred trunks, each a small mold for the Grove.
import * as T from '../vendor/three.module.js'
import {mold} from './peak-land.js'
// A lumpy crown with shared corners, so few triangles look soft.
const lump=(n,w,h)=>{
 const g=new T.SphereGeometry(1,w,h),p=g.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.9+.16*Math.sin(x*5.1+1)*Math.sin(y*4.7+2)*Math.sin(z*5.3+n);p.setXYZ(i,x*k,y*k,z*k)}
 g.computeVertexNormals();return g
}
const tuft=lump(1,7,5),rough=lump(1,6,4)
const maple=(seed,colors,shape=tuft)=>mold(b=>{
 const bark=0x3a2226
 b.rod(bark,[0,-.8,0],[.4,3.4,.1],.5);b.rod(bark,[.4,3,.1],[-2.5,6.2,.8],.3);b.rod(bark,[.4,3.1,.1],[2.7,6.6,-.6],.3);b.rod(bark,[.4,3.2,.1],[.2,7,-2],.26)
 const at=[[0,9,0,2.9,1.7],[-3.3,7.1,1,2.5,1.25],[3.4,7.5,-.7,2.6,1.3],[.8,6.6,3,2.4,1.15],[-.7,7.2,-3.1,2.4,1.2],[1.3,10.6,.3,1.7,1.1]]
 at.forEach(([x,y,z,r,h],i)=>b.mesh(shape,colors[(i+seed)%colors.length],x,y,z,r,h,r,0,i*1.3+seed))
},(x,y,z,n)=>y<5.6&&Math.hypot(x,z)<2.3?1:[.62+.42*(n*.5+.5)+.02*y,.5+.5*(n*.5+.5)+.02*y,.7+.3*n])
export const maples=[maple(0,[0xd8322a,0xe8502c,0xb8222c]),maple(1,[0xf07a2c,0xe2502a,0xf7a03a]),maple(2,[0xa81e34,0xc92c34,0xdb4430])]
export const farMaples=[maple(0,[0xd8322a,0xe8502c,0xb8222c],rough),maple(1,[0xf07a2c,0xe2502a,0xf7a03a],rough),maple(2,[0xa81e34,0xc92c34,0xdb4430],rough)]
const skirt=new T.ConeGeometry(1,1,7,1,true)
export const pine=mold(b=>{
 b.rod(0x2c1d22,[0,-.6,0],[0,9,0],.5)
 for(let i=0;i<4;i++)b.mesh(skirt,i%2?0x24473f:0x1d3b3a,0,3.9+i*3.1,0,3.7*(1-i*.21),4.6,3.7*(1-i*.21),0,i)
},(x,y,z)=>.7+.14*Math.hypot(x,z))
export const snag=mold(b=>{b.rod(0x1d171d,[0,-1,0],[.6,6,.3],.5,true);b.rod(0x1d171d,[.25,2.6,.1],[2.4,5.2,-.6],.24,true);b.rod(0x1d171d,[.3,3.6,.2],[-1.7,6,.9],.2,true)})
export const bush=mold(b=>{for(const [x,y,z,r] of [[0,.9,0,1.3],[1,.7,.4,.95],[-.9,.65,-.3,1]])b.mesh(tuft,0xc43a2c,x,y,z,r,r*.8,r)},(x,y)=>.66+.3*y)
const stone=new T.IcosahedronGeometry(1,1);stone.setIndex([...Array(stone.attributes.position.count).keys()])
for(let i=0,p=stone.attributes.position;i<p.count;i++){const k=.86+.24*Math.abs(Math.sin(p.getX(i)*7.1+p.getY(i)*4.3+p.getZ(i)*9.7));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}
stone.computeVertexNormals()
export const rock=mold(b=>b.mesh(stone,0xffffff,0,.3,0,1,.8,1,.3,.4))
// Six-sided basalt columns in a broken bundle.
const hex=new T.CylinderGeometry(1,1,1,6)
export const columns=mold(b=>{for(let i=0;i<9;i++){const a=i*2.4,r=.62*Math.sqrt(i)*1.5,h=7.5-i*.62+1.3*Math.sin(i*2.7);b.mesh(hex,i%3?0x57505f:0x6d6474,Math.cos(a)*r,h/2-1.5,Math.sin(a)*r,1.02,h,1.02,0,.2)}},(x,y,z,n)=>n>.9?1.25:.6+.05*y)
