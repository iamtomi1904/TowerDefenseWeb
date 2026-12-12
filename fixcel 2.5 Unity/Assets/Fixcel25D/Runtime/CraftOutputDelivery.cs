using System;using UnityEngine;
namespace Fixcel25D {
 public sealed partial class PixelInventory {
  public LootGear CreateCraftedGear(string id){var definition=Catalog.Rules.Gear(id);if(definition==null)return null;return new LootGear{uid=NewGearUid(),id=id,durability=definition.durability};}
 }
 public sealed partial class PixelCrafting {
  void DeliverCraftOutput(CraftJob job,Ingredient[] output){Vector3 origin=job.hasOrigin?new Vector3(job.x,job.y,job.z):OutputPosition;string space=GroundLoot.ValidSpace(job.space)?job.space:string.IsNullOrEmpty(ActiveRoom)?"outside":"room:"+ActiveRoom;foreach(var o in output){if(o.id!="stone_arrow"&&bag.Catalog.Rules.Gear(o.id)!=null){var gear=bag.CreateCraftedGear(o.id);if(bag.Add(o.id,1,gear.durability,gear.uid)!=1)OutputLoot?.SpawnGear(gear,origin.x,origin.y,origin.z,space);else bag.Equip(gear.uid);}else{int accepted=bag.Add(o.id,o.count);if(accepted<o.count)OutputLoot?.Spawn(new[]{new Ingredient{id=o.id,count=o.count-accepted}},origin.x,origin.y,origin.z,space);}}}
 }
 public partial class PixelGame {public string CurrentLootSpace=>InCave?CrystalCaveSpace:Indoors?"room:"+InteriorHouse:"outside";}
}
