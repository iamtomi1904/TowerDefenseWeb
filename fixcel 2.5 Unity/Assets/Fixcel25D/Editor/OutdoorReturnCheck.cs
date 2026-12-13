using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class OutdoorReturnCheck {
  public static void CheckAndBuild(){
   Run();
   var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
   g.TestMode=false;
   if(g.Slot>=0)throw new Exception("Expected temporary world");
   var door=Content.Json<HouseDoors>("house-doors-20261125.json").doors[0];
   g.Bag.Add("cooked_mushroom",3);
   int food=g.Bag.ResourceCount("cooked_mushroom");
   if(food<2)throw new Exception("Food fixture");
   g.State.health=1;
   g.State.hunger=40;
   g.RecoverWithFood();
   if(g.Bag.ResourceCount("cooked_mushroom")!=food-1)throw new Exception("Free rest without main house");
   g.CompleteBuiltHome(new ConstructionProject{kind="house",x=32,z=32,rotation=0});
   void Rest(float x,float z){
    g.TeleportTo(x,z);
    g.State.health=1;
    g.RecoverWithFood();
    if(g.State.health!=(float)g.Bag.Stats.maxHp||g.Bag.ResourceCount("cooked_mushroom")!=food-1)
     throw new Exception("Rest should preserve food at "+g.Position);
   }
   Rest(2.4f,2.4f);
   Rest(32,37.9f);
   g.Housing.ClaimBuilt(door.id);
   Rest((float)door.centerX,(float)door.centerZ+5);
   g.TeleportTo(420,-378);
   if(!g.EnterCrystalCave())throw new Exception("Cave entry failed");
   g.State.health=0;g.State.exhausted=true;g.State.stamina=0;g.Movement.swimExhausted=true;
   g.State.poisonRemaining=9;g.State.hunger=1;g.State.thirst=2;
   g.RespawnAtBeacon();
   if(g.InCave||!g.CanSprintNeeds||g.Movement.swimExhausted||g.State.poisonRemaining!=0||
      g.State.invulnerableRemaining!=2||g.State.hunger!=50||g.State.thirst!=50||
      WebMath.Hypot(g.Position.x-32,g.Position.z-35.7)>.01)throw new Exception("Cave respawn at main home "+g.Position);
   Debug.Log("FIXCEL_REST_AND_RESPAWN_PASSED");
   ProjectSetup.Build();
  }
  static void AssertMoon(PixelGame game,string step){float expected=LunarRules.FullMoon(game.State.day,game.State.hour)?1:0;if(Shader.GetGlobalFloat("_FixcelStoryFullMoon")!=expected)throw new Exception(step+": wrong world day used for lunar effects");if(Shader.GetGlobalInt("_FixcelInteriorPointCount")!=0)throw new Exception(step+": interior light leaked outside");}
  public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.State.day=7;game.State.hour=22;game.State.weather="rain";
   var door=Content.Json<HouseDoors>("house-doors-20261125.json").doors[0];game.TeleportTo((float)door.x,(float)door.z);AssertMoon(game,"teleport");if(!game.ToggleInterior()||!game.Indoors)throw new Exception("Interior return fixture did not enter");Shader.SetGlobalFloat("_FixcelStoryFullMoon",0);game.LeaveInterior();if(game.Indoors)throw new Exception("Interior did not close");AssertMoon(game,"house exit");
   game.TeleportTo(420,-378);if(!game.EnterCrystalCave()||!game.InCave)throw new Exception("Cave return fixture did not enter");Shader.SetGlobalFloat("_FixcelStoryFullMoon",0);game.PlaceMovement(game.CrystalCave.Layout.entry.x,game.CrystalCave.Layout.entry.z);if(!game.LeaveCrystalCave()||game.InCave)throw new Exception("Cave did not exit");AssertMoon(game,"cave exit");if(Math.Abs(Shader.GetGlobalFloat("_FixcelForestWind")-1.8f)>.0001)throw new Exception("Rain wind not restored");
   game.MemoryDream.Enter(-18,-172,7,22,false,true,3,false);typeof(PixelGame).GetMethod("OpenMemoryDream",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic).Invoke(game,null);if(!game.InDream)throw new Exception("Dream fixture did not enter");Shader.SetGlobalFloat("_FixcelStoryFullMoon",0);game.MemoryDream.Tick(121,0,12);if(game.InDream)throw new Exception("Dream timeout did not return");AssertMoon(game,"dream timeout return");
   game.MemoryDream.Enter(-18,-172,7,22,false,true,3,false);typeof(PixelGame).GetMethod("OpenMemoryDream",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic).Invoke(game,null);game.TeleportTo(-200,-420);if(game.InDream||game.MemoryDream.State.active||game.World.InteriorActive)throw new Exception("Teleport left dream active");if(!game.World.GetComponent<NativeMoonGate>().PortalVisible)throw new Exception("Teleport did not restore full-moon gate immediately");AssertMoon(game,"dream teleport");
   game.State.health=0;Shader.SetGlobalFloat("_FixcelStoryFullMoon",0);game.RespawnAtBeacon();if(game.State.health<=0)throw new Exception("Respawn did not restore health");AssertMoon(game,"respawn");
   game.State.day=1;game.State.hour=22;game.TeleportTo(2.4f,2.4f);AssertMoon(game,"ordinary night teleport");
   File.WriteAllText("Docs/outdoor-return-result.json","{\"teleportLunarState\":true,\"houseExitLunarState\":true,\"caveExitLunarState\":true,\"dreamTimeoutLunarState\":true,\"respawnLunarState\":true,\"rainWindRestored\":true,\"interiorLightsCleared\":true,\"testNoSave\":true}");Debug.Log("FIXCEL_OUTDOOR_RETURN_PASSED teleport house cave dream respawn moon/weather/light");
  }
 }
}

