import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
let stage,clock,beat,nextBeat,alarmTime,evac,heli,rotor,search,target,marker,fireLight,lights=[],rain,mirror,scroll,ambientTex,assets=new Map,farFog
function enter(n){
stage=n;clock=0;spawnDelay=1;remain=[0,25,0,40,0,54,0,1,0][n]
if(n===1){alarmTime=10;say('CAR ALARM  /  INCOMING',3)}
if(n===3||n===5){say('HOLD THE PLAZA  /  '+(n===3?'01':'02'));p.hp=Math.min(100,p.hp+28);pickup(1,-35,'ammo');pickup(-5,-42,'health')}
if(n===6){
preBoss={inventory:structuredClone(inventory),slot,score,cash,kills,heads,hits,shots,timer,opened:gates.map(g=>g.o.open),pity}
p.hp=100;inventory.forEach(g=>g.reserve+=g.cap*3);p.gren=3;say('CHECKPOINT  /  RESUPPLIED',4)}
if(n===7){gateBoss.open=true;barricade.visible=false;shake=.14;snd(135,18,1.9,1,'noise')
for(let j=0;j<58;j++)fx(v(rand(-7,7),1,-56),0x645c4c,rand(.2,.85),v(rand(-4,4),rand(3,10),rand(2,8)),2)
let boss=spawn('brute',v(0,0,-55));boss.hp=boss.max=5800;remain=0;say('SHOOT THE GLOWING CORE',4)}
if(n===8)say('RUN TO THE HELICOPTER',3)}
initStory=retry=>{
alarmTime=0
if(retry&&preBoss){let s=preBoss;inventory=structuredClone(s.inventory);equip(s.slot);score=s.score;cash=s.cash;kills=s.kills;heads=s.heads;hits=s.hits;shots=s.shots;timer=s.timer;pity=s.pity
gates.forEach((g,i)=>{if(s.opened[i]){g.o.open=true;g.g.visible=false}})
p.set(0,0,-39);enter(6)}
else{preBoss=null;enter(0);say('FIND THE EVACUATION POINT',3)}}
function way(x,z,t){
let l=Math.hypot(x-p.x,z-p.z),a=Math.atan2(x-p.x,p.z-z)+p.yaw
objective=(cos(a)>.92?'↑ ':sin(a)>0?'→ ':'← ')+t+'  ·  '+Math.ceil(l)+' M'
marker.position.set(x,2.65+sin(time*2)*.18,z);marker.visible=true}
advanceStory=dt=>{
clock+=dt;alarmTime-=dt;alarm.intensity=alarmTime>0&&sin(time*13)>.1?85:0
if(alarmTime>0&&Math.floor(alarmTime*2)!==Math.floor((alarmTime+dt)*2))snd(680,1060,.48,.11,'square')
caption=['01   /   DEAD AVENUE','02   /   AMBUSH','03   /   CITY CENTER','04   /   PLAZA  1 OF 2','04   /   RESUPPLY','04   /   PLAZA  2 OF 2','05   /   BREACH','05   /   THE BRUTE','06   /   EXTRACTION'][stage]
marker.visible=false
if(stage===0){way(-3,7,'Follow the avenue');if(p.z<8||flat(p,v(-4,0,8))<3.7)enter(1)}
else if(stage===2){way(0,-35,'Reach the plaza');if(p.z<-29&&p.x>-21&&p.x<26)enter(3)}
else if([1,3,5].includes(stage)){
let total=stage===1?25:stage===3?40:54
objective='Clear the horde  ·  '+(remain+enemies.length)
if(stage>1&&p.z>-26){way(0,-35,'Return to plaza');return}
if(remain&&(spawnDelay-=dt)<=0&&enemies.length<14){
let i=total-remain,type=stage===1?'walker':stage===3?i>14&&i%6===0?'spitter':i%4===0?'runner':'walker':enemyKind(4,remain)
spawn(type);remain--;spawnDelay=(stage===1?3.65:stage===3?3.15:2.7)*(i%4===0?.32:i%4===3?1.68:1)}
if(!remain&&!enemies.length)enter(stage+1)}
else if(stage===4){objective='Next wave in '+Math.ceil(20-clock)+'s';if(clock>=20)enter(5)}
else if(stage===6){way(0,-56,'Breach in '+Math.ceil(9-clock)+'s');if(clock>=9)enter(7)}
else if(stage===7){let b=enemies.find(e=>e.boss);if(!b)enter(8);else{way(b.pos.x,b.pos.z,'Destroy the core');marker.visible=false;if((spawnDelay-=dt)<=0&&enemies.length<6){spawn(pick(['walker','runner']));spawnDelay=7.5}}}
else if(stage===8){way(0,-74,'Board helicopter');if((spawnDelay-=dt)<=0&&enemies.length<10){spawn('runner');spawnDelay=2.71}if(flat(p,v(0,0,-74))<4.25)show('won')}
}
function texture(key,w,h,fn){if(!assets.has(key))assets.set(key,canvasTexture(w,h,fn));return assets.get(key)}
function glow(g,x,y,z,c,s,a=.5){
let k='glow'+c+a
if(!assets.has(k))assets.set(k,new T.SpriteMaterial({map:soft,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:a}))
let m=new T.Sprite(assets.get(k));m.scale.set(s,s,1);m.position.set(x,y,z);g.add(m);return m}
function label(parent,str,x,y,z,w,h,rot,c='#ff4121',vertical=false){
let tex=texture(str+c,vertical?152:768,vertical?768:144,(b,W,H)=>{
b.fillStyle='#101420';b.fillRect(0,0,W,H);b.strokeStyle=c;b.lineWidth=4;b.strokeRect(6,6,W-12,H-12)
b.fillStyle=c;b.shadowColor=c;b.shadowBlur=14;b.textAlign='center';b.textBaseline='middle';b.font='105px f1'
if(vertical)[...str].forEach((l,i)=>b.fillText(l,W/2,80+i*(H-135)/(str.length-1)))
else b.fillText(str,W/2,69,W-34)})
let m=mesh(parent,new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:2.8,roughness:.37}),x,y,z,w,h,1,4);m.rotation.y=rot;return m}
function helicopter(){
let g=group(world,0,1.95,-74)
let B=(c,x,y,z,a,b,d,t=1)=>mesh(g,c,x,y,z,a,b,d,t)
B(0x364343,0,0,0,3.2,2.74,6);B(0x112431,0,.28,1.53,2.96,1.89,3.54)
rod(g,0x424d45,v(0,.2,-2),v(0,1,-8),.58);B(0x494c45,0,1.71,-7.9,.16,2.57,1.01,3)
B(0x151c21,0,1.54,0,.19,.76,.19,2)
rotor=group(g,0,1.96,0)
for(let j of [-1,1]){B(0x12191c,j*1.24,-1.41,0,.12,.13,5,3);rod(g,0x444444,v(j*.65,-.5,0),v(j*1.24,-1.4,0),.15)
mesh(rotor,0x11181b,0,0,0,13,.05,.27).rotation.y=j*.785
glow(g,1.45*j,0,0,j>0?0xff3020:0x3affa9,1.25)}
g.rotation.y=-.88;evac=g
heli=g.clone();world.add(heli);heli.scale.setScalar(.76)
search=mesh(world,new T.MeshBasicMaterial({color:0xbee9ff,transparent:true,opacity:.078,depthWrite:false,blending:T.AdditiveBlending}),0,0,0,1,1,1);search.geometry=new T.ConeGeometry(5,1,24,1,true)
glow(heli,0,-1,0,0xeaffff,5)}
decorate=()=>{
beat=nextBeat=0;lights=[];firesInit();climateInit();wreckage()
scene.fog=new T.FogExp2(0x264255,.034)
scene.background=new T.Color(0x234b60)
scene.children.find(o=>o.isHemisphereLight).intensity=.41
moon.intensity=1.88;light.intensity=63
if(!scene.environment)skyRadiance()
light.map=texture('cookie',128,128,(c,W,H)=>{let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'white');f.addColorStop(.55,'#ddd');f.addColorStop(.75,'#aaa');f.addColorStop(.86,'#ddd');f.addColorStop(1,'#111');c.fillStyle=f;c.fillRect(0,0,W,H)})
wetSurface()
installWard()
for(let z=24;z>-79;z-=5)for(let x of [-.15,.15])mesh(scenery,markings(0xf6b241),x,.018,z,.088,.01,2.53)
for(let z of [5,-27,-54])for(let x=-8;x<=8;x+=1.16)mesh(scenery,markings(0xe9e5dc),x,.022,z,.57,.014,2.69)
for(let s of [-1,1]){
mesh(scenery,scanned('concrete',2,0x949da1,.88,.84),10.76*s,.04,-1,2.38,.12,51)
mesh(scenery,0xb8bbc1,9.7*s,.125,-1,.12,.021,51)
for(let j=0;j<4;j++){
let z=16-j*14+s*4,x=s*9.64
mesh(scenery,0x1b2c35,x,3.21,z,.148,6.4,.148,2);rod(scenery,0x2e383c,v(x,6.21,z),v(x-s*2,6.56,z),.13)
mesh(scenery,'!beffff',x-2*s,6.46,z,.85,.11,.42);glow(world,x-2*s,6.29,z,0x9ddfff,3.5,.58)
lampSpots.push(v(x-2*s,5.8,z))
let cone=mesh(world,new T.MeshBasicMaterial({color:0xadd7f1,opacity:.039,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),x-2*s,3.26,z,1,1,1)
cone.geometry=new T.ConeGeometry(2.69,6.4,20,1,true);shaft(cone,0x8dd5ff,.29)
if(s>0)for(let j=0;j<3;j++){
let f=i=>v(-12+24*i,9+j*.46-3*sin(PI*i),z+i*j*2)
for(let i=0;i<12;i++)rod(scenery,0x090e15,f(i/12),f((i+1)/12),.038,0)}}
}
let cyan='#62ffe0'
label(scenery,'EVAC   ↑',.25,5.24,-55.71,5.5,1.31,0,cyan);for(let x of [-2.5,3])mesh(scenery,0x384348,x,2.6,-56,.1,5.3,.11)
for(let i=0;i<380;i++){let x=rand(-11,11),z=rand(-53,23)
mesh(scenery,pick([0x505253,0x788084,0x343e48]),x,.037,z,rand(.07,.35),rand(.03,.14),rand(.16,.5),5).rotation.y=rand(0,PI)}
for(let a of flames){
glow(world,a.x,1.67,a.z,0xff5114,5.8,.65)
fireball(a.x,2.21,a.z,1.64);fireball(a.x,1.91,a.z+.07,1.19)
for(let i=0;i<4;i++)glow(world,a.x,1.4+i*.34,a.z,0xff7d14,1.97,.45)}
for(let i=0;i<4;i++){let m=new T.PointLight(i===3?0x8adfff:0xff5c13,0,13);m.castShadow=i===0&&level===2;m.shadow.mapSize.set(256,256);m.shadow.bias=-.004;m.shadow.normalBias=.04;lights.push(m);world.add(m)}
let arr=[];for(let i=0;i<2600;i++){let x=rand(-15,15),y=rand(0,15),z=rand(-15,15);arr.push(x,y,z,0,x,y,z,1)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(arr,4))
rain=airRain(geo)
geo.setAttribute('drop',geo.attributes.position);rain.frustumCulled=false;world.add(rain)
helicopter();shaft(search,0xbee5ff,.52);marker=group(world);marker.visible=false;for(let i of [-1,1])mesh(marker,'!61ffe1',i*.18,0,0,.54,.09,.09).rotation.z=i*.68
}
skyTick=dt=>{
fires(dt);police.forEach(({m,bulb},i)=>{m.visible=(sin(time*11)>0?0:1)===i;bulb.intensity=m.visible?41:0});rain.material.uniforms.t.value=time;rain.position.copy(p);weather(dt)
wetClock.value=time;rotor.rotation.y+=dt*24
heli.position.set(sin(time*.147)*16,16+sin(time*.43)*3,-37+cos(time*.174)*22);heli.children[5].rotation.y+=dt*18
let end=v(sin(time*.76)*9,0,heli.position.z+8);search.position.copy(end).lerp(heli.position,.5);search.scale.y=end.distanceTo(heli.position);search.quaternion.setFromUnitVectors(v(0,1,0),heli.position.clone().sub(end).normalize())
marker.rotation.y=p.yaw
let near=flames.slice().sort((a,b)=>flat(a,p)-flat(b,p))
for(let i=0;i<4;i++){let lamp=i===3,m=lights[i],a=lamp?lampSpots.reduce((a,b)=>flat(p,a)<flat(p,b)?a:b):near[i]
m.position.copy(a);m.position.y+=lamp?0:.84;m.intensity=lamp?120:rand(44,62)
if(!lamp&&R()<dt*9)fx(a,'!ff9137',.036,v(rand(-.4,.4),rand(2,5),rand(-.4,.4)),1,1)}
for(let [i,m] of animated.entries()){m.scale.y=.86+.39*sin(time*9+i*8)+R()*.25;m.rotation.z=sin(i+time*4)*.26}
if((nextBeat-=dt)<=0){
let danger=enemies.length>0;nextBeat=danger?.35:.77;beat++
if(danger){
snd(96,31,.28,.22);snd(beat%8<4?55:49,38,.35,.093,'triangle')
if(beat%4===2)snd(830,65,.29,.17,'noise')
if(enemies.length>=4)snd(4900,480,.11,.084,'noise',.175)}
if(beat%29===1){snd(364,632,1.64,.032,'triangle');snd(632,355,2,.032,'triangle',1.56)}
if(stage===8&&mode==='story')snd(155,45,.33,.42,'noise')}}
clearCity=()=>{
if(!world)return;ward?.root.removeFromParent();spatter.forEach(o=>o.removeFromParent())
mirror?.dispose()
world.traverse(o=>{if(o.isInstancedMesh)o.dispose()
if(o.geometry&&!geos.includes(o.geometry)&&!o.isSprite)o.geometry.dispose()
if(o.isLight)o.shadow?.dispose()
if(o.material&&!Array.from(mats.values()).includes(o.material)&&!o.isSprite){if(o.material.map&&![...assets.values()].includes(o.material.map))o.material.map.dispose();o.material.dispose()}})
}
let police=[]
function cruiser(){
let g=car(5.3,3.5,0x232b33,false,-.16);police=[]
mesh(g,finish(0xb9bdbc,"paint"),0,.666,0,2.02,.459,2.04,3)
mesh(g,0x25272c,0,1.59,0,1.54,.106,.43)
for(let i of [-1,1]){
let c=i<0?0xff2111:0x157dff
mesh(g,i<0?'!ff1812':'!1588ff',i*.39,1.692,0,.73,.13,.37,3)
let bulb=new T.PointLight(c,20,9);bulb.position.set(5.3+i*.4,1.94,3.72);world.add(bulb)
police.push({bulb,m:glow(world,5.3+i*.4,1.71,3.7,c,4,.76)})}
}
function wreckage(){
for(let j=0;j<150;j++){
let x=pick([-1,1])*rand(8.2,11.7),z=rand(-26,17)
mesh(scenery,pick([0x353436,0x252b37,0x494440]),x,.129,z,rand(.3,1.46),rand(.2,.81),rand(.4,1.32),5).rotation.z=rand(-1,1)}
for(let i=0;i<20;i++){
let x=pick([-1,1])*rand(8,11),z=rand(-21,19)
mesh(scenery,0x1d2429,x,.32,z,.09,rand(.7,3),.084).rotation.z=rand(-.8,.8)}
}
let post,screen,buffer,quadCam,instancers=[]
function prepPost(){
buffer=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(4,4)})
screen=new T.Scene;quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
post=new T.ShaderMaterial({uniforms:{origin:{value:v()},rise:{value:v()},dark:{value:0},glare0:{value:null},glare1:{value:null},glare2:{value:null},img:{value:buffer.texture},dep:{value:buffer.depthTexture},res:{value:new T.Vector2()},time:{value:0},pain:{value:0},focus:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform vec3 origin,rise;uniform float dark;uniform sampler2D img,dep,glare0,glare1,glare2;uniform vec2 res;uniform float time,pain,focus;varying vec2 u;
float z(vec2 q){return .028/(1.000156-texture2D(dep,q).r);}
void main(){
vec2 pc=1./res; vec2 uv=u-.5;
float radius=length(uv);
vec3 base=texture2D(img,u).rgb;
vec3 blur=vec3(0.),bloom=vec3(0.);
float ao=0.,depth=z(u);
float reach=clamp(.15*res.y/max(depth,.1),2.,32.);
float planeBias=.027+min(.15,length(vec2(dFdx(depth),dFdy(depth)))*1.25);
for(int i=0;i<8;i++){
float a=float(i)*.785398;
vec2 offset=vec2(cos(a),sin(a))*pc;
blur+=texture2D(img,u+offset*(.73+focus*radius*6.)).rgb*.125;

vec2 delta=offset*reach*(.24+.73*fract(float(i)*.618));
float dif=depth-z(u+delta);
float opp=depth-z(u-delta);
float bend=clamp(.5*(dif+opp),0.,.55);
ao+=smoothstep(planeBias,planeBias+.18,bend)*(1.-smoothstep(.27,.95,abs(dif)))*.082;
}
base=mix(base,blur,clamp(.28+focus*radius*1.41,0.,1.));
if(pain>0.){base.r=mix(base.r,texture2D(img,u+uv*.018*pain).r,.65);base.b=texture2D(img,u-uv*.018*pain).b;}
bloom=texture2D(glare0,u).rgb*.055+texture2D(glare1,u).rgb*.084+texture2D(glare2,u).rgb*.135;
float altitude=origin.y+depth*dot(rise,vec3(uv*2.,1.));
float height=exp(-.46*max(0.,altitude));
float aerosol=(.035+.182*dark)*height*smoothstep(2.8,27.,depth);
vec3 fogTint=vec3(.054,.104,.144)+bloom*.12;
base=mix(base*(1.-ao),fogTint,aerosol)+bloom;

float lum=dot(base,vec3(.2126,.7152,.0722));
base=mix(vec3(lum),base,1.015);
base=base*mix(vec3(.916,1.014,1.106),vec3(1.094,1.011,.938),smoothstep(.07,.75,lum));
base*=1.-radius*radius*.54;
gl_FragColor=vec4(base,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=.022*(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5);
}`})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post))}
function crowd(){
 for(let e of [...enemies.filter(z=>z.hp>0),...deadBodies]){
  chooseLOD(e)
  if(e.worker)syncWorker(e)
  else syncBlight(e)
 }
}
paint=()=>{
cullWard()
cullStreet()
crowd()
for(let i=0;i<4;i++)lights[i].visible=level>0||i===0||i===3
for(let i=0;i<2;i++)police[i].bulb.visible=level>0
visibilityBudget()

let scope=w.id===5&&ads>.78
mirror.visible=level>0&&rainAmount>.025
wetLevel.value=rainAmount;lights[0].castShadow=level===2
if(level===0||!renderer.extensions.has('EXT_color_buffer_float')){draw();return}
if(!post)prepPost()
let W=renderer.domElement.width,H=renderer.domElement.height
buffer.setSize(W,H);post.uniforms.res.value.set(W,H);post.uniforms.time.value=time;post.uniforms.pain.value=Math.max(0,hurt);post.uniforms.focus.value=scope?0:ads
camera.layers.set(0);renderer.autoClear=true;renderer.setRenderTarget(buffer);renderer.render(scene,camera)
downsample(W,H);renderer.setRenderTarget(null);renderer.render(screen,quadCam)
renderer.autoClear=false;renderer.clearDepth();renderer.shadowMap.autoUpdate=false;let bg=scene.background;scene.background=null;camera.layers.set(1)
let a=camera.fov;camera.fov=70;camera.updateProjectionMatrix();renderer.render(scene,camera);camera.fov=a;camera.updateProjectionMatrix();camera.layers.set(0);scene.background=bg;renderer.shadowMap.autoUpdate=true}
