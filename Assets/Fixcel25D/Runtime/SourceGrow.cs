using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class OriginPlantSave{public double x,z;public int plantedDay;public int[] wateredDays=Array.Empty<int>();public bool awake;}
 [Serializable]public sealed class GrowPlot{public string id,seed,owner="home",homeId="home:1",villageId,preferredSeed,fertilizer;public double x,y,z,growth,water=.6,drySeconds,lastVillageWaterHour;public int cycle,lastGrazeDay,lastVillageWaterDay;public bool perennial,established,pendingTill,fertilized,raised,covered,frozen,shadeBlocked,withered;public GrowPlot MemberwiseCopy()=>(GrowPlot)MemberwiseClone();}
 [Serializable]public sealed class GrownPlotDay{public string id;public int day;}
 public sealed class SourceGrow{
  readonly Dictionary<string,int> grown=new Dictionary<string,int>();
  public bool IsOrigin(OriginPlantSave plant,bool outside,double px,double pz,double tx,double tz)=>outside&&plant!=null&&WebMath.Hypot(px-plant.x,pz-plant.z)<6&&WebMath.Hypot(tx-plant.x,tz-plant.z)<6;
  public string Block(OriginPlantSave plant,bool origin,GrowPlot plot,int day,double px,double pz){if(origin)return plant.awake||Array.IndexOf(plant.wateredDays,day)>=0?"Hạt đã nhận Gọi Mầm hôm nay.":null;if(plot==null||string.IsNullOrEmpty(plot.seed)||plot.growth>=1||WebMath.Hypot(px-plot.x,pz-plot.z)>6)return "Chọn cây trồng đang lớn trong sáu bước.";return grown.TryGetValue(plot.id,out var last)&&last==day?"Ô này đã nhận Gọi Mầm hôm nay.":null;}
  public bool Apply(OriginPlantSave plant,bool origin,GrowPlot plot,int day,double px,double pz,Action<double> balance){if(Block(plant,origin,plot,day,px,pz)!=null)return false;if(origin){var days=new List<int>(plant.wateredDays);days.Add(day);plant.wateredDays=days.ToArray();}else{plot.growth=plot.growth<.1?.1:plot.growth<.5?.5:1;if(plot.growth>=1&&plot.perennial)plot.established=true;balance?.Invoke(1);grown[plot.id]=day;}return true;}
  public GrownPlotDay[] Snapshot(){var list=new List<GrownPlotDay>();foreach(var p in grown)list.Add(new GrownPlotDay{id=p.Key,day=p.Value});return list.ToArray();}
  public void Restore(GrownPlotDay[] saved){grown.Clear();foreach(var s in saved??Array.Empty<GrownPlotDay>())if(s!=null&&s.id!=null&&System.Text.RegularExpressions.Regex.IsMatch(s.id,@"^-?\d+:-?\d+$")&&s.day>=1&&grown.Count<256)grown[s.id]=s.day;}
 }
}
