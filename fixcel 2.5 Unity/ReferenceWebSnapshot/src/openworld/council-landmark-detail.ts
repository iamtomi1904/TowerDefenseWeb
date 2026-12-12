import * as THREE from 'three';
import {landmarkEffectTime} from './scenery-model.ts';

type Piece={geometry:THREE.BufferGeometry;color:string};
let stoneTexture:THREE.Texture|undefined;
function atlas(){
  if(!stoneTexture){
    if(typeof document==='undefined'){
      stoneTexture=new THREE.DataTexture(new Uint8Array([240,240,240,255]),1,1);stoneTexture.needsUpdate=true;
    }else stoneTexture=new THREE.TextureLoader().load('/openworld-art/materials/landmark-stone-atlas-v1.png');
    stoneTexture.colorSpace=THREE.SRGBColorSpace;stoneTexture.flipY=false;stoneTexture.magFilter=stoneTexture.minFilter=THREE.NearestFilter;stoneTexture.generateMipmaps=false;
  }
  return stoneTexture;
}
function merge(pieces:Piece[],size:number){
  const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[];
  for(const piece of pieces){
    const source=piece.geometry.index?piece.geometry.toNonIndexed():piece.geometry;
    if(!source.getAttribute('normal'))source.computeVertexNormals();
    const p=source.getAttribute('position'),n=source.getAttribute('normal'),uv=source.getAttribute('uv'),c=new THREE.Color(piece.color);
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(c.r,c.g,c.b);
      // The natural grain band is used; no masonry pattern on monolithic rock.
      const u=uv?uv.getX(i):p.getX(i)/size+.5,v=uv?uv.getY(i):p.getY(i)/size;
      uvs.push(.002+THREE.MathUtils.euclideanModulo(u,.996),(.002+THREE.MathUtils.euclideanModulo(v,.996))*.2);
    }
    if(source!==piece.geometry)source.dispose();piece.geometry.dispose();
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  const map=atlas(),material=new THREE.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:.012,roughness:1,flatShading:false,emissive:'#9ff3ec',emissiveIntensity:0});
  material.onBeforeCompile=shader=>{
    shader.uniforms.councilTime=landmarkEffectTime;shader.uniforms.councilSize={value:size};
    shader.vertexShader='varying vec3 councilPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n councilPosition=position;');
    shader.fragmentShader='varying vec3 councilPosition;uniform float councilTime,councilSize;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=floor(councilPosition/councilSize*384.0)/384.0;
      float gray=step(vColor.r-.02,vColor.b)*(1.0-step(.12,max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b))));
      float patch=sin(p.x*39.0+sin(p.z*31.0)*1.8)+sin(p.y*37.0+p.z*21.0);
      float grains=fract(sin(dot(floor(p*384.0),vec3(12.9898,78.233,37.71)))*43758.5453);
      float patina=step(.75,patch),pits=step(.94,grains)*step(-.6,patch);
      diffuseColor.rgb*=mix(1.0,.95-patina*.20-pits*.20,gray);
      float wet=(1.0-smoothstep(.025,.25,p.y))*step(.15,patch)*gray;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.15,.095),wet*.35);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float rune=step(vColor.r+.15,vColor.g)*step(vColor.r+.15,vColor.b);totalEmissiveRadiance*=rune*(.83+.17*sin(councilTime*1.6));');
  };
  material.customProgramCacheKey=()=> 'council-carved-stone-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}
function tube(points:THREE.Vector3[],radius:number,steps=12){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),steps,radius,4);}
function moss(pieces:Piece[],size:number,x:number,y:number,z:number,radius:number,vertical=false){
  for(let lobe=0;lobe<7;lobe++){
    const a=lobe*2.39996,r=radius*(lobe===6?.1:.55),cx=x+Math.cos(a)*r,cy=y+Math.sin(a)*r;
    const shape=new THREE.CircleGeometry(size*radius*(.32+(lobe%3)*.07),6);
    if(vertical)shape.translate(cx*size,cy*size,z*size);
    else shape.rotateX(-Math.PI/2).translate(cx*size,y*size,(z+Math.sin(a)*r)*size);
    pieces.push({geometry:shape,color:lobe%3===0?'#70905b':lobe%2?'#3e6c43':'#23462f'});
  }
}
type Section={y:number;w:number;d:number;x?:number;z?:number};
function monolith(sections:Section[],size:number,phase=0){
  const sides=24,vertices:THREE.Vector3[][]=[];
  for(const [level,s]of sections.entries()){
    const ring:THREE.Vector3[]=[];
    for(let side=0;side<sides;side++){
      const a=side*Math.PI*2/sides;
      const irregular=1+.025*Math.sin(side*2.37+phase)+.012*Math.sin(level*2.1+side*.77);
      const x=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.46)*s.w*irregular+(s.x??0),z=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.46)*s.d*irregular+(s.z??0);
      const y=s.y+(level===sections.length-1?.004*Math.sin(side*2.3+phase):0);
      ring.push(new THREE.Vector3(x*size,y*size,z*size));
    }
    vertices.push(ring);
  }
  const positions:number[]=[],uvs:number[]=[];
  const tri=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>{positions.push(...a.toArray(),...b.toArray(),...c.toArray());uvs.push(a.x/size+.5,a.y/size,b.x/size+.5,b.y/size,c.x/size+.5,c.y/size);};
  for(let level=0;level+1<sections.length;level++)for(let side=0;side<sides;side++){
    const next=(side+1)%sides,a=vertices[level][side],b=vertices[level][next],c=vertices[level+1][next],d=vertices[level+1][side];tri(a,b,c);tri(a,c,d);
  }
  for(const level of [0,sections.length-1]){
    const s=sections[level],centre=new THREE.Vector3((s.x??0)*size,s.y*size,(s.z??0)*size);
    for(let side=0;side<sides;side++){const next=(side+1)%sides;if(level===0)tri(centre,vertices[level][next],vertices[level][side]);else tri(centre,vertices[level][side],vertices[level][next]);}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();return geometry;
}
/** C01: weathered monoliths have a continuous natural silhouette, not stacked brick drums. */
export function detailedCouncilMenhirModel(size:number,fallen=false){
  const pieces:Piece[]=[];
  if(fallen){
    const profiles:Section[]=[{y:0,w:.155,d:.14},{y:.045,w:.16,d:.146},{y:.17,w:.148,d:.142,x:.006},{y:.30,w:.145,d:.135,x:-.005},{y:.33,w:.15,d:.138,x:.004}];
    const left=monolith(profiles,size,.5).rotateZ(Math.PI/2).translate(-size*.015,size*.155,0);
    const right=monolith(profiles,size,1.9).rotateZ(-Math.PI/2).rotateY(-.10).translate(size*.055,size*.15,size*.035);
    pieces.push({geometry:left,color:'#7d8799'},{geometry:right,color:'#a9b3c4'});
    for(const side of [-1,1]){
      const nodes=[[-.018,.27,-.11],[.005,.29,-.025],[-.01,.27,.05],[.015,.25,.11]].map(([x,y,z])=>new THREE.Vector3((x+side*.02)*size,y*size,z*size));
      pieces.push({geometry:tube(nodes,size*.0025,9),color:'#3b4756'});
    }
    moss(pieces,size,-.24,.299,-.01,.052);moss(pieces,size,.28,.292,.07,.040);
    const mesh=merge(pieces,size);mesh.userData.runePosition=[size*.19,size*.307+.015,size*.035];mesh.userData.runeRotationX=-Math.PI/2;mesh.userData.runeX=size*.19;mesh.userData.runeY=size*.307+.015;mesh.userData.runeFrontZ=size*.035;return mesh;
  }
  const profiles:Section[]=[{y:.006,w:.18,d:.17,x:-.01},{y:.04,w:.175,d:.17,x:-.014},{y:.18,w:.147,d:.146,x:-.006},{y:.39,w:.154,d:.15,x:.002},{y:.52,w:.171,d:.158,x:.006},{y:.61,w:.15,d:.143,x:.021},{y:.668,w:.115,d:.113,x:.025},{y:.696,w:.062,d:.065,x:.014}];
  pieces.push({geometry:monolith(profiles,size,.8),color:'#7d8799'});
  const front=(x:number,y:number)=>new THREE.Vector3(x*size,y*size,size*.172);
  const fractures=[[-.065,.647],[-.025,.593],[-.039,.541],[.003,.498],[.013,.455]];
  pieces.push({geometry:tube(fractures.map(([x,y])=>front(x,y)),size*.0026,13),color:'#3b4756'});
  pieces.push({geometry:tube([[.013,.455],[.065,.426],[.075,.385]].map(([x,y])=>front(x,y)),size*.0017,8),color:'#3b4756'});
  // A chipped side exposes a light fresh edge beneath the old dark surface.
  for(let chip=0;chip<5;chip++){
    const y=.22+chip*.082,x=chip%2?.148:-.14;
    pieces.push({geometry:new THREE.IcosahedronGeometry(size*.014,0).scale(.48,1.25,.65).translate(x*size,y*size,size*.10),color:chip%2?'#5b6577':'#a9b3c4'});
  }
  for(const [x,y,r]of [[-.075,.28,.013],[.067,.58,.015],[-.025,.61,.010]]){
    pieces.push({geometry:new THREE.SphereGeometry(size*r,7,4).scale(1,.8,.15).translate(x*size,y*size,size*.173),color:'#3b4756'});
    pieces.push({geometry:new THREE.TorusGeometry(size*r,size*.0012,3,12).scale(1,.8,.15).translate(x*size,y*size,size*.174),color:'#a9b3c4'});
  }
  // Moss grows in connected scars along the damp lower third.
  for(const side of [-1,1]){
    const trail=[[side*.13,.025],[side*.11,.09],[side*.08,.135],[side*.105,.18],[side*.085,.23]];
    pieces.push({geometry:tube(trail.map(([x,y])=>front(x,y)),size*.004,12),color:'#23462f'});
    for(let i=0;i<trail.length;i++)moss(pieces,size,trail[i][0],trail[i][1],.175,.017-i*.001,true);
  }
  const mesh=merge(pieces,size);mesh.userData.runeFrontZ=size*.179;mesh.userData.runeBackZ=-size*.175;mesh.userData.runeY=size*.43;mesh.userData.runeX=size*.006;mesh.userData.runePosition=[size*.006,size*.43,size*.179];return mesh;
}

/** C02: a carved low table with real openings, branching incisions and a weathered lip. */
export function detailedCouncilTableModel(size=7.2){
  const pieces:Piece[]=[];
  const pedestal:Section[]=[{y:.004,w:.245,d:.245},{y:.045,w:.25,d:.25},{y:.085,w:.22,d:.22},{y:.16,w:.175,d:.175},{y:.29,w:.16,d:.16},{y:.35,w:.24,d:.24}];
  const shaft=new THREE.LatheGeometry(pedestal.map(s=>new THREE.Vector2(s.w*size,s.y*size)),48);
  const sp=shaft.getAttribute('position');for(let i=0;i<sp.count;i++){const a=Math.atan2(sp.getX(i),sp.getZ(i)),wear=1-.009*(1+Math.sin(a*9+sp.getY(i)/size*7));sp.setX(i,sp.getX(i)*wear);sp.setZ(i,sp.getZ(i)*wear);}shaft.computeVertexNormals();
  pieces.push({geometry:shaft,color:'#5b6577'});
  // The worn edge is a continuous curved stone slab; the top includes true sockets.
  const rim=new THREE.LatheGeometry([[.26,.33],[.35,.35],[.409,.377],[.428,.408],[.427,.445],[.414,.457]].map(([r,y])=>new THREE.Vector2(r*size,y*size)),64);
  const rp=rim.getAttribute('position');for(let i=0;i<rp.count;i++){const a=Math.atan2(rp.getX(i),rp.getZ(i)),r=Math.hypot(rp.getX(i),rp.getZ(i)),wear=1-.005*(1+Math.sin(a*11+.4))-.003*(1+Math.cos(a*19));rp.setX(i,rp.getX(i)*wear);rp.setZ(i,rp.getZ(i)*wear);if(r>size*.40)rp.setY(i,rp.getY(i)-size*.0015*(1+Math.sin(a*13)));}rim.computeVertexNormals();pieces.push({geometry:rim,color:'#7d8799'});
  const top=new THREE.Shape();
  for(let i=0;i<96;i++){const a=i*Math.PI/48,r=(.414-.002*(1+Math.sin(a*11))-.0015*(1+Math.cos(a*19)))*size;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)top.moveTo(x,y);else top.lineTo(x,y);}top.closePath();
  const holes:{x:number;z:number;r:number}[]=[];
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,x=Math.cos(a)*.30,z=Math.sin(a)*.30,hole=new THREE.Path();hole.absarc(x*size,-z*size,size*.022,0,Math.PI*2,true);top.holes.push(hole);holes.push({x,z,r:.026});
    pieces.push({geometry:new THREE.CylinderGeometry(size*.022,size*.022,size*.002,12).translate(x*size,size*.454,z*size),color:'#2a3240'});
    pieces.push({geometry:new THREE.TorusGeometry(size*.026,size*.0013,3,20).rotateX(Math.PI/2).translate(x*size,size*.498,z*size),color:'#536578'});
  }
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,x=Math.cos(a)*.10,z=Math.sin(a)*.10,shape=new THREE.Shape();
    shape.moveTo(0,.065*size);shape.bezierCurveTo(-.055*size,.005*size,-.05*size,-.045*size,0,-.045*size);shape.bezierCurveTo(.05*size,-.045*size,.055*size,.005*size,0,.065*size);shape.closePath();
    const hole=new THREE.Path();hole.setFromPoints(shape.getPoints(20).map(p=>p.rotateAround(new THREE.Vector2(),-a).add(new THREE.Vector2(x*size,-z*size))));top.holes.push(hole);holes.push({x,z,r:.067});
    pieces.push({geometry:new THREE.ShapeGeometry(shape,12).rotateX(-Math.PI/2).rotateY(-a).translate(x*size,size*.453,z*size),color:'#2a3240'});
  }
  pieces.push({geometry:new THREE.ExtrudeGeometry(top,{depth:size*.043,bevelEnabled:false,curveSegments:16}).rotateX(-Math.PI/2).translate(0,size*.454,0),color:'#a9b3c4'});
  const carve=(path:THREE.Vector3[],radius=.0022)=>{
    const nodes=new THREE.CatmullRomCurve3(path).getPoints(28);
    for(let i=0;i+1<nodes.length;i++){
      const mid=nodes[i].clone().add(nodes[i+1]).multiplyScalar(.5);if(holes.some(h=>Math.hypot(mid.x/size-h.x,mid.z/size-h.z)<h.r))continue;
      pieces.push({geometry:new THREE.TubeGeometry(new THREE.LineCurve3(nodes[i],nodes[i+1]),1,radius*size,3),color:'#3b4756'});
      pieces.push({geometry:new THREE.TubeGeometry(new THREE.LineCurve3(nodes[i].clone().add(new THREE.Vector3(0,size*.0008,0)),nodes[i+1].clone().add(new THREE.Vector3(0,size*.0008,0))),1,radius*size*.38,3),color:'#9ff3ec'});
    }
  };
  for(let root=0;root<8;root++){
    const a=root*Math.PI/4;
    const point=(r:number,turn:number)=>new THREE.Vector3(Math.cos(a+turn)*r*size,size*.499,Math.sin(a+turn)*r*size);
    carve([point(0,0),point(.11,.03),point(.20,-.035),point(.29,.075),point(.37,.10)]);
    for(const side of [-1,1]){
      carve([point(.19,-.035),point(.24,side*.14),point(.31,side*.24)],.0015);
      carve([point(.29,.075),point(.33,.075+side*.10),point(.365,.075+side*.16)],.0011);
    }
  }
  for(const radius of [.348,.391])carve(Array.from({length:65},(_,i)=>new THREE.Vector3(Math.cos(i*Math.PI/32)*radius*size,size*.499,Math.sin(i*Math.PI/32)*radius*size)),.0014);
  for(let ornament=0;ornament<16;ornament++){
    const a=ornament*Math.PI/8;
    const nodes=Array.from({length:13},(_,i)=>{const t=i/12,angle=a+(t-.5)*.18;return new THREE.Vector3(Math.cos(angle)*.429*size,(.407+Math.sin(t*Math.PI*2)*.012)*size,Math.sin(angle)*.429*size);});
    pieces.push({geometry:tube(nodes,size*.0015,15),color:'#445767'});
  }
  for(let crack=0;crack<4;crack++){
    const a=crack*Math.PI/2+.27,nodes=[[.405,-.035],[.383,0],[.366,-.015]].map(([r,turn])=>new THREE.Vector3(Math.cos(a+turn)*r*size,.499*size,Math.sin(a+turn)*r*size));
    pieces.push({geometry:tube(nodes,size*.0018,6),color:'#3b4756'});
  }
  moss(pieces,size,-.17,.052,.07,.046);moss(pieces,size,.16,.051,-.12,.041);
  const mesh=merge(pieces,size);mesh.userData.councilTable=true;return mesh;
}
