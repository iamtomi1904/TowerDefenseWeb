import {buildPlayerBridge} from './player-bridge.ts';
import * as THREE from 'three';
import {FARM_BUILDINGS} from './farm-buildings.ts';
import {Farming,CROPS,type CropSeed} from './farming.ts';
import {FarmView} from './farm-view.ts';
import {landmarkSprite} from './landmark-25d.ts';
import {buildIrrigationChannel,updateIrrigationChannel} from './irrigation-view.ts';
/** Isolated read-only art review. No session ticks, saves or player inventory. */
export class FarmReview{
 readonly root=new THREE.Group();private farm=new Farming();private view=new FarmView();private sprites:THREE.Mesh[]=[];private canal:THREE.Group;
 constructor(){const floor=new THREE.Mesh(new THREE.PlaneGeometry(70,58),new THREE.MeshStandardMaterial({color:'#7b995c',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.05;this.root.add(floor,this.view.root);
 const pond=new THREE.Mesh(new THREE.PlaneGeometry(15,5),new THREE.MeshStandardMaterial({color:'#55aeb6',roughness:.25}));pond.rotation.x=-Math.PI/2;pond.position.set(0,.01,-24);this.root.add(pond);for(let i=0;i<6;i++){const deck=buildPlayerBridge(i<3?'wood_bridge':'stone_bridge',1);deck.position.set(-5+i*2,.6,-24);this.root.add(deck);}
 for(const [kind,x,z]of [['poultry_coop',-18,-12],['small_hutch',-5,-12],['large_barn',12,-12],['feed_trough',25,2],['frost_canopy',-17,4],['compost_bin',-5,3]]as const){const d=FARM_BUILDINGS[kind],m=landmarkSprite(d.art,d.extent);m.position.set(x,0,z);this.sprites.push(m);this.root.add(m);}
 const c={id:'review-canal',kind:'irrigation_canal',x:5,y:0,z:4};this.canal=buildIrrigationChannel([c],c);this.canal.position.set(c.x,0,c.z);this.root.add(this.canal);
 for(const [i,seed]of (Object.keys(CROPS)as CropSeed[]).entries()){const p=this.farm.prepare((i%6-2.5)*4,0,14+Math.floor(i/6)*6)!;p.seed=seed;p.growth=1;p.water=.8;}
 for(const [row,seed]of (['carrot_seed','mushroom_spawn']as const).entries())for(let stage=0;stage<4;stage++){const p=this.farm.prepare(-28+stage*4,0,14+row*6)!;p.seed=seed;p.growth=[0,.2,.65,1][stage];p.water=.8;}
 }
 update(camera:THREE.Camera,time:number){for(const m of this.sprites)camera.getWorldQuaternion(m.quaternion);this.view.update(this.farm.plots.values(),camera,true,0);updateIrrigationChannel(this.canal,8,time);}
}
