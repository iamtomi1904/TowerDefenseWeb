import {forestResource} from './forest-data.ts';
import type {GearId} from './survival.ts';
import {ITEM_METADATA,NATURE_RULES} from './catalog-data.ts';
/** The presentation follows the struck resource, including bare-hand harvesting. */
export function harvestAnimation(kind:string):'chop'|'mine'|'pick'|'gather'{
 const resource=forestResource(kind);
 if(resource?.mineral||['boulder','iron_ore','ruin_pillar','clay','pebble','crystal'].includes(kind))return 'mine';
 if(resource?.tree||['pine_tree','oak_tree','stump','fallen_log'].includes(kind))return 'chop';
 if(resource?.group==='Nấm'||resource?.group==='Cỏ & cây thấp'||['mushroom','loose_branch','fiber_patch'].includes(kind))return 'gather';
 return 'pick';
}
export function harvestTool(kind:string,tool:GearId|null):{allowed:boolean;power:number;required:string}{
  if(tool==='hunter_bow_good'||tool==='wood_bow'||tool==='stone_arrow')return {allowed:false,power:0,required:'tay không hoặc công cụ khai thác'};
  const entry=forestResource(kind),tree=entry?.tree||['pine_tree','oak_tree','stump','fallen_log'].includes(kind);
  const mineral=entry?.mineral||['boulder','iron_ore','ruin_pillar','clay','pebble'].includes(kind);
  const tier=tool==='steel_pick'?3:tool==='iron_pick'?2:tool==='stone_pick'?1:0;
  const authored=(NATURE_RULES as Record<string,{type:string;minTier:number}>)[kind];
  const hard=authored?.type==='pick'?authored.minTier:['nature_granite','nature_obsidian','nature_sulfur','nature_salt','nature_coal'].includes(kind)?2:
    ['nature_flint','nature_quartz','nature_iron','nature_copper','nature_tin','nature_limestone','iron_ore','ruin_pillar'].includes(kind)?1:0;
  const required=hard===2?'cuốc sắt':'cuốc đá trở lên';
  if(mineral&&tier<hard)return {allowed:false,power:0,required};
  const axe=tree&&(tool==='wood_axe'||tool==='rough_axe'||tool==='good_axe');
  const preferred=(NATURE_RULES as Record<string,{type:string}>)[kind]?.type;
  const meta=tool?(ITEM_METADATA as Record<string,{group:string;power:number}>)[tool]:undefined;
  const type=meta?.group==='Rìu'?'axe':meta?.group?.includes('Cuốc')?'pick':tool?.includes('knife')?'knife':tool?.includes('shovel')?'shovel':tool?.includes('sickle')?'sickle':'';
  const power=axe?(tool==='good_axe'?5:tool==='rough_axe'?3:2):mineral&&tier>0?(tier>=2?Math.min(6,tier+3):3):preferred&&preferred===type?Math.max(2,meta?.power??1):1;
  return {allowed:true,power,required:''};
}
