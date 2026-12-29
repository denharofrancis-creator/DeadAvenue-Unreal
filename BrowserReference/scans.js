const scanSet={
 asphalt:['__FILE_asphalt-diff.webp__','__FILE_asphalt-nor_gl.webp__','__FILE_asphalt-arm.webp__'],
 brick:['__FILE_brick-diff.webp__','__FILE_brick-nor_gl.webp__','__FILE_brick-arm.webp__'],
 rust:['__FILE_rust-diff.webp__','__FILE_rust-nor_gl.webp__','__FILE_rust-arm.webp__'],
 concrete:['__FILE_concrete-diff.webp__','__FILE_concrete-nor_gl.webp__','__FILE_concrete-arm.webp__']
}
const scanLoader=new T.TextureLoader(),surfaceCache=new Map()
const scansReady=Promise.all(Object.values(scanSet).flatMap(row=>row.map(async(src,i)=>{
 let tex=await scanLoader.loadAsync('data:image/webp;base64,'+src)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 tex.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;row[i]=tex
})))
let wetClock={value:0},wetLevel={value:.84}
const puddleGLSL=`
float hashWet(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float patchy(vec2 p){
 vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashWet(b),hashWet(b+vec2(1,0)),f.x),mix(hashWet(b+vec2(0,1)),hashWet(b+1.),f.x),f.y);
}
float poolsAt(vec2 world){
 vec2 p=world*vec2(.69,.91);
 return smoothstep(.28,.64,patchy(p*.32)*.48+patchy(p*1.3)*.30+patchy(p*3.7)*.14+patchy(p*19.)*.08);
}`
function scanned(name,meters,tint,roughness,scaleN,mode='wall'){
 const key=[name,meters,tint,roughness,scaleN,mode].join('-')
 if(surfaceCache.has(key))return surfaceCache.get(key)
 let [base,nor,arm]=scanSet[name]
 let mat=new T.MeshStandardMaterial({color:tint,map:base,normalMap:nor,normalScale:new T.Vector2(scaleN,scaleN),roughness:roughness,roughnessMap:arm,aoMap:arm,aoMapIntensity:.91,metalness:1,metalnessMap:arm})
 mat.customProgramCacheKey=()=>key
 mat.onBeforeCompile=s=>{
  s.uniforms.moisture=wetLevel
  s.vertexShader='varying vec3 vScene;\n'+s.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  vec4 sceneCoord=vec4(position,1.);
  #ifdef USE_INSTANCING
   sceneCoord=instanceMatrix*sceneCoord;
  #endif
  vScene=(modelMatrix*sceneCoord).xyz;
  vec3 n0=normal;
  #ifdef USE_INSTANCING
  n0=mat3(instanceMatrix)*normal;
  #endif
  n0=normalize(mat3(modelMatrix)*n0);
  vec3 axis=abs(n0);
  vec2 planar=axis.x>.55?vec2(-vScene.z*sign(n0.x),vScene.y):axis.z>.55?vec2(vScene.x*sign(n0.z),vScene.y):vec2(vScene.x,-vScene.z);
  ${mode==='ground'?'planar=vec2(vScene.x,-vScene.z);':''}
  vMapUv=planar/${meters.toFixed(3)};
  vNormalMapUv=vRoughnessMapUv=vMetalnessMapUv=vAoMapUv=vMapUv;
  `)
  s.fragmentShader='uniform float moisture;varying vec3 vScene;\n'+puddleGLSL+"\n"+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 w=vScene.xz;
    float patina=patchy((w+vScene.y)*.7);
    float wetness=poolsAt(w)*moisture;
    ${mode==='ground'?`
    vec2 offsetUV=vMapUv*vec2(-.76,.87)+vec2(.353,.77);
    float second=smoothstep(.21,.69,patchy(w*.238));
    diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,offsetUV).rgb*diffuse,second);
    diffuseColor.rgb*=(.69+.38*patina)*(1.-.51*wetness);
    `:mode==='masonry'?`
    float drip=patchy(vMapUv*vec2(36.,1.5));
    float dirt=patchy(vMapUv*vec2(2.71,1.17)+.58*patina);
    float streak=smoothstep(.44,.8,drip*.68+dirt*.32);
    float rise=smoothstep(.15,2.36,vScene.y+patina*.62);
    float soot=1.-smoothstep(0.,2.5,length((vScene-vec3(-12.,11.88,7.82))*vec3(1.,.36,1.)));
    wetness=moisture*(.32+.68*streak);
    diffuseColor.rgb*=mix(vec3(.38,.34,.28),vec3(1.12,1.08,1.),.46*dirt+.54*rise);
    diffuseColor.rgb*=(.71+.43*patina)*(1.-.33*streak-.21*wetness)*(1.-.87*soot);
    `:`diffuseColor.rgb*=.59+.53*patina+.06*patchy(vMapUv*5.);
    diffuseColor.rgb*=mix(.52,1.,smoothstep(.1,1.36,vScene.y+patina*.53));`}
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    ${mode==='ground'?'roughnessFactor=mix(roughnessFactor,.12,wetness);':mode==='masonry'?'roughnessFactor*=1.-.42*wetness;':'roughnessFactor*=.91+.15*patina;'}
  `)
 }
 surfaceCache.set(key,mat);return mat
}
function wetSurface(){
 road=mesh(scenery,scanned('asphalt',4.04,0x747f91,.94,.76,'ground'),0,-.01,-27,60,112,1,4)
 road.rotation.x=-PI/2;road.receiveShadow=true
 mirror=new Reflector(new T.PlaneGeometry(60,112),{textureWidth:640,textureHeight:384,color:0xffffff,clipBias:.002})
 mirror.rotation.x=-PI/2;mirror.position.set(0,.002,-27);mirror.material.transparent=true;mirror.material.depthWrite=false
 Object.assign(mirror.material.uniforms,{wetness:wetLevel,clock:wetClock,wet:{value:scanSet.asphalt[1]}})
 mirror.material.vertexShader='varying vec2 ground;\n'+mirror.material.vertexShader.replace('vUv = textureMatrix','ground=(modelMatrix*vec4(position,1.)).xz;vUv = textureMatrix')
 mirror.material.fragmentShader=`varying vec4 vUv;varying vec2 ground;uniform sampler2D wet;uniform float wetness;uniform float clock;uniform sampler2D tDiffuse;
 ${puddleGLSL}
 void main(){
 float p=poolsAt(ground);
 vec2 tc=ground*vec2(1.,-1.)/4.04;
 vec2 bumps=texture2D(wet,tc).xy-.5;
 vec2 drift=texture2D(wet,tc*.35+vec2(clock*.007,.0)).xy-.5;
 vec2 tap=vUv.xy/vUv.w+(bumps+drift*.23)*vec2(.012,.048)*(1.2-p*.81);
 vec3 color=texture2D(tDiffuse,tap).rgb*.52+(texture2D(tDiffuse,tap+vec2(.001,.006)).rgb+texture2D(tDiffuse,tap-vec2(.001,.006)).rgb)*.24;
 gl_FragColor=vec4(color*vec3(.84,.92,1.),clamp((.046+.617*p)*wetness,.0,.69));
 }`
 let reflect=mirror.onBeforeRender,last=-10
 mirror.onBeforeRender=function(...args){if(frames-last>=(level===2?1:3)){last=frames
   // Water needs masses, lamps, window bays and signs. Skip small hardware in this pass.
   if(ward)for(let b of ward.batches.values()){b.full=b.m.count;b.m.count=b.reflected||0}
   try{reflect.apply(this,args)}finally{if(ward)for(let b of ward.batches.values())b.m.count=b.full}}}
 world.add(mirror);mirror.visible=level>0&&rainAmount>.025
}
