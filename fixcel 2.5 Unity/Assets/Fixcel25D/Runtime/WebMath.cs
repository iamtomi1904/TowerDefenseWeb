using System;
namespace Fixcel25D {
 public static class WebMath {
  // Math.hypot normalizes before squaring; direct sqrt(x*x+z*z) changes boundary decisions.
  public static double Hypot(double x,double z){x=Math.Abs(x);z=Math.Abs(z);double max=Math.Max(x,z);if(double.IsInfinity(x)||double.IsInfinity(z))return double.PositiveInfinity;if(double.IsNaN(max))return double.NaN;if(max==0)return 0;x/=max;z/=max;return Math.Sqrt(x*x+z*z)*max;}
 }
}
