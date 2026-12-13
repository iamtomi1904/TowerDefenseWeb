using System;using UnityEngine;using Fixcel25D.WorldGeneration;
namespace Fixcel25D.Editor {public static class TerrainForageCheck {
 static void CheckLake(PixelGame game){
  var f=game.World.Terrain;
  var m=new SourceTerrainForaging();
  var env=new HabitatSample{soil="loam",canopy=.6,moisture=.8};
  if(m.Source(0,12,0,(x,z)=>x>1?0:12,(x,z)=>x>1?-1:12.5,new HabitatSample(),1)!=null)
   throw new Exception("Shore below cliff is out of reach");
  if(m.Source(0,12,0,(x,z)=>12,(x,z)=>9,env,1)!=null||m.Soil(0,9,0,12,env,1)!=null)
   throw new Exception("Underwater forage");
  for(double x=SilverWatershed.LakeX-38;x<=SilverWatershed.LakeX+38;x++)
   for(double z=SilverWatershed.LakeZ-29;z<=SilverWatershed.LakeZ+29;z++){
    double y=f.GroundHeight(x,z);
    if(y<f.Settings.waterLevel+2||y<f.Water(x,z))continue;
    var habitat=f.Habitat(x,z);
    if(m.Source(x,y,z,f.Water,f.GroundHeight,habitat,1)?.kind!="shore")continue;
    var result=m.Gather(game.State.seed,x,y,z,f.Water,f.GroundHeight,habitat,1);
    if(result==null||!Array.Exists(result.drops,d=>d.id=="river_shell")||
       !Array.Exists(result.drops,d=>d.id=="wet_sediment"))throw new Exception("Missing shoreline drops");
    var reload=new SourceTerrainForaging();
    reload.Restore(m.Snapshot());
    if(reload.Source(x,y,z,f.Water,f.GroundHeight,habitat,1)!=null||
       reload.Source(x,y,z,f.Water,f.GroundHeight,habitat,2)?.kind!="shore")throw new Exception("Lake daily reset");
    Debug.Log("FIXCEL_LAKE_FORAGE_PASSED "+x+","+z);
    return;
   }
  throw new Exception("No reachable elevated shoreline");
 }
 public static void Run(){RuntimeSmoke.Run();var env=new HabitatSample{soil="humus",canopy=.5,moisture=.6};var model=new SourceTerrainForaging();var found=model.Gather(42,-4.1,2,0,(x,z)=>0,(x,z)=>2,env,1);if(found==null||found.drops.Length!=1||found.drops[0].id!="leaf_litter")throw new Exception("Native terrain gather");var state=new WorldSave{terrainForaging=model.Snapshot()};var resumed=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(state));var restored=new SourceTerrainForaging();restored.Restore(resumed.terrainForaging);if(restored.Source(-4.1,2,0,(x,z)=>0,(x,z)=>2,env,1)!=null||restored.Source(-4.1,2,0,(x,z)=>0,(x,z)=>2,env,2)==null)throw new Exception("Native terrain world save");Debug.Log("FIXCEL_NATIVE_TERRAIN_FORAGE_PASSED gather world-save daily-reset");CheckLake(UnityEngine.Object.FindAnyObjectByType<PixelGame>());ProjectSetup.Build();}
}}
