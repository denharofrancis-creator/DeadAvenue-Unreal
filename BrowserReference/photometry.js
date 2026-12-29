import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
function unpack(base64){
  const s=atob(base64),out=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i)
  return out
}
function skyRadiance(){
  const raw=new RGBELoader().parse(unpack('__FILE_city.hdr__').buffer)
  const hdr=new T.DataTexture(raw.data,raw.width,raw.height,T.RGBAFormat,raw.type)
  hdr.mapping=T.EquirectangularReflectionMapping
  hdr.colorSpace=T.LinearSRGBColorSpace
  hdr.magFilter=hdr.minFilter=T.LinearFilter
  hdr.flipY=true;hdr.needsUpdate=true
  const pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromEquirectangular(hdr).texture
  pm.dispose();hdr.dispose()
  scene.environmentRotation.y=1.04
  scene.environmentIntensity=.125
}
