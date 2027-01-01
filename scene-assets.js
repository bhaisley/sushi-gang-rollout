// Painted skies and sculpted props for the newer courses. They load once,
// before the grid appears, and every builder works without them: a missing
// file leaves a plain sky or an empty plinth, never a broken race.
import * as T from './vendor/three.module.js'
const skies={market:['market-pano'],harbor:['harbor-pano'],peak:['peak-pano']}
const props={
 counter:[],
 market:['dragon-bowl','octopus-stall','neon-tower'],
 harbor:['tuna','fishing-boat','lighthouse'],
 peak:['daruma','onsen-monkey','pagoda']
}
const images=new Map(),models=new Map(),waiting=new Map(),loaded=new Set()
const base=new URL('./scenery/',import.meta.url)
async function image(name){
 const r=await fetch(new URL(name+'.webp',base))
 if(!r.ok)throw Error(name)
 const bitmap=await createImageBitmap(await r.blob(),{imageOrientation:'flipY'})
 const t=new T.Texture(bitmap)
 t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;t.name=name
 t.userData.keep=true
 images.set(name,t)
}
// A .mesh file is a 16 byte header (vertex count, index count, extent * 1000, 0)
// followed by int16 positions, int8 normals and uint16 uvs, all normalized,
// then uint16 indices. Times the extent, a prop stands on y=0 one unit tall.
async function model(name){
 const [r]=await Promise.all([fetch(new URL(name+'.mesh',base)),image(name)])
 if(!r.ok)throw Error(name)
 const data=await r.arrayBuffer(),[n,count,extent]=new Uint32Array(data,0,3)
 const g=new T.BufferGeometry()
 let at=16
 const take=(Type,length)=>{const a=new Type(data,at,length);at+=Math.ceil(a.byteLength/4)*4;return a}
 g.setAttribute('position',new T.BufferAttribute(take(Int16Array,n*4),4,true))
 g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,n*4),4,true))
 g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,n*2),2,true))
 g.setIndex(new T.BufferAttribute(take(Uint16Array,count),1))
 g.computeBoundingSphere()
 g.userData.keep=true;g.userData.extent=extent/1000
 models.set(name,g)
}
// Resolves when a course can be built. Never rejects, and never holds the
// start of a race for more than a few seconds on a slow connection.
export function loadScene(id,patience=9000){
 if(!waiting.has(id)){
  const jobs=[...(skies[id]||[]).map(image),...(props[id]||[]).map(model)]
  waiting.set(id,Promise.allSettled(jobs).then(results=>{
   loaded.add(id)
   if(results.some(r=>r.status==='rejected')){waiting.delete(id);loaded.delete(id)}
  }))
 }
 return Promise.race([waiting.get(id),new Promise(done=>setTimeout(done,patience))])
}
export const sceneReady=id=>loaded.has(id)||!(skies[id]?.length||props[id]?.length)
export const picture=name=>images.get(name)
export const sculpture=name=>models.get(name)
