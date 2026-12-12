using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeHeroSwimRing:MonoBehaviour {
  Transform ring;Mesh mesh;Material material;
  public void Initialize(){ring=new GameObject("Original 16-segment swim ring").transform;ring.SetParent(transform,false);mesh=new Mesh();var v=new Vector3[32];var indices=new int[96];for(int i=0;i<16;i++){float angle=i*Mathf.PI*2/16;v[i*2]=new Vector3(Mathf.Cos(angle)*.32f,Mathf.Sin(angle)*.32f,0);v[i*2+1]=new Vector3(Mathf.Cos(angle)*.39f,Mathf.Sin(angle)*.39f,0);int n=(i+1)%16,t=i*6;indices[t]=i*2;indices[t+1]=i*2+1;indices[t+2]=n*2;indices[t+3]=n*2;indices[t+4]=i*2+1;indices[t+5]=n*2+1;}mesh.vertices=v;mesh.triangles=indices;mesh.RecalculateBounds();ring.gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;material=new Material(Shader.Find("Fixcel25D/SwimRing"));ColorUtility.TryParseHtmlString("#d4f3e6",out var color);color=color.linear;color.a=.8f;material.SetColor("_Color",color);ring.gameObject.AddComponent<MeshRenderer>().sharedMaterial=material;ring.gameObject.SetActive(false);}
  public void Present(bool swimming,float water){if(!ring)return;ring.gameObject.SetActive(swimming);if(!swimming)return;var p=transform.position;p.y=water+.04f;ring.position=p;ring.rotation=Quaternion.Euler(90,0,0);}
  void OnDestroy(){if(mesh)RuntimeObjects.Release(mesh);if(material)RuntimeObjects.Release(material);}
 }
}
