// Sakura Shrine. A climb through hundreds of red gates, one coil around the
// pagoda, another the other way around the old cherry tree, and a hop across
// the stepping stones of the koi pond.
import {basis,clamp,line,spline,beside} from '../course-kit.js'
const X=[1,0,0],back=[0,0,-1]
const fork=[192,51,-206],merge=[52,66,-350]
// A level-headed spiral: it turns by `turn` radians over `length` metres while
// it drops, and eases in and out so that no wheel feels where the bend begins.
// Left is positive. Returns the piece of road and the place where it ends.
function coil(p,a0,{length,turn,drop,bank,ease=46}){
 const n=2048,d=length/n,rows=[],ramp=s=>clamp(Math.min(s,length-s)/ease,0,1),full=length-ease
 let [x,y,z]=p,a=a0
 for(let i=0;i<=n;i++){
  rows.push([x,y,z,a])
  const k=ramp((i+.5)*d)/full*d,b=a+turn*k/2
  x+=Math.sin(b)*d;z+=Math.cos(b)*d;y-=drop*k;a+=turn*k
 }
 const piece=t=>{
  const u=t*n,i=Math.min(n-1,Math.floor(u)),q=rows[i].map((v,k)=>v+(rows[i+1][k]-v)*(u-i)),k=ramp(t*length)
  return basis(q.slice(0,3),[Math.sin(q[3]),-drop*k/full,Math.cos(q[3])],bank*k)
 }
 return {piece,end:rows[n].slice(0,3),f:[Math.sin(a),0,Math.cos(a)],a}
}
const ahead=(c,d)=>c.end.map((v,k)=>v+c.f[k]*d)
const east=[22,66,-350]
const pagoda=coil(east,-Math.PI/2,{length:526,turn:8.7,drop:23,bank:-.2})
const gap=ahead(pagoda,30)
const tree=coil(gap,pagoda.a,{length:526,turn:-8.7,drop:23,bank:.2})
export default {
 id:'sakura',
 name:'Sakura Shrine',
 place:'Cherry blossom morning',
 blurb:'Climb through a thousand red gates, coil around the old cherry tree and hop across the koi pond.',
 cut:'Bamboo',main:'Shrine',cutArea:'Bamboo grove',
 cutHint:'Dodge the temple bell!',loopHint:'Loop · hold {gas}',finalHint:'Back to the picnic!',
 hints:[
  [['spiral',-50],['spiral',50],'Long bend! Tap {brake} to drift'],
  [['pond',-20],['pond',200],'Stepping stones · press {check} to spin!']
 ],
 sections:[
  {id:'start',name:'Picnic lane',step:12,pieces:[line([0,14,235],[84,14,235])]},
  {id:'torii',name:'Thousand gates',pieces:spline([[84,14,235],[176,17,196,-.2],[168,22,118,-.14],[108,27,78,.04],[92,32,18,.2],[146,38,-22,.04],[198,44,-62,-.2],[192,49,-134,-.04],[192,50,-166]],X,back)},
  {id:'exit',name:'Fox crossing',step:12,pieces:[line([192,50,-166],fork)]},
  {id:'fork',name:'Shrine steps',pieces:spline([beside(fork,back,-4.8),[194,65,-290,-.2],[142,71,-352,-.24],beside(merge,[-1,0,0],-4.8)],back,[-1,0,0])},
  {id:'join',name:'Incense bridge',pieces:[line(merge,east)]},
  {id:'spiral',name:'Pagoda coil',pieces:[pagoda.piece]},
  {id:'link',name:'Wind chimes',step:12,pieces:[line(pagoda.end,gap)]},
  {id:'tree',name:'Old cherry tree',pieces:[tree.piece]},
  {id:'pond',name:'Koi pond',pieces:spline([tree.end,[-112,18,-92,-.08],[-180,17,-36,-.16],[-208,16,58,-.1],[-200,15,150]],tree.f,[.25,0,1])},
  {id:'home',name:'Blossom bend',pieces:[...spline([[-200,15,150],[-164,14,216,-.2],[-84,14,235]],[.25,0,1],X),line([-84,14,235],[0,14,235])]}
 ],
 low:{pieces:spline([beside(fork,back,7),[168,47,-260,-.12],[126,54,-316,-.14],beside(merge,[-1,0,0],7)],back,[-1,0,0])},
 late:M=>M.spiral,
 open:M=>[[M.fork,M.join],[M.spiral+30,M.pond+20],[M.pond+30,M.home]],
 // metre, lane, width, branch, length
 boosts:M=>[
  [62,0,18,false,8],[M.torii+150,4,6,false,9],[M.torii+290,-4,6,false,9],[M.exit+6,0,18,false,7],
  [M.fork+70,-4,6,false,9],[M.fork+180,4,6,false,8],[M.spiral+110,4.2,6,false,9],[M.spiral+330,-4,6,false,9],
  [M.link+8,0,12,false,8],[M.tree+150,-4.2,6,false,9],[M.tree+380,4,6,false,9],
  [M.pond+14,0,12,false,8],[M.home+40,4,6,false,8],[M.length-98,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 // metre, branch, swing, speed
 hazards:M=>[
  [M.fork+82,true,3.2,1.5],[M.fork+150,true,3,1.9],
  [M.torii+206,false,6.2,1.3],[M.spiral+220,false,6.4,1.5],[M.spiral+430,false,6.4,1.7],[M.tree+260,false,6.4,1.6],
  [M.home+70,false,6.4,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.tree+440,-2,8],[M.pond+44,0,11],[M.pond+146,1,11],[M.pond+248,0,11]],
 pickups:M=>[
  [44,-2],[M.torii+60,3],[M.torii+120,-3],[M.torii+240,2],[M.torii+330,-2],[M.exit+34,0],
  [M.fork+52,-1],[M.fork+130,3],[M.fork+210,-2],[M.fork+112,0,true],[M.fork+190,0,true],[M.join+20,3],
  [M.spiral+70,-3],[M.spiral+180,3],[M.spiral+290,0],[M.spiral+470,-3],[M.tree+80,3],[M.tree+210,-3],[M.tree+330,0],
  [M.pond+24,-3],[M.pond+130,3],[M.pond+232,-2],[M.home+100,2],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [27,2.3],[56,-6],[M.torii+100,5],[M.torii+180,-5],[M.exit+30,-6],[M.fork+96,4.5],[M.fork+128,3,true],
  [M.spiral+150,-5],[M.spiral+380,4.6],[M.tree+110,5],[M.tree+300,-4.6],[M.home+56,-5],[M.length-178,2],[M.length-111,-2]
 ],
 flows:M=>[[M.torii+40,40,-4.2,6.4,false,18,0],[M.pond+200,44,-4.2,6.4,false,18,0]],
 slicks:M=>[[M.fork+56,46,0,8,true],[M.spiral+250,56,2,11],[M.tree+170,58,-2,11],[M.home+84,46,1,11]]
}
