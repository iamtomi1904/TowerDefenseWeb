using System;
namespace Fixcel25D {
 public sealed class BridgePlacement {
  public bool valid;public string message;public BridgePoint from,to;public double length,angle;
 }
 public static class RootBridgePlacement {
  public const double MinLength=.75,MaxLength=12,MaxSlope=.68;
  static bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n);
  public static BridgePlacement Evaluate(BridgePoint player,BridgePoint target,Func<double,double,double> ground,Func<double,double,double> water,Func<double,double,double,bool> blocked,bool indoors=false){
   var r=new BridgePlacement{from=player.Copy(),to=target.Copy(),message="Chọn bờ đối diện."};
   BridgePlacement Fail(string text){r.message=text;return r;}
   if(indoors)return Fail("Chỉ đặt Cầu Rễ ngoài trời.");
   if(!Finite(player.x)||!Finite(player.y)||!Finite(player.z)||!Finite(target.x)||!Finite(target.z))return Fail("Điểm đặt không hợp lệ.");
   double dx=target.x-player.x,dz=target.z-player.z;r.length=WebMath.Hypot(dx,dz);r.angle=(Math.Atan2(dx,dz)*180/Math.PI+360)%360;
   r.from.y=ground(player.x,player.z);r.to.y=ground(target.x,target.z);
   if(!Finite(r.from.y)||!Finite(r.to.y))return Fail("Không tìm thấy mặt đất.");
   if(r.length<MinLength)return Fail("Cầu quá ngắn; chọn từ 0,75 bước.");
   if(r.length>MaxLength+.000001)return Fail("Ngoài tầm Cầu Rễ: tối đa 12 bước.");
   if(r.from.y<=water(player.x,player.z)+.05||Math.Abs(player.y-r.from.y)>.48)return Fail("Đứng vững trên bờ đầu cầu.");
   if(r.to.y<=water(target.x,target.z)+.05)return Fail("Đầu cầu còn ở dưới nước; chọn bờ đối diện.");
   if(Math.Abs(r.to.y-r.from.y)/r.length>MaxSlope)return Fail("Hai bờ chênh quá cao.");
   bool gap=false;int steps=Math.Max(2,(int)Math.Ceiling(r.length/.25));
   for(int i=0;i<=steps;i++){double t=(double)i/steps,x=player.x+dx*t,z=player.z+dz*t,y=r.from.y+(r.to.y-r.from.y)*t,g=ground(x,z);if(blocked?.Invoke(x,z,.85)==true)return Fail("Có vật cản trên lối cầu.");if(g>y+.4)return Fail("Địa hình chắn mặt cầu.");if(i>0&&i<steps&&(water(x,z)-g>.2||y-g>.5))gap=true;}
   if(!gap)return Fail("Chọn hai bờ qua nước hoặc một khe trũng.");
   r.valid=true;r.message="Hai đầu chạm bờ · bấm chuột trái để đặt.";return r;
  }
 }
}
