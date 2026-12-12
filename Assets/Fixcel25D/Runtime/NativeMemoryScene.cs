using System;using UnityEngine;
namespace Fixcel25D{
 [Serializable]public sealed class MemoryRelic{public double x,z;public string art,text;}
 [Serializable]public sealed class MemoryRelics{public MemoryRelic[] relics;}
 public sealed class NativeMemoryScene:MonoBehaviour{
 public ExactScene Exact{get;private set;}public MemoryRelic[] Relics{get;private set;}
 public void Initialize(){Relics=Content.Json<MemoryRelics>("memory-relics.json").relics;Exact=gameObject.AddComponent<ExactScene>();Exact.LoadReference(Content.Json<WebSceneReference>("memory-scene.json"),false);Exact.Stream(Vector3.zero);}
 public double Height(double x,double z)=>SourceMemoryDream.Walkable(x,z)?0:20;
 }
}
