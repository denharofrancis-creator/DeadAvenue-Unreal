const propModels={}
const propReady=Promise.all(Object.entries({case:'__FILE_case.glb__',barrier:'__FILE_barrier.glb__',drum:'__FILE_drum.glb__',stove:'__FILE_stove.glb__'}).map(async([key,str])=>{
 let model=(await new GLTFLoader().parseAsync(unpack(str).buffer,'')).scene
 model.traverse(o=>{if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true;o.material.map.anisotropy=4
  if(key==='drum'){
   o.material.color.set(0xff4927)
   o.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float rustValue=dot(sampledDiffuseColor.rgb,vec3(.21,.64,.15));
    diffuseColor.rgb=diffuse*min(1.,.24+rustValue*1.6);
    `)
  }
 })
 propModels[key]=model
}))
function prop(parent,key,x,y,z,w,h,d,lid){
 let pivot=group(parent,x,y,z),sub=group(pivot),obj=propModels[key].clone()
 sub.add(obj)
 let bounds=new T.Box3().setFromObject(obj),center=bounds.getCenter(v())
 obj.position.set(-center.x,-bounds.min.y,-center.z)
 sub.scale.copy(v(w,h,d).divide(bounds.getSize(v())))
 if(lid){
  for(let o of [...obj.children])if(o.name.includes('_lid_')||o.name.includes('_loop_'))lid.attach(o)
 }
 return pivot
}
// Transit coach in the original 2.87 x 10.8 envelope.
function coach(g){
 const paint=finish(0x557678,'rust'), glass=finish(0x1a2736,'glass'),steel=finish(0x768084),tar=finish(0x171b22,'rubber')
 const B=(c,x,y,z,w,h,d,t=0)=>mesh(g,c,x,y,z,w,h,d,t)
 B(paint,0,.888,0,2.85,1.26,10.79,3)
 B(tar,0,2.15,0,2.72,1.45,10.6)
 B(paint,0,3.015,0,2.82,.317,10.78,3)
 B(tar,0,3.179,-1,1.79,.11,3.76,3)
 for(let s of [-1,1]){
  B(steel,0,.41,s*5.385,2.83,.22,.13,3)
  B(tar,0,.91,s*5.392,1.36,.54,.07)
  for(let i=0;i<7;i++)B(steel,0,.71+i*.065,s*5.435,1.31,.02,.02)
  B(steel,s*1.34,2.16,5.32,.117,1.48,.107)
  B(glass,s*.659,2.017,5.331,1.277,1.17,.046).rotation.x=-.05
  B(tar,0,2.72,5.28,2.56,.29,.145)
  B(tar,s*1.08,.929,5.387,.515,.292,.067)
  for(let i of [-1,1])B(finish(0xaca78e,'glass'),s*1.08+i*.119,.94,5.436,.18,.052,.18,2).rotation.x=PI/2
  B(steel,s*.72,1.69,5.401,.033,.93,.043).rotation.z=-.87
  B(tar,s*1.495,2.657,5.24,.53,.042,.077);B(tar,s*1.7,2.44,5.23,.223,.49,.152,3)
  B(steel,s*1.4,1.474,0,.08,.083,10.69)
  B(finish(0xeaad3a,'rust'),s*1.426,1.345,0,.02,.106,10.73)
  B(tar,s*1.429,.37,0,.02,.133,10.69)
  for(let j=-4;j<=4;j++){
   let z=j*1.163
   B(j===3?tar:glass,s*1.371,2.195,z,.038,1.291,1.106)
   B(steel,s*1.387,2.194,z-.563,.05,1.386,.057)
   B(steel,s*1.393,2.517,z,.044,.045,1.117)
   B(tar,s*1.43,.858,z-.563,.01,.86,.023)
   B(steel,s*1.433,1.13,z,.013,.033,.176)
   if(j%2===0)B(0x994210,s*1.43,2.97,z,.03,.063,.145)
  }
  for(let j of [-1,1]){
   let axle=group(g,1.367*s,.502,j*3.39)
   for(let [c,x,w,h] of [[tar,0,1.176,.32],[steel,.16,.67,.055],[tar,.186,.54,.024],[steel,.2,.36,.025]]){
    mesh(axle,c,x*s,0,0,w,h,w,2).rotation.z=PI/2}
   for(let i=0;i<8;i++)mesh(axle,steel,s*.205,.226*sin(i*PI/4),.226*cos(i*PI/4),.042,.058,.058,2).rotation.z=PI/2
  }
 }
 label(g,'27    •    CENTRAL',0,2.713,5.363,2.05,.244,0,'#fc9819').material.emissiveIntensity=.84
 label(g,'CITY TRANSIT',1.446,.888,0,2.11,.32,PI/2,'#ccccbf').material.emissiveIntensity=.23
}
