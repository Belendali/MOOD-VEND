// Surface detail in local coordinates stays attached to the painted vinyl while turning it.
const flakes=`
varying vec3 vCast;
float hashCast(vec3 p) {
 p=fract(p*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yxz+19.19);
 return fract((p.x+p.y)*p.z);
}
float castNoise(vec3 p) {
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 a=mix(vec2(hashCast(i),hashCast(i+vec3(0.,0.,1.))),vec2(hashCast(i+vec3(1.,0.,0.)),hashCast(i+vec3(1.,0.,1.))),f.x);
 vec2 b=mix(vec2(hashCast(i+vec3(0.,1.,0.)),hashCast(i+vec3(0.,1.,1.))),vec2(hashCast(i+vec3(1.,1.,0.)),hashCast(i+vec3(1.))),f.x);
 vec2 n=mix(a,b,f.y);return mix(n.x,n.y,f.z);
}`
export function vinyl(m){
 m.roughness=.41
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vCast;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCast=position;')
  s.fragmentShader=flakes+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float fine=castNoise(vCast*471.)-.5;
   float soft=castNoise(vCast*67.)-.5;
   float dotting=hashCast(floor(vCast*809.))-.5;
   float thickness=dotting*.058+fine*.11+soft*.036;
   float glaze=(.038*soft+.058*fine+.026*dotting);
   normal=normalize(normal+vec3(dFdx(glaze),dFdy(glaze),0.)*.71);
   roughnessFactor=clamp(roughnessFactor+fine*.124+dotting*.073,.24,.57);
   diffuseColor.rgb*=1.+thickness;
  `).replace('#include <opaque_fragment>',`
    vec3 topLight=max(outgoingLight-.49,vec3(0.));
    outgoingLight=min(vec3(.49),outgoingLight)+topLight/(1.+topLight*1.68);
    #include <opaque_fragment>
  `)
 }
 return m
}
// Afternoon light from the platform roof falling across the front of the cabinet.
export function sunlight(m,grain=false) {
 m.customProgramCacheKey=()=>grain?'grain':'afternoon'
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vPane;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vPane=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='varying vec3 vPane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float pane=vPane.y-.58*vPane.x-.22*vPane.z;
  float exposure=.28+.72*smoothstep(1.41,1.54,pane);
  exposure-=.29*(smoothstep(3.58,3.64,pane)-smoothstep(3.73,3.8,pane));
  exposure-=.43*smoothstep(5.27,5.36,pane);
  outgoingLight*=mix(vec3(.24,.49,.78),vec3(1.,.985,.942),exposure);
  `+(grain?`
    float scuff=fract(sin(dot(vPane.xy,vec2(51.2348,87.442)))*34294.562)-.5;
    float brushed=fract(sin(floor(vPane.y*772.))*722.047)-.5;
    outgoingLight*=1.+scuff*.055+brushed*.107;
    outgoingLight+=vec3(.103,.145,.176)*(.51+.47*sin(vPane.y*5.06+vPane.x*3.36));
  `:'')+'\n#include <opaque_fragment>')
 }
}
