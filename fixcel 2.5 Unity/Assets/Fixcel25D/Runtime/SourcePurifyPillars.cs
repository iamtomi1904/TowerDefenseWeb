using System;
namespace Fixcel25D{
 [Serializable]public sealed class PurifySave{public int version=1;public bool solved;public bool[] burned=new bool[3],lit=new bool[3];}
 public sealed class SourcePurifyPillars{
  public readonly bool[] Burned=new bool[3],Lit=new bool[3];public bool Solved{get;private set;}
  public CircleResult Burn(int i,bool fire){if(i<0||i>2)return new CircleResult{message="Không có cột này."};if(Burned[i])return new CircleResult{message="Rễ trên cột này đã cháy."};if(!fire)return new CircleResult{message="Đốt rễ bằng đuốc đang cháy hoặc Ánh Lam."};Burned[i]=true;return new CircleResult{accepted=true,message="Rễ đen co lại, lộ chén thanh tẩy."};}
  public CircleResult Offer(int i,Func<bool> pay){if(i<0||i>2||!Burned[i])return new CircleResult{message="Cần đốt rễ đen trước."};if(Lit[i])return new CircleResult{message="Cột đã được thanh tẩy."};if(!pay())return new CircleResult{message="Cần 1 Nhựa Lam."};Lit[i]=true;bool all=Array.TrueForAll(Lit,v=>v);if(all&&Solved)return new CircleResult{message="Dấu ấn này đã thức dậy.",ambush=2};Solved=all;return new CircleResult{accepted=true,solved=all?"purify":null,ambush=2,message=all?"Ba cột sáng. Hồ nhựa rút xuống, Vua Slime Mục thức dậy.":"Cột thanh tẩy sáng lam. Hai slime bùn xuất hiện."};}
  public bool Reset(){if(Solved)return false;Array.Clear(Burned,0,3);Array.Clear(Lit,0,3);return true;}
  public PurifySave Snapshot()=>new PurifySave{solved=Solved,burned=(bool[])Burned.Clone(),lit=(bool[])Lit.Clone()};
  public void Restore(PurifySave save){Array.Clear(Burned,0,3);Array.Clear(Lit,0,3);Solved=false;if(save?.version!=1)return;if(save.burned?.Length==3)Array.Copy(save.burned,Burned,3);if(save.lit?.Length==3)Array.Copy(save.lit,Lit,3);Solved=save.solved;if(Solved)for(int i=0;i<3;i++)Burned[i]=Lit[i]=true;}
 }
}
