using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class PublicAgricultureInitial {public ItemStack[] stock;public SettlementResident[] residents;}
 public sealed class SourcePublicFarmRegistration {
 public readonly SourceFarming Farm;public readonly Dictionary<string,int> Stock=new Dictionary<string,int>();
 public SourcePublicFarmRegistration(FarmingDefinitions definitions,PublicAgricultureInitial initial){Farm=new SourceFarming(definitions,512);foreach(var entry in initial.stock)Stock[entry.id]=entry.count;}
 public GrowPlot Register(double x,double y,double z,string seed){var existing=Farm.At(x,z);if(existing!=null){existing.y=y;return existing;}var plot=Farm.Prepare(x,y,z);if(plot==null)return null;plot.owner="village";plot.villageId=plot.homeId="town:origin";Farm.Plant(plot,seed,Pay);plot.water=.8;plot.growth=seed=="apple_seed"?1:.35;if(seed=="apple_seed")plot.established=true;return plot;}
 bool Pay(Ingredient[] cost){foreach(var c in cost)if(!Stock.TryGetValue(c.id,out int available)||available<c.count)return false;foreach(var c in cost)Stock[c.id]-=c.count;return true;}
 }
}
