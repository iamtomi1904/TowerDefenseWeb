using System;using System.IO;using System.Security.Cryptography;using UnityEngine;using UnityEditor;
namespace Fixcel25D.Editor {
 public static class HutWindowRegionCheck {
  public static void Run(PixelGame game){var material=new Material(Shader.Find("Hidden/Fixcel25D/WindowRegionProbe"));var target=new RenderTexture(1,1,0,RenderTextureFormat.ARGBFloat,RenderTextureReadWrite.Linear);var sample=new Texture2D(1,1,TextureFormat.RGBAFloat,false,true);int cases=0,legacyFalseGlows=0;
   try{foreach(var spec in Content.Json<BuildingWindowRegionList>("building-window-regions.json").entries){if(!spec.map.Contains("/house_hut"))continue;var texture=Content.Texture(spec.map);using(var sha=SHA256.Create()){var digest=BitConverter.ToString(sha.ComputeHash(File.ReadAllBytes(Path.Combine(Content.Root,spec.map)))).Replace("-","").ToLowerInvariant();if(digest!=spec.sha256)throw new Exception("Window mask references a changed image "+spec.map);}
     BuildingWindowRegions.Apply(material,spec.map);if(material.GetFloat("_BuildingWindowRegionsEnabled")!=1||material.GetFloat("_BuildingWindowRegionCount")!=4)throw new Exception("Authored panes not bound");
     var points=FindSamples(texture,spec);foreach(float hour in new[]{17.99f,18f,22.99f,23f}){game.World.Exact.UpdateEffects(hour);bool on=hour>=18&&hour<23;var pane=Probe(texture,points[0]);var roof=Probe(texture,points[1]);if(Math.Abs(pane.r-(on?2.3f:0))>.0001||roof.maxColorComponent>.0001)throw new Exception("Window/roof emission mismatch "+spec.map+" hour="+hour+" pane="+pane+" roof="+roof);cases+=2;}
     game.World.Exact.UpdateEffects(20);material.SetFloat("_BuildingWindowRegionsEnabled",0);if(Probe(texture,points[1]).r<2)throw new Exception("Roof regression sample does not reproduce legacy false glow");legacyFalseGlows++;
    }
    foreach(var message in ShaderUtil.GetShaderMessages(material.shader))if(message.severity.ToString()=="Error")throw new Exception(message.message);
    File.WriteAllText("Docs/hut-window-region-result.json","{\"textures\":4,\"gpuSamples\":"+cases+",\"legacyRoofFalseGlowsReproduced\":"+legacyFalseGlows+",\"activeFromHour\":18,\"inactiveFromHour\":23,\"imageHashChecked\":true}");Debug.Log("HUT_WINDOW_REGIONS_PASSED samples="+cases+" legacyFalseGlows="+legacyFalseGlows);
   }finally{UnityEngine.Object.DestroyImmediate(material);target.Release();UnityEngine.Object.DestroyImmediate(target);UnityEngine.Object.DestroyImmediate(sample);}
   Color Probe(Texture2D texture,Vector2 uv){material.SetVector("_ProbeUv",new Vector4(uv.x,uv.y,0,0));Graphics.Blit(texture,target,material);var previous=RenderTexture.active;RenderTexture.active=target;sample.ReadPixels(new Rect(0,0,1,1),0,0);sample.Apply();var color=sample.GetPixel(0,0);RenderTexture.active=previous;return color;}
  }
  static Vector2[] FindSamples(Texture2D texture,BuildingWindowRegion spec){var pixels=texture.GetPixels32();float paneScore=-1,roofScore=-1;Vector2 pane=Vector2.zero,roof=Vector2.zero;for(int y=0;y<texture.height;y++)for(int x=0;x<texture.width;x++){var uv=new Vector2((x+.5f)/texture.width,(y+.5f)/texture.height);float py=1-uv.y;bool inside=false;for(int i=0;i<spec.rects.Length;i+=4)if(uv.x>=spec.rects[i]&&py>=spec.rects[i+1]&&uv.x<=spec.rects[i+2]&&py<=spec.rects[i+3]){inside=true;break;}if(!inside&&(py<.52f||py>.68f))continue;var pixel=pixels[y*texture.width+x];if(pixel.a<220)continue;var c=((Color)pixel).linear;float score=Mathf.Min(Mathf.Min(c.r-.52f,c.g-.28f),Mathf.Min(Mathf.Min(c.g-c.b*2.4f,c.g-c.r*.45f),.22f-c.b));if(inside&&score>paneScore){paneScore=score;pane=uv;}if(!inside&&score>roofScore){roofScore=score;roof=uv;}}
   if(paneScore<.005f||roofScore<.005f)throw new Exception("Could not find stable pane/roof samples "+spec.map);return new[]{pane,roof};
  }
 }
}
