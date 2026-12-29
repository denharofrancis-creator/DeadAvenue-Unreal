// Nominal speed, steps per minute, torso pitch, stance fraction, yaw, arm swing.
const rhythms={
 walker:[1.24,120,11,.59,5,21],runner:[4.6,200,19,.27,8,42],
 spitter:[1.49,144,15,.58,5,15],reverse:[1.12,128,9,.62,4,13],
 armor:[1.6,150,8,.57,4,17],FURNACE:[1.9,100,12,.56,5,23],
 WARDEN:[1.634,96,6,.60,3,15],BLIGHT:[2.584,136,16,.55,6,28],
 charge:[10.5,240,30,.21,8,38]
}
const rad=PI/180,tau=PI*2,wrap01=t=>t-Math.floor(t)
function channel(track,u,i){
 // Frame 32 is the endpoint reference only. Wrap from sample 31 to sample 0.
 const f=wrap01(u)*32,n=Math.floor(f)
 return smooth(track[n][i],track[(n+1)%32][i],f-n)
}
function startStride(e){
 const body=e.pieces[0],pelvis=e.torso.parent
 return e.stride={pelvis,dist:wrap01(e.step/6),speed:0,hit:0,strike:0,travel:v(0,0,1),
 clip:e.type==='runner'?poses.run:[poses.walk,poses['walk-2'],poses['walk-3']][Math.floor(e.step*5)%3],
 feet:e.legs.map((leg,i)=>{
  leg.foot=leg.foot||e.feet[i].foot
  e.arms[i].hand=body.skeleton.getBoneByName('Palm_'+(i?'L':'R'))
  const align=joint=>new T.Quaternion().setFromUnitVectors(joint.position.clone().normalize(),v(0,-1,0))
  return {a:leg.shin.position.length(),b:leg.foot.position.length(),base:leg.position.clone(),
   thighBind:align(leg.shin),calfBind:align(leg.foot),point:null,angles:null}
 })}
}
// Solve an ankle target in the pelvis frame. The cast has two different bind axes.
function plant(j,x,y,z){
 const span=Math.hypot(x,y),hyp=clamp(Math.hypot(span,z),Math.abs(j.a-j.b)+.001,j.a+j.b-.0001)
 let bend=Math.acos(clamp((hyp*hyp-j.a*j.a-j.b*j.b)/(2*j.a*j.b),-1,1))
 let hip=Math.atan2(-z,span)-Math.atan2(j.b*sin(bend),j.a+j.b*cos(bend))
 return [hip,bend,Math.atan2(x,y)]
}
function placeLeg(e,a,i,dt){
 const j=a.feet[i],leg=e.legs[i],s=i?1:-1,stance=a.contact
 const q=wrap01(a.dist+i*.5),moving=a.speed,fast=stance<.5
 const yaw=e.g.rotation.y,py=a.pelvis.rotation.y
 const height=e.boss?.147:.09,halfStride=a.stride*stance*.5
 const up=v(0,1,0),root=v(j.base.x,j.base.y+a.pelvis.position.y,0).applyAxisAngle(up,py)
 const floorHeight=(x,z)=>{
  let y=floorAt(x,z)
  return Math.abs(y-e.pos.y)<.22?y:e.pos.y
 }
 const offset=s*(e.boss?.215:.102)
 const contactPoint=(lead)=>{
  let at=v(offset,0,0).addScaledVector(a.travel,lead).multiplyScalar(e.size).applyAxisAngle(up,yaw).add(e.pos)
  at.y=floorHeight(at.x,at.z)
  return at
 }
 function solve(at){
  let t=at.clone().sub(e.pos).divideScalar(e.size).applyAxisAngle(up,-yaw)
  let dx=t.x-root.x,dz=t.z-root.z
  let len=(j.a+j.b)*(fast?.955:.978),dy=Math.min(root.y-height-t.y,Math.sqrt(Math.max(.15,len*len-dx*dx-dz*dz)))
  return [plant(j,dx,dy,dz),dy+height+t.y]
 }
 let angles,baseY=root.y,pointAngle=0
 if(q<stance||moving<.012){
  if(!j.point)j.point=contactPoint(moving<.012?0:(stance*.5-q)*a.stride)
  // A pivot or teleport outside the anatomical reach releases the old contact.
  if(flat(j.point,e.pos)>.59*e.size||Math.abs(j.point.y-e.pos.y)>.36)j.point=contactPoint(0)
  ;[angles,baseY]=solve(j.point)
 }else{
  let f=(q-stance)/(1-stance)
  if(j.point||!j.start){
   j.start=solve(j.point||contactPoint(-halfStride))
   j.point=null
  }
  // Pelvis-led swing. Interpolate joint rotations, not the ankle trajectory.
  let [start,y1]=j.start,[land,y2]=solve(contactPoint(halfStride))
  let ease=.5-.5*cos(PI*f),fold=sin(PI*f)**2
  let leading=fold*(fast?.70:.49)*(.6+.68*f)
  let bend=fold*(fast?1.29:1.02)*(1.23-.52*f)*(i||fast?1:.92)
  angles=[smooth(start[0],land[0],ease)-leading,smooth(start[1],land[1],ease)+bend,smooth(start[2],land[2],ease)]
  baseY=smooth(y1,y2,ease)+(root.y-smooth(y1,y2,ease))*fold
  pointAngle=fold*(fast?.54:.28)
  if(moving<.94){
   let rest=solve(contactPoint(0))
   angles=angles.map((x,k)=>smooth(rest[0][k],x,moving))
   baseY=smooth(rest[1],baseY,moving);pointAngle*=moving
  }
 }
 if(q<stance)j.start=null
 // During swing, keep the sole clear even as an extended leg passes under the pelvis.
 if(!j.point){
  let f=(q-stance)/(1-stance),clearance=(fast?.07:.037)*sin(PI*f)**2*moving
  const [liftHip,foldKnee,roll]=angles
  const below=cos(roll)*(j.a*cos(liftHip)+j.b*cos(liftHip+foldKnee))
  baseY=Math.max(baseY,below+height+clearance)
 }
 let hip=clamp(angles[0],-105*rad,28*rad),knee=clamp(angles[1],0,130*rad),tilt=clamp(angles[2],-.55,.55)
 j.angles=[hip,knee,tilt]
 leg.position.y=baseY-a.pelvis.position.y
 leg.quaternion.setFromEuler(new T.Euler(hip,0,tilt,'ZXY')).premultiply(a.pelvis.quaternion.clone().invert()).multiply(j.thighBind)
 leg.shin.quaternion.setFromAxisAngle(v(1,0,0),knee).premultiply(j.thighBind.clone().invert()).multiply(j.calfBind)
 let ankle=clamp(pointAngle-hip-knee,-22*rad,46*rad)
 leg.foot.quaternion.setFromEuler(new T.Euler(ankle,0,-tilt,'XYZ')).premultiply(j.calfBind.clone().invert())
}
function workerStride(e,old,dt,l){
 let a=e.stride||startStride(e),direction=e.pos.clone().sub(old);direction.y=0
 let travel=direction.length(),yaw=e.g.rotation.y
 if(travel>1){e.stride=null;return}
 if(travel>.000001)a.travel.copy(direction).normalize().applyAxisAngle(v(0,1,0),-yaw)
 let action=e.charge>0?'charge':e.boss?e.name:e.type==='spitter'&&a.travel.z<-.5?'reverse':e.type
 let [speed,cadence,lean,contact,twist,swing]=rhythms[action]
 const stride=speed*120/cadence
 if(a.action!==action){
  a.action=action;a.contact=contact;a.stride=stride/e.size
  for(let j of a.feet){j.point=null;j.start=null}
 }
 a.dist=wrap01(a.dist+travel/stride)
 a.speed=smooth(a.speed,clamp(travel/(Math.max(.00001,dt)*speed*.65)),1-Math.exp(-17*dt))
 let k=a.speed,u=a.dist,ph=tau*u,running=contact<.5,psi=ph-PI*contact
 let w=1-Math.exp(-19*dt),body=(i,phase=u)=>smooth(channel(poses.idle,time*.337+e.lean,i),channel(a.clip,phase,i),k)
 a.hit=smooth(a.hit,e.stun>.04?1:0,w)
 a.strike=smooth(a.strike,e.wind>0||e.act==='hit'&&e.cd>(e.boss?2.09:1.18)?1:0,w)
 const hug=a.strike,flinch=a.hit,reach=clamp((2.67-l)/1.42),attack=clamp(1-e.wind/(e.boss?.91:.29))
 const impact=i=>channel(poses.scratch,attack*.47,i)
 let rot=twist*rad*-sin(psi)*k*(a.travel.z<0?-1:1)
 a.pelvis.rotation.y=rot
 const lift=(running?.028:.012)*cos(2*psi)*(running?-1:1)
 a.pelvis.position.y=smooth(e.boss?-.031:-.046,(e.boss?-.064:-.096)+lift,k)-.017*hug
 const chest=e.torso.rotation
 let target=rad*smooth(6,lean,k)+.05*(body(0)-.61)+.012*sin(ph*2)
 target=smooth(target,e.boss?-.105:.26*attack,hug)-.32*flinch
 chest.x=clamp(smooth(chest.x,target,w),-.43,.63)
 chest.y=clamp(-1.79*rot+.091*body(2)+.21*impact(2)*hug,-.56,.56)
 chest.z=clamp(.041*sin(psi)*k+.064*body(3)+.12*impact(3)*hug,-.34,.34)
 e.head.rotation.set(clamp(-chest.x*.82+.07*(body(1)-.97)-flinch*.22,-.45,.45),clamp(-.86*(chest.y+rot)+.034*sin(ph),-.42,.42),clamp(-.89*chest.z+e.lean*.36+.015*sin(ph+.85)+flinch*.21,-.4,.4))
 if(e.tie){e.tie.rotation.x=-.15-.056*sin(ph)+flinch*.28;e.tip.rotation.z=.109*sin(ph-.53)+.41*flinch}
 for(let i=0;i<2;i++){
  let s=i?1:-1,arm=e.arms[i],delay=cadence*.045/120
  // Right heel leads at phase zero. The opposite shoulder drives forward.
  // The pendulum reverses when the supporting leg pushes backward.
  let pendulum=lag=>-s*sin(psi-lag*tau)*k*(a.travel.z<0?-1:1)
  let base=e.boss?-.32:e.type==='runner'?-.09:i?-.71:-.44
  let swingAngle=base+(running?.18:.28)*body(4+i*2)-swing*rad*pendulum(0)-chest.x*.58
  let swipe=e.boss?-2.16:-1.93-s*.12-.41*sin(attack*PI)+.15*impact(2)
  arm.rotation.x=clamp(smooth(arm.rotation.x,smooth(smooth(swingAngle,-1.43,reach),swipe,hug)+flinch*.48,w),-152*rad,40*rad)
  arm.rotation.z=s*((e.boss?.19:.15)+.102*hug+.059*cos(ph+s))
  arm.rotation.y=s*(.085-.18*hug*attack)
  let flex=(running?-.88:-.45)+.22*body(5+i*2,u-delay)-.21*pendulum(delay)
  arm.fore.rotation.x=clamp(smooth(arm.fore.rotation.x,smooth(flex,e.boss?-.47:-.18,hug),w),-130*rad,-4*rad)
  arm.hand.rotation.x=clamp(.13+.18*pendulum(2*delay)+.31*hug,-36*rad,36*rad)
  arm.hand.rotation.z=s*clamp(.058+.089*pendulum(2*delay),-14*rad,14*rad)
  if(e.knuckles)for(let j=0;j<4;j++){
   let [m,n,b]=e.knuckles[i*4+j],h=-s*clamp(.093+.047*j+.052*cos(ph+j)+hug*.22,0,.64)
   m.rotation.z=h*.44;n.rotation.z=h;b.rotation.z=h*.75
  }
  placeLeg(e,a,i,dt)
 }
}
// Momentum, joint limits and contact damping for the falling walker.
function collapse(e,d){
 let age=0,tumble=0,spin=1.58+e.size,side=e.lean*2.3
 const velocity=d.clone().multiplyScalar(1.74),torso=e.torso,head=e.head
 deadBodies.push({...e,life:4,tick(dt){
  age+=dt
  if(tumble<1.55){spin+=dt*9;tumble+=spin*dt}
  e.g.position.addScaledVector(velocity,dt);velocity.multiplyScalar(Math.exp(-4.96*dt))
  let drop=clamp(age/.57),sag=sin(drop*PI)
  let y=.144+.704*(1-drop*drop)**2
  torso.position.y=y+.017*sag;torso.rotation.set(-Math.min(1.56,tumble)+.062*sag,side*.6,side*.12)
  head.rotation.x=smooth(head.rotation.x,.18+.47*sag,dt*9)
  for(let i=0;i<2;i++){
   let s=i?1:-1,arm=e.arms[i],leg=e.legs[i]
   leg.position.y=y;leg.rotation.x=smooth(leg.rotation.x,-1.56-.59*sag,dt*12)
   leg.rotation.z=s*.19*drop;leg.shin.rotation.x=smooth(leg.shin.rotation.x,.21+sag,dt*9)
   arm.rotation.z=smooth(arm.rotation.z,s*(1.5+.21*sag),dt*8);arm.rotation.x*=Math.exp(-dt*6)
   arm.fore.rotation.x=smooth(arm.fore.rotation.x,-.32,dt*5)
   e.feet[i].visible=false
  }
  if(age>3)e.g.position.y-=dt*.81
 }})
}
