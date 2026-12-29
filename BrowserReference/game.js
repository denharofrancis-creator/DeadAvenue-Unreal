import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.getElementById(s),v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random,rand=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),smooth=(a,b,k)=>a+(b-a)*clamp(k),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let state='home',mode='survival',level=matchMedia('(pointer:coarse)').matches?0:1,touch=matchMedia('(pointer:coarse)').matches,muted=false,sens=1,best=0
try{best=+localStorage.daBest||0;level=+(localStorage.daLevel??level)}catch{}
let advanceStory,makeCity,drawHome,preBoss,lootTick,buy,power,resetLoot,ai,skin,skyTick,paint,clearCity,initStory,deathParts,saveRestore
const specs=[
['M9 PISTOL',12,48,.19,1.28, .011, .038,33,0,0],
['PUMP 12',6,21,.79,.54,.104,.107,17,0,0],
['AR CARBINE',30,34,.091,1.65,.023,.026,46,1,1],
['AK-47',30,46,.12,1.98,.028,.049,40,1,1],
['BULLPUP',36,28,.069,1.86,.031,.022,33,1,0],
['SNIPER',5,175,.88,2.12,.006,.13,95,0,3],
['GL-1 LAUNCHER',1,265,.9,1.66,.018,.11,30,0,0]]
const gun=(id,tier=0,perks=[],ability='')=>{
let [name,cap,dmg,interval,load,spread,kick,range,auto,pen]=specs[id]
if(perks.includes('EXTENDED'))cap=Math.ceil(cap*1.5)
return {id,tier,perks,ability,charge:0,name,cap,ammo:cap,reserve:id?cap*(id===6?6:4):Infinity,dmg:Math.round(dmg*(1+tier*.16)),interval,load:load*(perks.includes('QUICKLOAD')?.62:1),spread,kick,range,auto,pen:pen+Number(perks.includes('PIERCING'))*2}}
let renderer,scene,camera,rig,vm,moon,light,flash,burst,hands,slide,mag,world,road,p,slot,inventory,w,timer,wave,remain,rest,spawnDelay,score,cash,kills,heads,shots,hits,enemies=[],blocks=[],drops=[],effects=[],props=[],shotsAir=[],drums=[],keys={},held=false,trigger=false,aim=false,ads,bob,kick,kx,ky,vy,shake,reload,cool,swap,shove,hurt,healTime,hit,dirHit,notice,nTime,objective='',caption='',slow,burn,run,move,mouseX=0,mouseY=0,joyX=0,joyY=0,prev,deadBodies=[],time=0
const mats=new Map,geos=[new T.BoxGeometry(),new T.SphereGeometry(.5,10,8),new T.CylinderGeometry(.5,.5,1,12),new RoundedBoxGeometry(1,1,1,1,.12),new T.PlaneGeometry(),new T.IcosahedronGeometry(.5,0)]
function mat(c){if(c.isMaterial)return c
if(!mats.has(c))mats.set(c,typeof c==='string'&&c.startsWith('!')?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.68}))
return mats.get(c)}
function group(parent,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
function mesh(parent,c,x,y,z,a,b,d,type=0){let m=new T.Mesh(geos[type],mat(c));parent.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=type!==4&&!m.material.isMeshBasicMaterial;return m}
function rod(g,c,a,b,r,t=2){let l=b.clone().sub(a),m=mesh(g,c,...a.clone().lerp(b,.5).toArray(),r,l.length(),r,t);m.quaternion.setFromUnitVectors(v(0,1,0),l.normalize());return m}
function wall(x,z,a,d,h,c=0x32414a,y=0,thin=false,draw=true){let o={x,z,a:a/2,d:d/2,h:h+y,y,thin,box:new T.Box3(v(x-a/2,y,z-d/2),v(x+a/2,y+h,z+d/2))};blocks.push(o);if(draw)o.m=mesh(world,c,x,y+h/2,z,a,h,d);return o}
function pickup(x,z,id,y=.62){let g=group(scene,x,y,z),c=id==='health'?'!6bffb9':id==='ammo'?'!ffad48':'!88efff'
if(typeof id==="number"){showcase(g,id);y+=.18}else{mesh(g,0x273a3b,0,0,0,.65,.36,.34,3);mesh(g,c,0,0,0,.66,.05,.35);if(id==='health')mesh(g,c,0,0,0,.07,.26,.36)
}g.traverse(o=>{o.castShadow=false});drops.push({g,id,y})}
let ac,master,noise,rainSound
function audio(){
if(!ac){ac=new AudioContext;master=ac.createGain();master.connect(ac.destination)
noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1
rainSound=ac.createBufferSource();rainSound.buffer=noise;rainSound.loop=true;let filter=ac.createBiquadFilter();filter.frequency.value=1700;let gain=ac.createGain();gain.gain.value=.085;rainSound.rainGain=gain;rainSound.connect(filter).connect(gain).connect(master);rainSound.start()}
ac.resume();master.gain.value=muted?0:.56}
function snd(freq,end,duration,vol=.2,type='sine',delay=0,pos=null){
if(!ac||muted)return;let t=ac.currentTime+delay,n=type==='noise',s=n?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),f=s
if(n){s.buffer=noise;f=ac.createBiquadFilter();s.connect(f)}else s.type=type
f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+duration)
f.connect(g);let out=g
if(pos){let pan=ac.createStereoPanner(),d=pos.clone().sub(p);pan.pan.value=clamp((d.x*cos(p.yaw)-d.z*sin(p.yaw))/8,-1,1);vol/=1+d.length()*.13;g.connect(pan);out=pan}
out.connect(master);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.start(t);s.stop(t+duration)}
function gunSound(id){let f=[168,98,142,117,190,79,60][id],d=[.29,.62,.23,.33,.18,.79,.46][id]
snd(8500,160,d,1.3,'noise');snd(f,30,d,.84,'triangle');snd(3200,75,d*1.4,.51,'noise',.032);snd(1200,170,.081,.19,'square');snd(3150,1400,.07,.09,'noise',id===1?.38:.096)}
function init(){
renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMappingExposure=1.04;renderer.shadowMap.type=T.PCFSoftShadowMap
scene=new T.Scene;camera=new T.PerspectiveCamera(74,1,.028,180);camera.rotation.order='YXZ';scene.add(camera)
rig=group(camera);
let glint=new T.DirectionalLight(0xffdfa9,2.65);glint.position.set(-4,2.1,-.95);glint.layers.set(1);camera.add(glint,glint.target)
let edge=new T.DirectionalLight(0xb2e2ff,1.93);edge.position.set(1,2,-2);edge.layers.set(1);camera.add(edge,edge.target)
scene.fog=new T.FogExp2(0x24445a,.026);scene.background=new T.Color(0x24445a)
let fill=new T.HemisphereLight(0xbadcff,0x584750,1.45);scene.add(fill);fill.layers.enable(1)
moon=new T.DirectionalLight(0xa3ceff,2.2);moon.castShadow=true;moon.shadow.mapSize.set(1536,1536);Object.assign(moon.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:92});moon.shadow.normalBias=.018;moon.shadow.bias=-.0003;scene.add(moon,moon.target);moon.layers.enable(1);moon.shadow.camera.updateProjectionMatrix()
light=new T.SpotLight(0xfff4d9,85,42,.44,.64,1.65);light.position.set(.16,-.12,0);light.target.position.z=-10;light.shadow.bias=-.00035;light.shadow.normalBias=.024;camera.add(light,light.target)
flash=new T.PointLight(0xff9736,0,6);flash.layers.enable(1);flash.position.set(.2,-.11,-.84);camera.add(flash)
resize()}
let scale=1
function resize(){if(!renderer)return;renderer.shadowMap.enabled=level>0;light.castShadow=level===2
camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,[.83,1,1.5][level], [850,1450,2000][level]/innerWidth)*scale);renderer.setSize(innerWidth,innerHeight,false)}
window.onresize=()=>{resize();if(state==='home'&&logo)drawHome?.()}
function equip(i){
pending=-1;drawTime=.35;slot=i;w=inventory[i];reload=0;swap=.35;ads=0;trigger=false;held=false
rig.traverse(o=>{if(o.userData.arm||o.userData.milled)o.geometry.dispose();if(o.material?.transparent||o.userData.label)o.material.dispose()})
rig.clear();vm=group(rig)
resetModel();weaponModel();combineWeapon();handRest=hands[0].position.clone();reloadPlan=null
vm.traverse(o=>{o.castShadow=false;o.receiveShadow=false;if(o.isMesh){o.layers.set(1);o.frustumCulled=false}})
}
function newGame(m,retry=false){
if(!renderer)init();mode=m;
for(let d of looseParts)d.g.visible=d.active=false
looseParts.length=0;clearCity?.()
for(let e of [...enemies,...deadBodies])releaseRig(e)
for(let o of [world,...enemies.map(e=>e.shadow),...deadBodies.map(e=>e.shadow),...enemies.map(e=>e.g),...effects.map(e=>e.m),...drops.map(e=>e.g),...shotsAir.map(e=>e.g),...deadBodies.map(e=>e.g)])o?.removeFromParent()
world=group(scene);enemies=[];blocks=[];drops=[];effects=[];shotsAir=[];drums=[];deadBodies=[];props=[]
kickVel=clearance=lagX=lagY=squeeze=gait=sprintWeight=0;timer=wave=rest=remain=spawnDelay=score=cash=kills=heads=shots=hits=ads=bob=kick=kx=ky=vy=shake=cool=shove=hurt=hit=nTime=slow=burn=move=healTime=0
p=Object.assign(v(0,0,18),{hp:100,st:100,yaw:0,pitch:0,eye:1.64,gren:3,jump:0})
inventory=[gun(0)];equip(0);light.visible=true;resetLoot?.()
if(makeCity)makeCity();else{mesh(world,0x263544,0,-.05,0,60,.1,60);for(let s of [-1,1]){wall(0,25*s,50,1,5);wall(25*s,0,1,50,5);wall(5*s,0,3,6,2)}for(let j=1;j<=6;j++)pickup(j*2-7,14,j)}
if(mode==='story')initStory(retry);else nextWave();play()}
function say(t,d=2){notice=t;nTime=d}
function nextWave(){wave++;remain=3+wave*3;rest=0;spawnDelay=.8;say('WAVE '+String(wave).padStart(2,'0')+(wave%5===0?'  /  BRUTE':''))
snd(90,38,1,.5,'triangle')}
let spawnAt,enemyKind,choosePath,floorAt=()=>0,inside=()=>true
function occupied(x,z,r,y=0,climb=0){return blocks.find(o=>!o.open&&o.h>y+climb+.02&&o.y<y+1.6&&Math.abs(o.x-x)<o.a+r&&Math.abs(o.z-z)<o.d+r)}
function walk(o,x,z,r,climb=0){for(let [i,dx,dz] of [['x',x,0],['z',0,z]]){
let a=o.x+dx,b=o.z+dz,h=floorAt(a,b)
if(h>o.y+.42||!inside(a,b,r)||occupied(a,b,r,o.y,climb))continue
o[i]+=dx+dz}}
function spawn(type='walker',pos){
if(!pos){pos=spawnAt?.(type);if(!pos){let a=rand(-PI,PI);pos=v(clamp(p.x+sin(a)*15,-22,22),0,clamp(p.z+cos(a)*15,-22,22))}}
let g=group(scene,...pos.toArray()),boss=type==='brute',size=boss?1.72:rand(.91,1.09),hp=({walker:96,runner:59,spitter:100,armor:175,brute:1450}[type])*(1+.085*Math.max(0,wave-1))
let e={g,pos:g.position,type,boss,size,hp,max:hp,step:rand(0,6),speed:({walker:1.24,runner:4.6,spitter:1.49,armor:1.6,brute:1.9}[type])*rand(.86,1.12),cd:.6,stun:0,push:v(),flank:rand(-1,1),wind:0,charge:0}
g.scale.setScalar(size)
if(skin)skin(e);else{mesh(g,0x5b4841,0,1,0,.63,.8,.45);mesh(g,0xab9085,0,1.69,0,.41,.47,.4,1);for(let s of [-1,1]){mesh(g,0x293342,s*.17,.38,0,.23,.74,.3);mesh(g,0x635549,s*.32,1.28,.32,.16,.17,.85)}}
enemies.push(e);return e}
function waves(dt){
if(rest>0){rest-=dt;if(rest<=0)nextWave()}
else if(remain&& (spawnDelay-=dt)<=0&&enemies.length<Math.min(24,7+wave)){
let type=wave%5===0&&remain===3+wave*3?'brute':enemyKind?.(wave,remain)||'walker'
spawn(type);remain--;spawnDelay=Math.max(.47,1.7-wave*.095)}
else if(!remain&&!enemies.length){rest=20;p.hp=Math.min(100,p.hp+25);say('SECTOR CLEAR   +25 HP')}
caption='SURVIVAL   /   WAVE '+wave;objective=rest>0?'Resupply  ·  '+Math.ceil(rest)+'s':'Eliminate infected  ·  '+(remain+enemies.length)}
function hurtMe(n,o){
if(hurt>.32||p.hp<=0)return;p.hp-=n;hurt=.54;shake=.065;dirHit=Math.atan2(o.x-p.x,p.z-o.z)+p.yaw;snd(110,28,.36,.6,'triangle');if(p.hp<=0){p.hp=0;show('dead')}}
let pool=[]
function fx(pos,c,s,vel=v(),t=.35,grav=8,type=5,scaleV=null){
if(effects.length>145)return
let m=pool.pop()||new T.Mesh(geos[type],mat(c));m.geometry=geos[type];m.material=mat(c);m.rotation.set(0,0,0);m.scale.copy(scaleV||v(s,s,s));m.position.copy(pos);scene.add(m);effects.push({m,vel,t,grav,type})}
function trace(a,b,c='!ffc97d',r=.008,t=.052){if(effects.length>180)return;let m=rod(scene,c,a,b,r,0);effects.push({m,t})}
function damage(e,n,d,head=false,at=null,from=w){
if(e.hp<=0)return
e.hp-=n;e.stun=Math.max(e.stun,e.boss?.047:.19);e.push.addScaledVector(d,e.boss?.28:1.6)
hit=.135
if(head&&from?.perks.includes('SIPHON'))p.hp=Math.min(100,p.hp+3)
for(let i=0;i<5;i++)fx(at||e.pos.clone().add(v(0,1,0)),0x940d0c,rand(.04,.113),v(rand(-2,2),rand(1,3),rand(-2,2)),.49)
if(e.hp<=0){
kills++;if(head)heads++;let amount=(e.boss?600:e.type==='walker'?90:120)+(head?40:0)
cash+=amount;score+=amount;if(mode==='survival'&&score>best){best=score;try{localStorage.daBest=score}catch{}}
if(from?.ability)from.charge=Math.min(10,from.charge+1)
if(R()<.18)pickup(e.pos.x,e.pos.z,R()<.38?'health':'ammo',e.pos.y+.5)
bloodPool(e.pos);if(deathParts)deathParts(e,d);else deadBodies.push({...e,life:3})
snd(129,31,.25,.34,'sawtooth',0,e.pos)
}}
function explode(pos,r,n,from=null,safe=false){
detonate(pos,r);blastBuildings(pos,r)
snd(130,18,.68,.94);snd(2300,60,.8,1.5,'noise');shake=Math.max(shake,.075*(1-clamp(flat(p,pos)/24)))
for(let i=0;i<30;i++)fx(pos,i%2?'!ff6b0a':'!ffcc64',rand(.022,.084),v(rand(-10,10),rand(-1,12),rand(-10,10)),rand(.24,.84))
for(let e of enemies){let d=e.pos.clone().add(v(0,1,0)).sub(pos),f=1-d.length()/r;if(f>0){damage(e,n*(.25+.75*f),d.normalize(),false,null,from);e.push.addScaledVector(d,f*13)}}
if(!safe&&p.distanceTo(pos)<r*.7)hurtMe(26,pos)
for(let b of drums)if(!b.dead&&b.pos.distanceTo(pos)<r)blow(b)}
function blow(b){b.dead=true;b.g.visible=false;b.wall.open=true;explode(b.pos,6,365)}
function lob(pos,vel,type,from){let g=mesh(scene,type==='acid'?'!98ff00':type==='shell'?'!ffaa00':0x475835,...pos.toArray(),.19,.19,.19,1);shotsAir.push({g,vel,type,from,t:type==='gren'?1.85:4})}
const ray=new T.Ray,tmp=v(),sphere=new T.Sphere()
function shootRay(origin,d){
ray.set(origin,d);let list=[],dist=98,contact
for(let o of blocks)if(!o.open&&ray.intersectBox(o.box,tmp)){let a=tmp.distanceTo(origin);if(a<dist){if(o.thin)list.push({a,o});else{dist=a;contact=o}}}
for(let e of enemies)if(e.hp>0){
let s=e.size
for(let [y,r,part] of [[1.66,.236,'head'],[1.21,.39,'chest'],[.76,.34,'waist'],[.32,.31,'legs']]){
sphere.center.copy(e.pos).y+=y*s;if(part==='head'){sphere.center.x+=.17*s*sin(e.g.rotation.y);sphere.center.z+=.17*s*cos(e.g.rotation.y)}sphere.radius=r*s;if(ray.intersectSphere(sphere,tmp)){list.push({a:tmp.distanceTo(origin),e,part});break}}}
if(d.y<0)dist=Math.min(dist,-origin.y/d.y)
list.sort((a,b)=>a.a-b.a);let energy=1,pen=w.pen,ok=false
for(let {a,o,e,part} of list){
if(a>dist)break
let at=ray.at(a,v())
if(o){scratch(at,o,d);if(o.drum){blow(o.drum);dist=a;ok=true;break}}
else{
ok=true;let head=part==='head',mult=head?2.55:part==='legs'?.72:1
if(e.boss&&part==='chest')mult=3
if(e.type==='armor'&&!head&&part!=='legs')mult*=.41
damage(e,w.dmg*mult*energy*clamp(1-(a-w.range)*.018,.4,1),d,head,at)
if(w.perks.includes('BLAST'))explode(at,2.4,w.dmg*.48,w,true)
if(burn>0)e.fire=3}
if(pen--<=0){dist=a;break}energy*=.61}
let end=ray.at(dist,v())
if(w.id!==1||R()<.24)trace(camera.localToWorld(v(.17*(1-ads),-.14,-.57)),end)
if(!ok&&dist<85&&!wardHit(end,contact,d)){scratch(end,contact,d);for(let j=0;j<4;j++)fx(end,j?'!ffbf6a':0xccccbb,.035,v(rand(-2,2),rand(.3,3),rand(-2,2)));fx(end,0x141119,.085,v(),5,0,1)}
return ok}
function fire(){
if(pending!==-1)return
if(reload>0&&w.id===1&&w.ammo){reload=0;reloadPlan=null}
if(reload>0||swap>0||cool>0||shove>.32)return
trigger=false
if(!w.ammo){startReload();cool=.25;return}
w.ammo--;shots++;squeeze=1;dischargeModel();cool=w.interval;gunSound(w.id)
let s=w.spread*(1+move*.87+kick*4)*(1-ads*(w.id===1?.26:.83))*(keys.KeyC?.7:1)
let d=camera.getWorldDirection(v()),origin=camera.position.clone()
if(touch){let near=.989,target;for(let e of enemies){let a=e.pos.clone().add(v(0,1.38*e.size,0)).sub(origin).normalize(),t=d.dot(a);if(t>near){near=t;target=a}}if(target)d.lerp(target,.66).normalize()}
let ok=false
if(w.id===6)lob(origin,d.multiplyScalar(33).add(v(0,2,0)),'shell',w)
else for(let j=0;j<(w.id===1?10:1);j++){
let a=rand(0,PI*2),r=Math.sqrt(R())*s
ok=shootRay(origin,d.clone().add(v(cos(a)*r,sin(a)*r,0)).normalize())||ok}
if(ok)hits++
let q=w.kick*(1-ads*.32);kick+=q*.54;kickVel+=q*18;ky+=q*.67;kx+=q*(rand(-.38,.38)+sin(shots*1.3)*.21)
flash.position.set(.15*(1-ads),-.032,w.id?-.94:-.72);flash.intensity=w.id===1||w.id===5?28:15;shake=.012
let muzzle=burst.getWorldPosition(v())
puff(muzzle,v(.01,.14,-.2),.27,.56,2)}
function startReload(){beginLoad()}
function interact(){
if(pending!==-1)return
if(buy?.())return
let a=drops.find(o=>o.g.position.distanceTo(p)<2.3&&typeof o.id==='number')
if(a){let i=inventory.length<2?1:slot;changeWeapon(i,gun(a.id));a.g.removeFromParent();drops.splice(drops.indexOf(a),1)}}
function action(k){if(state!=='play')return
if(k==='KeyR')startReload()
if(k==='KeyF')light.visible=!light.visible
if(k==='KeyE')interact()
if(k==='KeyQ')power?.()
if(k==='KeyG'&&p.gren){p.gren--;lob(camera.position.clone(),camera.getWorldDirection(v()).multiplyScalar(16).add(v(0,3,0)),'gren',w)}
if(k==='KeyV'&&shove<=0){shove=.78;snd(650,60,.24,.48,'noise');for(let e of enemies)if(flat(e.pos,p)<2.66){let d=e.pos.clone().sub(p).normalize();if(camera.getWorldDirection(v()).dot(d)>.05){damage(e,28,d,false,null,null);e.push.addScaledVector(d,e.boss?1:12);e.stun=.6}}}
if(k==='Space'&&p.jump===0)p.jump=5.15
if(/^Digit[123]$/.test(k)){let i=k==='Digit3'?1-slot:+k[5]-1;if(inventory[i]&&i!==slot)changeWeapon(i)}}
function update(dt){
timer+=dt;time+=dt;let et=dt*(slow>0?.3:1)
slow-=dt;burn-=dt;hit-=dt;hurt-=dt;shove-=dt;cool-=dt;swap-=dt;nTime-=dt
holster(dt);if(reload>0)reload=Math.max(0,reload-dt)
let x=(+!!keys.KeyD)-!!keys.KeyA+joyX,z=(+!!keys.KeyS)-!!keys.KeyW+joyY
move=clamp(Math.hypot(x,z));run=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(joyX,joyY)>.9)&&!keys.KeyC&&move&&!aim&&p.st>(run?0:14)
p.st=clamp(p.st+dt*(run?-17:12),0,100)
let step=v(x,0,z).normalize().applyAxisAngle(v(0,1,0),p.yaw).multiplyScalar(move*dt*(run?7:keys.KeyC?2.1:aim?2.65:4.3))
walk(p,step.x,step.z,.34);p.jump-=dt*13;p.y+=p.jump*dt;let ground=floorAt(p.x,p.z)
for(let o of blocks)if(!o.open&&Math.abs(o.x-p.x)<o.a+.34&&Math.abs(o.z-p.z)<o.d+.34&&o.h<=p.y+.28)ground=Math.max(ground,o.h)
if(p.y<=ground){p.y=ground;p.jump=0}
bob+=dt*move*(run?14:9);ads=smooth(ads,aim&&!reload&&pending===-1&&swap<=0&&clearance<.18?1:0,dt*15)
p.eye=smooth(p.eye,keys.KeyC?1.03:1.64,dt*12);camera.position.copy(p);camera.position.y+=p.eye+sin(bob*2)*move*.022*(1-ads)
shake*=Math.exp(-13*dt);kickVel+=(-340*kick-32*kickVel)*dt;kick+=kickVel*dt;ky*=Math.exp(-6*dt);kx*=Math.exp(-6*dt)
camera.rotation.set(p.pitch+ky+rand(-shake,shake),p.yaw+kx+rand(-shake,shake),sin(bob)*move*.006+hurtRoll(),'YXZ')
camera.fov=smooth(74+(run?4:0),w.id===5?22:54,ads);camera.updateProjectionMatrix();camera.updateMatrixWorld()
vm.visible=w.id!==5||ads<.78;$('scope').hidden=vm.visible
flash.intensity*=Math.exp(-41*dt);if(trigger||held&&(w.auto||touch))fire()
let t=reload?sin(PI*reload/w.load):0,u=(pending!==-1?1-holsterTime/lowerTime:clamp(swap/drawTime))**1.45,thrust=clamp((shove-.44)*3.4)
let optic=w.id===2||w.id===4;vm.position.set(((optic?.18:.195)+sin(bob)*.014*move)*(1-ads)-mouseX*.00019,(optic?-.263+ads*.083:-.196+ads*(w.id===5?.026:.059))-t*.12-u*.32+kick*.31+cos(bob*2)*.009*move-mouseY*.00017,-.51+kick*.86-thrust*.29)
vm.rotation.set(.066*(1-ads)+kick*1.8+t*.48-u*.95,.18*(1-ads)+t*.56, -t*.69+mouseX*.00054+thrust*.6)
motion(dt,move,run);mouseX*=Math.exp(-18*dt);mouseY*=Math.exp(-18*dt)
poseLoad(dt);stepParts(dt)
burst.visible=flash.intensity>1;burst.rotation.z=R()*6
if(burst.visible){
 flash.position.copy(camera.worldToLocal(burst.getWorldPosition(v())))
 flash.position.z+=.095
}
moon.target.position.copy(p);moon.position.copy(p).add(v(-9.5,40,-19))
if(mode==='survival')waves(et);else advanceStory(et)
for(let e of enemies){
if(e.hp<=0)continue
let d=p.clone().sub(e.pos);d.y=0;let l=d.length();d.normalize()
e.stun-=et;e.cd-=et
if(e.fire>0){e.fire-=et;damage(e,et*29,v(),false,null,null);if(R()<.45)fx(e.pos.clone().add(v(0,1,0)),'!ff5925',.17,v(0,2,0),.34,0)}
if(R()<et*.12)snd(rand(65,98),39,.84,.16,'sawtooth',0,e.pos)
if(ai)ai(e,l,d,et);else{
e.g.rotation.y=Math.atan2(d.x,d.z);if(l<1.4){if(e.cd<=0){hurtMe(11,e.pos);e.cd=1.2}}else if(e.stun<0)walk(e.pos,d.x*et*e.speed,d.z*et*e.speed,.36)}
walk(e.pos,e.push.x*et,e.push.z*et,.31);e.push.multiplyScalar(Math.exp(-6*et))
}
enemies=enemies.filter(e=>e.hp>0)
deadBodies=deadBodies.filter(e=>{e.life-=dt;if(e.tick)e.tick(dt);else e.g.rotation.x=smooth(e.g.rotation.x,-1.55,dt*6);if(e.life<0){releaseRig(e);e.g.removeFromParent();e.shadow?.removeFromParent()};return e.life>=0})
shotsAir=shotsAir.filter(a=>{let {g,vel,type,from}=a,pt=g.position,acid=type==='acid',q=acid?et:dt
vel.y-=q*10;let steps=Math.ceil(q*vel.length()/.23)||1,stepTime=q/steps
while(steps--){
let save=pt.clone();pt.addScaledVector(vel,stepTime);
let crash=pt.y<floorAt(pt.x,pt.z)||occupied(pt.x,pt.z,.05,pt.y)
if(type==='gren'){if(crash){pt.copy(save);vel.multiplyScalar(.54);if(pt.y<floorAt(pt.x,pt.z)+.18)vel.y=Math.abs(vel.y);else{vel.x*=-1;vel.z*=-1}break}}
else if(crash||(acid?pt.distanceTo(camera.position)<.85:enemies.some(e=>e.pos.clone().add(v(0,e.size,0)).distanceTo(pt)<.88*e.size))){a.t=0;break}}
if((a.t-=q)<=0){g.removeFromParent();if(acid){if(flat(pt,p)<2.4)hurtMe(13,pt);for(let i=0;i<12;i++)fx(pt,'!83e513',.09,v(rand(-2,2),2,rand(-2,2)))}else{if(type==='shell'&&enemies.some(e=>flat(pt,e.pos)<5))hits++;explode(pt,5.9,type==='shell'?from.dmg:375,from)}return false}return true})
effects=effects.filter(a=>{if((a.t-=dt)<0){a.m.removeFromParent();pool.push(a.m);return false}if(a.vel){a.vel.y-=a.grav*dt;a.m.position.addScaledVector(a.vel,dt);a.m.rotation.x+=dt*8;if(a.m.position.y<.025){a.m.position.y=.025;a.vel.multiplyScalar(.22);a.vel.y*=-1}}return true})
let prompt=''
drops=drops.filter(a=>{let o=a.g.position;o.y=a.y+.07*sin(time*3);a.g.rotation.y+=dt*.68
if(o.distanceTo(p)<2.3){if(typeof a.id==='number')prompt='[E]  '+(inventory.length<2?'Take ':'Replace '+w.name+' with ')+specs[a.id][0]
else if(a.id==='health'?p.hp<100:true){if(a.id==='health')p.hp=Math.min(100,p.hp+38);else{inventory.forEach(g=>g.reserve+=2*g.cap);p.gren=Math.min(3,p.gren+1)}
say(a.id==='health'?'+38 HEALTH':'AMMO + GRENADE');a.g.removeFromParent();snd(398,910,.23);return false}}
return true})
prompt=lootTick?.(dt)||prompt;skyTick?.(dt);ui(prompt)
}
function hurtRoll(){return Math.max(0,hurt)*.063}
function put(id,str){let el=$(id);if(el._v!==str){el.innerHTML=str;el._v=str}}
const bar=(n,c='#ef5029')=>'<meter style="--c:'+c+'" value="'+Math.round(n)+'" max="100"></meter>'
function ui(prompt){
put('interact',prompt);put('note',nTime>0?notice:'');put('goal','<b>'+caption+'</b><strong>'+objective+'</strong>');put('bank',cash+' PTS<br>'+fmt(timer))
put('vitals','<i>+ '+p.hp+'</i>　 G × '+p.gren+bar(p.hp)+bar(p.st,'#9de1da'))
put('gun',(w.ability?'<b>'+w.ability+' '+(w.charge>=10?'[Q] READY':w.charge+'/10')+'</b><br>':'')+(reload?'RELOADING':!w.ammo?'[R] RELOAD':w.perks.join(' · '))+'<br>'+w.name+'　<i>'+w.ammo+'</i> / '+(w.id?w.reserve:'∞')+'<br>'+inventory.map((g,i)=>(i===slot?'<b>':'')+(i+1)+' '+g.name+(i===slot?'</b>':'')).join('　'))
let e=enemies.find(e=>e.boss);put('boss',e?(e.name||'BRUTE')+bar(e.hp/e.max*100):'')
$('ret').style.setProperty('--s',(21+w.spread*230+move*9+kick*280)+'px');$('ret').style.opacity=1-ads
$('hit').hidden=hit<=0;$('wound').hidden=hurt<=0;$('wound').style.transform='translate(-50%,-50%) rotate('+(dirHit+.42)+'rad)'
$('fx').style.boxShadow='inset 0 0 14vmin rgba(220,28,6,'+clamp(hurt*1.8+(p.hp<30?.28:0))+')'
}
function play(){state='play';$('menu').hidden=$('art').hidden=true;$('hud').hidden=false;$('touch').hidden=!touch
audio();if(!touch)try{$('view').requestPointerLock()?.catch(()=>say('Drag to look  ·  Esc to pause'))}catch{}prev=performance.now()}
function button(label,cmd,cls=''){return '<button class="'+cls+'" data-c="'+cmd+'">'+label+'</button>'}
let back='home'
function stats(){return '<div class="row">'+[kills+' KILLS',heads+' HEADSHOTS',(shots?Math.round(hits*100/shots):0)+'% ACC.',fmt(timer)].map(x=>'<b>'+x+'</b>').join('')+'</div>'}
function show(s){
if(s==='settings'||s==='controls')back=state
state=s;held=trigger=aim=false;joyX=joyY=0;keys={};ac?.suspend();document.exitPointerLock?.();$('menu').hidden=false;$('hud').hidden=$('touch').hidden=true
let html=''
if(s==='home')html='<h1>DEAD AVENUE</h1>'+button('Story','story','primary')+button('Survival','survival','primary')+'<small>BEST '+best+'</small>'
else if(s==='settings')html='<h2>Settings</h2>Quality<div class="row">'+['Low','Medium','High'].map((n,i)=>button(n,'q'+i,level===i?'primary':'')).join('')+'</div>Look sensitivity<input aria-label="Sensitivity" type="range" min=".35" max="2.5" step=".05" value="'+sens+'">'+button('Sound '+(muted?'off':'on'),'sound')+button('Back','back')
else if(s==='controls')html='<h2>Controls</h2><p style="line-height:1.8">WASD　 Move　 Shift　 Sprint<br>Space　 Jump　 C　 Crouch<br>Mouse　 Look　 LMB　 Fire　 RMB　 Aim<br>1 / 2　 Slots　 3　 Cycle　 R　 Reload<br>E　 Interact　 F　 Flashlight<br>V　 Shove　 G　 Grenade　 Q　 Power<br>Esc　 Pause</p><small>Touch · Hold FIRE, drag to look. Push the stick to its edge to sprint.</small>'+button('Back','back')
else html='<h2>'+({pause:'Paused',dead:'Overrun',won:'Extracted'})[s]+'</h2><h3>'+mode+'　'+score+' PTS</h3>'+stats()+(s==='pause'?button('Resume','resume','primary'):s==='dead'&&mode==='story'&&preBoss?button('Retry checkpoint','retry','primary'):'')+button('Restart','restart')+button('Main Menu','home')
if(['home','pause'].includes(s))html+='<div class="row">'+button('Controls','controls')+button('Settings','settings')+'</div>'
$('panel').innerHTML=html;$('menu').className=s;if(s==='home')drawHome?.()}
$('menu').oninput=e=>sens=+e.target.value
$('menu').onclick=e=>{let a=e.target.closest('button')?.dataset.c;if(!a)return
if(['survival','story','restart','retry'].includes(a))newGame(['restart','retry'].includes(a)?mode:a,a==='retry')
else if(a==='resume')play()
else if(a[0]==='q'||a==='sound'){let b=back;if(a==='sound')muted=!muted;else{level=+a[1];scale=1;resize();try{localStorage.daLevel=level}catch{}}
show('settings');back=b}
else show(a==='back'?back:a)}
function look(dx,dy){let s=.0023*sens*(1-ads*(w.id===5?.75:.36));p.yaw-=dx*s;p.pitch=clamp(p.pitch-dy*s,-1.39,1.39);mouseX=clamp(mouseX+dx,-120,120);mouseY=clamp(mouseY+dy,-110,110)}
window.onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(state==='play')show('pause');else if(state==='pause')play();return}
keys[e.code]=true;action(e.code)}
window.onkeyup=e=>keys[e.code]=false
window.onblur=()=>{if(state==='play')show('pause')}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&state==='play'&&!touch)show('pause')}
window.oncontextmenu=e=>e.preventDefault()
let fingers={}
for(let [name,k,x,y] of [['FIRE','fire',5,18],['ADS','aim',6,45],['R','KeyR',17,15],['E','KeyE',18,29],['⇄','Digit3',18,43],['G','KeyG',29,15],['V','KeyV',29,29],['↑','Space',29,43],['C','KeyC',6,58],['F','KeyF',18,56],['Q','KeyQ',29,56],['II','pause',2,87]]){
let b=document.createElement('button');b.textContent=name;b.dataset.k=k;b.style.right=(x>=17?x+5:x)+'vmin';b.style.bottom=y+'%';b.className=k;$('touch').appendChild(b)}
window.onpointerdown=e=>{if(state!=='play')return
let k=e.target.dataset.k||(e.target.closest('#stick')?'move':e.pointerType==='touch'?'look':e.button===2?'aim':'fire')
fingers[e.pointerId]={k,x:e.clientX,y:e.clientY}
if(k==='fire')held=trigger=true;else if(k==='aim')aim=true;else if(k==='pause')show('pause');else{keys[k]=true;action(k)}}
window.onpointermove=e=>{if(state!=='play')return;let a=fingers[e.pointerId]
if(e.pointerType==='mouse'){if(document.pointerLockElement||e.buttons)look(e.movementX,e.movementY);return}
if(!a)return;if(a.k==='move'){let r=$('stick').getBoundingClientRect();joyX=clamp((e.clientX-r.left-r.width/2)/r.width*2.7,-1,1);joyY=clamp((e.clientY-r.top-r.height/2)/r.height*2.7,-1,1);$('stick').firstChild.style.transform='translate('+joyX*80+'%,'+joyY*80+'%)'}
else if(['look','fire','aim'].includes(a.k)){look((e.clientX-a.x)*2,(e.clientY-a.y)*2);a.x=e.clientX;a.y=e.clientY}}
window.onpointerup=window.onpointercancel=e=>{let k=fingers[e.pointerId]?.k
if(k==='fire'||e.pointerType==='mouse'&&!e.button)held=false
if(k==='aim'||e.button===2)aim=false
if(k==='move'){joyX=joyY=0;$('stick').firstChild.style.transform='none'}
keys[k]=false;delete fingers[e.pointerId]}
function draw(){camera.layers.set(0);renderer.autoClear=true;renderer.render(scene,camera);renderer.autoClear=false;renderer.clearDepth();renderer.shadowMap.autoUpdate=false;let bg=scene.background;scene.background=null;camera.layers.set(1);let a=camera.fov;camera.fov=70;camera.updateProjectionMatrix();renderer.render(scene,camera);renderer.shadowMap.autoUpdate=true;scene.background=bg;camera.fov=a;camera.layers.set(0);camera.updateProjectionMatrix()}
let avg=.016,frames=0
function loop(now){
requestAnimationFrame(loop);if(state!=='play')return;let delta=Math.min(.1,(now-prev)/1000)||.001;prev=now;avg=smooth(avg,delta,.04)
if(++frames%120===0){let old=scale;scale=clamp(scale+(avg>.024?-.09:avg<.017?.045:0),.64,1);if(old!==scale)resize()}
while(delta>0&&state==='play'){let dt=Math.min(.025,delta);update(dt);delta-=dt}
paint()}
window.addEventListener('load',async()=>{await Promise.all(['f0','f1','f2'].map(f=>document.fonts.load('32px '+f)));await Promise.all([blightLoaded,scansReady,propReady,workerReady,lodReady,loadCast()]);show('home');requestAnimationFrame(loop)})
//TESTHOOK
