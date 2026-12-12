using System;
namespace Fixcel25D {
 public partial class PixelGame {
  public void SyncInteriorCraftStations(){if(Craft==null)return;Craft.ActiveRoom=InCave?CrystalCaveSpace:InDream?"memory":Indoors?InteriorHouse:"";if(!Indoors)return;foreach(var existing in Craft.Stations)if(existing.room==InteriorHouse)existing.unavailable=true;foreach(var item in Interior.Rules.Objects){if(!Array.Exists(Catalog.Data.stations,s=>s.id==item.kind)&&item.kind!="windmill")continue;var station=Craft.Stations.Find(s=>s.uid==item.id&&s.room==InteriorHouse);if(station==null){station=new PlacedStation{uid=item.id,kind=item.kind,room=InteriorHouse};Craft.Stations.Add(station);}station.unavailable=false;
   station.rotation=item.rotation;
   if(station.x!=(float)item.x||station.y!=0||station.z!=(float)item.z){
    station.x=(float)item.x;station.y=0;station.z=(float)item.z;
    Craft.RefreshJobOrigins(station);
   }} }
 }
}
