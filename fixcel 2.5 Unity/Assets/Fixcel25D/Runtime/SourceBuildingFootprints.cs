using System;
namespace Fixcel25D{
 [Serializable]public sealed class BuildingFootprint{public string kind;public int rotation;public double width,depth,bodyWidth,bodyDepth;}
 [Serializable]public sealed class BuildingFootprints{public BuildingFootprint[] entries;}
 public static class SourceBuildingFootprints{
  static BuildingFootprints data;
  public static BuildingFootprint Get(string kind,int rotation=0){data??=Content.Json<BuildingFootprints>("building-footprints.json");return Array.Find(data.entries,e=>e.kind==kind&&e.rotation==((rotation%4+4)%4))??new BuildingFootprint{kind=kind,width=3,depth=3,bodyWidth=3,bodyDepth=3};}
  public static bool Overlap(double ax,double ay,double az,BuildingFootprint a,double bx,double by,double bz,BuildingFootprint b)=>Math.Abs(ay-by)<1&&Math.Abs(ax-bx)<(a.width+b.width)/2&&Math.Abs(az-bz)<(a.depth+b.depth)/2;
 }
}
