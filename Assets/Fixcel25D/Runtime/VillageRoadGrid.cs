using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable] public struct RoadPoint {public double x,y,z;}
 [Serializable] public sealed class VillageRoadData {public RoadPoint[] points;public NpcLabelSource[] npcs;}
 // town-infrastructure.ts RoadGrid: nearby cells, strict height and radius bounds.
 public sealed class VillageRoadGrid {
  readonly Dictionary<(int,int),List<RoadPoint>> cells=new Dictionary<(int,int),List<RoadPoint>>();
  public void Clear()=>cells.Clear();
  public void Add(IEnumerable<RoadPoint> points){foreach(var p in points){var key=((int)Math.Floor(p.x),(int)Math.Floor(p.z));if(!cells.TryGetValue(key,out var cell))cells[key]=cell=new List<RoadPoint>();cell.Add(p);}}
  public bool Contains(double x,double y,double z){for(int dx=-1;dx<=1;dx++)for(int dz=-1;dz<=1;dz++)if(cells.TryGetValue(((int)Math.Floor(x)+dx,(int)Math.Floor(z)+dz),out var cell))foreach(var q in cell){double a=q.x-x,b=q.z-z;if(Math.Abs(q.y-y)<.4&&WebMath.Hypot(a,b)<.85)return true;}return false;}
 }
}
