// Offline contract and race regressions. No network or installed libraries.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {start,step,names,raceNumbers,chassis,playerColors,tuning,ranking} from './web/sim.js'
import {markers,LENGTH} from './web/sky-track.js'
const source=dirname(fileURLToPath(import.meta.url))
const web=join(source,'web')
const text=f=>readFileSync(join(web,f),'utf8')
const playerCount=6
assert.match(text('index.html'),/<title>Sushi Gang Rollout<\/title>/)
for(const f of readdirSync(web).filter(n=>n.endsWith('.js'))){
 for(const m of text(f).matchAll(/from ['"](\..*?)['"]/g)){
   const path=resolve(web,m[1])
   assert(existsSync(path),'Missing '+path)
 }
}
const audio=text('sound.js')
const files=new Set([...audio.matchAll(/(?:load|loopPart)\(['"]([\w-]+)['"]/g)].map(m=>m[1]))
for(const f of audio.match(/themes=\[(.*?)\]/)[1].matchAll(/'([\w-]+)'/g))files.add(f[1])
for(const f of files)assert(statSync(join(web,f+'.mp3')).size>8000,'Missing audio '+f)
assert(files.size>=8)
console.log('✓ Local modules, title and '+files.size+' original audio files')
for(const x of [names,raceNumbers,chassis,playerColors])assert.equal(new Set(x).size,6)
for(let n=1;n<=4;n++){
 for(let i=0;i<6;i++){
  const pick=Array.from({length:n},(_,j)=>(i+j)%6)
  const cfg={players:n,chars:pick,models:pick.map(k=>chassis[k]),paint:pick.map(k=>playerColors[k])}
  const g=start(cfg)
  assert.equal(g.drivers.length,playerCount)
  assert.equal(new Set(g.drivers.map(p=>p.char)).size,6)
  assert.equal(new Set(g.drivers.map(p=>p.paint)).size,6)
  assert.deepEqual(g.drivers.slice(0,n).map(p=>p.char),pick)
  assert(g.drivers.every(p=>p.model===chassis[p.char]&&p.paint===playerColors[p.char]))
  assert.deepEqual(g.drivers.map(p=>p.ai),[0,1,2,3,4,5].map(k=>k>=n))
 }
}
const base=chassis.map((m,c)=>tuning(c,m))
for(const k of Object.keys(base[0]))assert(new Set(base.map(v=>v[k])).size>=4)
for(let c=0;c<6;c++)for(let m=0;m<6;m++)assert(Object.values(tuning(c,m)).every(k=>k>0&&Number.isFinite(k)))
console.log('✓ 24 player/CPU lineups, all 36 driver and chassis pairings, six tuning curves')
await import('./sky-test.mjs')
const results=[]
for(let i=0;i<6;i++){
 const first=start({players:1,assist:true,chars:[i],seed:0})
 const driver=first.drivers[0]
 let loop=false,ceiling=false
 for(let n=0;n<60*130&&!first.done;n++){
   const m=driver.s%LENGTH
   step(first,[{gas:1,turn:m>markers.pipe+27&&m<markers.pipe+122?1:0}],1/60)
   if(driver.inverted){
     if(m<markers.exit)loop=true
     if(m>markers.pipe&&m<markers.out)ceiling=true
   }
 }
 assert(loop&&ceiling&&first.done,names[i]+' did not complete the inversions')
 assert.equal(ranking(first).length,6)
 results.push(names[i]+' '+driver.finish.toFixed(2)+' s')
}
console.log('✓ One-lap runs in traffic, steering onto the tube ceiling, '+results.join(', '))

