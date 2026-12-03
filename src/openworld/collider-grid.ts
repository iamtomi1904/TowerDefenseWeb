import type {Collider} from './chunks.ts';

const CELL = 8;

/** Index a stable obstacle snapshot for repeated pathfinding queries. */
export function colliderGrid(colliders: readonly Collider[]) {
  const buckets = new Map<number,Map<number,Collider[]>>();
  for (const collider of colliders) {
    const {x,z,radius} = collider;
    for (let cx=Math.floor((x-radius)/CELL);cx<=Math.floor((x+radius)/CELL);cx++){
      let column=buckets.get(cx);
      if(!column){column=new Map();buckets.set(cx,column);}
      for(let cz=Math.floor((z-radius)/CELL);cz<=Math.floor((z+radius)/CELL);cz++){
        const bucket=column.get(cz);
        if(bucket)bucket.push(collider);
        else column.set(cz,[collider]);
      }
    }
  }
  return (x:number,z:number,radius:number) => {
    for(let cx=Math.floor((x-radius)/CELL);cx<=Math.floor((x+radius)/CELL);cx++){
      const column=buckets.get(cx);
      if(!column)continue;
      for(let cz=Math.floor((z-radius)/CELL);cz<=Math.floor((z+radius)/CELL);cz++){
        const bucket=column.get(cz);
        if(!bucket)continue;
        for(const collider of bucket){
          const dx=x-collider.x,dz=z-collider.z,reach=collider.radius+radius;
          if(dx*dx+dz*dz<reach*reach)return true;
        }
      }
    }
    return false;
  };
}
