import {BEN_LAU_GATES} from './village-layout.ts';
export type VillageActorKind='guard'|'man'|'woman'|'child'|'bard'|'dancer'|'lau'|'mo'|'dong'|'chai'|'khai';
export interface LifePoint{x:number;z:number}
export interface VillageLifeActor{id:string;kind:VillageActorKind;activity:'sentry'|'patrol'|'stroll'|'hopscotch'|'hide-seek'|'bard'|'dance'|'watch';points:readonly LifePoint[];offset:number;watch?:'bard'|'dance'}
export const VILLAGE_DANCE_SECONDS=15, VILLAGE_DANCE_REST_SECONDS=10;
export const VILLAGE_SONG_SECONDS=24, VILLAGE_SONG_REST_SECONDS=6;
const point=(x:number,z:number)=>({x,z});
export function villageLifePlan():VillageLifeActor[]{
 const actors:VillageLifeActor[]=[];
 BEN_LAU_GATES.forEach((gate,i)=>{for(const side of [-1,1])actors.push({id:`town:origin:ambient:gate:${i}:${side}`,kind:'guard',activity:'sentry',points:[gate.x?point(Math.sign(gate.x)*53,side*2.5):point(side*2.5,Math.sign(gate.z)*53)],offset:i+side});});
 const ring=[point(-38,-30),point(-38,0),point(-38,30),point(-30,38),point(0,38),point(30,38),point(38,30),point(38,0),point(38,-30),point(30,-38),point(0,-38),point(-30,-38)];
 for(let i=0;i<4;i++)actors.push({id:'town:origin:ambient:patrol:'+i,kind:'guard',activity:'patrol',points:[...ring.slice(i*3),...ring.slice(0,i*3)],offset:i*3});
 for(let i=0;i<6;i++)actors.push({id:'town:origin:ambient:walker:'+i,kind:i%2?'woman':'man',activity:'stroll',points:[point(-12,12),point(-12,-12),point(12,-12),point(12,12)].map((_,j,a)=>a[(j+i)%a.length]),offset:i*2});
 actors.push({id:'town:origin:ambient:hopscotch',kind:'child',activity:'hopscotch',points:[point(-10,-8),point(-10,-6),point(-10,-4),point(-10,-6)],offset:0});
 const hiding=[point(-12,-10),point(12,-10),point(12,-2),point(-12,-2)];
 for(let i=0;i<3;i++)actors.push({id:'town:origin:ambient:hide:'+i,kind:'child',activity:'hide-seek',points:hiding.map((_,j,a)=>a[(j+i)%a.length]),offset:i*2});
 actors.push({id:'town:origin:ambient:bard',kind:'bard',activity:'bard',points:[point(-9,5)],offset:0},{id:'town:origin:ambient:dancer',kind:'dancer',activity:'dance',points:[point(9,5)],offset:0});
 for(const [show,x]of [['bard',-9],['dance',9]]as const)for(let i=0;i<3;i++)actors.push({id:`town:origin:ambient:watch:${show}:${i}`,kind:i%2?'woman':'man',activity:'watch',points:[point(x+(i-1)*3,i===1?11:10)],offset:i*.4,watch:show});
 return actors;
}
/** Real elapsed seconds; the whole performance/rest sequence repeats without quest state. */
export function villagePerformance(kind:'bard'|'dance',elapsed:number){
 const duration=kind==='dance'?VILLAGE_DANCE_SECONDS:VILLAGE_SONG_SECONDS,rest=kind==='dance'?VILLAGE_DANCE_REST_SECONDS:VILLAGE_SONG_REST_SECONDS,cycle=duration+rest,t=((elapsed%cycle)+cycle)%cycle;
 return {performing:t<duration,tipping:t>=duration&&t<duration+1.5,resting:t>=duration,phase:t,cycle:Math.floor(elapsed/cycle),frame:t<duration?Math.floor(t*8)%16:16+Math.floor((t-duration)*3)%8};
}
export function villageLifePose(actor:VillageLifeActor,elapsed:number,walking:boolean,direction:number){
 if(actor.activity==='bard'||actor.activity==='dance')return villagePerformance(actor.activity==='bard'?'bard':'dance',elapsed).frame;
 if(walking)return direction*8+Math.floor(elapsed*(actor.kind==='child'?10:7))%8;
 return 24+Math.floor((elapsed+actor.offset)*(actor.activity==='hopscotch'?7:actor.activity==='watch'?5:2))%8;
}

/** A* accepts reach + .35, so the arrival radius must cover its final waypoint. */
export const villageLifeArrived=(distance:number)=>distance<=.7;
