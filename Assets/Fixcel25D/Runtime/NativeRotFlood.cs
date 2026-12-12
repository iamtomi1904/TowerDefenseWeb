using System;using UnityEngine;
namespace Fixcel25D{
 public sealed class NativeRotFlood:MonoBehaviour{
  PixelGame game;Mesh mesh;Material material;GameObject surface;double time;public bool Visible=>surface&&surface.activeSelf;
  public void Initialize(PixelGame owner){game=owner;surface=new GameObject("Vua Slime Muc - terrain-following sap flood");surface.transform.SetParent(transform,false);mesh=new Mesh();var v=new Vector3[65*6];var t=new int[64*5*6];for(int row=0;row<6;row++)for(int i=0;i<=64;i++){double a=i*Math.PI*2/64,r=6+7d*row/5,x=-458+Math.Cos(a)*r,z=474+Math.Sin(a)*r;v[row*65+i]=WorldCoordinates.ToUnity(new Vector3((float)x,(float)game.World.Terrain.Height(x,z)+.045f,(float)z));}int k=0;for(int row=0;row<5;row++)for(int i=0;i<64;i++){int a=row*65+i,b=a+65;t[k++]=a;t[k++]=b;t[k++]=a+1;t[k++]=a+1;t[k++]=b;t[k++]=b+1;}mesh.vertices=v;mesh.triangles=t;mesh.RecalculateBounds();surface.AddComponent<MeshFilter>().sharedMesh=mesh;material=new Material(Shader.Find("Fixcel25D/CombatMark"));surface.AddComponent<MeshRenderer>().sharedMaterial=material;surface.SetActive(false);}
  public void Present(double dt){time+=Math.Max(0,dt);var b=game.RotEncounter.Boss;surface.SetActive(!game.OutsideUnavailable&&b!=null&&b.hp>0&&b.phase>=2);if(Visible)material.SetColor("_Color",new Color(56/255f,32/255f,63/255f,(float)(.58+.07*Math.Sin(time*4))).linear);}
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
