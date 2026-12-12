using System;
namespace Fixcel25D {
 [Serializable]public sealed class SurvivalNeedsState {public double hunger=100,thirst=100,stamina=100,bodyTemperature=37;public bool exhausted;}
 [Serializable]public sealed class SurvivalEnvironment {public double temperature=.62,hour,armorWarmth;public bool sheltered,nearFire,marsh;public string weather="clear";}
 public sealed class SourceSurvivalNeeds {
  public readonly SurvivalNeedsState State=new SurvivalNeedsState();
  static double Clamp(double n)=>Math.Max(0,Math.Min(100,n));
  public bool CanSprint=>!State.exhausted&&State.stamina>1;
  public double MoveFactor(double gearFactor)=>gearFactor*(State.hunger<15||State.thirst<15?.75:1);
  // The source clock/weather already have independent native ports; hour/weather are sampled at the same step.
  public double Update(double dt,bool sprinting,bool swimming,SurvivalEnvironment e){dt=Math.Max(0,dt);var s=State;s.hunger=Clamp(s.hunger-dt*(sprinting?.055:.025));s.thirst=Clamp(s.thirst-dt*(sprinting?.085:.04));bool cold=s.bodyTemperature<35,hot=s.bodyTemperature>39.5;s.stamina=Clamp(s.stamina+dt*(swimming?-6:sprinting?-14:cold?-2:8));if(hot)s.thirst=Clamp(s.thirst-dt*.04);if(s.stamina<=1)s.exhausted=true;if(s.stamina>=25)s.exhausted=false;double ambient=e.sheltered?37:e.nearFire?38:33.5+e.temperature*6+(e.temperature>.75&&e.hour>=10&&e.hour<=17&&e.weather!="rain"?2:0)+e.armorWarmth*(e.temperature<.6?1:.2)-(swimming?1.5:e.marsh?1:0)-(e.weather=="rain"?.8:0);s.bodyTemperature+=(ambient-s.bodyTemperature)*Math.Min(1,dt*.008);return(s.hunger<=0||s.thirst<=0?dt*.4:0)+(cold&&s.stamina<=0||hot?dt*.15:0);}
  public static double HealingRate(bool ward,double quiet,bool fighting,bool swimming,double poison,double bodyTemperature,double hunger,double thirst,bool nearHome,bool nearFire){double rate=ward?1:0;if(quiet>=5&&!fighting&&!swimming&&poison<=0&&bodyTemperature>=35&&bodyTemperature<=39.5&&hunger>=60&&thirst>=60)rate=Math.Max(rate,nearHome||nearFire?1.6:.8);return rate;}
 }
}
