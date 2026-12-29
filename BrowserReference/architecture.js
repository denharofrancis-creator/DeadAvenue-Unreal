// East Ward. Facades use metres and face local +Z. Their IDs match the existing collision ledger.
import lots from './district-plan.json'
let ward
function districtSeed(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function shopAtlas(){
 const codes=new Map(),t=canvasTexture(2048,2048,()=>{}),c=t.image.getContext('2d'),roll=districtSeed(909)
 const mat=new T.MeshBasicMaterial({map:t})
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 panel;\n'+s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec2 cardUV=panel.y>.5?vec2(uv.y,1.-uv.x):uv;
   vMapUv=(vec2(mod(panel.x,4.),15.-floor(panel.x*.25))+.012+.976*cardUV)/vec2(4.,16.);
  `)
 }
 function paint(str,col,style='sign'){
  let k=str+col+style
  if(codes.has(k))return codes.get(k)
  let i=codes.size
  if(i>=64)throw Error('Sign atlas full')
  let vert=style==='blade',paper=style==='paper'
  codes.set(k,i)
  c.save();c.translate(i%4*512,Math.floor(i/4)*128)
  c.beginPath();c.rect(0,0,512,128);c.clip()
  if(vert){c.translate(512,0);c.rotate(PI/2)}
  let W=vert?128:512,H=vert?512:128
  c.fillStyle=paper?'#d5c8ad':'#0c1015';c.fillRect(0,0,W,H)
  c.strokeStyle=col;c.lineWidth=2;c.strokeRect(10,9,W-20,H-18)
  c.textAlign='center';c.textBaseline='middle'
  if(vert){
   c.strokeRect(16,14,W-32,H-28)
   c.shadowColor=col;c.shadowBlur=15
   let h=Math.min(111,459/str.length)
   c.font=h*.96+'px f0';c.lineWidth=5
   ;[...str].forEach((ch,j)=>{let y=252+(j-(str.length-1)/2)*h
    c.strokeStyle=col;c.strokeText(ch,64,y,76);c.lineWidth=2;c.strokeStyle='#ffede0';c.strokeText(ch,64,y,76);c.lineWidth=5})
  }else if(paper){
   c.fillStyle=col;c.fillRect(11,9,490,47);c.fillStyle='#fce4c8';c.font='42px f0';c.fillText(str,256,32,472)
   c.fillStyle='#1c1e1c';c.font='23px f1';c.fillText(str==='MISSING'?'HAVE YOU SEEN HER?     555   0184':'ZONE   04     /     RESTRICTED   ACCESS',256,74,470)
   for(let j=0;j<4;j++)c.fillRect(34,91+j*5,390+roll()*65,3)
  }else{
   c.shadowColor=col;c.shadowBlur=11;c.fillStyle=col
   c.font=(style==='classic'?'bold 74px Georgia':'83px f1')
   let word=str.split('').join(style==='classic'?' ':' ')
   c.fillText(word,256,59,454)
   c.shadowBlur=4;c.fillStyle='#fff4dc';c.fillText(word,256,59,454)
   c.fillStyle=col;c.fillRect(32,104,448,2)
  }
  for(let j=0;j<1590;j++){
   c.fillStyle=roll()<.2?'#ffdfc32b':'#14131262'
   c.fillRect(roll()*W,roll()*H,roll()*4,.5+roll()**5*11)
  }
  c.restore();t.needsUpdate=true;return i
 }
 return {mat,paint,codes}
}
function upperRooms(){
 // Opaque glazing for upper stories. Project an interior wall behind the window,
 // with angle-dependent reveals, recessed blinds, drapes and silhouettes.
 const m=new T.MeshStandardMaterial({roughness:.23,metalness:.48})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 win; varying vec3 viewInBay; varying float id;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    win=uv;
    vec3 center=instanceMatrix[3].xyz;
    vec3 eye=cameraPosition-(instanceMatrix*vec4(position,1.)).xyz;
    vec3 ax=normalize(instanceMatrix[0].xyz);
    viewInBay=vec3(dot(eye,ax),eye.y,dot(eye,normalize(instanceMatrix[2].xyz)));
    id=fract(dot(center,vec3(.831,.32871,.641)));
  `)
  s.fragmentShader='varying vec2 win; varying vec3 viewInBay; varying float id;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 back=win-viewInBay.xy/max(1.,viewInBay.z)*.48;
    float opening=smoothstep(.0,.07,min(min(win.x,1.-win.x),min(win.y,1.-win.y)));
    float inRoom=1.-smoothstep(.43,.51,max(abs(back.x-.5),abs(back.y-.5)));
    float blinds=step(.51+id*.65,win.y)*(.67+.26*sin(win.y*128.));
    float drape=step(.31+id*.18,abs(win.x-.5))*(.66+.21*sin(win.x*95.));
    float stain=fract(sin(dot(floor(win*vec2(82.,10.))+id,vec2(12.9898,78.233)))*314.71);
    float furniture=step(back.y,.27)*step(.37,fract(back.x*1.27+id));
    float msk=(.18+.82*opening)*(1.-blinds)*(1.-drape)*(1.-.83*furniture);
    vec3 room=diffuseColor.rgb*(.67+.42*stain)*(.11+.89*inRoom)*msk;
    diffuseColor.rgb=vec3(.038,.074,.093)*opening*(.51+.42*stain+.42*id);
  `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=room*1.7;')
 }
 return m
}
function buildWard(){
 const root=new T.Group(),cells=[],batches=new Map(),sign=shopAtlas(),nodes=[],lanterns=[],roofWater=[],burning=[]
 let D={root,cells,batches,lanterns,burning,nodes,roofWater,sign,last:v(999),solo:-1,changed:true}
 const kit={
  distant:skylineSkin(),
  brick:scanned('brick',4,0xfffafa,.95,1.1,'masonry'),
  stone:scanned('concrete',2.7,0xffffff,.89,.74,'masonry'),
  iron:scanned('rust',2.1,0xf4f1ee,.75,.67,'masonry'),
  enamel:finish(0xffffff,'paint'), timber:finish(0xf3d9aa,'wood'),room:upperRooms(),sign:sign.mat,
  glass:new T.MeshStandardMaterial({transparent:true,opacity:.25,depthWrite:false,normalMap:finish(0xffffff,'paint').normalMap,normalScale:new T.Vector2(.18,.18),roughnessMap:finish(0xffffff,'paint').roughnessMap,roughness:.41,metalness:.47,envMapIntensity:2.2}),
  lit:new T.MeshBasicMaterial(),dull:new T.MeshStandardMaterial({roughness:.72}),
  bulb:new T.MeshBasicMaterial({color:new T.Color(3.1,3.1,3.1)}),
  halo:new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.35}),
 }
 const shapes=[geos[0],geos[4],new T.CylinderGeometry(.5,.5,1,9),new T.ConeGeometry(.5,1,14),geos[5]]
 let base=new T.Matrix4(),obj=new T.Object3D(),col=new T.Color(),cell
 function section(index,face,x,y,z,yaw,W,h){
  base.makeRotationY(yaw);base.setPosition(x,y,z)
  cell={index,face,center:v(x,y+h*.5,z),position:v(x,y,z),normal:v(sin(yaw),0,cos(yaw)),axis:v(cos(yaw),0,-sin(yaw)),W,h,level:-1,seg:new Map(),surfaces:[],bounds:new T.Sphere(v(x,y+h*.5,z),Math.hypot(W,h)*.5+3.6)}
  cells.push(cell);return cell
 }
 function pt(x,y,z){return v(x,y,z).applyMatrix4(base)}
 // Tier 0 is fine detail. Tier 2 spans the street. Tier 3 uses a solid silhouette.
 function part(k,c,x,y,z,w,h,d,l=2,shape=0,rz=0,ry=0,rx=0,key=0){
  const shadow=l>=2&&shape===0&&d>.15&&w>.19&&h>.12&&(l===4||d>.62||h>3.1||y<4.4)&&['brick','stone','iron','enamel'].includes(k)
  let id=k+':'+shape+':'+(+shadow)
  if(!batches.has(id))batches.set(id,{material:kit[k],shape,shadow,count:0,segments:[],k})
  let batch=batches.get(id),slot=id+'/'+l
  if(!cell.seg.has(slot)){
   let chunk={cell,l,data:[],batch};cell.seg.set(slot,chunk);batch.segments.push(chunk)
  }
  let chunk=cell.seg.get(slot)
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix();obj.matrix.premultiply(base)
  let offset=chunk.data.length
  chunk.data.push(...obj.matrix.elements,...col.set(c).toArray(),key,+!!(k==='sign'&&h>w))
  batch.count++
  return {chunk,offset}
 }
 function panel(text,color,x,y,z,w,h,style='sign',ry=0,l=2,power=0xffffff){
  part('sign',power,x,y,z,w,h,1,l,1,0,ry,0,sign.paint(text,color,style))
 }
 function halo(x,y,z,c,w,h=w,ry=0){part('halo',c,x,y,z,w,h,1,2,1,0,ry)}
 function register(x,y,z,w,h,type,ref=null){
  let face={x,y,z,w,h,type,ref,center:pt(x,y,z),cell,broken:false}
  cell.surfaces.push(face);nodes.push(face);return face
 }
 function lamp(x,y,z,c,f){lanterns.push({point:pt(x,y,z),c,f})}
 function pipe(x1,y1,z1,x2,y2,z2,r,c=0x4c4940,l=1){
  let x=x2-x1,y=y2-y1,z=z2-z1,dist=Math.hypot(x,y,z)
  part('iron',c,x1+x*.5,y1+y*.5,z1+z*.5,r,dist,r,l,0,0,Math.atan2(x,z),Math.acos(y/dist))
 }
 const chalk=0xffebcc,soot=0x443e39,bronze=0x997849,iron=0x555e64,coal=0x182028
 const colours={hotel:0xbc644b,brick:0xc88661,mart:0xb69972,diner:0xe4ded2,warehouse:0xc06e44,bank:0xe1d6ba,pharmacy:0xd8ffef,garage:0xaba8a0,office:0x6e8797,police:0x9b9690,hospital:0xbbcccb,tower:0x818491}
 for(let [index,[kind,block,X,Z,W,L,bearing,floors,bays,H,damage,name,blade]] of lots.entries()){
  let rnd=districtSeed(86541+index*341),hotel=kind==='hotel',rx=kind==='pharmacy',hero=index<2,glass=kind==='office'||kind==='hospital',parking=kind==='garage',deco=hotel||kind==='bank'||kind==='police'
  let skin=['brick','hotel','mart','warehouse'].includes(kind)?'brick':'stone',wallColor=colours[kind],trim=deco?chalk:glass?0x98acb1:0xd4d5cd
  let A=bearing*PI/2,top=4.4+floors*H,front=bearing%2?L:W,depth=bearing%2?W:L
  let neon=kind==='hospital'?'#ff4933':rx||glass||kind==='mart'?'#21ffce':deco&&!hotel?'#efcf89':'#ff371d'
  let door=Math.floor((bays-1)/2)
  for(let face=0;face<4;face++){
   let angle=A+face*PI/2,span=face%2?depth:front,back=face%2?front:depth
   if(!hero&&block>=6&&face!==0)continue
   if(!hero&&face===2&&[4,5].includes(block))continue
   let side=face!==0,count=side?Math.max(2,Math.round(span*bays/front)):bays,u=span/count,x0=-span/2
   let facade=section(index,face,X+sin(angle)*back/2,0,Z+cos(angle)*back/2,angle,span,top)
   facade.block=block;facade.material=skin
   let pale=skin==='stone'?wallColor:trim
   part(skin,wallColor,0,top/2+2,-2.28,span-1.14,top-4,.32,4)
   part('distant',wallColor,0,top/2,-.3,span,top,.56,5)
   // A continuous foundation, a spandrel and a deep cornice make each storey legible.
   part('stone',pale,0,.12,-.09,span,.24,.33)
   part('stone',trim,0,3.82,-.16,span,1.16,.37)
   for(let [y,r,h] of [[3.25,.11,.11],[4.21,.38,.18],[4.38,.21,.14],[top-.12,.24,.23],[top+.15,.41,.26],[top+.51,.21,.52],[top+.8,.3,.1]]){
    part('stone',trim,0,y,-.11,span+r,h,r+.23)
   }
   if(!side&&rx)for(let i=-3;i<=3;i++)part('enamel',0x266157,i*2,3.78,.044,1.98,1.06,.19)
   if(kind==='tower'||kind==='brick')for(let i=1;i<=floors;i++){
    let w=u*1.76,x=span*.25,y=4.5+(i-1)*H
    part('stone',trim,x,y,.66,w,.18,1.44,2)
    part('iron',iron,x,y+.95,1.29,w,.086,.086,1)
    for(let a=-6;a<=6;a++)part('iron',0x444c4b,x+w*a/12,y+.51,1.29,.047,.96,.053,1)
   }
   for(let j=0;j<=count;j++){
    let x=x0+j*u
    if(j===0||j===count)x+=j===0?.16:-.16
    part('stone',pale,x,1.7,-.15,.38,3.16,.58)
    part('stone',trim,x,.41,-.06,.51,.63,.54,1)
    part('stone',trim,x,3,-.07,.51,.34,.52,1)
    if(deco){
     part('stone',trim,x,top/2+2.14,.015,.29,top-4,.27)
     for(let k of [-1,1])part('stone',pale,x+k*.083,top/2+2.14,.161,.038,top-4,.11,1)
     part('stone',chalk,x,top+.36,.066,.46,1.44,.53)
     part('stone',chalk,x,top+1.17,.066,.28,.18,.35,1)
    }
   }
   for(let j=0;j<count;j++){
    let x=x0+u*(j+.5),w=u-.34,isDoor=side?j===1:j===door
    store(x,w,j,isDoor)
    for(let f=0;f<floors;f++)upper(x,u,j,f)
   }
   if(!side)marquee()
   services()

   function upper(x,u,j,f){
    const y=4.4+H*f,h=glass||parking?H-.57:H*.61,baseHeight=parking?.43:glass?.32:.64,cy=y+baseHeight+h*.5
    let opening=u*(glass?.9:parking?.87:hotel?.58:.65),pier=(u-opening)*.5
    let injury=side?0:Math.abs(j-(hotel?5:Math.floor(count*.65)))+Math.abs(f-(hotel?2:1))
    let ruin=!side&&damage>=3&&injury<(damage===4?2.4:1.3)
    let blaze=ruin&&(injury===0||(injury===1&&f===1&&hotel))
    let dark=ruin||rnd()<.04*damage,body=ruin?soot:wallColor
    // Window bays have full jamb depth. A cutaway bay terminates in a recessed room and slab.
    part(skin,body,x,y+baseHeight/2,-.17,u,baseHeight,.36)
    if(!ruin||injury>0)part(skin,body,x,cy+h/2+(H-h-baseHeight)/2,-.17,u,H-h-baseHeight,.36)
    for(let s of [-1,1]){
     let px=x+s*(opening+pier)*.5
     if(!ruin||injury>0)part(skin,body,px,cy,-.17,pier,h,.36)
     else part('iron',soot,x+s*(u-.22)*.5,cy,-.33,.18,H,.22)
    }
    if(!deco)part('stone',glass?0x78939b:trim,x,y+.08,0,u,.15,.29,1)
    if(ruin||parking){
     part('dull',0x141719,x,cy,-1.8,u,H,.18)
     part('stone',soot,x,y+.04,-.94,u,.23,2.08)
     part('stone',iron,x,y+H-.07,-.94,u,.14,1.88,1)
     if(parking&&!ruin){
      for(let i=0;i<3;i++)part('iron',iron,x,y+.62+i*.22,.04,u,.058,.065,1)
      if(rnd()<.47)part('lit',0xafded3,x,cy+.65,-1.32,1.33,.045,.09)
     }else{
      for(let i=0;i<12;i++){
       let dx=(rnd()-.5)*(u-.22)
       part('stone',i%3?soot:0x928976,x+dx,y+.45,-.02,.21+rnd()*.43,rnd()*.79,.64,1,4,rnd()*3)
       if(i%2)pipe(x+dx,y+.3,0,x+dx+rnd()*.41,y+.73+rnd(),.26,.028,iron,1)
      }
      part('iron',0x4f3932,x,cy+.23,-.14,u*1.11,.099,.151,1,0,.53)
      if(blaze){
       part('lit',0xff6721,x,cy,-1.1,u-.2,h,.08)
       for(let j=-1;j<=1;j++)part('dull',soot,x+j*.64,cy,-.63,.114,h,.15,1,0,rnd()*.22)
       burning.push(pt(x,y+.62,.38));halo(x,cy,.56,0xff4e12,7)
      }
     }
     return
    }
    if(hotel&&j===2&&f===1)dark=false
    let color=dark?0x000000:rnd()<.27?(rnd()<.66?0xfdbc75:0x7fa4ad):0x10212b
    part('dull',0x161921,x,cy,-.51,opening+.06,h+.08,.17)
    let r=part('room',color,x,cy,-.146,opening+.015,h+.012,1,2,1)
    register(x,cy,-.146,opening,h,'glass',r)
    part('stone',dark?0x706457:trim,x,y+baseHeight-.052,.015,opening+.26,.11,.41,1)
    part('stone',dark?soot:trim,x,cy+h/2+.085,.015,opening+.27,.17,.28,1)
    if(deco){
     part('stone',pale,x,cy+h/2+.14,.09,.23,.32,.23,1)
     for(let i=-2;i<3;i++)part('stone',trim,x+i*.28,y+.29,.027,.16,.28,.084,0)
    }
    for(let m of (glass?[-.31,.31]:[0]))part('enamel',coal,x+m*opening,cy,-.108,.062,h,.074,1)
    part('enamel',coal,x,cy+.15,-.103,opening,.057,.072,1)
    for(let i of [-1,1])part('enamel',iron,x+i*opening*.48,cy,-.119,.08,h,.088,0)
    if(dark&&rnd()<.63)part('timber',0xa29b83,x,cy-.15,.025,opening+.19,.19,.073,1,0,.34-rnd()*.78)
    else if(!glass&&rnd()<.14){
     part('enamel',0xa5a394,x-.21,cy-h*.4,.14,.82,.41,.61,1)
     for(let i=0;i<5;i++)part('iron',coal,x-.28,cy-h*.4-.13+i*.058,.456,.55,.033,.031,0)
    }
   }
   function store(x,w,j,doorway){
    let sealed=!doorway&&(parking||kind==='warehouse'||side&&j%3===0||!side&&j===0&&damage>1)
    let c=deco?bronze:iron,bright=!sealed&&(!side||j%2===0),t=rx?0x66ecd5:hotel?0xffad56:0xa6b7bd
    part('dull',0x0a1216,x,1.63,-1.94,w+.16,3.26,.23)
    part('stone',soot,x,.12,-.97,w,.18,1.96)
    part('dull',coal,x,3.21,-.97,w,.16,1.96,1)
    for(let s of [-1,1]){
     part('dull',0x383732,x+s*w*.486,1.62,-1.04,.13,3.2,1.98)
     part('enamel',c,x+s*w*.48,1.63,-.05,.11,3.14,.136,1)
    }
    if(sealed){
     part('iron',0xb6a69b,x,1.59,-.093,w,3.18,.086)
     for(let i=0;i<24;i++)part('enamel',0x4c545b,x,.28+i*.119,-.024,w,.025,.052,0)
     register(x,1.59,-.018,w,3.18,'metal')
     panel(['QUARANTINE','KEEP CLEAR','EVACUATE','SEALED'][j%4],'#9e2818',x+(j%3-1)*.49,1.35+(j%3)*.17,.021,1.1,.53,'paper',0,1,0xc7bbaa)
     if(j%3===0)for(let off of [-1,1]){
      part('enamel',0xafa474,x+off*w*.22,.98,.036,w*.48,.11,.02,1,0,off*.33)
     }
     return
    }
    let floor=doorway?.22:.57,z=doorway?-.296:-.085
    if(!doorway)part('stone',trim,x,.35,-.17,w,.44,.43)
    for(let y of [floor,2.62,3.17])part('enamel',c,x,y,z+.024,w,.09,.11)
    for(let i of [-1,0,1])part('enamel',c,x+w*.299*i,2.92,z+.021,.052,.52,.092,1)
    part('enamel',c,x,1.66,z+.045,.09,2.95,.085)
    if(doorway)for(let i of [-1,1]){
     part('enamel',c,x+i*.17,1.34,z+.164,.045,.57,.052,0)
     for(let s of [-1,1])part('enamel',c,x+i*.17,1.34+.25*s,z+.106,.045,.048,.12,0)
    }
    if(bright){
     part('lit',t,x,2.94,-1.48,w*.66,.052,.19)
     part('lit',hotel?0x5b3824:rx?0x1d4447:0x273036,x,1.62,-1.76,w,3.18,.05)
     halo(x,2.88,-1.35,t,2.66,.9)
    }
    if(!doorway&&(!side||rx))fittings(x,w,j,t)
    for(let i of [-1,1]){
     let px=x+w*.24*i
     if((j===count-1||j===1)&&damage>=2&&i===1&&!doorway){
      for(let k of [-1,1]){
       part('timber',0xa68a6d,px,1.24+k*.36,.06,w*.59,.18,.078,1,0,k*.37)
       register(px,1.24+k*.36,.105,w*.59,.186,'wood')
      }
     }else{
      let ref=part('glass',0x668c94,px,(floor+3.16)*.5,z,w*.466,3.16-floor,1,1,1)
      register(px,(floor+3.16)*.5,z,w*.466,3.16-floor,'glass',ref)
     }
    }
    if(doorway){
     panel('CLOSED','#f44424',x+w*.245,1.64,z+.022,.62,.21,'sign',0,0)
     panel('MISSING','#941d20',x-w*.221,1.28,z+.02,.55,.35,'paper',0,0,0xaca596)
    }
   }
   function shopDetails(x,w,j){
    if(hotel){
     if(j===1||j===2){
      for(let i of [-1,1]){
       part('enamel',0x773931,x+i*.53,.85,-.85,.86,.47,.77,1)
       part('enamel',0x794736,x+i*.53,1.38,-1.14,.89,.81,.24,1)
      }
      part('timber',0xc8b183,x,1.2,-.67,.61,.07,.61,1,2)
      part('lit',0xffc881,x,2.43,-1.26,.85,.15,.85,1,2)
      halo(x,2.39,-.89,0xffae61,1.25)
      return true
     }
     if(j===count-2||j===count-1){
      for(let i=0;i<12;i++)part('enamel',i%2?0x995443:0x562c26,x+(i-5.5)*w*.073,1.71,-.48,.21,2.39,.19,1,2)
      return true
     }
    }
    if(kind==='diner'||kind==='bank'||kind==='police'||kind==='tower'||kind==='office'){
     part('timber',bronze,x,1.1,-1.16,w*.79,.11,.58,1)
     for(let i of [-1,1]){
      part('enamel',iron,x+i*w*.29,.62,-1.13,.07,1,.12,1)
      if(kind==='diner'){
       part('timber',bronze,x+i*w*.22,.64,-.54,.13,.84,.13,1,2)
       part('enamel',0xb0240c,x+i*w*.22,1.02,-.54,.39,.15,.39,1,2)
       part('lit',0xffb564,x+i*w*.22,2.36,-.97,.43,.32,.43,1,3)
      }else{
       part('enamel',coal,x+i*w*.22,1.54,-1.22,.61,.42,.09,1)
       part('enamel',iron,x+i*w*.22,1.28,-1.22,.08,.29,.09,1)
       if(j%2)part('lit',0x51a195,x+i*w*.22,1.54,-1.165,.55,.35,.015,1)
      }
     }
     if(kind==='police'||kind==='bank')for(let i=-6;i<=6;i++)part('iron',iron,x+w*.072*i,1.61,-.025,.04,2.84,.041,1)
     return true
    }
    if(kind==='hospital'){
     part('enamel',0x47787f,x,1.15,-1.12,1.99,.21,.67,1)
     for(let s of [-1,1]){
      part('enamel',iron,x+s*.78,.67,-1.1,.068,1,.62,1)
      part('enamel',iron,x+s*.94,1.26,-1.1,.068,.75,.62,1)
     }
     part('enamel',0xbab9a4,x+.71,1.33,-1.12,.41,.17,.51,1)
     return true
    }
    if(kind==='brick'){
     for(let i=0;i<14;i++)part('enamel',i%4?0x948b7f:0x636464,x,2.84-.117*i,-.27,w*.96,.083,.085,1,0,.021)
     return true
    }
    return false
   }
   function fittings(x,w,j,t){
    if(shopDetails(x,w,j))return
    part('enamel',deco?0x694638:0x5f7279,x,.7,-.99,w*.78,.85,.46,1)
    part('stone',0xdacfb7,x,1.14,-.92,w*.81,.075,.65,1)
    if(hotel){
     for(let s of [-1,1]){
      let dx=x+s*w*.33
      part('timber',0x825445,dx,1.61,-1.34,.21,2.51,.29,1)
      part('enamel',bronze,dx,1.64,-.76,.045,.83,.043,1)
      part('lit',0xfdb156,dx,1.98,-.76,.36,.38,.36,1,2)
      halo(dx,1.95,-.56,0xffac62,1.38)
     }
     let n=w*.47
     part('timber',0x947248,x,1.99,-1.44,n,1.12,.06,1)
     part('lit',0x3a2923,x,1.99,-1.38,n-.12,1,.04,1)
     for(let a=0;a<4;a++)for(let b=0;b<5;b++)part('enamel',0x97774d,x+(b-2)*n*.148,1.68+a*.21,-1.33,n*.11,.17,.081,0)
     if(j===door+1)panel('RECEPTION','#d69a4c',x,1.34,-.64,1.01,.24,'classic',0,1)
    }else{
     for(let y=1.22;y<2.64;y+=.4){
      part('enamel',0xa8aaa2,x,y,-1.36,w*.81,.056,.4,1)
      for(let i=0;i<8;i++)if(rnd()>.14)part('lit',[0x958976,0x884826,0x5c6473,0x365958][~~(rnd()*4)],x+w*(i-3.5)*.095,y+.14,-1.34,w*.068,.12+rnd()*.18,.154,0)
     }
    }
   }
   function marquee(){
    let x=rx?0:x0+(door+.55)*u,w=Math.min(span*.73,rx?8.48:9.2),c=hotel?0xffb450:0x74e8da
    part('enamel',hotel?0x26423c:0x34484c,x,3.55,.94,w,1.01,2.14)
    for(let k of [-1,1]){
     part('enamel',bronze,x,3.55+k*.51,1,w+.13,.074,2.21,1)
     pipe(x+k*w*.43,4.73,.11,x+k*w*.43,3.96,1.92,.057,bronze)
    }
    panel(name,neon,x,3.55,2.028,w-.08,.92,hotel?'classic':'sign',0,2)
    for(let i=0;i<28;i++)for(let k of [-1,1])part('bulb',c,x+(i-13.5)*(w-.2)/27,3.56+k*.48,2.112,.052,.049,.058,1)
    for(let i=-2;i<=2;i++){
     part('bulb',c,x+i*w*.19,3.001,1.58,.16,.04,.15,1,2)
     halo(x+i*w*.19,3,2.16,c,2.25,1.42)
    }
    lamp(x,2.83,1.44,c,16)
    roofWater.push([pt(x,3,2.09),w,angle])
    if(kind==='hospital'){
     for(let s of [-1,1]){
      let x=s*(span*.5-2.17)
      for(let j=0;j<2;j++)part('bulb',0xff1508,x,6.33,.48,j?2.16:.62,j?.62:2.16,.22)
      halo(x,6.35,.72,0xff0d03,5)
      part('enamel',0x6d0704,x,6.33,.16,2.68,2.68,.32)
     }
    }
    if(rx){
     let cx=-span*.388,cy=6.3,cz=1.62
     for(let off of [-.65,.65])pipe(cx,cy+off,.17,cx,cy+off,cz,.089)
     for(let j=0;j<2;j++){
      part('enamel',0x216a60,cx,cy,cz,.4,j?.81:2.45,j?2.45:.81)
      for(let s of [-1,1]){
       part('bulb',0x22ffb9,cx+.216*s,cy,cz,.032,j?.63:2.28,j?2.28:.63)
       halo(cx+.24*s,cy,cz,0x16ffc4,4.19,4.19,s*PI/2)
      }
     }
     lamp(cx,cy,1,0x2affbd,42)
     for(let s of [-1,1]){
      part('enamel',0x12665f,s*5.59,3.59,.089,2.59,.99,.41)
      panel(s>0?'OPEN 24H':'RX  /  04','#39efb2',s*5.59,3.59,.301,2.52,.69)
     }
     for(let j=0;j<floors;j++){
      let yy=4.52+j*H
      part('enamel',0x4d9892,0,yy,.13,span,.26,.29)
      for(let t of [-1,1])part('enamel',0xb2cdc9,0,yy+.141*t,.16,span,.034,.31,1)
     }
     return
    }
    if(!blade)return
    let bx=hotel?span*.421:-span*.411,by=hotel?8.59:7.14,bh=hotel?8.11:5.13,bw=hotel?1.69:1.42
    for(let i of [-1,1]){
     part('iron',iron,bx,by+i*bh*.42,1.14,.16,.15,2.26)
     pipe(bx,by+i*bh*.42,.069,bx,by+i*(bh*.42-.7),1.15,.075)
    }
    part('enamel',coal,bx,by,1.91,.46,bh,bw)
    for(let s of [-1,1]){
     panel(blade,neon,bx+s*.24,by,1.91,bw-.06,bh-.04,'blade',s*PI/2)
     halo(bx+s*.31,by,1.91,neon,4.01,bh*1.28,s*PI/2)
     part('bulb',neon,bx+s*.16,by,1.93+bw/2,.045,bh-.1,.044)
    }
    lamp(bx,by,1,neon,34)
   }
   function services(){
    let x=x0+u*.98
    part('iron',0x757568,x,top/2,.22,.125,top,.125,1,2)
    for(let i=.5;i<top;i+=1.55)part('iron',iron,x,i,.162,.17,.082,.3,0)
    for(let i=0;i<2;i++)part('iron',iron,x+.26+i*.26,1.28,.194,.24,.36,.22,0)
    if(span>7){
     for(let r=0;r<2;r++){
      let s=span*.5-.8
      let cy=t=>6.4+.34*r-(1-t)*.58-(.45+.34*r)*sin(PI*t)
      for(let j=0;j<9;j++)pipe(s*(j/4.5-1),cy(j/9),.42,s*((j+1)/4.5-1),cy((j+1)/9),.42,.037,coal,1)
     }
     let dx=span*.5-.8
     part('iron',0x7e8b82,dx,1.71,.22,.58,.78,.19,1)
     for(let j of [-1,1])pipe(dx+.12*j,1.73,.175,dx+.12*j,6.59,.174,.053,0x757068,1)
     for(let i=0;i<5;i++)part('iron',coal,dx,1.54+i*.06,.32,.31,.023,.034,0)
     if(!side)panel(String(316+index*12),'#ffc169',dx,2.41,.291,.69,.28,'classic',0,1)
    }
    if(count<4||glass||parking||rx)return
    x=x0+u*2
    for(let f=0;f<floors;f++){
     let y=4.63+f*H
     part('iron',iron,x,y,.77,4.66,.116,1.52)
     for(let s of [-1,1])pipe(x+s*2.14,y-1.2,.03,x+s*2.14,y,1.38,.082)
     part('iron',iron,x,y+.97,1.5,4.66,.072,.077,1)
     for(let i=0;i<16;i++)part('iron',iron,x-2.26+i*.3,y+.45,1.49,.031,.99,.037,1)
     if(f+1===floors)break
     let s=f%2?1:-1
     for(let z of [.41,1.05]){
      pipe(x-s*1.68,y,z,x+s*1.68,y+H,z,.096)
      pipe(x-s*1.68,y+.84,z,x+s*1.68,y+.84+H,z,.044)
     }
     for(let i=0;i<14;i++){
      let a=i/14
      part('iron',iron,x+s*3.36*(a-.5),y+H*a,.73,.263,.043,.69,1)
      if(i%3===0)part('iron',iron,x+s*3.36*(a-.5),y+H*a+.4,1.05,.046,.86,.046,0)
     }
    }
   }
  }
  section(index,4,X,top,Z,A,front,1)
  part('stone',0x706965,0,-.15,0,front,.29,depth,3)
  part('iron',iron,1.4,1,0,2.67,2,2.28,3)
  if(index%2||index<2){
   let runX=front*.217
   for(let j=-1;j<=1;j++){
    let x=runX+j*1.58
    part('enamel',0x7e9a9f,x,.64,.15,1.49,1.23,1.62,2)
    part('iron',coal,x,1.31,.15,1.23,.1,1.21,2,2)
    for(let k=0;k<6;k++)part('iron',iron,x,.27+k*.15,1,1.24,.065,.077,1)
   }
  }
  if(glass||rx||index%3===0){
   let x=front*.33
   part('iron',iron,x,3.35,-.7,.094,6.7,.094,3)
   for(let j=1;j<4;j++)part('iron',iron,x,j+2.41,-.7,2-.26*j,.065,.079,2)
   part('bulb',0xff2a18,x,6.75,-.7,.18,.187,.18,3)
   halo(x,6.74,-.69,0xff3311,1.3)
  }
  if(hotel){
   for(let x of [-1,1])for(let z of [-1,1])part('iron',iron,-6+x,1.32,z,.13,2.65,.13,3)
   part('timber',0x96856f,-6,4.22,0,3.57,3.75,3.57,3,2)
   part('iron',iron,-6,6.75,0,3.94,1.47,3.94,3,3)
   for(let y=2.6;y<6;y+=.61)part('iron',coal,-6,y,0,3.63,.061,3.63,2,2)
  }
 }

 // Extend past the playable block. Roof silhouettes stay outside the navigation grid.
 let roofRand=districtSeed(10011)
 for(let i=0;i<48;i++){
  let a=i*PI/24,x=sin(a)*(53+roofRand()*23),z=cos(a)*(86+roofRand()*24)-29
  let tall=38+roofRand()*55,d=9+roofRand()*11
  section(100+i,5,x,0,z,0,d,tall)
  part('distant',i%3?0xa4becb:0xf5ceaa,0,tall*.5,0,d,tall,d,3)
  part('distant',0xafc6ce,0,tall+3,0,d*.71,6,d*.65,3)
  part('dull',coal,0,tall+7.6,0,d*.31,3.2,d*.31,3)
  if(i%3===0){
   part('dull',iron,0,tall+13,0,.24,13,.24,3)
   part('bulb',0xfa3021,0,tall+19.5,0,.41,.38,.41,3)
  }
 }
 for(let [x,z] of [[-29,-18],[33,-50]]){
  section(80,5,x,0,z,-.3,28,47)
  for(let s of [-1,1])part('iron',bronze,s*.79,22,0,.23,44,.25,3)
  for(let j=0;j<19;j++)part('iron',bronze,0,1.13+j*2.25,0,.16,2.75,.18,3,0,j%2?.62:-.62)
  for(let j=0;j<2;j++)part('iron',bronze,4,41+j*1.5,0,30,.18,.31,3)
  for(let j=0;j<15;j++)part('iron',bronze,-10+j*2,41.75,0,.13,2.54,.137,3,0,j%2?.948:-.948)
  part('dull',iron,-8,40,0,4.1,2.1,1.71,3)
  part('bulb',0xf12610,19,42.66,0,.36,.36,.41,3)
 }
 for(let b of batches.values()){
  if(b.k==='sign')b.material.color.setRGB(2.15,2.15,2.15)
  b.segments.sort((a,b)=>b.l-a.l)
  let geo=shapes[b.shape]
  if(b.k==='sign'){
   geo=geo.clone()
   geo.setAttribute('panel',new T.InstancedBufferAttribute(new Float32Array(b.count*2),2))
  }
  let m=b.m=new T.InstancedMesh(geo,b.material,b.count)
  m.frustumCulled=false;m.castShadow=b.shadow;m.receiveShadow=!b.material.isMeshBasicMaterial
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.count*3),3).setUsage(T.DynamicDrawUsage)
  root.add(m)
  for(let s of b.segments)s.data=new Float32Array(s.data)
 }
 return D
}
function installWard(){
 if(!ward)ward=buildWard()
 const D=ward
 for(let pane of D.broken||[])restorePane(pane)
 D.broken=[];gutterRain()
 D.changed=true;world.add(D.root)
 for(let a of D.burning){
  for(let j of [-1,1])fireball(a.x,a.y+1.22,a.z+j*.24,2.04)
  glow(world,a.x,a.y+1,a.z,0xff4a13,5,.44)
 }
 D.bounce=new T.PointLight(0xffb477,0,7)
 world.add(D.bounce)
}
function obscuredBay(c){
 for(let t of [-.483,-.23,0,.23,.483]){
  let tx=c.position.x+t*c.W*c.axis.x+c.normal.x*.13,tz=c.position.z+t*c.W*c.axis.z+c.normal.z*.13
  let cover=false
  for(let i=0;i<6;i++){
   if(i===c.block)continue
   let b=blocks[i],a=b.a-.17,d=b.d-.17,dx=tx-p.x||.00001,dz=tz-p.z||.00001
   let x1=(b.x-p.x-a)/dx,x2=(b.x-p.x+a)/dx,z1=(b.z-p.z-d)/dz,z2=(b.z-p.z+d)/dz
   if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(.997,Math.max(x1,x2),Math.max(z1,z2))){cover=true;break}
  }
  if(!cover)return false
 }
 return true
}
function cullWard(){
 let D=ward
 if(!D)return
 let nearest,dist=Infinity
 for(let a of D.lanterns){
  let d=a.point.distanceToSquared(p)
  if(d<dist){nearest=a;dist=d}
 }
 if(nearest){
  D.bounce.position.copy(nearest.point);D.bounce.color.set(nearest.c)
  D.bounce.intensity=nearest.f;D.bounce.visible=level>0
 }
 let solo=D.solo,scale=[.54,.79,1][level]*(w.id===5&&ads>.5?1.9:1)
 let view=v(-sin(p.yaw),0,-cos(p.yaw)),aperture=Math.atan(Math.tan(camera.fov*PI/360)*camera.aspect)
 if(!D.changed&&D.look&&view.dot(D.look)>.992&&Math.abs(D.aperture-aperture)<.05&&Math.abs(D.pitch-p.pitch)<.16&&D.last.distanceToSquared(p)<1.21&&scale===D.scale&&solo===D.isolated)return
 D.pitch=p.pitch;D.look=view;D.aperture=aperture;D.last.copy(p);D.scale=scale;D.isolated=solo
 for(let c of D.cells){
  let delta=v().subVectors(p,c.position),normal=c.normal.dot(delta)
  let r=Math.hypot(normal,Math.max(0,Math.abs(c.axis.dot(delta))-c.W*.5),Math.max(0,c.position.y-p.y))
  let lod=4
  if(solo>=0)lod=solo===c.index?0:4
  else if(c.face===5)lod=flat(p,c.center)<(level?120:81)?3:4
  else if(c.face===4||normal>-2.7){
   let thresholds=[11,24,40,93]
   for(let j=0;j<4;j++)if(r<thresholds[j]*scale+(c.level<=j?1.4:0)){lod=j;break}
  }
  if(solo<0&&lod<4){
   let offset=delta.dot(view),radius=c.W*.5+4
   let outside=Math.abs(delta.x*view.z-delta.z*view.x)*cos(aperture+.24)+offset*sin(aperture+.24)>radius
   if(outside&&r>16&&Math.abs(p.pitch)<.8)lod=4
   else if(outside&&lod<2)lod=2
  }
  if(solo<0&&lod<3&&c.face<4){
   // Never show a full second street through an opaque city block.
   if(obscuredBay(c))lod=3
   else if(level===0&&lod<2&&r>8.6)lod=2
  }
  let height=solo<0?(p.pitch<.32?Math.ceil((camera.position.y+3+(r+c.W*.64)*Math.tan(Math.max(.14,p.pitch+camera.fov*PI/360+.28)))/5)*5:200):200
  if(c.height!==height||lod!==c.level){c.height=height;c.level=lod;for(let s of c.seg.values())s.batch.dirty=true}
 }
 for(let b of D.batches.values()){
  if(!b.dirty&&!D.changed)continue
  b.dirty=false;b.reflected=0
  let m=b.m,a=m.instanceMatrix.array,col=m.instanceColor.array,pan=m.geometry.attributes.panel,n=0
  for(let {cell,l,data} of b.segments){
   let ok=l===4?cell.level<=2:l===5?cell.level===3:cell.level<=l
   if(!ok)continue
   for(let i=0;i<data.length;i+=21){
    if(data[i+15]===0||(l<2&&data[i+13]>cell.height))continue
    for(let j=0;j<16;j++)a[n*16+j]=data[i+j]
    for(let j=0;j<3;j++)col[n*3+j]=data[i+16+j]
    if(pan)pan.setXY(n,data[i+19],data[i+20])
    n++
    if(l>=2)b.reflected=n
   }
  }
  m.count=n;m.visible=n>0
  for(let attr of [m.instanceMatrix,m.instanceColor,pan])if(attr&&n){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
 }
 D.changed=false
}
function skylineSkin(){
 let tex=texture('silhouette',512,1024,(c,w,h)=>{
  let roll=districtSeed(8543)
  c.fillStyle='#4b5563';c.fillRect(0,0,w,h)
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
   let x=i*64,y=j*h/10
   c.fillStyle='#151e29';c.fillRect(x+5,y+12,54,78)
   if(roll()<.21){
    c.fillStyle=roll()>.55?'#6e8a91':'#b9824c';c.fillRect(x+7,y+16,49,roll()*34+26)
   }
   c.fillStyle='#23282e';c.fillRect(x+38,y+11,4,78)
   c.fillRect(x+4,y+52,54,4)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 let m=new T.MeshBasicMaterial({map:tex,fog:false})
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec3 P=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=vec2(P.x+P.z,P.y)/vec2(18.,33.);
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float distanceToEye=gl_FragCoord.z/gl_FragCoord.w;
   outgoingLight=mix(outgoingLight,vec3(.011,.035,.058),smoothstep(15.,104.,distanceToEye)*.91);
   #include <opaque_fragment>
  `)
 }
 return m
}
// One visual collision per projectile. The solid gameplay volume still controls hit testing.
function markWard(point,normal,type,scale=1){
 const blast=type==='blast',glass=type==='glass'
 const key='scar-'+type
 let map=texture(key,128,128,c=>{
  let roll=districtSeed(1113)
  c.translate(64,64)
  if(blast){
   let g=c.createRadialGradient(0,0,0,0,0,64);g.addColorStop(0,'#0f0908f7');g.addColorStop(.42,'#171415ab');g.addColorStop(1,'#18141100')
   c.fillStyle=g;c.fillRect(-64,-64,128,128)
  }
  for(let i=0;i<34;i++){
   c.save();c.rotate(roll()*6.28);c.beginPath();c.moveTo(0,0)
   let len=roll()*54
   for(let j=1;j<7;j++)c.lineTo(len*j/6,(roll()-.5)*8)
   c.strokeStyle=glass?'#c5eafb99':blast?'#160b062b':i%2?'#231b1ab6':type==='metal'?'#b5c7d8bd':type==='wood'?'#d4ac74b0':'#948579ab'
   c.lineWidth=(blast?3:1)*(.7+roll()*1.41);c.stroke();c.restore()
  }
  if(!blast)for(let r of [11,7]){
   c.fillStyle=r>8?'#897d72bb':'#100f11';c.beginPath();c.arc(0,0,r,0,PI*2);c.fill()
  }
 })
 if(!assets.has(key+'mat'))assets.set(key+'mat',new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 let m=mesh(world,assets.get(key+'mat'),...point.toArray(),scale,scale,1,4)
 m.quaternion.setFromUnitVectors(v(0,0,1),normal);m.rotateZ(rand(0,6))
 strikes.push(m)
 if(strikes.length>56)strikes.shift().removeFromParent()
}
function smash(s){
 if(!s.ref||s.broken)return
 s.broken=true;s.ref.chunk.data[s.ref.offset+15]=0;s.ref.chunk.batch.dirty=true
 ward.changed=true;ward.broken.push(s)
 if(ward.broken.length>72)restorePane(ward.broken.shift())
 const n=s.cell.normal
 snd(2890,577,.22,.12,'noise',0,s.center)
 for(let i=0;i<11;i++){
  let a=s.center.clone().addScaledVector(s.cell.axis,rand(-.4,.4)*s.w)
  a.y+=rand(-.37,.37)*s.h
  fx(a,i%3?0x97c2cf:'!8fb0c0',.066,n.clone().multiplyScalar(rand(.68,2.91)).addScaledVector(s.cell.axis,rand(-2,2)),.66,9,4,v(.04,.14,.02))
 }
}
function restorePane(s){s.broken=false;s.ref.chunk.data[s.ref.offset+15]=1}
function wardHit(point,o,d,blast=0){
 let block=blocks.indexOf(o)
 if(!ward||block<0||block>=10)return false
 for(let f of ward.cells){
  if(f.block!==block)continue
  let delta=point.clone().sub(f.position),x=f.axis.dot(delta),y=point.y
  if(Math.abs(f.normal.dot(delta))>.05||Math.abs(x)>f.W*.5+.003||y>f.h+.71)continue
  let panel=f.surfaces.find(s=>Math.abs(x-s.x)<s.w*.5&&Math.abs(y-s.y)<s.h*.5)
  let type=panel?.type||(y>4.4?f.material:'stone')
  let n=f.normal,a=point.clone().addScaledVector(n,(panel?.z??.134)+.018)
  if(blast){
   if(!panel)markWard(a,n,'blast',Math.min(blast,2.47))
   for(let pane of f.surfaces)if(pane.ref&&pane.center.distanceTo(point)<blast)smash(pane)
   return true
  }
  let metal=type==='metal',glass=type==='glass'
  if(glass){smash(panel);return true}
  markWard(a,n,type,.36+(1-Math.abs(n.dot(d)))*.45)
  for(let j=0;j<5;j++){
   let vel=n.clone().multiplyScalar(rand(.47,3.3)).addScaledVector(f.axis,rand(-1.48,1.48));vel.y=rand(.21,2.51)
   fx(a,metal?'!ffba65':type==='brick'?0x964734:type==='wood'?0xa27645:0x8a8882,rand(.026,.074),vel,.51,9,metal?0:5,metal?v(.012,.093,.014):null)
  }
  if(!metal&&blastSheets.length<12)puff(a,n.clone(),.64,.34,2)
  return true
 }
 return false
}
function blastBuildings(a,r){
 if(!ward)return
 for(let i=0;i<10;i++){
  let b=blocks[i],q=b.box.clampPoint(a,v()),l=a.distanceTo(q)
  if(l<r)wardHit(q,b,null,Math.sqrt(r*r-l*l))
 }
}
// Shelter rectangles in world space. A single vertex stream drives all canopy drips.
function gutterRain(){
 const r=districtSeed(254),drops=[]
 let covers=ward.roofWater.map(([pt,width,a])=>{
  let tangent=v(cos(a),0,-sin(a)),normal=v(sin(a),0,cos(a))
  for(let i=0;i<58;i++){
   let w=(i<20?r()-.5:(i%2?.49:-.49)+(r()-.5)*.019)*width
   let at=pt.clone().addScaledVector(tangent,w);at.y=r()*3
   drops.push(...at.toArray(),...at.toArray())
  }
  let center=pt.clone().addScaledVector(normal,-1.04)
  return new T.Vector4(center.x,center.z,Math.abs(tangent.x)*width*.5+Math.abs(normal.x)*1.08,Math.abs(tangent.z)*width*.5+Math.abs(normal.z)*1.08)
 })
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 let line=new T.LineSegments(g,new T.ShaderMaterial({
  uniforms:{t:wetClock,r:wetLevel},
  vertexShader:`uniform float t,r;varying float alpha;
    void main(){
     vec3 p=position;
     float id=fract(position.y*71.);
     p.y=3.-3.*pow(fract(position.y-t*(-.92-.36*id)),2.)-.13*float(gl_VertexID%2);
     vec4 view=modelViewMatrix*vec4(p,1.);
     alpha=r*(1.-smoothstep(5.,14.,length(view.xyz)))*(.09+.19*id);
     if(id>r||p.y<.15)alpha=0.;
     gl_Position=projectionMatrix*view;
    }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.58,.82,.91,alpha);}`,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 world.add(line);ward.drips=line;ward.covers=covers
}
function wardWeather(dt){
 let D=ward
 if(!D)return
 D.drips.visible=level>0&&rainAmount>.024
 D.under=false
 for(let a of D.covers)if(Math.abs(p.x-a.x)<a.z&&Math.abs(p.z-a.y)<a.w&&p.y<1.4){D.under=true;break}
 if(level&&blastSheets.length<12&&R()<dt*3.7){
  let a=D.burning[(R()*D.burning.length)|0]
  if(a&&flat(a,p)<31){
   puff(a.clone().add(v(0,2,0)),v(-.41,2,.035),2.3,2.23,2)
   fx(a,'!ffce83',.047,v(rand(-1,1),3,.71),1.1,1)
  }
 }
 if(level===2&&R()<dt*.99){
  let a=v(p.x+rand(-6,6),1.9,p.z+rand(-5,6))
  fx(a,0x927861,.06,v(1.16,-.22,.63),1.34,.56,4,v(.17,.082,.008))
 }
}
