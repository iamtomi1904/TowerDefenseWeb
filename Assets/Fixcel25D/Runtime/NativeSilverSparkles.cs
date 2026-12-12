using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeSilverSparkles:MonoBehaviour {
  public int PointCount{get;private set;}public Mesh SparkleMesh=>mesh;Mesh mesh;Material material;
  public void Initialize(List<Vector3> points){PointCount=points.Count;var vertices=new List<Vector3>();var corners=new List<Vector2>();var seeds=new List<Vector2>();var indices=new List<int>();for(int i=0;i<points.Count;i++){int n=vertices.Count;var origin=WorldCoordinates.ToUnity(points[i]);foreach(var corner in new[]{Vector2.zero,Vector2.right,Vector2.up,Vector2.one}){vertices.Add(origin);corners.Add(corner);seeds.Add(new Vector2((float)(i*2.399963),0));}indices.AddRange(new[]{n,n+2,n+1,n+2,n+3,n+1});}mesh=new Mesh();mesh.SetVertices(vertices);mesh.SetUVs(0,corners);mesh.SetUVs(1,seeds);mesh.SetTriangles(indices,0);mesh.RecalculateBounds();var bounds=mesh.bounds;bounds.Expand(1.2f);mesh.bounds=bounds;material=new Material(Shader.Find("Fixcel25D/SilverSparkle"));material.SetFloat("_PixelSize",4);gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;gameObject.AddComponent<MeshRenderer>().sharedMaterial=material;}
  public void UpdateTime(double time){material.SetFloat("_FixcelSilverTime",(float)time);}
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
