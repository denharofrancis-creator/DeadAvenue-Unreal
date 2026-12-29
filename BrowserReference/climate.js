let rainAmount=.8,weatherTime=0,mist=[],spatter=[],strikes=[],lightning=0,cityInstances=0
function districts(){
let B=(...a)=>mesh(scenery,...a)
for(let side of [-1,1]){
for(let i=0;i<41;i++){
let z=23-i*1.86
B(scanned('concrete',2,0x818087,.87,.91),side*(z<-27?21:9.57),.082,z,.22,.18,1.81)
if(i%5===2){for(let j=0;j<10;j++)B(0x131719,side*9.23,.043,z+j*.065,.48,.027,.047)}}
for(let j=0;j<680;j++){
let x=side*rand(6.7,11.6),z=rand(-52,21)
let m=B(pick([0x343c41,0x514540,0x706663]),x,.053,z,rand(.05,.25),rand(.025,.122),rand(.04,.31),5)
m.castShadow=false;m.rotation.y=rand(-3,3)}
}
}
function scratch(at,o,d){
if(!o||o.drum||!o.box)return
let normal=v(),delta=1e3
for(let i of ['x','y','z'])for(let s of [-1,1]){
let v0=Math.abs(at[i]-(s===-1?o.box.min:o.box.max)[i]);if(v0<delta){delta=v0;normal.set(0,0,0);normal[i]=s}}
if(delta>.01)return
let tex=texture('gouge',128,128,(c,w,h)=>{
for(let i=0;i<60;i++){c.strokeStyle=pick(['#281e17','#50382c','#ded6c9','#222734']);c.beginPath();c.moveTo(rand(57,71),rand(50,78));c.lineTo(rand(4,124),rand(41,86));c.lineWidth=rand(.4,2);c.stroke()}
for(let i=0;i<2;i++){c.fillStyle=i?'#141418':'#b4b3ad';c.beginPath();c.arc(64,64,11-i*3,0,PI*2);c.fill()}})
if(!assets.has('scar'))assets.set('scar',new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
let m=mesh(world,assets.get('scar'),...at.toArray(),.43+(1-Math.abs(normal.dot(d)))*.54,.45,1,4)
m.position.addScaledVector(normal,o.thin?.068:.016);m.quaternion.setFromUnitVectors(v(0,0,1),normal);m.rotateZ(R()*PI)
strikes.push(m);if(strikes.length>56)strikes.shift().removeFromParent()}
function shaft(o,col,alpha){
o.material=new T.ShaderMaterial({uniforms:{t:{value:0},color:{value:new T.Color(col)},strength:{value:alpha},field:{value:turbulence()}},vertexShader:`
varying vec2 uv0;varying float rim;
void main(){uv0=uv;vec4 a=modelViewMatrix*vec4(position,1.);rim=abs(dot(normalize(normalMatrix*normal),normalize(a.xyz)));gl_Position=projectionMatrix*a;}`,
fragmentShader:`varying vec2 uv0;varying float rim;uniform sampler2D field;uniform float t,strength;uniform vec3 color;
void main(){float n=texture2D(field,uv0*vec2(1.,1.2)+vec2(t*.035,t*.073)).r;
float fade=smoothstep(0.,.39,uv0.y)*smoothstep(.01,.34,rim)*pow(max(rim,.0),1.94);
gl_FragColor=vec4(color,strength*(.62*n+.38*texture2D(field,uv0*vec2(4.,2.)-t*.017).g)*fade*(.42+uv0.y));}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
mist.push(o)}
function climateInit(){
weatherTime=0;strikes=[];mist=[];spatter=[];rainAmount=.84;lightning=0;districts()
for(let i=0;i<27;i++){
let q=mesh(camera,'!c0ecff',0,0,0,.0024,.004,.0024,1);q.layers.set(1);q.visible=false;q.userData.life=0;spatter.push(q)}}
function weather(dt){
wardWeather(dt);weatherTime+=dt
let phase=weatherTime%138
let want=phase<33?.82:phase<76?1:phase<101?.27:phase<122?0:.57
rainAmount=smooth(rainAmount,want,dt*.43)
if(want===0&&rainAmount<.018)rainAmount=0
if(want===1&&R()<dt*.11){lightning=.97;snd(112,24,1.9,.37,'noise',.56)}
lightning*=Math.exp(-dt*6);moon.intensity=1.77+lightning*5.2
scene.fog.density=.025+.011*rainAmount
scene.background.setRGB(.011+.065*lightning,.038+.14*lightning,.062+.19*lightning)
rain.geometry.setDrawRange(0,Math.floor((level?2600:950)*rainAmount)*2)
road.material.roughness=.995-rainAmount*.38
if(rainSound)rainSound.rainGain.gain.value=.012+.08*rainAmount
for(let o of mist)o.material.uniforms.t.value=time
for(let q of spatter){
let a=q.userData
if(a.life>0){
q.position.addScaledVector(a.vel,dt);a.vel.y-=dt*5.1
a.life-=dt;if(a.life<=0)q.visible=false
}else if(!ward?.under&&vm.visible&&R()<dt*rainAmount*(move?3.9:1.15)){
let side=pick([-1,1]);a.life=rand(.081,.21)
q.position.set(vm.position.x+side*rand(.058,.108),vm.position.y+rand(-.051,.08),rand(-.49,-.31))
a.vel=v(rand(-.24,.24),rand(.22,.58),rand(-.12,.19));q.visible=true}}
}
function normalFrom(height,key,power){
let tex=texture('gradient-'+key,height.image.width,height.image.height,(c,W,H)=>{
let input=height.image.getContext('2d').getImageData(0,0,W,H).data,out=c.createImageData(W,H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
let a=(j*W+i)*4,x=input[a]-input[(j*W+(i+1)%W)*4],y=input[a]-input[(((j+1)%H)*W+i)*4]
out.data[a]=128+x*power;out.data[a+1]=128-y*power;out.data[a+2]=246;out.data[a+3]=255}
c.putImageData(out,0,0)})
tex.colorSpace=T.NoColorSpace;return tex}
function skinPbr(fabric){
let tx=texture(fabric?'weave':'wound',256,256,(c,w,h)=>{
c.fillStyle=fabric?'#bababa':'#d3b4a6';c.fillRect(0,0,w,h)
if(fabric)for(let j=0;j<256;j+=4){c.fillStyle='#43485655';c.fillRect(j,0,1,256);c.fillRect(0,j,256,1)}
for(let j=0;j<8400;j++){c.fillStyle=pick(['#2516193a','#fffaff37','#51211237']);c.fillRect(R()*256,R()*256,rand(.7,3.7),rand(.9,2))}
if(!fabric)for(let j=0;j<95;j++){
let x=R()*256,y=R()*256;c.fillStyle=pick(['#6c130f99','#300c0992','#864a3e91'])
for(let i=0;i<25;i++){x+=rand(-1.6,1.6);y+=rand(-1,3);c.fillRect(x,y,rand(.4,3),rand(.6,3))}}})
let heights=texture(fabric?'knit':'scabs',256,256,c=>{c.drawImage(tx.image,0,0)})
heights.colorSpace=T.NoColorSpace
return new T.MeshStandardMaterial({map:tx,roughnessMap:heights,normalMap:normalFrom(heights,fabric?'flax':'skin',.69),roughness:fabric?.95:.57,metalness:.036})}
