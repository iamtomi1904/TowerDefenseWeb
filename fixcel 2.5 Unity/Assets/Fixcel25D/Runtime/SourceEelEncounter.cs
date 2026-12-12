using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class EelBoss{public double x=-252,y,z=84,hp=220,timer=1.5,aimX=-252,aimZ=84,bound,flash;public int attack;public string state="idle";}
 [Serializable]public sealed class EelWarning{public double x,z,radius,remaining,duration,damage;public string kind;}
 [Serializable]public sealed class EelSave{public int version=1;public bool exists,defeated;public double hp;}
 public sealed class SourceEelEncounter {
  static readonly double[,] Spots={{-255,83},{-252,88},{-248,85},{-252,72}};
  public EelBoss Boss{get;private set;}public bool Defeated{get;private set;}public readonly List<EelWarning> Warnings=new List<EelWarning>();public Action<double> Hurt;public Action<EelBoss> Killed;
  public void Update(double dt,double px,double pz,double hour,bool mirrorSolved,bool unavailable,Func<double,double,double> height,double water){if(double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;dt=Math.Min(dt,.1);var pending=Warnings.ToArray();if(unavailable){Warnings.Clear();return;}bool eligible=mirrorSolved&&(hour>=19||hour<5);double distance=WebMath.Hypot(px+252,pz-84);if(Defeated)return;if(Boss==null&&distance<45&&eligible){Boss=new EelBoss{y=height(-252,84)};Dive(height,water);}var b=Boss;if(b!=null){b.y=Math.Max(height(b.x,b.z),water-.6);b.flash=Math.Max(0,b.flash-dt);b.bound=Math.Max(0,b.bound-dt);if(distance>30||!eligible){b.hp=220;b.state="idle";b.x=-252;b.z=84;Warnings.Clear();return;}if(b.hp>0){if(b.state=="dive"||b.state=="idle"){if(!Warnings.Exists(t=>t.kind=="surface"))Dive(height,water);}else if(b.bound<=0){b.timer-=dt;if(b.state=="windup"){if(b.timer<=0){b.state="recover";b.timer=1.2;}}else if(b.state=="recover"){if(b.timer<=0)Dive(height,water);}else if(b.timer<=0&&WebMath.Hypot(px-b.x,pz-b.z)<7){b.aimX=px;b.aimZ=pz;Warnings.Add(new EelWarning{x=b.x,z=b.z,radius=5,remaining=.8,duration=.8,damage=20,kind="tail"});b.attack++;b.state="windup";b.timer=.8;}}}}
   foreach(var t in pending){if(!Warnings.Contains(t))continue;t.remaining-=dt;if(t.remaining>0)continue;Warnings.Remove(t);if(t.kind=="surface"){if(b!=null&&b.hp>0){b.x=t.x;b.z=t.z;b.y=Math.Max(height(t.x,t.z),water-.6);b.state="hunt";b.timer=1.5;}}else if(WebMath.Hypot(px-t.x,pz-t.z)<t.radius)Hurt?.Invoke(t.damage);}
  }
  void Dive(Func<double,double,double> height,double water){var valid=new List<int>();for(int i=0;i<4;i++)if(height(Spots[i,0],Spots[i,1])<water-.5)valid.Add(i);int index=valid.Count>0?valid[Boss.attack%valid.Count]:Boss.attack%4;Boss.state="dive";Boss.timer=1;Warnings.Add(new EelWarning{x=Spots[index,0],z=Spots[index,1],radius=1,remaining=1,duration=1,damage=0,kind="surface"});}
  public bool Target(double x,double z)=>Boss!=null&&Boss.hp>0&&Boss.state!="dive"&&WebMath.Hypot(x-Boss.x,z-Boss.z)<2.6;
  public bool Hit(double damage){var b=Boss;if(b==null||b.hp<=0||b.state=="dive"||double.IsNaN(damage)||double.IsInfinity(damage)||damage<=0)return false;b.hp=Math.Max(0,b.hp-Math.Floor(damage+.5));b.flash=.18;if(b.hp==0){b.state="dead";Defeated=true;Warnings.Clear();Killed?.Invoke(b);}return true;}
  public bool Bind(double x,double z,double range){if(Boss==null||Boss.hp<=0||Boss.state=="dive"||!(WebMath.Hypot(x-Boss.x,z-Boss.z)<range))return false;Boss.bound=1;return true;}
  public EelSave Snapshot()=>new EelSave{exists=Boss!=null,hp=Boss?.hp??0,defeated=Defeated};
  public void Restore(EelSave s){if(s?.version!=1)return;Boss=null;Warnings.Clear();Defeated=s.defeated;if(s.exists&&s.hp>0&&!double.IsNaN(s.hp)&&!double.IsInfinity(s.hp))Boss=new EelBoss{hp=Math.Min(220,s.hp)};}
 }
}
