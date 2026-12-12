using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class WildlifeArtEntry {public string id,map,normal;public double size;public int columns,rows;}
 [Serializable]public sealed class WildlifeDangerZone {public double x,z,radius;public int danger;}
 [Serializable]public sealed class WildlifeArtData {public WildlifeArtEntry[] species;public WildlifeDangerZone[] zones;public NavPoint summit;
  public int Ring(double x,double z,bool chapter=true,IEnumerable<NavPoint> anchors=null){double d=WebMath.Hypot(x,z);if(anchors!=null)foreach(var a in anchors)d=Math.Min(d,WebMath.Hypot(x-a.x,z-a.z)+60);int ring=d>=640?4:d>=320?3:d>=140?2:d>=45?1:0;if(chapter)foreach(var zone in zones)if(WebMath.Hypot(x-zone.x,z-zone.z)<=zone.radius)ring=Math.Max(ring,zone.danger);return ring;}
  public double Health(double x,double z)=>new[]{1d,1,1.3,1.7,2.2}[Ring(x,z)];
  public double Damage(double x,double z)=>new[]{0d,.6,1,1.4,1.9}[Ring(x,z,false)];
  public double HealthAt(double x,double z,IEnumerable<NavPoint> anchors)=>new[]{1d,1,1.3,1.7,2.2}[Ring(x,z,true,anchors)];
  public double DamageAt(double x,double z,IEnumerable<NavPoint> anchors)=>new[]{0d,.6,1,1.4,1.9}[Ring(x,z,false,anchors)];
  public void Apply(FishPopulationDefinitions definitions){foreach(var s in definitions.species){var art=Array.Find(species,a=>a.id==s.id);if(art==null)continue;s.map=art.map;s.normal=art.normal;s.size=art.size;s.columns=art.columns;s.rows=art.rows;}}
 }
 public partial class PixelGame {
  public void ReceiveWildlifeDamage(double raw,FishAnimal source){if(State.health<=0||State.invulnerableRemaining>0)return;wildlifeRules??=Content.Json<WildlifeArtData>("wildlife-art.json");double factor=wildlifeRules.DamageAt(source.homeX,source.homeZ,DifficultyAnchors());if(factor==0)return;double amount=Math.Max(3,Math.Floor(raw*factor+.5)),damage=ReceiveArmoredDamage(amount);State.health=(float)Math.Max(0,State.health-damage);State.invulnerableRemaining=.85f;needsQuiet=0;World.CameraImpact(.11f);Animate("hit");if(State.health<=0)State.deathReason=FishView.Population.Definition(source.species).name;}
 }
}
