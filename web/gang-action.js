// One batched flourish per captain. These short punctuation marks are local
// to the cockpits, so a celebration stays upright in loops and tube turns.
import {PI,Sculpt,vinyl,enamel,lens,white,neon,ink,tint} from './gang-mesh.js'
import {setExpression} from './gang-faces.js'

const {sin,cos,min,max,abs}=Math
const sides=[-1,1]
const winnerFaces=[
 ['wink','cheer','relief',''], ['wink','','relief','cheer'], ['cheer','','wink','relief'],
 ['wink','relief','','cheer'], ['cheer','wink','relief',''], ['','wink','cheer',''],
 ['cheer','','wink','relief'], ['cheer','relief','','wink'], ['','relief','wink',''], ['cheer','focus','relief','wink']
]
const leadFaces=['wink','wink','cheer','relief','cheer','wink','wink','cheer','relief','cheer']
function star(b,x,y,z,r,c){
 b.push(x,y,z,0,0,.143)
 for(let j=0;j<4;j++){
  b.push(0,0,0,0,0,PI*j*.5)
  b.face([[-r*.272,r*.272,0],[0,0,0],[r*.272,r*.272,0],[0,r,.016]],c,lens)
  b.pop()
 }
 b.pop()
}
function streak(b,pts,wide,c){
 b.tube(pts,wide+.014,ink,vinyl,6)
 b.tube(pts.map(([x,y,z])=>[x,y,z+.028]),wide,c,lens,6)
}
export function signature(id){
 const b=new Sculpt()
 const sun=tint(0xffca2f,1.563)
 for(let s of sides){
  if(id===0){
   b.push(s*.767,.518,.173,0,0,-s*.668)
   for(let j=0;j<2;j++){
    b.push(s*(.007-j*.051),j*.162,0,0,0,s*(j*1.273-.483))
    b.oval(0,.099,0,.083,.163,.044,j?0x8ddf29:0x31c55c,vinyl,8,5)
    b.rod([0,-.038,.034],[0,.228,.034],.011,0xe0ff55,lens,6,.005)
    b.pop()
   }
   b.pop()
   star(b,s*.956,.772,.124,.081,sun)
  }else if(id===1){
   const x=s<0?-.691:.764,y=s<0?.412:.398
   for(let j=-1;j<2;j++){
    b.push(x+j*.084,y,.297,0,0,-s*.287-j*.471)
    b.rod([0,0,0],[0,.118,.006],.006,j?0xff7d2d:sun,enamel,7,.048)
    b.oval(0,.113,0,.048,.066,.047,j?0xff6729:sun,vinyl,7,5)
    b.pop()
   }
   star(b,x+.157*s,y+.323,.313,.113,sun)
  }else if(id===2){
   const x=s*.831,y=s<0?.878:.376
   for(let j=0;j<3;j++)b.push(x+j*.092*s,y+(j===1?.047:0),.151,0,0,-s*(.172+j*.313))
    .rod([0,0,0],[0,.139+(j===1?.076:0),0],.034,j===1?sun:neon,lens,6,.014).pop()
   star(b,s*1.102,y-.154,.142,.104,white)
  }else if(id===3){
   b.push(.813*s,.393,.154,0,0,-s*.446)
   for(const k of sides)b.push(k*.056,.073,0,0,0,-k*.447)
    .oval(0,0,0,.084,.152,.039,k===s?0xa9f733:0x74dc29,vinyl,9,5).pop()
   b.rod([0,-.072,.037],[0,.141,.042],.011,0x297538,lens,6,.009)
   b.pop()
   star(b,.958*s,.723,.143,.116,sun)
  }else if(id===4){
   const x=s*.934,y=.568+(s>0?.146:0)
   streak(b,[[x-s*.092,y+.126,.225],[x+s*.048,y,.225],[x-s*.092,y-.126,.225]],.037,sun)
   b.push(x-s*.112,y+.215,.236,0,0,.137).box(0,0,0,.097,.093,.048,s>0?0xb6ee44:0xff7131,.014).pop()
   star(b,x+s*.146,y+.048,.222,.064,white)
  }else if(id===6){
   // An ink splat with flying drops.
   const x=s*.985,y=s>0?.694:.53
   b.oval(x,y,.19,.1,.094,.044,0x7a2fe0,lens,12,7)
   for(let j=0;j<7;j++){
    const a=j*PI*2/7+.4*s,r=j%2?.13:.172,q=x+r*sin(a),v=y+r*cos(a)
    b.rod([x,y,.19],[q,v,.19],.034,0x7a2fe0,lens,6,.017)
    b.oval(q,v,.19,j%2?.027:.036,j%2?.029:.038,.026,0x7a2fe0,lens,7,5)
   }
   b.oval(x-.04,y+.043,.228,.023,.027,.012,white,lens,6,4)
   b.oval(x+s*.19,y+.2,.19,.031,.035,.025,0xff74cf,lens,8,5)
   star(b,x-s*.1,y+.27,.19,.083,sun)
  }else if(id===7){
   // Three pearly bubbles, each with a bright rim and a window.
   for(const [q,y,r] of [[.9,.48,.094],[1.055,.673,.062],[.867,.741,.041]]){
    b.oval(s*q,y,.19,r,r,r*.56,0x74efe2,lens,12,7)
    b.arc(s*q,y,.19,r*.99,r*.12,0xe9fff9,lens)
    b.oval(s*q-r*.34,y+r*.37,.19+r*.47,r*.23,r*.27,r*.1,0xffffff,lens,7,4)
   }
   star(b,s*1.13,.49,.18,.07,sun)
  }else if(id===8){
   // A rolled golden ribbon.
   const x=s*.985,y=s>0?.69:.54
   b.tube(Array.from({length:19},(_,i)=>{const a=i*.56+.6,r=.034+i*.0072;return [x+s*r*cos(a),y+r*sin(a),.19]}),.027,tint(0xffc31f,1.34),lens,6)
   star(b,x+s*.04,y+.259,.18,.09,white)
   star(b,x-s*.19,y-.118,.18,.056,sun)
  }else if(id===9){
   // Plum blossom over a toss of rice.
   const x=s*.93,y=s>0?.67:.53
   for(let j=0;j<5;j++){
    const a=j*PI*.4+.31*s
    b.oval(x+.074*sin(a),y+.074*cos(a),.19,.057,.057,.027,j%2?0xff6d92:0xff8cab,vinyl,9,5)
   }
   b.oval(x,y,.213,.036,.036,.022,sun,lens,8,5)
   for(const [q,v,r] of [[.19,.06,.5],[.11,.21,-.7],[-.14,.17,.9]])b.push(x+s*q,y+v,.19,0,0,r).oval(0,0,0,.024,.053,.022,white,vinyl,7,5).pop()
  }else{
   const x=.771*s
   streak(b,[[x-s*.072,.389,.268],[x+s*.121,.573,.216],[x-s*.011,.561,.223],[x+s*.219,.785,.171]],.028,tint(neon,1.623))
   streak(b,[[x+s*.072,.357,.256],[x+s*.208,.46,.226]],.024,0xa373ed)
  }
 }
 return b
}

function reach(hand,x,y,z,weight){
 const a=max(weight,hand.reach)
 if(a>.001){
  const k=weight/a
  hand.target.set(hand.target.x*(1-k)+x*k,hand.target.y*(1-k)+y*k,hand.target.z*(1-k)+z*k)
 }
 hand.reach=a
}
function scaleFromSeat(head,scale,stretch,lift){
 head.scale.set(scale*(1-.26*stretch),scale*(1+stretch),scale*(1-.198*stretch))
 head.position.y+=scale*(.552*stretch+lift)
}

// Pose targets are in the captain's local coordinates. The same shoulder
// solver drives a glove to its celebration target and back onto the rim.
export function perform(u,pose,age,effort,t,turn,speed,reduced,tuck){
 const {head,flair,rig,steering}=u
 const {left,crest,jaw,cup,leftHand,rightHand}=head.userData
 const {id}=rig
 const scale=steering.scale.x
 head.scale.setScalar(scale)
 head.position.z=rig.pilotZ
 if(leftHand)leftHand.reach=0
 rightHand.reach=0
 if(tuck>0){
  head.position.y+=tuck*.124
  const x=[.658,.554,.734,.604,.873,.423,.66,.79,.79,.7][id]
  const z=id===4||id===7?.316:.247
  if(leftHand)reach(leftHand,-x,.122,z,tuck)
  reach(rightHand,x,.129,z,tuck)
 }
 const win=pose==='win',lead=pose==='lead',victory=win||lead
 const attack=pose==='attack',hello=pose==='hello',hurt=pose==='hurt'
 const act=attack||victory||hello
 const clock=reduced?.248:win?age:lead?age*1.487:t
 const wave=sin(clock*6.25+id*.72),beat=sin(clock*9.84)
 const k=effort*(reduced?.391:1)
 const flight=win?1:lead?.709:hello?.631:.56
 const express=win?winnerFaces[id][Math.floor(clock/.903)%4]:
  lead?leadFaces[id]:hello?'wink':hurt||pose==='warn'?'worry':attack||pose==='brace'?'focus':''
 setExpression(head,express)
 flair.visible=victory&&effort>.639
 if(flair.visible){
  flair.position.y=.046*beat+(win?.019:0)
  flair.rotation.z=(id===2?.052:.108)*wave
  flair.scale.setScalar(1+.032*wave)
 }
 if(crest&&!reduced){
  crest.rotation.z+=turn*.146+min(1,speed/68)*.067*sin(t*15.3+.419*id)
  crest.rotation.x+=min(.186,speed*.00272)
 }
 if(!act)return
 if(hello)head.rotation.y*=1-.527*k
 if(id===0){
  // A seaweed flutter, bending gently one way as the opposite arm lifts.
  const flutter=sin(clock*14.13)
  const lift=attack?.229:.092+.089*flutter
  reach(leftHand,attack?-.723:-.689+.031*wave,lift,attack?.187:.213,k)
  if(victory)reach(rightHand,.714-.081*wave,.109-.092*flutter,.137,k)
  head.rotation.z+=k*flight*(attack?.168:wave*.219)
  head.rotation.y+=k*flight*(attack?-.287:.134*flutter)
  scaleFromSeat(head,scale,k*(attack?.047:.083*beat),k*.047)
 }else if(id===1){
  // A soy-cup toast, shrimp tail nod, and one hand held at the hip.
  left.rotation.x-=k*(attack?.775:.615+.273*beat)
  left.rotation.z-=k*(attack?.434:.106)
  left.rotation.y-=k*(attack?.991:.351)
  if(victory)reach(rightHand,.616,.092+wave*.072,.194,k)
  head.rotation.z+=k*flight*(.094+.083*wave)
  head.rotation.y+=k*flight*(attack?-.436:.273*wave)
  crest.rotation.z+=k*flight*(.276*beat-.146)
  scaleFromSeat(head,scale,k*(.016+.071*wave),k*.041)
 }else if(id===2){
  // Snap the hinged claw. A short counter-roll balances the shell.
  const snap=(.5+.5*beat)**2
  left.rotation.z=k*(attack?.31:.246+.195*wave)-.107
  left.rotation.x=k*(attack?.513:.088+.151*snap)
  jaw.rotation.z=-.162+k*(attack?.378:.394*snap)
  if(victory)reach(rightHand,.811,.117+.069*beat,.217,k)
  head.rotation.y+=k*flight*(attack?.257:.173*wave)
  if(win)head.rotation.y*=.661
  head.rotation.z+=k*flight*(.156*wave-.068)
  scaleFromSeat(head,scale,k*(.021+.071*snap),k*.073)
 }else if(id===3){
  // Count off a number one with the little finger and bounce the heart leaf.
  left.rotation.z-=k*(attack?.328:.237+.341*beat)
  left.rotation.x-=k*(attack?.486:.313)
  left.rotation.y-=k*(attack?.556:.114)
  if(victory)reach(rightHand,.604,.223+.063*beat,.221,k)
  crest.rotation.z+=k*flight*(.296*wave+.088)
  head.rotation.z-=k*flight*.141*wave
  head.rotation.y+=k*flight*(attack?-.339:.168*beat)
  scaleFromSeat(head,scale,k*(attack?.052:.082*wave),k*.052)
 }else if(id===4){
  // Two opposing glove pumps frame Maki's charm and the luminous brackets.
  const a=.5+.5*beat
  reach(leftHand,attack?-.951:-.916+.067*wave,.131+.205*a,.206,k)
  if(victory)reach(rightHand,.956-.048*wave,.135+.115*(1-a),.24,k)
  crest.rotation.z-=k*(.236+.189*wave)
  head.rotation.y+=k*flight*(attack?-.226:.316*wave)
  head.rotation.z+=k*flight*.133*beat
  scaleFromSeat(head,scale,k*(.018+.068*wave),k*.032)
 }else if(id===5){
  // Same leads with a straight punch, planting the other fist in guard.
  const fist=attack?1:(.5+.5*wave)**2
  reach(leftHand,attack?-.504:-.439,.166-.071*fist,.224+.264*fist,k)
  if(victory)reach(rightHand,.479,.092+.148*fist,.432-.199*fist,k)
  crest.rotation.x-=k*.213*fist
  head.rotation.y+=k*(attack?-.105:.268*(2*fist-1))
  head.rotation.x+=k*(.139*fist-.074)
  head.rotation.z-=k*flight*.123*beat
  scaleFromSeat(head,scale,k*(.068-.112*fist),k*.067)
 }else if(id===6){
  // Conductor's arms roll in opposite waves, and the whole bulb follows.
  const roll=sin(clock*7.4),back=sin(clock*7.4+1.9)
  reach(leftHand,attack?-.74:-.73+.06*back,attack?.17:.13+.13*roll,.27,k)
  if(victory)reach(rightHand,.75-.06*roll,.13+.13*back,.27,k)
  head.rotation.z+=k*flight*(attack?.14:.174*wave)
  head.rotation.y+=k*flight*(attack?-.3:.21*back)
  crest.rotation.z+=k*.38*roll
  scaleFromSeat(head,scale,k*(attack?.05:.082*beat),k*.05)
 }else if(id===7){
  // Puff, hold, pop. Fins shoot outwards at the top of every breath.
  const pop=(.5+.5*beat)**2
  reach(leftHand,attack?-.86:-.84-.05*pop,.02+.17*pop,.27,k)
  if(victory)reach(rightHand,.84+.05*pop,.02+.17*pop,.27,k)
  head.rotation.z+=k*flight*.126*wave
  head.rotation.y+=k*flight*(attack?-.27:.14*wave)
  crest.rotation.x-=k*.3*pop
  scaleFromSeat(head,scale,k*(.05*pop-.02),k*(.05+.07*pop))
 }else if(id===8){
  // One slow salute and a lean. Barely trying.
  const slow=sin(clock*3.1)
  reach(leftHand,attack?-.83:-.84,attack?.14:.06+.05*slow,.24,k)
  if(victory)reach(rightHand,.8+.05*slow,.33+.035*slow,.22,k)
  head.rotation.z+=k*flight*(attack?.13:.1+.1*slow)
  head.rotation.y+=k*flight*(attack?-.3:.24*slow)
  crest.rotation.x-=k*.33*abs(slow)
  scaleFromSeat(head,scale,k*.034*wave,k*.035)
 }else{
  // Both fists pump together on a stout little hop.
  const hop=abs(sin(clock*5.6))
  reach(leftHand,attack?-.68:-.69,.07+.22*hop,.26,k)
  if(victory)reach(rightHand,.69,.07+.22*hop,.26,k)
  head.rotation.z+=k*flight*.12*wave
  head.rotation.y+=k*flight*(attack?-.28:.1*wave)
  head.rotation.x-=k*.06*hop
  crest.rotation.z+=k*.1*wave
  scaleFromSeat(head,scale,k*(.075*hop-.035),k*(.03+.1*hop))
 }
 if(cup){
  cup.position.set(.02,.012,.313).applyQuaternion(left.quaternion).add(left.position)
  cup.rotation.z=-.514*head.rotation.z
  cup.rotation.x=-.534*head.rotation.x
 }
}
