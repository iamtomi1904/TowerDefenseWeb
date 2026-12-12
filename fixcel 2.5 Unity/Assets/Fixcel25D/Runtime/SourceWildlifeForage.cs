using System;using System.Collections.Generic;using System.Text.RegularExpressions;
namespace Fixcel25D {
 [Serializable]public sealed class WildlifeForageDay {public string id;public int day;}
 public sealed class WildlifeForageResult {public double x,y,z;public string name;public Ingredient[] drops;}
 public sealed partial class SourceFishPopulation {
  readonly Dictionary<string,int> forageDays=new Dictionary<string,int>();
  public FishAnimal ForageSource(double x,double y,double z,int day){FishAnimal result=null;double best=3.5;foreach(var a in Animals.Values){if(a.species!="animal_quail"&&a.species!="animal_owl"||forageDays.TryGetValue(a.id,out int used)&&used>=day||day<=0||Math.Abs(a.y-y)>=.85)continue;double distance=WebMath.Hypot(a.homeX-x,a.homeZ-z);if(distance<best){best=distance;result=a;}}return result;}
  public WildlifeForageResult Forage(double x,double y,double z,int day){var a=ForageSource(x,y,z,day);if(a==null)return null;forageDays[a.id]=day;var table=Array.ConvertAll(Definition(a.species).drops,d=>new SourceDropEntry{id=d.id,min=d.min,max=d.max,chance=d.chance});var rolled=SourceDropRoll.Roll(seed,"forage:"+a.id,table,day);var drops=new List<Ingredient>();foreach(var item in rolled)drops.Add(new Ingredient{id=item.Key,count=item.Value});return new WildlifeForageResult{x=a.homeX,y=a.y,z=a.homeZ,drops=drops.ToArray(),name=a.species=="animal_owl"?"Lông rụng dưới cây":"Tổ cút rừng"};}
  WildlifeForageDay[] ForageSnapshot(){var result=new List<WildlifeForageDay>();foreach(var item in forageDays)result.Add(new WildlifeForageDay{id=item.Key,day=item.Value});return result.ToArray();}
  void RestoreForage(WildlifeForageDay[] days){if(days==null)return;for(int i=0;i<Math.Min(10000,days.Length);i++){var entry=days[i];if(entry!=null&&Regex.IsMatch(entry.id??"",@"^animal:-?\d+:-?\d+$")&&entry.day>0)forageDays[entry.id]=entry.day;}}
 }
}
