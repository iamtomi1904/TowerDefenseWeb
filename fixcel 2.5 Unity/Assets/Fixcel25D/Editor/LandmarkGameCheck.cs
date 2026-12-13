using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor{public static class LandmarkGameCheck{public static void Run(){RuntimeSmoke.Run();Saves.WithTemporaryWorlds(Check);}
 static void Check(){var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
 g.NewWorld(0,20261125,"lam",false);try{var field=new SourceLandmarkField(g.World.Terrain);var sites=new Dictionary<string,WaystoneSite>();for(int x=-512;x<=512;x+=256)for(int z=-512;z<=512;z+=256)foreach(var s in field.Around(x,z))sites[s.id]=s;var stones=new List<WaystoneSite>();WaystoneSite well=null;foreach(var s in sites.Values)if(s.kind=="waystone")stones.Add(s);else well=s;
 if(stones.Count<3||well==null)throw new Exception("Natural landmarks missing");for(int i=0;i<3;i++){if(!g.World.Forest.Generator.Excluded(stones[i].x,stones[i].z)||!g.World.Forest.Generator.Excluded(stones[i].x+4,stones[i].z))throw new Exception("Landmark clearing");
 g.PlaceMovement(stones[i].x,stones[i].z);
 if(!g.TryUseLandmark()||!g.Waystones.Activated.ContainsKey(stones[i].id))throw new Exception("Natural activation");
 if(!g.Discovery.Seen(stones[i].x+128,stones[i].z)||!g.Discovery.Poi.ContainsKey(stones[i].id))throw new Exception("Waystone map reveal");}g.PlaceMovement(stones[0].x+2,stones[0].z+2);
 g.World.Refresh(g.Position,true);
 g.World.Follow(g.Position);
 g.PresentMagic(.3);typeof(CrystalCaveGameCheck).GetMethod("Capture",System.Reflection.BindingFlags.Static|System.Reflection.BindingFlags.NonPublic).Invoke(null,new object[]{g,"unity-waystone-active"});
 g.PlaceMovement(stones[0].x,stones[0].z);
 g.Movement.actionTime=0;
 if(g.SelectWaystoneDestination("missing",true)||!g.SelectWaystoneDestination(stones[1].id,true))throw new Exception("Destination validation");
 if(g.TickWaystoneTravel(2,true))throw new Exception("Early travel");
 if(!g.SelectWaystoneDestination(stones[2].id,true)||g.Discovery.Target?.x!=stones[2].x)throw new Exception("Track third stone");
 if(g.TickWaystoneTravel(2.99,true)||!g.TickWaystoneTravel(.02,true))throw new Exception("Native hold travel");
 if(WebMath.Hypot(g.Position.x-stones[2].x,g.Position.z-stones[2].z-3.4)>.01||g.Discovery.Target!=null||g.Waystones.Cooldown!=180)throw new Exception("Native destination/cooldown");
 g.Save();var save=Saves.Load(0);
 g.StartWorld(0,save,false);
 if(g.Waystones.Activated.Count!=3||g.Waystones.RespawnId!=stones[2].id||g.Waystones.Cooldown!=180)throw new Exception("Travel restore");
 if(!g.Discovery.Seen(stones[0].x+128,stones[0].z)||!g.Discovery.Poi.ContainsKey(stones[0].id))throw new Exception("Landmark discovery restore");
 g.PlaceMovement(well.x,well.z);
 g.State.thirst=40;
 if(!g.TryUseLandmark()||g.State.thirst!=75)throw new Exception("Natural well drinking");Debug.Log("LANDMARK_GAME_PASSED natural activation/three stones/hold/travel/save/well");}finally{g.TestMode=true;
 g.Slot=-1;}}}}
