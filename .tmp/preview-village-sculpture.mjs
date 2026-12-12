import * as THREE from 'three';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import {personSculpture,deerSculpture,sculptureMaterial} from '../src/openworld/village-sculpture.ts';
async function render(root,file,target=[0,2.5,0],span=4.5){
 const size=900,camera=new THREE.OrthographicCamera(-span,span,span,-span,.1,100);camera.position.set(10,8,12);camera.lookAt(...target);camera.updateMatrixWorld();root.updateMatrixWorld(true);
 const faces=[],light=new THREE.Vector3(-.5,1,.8).normalize(),view=new THREE.Vector3().subVectors(camera.position,new THREE.Vector3(...target)).normalize();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,c=g.attributes.color,idx=g.index,mat=Array.isArray(o.material)?o.material[0]:o.material,n=idx?.count??p.count;
  for(let i=0;i<n;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k),v=ids.map(k=>new THREE.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld)),normal=new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(v[1],v[0]),new THREE.Vector3().subVectors(v[2],v[0])).normalize();if(normal.dot(view)<0&&mat.side!==THREE.DoubleSide)continue;
   const color=c?new THREE.Color().setRGB(c.getX(ids[0]),c.getY(ids[0]),c.getZ(ids[0])):mat.color.clone();color.multiplyScalar(.64+.42*Math.max(0,normal.dot(light)));const centroid=v.reduce((a,b)=>a.add(b),new THREE.Vector3()).multiplyScalar(1/3);const depth=centroid.distanceToSquared(camera.position),points=v.map(t=>{t.project(camera);return `${((t.x+1)*size/2).toFixed(1)},${((1-t.y)*size/2).toFixed(1)}`;}).join(' ');faces.push({depth,svg:`<polygon points="${points}" fill="#${color.getHexString()}"/>`});
  }
 });faces.sort((a,b)=>b.depth-a.depth);const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="#233b36"/>${faces.map(f=>f.svg).join('')}</svg>`;await fs.mkdir('docs/art-map-upgrade/previews',{recursive:true});await sharp(Buffer.from(svg)).png().toFile(file);console.log(file,faces.length,'triangles');
}
const group=new THREE.Group();for(const [i,role]of ['seeder','child','elder','deer'].entries()){const g=role==='deer'?deerSculpture():personSculpture(role),mesh=new THREE.Mesh(g,sculptureMaterial());mesh.position.set((i-1.5)*1.9,0,0);group.add(mesh);}await render(group,'docs/art-map-upgrade/previews/ben-lau-small-statues-mesh.png',[0,.85,0],4.5);
