using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 [Serializable]public sealed class DamWaterCase {public string choice;public double x,z,water;}
 [Serializable]public sealed class DamWaterCases {public DamWaterCase[] cases;}
 public static class BeaverDamCheck {
 public static void VerifyMapAndBuild(){
  NavigationCheck.Run();
  VillageMotionCheck.Run();
  TerrainParity.Run();
  TerrainMeshParity.Run();
  WaterParity.Run();
  FallsParity.Run();
  UnderstoryParity.Run();
  SilverStagParity.Run();
  Run();
  ProjectSetup.Build();
 }
 static void CheckRiverTravel(PixelGame game){
  var terrain=game.World.Terrain;
  int cover=0;
  const int cols=14;
  for(int cx=5;cx<=12;cx++)for(int cz=-10;cz<=-7;cz++){
   foreach(var plant in WorldGeneration.NativeGroundCover.DryCover(terrain,cx,cz,cols)){
    if(terrain.Height(plant.x,plant.z)<=terrain.Water(plant.x,plant.z)+.12)
     throw new Exception("Submerged ground cover at "+plant.x+","+plant.z);
    cover++;
   }
  }
  if(cover==0)throw new Exception("No riverbank plants sampled");
  Debug.Log("FIXCEL_DRY_COVER_PASSED plants="+cover);
  game.TeleportTo(224,-236);
  game.BeginClickTravel(new MotionPoint(230,terrain.Water(230,-236),-236));
  var field=typeof(PixelGame).GetField("travelNav",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic);
  var nav=(NavWorld)field.GetValue(game);
  if(nav.waterAt==null)throw new Exception("Missing local water for click travel");
  foreach(int x in new[]{224,259,261,291,293,319,321}){
   double z=WorldGeneration.SilverWatershed.Channel(x).z;
   if(Math.Abs(nav.waterAt(x,z)-terrain.Water(x,z))>1e-8)throw new Exception("Wrong river level at "+x);
  }
  var route=SourceNavigation.FindRoute(new NavPoint(224,-236),new NavPoint(230,-236),nav);
  if(route==null||route.Count==0)throw new Exception("Missing Silver Lake swim route");
  Debug.Log("FIXCEL_RIVER_TRAVEL_PASSED samples=7 route="+route.Count);
 }
 public static void Run(){var fixtures=JsonUtility.FromJson<DamWaterCases>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/dam-water.json"));foreach(var f in fixtures.cases)if(Math.Abs(SourceDamWater.Level(f.x,f.z,-.25,f.choice)-f.water)>1e-10)throw new Exception("Dam water source mismatch");RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();CheckRiverTravel(game);if(game.World.GetComponents<NativeBeaverDam>().Length!=1)throw new Exception("Duplicate dam");foreach(var choice in new[]{"keep","break"}){game.State.damChoice=null;game.TeleportTo(176,28);if(!game.AtBeaverDam()||!game.TryOpenStoryInteraction())throw new Exception("Dam interaction unreachable");game.PrimeDamRegion();game.ChooseBeaverDam(choice);game.CheckDamRegion();var view=game.World.GetComponent<NativeBeaverDam>();if(!view.DoorVisible||view.DamVisible!=(choice=="keep"))throw new Exception("Dam visual state differs");double water=game.World.Terrain.Water(176,SourceDamWater.Z(choice));if(Math.Abs(water-(game.World.Terrain.Settings.waterLevel-.7))>1e-8)throw new Exception("World water not lowered");game.ChooseBeaverDam(choice=="keep"?"break":"keep");if(game.State.damChoice!=choice)throw new Exception("Permanent choice replaced");if(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(game.State)).damChoice!=choice)throw new Exception("Choice save lost");}Debug.Log("FIXCEL_BEAVER_DAM_PASSED cases="+fixtures.cases.Length);}
 }
}
