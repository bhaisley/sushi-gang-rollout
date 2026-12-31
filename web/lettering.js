// Hand-lettered kana. Vector paths keep the strokes on devices without Japanese fonts.
const strokes={
 'す':'M4 15Q24 12 43 13M28 4L27 27C27 36 14 32 19 24C25 17 36 31 19 43',
 'し':'M15 6C17 15 10 36 17 40Q28 47 41 31',
 'ご':'M9 13Q19 9 31 12L24 17M9 29Q1 42 38 38M34 5l4 6m2-9 4 6',
 'い':'M7 10C5 32 14 47 20 29M32 11Q41 19 41 30',
 'や':'M4 26C27 12 43 11 42 23Q40 32 29 30M11 12L23 43M23 5L28 11',
 'っ':'M7 27C39 11 46 37 19 41',
 'た':'M4 16Q14 16 25 13M18 4Q16 22 6 43M25 22Q33 19 41 21M25 33Q19 42 42 40',
 'ビ':'M9 8L9 34Q10 41 39 37M10 23L35 14M31 5L35 10M38 3L42 8',
 'ュ':'M9 23L30 22L27 38M4 39L40 38',
 'ー':'M5 25L42 23',
 'ン':'M7 10L18 17M8 40Q32 38 41 12',
 'ド':'M14 5L13 43M15 18L38 28M30 6L34 12M37 3L41 9',
 'カ':'M6 16L40 14L36 35Q35 45 24 39M24 5Q22 29 6 42',
 'キ':'M8 16L37 11M4 30L42 23M18 4L26 43',
 'ッ':'M8 23L12 30M20 19L23 27M37 18Q34 36 16 41',
 '！':'M26 5L22 29M21 39L21 40'
}
export function kana(ctx,s,x,y,size,color='#fff3cd',weight=4){
 ctx.save();ctx.translate(x,y);ctx.scale(size/48,size/48)
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=weight
 for(const k of s){if(strokes[k])ctx.stroke(new Path2D(strokes[k]));ctx.translate(48,0)}
 ctx.restore()
}
export function burst(text,sub='',variant=''){
 let paths=Array.from(text,(k,j)=>'<path d="'+strokes[k]+'" transform="translate('+j*45+' 0)"/>').join('')
 return '<div class="kapow '+variant+'" aria-label="'+text+' '+sub+'"><svg viewBox="-7 -7 '+(14+text.length*45)+' 65" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 3)" stroke="#151428" stroke-width="11">'+paths+'</g><g stroke="#151428" stroke-width="11">'+paths+'</g><g stroke="currentColor" stroke-width="6.5">'+paths+'</g></svg>'+(sub?'<b>'+sub+'</b>':'')+'</div>'
}

