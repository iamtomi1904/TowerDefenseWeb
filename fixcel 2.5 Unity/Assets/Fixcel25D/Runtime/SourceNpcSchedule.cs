using System;
namespace Fixcel25D {
 [Serializable]public sealed class NpcSchedule {public string key,activity;public NavPoint target;}
 public static class SourceNpcSchedule {
  public static NpcSchedule At(double hour,NavPoint home,NavPoint work,string role,double elapsed,NavPoint? dining=null,bool needsCare=false,bool canWork=true,NavPoint? clinic=null){
   NpcSchedule Result(string key,NavPoint target,string activity)=>new NpcSchedule{key=key,target=target,activity=activity};
   if(needsCare&&hour>=6&&hour<18&&clinic.HasValue)return Result("clinic",clinic.Value,"idle");
   if(!canWork)return Result("recover",home,"rest");
   if(role=="guard"&&(hour>=18||hour<6)){int n=(int)Math.Floor(elapsed/25)%4;double angle=n*Math.PI/2;return Result("patrol:"+n,new NavPoint(work.x+Math.Cos(angle)*9,work.z+Math.Sin(angle)*9),"work");}
   if(hour<6||hour>=21)return Result("rest",home,"rest");
   if(hour>=18&&hour<20&&dining.HasValue)return Result("dinner",dining.Value,"idle");
   if(hour<7&&role!="builder"||hour>=18)return Result("home",home,"idle");
   if(hour>=12&&hour<13)return Result("lunch",home,"idle");
   return Result("work:"+role,work,"work");
  }
 }
 public sealed class ScheduledNpcMotion {
  readonly SourceNavigationJobs jobs=new SourceNavigationJobs();System.Collections.Generic.List<NavPoint> route=new System.Collections.Generic.List<NavPoint>();string key="";bool pending;double retry,time;public double X,Z,Heading,Phase;public bool Walking;public bool Resting{get;private set;}
  readonly string id;public ScheduledNpcMotion(double x,double z,string id="npc:hunter_khai"){X=x;Z=z;this.id=id;}
  public void Tick(double dt,NpcSchedule schedule,NavPoint home,NavWorld nav,Func<double,double,double> speed){time+=Math.Max(0,dt);foreach(var ready in jobs.Step()){if(ready.key!=key)continue;pending=false;route=ready.route??new System.Collections.Generic.List<NavPoint>();if(ready.route==null)retry=time+4;}
   string next=schedule.key+":"+schedule.target.x.ToString("F2",System.Globalization.CultureInfo.InvariantCulture)+":"+schedule.target.z.ToString("F2",System.Globalization.CultureInfo.InvariantCulture);
   if(key!=next||!pending&&route.Count==0&&time>=retry&&WebMath.Hypot(X-schedule.target.x,Z-schedule.target.z)>1.4){key=next;route.Clear();pending=true;jobs.Request(id,key,new NavPoint(X,Z),schedule.target,nav);}
   Phase+=dt;while(route.Count>0&&WebMath.Hypot(route[0].x-X,route[0].z-Z)<.15)route.RemoveAt(0);Walking=false;
   if(dt>0&&route.Count>0){var target=route[0];double dx=target.x-X,dz=target.z-Z,d=WebMath.Hypot(dx,dz),step=Math.Min(d,1.8*dt*speed(X,Z)),x=X+dx/d*step,z=Z+dz/d*step,dh=nav.heightAt(x,z)-nav.heightAt(X,Z);if(!nav.blocked(x,z,.3)&&dh<=1.02&&dh>=-2.6){X=x;Z=z;Heading=Math.Atan2(dx,dz);Walking=true;}else{route.Clear();retry=time+1;}}
   Resting=schedule.activity=="rest"&&WebMath.Hypot(X-home.x,Z-home.z)<2;
  }
 }
}
