using System;using UnityEngine;
namespace Fixcel25D {public sealed class NativeMotherTree:MonoBehaviour {
 PixelGame game;GameObject root;readonly GameObject[] variants=new GameObject[2];readonly Mesh[] meshes=new Mesh[2];readonly Material[] materials=new Material[2];
 public bool AwakeVisible=>variants[1]&&variants[1].activeInHierarchy;public bool SleepVisible=>variants[0]&&variants[0].activeInHierarchy;
 public static void ApplyMetadata(WebSceneReference data){foreach(var site in data.sites)if(site.id=="L15")foreach(var m in site.meshes)if(m.map.Contains("lm_mother_tree_sleep")||m.map.Contains("lm_mother_tree_awake"))m.runtimeOwned=true;}
 public void Initialize(PixelGame owner){game=owner;root=new GameObject("Cây Mẹ · original sleeping and awakened artwork");root.transform.SetParent(transform,false);var data=Content.Json<WebSceneReference>("mother-tree-variants-"+game.State.seed+".json");var scene=gameObject.AddComponent<ExactScene>();scene.LoadReference(data,false);for(int i=0;i<2;i++){var source=data.sites[i].meshes[0];variants[i]=scene.CreateDynamicObject(source,root.transform);meshes[i]=variants[i].GetComponent<MeshFilter>().sharedMesh;materials[i]=variants[i].GetComponent<MeshRenderer>().sharedMaterial;}Present();}
 public void Present(){if(!root)return;bool visible=!game.OutsideUnavailable&&!game.World.InteriorActive&&WebMath.Hypot(game.Position.x,game.Position.z+566)<170;root.SetActive(visible);bool awake=game.StoryProgress.Completed.Contains("main:10_heart");variants[0].SetActive(!awake);variants[1].SetActive(awake);}
 void OnDestroy(){foreach(var mesh in meshes)RuntimeObjects.Release(mesh);foreach(var material in materials)RuntimeObjects.Release(material);}
}}
