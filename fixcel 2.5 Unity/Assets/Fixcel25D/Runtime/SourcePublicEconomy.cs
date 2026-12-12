using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class PublicEconomySave {public PublicFarmWorkSave work;public RanchProductionSave ranch;public IndustrySave industry;public string[] stations;public int waterSources;}
 public sealed class SourcePublicEconomy {
 public readonly SourcePublicFarmWork Work;public readonly SourceRanchProduction Ranch;public readonly SourceTownIndustry Industry;
 public SourcePublicEconomy(FarmingDefinitions crops,FoodShelves shelves,RanchRules ranch,IndustryDefinitions industry,PublicEconomySave state){Work=new SourcePublicFarmWork(crops,shelves,state.work){WaterSources=state.waterSources};foreach(var station in state.stations??Array.Empty<string>())Work.Stations.Add(station);Ranch=new SourceRanchProduction(ranch,state.ranch);Industry=new SourceTownIndustry(industry);Industry.Restore(state.industry);}
 bool Pay(Ingredient[] cost){foreach(var c in cost)if(!Work.Stock.TryGetValue(c.id,out int n)||n<c.count)return false;foreach(var c in cost)Work.Food.Set(c.id,Work.Stock[c.id]-c.count);return true;}
 void Collect(RanchPenState p,int day){Work.Ledger.SetDay(day);foreach(var c in p.products??Array.Empty<ItemStack>())Work.Food.Set(c.id,(Work.Stock.TryGetValue(c.id,out int n)?n:0)+c.count);p.products=Array.Empty<ItemStack>();if(p.manure>0){Work.Food.Set("manure",(Work.Stock.TryGetValue("manure",out int n)?n:0)+p.manure);p.manure=0;}}
 public void Update(double dt,int day,double hour,bool rain,int seed,Func<double,double,WorldGeneration.HabitatSample> climate){Work.Update(dt,day,hour,rain,seed,climate);int ranchers=Work.Residents.FindAll(r=>r.role=="rancher"&&r.health>25&&r.stamina>=10).Count,careDay=0,cared=0;var visited=new HashSet<string>();Ranch.AdvanceDay(day,p=>true,(p,d)=>{if(careDay!=d){careDay=d;cared=0;}if(!Work.Meals.WorkAllowed(d)||cared++>=Math.Floor(ranchers*4*Work.Meals.Efficiency))return;visited.Add(d+":"+p.id);Collect(p,d);Ranch.Fill(p,Work.Stock,Pay);},(p,d)=>{if(visited.Contains(d+":"+p.id))Collect(p,d);});Work.Ledger.SetDay(day);int workers=Work.Meals.WorkAllowed(day)?Work.Residents.FindAll(r=>r.role=="processor"&&r.health>25&&r.stamina>=10).Count:0;Industry.Update(dt,day,hour,workers,Work.Stations,Work.Stock,Work.Food.Set,0,Work.Meals.Efficiency);}
 public PublicEconomySave Snapshot()=>new PublicEconomySave{work=Work.Snapshot(),ranch=Ranch.Snapshot(),industry=Industry.Snapshot(),stations=new List<string>(Work.Stations).ToArray(),waterSources=Work.WaterSources};
 }
}

