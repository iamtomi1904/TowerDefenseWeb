using UnityEngine;
namespace Fixcel25D {
 public class PixelSprite:MonoBehaviour {
  public MeshRenderer Renderer;Material material;Mesh mesh;Vector3[] rest;float lift;
  public void Setup(Texture2D texture,float width,float foot=.94f,Texture2D glow=null,bool flip=false){
   mesh=new Mesh();float height=width*texture.height/texture.width;
   mesh.vertices=new[]{new Vector3(-width/2,-height*(1-foot),0),new Vector3(width/2,-height*(1-foot),0),new Vector3(-width/2,height*foot,0),new Vector3(width/2,height*foot,0)};
   rest=mesh.vertices;mesh.uv=new[]{new Vector2(flip?1:0,0),new Vector2(flip?0:1,0),new Vector2(flip?1:0,1),new Vector2(flip?0:1,1)};mesh.triangles=new[]{0,2,1,2,3,1};mesh.RecalculateBounds();
   gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;Renderer=gameObject.AddComponent<MeshRenderer>();material=new Material(Shader.Find("Fixcel25D/Sprite"));material.mainTexture=texture;material.SetTexture("_GlowTex",glow?glow:Texture2D.blackTexture);Renderer.sharedMaterial=material;
   transform.rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);
  }
  public void SetWaterPresentation(bool swimming,float waterLevel,float spriteLift) {
   material.SetFloat("_WaterClipEnabled",swimming?1:0);material.SetFloat("_WaterClipHeight",waterLevel);
   if(Mathf.Abs(lift-spriteLift)<.000001f)return;lift=spriteLift;var offset=transform.InverseTransformVector(Vector3.up*lift);var vertices=new Vector3[rest.Length];for(int i=0;i<vertices.Length;i++)vertices[i]=rest[i]+offset;mesh.vertices=vertices;mesh.RecalculateBounds();
  }
  public void SetTexture(Texture2D t){material.mainTexture=t;}
  void OnDestroy(){if(material)RuntimeObjects.Release(material);var f=GetComponent<MeshFilter>();if(f&&f.sharedMesh)RuntimeObjects.Release(f.sharedMesh);}
 }
}