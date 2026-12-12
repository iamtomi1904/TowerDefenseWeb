using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class MoonGateTemplate {public int seed,geometryStride;public WebSiteReference[] sites;public WebCollider[] colliders;public float[] @base;public float dayGlow,nightGlow;}
 public sealed class NativeMoonGate:MonoBehaviour {
  sealed class Part {public string kind;public int index;public GameObject go;public Mesh mesh;public Material material;public Vector3[] original,output;public Vector3 origin;public readonly List<Vector3> emission=new List<Vector3>();}
  PixelGame game;ExactScene templates;MoonGateTemplate data;GameObject root;readonly List<Part> parts=new List<Part>();
  public bool PortalVisible{get{foreach(var p in parts)if(p.kind=="portal")return p.go.activeInHierarchy;return false;}}
  public int VisibleConstellation{get;private set;}=-1;
  public static void ApplyMetadata(WebSceneReference scene){var site=Array.Find(scene.sites,s=>s.id=="L21");if(site!=null)foreach(var m in site.meshes)if(m.map.EndsWith("/moon-gate.png"))m.runtimeOwned=true;}
  public static Vector3 FeatherPosition(int index,double time){double t=(time*.17+index/6d)%1;return new Vector3((float)(Math.Cos(index*2.4)*3+Math.Sin(t*8+index)*.4),(float)(6*(1-t)+.15),(float)(Math.Sin(index*2.4)*2+.3));}
  public static float FeatherScale(int index,double time){double t=(time*.17+index/6d)%1;return (float)Math.Min(1,Math.Min(t*10,(1-t)*10));}
  public void Initialize(PixelGame owner){game=owner;data=Content.Json<MoonGateTemplate>("moon-gate-full-"+game.State.seed+".json");templates=gameObject.AddComponent<ExactScene>();templates.LoadReference(new WebSceneReference{seed=data.seed,geometryStride=data.geometryStride,sites=data.sites,colliders=data.colliders},false);root=new GameObject("Cổng Nguyệt · original full-moon presentation");root.transform.SetParent(transform,false);
   foreach(var source in data.sites[0].meshes){var name=source.name.Split(':');var p=new Part{kind=name[1],index=name.Length>2?int.Parse(name[2]):0};p.go=templates.CreateDynamicObject(source,root.transform);p.mesh=p.go.GetComponent<MeshFilter>().sharedMesh;p.material=p.go.GetComponent<MeshRenderer>().sharedMaterial;p.original=p.mesh.vertices;p.output=new Vector3[p.original.Length];p.origin=WorldCoordinates.ToUnity(new Vector3(source.matrix[12],source.matrix[13],source.matrix[14]));
    if(p.kind=="portal"){RuntimeObjects.Release(p.material);p.material=new Material(Shader.Find("Fixcel25D/MoonGatePortal"));p.material.mainTexture=Content.Texture(source.map);p.material.SetTexture("_OpeningMask",Content.Texture("openworld-art/silver-lake/moon-gate-opening.png"));p.material.SetVector("_Tint",new Vector4(source.color[0],source.color[1],source.color[2],1));p.go.GetComponent<MeshRenderer>().sharedMaterial=p.material;}
    if(p.kind=="feather"){p.material.SetFloat("_SourceAtlasFrames",8);p.material.SetFloat("_SourceAtlasFps",5);}if(p.kind=="stars")p.material.renderQueue=3002;parts.Add(p);
   }Present(0);
  }
  public void Present(double time){if(!root)return;bool visible=!game.OutsideUnavailable&&!game.World.InteriorActive&&WebMath.Hypot(game.Position.x+200,game.Position.z+420)<150;root.SetActive(visible);VisibleConstellation=-1;if(!visible)return;bool full=LunarRules.FullMoon(game.State.day,game.State.hour);int key=Math.Max(0,game.State.day-(game.State.hour<6?1:0)),index=Array.IndexOf(game.State.constellationDays,key);if(index<0)index=Math.Min(game.State.constellationDays.Length,2);Shader.SetGlobalFloat("_FixcelMoonGateTime",(float)time);float night=1-Mathf.Max(0,Mathf.Sin((game.State.hour-6)/12*Mathf.PI));
   foreach(var p in parts){bool show=p.kind=="gate"||full&&(p.kind!="stars"||p.index==index);p.go.SetActive(show);if(!show)continue;if(p.kind=="stars")VisibleConstellation=index;
    if(p.kind=="gate"){p.emission.Clear();var color=new Color(199/255f,230/255f,1).linear;var emission=new Vector3(color.r,color.g,color.b)*Mathf.Lerp(data.dayGlow,data.nightGlow,night);foreach(var vertex in p.original)p.emission.Add(emission);p.mesh.SetUVs(1,p.emission);}
    if(p.kind=="feather"){var offset=WorldCoordinates.ToUnity(FeatherPosition(p.index,time));float scale=FeatherScale(p.index,time);for(int i=0;i<p.output.Length;i++)p.output[i]=p.origin+offset+(p.original[i]-p.origin)*scale;p.mesh.vertices=p.output;p.mesh.RecalculateBounds();}
   }
  }
  void OnDestroy(){foreach(var p in parts){RuntimeObjects.Release(p.mesh);RuntimeObjects.Release(p.material);}}
 }
}
