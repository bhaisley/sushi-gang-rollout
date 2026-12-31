// Inked display lettering constructed on a 50 × 70 em grid.
const letters={
 S:'M51 0L47 18H19L18 26H39L47 35L44 60L34 70H0L2 52H28L29 44H9L1 35L4 9L13 0Z',
 U:'M3 0H21L18 51H30L34 0H52L48 60L37 70H10L0 60Z',
 H:'M4 0H22L20 25H32L34 0H52L48 70H30L31 44H19L17 70H0Z',
 I:'M4 0H23L19 70H0Z',
 G:'M13 0H51L49 18H21L19 52H32L33 43H25L26 28H52L49 60L39 70H10L0 60L3 10Z',
 A:'M19 0H44L54 70H34L33 59H17L14 70H-4ZM21 43H31L28 18Z',
 N:'M4 0H21L34 33V0H52L48 70H33L18 38V70H0Z',
 R:'M4 0H44L53 10L51 34L41 43L51 70H30L22 47H18L17 70H0ZM20 17L19 30H33L34 17Z',
 O:'M13 0H43L52 9L49 59L39 70H10L0 60L3 10ZM20 18L18 52H31L34 18Z',
 L:'M4 0H24L21 51H46L44 70H0Z',
 T:'M0 0H52L51 18H35L32 70H13L16 18H-1Z'
}
function set(text,x,y,scale,fill){
 let offset=0,paths=''
 for(let c of text){
  if(c===' '){offset+=15;continue}
  paths+='<path transform="translate('+offset+')" d="'+letters[c]+'"/>'
  offset+=c==='I'?27:c==='L'?51:57
 }
 return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill-rule="evenodd" stroke-linejoin="round">'+
 '<g transform="translate(0 7)" stroke="#0e1329" stroke-width="17">'+paths+'</g><g stroke="#0e1329" stroke-width="15">'+paths+'</g>'+
 '<g transform="translate(0 4)" stroke="#0e1329" stroke-width="5" fill="#f24432">'+paths+'</g><g stroke="#0e1329" stroke-width="4" fill="url(#'+fill+')">'+paths+'</g></g>'
}
export const logo='<h1 aria-label="Sushi Gang Rollout"><svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 505 194"><title>Sushi Gang Rollout</title><defs>'+
 '<linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".68" stop-color="#fff6e1"/><stop offset=".69" stop-color="#ffd9a5"/><stop offset="1" stop-color="#ffc79d"/></linearGradient>'+
 '<linearGradient id="mango" x2="0" y2="1"><stop stop-color="#fff488"/><stop offset=".37" stop-color="#ffda31"/><stop offset=".58" stop-color="#ffc326"/><stop offset=".59" stop-color="#ffad17"/><stop offset="1" stop-color="#ff8223"/></linearGradient></defs>'+
 '<g transform="translate(34 11) skewX(-7)"><path d="M29 57L0 32L52 39L19 1L80 13L449 33L467 48L425 80L462 97L410 120L468 158L353 156L395 171L44 163L3 173L16 134L-14 140L13 102L-12 83L23 77Z" fill="#ff3d35" stroke="#111328" stroke-width="7"/>'+
 set('SUSHI GANG',46,7,.72,'paper')+set('ROLLOUT',4,69,1.15,'mango')+
 '<g stroke="#101328" stroke-width="4" fill="#fffdf0"><path d="M395 -4L402 10L420 13L406 24L410 42L395 34L380 42L383 24L370 13L388 10Z"/><path d="M26 19L30 32L44 35L30 40L26 54L21 40L9 35L21 32Z"/></g></g></svg></h1>'

