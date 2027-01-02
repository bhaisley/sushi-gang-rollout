// Moonlight Station. A ribbon of light above the Moon: round the sushi bar,
// through the hub of the great wheel, upside down and across the craters.
import {TAU,smooth,line,spline,beside} from '../course-kit.js'
const X=[1,0,0],Z=[0,0,1],back=[0,0,-1],west=[-1,0,0]
const fork=[44,82,158],merge=[212,90,-30]
// The ribbon makes two half turns, like a Moebius strip with one more twist.
// Between them the road hangs upside down and keeps bending.
function ribbon(points,from,to){
 const pieces=spline(points,from,to),n=pieces.length
 return pieces.map((piece,i)=>t=>{
  const {point,f,l}=piece(t),u=(i+t)/n,a=TAU/2*(smooth((u-.02)/.4)+smooth((u-.58)/.4)),c=Math.cos(a),s=Math.sin(a)
  const w=[f[1]*l[2]-f[2]*l[1],f[2]*l[0]-f[0]*l[2],f[0]*l[1]-f[1]*l[0]]
  return {point,f,l:l.map((x,k)=>x*c+w[k]*s)}
 })
}
export default {
 id:'moon',
 name:'Moonlight Station',
 place:'Orbital sushi bar, earthrise',
 blurb:'Thread the spinning ring, hang on upside down and hop across the craters.',
 cut:'Cargo bay',main:'Promenade',cutArea:'Cargo bay',
 cutHint:'Dodge the drifting crates!',loopHint:'Loop · hold {gas}',finalHint:'Last orbit!',
 hints:[
  [['twist',-70],['twist',190],'Möbius Maki · hold {gas}'],
  [['crater',10],['crater',150],'Low gravity · press {check} to spin!']
 ],
 sections:[
  {id:'start',name:'Launch deck',step:12,pieces:[line([-212,66,-150],[-212,66,-4])]},
  {id:'orbit',name:'Earthrise bend',pieces:spline([[-212,66,-4],[-184,70,98,-.25],[-106,77,150,-.24],[-26,82,158]],Z,X)},
  {id:'exit',name:'Star terrace',step:12,pieces:[line([-26,82,158],fork)]},
  {id:'fork',name:'Ring promenade',pieces:spline([beside(fork,X,-4.8),[146,98,150,-.25],[211,99,68,-.27],beside(merge,back,-4.8)],X,back)},
  {id:'join',name:'Airlock',pieces:[line(merge,[212,90,-78])]},
  {id:'dock',name:'Docking ring',step:12,pieces:[line([212,90,-78],[212,90,-184])]},
  {id:'twist',name:'Möbius Maki',step:1.9,pieces:ribbon([[212,90,-184],[206,99,-270],[164,105,-350],[88,101,-394],[4,90,-404]],back,[-1,-.12,0])},
  {id:'dive',name:'Moonfall',pieces:spline([[4,90,-404],[-80,77,-382,-.26],[-104,60,-312,-.3],[-46,41,-262,-.24],[36,22,-256,-.02]],[-1,-.12,0],[1,-.14,.06])},
  {id:'crater',name:'Crater hop',pieces:spline([[36,22,-256,-.02],[110,12,-218,.24],[138,9,-128,.14],[134,9,-38,.1],[84,10,36,.26],[-6,12,54,.2],[-86,14,12,.26],[-120,17,-72,.12]],[1,-.14,.06],[-.08,.04,-1])},
  {id:'home',name:'Last orbit',pieces:[
   ...spline([[-120,17,-72,.12],[-129,28,-158,.02],[-132,44,-246,-.1],[-145,53,-289,-.26],[-173,60,-304,-.31],[-200,64,-289,-.24],[-212,66,-246,-.06],[-212,66,-226]],[-.08,.04,-1],Z),
   line([-212,66,-226],[-212,66,-150])
  ]}
 ],
 low:{pieces:spline([beside(fork,X,7),[126,72,130,-.16],[177,72,58,-.18],beside(merge,back,7)],X,back)},
 late:M=>M.twist,
 open:M=>[[M.orbit+40,M.orbit+230],[M.fork,M.join],[M.dive+30,M.crater-10],[M.home+120,M.home+250]],
 boosts:M=>[
  [66,0,18,false,8],[M.orbit+120,-4.4,6,false,9],[M.exit+8,0,18,false,7],
  [M.fork+66,4,6,false,9],[M.fork+184,-4,6,false,9],[M.dock+14,0,18,false,8],
  [M.twist+12,0,18,false,8],[M.twist+176,0,10,false,8],[M.dive+96,-4.2,6,false,9],
  [M.crater+206,4,6,false,9],[M.crater+420,-4,6,false,9],[M.home+30,0,12,false,8],
  [M.home+210,3.8,6,false,8],[M.length-100,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+84,true,3.2,1.5],[M.fork+156,true,3,1.95],
  [M.orbit+190,false,6.2,1.2],[M.fork+130,false,6,1.4],[M.dive+190,false,6.2,1.6],[M.crater+330,false,6.4,1.75],
  [M.home+150,false,6.4,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.crater+20,0,12],[M.crater+152,0,12],[M.crater+286,-1,11],[M.crater+430,1,11],[M.home+60,0,10]],
 pickups:M=>[
  [44,-2],[108,3],[M.orbit+60,2],[M.orbit+160,-3],[M.exit+40,0],
  [M.fork+50,-1],[M.fork+130,3],[M.fork+215,-2],[M.fork+112,0,true],[M.fork+200,0,true],
  [M.join+24,3],[M.dock+70,-3],[M.twist+90,3],[M.twist+250,-3],[M.dive+60,2],[M.dive+240,-3],
  [M.crater+120,2],[M.crater+250,-3],[M.crater+390,0],[M.home+120,3],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [28,2.3],[56,-6],[M.orbit+90,5],[M.orbit+230,-5],[M.exit+34,-6],[M.fork+96,-4.5],[M.fork+128,-3,true],
  [M.join+30,-4.4],[M.dive+130,4.6],[M.crater+96,-5],[M.crater+236,4.6],[M.crater+380,-5],[M.home+180,5],[M.length-178,2],[M.length-112,-2]
 ],
 // metre, length, lane, width, branch, push, sideways
 flows:M=>[[M.fork+30,96,-4.2,6.4,false,18,0],[M.dock+36,60,0,7,false,16,0],[M.home+262,60,-4.2,6.4,false,20,0]],
 slicks:M=>[[M.dive+120,54,0,12],[M.crater+212,44,-1,11]]
}
