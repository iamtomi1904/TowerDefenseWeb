using System.Collections.Generic;

using UnityEngine;

namespace Fixcel25D {
 public partial class PixelGame {
  // Compare only footprints that actually exclude flowers. Reuse storage on every frame.
  readonly List<(double x,double z,int radius)> flowerSites=new List<(double,double,int)>();
  bool FlowerSitesChanged(){
   int index=0;
   bool changed=false;
   void Site(double x,double z,int radius){
    var site=(x,z,radius);
    if(index==flowerSites.Count){flowerSites.Add(site);changed=true;}
    else if(flowerSites[index]!=site){flowerSites[index]=site;changed=true;}
    index++;
   }
   if(Craft?.Stations!=null)foreach(var s in Craft.Stations)
    if(s!=null&&string.IsNullOrEmpty(s.room)&&!s.unavailable)Site(s.x,s.z,3);
   if(villageEndpoints?.stations!=null)foreach(var s in villageEndpoints.stations)
    if(s!=null)Site(s.x,s.z,3);
   if(houseDoors?.doors!=null&&Housing!=null)foreach(var h in houseDoors.doors)
    if(h!=null&&Housing.Owns(h.id))Site(h.centerX,h.centerZ,7);
   if(index<flowerSites.Count){flowerSites.RemoveRange(index,flowerSites.Count-index);changed=true;}
   return changed;
  }
  bool FlowerOccupied(double x,double z){
   foreach(var site in flowerSites){
    double dx=x-site.x,dz=z-site.z;
    if(dx*dx+dz*dz<site.radius*site.radius)return true;
   }
   return false;
  }
 }
}
