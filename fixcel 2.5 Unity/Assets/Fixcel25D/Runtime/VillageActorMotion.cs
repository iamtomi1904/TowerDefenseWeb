using System;using System.Collections.Generic;
namespace Fixcel25D {
 public sealed class VillageActorMotion {
  public sealed class State {public VillageActorData actor;public double x,z,heading,retry,wait;public int target;public string key="";public List<NavPoint> route=new List<NavPoint>();public bool walking;}
  readonly SourceNavigationJobs jobs=new SourceNavigationJobs();readonly Dictionary<string,State> states=new Dictionary<string,State>();readonly double ox,oz;public double TimeValue{get;private set;}
  public VillageActorMotion(double x,double z){ox=x;oz=z;}
  public State Get(string id)=>states[id];
  public void Add(VillageActorData a){states[a.id]=new State{actor=a,x=ox+a.points[0].x,z=oz+a.points[0].z,wait=a.offset*.15};}
  static double Distance(double x,double z)=>WebMath.Hypot(x,z);
  public void Tick(double dt,NavWorld nav,Func<double,double,bool> street,Func<double> now=null){TimeValue+=Math.Max(0,dt);double time=TimeValue;foreach(var ready in jobs.Step(.65,now)){if(states.TryGetValue(ready.id,out var state)&&state.key==ready.key){state.route=ready.route??new List<NavPoint>();if(ready.route==null){state.key="";state.retry=time+3;}}}
   foreach(var s in states.Values){var a=s.actor;bool moving=a.points.Length>1;var target=a.points[s.target];if(moving&&Distance(s.x-ox-target.x,s.z-oz-target.z)<=.7&&time>=s.wait){s.target=(s.target+1)%a.points.Length;s.key="";s.route.Clear();s.wait=time+(a.activity=="hide-seek"?1.4:a.activity=="stroll"?.7:.25);target=a.points[s.target];}
    if(moving&&time>=s.wait&&time>=s.retry&&s.key.Length==0){s.key=a.id+":"+s.target;var world=new NavWorld{heightAt=nav.heightAt,waterAt=nav.waterAt,waterLevel=nav.waterLevel,preferred=nav.preferred,blocked=(x,z,r)=>nav.blocked(x,z,r)||(street!=null&&!street(x,z))};jobs.Request(a.id,s.key,new NavPoint(s.x,s.z),new NavPoint(ox+target.x,oz+target.z),world,.3,1800);}
    while(s.route.Count>0&&Distance(s.route[0].x-s.x,s.route[0].z-s.z)<.12)s.route.RemoveAt(0);s.walking=false;
    if(dt>0&&time>=s.wait&&s.route.Count>0){var next=s.route[0];double dx=next.x-s.x,dz=next.z-s.z,d=Distance(dx,dz),step=Math.Min(d,(a.kind=="child"?2.7:1.55)*dt),x=s.x+dx/d*step,z=s.z+dz/d*step;if(!nav.blocked(x,z,.3)&&(street==null||street(x,z))&&Math.Abs(nav.heightAt(x,z)-nav.heightAt(s.x,s.z))<=1.02){s.x=x;s.z=z;s.heading=Math.Atan2(dx,dz);s.walking=true;}else{s.route.Clear();s.key="";s.retry=time+1;}}
   }
  }
 }
}
