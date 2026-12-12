using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace Fixcel25D {
 public partial class PixelGame {
  static string FlowerPositionKey(double x,double z)=>x.ToString("R",CultureInfo.InvariantCulture)+","+z.ToString("R",CultureInfo.InvariantCulture);
  string FlowerPlacementStateKey(){
   var entries=new List<string>{"dam:"+(State?.damChoice??string.Empty)};
   if(Craft?.Stations!=null)foreach(var s in Craft.Stations)if(s!=null)entries.Add("craft:"+FlowerPositionKey(s.x,s.z)+":"+(s.room??string.Empty)+":"+s.unavailable);
   if(villageEndpoints?.stations!=null)foreach(var s in villageEndpoints.stations)if(s!=null)entries.Add("village:"+FlowerPositionKey(s.x,s.z));
   if(houseDoors?.doors!=null&&Housing!=null)foreach(var h in houseDoors.doors)if(h!=null&&Housing.Owns(h.id))entries.Add("home:"+h.id+":"+FlowerPositionKey(h.centerX,h.centerZ));
   entries.Sort(System.StringComparer.Ordinal);return string.Join("|",entries);
  }
  bool FlowerOccupied(double x,double z){
   if(Craft!=null)foreach(var s in Craft.Stations)if(s!=null&&string.IsNullOrEmpty(s.room)&&!s.unavailable&&WebMath.Hypot(x-s.x,z-s.z)<3)return true;
   if(villageEndpoints?.stations!=null)foreach(var s in villageEndpoints.stations)if(s!=null&&WebMath.Hypot(x-s.x,z-s.z)<3)return true;
   if(houseDoors?.doors!=null&&Housing!=null)foreach(var h in houseDoors.doors)if(h!=null&&Housing.Owns(h.id)&&WebMath.Hypot(x-h.centerX,z-h.centerZ)<7)return true;
   return false;
  }
 }
}
