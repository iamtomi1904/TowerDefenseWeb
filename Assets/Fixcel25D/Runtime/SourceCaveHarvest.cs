using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class CaveHarvestProgress {public string id;public double damage;}
 [Serializable]public sealed class CaveHarvestTool {public string kind,tool,animation,required;public bool allowed;public double power;}

 [Serializable]public sealed class CaveHarvestTools {public CaveHarvestTool[] entries;}
 public sealed class SourceCaveHarvest {
  readonly CaveHarvestTools rules;readonly Dictionary<string,double> damage=new Dictionary<string,double>();public SourceCaveHarvest(CaveHarvestTools rules){this.rules=rules;}
  public CaveHarvestTool Tool(string kind,string tool)=>Array.Find(rules.entries,e=>e.kind==kind&&e.tool==(tool??""))??Array.Find(rules.entries,e=>e.kind==kind&&e.tool=="");
  public CaveHarvestProgress[] Snapshot(){var list=new List<CaveHarvestProgress>();foreach(var p in damage)list.Add(new CaveHarvestProgress{id=p.Key,damage=p.Value});return list.ToArray();}
  public void Restore(CaveHarvestProgress[] saved,CaveOreNode[] nodes){damage.Clear();foreach(var p in saved??Array.Empty<CaveHarvestProgress>())if(p!=null&&p.id!=null&&p.damage>0&&p.damage<5&&!double.IsNaN(p.damage)&&Array.Exists(nodes,n=>n.id==p.id&&!n.taken))damage[p.id]=p.damage;}
  public double Progress(string id)=>damage.TryGetValue(id,out var n)?n:0;
  public bool Hit(CaveOreNode node,string tool,Action wear,out string message){if(node.taken){message="Mỏ đã được khai thác.";return false;}var use=Tool(node.kind,tool);if(use==null||!use.allowed){message="Cần "+(use?.required??"dụng cụ phù hợp")+" để khai thác nguồn này.";return false;}double next=Progress(node.id)+use.power;wear?.Invoke();if(next>=5){damage.Remove(node.id);node.taken=true;message="Đã khai thác · vật phẩm rơi xuống đất.";return true;}damage[node.id]=next;message="Khai thác "+Math.Min(5,next)+"/5";return false;}
 }
}
