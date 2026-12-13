using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class VillageSideQuestCheck {
  [Serializable]sealed class Case {public string id,text;public double durability,afterDurability;public bool completed;public int wallet,afterWallet;}
  [Serializable]sealed class Fixture {public Case[] cases;}
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/smith-paid-repair-reference.json"));var catalog=new ItemCatalog();var definitions=Content.Json<StoryProgressDefinitions>("story-progress.json");var repair=Content.Json<RepairDefinitions>("equipment-repair.json");var houses=Content.Json<HouseDoors>("house-doors-20261125.json");int index=0;foreach(var c in fixture.cases){var bag=new PixelInventory(catalog);bag.Add(c.id,1,c.durability,"gear-1");var housing=new SourceHouseOwnership(houses){Wallet=c.wallet};var story=new SourceQuestProgress(definitions);
 if(c.completed)story.SideDone.Add("side:smith");string text=SourceSmithService.Repair(bag,housing,story,repair,true);
 if(text!=c.text||housing.Wallet!=c.afterWallet||bag.Find("gear-1").durability!=c.afterDurability)throw new Exception("Source paid repair differs "+index);index++;}RuntimeSmoke.Run();Saves.WithTemporaryWorlds(()=>{var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
 game.NewWorld(0,20261125,"lam",false);try{game.State.hour=12;var npcs=Content.Json<VillageEndpoints>("village-services-20261125.json").npcs;var herbs=Array.Find(npcs,n=>n.name.StartsWith("Bà Mơ"));
 game.PlaceMovement(herbs.x,herbs.z);
 game.TryOpenVillageCommerce();
 if(game.DeliverCurrentVillageSide()!="Chưa đủ nguyên liệu trong túi.")throw new Exception("Herb quest bypasses payment");
 game.Bag.Add("blue_bell",5);
 game.Bag.Add("mint_leaf",3);
 game.DeliverCurrentVillageSide();
 if(!game.StoryProgress.SideDone.Contains("side:herbs")||!game.RecipeAllowedInChapter("mana_potion")||game.DeliverCurrentVillageSide()!="Đã nhận phần thưởng.")throw new Exception("Herb quest/unlock/repeat failed");var smith=Array.Find(npcs,n=>n.id=="town:origin:npc:smith");
 game.PlaceMovement(smith.x,smith.z);
 game.TryOpenVillageCommerce();
 game.Bag.Add("ore",10);
 game.Bag.Add("charcoal",5);
 game.DeliverCurrentVillageSide();
 if(!game.StoryProgress.SideDone.Contains("side:smith"))throw new Exception("Smith side donation failed");
 game.Bag.Add("wood_axe",1);var axe=Array.Find(game.Bag.Slots,s=>s?.item=="wood_axe"&&game.Bag.IsGear(s));axe.durability=0;int price=SourceSmithService.Quote(game.Bag,repair,out int damaged);
 if(damaged!=1||price<1||axe.durability!=0)throw new Exception("Quote changed inventory");
 game.Housing.Wallet=price-1;
 game.RepairAtCurrentSmith();
 if(axe.durability!=0||game.Housing.Wallet!=price-1)throw new Exception("Underfunded repair");
 game.Housing.Wallet=price;
 game.RepairAtCurrentSmith();
 if(game.Housing.Wallet!=0)throw new Exception("Quote mismatch");
 if(axe.durability!=catalog.Rules.Gear("wood_axe").durability||game.Housing.Wallet>=100)throw new Exception("Paid smith runtime repair failed");var fisher=Array.Find(npcs,n=>n.name.StartsWith("Lão Chài"));
 game.PlaceMovement(fisher.x,fisher.z);
 game.TryOpenVillageCommerce();
 game.Bag.Add("carp_material_1",5);
 game.Bag.Add("catfish_material_1",1);
 if(!game.DeliverFishToCurrentNpc().StartsWith("Cần tự câu"))throw new Exception("Bought fish bypasses catch requirement");for(int i=0;i<5;i++)game.RecordStoryFishCatch("animal_carp");
 game.RecordStoryFishCatch("animal_catfish");
 game.DeliverFishToCurrentNpc();
 if(!game.StoryProgress.SideDone.Contains("side:fisher")||!game.RecipeAllowedInChapter("fishing_rod_good"))throw new Exception("Fish delivery/reward failed");
 game.Save();var saved=Saves.Load(0);
 if(saved.carpCatches!=5||saved.catfishCatches!=1||saved.questProgress.sideDone.Length!=3)throw new Exception("Side quest save failed");
 game.StartWorld(0,saved,false);
 game.PlaceMovement(fisher.x,fisher.z);
 game.TryOpenVillageCommerce();
 game.Bag.Add("carp_material_1",5);
 game.Bag.Add("catfish_material_1",1);
 int carp=game.Bag.Count("carp_material_1");
 if(!game.DeliverFishToCurrentNpc().StartsWith("Đã trao cá")||game.Bag.Count("carp_material_1")!=carp||game.Bag.Count("fishing_rod_good")!=1)throw new Exception("Repeated donation after reload");
 }finally{game.TestMode=true;
 game.Slot=-1;}
 });File.WriteAllText("Docs/village-side-quests-result.json","{\"sourcePaidRepairCases\":"+fixture.cases.Length+",\"herbSmithDonations\":true,\"sideUnlocks\":true,\"fishCatchGate\":true,\"sideSave\":true,\"actualFishingLoop\":false}");Debug.Log("VILLAGE_SIDE_QUESTS_PASSED repair="+fixture.cases.Length+" donations/unlocks/fishGate/save");}
 }
}
