using System;
namespace Fixcel25D{
 [Serializable]public sealed class RootMuralSave{public int version=1;public bool solved;public bool[] lit=new bool[3];public int resinReadyDay;}
 public sealed class SourceRootMural{
  public readonly CavePoint[] Points;public readonly bool[] Lit=new bool[3];public bool Solved{get;private set;}public int ResinReadyDay{get;private set;}public int Held{get;private set;}=-1;public double Progress{get;private set;}
  public SourceRootMural(SourceCaveLayout layout){Points=layout.DeepPoints();}
  int Near(double x,double z){for(int i=0;i<Points.Length;i++)if(WebMath.Hypot(Points[i].x-x,Points[i].z-z)<3)return i;return -1;}
  public CircleResult Begin(double x,double z){int i=Near(x,z);if(i<0||i>2)return new CircleResult{message="Tìm ba nấm rễ trong hang."};if(Lit[i])return new CircleResult{message=Solved?"Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.":"Nấm này đã sáng."};Held=i;Progress=0;return new CircleResult{accepted=true,message="Giữ G trong hai giây bên nấm để truyền Tàn Lửa."};}
  public CircleResult Tick(double dt,double x,double z,bool ember,bool meadowInsight=false){if(Held<0)return null;if(Near(x,z)!=Held){Release();return null;}if(dt==0)return null;Progress+=dt*(meadowInsight?1.1:1);if(Progress<2)return null;int i=Held;Release();if(!ember)return new CircleResult{message="Cần mang Tàn Lửa."};Lit[i]=true;Solved=Array.TrueForAll(Lit,v=>v);return new CircleResult{accepted=true,solved=Solved?"mural":null,message=Solved?"Bích họa hiện rõ: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.":"Nút rễ sáng lên."};}
  public bool TakeResin(double x,double z,int day){if(Near(x,z)!=3||day<ResinReadyDay)return false;ResinReadyDay=day+1;return true;}
  public void Release(){Held=-1;Progress=0;}public bool Reset(){if(Solved)return false;Array.Clear(Lit,0,3);Release();return true;}
  public RootMuralSave Snapshot()=>new RootMuralSave{solved=Solved,lit=(bool[])Lit.Clone(),resinReadyDay=ResinReadyDay};
  public void Restore(RootMuralSave save){Release();Array.Clear(Lit,0,3);Solved=false;ResinReadyDay=0;if(save==null||save.version!=1)return;if(save.lit?.Length==3)Array.Copy(save.lit,Lit,3);Solved=save.solved;if(Solved)for(int i=0;i<3;i++)Lit[i]=true;if(save.resinReadyDay>=0)ResinReadyDay=save.resinReadyDay;}
 }
}
