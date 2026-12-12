using System;using UnityEngine;
namespace Fixcel25D {
 public struct FountainParticle {public Vector3 position;public Color color;}
 public sealed class NativeMoonFountain:MonoBehaviour {
  Mesh mesh;Material material;Vector3 origin;readonly Vector3[] vertices=new Vector3[256];readonly Color[] colors=new Color[256];
  public static FountainParticle Particle(double time,double hour,int i){bool night=hour<6||hour>=18;double x,y,z,light;if(i<40){double t=(time*.7+(i%10)/10d)%1,a=Math.Floor(i/10d)*Math.PI/2;x=Math.Cos(a)*(1.4+t*1.7);z=Math.Sin(a)*(1.4+t*1.7);y=2.3+Math.Sin(t*Math.PI)*.7-t*1.1;light=.55;}else{double a=i*2.399+time*.12,r=1+((i*17)%23)/15d;x=Math.Cos(a)*r;z=Math.Sin(a)*r*.5;y=3.2+((i*7)%19)/4d+Math.Sin(time*.6+i)*.12;light=.2+.8*Math.Pow(Math.Max(0,Math.Sin(time*1.5+i*2.3)),5);}return new FountainParticle{position=new Vector3((float)x,(float)y,(float)z),color=new Color((float)(light*.65*(night?2.4:1)),(float)(light*.94*(night?2.4:1)),(float)(light*(night?2.4:1)),1)};}
  public void Initialize(Vector3 origin){this.origin=origin;mesh=new Mesh();mesh.MarkDynamic();var uv=new Vector2[256];var indices=new int[384];for(int i=0;i<64;i++){for(int j=0;j<4;j++)uv[i*4+j]=new Vector2(j/2,j%2);int n=i*6,v=i*4;indices[n]=v;indices[n+1]=v+2;indices[n+2]=v+1;indices[n+3]=v+2;indices[n+4]=v+3;indices[n+5]=v+1;}mesh.vertices=vertices;mesh.uv=uv;mesh.triangles=indices;material=new Material(Shader.Find("Fixcel25D/FountainParticles"));gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;gameObject.AddComponent<MeshRenderer>().sharedMaterial=material;SetTime(0,12);}
  public void SetTime(double time,double hour){for(int i=0;i<64;i++){var p=Particle(time,hour,i);for(int j=0;j<4;j++){vertices[i*4+j]=WorldCoordinates.ToUnity(origin+p.position);colors[i*4+j]=p.color;}}mesh.vertices=vertices;mesh.colors=colors;mesh.RecalculateBounds();var bounds=mesh.bounds;bounds.Expand(.2f);mesh.bounds=bounds;material.SetFloat("_Opacity",hour<6||hour>=18?1:.9f);material.SetFloat("_PixelSize",1);}
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
