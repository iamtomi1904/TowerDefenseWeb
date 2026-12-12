/** Keep the two sides of a central gate in complete two-unit game cells. */
export function fenceGateHalf(halfWidth:number){return Math.round(halfWidth)%2===0?2:1;}
export function fenceCellPanels(f:{p:{x:number;y:number;z:number};rotation:number;length:number}){
 const count=Math.max(0,Math.floor((f.length+1e-6)/2));return Array.from({length:count},(_,i)=>{const t=(i-(count-1)/2)*2;return {x:f.p.x+Math.cos(f.rotation)*t,y:f.p.y,z:f.p.z-Math.sin(f.rotation)*t,rotation:f.rotation,width:2};});
}
