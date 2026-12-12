import * as THREE from 'three';

/** Small repeating terrain textures; three hard stone tones, no filtering or per-tile materials. */
export function caveStoneTexture(wall=false){
 const size=64,pixels=new Uint8Array(size*size*4);
 const palette=wall?[[78,71,74],[101,91,95],[126,113,113]]:[[116,105,100],[139,127,118],[160,148,135]];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const band=(y+Math.floor(x/13)*2)%16;
  const seam=wall?(band===0||band===1):((y+Math.floor(x/17)*3)%29===0);
  const crack=wall?((x+Math.floor(y/11)*3)%31===0&&band<10):((x+Math.floor(y/9)*2)%37===0&&y%23<13);
  const chip=(x*7+y*11)%113<3;
  const tone=seam||crack?0:chip||band===3?2:1,index=(y*size+x)*4;
  pixels.set([...palette[tone],255],index);
 }
 const texture=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
 texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=texture.minFilter=THREE.NearestFilter;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=false;texture.needsUpdate=true;
 return texture;
}
