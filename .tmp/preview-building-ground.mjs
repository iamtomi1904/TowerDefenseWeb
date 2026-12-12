import * as THREE from 'three';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {BUILDING_GROUND_CONTACTS} from '../src/openworld/building-ground-data.ts';
import {buildingGroundGeometry} from '../src/openworld/building-ground-projection.ts';
const width=1000,height=850,camera=new THREE.OrthographicCamera(-16,16,13.6,-13.6,.1,300);camera.position.set(65,59,65);camera.lookAt(0,6,0);camera.updateMatrixWorld();
const project=(p)=>{const v=new THREE.Vector3(...p).project(camera);return [(v.x+1)*width/2,(1-v.y)*height/2];};
const a=process.argv[2]??'village_council',q=Number(process.argv[3]??0),specs={village_council:[12,10,16],village_weapon_shop:[8,6,10],village_dining_house:[12,10,14],house_cabin:[9.18,9.18*.7,9.18]},[w,d,extent]=specs[a],W=q%2?d:w,D=q%2?w:d;
const g=buildingGroundGeometry({contact:BUILDING_GROUND_CONTACTS[a][q],width:W,depth:D,imageHeight:extent,rotation:q},{x:1,z:1}),p=g.attributes.position,uv=g.attributes.uv,idx=g.index,meta=await sharp(`public/openworld-art/public-buildings/${a}${q?'_r'+q:''}.png`).metadata(),texture=(await fs.readFile(`public/openworld-art/public-buildings/${a}${q?'_r'+q:''}.png`)).toString('base64');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}"><defs><image id="tex" width="${meta.width}" height="${meta.height}" xlink:href="data:image/png;base64,${texture}"/></defs><rect width="100%" height="100%" fill="#5c6a45"/>`;
for(let n=-14;n<=14;n+=2)for(const edge of [[[-14,0,n],[14,0,n]],[[n,0,-14],[n,0,14]]]){const [s,t]=edge.map(project);svg+=`<path d="M${s}L${t}" stroke="#31402c" stroke-width="1"/>`;}
const triangles=[];
for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j)),src=ids.map(j=>[uv.getX(j)*meta.width,(1-uv.getY(j))*meta.height]),v=ids.map(j=>[p.getX(j),p.getY(j),p.getZ(j)]),dst=v.map(project),[s0,s1,s2]=src,[t0,t1,t2]=dst,det=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(det)<1e-8)continue;
 const a=((t1[0]-t0[0])*(s2[1]-s0[1])-(t2[0]-t0[0])*(s1[1]-s0[1]))/det,b=((t1[1]-t0[1])*(s2[1]-s0[1])-(t2[1]-t0[1])*(s1[1]-s0[1]))/det,c=((s1[0]-s0[0])*(t2[0]-t0[0])-(s2[0]-s0[0])*(t1[0]-t0[0]))/det,d=((s1[0]-s0[0])*(t2[1]-t0[1])-(s2[0]-s0[0])*(t1[1]-t0[1]))/det,e=t0[0]-a*s0[0]-c*s0[1],f=t0[1]-b*s0[0]-d*s0[1];
 const center=v.reduce((acc,v)=>acc.add(new THREE.Vector3(...v)),new THREE.Vector3()).multiplyScalar(1/3),depth=center.distanceToSquared(camera.position);triangles.push({depth,body:`<clipPath id="c${i}"><polygon points="${dst.map(t=>t.join(',')).join(' ')}"/></clipPath><g clip-path="url(#c${i})"><use xlink:href="#tex" transform="matrix(${a},${b},${c},${d},${e},${f})"/></g>`});
}
triangles.sort((a,b)=>b.depth-a.depth);svg+=triangles.map(t=>t.body).join('');for(const edge of [[[-W/2,.03,D/2],[W/2,.03,D/2]],[[W/2,.03,D/2],[W/2,.03,-D/2]]]){const [s,t]=edge.map(project);svg+=`<path d="M${s}L${t}" stroke="#e8dd74" stroke-width="3" fill="none"/>`;}
svg+='</svg>';await sharp(Buffer.from(svg)).png().toFile(`docs/art-map-upgrade/previews/${a}-ground-v2-r${q}.png`);console.log(a,q);
