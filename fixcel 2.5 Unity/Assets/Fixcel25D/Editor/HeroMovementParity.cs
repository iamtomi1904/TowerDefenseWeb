using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class HeroMovementParity {
  [Serializable] public sealed class Step {public double dt,inputX,inputZ,yaw,x,y,z,velocityY,speed,facing,anim,spriteLift,factor;public bool sprint,jump,hit,impact,usingTool,exhausted,grounded,swimming,wading,running;public string action,triggerAction;public int direction,frame;}
  [Serializable] public sealed class Case {public string id;public NavPoint start;public MotionCircle[] colliders;public Step[] steps;}
  [Serializable] public sealed class Sample {public double x,z,height;public bool hasHeight;}
  [Serializable] public sealed class Guard {public MotionPoint from;public NavPoint to,expected;}
  [Serializable] public sealed class Fixture {public Case[] cases;public Sample[] samples;public Guard[] guards;}
  static double Ground(string id,double x,double z,SourceTowerTraversal tower){if(id=="stairs")return Math.Max(0,Math.Floor((x-100)/.8))*.22;if(id=="cliff")return x>=103?2:0;if(id=="ledge")return x<103?3:0;if(id=="pool")return x<103?1.2:x<106?.7:-1;if(id=="tower")return tower.Height(x,z,2)??2;return 0;}
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/hero-movement.json"));var definition=Content.Json<MovementDefinition>("movement-definition.json");var tower=new SourceTowerTraversal(Content.Json<TowerTraversalData>("tower-traversal.json"));int states=0,poses=0;double max=0;
   void Near(double actual,double expected,string label,double tolerance=1e-8){double error=Math.Abs(actual-expected);max=Math.Max(max,error);if(double.IsNaN(actual)||error>tolerance)throw new Exception(label+" expected="+expected.ToString("R")+" actual="+actual.ToString("R")+" error="+error);}
   foreach(var sample in fixture.samples){var h=tower.Height(sample.x,sample.z,2);if(h.HasValue!=sample.hasHeight)throw new Exception("Tower surface presence differs");if(h.HasValue)Near(h.Value,sample.height,"tower height");}
   foreach(var guard in fixture.guards){var p=tower.SafeMove(guard.from,guard.to,2);Near(p.x,guard.expected.x,"guard x");Near(p.z,guard.expected.z,"guard z");}
   foreach(var c in fixture.cases){var model=new SourceHeroMovement(definition);var field=new MovementSurface{height=(x,z)=>Ground(c.id,x,z,tower),water=(x,z)=>c.id=="pool"?1:-10};field.safeMove=(from,to)=>tower.SafeMove(from,to,c.id=="tower"?2:0);model.Place(c.start.x,c.start.z,field);int n=0;
    foreach(var s in c.steps){string label=c.id+" step "+n++;if(!string.IsNullOrEmpty(s.triggerAction))model.BeginAction(s.triggerAction);
     if(s.hit)model.hitTime=.32;if(s.impact)model.impactPause=.045;model.usingTool=s.usingTool;model.swimExhausted=s.exhausted;model.movementFactor=s.factor;model.Tick(s.dt,s.inputX,s.inputZ,s.yaw,s.sprint,s.jump,field,c.colliders);
     Near(model.position.x,s.x,label+" x");Near(model.position.y,s.y,label+" y");Near(model.position.z,s.z,label+" z");Near(model.velocityY,s.velocityY,label+" velocity");Near(model.speed,s.speed,label+" speed");Near(model.facingAngle,s.facing,label+" facing");Near(model.animTime,s.anim,label+" animation");Near(model.SpriteLift,s.spriteLift,label+" lift");
     if(model.grounded!=s.grounded||model.isSwimming!=s.swimming||model.isWading!=s.wading||model.isSprinting!=s.running)throw new Exception(label+" movement state differs");
     int direction=model.Direction(model.position.x-36.742346,model.position.z-36.742346);if(model.Action!=s.action||model.Frame!=s.frame||direction!=s.direction)throw new Exception(label+" pose "+model.Action+"/"+model.Frame+"/"+direction+" differs from "+s.action+"/"+s.frame+"/"+s.direction);states++;poses++;
    }
   }
   File.WriteAllText("Docs/hero-movement-result.json","{\"states\":"+states+",\"poses\":"+poses+",\"towerSamples\":"+fixture.samples.Length+",\"towerGuards\":"+fixture.guards.Length+",\"maxError\":"+max.ToString("R",System.Globalization.CultureInfo.InvariantCulture)+"}");
   Debug.Log("SOURCE_HERO_MOVEMENT_PASSED states="+states+" poses="+poses+" maxError="+max);
  }
 }
}
