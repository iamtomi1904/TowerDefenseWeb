using System;using System.Collections.Generic;
namespace Fixcel25D {
 public sealed class BowResult {public ShotTarget target;public string state;}
 public sealed class SourceBowAction {
  public double Cooldown{get;private set;}public void Tick(double dt)=>Cooldown=Math.Max(0,Cooldown-dt);public void Reset()=>Cooldown=0;
  public BowResult Shoot(string weapon,double stamina,double x,double y,double z,double tx,double tz,double damage,IEnumerable<ShotTarget> targets,SourceProjectiles projectiles,Func<bool> pay,Action wear){if(weapon!="wood_bow"&&weapon!="hunter_bow_good")return null;ShotTarget target=null;foreach(var a in targets)if(WebMath.Hypot(a.x-tx,a.z-tz)<2&&WebMath.Hypot(a.x-x,a.z-z)<=15){target=a;break;}if(target==null)return null;if(Cooldown>0)return new BowResult{state="cooldown"};if(stamina<4)return new BowResult{state="stamina"};if(!pay())return new BowResult{state="ammo"};projectiles.Shoot(x,y+1.3,z,target.x,target.y+1.1,target.z,damage);Cooldown=.65;wear();return new BowResult{state="shot",target=target};}
 }
}
