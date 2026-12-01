export interface SavedCaveDoor{x:number;z:number;y?:number}
interface StorageKeys{length:number;key(i:number):string|null;getItem(key:string):string|null}
/** Enumerate only this world's cave saves; old portals remain reachable after a generator update. */
export function savedCaveDoors(storage:StorageKeys,seed:number):SavedCaveDoor[]{
 const doors:SavedCaveDoor[]=[];try{const prefix='forest-cave:'+seed+':';for(let i=0;i<Math.min(storage.length,4096);i++){const key=storage.key(i);if(!key?.startsWith(prefix))continue;const match=/^(-?\d+):(-?\d+)$/.exec(key.slice(prefix.length));if(!match)continue;const x=Number(match[1]),z=Number(match[2]);if(Math.abs(x)>=1e6||Math.abs(z)>=1e6)continue;try{const s=JSON.parse(storage.getItem(key)??'null');if(!s||!Array.isArray(s.taken))continue;doors.push({x,z,...(Number.isFinite(s.doorY)&&Math.abs(s.doorY)<100?{y:s.doorY}:{})});}catch{}}}catch{}return doors;
}
