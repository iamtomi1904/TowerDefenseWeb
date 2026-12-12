import * as THREE from 'three';
/** The painted sprite changes visibly while working, then returns to its authored pose. */
export function animateStationSprite(mesh:THREE.Mesh,active:boolean,hot:boolean,time:number,progress=0){
 const material=mesh.material;if(!(material instanceof THREE.MeshStandardMaterial))return;
 const base=mesh.userData.stationRest??={color:material.emissive.clone(),intensity:material.emissiveIntensity,scale:mesh.scale.clone()};
 material.emissive.copy(base.color);material.emissiveIntensity=base.intensity;mesh.scale.copy(base.scale);
 if(active){material.emissive.set(hot?'#d88333':'#a6b45a');material.emissiveIntensity=.13+(hot?.10:.035)*(1+Math.sin(time*(hot?9:5)))*.5;mesh.scale.y*=1+Math.sin(time*5)*.012;}
 let fx=mesh.getObjectByName('working-vfx') as THREE.Group|undefined;
 if(active&&!fx){fx=new THREE.Group();fx.name='working-vfx';const extent=(mesh.geometry as THREE.PlaneGeometry).parameters?.height??3;fx.position.set(0,extent*.7,.035);const quad=(w:number,h:number,color:string)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false}));const flame=quad(.3,.45,'#ffb844');flame.name='station-flame';fx.add(flame);for(let i=0;i<3;i++){const smoke=quad(.14,.14,'#b5aca0');smoke.name='station-smoke';smoke.userData.phase=i/3;fx.add(smoke);}const back=quad(1.2,.09,'#25291d');back.position.set(0,extent*.38,.01);const bar=quad(1.1,.05,'#ead181');bar.name='station-progress';bar.position.set(0,extent*.38,.025);fx.add(back,bar);mesh.add(fx);}
 if(fx){fx.visible=active;for(const child of fx.children){if(child.name==='station-flame'){child.visible=hot;child.scale.set(.85+Math.sin(time*13)*.15,.9+Math.sin(time*9)*.2,1);}else if(child.name==='station-smoke'){child.visible=hot;const phase=(time*.45+child.userData.phase)%1;child.position.set(Math.sin(time+phase*3)*.18,phase*1.2,.02);child.scale.setScalar(.7+phase);((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity=(1-phase)*.45;}else if(child.name==='station-progress')child.scale.x=Math.max(.015,Math.min(1,progress));}}
}
