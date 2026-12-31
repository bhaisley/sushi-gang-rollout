// Finished labels from the restaurant artwork. One transparent sheet keeps
// the preprinted Japanese text consistent on devices without Japanese fonts.
// The game still uses the local canvas lettering if this file is unavailable.
let sheet,ready=false
if(typeof Image!=='undefined'){
 sheet=new Image()
 sheet.src=new URL('./shop-print.png',import.meta.url).href
 try{await sheet.decode();ready=sheet.naturalWidth===2048&&sheet.naturalHeight===1484}catch{}
}
export function printLabel(c,index,word,x,y,width){
 if(!ready)return c.fillText(word,x,y,width)
 c.drawImage(sheet,512*(index%4),212*Math.floor(index/4),512,212,x-256,y-106,512,212)
}
