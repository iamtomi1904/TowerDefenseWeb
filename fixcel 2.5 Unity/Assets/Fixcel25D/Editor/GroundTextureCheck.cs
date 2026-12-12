using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class GroundTextureCheck {
  public static void Run(){int channels=0;foreach(var name in new[]{"grass","cliff"}){var texture=name=="grass"?GroundPixels.Create():GroundPixels.CreateCliff();var source=File.ReadAllBytes(Path.Combine(Content.Root,"terrain-textures/"+name+".bytes"));var pixels=texture.GetPixels32();if(source.Length!=pixels.Length*4)throw new Exception("Original atlas dimensions mismatch");for(int y=0;y<texture.height;y++)for(int x=0;x<texture.width;x++){var c=pixels[(texture.height-1-y)*texture.width+x];int i=(y*texture.width+x)*4;if(c.r!=source[i]||c.g!=source[i+1]||c.b!=source[i+2]||c.a!=source[i+3])throw new Exception("Ground pixel differs: "+name+" "+x+","+y);channels+=4;}UnityEngine.Object.DestroyImmediate(texture);}
   Debug.Log("FIXCEL_GROUND_TEXTURES_PASSED channels="+channels);RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.Teleport(Array.Find(game.World.Sites,s=>s.code=="L07"));var camera=game.World.Camera;var target=new RenderTexture(1280,720,24);camera.targetTexture=target;
   foreach(var night in new[]{false,true}){Shader.SetGlobalFloat("_FixcelNight",night?1:0);game.World.Exact.UpdateEffects(night?22:12);camera.Render();var old=RenderTexture.active;RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();File.WriteAllBytes("Docs/Previews/unity-ground-"+(night?"night":"day")+".png",image.EncodeToPNG());RenderTexture.active=old;UnityEngine.Object.DestroyImmediate(image);}
   camera.targetTexture=null;target.Release();UnityEngine.Object.DestroyImmediate(target);File.WriteAllText("Docs/ground-texture-result.json","{\"channelsCompared\":"+channels+",\"pixelErrors\":0,\"dayNightRendered\":true}");Debug.Log("FIXCEL_GROUND_DAY_NIGHT_RENDERED");
  }
 }
}
