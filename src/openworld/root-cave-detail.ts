import * as THREE from 'three';
import {landmarkEffectTime} from './scenery-model.ts';

type Part={geometry:THREE.BufferGeometry;color:string};
let stoneMap:THREE.Texture|undefined,barkMap:THREE.Texture|undefined;
function texture(bark:boolean){
  if(typeof document==='undefined')return undefined;
  let map=bark?barkMap:stoneMap;
  if(!map){
    map=new THREE.TextureLoader().load('/openworld-art/materials/'+(bark?'mother-tree-atlas-v1.png':'landmark-stone-atlas-v1.png'));
    map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;
    if(bark)barkMap=map;else{map.flipY=false;stoneMap=map;}
  }
  return map;
}
function solid(parts:Part[],bark=false){
  const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[];
  for(const part of parts){
    const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry;
    if(!g.getAttribute('normal'))g.computeVertexNormals();
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),color=new THREE.Color(part.color);
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(color.r,color.g,color.b);
      const u=uv?uv.getX(i):p.getX(i)*.15+.5,v=uv?uv.getY(i):p.getY(i)*.15;
      uvs.push(bark?(.005+u*.99)/3:u,bark?(.005+v*.99)/4:(.005+v*.99)/5);
    }
    if(g!==part.geometry)g.dispose();part.geometry.dispose();
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  const map=texture(bark),material=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:1,flatShading:!bark,bumpMap:map,bumpScale:bark?.018:.025});
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** L02: an actual recessed cave vault embraced by three ancient silver roots. */
export function rootCaveEntranceModel(size=6.8){
  const rock:Part[]=[],wood:Part[]=[],moss:Part[]=[],lamps:Part[]=[];
  const point=(x:number,y:number,z:number)=>new THREE.Vector3(x*size,y*size,z*size);
  const face=(target:Part[],a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,d:THREE.Vector3,color:string)=>{
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute([...a.toArray(),...b.toArray(),...c.toArray(),...a.toArray(),...c.toArray(),...d.toArray()],3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));geometry.computeVertexNormals();target.push({geometry,color});
  };
  const outer:THREE.Vector2[]=[new THREE.Vector2(.51,0)],inner:THREE.Vector2[]=[new THREE.Vector2(.205,0)];
  for(let i=0;i<=24;i++){
    const a=i*Math.PI/24;
    outer.push(new THREE.Vector2(Math.cos(a)*(.49+.015*Math.sin(a*5)),.045+Math.sin(a)*(.565+.018*Math.cos(a*7))));
    inner.push(new THREE.Vector2(Math.cos(a)*.205,.19+Math.sin(a)*.25));
  }
  outer.push(new THREE.Vector2(-.51,0));inner.push(new THREE.Vector2(-.205,0));
  const front=(i:number,t:number)=>{
    const p=inner[i].clone().lerp(outer[i],t),ripple=.008*Math.sin(i*2.3+t*7);
    return point(p.x,p.y,.17-t*.085+ripple);
  };
  for(let i=0;i+1<outer.length;i++){
    for(let band=0;band<3;band++){
      const t=band/3,next=(band+1)/3;
      face(rock,front(i,t),front(i,next),front(i+1,next),front(i+1,t),['#78847e','#8a8e98','#65736f','#a0a6a0'][(i*3+band)%4]);
    }
    const of=front(i,1),on=front(i+1,1),ob=point(outer[i].x*.86,outer[i].y*.94,-.32),obn=point(outer[i+1].x*.86,outer[i+1].y*.94,-.32);
    face(rock,of,ob,obn,on,i%3?'#65736f':'#7d8780');
    for(let depth=0;depth<4;depth++){
      const near=depth/4,far=(depth+1)/4;
      const tunnel=(index:number,t:number)=>point(inner[index].x*(1-t*.16),inner[index].y*(1-t*.08),.17-t*.53);
      face(rock,tunnel(i,near),tunnel(i+1,near),tunnel(i+1,far),tunnel(i,far),['#4e625a','#344b42','#23392f','#15291f'][depth]);
    }
  }
  const back=new THREE.Shape();inner.forEach((p,i)=>i?back.lineTo(p.x*size*.84,p.y*size*.92):back.moveTo(p.x*size*.84,p.y*size*.92));back.closePath();
  rock.push({geometry:new THREE.ShapeGeometry(back).translate(0,0,-size*.365),color:'#0b1712'});
  rock.push({geometry:new THREE.BoxGeometry(size*.42,size*.018,size*.54).translate(0,-size*.003,-size*.08),color:'#455449'});
  const boulder=(x:number,y:number,z:number,w:number,h:number,d:number,i:number)=>{
    const geometry=new THREE.IcosahedronGeometry(size,1).scale(w,h,d).rotateY(i*.77).rotateZ(Math.sin(i)*.16).translate(x*size,y*size,z*size);
    const p=geometry.getAttribute('position');
    for(let n=0;n<p.count;n++){
      const dent=1+.035*Math.sin(p.getX(n)*17+p.getY(n)*23+p.getZ(n)*31);
      p.setXYZ(n,(p.getX(n)-x*size)*dent+x*size,(p.getY(n)-y*size)*dent+y*size,(p.getZ(n)-z*size)*dent+z*size);
    }
    geometry.computeVertexNormals();rock.push({geometry,color:i%3===0?'#8a8e98':i%2?'#66756c':'#78857b'});
  };
  for(const [i,n]of [[-.43,.12,.06,.115,.15,.14],[.43,.14,.02,.13,.17,.15],[-.33,.39,.01,.14,.17,.15],[.33,.40,-.015,.13,.17,.14],[-.13,.57,-.05,.17,.11,.16],[.11,.58,-.11,.16,.12,.15],[-.46,.035,.22,.10,.055,.09],[.47,.035,.20,.10,.06,.09]].entries())boulder(n[0],n[1],n[2],n[3],n[4],n[5],i);
  const limb=(nodes:number[][],radius:number,color:string,taper=.70)=>{
    const path=nodes.map(([x,y,z])=>point(x,y,z)),curve=new THREE.CatmullRomCurve3(path),geometry=new THREE.TubeGeometry(curve,32,radius*size,9),p=geometry.getAttribute('position');
    for(let ring=0;ring<=32;ring++){
      const t=ring/32,c=curve.getPointAt(t),factor=1-t*taper;
      for(let side=0;side<=9;side++){const i=ring*10+side,ridge=1+.055*Math.sin(side*Math.PI*2/3+t*4);p.setXYZ(i,c.x+(p.getX(i)-c.x)*factor*ridge,c.y+(p.getY(i)-c.y)*factor*ridge,c.z+(p.getZ(i)-c.z)*factor*ridge);}
    }
    geometry.computeVertexNormals();wood.push({geometry,color});
    return path;
  };
  const roots=[
    [[-.47,.015,.23],[-.39,.20,.24],[-.31,.47,.20],[-.13,.64,.08],[.11,.66,-.25]],
    [[.48,.015,.17],[.40,.22,.22],[.34,.45,.12],[.18,.61,-.10],[.07,.67,-.30]],
    [[-.39,.30,.18],[-.30,.51,.23],[-.08,.63,.25],[.17,.63,.15],[.37,.48,.03],[.47,.19,-.09]]
  ];
  for(const [i,nodes]of roots.entries()){
    const path=limb(nodes,i===2?.034:.045,i===1?'#8e8a80':'#b8b0a0',.45);
    for(const side of [-1,1]){
      const line=path.map((p,j)=>p.clone().add(point(side*.008,.018*(1-j/path.length),.021)));
      wood.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line),28,size*.0016,3),color:side>0?'#d0c8b8':'#5f5a52'});
    }
  }
  for(const side of [-1,1]){
    limb([[side*.36,.37,.20],[side*.28,.22,.23],[side*.32,.09,.30],[side*.48,.008,.35]],.014,'#8e8a80');
    limb([[side*.40,.15,.23],[side*.51,.045,.25],[side*.58,.006,.33]],.009,'#5f5a52');
    for(let strand=0;strand<4;strand++){
      const x=side*(.238+strand*.012),length=.055+strand%3*.023;
      limb([[x,.32+strand*.017,.13],[x+side*.006,.28,.15],[x-side*.008,.28-length,.15]],.0038,'#8e8a80',.85);
    }
  }
  for(let patch=0;patch<38;patch++){
    const side=patch%2?1:-1,level=Math.floor(patch/2)%4;
    const x=side*(.27+(patch%5)*.042),y=.025+level*.125,z=.17+Math.sin(patch*2.4)*.045;
    moss.push({geometry:new THREE.SphereGeometry(size*.016,6,3).scale(1,.30,.75).rotateY(patch).translate(x*size,y*size,z*size),color:patch%3?'#426440':'#71845a'});
  }
  for(let crack=0;crack<7;crack++){
    const side=crack%2?1:-1,x=side*(.29+crack%3*.055),y=.12+crack%3*.11;
    const path=[[x,y+.08,.20],[x+side*.013,y+.04,.205],[x-side*.012,y,.21]].map(([x,y,z])=>point(x,y,z));
    rock.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),6,size*.0018,3),color:'#3b4b43'});
  }
  for(const [i,[x,y,z,r]]of [[-.31,.10,.24,.038],[-.35,.21,.22,.033],[-.29,.29,.18,.028],[.29,.045,.27,.024],[.36,.09,.22,.031],[.27,.16,.19,.022]].entries()){
    lamps.push({geometry:new THREE.CylinderGeometry(size*.004,size*.006,size*.035,6).translate(x*size,(y-.013)*size,z*size),color:'#d8e8d2'});
    const profile=[[0,.012],[r*.40,.010],[r*.85,.002],[r,-.007],[r*.70,-.010],[0,-.006]].map(([r,y])=>new THREE.Vector2(r*size,y*size));
    lamps.push({geometry:new THREE.LatheGeometry(profile.reverse(),12).translate(x*size,y*size,z*size),color:i%2?'#9ff3ec':'#e8fff2'});
  }
  const mesh=solid(rock);mesh.material.side=THREE.DoubleSide;mesh.add(solid(wood,true),solid(moss));
  const mushrooms=solid(lamps);mushrooms.material.emissive.set('#9ff3ec');mushrooms.material.emissiveIntensity=.65;
  mushrooms.material.onBeforeCompile=shader=>{shader.uniforms.rootCaveTime=landmarkEffectTime;shader.fragmentShader='uniform float rootCaveTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=.75+.25*sin(rootCaveTime*1.35);');};mushrooms.material.customProgramCacheKey=()=> 'root-cave-mushrooms-v1';mesh.add(mushrooms);
  const light=new THREE.PointLight('#72c9c1',1.1,4,2);light.position.set(0,.70,.15);mesh.add(light);
  return mesh;
}
