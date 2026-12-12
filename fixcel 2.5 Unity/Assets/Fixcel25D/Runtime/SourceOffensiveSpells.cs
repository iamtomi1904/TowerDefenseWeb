using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class SourceShot {public string kind;public int id;public double x,y,z,vx,vy,vz,life,damage;}
 [Serializable]public sealed class ShotTarget {public string id;public double x,y,z;}
 public sealed class SourceProjectiles {
  public readonly List<SourceShot> Shots=new List<SourceShot>();int next=1;
  public bool Shoot(double x,double y,double z,double tx,double ty,double tz,double damage,string kind="arrow"){double dx=tx-x,dy=ty-y,dz=tz-z,d=Math.Sqrt(dx*dx+dy*dy+dz*dz);if(d<.01||Shots.Count>=32)return false;Shots.Add(new SourceShot{kind=kind,id=next++,x=x,y=y,z=z,vx=dx/d*22,vy=dy/d*22,vz=dz/d*22,life=.8,damage=damage});return true;}
  public void Update(double dt,List<ShotTarget> targets,Func<double,double,double> height,Func<double,double,double,bool> blocked,Action<string,double,SourceShot> hit){foreach(var a in Shots.ToArray()){bool done=false;int steps=Math.Max(1,(int)Math.Ceiling(22*dt/.2));for(int i=0;i<steps&&!done;i++){a.x+=a.vx*dt/steps;a.y+=a.vy*dt/steps;a.z+=a.vz*dt/steps;a.life-=dt/steps;var target=targets.Find(t=>Math.Sqrt((t.x-a.x)*(t.x-a.x)+(t.y+1.1-a.y)*(t.y+1.1-a.y)+(t.z-a.z)*(t.z-a.z))<.7);if(target!=null){hit(target.id,a.damage,a);done=true;}else if(a.life<=0||height(a.x,a.z)+.08>a.y||blocked(a.x,a.z,.06))done=true;}if(done)Shots.Remove(a);}}
  public void Clear()=>Shots.Clear();
 }
 public sealed class SourceOffensiveSpells {
  public readonly Dictionary<string,double> Bound=new Dictionary<string,double>();public readonly SourceProjectiles Projectiles=new SourceProjectiles();
  public static bool Active(CircleAmbush a,bool newMoon)=>a.hp>0&&(a.variant!="shade"||newMoon);
  public void Bind(double x,double z,List<CircleAmbush> mobs,bool newMoon,SourceEelEncounter eel){eel.Bind(x,z,3);foreach(var m in mobs)if(Active(m,newMoon)&&WebMath.Hypot(m.x-x,m.z-z)<3)Bound[m.id]=2;}
  public EelBoss Bolt(double x,double y,double z,double tx,double tz,List<CircleAmbush> mobs,bool newMoon,SourceEelEncounter eel,double power){var b=eel.Boss;if(eel.Target(tx,tz)&&WebMath.Hypot(b.x-x,b.z-z)<=14){eel.Hit(18*power);return b;}var mob=mobs.Find(m=>Active(m,newMoon)&&WebMath.Hypot(m.x-tx,m.z-tz)<2&&WebMath.Hypot(m.x-x,m.z-z)<=14);if(mob!=null)Projectiles.Shoot(x,y+1.1,z,mob.x,mob.y+1.1,mob.z,Math.Floor(18*power+.5),"bolt");return null;}
  public void TickBounds(double dt){foreach(var id in new List<string>(Bound.Keys)){if(Bound[id]<=dt)Bound.Remove(id);else Bound[id]-=dt;}}
 }
}
