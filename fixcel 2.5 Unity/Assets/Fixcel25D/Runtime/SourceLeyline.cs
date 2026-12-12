using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class LeylineData {public int seed,count;public float[] lines,decalPositions,decalUV;public double[] route;}
 [Serializable]public sealed class LeyAwakeningSave {public int version=1;public int[] nights=Array.Empty<int>();}
 public sealed class SourceLeyline {
  static readonly double[] Intensities={.42,.7,1,.7};public readonly LeylineData Data;readonly HashSet<int> nights=new HashSet<int>();public SourceLeyline(LeylineData data){Data=data;}
  public static int NightKey(int day,double hour)=>hour<5?Math.Max(0,day-1):day;
  public bool Awakening(int day,double hour)=>(hour>=19||hour<5)&&nights.Contains(NightKey(day,hour));
  public static bool Visible(bool ember,double hour,bool sight,bool awakening)=>awakening||ember&&(hour>=19||hour<6||sight);
  public void Record(int day,double hour)=>nights.Add(NightKey(day,hour));
  public void Sample(double time,bool awakening,float[] positions,float[] colors){int length=Data.route.Length/3-1;for(int i=0;i<Data.count;i++){double along=(i*6+time*(awakening?5:3))%length;int j=(int)Math.Floor(along);double t=along-j;positions[i*3]=(float)(Data.route[j*3]+(Data.route[(j+1)*3]-Data.route[j*3])*t);positions[i*3+1]=(float)Math.Max(Data.route[j*3+1],Data.route[(j+1)*3+1]);positions[i*3+2]=(float)(Data.route[j*3+2]+(Data.route[(j+1)*3+2]-Data.route[j*3+2])*t);double intensity=Intensities[((int)Math.Floor(time*8)+i)%4];colors[i*3]=(float)(.48*intensity);colors[i*3+1]=(float)(.93*intensity);colors[i*3+2]=(float)intensity;}}
  public LeyAwakeningSave Snapshot()=>new LeyAwakeningSave{nights=new List<int>(nights).ToArray()};
  public void Restore(LeyAwakeningSave save){if(save?.version!=1)return;nights.Clear();foreach(int n in save.nights??Array.Empty<int>())if(n>=0&&n<=10000000&&nights.Count<2048)nights.Add(n);}
 }
}
