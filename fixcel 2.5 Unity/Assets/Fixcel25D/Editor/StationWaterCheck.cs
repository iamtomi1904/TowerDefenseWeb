using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class StationWaterCheck {
  [Serializable]sealed class Case {public bool rain,source,upstream;public string oldType,text,type;public int oldAmount,amount;public float distance;}
  [Serializable]sealed class Fixture {public Case[] cases;}
  public static void CheckAndBuild(){
   Run();
   var catalog=new ItemCatalog();
   var recipe=Array.Find(catalog.Data.recipes,r=>r.station=="construction"&&catalog.Rules.Gear(r.id)==null);
   if(recipe==null)throw new Exception("No construction recipe");
   recipe.cost=new[]{new Ingredient{id="stream_water",count=5},new Ingredient{id="wood",count=1}};
   var bag=new PixelInventory(catalog);
   var craft=new PixelCrafting(bag);
   string item=Array.Find(catalog.Data.items,i=>i.stationId=="soaking_vat").id;
   craft.Stations.Add(new PlacedStation{item=item,uid="first",kind="soaking_vat",water=2,waterType="stream_water"});
   craft.Stations.Add(new PlacedStation{item=item,uid="second",kind="soaking_vat",water=2,waterType="stream_water"});
   bag.Add("stream_water",1);bag.Add("wood",1);
   string result=craft.Queue(recipe.id,Vector3.zero,PixelCrafting.BaseOption(recipe));
   if(craft.Jobs.Count!=1||craft.Jobs[0].paidWater.Length!=2)throw new Exception("Split water payment "+result);
   var save=new WorldSave();craft.Capture(save);
   float remaining=save.craftJobs[0].remaining;
   craft.Jobs[0].remaining=0;
   craft.Jobs[0].paid[0].count=99;
   if(recipe.cost[0].count!=5)throw new Exception("Order changed recipe");
   craft.Jobs[0].paidWater[0].count=99;
   craft.Stations[0].water=15;
   if(save.craftJobs[0].remaining!=remaining||save.craftJobs[0].paid[0].count==99||
      save.craftJobs[0].paidWater[0].count==99||save.stations[0].water==15)
    throw new Exception("Craft snapshot changed after capture");
   save.craftJobs=new[]{save.craftJobs[0],save.craftJobs[0]};
   save.stations=new[]{save.stations[0],save.stations[1],save.stations[0]};
   var checkpoint=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(save));
   craft.Restore(checkpoint);
   if(craft.Jobs.Count!=1||craft.Stations.Count!=2)throw new Exception("Duplicate craft records");
   craft.Jobs[0].remaining=0;
   craft.Stations[0].water=15;
   craft.Restore(checkpoint);
   if(craft.Jobs[0].remaining!=remaining||craft.Stations[0].water==15)throw new Exception("Craft checkpoint mutated");
   Debug.Log("FIXCEL_CRAFT_CHECKPOINT_PASSED");
   var first=craft.Stations[0];var second=craft.Stations[1];
   first.water=19;
   second.water=7;second.waterType="rain_water";
   var job=craft.Jobs[0];
   craft.Cancel(job);
   if(first.water!=20||second.water!=7||second.waterType!="rain_water"||bag.Count("stream_water")!=4||
      bag.Count("wood")!=1||craft.Jobs.Count!=0)throw new Exception("Water refund after reload");
   craft.Cancel(job);
   if(bag.Count("stream_water")!=4)throw new Exception("Duplicate refund");
   Debug.Log("FIXCEL_VAT_REFUND_PASSED");
   recipe.alternatives=new[]{new Alternative{cost=new[]{new Ingredient{id="rain_water",count=3}}}};
   int count=craft.PreviewBatch(recipe,Vector3.zero,0,6,out var material);
   if(count!=3||Array.Find(material,m=>m.id=="rain_water")?.count!=6||
      Array.Find(material,m=>m.id=="stream_water")?.count!=5||bag.Count("wood")!=1||
      first.water!=20||second.water!=7||craft.Jobs.Count!=0)throw new Exception("Batch simulation "+count+" "+recipe.id);
   if(craft.PreviewBatch(recipe,Vector3.zero,1,6,out _)!=2||
      craft.PreviewBatch(recipe,Vector3.zero,PixelCrafting.BaseOption(recipe),6,out _)!=1)
    throw new Exception("Explicit batch alternative");
   for(int n=0;n<6;n++)craft.Queue(recipe.id,Vector3.zero);
   if(craft.Jobs.Count!=count||first.water!=15||second.water!=1||bag.Count("wood")!=0)
    throw new Exception("Batch prediction did not match actual queue");
   Debug.Log("FIXCEL_BATCH_PREVIEW_PASSED");
   ProjectSetup.Build();
  }
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/station-water-reference.json"));var catalog=new ItemCatalog();int index=0;foreach(var c in fixture.cases){var bag=new PixelInventory(catalog);var craft=new PixelCrafting(bag);float x=c.upstream?-120:0;var vat=new PlacedStation{uid="vat",kind="soaking_vat",x=x+c.distance,water=c.oldAmount,waterType=c.oldType};craft.Stations.Add(vat);string text=craft.FillWaterAt(new Vector3(x,0,0),true,c.rain?"rain":"clear",(a,b)=>c.source?0:10,(a,b)=>0,(a,b)=>"stream");if(text!=c.text||vat.water!=c.amount||vat.waterType!=c.type)throw new Exception("Source vat fill differs "+index+" got="+text+" expected="+c.text);index++;}var stock=new PixelInventory(catalog);stock.Add("wood",1);stock.Add("stream_water",2);var kernel=new PixelCrafting(stock);var tank=new PlacedStation{uid="tank",kind="soaking_vat",water=3,waterType="stream_water"};kernel.Stations.Add(tank);var cost=new[]{new Ingredient{id="wood",count=2},new Ingredient{id="stream_water",count=5}};if(kernel.PayCraftCost(cost,Vector3.zero)||tank.water!=3||stock.Count("stream_water")!=2||stock.Count("wood")!=1)throw new Exception("Failed craft consumed vat/bag");stock.Add("wood",1);if(!kernel.PayCraftCost(cost,Vector3.zero)||tank.water!=0||stock.Count("stream_water")!=0||stock.Count("wood")!=0)throw new Exception("Mixed vat/bag craft cost wrong");tank.water=17;tank.waterType="rain_water";tank.item=Array.Find(catalog.Data.items,i=>i.stationId=="soaking_vat")?.id;var save=new WorldSave();kernel.Capture(save);var restored=new PixelCrafting(stock);restored.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(save)));if(restored.Stations.Count!=1||restored.Stations[0].water!=17||restored.Stations[0].waterType!="rain_water")throw new Exception("Vat save lost");RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.State.weather="rain";var runtimeVat=new PlacedStation{uid="runtime-vat",item=tank.item,kind="soaking_vat",x=game.Position.x+1,y=game.Position.y,z=game.Position.z};game.Craft.Stations.Add(runtimeVat);game.FillNearbyWaterVat();if(runtimeVat.water!=20||runtimeVat.waterType!="rain_water")throw new Exception("Runtime rain fill command failed");var snapshot=new WorldSave();game.Craft.Capture(snapshot);var runtimeSave=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(snapshot));var runtimeRestored=new PixelCrafting(game.Bag);runtimeRestored.Restore(runtimeSave);if(runtimeRestored.Stations.Find(v=>v.uid==runtimeVat.uid)?.water!=20)throw new Exception("Runtime vat save failed");File.WriteAllText("Docs/station-water-result.json","{\"sourceFillCases\":"+fixture.cases.Length+",\"mixedBagVatPayment\":true,\"failureAtomicity\":true,\"waterSave\":true,\"runtimeRainFillCommand\":true,\"runtimeShoreFill\":false}");Debug.Log("STATION_WATER_PASSED source="+fixture.cases.Length+" payment/atomicity/save");}
 }
}
