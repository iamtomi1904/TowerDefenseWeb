using System;using System.IO;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public sealed class BuildingWindowRegion {public string map,sha256;public float[] rects;}
 [Serializable] public sealed class BuildingWindowRegionList {public BuildingWindowRegion[] entries;}
 public static class BuildingWindowRegions {
  static BuildingWindowRegionList data;
  public static BuildingWindowRegion Find(string map){if(data==null)data=File.Exists(Path.Combine(Content.Root,"building-window-regions.json"))?Content.Json<BuildingWindowRegionList>("building-window-regions.json"):new BuildingWindowRegionList{entries=Array.Empty<BuildingWindowRegion>()};foreach(var entry in data.entries)if(entry.map==map)return entry;return null;}
  public static void Apply(Material material,string map){if(!material.HasProperty("_BuildingWindowRegionsEnabled"))return;var entry=Find(map);if(entry!=null&&(entry.rects==null||entry.rects.Length==0||entry.rects.Length%4!=0||entry.rects.Length>128))throw new InvalidOperationException("Invalid authored window regions "+map);material.SetFloat("_BuildingWindowRegionsEnabled",entry==null?0:1);material.SetFloat("_BuildingWindowRegionCount",entry==null?0:entry.rects.Length/4);if(entry==null)return;if(entry.rects==null||entry.rects.Length==0||entry.rects.Length%4!=0||entry.rects.Length>128)throw new InvalidOperationException("Invalid authored window regions "+map);
   var rects=new Vector4[32];for(int i=0;i<entry.rects.Length/4;i++){int j=i*4;var r=new Vector4(entry.rects[j],entry.rects[j+1],entry.rects[j+2],entry.rects[j+3]);if(r.x<0||r.y<0||r.z>1||r.w>1||r.x>=r.z||r.y>=r.w)throw new InvalidOperationException("Window region outside image "+map);rects[i]=r;}material.SetVectorArray("_BuildingWindowRegions",rects);
  }
 }
}
