using System;using System.Collections.Generic;
namespace Fixcel25D{public static class SourceOriginPlant{
 public static string PlantBlock(bool heart,OriginPlantSave plant,bool outside,int realm,bool village,double height,double water,bool blocked){if(!heart)return "Chưa có Hạt Khởi Nguyên.";if(plant!=null)return "Hạt đã được gieo.";return !outside||realm<1||!village||height<=water+.1||blocked?"Gieo trên đất trống cạnh Trụ Ấn Làng.":null;}
 public static bool Awaken(OriginPlantSave plant,int day,double hour){if(plant==null||plant.awake||plant.wateredDays.Length<3||day<plant.plantedDay+2||!(hour>=19||hour<5))return false;plant.awake=true;return true;}
 public static OriginPlantSave Restore(OriginPlantSave p){if(p==null||double.IsNaN(p.x)||double.IsInfinity(p.x)||double.IsNaN(p.z)||double.IsInfinity(p.z)||Math.Abs(p.x)>=1e6||Math.Abs(p.z)>=1e6||p.plantedDay<1||p.wateredDays==null)return null;var days=new List<int>();foreach(int day in p.wateredDays)if(day>=p.plantedDay&&!days.Contains(day)&&days.Count<3)days.Add(day);return new OriginPlantSave{x=p.x,z=p.z,plantedDay=p.plantedDay,awake=p.awake,wateredDays=days.ToArray()};}
}}
