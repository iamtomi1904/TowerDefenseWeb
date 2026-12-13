using System;using UnityEngine;
namespace Fixcel25D.Editor {public static class PublicEconomyCheck {
public static void CheckRanchRestore(){
 var rules=Content.Json<RanchRules>("ranch-rules.json");
 var animal=new RanchAnimalState{id="ranch:14",species="animal_pheasant",pen="coop",name="May",hunger=95,thirst=100,taming=100,friendship=65};
 var pen=new RanchPenState{id="coop",kind="poultry_coop",food=5,water=999,
  foodStocks=new[]{null,new ItemStack("grass_seed",1),new ItemStack("grass_seed",2),new ItemStack("not_feed",5)},
  products=new[]{new ItemStack("poultry_egg",44),new ItemStack("poultry_egg",18),new ItemStack("not_product",5)}};
 var save=new RanchProductionSave{pens=new[]{null,pen,pen},animals=new[]{animal,animal,null},lastDay=3};
 var ranch=SourceRanchProduction.RestorePrivate(rules,save,3);
 var coop=ranch.Pens[0];
 if(ranch.Animals.Count!=1||ranch.Pens.Count!=1||ranch.NextId!=15||coop.water!=18||
    coop.foodStocks.Length!=1||coop.foodStocks[0].count!=3||coop.products.Length!=1||coop.products[0].count!=50)
  throw new Exception("Ranch normalization");
 if(ranch.DiscardOldFeed(coop)!=0||coop.food!=5)throw new Exception("Discard with animals");
 var restored=SourceRanchProduction.RestorePrivate(rules,JsonUtility.FromJson<RanchProductionSave>(JsonUtility.ToJson(ranch.Snapshot())),3);
 coop=restored.Pens[0];
 restored.AdvanceDay(7,p=>true);
 if(coop.food!=1||coop.water!=14||restored.Animals[0].hunger!=100||restored.Animals[0].name!="May")
  throw new Exception("Feed consumption after reload");
 restored.Animals.Clear();
 if(restored.DiscardOldFeed(coop)!=1||coop.food!=0||restored.DiscardOldFeed(coop)!=0)throw new Exception("Empty pen cleanup");
 ranch.Animals.Clear();
 if(ranch.DiscardOldFeed(ranch.Pens[0])!=2||ranch.Pens[0].food!=3||pen.water!=999)throw new Exception("Identified feed changed");
 var shop=Content.Json<VillageCommerceData>("village-commerce.json");
 var owner=new SourceHouseOwnership(new HouseDoors(),new HouseOwnershipState{version=1,wallet=200});
 var second=new RanchPenState{id="coop2",kind="poultry_coop",x=82,z=13};
 ranch.Pens.Add(second);
 string Buy(string id,string destination)=>owner.BuyVillageOffer(shop,null,3,"livestock",id,ranch,destination);
 Buy("chicken","missing");Buy("pig","coop2");
 if(owner.Wallet!=200||ranch.Animals.Count!=0)throw new Exception("Invalid delivery charged");
 Buy("chicken","coop2");
 if(owner.Wallet!=170||ranch.Animals.Count!=1||ranch.Animals[0].pen!="coop2")throw new Exception("Wrong pen");
 while(ranch.AddTame("animal_pheasant",3,second)!=null){}
 Buy("chicken","coop2");
 if(owner.Wallet!=170||owner.TradeCount(3,"livestock","chicken")!=1||ranch.Animals.Count!=ranch.Capacity(second))
  throw new Exception("Full pen fallback charged");
 var loaded=SourceRanchProduction.RestorePrivate(rules,JsonUtility.FromJson<RanchProductionSave>(JsonUtility.ToJson(ranch.Snapshot())),3);
 if(loaded.Animals.Count!=6||loaded.Animals.Exists(a=>a.pen!="coop2"))throw new Exception("Delivery lost on reload");
 var from=loaded.Pens.Find(v=>v.id=="coop2");
 var to=loaded.Pens.Find(v=>v.id=="coop");
 var duck=loaded.Animals[0];
 duck.species="animal_duck";duck.name="Mây";duck.hunger=74;duck.friendship=62;
 from.productionBlockedThrough=6;
 bool Move(bool near=true)=>loaded.Transfer(duck,from,to,near)==null;
 if(Move())throw new Exception("Closed gate");
 from.gateClosed=to.gateClosed=false;
 if(Move())throw new Exception("Dry bank");
 to.nearWater=true;
 if(Move(false))throw new Exception("Out of reach");
 to.y=1;
 if(Move())throw new Exception("Different terrain");
 to.y=0;duck.taming=99;
 if(Move())throw new Exception("Untamed");
 duck.taming=100;
 if(duck.pen!=from.id||!Move()||Move())throw new Exception("Transfer or duplicate");
 var after=SourceRanchProduction.RestorePrivate(rules,JsonUtility.FromJson<RanchProductionSave>(JsonUtility.ToJson(loaded.Snapshot())),3);
 var moved=after.Animals.Find(a=>a.id==duck.id);
 if(moved.pen!=to.id||moved.name!="Mây"||moved.hunger!=74||moved.friendship!=62||moved.productionBlockedThrough!=6||after.Animals.Count!=6)
  throw new Exception("Transfer progress lost");
 Debug.Log("FIXCEL_RANCH_RESTORE_PASSED delivery, full pen, transfer and reload");
}
public static void CheckAndBuild(){CheckRanchRestore();ProjectSetup.Build();}
public static void Run(){CheckRanchRestore();RuntimeSmoke.Run();var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();if(g.PublicEconomy.Work.Farm.Plots.Count!=398||g.PublicFarmReplacedMeshCount!=1527||g.PublicEconomy.Work.Residents.Count!=22)throw new Exception("Public economy source data not connected");g.PlaceMovement(-80,0);g.State.day=1;g.State.hour=8;foreach(var p in g.PublicEconomy.Work.Farm.Plots.Values)p.growth=1;g.TickPublicEconomy(.05);if(g.PublicFarmVisibleCount<100)throw new Exception("Live public farm renderer missing");bool harvested=false;foreach(var p in g.PublicEconomy.Work.Farm.Plots.Values)if(p.cycle>0)harvested=true;if(!harvested||g.PublicEconomy.Work.Work.Hour!=8)throw new Exception("Public farmers not harvesting");if(g.Farm.Plots.Count!=0)throw new Exception("Public farms leaked into player plots");g.CapturePublicEconomy();string json=JsonUtility.ToJson(g.State);var saved=JsonUtility.FromJson<WorldSave>(json);if(saved.publicEconomy?.work.plots.Length!=398||saved.publicEconomy.work.farmWorkHour!=8||saved.publicEconomy.ranch.animals.Length!=g.PublicEconomy.Ranch.Animals.Count)throw new Exception("WorldSave public economy missing");var restored=new SourcePublicEconomy(Content.Json<FarmingDefinitions>("farming.json"),Content.Json<FoodShelves>("food-shelf.json"),Content.Json<RanchRules>("ranch-rules.json"),Content.Json<IndustryDefinitions>("town-industry.json"),saved.publicEconomy);if(restored.Work.Farm.Plots.Count!=398||restored.Work.Work.Hour!=8)throw new Exception("Public economy restore failed");int stock=restored.Work.Stock["clean_water"];restored.Update(0,1,8,false,g.State.seed,g.World.Terrain.Habitat);if(restored.Work.Stock["clean_water"]!=stock)throw new Exception("Repeated hourly work after reload");Debug.Log("FIXCEL_NATIVE_PUBLIC_ECONOMY_PASSED source-398plots 1527-static-replaced live-render public-harvest isolated-stock world-save hourly-resume");PreviewBuild.Run();}
}}
