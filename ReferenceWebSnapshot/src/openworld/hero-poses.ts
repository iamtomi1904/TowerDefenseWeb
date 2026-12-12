/** One anatomical rig for skin, clothing and weapon sockets. Separate head art per view. */
export const HERO_ACTIONS=['idle','jump','fall','land','walk','run','attack','hit','gather','cast','chop','mine','pick','swim','bow','fish','fish_cast','sow','water','till','feed','build'] as const;
export type HeroAction=typeof HERO_ACTIONS[number];
export const HERO_ACTION_DURATION:Record<HeroAction,number>={idle:1.6,jump:.45,fall:.45,land:.24,walk:.4,run:.3,attack:.28,hit:.32,gather:.42,cast:.48,chop:.44,mine:.4,pick:.48,swim:1.2,bow:.44,fish:.48,fish_cast:.6,sow:.65,water:.85,till:.75,feed:.7,build:.65};
export function combatAnimation(weapon:string|null):HeroAction{return weapon==='wood_bow'||weapon==='hunter_bow_good'?'bow':'attack';}
export type Joint=readonly [number,number];
export interface HeroPose {direction:number;side:boolean;back:boolean;facing:number;head:Joint;neck:Joint;waist:Joint;shoulderL:Joint;shoulderR:Joint;elbowL:Joint;elbowR:Joint;handL:Joint;handR:Joint;hipL:Joint;hipR:Joint;kneeL:Joint;kneeR:Joint;footL:Joint;footR:Joint}
export const HERO_CELL=128;
export const HERO_PIVOT:Joint=[64,108];
/** Neck sockets measured in the cropped head views; profile art is asymmetric around its bounding box. */
export const HEAD_NECK_BY_VIEW:readonly Joint[]=[[64,56],[64,56],[64,56],[64,56]];
export function heroPose(direction:number,col:number,action:HeroAction):HeroPose{
 const d=((direction%4)+4)%4,c=((col%4)+4)%4,side=d===1||d===3,facing=1;
 const walking=action==='walk'||action==='run',running=action==='run',stride=walking?[1,0,-1,0][c]*(running?1.4:1):0;
 const crouch=action==='till'?[0,2,6,2][c]:action==='feed'?[0,2,3,0][c]:action==='build'?[0,-1,2,0][c]:action==='land'?[2,5,3,0][c]:action==='sow'?[1,4,5,1][c]:action==='water'?[0,1,2,0][c]:action==='gather'?[1,4,3,1][c]:action==='mine'?[0,1,3,1][c]:action==='chop'?[0,-1,2,0][c]:action==='swim'?[3,2,3,4][c]:0,bob=walking?([1,-1,1,-1][c]*(running?1.5:1)):action==='idle'?[0,-1,-1,0][c]:action==='jump'?[-1,-2,-2,-1][c]:action==='fall'?[0,0,1,1][c]:action==='hit'?[0,1,1,0][c]:crouch;
 const lean=running?(side?2:0):action==='hit'?[-1,-3,-2,0][c]:action==='attack'?[0,-1,1,0][c]:['gather','mine','chop','sow','water','till','feed','build'].includes(action)?facing*crouch*.4:action==='bow'?[0,-1,-1,0][c]:0;
 const center=64+lean,shoulderY=63+bob,waist:Joint=[center,82+bob];
 const shoulderL:Joint=[center+(side?-3:-10),shoulderY],shoulderR:Joint=[center+(side?3:10),shoulderY];
 let handL:Joint=[center+(side?-3:-13)-stride*(side?3:1),85+bob+stride*2],handR:Joint=[center+(side?4:13)+stride*(side?3:1),85+bob-stride*2];
 if(walking){
  // Opposite arm and leg lead. Passing frames flex the elbows rather than stretching wrists.
  const swing=running?6:4.2;
  handL=[center+(side?-3:-13)-stride*swing,shoulderY+(running?19:22)+stride*(side?1:3)];
  handR=[center+(side?4:13)+stride*swing,shoulderY+(running?18:22)-stride*(side?1:3)];
 }
 if(action==='jump'){handL=[center-(side?8:16),[77,69,65,70][c]];handR=[center+(side?8:16),[77,69,65,70][c]];}
 else if(action==='fall'){handL=[center-(side?19:25),[69,66,68,72][c]];handR=[center+(side?19:25),[69,66,68,72][c]];}
 else if(action==='land'){handL=[center-(side?8:18),[86,90,87,85][c]];handR=[center+(side?8:18),[86,90,87,85][c]];}
 else if(action==='attack'){handR=[center+facing*(side?[8,11,20,9][c]:[16,18,24,16][c]),[79,61,81,84][c]+bob];handL=[center-(side?5:15),[83,77,83,85][c]+bob];}
 else if(action==='gather'){handR=[center+facing*(side?12:13),[87,92,91,86][c]];handL=[center+(side?3:-12),[87,91,90,86][c]];}
 else if(action==='sow'){handR=[center+[10,18,25,12][c],[84,90,93,85][c]];handL=[center+(side?1:-7),82+bob];}
 else if(action==='till'){handR=[center+[12,16,24,14][c],[66,54,86,76][c]+bob];handL=[center+[3,7,15,5][c],[75,63,92,83][c]+bob];}
 else if(action==='feed'){handR=[center+[12,20,24,12][c],[81,85,89,82][c]+bob];handL=[center+(side?1:-8),83+bob];}
 else if(action==='build'){handR=[center+[14,17,23,14][c],[70,45,80,77][c]+bob];handL=[center+(side?5:-8),83+bob];}
 else if(action==='water'){handR=[center+[13,20,23,13][c],[78,80,83,78][c]+bob];handL=[center+[5,12,15,5][c],[79,81,84,79][c]+bob];}
 else if(action==='cast'){handR=[center+facing*(side?13:19),[75,53,55,78][c]];handL=[center-(side?4:13),[83,76,75,84][c]];}
 else if(action==='hit'){handL=[handL[0]-1,handL[1]-2];handR=[handR[0]+2,handR[1]-3];}
 else if(action==='chop'){
  handR=[center+[15,21,25,17][c],[60,32,79,83][c]+bob];handL=[center+[7,13,17,7][c],[65,39,82,85][c]+bob];
 }else if(action==='mine'){
  handR=[center+[14,18,24,14][c],[69,40,91,80][c]+bob];handL=[center+(side?-5:-12),[83,75,87,85][c]+bob];
 }else if(action==='pick'){
  handR=[center+[16,25,24,15][c],[76,44,50,81][c]];handL=[center+(side?-3:-10),[84,78,78,84][c]];
 }else if(action==='swim'){
  handL=[center+[-11,-27,-24,-10][c],[64,70,83,84][c]+bob];handR=[center+[11,27,24,10][c],[64,70,83,84][c]+bob];
 }else if(action==='bow'){
  handL=[center+(side?23:25),[66,63,63,68][c]];handR=[center+[15,7,24,14][c],[69,57,64,75][c]];
 }else if(action==='fish'){
  handR=[center+17,[73,71,69,72][c]];handL=[center+5,[78,74,76,78][c]];
 }else if(action==='fish_cast'){
  handR=[center+[10,6,26,17][c],[73,44,63,73][c]];handL=[center+[1,-1,13,5][c],[79,54,70,78][c]];
 }
 // Two-bone joints keep elbows/knees bent along an arc instead of on a straight midpoint.
 const joint=(a:Joint,b:Joint,l1:number,l2:number,bend:number):Joint=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.max(.001,Math.hypot(dx,dy)),reach=Math.min(distance,l1+l2-.05);
  const along=(l1*l1-l2*l2+reach*reach)/(2*reach),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  return [a[0]+dx/distance*along-dy/distance*height*bend,a[1]+dy/distance*along+dx/distance*height*bend];
 };
 const limitHand=(shoulder:Joint,h:Joint):Joint=>{const dx=h[0]-shoulder[0],dy=h[1]-shoulder[1],length=Math.hypot(dx,dy),scale=Math.min(1,22.8/Math.max(.001,length));return [shoulder[0]+dx*scale,shoulder[1]+dy*scale];};
 handL=limitHand(shoulderL,handL);handR=limitHand(shoulderR,handR);
 const hipL:Joint=[center+(side?-3:-7),84+bob],hipR:Joint=[center+(side?3:7),84+bob];
 const airborneFoot=action==='jump'?-[1,4,7,4][c]:action==='fall'?[0,1,2,1][c]:0;
 let footL:Joint=[64+(side?-3:-7),104+airborneFoot],footR:Joint=[64+(side?3:7),104+airborneFoot];
 if(walking){
  const step=running?7:5,lift=running?8:5;
  footL=[64+(side?-3+stride*step:-7+stride),104-(c===1?lift:0)-(side?0:Math.max(0,stride)*2)];
  footR=[64+(side?3-stride*step:7-stride),104-(c===3?lift:0)-(side?0:Math.max(0,-stride)*2)];
 }
 const pose:HeroPose={direction:d,side,back:d===2,facing:d===3?-1:1,head:[lean,bob],neck:[center,56+bob],waist,shoulderL,shoulderR,elbowL:joint(shoulderL,handL,11.5,11.5,side?1:.45),elbowR:joint(shoulderR,handR,11.5,11.5,side?1:-.45),handL,handR,hipL,hipR,kneeL:joint(hipL,footL,11.5,11.5,side?(walking?-.65:-.15):.18),kneeR:joint(hipR,footR,11.5,11.5,side?(walking?-.65:-.15):-.18),footL,footR};
 if(d===2||d===3){for(const key of ['neck','waist','shoulderL','shoulderR','elbowL','elbowR','handL','handR','hipL','hipR','kneeL','kneeR','footL','footR'] as const)pose[key]=[128-pose[key][0],pose[key][1]];pose.head=[-lean,bob];}
 pose.head=[pose.head[0]+64-HEAD_NECK_BY_VIEW[d][0],pose.head[1]];
 return pose;
}
export function heroHandSocket(direction:number,col:number,action:HeroAction):Joint{const p=heroPose(direction,col,action);return action==='bow'?p.handL:p.handR;}
/** Grip coordinates are in the held sprite, not the world body. */
export function heldWeaponPose(weapon:string|null,action:HeroAction,col:number){
 const c=col%4;
 if(weapon?.includes('bow'))return {grip:[.48,.5] as Joint,flipX:-1,angle:[-.56,-.60,-.52,-.56][c]};
 if(weapon?.includes('fishing_rod'))return {grip:[.24,.82] as Joint,flipX:1,angle:action==='fish_cast'?[.2,1.1,-.6,-.25][c]:[-.24,-.29,-.35,-.26][c]};
 return {grip:(weapon?.includes('axe')?[.72,.75]:[.5,.84]) as Joint,flipX:1,angle:action==='chop'?[-.2,1.2,-1.2,-.25][c]:action==='mine'?[-.2,1,-1.35,-.2][c]:[.1,.8,-1.2,-.15][c]};
}
