using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{
 [Serializable]public sealed class CrystalDepositVisualEntry{public string id;public int index;public WebMeshReference depleted;}
 [Serializable]public sealed class CrystalDepositVisualData{public CrystalDepositVisualEntry[] entries;}
 public sealed class NativeCrystalDepositView:MonoBehaviour{
  sealed class Pair{public string id;public GameObject full,empty;}
  readonly List<Pair> pairs=new List<Pair>();
  public void Initialize(ExactScene scene,CrystalDepositVisualData data){foreach(var e in data.entries)pairs.Add(new Pair{id=e.id,full=scene.CreateDynamicObject(scene.Reference.sites[0].meshes[e.index],transform),empty=scene.CreateDynamicObject(e.depleted,transform)});}
  public void Present(SourceCrystalDeposits model,int day){foreach(var p in pairs){bool available=model.Available(p.id,day);p.full.SetActive(available);p.empty.SetActive(!available);}}
  public bool IsDepleted(string id)=>pairs.Exists(p=>p.id==id&&p.empty.activeSelf&&!p.full.activeSelf);
  void OnDestroy(){foreach(var p in pairs)foreach(var go in new[]{p.full,p.empty})if(go){RuntimeObjects.Release(go.GetComponent<MeshFilter>().sharedMesh);RuntimeObjects.Release(go.GetComponent<MeshRenderer>().sharedMaterial);}}
 }
}
