using System;
namespace Fixcel25D{
 [Serializable]public sealed class GateAnchor{public string id;public double x,z;}
 public static class SourceGate{public static CavePoint Destination(double x,double z,GateAnchor[] activated)=>Destination(x,z,activated,out _);
 public static CavePoint Destination(double x,double z,GateAnchor[] activated,out string anchorId){
  anchorId=null;
  double tx=0,tz=3.5,best=WebMath.Hypot(x,z-3.5);foreach(var p in activated??Array.Empty<GateAnchor>()){if(p==null||double.IsNaN(p.x)||double.IsInfinity(p.x)||double.IsNaN(p.z)||double.IsInfinity(p.z)||Math.Abs(p.x)>=1e6||Math.Abs(p.z)>=1e6)continue;double d=WebMath.Hypot(p.x-x,p.z-z);if(d<best){anchorId=p.id;best=d;tx=p.x;tz=p.z;}}return new CavePoint(tx,tz+3);}}
}
