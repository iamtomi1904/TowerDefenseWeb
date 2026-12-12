using System;
namespace Fixcel25D {
 public sealed class SourceCaveMiningSwing {
  public string Target{get;private set;}double remaining;
  public CaveOreNode Begin(CaveOreNode[] nodes,double targetX,double targetZ,double playerX,double playerZ){foreach(var n in nodes)if(!n.taken&&WebMath.Hypot(n.x-targetX,n.z-targetZ)<1.7){if(WebMath.Hypot(n.x-playerX,n.z-playerZ)>=3.6)return null;Target=n.id;remaining=.16;return n;}return null;}
  public CaveOreNode Tick(double dt,CaveOreNode[] nodes,bool active,double playerX,double playerZ){if(Target==null)return null;remaining-=dt;if(remaining>0)return null;var id=Target;Target=null;var node=Array.Find(nodes,n=>n.id==id);return active&&node!=null&&!node.taken&&WebMath.Hypot(node.x-playerX,node.z-playerZ)<4?node:null;}
  public void Cancel(){Target=null;remaining=0;}
 }
}
