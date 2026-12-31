import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {randomBytes,randomInt} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {start,step,clamp} from './web/sim.js'

const root=fileURLToPath(new URL('./web/',import.meta.url))
const port=Number(process.env.PORT||8765)
const local='127.0.0.1'
const token=()=>randomBytes(20).toString('hex')
const privateIP=s=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s)
function addresses(){
 return Object.entries(os.networkInterfaces()).filter(([name])=>!/^utun|^docker|^veth/.test(name)).flatMap(([,v])=>v).filter(a=>a.family==='IPv4'&&privateIP(a.address)).map(a=>a.address)
}
let lobby,lan
function closeRoom(){
 lobby=null
 if(lan){lan.close();lan.closeIdleConnections();lan=null}
}
function reply(res,status,result){
 res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(result))
}
function safe(n,max,def=0){return Number.isInteger(n)&&n>=0&&n<=max?n:def}
function game(r,cfg){
 r.g=start({players:2,laps:safe(cfg.laps,5,1),models:r.cars.map(c=>c.model),paint:r.cars.map(c=>c.paint),chars:r.cars.map(c=>c.char),assist:cfg.assist!==false,expert:!!cfg.expert,seed:r.round%3})
 r.round++;r.loaded=[false,false];r.inputs=[{},{}];r.paused=false;r.request=''
}
function runCommand(r,i,d){
 const g=r.g
 if(d.car&&!g){
  const choice=safe(d.car.char,5,i)
  r.cars[i]={model:safe(d.car.model,5),char:choice===r.cars[1-i].char?r.cars[i].char:choice,paint:safe(d.car.paint,15,i)}
 }
 if(d.action==='ready'&&i===1)r.ready=true
 if(d.action==='start'&&!i&&r.ready&&d.cfg)game(r,d.cfg)
 if(d.round!==r.round||!g)return
 if(d.loaded)r.loaded[i]=true
 if(!i){
  if(d.action==='lobby'){r.g=null;r.round++;r.paused=false;return}
  if(d.action==='pause')r.paused=true
  if(d.action==='resume'){r.paused=false;r.request=''}
 }
 if(r.paused)return
 let a=d.u||{},u=r.inputs[i]
 u.turn=clamp(Number(a.turn)||0,-1,1);u.gas=clamp(Number(a.gas)||0,-1,1)
 u.shoot=!!a.shoot;u.tap||=u.shoot
 for(let k of ['grab','mix','boost','check','brace','special','swing','reset'])u[k]||=!!a[k]
}
function snapshot(r,d){
 const {round,paused,request,ready,cars,g}=r
 let response={round,paused,request,ready,cars,joined:!!r.tokens[1],away:Date.now()-r.last[1]>4200}
 if(!g)return response
 const {rev,drivers,balls,t,count,done,events,pickups}=g
 response.state={leader:g.leader,changes:g.changes,cones:g.cones,rev,drivers,balls,t,count,done,events,pickups}
 if(round!==d.round||d.rev!==rev)response.cfg=g.cfg
 return response
}
let creating=false
async function api(req,res,d,name){
 const isHost=req.socket.localAddress===local
 const fail=(why,status=400)=>reply(res,status,{error:why})
 if(name==='host'){
  if(!isHost||creating)return fail('Host from the Mac.',403)
  if(lobby&&Date.now()-lobby.last[0]<9000&&lobby.tokens[0]!==d.token)return fail('A room is already open on this Mac. Close it first.')
  closeRoom()
  const ip=addresses()[0]
  if(!ip)return fail('Connect this Mac to a private Wi-Fi network first.')
  creating=true
  const server=http.createServer(serve)
  try{await new Promise((ok,no)=>server.once('error',no).listen(port,ip,ok))}
  catch{return fail('Could not open the private network port. Check your Wi-Fi and firewall.')}
  finally{creating=false}
  lan=server
  lobby={code:String(randomInt(100000,1000000)),tokens:[token(),null],cars:[{model:1,paint:0,char:4},{model:2,paint:1,char:2}],last:[Date.now(),0],round:0,tries:0,ready:false}
  return reply(res,200,{code:lobby.code,url:'http://'+ip+':'+port+'/',token:lobby.tokens[0]})
 }
 const r=lobby
 if(!r)return fail('Room closed. Start a new room on the Mac.',410)
 if(name==='join'){
   if(r.tokens[1]&&d.token===r.tokens[1])return reply(res,200,{token:d.token})
   if(r.tries>=10)return fail('Ask the host to open a fresh room.')
   if(d.name!=='PYH'||d.code!==r.code){r.tries++;return fail('Check the room name and code.')}
   if(r.tokens[1]&&Date.now()-r.last[1]<6000)return fail('Both drivers are already here.')
   r.tokens[1]=token();r.last[1]=Date.now()
   return reply(res,200,{token:r.tokens[1]})
 }
 let i=r.tokens.indexOf(d.token)
 if(!d.token||i<0||!i&&!isHost)return fail('Join the room again.',403)
 r.last[i]=Date.now()
 if(name==='leave'){
  if(!i)closeRoom()
  else{r.tokens[1]=null;r.ready=false;r.paused=true}
  return reply(res,200,{})
 }
 runCommand(r,i,d)
 reply(res,200,snapshot(r,d))
}
async function serve(req,res){
 try{
  const host=req.headers.host
  if(host!==req.socket.localAddress+':'+port&&!(req.socket.localAddress===local&&host==='localhost:'+port))return res.writeHead(403).end()
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
  const url=new URL(req.url,'http://localhost')
  if(url.pathname.startsWith('/api/')){
    if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
    let body=''
    for await(let data of req){body+=data;if(body.length>16384)return res.writeHead(413).end()}
    return await api(req,res,JSON.parse(body),url.pathname.slice(5))
  }
  const name=url.pathname==='/'?'index.html':url.pathname.slice(1)
  if(!/^[\w.\-/]+$/.test(name)||name.includes('..')||!fs.statSync(root+name,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':({'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg'})[path.extname(name)]||'text/plain','Cache-Control':'no-cache'})
  fs.createReadStream(root+name).pipe(res)
 }catch{reply(res,400,{error:'Could not read that message.'})}
}
let last=performance.now(),debt=0
setInterval(()=>{
 const now=performance.now(),r=lobby
 debt+=Math.min(100,now-last);last=now
 if(r&&Date.now()-r.last[0]>120000)closeRoom()
 while(debt>=1000/60){
   debt-=1000/60
   if(!r?.g||r.paused||r.g.done)continue
   if(!r.loaded.every(Boolean))continue
   if(r.last.some(t=>Date.now()-t>4000)){r.paused=true;continue}
   const u=r.inputs.map((v,i)=>Date.now()-r.last[i]>450?{}:{...v,shoot:v.tap||v.shoot})
   step(r.g,u,1/60)
   for(let v of r.inputs)for(let k of ['grab','boost','check','brace','special','swing','reset','mix','tap'])v[k]=false
 }
},8).unref()
http.createServer(serve).listen(port,local,()=>console.log('Sushi Gang Rollout at http://127.0.0.1:'+port))
