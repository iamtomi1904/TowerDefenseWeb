using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class FuelDefinition {public string id,label;public int seconds;}
 [Serializable]public sealed class StationFuelDefinitions {public FuelDefinition[] fuels;public string[] heatStations;}
 public struct FuelConsumption {public double elapsed,remaining;}
 public static class SourceStationFuel {
  public static FuelConsumption Consume(double remaining,double seconds){double elapsed=Math.Min(Math.Max(0,remaining),Math.Max(0,seconds));return new FuelConsumption{elapsed=elapsed,remaining=Math.Max(0,remaining-elapsed)};}
 }
 public sealed partial class PixelCrafting {
  public bool ReachableFurnace(PlacedStation s,Vector3 p,StationFuelDefinitions data){
   if(s.unavailable||(s.room??"")!=(ActiveRoom??"")||Array.IndexOf(data.heatStations,s.kind)<0)return false;
   bool inside=!string.IsNullOrEmpty(ActiveRoom);
   return (inside||Math.Abs(s.y-p.y)<.65)&&WebMath.Hypot(s.x-p.x,s.z-p.z)<(inside?4:5);
  }
  public PlacedStation FuelTarget(Vector3 point,StationFuelDefinitions data,string uid=null){
   PlacedStation result=null;
   double distance=5;
   foreach(var station in Stations){
    if(!ReachableFurnace(station,point,data))continue;
    if(uid!=null&&station.uid!=uid)continue;
    double d=WebMath.Hypot(station.x-point.x,station.z-point.z);
    if(d<distance){result=station;distance=d;}
   }
   return result;
  }
  public double JobSeconds(PlacedStation station,CraftJob job)=>job.remaining/CraftRate(station,job);
  public int FuelForQueue(PlacedStation station,FuelDefinition fuel){
   if(fuel.seconds<=0||station.fuel>=1800)return 0;
   double missing=Math.Min(1800,BurnSecondsNeeded(station))-station.fuel;
   return missing<=0?0:Math.Min(bag.ResourceCount(fuel.id),(int)Math.Ceiling(missing/fuel.seconds));
  }
  public double BurnSecondsNeeded(PlacedStation station){
   double seconds=0;
   foreach(var job in Jobs)if(job.station==station.uid)
    seconds+=JobSeconds(station,job);
   return seconds;
  }
  public string LoadFuelAt(Vector3 point,string id,bool alive,StationFuelDefinitions data,string uid=null,bool forQueue=false){
   var fuel=Array.Find(data.fuels,f=>f.id==id);
   if(!alive||fuel==null)return "Không có nhiên liệu phù hợp.";
   var target=FuelTarget(point,data,uid);
   if(target==null)return "Đến gần bếp hoặc lò để tiếp nhiên liệu.";
   if(target.fuel>=1800)return "Lò đã đủ nhiên liệu.";
   int amount=forQueue?FuelForQueue(target,fuel):1;
   if(amount==0)return BurnSecondsNeeded(target)<=target.fuel?"Đã đủ nhiên liệu cho hàng đợi.":"Không còn "+fuel.label+".";
   if(!bag.Pay(new[]{new Ingredient{id=id,count=amount}}))return "Không còn "+fuel.label+".";
   target.fuel+=amount*fuel.seconds;
   if(forQueue){
    double shortage=Math.Ceiling(BurnSecondsNeeded(target)-target.fuel);
    return $"Đã nạp {amount} {fuel.label}"+(shortage>0?$" · còn thiếu {shortage}s.":" · đủ cho hàng đợi hiện tại.");
   }
   return "Đã thêm nhiên liệu · "+Math.Ceiling(target.fuel)+" giây đốt.";
  }
 }
 public partial class PixelGame {
  void DrawQueueFuel(PlacedStation target){
   if(State.health<=0||target.fuel>=1800||Craft.BurnSecondsNeeded(target)<=target.fuel)return;
   GUILayout.BeginHorizontal();
   GUILayout.Label("Nạp theo đơn");
   foreach(var fuel in craftFuel.fuels){
    int n=Craft.FuelForQueue(target,fuel);
    if(n>0&&GUILayout.Button($"{fuel.label} ×{n}"))FuelStation(fuel.id,target.uid,true);
   }
   GUILayout.EndHorizontal();
  }
  public string LoadNearbyStationFuel(string id)=>FuelStation(id,null);
  string FuelStation(string id,string uid,bool forQueue=false){
   SyncInteriorCraftStations();
   craftFuel??=Content.Json<StationFuelDefinitions>("station-fuel.json");
   var target=Craft.FuelTarget(Position,craftFuel,uid);
   float before=target?.fuel??0;
   string text=Craft.LoadFuelAt(Position,id,State.health>0&&!InCave&&!InDream,craftFuel,uid,forQueue);
   Say(text);
   if(target!=null&&target.fuel>before)Save();
   return text;
  }
 }
}
