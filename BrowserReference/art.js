function poster(){
let seed=41823,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),n=(a,b)=>a+r()*(b-a),one=a=>a[Math.floor(r()*a.length)]
let sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1152;let c=sheet.getContext('2d',{willReadFrequently:true});c.scale(1.2,1.2)
function rect(color,...a){c.fillStyle=color;c.fillRect(...a)}
function oval(color,x,y,a,b=a,t=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,t,0,PI*2);c.fill()}
function haze(x,y,w,h,color,a=1){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color+'00');rect(g,-1,-1,2,2);c.restore()}
function path(color,pts,width=0){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
function cable(x,y,a,b,k,s=2,col='#080f14'){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+a)/2,(y+b)/2+k,a,b);c.strokeStyle=col;c.lineWidth=s;c.stroke()}
function gradient(top,bot,...colors){let g=c.createLinearGradient(0,top,0,bot);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
rect(gradient(0,680,'#061422','#2c5668','#99c2bd','#567887'),0,0,1600,960)
haze(1001,223,482,418,'#8adae4',.6);haze(1001,223,211,211,'#bcfaff',.78);oval('#e4fbef',1001,223,78)
for(let j=0;j<300;j++){let x=n(-74,74),y=n(-74,74);if(x*x+y*y<4200)oval('#6a99a213',x+1001,y+223,r()*11)}
for(let i=0;i<460;i++)haze(n(0,1600),n(-18,455),n(44,192),n(7,51),one(['#0c202e','#182f43','#a4cbd1']),r()*.39)
function building(x,y,w,col,pane,light){
rect(col,x,y,w,674-y)
for(let i=0;i<20;i++){let a=x+r()*w,b=n(4,26);rect(col,a,y-b,r()*12,b+4);if(i%5===0)rect(col,a,y-b*3,.9,b*3)}
for(let i=x+3;i<x+w-5;i+=pane)for(let j=y+8;j<656;j+=pane*1.65){
rect('#01091155',i,j,pane*.61,pane)
if(r()<light)rect(one(['#f7833666','#f7d59177','#a0ccda66','#f9823577']),i,j,pane*.52,pane*r())}
}
for(let i=0;i<28;i++)building(n(605,1320),n(308,527),n(31,89),'#4b7280',6,.24)
building(851,268,55,'#3a6170',7,.29);building(875,243,11,'#3a6170',5,.17)
for(let i=0;i<24;i++)building(n(560,1360),n(397,536),n(23,130),'#2d505f',10,.24)
haze(1030,511,476,294,'#afdfdd',.65)
let dark='#071219'
for(let side of [-1,1]){
c.save();c.translate(1020,0);c.scale(side,1)
for(let i=0;i<7;i++){
let x=[104,153,217,316,429,581,777][i],y=[370,307,198,57,-120,-30,-30][i]+n(-44,37),w=x*.77
let color=['#375667','#2e4c58','#193543','#132736','#0e1c27','#07121a','#050d12'][i]
building(x,y,w,color,11+i*3,.12)
path('#070f1799',[x,y,x+w*.64,y-w*.65,x+w*.64,675,x,654])
for(let j=0;j<11;j++){
let yy=y+j*(665-y)/11
let dy=(yy-601)*.39
path('#01111aab',[x,yy,x+w*.62,yy+dy],3+i)
for(let k=0;k<4;k++){let u=k/6,a=x+u*w+4,b=yy+dy*u+5,W=w*.101,H=(665-y)/18
path(r()<.12?'#f9a04e99':'#020c14cc',[a,b,a+W,b+dy*.101,a+W,b+dy*.101+H,a,b+H])
path('#33556455',[a,b,a,b+H],1.3)}
}
for(let j=0;j<4;j++)rect('#040f1766',x+j*w*.156,y,3,665-y)
for(let j=0;j<62;j++)rect('#030b1126',x+r()*w,y+r()*(660-y),r()*4,n(7,160))
}
c.restore()}
haze(1022,613,421,297,'#71c7dc',.81);haze(1040,628,198,150,'#c2fbf5',.9)
rect(gradient(650,960,'#1d3035','#122332','#040b12'),0,650,1600,310)
path('#64858e55',[987,650,1080,650,1400,960,482,960])
for(let [x,w,col] of [[1014,246,'#85cfe4'],[1241,69,'#ff562a'],[796,42,'#ff6022'],[672,46,'#ff3314'],[1350,88,'#ff4324']]){
haze(x,684,w,313,col,.37)
for(let j=0;j<680;j++){let y=n(651,961),dx=(y-650)*.004,a=x+n(-w,w)*(.36+dx)+(x-1014)*dx*.3
rect(col+one(['22','33','1a','55']),a,y,r()*w*.31,r()*2)}}
for(let x of [914,1122])path('#ceb48533',[x,657,x+4,657,x+(x-1012)*5+29,960,x+(x-1012)*5,960])
for(let j=0;j<6000;j++)rect('#04091088',r()*1600,n(650,960),r()*33,r()*2.3)
for(let j=0;j<250;j++){let x=r()*1600,y=n(650,960),w=r()*24;path('#040b10bb',[x,y,x+7,y-r()*9,x+w,y-2,x+w*1.4,y+1])}
for(let i=0;i<3;i++)cable(400,20+i*26,867,382,148+i*43,2)
for(let i=0;i<4;i++)cable(1144,369,1600,45+i*9,143+i*35,2.6)
cable(699,-15,1620,101,369,4);cable(699,-8,1620,101,399,2)
function sign(x,y,w,h,str,col){
haze(x,y+h*.5,135,h,col,.33);rect('#110f19',x-w/2,y,w,h);c.shadowBlur=12;c.shadowColor=col;c.strokeStyle=col;c.lineWidth=2;c.strokeRect(x-w/2+4,y+4,w-8,h-8)
c.font=w*.76+'px f0';c.textAlign='center';c.fillStyle=col;[...str].forEach((l,i)=>c.fillText(l,x,y+(i+.84)*h/str.length));c.shadowBlur=0}
sign(1300,124,60,282,'HOTEL','#ff3e23');sign(790,343,32,160,'BAR','#54f0ed')
function lamp(x,y,s){
c.save();c.translate(x,y);c.scale(s,Math.abs(s));rect(dark,-4,0,8,678);path(dark,[0,14,21,-18,80,-18],5);rect(dark,60,-21,39,10)
path(gradient(-11,255,'#c8faff63','#befaff00'),[63,-12,96,-12,176,245,-22,245]);haze(78,-11,87,68,'#64dfff',.59);haze(78,-11,36,17,'#afffff');rect('#efffff',64,-14,33,4);c.restore()}
lamp(726,313,1.14);lamp(1214,436,-.73);lamp(878,489,.51)
for(let [x,y,s] of [[763,604,1.2],[1215,600,.86],[1517,522,1.7],[550,425,.9]]){
haze(x,y,204*s,190*s,'#ff4b0b',.79)
for(let i=0;i<70;i++){let a=r()*98;s>0&&haze(x+n(-48,48),y-a*2.1,43,54,'#31232a',r()*.33)}
for(let i=0;i<65;i++){let a=n(-54,54)*s,b=r()*78*s;haze(x+a,y-b*.45,24,44,'#ff580c',.42);path(one(['#ff7a19','#f64a16','#ffd650']),[x+a-7,y,x+a+7,y,x+a+r()*17,y-b*.66,x+a+4,y-b*.64,x+a-5,y-b,x+a-1,y-b*.59,x+a-3,y-b*.47])}}
function auto(x,y,s){
c.save();c.translate(x,y);c.scale(s,Math.abs(s))
path('#071115',[-142,-58,-92,-70,-43,-112,45,-108,93,-72,132,-62,136,-13,112,-5,-140,-8])
path('#243a44',[-81,-69,-43,-106,37,-101,55,-69]);path('#051016',[-41,-109,-34,-68,-47,-68])
for(let j of [-1,1]){oval('#03080b',j*88,-16,25,30);rect('#fb3416',j*71-19,-51,38,9);haze(j*71,-46,59,34,'#ff3014',.82)}
rect('#a2a19a',-19,-30,38,13);rect('#404652',-95,-9,190,3)
c.restore()}
auto(724,719,1.17);auto(1254,673,-.68)
function figure(x,y,s,mirror,far){
c.save();c.translate(x,y);c.scale(s*mirror,s)
let col=far?'#162a30':'#060d12',rim=far?'#4e8586':'#537683'
let pts=[-24,-14,-20,-92,-13,-163,-17,-201,-6,-224,-9,-250,-17,-269,-12,-292,6,-301,23,-292,29,-277,22,-256,10,-247,16,-225,39,-207,57,-166,61,-129,70,-108,64,-93,61,-103,57,-96,53,-112,51,-126,42,-144,31,-171,20,-145,27,-112,24,-85,31,-33,44,-14,42,-6,19,-7,11,-28,4,-76,-4,-111,-10,-84,-8,-53,-17,-22,-13,-10,-36,-9]
path(col,pts);path(col,[-32,-202,-18,-232,-8,-243,12,-241,36,-219,53,-187,33,-162,-12,-181]);path(col,[-20,-224,-11,-257,12,-254,35,-209]);path(col,[-24,-137,-27,-112,-25,-93,-35,-16,-18,-9,3,-107,18,-118,21,-144])
path(col,[-8,-226,-29,-222,-44,-200,-49,-174,-58,-149,-69,-129,-70,-111,-66,-106,-64,-121,-54,-133,-36,-151,-26,-177,-18,-185,-19,-138,13,-141,20,-216])
path(col,[-27,-189,-20,-123,27,-135,31,-199,5,-232])
path(rim,[-69,-127,-59,-150,-49,-176,-45,-203,-29,-223,-6,-227],2)
if(!far){
path('#14202a',[-31,-203,-8,-216,9,-204,-17,-198,-21,-172,-26,-194,-37,-175])
path('#182a30',[-14,-123,0,-128,-12,-94,-17,-48])
for(let i=0;i<98;i++){let a=n(-23,26),b=n(-212,-137);path(one(['#63211b66','#18293188','#050c12']),[a,b,a+1,b-2,a+r()*6,b+r()*19])}
for(let i=0;i<20;i++){let a=n(-27,23);path(col,[a,-144,a+6,-143,a+3,-116+r()*11])}
for(let i=0;i<35;i++){let a=n(-13,19);path(col,[a,-287,a+4,-285,a+r()*6,-302-r()*5])}
path('#42616b',[-16,-270,-13,-292,-1,-301,17,-297,1,-297,-9,-290])
path('#253541',[-16,-268,-7,-282,8,-276,2,-272,-10,-273,-4,-268,-6,-260])
path('#491514',[-10,-261,3,-265,-5,-253,-9,-251])
for(let a of [-10,1]){haze(a,-271,7,6,'#ff3105',.74);oval('#ffb337',a,-271,1.8,1,-.2)}
for(let i=0;i<5;i++){path(col,[-69+i*2,-125,-70+i*2,-110,-68+i*2,-102+r()*8],1.6);path(col,[56+i*2,-111,53+i*3,-98,52+i*3,-91+r()*6],1.7)}
}
c.restore();haze(x,y,110*s,13*s,'#030b10',.95)}
for(let i=0;i<19;i++)figure(n(838,1230),n(655,683),n(.16,.37),r()<.5?1:-1,true)
figure(903,722,.68,-1,false);figure(1140,739,.86,1,false);figure(1030,686,.49,-1,false)
figure(1424,1027,2.37,1,false);figure(681,858,1.05,-1,false)
for(let i=0;i<370;i++){let x=n(525,1590),y=n(388,954);if(r()<.38||x>1230||x<810){path(one(['#ff9b43','#f03916','#ffda79']),[x,y,x+r()*3,y-r()*6],r()*1.9);haze(x,y,7,7,'#ff510a',.55)}}
for(let i=0;i<3100;i++){let x=r()*1600,y=r()*960;path('#a1d5e52a',[x,y,x-4,y+n(7,35)],n(.1,1))}
let fade=c.createLinearGradient(0,0,984,0)
fade.addColorStop(0,'#02080bf7');fade.addColorStop(.51,'#03090edd');fade.addColorStop(.82,'#02070c3f');fade.addColorStop(1,'#04080b00');rect(fade,0,0,1600,960)
rect(gradient(0,960,'#02060a77','#00000000','#00000000','#02060999'),0,0,1600,960)
let im=c.getImageData(0,0,1920,1152),d=im.data
for(let i=0;i<d.length;i+=4){let k=(r()-.5)*14;d[i]+=k;d[i+1]+=k;d[i+2]+=k}
c.putImageData(im,0,0)
return sheet}
let illustration,logo
function emblem(){
let a=document.createElement('canvas');a.width=940;a.height=780
let c=a.getContext('2d')
function line(str,y,size,color){c.font=size+'px f0';c.fillStyle=color;c.fillText(str,6,y,925)}
line('DEAD',393,441,'#f4f1e6');line('AVENUE',732,350,'#ff4929')
c.globalCompositeOperation='destination-out'
for(let i=0;i<19600;i++){
c.fillStyle='rgba(0,0,0,'+R()*.93+')';let x=R()*940,y=R()*780,s=R()**8*5;c.fillRect(x,y,s+.4,rand(.6,3))
if(i%49===0)c.fillRect(x,y,rand(4,23),1.7)}
return a}
const icon=(d,s=24)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'
let book=icon('<path d="m2 5 5-2 10 3 5-2v15l-5 2-10-3-5 2zM7 3v15M17 6v15"/>'),skull=icon('<path d="M7 17C0 15 2 3 12 3s12 12 5 14v4H7zM10 19v2m4-2v2"/><circle cx="8.4" cy="12" r="1.65" fill="currentColor"/><circle cx="15.6" cy="12" r="1.65" fill="currentColor"/>'),gear=icon('<circle cx="12" cy="12" r="3"/><path d="M10 2h4l1 3 3-1 3 4-2 2v4l2 2-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-2v-4L3 8l3-4 3 1z"/>',19),kb=icon('<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.1M9 9h.1m4 0h.1m4 0h.1M5 12h.1M9 12h.1m4 0h.1m4 0h.1M8 15h8"/>',21),arrow=icon('<path d="m9 5 7 7-7 7"/>',20)
drawHome=()=>{
let a=$('art');a.hidden=false;illustration??=poster();logo??=emblem()
a.width=innerWidth*1.2;a.height=innerHeight*1.2
let scale=Math.max(a.width/1920,a.height/1152)
a.getContext('2d').drawImage(illustration,(a.width-1920*scale)*.68,(a.height-1152*scale)*.56,1920*scale,1152*scale)
let modeButton=(sym,name,info,id,cls)=>button(sym+'<strong>'+name+'</strong><small>'+info+'</small>'+arrow,id,'mode '+cls)
$('panel').innerHTML='<div class="sector"><span></span> QUARANTINE ZONE　/　07</div><h1 aria-label="Dead Avenue"></h1>'+modeButton(book,'Story Mode','~8 MIN','story','primary')+modeButton(skull,'Survival',best?'BEST '+best:'ENDLESS','survival','')+'<div class="tools">'+button(gear+'Settings','settings')+button(kb+'Controls','controls')+'</div>'
$('panel').querySelector('h1').append(logo)}
