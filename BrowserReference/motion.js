let pending=-1
let squeeze=0,triggerJoint,triggerBlade,tendon,clearance=0,gait=0,sprintWeight=0,bobPhase=0,lagX=0,lagY=0,kickVel=0
function rigFingers(g,s,cloth,leather){
let root=group(g,s*.012,.035,-.031)
for(let j=0;j<4;j++){
let pull=s>0&&j===0
let pivot=group(root,s*.015,-j*.026,0)
let mid=group(pivot,0,0,pull?-.057:-.046),tip=group(mid,0,0,-.033)
let joints=[pivot,mid,tip]
for(let i=0;i<3;i++){
let len=i===0?(pull?.057:.046):i===1?.033:.026
let bone=joints[i]
let r=.0156-i*.001
profile(bone,i===1?cloth:leather,[[-len-.005,r*.54,r*.54],[-len,r*.96,r*.92],[-len*.6,r,r],[-.007,r*1.05,r],[.001,r,r],[.006,r*.59,r*.64]],.8,12)
mesh(bone,cloth,s*.012,0,-len*.4,.009,.022,len*.66,3)
if(i>0)bone.rotation.y=s*(i===1?1.03:.83)}
if(pull){triggerJoint=pivot;tendon=mid;pivot.position.y=.011;pivot.rotation.x=.054}
else pivot.rotation.y=s*.38
}
let thumb=group(g,s*.035,.021,.046)
thumb.rotation.x=.47;thumb.rotation.y=-s*.18
profile(thumb,leather,[[-.082,.019,.018],[-.071,.022,.021],[-.059,.023,.021],[-.028,.026,.023],[.009,.018,.019]],.8,16)
let knuckle=group(thumb,0,0,-.073);knuckle.rotation.x=-.51;knuckle.rotation.y=s*.49
profile(knuckle,cloth,[[-.056,.006,.006],[-.051,.016,.017],[-.038,.021,.02],[-.004,.021,.022],[.01,.015,.017]],.86,16)
mesh(knuckle,leather,s*.013,.016,-.03,.019,.018,.041,3)}
function motion(dt,move,speed){
bobPhase+=dt*(speed?13:8)*move
gait=smooth(gait,move,dt*11);sprintWeight=smooth(sprintWeight,speed?1:0,dt*10)
squeeze=Math.max(0,squeeze-dt*7)
triggerJoint.rotation.y=.056+.14*squeeze;tendon.rotation.y=.64+.52*squeeze
triggerBlade.rotation.x=-.16+.48*squeeze
let dir=camera.getWorldDirection(v())
ray.set(camera.position,dir)
let len=w.id===0?.81:w.id===5?1.6:1.18,obstruction=0
for(let o of blocks)if(!o.open&&ray.intersectBox(o.box,tmp)){
let d=tmp.distanceTo(camera.position)
if(d<len)obstruction=Math.max(obstruction,clamp((len-d)/.45))}
clearance=smooth(clearance,obstruction,dt*16)
let weight=1-ads
lagX=smooth(lagX,mouseX,dt*9);lagY=smooth(lagY,mouseY,dt*9)
vm.position.x+=weight*(sin(time*1.48)*.003+sin(bobPhase)*.011*gait-lagX*.00017+sprintWeight*.041)
vm.position.y+=weight*(sin(time*2.38)*.005+cos(bobPhase*2)*.008*gait-lagY*.00011-sprintWeight*.065)-clearance*.104
vm.position.z+=weight*.009*sin(time*2)+clearance*.078
vm.rotation.x-=.72*clearance+weight*(sprintWeight*.31+.034*gait*cos(bobPhase))
vm.rotation.y+=weight*(lagX*.00054+.32*sprintWeight)
vm.rotation.z+=weight*(.065*gait*sin(bobPhase)-.17*sprintWeight)+.21*clearance
}
let reloadPlan=null,bolt,handRest
function beginLoad(){
if(reload||!w.reserve||w.ammo===w.cap||swap>0||pending>=0)return
let shell=w.id===1
reload=w.load
reloadPlan={shell,empty:!w.ammo,loose:false,seated:false,racked:false}
snd(2200,420,.117,.24,'noise')
}
function releaseMag(){
shedPart(true)
snd(3600,780,.16,.24,'noise');snd(680,188,.075,.22,'triangle')
}
function poseLoad(dt){
let h=hands[0];h.position.copy(handRest);h.rotation.set(0,0,0)
let shell=w.id===1,gren=w.id===6
mag.visible=!shell&&!gren;mag.position.y=-.15
actionCycle(dt)
if(!reloadPlan)return
let t=clamp(1-reload/w.load),f=(a,b)=>{let k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
let carry=f(.03,.29)-f(.72,.97),insert=f(.36,.726),rack=reloadPlan.empty&&!shell&&!gren?f(.73,.833)-f(.85,.975):0
if(!reloadPlan.loose&&t>=.15){
if(!shell&&!gren)releaseMag()
reloadPlan.loose=true}
let dest=v(-.102,-.469,.16),seat=v(-.036,-.187,shell?-.112:gren?-.35:w.id===0?.033:w.id===4?.151:-.163)
dest.lerp(seat,insert)
h.position.lerp(dest,carry)
h.rotation.z=-.52*carry
if(t>=.15&&t<.726){
mag.visible=t>.27;mag.position.copy(h.position);mag.position.x+=.036;mag.position.y+=.037
}else{mag.position.set(0,-.15,w.id===0?.033:w.id===4?.151:-.163)}
if(!reloadPlan.seated&&t>=.726){
let n=Math.min(w.reserve,shell?1:w.cap-w.ammo)
w.reserve-=n;w.ammo+=n;reloadPlan.seated=true
snd(2800,340,.14,.34,'noise');snd(212,85,.073,.32,'triangle')}
if(reloadPlan.empty&&!shell&&!gren){
let grip=f(.69,.78)-f(.9,.999)
h.position.lerp(v(-.052,.067,.006+rack*.089),grip)
h.rotation.z-=grip*1.47
slide.position.z=Math.max(slide.position.z,rack*.089);if(bolt)bolt.position.z=rack*.089
if(t>.84&&!reloadPlan.racked){reloadPlan.racked=true;snd(1800,492,.16,.38,'noise');snd(2670,361,.099,.4,'noise',.085)}}
if(!reload){reloadPlan=null;if(shell)beginLoad()}
}
let holsterTime=0,drawTime=.35,lowerTime=.2
function changeWeapon(i,g=null){
if(pending!==-1||(!g&&i===slot))return false
reloadPlan=null;reload=0;held=trigger=false;ads=0
if(g)inventory[i]=g
pending=i;lowerTime=[.135,.25,.197,.22,.16,.31,.265][w.id];holsterTime=lowerTime
snd(760+w.id*128,175,lowerTime,.22,'noise');return true}
function holster(dt){
if(pending===-1)return
holsterTime-=dt
if(holsterTime<=0){
let i=pending;pending=-1;equip(i)
drawTime=swap=[.22,.34,.306,.325,.27,.41,.38][w.id]
snd(1350+w.id*213,442,drawTime*.66,.22,'noise')
snd(930+37*w.id,190,.078,.32,'noise',drawTime*.72);snd(260-w.id*13,99,.075,.27,'triangle',drawTime*.74)
}}
