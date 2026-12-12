using System;
using System.IO;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor.SceneManagement;
namespace Fixcel25D.Editor {
 public static class WildlifeVisualReview {
  public static void Run(){
   if(SystemInfo.graphicsDeviceType==UnityEngine.Rendering.GraphicsDeviceType.Null){Debug.Log("FIXCEL_WILDLIFE_VISUAL_PENDING graphics-device-unavailable");return;}
   var previous=SceneManager.GetActiveScene();
   var review=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
   try{
    SceneManager.SetActiveScene(review);
    var world=new GameObject("Wildlife asset review").AddComponent<PixelWorld>();
    world.Terrain=new Fixcel25D.WorldGeneration.NativeTerrainField(Fixcel25D.WorldGeneration.TerrainDefinition.Load(),20261125);
    world.Camera=new GameObject("Asset review camera").AddComponent<Camera>();
    world.Camera.orthographic=true;world.Camera.clearFlags=CameraClearFlags.SolidColor;world.Camera.backgroundColor=new Color(.1f,.2f,.18f);world.Camera.farClipPlane=200;
    var view=world.gameObject.AddComponent<NativeFishView>();view.Initialize(world,20261125,null);var population=view.Population;SourceLighting.Apply(12,0,0);Shader.SetGlobalFloat("_FixcelLinearOutput",0);population.Animals.Clear();int i=0;
    foreach(var def in population.Definitions.species){if(def.group=="Hang động")continue;var texture=Content.Texture(def.map);if(!texture||!Content.Texture(def.normal)||texture.width!=def.columns*64||texture.height!=def.rows*64)throw new Exception("Wildlife atlas dimensions "+def.id);population.Animals["review:"+i]=new FishAnimal{id="review:"+i,species=def.id,x=i%6*5,z=i/6*5,hp=def.hp,maxHp=def.hp,state="roam",hasHeading=true,heading=Math.Atan2(PixelWorld.CameraOffset.x,PixelWorld.CameraOffset.z)};i++;}
    var camera=world.Camera;var target=new Vector3(12.5f,0,7.5f);camera.transform.position=WorldCoordinates.ToUnity(target+PixelWorld.CameraOffset);camera.transform.LookAt(WorldCoordinates.ToUnity(target));camera.orthographicSize=12;view.Draw();
    var rt=new RenderTexture(1280,900,24);camera.targetTexture=rt;camera.Render();RenderTexture.active=rt;var image=new Texture2D(1280,900,TextureFormat.RGB24,false);
    try{image.ReadPixels(new Rect(0,0,1280,900),0,0);image.Apply();Directory.CreateDirectory("Docs/Previews/Wildlife");File.WriteAllBytes("Docs/Previews/Wildlife/species-gallery.png",image.EncodeToPNG());}
    finally{RenderTexture.active=null;camera.targetTexture=null;UnityEngine.Object.DestroyImmediate(image);rt.Release();UnityEngine.Object.DestroyImmediate(rt);}
    Debug.Log("FIXCEL_WILDLIFE_VISUAL_CAPTURED species="+i);
   }finally{
    if(review.IsValid()&&review.isLoaded)EditorSceneManager.CloseScene(review,true);
    if(previous.IsValid()&&previous.isLoaded)SceneManager.SetActiveScene(previous);
   }
  }
 }
}
