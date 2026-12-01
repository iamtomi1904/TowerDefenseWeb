import type {ResidentRole}from './realm-state.ts';
interface Position{x:number;z:number}
export function npcSchedule(hour:number,home:Position,work:Position,role:ResidentRole|'merchant'|'smith'|'elder',elapsed:number){
 const rest=hour<6||hour>=21;if(rest)return {key:'rest',target:home,activity:'rest' as const};
 if(hour<7||hour>=18)return {key:'home',target:home,activity:'idle' as const};
 if(hour>=12&&hour<13)return {key:'lunch',target:home,activity:'idle' as const};
 if(role==='guard'){const n=Math.floor(elapsed/25)%4,angle=n*Math.PI/2;return {key:'patrol:'+n,target:{x:home.x+Math.cos(angle)*9,z:home.z+Math.sin(angle)*9},activity:'work' as const};}
 return {key:'work:'+role,target:work,activity:'work' as const};
}
