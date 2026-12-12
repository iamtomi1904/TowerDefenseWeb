using System;
using System.IO;
using System.Collections.Generic;
using System.Reflection;
using UnityEngine;
namespace Fixcel25D.Editor {
 public static class SceneSamplerCheck {
  public static void Run(){
   int meshes=0,repeated=0,materials=0;var method=typeof(ExactScene).GetMethod("Material",BindingFlags.NonPublic|BindingFlags.Instance);
   foreach(int seed in new[]{20261125,42,701}){
    var root=new GameObject("Sampler check");var scene=root.AddComponent<ExactScene>();scene.Load(seed);var seen=new HashSet<string>();
    foreach(var site in scene.Reference.sites)foreach(var mesh in site.meshes){
     meshes++;if(mesh.samplers==null)throw new Exception("Missing source samplers");
     if(mesh.samplers.map!=null&&Array.Exists(mesh.samplers.map,x=>x!=1001))repeated++;
     if(mesh.customShader||mesh.effect?.kind=="fallsWater"||mesh.effect?.kind=="fallsPool")continue;
     string key=mesh.map+JsonUtility.ToJson(mesh.samplers);if(!seen.Add(key))continue;
     var mat=(Material)method.Invoke(scene,new object[]{mesh});Check(mat.mainTexture,mesh.samplers.map);Check(mat.GetTexture("_GlowTex"),mesh.samplers.glow);Check(mat.GetTexture("_NormalTex"),mesh.samplers.normal);materials++;
     if(!string.IsNullOrEmpty(mesh.map)&&Content.Texture(mesh.map).wrapMode!=TextureWrapMode.Clamp)throw new Exception("Shared texture was mutated");
    }
    UnityEngine.Object.DestroyImmediate(root);
   }
   Directory.CreateDirectory("Docs");File.WriteAllText("Docs/scene-sampler-result.json","{\"meshes\":"+meshes+",\"repeatedMeshes\":"+repeated+",\"materialsChecked\":"+materials+",\"passed\":true}");Debug.Log("FIXCEL_SCENE_SAMPLERS_PASSED meshes="+meshes+" repeated="+repeated+" materials="+materials);
   RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.Teleport(Array.Find(game.World.Sites,s=>s.code=="L07"));var camera=game.World.Camera;var target=new RenderTexture(1280,720,24);camera.targetTexture=target;camera.Render();var old=RenderTexture.active;RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();File.WriteAllBytes("Docs/Previews/unity-watchtower-materials.png",image.EncodeToPNG());RenderTexture.active=old;camera.targetTexture=null;target.Release();UnityEngine.Object.DestroyImmediate(image);UnityEngine.Object.DestroyImmediate(target);Debug.Log("FIXCEL_WATCHTOWER_MATERIALS_RENDERED");
  }
  static void Check(Texture texture,int[] wrap){if(wrap==null||wrap.Length==0)return;if(!texture||texture.wrapModeU!=ExactScene.WrapMode(wrap[0])||texture.wrapModeV!=ExactScene.WrapMode(wrap[1]))throw new Exception("Source texture wrapping mismatch");}
 }
}
