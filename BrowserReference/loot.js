let cases=[],gates=[],offer,pity,interaction
const tiers=['COMMON','RARE','EPIC','LEGENDARY'],tints=['#e1f2fc','#54cdff','#ce78ff','#ffc456'],skills=['ARC CHAIN','FIRESTORM','TIME WARP','SHOCKWAVE']
function roll(tier){
let n=R();if(tier==null)tier=pity>=4?3:n<.34?0:n<.72?1:n<.92?2:3
pity=tier===3?0:pity+1
let id=1+Math.floor(R()*6),perks=[],bag=['QUICKLOAD','EXTENDED','PIERCING','SIPHON','BLAST']
if(id===6)bag=['QUICKLOAD','EXTENDED']
while(perks.length<Math.min(2,tier))perks.push(...bag.splice(Math.floor(R()*bag.length),1))
return gun(id,tier,perks,tier===3?pick(skills):'')}
function crate(x,z,y=0){
let g=group(world,x,y,z),lid=group(g,0,.58,-.44)
prop(g,'case',0,0,0,1.54,.78,.88,lid)
let panel=mesh(g,'!76f7e3',0,.38,0,.56,.12,.9)
let beam=mesh(g,new T.MeshBasicMaterial({color:0x6affdb,transparent:true,opacity:.135,depthWrite:false,blending:T.AdditiveBlending}),0,3,0,.46,5,.46,2)
cases.push({g,lid,panel,beam,t:0,price:500});wall(x,z,1.55,.9,.78,0,y,true,false)}
function gate(x,z,a,d){
let g=group(world,x,0,z),len=Math.max(a,d);if(d>a)g.rotation.y=PI/2
for(let x=-len/2+.22;x<len/2;x+=.46)mesh(g,0x453934,x,1,0,.43,rand(2.2,2.7),.22)
for(let y of [.52,1.58]){mesh(g,0xf0a736,0,y,0,len,.23,.36);for(let i=-len/2;i<len/2;i+=.61)mesh(g,0x141516,i,y,0,.26,.23,.37).rotation.z=-.35}
gates.push({g,o:wall(x,z,a,d,2.5,0,0,false,false),price:350})}
resetLoot=()=>{cases=[];gates=[];offer=null;pity=0;interaction=null;if(!makeCity)crate(0,11)}
function decline(){if(offer){offer.case.t=0;offer.model?.removeFromParent();offer=null;interaction=null}}
buy=()=>{
if(!interaction)return false
let c=interaction
if(offer){
if(c.t<.65)return true
let i=inventory.length<2?1:slot;changeWeapon(i,offer.w);say(tiers[offer.w.tier]+'  /  '+offer.w.name);decline()
}else if(cash<c.price)say('NEED '+(c.price-cash)+' MORE POINTS')
else{
cash-=c.price;snd(185,840,.47,.3,'triangle')
if(c.o){c.o.open=true;c.g.visible=false;say('SHORTCUT OPEN')}
else{offer={case:c,w:roll()};offer.model=showcase(c.g,offer.w.id,tints[offer.w.tier]);offer.model.position.y=.4;c.t=.01;snd(587,1230,.41,.28,'triangle',.39)}}
return true}
lootTick=dt=>{
interaction=null
for(let c of cases){
let a=c.g.position.distanceTo(p),active=offer?.case===c
if(active&&a>3.8){decline();active=false}
if(active){c.t+=dt;offer.model.position.y=.44+clamp(c.t*1.5)*1.07;offer.model.rotation.y+=dt}
c.lid.rotation.x=smooth(c.lid.rotation.x,active?-1.8:0,dt*6)
c.beam.material.color.set(active?tints[offer.w.tier]:'#65ffdf')
c.beam.material.opacity=.115+.052*sin(time*4)
if(active||!offer&&a<2.45)interaction=c}
if(!offer)for(let a of gates)if(!a.o.open&&a.o.box.distanceToPoint(p)<2.1)interaction=a
let c=interaction;if(!c)return ''
if(!offer)return c.o?'[E] Open shortcut  ·  350 PTS':'[E] Supply case  ·  500 PTS<br><small>'+(pity>=4?'LEGENDARY GUARANTEED':'34% Common · 38% Rare · 20% Epic · 8% Legendary')+'</small>'
let g=offer.w
return c.t<.65?'UNSEALING…':'<span style="color:'+tints[g.tier]+'">'+tiers[g.tier]+'  /  '+g.name+'</span><br>'+g.perks.join(' • ')+(g.ability?'  +  '+g.ability:'')+'<br><small>DMG '+w.dmg+' → '+g.dmg+'　MAG '+w.cap+' → '+g.cap+'　RPM '+Math.round(60/w.interval)+' → '+Math.round(60/g.interval)+'</small><br>[E] '+(inventory.length===2?'Swap '+w.name:'Take')+'　·　Walk away to pass'}
power=()=>{
if(!w.ability||w.charge<10){say(w.ability?'CHARGE WITH 10 KILLS':'FIND A LEGENDARY WEAPON');return}
w.charge=0;say(w.ability);snd(97,900,.81,.42,'triangle')
if(w.ability===skills[0]){let last=camera.position.clone().add(v(0,-.23,0))
for(let e of enemies.slice().sort((a,b)=>flat(p,a.pos)-flat(p,b.pos)).slice(0,8)){let q=e.pos.clone().add(v(0,1.25,0));if(flat(last,q)>25)break
trace(last,q,'!65ebff',.065,.43);damage(e,238,v(),false,null,null);last=q}}
if(w.ability===skills[1])burn=12
if(w.ability===skills[2])slow=9
if(w.ability===skills[3])explode(p,12,490,null,true)}
