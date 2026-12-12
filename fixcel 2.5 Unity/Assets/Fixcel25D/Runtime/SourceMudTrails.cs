using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class MudPatch {public double x,y,z,remaining;}
 public sealed class SourceMudTrails {
  public readonly List<MudPatch> Patches=new List<MudPatch>();
  public void Deposit(double x,double y,double z){if(Patches.Exists(a=>WebMath.Hypot(a.x-x,a.z-z)<1.2&&Math.Abs(a.y-y)<.4))return;if(Patches.Count>=96)Patches.RemoveAt(0);Patches.Add(new MudPatch{x=x,y=y,z=z,remaining=6});}
  public bool Tick(double dt,double x,double y,double z){for(int i=Patches.Count-1;i>=0;i--){Patches[i].remaining-=dt;if(Patches[i].remaining<=0)Patches.RemoveAt(i);}return Patches.Exists(a=>WebMath.Hypot(a.x-x,a.z-z)<.9&&Math.Abs(a.y-y)<.65);}
  public MudPatch[] Snapshot()=>Patches.ConvertAll(p=>new MudPatch{x=p.x,y=p.y,z=p.z,remaining=p.remaining}).ToArray();
  public void Restore(MudPatch[] patches){Patches.Clear();if(patches==null)return;for(int i=Math.Max(0,patches.Length-96);i<patches.Length;i++){var p=patches[i];if(p!=null&&double.IsFinite(p.x)&&double.IsFinite(p.y)&&double.IsFinite(p.z)&&double.IsFinite(p.remaining)&&Math.Max(Math.Abs(p.x),Math.Max(Math.Abs(p.y),Math.Abs(p.z)))<1e6&&p.remaining>0&&p.remaining<=6)Patches.Add(new MudPatch{x=p.x,y=p.y,z=p.z,remaining=p.remaining});}}
 }
}
