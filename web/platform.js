// Only the Mac launcher has a room server. Static sites, including Pages
// project paths, start on the title and use the shared-screen controls.
export function deployment({protocol,hostname,pathname}){
 const direct=protocol==='http:'&&['/','/index.html'].includes(pathname)
 const local=direct&&['localhost','127.0.0.1','[::1]'].includes(hostname)
 const guest=direct&&/^(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(hostname)
 return {local,guest,hosted:!local&&!guest}
}
// Tests on this machine may introduce players through their own broker. Any
// other page always uses PeerJS's public one, whatever its address says.
export function broker({hostname,search}){
 const own=['localhost','127.0.0.1','[::1]'].includes(hostname)&&/^(localhost|127\.0\.0\.1):(\d{2,5})$/.exec(new URLSearchParams(search).get('broker')||'')
 return own?{host:own[1],port:Number(own[2]),path:'/',secure:false}:undefined
}
