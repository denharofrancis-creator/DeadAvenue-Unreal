const bossTypes=['FURNACE','WARDEN','BLIGHT']
let walkersSeen=0
const castAssets={},profiles={
 Harbor:['Harbor','__FILE_Harbor.glb__','__FILE_Harbor-lod.glb__'],
 runner:['Rigger','__FILE_Rigger.glb__','__FILE_Rigger-lod.glb__'],
 spitter:['Triage','__FILE_Triage.glb__','__FILE_Triage-lod.glb__'],
 armor:['Vanguard','__FILE_Vanguard.glb__','__FILE_Vanguard-lod.glb__'],
 FURNACE:['Furnace','__FILE_Furnace.glb__','__FILE_Furnace-lod.glb__'],
 WARDEN:['Warden','__FILE_Warden.glb__','__FILE_Warden-lod.glb__']
}
async function loadCast(){
 for(let [key,[label,hi,lo]] of Object.entries(profiles)){
  let model=(await new GLTFLoader().parseAsync(unpack(hi).buffer,'')).scene
  let boss=bossTypes.includes(key),surface=model.getObjectByName(boss?'Blight':'Worker')
  let pair=await fitRigLOD(lo,Promise.resolve(),()=>surface)
  surface.castShadow=surface.receiveShadow=true;surface.frustumCulled=false
  surface.material.emissiveIntensity=key==='spitter'?1.13:2.91
  surface.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.014,.028,.052)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>')
  castAssets[key]={model,pair,label}
  delete profiles[key]
 }
}
