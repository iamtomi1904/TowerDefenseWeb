using System;
namespace Fixcel25D {
 public sealed class WorldWeather {
  public string Kind{get;private set;}="clear";public double Remaining{get;private set;}=180;public uint Rng{get;private set;}=20261125;
  public WorldWeather(WorldSave save=null){if(save!=null&&Array.IndexOf(new[]{"clear","cloudy","rain","fog","snow"},save.weather)>=0&&save.weatherRemaining>0&&save.weatherRemaining<=3600){Kind=save.weather;Remaining=save.weatherRemaining;Rng=save.weatherRng==0?1:save.weatherRng;}}
  double Random(){uint x=Rng;unchecked{x^=x<<13;x^=x>>17;x^=x<<5;}Rng=x==0?1:x;return Rng/4294967296d;}
  public void Advance(double dt,double temperature){Remaining-=Math.Max(0,dt);while(Remaining<=0){var choices=Kind=="rain"||Kind=="snow"?new[]{"clear","cloudy"}:new[]{"clear","cloudy",temperature<.3?"snow":"rain","fog"};Kind=choices[(int)Math.Floor(Random()*choices.Length)];Remaining+=150+Random()*180;}}
  public void Capture(WorldSave save){save.weather=Kind;save.weatherRemaining=Remaining;save.weatherRng=Rng;}
 }
 public sealed class RainMotion {
  public readonly float[] Positions=new float[420*6];readonly ForestRandom random=new ForestRandom(4831);
  public RainMotion(){for(int i=0;i<Positions.Length;i+=6){Positions[i]=(float)((random.Next()-.5)*60);Positions[i+1]=(float)(random.Next()*24-4);Positions[i+2]=(float)((random.Next()-.5)*60);End(i,false);}}
  void End(int i,bool snow){Positions[i+3]=(float)(Positions[i]-.12);Positions[i+4]=(float)(Positions[i+1]+(snow?.13:.65));Positions[i+5]=Positions[i+2];}
  public void Update(double dt,bool snow,bool visible,double focusX){if(!visible)return;for(int i=0;i<Positions.Length;i+=6){Positions[i]=(float)(Positions[i]+dt*(snow?Math.Sin(i+focusX*.01)*1.3:2));Positions[i+1]=(float)(Positions[i+1]-dt*(snow?1.6:17));if(Positions[i+1]<-4){Positions[i]=(float)((random.Next()-.5)*60);Positions[i+1]+=24;}End(i,snow);}}
 }
}
