using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CaveMiningGameCheck {
  public static void Run(){RuntimeSmoke.Run();
   Saves.WithTemporaryWorlds(Check);
  }
  static void Check(){
   var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   g.NewWorld(0,20261125,"lam",false);
   try{
   g.PlaceMovement(420,-378);
   if(!g.EnterCrystalCave())throw new Exception("Cave entry");
   var node=Array.Find(g.CrystalCave.Ores.Nodes,n=>n.kind=="nature_coal");
   if(node==null)throw new Exception("Coal fixture missing");
   g.PlaceMovement(node.x,node.z);
   g.Held=null;
   if(!g.BeginCaveMining(node.x,node.z))throw new Exception("Mining selection");
   g.TickCaveMining(.2);
   if(node.taken||g.Loot.Model.Items.Count!=0)throw new Exception("Bare hands mined coal");
   var stone=Array.Find(g.Bag.Slots,s=>s?.item=="stone_pick");
   if(stone==null){var made=g.Bag.CreateCraftedGear("stone_pick");
   g.Bag.Add(made.id,1,made.durability,made.uid);stone=g.Bag.Find(made.uid);}g.Bag.Equip(stone.uid);
   g.Held="stone_pick";
   g.BeginCaveMining(node.x,node.z);
   g.TickCaveMining(.2);
   if(node.taken)throw new Exception("Stone pick should need two strikes");string partialId=node.id;
   var partial=Saves.Load(0)??throw new Exception("Cannot read cave save");
   if(partial.crystalCave.oreProgress.Length!=1||partial.crystalCave.oreProgress[0].damage!=3)throw new Exception("Partial mining not saved");
   g.StartWorld(0,partial,false);node=Array.Find(g.CrystalCave.Ores.Nodes,n=>n.id==partialId);
   g.PlaceMovement(node.x,node.z);
   var pick=g.Bag.Find(stone.uid);
   if(pick==null||g.Held!="stone_pick"||!System.Linq.Enumerable.Any(g.Bag.EquippedItems,item=>item.uid==pick.uid))
    throw new Exception("Equipped pick missing after reload");
   double before=g.Bag.Find(pick.uid).durability;
   if(!g.BeginCaveMiningRay(new Ray(WorldCoordinates.ToUnity(new Vector3((float)node.x,(float)node.y+10,(float)node.z)),Vector3.down)))throw new Exception("Pick selection by elevated ray");
   g.TickCaveMining(.2);
   if(!node.taken||g.CrystalCave.Ores.Visible(node.id)||g.Bag.Find(pick.uid).durability>=before||g.Loot.Model.Items.Count==0)throw new Exception("Mining wear/drop/depletion taken="+node.taken+" before="+before+" after="+g.Bag.Find(pick.uid)?.durability+" loot="+g.Loot.Model.Items.Count+" progress="+JsonUtility.ToJson(g.State.crystalCave));string id=node.id;
   var save=Saves.Load(0)??throw new Exception("Cannot read cave save");
   g.StartWorld(0,save,false);
   if(g.Loot.Model.Items.Count==0)throw new Exception("Mined drops missing after reload");
   if(!g.InCave||g.CrystalCave.Ores.Visible(id)||g.Loot.Model.Items.Count==0)throw new Exception("Mined ore or drops lost on reload");
   if(g.BeginCaveMining(node.x,node.z))throw new Exception("Depleted ore can be mined again");File.WriteAllText("Docs/cave-mining-game-result.json","{\"bareHandRejection\":true,\"pickStrikeWearDropsDepletion\":true,\"reload\":true,\"partialProgressResumedWithStonePick\":true,\"repeatRejected\":true,\"manualMouseAcceptance\":false}");Debug.Log("CAVE_MINING_GAME_PASSED tool/wear/drop/depletion/reload/partial-resume");
   }finally{g.TestMode=true;
   g.Slot=-1;}
  }
 }
}
