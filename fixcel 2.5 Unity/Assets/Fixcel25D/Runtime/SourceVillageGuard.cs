using System;using System.Collections.Generic;
namespace Fixcel25D {
 public sealed class VillageGuardHit {public string id;public double x,y,z;public bool dead,predator;}
 public sealed class SourceVillageGuard {
  readonly Dictionary<string,double> strikes=new Dictionary<string,double>();
  public VillageGuardHit Defend(string id,SettlementResident resident,double x,double y,double z,double hour,double elapsed,bool allowed,bool newMoon,IEnumerable<CircleAmbush> creatures,IEnumerable<FishAnimal> animals,Func<double,double,double,bool> blocked,Action<FishAnimal> predatorKilled=null){
   if(!allowed||hour>=6&&hour<18||resident==null||resident.role!="guard"||!SourceNpcCare.CanWork(resident)||strikes.TryGetValue(id,out var next)&&next>elapsed)return null;
   bool Reach(double ax,double ay,double az)=>Math.Abs(ay-y)<1&&WebMath.Hypot(ax-x,az-z)<3.2&&!blocked((ax+x)/2,(az+z)/2,.15);
   CircleAmbush target=null;FishAnimal predator=null;double best=double.PositiveInfinity;foreach(var a in creatures){double distance=WebMath.Hypot(a.x-x,a.z-z);if(a.hp>0&&(a.variant!="shade"||newMoon)&&Reach(a.x,a.y,a.z)&&distance<best){target=a;best=distance;}}
   if(target==null){best=double.PositiveInfinity;foreach(var a in animals){double distance=WebMath.Hypot(a.x-x,a.z-z);if(a.hp>0&&(a.species=="animal_wolf"||a.species=="animal_fox")&&Reach(a.x,a.y,a.z)&&distance<best){predator=a;best=distance;}}}
   if(target==null&&predator==null)return null;strikes[id]=elapsed+1.2;VillageGuardHit hit;
   if(target!=null){target.hp=Math.Max(0,target.hp-8);target.flash=.2;target.state="recover";target.timer=.6;hit=new VillageGuardHit{id=target.id,x=target.x,y=target.y,z=target.z,dead=target.hp==0};}
   else{predator.hp=Math.Max(0,predator.hp-8);if(predator.hp>0){predator.state="flee";predator.timer=3;}else predatorKilled?.Invoke(predator);hit=new VillageGuardHit{id=predator.id,x=predator.x,y=predator.y,z=predator.z,dead=predator.hp==0,predator=true};}
   if(!hit.dead){resident.health=Math.Max(25,resident.health-2);resident.stamina=Math.Max(0,resident.stamina-3);if(target!=null)resident.poisoned=true;}return hit;
  }
 }
 public partial class PixelGame {
  SourceVillageGuard villageGuard=new SourceVillageGuard();
  public bool HunterDefend(double x,double y,double z)=>ResidentDefend("npc:hunter_khai",x,y,z);
  public bool ResidentDefend(string id,double x,double y,double z){if(StoneCircle==null||FishView==null)return false;var resident=Settlement?.Residents.Find(r=>r.id==id)??PublicEconomy?.Work.Residents.Find(r=>r.id==id);var hit=villageGuard.Defend(id,resident,x,y,z,State.hour,clock.Elapsed,!OutsideUnavailable&&State.health>0,NewMoonForGuard(),StoneCircle.Ambushes,FishView.Population.Animals.Values,(ax,az,r)=>World.Blocked(new UnityEngine.Vector3((float)ax,(float)World.Terrain.Height(ax,az),(float)az),(float)r),a=>FishView.Population.Catch(a.id,State.day));if(hit==null)return false;if(hit.dead&&!hit.predator)RecordCreatureKill(StoneCircle.Ambushes.Find(m=>m.id==hit.id),true);Say((resident?.name??"Vệ binh")+" đánh chặn");return true;}
  bool NewMoonForGuard()=>(State.hour>=19||State.hour<5)&&((Math.Max(1,LunarRules.NightKey(State.day,State.hour))-1)/2)%4==0;
 }
}


