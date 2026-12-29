// Arms and carbine live in view space. Local -Z points towards the front sight.
const kitMaterials=new Map()
let wrists=[],fingerBones=[],carbineGlass,magCatch,carrierRelease
function kitFinish(kind){
 if(kitMaterials.has(kind))return kitMaterials.get(kind)
 let [tint,rough,metal]=({
  gun:[0x42464b,.62,.76], bevel:[0x93989c,.51,.84], carbon:[0x202327,.82,.29],
  phosphate:[0x303338,.77,.62],cloth:[0x484846,1,0],hide:[0x303030,.92,.06],
  thread:[0x897c65,.94,.01],knit:[0x2a2926,.98,.01],dark:[0x101114,.76,.08],
  grip:[0x292b2e,.83,.05],brass:[0xaf8752,.57,.68]
 })[kind]
 const fabric=['cloth','knit','thread'].includes(kind),skin=kind==='hide',N=512
 let seed=districtSeed(10174+kind.length),name=fabric?'twill':skin?'suede':metal>.4?'alloy':'poly'
 const albedo=texture('field-'+name,N,N,c=>{
  let px=c.createImageData(N,N)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let j=(y*N+x)*4
   let weave=fabric?16*cos(x*PI/2)*sin(y*PI*.5)+13*sin((y+x)*PI*.25)+((x%48<3||y%48<3)?24:0):0
   let grit=(seed()-.5)*(fabric?66:skin?56:33)
   let val=209+grit+weave+6*sin(y*.06)*cos(x*.12)
   px.data.set([val,val,val,255],j)
  }c.putImageData(px,0,0)
  for(let j=0;j<95;j++){
   let x=seed()*N,y=seed()*N,r=seed()*55+1,grad=c.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,j%3?'#3a251423':'#110e0733');grad.addColorStop(1,'#17100f00')
   c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
  }
  if(!fabric)for(let j=0;j<560;j++){
   let x=seed()*N,y=seed()*N
   c.strokeStyle=j%3?'#40332955':'#ffffffbb';c.lineWidth=.28+seed()*.94
   c.beginPath();c.moveTo(x,y);c.lineTo(x+seed()**4*(skin?9:94),y+seed()*12-6);c.stroke()
  }
 })
 let arm=texture('kit-arm'+name,N,N,c=>c.drawImage(albedo.image,0,0))
 arm.colorSpace=T.NoColorSpace
 let n=normalFrom(arm,'kit-n'+name,fabric?.83:skin?.49:.23)
 for(let tx of [albedo,arm,n]){tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4}
 let m=new T.MeshStandardMaterial({map:albedo,normalMap:n,roughnessMap:arm,roughness:rough,color:tint,metalness:metal,envMapIntensity:1.65})
 if(metal>.35){
  // World-independent edge polish derived from the machined cross section.
  m.onBeforeCompile=s=>{
   s.vertexShader='varying float bevelWear;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 a=abs(normal);bevelWear=smoothstep(.09,.44,min(max(a.x,a.y),a.z))+.32*smoothstep(.03,.45,min(a.x,a.y));
   `)
   s.fragmentShader='varying float bevelWear;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float rub=clamp(bevelWear*(texture2D(map,vMapUv*2.).r-.37)*1.64,0.,1.);
    diffuseColor.rgb+=vec3(.147,.138,.126)*rub;
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=max(.32,roughnessFactor-.13*rub);
   `)
  }
 }
 kitMaterials.set(kind,m);return m
}
function fieldLine(g,mat,points,r,sections=6,sides=6){
 let path=new T.CatmullRomCurve3(points.map(a=>v(...a)))
 let o=custom(g,new T.TubeGeometry(path,sections,r,sides,false),mat);o.userData.milled=true;return o
}
function fieldScrew(parent,x,y,z,r=.009,side=0){
 let g=group(parent,x,y,z);g.rotation.y=side*PI*.5
 for(let [m,R,Z] of [['dark',1,.001],['bevel',.85,.0026],['phosphate',.75,.0038],['dark',.38,.0041]]){
  let o=mesh(g,kitFinish(m),0,0,Z,r*R*2,.0018,r*R*2,2);o.rotation.x=PI/2
 }
 mesh(g,kitFinish('bevel'),0,0,.005,r*.62,.0007,.0006).rotation.z=(x+z)*57
}
function fieldPrint(g,words,x,y,z,w,h,side=0,tone='#bfc4bd'){
 const map=texture('mark'+words,512,96,(c,W,H)=>{
  c.fillStyle=tone;c.textAlign='center';c.textBaseline='middle';c.font='bold 65px f2,monospace'
  c.fillText(words,W/2,49,W-6)
  let r=districtSeed(78)
  for(let i=0;i<920;i++)c.clearRect(r()*W,r()*H,1+r()*6,1+r()*3)
 })
 let o=mesh(g,new T.MeshStandardMaterial({map,alphaTest:.36,roughness:.75,side:T.DoubleSide}),x,y,z,w,h,1,4)
 o.rotation.y=side*PI/2;o.userData.label=true
}
function patrolSight(){
 let frame=kitFinish('gun'),alloy=kitFinish('phosphate'),rub=kitFinish('grip'),dark=kitFinish('dark'),silver=kitFinish('bevel')
 let h=group(vm,0,.163,-.116);h.name='Reflex'
 let B=(m,x,y,z,a,b,d,t=3)=>mesh(h,m,x,y,z,a,b,d,t)
 // A protective hood with a flared base, a second lens surround and a recessed gasket.
 holoFrame(h,frame,.067,.054,.019,-.058,.088,.006)
 holoFrame(h,dark,.059,.047,.015,-.024,.051,.005)
 holoFrame(h,alloy,.061,.049,.015,.026,.008,.005)
 let pane=new T.MeshPhysicalMaterial({color:0x91c6c5,roughness:.17,metalness:.14,transparent:true,opacity:.115,depthWrite:false,envMapIntensity:.61,clearcoat:.35})
 carbineGlass=B(pane,0,0,.016,.113,.087,1,4)
 const ret=group(h,0,0,-.021)
 const point=new T.MeshBasicMaterial({color:new T.Color(5.4,.115,.039),transparent:true,depthWrite:false})
 let dot=custom(ret,new T.CircleGeometry(.00172,16),point);dot.name='reticle';dot.userData.milled=true
 let ring=custom(ret,new T.RingGeometry(.0101,.01105,56),point);ring.userData.milled=true
 let fog=new T.MeshBasicMaterial({map:soft,color:0xff2e0b,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending})
 let o=mesh(ret,fog,0,0,-.0003,.028,.028,1,4);o.renderOrder=4
 for(let j=0;j<4;j++){
  let a=j*PI/2
  mesh(ret,point,.0118*cos(a),.0118*sin(a),0,.004,.00084,.0004).rotation.z=a
 }
 ret.children.forEach(o=>o.renderOrder=5)
 profile(h,alloy,[[-.146,.039,.018,-.045],[-.138,.05,.028,-.047],[-.071,.051,.03,-.047],[-.06,.067,.034,-.06],[.047,.068,.035,-.06],[.052,.064,.031,-.06]],.27)
 profile(h,dark,[[.051,.066,.035,-.06],[.056,.068,.035,-.061],[.06,.064,.032,-.061]],.29)
 profile(h,rub,[[.06,.062,.03,-.062],[.063,.062,.03,-.062],[.065,.059,.027,-.062]],.35)
 for(let side of [-1,1]){
  B(frame,.065*side,-.048,-.003,.014,.08,.104).rotation.z=side*.15
  B(frame,.07*side,-.079,-.002,.014,.023,.123)
  for(let y of [-.044,-.08])fieldScrew(h,.048*side,y,.064,.009)
  for(let z of [-.035,.019])fieldScrew(h,.078*side,-.073,z,.007,side)
  B(alloy,.024*side,-.069,.068,.03,.023,.009)
  B(dark,.024*side,-.068,.073,.026,.02,.004)
  for(let i of [-1,1])B(frame,.024*side+i*.004,-.069,.0756,.011,.002,.002).rotation.z=-side*i*.71
 }
 rod(h,frame,v(0,-.046,.066),v(0,-.046,.07),.024)
 rod(h,dark,v(0,-.046,.07),v(0,-.046,.071),.019)
 fieldPrint(h,'NV',0,-.046,.072,.021,.009)
 fieldPrint(h,'AV-04   02861',-.075,-.054,-.003,.086,.014,-1)
 B(silver,0,-.088,.055,.072,.0021,.006)
}
function patrolRifle(){
 let gunmetal=kitFinish('gun'),dark=kitFinish('dark'),m=kitFinish('phosphate'),edge=kitFinish('bevel'),poly=kitFinish('grip'),rub=kitFinish('carbon')
 const B=(c,x,y,z,a,b,d,t=3)=>mesh(vm,c,x,y,z,a,b,d,t)
 const pipe=(c,z,r,len,y=.036)=>profile(vm,c,[[z,r*.91,r*.91,y],[z+.003,r,r,y],[z+len-.002,r,r,y],[z+len,r*.94,r*.94,y]],1,20)
 slide=group(vm);bolt=group(vm);triggerBlade=group(vm,0,-.038,-.077)
 fieldLine(triggerBlade,gunmetal,[[0,0,0],[0,-.011,.006],[0,-.028,.005],[0,-.037,-.005]],.005)
 // Receiver castings, take-down pins, dust cover and recessed bolt carrier.
 profile(vm,gunmetal,[[-.347,.036,.035,.035],[-.334,.044,.045,.035],[-.312,.045,.045,.035],[.029,.045,.045,.035],[.058,.044,.043,.035],[.062,.041,.041,.035]],.82)
 profile(vm,m,[[-.272,.039,.019,-.026],[-.256,.044,.028,-.024],[-.141,.044,.029,-.025],[-.115,.036,.018,-.019],[-.022,.036,.019,-.017],[.044,.034,.028,-.016],[.062,.029,.019,-.008]],.33)
 B(m,0,-.056,-.185,.092,.076,.128).rotation.x=.075
 B(gunmetal,0,-.094,-.188,.099,.013,.131).rotation.x=.075
 B(poly,0,-.118,.014,.068,.181,.093).rotation.x=-.31
 B(rub,0,-.196,.041,.073,.033,.096).rotation.x=-.31
 fieldLine(vm,m,[[0,-.04,-.126],[0,-.074,-.119],[0,-.081,-.08],[0,-.076,-.022],[0,-.047,-.018]],.008,14)
 for(let s of [-1,1]){
  B(dark,.044*s,.038,-.144,.006,.041,.166)
  B(gunmetal,.045*s,.012,-.141,.009,.012,.179)
  B(m,.045*s,.065,-.143,.008,.009,.173)
  mesh(bolt,edge,.048*s,.041,-.157,.004,.024,.13,3)
  mesh(bolt,dark,.051*s,.043,-.14,.002,.005,.081,3)
  B(gunmetal,.046*s,.004,-.148,.013,.01,.158,2).rotation.x=PI/2
  for(let z of [-.255,-.045,.029])fieldScrew(vm,.045*s,-.011,z,.009,s)
  B(gunmetal,.041*s,-.018,.002,.015,.016,.05).rotation.x=.42
  B(m,.045*s,-.045,-.166,.014,.041,.022)
  B(edge,.05*s,-.046,-.168,.008,.032,.011)
  for(let i=0;i<8;i++)B(dark,s*.034,-.092-i*.012,.007+i*.004,.002,.002,.071,0)
 }
 carrierRelease=group(vm,-.049,.014,-.092)
 mesh(carrierRelease,m,0,.003,0,.014,.049,.023,3)
 for(let j=0;j<6;j++)mesh(carrierRelease,edge,-.007,.011+j*.003,0,.002,.001,.024)
 magCatch=group(vm,.047,-.023,-.127)
 mesh(magCatch,gunmetal,0,0,0,.011,.024,.038,3)
 fieldPrint(vm,'A V    //   416',-.046,-.037,-.205,.081,.018,-1)
 fieldPrint(vm,'5.56    A-0148',-.046,-.057,-.205,.073,.014,-1)
 // The removable magazine is a single moving group with a curved spine and stiffening ribs.
 mag=group(vm,0,-.15,-.163)
 let section=(a,b)=>-.024-.009*(1-a)-.044*(1-a)**2+b
 for(let j=0;j<7;j++){
  let f=j/6,z=section(f,0)
  let g=group(mag,0,-.132+j*.039,z);g.rotation.x=.039+.34*(1-f)
  mesh(g,poly,0,0,0,.071,.052,.106,3)
  for(let s of [-1,1])for(let k=-1;k<=1;k++)mesh(g,m,.036*s,0,.031*k,.004,.046,.012,0)
  if(j===0||j===2||j===5)mesh(g,j?rub:dark,0,-.014,0,.079,j?.011:.028,.113,3)
 }
 // Stock, buffer tube, end plate and charging handle
 pipe(gunmetal,.04,.041,.31)
 for(let [z,r,c] of [[.054,.055,m],[.068,.052,dark],[.074,.054,gunmetal],[.091,.048,m]])pipe(c,z,r,.014)
 profile(vm,poly,[[.198,.046,.043,.037],[.21,.056,.051,.035],[.29,.064,.062,.023],[.415,.067,.085,.003],[.459,.067,.092,-.006]],.71)
 profile(vm,rub,[[.392,.04,.046,.004],[.432,.06,.104,-.025],[.455,.064,.107,-.024],[.474,.059,.106,-.024]],.49)
 B(m,0,.079,.001,.062,.014,.149)
 B(dark,0,.084,.068,.117,.027,.029)
 B(gunmetal,0,.09,.067,.113,.016,.028)
 for(let s of [-1,1]){
  B(m,s*.061,.081,.064,.032,.025,.047).rotation.y=s*.19
  for(let i=0;i<5;i++)B(edge,s*(.046+i*.006),.083,.084,.002,.018,.002,0)
 }
 // Slotted handguard, top and side rails, vent shroud, front sight ears.
 pipe(m,-.832,.026,.49);pipe(m,-.977,.019,.173);pipe(gunmetal,-1.016,.027,.067)
 for(let i=0;i<3;i++)pipe(dark,-1.003+i*.016,.028,.006)
 pipe(gunmetal,-.837,.049,.502)
 for(let z of [-.834,-.369,-.355,-.342])pipe(m,z,.054,.012)
 B(m,0,.082,-.398,.062,.021,.865)
 for(let i=0;i<42;i++){
  let z=.019-i*.0205
  if(z<-.262||z>-.023)B(gunmetal,0,.095,z,.063,.009,.012,0)
  if(i%4===0&&i>13)B(edge,0,.099,z,.047,.0012,.0012,0)
 }
 for(let s of [-1,1]){
  B(m,s*.046,.028,-.598,.012,.052,.442)
  for(let i=0;i<23;i++){
   let z=-.381-i*.019
   B(gunmetal,s*.055,.026,z,.011,.055,.011,0)
   if(i%2===0){
    B(dark,s*.036,.069,z,.015,.012,.029).rotation.z=-s*.77
    B(dark,s*.036,.0,z,.013,.012,.029).rotation.z=s*.77
   }
  }
  B(m,.016*s,.09,-.847,.013,.095,.024).rotation.z=s*-.19
  B(gunmetal,.016*s,.137,-.847,.009,.027,.014).rotation.z=-s*.32
 }
 pipe(m,-.864,.041,.036)
 B(dark,0,.124,-.847,.006,.024,.009)
 patrolSight()
}

