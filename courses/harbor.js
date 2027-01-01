// Big Tuna Harbor. Wooden wharves, a loop under the crane and a long glass
// tube that bends along the sea bed. Conveyor belts and currents push cars.
import {CIRCLE,line,spline,loopTheLoop,beside} from '../course-kit.js'
const X=[1,0,0],back=[0,0,-1],west=[-1,0,0]
const fork=[50,11,146],merge=[206,12,-16]
export default {
 id:'harbor',
 name:'Big Tuna Harbor',
 place:'Sunrise at the fish market',
 blurb:'Loop the crane, ride the ice belts and dive through a tube under the sea.',
 cut:'Ice house',main:'Wharf',cutArea:'Ice house',
 cutHint:'Ride the ice belt!',loopHint:'Crane loop · hold {gas}',finalHint:'Home port!',
 hints:[[['city',-10],['city',90],'Green belts carry you forward']],
 sections:[
  {id:'start',name:'Morning auction',step:12,pieces:[line([-170,10,180],[-50,10,180])]},
  {id:'loop',name:'Crane loop',loop:true,step:1.25,pieces:[loopTheLoop([-50,10,180],X,27,34)]},
  {id:'exit',name:'Ice market',step:12,pieces:[line([-50,10,146],[-20,10,146]),...spline([[-20,10,146],fork],X,X)]},
  {id:'fork',name:'Wharf',pieces:spline([beside(fork,X,-4.8),[142,20,138,-.26],[208,21,66,-.28],beside(merge,back,-4.8)],X,back)},
  {id:'join',name:'Slipway',pieces:[line(merge,[206,12,-62])]},
  {id:'pipe',name:'Undersea tube',tube:true,step:6,pieces:spline([[206,12,-62],[202,-12,-170],[162,-35,-286],[62,-35,-368],[-50,-10,-398],[-130,8,-398]],back,west)},
  {id:'out',name:'Breakwater',pieces:spline([[-130,8,-398],[-226,14,-356,.3],[-262,22,-256,.26],[-206,29,-172,.28],[-112,32,-170,.04],[-20,35,-222,-.1]],west,[.9,.03,-.35])},
  {id:'city',name:'Gull pier',pieces:spline([[-20,35,-222,-.1],[70,37,-216,-.3],[112,37,-126,-.3],[52,35,-44,-.28],[-52,31,-48,-.04],[-150,26,-66,.12]],[.9,.03,-.35],[-1,-.05,0])},
  {id:'home',name:'Home port',pieces:[
   ...spline([[-150,26,-66,.12],[-240,20,-24,.28],[-278,14,70,.24],[-262,10,148,.28],[-212,10,180]],[-1,-.05,0],X),
   line([-212,10,180],[-170,10,180])
  ]}
 ],
 low:{pieces:spline([beside(fork,X,7),[112,5,128,-.16],[172,5,68,-.18],beside(merge,back,7)],X,back)},
 late:M=>M.out,
 open:M=>[[M.fork,M.join],[M.out+60,M.out+330],[M.city+40,M.city+360]],
 boosts:M=>[
  [60,0,18,false,8],[M.exit+8,0,18,false,7],[M.fork+64,4,6,false,9],[M.fork+176,-4,6,false,9],
  [M.pipe+96,CIRCLE/2,13,false,10],[M.pipe+190,0,8,false,8],[M.pipe+290,CIRCLE/2,16,false,9],
  [M.out+74,4.2,6,false,9],[M.out+300,-4,6,false,8],[M.city+170,-4.2,6,false,8],[M.city+340,4.2,6,false,9],
  [M.home+10,-3,6,false,9],[M.length-100,3.7,6,false,8],[M.length-38,-3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+92,true,3.2,1.5],[M.fork+158,true,3.1,1.9],
  [M.pipe+140,false,5,1.05],[M.pipe+250,false,5.4,1.35],
  [M.out+200,false,6.6,1.7],[M.city+230,false,6.4,1.8],[M.home+150,false,6.4,1.7],[M.length-66,false,6.4,1.45]
 ],
 jumps:M=>[[M.out+356,0,9],[M.city+286,-3,7]],
 pickups:M=>[
  [42,-2],[M.loop+84,2],[M.exit+50,0],[M.fork+48,-1],[M.fork+130,3],[M.fork+210,-2],
  [M.fork+112,0,true],[M.fork+200,0,true],[M.join+24,3],
  [M.pipe+70,-6],[M.pipe+150,CIRCLE/2],[M.pipe+230,7],[M.pipe+330,CIRCLE/2],
  [M.out+44,-3],[M.out+150,3],[M.out+262,0],[M.out+440,-3],[M.city+110,2],[M.city+256,-3],[M.city+400,2],
  [M.home+90,0],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [27,2.3],[54,-6],[M.exit+42,-6],[M.fork+96,-4.5],[M.fork+128,3,true],[M.join+12,4.2],
  [M.out+52,-5.4],[M.out+120,3.6],[M.out+286,-4.4],[M.city+96,5],[M.city+376,-5],[M.home+112,-5],[M.length-178,2],[M.length-111,-2]
 ],
 // metre, length, lane, width, branch, push, sideways
 flows:M=>[
  [M.fork+40,132,0,7.5,true,15,0],[M.out+130,54,-4.2,6.4,false,20,0],[M.city+16,70,4.2,6.4,false,20,0],
  [M.city+120,44,0,16,false,0,3.2],[M.home+190,58,-4.2,6.4,false,20,0]
 ],
 slicks:M=>[[M.exit+28,34,-2,10],[M.fork+40,132,0,8,true],[M.out+214,46,2,11]]
}
