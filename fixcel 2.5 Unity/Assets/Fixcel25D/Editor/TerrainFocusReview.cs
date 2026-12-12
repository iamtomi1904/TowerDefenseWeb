using System;
using System.IO;
using UnityEngine;
using Fixcel25D.WorldGeneration;
namespace Fixcel25D.Editor
{
    public static class TerrainFocusReview
    {
        public static void Run()
        {
            TerrainSurfaceCheck.Run();RuntimeSmoke.Run();
            var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var camera=game.World.Camera;
            Material terrain=null;foreach(var r in game.World.GetComponentsInChildren<MeshRenderer>())if(r.sharedMaterial.shader.name=="Fixcel25D/Terrain"){terrain=r.sharedMaterial;break;}
            if(!terrain)throw new Exception("Live terrain material missing");
            var buffers=new NativeTerrainMesh.Buffers();
            buffers.Quad(new[]{new Vector3(-4,-1,-2),new Vector3(-4,5,-2),new Vector3(4,5,-2),new Vector3(4,-1,-2)},new[]{Color.gray,Color.gray,Color.gray,Color.gray},new[]{Vector2.zero,Vector2.up,Vector2.one,Vector2.right},Vector2.zero,Vector3.one,new Vector4[4]);
            var cliff=new GameObject("Foreground source terrain visibility review");cliff.layer=24;cliff.AddComponent<MeshFilter>().sharedMesh=buffers.Mesh();cliff.AddComponent<MeshRenderer>().sharedMaterial=terrain;
            var person=new GameObject("Occluded visibility marker");person.layer=24;var mesh=new Mesh();var right=camera.transform.right*.4f;var up=camera.transform.up;var center=Vector3.up*1.15f;
            mesh.vertices=new[]{center-right-up,center-right+up,center+right-up,center+right+up};mesh.triangles=new[]{0,1,2,2,1,3};mesh.RecalculateBounds();person.AddComponent<MeshFilter>().sharedMesh=mesh;var marker=new Material(Shader.Find("Unlit/Color"));marker.color=Color.magenta;person.AddComponent<MeshRenderer>().sharedMaterial=marker;
            camera.cullingMask=1<<24;camera.orthographicSize=5;camera.transform.position=WorldCoordinates.ToUnity(Vector3.up*1.2f+PixelWorld.CameraOffset);camera.transform.LookAt(Vector3.up*1.2f);Shader.SetGlobalFloat("_FixcelFogActive",0);
            int hidden=Capture(camera,false,"opaque"),revealed=Capture(camera,true,"revealed");
            if(revealed<=hidden+100)throw new Exception("Terrain foreground reveal did not expose the occluded marker: "+hidden+" -> "+revealed);
            File.WriteAllText("Docs/terrain-focus-result.json","{\"opaqueMarkerPixels\":"+hidden+",\"revealedMarkerPixels\":"+revealed+",\"scope\":\"Live terrain shader foreground dither; synthetic occlusion only, not whole-map acceptance\"}");
            Debug.Log("FIXCEL_TERRAIN_FOCUS_REVIEW_PASSED "+hidden+" -> "+revealed);
            UnityEngine.Object.DestroyImmediate(cliff.GetComponent<MeshFilter>().sharedMesh);UnityEngine.Object.DestroyImmediate(cliff);UnityEngine.Object.DestroyImmediate(person);UnityEngine.Object.DestroyImmediate(mesh);UnityEngine.Object.DestroyImmediate(marker);
        }
        static int Capture(Camera camera,bool focus,string name)
        {
            Shader.SetGlobalVector("_FixcelFocusHero",new Vector4(0,0,0,focus?1:0));var target=new RenderTexture(512,512,24);camera.targetTexture=target;camera.Render();var previous=RenderTexture.active;RenderTexture.active=target;
            var image=new Texture2D(512,512,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,512,512),0,0);image.Apply();int magenta=0;foreach(var p in image.GetPixels32())if(p.r>140&&p.b>140&&p.g<100)magenta++;
            Directory.CreateDirectory("Docs/Previews/TerrainFocus");File.WriteAllBytes("Docs/Previews/TerrainFocus/"+name+".png",image.EncodeToPNG());camera.targetTexture=null;RenderTexture.active=previous;target.Release();UnityEngine.Object.DestroyImmediate(target);UnityEngine.Object.DestroyImmediate(image);return magenta;
        }
    }
}
