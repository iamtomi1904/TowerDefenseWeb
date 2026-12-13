using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class InteriorCraftStationCheck {
  public static void Run(){RuntimeSmoke.Run();
   Saves.WithTemporaryWorlds(Check);
  }
  static void Check(){
   var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   game.NewWorld(0,20261125,"lam",false);
   try{
   var doors=Content.Json<HouseDoors>("house-doors-20261125.json").doors;
   game.PlaceMovement(doors[0].x,doors[0].z);
   game.ToggleInterior();
   var bench=game.Interior.Rules.Objects.Find(o=>o.kind=="workbench");
   game.PlaceMovement(bench.x,bench.z+1);
   game.SyncInteriorCraftStations();
   var station=game.Craft.Near("workbench",game.Position);
   if(station?.uid!=bench.id||station.room!=game.InteriorHouse)throw new Exception("Interior workbench identity missing");
   var recipe=game.Catalog.Recipe("plank");
   game.Bag.Add("wood",10);
   int before=game.Bag.ResourceCount("plank");
   game.Craft.Queue("plank",game.Position);
   if(game.Craft.Jobs.Count!=1||game.Craft.Jobs[0].station!=bench.id)throw new Exception("Interior queue did not bind source furniture");
   game.Craft.Tick(recipe.seconds*.25f);
   float remaining=game.Craft.Jobs[0].remaining;
   string room=game.InteriorHouse;
   game.Save();
   var saved=Saves.Load(0)??throw new Exception("Interior save missing");
   var missing=Saves.Load(0);
   game.StartWorld(0,saved,false);
   if(!game.Indoors||game.InteriorHouse!=room||game.Craft.Near("workbench",game.Position)?.uid!=bench.id||
      game.Craft.Jobs.Count!=1||!Mathf.Approximately(game.Craft.Jobs[0].remaining,remaining))
    throw new Exception("Interior queue/station lost on save");
   var restored=game.Craft.JobStation(game.Craft.Jobs[0]);
   restored.unavailable=true;
   game.Craft.Tick(recipe.seconds+1);
   if(game.Craft.Jobs.Count!=1||game.Craft.Jobs[0].remaining!=remaining)throw new Exception("Unavailable bench produced output");
   game.SyncInteriorCraftStations();
   game.Craft.Tick(recipe.seconds+1);
   int output=recipe.output==null?recipe.count:Array.Find(recipe.output,o=>o.id=="plank").count;
   if(game.Craft.Jobs.Count!=0||game.Bag.ResourceCount("plank")!=before+output)throw new Exception("Interior crafting did not deliver output");
   game.PlaceMovement(0,game.Interior.Rules.Depth/2-1);
   game.ToggleInterior();
   if(game.Craft.ActiveRoom!=""||game.Craft.Near("workbench",new Vector3((float)bench.x,0,(float)bench.z))!=null)throw new Exception("Interior station leaked outdoors");
   missing.stations=Array.FindAll(missing.stations,t=>t.uid!=bench.id);
   var bag=new PixelInventory(game.Catalog);
   bag.Restore(missing);
   var craft=new PixelCrafting(bag);
   craft.Restore(missing);
   craft.Tick(recipe.seconds+1);
   if(craft.Jobs.Count!=1)throw new Exception("Lost paid order");
   var order=craft.Jobs[0];
   int wood=bag.ResourceCount("wood");
   int refund=Array.Find(order.paid,c=>c.id=="wood").count;
   craft.Cancel(order);
   craft.Cancel(order);
   if(craft.Jobs.Count!=0||bag.ResourceCount("wood")!=wood+refund)throw new Exception("Incorrect refund");
   File.WriteAllText("Docs/interior-craft-station-result.json","{\"roomStationIdentity\":true,\"queueDelivery\":true,\"saveQueueStation\":true,\"outsideIsolation\":true,\"fullSourceCraftParity\":false}");
   Debug.Log("INTERIOR_CRAFT_STATION_PASSED room/queue/output/save/isolation");
   }finally{game.TestMode=true;
   game.Slot=-1;}
  }
 }
}
