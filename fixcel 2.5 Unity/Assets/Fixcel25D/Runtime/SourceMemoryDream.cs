using System;using System.Collections.Generic;
namespace Fixcel25D{
 [Serializable]public sealed class MemoryDreamSave{public bool active;public double remaining;public int[] visited=Array.Empty<int>();public double[] local=new double[2],returned=new double[2];}
 public sealed class SourceMemoryDream{
  public static readonly double[,] Relics={{-12,-8},{12,-8},{0,-22}};public MemoryDreamSave State{get;private set;}=new MemoryDreamSave();public Action<bool> Left;
  public static bool Walkable(double x,double z){if(Math.Abs(x)<3&&z>-26&&z<17||Math.Abs(z+8)<3&&Math.Abs(x)<18)return true;for(int i=0;i<3;i++)if(Math.Abs(x-Relics[i,0])<5&&Math.Abs(z-Relics[i,1])<5)return true;return false;}
  public static bool FullMoon(int day,double hour){int night=hour<5?Math.Max(0,day-1):day;return (hour>=19||hour<5)&&((Math.Max(1,night)-1)/2)%4==3;}
  public string Enter(double x,double z,int day,double hour,bool unavailable,bool circle,int shards,bool completed){if(WebMath.Hypot(x+18,z+172)>5)return "Cần đứng cạnh Bàn Hội Đồng.";if(unavailable)return "Chỉ đặt Mảnh Ấn tại bàn đá ngoài rừng.";if(!circle||shards<3)return "Bàn đá cần thức dậy và đủ ba Mảnh Ấn.";if(completed)return "Đường Rễ Sáng đã hiện về phía Cây Mẹ.";if(!FullMoon(day,hour))return "Đặt các mảnh vào một đêm trăng tròn (ngày 7–8 của chu kỳ).";State=new MemoryDreamSave{active=true,remaining=120,visited=Array.Empty<int>(),local=new[]{0d,12d},returned=new[]{x,z}};return "Bạn bước vào ký ức Lam Ấn · tìm ba dấu tích trong hai phút.";}
  public int Interact(double x,double z){if(!State.active)return -2;for(int i=0;i<3;i++)if(WebMath.Hypot(x-Relics[i,0],z-Relics[i,1])<4){var list=new List<int>(State.visited);if(!list.Contains(i))list.Add(i);State.visited=list.ToArray();if(list.Count==3)Leave(true);return i;}if(WebMath.Hypot(x,z-12)<4)Leave(false);return -1;}
  public void Tick(double dt,double x,double z){if(!State.active||!double.IsFinite(dt)||dt<=0)return;State.local=new[]{x,z};State.remaining=Math.Max(0,State.remaining-dt);if(State.remaining==0)Leave(false);}
  public void Leave(bool completed){if(!State.active)return;State.active=false;Left?.Invoke(completed);}
  public MemoryDreamSave Snapshot()=>new MemoryDreamSave{active=State.active,remaining=State.remaining,visited=(int[])State.visited.Clone(),local=(double[])State.local.Clone(),returned=(double[])State.returned.Clone()};
  public void Restore(MemoryDreamSave s){State=new MemoryDreamSave();if(s==null||!Valid(s.local)||!Valid(s.returned))return;var visited=new List<int>();foreach(int i in s.visited??Array.Empty<int>())if(i>=0&&i<3&&!visited.Contains(i))visited.Add(i);State=new MemoryDreamSave{active=s.active,remaining=double.IsFinite(s.remaining)?Math.Max(0,Math.Min(120,s.remaining)):0,visited=visited.ToArray(),local=(double[])s.local.Clone(),returned=(double[])s.returned.Clone()};}
  static bool Valid(double[] p)=>p!=null&&p.Length==2&&Array.TrueForAll(p,x=>double.IsFinite(x)&&Math.Abs(x)<1e6);
 }
}
