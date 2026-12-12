using System;
namespace Fixcel25D {
 [Serializable]public sealed class BeeSwarmSave {public double x,z,remaining,stingWait;public BeeSwarmSave Copy()=>(BeeSwarmSave)MemberwiseClone();}
 public sealed class SourceBeeSwarm {
 public BeeSwarmSave State{get;private set;}public void Disturb(double x,double z){State=new BeeSwarmSave{x=x,z=z,remaining=5,stingWait=.8};}
 public void Update(double dt,double x,double y,double z,bool allowed,Func<double,double,double> height,Func<double,double,double,bool> blocked,Action hurt){var s=State;if(s==null||!double.IsFinite(dt)||dt<=0)return;s.remaining-=dt;if(s.remaining<=0){State=null;return;}if(!allowed)return;double dx=x-s.x,dz=z-s.z,d=WebMath.Hypot(dx,dz);s.stingWait=Math.Max(0,s.stingWait-dt);if(d<12&&d>.3){double step=Math.Min(d-.3,dt*5.8),nx=s.x+dx/d*step,nz=s.z+dz/d*step;if(!blocked(nx,nz,.1)){s.x=nx;s.z=nz;}}if(WebMath.Hypot(x-s.x,z-s.z)<1.1&&s.stingWait<=0&&Math.Abs(y-height(x,z))<2){hurt();s.stingWait=1;}}
 public BeeSwarmSave Snapshot()=>State?.Copy();public void Restore(BeeSwarmSave s){State=null;if(s!=null&&double.IsFinite(s.x)&&double.IsFinite(s.z)&&double.IsFinite(s.remaining)&&double.IsFinite(s.stingWait)&&Math.Abs(s.x)<1e6&&Math.Abs(s.z)<1e6&&s.remaining>0&&s.remaining<=5&&s.stingWait>=0&&s.stingWait<=1)State=s.Copy();}
 }
 public partial class PixelGame {
 public SourceBeeSwarm BeeSwarm{get;private set;}NativeBees beesView;
 void InitializeChapterHarvest(){chapterHarvestWait=0;BeeSwarm=new SourceBeeSwarm();BeeSwarm.Restore(State.beeSwarm);beesView=World.gameObject.AddComponent<NativeBees>();beesView.Initialize(this);}
 void TickBeeSwarm(double dt){BeeSwarm.Update(dt,Position.x,Position.y,Position.z,!OutsideUnavailable&&State.health>0,World.Terrain.Height,(x,z,r)=>World.Blocked(new UnityEngine.Vector3((float)x,0,(float)z),(float)r),()=>{if(State.invulnerableRemaining>0||State.health<=0)return;double damage=ReceiveArmoredDamage(2);State.health=(float)Math.Max(0,State.health-damage);State.invulnerableRemaining=.85f;needsQuiet=0;World.CameraImpact(.11f);Animate("hit");if(State.health<=0)State.deathReason="Ong Rừng";Say("Ong Rừng · -"+damage+" máu");});beesView.Present(dt);}
 }
}
