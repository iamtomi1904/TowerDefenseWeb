using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class GardenMemory {public double x,z;public string title,text,art;}
 [Serializable]public sealed class GardenMemoryData {public GardenMemory[] memories;}
 public partial class PixelGame {
 NativeLandmarkMythic gardenMythic;NativeGardenEffects gardenEffects;GardenMemoryData gardenMemoryData;public GardenMemoryData GardenMemories=>gardenMemoryData??=Content.Json<GardenMemoryData>("petrified-memories.json");
 public int NearbyPetrified(){if(!Running||OutsideUnavailable||State.health<=0)return -1;for(int i=0;i<GardenMemories.memories.Length;i++){var memory=GardenMemories.memories[i];if(WebMath.Hypot(Position.x-memory.x,Position.z-memory.z)<3)return i;}return -1;}
 public string WaterPetrified(int index){if(!Running||OutsideUnavailable||State.health<=0||index<0||index>=GardenMemories.memories.Length)return "Đến gần người hóa mộc.";var memory=GardenMemories.memories[index];if(WebMath.Hypot(Position.x-memory.x,Position.z-memory.z)>4)return "Đến gần người hóa mộc.";var heard=new HashSet<int>(State.petrified??Array.Empty<int>());if(heard.Contains(index))return "Ký ức này đã được nghe.";if(!Bag.Pay(new[]{new Ingredient{id="lam_sap",count=1}}))return "Cần 1 Nhựa Lam để tưới rễ.";heard.Add(index);State.petrified=new List<int>(heard).ToArray();gardenEffects?.Present(World.Exact.RealmArtTime);if(heard.Count==5)CompleteStorySide("side:petrified");Save();return memory.text;}
 bool OpenPetrifiedGarden(){if(NearbyPetrified()<0)return false;motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}
 void DrawPetrifiedGarden(){int i=NearbyPetrified();if(i<0)return;var memory=GardenMemories.memories[i];GUILayout.Label("Người Hóa Mộc · "+State.petrified.Length+"/5",title);bool heard=Array.IndexOf(State.petrified,i)>=0;if(heard){GUILayout.Label(memory.title,title);GUILayout.Label(memory.text,label);}else{GUILayout.Label("Một bóng người đã bén rễ. Nhựa Lam có thể đánh thức ký ức còn nằm trong gỗ.",label);if(GUILayout.Button("Tưới rễ · 1 Nhựa Lam"))Say(WaterPetrified(i));}}
 void DrawKnownGardenMemories(){foreach(int i in State.petrified??Array.Empty<int>())if(i>=0&&i<GardenMemories.memories.Length){GUILayout.Label(GardenMemories.memories[i].title,title);GUILayout.Label(GardenMemories.memories[i].text,label);}}
 }
}
