using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class StationFuelCheck {
  [Serializable]sealed class Case {public string id,text;public float distance,fuel,remaining;public bool dead;public int stock,remainingStock;}
  [Serializable]sealed class Consumption {public double remaining,seconds,expectedElapsed,expectedRemaining;}
  [Serializable]sealed class Fixture {public Case[] cases;public Consumption[] consumption;}
  public static void CheckAndBuild(){
   Run();
   var data=Content.Json<StationFuelDefinitions>("station-fuel.json");
   var bag=new PixelInventory(new ItemCatalog());
   bag.Add("wood",6);
   var q=new PixelCrafting(bag){Weather="rain"};
   var fire=new PlacedStation{uid="fire",kind="campfire",fuel=10};
   q.Stations.Add(fire);
   foreach(int seconds in new[]{30,25})q.Jobs.Add(new CraftJob{station="fire",remaining=seconds,space="outside"});
   q.Jobs.Add(new CraftJob{station="other",remaining=100,space="outside"});
   fire.y=2;
   q.LoadFuelAt(Vector3.zero,"wood",true,data,"fire",true);
   if(fire.fuel!=10||bag.Count("wood")!=6)throw new Exception("Fuel crossed terrain step");
   fire.y=0;
   if(q.BurnSecondsNeeded(fire)!=110)throw new Exception("Rain queue time");
   q.LoadFuelAt(Vector3.zero,"wood",true,data,"fire",true);
   q.LoadFuelAt(Vector3.zero,"wood",true,data,"fire",true);
   if(fire.fuel!=145||bag.Count("wood")!=3)throw new Exception("Fuel consumed twice");
   fire.room=q.ActiveRoom="house";
   fire.x=4.1f;
   if(q.FuelTarget(Vector3.zero,data)!=null)throw new Exception("Interior reach");
   Debug.Log("FIXCEL_FUEL_QUEUE_PASSED");
   ProjectSetup.Build();
  }
  public static void Run(){var f=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/station-fuel-reference.json"));var data=Content.Json<StationFuelDefinitions>("station-fuel.json");var catalog=new ItemCatalog();int index=0;foreach(var c in f.cases){var bag=new PixelInventory(catalog);bag.Add(c.id,c.stock);var craft=new PixelCrafting(bag);var station=new PlacedStation{uid="fuel-test",kind="forge",x=c.distance,fuel=c.fuel};craft.Stations.Add(station);string text=craft.LoadFuelAt(Vector3.zero,c.id,!c.dead,data);if(text!=c.text||station.fuel!=c.remaining||bag.ResourceCount(c.id)!=c.remainingStock)throw new Exception("Source fuel mismatch case="+index+" got="+text+" expected="+c.text);index++;}foreach(var c in f.consumption){var result=SourceStationFuel.Consume(c.remaining,c.seconds);if(Math.Abs(result.elapsed-c.expectedElapsed)>1e-10||Math.Abs(result.remaining-c.expectedRemaining)>1e-10)throw new Exception("Source fuel consumption differs");}var emptyBag=new PixelInventory(catalog);var queue=new PixelCrafting(emptyBag);var recipe=Array.Find(catalog.Data.recipes,r=>r.station=="forge");if(recipe==null)throw new Exception("Forge recipe missing");var forge=new PlacedStation{uid="forge-test",kind="forge",fuel=0};queue.Stations.Add(forge);queue.Jobs.Add(new CraftJob{id="j",recipe=recipe.id,station=forge.uid,remaining=10});queue.Tick(5);if(queue.Jobs[0].remaining!=10)throw new Exception("Empty forge advanced");forge.fuel=2;queue.Tick(5);if(queue.Jobs[0].remaining!=8||forge.fuel!=0)throw new Exception("Fuel budget mismatch");var saved=new WorldSave();queue.Capture(saved);var restored=new PixelCrafting(emptyBag);forge.item=Array.Find(catalog.Data.items,i=>i.stationId=="forge")?.id;queue.Capture(saved);restored.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(saved)));if(restored.Jobs.Count!=1||restored.Jobs[0].remaining!=8)throw new Exception("Fuel queue restore failed");File.WriteAllText("Docs/station-fuel-result.json","{\"sourceLoadCases\":"+f.cases.Length+",\"sourceConsumptionCases\":"+f.consumption.Length+",\"emptyForgePauses\":true,\"fuelBudget\":true,\"queueSave\":true,\"manualUIAcceptance\":false}");Debug.Log("STATION_FUEL_PASSED load="+f.cases.Length+" consumption="+f.consumption.Length+" queue/save");}
 }
}
