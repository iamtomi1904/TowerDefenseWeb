using System;
namespace Fixcel25D {
 public sealed class FogHazardState {public double stamina,hp,poison;public string deathReason="";}
 public sealed class SourceRotFog {
  public double Exposure;
  public double PoisonIn=>Math.Max(0,20-Exposure);
  public void Apply(double dt,double beforeStamina,FogHazardState state,bool outside,bool inFog,bool protectedFog){if(!outside||!inFog||protectedFog){Exposure=0;return;}Exposure+=dt;if(Exposure>=20){state.poison=Math.Max(state.poison,8);Exposure=0;}double energy=Math.Min(beforeStamina,state.stamina),spent=Math.Min(energy,4*dt);state.stamina=Math.Max(0,energy-spent);double seconds=Math.Max(0,dt-spent/4);if(seconds>0){state.hp=Math.Max(0,state.hp-seconds*2);if(state.hp<=0)state.deathReason="Sương Mục";}}
  public double Warning(bool outside,bool alive,bool inFog,bool protectedFog)=>outside&&alive&&inFog&&!protectedFog?.24+.33*Exposure/20:0;
 }
 public static class SourceRawWater {
  public static string Drink(ConsumableContext c,bool indoors,double x,double y,double z,Func<double,double,double> waterAt,Func<double,double,double> height){if(c.hp<=0||indoors)return "Cần ra ngoài và tới gần nguồn nước.";if(c.thirst>=99)return "Bạn chưa khát.";bool nearby=false;for(int i=0;i<12;i++){double angle=i/12d*Math.PI*2;double px=x+Math.Cos(angle)*2.5,pz=z+Math.Sin(angle)*2.5;
    // Check depth and reach at the same point across stepped banks.
    double water=waterAt(px,pz);
    if(Math.Abs(y-water)<=1.5&&height(px,pz)<=water+.05){nearby=true;break;}
   }
   if(!nearby)return "Tới sát bờ nước để uống bằng tay. Bạn chưa có bình chứa.";c.thirst=Math.Min(100,c.thirst+25);c.hp=Math.Max(1,c.hp-2);c.poison=Math.Min(120,c.poison+30);return "Uống nước thô: +25 nước, -2 máu; nhiễm độc 30 giây. Cần lọc và đun tại bếp.";}
 }
}
