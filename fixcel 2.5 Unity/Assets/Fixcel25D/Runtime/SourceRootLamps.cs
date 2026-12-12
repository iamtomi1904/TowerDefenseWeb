using System;
namespace Fixcel25D{
 [Serializable]public sealed class RootLampsSave{public int version=1;public bool solved;public bool[] lit=new bool[3];}
 public sealed class SourceRootLamps{
 public static readonly double[,] Points={{-12,-556},{12,-556},{0,-580}};public bool[] Lit{get;private set;}=new bool[3];public bool Solved{get;private set;}public int Index{get;private set;}=-1;public double Seconds{get;private set;}public int Count=>Array.FindAll(Lit,x=>x).Length;public double Remaining=>Index<0?0:Math.Max(0,3-Seconds);
 public CircleResult Tick(double dt,double x,double z,bool outside,bool light,bool dream){if(!double.IsFinite(dt)||dt<=0)return null;int index=-1;if(outside&&light&&dream)for(int i=0;i<3;i++)if(!Lit[i]&&WebMath.Hypot(x-Points[i,0],z-Points[i,1])<4){index=i;break;}if(index!=Index||index<0){Seconds=0;Index=index;}if(index<0)return null;Seconds+=dt;if(Seconds<3-1e-6)return null;Lit[index]=true;Seconds=0;Index=-1;Solved=Array.TrueForAll(Lit,v=>v);return new CircleResult{accepted=true,solved=Solved?"roots":null,message=Solved?"Ba Đèn Rễ xé tấm khiên lá. Thủ Hộ Rễ run lên.":"Đèn Rễ sáng · "+Count+"/3."};}
 public void Reset(){Index=-1;Seconds=0;if(!Solved)Array.Fill(Lit,false);}
 public RootLampsSave Snapshot()=>new RootLampsSave{solved=Solved,lit=(bool[])Lit.Clone()};
 public void Restore(RootLampsSave s){Lit=new bool[3];Solved=false;Index=-1;Seconds=0;if(s?.version!=1)return;Solved=s.solved;if(s.lit?.Length==3)Array.Copy(s.lit,Lit,3);if(Solved)Array.Fill(Lit,true);}
 }
}
