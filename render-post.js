// The HUD is DOM, composited after this pipeline. Every coordinate here is local
// to one player's render target. No atlas filtering across split boundaries.
import * as T from './vendor/three.module.js'

export const velocityVertex=`
uniform mat4 lastModel;
uniform mat4 lastVP;
varying vec4 prevClip;
void main(){
 prevClip=lastVP*lastModel*vec4(position,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
export const velocityFragment=`
uniform sampler2D sceneDepth;
uniform vec2 pixel;
varying vec4 prevClip;
void main(){
 vec2 uv=gl_FragCoord.xy*pixel;
 if(abs(gl_FragCoord.z-texture2D(sceneDepth,uv).r)>.000003)discard;
 gl_FragColor=vec4(.5+.5*prevClip.xy/max(.001,prevClip.w)-uv,prevClip.w,1.);
}`

const vertexShader=`
precision highp float;
in vec3 position; out vec2 uv;
void main(){uv=.5+.5*position.xy; gl_Position=vec4(position.xy,0.,1.);}
`
const common=`
precision highp float;
precision highp sampler2D;
in vec2 uv;
float peak(vec3 a){return max(max(a.r,a.g),a.b);}
float luma(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
float min4(vec4 a){return min(min(a.x,a.y),min(a.z,a.w));}
float max4(vec4 a){return max(max(a.x,a.y),max(a.z,a.w));}
`

// RGB = linear radiance, A = eye depth. The second output retains motion
// to reproject the history and an independent predicted depth for visibility.
const surface=`
layout(location=0) out vec4 layer;
layout(location=1) out vec4 motion;
uniform sampler2D source;
uniform sampler2D zBuffer;
uniform sampler2D objectVelocity;
uniform mat4 oldFromClip;
uniform vec2 pixel;
uniform vec2 inverseClip;
uniform vec4 lens;
uniform float nearWeight;
uniform int quality;
uniform bool moving;
uniform bool valid;
float eyeDepth(float d){
 return 1./max(1.e-7,inverseClip.x*(1.-d)+inverseClip.y*d);
}
float zAt(vec2 at){return eyeDepth(texture(zBuffer,at).r);}
vec3 viewPoint(vec2 at,float z){return vec3((at*2.-1.+lens.zw)*lens.xy*z,-z);}
vec3 unitOr(vec3 v,vec3 fallback){
 float s=dot(v,v);
 return s>1.e-16?v*inversesqrt(s):fallback;
}
vec3 viewNormal(vec3 p,vec4 z){
 vec2 right=vec2(pixel.x,0.);
 vec2 up=vec2(0.,pixel.y);
 vec3 dx=abs(z.x+p.z)<abs(z.y+p.z)?p-viewPoint(uv-right,z.x):viewPoint(uv+right,z.y)-p;
 vec3 dy=abs(z.z+p.z)<abs(z.w+p.z)?p-viewPoint(uv-up,z.z):viewPoint(uv+up,z.w)-p;
 return unitOr(cross(dx,dy),vec3(0.,0.,1.));
}
float contact(vec3 p,vec3 n){
 // A view-space, scale-aware occlusion hemisphere. Tangent-plane rejection
 // suppresses self-darkening on ramps and inverted sections.
 float range=clamp(-p.z*.028,.43,1.45);
 float radius=clamp(range/(-2.*p.z*pixel.y*lens.y),2.,27.);
 const vec2 kernel[10]=vec2[](
  vec2(.122,.059),vec2(-.412,.284),vec2(-.087,-.334),vec2(.672,-.148),
  vec2(-.802,-.454),vec2(.317,.675),vec2(.272,-.656),vec2(-.12,.93),
  vec2(-.24,.027),vec2(.862,.387));
 float ao=0.;
 int count=quality>1?10:6;
 for(int j=0;j<10;j++){
  if(j>=count)break;
  vec2 at=uv+round(kernel[j]*radius)*pixel;
  float z=zAt(at);
  vec3 d=viewPoint(at,z)-p;
  float len=length(d);
  float weight=1.-smoothstep(range*.32,range*1.36,len);
  ao+=max(0.,dot(d,n)-max(.008,-p.z*.00042))*weight/max(.035,len);
 }
 return min(.51,ao*1.86/float(count))*(1.-smoothstep(45.,85.,-p.z));
}
// Short screen-space reflection rays restore nearby scenery on the smoothest
// paint and glass. Misses and offscreen rays retain the prefiltered GGX probe.
vec3 reflection(vec3 color,vec3 p,vec3 n,float rough){
 vec3 eye=normalize(p),r=reflect(eye,n);
 float fresnel=.045+.955*pow(clamp(1.+dot(eye,n),0.,1.),5.);
 float stepSize=max(.086,-p.z*.009);
 for(int j=0;j<12;j++){
  vec3 b=p+n*.042+r*stepSize;
  if(b.z>-.12)break;
  vec2 at=.5+.5*(b.xy/(-b.z*lens.xy)-lens.zw);
  float edge=min(min(at.x,at.y),min(1.-at.x,1.-at.y));
  if(edge<=0.)break;
  float delta=-b.z-zAt(at);
  if(delta>0.&&delta<.105+.18*stepSize){
   float strength=.66*fresnel*(1.-smoothstep(.14,.51,rough))*smoothstep(0.,.14,edge);
   vec3 sampleColor=texture(source,at).rgb;
   return mix(color,sampleColor,strength);
  }
  stepSize*=1.47;
 }
 return color;
}
void main(){
 vec4 c=texture(source,uv);
 float d=texture(zBuffer,uv).r;
 float z=eyeDepth(d);
 vec3 color=max(c.rgb,vec3(0.));
 if(c.a>1.52){layer=vec4(color,z);motion=vec4(0.);return;}
 if(d<.999999){
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec4 sides=vec4(zAt(uv-dx),zAt(uv+dx),zAt(uv-dy),zAt(uv+dy));
  vec3 p=viewPoint(uv,z),n=viewNormal(p,sides);
  float ao=quality>0&&z<85.?contact(p,n):0.;
  if(quality>1&&c.a<.51&&z<38.)color=reflection(color,p,n,c.a);
  color*=vec3(1.)-ao*vec3(1.,.96,.81);
  // Second differences distinguish silhouettes from a smooth depth gradient.
  vec2 curvature=abs(sides.xz+sides.yw-vec2(2.*z))/z;
  float crease=smoothstep(.003,.017,max(curvature.x,curvature.y));
  float a=smoothstep(.003,.024,(z-min4(sides))/z);
  float b=smoothstep(.005,.039,(max4(sides)-z)/z);
  float contour=crease*max(a*.85,b*.92);
  vec3 c0=texture(source,uv-dx).rgb,c1=texture(source,uv+dx).rgb;
  vec3 c2=texture(source,uv-dy).rgb,c3=texture(source,uv+dy).rgb;
  float seam=peak(max(abs(c0-c1),abs(c2-c3)))/(.16+peak(max(max(c0,c1),max(c2,c3))));
  float interior=.22*smoothstep(.30,.78,seam)*(1.-smoothstep(.62,1.56,peak(color)));
  float strength=mix(1.,.36,smoothstep(23.,94.,z));
  float ink=max(contour,interior)*strength*nearWeight;
  vec3 edgeColor=vec3(.006,.008,.021)+min(color*.019,vec3(.021));
  color=mix(color,edgeColor,clamp(ink,0.,1.));
 }else{
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  float foreground=min4(vec4(zAt(uv-dx),zAt(uv+dx),zAt(uv-dy),zAt(uv+dy)));
  color=mix(color,vec3(.007,.009,.022),.58*(1.-smoothstep(22.,100.,foreground)));
 }
 layer=vec4(color,z);
 if(!valid){motion=vec4(0.);return;}
 vec4 obj=moving?texture(objectVelocity,uv):vec4(0.);
 if(obj.a>.5){motion=obj;return;}
 // Camera motion from this view's exact current and previous clip transforms.
 vec4 prior=oldFromClip*(vec4(uv*2.-1.,d*2.-1.,1.)*z);
 motion=vec4(.5+.5*prior.xy/max(.001,prior.w)-uv,prior.w,1.);
}
`

const temporal=`
out vec4 result;
uniform sampler2D source;
uniform sampler2D history;
uniform sampler2D velocity;
uniform vec2 pixel;
uniform vec2 jitterShift;
uniform bool valid;
uniform int quality;
// Five bilinear reads approximate a 4x4 Catmull-Rom history sample. Avoid
// feeding a blurrier bilinear resample back into the next moving image.
vec3 historySample(vec2 at){
 if(quality<2)return texture(history,at).rgb;
 vec2 ij=floor(at/pixel-.5)+.5;
 vec2 f=at/pixel-ij;
 vec2 w0=f*(-.5+f*(1.-.5*f));
 vec2 w1=1.+f*f*(-2.5+1.5*f);
 vec2 w2=f*(.5+f*(2.-1.5*f));
 vec2 w3=f*f*(-.5+.5*f);
 vec2 center=w1+w2;
 vec2 middle=(ij+w2/center)*pixel;
 vec2 left=(ij-1.)*pixel,right=(ij+2.)*pixel;
 vec3 sum=texture(history,middle).rgb*center.x*center.y;
 sum+=texture(history,vec2(left.x,middle.y)).rgb*w0.x*center.y;
 sum+=texture(history,vec2(right.x,middle.y)).rgb*w3.x*center.y;
 sum+=texture(history,vec2(middle.x,left.y)).rgb*w0.y*center.x;
 sum+=texture(history,vec2(middle.x,right.y)).rgb*w3.y*center.x;
 return sum/(1.-(w0.x+w3.x)*(w0.y+w3.y));
}
vec3 packY(vec3 v){return vec3(.25*v.x+.5*v.y+.25*v.z,.5*v.x-.5*v.z,.5*v.y-.25*(v.x+v.z));}
vec3 unpackY(vec3 v){return vec3(v.x+v.y-v.z,v.x+v.z,v.x-v.y-v.z);}
void main(){
 vec4 center=texture(source,uv);
 result=center;
 if(!valid)return;
 vec4 mv=texture(velocity,uv);
 vec2 oldUV=uv+mv.xy;
 if(mv.a<.5||mv.z<=.0||any(lessThan(oldUV,pixel*.5))||any(greaterThan(oldUV,1.-pixel*.5)))return;

 // Fetch depth without bilinear filtering across unrelated surfaces.
 float lastZ=texelFetch(history,ivec2(oldUV*vec2(textureSize(history,0))),0).a;
 float diff=abs(mv.z-lastZ)/max(.03,mv.z);
 if(diff>.075)return;
 vec3 mean=vec3(0.),square=vec3(0.),lower=vec3(1e5),upper=vec3(-1e5);
 for(int y=-1;y<=1;y++){
  for(int x=-1;x<=1;x++){
   vec3 v=packY(texture(source,uv+vec2(x,y)*pixel).rgb);
   lower=min(lower,v);upper=max(upper,v);
   mean+=v;square+=v*v;
  }
 }
 mean*=1./9.;
 vec3 deviation=sqrt(max(vec3(0.),square*(1./9.)-mean*mean));
 lower=max(lower,mean-1.38*deviation);
 upper=min(upper,mean+1.38*deviation);
 vec3 y=packY(historySample(oldUV));
 vec3 a=(lower+upper)*.5;
 vec3 r=max(vec3(.004),(upper-lower)*.5);
 float clip=peak(abs((y-a)/r));
 y=a+(y-a)/max(1.,clip);
 float speed=length((mv.xy-jitterShift)/pixel);
 float fresh=abs(packY(center.rgb).x-y.x);
 float change=fresh/max(.22,mean.x+.09);
 float stability=(1.-smoothstep(.011,.075,diff))*(1.-.60*smoothstep(.23,1.08,change));
 float keep=mix(.805,.42,smoothstep(.6,18.,speed))*stability;
 result=vec4(mix(center.rgb,max(vec3(0.),unpackY(y)),keep),center.a);
}
`

const threshold=`
out vec4 result;
uniform sampler2D source;
uniform vec2 pixel;
vec3 glow(vec2 at){
 vec3 v=texture(source,at).rgb;
 float l=peak(v);
 return v*(smoothstep(.77,1.72,l)*min(1.,3.6/max(.02,l)));
}
void main(){
 vec3 v=glow(uv+pixel)+glow(uv-pixel)+glow(uv+pixel*vec2(1.,-1.))+glow(uv+pixel*vec2(-1.,1.));
 result=vec4(v*.25,1.);
}
`

const gaussian=`
out vec4 result;
uniform sampler2D source;
uniform vec2 stride;
void main(){
 vec3 sum=texture(source,uv).rgb*.227027;
 sum+=(texture(source,uv+stride*1.384615).rgb+texture(source,uv-stride*1.384615).rgb)*.316216;
 sum+=(texture(source,uv+stride*3.230769).rgb+texture(source,uv-stride*3.230769).rgb)*.070270;
 result=vec4(sum,1.);
}
`

const present=`
out vec4 result;
uniform sampler2D source;
uniform sampler2D velocity;
uniform sampler2D glow;
uniform float shutter;
uniform float focus;
uniform float bloom;
uniform int quality;
uniform vec2 pixel;
uniform vec2 jitterShift;
`+T.ShaderChunk.tonemapping_pars_fragment+`
vec3 encodeSRGB(vec3 color){
 return mix(color*12.92,1.055*pow(max(color,0.),vec3(1./2.4))-.055,step(.0031308,color));
}
// Spatially resolve diagonal silhouette steps where depth disagreement vetoed
// temporal samples. Average along the edge, keeping flat fields untouched.
vec3 finishLines(vec3 center){
 vec2 h=pixel*.74;
 float sw=sqrt(luma(texture(source,uv-h).rgb));
 float ne=sqrt(luma(texture(source,uv+h).rgb));
 float se=sqrt(luma(texture(source,uv+vec2(h.x,-h.y)).rgb));
 float nw=sqrt(luma(texture(source,uv+vec2(-h.x,h.y)).rgb));
 float contrast=max4(vec4(sw,ne,se,nw))-min4(vec4(sw,ne,se,nw));
 if(contrast<.112)return center;
 vec2 d=vec2((nw+ne)-(sw+se),(nw+sw)-(ne+se));
 d=d/max(.16,max(abs(d.x),abs(d.y)))*pixel;
 vec3 p=.5*(texture(source,uv+d*.53).rgb+texture(source,uv-d*.53).rgb);
 vec3 q=.5*(texture(source,uv+d*1.26).rgb+texture(source,uv-d*1.26).rgb);
 float limit=.18*(1.-smoothstep(.1,.37,abs(luma(p)-luma(q))));
 return mix(center,mix(p,q,limit),.59*smoothstep(.11,.44,contrast));
}
// A small aperture behind the parked car separates the driver from the
// counter. Reject foreground taps so dark silhouettes cannot bleed outward.
vec3 defocus(vec3 color,float z){
 float radius=min(7.,.0165*max(0.,.79-focus/z)/pixel.y);
 if(radius<.64)return color;
 vec3 sum=color;
 float weight=1.;
 vec2 d=vec2(.831,.556);
 for(int k=0;k<16;k++){
  d=mat2(-.737369,.67549,-.67549,-.737369)*d;
  vec4 tap=texture(source,uv+pixel*d*radius*sqrt((float(k)+.4)/16.));
  float w=smoothstep(1.16,1.33,tap.a/focus);
  sum+=tap.rgb*w;weight+=w;
 }
 return mix(color,sum/weight,smoothstep(.64,1.8,radius));
}
void main(){
 vec4 sample0=texture(source,uv);
 vec3 color=finishLines(sample0.rgb);
 if(focus>0.)color=defocus(color,sample0.a);
 if(shutter>0.){
  vec2 v=texture(velocity,uv).xy-jitterShift;
  float pixels=length(v/pixel);
  float lengthPx=min(shutter*pixels,quality>1?10.:7.);
  if(lengthPx>1.15){
   v*=lengthPx/max(.1,pixels);
   vec3 sum=color;
   float w=1.;
   int taps=quality>1?7:5;
   // Sample along the true camera/object trajectory. Reject taps across
   // foreground boundaries so a fast wall cannot leave a trail on a car.
   for(int j=0;j<7;j++){
    if(j>=taps||j==taps/2)continue;
    float t=float(j)/float(taps-1)-.5;
    vec4 neighbor=texture(source,uv+t*v);
    float gap=abs(sample0.a-neighbor.a)/max(sample0.a,.1);
    float weight=(1.-smoothstep(.035,.17,gap))*(1.-.4*abs(t));
    sum+=neighbor.rgb*weight;w+=weight;
   }
   color=mix(color,sum/w,smoothstep(1.15,3.3,lengthPx));
  }
 }
 if(bloom>.0)color+=texture(glow,uv).rgb*bloom;
 // Luminance-preserving saturation is applied before the display transfer.
 vec2 edge=uv*2.-1.;
 color*=1.024-.062*dot(edge,edge);
 color=ACESFilmicToneMapping(max(color,vec3(0.)));
 color=clamp(mix(vec3(luma(color)),color,1.105),0.,1.);
 float paper=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 result=vec4(encodeSRGB(color)+paper*.0055,1.);
}
`

export function createPrintPasses(){
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const scene=new T.Scene(),camera=new T.Camera()
 const quad=new T.Mesh(geometry,null)
 quad.frustumCulled=false
 scene.add(quad)
 const make=(name,fragment,values)=>{
  const uniforms={}
  for(const [k,v] of Object.entries(values))uniforms[k]={value:v}
  return new T.RawShaderMaterial({name,glslVersion:T.GLSL3,vertexShader,fragmentShader:common+fragment,uniforms,
   depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false})
 }
 const stages={
  surface:make('Ink, contacts and motion',surface,{source:null,zBuffer:null,objectVelocity:null,oldFromClip:null,pixel:null,inverseClip:null,lens:null,nearWeight:1,quality:2,moving:false,valid:false}),
  temporal:make('Temporal resolve',temporal,{source:null,history:null,velocity:null,pixel:null,jitterShift:null,quality:2,valid:false}),
  threshold:make('Radiance isolation',threshold,{source:null,pixel:null}),
  gaussian:make('Soft bloom',gaussian,{source:null,stride:null}),
  present:make('Photo finish',present,{source:null,velocity:null,glow:null,focus:0,shutter:.4,bloom:.085,quality:2,pixel:null,jitterShift:null,toneMappingExposure:.82})
 }
 return {
  run(renderer,key,values){
   const pass=stages[key]
   for(const k in values)pass.uniforms[k].value=values[k]
   quad.material=pass
   renderer.render(scene,camera)
  },
  dispose(){for(const m of Object.values(stages))m.dispose();geometry.dispose()}
 }
}
