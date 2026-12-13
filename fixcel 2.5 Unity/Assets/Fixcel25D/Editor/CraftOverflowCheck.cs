using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CraftOverflowCheck {
  [Serializable]sealed class Gear {public string id;public double durability;}
  [Serializable]sealed class Drop {public string resource,space;public int amount;public Gear gear;}
  [Serializable]sealed class Case {public string id;public bool full;public ItemStack[] input,stock;public Gear[] gear;public Drop[] loot;public int jobs;}
  [Serializable]sealed class Fixture {public Case[] cases;}
  public static void CheckAndBuild(){Run();ProjectSetup.Build();}
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/craft-overflow-reference.json"));var catalog=new ItemCatalog();foreach(var c in fixture.cases){var bag=new PixelInventory(catalog);foreach(var item in c.input)if(bag.Add(item.id,item.count)!=item.count)throw new Exception("Source input cannot fit");var loot=new GroundLoot(Content.Json<GroundLootCatalog>("ground-loot.json"));var craft=new PixelCrafting(bag){OutputLoot=loot};craft.Jobs.Add(new CraftJob{id="job",recipe=c.id,remaining=0,x=4,y=0,z=7,hasOrigin=true,space="room:town:origin:test"});craft.ActiveRoom="";
   craft.OutputPosition=new Vector3(100,0,200);
   craft.Tick(1);
   int spilled=0;
   foreach(var r in craft.Receipts){
    if(r.space!="room:town:origin:test"||r.origin.x!=4||r.origin.z!=7)throw new Exception("Receipt origin");
    spilled+=r.dropped;
   }
   int expectedDrops=0;foreach(var entry in c.loot)expectedDrops+=entry.amount;
   if(spilled!=expectedDrops)throw new Exception("Receipt quantity");
   foreach(var drop in loot.Items){
    if(drop.space!="room:town:origin:test"||WebMath.Hypot(drop.x-4,drop.z-7)>1.5)
     throw new Exception("Overflow followed player instead of staying at station: "+c.id);
   }
   if(craft.Jobs.Count!=c.jobs||loot.Items.Count!=c.loot.Length||bag.GearCount!=c.gear.Length)throw new Exception("Source overflow counts differ "+c.id+" full="+c.full);foreach(var r in Content.Json<InteriorDefinition>("interior-definition.json").resources){var expected=Array.Find(c.stock,s=>s.id==r);if(bag.ResourceCount(r)!=(expected?.count??0))throw new Exception("Source overflow inventory differs "+c.id+" resource="+r);}for(int i=0;i<c.loot.Length;i++){var expected=c.loot[i];var actual=loot.Items[i];if(actual.space!=expected.space||actual.amount!=expected.amount||(actual.resource??"")!=expected.resource||actual.HasGear!=(!string.IsNullOrEmpty(expected.gear?.id)))throw new Exception("Source overflow drop differs "+c.id+" actual="+JsonUtility.ToJson(actual)+" expected="+JsonUtility.ToJson(expected));if(actual.HasGear&&(actual.gear.id!=expected.gear.id||actual.gear.durability!=expected.gear.durability))throw new Exception("Dropped gear differs");}var restored=new GroundLoot(Content.Json<GroundLootCatalog>("ground-loot.json"));restored.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(new WorldSave{groundItems=loot.Snapshot()})).groundItems,Array.Empty<string>());if(restored.Items.Count!=loot.Items.Count)throw new Exception("Overflow lost on save");}RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var door=Content.Json<HouseDoors>("house-doors-20261125.json").doors[0];game.PlaceMovement(door.x,door.z);
   game.Loot.Model.Spawn(new[]{new Ingredient{id="wood",count=1}},door.x,game.Position.y,door.z,"outside");
   game.Loot.UpdateView(0,game.Position,"outside");
   if(game.Loot.Pickup(game.Position,"outside")!=1||game.Loot.FlyingCount!=1)throw new Exception("Outdoor pickup flight missing");
   game.ToggleInterior();
   if(!game.Indoors||game.Loot.FlyingCount!=0)throw new Exception("Pickup crossed room boundary");
   game.Loot.Model.Spawn(new[]{new Ingredient{id="wood",count=3}},game.Position.x,0,game.Position.z,game.CurrentLootSpace);var dropped=game.Loot.Model.Items[game.Loot.Model.Items.Count-1];game.PlaceMovement(dropped.x,dropped.z);int before=game.Bag.ResourceCount("wood");if(game.Loot.Pickup(game.Position,"outside")!=0||game.Loot.Pickup(game.Position,game.CurrentLootSpace)!=3||game.Bag.ResourceCount("wood")!=before+3)throw new Exception("Interior pickup space isolation failed");game.Loot.UpdateView(0,game.Position,"memory:roots");
   if(game.Loot.FlyingCount!=0)throw new Exception("Pickup crossed dream boundary");
   File.WriteAllText("Docs/craft-overflow-result.json","{\"sourceCompletionCases\":"+fixture.cases.Length+",\"resourcesGearArrows\":true,\"dropSave\":true,\"interiorPickupIsolation\":true,\"manualVisualAcceptance\":false}");Debug.Log("CRAFT_OVERFLOW_PASSED source="+fixture.cases.Length+" drops/save/interiorPickup");}
 }
}
