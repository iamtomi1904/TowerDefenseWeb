using System;
using System.IO;
using UnityEngine;
namespace Fixcel25D.Editor {
 public static class LandmarkAtlasCheck {
  public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();int checkedMaterials=0;
   foreach(var pair in new[]{new[]{"L06","fx_moon_rays.png","3"},new[]{"L18","fx_whisper_motes.png","4"},new[]{"L11","fx_silver_foam.png","12"}}){
    var site=Array.Find(game.World.Exact.Reference.sites,s=>s.id==pair[0]);var source=Array.Find(site.meshes,m=>m.map.EndsWith("/"+pair[1]));if(source==null)throw new Exception("Source atlas missing "+pair[1]);
    var material=game.World.Exact.CreateDynamicMaterial(source);if(material.GetFloat("_SourceAtlasFrames")!=6||material.GetFloat("_SourceAtlasFps")!=int.Parse(pair[2]))throw new Exception("Source atlas rate mismatch "+pair[1]);
    if(source.blending!=1&&source.blending!=2)throw new Exception("Source atlas blend metadata missing");if(material.GetInt("_DstBlend")!=(source.blending==2?1:10))throw new Exception("Source atlas blend not applied");UnityEngine.Object.DestroyImmediate(material);checkedMaterials++;
   }
   File.WriteAllText("Docs/landmark-atlas-result.json","{\"materials\":"+checkedMaterials+",\"frames\":6,\"scope\":\"Live source atlas material bindings; atlas timing only, not full effect lifecycle\"}");
   Debug.Log("FIXCEL_LANDMARK_ATLAS_PASSED materials="+checkedMaterials);BeaconWardReview.Run();
  }
 }
}
