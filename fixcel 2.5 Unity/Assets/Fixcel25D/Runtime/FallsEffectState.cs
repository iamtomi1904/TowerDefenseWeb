using System;using UnityEngine;
namespace Fixcel25D {
 public sealed class FallsEffectState {
  public double Phase{get;private set;}public double WaterFade{get;private set;}public double PoolFade{get;private set;}public double Night{get;private set;}bool initialized;
  public static bool Reversed(double hour)=>hour>=18&&hour<18.5;
  public static double NightStrength(double hour){double h=((hour%24)+24)%24;return h>=18?Math.Min(1,(h-17.5)/1.5):h<6?1:h<7.5?1-(h-6)/1.5:0;}
  public void Advance(double hour,double dt){if(!initialized){WaterFade=Reversed(hour)?1:0;PoolFade=0;initialized=true;}bool reversed=Reversed(hour);Night=NightStrength(hour);Phase=((Phase+(reversed?-1:1)*dt*20)%1024+1024)%1024;double fade=(reversed?1:-1)*dt/2.5;WaterFade=Math.Max(0,Math.Min(1,WaterFade+fade));PoolFade=Math.Max(0,Math.Min(1,PoolFade+fade));}
  public void Apply(){Shader.SetGlobalFloat("_FixcelFallsPhase",(float)Phase);Shader.SetGlobalFloat("_FixcelFallsFade",(float)WaterFade);Shader.SetGlobalFloat("_FixcelPoolFade",(float)PoolFade);Shader.SetGlobalFloat("_FixcelLakeNight",(float)Night);}
 }
}
