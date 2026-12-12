using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class MoonRayReview {
  public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var site=Array.Find(game.World.Exact.Reference.sites,s=>s.id=="L06");var source=Array.Find(site.meshes,m=>m.map.EndsWith("/fx_moon_rays.png"));var root=new GameObject("Source moon ray visibility check");var ray=game.World.Exact.CreateDynamicObject(source,root.transform);ray.layer=24;var renderer=ray.GetComponent<MeshRenderer>();if(renderer.sharedMaterial.GetFloat("_MoonRay")!=1)throw new Exception("Moon ray flag missing");
   var camera=game.World.Camera;camera.cullingMask=1<<24;camera.orthographicSize=10;camera.clearFlags=CameraClearFlags.SolidColor;camera.backgroundColor=Color.black;camera.transform.position=renderer.bounds.center+WorldCoordinates.ToUnity(PixelWorld.CameraOffset);camera.transform.LookAt(renderer.bounds.center);Shader.SetGlobalFloat("_FixcelFogActive",0);
   var target=new RenderTexture(256,256,24);camera.targetTexture=target;var active=RenderTexture.active;int cases=0;
   foreach(var sample in new[]{new Vector2(7,12),new Vector2(1,22),new Vector2(7,22),new Vector2(8,4),new Vector2(9,4),new Vector2(9,22)}){
    game.State.day=(int)sample.x;game.State.hour=sample.y;game.World.Exact.UpdateEffects(game.State.hour,0,game.State.day);camera.Render();RenderTexture.active=target;var image=new Texture2D(256,256,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,256,256),0,0);image.Apply();int lit=0;foreach(var p in image.GetPixels32())if(p.r>8||p.g>8||p.b>8)lit++;
    bool expected=LunarRules.FullMoon(game.State.day,game.State.hour);if(expected?lit<10:lit!=0)throw new Exception("Moon ray visibility "+sample+" pixels="+lit);Directory.CreateDirectory("Docs/Previews/MoonRay");File.WriteAllBytes("Docs/Previews/MoonRay/day-"+game.State.day+"-hour-"+game.State.hour+".png",image.EncodeToPNG());UnityEngine.Object.DestroyImmediate(image);cases++;
   }
   camera.targetTexture=null;RenderTexture.active=active;target.Release();UnityEngine.Object.DestroyImmediate(target);UnityEngine.Object.DestroyImmediate(ray.GetComponent<MeshFilter>().sharedMesh);UnityEngine.Object.DestroyImmediate(renderer.sharedMaterial);UnityEngine.Object.DestroyImmediate(root);
   File.WriteAllText("Docs/moon-ray-visibility-result.json","{\"renderedCases\":"+cases+",\"scope\":\"Original moon ray material full-moon visibility; not all lunar effects\"}");Debug.Log("FIXCEL_MOON_RAY_VISIBILITY_PASSED cases="+cases);
  }
 }
}
