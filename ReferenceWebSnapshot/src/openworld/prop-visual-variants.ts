/** Partition only the visual variant; retain original items, harvest IDs and positions. */
export function propVisualGroups<T extends {x:number;z:number}>(kind:string,items:readonly T[],taigaAt:(x:number,z:number)=>number):[string,readonly T[]][]{
 if(kind!=='nature_pine')return [[kind,items]];
 const green:T[]=[],snow:T[]=[];
 for(const item of items)(taigaAt(item.x,item.z)>.55?snow:green).push(item);
 const groups:[string,readonly T[]][]=[];
 if(green.length)groups.push([kind,green]);
 if(snow.length)groups.push(['nature_snow_pine',snow]);
 return groups;
}
