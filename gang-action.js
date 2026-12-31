// One batched flourish per captain. These short punctuation marks are local
// to the cockpits, so a celebration stays upright in loops and tube turns.
import {PI,Sculpt,vinyl,enamel,lens,white,neon,ink,tint} from './gang-mesh.js'
import {setExpression} from './gang-faces.js'

const {sin,min,max}=Math
const sides=[-1,1]
const winnerFaces=[
 ['wink','cheer','relief',''], ['wink','','relief','cheer'], ['cheer','','wink','relief'],
 ['wink','relief','','cheer'], ['cheer','wink','relief',''], ['','wink','cheer','']
]
const leadFaces=['wink','wink','cheer','relief','cheer','wink']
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
  const x=[.658,.554,.734,.604,.873,.423][id]
  const z=id===4?.316:.247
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
 }else{
  // Same leads with a straight punch, planting the other fist in guard.
  const fist=attack?1:(.5+.5*wave)**2
  reach(leftHand,attack?-.504:-.439,.166-.071*fist,.224+.264*fist,k)
  if(victory)reach(rightHand,.479,.092+.148*fist,.432-.199*fist,k)
  crest.rotation.x-=k*.213*fist
  head.rotation.y+=k*(attack?-.105:.268*(2*fist-1))
  head.rotation.x+=k*(.139*fist-.074)
  head.rotation.z-=k*flight*.123*beat
  scaleFromSeat(head,scale,k*(.068-.112*fist),k*.067)
 }
 if(cup){
  cup.position.set(.02,.012,.313).applyQuaternion(left.quaternion).add(left.position)
  cup.rotation.z=-.514*head.rotation.z
  cup.rotation.x=-.534*head.rotation.x
 }
}
