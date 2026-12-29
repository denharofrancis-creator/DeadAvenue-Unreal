// Shared PBR finishes, with local texture-space scratches, watermarks and roughness variation.
let finishes=new Map()
function finish(color,mode='steel'){
let k=color+mode;if(finishes.has(k))return finishes.get(k)
let paint=mode==='paint',glass=mode==='glass',wood=mode==='wood',cloth=mode==='cloth',rubber=mode==='rubber'
let tex=texture('albedo'+mode,512,512,(c,W,H)=>{
c.fillStyle=wood?'#ddae80':'#dbdddf';c.fillRect(0,0,W,H)
for(let i=0;i<14000;i++){let a=rand(82,255);c.fillStyle='rgba('+a+','+a+','+a+','+rand(.08,.49)+')';c.fillRect(R()*W,R()*H,rand(1,wood?32:5),rand(.7,2.1))}
if(cloth){for(let i=0;i<W;i+=5){c.fillStyle='#151b2255';c.fillRect(i,0,2,H);c.fillRect(0,i,W,2)}}
if(wood){for(let j=0;j<420;j++){let y=R()*H;c.strokeStyle=pick(['#62320955','#efa870aa','#974c2199']);c.beginPath();for(let i=0;i<=512;i+=8)c.lineTo(i,y+7*sin(i*.016+y*.032)+4*sin(i*.025));c.stroke()}}
if(mode==='rust')for(let j=0;j<420;j++){let x=R()*512,y=R()*512;c.fillStyle=pick(['#71382288','#bc6e3a99','#20263288']);for(let i=0;i<13;i++){c.fillRect(x,y,rand(1,9),rand(1,11));x+=rand(-3,4);y+=rand(-6,7)}}
if(paint||glass){for(let i=0;i<820;i++){let x=R()*W,y=R()*H;c.fillStyle='#30353735';c.fillRect(x,y,rand(1,5),rand(4,55))}
for(let i=0;i<(paint?230:50);i++){
let x=R()*512,y=R()*512,s=R()*42,f=c.createRadialGradient(x,y,0,x,y,s+.01);f.addColorStop(0,'#261c1966');f.addColorStop(1,'#26141400');c.fillStyle=f;c.fillRect(x-s,y-s,s*2,s*2)}}
if(glass){c.fillStyle='#707985';c.fillRect(0,0,W,H);for(let i=0;i<12;i++){let a=i*PI/6;c.strokeStyle='#a7d8e0bb';c.beginPath();for(let j=0;j<5;j++)c.lineTo(154+cos(a)*j*rand(13,30),225+sin(a)*j*rand(21,38));c.stroke()}}
if(!wood&&!cloth)for(let j=0;j<(glass?35:280);j++){let x=R()*W,y=R()*H;c.strokeStyle=pick(['#080b112c','#86868680','#ffffffa0']);c.lineWidth=rand(.32,1.78);c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-9,54),y+rand(-17,18));c.stroke()}
})
let bn=texture('bump'+mode,256,256,(c,W,H)=>{
c.fillStyle='#a1a1a1';c.fillRect(0,0,W,H)
for(let i=0;i<9000;i++){c.fillStyle=pick(['#525252','#bababa','#dedede']);c.fillRect(R()*W,R()*H,rand(.6,wood?13:2.4),1)}
if(paint||glass)for(let i=0;i<360;i++){c.fillStyle='#efefef';c.beginPath();c.ellipse(R()*W,R()*H,rand(.4,1.4),rand(.7,1.9),0,0,2*PI);c.fill()}
})
bn.colorSpace=T.NoColorSpace
let metalness=paint?.58:glass?.66:wood||cloth||rubber?.065:.8
let m=new T.MeshStandardMaterial({color,map:tex,normalMap:normalFrom(bn,mode,glass?.052:paint?.106:cloth?.31:wood?.13:.065),roughnessMap:bn,aoMap:bn,aoMapIntensity:.17,metalness,roughness:glass?.18:paint?.36:cloth?1:wood?.73:rubber?.95:.53,envMapIntensity:glass?2.45:paint?1.9:1.34})
finishes.set(k,m);return m}
function custom(g,geo,material,x=0,y=0,z=0){
let o=new T.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
// Bodywork follows longitudinal sections, from the sills through the shoulder and roof.
function shell(g,material,sections){
let points=[],uv=[],indices=[]
sections.forEach(([z,b,t,w,W],idx)=>{
let sx=[-w,w,w,W,-W,-w],sy=[b,b,b+(t-b)*.76,t,t,b+(t-b)*.76]
for(let j=0;j<6;j++){
points.push(sx[j],sy[j],z);uv.push(j/5,idx/(sections.length-1))
if(idx){let a=(idx-1)*6+j,b=(idx-1)*6+(j+1)%6;indices.push(a,b,b+6,b+6,a+6,a)}}})
let q=points.length/3-6
for(let i=1;i<5;i++){indices.push(0,i+1,i,q,q+i,q+i+1)}
let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(points,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(indices)
let geo=b.toNonIndexed();geo.computeVertexNormals();return custom(g,geo,material)}
function sedan(x,z,color,angle){
let g=group(scenery,x,0,z);g.rotation.y=angle
let paint=finish(color,'paint'),steel=finish(0x9fa8ad),blk=finish(0x191c22,'rubber'),glass=finish(0x698692,'glass'),rust=finish(0x603c28,'paint')
let B=(c,x,y,z,w,h,d,t=3)=>mesh(g,c,x,y,z,w,h,d,t)
wall(x,z,2.09,4.52,1.49,0,0,true,false)
let dent=color===0x962718||R()<.3
shell(g,paint,[[-2.31,.345,.835,.88,.82],[-2.19,.26,.961,.997,.93],[-1.56,.23,.995,1,.962],[-.56,.24,1.016,.983,.93],[.65,.24,.968,.996,.93],[1.48,.24,.915,1,.946],[2.08,.3,dent?.78:.852,.96,.886],[2.23,.36,.743,.84,.81]])
shell(g,glass,[[-1.64,.94,.99,.915,.91],[-1.066,.933,1.42,.93,.774],[-.853,.934,1.49,.93,.739],[.244,.94,1.485,.92,.751],[1.063,.922,.976,.92,.9]])
B(paint,0,1.482,-.317,1.55,.077,1.32)
B(blk,0,.279,0,1.961,.1,3.6)
let hood=B(paint,0,.937,1.58,1.75,.079,1.19);hood.rotation.x=dent?.19:.082;hood.rotation.z=dent?-.055:0
if(dent)B(blk,0,.829,1.6,1.65,.093,1.05)
B(blk,0,.61,2.22,1.09,.307,.06)
for(let j=0;j<7;j++)B(steel,0,.475+j*.043,2.26,1.01,.014,.023,0)
B(steel,0,.625,2.284,.191,.12,.032,1)
B(blk,0,.623,2.301,.13,.075,.019,1)
for(let j of [-1,1]){
let bump=B(paint,0,.366,j*2.264,1.935,.207,.199)
bump.rotation.z=j>0&&dent?.082:0
B(blk,0,.351,j*2.334,1.84,.069,.108).rotation.z=bump.rotation.z
B(0xb8aca0,0,.454,j*2.39,.45,.16,.027)
for(let i=0;i<7;i++)B(0x272829,-.155+i*.05,.452,j*2.406,.029,.085,.01,0)
B(blk,j*1.023,.391,0,.055,.118,2.19)
B(steel,j*.997,.882,0,.026,.019,3.71)
B(blk,j*1.016,1.092,.691,.235,.119,.244)
B(glass,j*1.026,1.092,.805,.195,.089,.023)
for(let [z0,z1,m,d] of [[-1.59,-.96,paint,.115],[-.33,-.31,blk,.078],[1.02,.268,paint,.083]])
rod(g,m,v(j*.929,.953,z0),v(j*.748,1.475,z1),d,3)
for(let dz of [-1.1,-.3,.89]){
B(blk,j*.998,.625,dz,.018,.562,.013,0)
if(dz<.1)B(steel,j*1.004,.807,dz+.16,.052,.039,.213)}
B(blk,j*.731,.676,2.153,.459,.25,.14).rotation.y=j*.28
B(j===1&&dent?rust:glass,j*.731,.686,2.214,.428,.177,.064).rotation.y=j*.28
for(let l of [-1,1]){
B(dent&&j>0?blk:steel,j*.728+l*.093,.677,2.255-j*l*.027,.164,.156,.061,1)
B(dent&&j>0?rust:0xc9d1cd,j*.728+l*.093,.683,2.282-j*l*.027,.114,.126,.034,1)}
B(0xff701e,j*.938,.687,2.105,.057,.122,.196)
B(0xb6190c,j*.643,.737,-2.309,.439,.171,.064)
for(let l of [-1,1]){
let wheel=group(g,j*.983,.377,l*1.448)
let hub=(c,x,d,h)=>{let m=mesh(wheel,c,j*x,0,0,d,h,d,2);m.rotation.z=PI/2}
hub(blk,.008,.84,.094);hub(0x0a0b0d,.034,.77,.15);hub(steel,.119,.512,.044);hub(blk,.146,.438,.019);hub(steel,.163,.15,.051)
for(let a=0;a<6;a++){let t=a*PI/3;mesh(wheel,steel,.165*j,.145*cos(t),.145*sin(t),.028,.172,.04).rotation.x=t}
for(let a=0;a<8;a++){let t=a*PI/8,f=t=>v(j*.068,.429*sin(t),.429*cos(t));rod(wheel,paint,f(t),f(t+PI/8),.047,0)}
}
for(let i=0;i<12;i++)B(i%3?rust:blk,1.002*j,rand(.38,.78),rand(-1,1),.019,rand(.009,.04),rand(.036,.235),5).rotation.x=rand(-.65,.65)}
for(let j of [-1,1])rod(g,blk,v(j*.42,.964,1.05),v(j*.42+.46,1.07,.915),.022)
let shadow=B(shade,0,.029,0,3.76,7,1,4);shadow.rotation.x=-PI/2
return g}
function weaponModel(){
let id=w.id,pistol=id===0,L=pistol?.363:id===4?.49:id===5?.86:.65
let steel=finish(0x565e64),blue=finish(0x353d46),silver=finish(0xb3b2aa),black=finish(0x151b20,'rubber'),rubber=finish(0x363638,'rubber'),tan=finish(0xb99961,'rubber'),wood=finish(0x995626,'wood'),cloth=finish(0x4b4338,'cloth'),leather=finish(0x343231,'cloth')
let accent=[steel,blue,steel,wood,tan,blue,finish(0x77724c,'paint')][id]
let B=(c,x,y,z,a,b,d,t=3)=>mesh(vm,c,x,y,z,a,b,d,t)
let pipe=(c,x,y,z,d,len)=>rod(vm,c,v(x,y,z+len*.5),v(x,y,z-len*.5),d)
function pin(x,y,z,d=.012){
B(blue,x,y,z,.009,d,d,2).rotation.z=PI/2
B(silver,x*.999,y,z,.012,d*.16,d*.72).rotation.x=.6}
let k=group(vm);slide=k;triggerBlade=group(vm,0,-.018,-.085)
mesh(triggerBlade,steel,0,-.021,0,.012,.043,.012,3)
mesh(triggerBlade,steel,0,-.04,-.004,.012,.014,.019,3)
B(black,0,-.088,.013,.073,.197,.1).rotation.x=-.22
B(blue,0,-.066,-.083,.034,.012,.101);B(blue,0,-.044,-.132,.034,.056,.014)
mag=B(black,0,-.15,pistol?.033:id===4?.151:-.163,.069,pistol?.045:.218,.102)
bolt=null
if(id===3)mag.rotation.x=.29
if(id===1||id===6){mag.material=finish(id===1?0xab3217:0x928042);mag.geometry=geos[2];mag.scale.setScalar(id===1?.043:.082);mag.scale.y=id===1?.093:.151;mag.rotation.x=PI*.5}
if(id!==0){bolt=group(vm)
mesh(bolt,silver,-.065,.049,-.094,.011,.022,.084,3)
mesh(bolt,steel,-.084,.047,-.063,.042,.018,.02,3)}
if(pistol){
let S=(c,x,y,z,a,b,d,t=3)=>mesh(k,c,x,y,z,a,b,d,t)
profile(k,steel,[[-.278,.034,.027,.049],[-.269,.045,.04,.053],[-.241,.046,.043,.055],[-.217,.046,.039,.052],[-.194,.045,.016,.037],[-.054,.045,.016,.037],[-.048,.045,.043,.055],[.039,.045,.043,.055],[.052,.042,.039,.054],[.061,.038,.035,.052]],.41)
profile(k,blue,[[-.05,.034,.019,.078],[-.045,.038,.022,.078],[.039,.038,.022,.078],[.055,.035,.018,.078]],.45)
for(let j=0;j<6;j++)for(let side of [-1,1])S(black,.0455*side,.06,-.26+j*.007,.003,.043,.002).rotation.x=-.21
for(let j of [-1,1])S(silver,.036*j,.086,.001,.002,.0015,.096)
engraved(k,'serial',-.046,.042,-.159,.075,.019)
pipe(silver,0,.073,-.166,.052,.275)
pipe(blue,0,.073,-.282,.055,.014)
B(steel,0,.075,-.088,.067,.052,.083)
B(black,0,.101,-.088,.046,.003,.044)
for(let j=0;j<5;j++)B(silver,0,.103,-.073-j*.006,.03,.0012,.0011,0)
B(blue,0,.006,-.103,.081,.043,.336)
B(black,0,-.008,-.187,.078,.032,.121)
S(steel,0,.054,.057,.079,.072,.012)
S(blue,0,.056,.066,.063,.051,.008)
S(black,0,.053,.072,.033,.064,.011)
S(steel,0,.036,.084,.024,.059,.028).rotation.x=-.56
S(silver,0,.061,.076,.029,.012,.021).rotation.x=-.56
for(let i=0;i<6;i++)S(black,0,.04+.0035*i,.101-.0021*i,.023,.0016,.003,0)
B(blue,0,.001,.061,.069,.017,.087).rotation.x=-.15
for(let s of [-1,1]){
S(steel,s*.036,.071,-.138,.015,.043,.194)
S(silver,s*.042,.084,-.142,.003,.0024,.164)
S(silver,s*.044,.024,-.129,.002,.0025,.26)
for(let j=0;j<11;j++)S(black,s*.045,.054,.043-j*.0068,.003,.052,.0031,0).rotation.x=-.18
S(blue,s*.046,.067,.032,.014,.025,.046)
S(black,s*.051,.068,.046,.012,.013,.028)
S('!d54422',s*.055,.057,.017,.006,.007,.009,1)
pin(s*.048,.004,-.072);pin(s*.045,.003,-.014)
B(steel,s*.05,.007,-.041,.009,.014,.078)
for(let j=0;j<7;j++)B(black,s*.055,.008,-.008-j*.004,.002,.011,.002,0)
}
}else{
profile(vm,accent,[[-.346,.037,.041,.006],[-.333,.047,.056,-.009],[-.31,.05,.062,-.012],[-.21,.05,.062,-.012],[-.107,.049,.059,-.01],[.035,.045,.053,-.004],[.071,.038,.041,.001]],.38)
profile(vm,id===3?steel:blue,[[-.352,.04,.034,.048],[-.335,.048,.046,.049],[-.291,.049,.046,.049],[-.044,.049,.046,.049],[.034,.048,.046,.046],[.057,.04,.037,.046]],id===3?.85:.59)
cheekRest(vm,id,blue,steel,black,rubber,wood,tan)
if(id===3){
 profile(vm,wood,[[-.575,.038,.036,.036],[-.561,.046,.05,.028],[-.504,.048,.05,.021],[-.39,.052,.059,.021],[-.33,.049,.047,.031]],.71)
 B(black,0,-.265,-.217,.072,.105,.1).rotation.x=.54
 for(let j=0;j<5;j++)B(black,0,.042,-.376-j*.033,.106,.025,.016)
 pipe(blue,0,.093,-.465,.027,.33)
}else if(id===4){
 profile(vm,tan,[[-.51,.046,.048,.014],[-.46,.06,.063,.009],[-.33,.06,.064,.009],[-.29,.049,.052,.009]],.51)
 for(let j=0;j<5;j++)B(black,0,.021,-.331-j*.03,.127,.038,.017).rotation.x=.29
}
engraved(vm,'serial',-.0508,-.021,-.157,.081,.025)
for(let j=0;j<3;j++)B(black,0,.094,.029-j*.008,.067,.006,.003)
pipe(blue,0,.043,-L*.865,id===6?.155:.051,L*.64)
pipe(blue,0,.043,-L*1.18,id===6?.167:.069,.09)
for(let j=0;j<3;j++)pipe(black,0,.043,-L*1.15-j*.017,id===6?.17:.071,.009)
if(id===1){
pipe(steel,0,-.023,-.39,.051,.65)
profile(slide,wood,[[-.592,.039,.039,-.024],[-.58,.06,.059,-.023],[-.538,.057,.055,-.024],[-.382,.057,.055,-.024],[-.346,.061,.06,-.024],[-.33,.044,.042,-.022]],.79)
for(let j=0;j<11;j++)rod(slide,rubber,v(0,-.024,-.368-j*.019),v(0,-.024,-.374-j*.019),.115)
for(let j=0;j<4;j++){let z=-.034-j*.052
pipe(black,-.069,.033,z,.044,.047);B(0xb53718,-.069,.025,z,.041,.112,.041,2);B(finish(0xdb9d48),-.069,.079,z,.044,.021,.044,2)}
}else if(id===6){pipe(accent,0,.005,-.346,.205,.276)
for(let j=0;j<5;j++)pipe(black,0,.005,-.23-j*.052,.21,.01)
}else if(id!==3&&id!==4){
pipe(steel,0,.022,-L*.68,.108,.317)
for(let j=0;j<10;j++){let z=-L*.51-j*.026;B(black,0,.051,z,.111,.012,.017);B(black,0,.019,z,.113,.016,.016)}
}
B(blue,0,.095,-.16,.08,.018,.471)
if(id!==3)for(let j=0;j<18;j++)B(steel,0,.106,.055-j*.025,.085,.011,.014)
for(let s of [-1,1]){
B(steel,s*.051,.034,-.076,.013,.051,.153)
B(black,s*.059,.042,-.073,.01,.026,.119)
B(silver,s*.061,.049,-.071,.01,.005,.092)
B(blue,s*.057,.067,.042,.046,.019,.034)
for(let j=0;j<4;j++)pin(s*.05,-.019,.013-j*.064,.016)
B(black,s*.052,-.014,-.052,.014,.02,.061).rotation.x=.49}
if(id===5){
profile(vm,blue,[[-.469,.079,.079,.19],[-.462,.083,.083,.19],[-.365,.081,.081,.19],[-.285,.041,.041,.19],[.02,.041,.041,.19],[.078,.065,.065,.19],[.14,.071,.071,.19],[.16,.071,.071,.19]],1,48)
for(let j=0;j<3;j++)pipe(black,0,.19,.084+j*.02,.146,.014)
holoScope(vm,steel,black)
for(let j=0;j<18;j++){let a=j*PI/9;B(black,.044*cos(a),.253,-.06+.044*sin(a),.007,.055,.007).rotation.y=-a}
rod(vm,blue,v(-.038,.19,-.068),v(-.097,.19,-.068),.069)
rod(vm,black,v(-.096,.19,-.068),v(-.112,.19,-.068),.075)
B(steel,0,.136,0,.052,.071,.135)
B(black,0,.253,-.06,.086,.068,.086,2)}
}
if(id===2||id===4)reflex(vm)
else if(id!==5){
let rear=pistol?.032:.076,front=pistol?-.255:-L*.94
B(blue,0,.106,rear,.089,.016,.038)
for(let s of [-1,1]){
B(black,s*.032,.12,rear,.021,.032,.032)
B(steel,s*.032,.133,rear,.019,.004,.032)
pipe(steel,s*.031,.124,rear+.017,.014,.002)
pipe('!a3ffd7',s*.031,.124,rear+.019,.0083,.003)
if(!pistol)B(blue,s*.021,.099,front,.009,.071,.015).rotation.z=s*-.21}
B(blue,0,.083,front,.032,.062,.026)
B(black,0,.119,front,.012,.035,.017)
pipe('!ffa72d',0,.131,front+.009,.007,.003)
}
if(w.tier)B('!'+tints[w.tier].slice(1),0,.027,pistol?.068:.231,.048,.006,.004)
hands=[]
for(let s of [-1,1]){
let g=group(vm,s===1?.038:-.046,-.086,s===1?.033:pistol?-.049:-L*.7);hands.push(g)
let end=v(s>0?.23:pistol?-.23:-.406,-.244,.46-g.position.z)
armProfile(g,s,end,cloth,leather)
profile(g,cloth,[[-.077,.027,.045,0],[-.061,.049,.062,0],[-.038,.057,.067,0],[.022,.061,.065,.003],[.057,.054,.059,.006],[.085,.036,.042,.002]],.79,22)
profile(g,leather,[[-.032,.015,.049,.001,.05*s],[-.021,.026,.052,0,.05*s],[.026,.024,.055,0,.047*s],[.063,.017,.047,0,.035*s]],.74,18)
rigFingers(g,s,cloth,leather)}
burst=B('!ffe089',0,.059,-L*(pistol?.96:1.39),.14,.152,.37,5)
burst.visible=false
mesh(burst,'!ff7521',.03,0,-.184,1.84,.41,.93,5)
mesh(burst,'!ff9e24',0,0,-.04,.43,2.3,.68,5)
mesh(burst,'!fffec2',0,0,.03,.81,.93,1.3,5)
}
function armProfile(g,s,end,cloth,leather){
let sleeve=finish(0x343331,'cloth'),grip=finish(0x17191f,'rubber'),thread=finish(0x918067,'cloth')
let axis=end.clone().normalize(),U=v(1,0,0).cross(axis).normalize(),V=axis.clone().cross(U)
let point=(u,a,r)=>end.clone().multiplyScalar(u).addScaledVector(U,r*cos(a)).addScaledVector(V,r*sin(a))
function surface(mat,rows){
let pos=[],uv=[],ix=[],n=26
rows.forEach(([t,r],i)=>{for(let j=0;j<=n;j++){
let a=2*PI*j/n,wrinkle=1+.036*sin(6*a-i*.73)+.019*sin(11*a+i)+.017*sin(a*3+i*3)
let pt=point(t+.003*sin(5*a+i),a,r*wrinkle)
pos.push(...pt.toArray());uv.push(j/n,t*3)
let q=pos.length/3-1;if(i&&j)ix.push(q-1,q-n-2,q,q,q-n-2,q-n-1)
}})
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
let o=custom(g,geo,mat);o.userData.arm=true}
surface(leather,[[.018,.037],[.05,.052],[.099,.057],[.122,.056],[.15,.061],[.185,.058],[.21,.061],[.25,.063]])
surface(sleeve,[[.228,.063],[.245,.072],[.251,.068],[.272,.072],[.295,.077],[.31,.072],[.336,.074],[.359,.087],[.377,.091],[.424,.086],[.49,.096],[.57,.09],[.66,.104],[.78,.1],[1,.112]])
surface(grip,[[.169,.062],[.18,.066],[.238,.069],[.25,.067]])
for(let t of [.18,.238])surface(thread,[[t,.069],[t+.002,.069]])
for(let i=0;i<24;i++){let a=i*PI/12;rod(g,leather,point(.262,a,.073),point(.34,a,.078),.003,2)}
for(let i=0;i<39;i++){let a=i*tau/39;rod(g,thread,point(.229,a,.0695),point(.229,a+.095,.0695),.0015)}
for(let i=0;i<6;i++)surface(grip,[[.193+.004*i,.068],[.195+.004*i,.069]])
let strap=mesh(g,grip,...point(.2,-s*.55,.059).toArray(),.066,.024,.058,3);strap.quaternion.setFromUnitVectors(v(0,0,1),axis)
for(let i=0;i<4;i++){
let y=-.037+i*.023
mesh(g,leather,s*.055,y,-.023,.05,.034,.059,1)
mesh(g,cloth,s*.056,y,-.04,.042,.031,.042,1)}
}
function showcase(g,id,color='#6bffe3'){
let model=group(g);model.rotation.y=-PI*.5
let x=group(model,0,0,.26)
let A=finish(0x414b57),B=finish(0x151b20,'rubber'),C=id===3?finish(0x995626,'wood'):id===4?finish(0xb99961,'rubber'):A
let m=(c,y,z,w,h,d)=>mesh(x,c,0,y,z,w,h,d,3)
m(C,0,-.106,.107,.179,.44);m(B,-.159,.01,.069,.174,.095).rotation.x=-.27
m(C,-.029,.221,.098,.122,.252);m(B,-.034,.343,.121,.179,.032)
let L=id===5?1.11:id===4?.649:.86
rod(x,A,v(0,.026,-.314),v(0,.026,-L),id===6?.18:.05)
m(C,0,-.441,.101,.114,.258)
if(id!==1&&id!==6)m(B,-.146,id===4?.153:-.179,.073,.208,.108).rotation.x=id===3?.37:.15
if(id===5)rod(x,B,v(0,.157,.128),v(0,.157,-.315),.105)
else if(id===2||id===4)m(B,.122,-.008,.096,.093,.123)
if(id===1)rod(x,B,v(0,-.045,-.314),v(0,-.045,-.77),.054)
m('!'+color.slice(1),.073,-.095,.111,.016,.25)
model.scale.setScalar(1.22);glow(model,0,.036,0,color,1.58,.28)
return model}
