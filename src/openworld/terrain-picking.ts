import type {Ray,Vector3} from 'three';

interface PickField {
  preset:{tileSize:number};
  heightAt(x:number,z:number):number;
  waterLevelAt(x:number,z:number):number;
}

/** Visit tiles in ray order, including cliff entries, without raycasting every chunk mesh. */
export function pickTerrainSurface(ray:Ray,field:PickField,includeWater:boolean,target:Vector3,maxDistance=180):boolean{
  const {x:ox,y:oy,z:oz}=ray.origin;
  const {x:dx,y:dy,z:dz}=ray.direction;
  const size=field.preset.tileSize,epsilon=1e-5;
  const elevation=(t:number)=>{
    const x=ox+dx*t,z=oz+dz*t;
    const floor=field.heightAt(x,z);
    return includeWater?Math.max(floor,field.waterLevelAt(x,z)):floor;
  };
  const finish=(t:number)=>{
    target.set(ox+dx*t,elevation(t),oz+dz*t);
    return true;
  };
  const gap=(t:number)=>oy+dy*t-elevation(t);
  const descend=(above:number,below:number)=>{
    // Ramp intersections need more precision than the coarse tile march.
    for(let i=0;i<10;i++){
      const mid=(above+below)*.5;
      if(gap(mid)>0)above=mid;
      else below=mid;
    }
    return finish(below);
  };
  if(Math.abs(dx)+Math.abs(dz)<epsilon){
    if(Math.abs(dy)<epsilon)return false;
    const t=(elevation(0)-oy)/dy;
    return t>=0&&t<=maxDistance?finish(t):false;
  }
  const strideX=Math.abs(dx)>epsilon?size/Math.abs(dx):Infinity;
  const strideZ=Math.abs(dz)>epsilon?size/Math.abs(dz):Infinity;
  const cellX=Math.floor((ox+dx*epsilon)/size),cellZ=Math.floor((oz+dz*epsilon)/size);
  let edgeX=Number.isFinite(strideX)?((cellX+(dx>0?1:0))*size-ox)/dx:Infinity;
  let edgeZ=Number.isFinite(strideZ)?((cellZ+(dz>0?1:0))*size-oz)/dz:Infinity;
  let entry=0;
  for(let cell=0;cell<512&&entry<maxDistance;cell++){
    const exit=Math.min(edgeX,edgeZ,maxDistance);
    if(exit>entry+epsilon*2){
      const start=entry+epsilon,end=exit-epsilon,mid=(start+end)*.5;
      if(gap(start)<=0)return finish(start);
      if(gap(mid)<=0)return descend(start,mid);
      if(gap(end)<=0)return descend(mid,end);
    }
    entry=exit;
    if(edgeX<=exit+epsilon)edgeX+=strideX;
    if(edgeZ<=exit+epsilon)edgeZ+=strideZ;
  }
  return false;
}
