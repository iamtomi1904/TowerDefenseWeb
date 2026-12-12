import * as THREE from 'three';

/** Cutaway architectural detail only: never adds furniture or navigation obstacles. */
export function interiorShellDetails(width:number,depth:number,tier:number,cellar=false){
 const root=new THREE.Group();root.name='interior-architecture-details';
 const materials=new Map<string,THREE.MeshStandardMaterial>();
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:string,glow=false)=>{const key=color+glow;let material=materials.get(key);if(!material){material=new THREE.MeshStandardMaterial({color,roughness:1,...(glow?{emissive:color,emissiveIntensity:.32}:{})});materials.set(key,material);}const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);root.add(mesh);};
 const timber=cellar?'#65533e':'#815a38',edge=cellar?'#9a927d':'#b18755';
 // Visible rear walls have a timber skeleton; front walls stay low as a cutaway.
 for(const y of [.16,1.37]){box(width,.12,.12,0,y,-depth/2+.18,timber);box(.12,.12,depth,-width/2+.18,y,0,timber);}
 box(.12,.12,depth,width/2-.18,.5,0,edge);
 for(const x of [-width/2+.2,-width/4,0,width/4,width/2-.2])box(.16,1.45,.16,x,.73,-depth/2+.15,timber);
 for(const z of [-depth/2+.2,-depth/4,0,depth/4,depth/2-.2])box(.16,1.45,.16,-width/2+.15,.73,z,timber);
 // Broad little windows are recessed into the rear cutaway wall, never floating sprites.
 if(!cellar){for(const x of [-width*.28,width*.28]){
  const z=-depth/2+.19;box(1.75,.94,.06,x,.83,z,'#4b4236');
  for(const dx of [-.38,.38])for(const dy of [-.19,.19])box(.62,.3,.07,x+dx,.86+dy,z+.05,'#d5bb76',true);
  box(1.9,.12,.3,x,.35,z+.06,edge);box(1.9,.12,.13,x,1.35,z,edge);box(.1,.9,.09,x,.85,z+.1,timber);box(1.7,.08,.09,x,.85,z+.1,timber);
 }}
 // Small fitted stones break up higher-tier walls without extra material draws per stone.
 if(tier>=3||cellar){const pieces:{x:number;y:number;z:number;side:boolean}[]=[];
  for(let row=0;row<4;row++){const y=.3+row*.28;for(let x=-width/2+1;x<width/2-.7;x+=1.2)if(cellar||Math.abs(Math.abs(x)-width*.28)>1.1)pieces.push({x:x+(row%2)*.25,y,z:-depth/2+.162,side:false});for(let z=-depth/2+1;z<depth/2-.7;z+=1.2)pieces.push({x:-width/2+.162,y,z:z+(row%2)*.25,side:true});}
  const stones=new THREE.InstancedMesh(new THREE.BoxGeometry(1.08,.22,.025),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1}),pieces.length),matrix=new THREE.Matrix4(),rotation=new THREE.Matrix4();
  for(const [i,p]of pieces.entries()){rotation.makeRotationY(p.side?Math.PI/2:0);matrix.makeTranslation(p.x,p.y,p.z).multiply(rotation);stones.setMatrixAt(i,matrix);stones.setColorAt(i,new THREE.Color(['#b7b3a2','#a6a693','#c4bfaa'][i%3]));}stones.instanceMatrix.needsUpdate=true;root.add(stones);
 }
 // A dark door sill framed in timber makes the exit legible without blocking it.
 box(2.65,.045,1.05,0,.025,depth/2-.7,cellar?'#b1a78d':'#b99761');
 for(const x of [-1.35,1.35])box(.12,.06,1.1,x,.05,depth/2-.7,timber);
 return root;
}
