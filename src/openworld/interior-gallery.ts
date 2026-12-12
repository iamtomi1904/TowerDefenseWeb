import {CATALOG_FURNITURE} from './catalog-data.ts';
import type {HomesteadState,FurnitureKind} from './homestead.ts';
/** Exclude outdoor-only buildings from the interior art gallery. Place samples by real room rules. */
export const INTERIOR_GALLERY_KINDS=(Object.keys(CATALOG_FURNITURE) as FurnitureKind[]).filter(kind=>{const p=CATALOG_FURNITURE[kind].placement.toLowerCase();return p.startsWith('trong ')||p.includes('trong nhà');});
export function fillInteriorGallery(home:HomesteadState){
 home.interior.objects=[];
 for(const kind of INTERIOR_GALLERY_KINDS){let placed=false;for(let z=-8;z<=8&&!placed;z+=4)for(let x=-12;x<=12&&!placed;x+=5)placed=!!home.place(kind,x,z);if(!placed)throw Error('Không đủ ô xem thử cho '+kind);}
}
