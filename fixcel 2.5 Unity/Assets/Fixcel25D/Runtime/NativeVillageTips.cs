using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public sealed class VillageTipGeometry {public float[] positions,normals;}
 public struct VillageTipPose {public double x,y,z,scale;}
 public sealed class NativeVillageTips:MonoBehaviour {
  Mesh mesh;Material material;VillageTipGeometry data;Vector3 origin;Vector3[] vertices;
  public static VillageTipPose Pose(double time,int index,Func<double,double,double> ground){bool dance=index>=3;double duration=dance?15:24,cycle=duration+(dance?10:6),phase=((time%cycle)+cycle)%cycle,t=Math.Min(1,(phase-duration)/1.5),x=(dance?9:-9)+(index%3-1)*3*(1-t),z=10+(6.4-10)*t;return new VillageTipPose{x=x,y=ground(x,z)+.5+Math.Sin(t*Math.PI)*1.1,z=z,scale=phase>=duration&&phase<duration+1.5?1:0};}
  public void Initialize(Vector3 origin){this.origin=origin;data=Content.Json<VillageTipGeometry>("village-tip-geometry.json");int count=data.positions.Length/3;vertices=new Vector3[count*6];var normals=new Vector3[vertices.Length];var colors=new Color[vertices.Length];var indices=new int[vertices.Length];var color=new Color(232/255f,189/255f,84/255f).linear;for(int i=0;i<vertices.Length;i++){int n=i%count;normals[i]=WorldCoordinates.ToUnity(new Vector3(data.normals[n*3],data.normals[n*3+1],data.normals[n*3+2]));colors[i]=color;indices[i]=i;}for(int i=0;i<indices.Length;i+=3)(indices[i+1],indices[i+2])=(indices[i+2],indices[i+1]);mesh=new Mesh();mesh.MarkDynamic();mesh.vertices=vertices;mesh.normals=normals;mesh.colors=colors;mesh.triangles=indices;material=new Material(Shader.Find("Fixcel25D/ExactOpaque"));material.mainTexture=Texture2D.whiteTexture;material.SetTexture("_GlowTex",Texture2D.blackTexture);gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;gameObject.AddComponent<MeshRenderer>().sharedMaterial=material;}
  public void SetTime(double time,PixelWorld world){int count=data.positions.Length/3;for(int i=0;i<6;i++){var pose=Pose(time,i,(x,z)=>world.Terrain.Height(origin.x+x,origin.z+z));for(int j=0;j<count;j++)vertices[i*count+j]=WorldCoordinates.ToUnity(new Vector3(origin.x+(float)(pose.x+data.positions[j*3]*pose.scale),(float)(pose.y+data.positions[j*3+1]*pose.scale),origin.z+(float)(pose.z+data.positions[j*3+2]*pose.scale)));}mesh.vertices=vertices;mesh.RecalculateBounds();}
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
