using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class FuelDefinition {public string id,label;public int seconds;}
 [Serializable]public sealed class StationFuelDefinitions {public FuelDefinition[] fuels;public string[] heatStations;}
 public struct FuelConsumption {public double elapsed,remaining;}
 public static class SourceStationFuel {
  public static FuelConsumption Consume(double remaining,double seconds){double elapsed=Math.Min(Math.Max(0,remaining),Math.Max(0,seconds));return new FuelConsumption{elapsed=elapsed,remaining=Math.Max(0,remaining-elapsed)};}
 }
 public sealed partial class PixelCrafting {
  public PlacedStation FuelTarget(Vector3 point,StationFuelDefinitions data,string uid=null){
   PlacedStation result=null;
   double distance=5;
   foreach(var station in Stations){
    if(station.unavailable||(station.room??"")!=(ActiveRoom??"")||Array.IndexOf(data.heatStations,station.kind)<0)continue;
    if(uid!=null&&station.uid!=uid)continue;
    double d=WebMath.Hypot(station.x-point.x,station.z-point.z);
    if(d<distance){result=station;distance=d;}
   }
   return result;
  }
  public double BurnSecondsNeeded(PlacedStation station){
   double seconds=0;
   foreach(var job in Jobs)if(job.station==station.uid)
    seconds+=job.remaining/CraftRate(station,job);
   return seconds;
  }
  public string LoadFuelAt(Vector3 point,string id,bool alive,StationFuelDefinitions data,string uid=null){
   var fuel=Array.Find(data.fuels,f=>f.id==id);
   if(!alive||fuel==null)return "Không có nhiên liệu phù hợp.";
   var target=FuelTarget(point,data,uid);
   if(target==null)return "Đến gần bếp hoặc lò để tiếp nhiên liệu.";
   if(target.fuel>=1800)return "Lò đã đủ nhiên liệu.";
   if(!bag.Pay(new[]{new Ingredient{id=id,count=1}}))return "Không còn "+fuel.label+".";
   target.fuel+=fuel.seconds;
   return "Đã thêm nhiên liệu · "+Math.Ceiling(target.fuel)+" giây đốt.";
  }
 }
 public partial class PixelGame {
  public string LoadNearbyStationFuel(string id)=>FuelStation(id,null);
  string FuelStation(string id,string uid){
   SyncInteriorCraftStations();
   craftFuel??=Content.Json<StationFuelDefinitions>("station-fuel.json");
   var target=Craft.FuelTarget(Position,craftFuel,uid);
   float before=target?.fuel??0;
   string text=Craft.LoadFuelAt(Position,id,State.health>0&&!InCave&&!InDream,craftFuel,uid);
   Say(text);
   if(target!=null&&target.fuel>before)Save();
   return text;
  }
 }
}
