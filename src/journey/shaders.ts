export const common = `#version 300 es
precision highp float;
uniform mat3 pose;
uniform vec3 cameraPos;
uniform vec2 lens;
uniform float mirror;
uniform float travel;
uniform vec3 horizon;
uniform vec3 sun;
uniform sampler2D grain;
float noise(vec2 p) {
  return textureLod(grain,p/256.,0.).r;
}
float fbm(vec2 p){
  mat2 m=mat2(1.64,1.28,-1.28,1.64);
  float a=.535*noise(p);
  p=m*p;
  a+=.26*noise(p);
  p=m*p;
  a+=.133*noise(p);
  return a+.072*noise(m*p);
}
vec3 cloudBank(vec3 base,vec3 delta,vec3 lightColor) {
  float peak=smoothstep(2.7,3.8,travel)*(1.-smoothstep(4.7,5.6,travel));
  if(peak<=0.||cameraPos.y<=16.||delta.y>=0.)return base;
  float f=(cameraPos.y-16.)/(-delta.y);
  vec2 offset=delta.xz*f;
  float cloud=smoothstep(.18,.83,fbm((cameraPos.xz+offset)*.154));
  float weight=smoothstep(16.,23.,cameraPos.y)*(1.-smoothstep(10.,16.,cameraPos.y+delta.y));
  weight*=1.-smoothstep(80.,145.,length(offset));
  return mix(base,mix(horizon,lightColor,.25),cloud*weight*peak*.88);
}
`;

export const skyVertex =
  common +
  `
out vec2 uv;
void main(){
  vec2 corner=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
  uv=corner;
  gl_Position=vec4(corner*2.-1.,1.,1.);
}`;
export const skyFragment =
  common +
  `
in vec2 uv;
out vec4 color;
uniform sampler2D skyline;
uniform sampler2D reflection;
uniform float clock;
uniform vec3 zenith;
uniform vec3 lightColor;

vec3 sky(vec3 ray){
  float h=max(ray.y,0.);
  float az=atan(ray.x,ray.z);
  float elevation=asin(min(h,.9999));
  float distanceToSun=length(ray-sun);
  float dawn=smoothstep(3.4,5.5,travel);
  vec2 panorama=vec2(.5+az*.48,.759-elevation*.85);
  vec3 base=texture(skyline,panorama).rgb;
  float blend=exp(-h*4.6);
  vec3 result=mix(zenith,horizon,blend);
  // Retain the original stars and distant ridgeline in the sky dome.
  float brightness=dot(base,vec3(.22,.52,.26));
  result+=mix(base*.69,horizon*brightness*1.9,dawn)*(1.-dawn*.62);
  float ridges=1.-smoothstep(.04,.31,h);
  result*=1.-ridges*.15;
  result+=lightColor*(.22*exp(-distanceToSun*3.)+.55*exp(-distanceToSun*13.));
  result+=vec3(1.,.93,.8)*(1.-smoothstep(.032,.034,distanceToSun))*.98;
  // Clouds are projected on a high plane in world space.
  vec2 cloud=(cameraPos.xz+ray.xz*(93.-cameraPos.y)/max(.025,h))*.022;
  float vapor=fbm(cloud*vec2(1.,2.1));
  float veil=smoothstep(.5,.77,vapor)*smoothstep(.018,.19,h);
  result+=mix(horizon,lightColor,.3)*veil*.29;
  // A band of northern lights curves along the narrow part of the fjord.
  float polar=smoothstep(.55,1.9,travel)*(1.-smoothstep(2.5,3.65,travel));
  if(polar>0.){
    float arc=.34+.1*sin(az*4.+cameraPos.z*.036)+.038*sin(az*11.);
    float band=h-arc;
    float curtain=smoothstep(-.07,.025,band)*exp(-max(0.,band)*7.);
    vec3 glow=mix(vec3(.08,.83,.68),vec3(.37,.22,.83),smoothstep(.025,.22,band));
    result+=polar*glow*curtain*(.22+.44*fbm(vec2(az*57.,h*.9)));
  }
  return mix(horizon*.88+lightColor*.07,result,smoothstep(.0,.052,h));

}

void main(){
  vec3 ray=normalize(pose*vec3((uv*2.-1.)*lens,1.));
  if(mirror<0.||ray.y>=-.001){
    ray.y*=mirror;
    color=vec4(sky(ray),1.);
    return;
  }
  float dist=-cameraPos.y/ray.y;
  vec2 water=cameraPos.xz+dist*ray.xz;
  vec2 p=water*vec2(1.5,6.);
  float nearWave=1.-smoothstep(22.,95.,dist);
  vec2 drift=vec2(0.,clock*.29);
  float wave=noise(p*.43+drift)*.56+noise(p*1.55-drift)*.28+noise(p*4.6+drift)*.16;
  float chop=(wave-.5)*(.009+.048*nearWave);
  vec3 reflected=texture(reflection,clamp(uv+vec2(chop*.24,chop),.001,.999)).rgb;
  float fresnel=pow(1.+ray.y,4.);
  vec3 result=mix(horizon*.085,reflected,.35+.53*fresnel);
  float shimmer=pow(max(dot(normalize(vec3(ray.x+chop,-ray.y+chop*3.,ray.z)),sun),0.),65.);
  result+=lightColor*shimmer*smoothstep(.53,.79,wave)*.89;
  result+=horizon*pow(wave,5.)*.24*nearWave;
  float high=smoothstep(7.,24.,cameraPos.y);
  float fog=smoothstep(38.,170.,dist);
  vec3 haze=mix(horizon*.55,horizon*.76+lightColor*.13,high);
  result=mix(result,haze,fog*.83);
  result=cloudBank(result,dist*ray,lightColor);
  result=mix(result,horizon*.88+lightColor*.07,1.-smoothstep(.0,.115,-ray.y));
  color=vec4(result,1.);
}`;

export const landVertex =
  common +
  `
layout(location=0) in vec3 position;
out vec3 world;
void main(){
  world=position;
  vec3 relative=position-cameraPos;
  relative.y=position.y*mirror-cameraPos.y;
  vec3 eye=transpose(pose)*relative;
  gl_Position=vec4(eye.xy/lens,eye.z*1.0006-.08,eye.z);
}`;

export const landFragment =
  common +
  `
in vec3 world;
out vec4 color;
uniform bool pine;
uniform vec3 lightColor;
void main(){
  if(world.y<0.) discard;
  vec3 ray=world-cameraPos;
  float dist=length(ray);
  vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
  if(normal.y<0.)normal=-normal;
  float warmth=smoothstep(3.7,5.5,travel);
  vec3 stone=vec3(.014,.03,.065);
  float shine=0.;
  if(!pine){
    vec2 st=world.xz*vec2(1.2,1.55)+world.y*vec2(.53,.39);
    float rough=fbm(st*1.34);
    float fissures=fbm(st*5.4+rough*2.);
    vec3 n=normalize(normal+vec3(rough-.5,fissures-.5,.28-rough*.57)*1.25);
    float lit=max(dot(n,normalize(vec3(-.58,.48,.41))),0.);
    float bounced=max(dot(n,normalize(vec3(.68,.24,-.52))),0.);
    float snow=smoothstep(.31,.78,n.y+rough*.28-.16)*smoothstep(7.,20.,world.y+rough*8.);
    vec3 albedo=mix(vec3(.105,.18,.31),vec3(.92,.96,1.),snow);
    float grainy=.2+rough*.43+fissures*.6;
    stone+=albedo*grainy*(lit*lit*lightColor*.69+.24*horizon+.33*bounced*horizon);
    shine=.12*smoothstep(.57,.76,fissures)*lit;
    stone+=lightColor*shine;
    stone+=horizon*pow(rough,3.)*(.19+bounced*.17);
    stone+=horizon*(1.-smoothstep(.0,.13,world.y))*(.19+.42*rough);
  }
  float haze=1.-exp(-.018*dist*(.87+.33*warmth));
  float mist=exp(-max(world.y,0.)*.31)*smoothstep(3.,50.,dist);
  vec3 air=horizon*mix(.46,.94,mist);
  air+=lightColor*.44*pow(max(0.,dot(normalize(ray),sun)),16.);
  float peakMist=smoothstep(2.7,3.8,travel)*(1.-smoothstep(4.7,5.6,travel));
  air+=vec3(.12,.12,.19)*peakMist;
  vec3 result=mix(stone,air,haze);
  if(mirror>0.)result=cloudBank(result,ray,lightColor);
  color=vec4(result,1.);
}`;
