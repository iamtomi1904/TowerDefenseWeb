using UnityEngine;
namespace Fixcel25D {
 public sealed class NativeLightSpell:MonoBehaviour {
  Camera camera;GameObject orb;Mesh mesh;Material material;double time,spawn=1;
  public bool Visible=>orb&&orb.activeSelf;
  public Vector3 OrbPosition=>orb?orb.transform.position:Vector3.zero;
  public void Initialize(Camera camera){this.camera=camera;orb=new GameObject("Ánh Lam • original six-frame orb");orb.transform.SetParent(transform,false);mesh=new Mesh();mesh.vertices=new[]{new Vector3(-.55f,-.55f,0),new Vector3(-.55f,.55f,0),new Vector3(.55f,-.55f,0),new Vector3(.55f,.55f,0)};mesh.uv=new[]{Vector2.zero,Vector2.up,Vector2.right,Vector2.one};mesh.triangles=new[]{0,1,2,2,1,3};mesh.RecalculateBounds();orb.AddComponent<MeshFilter>().sharedMesh=mesh;material=new Material(Shader.Find("Fixcel25D/SpellCard"));material.mainTexture=Content.Texture("openworld-art/v39/spell-light-orb.png");orb.AddComponent<MeshRenderer>().sharedMaterial=material;orb.SetActive(false);}
  public void Begin(){spawn=0;}
  public void Present(Vector3 p,double dt,bool active){time+=dt;spawn=System.Math.Min(1,spawn+dt/.6);float t=Mathf.Clamp01(((float)spawn-.25f)/.75f),forming=t*t*(3-2*t);orb.SetActive(active);orb.GetComponent<MeshRenderer>().enabled=true;Shader.SetGlobalFloat("_FixcelSpellLightActive",active?1:0);var pos=WorldCoordinates.ToUnity(p+new Vector3(.65f,1.9f+(float)System.Math.Sin(time*3)*.12f,0));orb.transform.position=pos;orb.transform.rotation=camera.transform.rotation;orb.transform.localScale=Vector3.one*(.08f+.92f*forming);int frame=spawn<1?Mathf.FloorToInt((float)spawn*6):(int)(time*8)%6;material.SetFloat("_Frame",Mathf.Min(5,frame));if(!active)return;Shader.SetGlobalVector("_FixcelSpellLightPosition",new Vector4(pos.x,pos.y,pos.z,14));var color=new Color(146/255f,231/255f,225/255f).linear*9*forming;Shader.SetGlobalVector("_FixcelSpellLightColor",new Vector4(color.r,color.g,color.b,1.5f));}
  void OnDestroy(){Shader.SetGlobalFloat("_FixcelSpellLightActive",0);RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
