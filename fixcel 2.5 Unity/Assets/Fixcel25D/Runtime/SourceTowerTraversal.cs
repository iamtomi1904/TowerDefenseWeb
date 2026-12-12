using System;
namespace Fixcel25D {
 [Serializable] public sealed class TowerTread {public double x,z,width,depth,rise,angle;public bool summit;}
 [Serializable] public sealed class TowerTraversalData {public double x,z,height;public TowerTread[] steps;}
 // Shares the authored tread route; guards walking edges while allowing deliberate jumps.
 public sealed class SourceTowerTraversal {
  public readonly TowerTraversalData Data;public SourceTowerTraversal(TowerTraversalData data){Data=data;}
  public double? Height(double x,double z,double ground){var d=Data;if(WebMath.Hypot(x-d.x,z-d.z)>11)return null;var deck=d.steps[d.steps.Length-1];if(Math.Abs(x-deck.x)<=deck.width/2&&Math.Abs(z-deck.z)<=deck.depth/2)return ground+d.height;double closest=double.PositiveInfinity;double? rise=null;
   for(int i=1;i<d.steps.Length;i++){var a=d.steps[i-1];var b=d.steps[i];double dx=b.x-a.x,dz=b.z-a.z,den=dx*dx+dz*dz,t=Math.Max(0,Math.Min(1,((x-a.x)*dx+(z-a.z)*dz)/(den==0?1:den))),distance=WebMath.Hypot(x-a.x-t*dx,z-a.z-t*dz);if(distance<=1.55&&distance<closest){closest=distance;rise=a.rise+(b.rise-a.rise)*t;}}
   return rise.HasValue?ground+rise.Value:(double?)null;
  }
  public NavPoint SafeMove(MotionPoint from,NavPoint to,double ground){var d=Data;if(WebMath.Hypot(from.x-d.x,from.z-d.z)>10||from.y<ground+.65)return to;var current=Height(from.x,from.z,ground);if(!current.HasValue||Math.Abs(current.Value-from.y)>.65)return to;bool Safe(NavPoint p){var h=Height(p.x,p.z,ground);return h.HasValue&&h.Value>=from.y-.48&&h.Value<=from.y+.48;}if(Safe(to))return to;var x=new NavPoint(to.x,from.z);if(Safe(x))return x;var z=new NavPoint(from.x,to.z);return Safe(z)?z:new NavPoint(from.x,from.z);}
 }
}
