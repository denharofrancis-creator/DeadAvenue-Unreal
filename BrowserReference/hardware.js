// Longitudinal profiles follow the part rather than scaling a unit cube.
// Each section is [depth, half width, half height, center height, offset].
function profile(parent,material,rows,power=.65,n=32){
 const pos=[],uv=[],faces=[],signPow=t=>Math.sign(t)*Math.abs(t)**power
 const end=rows.length-1
 const caps=[rows[0],rows[end]].map(([z,x,y,h,l])=>[z,.00005,.00005,h,l])
 const rings=[caps[0],...rows,caps[1]]
 rings.forEach(([z,rx,ry,h=0,l=0],i)=>{
  for(let j=0;j<=n;j++){
   let a=j*PI*2/n
   pos.push(l+rx*signPow(cos(a)),h+ry*signPow(sin(a)),z)
   uv.push((z-rows[0][0])/(rows[end][0]-rows[0][0]),j/n)
   if(i&&j){let q=pos.length/3-1;faces.push(q-n-2,q-n-1,q,q-n-2,q,q-1)}
  }
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals()
 let m=custom(parent,geo,material);m.userData.milled=true;return m
}
function engraved(g,mode,x,y,z,w,h){
 let map=texture('badge'+mode,512,176,(c,W,H)=>{
  c.fillStyle=mode==='warning'?'#efbd54':'#24272a';c.fillRect(0,0,W,H)
  c.fillStyle=mode==='warning'?'#16161a':'#ddddd1'
  c.font='bold 46px monospace';c.fillText(mode==='warning'?' ▲  CAUTION':'  A  •  V     09',9,55)
  for(let i=0;i<4;i++)c.fillRect(24,78+i*19,448-(i%3)*42,8)
 })
 let m=new T.MeshStandardMaterial({map,roughness:.6,metalness:.18})
 let a=mesh(g,m,x,y,z,w,h,1,4);a.userData.label=true;if(x<0)a.rotation.y=-PI/2;return a
}
function holoFrame(parent,mat,w,h,r,z,depth,lip){
 let path=(p,d)=>{
  let x=w-d,y=h-d,k=r-d
  p.moveTo(-x+k,-y);p.lineTo(x-k,-y);p.quadraticCurveTo(x,-y,x,-y+k)
  p.lineTo(x,y-k);p.quadraticCurveTo(x,y,x-k,y);p.lineTo(-x+k,y)
  p.quadraticCurveTo(-x,y,-x,y-k);p.lineTo(-x,-y+k);p.quadraticCurveTo(-x,-y,-x+k,-y);return p
 }
 const shape=path(new T.Shape(),0);shape.holes.push(path(new T.Path(),lip))
 let geo=new T.ExtrudeGeometry(shape,{curveSegments:10,depth,bevelSegments:4,bevelThickness:.0018,bevelSize:.00155})
 let uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*6)
 let o=custom(parent,geo,mat,0,0,z);o.userData.milled=true
}
function reflex(parent){
 let graphite=finish(0x494640),edge=finish(0xb8ae99),matte=finish(0x24272b,'rubber'),alloy=finish(0x817a69)
 let h=group(parent,0,.18,-.072)
 let B=(c,x,y,z,a,b,d,t=3)=>mesh(h,c,x,y,z,a,b,d,t)
 holoFrame(h,alloy,.068,.054,.024,-.058,.095,.0075)
 holoFrame(h,graphite,.065,.052,.024,.036,.006,.0055)
 holoFrame(h,matte,.058,.045,.018,.013,.021,.0065)
 const pane=new T.MeshPhysicalMaterial({color:0xe6b37a,roughness:.19,metalness:.15,transparent:true,opacity:.177,depthWrite:false,clearcoat:1,envMapIntensity:1.4})
 B(pane,0,0,.019,.108,.08,.001,4)
 const mark=new T.MeshBasicMaterial({color:0xff4624,transparent:true,opacity:.84,depthWrite:false})
 let dot=B(mark,0,0,-.053,.0031,.0031,.002,1);dot.name='reticle'
 let ring=custom(h,new T.RingGeometry(.0106,.0115,48),mark,0,0,-.053);ring.userData.arm=true
 profile(h,graphite,[[-.084,.058,.029,-.071],[-.079,.067,.036,-.071],[.059,.068,.035,-.07],[.07,.062,.031,-.07]],.32)
 profile(h,matte,[[.066,.065,.034,-.066],[.072,.066,.034,-.065],[.077,.061,.03,-.065]],.45)
 engraved(h,'warning',-.0702,-.018,-.006,.045,.026)
 for(let s of [-1,1]){
  for(let y of [-.05,-.08]){
   let x=s*.049
   rod(h,graphite,v(x,y,.075),v(x,y,.079),.022)
   rod(h,alloy,v(x,y,.079),v(x,y,.081),.017)
   rod(h,matte,v(x,y,.081),v(x,y,.082),.014)
   B(edge,x,y,.083,.009,.0014,.0017).rotation.z=s*.71
  }
  B(graphite,s*.069,-.088,0,.011,.025,.145)
  B(alloy,s*.022,-.078,.078,.033,.019,.009)
  B(matte,s*.022,-.078,.083,.03,.016,.007)
  B(edge,s*.022,-.078,.087,.012,.001,.001)
  if(s>0)B(edge,s*.022,-.078,.087,.001,.011,.001)
 }
 rod(h,alloy,v(0,-.052,.077),v(0,-.052,.081),.031)
 rod(h,matte,v(0,-.052,.081),v(0,-.052,.086),.027)
 B(edge,0,-.043,.086,.002,.006,.002)
}
function cheekRest(g,id,blue,steel,black,rubber,wood,tan){
 const walnut=id===3
 let c=walnut?wood:id===4?tan:id===6?finish(0x595e44,'paint'):rubber
 let steelEdge=finish(0x807e77)
 profile(g,blue,[[.031,.042,.044,.016],[.042,.053,.053,.018],[.081,.053,.053,.018],[.086,.049,.05,.018],[.195,.048,.047,.018]],.92)
 for(let z of [.082,.091,.106]){
  profile(g,z===.091?steelEdge:blue,[[z,.053,.054,.018],[z+.002,.055,.056,.018],[z+.008,.055,.056,.018],[z+.009,.051,.052,.018]],1,40)
 }
 let y=id===5?.029:walnut?-.008:.009
 profile(g,c,[[.109,.045,.041,.019],[.118,.056,.054,.015],[.133,.059,.06,.011],[.158,.059,.061,y],[.201,.058,.062,y],[.254,.061,.065,y],[.311,.062,.072,y-.006],[.4,.065,.091,y-.027]],.74,40)
 if(!walnut&&id!==1){
  profile(g,id===4?tan:blue,[[.128,.04,.022,.055],[.143,.058,.027,.056],[.16,.064,.031,.055],[.192,.064,.033,.055],[.228,.063,.036,.054],[.346,.065,.039,.054]],.66,40)
  profile(g,black,[[.213,.061,.031,.054],[.22,.065,.037,.054],[.24,.067,.037,.055],[.39,.068,.04,.054]],.75)
  for(let s of [-1,1]){
   mesh(g,steel,s*.052,.013,.113,.023,.03,.066,3)
   rod(g,blue,v(s*.057,.016,.122),v(s*.067,.016,.122),.023)
   rod(g,steelEdge,v(s*.067,.016,.122),v(s*.069,.016,.122),.013)
   for(let j=0;j<12;j++)mesh(g,rubber,s*.059,-.006,.174+j*.009,.007,.021,.005,3).rotation.x=.31
  }
 }
}
function holoScope(g,steel,black){
 for(let j=0;j<3;j++){
  const r=.069-j*.005
  let a=custom(g,new T.TorusGeometry(r,.004,10,48),j===1?steel:black,0,.19,.164+j*.003);a.userData.milled=true
 }
 let lens=new T.MeshPhysicalMaterial({color:0x102128,metalness:.41,roughness:.125,clearcoat:1,envMapIntensity:1.23,iridescence:.45})
 let o=custom(g,new T.SphereGeometry(1,48,22),lens,0,.19,.157)
 o.scale.set(.062,.062,.013);o.userData.milled=o.userData.label=true
}
// Additive view-model motion. None of these offsets feed the hit ray or camera.
const cycleTimes=[.126,.56,.088,.112,.067,.61,.36]
let cycleAge=4,rollState=0,rollSpeed=0,pendingCase=false
function dischargeModel(){
 cycleAge=0
 rollSpeed+=[1.22,-1.63,.82,1.44,-.77,1.87,2.05][w.id]*(1-.53*ads)
 pendingCase=w.id!==6
 if(w.id===1||w.id===5){
  snd(1420,362,.102,.19,'noise',.21)
  snd(3170,476,.13,.176,'noise',.39)
 }
}
function resetModel(){cycleAge=4;rollSpeed=rollState=0;pendingCase=false}
function actionCycle(dt){
 let id=w.id,rate=cycleTimes[id],t=clamp(cycleAge/rate)
 // Exact underdamped angular spring for one time step.
 let h=[17,12,21,16,22,10,11][id],b=h*1.34
 let e=Math.exp(-h*dt),c=cos(b*dt),s=sin(b*dt)
 let a=rollState,u=(rollSpeed+h*a)/b
 rollState=e*(a*c+u*s);rollSpeed=e*b*(u*c-a*s)-h*rollState
 vm.rotation.z+=rollState;vm.rotation.y+=.26*rollState
 let manual=id===1||id===5
 let action=manual?sin(PI*clamp((t-.28)/.62))**2:sin(PI*Math.pow(t,.77))
 if(pendingCase&&t>=(manual?.48:.18)){
  pendingCase=false
  shedPart(false)
 }
 if(id===0){
  let open=(!w.ammo||reloadPlan?.empty&&!reloadPlan.racked)&&!reloadPlan?.racked
  slide.position.z=.062*(open&&t>.39?1:action)
 }else{
  slide.position.z=id===1?.1*action:0
  if(id===1)hands[0].position.z+=slide.position.z
  if(bolt){
   bolt.position.z=(id===5?.103:.066)*action
   bolt.rotation.z=id===5?-.52*Math.sqrt(action):0
  }
 }
 cycleAge+=dt
}
let looseParts=[]
const ejectionPool=[]
function shedPart(dropped){
 let i=w.id,kind=dropped?'mag'+i:i===1?'red':i===0?'short':'long'
 let item=ejectionPool.find(o=>o.kind===kind&&!o.active)
 if(!item){
  let g=group(scene),brass=finish(0xd6a555),rim=finish(0xe3ba69),alloy=finish(0x424549)
  if(dropped){
   let len=i===0?.136:.193
   mesh(g,alloy,0,0,0,.044,len,.071,3)
   mesh(g,finish(0x252629,'rubber'),0,-len*.5,0,.049,.014,.08,3)
   for(let j=-1;j<=1;j++)mesh(g,finish(0x303136),0,0,.017*j,.047,len*.77,.008,3)
   batchFixedParts(g)
  }else{
   let d=i===1?.025:.015,l=i===1?.064:i===0?.023:.046
   mesh(g,i===1?finish(0xa6270e,'paint'):brass,0,0,0,d,l,d,2)
   mesh(g,rim,0,-l*.46,0,d*1.1,l*.15,d*1.1,2)
   mesh(g,alloy,0,l*.504,0,d*.84,.001,d*.84,2)
   mesh(g,alloy,0,-l*.55,0,d*.41,.001,d*.41,2)
  }
  g.traverse(o=>o.castShadow=o.receiveShadow=false)
  item={g,kind};ejectionPool.push(item)
 }
 let g=item.g
 g.visible=true;item.active=true;item.age=0;item.dropped=dropped;item.contacts=0
 g.position.copy(dropped?mag.getWorldPosition(v()):vm.localToWorld(v(.069,.042,i===0?-.063:-.097)))
 g.quaternion.copy(camera.quaternion)
 item.velocity=(dropped?v(-.39,-1.17,.073):v(2.06,1.68,-.23)).applyQuaternion(camera.quaternion)
 item.spin=dropped?v(4,1,3):v(18,-6,7)
 looseParts.push(item)
}
function stepParts(dt){
 for(let j=looseParts.length-1;j>=0;j--){
  const item=looseParts[j],{g,velocity,spin,dropped}=item
  item.age+=dt
  if(item.age>1.67){
   g.visible=item.active=false;looseParts.splice(j,1);continue
  }
  for(let left=dt;left>0;left-=1/120){
   let step=Math.min(left,1/120)
   velocity.y-=9.8*step;velocity.multiplyScalar(Math.exp(-.1*step))
   g.position.addScaledVector(velocity,step)
   let floor=floorAt(g.position.x,g.position.z)+(dropped?.024:.011)
   if(g.position.y<=floor&&velocity.y<0){
    g.position.y=floor
    if(item.contacts===0)snd(dropped?810:4090,dropped?116:2200,.091,dropped?.11:.046,dropped?'noise':'triangle',0,g.position)
    item.contacts++
    velocity.y*=dropped?-.09:-.16;velocity.x*=.59;velocity.z*=.59
    spin.multiplyScalar(.52)
    if(item.contacts>1)g.rotation.z=smooth(g.rotation.z,PI/2,.32)
   }
   g.rotation.x+=spin.x*step;g.rotation.y+=spin.y*step;g.rotation.z+=spin.z*step
  }
 }
}
