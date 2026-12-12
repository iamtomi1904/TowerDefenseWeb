using System;using System.IO;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public sealed class BuildingRedraw {public string sourceMap,map;public bool mirrorX;public float width,depth,imageHeight;public float[] corner,left,right;}
 [Serializable] public sealed class BuildingRedrawList {public BuildingRedraw[] entries;}
 public static class BuildingRedraws {
  static BuildingRedrawList definitions;
  public static BuildingRedraw Find(string sourceMap,float width,float depth) {
   if(definitions==null)definitions=File.Exists(Path.Combine(Content.Root,"building-redraws.json"))?Content.Json<BuildingRedrawList>("building-redraws.json"):new BuildingRedrawList{entries=Array.Empty<BuildingRedraw>()};
   foreach(var entry in definitions.entries)if(entry.sourceMap==sourceMap&&Mathf.Abs(entry.width-width)<.001f&&Mathf.Abs(entry.depth-depth)<.001f) {
    if(entry.corner==null||entry.corner.Length!=2||entry.imageHeight<=0||!Content.Texture(entry.map))throw new InvalidOperationException("Invalid calibrated building redraw "+sourceMap);
    return entry;
   }
   return null;
  }
 }
}
