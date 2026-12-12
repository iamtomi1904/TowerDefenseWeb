using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable] public class SourceLightDefinition {public double[] hemiSky,hemiGround,hemiNight,fill;}
 public static class SourceLighting {
  static SkyPalette palette;static SourceLightDefinition definition;
  public static float HemiIntensity(double sourceIntensity,double night){double n=Math.Max(0,Math.Min(1,night));return(float)(sourceIntensity*1.18+n*.42);}
  public static float FillIntensity(double night){double n=Math.Max(0,Math.Min(1,night));return(float)(1.35+(1.05-1.35)*n);}
  public static void Apply(double hour,double night,double cloud){if(definition==null)definition=Content.Json<SourceLightDefinition>("lambert-lighting.json");if(palette==null)palette=new SkyPalette();var sky=palette.At(hour);Shader.SetGlobalColor("_FixcelSunColor",SkyPalette.ColorOf(sky.sun));Shader.SetGlobalFloat("_FixcelSunIntensity",(float)(sky.sunI*(1-cloud*.45)));Shader.SetGlobalFloat("_FixcelHemiIntensity",HemiIntensity(sky.hemiI,night));double yaw=(hour-6)/24*Math.PI*2;var direction=WorldCoordinates.ToUnity(new Vector3((float)Math.Cos(yaw),(float)Math.Max(.08,Math.Sin(yaw)),(float)Math.Sin(yaw))).normalized;Shader.SetGlobalVector("_FixcelSunDirection",direction);Shader.SetGlobalColor("_FixcelHemiSky",Color.Lerp(SkyPalette.ColorOf(definition.hemiSky),SkyPalette.ColorOf(definition.hemiNight),(float)night));Shader.SetGlobalColor("_FixcelHemiGround",SkyPalette.ColorOf(definition.hemiGround));Shader.SetGlobalColor("_FixcelFillColor",SkyPalette.ColorOf(definition.fill));Shader.SetGlobalFloat("_FixcelFillIntensity",FillIntensity(night));}
 }
}
