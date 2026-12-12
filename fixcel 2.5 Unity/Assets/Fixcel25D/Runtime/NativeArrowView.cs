using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class ArrowViewData {public WebMeshReference[] meshes;}
 public sealed class NativeArrowView:MonoBehaviour {
  PixelGame game;ArrowViewData data;readonly Dictionary<int,GameObject> arrows=new Dictionary<int,GameObject>();
  public void Initialize(PixelGame owner){game=owner;data=Content.Json<ArrowViewData>("arrow-view.json");}
  public void Present(){var shots=game.OffensiveSpells.Projectiles.Shots;foreach(var id in new List<int>(arrows.Keys))if(!shots.Exists(s=>s.kind=="arrow"&&s.id==id)){Release(arrows[id]);arrows.Remove(id);}foreach(var shot in shots){if(shot.kind!="arrow")continue;if(!arrows.TryGetValue(shot.id,out var root)){root=new GameObject("Source arrow "+shot.id);root.transform.SetParent(transform,false);foreach(var mesh in data.meshes)game.World.Exact.CreateDynamicObject(mesh,root.transform);arrows[shot.id]=root;}root.SetActive(!game.OutsideUnavailable);root.transform.position=WorldCoordinates.ToUnity(new Vector3((float)shot.x,(float)shot.y,(float)shot.z));root.transform.rotation=Quaternion.FromToRotation(Vector3.right,WorldCoordinates.ToUnity(new Vector3((float)shot.vx,(float)shot.vy,(float)shot.vz)).normalized);}}
  void Release(GameObject root){foreach(var filter in root.GetComponentsInChildren<MeshFilter>())RuntimeObjects.Release(filter.sharedMesh);foreach(var renderer in root.GetComponentsInChildren<MeshRenderer>())RuntimeObjects.Release(renderer.sharedMaterial);RuntimeObjects.Release(root);}
  void OnDestroy(){foreach(var root in arrows.Values)Release(root);}
 }
}
