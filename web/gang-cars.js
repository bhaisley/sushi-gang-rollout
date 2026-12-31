// Hard points align with the handling table. All chassis share local +Z nose,
// +Y up, floor y=0. Wheel centers sit one tire radius above the road.
import * as game from './sim.js'
import {PI,TAU,Sculpt,ink,white,gold,vinyl,enamel,chrome,lens,glass,rubber,tint,blend} from './gang-mesh.js'

const black=0x0b1123,tire=0x191e2e,steel=0xa4b9d7,silver=0xe8f2ff,red=0xff2544,cyan=0x46f9ff,sky=0x187cb5
const {sin,cos,abs,min,max,sqrt}=Math,sides=[-1,1]
const trims=[
 [0x68db34,0x156037,0xf3f252],
 [0xff6126,0xbf222e,0xffce47],
 [0xf54124,0x821e38,0x1ff9e8],
 [0xc1df31,0x247e42,0x6aff9a],
 [0xff7c29,0x26223c,0xa2f555],
 [0x8135ce,0x27265c,0x5fdcff]
]
// Half track, cockpit floor, seat Z, windscreen peak, rear tag height,
// rocker height, number board offset and height. Tire dimensions come from sim.
const hardpoints=[
 [.728,.81,-.114,1.05,.545,.225,.80,.60],
 [.865,.813,-.149,1.11,.60,.204,.979,.57],
 [1.258,1.507,.087,1.914,1.276,.978,1.064,1.313],
 [1.033,.686,-.179,.908,.836,.168,.962,.471],
 [1.131,1.223,-.10,1.578,1.17,.821,.943,1.167],
 [.984,.765,-.053,1.023,.853,.284,.962,.612]
]
export function rig(p){
 const m=p.model,id=p.char??((p.id??0)%6)
 const [,,,,,L,W,R,F,B,T]=game.cars[m]
 const [X,deck,seat,peak,tag,sill,door,doorY]=hardpoints[m]
 const [trim,shadow,light]=trims[id]??trims[0],color=game.colors[p.paint]||'#ff493e'
 const pilotZ=seat-[.012,.072,.071,.035,.091,.016][id]
 const rake=id===4?.055:id===1||id===2?.083:m===2?.095:.133
 return {m,id,X,L,W,R,F,B,T,deck,seat,pilotZ,rake,peak,tag,sill,door,doorY,trim,shadow,light,color,shade:tint(color,.349),
  number:game.raceNumbers[id],big:m===2||m===4}
}

const masks={0:'abcedf',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abcdfg'}
// Raised, italic racing figures stay crisp on a turning, glossy panel even in
// the small four-up view. No font, texture file, or network access required.
function raceTag(b,r,x,y,z,w,h,ry=0,rx=0){
 const {number,trim,light}=r
 b.push(x,y,z,rx,ry)
 b.box(0,0,0,w,h,.064,ink,.023,enamel)
 if(!b.simple&&abs(ry)>2)for(let s of sides){
  b.box(s*w*.467,.009,-.074,.069,.128,.193,black,.024)
  b.rod([s*w*.46,0,.047],[s*w*.46,0,.056],.018,steel,chrome,6)
 }
 b.box(0,0,.035,w*.879,h*.918,.023,white,.008,vinyl)
 for(let s of sides)b.box(s*w*.463,.003,.036,w*.050,h*.72,.022,s<0?trim:light,.004)
 for(let i=0;i<2;i++){
  const glyph=number[i],mask=masks[glyph]
  const off=(i-.5)*.806
  function edge(ps){
   const poly=ps.map(([xx,yy])=>[w*.359*(off+xx+yy*.179),h*.779*yy,.0518])
   b.face(poly,0x080d21,vinyl)
  }
  function rect(a,v,w,h){edge([[a,v],[a+w,v],[a+w,v+h],[a,v+h]])}
  if(glyph==='1'){
   rect(-.078,-.498,.2,.996)
   rect(-.225,.233,.184,.169)
   rect(-.253,-.498,.539,.172)
  }else if(glyph==='7'){
   rect(-.291,.319,.623,.183)
   edge([[-.183,-.499],[.038,-.499],[.327,.341],[.084,.341]])
  }else{
   if(mask.includes('a'))rect(-.297,.319,.594,.184)
   if(mask.includes('g'))rect(-.296,-.087,.592,.174)
   if(mask.includes('d'))rect(-.297,-.501,.594,.183)
   if(mask.includes('b'))rect(.108,0,.19,.5)
   if(mask.includes('c'))rect(.108,-.5,.19,.5)
   if(mask.includes('e'))rect(-.298,-.5,.19,.5)
   if(mask.includes('f'))rect(-.298,0,.19,.5)
  }
 }
 b.pop()
}
function medallion(b,x,y,z,ry=0,rx=0,size=1){
 b.push(x,y,z,rx,ry,0,size,size,size)
 b.rod([0,0,-.033],[0,0,.025],.201,gold,chrome,20)
 b.rod([0,0,.023],[0,0,.037],.166,ink,enamel,18)
 for(let s of sides)b.tube([[s*.065,-.045,.04],[s*.123,0,.041],[s*.065,.046,.04]],.013,white,lens,5)
 b.rod([-.026,-.086,.04],[.026,.082,.04],.014,white,lens,5)
 b.pop()
}
// Hand-lettered hood crests. Each emblem is stamped on the body rather
// than floating above it. Conforming to the same stations keeps the
// checkers and repeating seigaiha wave pattern continuous over the seams.
function hoodLivery(b,r){
 const {m,id,L,W,F,B,R,trim,shadow,light}=r
 const z=[.951,1.316,1.103,1.195,1.122,.926][m]
 const size=[.184,.206,.177,.205,.186,.133][m]
 const cell=[.133,.156,.114,.084,.165,.111][m]
 const start=b.pos.length
 const disk=(x,y,z,d,c,n=18)=>{
  if(b.simple){
   const k=min(10,n)
   b.face(Array.from({length:k},(_,i)=>[x+d*cos(i*TAU/k),y+d*sin(i*TAU/k),z]),c,enamel)
   return
  }
  b.grid(n,2,(u,v)=>[x+d*v*cos(TAU*u),y+d*v*sin(TAU*u),z],c,enamel,{reverse:true})
 }
 const line=(pts,w,c,depth=.008)=>{
  for(let j=1;j<pts.length;j++){
   const [x1,y1]=pts[j-1],[x2,y2]=pts[j]
   const d=w*.5/Math.hypot(x2-x1,y2-y1)
   const x=(y2-y1)*d,y=(x1-x2)*d
   b.face([[x1+x,y1+y,depth],[x2+x,y2+y,depth],[x2-x,y2-y,depth],[x1-x,y1-y,depth]],c,enamel)
  }
 }
 b.push(0,0,z,-PI/2,0,0,size,size,1)
 const dark=0x19152e
 disk(0,0,.008,1.068,dark,26)
 disk(0,0,.012,.973,id===4?gold:white,26)
 disk(0,0,.016,.864,dark,24)
 // Styling favors solid, simplified forms that read at windshield distance.
 if(id===0){
  line([[-.48,-.531],[-.46,.57],[.44,.53],[.49,-.52],[-.48,-.53]],.118,trim,.021)
  line([[-.18,-.44],[.184,.467]],.14,light,.022)
  disk(.399,.482,.023,.182,trim,10)
 }else if(id===1){
  for(let j=-1;j<=1;j++){
   line([[0,-.364],[j*.394,.434-abs(j)*.164]],.203,trim,.021)
   disk(j*.394,.421-abs(j)*.148,.021,.157,trim,10)
  }
  disk(0,-.339,.024,.188,light,10)
 }else if(id===2){
  disk(0,-.163,.021,.338,trim)
  for(let s of sides){
   disk(s*.462,.229,.021,.203,trim,10)
   line([[s*.168,-.13],[s*.44,.16]],.121,trim,.021)
   disk(s*.139,-.068,.023,.062,light,6)
  }
 }else if(id===3){
  for(let s of sides){
   disk(s*.23,.185,.021,.311,trim)
   line([[s*.327,.138],[0,-.431]],.367,trim,.021)
  }
  line([[0,-.441],[0,.234]],.109,shadow,.024)
 }else if(id===4){
  for(let s of sides)line([[s*.286,-.248],[s*.587,.001],[s*.286,.248]],.128,white,.024)
  line([[-.137,-.443],[.137,.436]],.122,white,.024)
 }else{
  b.face([[-.412,-.347,.022],[.527,-.347,.022],[.376,.186,.022],[-.157,.562,.022]],light,enamel)
  line([[-.555,-.422],[.547,-.422]],.117,white,.024)
 }
 b.pop()
 if(!b.simple&&m!==3){
  for(let s of sides){
   const center=[.48,.516,.598,.17,.556,.341][m]*s
   for(let j=-1;j<=1;j++){
    const x=center+j*cell*.837
    for(let a=0;a<3;a++){
     const rad=cell*(.379-a*.125)
     b.grid(7,1,(u,v)=>{
      const theta=u*PI+.014,t=rad-v*cell*.069
      return [x+t*cos(theta),.014,z+.027-t*sin(theta)]
     },a===1?white:shadow,enamel)
    }
   }
  }
 }
 const height=(x,t)=>{
  const v=t/L
  if(m===2&&abs(x)<.339)return 1.848
  if(m===3||m===5){
   const rows=singleRows(m),w=stations(rows,v,1)
   return stations(rows,v,2)-.124*(x/w)**2
  }
  const rows=shapes[m],w=.5*W*.927*stations(rows,v,1)
  const d=min(abs(t-F),abs(t-B)),ra=clearance(r)
  const edge=d<ra?max(r.sill,R+sqrt(max(0,ra*ra-d*d))):r.sill
  const crown=stations(rows,v,2)
  return raisedCap(crown,edge,stations(rows,v,3),x/w)
 }
 for(let i=start;i<b.pos.length;i+=3){
  const x=b.pos[i],t=b.pos[i+2]
  b.pos[i+1]+=.015+height(x,t)
  const nx=(height(x-.002,t)-height(x+.002,t))/.004
  const nz=(height(x,t-.002)-height(x,t+.002))/.004
  const mag=Math.hypot(nx,nz,1)
  b.nor[i]=nx/mag;b.nor[i+1]=1/mag;b.nor[i+2]=nz/mag
 }
}

// The tail is the player's usual view of the car. Give each wing a simple,
// high-contrast graphic with readable negative space above the running number.
function tailLivery(b,r,width,y,z){
 const {m,id,trim,light,shadow}=r
 const span=width-.064,wing=m===3||m===5||m===1
 const h=m===3?.143:.177
 const c=id===4?ink:id===2?0x902439:shadow
 const top=y+(m===3?.034:wing?-.039:-.061)
 b.push(0,top,z-(wing?.209:.148),-.219,PI)
 b.box(0,0,0,span*2+.028,h+.055,.095,ink,.023)
 b.box(0,.009,.046,span*2,h,.029,c,.014,enamel)
 const strip=(x,y,w,d,c,a=0)=>{
  b.push(x,y,.071,0,0,a).box(0,0,0,w,d,.012,c).pop()
 }
 if(id===0){
  // Scalloped seaweed with a pale leaf edge.
  const wave=(u,v)=>[span*(u-.5)*1.963,.033*sin(u*PI*8)-.043+.119*v,.068]
  b.grid(36,1,wave,(u,v)=>v?0x8cdf32:0x25aa46,enamel)
  b.grid(36,1,(u,v)=>{
   const p=wave(u,v*.234)
   p[2]+=.005
   return p
  },0xe2ff71,lens)
 }else if(id===1){
  for(let s of sides)for(let j=0;j<4;j++)strip(s*span*(.106+j*.232),.011,span*.123,h*.918,j===0?white:j===3?trim:0xffcb40,-s*.486)
 }else if(id===2){
  b.oval(0,.006,.061,.281,.085,.017,0xffda8f,vinyl,12,6)
  for(let s of sides){
   strip(.068*s,.006,.013,.145,0xb96441)
   for(let j=0;j<2;j++)strip(s*span*(.529+j*.145),.013,.075,h*.91,light,s*.403)
  }
 }else if(id===3){
  for(let s of sides)for(let j=0;j<3;j++)strip(s*span*(.469+j*.172),.009,.089,h*.905,j===1?white:trim,s*.573)
 }else if(id===4){
  for(let s of sides){
   strip(span*.6*s,.038,span*.592,.059,0xff7731)
   strip(span*.6*s,-.031,span*.592,.054,0xb2ed3d)
  }
  medallion(b,0,.017,.081,0,0,m===3?.79:1.061)
 }else{
  // A sharp tooth pattern set into Same's purple sash.
  b.box(0,-h*.273,.066,span*1.94,h*.445,.018,trim)
  const count=m===0?8:10
  for(let i=0;i<count;i++){
   const x=(i/count-.5)*span*1.872,size=span*1.868/count
   b.face([[x,.073,.081],[x+size*.49,-.042,.081],[x+size*.932,.073,.081]],0xfffdf1,vinyl)
  }
 }
 b.pop()
}
function doorLivery(b,r,s){
 const {m,id,door,doorY,trim,light,shadow}=r
 const w=[.43,.579,.431,.64,.482,.553][m]
 b.push(s*door,doorY,0,-.08,s*PI/2)
 b.box(0,-.014,-.017,2*w,.447,.061,shadow,.021)
 b.box(0,.182,.014,w*1.91,.035,.023,light,.007)
 b.box(0,-.204,.014,w*1.936,.067,.025,trim,.009)
 if(!b.simple){
  const rect=(x,y,k,h,col,angle=.14)=>{
   b.push(x,y,.031,0,0,s*angle)
   b.face([[-k/2,-h/2,0],[k/2,-h/2,0],[k/2,h/2,0],[-k/2,h/2,0]],col,enamel)
   b.pop()
  }
  if(w>.48)for(const side of sides){
   const n=w>.55?2:1
   for(let j=0;j<n;j++)rect(side*(.417+j*.076),-.004,.043,.309,j?light:trim,.136)
  }
  if(id===0){
   b.grid(32,1,(u,v)=>[(u-.5)*2*w*.857,-.211+.015*sin(u*8*PI)+.023*v,.032],light,vinyl)
  }else if(id===1||id===3){
   for(let j=-3;j<=3;j++)rect(w*j*.246,-.207,.054,.052,j%2?light:white,-.531)
  }else if(id===2){
   for(let d of sides)for(let j=0;j<2;j++)rect(d*(.177+.071*j),-.203,.046,.071,light,-.411)
  }else if(id===4){
   rect(0,-.22,w*1.858,.026,light,0)
   for(let j=-2;j<=2;j++)rect(w*j*.359,-.189,.027,.031,white,-.315)
  }else{
   for(let j=-4;j<=4;j++){
    const x=.179*w*j
    b.face([[x-.057,-.176,.032],[x,-.233,.032],[x+.057,-.176,.032]],white,vinyl)
   }
  }
 }
 b.pop()
}
function themeKit(b,r){
 const {L,F,m,trim,shadow,light,id,door,doorY}=r
 const width=[.668,.938,1.04,.988,.924,.927][m],sy=[.976,1.273,1.764,1.123,1.654,1.295][m],sz=-L*.419
 tailLivery(b,r,width,sy,sz)
 for(let s of sides){
  doorLivery(b,r,s)
  if(id===0){
   // An upturned seaweed lip trails off into the two rolled ends.
   const n=b.simple?12:20
   const curl=Array.from({length:n},(_,i)=>{
    const t=i/(n-1),a=t*PI*2.122,r=.248-.19*t
    return [s*(width-.162+r*sin(a)),sy+.176-.956*r*cos(a),sz-.034-t*.126]
   })
   b.tube(curl,curl.map((p,j)=>.096-j*.057/n),trim,vinyl,8)
   if(!b.simple)b.tube(curl.map(([x,y,z],i)=>[x,y,z-.09+i*.057/n]),.022,0xe9ff71,lens,5)
   b.tube(Array.from({length:9},(_,i)=>[s*(door-.043+.023*sin(i*1.9)),doorY+.283+.034*sin(i*2),-.403+i*.102]),.037,trim,vinyl,5)
  }else if(id===1){
   // Three red fan blades at each wingtip echo Ebi's tail.
   for(let j=-1;j<=1;j++){
    b.push(s*(width-.101),sy+.016,sz-.008,-.173-.139*j,0,-s*(.285+.597*j))
    b.oval(0,.206,0,.107,.271-abs(j)*.023,.092,0xff4123,vinyl,10,6)
    if(!b.simple){
     b.oval(.011,.311,-.076,.027,.093,.018,0xffae56,vinyl,7,4)
     b.oval(.016,.309,.078,.023,.101,.019,0xff9d56,vinyl,6,4)
    }
    b.pop()
   }
   b.oval(s*(width-.092),sy+.027,sz-.017,.157,.101,.135,shadow)
  }else if(id===2){
   // Matched twin claws top the front fenders. Two aqua slashes on the tips.
   const y=[.927,1.096,1.813,.716,1.578,.831][m]
   const x=[.624,.752,.861,.728,.748,.728][m]
   const open=m===3||m===5,scale=open?.787:1
   b.push(s*x,y-.062,open?m===3?.302:.201:F-.11,.075,0,-s*.11,scale,scale,scale)
   b.oval(0,.018,-.119,.152,.115,.19,trim)
   b.tube([[0,.022,-.076],[s*.061,.085,.049],[s*.115,.129,.177],[s*.106,.143,.315],[s*.036,.13,.43]],
    [.12,.126,.109,.073,.007],trim,enamel,8)
   b.tube([[0,.041,-.044],[-s*.1,.079,.087],[-s*.127,.091,.213],[-s*.084,.112,.277]],[.12,.091,.067,.006],trim,enamel,8)
   for(let j=0;j<2;j++)b.rod([s*.11,.149,.123+j*.076],[s*.018,.192,.042+j*.076],.018,light,lens,6)
   b.pop()
   // The rear pair stand up like pincers around the pickup bed.
   b.push(s*(width-.139),sy+.027,sz-.053,-.18,0,-s*.267)
   b.oval(0,0,0,.169,.108,.144,trim)
   b.tube([[s*.036,.046,0],[s*.102,.117,0],[s*.152,.224,0],[s*.134,.318,0],[s*.081,.427,0],[s*.02,.467,0]],[.106,.124,.089,.066,.044,.007],trim,enamel,8)
   b.tube([[-s*.071,.03,0],[-s*.108,.131,0],[-s*.113,.23,0],[-s*.069,.314,0]],[.1,.094,.069,.009],trim,enamel,8)
   for(let j=0;j<2;j++)b.push(s*(-.064+j*.092),.018,-.131,0,0,s*.394).box(0,0,0,.046,.127,.039,light,.009).pop()
   b.pop()
  }else if(id===3){
   // Shield-shaped, two-lobed leaves arcing over the fenders.
   b.push(s*(width-.114),sy-.056,sz,-.268,PI,s*.448,1.137,1.23,1.15)
   b.rod([0,0,0],[0,.204,.013],.031,shadow,vinyl)
   for(let d of sides)b.push(d*.074,.236,0,0,0,-d*.446).oval(0,0,0,.111,.177,.055,0x278837,vinyl).pop()
   b.rod([0,.067,.049],[0,.325,.051],.021,0xe6ff49,vinyl,6)
   for(let j=0;j<2;j++)for(let d of sides)b.rod([0,.138+j*.076,.053],[d*.123,.225+j*.075,.055],.013,trim,vinyl,5)
   b.pop()
  }else if(id===4){
   // The marbling continues over both end plates as they sweep upward.
   b.push(s*(width-.129),sy+.014,sz-.022,-.297,0,-s*.288)
   b.box(0,.024,0,.304,.137,.351,ink,.034)
   b.box(0,.084,0,.277,.083,.351,white,.035,vinyl)
   b.box(0,.207,-.004,.268,.204,.333,0xff6e31,.039,vinyl)
   for(let j=-1;j<=1;j++){
    b.push(0,.209+j*.047,-.171,0,0,-.182*s).box(0,0,0,.19,.018,.011,0xffdcaf).pop()
    b.push(0,.311,j*.075,0,.205).box(0,0,0,.201,.011,.025,0xffdcaf).pop()
   }
   b.push(s*.148,.154,0,0,0,-s*.041)
    .box(0,0,0,.102,.371,.322,0x4d9023,.045)
    .box(-s*.024,.046,-.007,.088,.329,.342,0xb5ee39,.037)
    .pop()
   b.pop()
   if(m===4)medallion(b,s*(width-.103),sy-.067,sz-.243,PI,-.212,.587)
  }else if(id===5){
   // Raised swept shark fin and belt stripes.
   b.push(s*(width-.112),sy-.074,sz,0,0,-s*.263)
   const fin=[[0,.008,.012],[s*.018,.147,-.027],[s*.054,.309,-.117],[s*.119,.433,-.184],[s*.191,.49,-.27]]
   b.tube(fin,[.158,.149,.11,.059,.007],0x1965df,enamel,10)
   b.tube([[-s*.065,.133,-.128],[-s*.012,.273,-.187],[s*.072,.421,-.218],[s*.161,.477,-.257]],[.025,.023,.017,.003],0x72daff,lens,5)
   b.oval(0,.063,0,.165,.069,.161,trim)
   b.pop()
   for(let j=0;j<2;j++)b.box(s*(door-.013),doorY+.229+j*.059,.014,.064,.055,.803,j?trim:shadow,.014)
  }
 }
 hoodLivery(b,r)
}

function wheelShell(b,r,low=false){
 const {R,T,trim,color,big,m}=r
 // Positive X is outboard, mirror the negative-X pair when assembling.
 const radius=big?R*(low?.968:.959):R
 let rings=[[-.489,.565],[-.49,.816],[-.419,.944],[-.302,.989],[.066,1],[.309,.992],[.428,.951],[.501,.824],[.493,.698],[.47,.564]]
 if(low)rings=[[-.5,.66],[-.326,1],[.317,1],[.5,.76],[.489,.57]]
 b.grid(low?(big?16:12):22,rings.length-1,(u,v)=>{
  let [x,a]=rings[Math.round(v*(rings.length-1))]
  return [x*T,sin(TAU*u)*a*radius,cos(TAU*u)*a*radius]
 },(u,v)=>v>.75?tire:0x181a27,rubber,{wrapX:true,reverse:true,tileX:3})
 const cyl=(x,z,k,c,s=chrome,n=16)=>b.rod([x*T,0,0],[z*T,0,0],k*R,c,s,n)
 cyl(-.484,.46,.664,black,rubber)
 if(low){
  // Simplified projecting cleats preserve the rolling outline under the
  // monster truck and crawler. Two outward faces replace a whole tread block.
  if(big||m===5)for(let j=0;j<12;j++){
   const z=radius*.975,tip=R*1.003,w=T*.367,k=R*.083
   b.push(0,0,0,j*TAU/12)
    .face([[-w,-k,z],[w,-k,z],[w,-k,tip],[-w,-k,tip]],0x121926,rubber)
    .face([[-w,-k,tip],[w,-k,tip],[w,k,tip],[-w,k,tip]],0x2a2938,rubber)
    .pop()
  }
  cyl(.46,.507,.607,steel);cyl(.505,.527,.469,ink,enamel)
  for(let j=0;j<5;j++)b.push(.539*T,0,0,j*TAU/5)
    .face([[0,0,-R*.061],[0,.54*R,-R*.066],[0,.54*R,R*.068],[0,0,R*.061]],color,enamel).pop()
  cyl(.527,.593,.191,r.light,enamel,8)
  return
 }
 cyl(.449,.485,.666,m===0||m===3?white:silver)
 cyl(.481,.507,.573,big?color:0x364161,enamel)
 cyl(.502,.52,.478,black,rubber)
 cyl(.511,.537,.38,steel,chrome)
 cyl(.532,.542,.345,0x414b66)
 if(big||m===5){
  const count=big?16:19
  for(let j=0;j<count;j++){
   b.push(0,0,0,j*TAU/count)
   for(let sign of sides)b.push(sign*T*.236,0,radius*.992,0,0,sign*.297)
       .box(0,0,0,T*.476,R*(m===4?.20:.159),R*.096,tire,0,rubber).pop()
   b.pop()
  }
 }else{
  for(let j of [-.123,.123]){
   b.push(j*T,0,0,0,PI/2)
   b.arc(0,0,0,R*.994,.009,black,rubber,0,TAU,22)
   b.pop()
  }
 }
 // Disc, split spokes and rim bolts remain legible from the side.
 const spokes=[6,5,6,7,5,5][m]
 for(let i=0;i<spokes;i++){
  b.push(0,0,0,i*TAU/spokes)
  b.push(T*.559,R*.309,0,.22)
  b.box(0,0,0,T*.078,R*.519,R*(big?.109:.13),m===4?white:color,0,enamel)
  if(m===1||m===3)b.rod([T*.022,-R*.15,0],[T*.037,R*.217,R*.128],R*.026,silver,chrome,5)
  b.pop()
  b.rod([T*.481,R*.599,0],[T*.512,R*.599,0],R*.029,big?gold:ink,chrome,5)
  b.pop()
 }
 cyl(.52,.64,.186,0x182338,enamel,8)
 cyl(.631,.668,.139,r.id===4?gold:r.id===5?trim:r.light,r.id===4?chrome:enamel,8)
 cyl(.662,.683,.068,r.shadow,enamel,6)
 b.push(T*.465,0,0,0,PI/2)
 b.arc(0,0,0,R*.81,.017,m===3||m===5?trim:r.light,vinyl,.028,.942,7)
 b.arc(0,0,0,R*.81,.017,m===3||m===5?trim:r.light,vinyl,PI,PI+.843,7)
 b.pop()
}
export function steeringGeometry(r,radius){
 const b=new Sculpt(false,rubber)
 // Open race yoke shows the driver's smile even from a low garage camera.
 b.arc(0,0,0,radius,.029,ink,rubber,PI*.958,PI*2.042,17)
 for(let j of [-1,0,1]){
  const a=j*1.702-PI/2
  b.rod([0,0,0],[cos(a)*radius,sin(a)*radius,0],.023,steel,chrome,5)
 }
 b.rod([0,0,.069],[0,0,-.043],.061,ink,rubber)
 b.rod([0,0,-.041],[0,0,-.058],.047,r.trim,vinyl)
 for(let s of sides)b.oval(s*radius*.991,.132*radius,0,.034,.034,.034,gold,vinyl,6,4)
 return b
}
export function wheelGeometry(r){
 const b=new Sculpt(false,enamel)
 wheelShell(b,r)
 // One geometry and one transform per wheel even when two views see the
 // same wheel at different levels of detail. Only its draw range changes.
 b.rimSplit=b.idx.length
 b.simple=true
 wheelShell(b,r,true)
 return b
}
function axle(b,r){
 const {X,F,B,R,T,sill,big,m}=r
 for(let z of [F,B]){
  if(b.simple){
   b.rod([-X+.056,R,z],[X-.056,R,z],big?.109:.046,tire,rubber)
   if(big||m===5)for(const s of sides)
    b.rod([s*.46,sill+(big?.404:.287),z-.106],[s*(X-T*.517),R,z],.061,steel,chrome,7)
   continue
  }
  if(big){
   b.rod([-X+.178,R,z],[X-.178,R,z],.102,tire,rubber)
   b.oval(0,R,z,.259,.228,.221,tire,rubber)
  }
  for(let s of sides){
   const x=s*(X-T*.527)
   for(let side of sides)b.rod([s*.26,sill+.099,z+side*.282],[x,R,z],.045,0x2d394d,enamel,7)
   if(big||m===5){
    const a=[x,R*.933,z],c=[s*(X-(big?.636:.468)),sill+(big?.531:.511),z-.106]
    b.rod(a,c,.053,silver,chrome,7)
    if(!b.simple)b.tube(Array.from({length:23},(_,i)=>{
     const t=.172+i/29
     return [x+(c[0]-x)*t+.083*sin(i*1.8),a[1]+(c[1]-a[1])*t,z-.106*t+.083*cos(i*1.8)]
    }),.021,gold,chrome,4)
   }
  }
 }
}
// Monotone cubic interpolation preserves stamped creases without overshooting
// the narrow nose or introducing a bulge around a returning wheel arch.
function stations(rows,z,k){
 const n=rows.length
 if(z<=rows[0][0])return rows[0][k]
 if(z>=rows[n-1][0])return rows[n-1][k]
 let j=0;while(rows[j+1][0]<z)j++
 const a=rows[j],b=rows[j+1],d=b[0]-a[0],t=(z-a[0])/d
 const slope=j=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0])
 const grad=i=>{
  if(i===0||i===n-1)return slope(i===0?0:n-2)
  const m=slope(i-1),p=slope(i)
  return m*p<=0?0:2*m*p/(m+p)
 }
 return a[k]+(b[k]-a[k])*(3-2*t)*t*t+d*t*(1-t)*((1-t)*grad(j)-t*grad(j+1))
}
const shapes=[
 // normalized z, width fraction, crown height, shoulder drop
 [[-.5,.804,.737,.052],[-.456,.969,.834,.065],[-.317,1,.896,.067],[-.1,.947,.837,.048],[.137,.947,.848,.048],[.309,.992,.885,.05],[.45,.914,.744,.04],[.5,.805,.679,.04]],
 [[-.5,.88,.812,.07],[-.411,.997,.948,.075],[-.31,1.025,.989,.079],[-.088,.913,.876,.045],[.161,.936,.91,.046],[.286,.997,.967,.067],[.427,.947,.806,.077],[.5,.764,.502,.059]],
 [[-.5,.918,1.559,.025],[-.466,.985,1.63,.035],[-.339,1.007,1.727,.072],[-.18,.987,1.633,.057],[.189,.989,1.674,.052],[.313,.995,1.749,.036],[.469,.959,1.582,.041],[.5,.903,1.493,.04]],
 null,
 [[-.5,.647,1.252,.065],[-.389,.798,1.371,.076],[-.201,.903,1.36,.041],[.032,.925,1.36,.027],[.287,.896,1.448,.035],[.469,.869,1.336,.051],[.5,.696,1.254,.059]],
 null
]
function clearance(r){return r.R+.063+.13*r.T}
function raisedCap(top,edge,drop,x){
 const shoulder=min(1,max(0,(abs(x)-.29)/.711))
 return top-drop*x**4+max(0,edge+.114-top)*shoulder*shoulder*(3-2*shoulder)
}
function stampedBody(b,r){
 const {m,W,L,R,F,B,trim,color,shade,shadow,sill}=r,rows=shapes[m],half=W/2
 const wheel=clearance(r)
 const n=b.simple?22:50
 const stationsAt=[]
 for(let i=0;i<=n;i++)stationsAt.push((i/n-.5)*L)
 if(!b.simple)for(let axle of [B,F]){
  for(let j=0;j<=10;j++){
   let z=axle+wheel*cos(PI*j/10)
   if(z>-.5*L&&z<.5*L)stationsAt.push(z)
  }
 }
 stationsAt.sort((a,b)=>a-b)
 const profile=stationsAt.map(z=>{
  const d=min(abs(z-F),abs(z-B))
  const edge=d<wheel?max(sill,R+sqrt(wheel*wheel-d*d)):sill
  const w=half*stations(rows,z/L,1),top=stations(rows,z/L,2),drop=stations(rows,z/L,3)
  return {z,w,top,drop,edge}
 })
 const idx=v=>Math.round(v*(profile.length-1))
 const cap=(x,v)=>{
  const {z,w,top,drop}=profile[idx(v)]
  return [x*w*.927,raisedCap(top,profile[idx(v)].edge,drop,x),z]
 }
 const shoulder=(t,v,s)=>{
  const {z,w,top,drop,edge}=profile[idx(v)]
  if(t<.334)return [s*w*(.927+.073*t*3),max(edge+.114,top)-drop-.053*t*3,z]
  if(t<.668)return [s*w,edge+.022,z]
  return [s*(w-.046),edge,z]
 }
 const span=profile.length-1
 b.grid(b.simple?4:12,span,(u,v)=>cap(2*u-1,v),color,enamel,{reverse:true,tileY:3})
 for(let s of sides){
  b.grid(3,span,(u,v)=>shoulder(u,v,s),color,enamel,{reverse:s>0,tileY:3})
  for(let j=0;j<2;j++){
   const k=[.098,.203][j]
   b.grid(1,span,(u,v)=>{
     let p=cap(s*(k+u*(j?.03:.085)),v)
     p[1]+=.009
     return p
   },j===0?(m===2?shadow:white):trim,enamel,{reverse:s>0})
  }
  if(!b.simple){
   for(let axle of [B,F]){
    const pts=[]
    for(let j=0;j<=16;j++){
     let a=PI*j/16,z=axle+wheel*cos(a)
     if(abs(z)>L*.5)continue
     let w=half*stations(rows,z/L,1)
     pts.push([s*(w+.005),max(R+wheel*sin(a),sill),z])
    }
    b.tube(pts,m===2||m===4?.057:.035,m===0?shade:ink,rubber,5)
    b.tube(pts.map(([x,y,z])=>[x+.005*s,y+.059,z]),.017,m===4?trim:color,enamel,5)
   }
  }
 }
 for(let end of [0,1]){
  const {w,top,z,drop,edge}=profile[idx(end)]
  b.grid(10,1,(u,v)=>{
   const [x,h]=cap(u*2-1,end)
   return [x,edge+(h-edge)*v,z]
  },color,enamel,{reverse:!end})
  for(let s of sides){
   const a=cap(s,end),cc=[s*w*.927,edge,z]
   b.face([a,shoulder(.333,end,s),shoulder(.667,end,s),cc],shade,enamel,s*(end?1:-1)>0)
  }
 }
 // Inboard dark wheelhouses, floor and continuous rocker return.
 // Allow the leading inside corner of a steered tire to sweep inward.
 const floorW=r.X-r.T*.529-r.R*.278-(r.big?.073:.035)
 b.box(0,sill+.13,0,2*floorW,.27,L*.924,ink,.038,rubber)
 for(let s of sides){
  const dz=F-B-2*wheel
  b.box(s*half*.739,sill+.087,(B+F)*.5,.337,.242,dz,shade,.041)
  b.box(s*half*.817,sill+.048,(B+F)*.5,.288,.082,dz+.133,ink,.024)
  for(let axle of [F,B])b.box(s*(floorW-.016),sill+.193,axle,.077,.402,1.1*R,black,.024)
 }
}

function singleRows(m){
 return m===3?[[-.5,.324,.572],[-.327,.486,.729],[-.073,.556,.781],[.16,.388,.726],[.261,.306,.661],[.466,.186,.475],[.5,.178,.369]]:
  [[-.5,.348,.652],[-.356,.487,.743],[-.153,.704,.827],[.044,.636,.85],[.189,.576,.794],[.394,.359,.689],[.498,.29,.576]]
}
function singleSeat(b,r){
 const {L,W,F,B,trim,sill,color,shade,m,R}=r
 const gp=m===3
 // Narrow central backbone, venturi floors and smooth side pods. The RC
 // buggy ride height and crossed bracing stay visible past the shorter nose.
 b.box(0,sill+.058,(F+B)*.5,W*.92,.126,F-B-2*(R+.087),ink,.042)
 b.box(0,sill+.166,-.127,.735,.33,L*.852,shade,.087)
 b.box(0,sill+.027,F+.586,.427,.097,.319,black,.023)
 const rows=singleRows(m)
 const top=(u,v)=>{
  const q=stations(rows,v-.5,1),y=stations(rows,v-.5,2)
  return [u*q,y-.124*u*u,L*(v-.5)]
 }
 const seg=b.simple?12:26
 b.grid(8,seg,(u,v)=>top(u*2-1,v),color,enamel,{reverse:true})
 for(let e of [0,1])b.grid(7,1,(u,v)=>{
  let [x,y,z]=top(u*2-1,e)
  return [x,sill+(y-sill)*v,z]
 },shade,enamel,{reverse:e===0})
 for(let s of sides){
  b.grid(2,seg,(u,v)=>{
   const [x,y,z]=top(s,v)
   return [x*(.749+.324*u),sill+(y-sill)*u,z]
  },color,enamel,{reverse:s<0})
  b.grid(1,seg,(u,v)=>{
   const p=top(s*(.114+.163*u),v)
   p[1]+=.008;return p
  },white,enamel,{reverse:s>0})
  // Multi-plane splitter with aero end caps.
  b.box(s*.622,sill+.017,F+.646,.999,.081,.237,black,.019)
  b.box(s*1.062,sill+.142,F+.665,.103,.324,.263,color,.024)
  b.push(s*.613,sill+.136,F+.64,.208).box(0,0,0,.926,.127,.208,color,.028)
    .box(0,.072,.079,.882,.025,.069,trim,.007).pop()
  b.box(s*.679,sill+.227,-.032,.538,.308,gp?1.332:1.164,color,.081)
  b.box(s*.701,sill+.343,gp?.635:.518,.413,.136,.086,black,.032)
  b.push(s*.659,sill+.422,-.038,.061)
   .box(0,0,0,.506,.094,gp?1.216:1.089,color,.038)
   .box(s*.091,.056,0,.094,.017,.992,trim)
   .pop()
  for(let j=0;j<4;j++)b.push(s*.64,sill+.479,-.431+j*.088,.301).box(0,0,0,.216,.043,.042,ink).pop()
 }
 if(gp){
  b.rod([0,.618,-.827],[0,1.166,-.717],.265,color,enamel,10,.139)
  b.oval(0,1.117,-.683,.139,.064,.078,ink)
 }else{
  for(let s of sides){
   b.rod([s*.21,.604,F-.085],[s*.423,.984,F-.286],.058,steel)
   b.rod([s*.21,.621,B],[s*.381,1.078,B+.029],.064,steel)
  }
  b.rod([-.437,.972,F-.286],[.437,.972,F-.286],.069,ink,enamel)
  b.rod([-.424,1.07,B],[.424,1.07,B],.071,ink,enamel)
  b.box(0,.485,-1.16,.864,.302,.657,black,.067)
  b.box(0,.623,-1.169,.642,.125,.473,gold,.026)
  for(let j=0;j<4;j++)b.box(0,.695,-1.324+j*.102,.594,.054,.044,ink)
  b.rod([.512,.66,-.923],[.579,1.012,-.963],.051,black,vinyl,7,.034)
  b.oval(.579,1.012,-.963,.057,.055,.056,steel,chrome,8,4)
 }
}

// Hinged at the socket above the RC chassis. A folded, forked pennant
// reads from the side and from directly behind the car.
export function aerialGeometry(r){
 const b=new Sculpt()
 b.tube([[0,0,0],[.082,.547,-.164],[.15,1.174,-.374],[.183,1.443,-.51]],.026,black,vinyl)
 b.oval(.183,1.443,-.51,.074,.077,.074,r.light)
 const at=(u,v,s)=>{
  const q=u*(.788+.424*abs(v-.5))
  return [.145+.027*v+.296*q,1.142+.208*v-.034*q,
          -.358-.108*v-.199*q+.028*sin(8*q+v)+.004*s]
 }
 for(const s of sides)b.grid(9,4,(u,v)=>at(u,v,s),
   u=>u>.33&&u<.54?white:u>.81?r.light:r.trim,vinyl,{reverse:s<0})
 for(const v of [0,1])b.tube(Array.from({length:8},(_,j)=>at(j/7,v,0)),.012,r.shadow,vinyl,4)
 return b
}
function cockpit(b,r){
 const {m,seat,deck,peak,trim,color,shade}=r
 const half=[.59,.693,.793,.501,.718,.617][m],pane=[.553,.665,.614,.577,.635,.604][m]+seat
 const gap=peak-deck
 b.box(0,deck+.034,seat,half*2.061,.189,1.211,ink,.077,rubber)
 b.rod([0,deck+.084,r.pilotZ],[0,deck+.246,r.pilotZ],.269,black,rubber,12,.221)
 b.box(0,deck+.145,seat-.463,half*1.836,.476,.31,black,.125,rubber)
 b.box(0,deck+.197,seat-.601,half*1.574,.375,.104,shade,.049)
 for(let s of sides){
  b.box(s*(half-.044),deck+.077,seat,.119,.188,.973,color,.046)
  b.box(s*(half-.031),deck+.154,seat+.028,.082,.046,.837,trim,.019)
  b.rod([s*half*.67,deck+.09,pane-.133],[s*half*.706,peak-.029,pane-.217],.034,tire)
 }
 // Segmented reflective windshield with an ink-blue gasket and bright seal.
 const at=(u,v)=>{
  let x=u*2-1
  return [x*half*(1.067-v*.111),deck+.064+(gap-.048)*v-.061*x*x,pane+.199-.104*x*x-v*r.rake]
 }
 b.grid(12,3,at,(u,v)=>blend(0x102344,0x2a92bf,v*.947),glass)
 b.grid(12,3,(u,v)=>at(1-u,v),0x18203f,glass)
 b.tube(Array.from({length:13},(_,j)=>at(j/12,1)),m===2?.043:.026,black)
 b.tube(Array.from({length:13},(_,j)=>at(j/12,0)),.043,shade)
 for(let s of sides){
   let u=s>0?1:0
   b.rod(at(u,.013),at(u,1),.032,ink)
   if(m!==2&&m!==4){
    b.rod([s*half,deck+.07,pane-.067],[s*(half+.142),deck+.198,pane-.12],.024,ink)
    b.box(s*(half+.164),deck+.198,pane-.12,.22,.098,.119,color,.035)
    b.box(s*(half+.17),deck+.197,pane-.185,.175,.068,.027,0x80c6e9,.011,glass)
   }
 }
 if(!b.simple)for(let j=0;j<2;j++){
  let q=.154+.048*j
  let point=(u,v)=>{let p=at(q+.026*u+.092*v,v*.741+.127);p[2]+=.006;return p}
  b.grid(1,3,point,j?0x5ab5ce:0x9edceb,lens)
 }
}
function spoiler(b,r){
 const {m,L,deck,color,trim}=r
 const z=-L*.419,y=[.955,1.261,1.749,1.096,1.608,1.281][m],w=[.748,.971,1.029,1.033,.931,.978][m]
 if(m===0||m===2||m===4){
  b.box(0,y-.05,z,w*2,.178,.286,color,.047)
  b.box(0,y+.04,z-.052,w*1.99,.034,.099,trim,.013)
 }else{
  for(let s of sides){
   b.rod([s*.428,deck-.169,z+.119],[s*.438,y,z],.062,ink,chrome,7)
   b.push(s*w,y+(m===3?.078:-.046),z,.089)
    .box(0,0,0,.108,m===3?.308:.327,.477,color,.054)
    .box(0,.119,.103,.118,.069,.218,white,.027).pop()
   if(m===5)for(let j=0;j<3;j++)b.rod([s*.398,y-.03,z],[s*(.412+.139*j),y-.367,z-.092],.022,steel,chrome,5)
  }
  b.push(0,y-.026,z,.116).box(0,0,0,w*2,.112,.39,m===3?ink:color,.044)
    .box(0,.066,-.075,w*1.966,.023,.076,trim,.008)
    .box(0,.067,.017,w*1.94,.02,.044,white,.006)
    .pop()
  b.box(0,y-(m===3?.174:.214),z-.031,w*1.89,.061,.249,black,.021)
  if(m!==1)b.box(0,y-.149,z-.104,w*1.89,.057,.141,color,.023)
 }
}
function bodyTrim(b,r){
 const {L,W,m,deck,trim,color,shade,big,sill}=r,z=L/2
 const y=[.44,.411,1.213,.344,1.054,.507][m]
 // Return lips under both valances. The exhaust opening is recessed in a
 // rolled titanium sleeve so the tip reads as a tube, even at racing speed.
 const base=m===1?.209:y-.233
 if(m!==3&&m!==5){
  const nose=z+(big?.107:-.012)
  b.box(0,base+.06,nose,W*(big?.593:.922),.122,.204,black,.044)
  b.box(0,base+.102,nose+.086,W*(big?.552:.834),.042,.045,trim,.014)
  b.box(0,base+.036,-z+.008,W*(big?.724:.93),.163,.195,black,.037)
  b.box(0,y,z-.006,W*.508,.239,.127,ink,.041)
  for(let j=-1;j<=1;j++)b.box(0,y+j*.063,z+.063,W*.467,.022,.046,j===0?steel:0x445372,.008)
 }
 for(let s of sides){
  let ex=s*W*(m===4?.36:.26),ey=m===3?.407:m===5?.535:base+.061
  b.rod([ex,ey,-z+.14],[ex,ey,-z-.164],.106,steel,chrome,14,.109)
  b.rod([ex,ey,-z-.163],[ex,ey,-z-.173],.084,black,rubber,12)
  b.rod([ex,ey,-z-.17],[ex,ey,-z-.176],.043,0x53203a,vinyl,8)
  b.box(s*.234,max(.184,base+.02),-z+.021,.046,.153,.301,ink,.012)
  if(m===3||m===5){
   b.box(s*.237,.273,-z+.047,.489,.199,.288,ink,.048)
   b.box(s*.247,.279,-z-.102,.319,.054,.034,trim,.012)
  }
 }
 if(m===0){
  b.box(0,.658,z+.035,.32,.114,.089,white,.022)
  b.box(0,.662,z+.077,.235,.05,.022,trim)
  for(let s of sides)b.box(s*.322,.233,z+.111,.123,.208,.12,steel,.024,chrome)
 }else if(m===1){
  for(let s of sides){
   b.push(s*.851,.559,-.421,0,s*.279)
    .box(0,0,0,.156,.396,.397,shade,.066)
    .box(s*.091,.016,-.018,.041,.254,.318,ink,.017)
    .box(s*.112,.047,.014,.044,.049,.233,trim,.017)
    .pop()
   // Side intake blades.
   for(let j=0;j<3;j++)b.push(s*.516,.967,-1.172+j*.112,.166)
     .box(0,0,0,.389,.059,.046,black,.014).pop()
   b.rod([s*.308,.877,.676],[s*.264,.801,1.481],.032,ink)
  }
 }
 if(big){
   // Pickup bed with ribbed lining or exposed triangulated crawler cage.
   for(let s of sides){
    const gx=s*.747
    b.rod([gx,deck+.01,-.719],[gx,deck+.559,-.483],.065,black)
    b.rod([gx,deck+.56,-.478],[s*.687,deck-.078,-1.271],.065,m===2?steel:trim,chrome)
    b.rod([gx,deck+.564,-.48],[gx,deck+.241,.532],.051,ink)
    b.rod([gx,deck+.238,.532],[gx,deck+.097,.778],.057,black)
    b.box(s*.866,sill-.048,0,.344,.11,m===2?.744:.854,ink,.046)
    if(m===4)b.rod([s*.998,.832,-.421],[s*.974,.956,.426],.046,trim)
   }
   b.rod([-.774,deck+.532,-.478],[.774,deck+.532,-.478],.084,ink)
   b.box(0,deck+.11,-1.116,1.193,.166,.672,ink,.055)
   for(let j=-3;j<=3;j++)b.box(j*.17,deck+.204,-1.162,.046,.048,.661,0x435474)
   b.box(0,y+.029,z+.066,W*.575,.297,.19,black,.053)
   for(let j=-3;j<=3;j++)b.box(j*.13,y+.046,z+.163,.077,.252,.066,m===4?steel:trim,.029)
   b.tube([[-.675,y-.187,z+.126],[-.493,y+.221,z+.149],[.493,y+.221,z+.149],[.675,y-.187,z+.126]],.055,ink,chrome)
   for(let j=-1;j<=1;j++){
    let v=deck+.259
    b.rod([j*.219,v-.051,.704],[j*.219,v+.064,.753],.109,ink,rubber,10)
    b.rod([j*.219,v+.056,.741],[j*.219,v+.067,.784],.086,0xffdf77,lens,10)
   }
   if(m===4){
    b.rod([0,1.221,-1.612],[0,1.349,-1.799],.48,tire,rubber,19)
    b.rod([0,1.349,-1.789],[0,1.356,-1.861],.314,0x535f75,chrome,15)
    for(let j=0;j<14;j++)b.push(0,1.324,-1.746,0,0,TAU*j/14)
      .box(0,.457,0,.154,.104,.326,ink,.019,rubber).pop()
   }else{
    // Sample the hood scoop as part of the flexible bonnet. A solid flat
    // cap would cut through the badge when a hammer compresses its center.
    const top=(u,v)=>[(u-.5)*.62,1.846,1.101+(.5-v)*.506]
    b.grid(b.simple?2:10,b.simple?2:8,top,color,enamel)
    for(let s of sides){
      const e=(1+s)/2
      b.grid(6,1,(u,v)=>{
       const [x,y,z]=top(e,u)
       return [x+s*.046*(1-v),y-.118*(1-v),z+(.5-u)*.071*(1-v)]
      },color,enamel,{reverse:s<0})
      b.grid(6,1,(u,v)=>{
       const [x,y,z]=top(u,e)
       return [x+(u-.5)*.092*(1-v),y-.118*(1-v),z-s*.0355*(1-v)]
      },color,enamel,{reverse:s>0})
    }
    b.box(0,1.773,1.381,.568,.104,.061,ink,.024)
   }
 }
}
function lamps(b,lights,r){
 const {m,W,L}=r
 for(let s of sides){
   const x=s*W*[.302,.301,.312,.405,.297,.347][m],z=L/2
   const y=[.552,.593,1.417,.365,1.159,.528][m]
   if(m===0||m===4){
    const fz=z+(m===4?.103:0)
    b.rod([x,y,fz-.059],[x,y,fz+.067],.181,black,rubber,18)
    b.rod([x,y,fz+.031],[x,y,fz+.077],.149,silver,chrome,16)
    b.oval(x,y,fz+.059,.112,.113,.063,0xffffdf,lens,12)
    b.box(x,y-.052,fz+.118,.179,.036,.02,0xffea8a,.01)
   }else{
    const wing=m===3||m===5
    const sx=wing?s*.715:x
    const fz=wing?r.F+.671:z+(m===1?-.073:.096)
    const fw=m===1?.549:m===2?.374:.34
    b.push(sx,y,fz,m===1?-.389:0,s*(m===1?.231:.119),s*(m===1?.237:0))
      .box(0,0,0,fw,.176,.161,ink,.035)
      .box(0,.005,.073,fw-.058,.104,.056,steel,.018,chrome)
      .box(0,.016,.104,fw-.098,.066,.027,white,.011,lens)
      .box(-s*(fw*.262),-.034,.107,.102,.019,.021,cyan).pop()
   }
   const ty=[.539,.626,1.304,.927,1.17,.859][m]
   const tx=s*[.542,.706,.632,.686,.64,.576][m]
   const rz=-(m===3||m===5?L*.432:z)-(m===5?.087:.024)
   if(m===0||m===4){
    b.rod([tx,ty,rz+.032],[tx,ty,rz-.033],.144,black,rubber,16)
    lights.rod([tx,ty,rz-.029],[tx,ty,rz-.06],.115,red,lens,16)
    lights.rod([tx,ty,rz-.058],[tx,ty,rz-.067],.063,0xff9682,lens,14)
   }else{
    const w=m===1?.51:m===2?.326:m===5?.281:.384
    b.box(tx,ty,rz,w,.183,.147,black,.036)
    lights.box(tx,ty,rz-.076,w-.036,.113,.032,red,.012,lens)
    if(m===1){
     lights.box(tx,ty+.014,rz-.099,w-.048,.041,.022,0xffb7ab,.009,lens)
     b.box(tx+s*.139,ty-.115,rz+.012,.053,.138,.103,red,.021)
    }else for(let j=-1;j<=1;j++)
     lights.box(tx+j*.103,ty,rz-.097,.049,.1,.021,0xff9681,.004,lens)
   }
 }
}
export function chassisGeometry(r,low=false){
 const b=new Sculpt(low,enamel),lights=new Sculpt(low,lens)
 const {m,L,tag,door,doorY}=r
 axle(b,r)
 if(m===3||m===5)singleSeat(b,r)
 else stampedBody(b,r)
 cockpit(b,r)
 bodyTrim(b,r)
 spoiler(b,r)
 themeKit(b,r)
 const panelEnd=b.pos.length
 lamps(b,lights,r)
 const tagZ=m===4?-1.971:m===3||m===5?-L*.432-.143:-L*.5-.119
 raceTag(b,r,0,tag,tagZ,m===0?.693:.835,m===0?.36:.403,PI,-.236)
 for(let s of sides)raceTag(b,r,s*door,doorY,0,m===0?.696:.774,.342,s*PI/2,-.08)
 return {b,lights,panelEnd}
}

// One whole-car draw at long range. Its dimensions and number use the same
// rig as the playable model. Keep the tall and narrow open-wheel silhouettes.
export function distantShell(r){
 const b=new Sculpt(true,enamel)
 const {m,id,R,X,F,B,T,L,W,sill,deck,color,shade,trim,tag,big}=r
 const wing=m===3||m===5
 const hw=.5*W,tail=-L*.423
 b.box(0,sill+.082,0,W*.647,.165,L*.951,ink)
 if(wing){
  b.box(0,sill+.226,0,.693,.34,L*.883,color)
  b.box(0,sill+.145,F+.427,2.202,.146,.421,color)
  b.box(0,sill+.26,0,1.871,.378,1.366,color)
 }else{
  const w=[.81,.969,.902,0,.786,.861][m]
  b.box(0,deck-.198,0,2*w,.405,L*.91,color)
  b.box(0,deck+.034,0,1.91*w,.156,L*.773,color)
  b.box(0,sill+.17,0,2*w,.284,L*.961,shade)
 }
 b.box(0,deck+.097,r.seat-.376,1.194,.343,.462,black)
 b.box(0,r.peak-.152,r.seat+.539,1.151,.312,.183,sky)
 for(const z of [F,B])b.box(0,R,z,X*2,.156,.13,ink)
 b.box(0,tag,-L*.501,.703,.289,L*.091,shade)
 for(let s of sides){
  for(let z of [F,B]){
   const x=s*X,d=s*T/2
   b.rod([x-d,R,z],[x+d,R,z],R,tire,rubber,14)
   b.rod([x+d,R,z],[x+d*1.06,R,z],R*.637,color,enamel,10)
  }
  b.box(s*hw*.699,deck-.187,L*.479,.327,.152,.091,white)
  b.box(s*hw*.709,tag,-L*.496,big?.162:.23,.143,.06,red,0,lens)
  b.box(s*hw*.988,deck-.192,0,.06,.319,.712,white)
 }
 const wy=[.955,1.261,1.749,1.096,1.608,1.281][m]
 b.box(0,wy-.182,tail,.674,.376,.223,shade)
 b.box(0,wy,tail,1.988*hw,.193,.389,color)
 b.box(0,wy+.018,tail-.19,1.891*hw,.082,.056,trim)
 // A few broad strokes retain the six wing silhouettes when the whole
 // rival occupies less than a thumbprint in the distance.
 for(const s of sides){
  const x=s*(hw-.149)
  b.push(x,wy+.084,tail,-.221,0,-s*.273)
  if(id===0)b.arc(0,.134,0,.159,.064,trim,vinyl,-.773,5.48,9)
  else if(id===1){
   for(const j of sides)b.push(j*.055,.121,0,0,0,-j*.373).box(0,0,0,.121,.364,.184,trim).pop()
  }else if(id===2){
   b.tube([[0,0,0],[s*.123,.126,0],[s*.118,.271,0],[0,.406,0]],[.132,.117,.082,.009],trim)
   b.rod([0,0,0],[-s*.132,.244,0],.079,trim,enamel,5,.016)
  }else if(id===3)b.oval(0,.146,0,.144,.223,.074,0x49a132)
  else if(id===4){
   b.box(0,.065,0,.247,.286,.279,trim)
   b.box(s*.147,.073,0,.083,.318,.314,0xb5ee39)
  }else b.rod([0,0,0],[s*.139,.391,-.229],.16,0x1965df,enamel,7,.013)
  b.pop()
 }
 if(m===4)b.rod([0,1.22,-1.662],[0,1.332,-1.843],.5,tire,rubber,15)
 if(m===5)b.rod([.579,.71,-.921],[.777,2.419,-1.413],.031,ink)
 raceTag(b,r,0,tag,m===4?-1.993:-L*.552,m===0?.693:.835,m===0?.36:.403,PI,-.236)
 return b
}

// Dents are cut into the painted panels. Chassis hard points, lamps, number
// panels, driver and steering column stay where they were. Only a change of
// health costs a vertex update. Each car owns the mutable copy of its shell.
export function dentPanels(mesh,stock,r,amount){
 const {panelEnd,body}=stock
 const attrs=mesh.geometry.attributes,initial=body.geometry.attributes
 const src=initial.position.array,norm=initial.normal.array,col=initial.color.array
 const p=attrs.position.array,n=attrs.normal.array,c=attrs.color.array
 if(!amount){
  p.set(src);n.set(norm);c.set(col)
 }else{
  const {L,m,sill,X,T}=r
  const wingY=[.744,.972,1.517,.813,1.337,1.002][m]
  const wingSpan=[.715,.983,1.04,1.002,.934,.961][m]
  const narrow=m===3||m===5
  const hoodWidth=narrow?.341:.587
  const punch=narrow?.152:.225
  const clamp=x=>max(0,min(1,x))
  const ramp=t=>t*t*(3-2*t)
  const field=(x,y,z,out)=>{
   let dx=0,dy=0,dz=0,scuff=0
   if(z>0){
    // The inward crease falls to zero at the two fender lines.
    const a=(x+.061)/hoodWidth,b=(z-.333*L)/(.167*L)
    const edge=clamp(1-a*a-b*b)
    const dome=edge*edge*clamp((y-sill-.1)/.24)
    const ruffle=clamp(1-abs(7*a-2.5*b+1.27))
    dy=dome*(-punch+.039*ruffle)
    dx=.036*dome*a;dz=-.112*dome*(.5-b)
    scuff=dome*(.51+.22*ruffle)
   }else{
    // A bent wingtip and a lifted opposite corner read from behind.
    const side=x/wingSpan
    const wing=ramp(clamp((-z/L-.283)*8.47))*ramp(clamp((y-wingY)*6.33))
    const crease=clamp((side-.145)*1.322)
    const fold=clamp(-side+.103)
    const clearance=max(0,y-r.R*2-.104)
    const down=min(.179*crease,clearance)
    dy=wing*(.139*fold-down)
    dx=wing*(-.087*crease+.032*fold)
    dz=wing*(.214*crease+.133*fold)*clamp((y-r.R*2+.045)/.157)
    scuff=wing*(.43*crease+.187*fold)
   }
   // Raised wheel arches and suspension cannot be pushed into the tires.
   const safe=clamp((X-.43*T-abs(x))/.15)
   if(z>0&&dy<0)dy*=safe
   out[0]=x+amount*dx;out[1]=y+amount*dy;out[2]=z+amount*dz
   return scuff*amount
  }
  const v=[0,0,0],a=[0,0,0],b=[0,0,0],d=[0,0,0],step=.002
  for(let i=0;i<panelEnd;i+=3){
   const x=src[i],y=src[i+1],z=src[i+2]
   const scuff=field(x,y,z,v)
   if(!scuff)continue
   p[i]=v[0];p[i+1]=v[1];p[i+2]=v[2]
   c[i]=col[i]*(1-scuff);c[i+1]=col[i+1]*(1-scuff);c[i+2]=col[i+2]*(1-.84*scuff)
   // The inverse transpose of the local deformation preserves smooth
   // highlights on curves and existing sharp normals at stamped seams.
   field(x+step,y,z,a);field(x,y+step,z,b);field(x,y,z+step,d)
   for(let j=0;j<3;j++){a[j]-=v[j];b[j]-=v[j];d[j]-=v[j]}
   for(let j=0;j<3;j++){
    const k=(j+1)%3,l=(j+2)%3
    n[i+j]=norm[i]*(b[k]*d[l]-b[l]*d[k])+norm[i+1]*(d[k]*a[l]-d[l]*a[k])+norm[i+2]*(a[k]*b[l]-a[l]*b[k])
   }
   const len=Math.hypot(n[i],n[i+1],n[i+2])
   if(len>1e-12){n[i]/=len;n[i+1]/=len;n[i+2]/=len}
   else{n[i]=norm[i];n[i+1]=norm[i+1];n[i+2]=norm[i+2]}
  }
 }
 for(let a of [attrs.position,attrs.normal,attrs.color])a.needsUpdate=true
}
