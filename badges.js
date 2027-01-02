// Original vector portraits for the start grid, result board and in-race overlays.
const pic=(v,body,cls='mark')=>'<svg class="'+cls+'" viewBox="'+v+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const group=body=>'<g stroke="#13172b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+body+'</g>'
const path=(d,fill,stroke='#161629',width=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
const circle=(x,y,r,c,w=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke-width="'+w+'"/>'
const oval=(x,y,a,b,c,w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke-width="'+w+'"/>'
const W='#fff8dc',B='#15162b',Y='#ffd342',R='#fa4935',C='#26ece1',T='#7442b0',F='#fff9f4'
const line=(d,c=B,w=3)=>path(d,'none',c,w)
const notch=(d,c)=>path(d,c,'none',0)
const eyes=(x,y,r=8,c='#3488e1',wide=18)=>[-1,1].map(s=>{
 const i=x+s*wide
 return oval(i,y,r,r*1.19,B)+circle(i+.3,y+.23*r,.77*r,c)+circle(i,y-.1*r,r*.66,B)+circle(i-.23*r,y-.47*r,.34*r,'white')+circle(i+.47*r,y+.33*r,.17*r,'white')+oval(i+s*r*.82,y+r,5.4,2.85,'#ff8b71')
}).join('')
const wink=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(-10)">'+
 path('M-23 -5L-4 0Q-5 10 -14 8Q-22 7 -23 -5M6 -2L22 -9Q24 1 18 4Q10 7 6 -2',W,B,2)+circle(-9,2,4,B)+circle(18,-3,4,B)+line('M-4 12Q4 18 14 9')+line('M-19 10l-3 4m8-3-2 4M18 7l2 4m1-6 3 4',C,2.8)+'</g>'
const smile=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M-7 -3Q0 0 7 -3Q5 7 0 7Q-5 7 -7 -3',B,B,2)+notch('M-4 3Q0 -1 4 3Q0 8 -4 3','#f86569')+'</g>'
const crab=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+oval(0,0,13,9,R,2.5)+circle(-6,-6,2,B)+circle(6,-6,2,B)+line('M-11 4L-16 8M11 4L16 8M-7 8L-11 12M7 8L11 12',R,4)+circle(-16,-6,5,R,2)+circle(16,-6,5,R,2)+'</g>'
const nori=path('M26 87Q13 83 22 73Q10 70 18 56Q10 47 19 40Q25 34 17 26Q9 10 24 8C35 5 36 17 45 12Q55 4 62 12Q72 -1 81 11Q96 11 83 25Q78 29 84 40C95 54 80 54 83 62Q93 79 82 81Q84 96 68 87Q60 97 49 90Q36 99 26 87Z','#277e39')+
 notch('M20 13Q30 9 31 28Q37 44 27 54Q34 73 29 83Q19 77 25 74Q15 68 26 52Q15 40 24 35Z','#0d5528')+
 notch('M42 19Q50 23 55 16Q66 17 70 22Q57 36 69 45C76 64 50 68 68 86Q55 77 50 84Q38 73 45 65C60 48 33 41 42 19','#43ad30')+
 line('M17 21Q12 10 26 12Q35 14 35 30M66 13Q76 4 78 17Q84 22 87 16M76 37Q83 46 77 52M31 69L31 79','#b2ea38',3.4)+
 path('M22 70Q3 74 6 57Q17 55 22 70M82 66Q88 51 96 58Q99 69 82 74','#5ecb36')+
 eyes(51,50,8.4,'#00cb78',17)+line('M29 35Q32 32 37 34M63 34Q69 31 72 36')+smile(51,61)
const ebi=path('M56 32C46 8 58 2 62 19C67 -3 82 2 75 18C95 4 101 22 71 31L64 43Z','#ff5735')+
 line('M59 24l-4-9m13 7 4-10m3 13 9-6','#ffa167',3)+
 path('M19 87Q5 85 14 73Q7 62 18 56Q14 44 26 41Q22 33 37 31Q35 19 49 27Q55 16 62 24Q83 16 79 33Q89 36 83 48Q95 57 84 63Q90 75 81 78Q83 90 66 88Q57 100 47 90Q39 98 29 91Z','#ee8a13')+
 notch('M23 47Q14 61 35 54Q48 61 59 52Q63 57 77 45Q84 35 73 32Q75 24 65 28Q54 25 49 30Q40 27 39 37Q29 35 31 44Z',Y)+
 line('M24 57q8 5 14 0m-15 16q8 9 18 3q9 5 18-4q11 0 11-5M43 36l8-5m6 0 8-3','#ffdb66',5)+
 wink(55,46)+path('M12 67H36L33 79Q25 88 16 79Z','#007e95')+oval(24,67,13,4,B,2)+line('M17 66Q22 64 28 66','#c15a28',2.6)+path('M80 60Q92 52 91 68Q90 77 79 73Z',Y)
const kani=path('M28 73Q19 82 19 93L36 81Q28 95 37 96L48 85Q63 95 68 95L64 84L80 92L77 80Q91 87 96 75L88 70Z',R)+
 oval(56,65,32,21,'#f34028',3)+path('M28 68Q42 59 53 67Q71 58 83 68Q80 91 56 90Q35 91 28 68',W,B,2)+
 line('M51 45L49 30M67 48L78 29',B,9)+line('M51 45L49 30M67 48L78 29',R,4.6)+
 [48,81].map((x,j)=>'<g transform="translate('+x+' '+(28-j*6)+') rotate('+(j?-21:12)+')">'+circle(0,0,13,W,3)+circle(6,-1,6,B)+circle(8,1,1.9,'white')+path('M-14 -2Q-10 -23 8 -13Q14 -9 14 0Z','#fd4d2b',B,2.5)+'</g>').join('')+
 line('M45 55Q55 60 66 51M51 70L52 82',B,2.2)+line('M37 53l-4 4m8 0-3 4M72 53l3 4m2-7 3 4',C,3)+
 path('M32 69C-6 67 -4 21 31 7Q34 19 27 23L25 28L18 29L21 41Q33 40 34 31Q51 49 32 69Z','#ff5325')+
 notch('M9 30Q5 55 32 56L29 65Q2 57 9 30','#c62526')+line('M12 29L22 18','#ffbf76',4)+path('M84 58Q100 59 96 77L91 72L85 77L81 66Z',R)
const wasabi=path('M69 36Q67 7 36 13L39 23Q60 15 60 44Z','#82bb14')+
 path('M28 35Q-4 33 6 13Q14 -1 28 8Q39 0 49 10Q60 25 28 35Z','#528512')+
 line('M28 34L27 10M28 18L14 13M28 26L9 22M29 18L41 12M30 25L47 19','#bbd738',2)+
 path('M26 95Q7 90 15 80Q8 71 21 65Q16 52 30 52Q25 41 41 41Q43 34 52 36Q59 25 67 31Q78 27 78 39Q91 39 85 54Q95 60 86 69Q93 79 80 80Q75 98 61 89Q54 96 43 93Z','#96bb22')+
 notch('M26 62Q42 56 53 62Q64 72 84 56L81 42Q73 42 73 36Q62 35 53 41Q42 37 40 47Q27 43 34 55Q27 53 26 62','#d6e043')+
 line('M20 69Q29 62 42 71Q50 78 65 70M21 84Q29 74 38 81Q53 90 63 82Q77 77 83 75M45 48Q55 39 58 46Q64 44 68 40','#cadc46',4.4)+wink(58,56)+
 path('M20 74Q3 73 5 62Q0 47 7 47L12 54Q12 41 16 43Q23 46 19 55Q31 49 24 64Z','#cfdb33',B,2.6)
const maki=path('M14 31Q15 14 49 15Q84 14 87 30L91 75Q91 96 53 95Q9 96 10 72Z','#232232')+
 oval(50,25,36,16,W,3)+oval(48,26,20,9,'#ff7533',1.6)+line('M38 22l6 9m3-12 6 12m4-12 5 9','#ffe194',2.1)+path('M55 18L70 21L64 32L53 28L59 24Z','#8fce32','#4f731d',2)+
 path('M19 55Q19 43 33 44H66Q82 44 82 62Q82 76 64 77H35Q15 76 19 55Z','#ffebd0')+
 eyes(49,58,6.8,'#1f9aff',16)+smile(49,66)+line('M50 78v6M85 26L89 48',Y,2.6)+circle(50,87,10,Y)+circle(50,87,8,B)+
 line('M46 85l-3 2 3 2m7-4 3 2-3 2m-2-5-2 6',W,1.4)+crab(88,51,.53)
const same=path('M29 45Q24 20 6 15Q30 3 52 17C89 7 107 52 85 68L70 75L39 76Q15 71 29 45Z','#367cde')+
 notch('M33 31Q55 9 78 22L89 30L61 23L54 27Z','#8ecaff')+
 path('M29 52Q35 37 54 48Q74 41 86 45Q94 47 88 58Q77 76 50 71Q32 67 29 52','#eef8ff',B,2)+
 line('M31 38l3 9m2-11 3 9m1-11 4 8',B,1.8)+
 path('M49 29Q43 42 58 42L66 39ZM78 38L87 29Q94 42 78 38Z',F,B,2)+circle(59,37,4.9,B)+circle(85,36,3.3,B)+circle(60,35,1.8,F)+
 path('M43 50Q63 61 85 50Q71 77 43 50',B,B,2)+notch('M49 53L56 55L54 59ZM76 54L82 52L78 58Z',F)+line('M60 60Q67 57 71 60','#ff6365',3)+
 path('M37 65L60 75L76 65L90 73L80 90H31L18 76Z',F)+line('M46 69L64 88M76 68L53 90',B,2)+path('M31 85L82 85L82 92L64 91L66 98L56 98L53 90L32 92Z',T,B,2)+
 circle(22,72,15,'#3378c7',3)+line('M12 72Q13 62 22 63M85 29L78 35','#9bd9ff',3)
export const badges=[nori,ebi,kani,wasabi,maki,same,nori,ebi,kani,wasabi].map(svg=>pic('0 0 100 100',group(svg),'portrait'))
export const accents=['#85f171','#ffbf42','#ff603f','#c5ed46','#ff917b','#62beff','#d58bff','#3fdccb','#ffe14f','#f3f0ff']
export const personality=['A little wave, a big lead','Crispy on the outside','Claws out, eyes ahead','Small root, big kick','Ready to roll','Purple belt, full throttle','Eight arms, one wheel','Small fish, big bubble','Sweet, calm and quick','Three corners, no brakes']
export const signs=['Leaf burst','Crispy comet','Claw shot','Hot streak','Code breaker','Fin strike','Ink spin','Puff pop','Golden fold','Rice roll']
const icons={
 split:'M2 4h20v14H2zM12 4v14M7 21h10M12 18v3M5 10h4M7 8v4M16 12h.1M18 9h.1',
 race:'M4 22V3m1 0 5 -1 6 2 5 -1v11l-5 1-6-2-5 1M11 4v9m5-7v8M5 8l5-1 6 2 5-1',
 open:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 car:'M3 18v-6l3-8h12l3 8v6zM4 11h16M5 18v3m14-3v3M7 14h1m8 0h1',
 battle:'M13 2l1 6 7-3-3 7 5 3-7 1 1 6-6-4-5 4 1-7-6-3 7-2-3-7 6 4Z',
 build:'M19 2l3 3-12 13-6 2 2-6zM15 6l3 3M4 6l5 5M2 8l6-6M13 17l5 5 4-4-5-5',
 link:'M5 10Q12 4 19 10M2 6Q12-2 22 6M8 14Q12 11 16 14m-4 5h.1',
 settings:'M4 6h5m5 0h6M4 12h10m5 0h1M4 18h3m5 0h8M9 4v4m5 2v4M7 16v4',
 boost:'M15 1L4 14h7l-2 9 11-13h-7Z',
 arrow:'M5 5l7 7-7 7m8-14 7 7-7 7',
 cup:'M6 3h12v7a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 4v5m-5 0h10',
 sound:'M3 9v6h4l6 5V4L7 9ZM17 8q4 4 0 8m3-11q6 7 0 14',
 music:'M8 18V5l12-3v13M8 7l12-2M4 21q-4-4 4-5v3zM16 18q-4-4 4-5v3z'
}
export const icon=name=>pic('0 0 24 24','<path stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" fill="none" d="'+icons[name]+'"/>','glyph')

