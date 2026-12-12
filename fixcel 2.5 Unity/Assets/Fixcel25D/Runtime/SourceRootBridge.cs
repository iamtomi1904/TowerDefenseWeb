using System;
namespace Fixcel25D {
 [Serializable]public sealed class BridgePoint{public double x,y,z;public BridgePoint(){}public BridgePoint(double x,double y,double z){this.x=x;this.y=y;this.z=z;}public BridgePoint Copy()=>new BridgePoint(x,y,z);}
 [Serializable]public sealed class RootBridgeSave{public BridgePoint from,to;public double remaining;public bool followsBanks;public RootBridgeSave Copy()=>new RootBridgeSave{from=from.Copy(),to=to.Copy(),remaining=remaining,followsBanks=followsBanks};}
 public sealed class SourceRootBridge {
  public RootBridgeSave State{get;private set;}
  public void Cast(BridgePoint from,BridgePoint target){State=new RootBridgeSave{from=from.Copy(),to=target.Copy(),remaining=20,followsBanks=true};}
  public void Tick(double dt){if(State==null)return;State.remaining-=dt;if(State.remaining<=0)State=null;}
  public double? Platform(double x,double z,double ground){if(State==null)return null;var a=State.from;var b=State.to;double dx=b.x-a.x,dz=b.z-a.z,t=Math.Max(0,Math.Min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));return WebMath.Hypot(x-a.x-dx*t,z-a.z-dz*t)<1.1?Math.Max(ground,State.followsBanks?a.y+(b.y-a.y)*t:a.y):(double?)null;}
  public RootBridgeSave Snapshot()=>State?.Copy();
  static bool Valid(BridgePoint p)=>p!=null&&Finite(p.x)&&Finite(p.y)&&Finite(p.z)&&Math.Abs(p.x)<1e6&&Math.Abs(p.y)<1e6&&Math.Abs(p.z)<1e6;
  static bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n);
  public void Restore(RootBridgeSave s){State=null;if(s!=null&&Valid(s.from)&&Valid(s.to)&&Finite(s.remaining)&&s.remaining>0&&s.remaining<=20&&WebMath.Hypot(s.to.x-s.from.x,s.to.z-s.from.z)<=12.1){double length=WebMath.Hypot(s.to.x-s.from.x,s.to.z-s.from.z);if(s.followsBanks&&(length<RootBridgePlacement.MinLength||length>RootBridgePlacement.MaxLength+.000001||Math.Abs(s.to.y-s.from.y)/length>RootBridgePlacement.MaxSlope))return;State=s.Copy();}}
 }
}
