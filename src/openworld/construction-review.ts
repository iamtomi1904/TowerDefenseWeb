import * as THREE from 'three';
import {ConstructionProjects} from './construction.ts';
import {ConstructionView} from './construction-view.ts';
import {HOUSES} from './homestead.ts';
/** Real construction model/view in an isolated, unsaved art scene. */
export class ConstructionReview {
 readonly root=new THREE.Group();private projects=new ConstructionProjects();private view=new ConstructionView();
 constructor(){const floor=new THREE.Mesh(new THREE.PlaneGeometry(64,64),new THREE.MeshStandardMaterial({color:'#9e956d',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.05;this.root.add(floor,this.view.root);
  for(let phase=0;phase<3;phase++){const t=(phase-1)*15,p=this.projects.place('house',{x:t,y:0,z:-t},HOUSES[1].cost)!;
   for(let done=0;done<phase;done++){this.projects.deliver(p,HOUSES[1].cost,()=>true);this.projects.work(p,3);}
   this.projects.deliver(p,HOUSES[1].cost,()=>true,phase===0?6:Infinity);if(phase>0)this.projects.work(p,1.5);
  }
 }
 update(camera:THREE.Camera){this.view.update(this.projects.projects.values(),camera,true);}
}
