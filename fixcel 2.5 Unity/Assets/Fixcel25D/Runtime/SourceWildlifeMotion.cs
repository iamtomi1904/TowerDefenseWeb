using System;
namespace Fixcel25D {public sealed partial class SourceFishPopulation {
 static readonly double[] CropApproachTurns={0,.7,-.7,1.4,-1.4};
 static bool ReachableCrop(FishAnimal a,WildlifeCropTarget crop,FishWorld w){return Math.Abs(crop.y-a.y)<.9&&WebMath.Hypot(crop.x-a.x,crop.z-a.z)<9;}
 void Approach(FishAnimal a,double tx,double tz,double dt,FishWorld w,double speed,bool avoidProtected=false){double dx=tx-a.x,dz=tz-a.z,dist=WebMath.Hypot(dx,dz);if(dist<1.6){a.state="rest";return;}double angle=Math.Atan2(dx,dz),step=Math.Min(dist,speed*dt),bestScore=double.PositiveInfinity,bestX=0,bestZ=0;bool found=false;foreach(double turn in CropApproachTurns){double x=a.x+Math.Sin(angle+turn)*step,z=a.z+Math.Cos(angle+turn)*step,y=w.Height(x,z),depth=w.Level(x,z)-y;if(avoidProtected&&Protected(w,x,z)||depth>.2||Math.Abs(y-w.Height(a.x,a.z))>.9||Blocked(w,x,z,.35)||Blocked(w,(x+a.x)/2,(z+a.z)/2,.35))continue;double score=WebMath.Hypot(tx-x,tz-z);if(score<bestScore){bestScore=score;bestX=x;bestZ=z;found=true;}}if(found){a.heading=Math.Atan2(bestX-a.x,bestZ-a.z);a.hasHeading=true;int face=Math.Sign(bestX-a.x);if(face!=0)a.face=face;a.x=bestX;a.z=bestZ;a.y=w.Height(bestX,bestZ);a.state="roam";}else a.state="rest";}
 public void Update(double dt,double px,double pz,FishWorld w,bool safe,double hour,double py=0,Action<double,FishAnimal> hurt=null,FishFarmContext farm=null){age+=dt;if(age>=5){region="";age=0;}foreach(var a in Animals.Values){double d=WebMath.Hypot(a.x-px,a.z-pz);if(d>50)continue;var def=Definition(a.species);double maxHp=double.IsNaN(a.maxHp)||double.IsInfinity(a.maxHp)||a.maxHp<=0?def.hp:a.maxHp;bool damaged=a.hp<maxHp,aggressive=a.species=="animal_wolf"||a.species=="animal_bear"||damaged&&def.attack>0;a.timer-=dt;a.phase+=dt;
  if(a.state=="windup"){if(a.timer<=0){if(!safe&&d<2&&Math.Abs(py-a.y)<.8)hurt?.Invoke(def.attack,a);a.state="recover";a.timer=1.2;}continue;}if(a.state=="recover"&&a.timer>0)continue;
  if(farm?.bait!=null&&a.luredFood==farm.bait&&a.luredUntil>farm.time){
   Approach(a,px,pz,dt,w,Math.Max(.7,def.speed*.65));continue;
  }
  if(farm?.targets!=null&&d>4&&(a.species=="animal_wolf"||a.species=="animal_fox")){
   RanchPenState target=null;double best=14;
   foreach(var p in farm.targets){
    double distanceToPen=WebMath.Hypot(p.x-a.x,p.z-a.z);
    if(Math.Abs(p.y-a.y)<1&&distanceToPen<best){target=p;best=distanceToPen;}
   }
   if(target!=null){
    if(best<2.6){farm.Raid?.Invoke(target);a.state="rest";}
    else Approach(a,target.x,target.z,dt,w,Math.Max(.8,def.speed*.45),true);
    continue;
   }
  }
  if(farm?.crops!=null&&farm.Graze!=null&&(a.species=="animal_rabbit"||a.species=="animal_boar")&&!aggressive&&d>4&&a.lastCropDay<farm.day){WildlifeCropTarget crop=null;double nearest=double.PositiveInfinity;foreach(var candidate in farm.crops)if(candidate!=null&&ReachableCrop(a,candidate,w)){double cropDistance=WebMath.Hypot(candidate.x-a.x,candidate.z-a.z);if(cropDistance<nearest){nearest=cropDistance;crop=candidate;}}if(crop!=null){if(nearest<2.6){if(farm.Graze(crop.id,farm.day)){a.lastCropDay=farm.day;a.state="rest";a.timer=3;continue;}}else{Approach(a,crop.x,crop.z,dt,w,Math.Max(.5,def.speed*.4));continue;}}}
  if(a.species=="animal_marsh_frog"){a.state=d<8?"flee":a.phase%4<2?"rest":"roam";if(a.state=="rest")continue;double tx=a.homeX+Math.Sin(a.phase*.4)*3,tz=a.homeZ+Math.Cos(a.phase*.4)*3;if(a.state=="flee"){double best=double.NegativeInfinity;for(int i=0;i<12;i++){double angle=i*Math.PI/6,x=a.x+Math.Cos(angle)*4,z=a.z+Math.Sin(angle)*4,depth=w.Level(x,z)-w.Height(x,z),score=Math.Min(.8,depth)*8+WebMath.Hypot(x-px,z-pz)*.1;if(score>best&&Suitable(a.species,x,z,w)&&!Blocked(w,x,z,.3)){best=score;tx=x;tz=z;}}}double length=WebMath.Hypot(tx-a.x,tz-a.z),hop=a.phase*1.4%1;if(length>.1&&hop>.25&&hop<.8){double step=Math.Min(length,dt*def.speed),x=a.x+(tx-a.x)/length*step,z=a.z+(tz-a.z)/length*step;if(Suitable(a.species,x,z,w)&&Math.Abs(w.Height(x,z)-a.y)<.9&&!Blocked(w,x,z,.3)){a.heading=Math.Atan2(x-a.x,z-a.z);a.hasHeading=true;a.x=x;a.z=z;a.y=w.Height(x,z);}}continue;}
  bool active=Active(def.activity,hour)||damaged;if(!active&&d>2.5&&WebMath.Hypot(a.x-a.homeX,a.z-a.homeZ)<1.5){a.state="rest";continue;}bool leash=WebMath.Hypot(a.x-a.homeX,a.z-a.homeZ)>15;a.state=!leash&&d<8&&!safe?(active&&aggressive?"chase":"flee"):"roam";if(a.state=="chase"&&d<1.8){a.state="windup";a.timer=.65;continue;}
  double targetX=a.homeX+Math.Sin(a.phase*.25+a.homeX)*3,targetZ=a.homeZ+Math.Cos(a.phase*.2+a.homeZ)*3;if(a.state=="chase"){targetX=px;targetZ=pz;}if(a.state=="flee"){targetX=a.x+(a.x-px);targetZ=a.z+(a.z-pz);}double distance=WebMath.Hypot(targetX-a.x,targetZ-a.z);if(distance<.1)continue;double amount=Math.Min(distance,def.speed*(a.state=="roam"?.17:.55)*dt),nx=a.x+(targetX-a.x)/distance*amount,nz=a.z+(targetZ-a.z)/distance*amount;if((!aggressive||!Protected(w,nx,nz))&&w.SpawnAllowed?.Invoke(nx,nz)!=false&&Suitable(a.species,nx,nz,w)&&Math.Abs(w.Height(nx,nz)-w.Height(a.x,a.z))<.9&&!Blocked(w,nx,nz,.35)){a.heading=Math.Atan2(nx-a.x,nz-a.z);a.hasHeading=true;int face=Math.Sign(nx-a.x);if(face!=0)a.face=face;a.x=nx;a.z=nz;a.y=Fish(a.species)?w.Level(nx,nz)-1.2:w.Height(nx,nz);}
 }}
}}
