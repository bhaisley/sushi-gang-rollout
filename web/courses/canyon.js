// Ramen Canyon. Two ramps throw the cars across the broth gorge, a mine cart
// track rolls over the hills, then the road leans into a horseshoe around the
// rim of the biggest bowl in the west. Speed is never the problem here.
import {TAU,line,spline,beside,basis,smooth} from '../course-kit.js'
const X=[1,0,0],Z=[0,0,1],back=[0,0,-1],west=[-1,0,0]
const fork=[10,52,-190],merge=[-185,56,-14]
// Lay hills over a run of pieces. rise(u) is the extra height, u from 0 to 1.
// The hills and their slopes both start at nothing, so the joints stay smooth.
function hills(pieces,rise,bank=()=>0){
 const n=pieces.length
 return pieces.map((piece,i)=>{
  const at=t=>{const [x,y,z]=piece(t).point;return [x,y+rise((i+t)/n),z]}
  return t=>{const a=at(t-.001),b=at(t+.001);return basis(at(t),b.map((v,k)=>v-a[k]),bank((i+t)/n))}
 })
}
const waves=(height,count)=>u=>height*(Math.cos(TAU*count*u)-1)/2
const even=(a,b,n,side=()=>0)=>spline(Array.from({length:n+1},(_,i)=>{const t=i/n;return [a[0]+(b[0]-a[0])*t+side(t),a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}),[0,0,b[2]-a[2]],[0,0,b[2]-a[2]])
export default {
 id:'canyon',
 name:'Ramen Canyon',
 place:'Golden hour in the noodle west',
 blurb:'Leap the broth gorge, ride the mine hills and lean into the giant ramen bowl.',
 cut:'Slot canyon',main:'Mesa top',cutArea:'Slot canyon',
 cutHint:'Dodge the rolling naruto!',loopHint:'Loop · hold {gas}',finalHint:'Back to noodle town!',
 hints:[
  [['leap',-56],['leap',150],'Gorge leap · press {check} to spin!'],
  [['mine',-30],['mine',90],'Hang on to your hat!'],
  [['bowl',-30],['bowl',120],'Tap {brake} and drift round the bowl!']
 ],
 sections:[
  {id:'start',name:'Noodle town',step:12,pieces:[line([205,34,140],[205,34,0])]},
  {id:'rise',name:'Chilli pass',pieces:spline([[205,34,0],[196,37,-86,-.2],[152,44,-158,-.3],[70,52,-190]],back,west)},
  {id:'exit',name:'Lookout',step:12,pieces:[line([70,52,-190],fork)]},
  {id:'fork',name:'Mesa top',pieces:spline([beside(fork,west,-4.8),[-104,77,-186,-.16],[-178,77,-116,-.24],beside(merge,Z,-4.8)],west,Z)},
  {id:'join',name:'Gorge rim',pieces:[line(merge,[-185,56,40])]},
  {id:'leap',name:'Broth gorge',pieces:hills(even([-185,56,40],[-185,58,262],4),waves(-7,2))},
  {id:'out',name:'Wagon bend',pieces:spline([[-185,58,262],[-170,62,334,-.3],[-121,65,372,-.38],[-72,64,334,-.3],[-58,62,268]],Z,back)},
  {id:'mine',name:'Mine cart hills',pieces:hills(even([-58,62,268],[-58,48,26],4,t=>9*Math.sin(TAU*t)*smooth(4*t)*smooth(4-4*t)),waves(-10,2),u=>.16*Math.sin(TAU*u))},
  {id:'bowl',name:'The big bowl',pieces:spline([[-58,48,26],[-58,46,-20,.58],[-32.2,45,-82.2,.7],[30,45,-108,.72],[92.2,45,-82.2,.7],[118,46,-20,.58],[118,47,36]],back,Z)},
  {id:'home',name:'Cactus flats',pieces:[
   ...spline([[118,47,36],[112,44,116,.06],[96,41,196,-.1],[106,38,278,-.22],[148,35.5,326,-.36],[192,34,292,-.3],[205,34,222]],Z,back),
   line([205,34,222],[205,34,140])
  ]}
 ],
 low:{pieces:spline([beside(fork,west,7),[-74,37,-158,-.1],[-146,34,-98,-.2],beside(merge,Z,7)],west,Z)},
 late:M=>M.out,
 open:M=>[[M.fork+40,M.join-30],[M.leap+6,M.out-6],[M.mine+20,M.bowl-20]],
 boosts:M=>[
  [62,0,18,false,8],[M.rise+96,4,6,false,9],[M.exit+10,0,18,false,8],
  [M.fork+74,-4,6,false,9],[M.fork+196,4,6,false,8],[M.join+14,0,18,false,8],
  [M.out+70,-4,6,false,9],[M.mine+12,0,12,false,8],[M.mine+140,3.8,6,false,8],
  [M.bowl+40,4.4,7,false,9],[M.bowl+170,-4.4,7,false,9],[M.home+14,0,12,false,8],
  [M.home+190,-3.8,6,false,8],[M.length-98,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+96,true,3.1,1.5],[M.fork+166,true,3,1.9],
  [M.rise+166,false,6.4,1.35],[M.fork+150,false,6.2,1.7],[M.out+130,false,6.4,1.6],
  [M.home+96,false,6.4,1.8],[M.home+250,false,6.2,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.leap+10,0,13],[M.leap+116,0,13],[M.mine+112,-2,10],[M.home+54,0,11],[M.home+150,2,9]],
 pickups:M=>[
  [44,-2],[104,3],[M.rise+56,2],[M.rise+140,-3],[M.exit+40,0],
  [M.fork+52,-1],[M.fork+124,3],[M.fork+222,-2],[M.fork+120,0,true],[M.fork+206,0,true],[M.join+34,3],
  [M.leap+92,-3],[M.leap+196,3],[M.out+46,2],[M.out+160,-2],[M.mine+70,2],[M.mine+190,-3],
  [M.bowl+84,-3],[M.bowl+214,4],[M.home+80,-3],[M.home+226,0],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [27,2.3],[56,-6],[M.rise+74,-5],[M.rise+132,4.6],[M.exit+44,-6],[M.fork+104,4.5],[M.fork+136,-3,true],
  [M.out+96,5],[M.mine+36,-5.4],[M.bowl+126,0],[M.home+118,-5],[M.home+214,5],[M.length-178,2],[M.length-111,-2]
 ],
 flows:M=>[[M.mine+176,40,-4.2,6.4,false,20,0]],
 slicks:M=>[[M.bowl+62,64,2,11],[M.home+272,44,-1,11]]
}
