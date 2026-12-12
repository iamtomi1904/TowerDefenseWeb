using System;
namespace Fixcel25D {public static class SourceFallsAccess {
 public static bool Landing(double x,double z)=>Math.Abs(x-348)<1.8&&z>=-233.5&&z<=-231;
 public static bool Pocket(double x,double z)=>Math.Abs(x-348)<2.1&&z>=-237.4&&z<-234;
 public static double? Floor(double x,double z,double ground,double water,double hour,bool activated){if(activated&&Landing(x,z))return Math.Max(ground,water+.15);if(!FallsEffectState.Reversed(hour)||Math.Abs(x-348)>=2.1||z<-237.4||z>-230)return null;return Math.Max(ground,water+.15);}
}}
