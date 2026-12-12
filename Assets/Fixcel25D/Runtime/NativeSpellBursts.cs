using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeSpellBursts:MonoBehaviour {
  sealed class Burst{public GameObject go;public Mesh mesh;public Material material;public double time,duration;public int frames;}
  readonly List<Burst> bursts=new List<Burst>();Camera camera;public int Count=>bursts.Count;
  public void Initialize(Camera value){camera=value;}
  public void Emit(string id,int frames,float width,float height,Vector3 point,double duration){var b=new Burst{go=new GameObject("Source spell: "+id),mesh=new Mesh(),material=new Material(Shader.Find("Fixcel25D/SpellCard")),duration=duration,frames=frames};b.go.transform.SetParent(transform,false);b.go.transform.position=WorldCoordinates.ToUnity(point);b.go.transform.rotation=camera.transform.rotation;b.mesh.vertices=new[]{new Vector3(-width/2,-height/2,0),new Vector3(-width/2,height/2,0),new Vector3(width/2,-height/2,0),new Vector3(width/2,height/2,0)};b.mesh.uv=new[]{Vector2.zero,Vector2.up,Vector2.right,Vector2.one};b.mesh.triangles=new[]{0,1,2,2,1,3};b.mesh.RecalculateBounds();b.material.mainTexture=Content.Texture("openworld-art/v39/spell-"+id+".png");b.material.SetFloat("_Frames",frames);b.go.AddComponent<MeshFilter>().sharedMesh=b.mesh;b.go.AddComponent<MeshRenderer>().sharedMaterial=b.material;bursts.Add(b);}
  public void Present(double dt){for(int i=bursts.Count-1;i>=0;i--){var b=bursts[i];b.time+=dt;if(b.time>=b.duration){Release(b);bursts.RemoveAt(i);continue;}b.go.transform.rotation=camera.transform.rotation;b.material.SetFloat("_Frame",(int)System.Math.Floor(b.time/b.duration*b.frames));}}
  void Release(Burst b){RuntimeObjects.Release(b.mesh);RuntimeObjects.Release(b.material);RuntimeObjects.Release(b.go);}
  public void Clear(){foreach(var b in bursts)Release(b);bursts.Clear();}
  void OnDestroy(){foreach(var b in bursts)Release(b);bursts.Clear();}
 }
}
