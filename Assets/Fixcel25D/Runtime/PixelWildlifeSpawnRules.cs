using System;
namespace Fixcel25D {
 public partial class PixelGame {
  // Matches the source web's AdventureController.spawnAllowed boundary:
  // no new or wandering wildlife inside eligible towns, owned homes, or
  // outdoor player-placed structures.
  bool WildlifeSpawnAllowed(double x,double z){
   if(World?.Terrain==null||!World.Terrain.WildlifeSpawnAllowed(x,z))return false;
   if(Housing!=null&&houseDoors?.doors!=null)foreach(var home in houseDoors.doors)
    if(home!=null&&home.profile!="cellar"&&Housing.Owns(home.id)&&WebMath.Hypot(x-home.centerX,z-home.centerZ)<5*WildlifeHouseScale(home.tier))return false;
   if(Craft!=null)foreach(var station in Craft.Stations)
    // Source session.structures blocks wildlife regardless of station state;
    // interior furniture is excluded because it is not a world structure.
    if(station!=null&&string.IsNullOrEmpty(station.room)&&WebMath.Hypot(x-station.x,z-station.z)<2.5)return false;
   return true;
  }
  double WildlifeHouseScale(int tier){worldSafety??=Content.Json<DangerSafetyData>("danger-safety.json");return worldSafety.Scale(tier);}
 }
}
