using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceRotFog RotFog{get;private set;}
  void InitializeEnvironmentHazards(){RotFog=new SourceRotFog{Exposure=double.IsNaN(State.fogExposure)||double.IsInfinity(State.fogExposure)?0:Math.Max(0,Math.Min(20,State.fogExposure))};}
  bool InRotFog(){var swamp=Array.Find(World.Sites,s=>s.code=="L13");return swamp!=null&&!StoryProgress.Events.Contains("rot")&&WebMath.Hypot(Position.x-swamp.x,Position.z-swamp.z)<swamp.areaRadius;}
  bool ProtectedFromRotFog()=>Consumables?.HasBuff("rot_antidote")==true||Magic?.HasBuff("light")==true;
  void ApplyEnvironmentHazards(double dt,double beforeStamina){var context=new FogHazardState{stamina=State.stamina,hp=State.health,poison=State.poisonRemaining};RotFog.Apply(dt,beforeStamina,context,!OutsideUnavailable,InRotFog(),ProtectedFromRotFog());State.stamina=(float)context.stamina;State.health=(float)context.hp;State.poisonRemaining=(float)context.poison;State.fogExposure=RotFog.Exposure;if(context.deathReason=="Sương Mục")State.deathReason=context.deathReason;}
  public string DrinkRawWater(){var context=Needs();double healthBefore=context.hp;string text=SourceRawWater.Drink(context,OutsideUnavailable,Position.x,Position.y,Position.z,World.Terrain.Settings.waterLevel,(x,z)=>World.Terrain.Height(x,z));StoreNeeds(context);if(context.hp<healthBefore){World.CameraImpact(.11f);Animate("hit");}Save();Say(text);return text;}
  void DrawFogWarning(){if(Panel||RotFog==null)return;double warning=RotFog.Warning(!OutsideUnavailable,State.health>0,InRotFog(),ProtectedFromRotFog());if(warning<=0)return;var color=GUI.backgroundColor;GUI.backgroundColor=new Color(.3f,.19f,.36f,(float)warning);GUILayout.BeginArea(new Rect(12,195,430,48),GUI.skin.box);GUILayout.Label("Sương Mục · rút thể lực · nhiễm độc sau "+Math.Ceiling(RotFog.PoisonIn)+"s",label);GUILayout.EndArea();GUI.backgroundColor=color;}
 }
}
