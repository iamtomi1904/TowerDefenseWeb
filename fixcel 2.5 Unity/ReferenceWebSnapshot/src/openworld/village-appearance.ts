/** Stable visual identity independent of role, schedule and render order. */
export function villagerAppearance(id:string){
 let hash=2166136261;for(let i=0;i<id.length;i++){hash^=id.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return hash&1?'npc_villager_a':'npc_villager_b';
}
/** The Keeper robe is revealed only when the forest heart quest has finished. */
export function elderAppearance(completed:ReadonlySet<string>){return completed.has('main:10_heart')?'npc_elder_lau_keeper':'npc_elder_lau';}
