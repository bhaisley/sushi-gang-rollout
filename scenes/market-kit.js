// Drawing tools for the night market: one neon atlas, one wall atlas, spatial
// batches, soft tubes, steam and pools of light. Everything is made in code.
import * as T from '../vendor/three.module.js'
import {Batch,canvasTexture} from '../sky-paint.js'
import {random,frame,near} from './kit.js'
export const TAU=Math.PI*2
export const plum=0x2a1a4a,night=0x171033,wood=0x8a4b35,dark=0x3b2140,stone=0x5b5480,rust=0xb5523d,
 paper=0xffe9bd,amber=0xffb02e,pinky=0xff4fa0,aqua=0x38e8ff,leaf=0x4fd68a,coral=0xff6a4d,steel=0x8d93b8,gold=0xffc23d
// World position of a spot on the road.
export function at(s,lane=0,h=0,branch=false){
 const p=frame(s,branch,lane,h)
 return [p.x,p.y,p.z]
}
// Yaw which turns an object's front (+z) from a spot towards the road.
export const facing=(x,z,p)=>Math.atan2(p.x-x,p.z-z)
const font='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP","Noto Sans JP","Droid Sans Fallback",sans-serif'
let kanji
// Without a Japanese font every letter is the same empty box. Use English then.
export function japanese(){
 if(kanji!==undefined)return kanji
 const ink=word=>{
  const c=document.createElement('canvas');c.width=c.height=32
  const x=c.getContext('2d',{willReadFrequently:true});x.font='900 26px '+font;x.fillText(word,2,26)
  return x.getImageData(0,0,32,32).data.join()
 }
 return kanji=ink('寿')!==ink('焼')
}
const say=(word,en)=>japanese()?word:en

const W=2048,H=3072
export const cells={}
;['ramen','oden','tako','sushi','yakitori','udon','karaoke','gyoza'].forEach((k,i)=>cells[k]=[i*256,0,256,1024])
;['bowl','fish','balls','sticks'].forEach((k,i)=>cells[k]=[i*512,1024,512,512])
;['open','market','tea','arrows'].forEach((k,i)=>cells[k]=[i*512,1536,512,256])
;['vend','shop','shelf','menu','screen','shutter'].forEach((k,i)=>cells[k]=[i*256,1792,256,256])
;['slurp','octo','tuna','roll'].forEach((k,i)=>cells[k]=[i%2*1024,2048+(i>>1)*512,1024,512])

function neonAtlas(){
 return canvasTexture(W,H,(c)=>{
  const r=random(91)
  c.fillStyle='#120b28';c.fillRect(0,0,W,H)
  c.lineCap=c.lineJoin='round'
  const cell=(k,draw)=>{const [x,y,w,h]=cells[k];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()}
  // A bent glass tube: wide glow, colour, then the hot white core.
  const tube=(color,path,width=16)=>{
   for(const [w,a,col] of [[3.1,.16,color],[2,.3,color],[1,1,color],[.36,1,'#fffbe8']]){
    c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=width*w;c.beginPath();path();c.stroke()
   }
   c.globalAlpha=1
  }
  const round=(x,y,w,h,q)=>{c.moveTo(x+q,y);c.arcTo(x+w,y,x+w,y+h,q);c.arcTo(x+w,y+h,x,y+h,q);c.arcTo(x,y+h,x,y,q);c.arcTo(x,y,x+w,y,q)}
  const text=(word,x,y,size,color,width)=>{
   c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px '+font
   for(const [w,a,col] of [[.2,.2,color],[.13,.4,color]]){c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=size*w;c.strokeText(word,x,y,width)}
   c.globalAlpha=1;c.strokeStyle=c.fillStyle=color;c.lineWidth=size*.07;c.strokeText(word,x,y,width);c.fillText(word,x,y,width)
   c.strokeStyle=c.fillStyle='#fff8e4';c.lineWidth=size*.012;c.fillText(word,x,y,width)
  }
  const tall=(k,word,en,color,border,bg)=>cell(k,(w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   tube(border,()=>round(22,22,w-44,h-44,34),9)
   const letters=[...say(word,en)],step=(h-130)/letters.length,size=Math.min(176,step*.94)
   letters.forEach((a,i)=>{
    const y=65+step*(i+.5)
    c.save();c.translate(w/2,y)
    if(a==='ー')c.rotate(Math.PI/2)
    text(a,0,0,size,color);c.restore()
   })
  })
  tall('ramen','ラーメン','RAMEN','#ff4a3d','#ffb02e','#2a0c22')
  tall('oden','おでん','ODEN','#ffb02e','#ff4fa0','#2b1420')
  tall('tako','たこ焼き','TAKO','#ff4fa0','#38e8ff','#1c0d33')
  tall('sushi','寿司','SUSHI','#38e8ff','#ff4fa0','#0a1838')
  tall('yakitori','焼き鳥','YAKI','#ff7a2e','#ffe06b','#2b1016')
  tall('udon','うどん','UDON','#6dffb0','#38e8ff','#08242c')
  tall('karaoke','カラオケ','SING','#c08bff','#ff4fa0','#1a0c38')
  tall('gyoza','餃子','GYOZA','#ffe06b','#ff4a3d','#2c1120')
  const icon=(k,bg,ring,draw)=>cell(k,(w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   tube(ring,()=>round(26,26,w-52,h-52,70),12);draw()
  })
  icon('bowl','#260b2b','#38e8ff',()=>{
   tube('#ff4a3d',()=>{c.moveTo(96,250);c.lineTo(416,250);c.bezierCurveTo(408,350,350,392,318,402);c.lineTo(194,402);c.bezierCurveTo(162,392,104,350,96,250)},20)
   for(let i=0;i<3;i++)tube('#ffe06b',()=>{const x=150+i*66;c.moveTo(x,240);c.bezierCurveTo(x-30,200,x+46,190,x+14,150)},13)
   tube('#ffb02e',()=>{c.moveTo(300,236);c.lineTo(430,86);c.moveTo(336,236);c.lineTo(452,112)},12)
  })
  icon('fish','#08183a','#ff4fa0',()=>{
   tube('#38e8ff',()=>{c.moveTo(90,256);c.bezierCurveTo(160,130,300,140,352,246);c.lineTo(430,170);c.lineTo(420,256);c.lineTo(430,342);c.lineTo(352,266);c.bezierCurveTo(300,372,160,382,90,256)},18)
   tube('#ffe06b',()=>{c.moveTo(190,236);c.arc(174,236,16,0,TAU)},12)
   tube('#ff7ac0',()=>{for(const x of [230,274]){c.moveTo(x,196);c.quadraticCurveTo(x+34,256,x,316)}},11)
  })
  icon('balls','#2a0c1c','#ffb02e',()=>{
   tube('#ffe9bd',()=>{c.moveTo(96,416);c.lineTo(420,92)},11)
   ;[[176,336],[256,256],[336,176]].forEach(([x,y],i)=>tube(['#ff4fa0','#ffb02e','#6dffb0'][i],()=>{c.moveTo(x+58,y);c.arc(x,y,58,0,TAU)},19))
  })
  icon('sticks','#150d3c','#6dffb0',()=>{
   tube('#ff6a4d',()=>{c.moveTo(130,262);c.bezierCurveTo(150,170,340,150,388,250);c.bezierCurveTo(340,290,190,300,130,262)},18)
   tube('#fff3d5',()=>round(150,290,214,92,40),16)
   tube('#ffb02e',()=>{c.moveTo(120,110);c.lineTo(420,172);c.moveTo(110,160);c.lineTo(420,212)},12)
  })
  const wide=(k,word,color,border,bg)=>cell(k,(w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);tube(border,()=>round(20,20,w-40,h-40,40),9)
   text(word,w/2,h/2+4,136,color,w-100)
  })
  wide('open',say('営業中','OPEN'),'#6dffb0','#ff4fa0','#0c2030')
  wide('market',say('夜市','MARKET'),'#ffe06b','#ff4a3d','#32102a')
  wide('tea',say('お茶','TEA'),'#38e8ff','#6dffb0','#0b2230')
  cell('arrows',(w,h)=>{
   c.fillStyle='#1d0d33';c.fillRect(0,0,w,h)
   for(let i=0;i<4;i++)tube(i%2?'#ff4fa0':'#ffb02e',()=>{const x=70+i*104;c.moveTo(x,56);c.lineTo(x+66,128);c.lineTo(x,200)},18)
  })
  // Lit cabinets and shop fronts.
  cell('vend',(w,h)=>{
   c.fillStyle='#e9f6ff';c.fillRect(0,0,w,h);c.fillStyle='#ff4a66';c.fillRect(0,0,w,34)
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const x=14+i*33,y=46+j*48;c.fillStyle=['#ff6a4d','#2bb8e0','#ffc23d','#4fc97a','#b06bff'][(i+j*2)%5]
    c.fillRect(x,y+8,22,30);c.fillRect(x+6,y,10,9);c.fillStyle='#ffffffb0';c.fillRect(x+3,y+12,4,20)
   }
   c.fillStyle='#23355c';c.fillRect(0,192,w,64);c.fillStyle='#0c1228';c.fillRect(30,206,120,34);c.fillStyle='#7dffb8';c.fillRect(182,204,50,16)
  })
  cell('shop',(w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffdc8a');g.addColorStop(1,'#f0803c');c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#8c3a2c';c.fillRect(0,92,w,7);c.fillRect(0,150,w,7)
   for(let i=0;i<12;i++){c.fillStyle=['#a83238','#fff0cf','#2f6a7a','#d8952f'][i%4];c.fillRect(8+i*21,62+(i%3)*5,14,30-(i%3)*5);c.fillRect(10+i*21,124,13,26)}
   c.fillStyle='#4a1f2c';c.fillRect(0,206,w,50);c.fillStyle='#3a1830'
   for(const x of [54,182]){c.beginPath();c.arc(x,148,19,0,TAU);c.fill();c.fillRect(x-26,168,52,40)}
   c.fillStyle='#ffffff50';c.fillRect(0,0,w,8)
   c.fillStyle='#5b2638';for(const x of [0,84,168,249])c.fillRect(x,0,7,h)
  })
  cell('shelf',(w,h)=>{
   c.fillStyle='#4de0e6';c.fillRect(0,0,w,h)
   for(let j=0;j<4;j++){c.fillStyle='#e7ffff';c.fillRect(0,56+j*56,w,6)
    for(let i=0;i<15;i++){c.fillStyle=['#ff5278','#ffffff','#2a4fb0','#ffd34d','#3a9a6a'][Math.floor(r()*5)];const t=18+r()*24;c.fillRect(5+i*17,56+j*56-t,12,t)}}
   c.fillStyle='#173a5a';for(const x of [0,122,248])c.fillRect(x,0,8,h)
  })
  cell('menu',(w,h)=>{
   c.fillStyle='#ffedc4';c.fillRect(0,0,w,h);c.fillStyle='#c5303a';c.fillRect(0,0,w,46)
   for(let i=0;i<5;i++){c.fillStyle='#5a2436';for(let j=0;j<5;j++)c.fillRect(26+i*44,66+j*34,24,20+(i*j%3)*4)}
  })
  cell('screen',(w,h)=>{
   const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ff6ac0');g.addColorStop(1,'#5a4bff');c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#fff6e0';c.beginPath();c.ellipse(128,150,74,62,0,0,TAU);c.fill();c.beginPath();c.moveTo(62,120);c.lineTo(70,54);c.lineTo(118,94);c.moveTo(194,120);c.lineTo(186,54);c.lineTo(138,94);c.fill()
   c.fillStyle='#3a1840';for(const x of [100,156]){c.beginPath();c.arc(x,142,10,0,TAU);c.fill()}
   c.fillStyle='#ff5278';c.beginPath();c.arc(128,164,8,0,TAU);c.fill()
  })
  cell('shutter',(w,h)=>{
   c.fillStyle='#3f3a78';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=18){c.fillStyle='#565099';c.fillRect(0,y,w,8)}
   c.fillStyle='#ff6ab4';c.font='italic 900 72px "Arial Black",Arial';c.textAlign='center';c.fillText('ROLL',128,120);c.fillStyle='#63e8ff';c.fillText('OUT',128,196)
  })
  c.fillStyle='#fff';c.fillRect(1536,1792,256,256)
  // Four rooftop posters.
  const poster=(k,a,b,draw)=>cell(k,(w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)
   c.save();c.translate(w*.7,h*1.05);c.fillStyle='#ffffff26'
   for(let i=0;i<24;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,1100,i*TAU/24,(i+1)*TAU/24);c.fill()}
   c.restore();draw(w,h);c.strokeStyle='#fff3d5';c.lineWidth=16;c.strokeRect(8,8,w-16,h-16)
  })
  const shout=(word,x,y,size,col,edge,w)=>{
   c.save();c.translate(x,y);c.rotate(-.07);c.textAlign='left';c.textBaseline='middle';c.font='italic 1000 '+size+'px "Arial Black",Arial,sans-serif'
   c.strokeStyle=edge;c.lineWidth=size*.2;c.strokeText(word,0,0,w);c.fillStyle=col;c.fillText(word,0,0,w);c.restore()
  }
  const disc=(x,y,q,z,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,q,z,0,0,TAU);c.fill()}
  poster('slurp','#ff4d8d','#ff9a3d',()=>{
   disc(740,330,216,64,'#8f1f38');disc(740,318,190,48,'#ffc861')
   for(let i=0;i<7;i++){c.strokeStyle=i%2?'#ffeaa0':'#ffd66b';c.lineWidth=14;c.beginPath();c.moveTo(640+i*26,320);c.bezierCurveTo(620+i*26,200,760+i*10,170,720+i*14,60);c.stroke()}
   disc(842,316,44,26,'#fff8e8');disc(842,314,22,14,'#ff9d2e')
   c.fillStyle='#d92b43';c.beginPath();c.moveTo(524,330);c.bezierCurveTo(540,470,660,500,740,500);c.bezierCurveTo(820,500,940,470,956,330);c.bezierCurveTo(900,410,580,410,524,330);c.fill()
   shout('SLURP!',46,180,150,'#fff6da','#7a1445',500);shout('NOODLE BAR',56,338,66,'#ffe06b','#7a1445',420)
  })
  poster('octo','#31c4d8','#3a55d9',()=>{
   for(let i=0;i<6;i++){c.strokeStyle='#ff6a5a';c.lineWidth=44;c.beginPath();c.moveTo(740,330);c.bezierCurveTo(600+i*56,420,520+i*80,380,540+i*80,500);c.stroke()}
   disc(740,230,150,160,'#ff7d68');disc(690,236,38,44,'#fff');disc(794,236,38,44,'#fff');disc(700,244,18,24,'#2a1440');disc(784,244,18,24,'#2a1440');disc(742,300,26,18,'#8c2340')
   c.fillStyle='#fff';c.fillRect(600,120,280,36);c.fillStyle='#ff4a3d';disc(740,138,18,18,'#ff4a3d')
   shout('TAKO',52,170,160,'#fff6da','#1b2470',480);shout('BALL CLUB',60,330,78,'#ffe06b','#1b2470',430)
  })
  poster('tuna','#7a3df0','#e0418f',()=>{
   c.fillStyle='#fff8ec';c.beginPath();c.ellipse(740,360,200,86,0,0,TAU);c.fill()
   c.fillStyle='#f23a58';c.beginPath();c.ellipse(740,278,236,92,-.08,0,TAU);c.fill();c.fillRect(530,280,420,50)
   c.strokeStyle='#ffb3bd';c.lineWidth=13;for(let i=0;i<5;i++){c.beginPath();c.moveTo(580+i*74,330);c.quadraticCurveTo(620+i*74,262,600+i*74,212);c.stroke()}
   shout('FRESH',50,166,140,'#fff6da','#35105e',480);shout('FAST FISH',56,326,84,'#7dffe0','#35105e',450)
  })
  poster('roll','#ff8a2e','#e8304d',()=>{
   disc(744,270,190,190,'#12283a');disc(744,270,162,162,'#fff8ec');disc(744,270,76,76,'#ff6a4d');disc(714,250,30,30,'#6fd06a');disc(780,290,30,30,'#ffd34d')
   shout('KEEP',54,160,150,'#fff6da','#5e1030',460);shout('ROLLING',54,330,112,'#ffe06b','#5e1030',470)
  })
 })
}
// Eight house fronts side by side. They repeat upwards every eight floors.
// The second canvas holds only the light which comes out of the windows.
function wallAtlas(){
 const glow=document.createElement('canvas');glow.width=2048;glow.height=1024
 const e=glow.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,2048,1024)
 const map=canvasTexture(2048,1024,c=>{
  const r=random(1207)
  const base=['#4b4684','#8a4a80','#2f6f86','#86503f','#a0463f','#3f3f92','#6b5a8e','#3d5f78']
  const warm=['#ffb648','#ffcf73','#ff9a3a','#ffe0a0'],cool=['#4fe0ff','#7ab0ff','#ff6ab8','#b98bff']
  for(let k=0;k<8;k++){
   const X=k*256
   c.fillStyle=base[k];c.fillRect(X,0,256,1024)
   for(let i=0;i<1500;i++){c.fillStyle=r()<.5?'#ffffff0c':'#00001012';c.fillRect(X+r()*250,r()*1024,2+r()*6,2+r()*9)}
   if(k===4)for(let y=0;y<1024;y+=10){c.fillStyle='#5c2434';c.fillRect(X,y,256,1.6);for(let x=(y/10%2)*11;x<256;x+=22)c.fillRect(X+x,y,1.6,10)}
   if(k===3)for(let x=0;x<256;x+=16){c.fillStyle='#4c2a2e70';c.fillRect(X+x,0,3,1024)}
   for(let f=0;f<8;f++){
    const y=f*128
    c.fillStyle='#14102c60';c.fillRect(X,y+118,256,10);c.fillStyle='#ffffff26';c.fillRect(X,y+113,256,5)
    const n=[4,3,2,4,4,5,3,3][k],gap=[20,26,14,12,24,8,18,20][k],wide=(228-gap*(n-1))/n,top=[30,26,40,24,26,18,22,34][k],tall=[66,74,48,84,76,92,72,62][k]
    for(let i=0;i<n;i++){
     const x=X+14+i*(wide+gap),on=r()<(k===5?.36:.42),col=(r()<(k===2||k===5?.3:.82)?warm:cool)[Math.floor(r()*4)]
     c.fillStyle='#1a1338';c.fillRect(x-4,y+top-4,wide+8,tall+8)
     c.fillStyle=on?col:'#2c2b63';c.fillRect(x,y+top,wide,tall)
     const lit=(color,a,b,w,h)=>{c.fillStyle=color;c.fillRect(a,b,w,h);e.fillStyle=color;e.fillRect(a,b,w,h)}
     if(on){
      const g=e.createLinearGradient(0,y+top,0,y+top+tall);g.addColorStop(0,col);g.addColorStop(1,'#7a3030');e.fillStyle=g;e.fillRect(x,y+top,wide,tall)
      // Someone is home: curtains, plants, lamps, a cat.
      const what=Math.floor(r()*6)
      if(what===0){lit('#8c2f4a',x,y+top,wide*.22,tall);lit('#8c2f4a',x+wide*.78,y+top,wide*.22,tall)}
      if(what===1){lit('#3a1d3c',x+wide*.3,y+top+tall*.5,wide*.34,tall*.5);lit('#3a1d3c',x+wide*.38,y+top+tall*.3,wide*.18,tall*.22)}
      if(what===2)lit('#fff6da',x+wide*.35,y+top,wide*.3,tall*.24)
      if(what===3)for(let q=0;q<5;q++)lit('#a8502e',x,y+top+q*tall/5,wide,3)
     }else{c.fillStyle='#4a4f9a';c.beginPath();c.moveTo(x,y+top);c.lineTo(x+wide*.6,y+top);c.lineTo(x,y+top+tall*.7);c.fill()}
     lit('#231843',x+wide/2-2,y+top,4,tall);if(tall>60)lit('#231843',x,y+top+tall*.42,wide,4)
     c.fillStyle='#ffffff38';c.fillRect(x-7,y+top+tall+5,wide+14,5)
    }
    if(k===6){c.fillStyle='#3a3068';c.fillRect(X+6,y+84,244,32);for(let x=10;x<246;x+=12){c.fillStyle='#8c82c4';c.fillRect(X+x,y+84,3,32)}e.fillStyle='#000';e.fillRect(X+6,y+84,244,34)}
   }
   c.fillStyle='#181232';c.fillRect(X,0,5,1024);c.fillRect(X+251,0,5,1024)
  }
 })
 const light=new T.CanvasTexture(glow)
 light.colorSpace=T.SRGBColorSpace;light.wrapS=light.wrapT=T.RepeatWrapping;light.anisotropy=4
 return [map,light]
}
const band=new T.LatheGeometry([new T.Vector2(1.02,-.36),new T.Vector2(1.08,0),new T.Vector2(1.02,.36)],10)
const bar=new T.CylinderGeometry(1,1,1,5),drum=new T.CylinderGeometry(1,1,1,36),ball=new T.SphereGeometry(1,22,14),spike=new T.ConeGeometry(1,1,6),axis=new T.Vector3(0,1,0),dir=new T.Vector3(),turn=new T.Quaternion()
// Thin parts get fewer corners than the shared toy shapes, giant ones more.
export class Toy extends Batch{
 ring(c,x,y,z,r,h){this.mesh(band,c,x,y,z,r,h,r)}
 cyl(c,x,y,z,r,h,a=0,b=0,d=0){r<1.3?this.mesh(bar,c,x,y,z,r,h,r,a,b,d):r>7?this.mesh(drum,c,x,y,z,r,h,r,a,b,d):super.cyl(c,x,y,z,r,h,a,b,d)}
 oval(c,x,y,z,r,ry=r,rz=r,...a){const q=Math.max(r,ry,rz);q<1.3?this.dot(c,x,y,z,r,ry,rz,...a):q>4.5?this.mesh(ball,c,x,y,z,r,ry,rz,...a):super.oval(c,x,y,z,r,ry,rz,...a)}
 rod(c,a,b,r,point=false){
  if(r>1.3)return super.rod(c,a,b,r,point)
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=dir.length();if(l<1e-5)return
  this.mesh(point?spike:bar,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,0,0,0,turn.setFromUnitVectors(axis,dir.divideScalar(l)))
 }
}
// Unlit batch. Solid parts use the white corner of the atlas, cards a picture.
export class Neon extends Toy{
 blank(n){for(let i=n;i<this.uv.length;i+=2){this.uv[i]=1664/W;this.uv[i+1]=1-1920/H}}
 mesh(...a){const n=this.uv.length;super.mesh(...a);this.blank(n)}
 quad(...a){const n=this.uv.length;super.quad(...a);this.blank(n)}
 // Paper lit from inside: pale in the belly, deep at both ends, with ribs.
 lamp(c,x,y,z,r,h=r*1.2){
  const n=10,rows=[[-1,.34,.5],[-.72,.78,.72],[-.25,1,1.15],[.25,1,1.15],[.72,.78,.8],[1,.34,.5]],i0=this.p.length/3,u0=this.uv.length
  for(const [v,q,k] of rows)for(let j=0;j<n;j++){
   const a=j/n*TAU,e=Math.cos(a),f=Math.sin(a)
   A.set(x+e*q*r,y+v*h,z+f*q*r).applyMatrix4(this.base);this.p.push(A.x,A.y,A.z);this.n.push(e,0,f);this.uv.push(0,0)
   tint.set(c);if(k>1)tint.lerp(hot,.34);tint.multiplyScalar(Math.min(1,k)*(j%2?1:.84));this.c.push(tint.r,tint.g,tint.b)
  }
  for(let i=0;i<5;i++)for(let j=0;j<n;j++){const a=i0+i*n+j,b=i0+i*n+(j+1)%n;this.indices.push(a,a+n,b,b,a+n,b+n)}
  this.blank(u0)
 }
 card(name,x,y,z,w,h,yaw=0,tint=0xffffff){
  const c=Math.cos(yaw)*w/2,s=Math.sin(yaw)*w/2,n=this.uv.length,[u,v,cw,ch]=cells[name]
  super.quad(tint,[x-c,y-h/2,z+s],[x+c,y-h/2,z-s],[x+c,y+h/2,z-s],[x-c,y+h/2,z+s])
  const a=(u+3)/W,b=(u+cw-3)/W,lo=1-(v+ch-3)/H,hi=1-(v+3)/H
  this.uv.splice(n,8,a,lo,b,lo,b,hi,a,hi)
 }
}
// Copy a finished little model into a batch.
export function stamp(to,from,x,y,z,yaw=0,k=1,tilt=0){
 const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,0,'YXZ')),m=new T.Matrix4().makeRotationFromQuaternion(q).elements
 const {p,n,c,uv,indices}=from,i0=to.p.length/3
 for(let i=0;i<p.length;i+=3){
  const a=p[i]*k,b=p[i+1]*k,d=p[i+2]*k,e=n[i],f=n[i+1],g=n[i+2]
  to.p.push(m[0]*a+m[4]*b+m[8]*d+x,m[1]*a+m[5]*b+m[9]*d+y,m[2]*a+m[6]*b+m[10]*d+z)
  to.n.push(m[0]*e+m[4]*f+m[8]*g,m[1]*e+m[5]*f+m[9]*g,m[2]*e+m[6]*f+m[10]*g)
  to.c.push(c[i],c[i+1],c[i+2])
 }
 for(const v of uv)to.uv.push(v)
 for(const i of indices)to.indices.push(i+i0)
}
const hot=new T.Color(0xfff0b0),A=new T.Vector3(),B=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),S=new T.Vector3(),tint=new T.Color()
// A soft tube along points [x,y,z] in world space. radius(t) and color(t,angle)
// may be functions; up(t) keeps angle 0 on one side, for bellies and backs.
export function hose(b,points,radius,color,sides=7,up=null){
 const n=points.length,at=b.p.length/3
 const R=typeof radius==='function'?radius:()=>radius,C=typeof color==='function'?color:()=>color
 const rim=[b.uv.length]
 for(let i=0;i<n;i++){
  const t=i/(n-1)
  A.fromArray(points[Math.max(0,i-1)]);B.fromArray(points[Math.min(n-1,i+1)]);F.copy(B).sub(A).normalize()
  if(up)N.fromArray(up(t));else if(!i)N.set(Math.abs(F.y)>.8?1:0,Math.abs(F.y)>.8?0:1,0)
  N.addScaledVector(F,-N.dot(F)).normalize();S.crossVectors(F,N)
  const r=R(t),[x,y,z]=points[i]
  for(let j=0;j<=sides;j++){
   const a=j/sides*TAU,c=Math.cos(a),s=Math.sin(a),e=[N.x*c+S.x*s,N.y*c+S.y*s,N.z*c+S.z*s]
   b.p.push(x+e[0]*r,y+e[1]*r,z+e[2]*r);b.n.push(...e);tint.set(C(t,a));b.c.push(tint.r,tint.g,tint.b);b.uv.push(j/sides,t*n/4)
   if(i<n-1&&j<sides){const k=at+i*(sides+1)+j;b.indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)}
  }
 }
 b.blank?.(rim[0])
}
export function bezier(a,b,c,d,n){
 const out=[]
 for(let i=0;i<=n;i++){const t=i/n,u=1-t;out.push(a.map((v,k)=>v*u*u*u+3*b[k]*u*u*t+3*c[k]*u*t*t+d[k]*t*t*t))}
 return out
}
export function smoothLine(points,n){
 return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))).getPoints(n).map(p=>p.toArray())
}
// Batches by material and square tile. Stalls and bits are small enough to
// disappear in the distance.
export function makeCity(stage){
 const neon=new T.MeshBasicMaterial({map:neonAtlas(),vertexColors:true,side:T.DoubleSide})
 neon.color.multiplyScalar(1.5)
 const [map,light]=wallAtlas()
 const wall=new T.MeshStandardMaterial({map,vertexColors:true,emissiveMap:light,emissive:0xffffff,emissiveIntensity:1,roughness:.6,metalness:.05})
 wall.userData.maps=[light]
 // The vertex colour also dims the windows, so far blocks stay calm.
 wall.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor.rgb*vColor.rgb;')}
 const kinds={toy:[stage.toy,Toy,290],neon:[neon,Neon,290],wall:[wall,Batch,290],stall:[stage.toy,Toy,150,160],bits:[stage.toy,Toy,180,150]}
 const tiles=new Map()
 const city={stage,light:neon,shade:new Toy(stage.root,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})),halo:[],steam:[],pools:[],lamps:stage.root.userData.lanterns=[],taken:[]}
 for(const [kind,[material,Type,size]] of Object.entries(kinds))city[kind]=(x,y,z,yaw)=>{
  // Two numbers pick the tile, four also move the origin there.
  const pick=z===undefined
  if(pick)z=y
  const key=kind+Math.floor((x+35)/size)+','+Math.floor((z+5)/size)
  if(!tiles.has(key))tiles.set(key,[kind,new Type(stage.root,material)])
  const b=tiles.get(key)[1]
  return pick?b:b.origin(x,y,z,yaw||0)
 }
 // Shadows are drawn every frame, so plain boxes throw them for everything.
 city.cast=(x,y,z,yaw,w,h,d)=>city.shade.origin(x,y,z,yaw).box(0,0,h/2,0,w,h,d)
 city.finish=()=>{
  const small=[]
  city.shade.finish('Shadow blocks').receiveShadow=false
  for(const [kind,b] of tiles.values()){
   const o=b.finish('Market '+kind,false),range=kinds[kind][3]
   if(o)o.updateMatrixWorld()
   if(o&&range){near(stage,o,range);small.push(o)}
  }
  // Three or four small screens show less of the distant clutter.
  let players=1
  stage.updates.push((t,g)=>{players=g?.cfg?.players||1})
  stage.views.push(camera=>{
   if(players>2)for(const o of small)if(o.visible){const s=o.geometry.boundingSphere;o.visible=s.center.distanceTo(camera.position)<s.radius+50}
  })
 }
 return city
}
// Rising puffs, moved entirely on the graphics card. points [x,y,z,size]
export function steam(stage,points,puffs=5){
 const map=canvasTexture(128,128,(c,w,h)=>{
  const r=random(7)
  for(let i=0;i<26;i++){
   const x=34+r()*60,y=34+r()*60,q=14+r()*20,g=c.createRadialGradient(x,y,0,x,y,q)
   g.addColorStop(0,'#ffffff2c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
 })
 const time={value:0},m=new T.MeshBasicMaterial({map,color:0xd9c2ff,transparent:true,depthWrite:false,opacity:.55,fog:false})
 m.onBeforeCompile=shader=>{
  shader.uniforms.time=time
  shader.vertexShader='uniform float time;attribute vec4 puff;varying float vAge;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   float age=fract(time*.17+puff.x);vAge=age;
   float size=puff.y*(.5+1.5*age),turn=puff.z*6.28+time*.25*(puff.z-.5);
   vec3 at=vec3(instanceMatrix[3])+vec3(sin(time*.6+puff.z*9.)*age*puff.y*.5,age*puff.y*2.6,cos(time*.5+puff.z*7.)*age*puff.y*.4);
   vec4 mvPosition=viewMatrix*vec4(at,1.);
   mvPosition.xy+=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*transformed.xy*size;
   gl_Position=projectionMatrix*mvPosition;`)
  shader.fragmentShader='varying float vAge;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=sin(min(1.,vAge*1.02)*3.1415);\n#include <opaque_fragment>')
 }
 const g=new T.PlaneGeometry(1,1),count=points.length*puffs,o=new T.InstancedMesh(g,m,count),seed=new Float32Array(count*4),x=new T.Matrix4(),r=random(19)
 points.forEach((p,i)=>{for(let j=0;j<puffs;j++){const k=i*puffs+j;o.setMatrixAt(k,x.makeTranslation(p[0],p[1],p[2]));seed.set([j/puffs+r()*.1,p[3],r(),0],k*4)}})
 g.setAttribute('puff',new T.InstancedBufferAttribute(seed,4))
 o.name='Steam';o.userData.effects=true;o.frustumCulled=false;o.renderOrder=925;o.matrixAutoUpdate=false;stage.root.add(o)
 stage.updates.push(t=>{time.value=t})
}
// One sheet of soft lights around lamps and neon. They shrink with distance.
export function glows(stage,points,strength=.34){
 const map=canvasTexture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffff90');g.addColorStop(.5,'#ffffff24');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:strength,blending:T.AdditiveBlending,fog:false})
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   float size=length(instanceMatrix[0].xyz);
   mvPosition.xy+=transformed.xy*size*(1.-smoothstep(120.+size*3.,300.+size*3.,-mvPosition.z));
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,points.length),x=new T.Matrix4(),k=new T.Color()
 points.forEach(([a,b,c,size,tone],i)=>{o.setMatrixAt(i,x.makeScale(size,size,size).setPosition(a,b,c));o.setColorAt(i,k.set(tone))})
 o.name='Halos';o.frustumCulled=false;o.renderOrder=930;o.matrixAutoUpdate=false;stage.root.add(o)
}
// Coloured light lying on wet ground. [x,y,z,width,length,yaw,colour]
export function pools(stage,list){
 const map=canvasTexture(128,128,(c,w)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffffd0');g.addColorStop(.35,'#ffffff70');g.addColorStop(.7,'#ffffff1c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,w)
 })
 const m=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,opacity:.5,blending:T.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-4})
 const tiles=new Map()
 for(const [x,y,z,w,l,yaw,col] of list){
  const key=Math.floor(x/190)+','+Math.floor(z/190)
  if(!tiles.has(key))tiles.set(key,new Batch(stage.root,m))
  tiles.get(key).origin(x,y,z,yaw).quad(col,[-w/2,0,l/2],[w/2,0,l/2],[w/2,0,-l/2],[-w/2,0,-l/2])
 }
 for(const b of tiles.values()){const o=b.finish('Pools',false);o.renderOrder=2;o.updateMatrixWorld();near(stage,o,260)}
}
