import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
let cityDraws=[],singles=[],lastCull=v(1000,0,1000),oldPreset=-1
const plainWhite=new T.MeshStandardMaterial({roughness:.68})
function batch(root){
 let types=new Map
 cityDraws=[];singles=[];lastCull.x=1e4
 root.updateWorldMatrix(true,true)
 let inv=root.matrixWorld.clone().invert(),point=v(),size=v()
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  let geo=o.geometry,mat=o.material
  if(!geo.boundingBox)geo.computeBoundingBox()
  let pose=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
  let center=geo.boundingBox.getCenter(v()).applyMatrix4(pose)
  let box=geo.boundingBox.getSize(v()).multiply(size.setFromMatrixScale(pose))
  let large=Math.max(box.x,box.y,box.z),width=Math.min(box.x,box.y,box.z)
  let casts=o.castShadow&&large>.32&&width>.091
  let range=large<.085?11:large<.29?20:large<.87?29:large<2.68?48:large<8?66:160
  let simple=mat.isMeshStandardMaterial&&!mat.map&&mat.roughness===.68
  let k=geo.id+'_'+(simple?'c':mat.id)+'_'+Number(casts)
  if(!types.has(k))types.set(k,[])
  types.get(k).push({o,center,pose,range,casts,simple})
 })
 for(let list of types.values()){
  let {o,casts,simple}=list[0]
  if(list.length<2){o.castShadow=casts;singles.push(list[0]);continue}
  let m=new T.InstancedMesh(o.geometry,simple?plainWhite:o.material,list.length)
  m.castShadow=casts;m.receiveShadow=o.receiveShadow
  list.forEach(({o,pose},i)=>{m.setMatrixAt(i,pose);if(simple)m.setColorAt(i,o.material.color);o.removeFromParent()})
  m.computeBoundingSphere()
  root.add(m);cityDraws.push({m,list,simple})
 }
}
function cullStreet(){
 if(oldPreset===level&&lastCull.distanceToSquared(p)<1.44)return
 lastCull.copy(p);oldPreset=level
 const f=[.58,.81,1][level]
 for(let {o,center,range} of singles)o.visible=center.distanceTo(p)<range*f
 for(let {m,list,simple} of cityDraws){
  let i=0
  for(let {center,range,pose,o} of list)if(center.distanceToSquared(p)<range*range*f*f){
   m.setMatrixAt(i,pose);if(simple)m.setColorAt(i,o.material.color);i++
  }
  m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=true
  if(simple)m.instanceColor.needsUpdate=true
 }
}
// Merge only parts attached to the same moving joint. Preserve magazine,
// trigger, knuckles, charging handle, slide and both animated hand frames.
function combineWeapon(){
 vm.updateWorldMatrix(true,true)
 let moving=new Set([vm,mag,burst,triggerJoint,triggerBlade,bolt,tendon,slide,...hands])
 for(let pivot of moving){
  if(!pivot||pivot===mag||pivot===burst)continue
  let map=new Map(),toLocal=pivot.matrixWorld.clone().invert()
  function collect(o){
   if(moving.has(o))return
   if(o.isMesh&&!o.material.transparent&&!o.userData.arm&&!o.children.length){
    if(!map.has(o.material))map.set(o.material,[])
    map.get(o.material).push(o)
   }
   for(let ch of o.children)collect(ch)
  }
  for(let child of pivot.children)collect(child)
  for(let [mat,set] of map){
   if(set.length<2)continue
   let parts=set.map(o=>{
    let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    for(let k in geo.attributes)if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k)
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(toLocal,o.matrixWorld))
    return geo
   })
   let combined=mergeGeometries(parts)
   if(!combined)continue
   for(let o of set)o.removeFromParent()
   let result=new T.Mesh(combined,mat);result.userData.arm=true;pivot.add(result)
  }
 }
}
async function fitRigLOD(bytes,base,reference){
 let low=(await new GLTFLoader().parseAsync(unpack(bytes).buffer,'')).scene
 let src
 low.traverse(m=>{if(m.isSkinnedMesh)src=m})
 await base
 let high=reference(),map=src.skeleton.bones.map(b=>high.skeleton.bones.findIndex(t=>t.name===b.name))
 if(map.some(i=>i===-1))throw Error('Missing LOD joint')
 let indices=src.geometry.attributes.skinIndex.array
 for(let i=0;i<indices.length;i++)indices[i]=map[indices[i]]
 return [high.geometry,src.geometry]
}
let workerLevels,bossLevels
const lodReady=Promise.all([
 fitRigLOD('__FILE_worker-lod.glb__',workerReady,()=>workerModel.getObjectByName('Worker')).then(pair=>workerLevels=pair),
 fitRigLOD('__FILE_toxic-lod.glb__',blightLoaded,()=>blightAsset.getObjectByName('Blight')).then(pair=>bossLevels=pair)
])
function chooseLOD(e){
 let body=e.pieces[0],distance=flat(p,e.pos),range=e.worker?[4.1,8,13][level]:[7,12,19][level]
 if(w.id===5&&ads>.5)range*=2.9
 let pair=e.pair||(e.worker?workerLevels:bossLevels)
 if(distance>range+1)body.geometry=pair[1]
 else if(distance<range||!e.hasDetail)body.geometry=pair[0]
 e.hasDetail=true;body.castShadow=distance<15&&level>0
 body.frustumCulled=true
 if(!body.boundingSphere)body.boundingSphere=new T.Sphere(v(0,.9,0),1.83)
}
function releaseRig(e){if(e.rigged)e.pieces[0].skeleton.dispose()}
// Group static meshes without tying the doors to the moving loot case lids.
function batchFixedParts(root){
 const groups=new Map()
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  let k=o.material.id
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(o)
 })
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 for(let [id,parts] of groups){
  if(parts.length<2)continue
  let shapes=parts.map(o=>{
   let u=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   return u.applyMatrix4(inv.clone().multiply(o.matrixWorld))
  })
  let m=new T.Mesh(mergeGeometries(shapes),parts[0].material)
  m.castShadow=m.receiveShadow=parts[0].castShadow
  parts.forEach(o=>o.removeFromParent());root.add(m)
 }
}
function visibilityBudget(){
 let range=level===2?51:level===1?40:29
 for(let c of cases)c.g.visible=flat(c.g.position,p)<range
 for(let d of drops)d.g.visible=flat(d.g.position,p)<range
 for(let o of world.children)if(o.isSprite)o.visible=flat(o.position,p)<range+4
 for(let o of mist)o.visible=o===search||flat(o.position,p)<range+3
 for(let i=0;i<flameSheets.length;i++){
  let o=flameSheets[i]
  o.visible=(level!==0||i%2===0)&&flat(o.position,p)<range+10
 }
}
