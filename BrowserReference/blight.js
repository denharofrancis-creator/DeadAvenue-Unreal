import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as copyRig } from 'three/examples/jsm/utils/SkeletonUtils.js'
const toxicBytes=unpack('__FILE_boss-packed.glb__')
let blightAsset
const blightLoaded=new GLTFLoader().parseAsync(toxicBytes.buffer,'').then(result=>{blightAsset=result.scene})
function blightSkin(e,id=2,template=blightAsset){
let g=e.g,model=copyRig(template),surf=model.getObjectByName('Blight'),bones=surf.skeleton
surf.frustumCulled=false;surf.castShadow=surf.receiveShadow=true
surf.material.emissiveIntensity=[1.61,2.5,1.18][id]
g.add(model)
let bone=name=>bones.getBoneByName(name)
e.variant=id;e.name=bossTypes[id]
if(id===1){e.speed*=.86;e.hp*=1.23;e.max=e.hp}
if(id===2)e.speed*=1.36
e.rigged=true;e.lean=rand(-.23,.23)
e.torso=bone('Thorax');e.head=bone('Cranium');e.legs=[];e.arms=[];e.pieces=[surf];e.fingers=[];e.feet=[]
for(let s of ['R','L']){
let a=bone('Arm_'+s),l=bone('Thigh_'+s)
a.fore=bone('Forearm_'+s);l.shin=bone('Shin_'+s);e.arms.push(a);e.legs.push(l)
let foot=bone('Foot_'+s)
let patch=mesh(g,shade,0,.012,0,.71,.88,1,4);patch.rotation.x=-PI/2
e.feet.push({foot,patch})
for(let i=0;i<4;i++)e.fingers.push([bone('Knuckle'+i+s),bone('Finger'+i+s),bone('Tip'+i+s)])
}
e.shadow=mesh(scene,shade,g.position.x,g.position.y+.017,g.position.z,3,2.65,1,4);e.shadow.rotation.x=-PI/2
let tint=[0xff4b07,0x22bfff,0xa4fc32][id]
e.glow=new T.PointLight(tint,2.2,1.17,1.81);e.glow.position.set(0,.395,.449);e.torso.add(e.glow)
e.corona=glow(e.torso,0,.395,.413,tint,.56,.35)
}
function syncBlight(e){
if(e.variant===0&&e.hp>0&&level&&frames%4===0){
 let pos=e.torso.localToWorld(v(.48*sin(time*27),.38+.19*cos(time*11),.285))
 fx(pos,'!ff7b23',.033,v(.17*sin(time*3),1.82,.13),.56,.1)
}
e.g.visible=true;e.shadow.position.copy(e.pos);e.shadow.position.y+=.017
e.glow.intensity=(1.48+.27*sin(time*4))*(e.hp>0?1:.09)
for(let [i,seg] of e.fingers.entries()){
let flex=(.12+.10*sin(time*2.3+i*.71)+(e.wind>0?.31:0))*(i<4?1:-1)
seg[0].rotation.z=flex*.47;seg[1].rotation.z=flex;seg[2].rotation.z=flex*.58}
for(let {foot,patch} of e.feet){let a=e.g.worldToLocal(foot.getWorldPosition(v()))
patch.position.set(a.x,.022,a.z+.04);patch.scale.set(.75,1.03,1).multiplyScalar(clamp(1.25-a.y*2,.46,1))}
}
