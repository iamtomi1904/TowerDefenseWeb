using UnityEngine;using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 public sealed class NativeLakePetals:MonoBehaviour {
  LakePetalMotion motion;Mesh falling,water;Material material;Vector3[] fallingVertices,waterVertices;public int PetalCount=>LakePetalMotion.FallingCount+LakePetalMotion.WaterCount;
  public void Initialize(NativeTerrainField field){motion=new LakePetalMotion(field);material=new Material(Shader.Find("Fixcel25D/LakePetal"));fallingVertices=new Vector3[LakePetalMotion.FallingCount*6];waterVertices=new Vector3[LakePetalMotion.WaterCount*6];falling=Build("Falling pear blossom petals",LakePetalMotion.FallingCount,fallingVertices);water=Build("Floating lake petals",LakePetalMotion.WaterCount,waterVertices);}
  Mesh Build(string name,int count,Vector3[] vertices){var mesh=new Mesh();mesh.MarkDynamic();mesh.vertices=vertices;var indices=new int[count*12];var shape=new[]{0,1,2,0,2,3,0,3,4,0,4,5};for(int i=0;i<count;i++)for(int j=0;j<12;j+=3){int t=i*12+j,n=i*6;indices[t]=n+shape[j];indices[t+1]=n+shape[j+2];indices[t+2]=n+shape[j+1];}mesh.triangles=indices;var go=new GameObject(name);go.transform.SetParent(transform,false);go.AddComponent<MeshFilter>().sharedMesh=mesh;go.AddComponent<MeshRenderer>().sharedMaterial=material;return mesh;}
  public void UpdatePetals(double time){for(int i=0;i<LakePetalMotion.FallingCount;i++)LakePetalMotion.WriteVertices(motion.Falling(i,time),i,time,false,fallingVertices,i*6);for(int i=0;i<LakePetalMotion.WaterCount;i++)LakePetalMotion.WriteVertices(motion.Water(i,time),i,time,true,waterVertices,i*6);falling.vertices=fallingVertices;falling.RecalculateBounds();water.vertices=waterVertices;water.RecalculateBounds();}
  void OnDestroy(){RuntimeObjects.Release(falling);RuntimeObjects.Release(water);RuntimeObjects.Release(material);}
 }
}
