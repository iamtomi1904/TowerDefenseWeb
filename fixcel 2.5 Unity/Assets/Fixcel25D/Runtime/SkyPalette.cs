using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public class SkyKey{public double h,sunI,hemiI;public double[] top,bottom,fog,sun;}
 [Serializable] public class SkyDefinition{public float[] stars;public double[] starColor;public float starSize;public double[] nightTint;public int daySeconds;public SkyKey[] keys;public float[] positions;public int[] triangles;}
 public sealed class SkyPalette {
  public readonly SkyDefinition Definition=Content.Json<SkyDefinition>("sky.json");
  public SkyKey At(double hour){double h=((hour%24)+24)%24;int i=0;while(i<Definition.keys.Length&&Definition.keys[i].h<=h)i++;var a=Definition.keys[Math.Max(0,i-1)];var b=Definition.keys[i%Definition.keys.Length];double t=(h-a.h)/((i==Definition.keys.Length?24:b.h)-a.h);double[] Mix(double[] x,double[] y)=>new[]{x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t};return new SkyKey{h=h,top=Mix(a.top,b.top),bottom=Mix(a.bottom,b.bottom),fog=Mix(a.fog,b.fog),sun=Mix(a.sun,b.sun),sunI=a.sunI+(b.sunI-a.sunI)*t,hemiI=a.hemiI+(b.hemiI-a.hemiI)*t};}
  public static double Quantize(double linear){double s=linear<=.0031308?linear*12.92:1.055*Math.Pow(linear,.41666)-.055;s=Math.Floor(Math.Max(0,Math.Min(1,s))*255+.5)/255;return s<.04045?s*.0773993808:Math.Pow(s*.9478672986+.0521327014,2.4);}
  public static Color ColorOf(double[] c,bool quantized=false)=>new Color((float)(quantized?Quantize(c[0]):c[0]),(float)(quantized?Quantize(c[1]):c[1]),(float)(quantized?Quantize(c[2]):c[2]),1);
 }
 public sealed class WorldClock {
  public const double DaySeconds=1200;
  public static float ValidRate(float value)=>value==.5f||value==2f?value:1f;
  double elapsed;
  public WorldClock(int day,double hour){elapsed=((Math.Max(1,day)-1)*24+hour-8)/24*DaySeconds;}
  public static WorldClock Restore(WorldSave save){var clock=new WorldClock(save.day,save.hour);if(!double.IsNaN(save.elapsed)&&!double.IsInfinity(save.elapsed)&&save.elapsed>=0&&save.elapsed<=1e10){double hours=8+save.elapsed/DaySeconds*24;if(1+(int)Math.Floor(hours/24)==save.day&&Math.Abs(hours%24-save.hour)<.00001)clock.elapsed=save.elapsed;}return clock;}
  double Hours=>8+elapsed/DaySeconds*24;
  public int Day=>1+(int)Math.Floor(Hours/24);public double Hour=>Hours%24;public double Elapsed=>elapsed;
  public void SetTime(int day,double hour){elapsed=((Math.Max(1,day)-1)*24+((hour%24)+24)%24-8)/24*DaySeconds;}
  public void Advance(double dt){elapsed+=Math.Max(0,dt);}
  public void Capture(WorldSave save){save.elapsed=elapsed;save.day=Day;save.hour=(float)Hour;}
 }
}
