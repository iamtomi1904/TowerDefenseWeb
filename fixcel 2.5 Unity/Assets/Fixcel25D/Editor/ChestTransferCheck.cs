using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class ChestTransferCheck {
  [Serializable]sealed class Case {public bool owned,deposit;public string kind,text;public int gearCount,capacity;public ItemStack[] bag,storage,expectedBag,expectedStorage;}
  [Serializable]sealed class Fixture {public Case[] cases;}
  static int Count(ItemStack[] values,string id){int n=0;foreach(var v in values??Array.Empty<ItemStack>())if(v.id==id)n+=v.count;return n;}
  public static void CheckAndBuild(){Run();ProjectSetup.Build();}
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/chest-transfer-reference.json"));var catalog=new ItemCatalog();
 if(catalog.Item("gel")==null)throw new Exception("Source gel resource missing from inventory catalog");var ammo=new PixelInventory(catalog);
 if(ammo.Add("stone_arrow",111)!=111||ammo.GearCount!=0||ammo.Used!=3)throw new Exception("Arrows must be stackable ammunition");var ammoSave=new WorldSave();ammo.Capture(ammoSave);var restoredAmmo=new PixelInventory(catalog);restoredAmmo.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(ammoSave)));
 if(restoredAmmo.ResourceCount("stone_arrow")!=111||restoredAmmo.GearCount!=0)throw new Exception("Ammunition role lost on save");var definition=Content.Json<InteriorDefinition>("interior-definition.json");int comparisons=0,index=0;foreach(var c in fixture.cases){var bag=new PixelInventory(catalog);int slot=0;foreach(var item in c.bag){int remaining=item.count;while(remaining>0){int n=Math.Min(remaining,catalog.Rules.Stack(item.id));bag.Slots[slot++]=new InventorySlot{uid="stock-"+slot,item=item.id,resource=catalog.Rules.Gear(item.id)!=null,count=n};remaining-=n;}}for(int i=0;i<c.gearCount;i++)bag.Slots[slot++]=new InventorySlot{uid="gear-"+i,item=i==0?"wood_axe":"wood_sword",count=1,durability=30};
 if(bag.UsableCapacity!=c.capacity)throw new Exception("Source bag capacity differs");var room=new SourceInterior(definition,"house:interior"){Tier=2};
 if(c.kind!="missing")room.Objects.Add(new InteriorFurniture{id="house:interior:object:1",kind=c.kind,x=4,z=-3,storage=c.storage});var text=SourceChestTransfers.Transfer(room,bag,"house:interior:object:1",c.deposit,c.owned);
 if(text!=c.text)throw new Exception("Chest result differs case="+index);foreach(var resource in definition.resources){if(bag.Count(resource)!=Count(c.expectedBag,resource))throw new Exception("Chest bag differs case="+index+" resource="+resource+" got="+bag.Count(resource)+" expected="+Count(c.expectedBag,resource));comparisons++;
 if(c.kind!="missing"){if(Count(room.Objects[0].storage,resource)!=Count(c.expectedStorage,resource))throw new Exception("Chest contents differ case="+index+" resource="+resource);comparisons++;}}if(bag.GearCount!=c.gearCount)throw new Exception("Chest moved gear");for(int i=0;i<c.gearCount;i++)if(bag.Find("gear-"+i)?.durability!=30)throw new Exception("Chest changed gear identity/durability");index++;}
   RuntimeSmoke.Run();Saves.WithTemporaryWorlds(()=>{var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var doors=Content.Json<HouseDoors>("house-doors-20261125.json").doors;
 game.NewWorld(0,20261125,"lam",false);try{
 game.Housing.Wallet=5000;
 game.Housing.Reputation=50;
 game.PlaceMovement(doors[0].x,doors[0].z);
 game.ToggleInterior();
 game.BuyCurrentHouse();var chest=game.Interior.Rules.Objects.Find(o=>o.kind=="chest");
 game.PlaceMovement(chest.x,chest.z+1);int original=game.Bag.Count("wood"),added=game.Bag.Add("wood",13);int storedBefore=Count(chest.storage,"wood");
 if(!game.TransferInteriorChest(true).StartsWith("Đã gửi ")||game.Bag.Count("wood")!=0||Count(chest.storage,"wood")!=storedBefore+original+added)throw new Exception("Runtime chest deposit failed");int total=Count(chest.storage,"wood");
 if(!game.SelectChest(chest.id)||game.TransferChestStack(chest.id,"wood",5,false)!=5||game.TransferChestStack(chest.id,"wood",2,true)!=2)throw new Exception("Selective transfer");
 string other=Array.Find(game.Interior.Rules.Definition.resources,id=>id!="wood"&&Count(chest.storage,id)==0&&game.Catalog.Item(id)!=null&&game.Catalog.Rules.Gear(id)==null);
 if(other==null||game.Bag.Add(other,1)!=1)throw new Exception("Missing quick stack fixture");
 if(!game.TransferInteriorChest(true,true).StartsWith("Đã gửi 3 ")||game.Bag.ResourceCount(other)!=1||
    Count(chest.storage,other)!=0||Count(chest.storage,"wood")!=total)throw new Exception("Quick stack mixed resources");
 game.Bag.RemoveResource(other,1);
 if(game.TransferChestStack(chest.id,"wood",3,false)!=3)throw new Exception("Quick stack restore");
 var full=new PixelInventory(game.Catalog);
 int capacity=full.Room("wood");
 full.Add("wood",capacity-1);
 var isolated=new InteriorFurniture{id="test",kind="barrel",storage=new[]{new ItemStack("wood",4)}};
 game.Interior.Rules.Objects.Add(isolated);
 if(SourceChestTransfers.MoveAll(game.Interior.Rules,full,isolated,false,false,out long left)!=1||left!=3||
    SourceChestTransfers.MoveAll(game.Interior.Rules,full,isolated,false,false,out left)!=0||left!=3||
    Count(isolated.storage,"wood")!=3)throw new Exception("Partial withdrawal");
 game.Interior.Rules.Objects.Remove(isolated);
 Debug.Log("FIXCEL_QUICK_STACK_PASSED");
 var storedId=chest.id;
 game.StartWorld(0,Saves.Load(0),false);
 chest=game.Interior.Rules.Objects.Find(o=>o.id==storedId);
 if(Count(chest.storage,"wood")!=total-3||game.Bag.Count("wood")!=3)throw new Exception("Split stack save");
 if(game.TransferChestStack(storedId,"wood",10,true)!=3)throw new Exception("Excess request");
 game.PlaceMovement(0,game.Interior.Rules.Depth/2-1);
 game.TestMode=true;
 game.ToggleInterior();
 game.PlaceMovement(doors[0].x,doors[0].z);
 game.ToggleInterior();
 game.TestMode=false;chest=game.Interior.Rules.Objects.Find(o=>o.kind=="chest");
 if(Count(chest.storage,"wood")!=total)throw new Exception("Chest contents lost on re-entry");
 game.PlaceMovement(chest.x,chest.z+1);int before=game.Bag.Count("wood");
 game.TransferInteriorChest(false);
 if(game.Bag.Count("wood")+Count(chest.storage,"wood")!=before+total)throw new Exception("Runtime chest duplicated or lost wood");
 game.PlaceMovement(0,0);
 game.PlaceMovement(chest.x+4.01,chest.z);
 if(game.TransferChestStack(storedId,"wood",1,false)!=0||game.TransferInteriorChest(true)!="Đứng gần rương trong nhà.")throw new Exception("Chest reach bypassed");
 game.TestMode=true;
 game.PlaceMovement(0,game.Interior.Rules.Depth/2-1);
 game.ToggleInterior();
 game.PlaceMovement(doors[1].x,doors[1].z);
 game.ToggleInterior();
 if(game.TransferInteriorChest(true)!="Rương thuộc về cư dân. Mua căn nhà để sử dụng.")throw new Exception("Unowned chest access bypassed");
 game.PlaceMovement(0,game.Interior.Rules.Depth/2-1);
 game.ToggleInterior();}finally{game.TestMode=true;
 game.Slot=-1;}});File.WriteAllText("Docs/chest-transfer-result.json","{\"sourceCases\":"+fixture.cases.Length+",\"resourceComparisons\":"+comparisons+",\"gearPreserved\":true,\"arrowStacksAndSave\":true,\"runtimeDepositWithdraw\":true,\"reentryPreserved\":true,\"reachAndOwnership\":true,\"temporarySlotWritten\":true,\"sourceUnlimitedDebugInventory\":false}");Debug.Log("CHEST_TRANSFERS_PASSED sourceCases="+fixture.cases.Length+" comparisons="+comparisons+" runtime/reentry/gear/reach/ownership");}
 }
}