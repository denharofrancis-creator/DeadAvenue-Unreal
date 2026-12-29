let flameSheets=[],blastSheets=[],flashPoint,noiseTile,splat,ashes=[]
function turbulence(){
if(noiseTile)return noiseTile
let t=canvasTexture(512,512,c=>{
for(let i=0;i<6;i++){
let g=document.createElement('canvas'),n=g.width=g.height=8<<i,b=g.getContext('2d'),f=b.createImageData(n,n)
for(let j=0;j<n*n;j++){for(let k=0;k<3;k++)f.data[4*j+k]=R()*255;f.data[4*j+3]=255}b.putImageData(f,0,0)
c.globalAlpha=[1,.42,.28,.17,.11,.055][i]
c.drawImage(g,0,0,512,512)}
})
t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.colorSpace=T.NoColorSpace;noiseTile=t;return t}
function fireball(x,y,z,sz,kind=0){
let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{noiseMap:{value:turbulence()},t:{value:rand(0,8)},seed:{value:R()*42},kind:{value:kind}},vertexShader:`
varying vec2 st;
void main(){
st=uv;
vec4 view=modelViewMatrix*vec4(0.,0.,0.,1.);
view.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
gl_Position=projectionMatrix*view;
}`,fragmentShader:`
varying vec2 st;
uniform sampler2D noiseMap;
uniform float t,seed,kind;
vec3 field(vec2 p){return (texture2D(noiseMap,p).rgb-.5)*2.;}
void main(){
vec2 uv=st;
vec2 p=uv-.5;
vec2 q=vec2(uv.x*.46,uv.y*.65-t*.43)+seed;
vec3 a=field(q);
vec3 b=field(q*1.94+.22*a.xy+vec2(.0,t*.19));
vec3 f=field(q*4.4+.14*b.zy);
float n=a.r+.58*b.g+.23*f.b;
vec3 col;float alpha;
if(kind<.5){
float y=uv.y;
float twist=sin(y*9.-t*4.+seed)*y*.09+a.b*.24*y+b.b*.12*y;
float v=1.21-1.52*y-abs(p.x+twist)*3.95+n*(.45+.36*y);
float hot=smoothstep(-.18,.22,v);
col=mix(vec3(.065,.07,.08),vec3(1.,.26,.028),hot);
col=mix(col,vec3(1.,.83,.21),smoothstep(.11,.56,v));
col=mix(col,vec3(1.,.995,.93),smoothstep(.49,.87,v));
alpha=max(.36*smoothstep(-.51,-.04,v),smoothstep(-.1,.14,v))*smoothstep(0.,.055,y)*(1.-smoothstep(.81,1.,y));
}else{
float rad=length(p*vec2(1.,1.04));
float density=.38-rad+n*.2;
float heat=1.-t*1.7-rad*1.44+n*.67;
float rim=clamp(.14+a.g*.15+b.g*.115+f.r*.053+p.y*.24,.04,.48);
col=vec3(rim,rim*.93,rim*.92);
if(kind<1.5){
col=mix(col,vec3(.86,.14,.022),smoothstep(-.24,.12,heat));
col=mix(col,vec3(1.,.64,.034),smoothstep(.05,.36,heat));
col=mix(col,vec3(1.,1.,.81),smoothstep(.29,.66,heat));}
alpha=smoothstep(-.04,.075,density)*(1.-smoothstep(.32,1.,t));
if(kind>1.5){alpha*=.44;col+=vec3(.26,.28,.3);}
}
alpha*=1.-smoothstep(.39,.5,abs(p.x));
gl_FragColor=vec4(col*(1.+1.73*smoothstep(.41,.89,col.g)),alpha);
}`})
let o=mesh(world,m,x,y,z,sz,kind?sz:sz*1.6,1,4);o.userData.s=sz
if(!kind)flameSheets.push(o)
return o}
function firesInit(){
flameSheets=[];blastSheets=[];ashes=[];pressure=[]
flashPoint=new T.PointLight(0xff8734,0,13);world.add(flashPoint)
splat=new T.MeshBasicMaterial({map:texture('blood',256,256,c=>{c.fillStyle='#6b1010dd';for(let i=0;i<170;i++){let a=R()*PI*2,r=R()*118;c.beginPath();c.arc(128+cos(a)*r,128+sin(a)*r,.5+R()*27*(1-r/118)**3,0,PI*2);c.fill()}}),transparent:true,depthWrite:false})}
function bloodPool(a){
let m=mesh(world,splat,a.x,floorAt(a.x,a.z)+.039,a.z,rand(.7,1.66),rand(.95,1.9),1,4);m.rotation.x=-PI/2;m.rotation.z=rand(0,PI)
ashes.push(m);if(ashes.length>34)ashes.shift().removeFromParent()}
function puff(pt,dir,sz,life,kind){
let o=fireball(...pt.toArray(),sz,kind);o.material.uniforms.t.value=0
blastSheets.push({o,dir,life,age:0,sz});if(blastSheets.length>48){let a=blastSheets.shift();a.o.removeFromParent();a.o.material.dispose()}}
function detonate(pt,r){
blastRing(pt,r)
flashPoint.position.copy(pt).y+=1;flashPoint.intensity=r*61
for(let j=0;j<11;j++){let angle=j*2.4,y=rand(.36,1.8)
puff(pt.clone().add(v(0,.38,0)),v(sin(angle)*r*(j>8?.04:.26),y*r*.34,cos(angle)*r*(j>8?.04:.26)),rand(.51,.82)*r,j%2?rand(.85,1.18):rand(1.52,2.04),1)}
for(let i=0;i<19;i++)fx(pt,i%2?0x4a3434:0x2a2728,rand(.05,.25),v(rand(-7,7),rand(3,12),rand(-7,7)),1.48,12)}
function fires(dt){
rings(dt)
for(let m of flameSheets)m.material.uniforms.t.value+=dt
flashPoint.intensity*=Math.exp(-8*dt)
blastSheets=blastSheets.filter(a=>{
let o=a.o,u=(a.age+=dt)/a.life
if(u>=1){o.removeFromParent();o.material.dispose();return false}
o.material.uniforms.t.value=u
o.position.addScaledVector(a.dir,dt*(.14+2.2*Math.exp(-u*8)));o.position.y+=dt*.49
let s=a.sz*(.14+Math.sqrt(u)*1.39);o.scale.set(s,s,1);return true})}
