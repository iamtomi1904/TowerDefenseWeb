import * as THREE from 'three';
import {landmarkEffectTime} from './scenery-model.ts';

type Piece={geometry:THREE.BufferGeometry;color:string};
let stoneTexture:THREE.Texture|undefined;
function stoneMap(){
 if(typeof document==='undefined')return null;
 if(!stoneTexture){stoneTexture=new THREE.TextureLoader().load('/openworld-art/materials/landmark-stone-atlas-v1.png');stoneTexture.flipY=false;stoneTexture.colorSpace=THREE.SRGBColorSpace;stoneTexture.magFilter=stoneTexture.minFilter=THREE.NearestFilter;stoneTexture.generateMipmaps=false;}
 return stoneTexture;
}
function merge(pieces:Piece[]){
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[];
 for(const piece of pieces){
  const source=piece.geometry.index?piece.geometry.toNonIndexed():piece.geometry;
  if(!source.getAttribute('normal'))source.computeVertexNormals();
  const p=source.getAttribute('position'),n=source.getAttribute('normal'),uv=source.getAttribute('uv'),color=new THREE.Color(piece.color);
  for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(color.r,color.g,color.b);uvs.push(uv?uv.getX(i):.5,.0005+(uv?uv.getY(i):.5)*.198);}
  if(source!==piece.geometry)source.dispose();piece.geometry.dispose();
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));return geometry;
}
function owned<M extends THREE.Material>(geometry:THREE.BufferGeometry,material:M){const mesh=new THREE.Mesh(geometry,material);mesh.userData={card:true,ownedMaterial:true};return mesh;}

/** C09: distinct broken octahedral halves, damaged AI VAN engraving and lam flowers. */
export function detailedBrokenWaystoneModel(size=8.2){
 const root=new THREE.Group();root.name='broken-waystone';root.rotation.y=Math.PI/4;
 const stone:Piece[]=[],flowers:Piece[]=[];
 const block=(w:number,h:number,d:number,x:number,y:number,z:number,color:string)=>stone.push({geometry:new THREE.BoxGeometry(w*size,h*size,d*size).translate(x*size,y*size,z*size),color});
 const tier=(width:number,depth:number,height:number,y:number,color:string)=>{
  const edge=.025,shape=new THREE.Shape();
  for(const [i,[x,z]]of [[-width/2+edge,-depth/2],[width/2-edge,-depth/2],[width/2,-depth/2+edge],[width/2,depth/2-edge],[width/2-edge,depth/2],[-width/2+edge,depth/2],[-width/2,depth/2-edge],[-width/2,-depth/2+edge]].entries()){if(i===0)shape.moveTo(x*size,z*size);else shape.lineTo(x*size,z*size);}
  shape.closePath();stone.push({geometry:new THREE.ExtrudeGeometry(shape,{depth:height*size,bevelEnabled:true,bevelSize:size*.003,bevelThickness:size*.003,bevelSegments:1}).rotateX(-Math.PI/2).translate(0,y*size,0),color});
 };
 tier(.72,.51,.075,0,'#777866');tier(.57,.39,.085,.075,'#98947b');
 block(.49,.054,.004,0,.116,-.198,'#686b59');block(.474,.044,.004,0,.116,-.201,'#98947b');
 const letters=[['01110','10001','10001','11111','10001','10001','10001'],['111','010','010','010','010','010','111'],['10001','10001','10001','10001','01010','01010','00100'],['01110','10001','10001','11111','10001','10001','10001'],['10001','11001','11001','10101','10011','10011','10001']];
 let cursor=-.205;
 for(let letter=0;letter<letters.length;letter++){
  for(let y=0;y<7;y++)for(let x=0;x<letters[letter][y].length;x++)if(letters[letter][y][x]==='1'&&(letter<2||(x+y*3+letter)%4!==0))block(.0055,.0045,.002,cursor+x*.007,.139-y*.006,-.204,letter<2?'#394336':'#777965');
  if(letter===3){block(.006,.003,.002,cursor+.007,.148,-.204,'#777965');block(.006,.003,.002,cursor+.021,.148,-.204,'#777965');}
  cursor+=(letters[letter][0].length+1)*.007+(letter===1?.015:0);
 }
 for(let scratch=0;scratch<7;scratch++)stone.push({geometry:new THREE.BoxGeometry(size*.105,size*.0018,size*.002).rotateZ(.18+scratch*.12).translate(size*.092,size*(.105+scratch*.005),-size*.206),color:'#b8b39a'});
 for(const [x,z,turn]of [[-.28,-.17,.4],[.27,.13,-.5],[-.25,.16,.8]]){
  const points=[new THREE.Vector3(x*size,.162*size,z*size),new THREE.Vector3((x+.045)*size,.162*size,(z+.03)*size),new THREE.Vector3((x+.075)*size,.162*size,(z+.07)*size)];
  stone.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),6,size*.0018,3).rotateY(turn),color:'#535a49'});
 }
 const stoneMaterial=new THREE.MeshStandardMaterial({map:stoneMap(),vertexColors:true,roughness:1,flatShading:true});stoneMaterial.bumpMap=stoneMaterial.map;stoneMaterial.bumpScale=.014;
 const plinth=owned(merge(stone),stoneMaterial);plinth.rotation.z=-Math.PI*8/180;plinth.castShadow=plinth.receiveShadow=true;root.add(plinth);
 const ring=Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return new THREE.Vector3(Math.cos(a)*.14*size,(.44+[.013,-.018,.021,-.012][i])*size,Math.sin(a)*.14*size);});
 const lower=new THREE.Group();lower.position.set(-size*.065,size*.16,0);lower.rotation.z=-Math.PI*8/180-.06;root.add(lower);
 const fallen=new THREE.Group();fallen.position.set(size*.38,size*.142,size*.13);fallen.rotation.set(0,.20,-1.30);root.add(fallen);
 const makeHalf=(upper:boolean,holder:THREE.Group)=>{
  const corners=ring.map(p=>new THREE.Vector3(p.x,upper?p.y-.44*size:p.y,p.z)),tip=new THREE.Vector3(0,upper?.44*size:0,0),centre=new THREE.Vector3(0,upper?0:.44*size,0),parts:Piece[]=[];
  const triangle=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,color:string)=>{const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute([...a.toArray(),...b.toArray(),...c.toArray()],3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,0,1,1,1],2));geometry.computeVertexNormals();parts.push({geometry,color});};
  for(let face=0;face<4;face++){
   const next=(face+1)%4,c=['#72c9c1','#367d7a','#bfe8e4','#9bd1cd'][face];
   if(upper){triangle(corners[face],tip,corners[next],c);triangle(centre,corners[face],corners[next],face%2?'#6ca6a3':'#8fc5bf');}
   else{triangle(tip,corners[face],corners[next],c);triangle(centre,corners[next],corners[face],face%2?'#6ca6a3':'#8fc5bf');}
  }
  const material=new THREE.ShaderMaterial({uniforms:{brokenTime:landmarkEffectTime,shardSize:{value:size},shardPhase:{value:upper?.38:0}},toneMapped:false,
   vertexShader:'attribute vec3 color;varying vec3 crystalColor,crystalNormal,crystalView,crystalLocal;void main(){crystalColor=color;crystalNormal=normalize(normalMatrix*normal);vec4 view=modelViewMatrix*vec4(position,1.0);crystalView=-view.xyz;crystalLocal=position;gl_Position=projectionMatrix*view;}',
   fragmentShader:'uniform float brokenTime,shardSize,shardPhase;varying vec3 crystalColor,crystalNormal,crystalView,crystalLocal;void main(){vec3 n=normalize(crystalNormal);float lit=.72+floor(max(0.0,dot(n,normalize(vec3(-.45,.8,.55))))*4.0)*.085;float pulse=.2*(.6+.4*cos(brokenTime*1.04719755));float fresnel=pow(1.0-abs(dot(n,normalize(crystalView))),4.0);float sweep=1.0-smoothstep(.002,.020,abs(crystalLocal.y/shardSize-fract(brokenTime/6.0+shardPhase)*.48));vec3 col=crystalColor*lit+vec3(.168,.584,.533)*pulse+vec3(.12,.23,.22)*fresnel+vec3(.12,.20,.19)*sweep;gl_FragColor=vec4(col,1.0);\n#include <colorspace_fragment>\n}'
  });
  const crystal=owned(merge(parts),material);crystal.castShadow=crystal.receiveShadow=true;holder.add(crystal);
  const lines:Piece[]=[],addLine=(points:THREE.Vector3[],width:number,color:string)=>lines.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.max(5,points.length*3),size*width,3),color});
  addLine([...corners,corners[0]],.0018,'#d8fff8');
  for(const index of [2,3]){const next=(index+1)%4,from=corners[index].clone().lerp(tip,.12),to=corners[next].clone().lerp(tip,.65),mid=from.clone().lerp(to,.45).add(new THREE.Vector3(0,size*.012,0));addLine([from,mid,to],.0010,'#bfe8e4');}
  const lineMaterial=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.67,toneMapped:false,depthWrite:false});
  lineMaterial.onBeforeCompile=shader=>{shader.uniforms.brokenTime=landmarkEffectTime;shader.fragmentShader='uniform float brokenTime;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=.6+.4*cos(brokenTime*1.04719755);');};lineMaterial.customProgramCacheKey=()=> 'broken-waystone-fracture-glow-v1';holder.add(owned(merge(lines),lineMaterial));
  for(let glint=0;glint<5;glint++){
   const face=glint%2?2:3,next=(face+1)%4,point=tip.clone().multiplyScalar(.12+glint*.11).add(corners[face].clone().multiplyScalar(.55-glint*.055)).add(corners[next].clone().multiplyScalar(.33-glint*.055));
   const normal=new THREE.Vector3().crossVectors(corners[face].clone().sub(tip),corners[next].clone().sub(tip)).normalize().multiplyScalar(upper?-1:1);point.addScaledVector(normal,size*.0015);
   const star=new THREE.Shape();star.moveTo(0,size*.018);for(const [x,y]of [[-.003,.003],[-.011,0],[-.003,-.003],[0,-.018],[.003,-.003],[.011,0],[.003,.003]])star.lineTo(x*size,y*size);star.closePath();
   const glintMaterial=new THREE.MeshBasicMaterial({color:'#e8ffff',transparent:true,opacity:1,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});
   const phase=glint*1.7+(upper?1:0);
   glintMaterial.onBeforeCompile=shader=>{shader.uniforms.brokenTime=landmarkEffectTime;shader.fragmentShader='uniform float brokenTime;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float shine=pow(max(0.0,sin(brokenTime*2.2+'+phase.toFixed(4)+')),12.0);diffuseColor.a*=shine;');};glintMaterial.customProgramCacheKey=()=> 'broken-waystone-glint-v1-'+glint+'-'+upper;
   const sparkle=owned(new THREE.ShapeGeometry(star),glintMaterial);sparkle.position.copy(point);sparkle.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal);holder.add(sparkle);
  }
 };
 makeHalf(false,lower);makeHalf(true,fallen);
 for(let flower=0;flower<12;flower++){
  const a=flower*2.39996,x=Math.cos(a)*.30,z=Math.sin(a)*.23,y=flower%3===0?.15:.035;
  flowers.push({geometry:new THREE.CylinderGeometry(size*.002,size*.003,size*.065,4).translate(x*size,(y+.025)*size,z*size),color:'#4c7757'});
  for(let petal=0;petal<5;petal++){const t=petal*Math.PI*2/5;flowers.push({geometry:new THREE.SphereGeometry(size*.010,5,3).scale(1.6,.35,1).rotateY(t).translate(size*(x+Math.cos(t)*.012),size*(y+.062),size*(z+Math.sin(t)*.012)),color:petal%2?'#9fdfed':'#669fbd'});}
 }
 const flowerMesh=owned(merge(flowers),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));flowerMesh.rotation.z=-Math.PI*8/180;root.add(flowerMesh);
 return root;
}
