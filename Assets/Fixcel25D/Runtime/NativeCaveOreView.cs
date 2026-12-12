using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class CaveOreVisualEntry{public int index;public string id;}
 [Serializable]public sealed class CaveOreVisualData{public CaveOreNode[] nodes;public CaveOreVisualEntry[] entries;}
 public sealed class NativeCaveOreView:MonoBehaviour {
  sealed class View{public GameObject go;public Mesh mesh;public Material material;}
  readonly Dictionary<string,View> views=new Dictionary<string,View>();public CaveOreNode[] Nodes{get;private set;}
  public void Initialize(int seed,ExactScene scene,CaveOreVisualData data){Nodes=data.nodes;var sources=scene.Reference.sites[0].meshes;foreach(var entry in data.entries){var go=scene.CreateDynamicObject(sources[entry.index],transform);views.Add(entry.id,new View{go=go,mesh=go.GetComponent<MeshFilter>().sharedMesh,material=go.GetComponent<MeshRenderer>().sharedMaterial});}}
  public bool SetTaken(string id,bool taken){var node=Array.Find(Nodes,n=>n.id==id);if(node==null||!views.TryGetValue(id,out var view))return false;node.taken=taken;view.go.SetActive(!taken);return true;}
  public string[] CaptureTaken(){var result=new List<string>();foreach(var n in Nodes)if(n.taken)result.Add(n.id);return result.ToArray();}
  public void RestoreTaken(string[] ids){var taken=new HashSet<string>(ids??Array.Empty<string>());foreach(var n in Nodes)SetTaken(n.id,taken.Contains(n.id));}
  public bool Visible(string id)=>views.TryGetValue(id,out var view)&&view.go.activeSelf;
  void OnDestroy(){foreach(var view in views.Values){RuntimeObjects.Release(view.mesh);RuntimeObjects.Release(view.material);}}
 }
}
