using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public sealed class NativeRanchView:MonoBehaviour {
 PixelGame game;PixelWorld world;GameObject root;WildlifeArtData data;readonly Dictionary<string,RanchVisual> animals=new Dictionary<string,RanchVisual>();readonly Dictionary<string,GameObject> views=new Dictionary<string,GameObject>();readonly Dictionary<string,Material> materials=new Dictionary<string,Material>();readonly Dictionary<string,Mesh> shapes=new Dictionary<string,Mesh>();public int AnimalCount=>animals.Count;public int ViewCount=>views.Count;
 // Public and private herds independently allocate ranch:1, ranch:2, ...
 GUIStyle petLabel;
 readonly GUIContent petText=new GUIContent();
 public void DrawNearbyName(){
  if(!root.activeInHierarchy||game.PrivateRanch==null||Event.current.type!=EventType.Repaint)return;
  var player=game.Position;
  double best=36;
  RanchAnimalState nearest=null;
  Vector3 anchor=default;
  foreach(var pair in animals){
   if(!pair.Key.StartsWith("private:",StringComparison.Ordinal))continue;
   var a=pair.Value;
   double dx=player.x-a.x,dz=player.z-a.z,d=dx*dx+dz*dz;
   if(d>=best||Math.Abs(player.y-a.y)>1.5||!views.TryGetValue(pair.Key,out var view))continue;
   var pet=game.PrivateRanch.Animals.Find(v=>v.id==a.id);
   if(pet==null||string.IsNullOrWhiteSpace(pet.name))continue;
   var top=world.Camera.WorldToViewportPoint(view.transform.position+world.Camera.transform.up*view.transform.localScale.y*shapes[pair.Key].bounds.max.y);
   if(top.z<=0||top.x<0||top.x>1||top.y<0||top.y>1)continue;
   best=d;nearest=pet;anchor=top;
  }
  if(nearest==null)return;
  petText.text=nearest.name;
  petLabel??=new GUIStyle(GUI.skin.box){richText=false,alignment=TextAnchor.MiddleCenter};
  float w=Mathf.Min(Screen.width,petLabel.CalcSize(petText).x+16);
  petLabel.Draw(new Rect(Mathf.Clamp(anchor.x*Screen.width-w/2,0,Screen.width-w),(1-anchor.y)*Screen.height-26,w,24),petText,false,false,false,false);
 }
 public void Initialize(PixelGame owner){game=owner;world=game.World;root=new GameObject("Vật nuôi công cộng • source sprites");root.transform.SetParent(transform,false);data=Content.Json<WildlifeArtData>("wildlife-art.json");}
 public void Present(double time){bool visible=!game.OutsideUnavailable&&!world.InteriorActive;root.SetActive(visible);if(!visible)return;animals.Clear();foreach(var a in SourceRanchVisual.Animals(game.PublicEconomy.Ranch,time,game.State.day,world.Terrain.Height))animals[a.id]=a;
 if(game.PrivateRanch!=null)foreach(var a in SourceRanchVisual.Animals(game.PrivateRanch,time,game.State.day,world.Terrain.Height))animals["private:"+a.id]=a;
 Draw();}  public void Draw(){foreach(var id in new List<string>(views.Keys))if(!animals.ContainsKey(id)){RuntimeObjects.Release(materials[id]);RuntimeObjects.Release(shapes[id]);RuntimeObjects.Release(views[id]);views.Remove(id);materials.Remove(id);shapes.Remove(id);}var camera=WorldCoordinates.ToWeb(world.Camera.transform.position);foreach(var pair in animals){var a=pair.Value;var key=pair.Key;var def=Array.Find(data.species,s=>s.id==a.species);if(!views.TryGetValue(key,out var view)){float size=(float)def.size;var mesh=new Mesh();mesh.vertices=new[]{new Vector3(-size/2,-size*10/64,0),new Vector3(size/2,-size*10/64,0),new Vector3(-size/2,size*54/64,0),new Vector3(size/2,size*54/64,0)};mesh.normals=new[]{Vector3.back,Vector3.back,Vector3.back,Vector3.back};mesh.colors=new[]{Color.white,Color.white,Color.white,Color.white};mesh.SetUVs(1,new List<Vector3>{Vector3.zero,Vector3.zero,Vector3.zero,Vector3.zero});mesh.triangles=new[]{0,2,1,2,3,1};mesh.RecalculateBounds();shapes[key]=mesh;view=new GameObject(key+" "+def.id);view.transform.SetParent(root.transform,false);view.AddComponent<MeshFilter>().sharedMesh=mesh;var material=new Material(Shader.Find("Fixcel25D/ExactStandard"));material.mainTexture=Content.Texture(def.map);material.SetTexture("_NormalTex",Content.Texture(def.normal));material.SetTexture("_GlowTex",Texture2D.blackTexture);material.SetTexture("_SourceDfg",SourceStandardTextures.Dfg);material.SetFloat("_HasNormalMap",1);material.SetVector("_SourceNormalScale",Vector2.one);material.SetFloat("_Cutoff",.5f);material.SetFloat("_FillPass",1);material.SetFloat("_SourceSide",2);material.SetFloat("_Roughness",1);view.AddComponent<MeshRenderer>().sharedMaterial=material;views[key]=view;materials[key]=material;}double heading=a.hasHeading?a.heading:a.face>0?Math.PI/2:-Math.PI/2,relative=heading-Math.Atan2(camera.x-a.x,camera.z-a.z);bool frog=a.species=="animal_marsh_frog",action=frog?a.state=="rest":a.state=="windup"||a.state=="recover";int direction=Math.Cos(relative)>.55?0:Math.Cos(relative)<-.55?2:1,column=frog?(a.state=="rest"?(int)Math.Floor(a.phase*2)%2:Math.Min(3,(int)Math.Floor(a.phase*1.4%1*4))):a.state=="rest"?0:(int)Math.Floor(a.phase*(a.state=="roam"?5:9))%4;int col=frog?(action?column%2:column+2):column,row=direction+(action&&!frog?3:0);float ux=col/(float)def.columns,uy=1-(row+1)/(float)def.rows,uw=1f/def.columns,uh=1f/def.rows;var uv=new[]{new Vector2(ux,uy),new Vector2(ux+uw,uy),new Vector2(ux,uy+uh),new Vector2(ux+uw,uy+uh)};shapes[key].uv=uv;shapes[key].SetUVs(2,new List<Vector2>(uv));float hop=frog&&a.state!="rest"?(float)Math.Max(0,Math.Sin((a.phase*1.4%1-.25)/.55*Math.PI))*.3f:0;view.transform.position=WorldCoordinates.ToUnity(new Vector3((float)a.x,(float)a.y+hop,(float)a.z));view.transform.rotation=world.Camera.transform.rotation;view.transform.localScale=new Vector3((float)a.size*(direction==1&&Math.Sin(relative)<0?-1:1),(float)a.size,(float)a.size);}}
 void OnDestroy(){foreach(var m in materials.Values)RuntimeObjects.Release(m);foreach(var mesh in shapes.Values)RuntimeObjects.Release(mesh);}
}}
