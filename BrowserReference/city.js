let decorate,alarm,gateBoss,barricade,scenery,flow,navTime,deck,flames=[],beacons=[],lampSpots=[],animated=[],contactTex
function car(x,z,color,bus=false,angle=0){
if(!bus)return sedan(x,z,color,angle)
let g=group(scenery,x,0,z);g.rotation.y=angle;let a=bus?2.87:2.05,d=bus?10.8:4.5,body=bus?1.42:.81
wall(x,z,a,d,bus?3.2:1.4,0,0,true,false)
coach(g)
return g}
function barrel(x,z,burning=false){
let g=group(burning?scenery:world,x,0,z),o=wall(x,z,.82,.82,1.14,0,0,false,false)
prop(g,burning?'stove':'drum',0,0,0,.817,1.14,.817).rotation.y=sin(x*z)*2
if(burning){flames.push(v(x,1.15,z));return}
mesh(g,'!ffa036',0,.61,0,.828,.091,.828,2)
o.drum={pos:v(x,.6,z),wall:o,g};drums.push(o.drum)}
function fence(z){
let g=group(world,0,0,z)
for(let a=-8;a<=8;a+=2){mesh(g,0x474949,a,.82,0,1.96,1.65,1);for(let j=-.8;j<1;j+=.6)mesh(g,0xd88e27,a+j,1.33,0,.28,.44,1.05).rotation.z=.44
mesh(g,0x293334,a,2.5,0,.11,2.44,.1)}
for(let j=2;j<4;j+=.4)mesh(g,0x171f22,0,j,0,18,.064,.06)
barricade=g;gateBoss=wall(0,z,18,1,4,0,0,false,false)}
floorAt=(x,z)=>x>=-20&&x<=-13&&z<=-29&&z>=-51?Math.min(3.6,(-29-z)*.36):0
inside=(x,z,r)=>x>-23+r&&x<27-r&&z<25-r&&z>-80+r
makeCity=()=>{
walkersSeen=0
scenery=group(world);flames=[];beacons=[];lampSpots=[];animated=[];navTime=-1
function building(x,z,a,d){wall(x,z,a,d,28,0,0,false,false);if(!decorate)mesh(scenery,0x1a2733,x,14,z,a,28,d)}
building(-18,12.5,12,25);building(-14.5,-16,5,22);building(20,18,14,14);building(16,-9,8,34)
building(-16,-68,16,24);building(17.5,-68,19,24)
for(let s of [-1,1])building(s===1?29:-25,-27,4,110)
building(0,-82,56,4);building(0,27,56,4)
gate(17,9.5,.55,3);gate(-20,-6,6,.6)
car(-4,8,0x962718,false,-.1);cruiser();car(-7,-10,0x516e74,true,.04);car(3,-19,0x455260);car(-6,-24,0x716359)
car(23,-9,0x774339);car(-7,-39,0x32505a);car(18,-46,0x627263);car(6,-49,0x894731);car(5,-65,0x887061)
for(let [x,z,a,d,h] of [[-9,15,3,1,1],[7,13,4,1,1],[0,-6,3,1,.84],[8,-14,2,2,1.9],[21,-19,2,3,1.6],[-21,-14,3,2,1],[-2,-32,5,1,1],[7,-36,2,4,1.7],[3,-43,5,1,.85],[14,-33,2,2,1.2],[-9,-50,4,2,1],[0,-60,4,1,1]]){
wall(x,z,a,d,h,0,0,h>1.3,false);if(d===1){let count=Math.round(a/2.3)
for(let j=0;j<count;j++)prop(scenery,'barrier',x-a/2+(j+.5)*a/count,0,z,a/count-.017,h,d)
continue}mesh(scenery,h>1.3?scanned('rust',2.2,0xb39472,.83,.96):scanned('concrete',2,0xc7c6b9,.85,.89),x,h/2,z,a,h,d,3);for(let s of [-1,1])mesh(scenery,0xd49d3e,x+s*a*.31,h*.68,z,.18,h*.39,d+.02)}
mesh(scenery,scanned("concrete",2,0x848f98,.89,.86),-16.5,1.68,-34,7,.24,10.63).rotation.x=.346
mesh(scenery,0x374449,-16.5,1.8,-45,7,3.6,12)
for(let x of [-19.7,-13.3])mesh(scenery,0xca8231,x,1.81,-34,.1,.07,10.6).rotation.x=.346
fence(-56)
for(let [x,z] of [[3,8],[-5,-4],[9,-21],[-19,-21],[25,-15],[-5,-34],[12,-40],[1,-51],[-5,-64]])barrel(x,z)
for(let [x,z] of [[-7,12],[8,-7],[-10,-20],[21,-3],[16,-30],[-11,-43],[7,-54],[-5,-71]])barrel(x,z,true)
crate(-4,14);crate(24,-22);crate(10,-32);crate(-16,-46,3.6)
for(let a of [[2,12,1],[5,-10,2],[22,-15,3],[-19,-10,4],[-16,-42,5,4.3],[11,-48,6],[8,10,'health'],[-3,-15,'ammo'],[24,2,'health'],[23,-25,'ammo'],[4,-31,'health'],[-10,-35,'ammo'],[-17,-49,'ammo',4.3],[14,-45,'health']])pickup(...a)
alarm=new T.PointLight(0xff2812,0,9);alarm.position.set(-3,1.68,8);world.add(alarm)
if(decorate)decorate()
else mesh(scenery,0x313a42,0,-.1,-27,70,.2,110)
batchFixedParts(barricade);for(let gate of gates)batchFixedParts(gate.g);batch(scenery);cityInstances=0;scenery.traverse(m=>{if(m.isInstancedMesh)cityInstances+=m.count});navigation()}
function navigation(){
navTime=time+.49;flow=new Int32Array(64*112);flow.fill(99999)
const queue=[],idx=(x,z)=>x+28+(z+83)*64
for(let z=-79;z<25;z++)for(let x=-22;x<27;x++)if(!occupied(x,z,.38,0,1.04))flow[idx(x,z)]=99998
let i=idx(Math.round(p.x),Math.round(p.z));queue.push(i);flow[i]=0
for(let j=0;j<queue.length;j++)for(let n of [queue[j]-1,queue[j]+1,queue[j]+64,queue[j]-64])if(flow[n]===99998){
let y=k=>floorAt(k%64-28,(k>>6)-83)
if(y(n)-y(queue[j])>-.5){flow[n]=flow[queue[j]]+1;queue.push(n)}}}
spawnAt=type=>{
let result,top=-1e5
for(let i=0;i<80;i++){
let angle=rand(-PI,PI),l=rand(11,25),x=Math.round(p.x+sin(angle)*l),z=Math.round(p.z+cos(angle)*l)
if(!inside(x,z,1)||occupied(x,z,.79)||flow[x+28+(z+83)*64]>70)continue
let a=v(x,floorAt(x,z),z),weight=sin(angle+p.yaw)*.2+cos(angle+p.yaw)*2+R()*4
if(enemies.some(e=>flat(e.pos,a)<2))weight-=6
if(weight>top){top=weight;result=a}}
return result||v(0,0,0)}
enemyKind=(n,i)=>n>=4&&i%7===0?'armor':n>=3&&i%5===0?'spitter':n>=2&&i%3===0?'runner':'walker'
function canvasTexture(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
function softMap(){return canvasTexture(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'white');f.addColorStop(.4,'#ffffff75');f.addColorStop(1,'#fff0');c.fillStyle=f;c.fillRect(0,0,128,128)})}
const soft=softMap(),shade=new T.MeshBasicMaterial({color:0x000000,map:soft,transparent:true,opacity:.94,depthWrite:false})
skin=e=>{
 const bossIndex=mode==='story'?0:(Math.max(1,Math.floor(wave/5))-1)%3
 // A visual variant only. The walker type still owns AI, damage and scoring.
 let harbor=e.type==='walker'&&walkersSeen++%3===1
 let ref=castAssets[e.boss?bossTypes[bossIndex]:harbor?'Harbor':e.type]
 e.appearance=ref?.label||(e.boss?'Blight':'Office')
 e.pair=ref?.pair
 if(e.boss)blightSkin(e,bossIndex,ref?.model)
 else workerSkin(e,ref?.model)
}
function visible(a,b){let d=b.clone().sub(a);let len=d.length();ray.set(a,d.normalize());return !blocks.some(o=>!o.open&&ray.intersectBox(o.box,tmp)&&tmp.distanceTo(a)<len-.2)}
ai=(e,l,d,dt)=>{
let {pos:a,boss,type,g,torso,head,arms,legs}=e,spit=type==='spitter',fast=type==='runner'
if(navTime<time)navigation()
e.step+=dt*(e.stun>0?1:e.speed*4.55)
let swing=sin(e.step),range=boss?2.86:1.34
if(fast&&!e.alert){e.alert=true;e.stun=.72;snd(970,143,.74,.17,'sawtooth',0,a)}
let from=a.clone().add(v(0,1.46*e.size,0)),line=l<19&&visible(from,camera.position),can=line&&Math.abs(a.y-p.y)<2
let velocity=e.speed,dir=d.clone(),attacking=false
if(e.charge>0){dir.copy(e.vec);velocity=10.5;e.charge-=dt;if(l<2&&can&&e.cd<2.8){hurtMe(25,a);e.charge=0}if(e.charge<=0)e.stun=1.22}
else if(e.wind>0){
velocity=0;e.wind-=dt;attacking=true
if(e.wind<=0){
if(e.act==='charge'){e.charge=1.08;e.vec=d.clone();e.cd=2.7}
else if(e.act==='spit'){let t=clamp(l/10,.58,1.8),vel=camera.position.clone().sub(from).multiplyScalar(1/t);vel.y+=5*t;lob(from,vel,'acid');e.cd=3.75;snd(1250,148,.48,.52,'noise',0,a)}
else{if(boss){shake=.096;snd(92,20,.9,.94);for(let i=0;i<18;i++)fx(a,0x675451,.22,v(rand(-5,5),rand(1,4),rand(-5,5)))}
if(l<(boss?4.54:1.85)&&can)hurtMe(boss?31:fast?8:12,a);e.cd=boss?2.25:1.25}}}
else if(e.stun<=0){
if(can&&l<range){velocity=0;if(e.cd<=0){e.act='hit';e.wind=boss?.91:.29}}
else if(spit&&line&&l<17){velocity=l<6?-1.12:l>13?1.3:0;if(e.cd<=0){e.act='spit';e.wind=.62}}
else if(boss&&can&&l<14&&e.cd<=0){e.act='charge';e.wind=1.12;say('BRUTE CHARGING  /  DODGE',1);snd(79,184,.84,.24,'sawtooth',0,a)}
else if(!can||occupied(a.x+d.x,a.z+d.z,.35,a.y,1.05)||floorAt(a.x+d.x,a.z+d.z)>a.y+.43){
let x=Math.round(a.x),z=Math.round(a.z),best=99998
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
let f=flow[x+i+28+(z+j+83)*64]+.21*(Math.abs(i)+Math.abs(j))
if(f<best&&floorAt(x+i,z+j)<a.y+.45){best=f;dir.set(x+i-a.x,0,z+j-a.z).normalize()}}}
else if(l>4){dir.x+=d.z*e.flank*.46;dir.z-=d.x*e.flank*.46;dir.normalize()}}
if(e.stun>0)velocity=0
let delta=dir.clone().multiplyScalar(velocity)
for(let b of enemies)if(b!==e&&flat(a,b.pos)<.8*e.size)delta.addScaledVector(a.clone().sub(b.pos).normalize(),1.37)
let old=a.clone();walk(a,delta.x*dt,delta.z*dt,.33,1.06)
if(l<.79)walk(a,-d.x*dt*3,-d.z*dt*3,.3,1)
let floor=floorAt(a.x,a.z),ob=occupied(a.x,a.z,.34,floor)
if(ob&&ob.h<1.11)floor=ob.h
a.y=smooth(a.y,floor,dt*13)
e.stuck=velocity>0&&flat(old,a)<.12*dt?(e.stuck||0)+dt:0
if(e.stuck>4.5&&l>6){a.copy(spawnAt(type));e.stuck=0}
g.rotation.y=Math.atan2(d.x,d.z)
workerStride(e,old,dt,l)
}
deathParts=(e,d)=>{
if(e.worker){collapse(e,d);return}
let {g,torso,arms,legs,head,pos}=e
let speed=rand(1.2,3),a=0,side=rand(-.35,.35)
deadBodies.push({...e,g,life:4,tick(dt){
a+=dt;speed+=dt*10;torso.rotation.x=Math.max(-1.51,torso.rotation.x-speed*dt);torso.rotation.z=side
torso.position.y=smooth(torso.position.y,.19,dt*7);head.rotation.z+=side*dt
for(let i=0;i<2;i++){legs[i].position.y=torso.position.y;legs[i].rotation.x=-1.42*clamp(a*3);legs[i].rotation.z=(i?1:-1)*.32;arms[i].rotation.z=(i?1:-1)*1.2;arms[i].rotation.x*=.86}
if(a<.33)g.position.addScaledVector(d,dt*1.7);if(a>3)g.position.y-=dt*.8}})}
