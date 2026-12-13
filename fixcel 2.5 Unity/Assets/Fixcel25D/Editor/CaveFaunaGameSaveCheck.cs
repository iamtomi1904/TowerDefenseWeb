using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class CaveFaunaGameSaveCheck{public static void Run(){RuntimeSmoke.Run();
   Saves.WithTemporaryWorlds(Check);
  }
  static void Check(){
   var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   g.NewWorld(0,20261125,"lam",false);
   try{
   g.PlaceMovement(420,-378);
   if(!g.EnterCrystalCave())throw new Exception("Entry");
   var ids=new System.Collections.Generic.List<string>(g.CaveFauna.Animals.Keys);string dead=ids[0],hurt=ids[1];
   g.CaveFauna.Hit(dead,10000);
   g.CaveFauna.Hit(hurt,5);
   g.CaveFauna.Bind(hurt,1.5);double hp=g.CaveFauna.Animals[hurt].hp;
   g.Save();
   var save=Saves.Load(0)??throw new Exception("Cannot read cave save");
   g.StartWorld(0,save,false);
   if(g.CaveFauna.Animals.ContainsKey(dead)||!g.CaveFauna.Dead.Contains(dead)||g.CaveFauna.Animals[hurt].hp!=hp||g.CaveFauna.Bound[hurt]!=1.5)throw new Exception("World reload fauna");
   g.PlaceMovement(g.CrystalCave.Layout.entry.x,g.CrystalCave.Layout.entry.z);
   if(!g.LeaveCrystalCave()||!g.EnterCrystalCave()||g.CaveFauna.Animals.ContainsKey(dead)||g.CaveFauna.Animals[hurt].hp!=hp)throw new Exception("Cave revisit fauna");Debug.Log("CAVE_FAUNA_GAME_SAVE_PASSED world reload/revisit/dead/hp/bind");
   }finally{g.TestMode=true;
   g.Slot=-1;}
  }}}
