using System;
namespace Fixcel25D {
 public sealed class SourceSummitListening {
  bool anchored;double x,y,z;public double Seconds{get;private set;}
  public bool Tick(double dt,double px,double py,double pz,double sx,double sz,bool eligible,bool insight){
   if(!eligible||WebMath.Hypot(px-sx,pz-sz)>5){anchored=false;Seconds=0;return false;}
   double dx=px-x,dy=py-y,dz=pz-z;
   if(!anchored||Math.Sqrt(dx*dx+dy*dy+dz*dz)>.12){anchored=true;x=px;y=py;z=pz;Seconds=0;return false;}
   Seconds+=dt*(insight?1.1:1);return Seconds>=5;
  }
 }
 public partial class PixelGame {
  SourceSummitListening summitListening=new SourceSummitListening();
  public double SummitListeningSeconds=>summitListening.Seconds;
  public bool UpdateSummitListening(double dt){var site=Array.Find(World.Sites,s=>s.code=="L12");if(site==null)return false;var p=Position;
   bool learned=summitListening.Tick(dt,p.x,p.y,p.z,site.x,site.z,!OutsideUnavailable&&State.health>0&&Movement.actionTime<=0&&!Magic.Runes.Contains("phong"),State.meadowInsight);
   if(!learned)return false;Magic.Runes.Add("phong");Save();Say("Gió ngân qua ống kính đồng. Bạn nghe được ấn Phong.");return true;
  }
 }
}
