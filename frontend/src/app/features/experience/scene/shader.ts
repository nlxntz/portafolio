import { IUniform, Material } from 'three';
import { GRID_H, GRID_W } from './shapes';

const VERTEX = `
uniform sampler2D tP,tC,tS;uniform vec3 uRgb;uniform float uA,uB,uM,uT,uPulse;uniform vec3 uMouse;in float aId;in vec3 aRnd;varying vec3 vCol,vEm;varying float vGlow;
vec4 tx(sampler2D t,float s){int i=int(aId);return texelFetch(t,ivec2(i%${GRID_W},int(s)*${GRID_H}+i/${GRID_W}),0);}
vec4 put(vec4 p,float f){
 if(f>7.05&&f<7.2){vec2 c=vec2(4.2125,-1.16+.9*floor((p.y+1.16)/.9+.5)),d=p.xy-c;float t=-uT*4.5,s=sin(t),k=cos(t);p.xy=c+vec2(d.x*k-d.y*s,d.x*s+d.y*k);}
 if(f>9.5||(f>5.5&&f<7.5)||(f>2.55&&f<2.63)){}
 else if(f>9.){float b=pow(.5+.5*sin(uT*5.2),6.);vec3 c=vec3(3.9,2.1,1.);p.xyz=c+(p.xyz-c)*(1.+.1*b);p.w*=1.+.08*b;}
 else if(f>7.9){float d=fract((f-8.)/.95*1.5-uT*.4)-.5;p.y+=1.5*exp(-pow(d*34.,2.))-.75*exp(-pow((d+.05)*34.,2.))-.55*exp(-pow((d-.05)*38.,2.))+.28*exp(-pow((d+.17)*15.,2.));}
 else if(f>4.5){float k=fract(sin(floor(uT*9.+aRnd.y*4.)*12.9+aRnd.x*78.2)*43758.5);p.y-=.09*step(.93,k);}
 else if(f>2.63&&f<2.7){p.y+=.12*sin(uT*.6+aRnd.x*30.);}
 else if(f>2.7){float u=f-3.;p.w*=.55+1.1*smoothstep(.2,1.,sin(u*42.-uT*5.));}
 else if(f>1.5){p.y=mod(p.y+4.-uT*(5.+aRnd.x*4.),14.)-4.;}
 else if(f>.5){p.y+=.22*sin(p.x*.75+uT*1.1)+.18*sin(p.z*.9-uT*.8+p.x*.3);float d=distance(p.xz,uMouse.xz);p.y+=.55*exp(-d*.55)*sin(d*3.2-uT*5.);}
 return p;}
mat3 rot(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),k=1.-c;return mat3(k*a.x*a.x+c,k*a.x*a.y+a.z*s,k*a.x*a.z-a.y*s,k*a.x*a.y-a.z*s,k*a.y*a.y+c,k*a.y*a.z+a.x*s,k*a.x*a.z+a.y*s,k*a.y*a.z-a.x*s,k*a.z*a.z+c);}
mat3 gR;vec4 gP;
void paint(inout vec4 c,out vec3 em){em=vec3(0.);
 if(c.w>9.5){int i=int(c.w-9.9);vec3 s=texelFetch(tS,ivec2(i%32,i/32),0).rgb;em=s*.95;c.rgb=s*.15+vec3(.004,.012,.015);}
 else if(c.w>7.05&&c.w<7.2){em=uRgb*.22;c.rgb*=.45;}
 else if(c.w>5.5&&c.w<7.5){float a=.5+.5*sin((c.w-6.)*18.85-uT*7.);em=uRgb*(.35+1.1*a*a);c.rgb=uRgb*.12;}
 else if(c.w>7.9&&c.w<9.){em=c.rgb*.9;}
 else if(c.w>4.5&&c.w<5.5){em=uRgb*.9*step(.93,fract(sin(floor(uT*9.+aRnd.y*4.)*12.9+aRnd.x*78.2)*43758.5));}
 else if(c.w>2.55&&c.w<2.7){em=c.rgb*.8;}}
void solve(){
 vec4 a=tx(tP,uA),b=tx(tP,uB),ca=tx(tC,uA),cb=tx(tC,uB);
 vec3 ea,eb;paint(ca,ea);paint(cb,eb);
 float m=smoothstep(0.,1.,clamp(uM*1.6-aRnd.x*.6,0.,1.)),h=sin(m*3.14159);
 gP=mix(put(a,ca.w),put(b,cb.w),m);
 gP.xyz+=h*(aRnd-.5)*vec3(5.,4.,5.)+h*vec3(0.,1.2,0.);
 float fl=mix(ca.w,cb.w,step(.5,m)),near=0.;
 if(fl<.5||fl>4.5){vec3 d=gP.xyz-uMouse;near=exp(-dot(d,d)*1.5);gP.xyz+=normalize(d+aRnd*.02)*near*.5;}
 gR=rot(aRnd-.5,h*7.+near*1.4);
 vCol=mix(ca.rgb,cb.rgb,m);vEm=mix(ea,eb,m);
 float x=(gP.x+5.6)/11.; vGlow=(1.-step(.02,uM+uA))*step(-1.9,gP.y)*exp(-pow((x-uPulse)*9.,2.));
}`;

/** Adds the block animation to a built-in three.js material, so lights and shadows keep working. */
export function animateBlocks<T extends Material>(material: T, uniforms: Record<string, IUniform>, lit: boolean): T {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>' + VERTEX)
      .replace('void main() {', 'void main() {\nsolve();')
      .replace('#include <begin_vertex>', 'vec3 transformed=gR*(position*gP.w)+gP.xyz;');
    if (!lit) return;

    shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=gR*normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCol,vEm;varying float vGlow;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vCol;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vEm+vGlow*vec3(1.,.09,.16)*1.1;');
  };
  return material;
}
