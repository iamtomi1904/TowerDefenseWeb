using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {public static class TownFlowerReview {public static void CheckStreaming(){
 RuntimeSmoke.Run();
 var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
 var flowers=game.World.Flowers;
 var fields=Content.Json<Fixcel25D.WorldGeneration.FlowerFieldData>("flower-fields.json").fields;
 var field=Array.Find(fields,f=>f.code=="L04");
 var pos=new Vector3((float)field.cx,0,(float)field.cz);
 flowers.Stream(pos,true);
 MeshFilter[] FlowerMeshes()=>Array.FindAll(flowers.GetComponentsInChildren<MeshFilter>(),
    mesh=>mesh.transform.parent&&mesh.transform.parent.name.StartsWith("Native flowers "));
 var before=FlowerMeshes();
 if(before.Length==0)throw new Exception("No flower meshes in reference meadow");
 var sample=Content.Texture(Content.Art(field.species[0].id).path);
 Debug.Log($"FIXCEL_FLOWER_TEXTURE {sample.format} {sample.graphicsFormat} {sample.width} {before[0].name}");
 int pages=0,quads=0;
 foreach(var mesh in before){
  quads+=mesh.sharedMesh.vertexCount/4;
  if(mesh.name=="meadow-page")pages++;
 }
 Debug.Log($"FIXCEL_MEADOW pages={pages} quads={quads} meshes={before.Length}");
 if(pages==0||before.Length>=133||quads!=6512)throw new Exception("L04 flower batching or density regression");
 var ids=Array.ConvertAll(before,f=>f.GetEntityId());
 flowers.Stream(pos+Vector3.right*.01f,true);
 var after=FlowerMeshes();
 int reused=Array.FindAll(after,f=>Array.IndexOf(ids,f.GetEntityId())>=0).Length;
 if(reused<before.Length*.8)throw new Exception("Unexpected mesh churn");
 var check=flowers.SitesChanged;
 check();
 long initial=GC.GetAllocatedBytesForCurrentThread();
 for(int i=0;i<500;i++)if(check())throw new Exception("Unchanged footprints marked dirty");
 long bytes=GC.GetAllocatedBytesForCurrentThread()-initial;
 Debug.Log($"FIXCEL_FLOWER_STREAM reused={reused}/{before.Length} footprintBytes500={bytes}");
}
public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.Teleport(Array.Find(game.World.Sites,s=>s.code=="L03"));var camera=game.World.Camera;int count=0;foreach(var renderer in game.World.GetComponentsInChildren<MeshRenderer>()){var map=renderer.sharedMaterial.mainTexture;if(map&&map.name.Contains("nature_village_flower")){renderer.gameObject.layer=22;count++;}}camera.cullingMask=1<<22;camera.backgroundColor=Color.black;Shader.SetGlobalFloat("_FixcelFogActive",0);var target=new RenderTexture(1280,720,24);camera.targetTexture=target;camera.Render();RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();File.WriteAllBytes("Docs/Previews/unity-town-flowers-review.png",image.EncodeToPNG());Debug.Log("TOWN_FLOWER_REVIEW batches="+count);}}}
