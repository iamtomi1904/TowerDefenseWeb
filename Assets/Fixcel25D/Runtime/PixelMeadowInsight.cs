namespace Fixcel25D {public static class SourceMeadowInsight {
 public static bool Visible(double hour)=>hour>=21&&hour<21+5*24d/1200;
 public static bool Eligible(double x,double z,double hour,bool outside,bool alive)=>outside&&alive&&Visible(hour)&&WebMath.Hypot(x-116,z-84)<=2.5;
}
 public partial class PixelGame {
  NativeMeadowSwarm meadowSwarm;
  public bool UpdateMeadowInsight(){if(State.meadowInsight||!SourceMeadowInsight.Eligible(Position.x,Position.z,State.hour,!OutsideUnavailable,State.health>0))return false;State.meadowInsight=true;Say("Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn tăng 10%.");Save();return true;}
 }
}

