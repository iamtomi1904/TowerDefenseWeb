using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class MenhirPoint {public double x,z;}
 [Serializable]public sealed class CircleDefinitions {public int[] order;public string[] runes;public MenhirPoint[] points;}
 [Serializable]public sealed class CircleAmbush {public string id,variant="moss",state="roam";public double x,y,z,homeX,homeZ,hp=30,maxHp=30,timer=.5,flash,aimX,aimZ;public CircleAmbush Copy()=>(CircleAmbush)MemberwiseClone();}
 [Serializable]public sealed class CircleSave {public int version=1,cursor,ambushSerial;public double reset;public bool solved;public CircleAmbush[] ambushes;}
 [Serializable]public sealed class CircleResult {public bool accepted,wrong;public int ambush;public string solved,message;}
 public sealed class SourceStoneCircle {
  public readonly CircleDefinitions Definitions;public int Cursor,AmbushSerial;public double ResetRemaining,HarvestWait;public bool Solved;public readonly List<CircleAmbush> Ambushes=new List<CircleAmbush>();
  public SourceStoneCircle(CircleDefinitions definitions){Definitions=definitions;}
  public CircleResult Touch(int index){if(Solved)return new CircleResult{message="Bàn đá đã thức dậy."};if(ResetRemaining>0)return new CircleResult{message="Chờ vòng đá lắng xuống: "+Math.Ceiling(ResetRemaining)+" giây."};if(index!=Definitions.order[Cursor]){Cursor=0;ResetRemaining=3;return new CircleResult{accepted=true,wrong=true,ambush=2,message="Vòng đá tắt. Hai slime trồi lên ở rìa sân."};}Cursor++;if(Cursor==7){Solved=true;return new CircleResult{accepted=true,solved="circle",message="Bàn đá mở ba hốc lớn. Ấn Môn hiện ra."};}return new CircleResult{accepted=true,message="Rune sáng lam · "+Cursor+"/7."};}
  public bool Reset(){if(Solved)return false;Cursor=0;ResetRemaining=0;return true;}
  public void Tick(double dt){if(double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;ResetRemaining=Math.Max(0,ResetRemaining-dt);HarvestWait=Math.Max(0,HarvestWait-dt);}
  public int Nearby(double x,double z){for(int i=0;i<Definitions.points.Length;i++)if(WebMath.Hypot(x-Definitions.points[i].x,z-Definitions.points[i].z)<2.6)return i;return -1;}
  public int Target(double x,double z){for(int i=0;i<Definitions.points.Length;i++)if(WebMath.Hypot(x-Definitions.points[i].x,z-Definitions.points[i].z)<1.6)return i;return -1;}
  public CircleResult Hit(int index,double x,double z,ref double stamina,bool spirits){if(index<0||index>=7)return new CircleResult{message="Không có phiến đá."};var p=Definitions.points[index];if(WebMath.Hypot(x-p.x,z-p.z)>4)return new CircleResult{message="Đến gần phiến đá để đánh thường."};if(!spirits)return new CircleResult{message="Cần nghe hiểu tiếng chuông của Mộc Linh trước."};if(HarvestWait>0)return new CircleResult{message="Chờ đòn kết thúc."};if(stamina<3)return new CircleResult{message="Chưa đủ thể lực."};HarvestWait=.35;stamina-=3;return Touch(index);}
  public void Ambush(double x,double y,double z,int count,bool bog=false){if(Ambushes.FindAll(a=>a.hp>0).Count>=8)return;int serial=++AmbushSerial;for(int i=0;i<count;i++){double px=x+Math.Cos(i*Math.PI)*10,pz=z+Math.Sin(i*Math.PI)*10;Ambushes.Add(new CircleAmbush{id="slime:chapter:ambush:"+serial+":"+i,variant=bog?"bog":"moss",hp=bog?45:30,maxHp=bog?45:30,x=px,y=y,z=pz,homeX=px,homeZ=pz});}}
  public CircleSave Snapshot()=>new CircleSave{cursor=Cursor,reset=ResetRemaining,solved=Solved,ambushSerial=AmbushSerial,ambushes=Ambushes.ConvertAll(a=>a.Copy()).ToArray()};
  public void Restore(CircleSave s){if(s?.version!=1)return;Solved=s.solved;Cursor=s.cursor>=0&&s.cursor<=6?s.cursor:0;ResetRemaining=double.IsNaN(s.reset)||double.IsInfinity(s.reset)?0:Math.Max(0,Math.Min(3,s.reset));HarvestWait=0;AmbushSerial=Math.Max(0,s.ambushSerial);Ambushes.Clear();foreach(var a in s.ambushes??Array.Empty<CircleAmbush>())if(a!=null&&!string.IsNullOrEmpty(a.id)&&(a.id.StartsWith("slime:chapter:ambush:")||a.id.StartsWith("slime:chapter:boss:rot:"))&&double.IsFinite(a.x)&&double.IsFinite(a.y)&&double.IsFinite(a.z)&&double.IsFinite(a.hp)&&double.IsFinite(a.maxHp)&&a.hp>=0&&a.maxHp>0)Ambushes.Add(a.Copy());if(Solved)Cursor=7;}
 }
}
