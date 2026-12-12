using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CaveOreVisualCheck {
  public static void Run(){RuntimeSmoke.Run();var root=new GameObject("Ore depletion check");var view=root.AddComponent<NativeCrystalCaveView>();view.Initialize(20261125,new SourceCrystalPuzzle());var ores=view.Ores;if(ores.Nodes.Length!=127)throw new Exception("Ore manifest count");var node=ores.Nodes[0];if(!ores.Visible(node.id)||!ores.SetTaken(node.id,true)||ores.Visible(node.id)||!node.taken)throw new Exception("Ore depletion visibility");if(!ores.SetTaken(node.id,false)||!ores.Visible(node.id))throw new Exception("Ore restore visibility");RuntimeObjects.Release(root);File.WriteAllText("Docs/cave-ore-visual-result.json","{\"sourceOreViews\":127,\"depletionRestoreToggle\":true,\"miningGameplayConnected\":false}");Debug.Log("CAVE_ORE_VISUAL_PASSED views=127 depletion/restore");}
 }
}
