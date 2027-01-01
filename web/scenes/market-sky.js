// A hand-painted city on the horizon: four layers of roofs in violet haze.
export function horizon(c,w,h,r){
 const blob=(x,y,q,z,col)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.save();c.translate(x,y);c.scale(q,z);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 // Lit clouds first, so the towers stand in front of them.
 for(let i=0;i<46;i++)blob(r()*w,90+r()*230,120+r()*240,16+r()*34,['#c04fb050','#7a4fd04a','#ff7aa038','#4f58c850'][i%4])
 for(let i=0;i<30;i++)blob(r()*w,330+r()*120,200+r()*200,60+r()*70,'#ff6fb03c')
 const layers=[['#6a3c9a',.42,150,70,0],['#4d2f8a',.5,120,80,.2],['#38257a',.6,104,90,.42],['#261a5c',.74,90,70,.7]]
 for(const [color,level,tall,wide,lit] of layers){
  let x=-20
  while(x<w+20){
   const bw=wide*(.35+r()*.75),top=h*level-tall*r()*(r()<.2?1.5:.8),kind=Math.floor(r()*6)
   c.fillStyle=color;c.fillRect(x,top,bw+1,h-top)
   if(kind===0)for(let k=0;k<3;k++){const q=bw*(.55-k*.13),y=top-k*15;c.beginPath();c.moveTo(x+bw/2-q-9,y);c.quadraticCurveTo(x+bw/2-q*.5,y-4,x+bw/2-q*.55,y-15);c.lineTo(x+bw/2+q*.55,y-15);c.quadraticCurveTo(x+bw/2+q*.5,y-4,x+bw/2+q+9,y);c.fill()}
   if(kind===1){c.fillRect(x+bw*.45,top-46,3,46);c.fillStyle='#ff5a7a';c.fillRect(x+bw*.45-1,top-49,5,5);c.fillStyle=color}
   if(kind===2){c.beginPath();c.ellipse(x+bw/2,top,bw*.32,17,0,Math.PI,0);c.fill()}
   if(kind===3){c.fillRect(x+bw*.2,top-16,bw*.3,16);c.fillRect(x+bw*.62,top-26,bw*.2,26)}
   if(lit)for(let y=top+10;y<h-34;y+=13)for(let a=x+6;a<x+bw-8;a+=11)if(r()<lit*.5){c.globalAlpha=.35+r()*.5;c.fillStyle=['#ffc76a','#ffe0a0','#ff8ac8','#7ae4ff'][Math.floor(r()**1.6*4)];c.fillRect(a,y,5,7);c.globalAlpha=1}
   if(lit>.3&&r()<.34){
    const col=['#ff5ab0','#4fe4ff','#ffb648','#9a7bff'][Math.floor(r()*4)],sy=top+14
    blob(x+bw*.5,sy+28,46,56,col+'70');c.fillStyle='#1a1040';c.fillRect(x+bw*.5-9,sy,18,58);c.fillStyle=col;for(let k=0;k<3;k++)c.fillRect(x+bw*.5-5,sy+6+k*17,10,11)
   }
   x+=bw*(.92+r()*.12)
  }
  // Haze settles between the layers.
  const g=c.createLinearGradient(0,h*level-40,0,h);g.addColorStop(0,'#a04bb000');g.addColorStop(1,lit>.6?'#5a2f8acc':'#c05ab8aa');c.fillStyle=g;c.fillRect(0,h*level-40,w,h)
 }
}
