using System;using UnityEngine;
namespace Fixcel25D {
 public sealed partial class PixelInventory {
  public LootGear CreateCraftedGear(string id){var definition=Catalog.Rules.Gear(id);if(definition==null)return null;return new LootGear{uid=NewGearUid(),id=id,durability=definition.durability};}
 }
 public sealed partial class PixelCrafting {
  public readonly struct Receipt {
   public readonly string item,space;
   public readonly int stored,dropped;
   public readonly Vector3 origin;
   public Receipt(string item,int stored,int dropped,string space,Vector3 origin){
    this.item=item;this.stored=stored;this.dropped=dropped;this.space=space;this.origin=origin;
   }
  }
  readonly System.Collections.Generic.List<Receipt> receipts=new(32);
  public System.Collections.Generic.IReadOnlyList<Receipt> Receipts=>receipts;
  void DeliverCraftOutput(CraftJob job,Ingredient[] output){
   Vector3 origin=job.hasOrigin?new Vector3(job.x,job.y,job.z):OutputPosition;
   string space=GroundLoot.ValidSpace(job.space)?job.space:OutputSpace;
   foreach(var o in output){
    int accepted,dropped;
    if(o.id!="stone_arrow"&&bag.Catalog.Rules.Gear(o.id)!=null){
     var gear=bag.CreateCraftedGear(o.id);
     accepted=bag.Add(o.id,1,gear.durability,gear.uid);
     dropped=1-accepted;
     if(dropped>0)OutputLoot?.SpawnGear(gear,origin.x,origin.y,origin.z,space);
     else bag.Equip(gear.uid);
    }else{
     accepted=bag.Add(o.id,o.count);
     dropped=o.count-accepted;
     if(dropped>0)OutputLoot?.Spawn(new[]{new Ingredient{id=o.id,count=dropped}},origin.x,origin.y,origin.z,space);
    }
    if(receipts.Count>=32)receipts.RemoveAt(0);
    receipts.Add(new Receipt(o.id,accepted,dropped,space,origin));
   }
  }
 }
 public partial class PixelGame {public string CurrentLootSpace=>InDream?"memory:roots":InCave?CrystalCaveSpace:Indoors?"room:"+InteriorHouse:"outside";}
}
