using System.IO;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D.Editor
{
    public static class OriginArtifactReview
    {
        public static void Run()
        {
            RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
            int auraCount=0;foreach(var t in UnityEngine.Object.FindObjectsByType<Transform>(FindObjectsInactive.Include))if(t.name=="Guardian phase aura"){auraCount++;if(t.gameObject.activeSelf)throw new System.Exception("Guardian phase aura leaked into fresh origin scene");}
            if(auraCount!=1)throw new System.Exception("Guardian aura initialization not inspected");
            Capture(game,"baseline");
            var candidates=new System.Text.StringBuilder();
            foreach(var r in UnityEngine.Object.FindObjectsByType<Renderer>(FindObjectsInactive.Exclude))if(r.enabled&&!HasAncestor(r.transform,"Web 1:1 - ")&&!HasAncestor(r.transform,"Forest ")&&!r.transform.IsChildOf(game.Hero.transform)){
                var b=r.bounds;var m=r.sharedMaterial;if(m&&b.min.x<6&&b.max.x>-6&&b.min.z<6&&b.max.z>-6)candidates.AppendLine(r.name+" | "+m.shader.name+" | "+b+" | "+(m.mainTexture?m.mainTexture.name:"NO TEXTURE"));
            }
            File.WriteAllText("Docs/origin-artifact-renderers.txt",candidates.ToString());
            CaptureWithout(game,r=>HasAncestor(r.transform,"Web 1:1 - "),"without-exact");
            CaptureWithout(game,r=>HasAncestor(r.transform,"Forest "),"without-forest");
            CaptureWithout(game,r=>r.transform.IsChildOf(game.Hero.transform),"without-hero");
            CaptureWithout(game,r=>r.sharedMaterial&&r.sharedMaterial.mainTexture&&r.sharedMaterial.mainTexture.name.EndsWith("fx_beacon_safezone.png"),"without-ward");
            CaptureWithout(game,r=>r.sharedMaterial&&r.sharedMaterial.shader.name=="Fixcel25D/Terrain","without-terrain");
            CaptureWithout(game,r=>r.sharedMaterial&&r.sharedMaterial.shader.name=="Fixcel25D/CombatMark","without-combat-marks");
            Debug.Log("FIXCEL_ORIGIN_ARTIFACT_REVIEW_CAPTURED");
        }
        static bool HasAncestor(Transform node,string prefix){for(var p=node;p;p=p.parent)if(p.name.StartsWith(prefix))return true;return false;}
        static void CaptureWithout(PixelGame game,System.Func<Renderer,bool> select,string name)
        {
            // ExactScene and NativeForestView are components on PixelWorld itself.
            // Disabling their GameObject hides the entire map and invalidates isolation.
            var hidden=new List<Renderer>();
            foreach(var renderer in UnityEngine.Object.FindObjectsByType<Renderer>(FindObjectsInactive.Exclude))if(renderer.enabled&&select(renderer)){hidden.Add(renderer);renderer.enabled=false;}
            try{Capture(game,name);}finally{foreach(var renderer in hidden)if(renderer)renderer.enabled=true;}
            Debug.Log("ORIGIN_ARTIFACT_ISOLATED "+name+" renderers="+hidden.Count);
        }
        static void Capture(PixelGame game,string name)
        {
            var camera=game.World.Camera;var target=new RenderTexture(1280,720,24);var previous=RenderTexture.active;camera.targetTexture=target;
            camera.Render();RenderTexture.active=target;var image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();
            Directory.CreateDirectory("Docs/Previews/OriginArtifact");File.WriteAllBytes("Docs/Previews/OriginArtifact/"+name+".png",image.EncodeToPNG());
            camera.targetTexture=null;RenderTexture.active=previous;target.Release();Object.DestroyImmediate(target);Object.DestroyImmediate(image);
        }
    }
}
