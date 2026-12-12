using System;
using System.IO;
using UnityEngine;
namespace Fixcel25D.Editor
{
 public static class BeaconWardReview
 {
  public static void Run(){
   RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var camera=game.World.Camera;int count=0;
   foreach(var renderer in game.World.GetComponentsInChildren<MeshRenderer>())if(renderer.sharedMaterial.HasProperty("_BeaconWard")&&renderer.sharedMaterial.GetFloat("_BeaconWard")>.5){renderer.gameObject.layer=24;count++;}
   if(count!=1)throw new Exception("Expected one source beacon ward, found "+count);
   camera.cullingMask=1<<24;camera.orthographicSize=32;camera.backgroundColor=Color.black;camera.clearFlags=CameraClearFlags.SolidColor;Shader.SetGlobalFloat("_FixcelFogActive",0);
   var target=new RenderTexture(768,512,24);camera.targetTexture=target;var previous=RenderTexture.active;Color32[] first=null;int changed=0;
   for(int frame=0;frame<8;frame++){
    // Exercise the same clock advanced by the outdoor game, not shader time alone.
    game.World.Exact.UpdateActors(frame==0?0:1f/6);game.World.Exact.UpdateEffects(12);
    camera.Render();RenderTexture.active=target;var image=new Texture2D(768,512,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,768,512),0,0);image.Apply();var pixels=image.GetPixels32();
    if(frame==0)first=pixels;else for(int i=0;i<pixels.Length;i++)if(!pixels[i].Equals(first[i]))changed++;
    Directory.CreateDirectory("Docs/Previews/BeaconWard");File.WriteAllBytes("Docs/Previews/BeaconWard/frame-"+frame+".png",image.EncodeToPNG());UnityEngine.Object.DestroyImmediate(image);
   }
   Shader.SetGlobalFloat("_FixcelNight",1);Shader.SetGlobalFloat("_FixcelStoryTime",0);camera.Render();RenderTexture.active=target;
   var night=new Texture2D(768,512,TextureFormat.RGB24,false);night.ReadPixels(new Rect(0,0,768,512),0,0);night.Apply();var nightPixels=night.GetPixels32();int nightDifference=0;for(int i=0;i<nightPixels.Length;i++)if(!nightPixels[i].Equals(first[i]))nightDifference++;UnityEngine.Object.DestroyImmediate(night);
   if(nightDifference!=0)throw new Exception("Source unlit ward was incorrectly dimmed at night: "+nightDifference);
   Debug.Log("FIXCEL_UNLIT_WARD_DAY_NIGHT_PASSED identicalFramePixels="+first.Length);
   camera.targetTexture=null;RenderTexture.active=previous;target.Release();UnityEngine.Object.DestroyImmediate(target);
   if(changed<20)throw new Exception("Source beacon atlas frames do not animate");
   File.WriteAllText("Docs/beacon-ward-animation-result.json","{\"frames\":8,\"fps\":6,\"changedPixels\":"+changed+",\"scope\":\"Original ward atlas, live scene clock; not full beacon acceptance\"}");
   Debug.Log("FIXCEL_BEACON_WARD_ANIMATION_PASSED changed="+changed);
  }
 }
}
