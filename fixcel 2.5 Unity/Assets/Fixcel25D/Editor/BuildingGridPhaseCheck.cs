using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class BuildingGridPhaseCheck {
  public static void Run(){int houses=0,lines=0;float maxPhaseError=0;
   foreach(int seed in new[]{20261125,42,701}){
    var scene=Content.Json<WebSceneReference>("ExactScene/scene-"+seed+".json");
    foreach(var site in scene.sites)foreach(var source in site.meshes){if(string.IsNullOrEmpty(source.building?.art))continue;houses++;
     BuildingGridOverlay.DrawFootprint(source,2,(a,b,color,width)=>{if(width!=1)return;lines++;float coord=Mathf.Abs(a.x-b.x)<.0001f?a.x:a.z;float error=Mathf.Abs(coord/2-Mathf.Round(coord/2));maxPhaseError=Mathf.Max(maxPhaseError,error);if(error>.0001f)throw new Exception("House cells have a separate terrain phase: "+source.building.art);});
    }
   }
   BuildingGridClippingCheck.Run();RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.Teleport(Array.Find(game.World.Sites,s=>s.code=="L03"));var house=Array.Find(game.World.GetComponentsInChildren<NativeGroundedBuilding>(),b=>b.Art=="village_weapon_shop");var center=NativeGroundedBuilding.Matrix(house.Reference.matrix).MultiplyPoint3x4(Vector3.zero);
   var camera=game.World.Camera;camera.transform.position=WorldCoordinates.ToUnity(center+Vector3.up*3+PixelWorld.CameraOffset);camera.orthographicSize=9;game.World.Exact.FaceBuildings(WorldCoordinates.ToWeb(camera.transform.position));game.World.Sky.UpdateSky(12);
   var grid=game.World.GetComponent<BuildingGridOverlay>();grid.Visible=true;
   var target=new RenderTexture(1280,720,24);camera.targetTexture=target;grid.RenderGrid();if(grid.CellVertexCount==0)throw new Exception("Runtime ground grid was not submitted");camera.Render();var old=RenderTexture.active;RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();File.WriteAllBytes("Docs/Previews/unity-ground-aligned-grid.png",image.EncodeToPNG());RenderTexture.active=old;camera.targetTexture=null;target.Release();UnityEngine.Object.DestroyImmediate(image);UnityEngine.Object.DestroyImmediate(target);
   foreach(var message in UnityEditor.ShaderUtil.GetShaderMessages(Shader.Find("Fixcel25D/GroundGrid")))if(message.severity.ToString()=="Error")throw new Exception(message.message);
   File.WriteAllText("Docs/building-grid-phase-result.json","{\"buildings\":"+houses+",\"cellLines\":"+lines+",\"maxPhaseError\":"+maxPhaseError.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"depthTested\":true,\"artworkAcceptance\":false}");
   Debug.Log("BUILDING_GRID_PHASE_PASSED buildings="+houses+" lines="+lines+" phaseError="+maxPhaseError);
  }
 }
}
