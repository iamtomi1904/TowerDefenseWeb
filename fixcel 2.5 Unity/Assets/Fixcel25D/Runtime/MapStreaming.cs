using System;
namespace Fixcel25D {
 // Direct port of openworld/streaming.ts; world units remain unchanged.
 public static class MapStreaming {
  public static double MaxZoom(double aspect,bool low=false)=>Math.Min(low?16:20,(low?3:4)*28/Factor(aspect));
  static double Factor(double aspect)=>1.15*Math.Max(2,aspect);
  public static int Radius(double zoom,double aspect,bool low=false)=>Math.Min(low?3:4,Math.Max(2,(int)Math.Ceiling(Math.Min(zoom,MaxZoom(aspect,low))*Factor(aspect)/28)+1));
 }
}
