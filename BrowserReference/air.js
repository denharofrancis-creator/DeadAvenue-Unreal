function airRain(geometry){
 return new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms:{t:{value:0},covers:{value:ward.covers}},
  vertexShader:`
   attribute vec4 drop;
   uniform float t;uniform vec4 covers[${ward.covers.length}];
   varying float sparkle;
   void main(){
    vec3 a=drop.xyz;float k=fract(dot(a,vec3(.441,.29,.76)));
    a.y=mod(a.y-t*(11.2+k*3.8),15.)+drop.w*(.115+k*.175)-3.;
    a.x+=a.y*(.082+sin(t*.6+k)*.031);a.z+=a.y*.032;
    vec4 mv=modelViewMatrix*vec4(a,1.);
    float depth=-mv.z;
    sparkle=(.038+.19*k)*smoothstep(.58,2.,depth)*(1.-smoothstep(4.,17.,depth))*(1.18-.84*drop.w);
    vec3 worldPos=(modelMatrix*vec4(a,1.)).xyz;
    if(worldPos.y<3.63)for(int i=0;i<${ward.covers.length};i++){
     vec4 roof=covers[i];
     if(all(lessThan(abs(worldPos.xz-roof.xy),roof.zw)))sparkle=0.;
    }
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying float sparkle;void main(){gl_FragColor=vec4(.49,.74,.97,sparkle);}`,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false
 }))
}
// Three taps of a progressively downsampled, thresholded HDR buffer.
let haloSource,haloQuad,haloLevels
function haloInit(){
 haloSource=new T.Scene()
 haloQuad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,
 uniforms:{source:{value:null},stepUv:{value:new T.Vector2()},knee:{value:0}},
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uv0;uniform sampler2D source;uniform vec2 stepUv;uniform float knee;
 vec3 sampleHDR(vec2 off){
  vec3 c=texture2D(source,uv0+off*stepUv).rgb;
  float peak=max(c.r,max(c.g,c.b));
  return min(c,vec3(5.))*smoothstep(knee,knee+.41,peak);
 }
 void main(){
 vec3 sum=sampleHDR(vec2(0.))*.25;
 sum+=(sampleHDR(vec2(1.,1.))+sampleHDR(vec2(-1.,1.))+sampleHDR(vec2(1.,-1.))+sampleHDR(vec2(-1.,-1.)))*.1875;
 gl_FragColor=vec4(sum,1.);}`}))
 haloSource.add(haloQuad)
 haloLevels=[0,1,2].map(i=>new T.WebGLRenderTarget(4,4,{depthBuffer:false,type:T.HalfFloatType}))
}
function downsample(width,height){
 if(!haloSource)haloInit()
 let input=buffer
 for(let i=0;i<3;i++){
  let out=haloLevels[i],factor=(level===2?2:3)*(1<<i)
  out.setSize(Math.ceil(width/factor),Math.ceil(height/factor))
  let a=haloQuad.material.uniforms
  a.stepUv.value.set(.87/input.width,.87/input.height)
  a.knee.value=i?-.4:.53;a.source.value=input.texture
  renderer.setRenderTarget(out);renderer.render(haloSource,quadCam)
  post.uniforms['glare'+i].value=out.texture;input=out
 }
 let m=camera.matrixWorld.elements,u=post.uniforms,q=Math.tan(camera.fov*.00872664626)
 u.rise.value.set(m[1]*q*camera.aspect,m[5]*q,-m[9])
 u.origin.value.copy(camera.position);u.dark.value=rainAmount
}
// First pulse of Effekseer's offline ring simulation. Two frames between samples.
const pulse=[.098,.298,.498,.698,.898,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,.898,.698,.498,.298,.098,0]
let pressure=[]
function blastRing(pt,r){
 if(!level)return
 let mat=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms:{power:{value:0},a:{value:0},noiseTex:{value:turbulence()}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float power,a;uniform sampler2D noiseTex;varying vec2 u;
 void main(){
  float n=texture2D(noiseTex,u*2.+a*.1).g;
  float radius=length(u-.5)*2.+(n-.5)*.25;
  float area=smoothstep(.52,.84,radius)*(1.-smoothstep(.82,.984,radius));
  gl_FragColor=vec4(mix(vec3(1.5,.44,.061),vec3(.29,.36,.42),a),area*power*(.27+n));
 }`})
 let m=mesh(world,mat,pt.x,floorAt(pt.x,pt.z)+.052,pt.z,.1,.1,1,4)
 m.rotation.x=-PI/2;pressure.push({m,r,t:0})
}
function rings(dt){
 for(let i=pressure.length-1;i>=0;i--){
  let a=pressure[i],m=a.m,u=(a.t+=dt)/.56,t=25*u,j=Math.floor(t)
  if(u>=1){m.removeFromParent();m.material.dispose();pressure.splice(i,1);continue}
  m.scale.x=m.scale.y=2*a.r*(1-(1-u)**2)
  m.material.uniforms.power.value=smooth(pulse[j],pulse[j+1],t-j)*(1.-u)*.82
  m.material.uniforms.a.value=u
 }
}
function markings(tint){
 let material=scanned('concrete',1.88,tint,.91,.85,'roadpaint')
 if(material.cut)return material
 material.cut=true
 const customize=material.onBeforeCompile
 material.onBeforeCompile=s=>{
  customize(s)
  s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
    float chip=patchy(w*38.)*.55+patchy(w*4.8)*.45;
    if(chip<.277)discard;
    diffuseColor.rgb*=.69+chip*.87;
  `)
 }
 return material
}
