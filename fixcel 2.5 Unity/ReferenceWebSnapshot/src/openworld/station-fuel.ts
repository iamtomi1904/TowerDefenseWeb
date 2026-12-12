export const FUEL_SECONDS:Record<string,number>={wood:45,charcoal:120,coal:180,peat:80};
export const HEAT_STATIONS=new Set(['campfire','forge','kiln','clay_stove','glass_furnace']);
export function consumeFuel(remaining:number,seconds:number):{elapsed:number;remaining:number}{const elapsed=Math.min(Math.max(0,remaining),Math.max(0,seconds));return {elapsed,remaining:Math.max(0,remaining-elapsed)};}
