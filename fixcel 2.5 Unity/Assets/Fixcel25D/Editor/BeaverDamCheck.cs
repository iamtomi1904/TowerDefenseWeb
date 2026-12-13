using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 [Serializable]public sealed class DamWaterCase {public string choice;public double x,z,water;}
 [Serializable]public sealed class DamWaterCases {public DamWaterCase[] cases;}
 public static class BeaverDamCheck {
 public static void VerifyMapAndBuild(){
  TerrainParity.Run();
  TerrainMeshParity.Run();
  WaterParity.Run();
  FallsParity.Run();
  Run();
  ProjectSetup.Build();
 }
 public static void Run(){var fixtures=JsonUtility.FromJson<DamWaterCases>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/dam-water.json"));foreach(var f in fixtures.cases)if(Math.Abs(SourceDamWater.Level(f.x,f.z,-.25,f.choice)-f.water)>1e-10)throw new Exception("Dam water source mismatch");RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();if(game.World.GetComponents<NativeBeaverDam>().Length!=1)throw new Exception("Duplicate dam");foreach(var choice in new[]{"keep","break"}){game.State.damChoice=null;game.TeleportTo(176,28);if(!game.AtBeaverDam()||!game.TryOpenStoryInteraction())throw new Exception("Dam interaction unreachable");game.PrimeDamRegion();game.ChooseBeaverDam(choice);game.CheckDamRegion();var view=game.World.GetComponent<NativeBeaverDam>();if(!view.DoorVisible||view.DamVisible!=(choice=="keep"))throw new Exception("Dam visual state differs");double water=game.World.Terrain.Water(176,SourceDamWater.Z(choice));if(Math.Abs(water-(game.World.Terrain.Settings.waterLevel-.7))>1e-8)throw new Exception("World water not lowered");game.ChooseBeaverDam(choice=="keep"?"break":"keep");if(game.State.damChoice!=choice)throw new Exception("Permanent choice replaced");if(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(game.State)).damChoice!=choice)throw new Exception("Choice save lost");}Debug.Log("FIXCEL_BEAVER_DAM_PASSED cases="+fixtures.cases.Length);}
 }
}
