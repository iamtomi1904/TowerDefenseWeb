using System;
using System.IO;
using UnityEngine;
using UnityEditor;
namespace Fixcel25D.Editor {
 public static class RuntimeSmoke {
  public static void Run(){ProjectSetup.Verify();
 const string path="Assets/Scenes/OriginForest.unity";
 var scene=UnityEditor.SceneManagement.EditorSceneManager.GetSceneByPath(path);
 if(!scene.isLoaded){
  if(!Application.isBatchMode)throw new InvalidOperationException("Open OriginForest before running this check.");
  scene=UnityEditor.SceneManagement.EditorSceneManager.OpenScene(path);
 }
 PixelGame game=null;
 foreach(var root in scene.GetRootGameObjects()){
  game=root.GetComponentInChildren<PixelGame>();
  if(game)break;
 }
 if(!game)throw new InvalidOperationException("Missing PixelGame in "+path);
 game.SendMessage("Awake");
 game.NewWorld(-1,20261125,"lam",true);
 if(!game.World||!game.Hero)throw new InvalidOperationException("Test world initialization failed. See previous exception.");
 game.Hero.SendMessage("LateUpdate");if(game.World.Forest==null||game.World.Forest.Props.Count==0)throw new Exception("Native forest not connected");if(Array.Exists(game.World.Data.placements,p=>p.id.StartsWith("nature:")))throw new Exception("Approximate forest data still present");if(game.World.Terrain==null)throw new Exception("Native field not connected");if(Math.Abs(game.World.Height(224,-236)-game.World.Terrain.GroundHeight(224,-236))>.00001)throw new Exception("Native terrain runtime mismatch");if(game.World.GetComponentsInChildren<MeshRenderer>().Length<20)throw new Exception("World geometry missing");if(!Content.Texture(Content.Art("beacon_altar").path))throw new Exception("Beacon asset missing");game.Bag.Add("stone",2);var s=new WorldSave();game.Bag.Capture(s);if(s.bagSlots==null||s.hotbar.Length!=9)throw new Exception("Runtime save capture failed");Debug.Log("FIXCEL_RUNTIME_SMOKE_PASSED: world, character composite, textures, terrain, inventory; test slot does not persist");
   if(SystemInfo.graphicsDeviceType!=UnityEngine.Rendering.GraphicsDeviceType.Null){var target=new RenderTexture(1280,720,24);game.World.Camera.targetTexture=target;var heroRenderer=game.Hero.GetComponent<PixelSprite>().Renderer;
 var texture=(Texture2D)heroRenderer.sharedMaterial.mainTexture;
 var count=Array.FindAll(texture.GetPixels32(),p=>p.a>38).Length;
 if(count<100||!heroRenderer.enabled||!game.Hero.gameObject.activeInHierarchy)throw new Exception("Missing hero sprite");
 Debug.Log($"FIXCEL_HERO pixels={count} pos={game.Hero.transform.position} screen={game.World.Camera.WorldToViewportPoint(game.Hero.transform.position)} enabled={heroRenderer.enabled} active={game.Hero.gameObject.activeInHierarchy} queue={heroRenderer.sharedMaterial.renderQueue}");
 game.World.Camera.Render();var old=RenderTexture.active;RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();Directory.CreateDirectory("Docs/Previews");File.WriteAllBytes("Docs/Previews/unity-origin.png",image.EncodeToPNG());RenderTexture.active=old;game.World.Camera.targetTexture=null;target.Release();UnityEngine.Object.DestroyImmediate(image);UnityEngine.Object.DestroyImmediate(target);foreach(var name in new[]{"Fixcel25D/Terrain","Fixcel25D/Sprite","Fixcel25D/Water","Fixcel25D/ExactOpaque","Fixcel25D/ExactTransparent","Fixcel25D/ForestShadow","Fixcel25D/GroundCover","Fixcel25D/ShoreRipples","Fixcel25D/FallsWater","Fixcel25D/FallsPool","Fixcel25D/LakePlant","Fixcel25D/LakeInsect","Fixcel25D/LakeInsectHalo","Fixcel25D/LakePetal","Fixcel25D/LakeMoonlight","Fixcel25D/SilverSparkle","Fixcel25D/SilverStag","Fixcel25D/LootIcon","Fixcel25D/LootRing"})foreach(var m in ShaderUtil.GetShaderMessages(Shader.Find(name)))if(m.severity.ToString()=="Error")throw new Exception("Shader error "+name+": "+m.message);Debug.Log("FIXCEL_NATIVE_RENDER_CAPTURED");}
  }
 }
}