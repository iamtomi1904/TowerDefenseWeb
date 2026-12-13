using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class VillageCommerceCheck {
  [Serializable]sealed class BountyCase {public string id,text;public bool enough,done,claimed;public int rep,wallet,reputation;public ItemStack[] cost,stock;}
  [Serializable]sealed class GearExpected {public string id;public double durability;}
  [Serializable]sealed class BuyCase {public string service,id,text;public bool enough,full,limit;public int wallet,count;public ItemStack[] input,stock;public GearExpected[] gear;}
  [Serializable]sealed class Fixture {public BountyCase[] bountyCases;public BuyCase[] buys;}
  static int Count(ItemStack[] items,string id){int n=0;foreach(var i in items)if(i.id==id)n+=i.count;return n;}
  static PixelInventory Bag(ItemCatalog catalog,ItemStack[] items){var bag=new PixelInventory(catalog);int slot=0;foreach(var item in items){int left=item.count;while(left>0){int n=Math.Min(left,catalog.Rules.Stack(item.id));bag.Slots[slot++]=new InventorySlot{uid="resource-"+slot,item=item.id,resource=catalog.Rules.Gear(item.id)!=null,count=n};left-=n;}}return bag;}
  public static void Run(){var data=Content.Json<VillageCommerceData>("village-commerce.json");var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/village-commerce-reference.json"));var catalog=new ItemCatalog();var houses=Content.Json<HouseDoors>("house-doors-20261125.json");var resources=Content.Json<InteriorDefinition>("interior-definition.json").resources;foreach(var c in fixture.bountyCases){var bag=Bag(catalog,c.cost);var model=new SourceHouseOwnership(houses,new HouseOwnershipState{wallet=7,reputation=c.rep,claims=c.done?new[]{"village:bounty:1:"+c.id}:Array.Empty<string>()});
 if(model.TurnInBounty(data,bag,1,c.id)!=c.text||model.Wallet!=c.wallet||model.Reputation!=c.reputation||model.BountyClaimed(1,c.id)!=c.claimed)throw new Exception("Source bounty mismatch "+c.id);foreach(var resource in resources)if(bag.ResourceCount(resource)!=Count(c.stock,resource))throw new Exception("Bounty cost differs "+resource);var restored=new SourceHouseOwnership(houses,JsonUtility.FromJson<HouseOwnershipState>(JsonUtility.ToJson(model.Snapshot())));
 if(restored.BountyClaimed(1,c.id)!=c.claimed||restored.BountyClaimed(2,c.id))throw new Exception("Daily bounty claim restore/day boundary differs");}
   foreach(var c in fixture.buys){var offer=Array.Find(data.offers,o=>o.service==c.service&&o.id==c.id);var bag=Bag(catalog,c.input);var model=new SourceHouseOwnership(houses,new HouseOwnershipState{wallet=c.enough?offer.price+1:0,trades=c.limit?new[]{new VillageTradeCount{key="village:1:"+c.service+":"+c.id,count=offer.limit}}:null});
 if(model.BuyVillageOffer(data,bag,1,c.service,c.id)!=c.text||model.Wallet!=c.wallet||model.TradeCount(1,c.service,c.id)!=c.count)throw new Exception("Source shop mismatch "+c.service+"/"+c.id);foreach(var resource in resources)if(bag.ResourceCount(resource)!=Count(c.stock,resource))throw new Exception("Shop inventory differs "+resource);
 if(bag.GearCount!=c.gear.Length)throw new Exception("Shop gear count differs");foreach(var expected in c.gear)if(!Array.Exists(bag.Slots,s=>s?.item==expected.id&&bag.IsGear(s)&&s.durability==expected.durability))throw new Exception("Purchased gear differs");}
   RuntimeSmoke.Run();Saves.WithTemporaryWorlds(()=>{var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
 game.NewWorld(0,20261125,"lam",false);try{var endpoints=Content.Json<VillageEndpoints>("village-services-20261125.json");var bounty=Array.Find(endpoints.services,s=>s.service=="bounty");
 if(bounty==null)throw new Exception("Source bounty NPC missing from exported endpoints");
 game.PlaceMovement(bounty.x,bounty.z);
 game.World.Refresh(game.Position,true);
 game.TestMode=false;
 game.Housing.Wallet=0;
 game.Housing.Reputation=0;
 if(!game.TryOpenVillageCommerce())throw new Exception("Bounty interaction not connected");
 if(game.TrackBounty("missing")||!game.TrackBounty("timber"))throw new Exception("Track bounty");
 var tracked=Saves.Load(0);
 game.StartWorld(0,tracked,false);
 if(game.TrackedBounty()?.id!="timber")throw new Exception("Tracked order lost");
 game.State.day++;
 if(game.TrackedBounty()!=null)throw new Exception("Expired order");
 game.State.day--;
 game.PlaceMovement(bounty.x,bounty.z);
 if(!game.TryOpenVillageCommerce())throw new Exception("Reopen board");
 int earned=0,rep=0;foreach(var id in new[]{"farm_goods","timber","herbs"}){var b=Array.Find(data.bounties,o=>o.id==id);foreach(var cost in b.cost)if(game.Bag.Add(cost.id,cost.count)!=cost.count)throw new Exception("Fixture cannot receive bounty supplies");
 game.ClaimVillageBounty(id);earned+=b.coins;rep+=b.rep;
 if(game.Housing.Wallet!=earned||game.Housing.Reputation!=rep)throw new Exception("Runtime bounty reward differs");int before=game.Housing.Wallet;
 if(game.ClaimVillageBounty(id)!="Đã nhận thưởng đơn này hôm nay."||game.Housing.Wallet!=before)throw new Exception("Duplicate bounty reward");}var shop=Array.Find(endpoints.services,s=>s.service=="materials");
 if(shop==null)throw new Exception("Source materials NPC missing from exported endpoints");
 game.PlaceMovement(shop.x,shop.z);
 game.World.Refresh(game.Position,true);
 if(!game.TryOpenVillageCommerce())throw new Exception("Shop interaction not connected");int wood=game.Bag.ResourceCount("wood");
 game.BuyCurrentVillageOffer("wood");
 if(game.Bag.ResourceCount("wood")!=wood+5||game.Housing.Wallet!=earned-10)throw new Exception("Runtime purchase failed");
 game.Save();var restoredHousing=new SourceHouseOwnership(houses,Saves.Load(0).housing);
 if(!restoredHousing.BountyClaimed(game.State.day,"timber")||restoredHousing.TradeCount(game.State.day,"materials","wood")!=5)throw new Exception("Commerce counters not saved");
 if(game.TrackedBounty()!=null||game.TrackBounty("timber")||restoredHousing.BountyClaimed(game.State.day+1,"timber"))throw new Exception("Daily order reset");
 game.Panel=false;var hut=Array.Find(houses.doors,h=>h.tier==1&&!game.Housing.Owns(h.id));
 game.PlaceMovement(hut.x,hut.z);
 game.ToggleInterior();
 game.BuyCurrentHouse();
 if(!game.Housing.Owns(hut.id)||game.Housing.Wallet!=earned-10-180)throw new Exception("Earned rewards could not purchase house");
 game.TestMode=true;
 game.PlaceMovement(0,game.Interior.Rules.Depth/2-1);
 game.ToggleInterior();}finally{game.TestMode=true;
 game.Slot=-1;}});File.WriteAllText("Docs/village-commerce-result.json","{\"sourceBounties\":"+fixture.bountyCases.Length+",\"sourcePurchases\":"+fixture.buys.Length+",\"offers\":"+data.offers.Length+",\"runtimeRewardsToHousePurchase\":true,\"duplicateRewardsBlocked\":true,\"countersSerialized\":true,\"temporarySlotWritten\":true,\"trackedBountyReloadAndExpiry\":true,\"resourceGatheringChainVerified\":false}");Debug.Log("VILLAGE_COMMERCE_PASSED bounties="+fixture.bountyCases.Length+" purchases="+fixture.buys.Length+" reward/shop/save/house");}
 }
}