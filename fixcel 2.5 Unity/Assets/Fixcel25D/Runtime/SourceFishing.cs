using System;using System.Text.RegularExpressions;
namespace Fixcel25D {
 [Serializable]public sealed class FishingPoint {public double x,y,z;public FishingPoint Copy()=>(FishingPoint)MemberwiseClone();}
 [Serializable]public sealed class FishingCast {public string target,weapon,phase;public FishingPoint origin,point;public double remaining;public FishingCast Copy()=>new FishingCast{target=target,weapon=weapon,phase=phase,origin=origin.Copy(),point=point.Copy(),remaining=remaining};}
 [Serializable]public sealed class FishingSave {public long counter;public FishingCast cast;}
 public sealed class SourceFishing {
  public FishingCast Cast{get;private set;}public long Counter{get;private set;}
  public bool Start(int seed,string target,string weapon,FishingPoint origin,FishingPoint point,double quality=1){if(Cast!=null)return false;var rng=new ForestRandom(unchecked(seed^(int)(++Counter*91573)));Cast=new FishingCast{target=target,weapon=weapon,origin=origin.Copy(),point=point.Copy(),phase="wait",remaining=(3+rng.Next()*5)/Math.Max(1,Math.Min(1.5,quality))};return true;}
  public string Step(double dt,bool valid){if(Cast==null||!Finite(dt)||dt<=0)return null;if(!valid){Cast=null;return "escaped";}Cast.remaining-=dt;if(Cast.remaining>0)return null;if(Cast.phase=="wait"){Cast.phase="bite";Cast.remaining=2.2;return "bite";}Cast=null;return "escaped";}
  public string Reel(){if(Cast?.phase!="bite")return null;string id=Cast.target;Cast=null;return id;}
  public void Cancel(){Cast=null;}
  public FishingSave Snapshot()=>new FishingSave{counter=Counter,cast=Cast?.Copy()};
  static bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n);
  static bool PointValid(FishingPoint p)=>p!=null&&Finite(p.x)&&Finite(p.y)&&Finite(p.z)&&Math.Abs(p.x)<1e6&&Math.Abs(p.y)<1e6&&Math.Abs(p.z)<1e6;
  public void Restore(FishingSave saved){if(saved==null)return;if(saved.counter>=0&&saved.counter<100000000)Counter=saved.counter;var c=saved.cast;if(c!=null&&Regex.IsMatch(c.target??"",@"^animal:-?\d+:-?\d+$")&&Regex.IsMatch(c.weapon??"",@"^gear-\d+$")&&(c.phase=="wait"||c.phase=="bite")&&Finite(c.remaining)&&c.remaining>0&&c.remaining<=8&&PointValid(c.origin)&&PointValid(c.point)&&WebMath.Hypot(c.origin.x-c.point.x,c.origin.z-c.point.z)<=12)Cast=c.Copy();}
 }
}
