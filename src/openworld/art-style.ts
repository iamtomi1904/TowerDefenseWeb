import {architectureFor} from './building-architecture.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
/** Individually repainted natural resources, shared by the game and encyclopedia. */
export const SIMPLE_NATURE_ART=[
  "nature_oak",
  "nature_pine",
  "nature_boulder",
  "nature_birch",
  "nature_bamboo",
  "nature_palm",
  "nature_rubber",
  "nature_willow",
  "nature_maple",
  "nature_fruit_tree",
  "nature_elm",
  "nature_chestnut",
  "nature_cedar",
  "nature_grass",
  "nature_vine_tree",
  "nature_fallen_log",
  "nature_deadwood",
  "nature_flax",
  "nature_hemp",
  "nature_cattail",
  "nature_reed",
  "nature_berry",
  "nature_moss",
  "nature_water_grass",
  "nature_fern",
  "nature_mint",
  "nature_cotton",
  "nature_rattan",
  "nature_rose",
  "nature_shelf_fungus",
  "nature_oyster_mushroom",
  "nature_glow_mushroom",
  "nature_cap_mushroom",
  "nature_flint",
  "nature_quartz",
  "nature_copper",
  "nature_iron",
  "nature_tin",
  "nature_clay_bank",
  "nature_sand_bank",
  "nature_coal",
  "nature_granite",
  "nature_limestone",
  "nature_salt",
  "nature_sulfur",
  "nature_obsidian",
  "nature_peat","nature_ice","nature_snow_berry","nature_crystal_geode"
] as const;
export function natureArtDirectory(id:string):string{
  const repainted=ORIGIN_LIFE_ART[id]?.world;
  if(repainted)return repainted.slice(0,repainted.lastIndexOf('/')+1);
  if(['nature_ice','nature_snow_berry','nature_crystal_geode'].includes(id))return '/openworld-art/v13/world/';
  return (SIMPLE_NATURE_ART as readonly string[]).includes(id)?'/openworld-art/v7/world/':'/openworld-art/v6/world/';
}

export function furnitureExtent(kind:string):number{return architectureFor(kind)?.extent??({lamp_post:3,windmill:5,fence:2,stone_path:2,anvil:2,barrel:1.8,well:3,workbench:2.8,campfire:2.1,bed:3.3,chest:2.3,weaving_rack:3.3,drying_rack:3.5,clay_stove:2.5,pottery_bench:2.6,kiln:3.3,forge:3.3,grinding_stone:1.7,soaking_vat:2.8,stone_bench:2.8,seed_press:3.3,wall_shelf:3.2} as Record<string,number>)[kind]??3;}
