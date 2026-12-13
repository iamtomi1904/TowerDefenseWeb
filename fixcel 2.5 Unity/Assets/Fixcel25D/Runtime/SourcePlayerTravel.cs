using System;using System.Collections.Generic;
namespace Fixcel25D {
 public sealed class PlayerTravelStep {public double x,z;public bool jump,arrived,failed;public MotionPoint target;}
 public sealed class SourcePlayerTravel {
 public MotionPoint? Destination{get;private set;}readonly SourceNavigationJobs jobs=new SourceNavigationJobs();List<NavPoint> route=new List<NavPoint>();string key="";double elapsed,jumpWait;
 public bool Planning=>jobs.Count>0;
 public NavPoint? NextTurn(MotionPoint position){
  if(!Destination.HasValue||Planning||route.Count==0)return null;
  foreach(var point in route)if(WebMath.Hypot(point.x-position.x,point.z-position.z)>=1.6)return point;
  return route[route.Count-1];
 }
 bool followingSurvey;
 double stuckTime;
 NavPoint lastProgress;
 int retries;
 public void Begin(MotionPoint point){Cancel();followingSurvey=false;Destination=point;elapsed=stuckTime=0;retries=0;}
 static string DestinationKey(string space,MotionPoint target)=>space+":"+SourceNumber.Fixed(target.x,2)+":"+SourceNumber.Fixed(target.z,2);
 public void BeginRoute(MotionPoint target,List<NavPoint> points,string space){
  Cancel();
  Begin(target);
  followingSurvey=true;
  route.AddRange(points);
  key=DestinationKey(space,target);
 }
 public void Pause(){if(!followingSurvey)key="";jobs.Clear();}
 public void Cancel(){followingSurvey=false;Destination=null;Pause();route.Clear();}
 public PlayerTravelStep Step(double dt,double inputX,double inputZ,double yaw,MotionPoint position,string space,NavWorld world,Func<double> now=null){var result=new PlayerTravelStep{x=inputX,z=inputZ};jumpWait=Math.Max(0,jumpWait-dt);if(inputX*inputX+inputZ*inputZ>.001)Cancel();if(!Destination.HasValue){Pause();return result;}if(dt<=0)return result;var target=Destination.Value;result.target=target;
  double arrival=world.arrivalRadius;
  if(world.staged&&WebMath.Hypot(target.x-position.x,target.z-position.z)<arrival){
   result.arrived=true;Cancel();return result;
  }
  string next=DestinationKey(space,target);elapsed+=dt;if(next!=key){lastProgress=new NavPoint(position.x,position.z);stuckTime=0;key=next;route.Clear();world.refreshObstacles?.Invoke();jobs.Request("player",key,new NavPoint(position.x,position.z),new NavPoint(target.x,target.z),world,arrival-.85,4096);}if(jobs.Count>0){var ready=jobs.Step(1.25,now);if(ready.Count==0)return result;route=ready[0].route??new List<NavPoint>();if(route.Count==0&&WebMath.Hypot(target.x-position.x,target.z-position.z)>arrival-.3){Cancel();result.failed=true;return result;}}while(route.Count>0&&WebMath.Hypot(route[0].x-position.x,route[0].z-position.z)<.4){route.RemoveAt(0);if(followingSurvey)elapsed=0;}if(world.staged){
   if(route.Count==0){
    if(WebMath.Hypot(target.x-position.x,target.z-position.z)>=arrival){
     key="";elapsed=0;retries=0;
     return result;
    }
   }else{
    if(WebMath.Hypot(position.x-lastProgress.x,position.z-lastProgress.z)>.45){
     lastProgress=new NavPoint(position.x,position.z);stuckTime=0;
    }else stuckTime+=dt;
    if(stuckTime>2||elapsed>45){
     if(++retries>1){Cancel();result.failed=true;}
     else{key="";elapsed=0;}
     return result;
    }
   }
  }
  if(followingSurvey&&elapsed>5&&route.Count>0){Cancel();result.failed=true;return result;}if(route.Count==0||elapsed>45){Destination=null;key="";result.arrived=WebMath.Hypot(target.x-position.x,target.z-position.z)<arrival;return result;}double dx=route[0].x-position.x,dz=route[0].z-position.z,angle=Math.Atan2(dx,dz)-yaw;result.x=Math.Sin(angle);result.z=Math.Cos(angle);double rise=world.heightAt(route[0].x,route[0].z)-position.y;if(rise>.35&&rise<=1.05&&WebMath.Hypot(dx,dz)<1.6&&jumpWait<=0){jumpWait=.9;result.jump=true;}return result;}
 }
}

