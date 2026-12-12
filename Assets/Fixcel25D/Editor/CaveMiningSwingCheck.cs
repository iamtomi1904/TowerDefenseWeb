using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CaveMiningSwingCheck {
  public static void Run(){var s=new SourceCaveMiningSwing();var nodes=new[]{new CaveOreNode{id="a",x=3,z=0},new CaveOreNode{id="b",x=4,z=0}};if(s.Begin(nodes,3,0,0,0)?.id!="a")throw new Exception("Ore selection");if(s.Tick(.15,nodes,true,0,0)!=null||s.Tick(.01,nodes,true,0,0)!=null||s.Tick(.001,nodes,true,0,0)?.id!="a")throw new Exception("Swing commit timing");s.Begin(nodes,3,0,0,0);if(s.Tick(.2,nodes,true,-2,0)!=null)throw new Exception("Out of reach commit");s.Begin(nodes,3,0,0,0);if(s.Tick(.2,nodes,false,0,0)!=null)throw new Exception("Exited cave commit");nodes[0].taken=true;if(s.Begin(nodes,3,0,0,0)!=null)throw new Exception("Unavailable target selection");s.Cancel();if(s.Target!=null)throw new Exception("Cancel target");File.WriteAllText("Docs/cave-mining-swing-result.json","{\"selectionTimingReachExitCancel\":true,\"gameplayWired\":false}");Debug.Log("CAVE_MINING_SWING_PASSED selection/timing/reach/exit/cancel");}
 }
}
