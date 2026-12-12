using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class HeldWeaponMap {public string id,map;}
 [Serializable]public sealed class HeldWeaponMaps {public HeldWeaponMap[] entries;}
 public sealed class NativeHeldWeapon:MonoBehaviour {
  static HeldWeaponMaps maps;
  GameObject view;Mesh mesh;Material material;string current;public Vector3? TipWeb=>view&&view.activeSelf?WorldCoordinates.ToWeb(view.transform.TransformPoint(new Vector3(.56f,.588f,0))):(Vector3?)null;
  public void Present(string id,Pose pose,string action,int direction,int frame,bool visible){bool empty=action=="swim"||action=="till"||action=="feed"||action=="build"||action=="sow"||action=="water"||action=="hit"||action=="pick"&&!((id??"").Contains("sickle")||(id??"").Contains("knife"))||action=="gather"&&!((id??"").Contains("shovel")||(id??"").Contains("sickle")||(id??"").Contains("knife"))||action=="cast"&&!(id??"").Contains("staff");maps??=Content.Json<HeldWeaponMaps>("held-weapon-maps.json");var art=Array.Find(maps.entries,e=>e.id==id);if(!visible||empty||pose==null||art==null){if(view)view.SetActive(false);return;}if(!view){view=new GameObject("Original held weapon at hand socket");view.transform.SetParent(transform,false);mesh=new Mesh();mesh.vertices=new[]{new Vector3(-.7f,-.7f,0),new Vector3(.7f,-.7f,0),new Vector3(-.7f,.7f,0),new Vector3(.7f,.7f,0)};mesh.uv=new[]{Vector2.zero,Vector2.right,Vector2.up,Vector2.one};mesh.triangles=new[]{0,2,1,2,3,1};mesh.RecalculateBounds();view.AddComponent<MeshFilter>().sharedMesh=mesh;material=new Material(Shader.Find("Fixcel25D/Sprite"));material.SetTexture("_GlowTex",Texture2D.blackTexture);view.AddComponent<MeshRenderer>().sharedMaterial=material;}view.SetActive(true);if(current!=id){current=id;material.mainTexture=Content.Texture(art.map);}bool bow=id.Contains("bow"),rod=id.Contains("fishing_rod"),axe=id.Contains("axe");float gx=bow?.48f:rod?.24f:axe?.72f:.5f,gy=bow?.5f:rod?.82f:axe?.75f:.84f;int c=frame%4,facing=direction==2||direction==3?-1:1,mirror=facing*(bow?-1:1);float angle=bow?new[]{-.56f,-.60f,-.52f,-.56f}[c]:rod?(action=="fish_cast"?new[]{.2f,1.1f,-.6f,-.25f}[c]:new[]{-.24f,-.29f,-.35f,-.26f}[c]):action=="chop"?new[]{-.2f,1.2f,-1.2f,-.25f}[c]:action=="mine"?new[]{-.2f,1f,-1.35f,-.2f}[c]:new[]{.1f,.8f,-1.2f,-.15f}[c];angle*=facing;var hand=bow?pose.handL:pose.handR;float ox=(.5f-gx)*1.4f*mirror,oy=(gy-.5f)*1.4f;view.transform.localPosition=new Vector3((hand[0]-64)/128*3+ox*Mathf.Cos(angle)-oy*Mathf.Sin(angle),(108-hand[1])/128*3+ox*Mathf.Sin(angle)+oy*Mathf.Cos(angle),direction==2?.025f:-.025f);view.transform.localScale=new Vector3(mirror,1,1);view.transform.localRotation=Quaternion.Euler(0,0,angle*Mathf.Rad2Deg);}
  public void DrawPortrait(Rect rect){
   if(!view||!view.activeSelf||!material||!material.mainTexture)return;
   var t=view.transform;
   float scale=rect.width/3f;
   var center=new Vector2(rect.center.x+t.localPosition.x*scale,rect.y+rect.height*108f/128-t.localPosition.y*scale);
   float size=1.4f*scale;
   var saved=GUI.matrix;
   GUIUtility.RotateAroundPivot(-t.localEulerAngles.z,center);
   var uv=t.localScale.x<0?new Rect(1,0,-1,1):new Rect(0,0,1,1);
   GUI.DrawTextureWithTexCoords(new Rect(center.x-size/2,center.y-size/2,size,size),material.mainTexture,uv,true);
   GUI.matrix=saved;
  }
  void OnDestroy(){RuntimeObjects.Release(mesh);RuntimeObjects.Release(material);}
 }
}
