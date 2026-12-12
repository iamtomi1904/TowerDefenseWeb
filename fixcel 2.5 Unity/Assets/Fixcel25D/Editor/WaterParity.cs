using System;using System.IO;using UnityEngine;using UnityEditor;using Fixcel25D.WorldGeneration;
namespace Fixcel25D.Editor {
 [Serializable] sealed class WaterChunkReference{public int seed,cx,cz;public ShoreSegment[] shores;public WaterLeaf[] leaves;public float[] vertices,leafVertices,leafNormals;}
 [Serializable] sealed class WaterReferences{public WaterChunkReference[] sets;}
 public static class WaterParity {
  public static void VerifyAndRender(){Run();RuntimeSmoke.Run();CaptureRiver();}

  static void CaptureRiver(){
   if(SystemInfo.graphicsDeviceType==UnityEngine.Rendering.GraphicsDeviceType.Null)throw new Exception("River review requires graphics");
   var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var point=new Vector3(36,game.World.Height(36,-188),-188);
   game.Hero.transform.position=WorldCoordinates.ToUnity(point);game.World.Refresh(point,true);game.World.Follow(point);
   bool bound=false;foreach(var renderer in game.World.GetComponentsInChildren<MeshRenderer>())if(renderer.sharedMaterial.shader.name=="Fixcel25D/Water")bound=renderer.sharedMaterial.GetTexture("_SourceDfg")==SourceStandardTextures.Dfg;
   if(!bound)throw new Exception("Source river physical lighting table is not bound");
   var target=new RenderTexture(1280,720,24);var camera=game.World.Camera;var previousTarget=camera.targetTexture;var active=RenderTexture.active;Color32[] previous=null;int changed=0,nightChanged=0;
   try{
    camera.targetTexture=target;
    foreach(var sample in new[]{new Vector3(0,12,0),new Vector3(2.6f,12,1),new Vector3(2.6f,22,2)}){
     game.World.Sky.UpdateSky(sample.y,0,0,"clear");game.World.Forest.UpdateLighting(sample.y,point);game.World.Exact.UpdateEffects(sample.y);Shader.SetGlobalFloat("_FixcelRiverTime",sample.x);
     camera.Render();RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();
     string name=sample.z==0?"still":sample.z==1?"moving":"night";File.WriteAllBytes("Docs/Previews/unity-river-"+name+".png",image.EncodeToPNG());var pixels=image.GetPixels32();
     if(previous!=null)for(int i=0;i<pixels.Length;i++)if(!pixels[i].Equals(previous[i])){if(sample.z==1)changed++;else nightChanged++;}
     previous=pixels;UnityEngine.Object.DestroyImmediate(image);
    }
   }finally{camera.targetTexture=previousTarget;RenderTexture.active=active;target.Release();UnityEngine.Object.DestroyImmediate(target);}
   if(changed<10||nightChanged<10)throw new Exception("River review did not change visible pixels: flow="+changed+" night="+nightChanged);
   File.WriteAllText("Docs/river-lighting-render-result.json","{\"flowChangedPixels\":"+changed+",\"nightChangedPixels\":"+nightChanged+",\"scope\":\"Live river animation and day/night rendering; source lighting table bound; not whole-map acceptance\"}");
   Debug.Log("FIXCEL_RIVER_ANIMATION_CAPTURED changedPixels="+changed+" nightPixels="+nightChanged);
  }
  [MenuItem("Fixcel 2.5D/Verify river shore and floating leaf geometry")]
  public static void Run(){var refs=JsonUtility.FromJson<WaterReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/water-parity.json"));int shores=0,leaves=0,vertices=0;double max=0;void Number(double a,double b){double d=Math.Abs(a-b);max=Math.Max(max,d);if(d>.00015)throw new Exception($"Water parity {a} != {b} delta {d}");}foreach(var r in refs.sets){var f=new NativeTerrainField(TerrainDefinition.Load(),r.seed);var segments=NativeWaterDetail.Shores(f,r.cx,r.cz,14);var garden=NativeWaterDetail.Leaves(f,r.cx,r.cz,14);if(segments.Count!=r.shores.Length||garden.Count!=r.leaves.Length)throw new Exception($"Water count mismatch {r.seed}:{r.cx},{r.cz}");for(int i=0;i<segments.Count;i++){var a=segments[i];var b=r.shores[i];Number(a.x0,b.x0);Number(a.z0,b.z0);Number(a.x1,b.x1);Number(a.z1,b.z1);Number(a.inX,b.inX);Number(a.inZ,b.inZ);shores++;}for(int i=0;i<garden.Count;i++){var a=garden[i];var b=r.leaves[i];Number(a.x,b.x);Number(a.z,b.z);Number(a.size,b.size);Number(a.angle,b.angle);leaves++;}var mesh=NativeWaterDetail.ShoreMesh(segments,f.Settings.waterLevel);var leafMesh=NativeWaterDetail.LeafMesh(garden,f.Settings.waterLevel,Content.Json<WaterVisual>("water-visual.json"));void MeshCheck(Mesh m,float[] expected){var v=m.vertices;if(v.Length*3!=expected.Length)throw new Exception("Water mesh count mismatch");for(int i=0;i<v.Length;i++){Number(v[i].x,expected[i*3]);Number(v[i].y,expected[i*3+1]);Number(v[i].z,-expected[i*3+2]);vertices++;}}MeshCheck(mesh,r.vertices);MeshCheck(leafMesh,r.leafVertices);var normals=leafMesh.normals;if(normals.Length*3!=r.leafNormals.Length)throw new Exception("Lily source normals missing");for(int i=0;i<normals.Length;i++){Number(normals[i].x,r.leafNormals[i*3]);Number(normals[i].y,r.leafNormals[i*3+1]);Number(normals[i].z,-r.leafNormals[i*3+2]);}UnityEngine.Object.DestroyImmediate(mesh);UnityEngine.Object.DestroyImmediate(leafMesh);}
   File.WriteAllText("Docs/water-parity-result.json",$"{{\"chunks\":{refs.sets.Length},\"shoreSegments\":{shores},\"floatingLeaves\":{leaves},\"vertices\":{vertices},\"maxError\":{max.ToString(System.Globalization.CultureInfo.InvariantCulture)}}}");Debug.Log($"FIXCEL_WATER_PARITY_PASSED chunks={refs.sets.Length} shores={shores} leaves={leaves} vertices={vertices}");}
 }
}
