/** Interior coordinates use one-unit cells; odd footprints have half-cell centres. */
export function interiorFootprint(kind:string,rotation=0){
 const sizes:Record<string,readonly[number,number]>={bed:[3,2],chest:[2,1],barrel:[1,1],anvil:[2,1],workbench:[3,2],wall_shelf:[3,1],stone_bench:[3,1],weaving_rack:[3,2],drying_rack:[3,2],tanning_rack:[3,2],glass_bench:[3,2],glass_furnace:[2,2],soaking_vat:[3,2]};
 const [width,depth]=sizes[kind]??[2,2];return Math.abs(Math.round(rotation)%2)?{width:depth,depth:width}:{width,depth};
}
export function snapInterior(kind:string,x:number,z:number,rotation=0){const f=interiorFootprint(kind,rotation);return {x:Math.floor(x-f.width/2+.5)+f.width/2,z:Math.floor(z-f.depth/2+.5)+f.depth/2};}
export function interiorOverlap(a:{x:number;z:number;width:number;depth:number},b:{x:number;z:number;width:number;depth:number}){return Math.abs(a.x-b.x)<(a.width+b.width)/2-.001&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2-.001;}
export function interiorCells(o:{x:number;z:number;kind:string;rotation?:number}){const f=interiorFootprint(o.kind,o.rotation);return Array.from({length:f.width*f.depth},(_,i)=>({x:o.x-f.width/2+.5+i%f.width,z:o.z-f.depth/2+.5+Math.floor(i/f.width)}));}
