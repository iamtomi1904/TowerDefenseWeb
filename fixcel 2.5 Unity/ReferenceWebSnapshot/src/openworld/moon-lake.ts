export const MOON_LAKE_DOCK={x:-173,z:80,halfLength:5,halfWidth:1.45,deck:.14};

export function moonLakeDockHeight(x:number,z:number,base:number){
  const dock=MOON_LAKE_DOCK;
  return Math.abs(x-dock.x)<=dock.halfLength&&Math.abs(z-dock.z)<=dock.halfWidth?Math.max(base,dock.deck):undefined;
}
