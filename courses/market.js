// Neon Night Market. Rain-slick streets, a fork over the rooftops and one full
// barrel roll of the road. There is no tube here: speed comes from drifting.
import {line,spline,twist,beside} from '../course-kit.js'
const X=[1,0,0],Z=[0,0,1],back=[0,0,-1]
const fork=[60,26,110],merge=[226,30,-70]
export default {
 id:'market',
 name:'Neon Night Market',
 place:'Lantern alley, after the rain',
 blurb:'Drift through puddles, hop the rooftops and hang on for the Noodle Twist.',
 cut:'Alley',main:'Rooftops',cutArea:'Back alley',
 cutHint:'Mind the food carts!',loopHint:'Loop · hold {gas}',finalHint:'Last call!',
 hints:[
  [['home',-70],['home',30],'Tap {brake} in the turn to drift!'],
  [['twist',-60],['twist',130],'Noodle Twist · hold {gas}']
 ],
 sections:[
  {id:'start',name:'Lantern street',step:12,pieces:[line([-205,16,-200],[-205,16,-60])]},
  {id:'sweep',name:'Puddle corner',pieces:spline([[-205,16,-60],[-172,18,48,-.26],[-82,24,104,-.24],[-10,26,110]],Z,X)},
  {id:'exit',name:'Crossroads',step:12,pieces:[line([-10,26,110],fork)]},
  {id:'fork',name:'Rooftops',pieces:spline([beside(fork,X,-4.8),[160,44,112,-.26],[225,45,36,-.28],beside(merge,back,-4.8)],X,back)},
  {id:'join',name:'Steam vents',pieces:[line(merge,[226,30,-120])]},
  {id:'twist',name:'Noodle Twist',step:1.9,pieces:[twist([226,30,-120],[226,34,-310])]},
  {id:'city',name:'Skyline run',pieces:spline([[226,34,-310],[196,44,-420,-.27],[96,56,-484,-.24],[-8,54,-440,-.26],[-26,48,-336,-.16],[40,44,-252,.22],[112,42,-172,-.06],[92,40,-74,-.3],[2,38,-40,-.28],[-76,34,-100,-.24]],back,[-.25,-.04,-1])},
  {id:'home',name:'Lantern bend',pieces:[
   ...spline([[-76,34,-100,-.24],[-92,28,-214,.02],[-104,22,-322,.06],[-136,19,-404,.2],[-188,17,-404,.3],[-205,16,-330]],[-.25,-.04,-1],Z),
   line([-205,16,-330],[-205,16,-200])
  ]}
 ],
 low:{pieces:spline([beside(fork,X,7),[134,17,90,-.16],[188,17,28,-.2],beside(merge,back,7)],X,back)},
 late:M=>M.twist,
 open:M=>[[M.fork,M.join],[M.city+70,M.city+430]],
 boosts:M=>[
  [66,0,18,false,8],[M.sweep+96,-4.4,6,false,9],[M.exit+10,0,18,false,7],
  [M.fork+66,4,6,false,9],[M.fork+178,-4,6,false,9],
  [M.twist+18,0,18,false,8],[M.twist+104,0,10,false,8],
  [M.city+88,-4.2,6,false,9],[M.city+330,4,6,false,8],[M.city+560,-4,6,false,9],
  [M.home+20,3.6,6,false,8],[M.home+230,-4,6,false,8],[M.length-98,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+80,true,3.2,1.5],[M.fork+150,true,3,1.95],
  [M.sweep+150,false,6,1.1],[M.city+250,false,6.4,1.6],[M.city+640,false,6.2,1.85],
  [M.home+150,false,6.4,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.city+132,0,9],[M.city+430,3,7],[M.home+60,-3,7]],
 pickups:M=>[
  [44,-2],[110,3],[M.sweep+60,2],[M.sweep+170,-3],[M.exit+40,0],
  [M.fork+50,-1],[M.fork+130,3],[M.fork+215,-2],[M.fork+100,0,true],[M.fork+200,0,true],
  [M.join+22,3],[M.twist+60,-3],[M.twist+130,3],
  [M.city+40,2],[M.city+190,-3],[M.city+300,0],[M.city+500,3],[M.city+600,-2],
  [M.home+110,2],[M.home+270,-3],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [28,2.3],[56,-6],[M.sweep+120,5],[M.exit+34,-6],[M.fork+96,-4.5],[M.fork+128,-3,true],
  [M.join+30,-4.4],[M.city+60,-5],[M.city+214,4.4],[M.city+470,-5],[M.home+96,5],[M.length-178,2],[M.length-112,-2]
 ],
 flows:()=>[],
 // metre, length, lane, width, branch
 slicks:M=>[
  [M.sweep+34,62,2,11],[M.sweep+132,44,-3,9],[M.city+20,40,0,12],[M.city+210,52,-2,11],
  [M.city+500,58,1,12],[M.home+172,64,0,12],[M.fork+60,50,0,8,true]
 ]
}
