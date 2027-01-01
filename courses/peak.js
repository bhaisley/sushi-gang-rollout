// Wasabi Peak. Climb twice around the mountain, then throw the car off the top:
// four ramps in a row lead down through the blossoms to the hot springs.
import {line,spline,beside} from '../course-kit.js'
const X=[1,0,0],Z=[0,0,1],back=[0,0,-1]
const fork=[-165,66,-100],merge=[-10,86,34]
export default {
 id:'peak',
 name:'Wasabi Peak',
 place:'Snow, blossoms and hot springs',
 blurb:'Spiral up the mountain, slip through the ice cave and fly back down.',
 cut:'Ice cave',main:'Ridge',cutArea:'Ice cave',
 cutHint:'Ice! Steer early',loopHint:'Loop · hold {gas}',finalHint:'Back to the inn!',
 hints:[
  [['summit',160],['out',30],'Big air · press {check} to spin!'],
  [['climb',-60],['climb',40],'Draft up the hill']
 ],
 sections:[
  {id:'start',name:'Mountain inn',step:12,pieces:[line([212,20,110],[212,20,-26])]},
  {id:'climb',name:'Tea terraces',pieces:spline([[212,20,-26],[194,29,-146,-.2],[122,39,-246,-.24],[4,48,-290,-.24],[-108,56,-252,-.25],[-165,63,-160]],back,Z)},
  {id:'exit',name:'Shrine gate',step:12,pieces:[line([-165,63,-160],fork)]},
  {id:'fork',name:'Ridge',pieces:spline([beside(fork,Z,-4.8),[-160,86,-6,-.24],[-96,96,42,-.25],beside(merge,X,-4.8)],Z,X)},
  {id:'join',name:'Snow bridge',pieces:[line(merge,[42,86,34])]},
  {id:'summit',name:'Summit spiral',pieces:spline([[42,86,34],[120,94,-20,-.3],[142,104,-116,-.28],[86,114,-202,-.3],[-12,120,-212,-.3],[-76,122,-136,-.2],[-76,120,-40]],X,[-.12,-.1,1])},
  {id:'out',name:'The big drop',pieces:spline([[-76,120,-40],[-100,115,62,.1],[-168,96,120,.06],[-232,78,160,-.16],[-216,66,218,-.3],[-88,50,214,-.02]],[-.12,-.1,1],[1,-.1,-.1])},
  {id:'home',name:'Hot springs',pieces:[
   ...spline([[-88,50,214,-.02],[20,38,192,.08],[112,28,218,-.08],[186,22,218,-.3],[212,20,160]],[1,-.1,-.1],back),
   line([212,20,160],[212,20,110])
  ]}
 ],
 low:{pieces:spline([beside(fork,Z,7),[-146,60,-34,-.14],[-84,64,16,-.16],beside(merge,X,7)],Z,X)},
 late:M=>M.summit,
 open:M=>[[M.climb+60,M.exit],[M.fork,M.summit],[M.summit+60,M.home+60]],
 boosts:M=>[
  [62,0,18,false,8],[M.climb+90,4,6,false,9],[M.climb+260,-4,6,false,9],[M.climb+430,4,6,false,9],[M.exit+8,0,18,false,7],
  [M.fork+70,-4,6,false,9],[M.fork+180,4,6,false,8],[M.summit+70,4,6,false,9],[M.summit+250,-3.8,6,false,9],
  [M.out+18,0,12,false,8],[M.out+300,4,6,false,8],[M.home+36,-3.6,6,false,8],[M.length-100,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+88,true,3.1,1.5],[M.fork+156,true,3,1.9],
  [M.climb+176,false,6.4,1.3],[M.climb+360,false,6.4,1.6],[M.summit+180,false,6.4,1.7],[M.summit+360,false,6.2,1.9],
  [M.home+170,false,6.4,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.summit+452,0,11],[M.out+72,0,11],[M.out+186,-2,10],[M.out+388,2,9],[M.home+92,0,10]],
 pickups:M=>[
  [44,-2],[104,3],[M.climb+60,2],[M.climb+146,-3],[M.climb+300,0],[M.climb+470,3],[M.exit+36,0],
  [M.fork+52,-1],[M.fork+130,3],[M.fork+216,-2],[M.fork+112,0,true],[M.fork+196,0,true],[M.join+26,3],
  [M.summit+40,-3],[M.summit+140,3],[M.summit+300,0],[M.out+46,-3],[M.out+150,2],[M.out+270,-2],[M.out+440,2],
  [M.home+130,0],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [27,2.3],[56,-6],[M.climb+110,-5],[M.climb+230,4.5],[M.climb+400,-4.6],[M.exit+34,-6],[M.fork+96,4.5],[M.fork+128,3,true],
  [M.summit+110,-5],[M.summit+224,4.6],[M.out+250,-5],[M.home+150,5],[M.length-178,2],[M.length-111,-2]
 ],
 flows:M=>[[M.climb+40,40,-4.2,6.4,false,18,0],[M.summit+20,44,-4.2,6.4,false,18,0]],
 slicks:M=>[
  [M.fork+36,180,0,9,true],[M.climb+300,54,2,11],[M.summit+84,60,-1,12],[M.summit+300,54,2,11],[M.home+200,48,0,12]
 ]
}
