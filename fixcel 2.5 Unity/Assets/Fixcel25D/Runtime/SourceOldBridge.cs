using System;
namespace Fixcel25D {public static class SourceOldBridge {
 public const double X=142,Z=-19,HalfWidth=2,HalfLength=9,Deck=1.7,Approach=3,BrokenGap=4.5;
 public static bool NearEnd(double x,double z)=>WebMath.Hypot(x-X,Math.Abs(z-Z)-HalfLength)<=5;
 public static double? Height(double x,double z,double ground,bool repaired,Func<double,double,double> groundAt){double along=z-Z,distance=Math.Abs(along);if(Math.Abs(x-X)>HalfWidth||!repaired&&distance<BrokenGap)return null;if(distance<=HalfLength){double deck=Math.Max(ground,Deck);if(groundAt!=null){double start=Math.Floor(z)-2;for(double sample=start;sample<=start+5;sample++)deck=Math.Max(deck,groundAt(x,sample)-.42*Math.Abs(z-sample));}return deck;}if(groundAt==null||distance>HalfLength+Approach)return null;double end=Z+Math.Sign(along)*HalfLength,rampStart=Math.Max(Deck,groundAt(x,end)),rampEnd=groundAt(x,end+Math.Sign(along)*Approach),t=(distance-HalfLength)/Approach;return Math.Max(ground,rampStart+(rampEnd-rampStart)*t);}
}}
