// Only the Mac launcher has a room server. Static sites, including Pages
// project paths, start on the title and use the shared-screen controls.
export function deployment({protocol,hostname,pathname}){
 const direct=protocol==='http:'&&['/','/index.html'].includes(pathname)
 const local=direct&&['localhost','127.0.0.1','[::1]'].includes(hostname)
 const guest=direct&&/^(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(hostname)
 return {local,guest,hosted:!local&&!guest}
}
