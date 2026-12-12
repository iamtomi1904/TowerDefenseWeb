using System;
namespace Fixcel25D {
 [Serializable]public sealed class MirrorSave{public int version=1;public double step;public double seen;public bool solved;}
 public sealed class SourceLakeMirror {
  public static readonly double[,] Stones={{-228,76},{-236,76},{-244,80},{-252,84}},Shore={{-218,86},{-214,89}};
  public int Step{get;private set;}public double Seen{get;private set;}public bool Solved{get;private set;}
  public CircleResult Look(bool night,bool sight){if(!night&&!sight)return new CircleResult{message="Mặt gương chỉ hiện đá bước vào ban đêm hoặc dưới Mắt Mạch."};Seen=60;return new CircleResult{accepted=true,message="Bốn đá bước hiện trong 60 giây. Hãy đi theo ánh phản chiếu."};}
  public CircleResult Walk(int index){if(Solved||Seen<=0)return new CircleResult{message="Cần nhìn mặt gương trước."};if(index!=Step)return new CircleResult{message="Đá bước tiếp theo vẫn nằm dưới mặt gương."};Step++;if(Step==4){Solved=true;return new CircleResult{accepted=true,solved="mirror",message="Bọt nước dâng lên. Lươn Chúa đang trồi khỏi đáy hồ."};}return new CircleResult{accepted=true,message="Ánh phản chiếu giữ bước chân · "+Step+"/4."};}
  public void Tick(double dt){if(double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;Seen=Math.Max(0,Seen-dt);if(Seen==0&&!Solved)Step=0;}
  public bool Reset(){if(Solved)return false;Seen=0;Step=0;return true;}
  public double? Platform(double x,double z,double ground,double water){if(Math.Abs(x+173)<=5&&Math.Abs(z-80)<=1.45)return Math.Max(ground,.14);for(int i=0;i<2;i++)if(WebMath.Hypot(x-Shore[i,0],z-Shore[i,1])<2.7)return Math.Max(ground,water+.15);if(Seen>0)for(int i=0;i<4;i++)if(WebMath.Hypot(x-Stones[i,0],z-Stones[i,1])<2.7)return Math.Max(ground,water+.15);return null;}
  public MirrorSave Snapshot()=>new MirrorSave{step=Step,seen=Seen,solved=Solved};
  public void Restore(MirrorSave s){if(s?.version!=1)return;Step=s.step>=0&&s.step<=4&&s.step==Math.Floor(s.step)?(int)s.step:0;Seen=double.IsNaN(s.seen)||double.IsInfinity(s.seen)?0:Math.Max(0,Math.Min(60,s.seen));Solved=s.solved;}
 }
}
