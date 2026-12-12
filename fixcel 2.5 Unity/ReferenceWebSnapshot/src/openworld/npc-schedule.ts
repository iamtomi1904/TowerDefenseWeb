import type {ResidentRole}from './realm-state.ts';
interface Position{x:number;z:number}
export function npcSchedule(hour:number,home:Position,work:Position,role:ResidentRole|'merchant'|'smith'|'elder',elapsed:number,dining?:Position,care?:{needed:boolean;canWork:boolean;clinic?:Position}){
 if(care?.needed&&hour>=6&&hour<18&&care.clinic)return {key:'clinic',target:care.clinic,activity:'idle' as const};
 if(care&&!care.canWork)return {key:'recover',target:home,activity:'rest' as const};
 if(role==='guard'&&(hour>=18||hour<6)){const n=Math.floor(elapsed/25)%4,angle=n*Math.PI/2;return {key:'patrol:'+n,target:{x:work.x+Math.cos(angle)*9,z:work.z+Math.sin(angle)*9},activity:'work' as const};}
 const rest=hour<6||hour>=21;if(rest)return {key:'rest',target:home,activity:'rest' as const};
 if(hour>=18&&hour<20&&dining)return {key:'dinner',target:dining,activity:'idle' as const};
 if((hour<7&&role!=='builder')||hour>=18)return {key:'home',target:home,activity:'idle' as const};
 if(hour>=12&&hour<13)return {key:'lunch',target:home,activity:'idle' as const};

 return {key:'work:'+role,target:work,activity:'work' as const};
}
