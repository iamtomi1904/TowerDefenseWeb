import * as THREE from 'three';

/** UV crops share the original foot origin, so lighting, depth and camera rotation stay aligned. */
export function spriteLayerGeometry(width:number,height:number,foot:number,minV:number,maxV:number){
 if(!(width>0&&height>0&&minV>=0&&maxV<=1&&maxV>minV))throw Error('Invalid landmark sprite layer');
 const geometry=new THREE.PlaneGeometry(width,height*(maxV-minV));
 geometry.translate(0,height*(foot-1+(minV+maxV)/2),0);
 const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,minV+uv.getY(i)*(maxV-minV));uv.needsUpdate=true;
 return geometry;
}

export function landmarkGlowIntensity(id:string,daylight:number){
 if(id==='nature_black_root')return .12+(1-daylight)*.32;
 if(id==='lm_cave_crystal_entrance')return .2+(1-daylight)*.45;
 if(id.startsWith('nature_lam_crystal_'))return .16+(1-daylight)*.32;
 if(id==='lm_mother_tree_sleep'||id==='lm_mother_tree_sleep-trunk')return .35+(1-daylight)*.55;
 if(id.includes('root_lantern_off'))return 0;
 const magical=['spirit_wisp','lm_root_lantern_on','seed_origin_awake','lm_mother_tree_awake'];
 const prominent=magical.some(key=>id===key||id===key+'-trunk');
 return prominent?.5+(1-daylight)*1.5:.18+(1-daylight)*.95;
}

/** Reconstructed scenery meshes retain the same sprite light layer and selective glow policy. */
export function syncLandmarkLighting(mesh:THREE.Mesh,daylight:number){
 mesh.layers.set(1);
 const art=mesh.userData.landmarkArt??mesh.geometry.userData.landmarkArt;
 if(!art||mesh.userData.hollowLamp||mesh.userData.armillaryCrystal||mesh.userData.purifyState||mesh.userData.rootLanternLight)return;
 const material=mesh.material as THREE.MeshStandardMaterial;
 if(material.emissiveMap)material.emissiveIntensity=landmarkGlowIntensity(art,daylight);
}
