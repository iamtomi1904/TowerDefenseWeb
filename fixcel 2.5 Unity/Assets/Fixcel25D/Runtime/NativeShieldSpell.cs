using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeShieldSpell:MonoBehaviour {
  sealed class Burst{public GameObject card;public Material material;public double elapsed;}
  readonly System.Collections.Generic.List<Burst> bursts=new System.Collections.Generic.List<Burst>();
  Camera camera;GameObject card;Mesh mesh;Material material;double time;
  public bool Visible=>card&&card.activeSelf;
  public int BreakCount=>bursts.Count;
  public void Initialize(Camera camera){this.camera=camera;card=new GameObject("Khiên Lá • original eight-frame shield");card.transform.SetParent(transform,false);mesh=new Mesh();mesh.vertices=new[]{new Vector3(-1.55f,-1.55f,0),new Vector3(-1.55f,1.55f,0),new Vector3(1.55f,-1.55f,0),new Vector3(1.55f,1.55f,0)};mesh.uv=new[]{Vector2.zero,Vector2.up,Vector2.right,Vector2.one};mesh.triangles=new[]{0,1,2,2,1,3};mesh.RecalculateBounds();material=new Material(Shader.Find("Fixcel25D/SpellCard"));material.mainTexture=Content.Texture("openworld-art/v39/spell-leaf-shield.png");material.SetFloat("_Frames",8);card.AddComponent<MeshFilter>().sharedMesh=mesh;card.AddComponent<MeshRenderer>().sharedMaterial=material;card.SetActive(false);}
  void Break(Vector3 p){var b=new Burst{card=new GameObject("Source shield-break"),material=new Material(Shader.Find("Fixcel25D/SpellCard"))};b.card.transform.SetParent(transform,false);b.card.transform.position=WorldCoordinates.ToUnity(p+Vector3.up*.85f);b.card.transform.localScale=Vector3.one*(3.3f/3.1f);b.card.AddComponent<MeshFilter>().sharedMesh=mesh;b.material.mainTexture=Content.Texture("openworld-art/v39/spell-shield-break.png");b.material.SetFloat("_Frames",4);b.card.AddComponent<MeshRenderer>().sharedMaterial=b.material;bursts.Add(b);}
  public void Present(Vector3 p,double dt,bool active){time+=dt;if(Visible&&!active)Break(p);card.SetActive(active);card.GetComponent<MeshRenderer>().enabled=true;card.transform.position=WorldCoordinates.ToUnity(p+Vector3.up*.85f);card.transform.rotation=camera.transform.rotation;material.SetFloat("_Frame",(int)System.Math.Floor(time*10)%8);
   for(int i=bursts.Count-1;i>=0;i--){var b=bursts[i];b.elapsed+=dt;if(b.elapsed>=.35){RuntimeObjects.Release(b.card);RuntimeObjects.Release(b.material);bursts.RemoveAt(i);continue;}b.card.transform.rotation=camera.transform.rotation;b.material.SetFloat("_Frame",(int)System.Math.Floor(b.elapsed/.35*4));}
  }
  void OnDestroy(){foreach(var b in bursts)RuntimeObjects.Release(b.material);RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
