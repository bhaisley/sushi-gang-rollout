// Counter Escape, the original restaurant course.
import {TAU,CIRCLE,smooth,basis,cubic,line} from '../course-kit.js'

function helix(t){
 const a=t*TAU,s=Math.sin(a),c=Math.cos(a)
 return basis([-100+36*smooth(t),14+30*(1-c),-48+30*s],[216*t*(1-t),s*30*TAU,c*30*TAU],0,[0,c,-s])
}

export default {
 id:'counter',
 name:'Counter Escape',
 place:'The sushi bar',
 blurb:'Loop the conveyor, cut through the kitchen and ride the delivery tube.',
 cut:'Kitchen',main:'Dining',cutArea:'Kitchen cut',
 cutHint:'Dodge the plates!',loopHint:'Loop · hold {gas}',finalHint:'Last order!',
 sections:[
  {id:'start',name:'Sushi counter',step:12,pieces:[line([-100,14,-155],[-100,14,-48])]},
  {id:'loop',name:'Conveyor loop',loop:true,step:1.31,pieces:[helix]},
  {id:'exit',name:'Order split',step:12,pieces:[line([-64,14,-48],[-64,14,18])]},
  {id:'fork',name:'Dining rail',pieces:[
   cubic([-68.8,14,18],[-68.8,14,79],[-56,32,119],[24,32,119],0,-.14,-.42),
   cubic([24,32,119],[111,32,119],[130.8,14,85],[130.8,14,24],-.14,0,-.51)
  ]},
  {id:'join',name:'Dispatch',pieces:[line([126,14,24],[126,14,-21])]},
  {id:'pipe',name:'Delivery tube',tube:true,pieces:[line([126,14,-21],[126,14,-366])]},
  {id:'out',name:'Tea bar',pieces:[
   cubic([126,14,-366],[126,14,-419],[92,45,-450],[48,45,-450],0,-.31,-.39),
   cubic([48,45,-450],[4,45,-450],[-30,63,-420],[-30,59,-363],-.31,.09,-.46),
   cubic([-30,59,-363],[-30,55,-307],[33,21,-320],[33,22,-258],.09,.1,.28),
   cubic([33,22,-258],[33,23,-208],[-5,39,-216],[-5,45,-163],.1,-.08,.25),
   cubic([-5,45,-163],[-5,50,-119],[12,35,-135],[12,36,-85],-.08,.08,-.18)
  ]},
  {id:'city',name:'Dining bridge',pieces:[
   cubic([12,36,-85],[12,37,-32],[-11,39,-2],[-60,39,-2],.08,.29,.16),
   cubic([-60,39,-2],[-110,39,-2],[-188,25,-9],[-188,18,-88],.29,.24,.26)
  ]},
  {id:'home',name:'Last order',pieces:[
   cubic([-188,18,-88],[-188,13,-158],[-212,12,-258],[-151,12,-258],.24,.28,.29),
   cubic([-151,12,-258],[-112,12,-258],[-100,14,-228],[-100,14,-200],.28,0,.49),
   line([-100,14,-200],[-100,14,-155])
  ]}
 ],
 low:{step:2.96,pieces:[
   cubic([-57,14,18],[-57,14,56],[-30,7,61],[6,7,61],0,-.07,-.45),
   cubic([6,7,61],[74,7,61],[119,14,70],[119,14,24],-.07,0,-.38)
  ]},
 // Long wakes help the chasing pack once the leader is past this point.
 late:M=>M.out,
 open:M=>[[M.exit,M.pipe],[M.city,M.home],[M.out+168,M.out+280]],
 // metre, lane, width, branch, length
 boosts:M=>[
  // metre, lane, width, branch, length
  [64,0,18,false,8],[M.exit+13,0,18,false,7],
  [M.fork+71,4,6,false,9],[M.fork+190,-4,6,false,10],
  [M.pipe+70,CIRCLE/2,13,false,10],[M.pipe+160,0,7,false,8],[M.pipe+222,CIRCLE/2,16,false,9],
  [M.out+66,-4.25,5,false,9],[M.out+282,3.9,5,false,8],
  [M.city+65,-4.3,6,false,7],[M.city+206,4.6,6,false,9],
  [M.home+6,-3,6,false,10],[M.length-101,3.7,6,false,8],[M.length-40,-3.7,6,false,8]
 ],
 // metre, branch, swing, speed
 hazards:M=>[
  [M.fork+84,true,3.45,1.54],[M.fork+172,true,3.18,2.01],[M.fork+248,true,3.01,1.85],
  [M.pipe+112,false,5,1.1],[M.pipe+226,false,5.2,1.43],[M.out+216,false,6.8,1.92],
  [M.home+118,false,6.6,1.9],[M.length-67,false,6.6,1.44]
 ],
 jumps:M=>[[M.out+358,0,8],[M.home+27,-3,7]],
 pickups:M=>[
  [43,-2],[183,2],[319,0],
  [M.fork+56,-1],[M.fork+152,-2],[M.fork+277,4],
  [M.fork+132,0,true],[M.fork+279,0,true],
  [M.join+23,3],[M.pipe+104,CIRCLE/2],[M.pipe+181,-7],[M.pipe+236,CIRCLE/2],
  [M.out+52,-3],[M.out+146,3],[M.out+287,0],[M.out+406,-4],[M.out+546,2],
  [M.city+104,-3],[M.city+232,2],[M.home+84,0],[M.length-132,1],[M.length-48,-3]
 ],
 cones:M=>[
  [27,2.3],[54,-6],[M.exit+42,-6.4],[M.fork+96,-4.5],[M.fork+176,-3,true],
  [M.join+9,4.2],[M.out+46,-5.5],[M.out+107,3.3],[M.out+281,-4],
  [M.city+100,5.1],[M.home+86,-5],[M.length-178,2],[M.length-111,-2]
 ],
 flows:()=>[],slicks:()=>[]
}
