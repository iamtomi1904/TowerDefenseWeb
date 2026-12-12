using System;
using System.Collections.Generic;

namespace Fixcel25D {
 [Serializable] public sealed class AlphaWolfBoss { public double x=260,y,z=300,hp=180,timer=1.5,aimX=260,aimZ=300,bound,flash; public int attack; public bool adds; public string state="idle"; }
 [Serializable] public sealed class AlphaWolfWarning { public double x,z,radius,length,angle,remaining,duration,damage; public string kind; }
 [Serializable] public sealed class AlphaWolfSave { public int version=1; public bool exists,defeated,adds; public double hp; }

 /// <summary>Unity port of the web chapter encounter for the full-moon Alpha Wolf.</summary>
 public sealed class SourceAlphaWolfEncounter {
  public AlphaWolfBoss Boss { get; private set; }
  public bool Defeated { get; private set; }
  public readonly List<AlphaWolfWarning> Warnings=new List<AlphaWolfWarning>();
  public Action<double> Hurt;
  public Action<AlphaWolfBoss> Killed;
  public Action<AlphaWolfBoss> SummonedAdds;
  public void Update(double dt,double px,double pz,bool eligible,bool unavailable,Func<double,double,double> height,Func<double,double,double,bool> blocked,double waterLevel){
   if(double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;dt=Math.Min(dt,.1);var pending=Warnings.ToArray();if(unavailable){Warnings.Clear();return;}
   double distance=WebMath.Hypot(px-260,pz-300);
   if(Defeated)return;
   if(!eligible){if(Boss!=null){Boss=null;Warnings.Clear();}return;}
   if(Boss==null&&distance<45)Boss=new AlphaWolfBoss{y=height(260,300)};
   var b=Boss;if(b==null)return;
   b.y=height(b.x,b.z);b.flash=Math.Max(0,b.flash-dt);b.bound=Math.Max(0,b.bound-dt);
   if(distance>30){b.hp=180;b.state="idle";b.x=260;b.z=300;b.adds=false;Warnings.Clear();return;}
   if(b.hp<=0)return;
   if(!b.adds&&b.hp<135){b.adds=true;SummonedAdds?.Invoke(b);}
   if(b.bound<=0){b.timer-=dt;if(b.state=="windup"){if(b.timer<=0){b.state="recover";b.timer=1.2;}}else if(b.state=="recover"){if(b.timer<=0){b.state="hunt";b.timer=.8;}}else{
     double dx=px-b.x,dz=pz-b.z,r=WebMath.Hypot(dx,dz);
     if(r>4.2){double step=Math.Min(r,3.2*dt),x=b.x+dx/r*step,z=b.z+dz/r*step;if(!blocked(x,z,.8)&&Math.Abs(height(x,z)-b.y)<.9){b.x=x;b.z=z;b.y=height(x,z);}}
     if(b.timer<=0&&r<12)Charge(b,px,pz,height,blocked,waterLevel);
    }
   }
   foreach(var w in pending){if(!Warnings.Contains(w))continue;w.remaining-=dt;if(w.remaining>0)continue;Warnings.Remove(w);if(w.kind!="charge")continue;
    double dx=px-w.x,dz=pz-w.z,along=dx*Math.Sin(w.angle)+dz*Math.Cos(w.angle),cross=dx*Math.Cos(w.angle)-dz*Math.Sin(w.angle);
    if(along>=-.5&&along<w.length&&Math.Abs(cross)<w.radius)Hurt?.Invoke(w.damage);
    if(b.hp>0&&w.length>0){b.x=w.x+Math.Sin(w.angle)*w.length;b.z=w.z+Math.Cos(w.angle)*w.length;b.y=height(b.x,b.z);b.state="recover";b.timer=1.2;}
   }
  }
  void Charge(AlphaWolfBoss b,double px,double pz,Func<double,double,double> height,Func<double,double,double,bool> blocked,double waterLevel){
   double angle=Math.Atan2(px-b.x,pz-b.z),length=0,y=b.y;
   for(double next=.4;next<=8.001;next+=.4){double x=b.x+Math.Sin(angle)*next,z=b.z+Math.Cos(angle)*next,ground=height(x,z);if(blocked(x,z,.8)||ground<=waterLevel||Math.Abs(ground-y)>.55)break;length=next;y=ground;}
   b.aimX=px;b.aimZ=pz;b.attack++;b.state="windup";b.timer=.8;Warnings.Add(new AlphaWolfWarning{x=b.x,z=b.z,radius=1.5,length=length,angle=angle,remaining=.8,duration=.8,damage=22,kind="charge"});
  }
  public bool Target(double x,double z)=>Boss!=null&&Boss.hp>0&&Boss.state!="dive"&&WebMath.Hypot(x-Boss.x,z-Boss.z)<2.6;
  public bool Hit(double damage){var b=Boss;if(b==null||b.hp<=0||double.IsNaN(damage)||double.IsInfinity(damage)||damage<=0)return false;b.hp=Math.Max(0,b.hp-Math.Floor(damage+.5));b.flash=.18;if(b.hp==0){b.state="dead";Defeated=true;Warnings.Clear();Killed?.Invoke(b);}return true;}
  public bool Bind(double x,double z,double range){if(Boss==null||Boss.hp<=0||WebMath.Hypot(x-Boss.x,z-Boss.z)>=range)return false;Boss.bound=1;return true;}
  public AlphaWolfSave Snapshot()=>new AlphaWolfSave{exists=Boss!=null,hp=Boss?.hp??0,defeated=Defeated,adds=Boss?.adds??false};
  public void Restore(AlphaWolfSave s){if(s?.version!=1)return;Boss=null;Warnings.Clear();Defeated=s.defeated;if(s.exists&&s.hp>0&&!double.IsNaN(s.hp)&&!double.IsInfinity(s.hp))Boss=new AlphaWolfBoss{hp=Math.Min(180,s.hp),adds=s.adds};}
 }
}
