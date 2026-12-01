interface WaterViewWorld {waterLevel:number;heightAt(x:number,z:number):number;blocked(x:number,z:number,r:number):boolean}
/** Locate real water and a walkable bank; coordinates are not tied to the removed fixed river. */
export function waterViewPoint(w:WaterViewWorld,origin={x:0,z:0},radius=192):{x:number;z:number}|null{
 let best:{x:number;z:number;score:number}|null=null;
 for(let z=-radius;z<=radius;z+=8)for(let x=-radius;x<=radius;x+=8){
  const wx=origin.x+x,wz=origin.z+z;if(w.heightAt(wx,wz)>=w.waterLevel-.3)continue;
  const wet=[[6,0],[-6,0],[0,6],[0,-6]].filter(([a,b])=>w.heightAt(wx+a,wz+b)<w.waterLevel).length;
  const score=Math.hypot(x,z)+(4-wet)*20;if(!best||score<best.score)best={x:wx,z:wz,score};
 }
 if(!best)return null;
 for(let r=4;r<=24;r+=2)for(let i=0;i<16;i++){
  const a=i/16*Math.PI*2,x=best.x+Math.cos(a)*r,z=best.z+Math.sin(a)*r,y=w.heightAt(x,z);
  if(y>=w.waterLevel&&y<=w.waterLevel+1.8&&!w.blocked(x,z,.6))return {x,z};
 }
 return null;
}
