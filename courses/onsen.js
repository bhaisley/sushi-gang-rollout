// Dragon Onsen. In through the mouth of a sleeping stone dragon, out between
// its ribs, over the crater on a geyser and down round the volcano to the baths.
import {line,spline,beside} from '../course-kit.js'
const X=[1,0,0],Z=[0,0,1],back=[0,0,-1],west=[-1,0,0]
const fork=[66,24,142],merge=[226,36,-20]
export default {
 id:'onsen',
 name:'Dragon Onsen',
 place:'Hot springs on a live volcano',
 blurb:'Drive down the dragon\'s throat, ride a geyser over the crater and spiral home to the baths.',
 cut:'Lava crust',main:'Bath house',cutArea:'Lava crust',
 cutHint:'Hot! Stay off the edge',loopHint:'Loop · hold {gas}',finalHint:'Last one in the bath!',
 hints:[
  [['pipe',60],['pipe',180],'Hot air carries you · ride the walls'],
  [['crater',-70],['crater',60],'Geyser! Press {check} to spin'],
  [['spiral',-10],['spiral',70],'Steep! Tap {brake} to drift']
 ],
 sections:[
  {id:'start',name:'Lantern baths',step:12,pieces:[line([-44,18,312],[-44,18,218])]},
  {id:'maple',name:'Maple bend',pieces:spline([[-44,18,218],[-26,19,166,.2],[26,22,142]],back,X)},
  {id:'exit',name:'Spa gate',step:12,pieces:[line([26,22,142],fork)]},
  {id:'fork',name:'Bath house',pieces:spline([beside(fork,X,-4.8),[160,36,138,-.24],[229,40,68,-.27],beside(merge,back,-4.8)],X,back)},
  {id:'join',name:'Dragon\'s tongue',pieces:[line(merge,[226,36,-66])]},
  {id:'pipe',name:'Dragon\'s belly',tube:true,step:6,pieces:spline([[226,36,-66],[231,42,-160],[194,54,-258],[112,68,-306],[56,76,-310]],back,[-1,.13,.02])},
  {id:'out',name:'Rib gate',pieces:spline([[56,76,-310],[-10,87,-290,-.26],[-34,100,-228,-.24],[-14,114,-164,-.04],[-4,120,-124]],[-1,.13,.02],[.12,.06,1])},
  {id:'crater',name:'Crater rim',pieces:spline([[-4,120,-124],[4,121,-70],[10,118,-16]],[.12,.06,1],[.12,-.1,1])},
  {id:'spiral',name:'Ember spiral',pieces:spline([[10,118,-16],[46,110,30,-.3],[95,97,-12,-.3],[110,84,-82,-.27],[78,70,-152,-.29],[2,58,-186,-.29],[-78,48,-158,-.28],[-120,40,-86,-.2],[-134,35,-10]],[.12,-.1,1],[-.1,-.06,1])},
  {id:'home',name:'Spa road',pieces:[
   ...spline([[-134,35,-10],[-128,30,74,.12],[-146,25,160,.06],[-164,21,246,-.1],[-166,18,344,-.16],[-146,18,412,-.27],[-102,18,440,-.28],[-60,18,420,-.14],[-44,18,384]],[-.1,-.06,1],back),
   line([-44,18,384],[-44,18,312])
  ]}
 ],
 low:{pieces:spline([beside(fork,X,7),[134,24,110,-.16],[184,27,54,-.18],beside(merge,back,7)],X,back)},
 late:M=>M.out,
 open:M=>[[M.fork,M.join],[M.out+60,M.spiral],[M.spiral+20,M.home+20]],
 boosts:M=>[
  [60,0,18,false,8],[M.exit+8,0,18,false,7],[M.fork+66,4,6,false,9],[M.fork+178,-4,6,false,9],
  [M.pipe+92,0,9,false,8],[M.pipe+210,14,12,false,9],[M.pipe+300,-12,12,false,9],
  [M.out+28,0,18,false,8],[M.out+150,-4,6,false,8],[M.spiral+96,4,6,false,8],[M.spiral+300,-4,6,false,9],
  [M.home+66,3.6,6,false,8],[M.home+262,-3.6,6,false,8],[M.length-36,3.7,6,false,8]
 ],
 hazards:M=>[
  [M.fork+92,true,3.1,1.5],[M.fork+158,true,3,1.9],
  [M.pipe+170,false,5.4,1.1],
  [M.maple+84,false,6.2,1.25],[M.spiral+210,false,6.4,1.6],[M.spiral+420,false,6.3,1.8],
  [M.home+190,false,6.4,1.7],[M.home+392,false,6.3,1.45]
 ],
 jumps:M=>[[M.crater-4,0,13],[M.spiral+346,2,9],[M.home+92,0,10],[M.home+286,3,8]],
 pickups:M=>[
  [42,-2],[84,3],[M.maple+52,2],[M.exit+22,0],
  [M.fork+52,-1],[M.fork+130,3],[M.fork+214,-2],[M.fork+112,0,true],[M.fork+198,0,true],[M.join+22,3],
  [M.pipe+64,-6],[M.pipe+140,20],[M.pipe+250,-20],[M.pipe+340,5],
  [M.out+96,-3],[M.out+196,2],[M.crater+84,0],[M.spiral+60,-3],[M.spiral+170,3],[M.spiral+390,0],
  [M.home+150,2],[M.home+330,-3],[M.length-52,-3]
 ],
 cones:M=>[
  [28,2.3],[56,-6],[M.maple+34,-5],[M.exit+34,-6],[M.fork+96,-4.5],[M.fork+128,3,true],[M.join+12,4.2],
  [M.out+70,-5],[M.out+176,4.4],[M.spiral+130,-5],[M.spiral+262,4.6],[M.home+40,-5],[M.home+226,5],[M.length-58,2]
 ],
 // metre, length, lane, width, branch, push, sideways
 flows:M=>[
  [M.pipe+70,64,-15,9,false,16,0],[M.pipe+120,70,26,9,false,18,0],[M.pipe+200,100,-27,11,false,22,0],[M.pipe+210,80,38,10,false,22,0],[M.pipe+150,46,0,8,false,0,4],[M.pipe+264,60,12,9,false,16,0],
  [M.home+120,54,-4.2,6.4,false,18,0]
 ],
 slicks:M=>[
  [M.fork+40,62,-1,11],[M.fork+170,50,2,10],[M.spiral+480,46,-2,11],[M.home+170,56,1,12],[M.home+330,54,-1,12]
 ]
}
