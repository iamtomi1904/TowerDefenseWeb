import * as THREE from 'three';
export const isPlayerBridge=(kind:string)=>kind==='wood_bridge'||kind==='stone_bridge';
interface Deck{x:number;y:number;z:number;kind:string;rotation?:number;id?:string}
interface Ground{heightAt(x:number,z:number):number;waterLevel:number;waterLevelAt?(x:number,z:number):number;blocked(x:number,z:number,r:number):boolean}
export function bridgeDeckPoint(p:{x:number;y:number;z:number},world:Ground,decks:readonly Deck[]){const water=world.waterLevelAt?.(p.x,p.z)??world.waterLevel;let y=Math.max(water+.35,world.heightAt(p.x,p.z));for(const [a,b]of [[2,0],[-2,0],[0,2],[0,-2]])y=Math.max(y,world.heightAt(p.x+a,p.z+b));for(const d of decks)if(isPlayerBridge(d.kind)&&Math.hypot(d.x-p.x,d.z-p.z)<=2.1)y=Math.max(y,d.y);return {...p,y};}
export function bridgePlacement(p:{x:number;y:number;z:number},world:Ground,decks:readonly Deck[]){const water=world.waterLevelAt?.(p.x,p.z)??world.waterLevel;if(p.y<water+.2||p.y>water+2.4||world.blocked(p.x,p.z,.7))return false;for(const [a,b]of [[0,0],[1,1],[-1,1],[1,-1],[-1,-1]]){const y=world.heightAt(p.x+a,p.z+b);if(y<water-6||y>p.y+.25||world.blocked(p.x+a,p.z+b,.25))return false;}
 const bankSupports=(at:{x:number;y:number;z:number})=>[[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>{const y=world.heightAt(at.x+a,at.z+b);return y>=at.y-.5&&y<=at.y+.25&&!world.blocked(at.x+a,at.z+b,.25);});
 if(bankSupports(p))return true;
 // Follow connected decks all the way to dry support. A floating cluster of
 // foundations is not itself a bank after its shore piece has been removed.
 const remaining=decks.filter(d=>isPlayerBridge(d.kind)),queue=[p];
 for(let i=0;i<queue.length;i++)for(let j=remaining.length-1;j>=0;j--){const d=remaining[j];if(Math.abs(d.y-queue[i].y)>.5||Math.hypot(d.x-queue[i].x,d.z-queue[i].z)>2.1)continue;remaining.splice(j,1);if(bankSupports(d))return true;queue.push(d);}
 return false;}
export function playerBridgeHeight(x:number,z:number,base:number,decks:readonly Deck[]){const deck=decks.find(d=>isPlayerBridge(d.kind)&&Math.abs(d.x-x)<=1.015&&Math.abs(d.z-z)<=1.015);return deck?Math.max(base,deck.y):undefined;}
/** Terrain deck pieces: square masonry joints or nailed timber, with a shared palette. */
export function buildPlayerBridge(kind:string,rotation=0){
 const root=new THREE.Group(),stone=kind==='stone_bridge',materials=new Map<string,THREE.MeshStandardMaterial>();root.rotation.y=rotation*Math.PI/2;
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:string)=>{let material=materials.get(color);if(!material){material=new THREE.MeshStandardMaterial({color,roughness:1});materials.set(color,material);}const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.receiveShadow=true;root.add(m);};
 if(stone){
  // Fitted pavers, rather than grey wooden strips. All tops meet the walking plane.
  for(let row=0;row<4;row++)for(let col=0;col<4;col++)box(.478,.2,.478,-.75+col*.5,-.1,-.75+row*.5,['#939b91','#a7afa1','#818d84'][(row*3+col)%3]);
  for(const x of [-.93,.93])box(.12,.24,1.98,x,-.12,0,'#707d72');
  for(const [x,z]of [[-.88,-.58],[.85,.32],[-.36,.87]])box(.13,.012,.07,x,.007,z,'#637c47');
 }else{
  for(let i=0;i<8;i++){const z=-.875+i*.25;box(1.98,.16,.235,0,-.08,z,['#b38753','#9b713f','#c29a63'][i%3]);
   for(const x of [-.77,.77])box(.035,.012,.035,x,.006,z,'#4d493e');
   // Short broken grain avoids a noisy full-deck texture.
   if(i%2===0)box(.42,.008,.018,i%4===0?-.25:.25,.005,z+.05,'#896039');
  }
 }
 for(const x of [-.78,.78]){box(stone?.23:.15,.22,2,x,-.25,0,stone?'#626e65':'#61482c');for(const z of [-.7,.7])box(stone?.25:.16,1.1,stone?.25:.16,x,-.65,z,stone?'#707d72':'#61482c');}
 return root;
}
