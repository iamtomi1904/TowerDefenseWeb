using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class GrowGameCheck{public static void Run(){RuntimeSmoke.Run();Saves.WithTemporaryWorlds(Check);}
 static void Check(){var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
 g.NewWorld(0,20261125,"lam",false);try{g.State.chapterUnlocks.spells=new[]{"grow"};
 g.State.chapterUnlocks.magicTier=1;
 g.Bag.Add("seal_grow",3);
 g.Consumables.Rank=1;
 g.State.mana=50;
 g.PlaceMovement(2,2);int seals=g.Bag.Count("seal_grow");float mana=g.State.mana;
 if(g.CastGrow(new Vector3(20,0,20)).ok||g.Bag.Count("seal_grow")!=seals||g.State.mana!=mana)throw new Exception("Invalid target spent resources");var plot=g.Farm.Prepare(3,0,3);
 if(!g.Farm.Plant(plot,"carrot_seed",cost=>true))throw new Exception("Plant fixture");
 g.State.originPlant=new OriginPlantSave{x=5,z=3,plantedDay=g.State.day};double balance=g.LeyBalance.Value;
 if(!g.CastGrowPlot("1:1").ok||g.Farm.At(3,3).growth!=.1||g.Bag.Count("seal_grow")!=seals-1||g.State.mana!=35||g.LeyBalance.Value!=balance+1||g.State.originPlant.wateredDays.Length!=0)throw new Exception("Native grow payment/effect");
 g.Magic.Cooldowns.Clear();
 if(g.CastGrowPlot("1:1").ok||g.State.mana!=35||g.Bag.Count("seal_grow")!=seals-1)throw new Exception("Daily duplicate");
 g.Save();var save=Saves.Load(0);
 g.StartWorld(0,save,false);
 g.Magic.Cooldowns.Clear();
 if(g.CastGrowPlot("1:1").ok)throw new Exception("Daily state lost on reload day="+g.State.day+" saved="+JsonUtility.ToJson(save.grownPlots[0]));
 g.State.day++;
 if(!g.CastGrowPlot("1:1").ok||g.Farm.At(3,3).growth!=.5)throw new Exception("Next day growth");Debug.Log("GROW_GAME_PASSED invalid-no-pay/payment/effect/daily/reload");}finally{g.TestMode=true;
 g.Slot=-1;}}}}
