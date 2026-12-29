let workerModel
const workerReady=new GLTFLoader().parseAsync(unpack('__FILE_walker-packed.glb__').buffer,'').then(r=>{
 workerModel=r.scene
 let body=workerModel.getObjectByName('Worker')
 body.castShadow=body.receiveShadow=true;body.frustumCulled=false
 body.material.emissiveIntensity=3.4
 body.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.016,.038,.055)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>')
})
function workerSkin(e,template=workerModel){
 let obj=copyRig(template),body=obj.getObjectByName('Worker'),bone=n=>body.skeleton.getBoneByName(n)
 e.g.add(obj);e.rigged=e.worker=true;e.pieces=[body];e.lean=rand(-.17,.19)
 e.torso=bone('Thorax');e.head=bone('Cranium');e.legs=[];e.arms=[];e.feet=[];e.knuckles=[]
 e.tie=bone('Knot');e.tip=bone('Tie')
 for(let s of ['R','L']){
  let a=bone('Arm_'+s),l=bone('Thigh_'+s)
  a.fore=bone('Forearm_'+s);a.hand=bone('Palm_'+s);l.shin=bone('Shin_'+s);l.foot=bone('Foot_'+s)
  e.legs.push(l);e.arms.push(a)
  let patch=mesh(e.g,shade,0,.021,0,.45,.55,1,4);patch.rotation.x=-PI/2
  e.feet.push(patch)
  for(let i=0;i<4;i++)e.knuckles.push([bone('Knuckle'+i+s),bone('Finger'+i+s),bone('Tip'+i+s)])
 }
 e.shadow=mesh(scene,shade,e.pos.x,.015,e.pos.z,1.34,1.25,1,4);e.shadow.rotation.x=-PI/2
}
function syncWorker(e){
 e.g.visible=flat(e.pos,p)<57;e.shadow.visible=e.g.visible
 e.shadow.position.copy(e.pos);e.shadow.position.y+=.02
 if(!e.g.visible)return
 for(let i=0;i<2;i++){
  let patch=e.feet[i],leg=e.legs[i]
  let a=e.g.worldToLocal(leg.foot.getWorldPosition(v()))
  patch.position.set(a.x,.025,a.z+.04);patch.scale.set(.43,.54,1).multiplyScalar(clamp(1.18-a.y*2,.45,1))
 }
}
