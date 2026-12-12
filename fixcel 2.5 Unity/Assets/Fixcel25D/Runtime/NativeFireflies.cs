using System;using UnityEngine;
namespace Fixcel25D {public sealed class NativeFireflies:MonoBehaviour {
 PixelGame game;readonly GameObject[] flies=new GameObject[12];readonly Mesh[] meshes=new Mesh[12];readonly Material[] materials=new Material[12];public int VisibleCount{get;private set;}
 public void Initialize(PixelGame owner){game=owner;var scene=gameObject.AddComponent<ExactScene>();var data=Content.Json<WebSceneReference>("firefly-template.json");scene.LoadReference(data,false);for(int i=0;i<12;i++){flies[i]=scene.CreateDynamicObject(data.sites[0].meshes[0],transform);meshes[i]=flies[i].GetComponent<MeshFilter>().sharedMesh;materials[i]=flies[i].GetComponent<MeshRenderer>().sharedMaterial;}Present(0);}
 public void Present(double time){VisibleCount=0;for(int i=0;i<12;i++){var p=PixelGame.FireflyPoint(i);bool visible=!game.OutsideUnavailable&&!game.World.InteriorActive&&game.FireflyAvailable(i)&&WebMath.Hypot(p.x-game.Position.x,p.y-game.Position.z)<=100;flies[i].SetActive(visible);if(!visible)continue;VisibleCount++;flies[i].transform.position=WorldCoordinates.ToUnity(new Vector3(p.x,(float)(game.World.Terrain.Height(p.x,p.y)+1+Math.Sin(time*2+p.x)*.25),p.y));flies[i].transform.rotation=game.World.Camera.transform.rotation;}}
 void LateUpdate(){if(game!=null&&(game.OutsideUnavailable||game.World.InteriorActive))foreach(var fly in flies)if(fly)fly.SetActive(false);}
 void OnDestroy(){foreach(var mesh in meshes)RuntimeObjects.Release(mesh);foreach(var material in materials)RuntimeObjects.Release(material);}
}}
