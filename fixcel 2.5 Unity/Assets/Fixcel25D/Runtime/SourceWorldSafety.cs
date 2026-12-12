using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class HouseSafetyTier {public int tier;public double scale;}
 [Serializable]public sealed class PublicGuardCount {public int seed,count;}
 [Serializable]public sealed class DangerSafetyData {public HouseSafetyTier[] tiers;public PublicGuardCount[] publicGuards;public double Scale(int tier)=>Array.Find(tiers,t=>t.tier==tier)?.scale??1;}
 public static class SourceWorldSafety {
  public static bool CivicWard(double x,double z,double hour,IEnumerable<PlacedStation> structures,int guards){if(hour>=6&&hour<18)return false;var towers=new List<PlacedStation>();foreach(var s in structures){if(!string.IsNullOrEmpty(s.room))continue;if((s.kind=="lamp_post"||s.kind=="firefly_jar")&&WebMath.Hypot(s.x-x,s.z-z)<=12)return true;if(s.kind=="watchtower")towers.Add(s);}towers.Sort((a,b)=>string.CompareOrdinal(a.id??a.uid,b.id??b.uid));for(int i=0;i<Math.Min(Math.Max(0,guards),towers.Count);i++)if(WebMath.Hypot(towers[i].x-x,towers[i].z-z)<=24)return true;return false;}
 }
 public partial class PixelGame {
  DangerSafetyData worldSafety;
  public IEnumerable<NavPoint> DifficultyAnchors(){if(houseDoors!=null&&Housing!=null)foreach(var door in houseDoors.doors)if(Housing.Owns(door.id))yield return new NavPoint(door.centerX,door.centerZ);if(Waystones!=null)foreach(var stone in Waystones.Activated.Values)yield return new NavPoint(stone.x,stone.z);if(State.originPlant?.awake==true)yield return new NavPoint(State.originPlant.x,State.originPlant.z);}
  public bool WorldSafetyAt(double x,double z){worldSafety??=Content.Json<DangerSafetyData>("danger-safety.json");int guards=Settlement?.Residents.FindAll(r=>r.role=="guard"&&SourceNpcCare.CanWork(r)).Count??0;int publicGuards=Array.Find(worldSafety.publicGuards,c=>c.seed==State.seed)?.count??0;if(SourceWorldSafety.CivicWard(x,z,State.hour,Craft.Stations,guards)||villageEndpoints!=null&&SourceWorldSafety.CivicWard(x,z,State.hour,villageEndpoints.stations??Array.Empty<PlacedStation>(),publicGuards))return true;
   var mother=Array.Find(World.Sites,s=>s.code=="L15");foreach(var safe in FishView.Population.Definitions.safeAreas){bool isMother=mother!=null&&WebMath.Hypot(safe.x-mother.x,safe.z-mother.z)<.01;if(WebMath.Hypot(x-safe.x,z-safe.z)<safe.radius&&(!isMother||RootGuardianEncounter?.Boss==null||RootGuardianEncounter.Boss.hp<=0))return true;}if(State.originPlant?.awake==true&&WebMath.Hypot(x-State.originPlant.x,z-State.originPlant.z)<45)return true;if(OldBridgeRepaired&&Math.Abs(x-SourceOldBridge.X)<=SourceOldBridge.HalfWidth&&Math.Abs(z-SourceOldBridge.Z)<=SourceOldBridge.HalfLength+SourceOldBridge.Approach)return true;
   foreach(var house in houseDoors.doors){double distance=WebMath.Hypot(x-house.centerX,z-house.centerZ);if(distance<5*worldSafety.Scale(house.tier)||Housing.Owns(house.id)&&distance<(Settlement?.Level>0?8+guards*2:6))return true;}if(Waystones!=null)foreach(var stone in Waystones.Activated.Values)if(WebMath.Hypot(x-stone.x,z-stone.z)<8)return true;return WebMath.Hypot(x,z)<12||(State.hour>=19||State.hour<5)&&WebMath.Hypot(x,z)<=25;
  }
 }
}

