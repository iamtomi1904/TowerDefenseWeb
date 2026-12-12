using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class FuelDefinition {public string id,label;public int seconds;}
 [Serializable]public sealed class StationFuelDefinitions {public FuelDefinition[] fuels;public string[] heatStations;}
 public struct FuelConsumption {public double elapsed,remaining;}
 public static class SourceStationFuel {
  public static FuelConsumption Consume(double remaining,double seconds){double elapsed=Math.Min(Math.Max(0,remaining),Math.Max(0,seconds));return new FuelConsumption{elapsed=elapsed,remaining=Math.Max(0,remaining-elapsed)};}
 }
 public sealed partial class PixelCrafting {
  public string LoadFuelAt(Vector3 point,string id,bool alive,StationFuelDefinitions data){var fuel=Array.Find(data.fuels,f=>f.id==id);if(!alive||fuel==null)return "Không có nhiên liệu phù hợp.";PlacedStation nearest=null;double distance=5;foreach(var station in Stations){if(station.unavailable||(station.room??"")!=(ActiveRoom??"")||!Array.Exists(data.heatStations,k=>k==station.kind))continue;double d=WebMath.Hypot(station.x-point.x,station.z-point.z);if(d<distance){nearest=station;distance=d;}}if(nearest==null)return "Đến gần bếp hoặc lò để tiếp nhiên liệu.";if(nearest.fuel>=1800)return "Lò đã đủ nhiên liệu.";if(!bag.Pay(new[]{new Ingredient{id=id,count=1}}))return "Không còn "+fuel.label+".";nearest.fuel+=fuel.seconds;return "Đã thêm nhiên liệu · "+Math.Ceiling(nearest.fuel)+" giây đốt.";}
 }
 public partial class PixelGame {
  public string LoadNearbyStationFuel(string id){SyncInteriorCraftStations();string text=Craft.LoadFuelAt(Position,id,State.health>0,Content.Json<StationFuelDefinitions>("station-fuel.json"));Save();Say(text);return text;}
 }
}
