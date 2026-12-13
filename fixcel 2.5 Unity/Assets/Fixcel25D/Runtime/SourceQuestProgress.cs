using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class StoryQuestDefinition {public string id,title,text,target;public string[] deps;public string @event;}
 [Serializable]public sealed class StoryProgressDefinitions {public StoryQuestDefinition[] main,side,tutorial;public string[] events;}
 [Serializable]public sealed class QuestProgressSave {public int version=1;public string[] events=Array.Empty<string>(),completed=Array.Empty<string>(),sideDone=Array.Empty<string>();public int[] shards=Array.Empty<int>();}
 public sealed class SourceQuestProgress {
  public readonly HashSet<string> Events=new HashSet<string>(),Completed=new HashSet<string>(),SideDone=new HashSet<string>();public readonly HashSet<int> Shards=new HashSet<int>();public readonly StoryProgressDefinitions Definitions;
  public SourceQuestProgress(StoryProgressDefinitions definitions){Definitions=definitions;}
  public bool Mark(string value){if(Array.IndexOf(Definitions.events,value)<0)return false;return Events.Add(value);}
  public bool AddShard(int n)=>n>=1&&n<=3&&Shards.Add(n);
  public List<StoryQuestDefinition> Available(){var list=new List<StoryQuestDefinition>();foreach(var q in Definitions.main)if(!Completed.Contains(q.id)&&Array.TrueForAll(q.deps??Array.Empty<string>(),Completed.Contains))list.Add(q);return list;}
  bool Condition(StoryQuestDefinition q)=>q.id=="main:01_ember"?Events.Contains("stele")&&Events.Contains("ember"):q.id=="main:06_shards"?Shards.Count==3:Events.Contains(q.@event);
  public string[] Reconcile(bool tutorialDone,bool ownsHouse,Action<string> reward){if(ownsHouse)Mark("roof");var added=new List<string>();if(!tutorialDone)return added.ToArray();bool changed=true;while(changed){changed=false;foreach(var q in Available())if(Condition(q)){Completed.Add(q.id);reward?.Invoke(q.id);added.Add(q.id);changed=true;}}return added.ToArray();}
  public bool FinishSide(string id,Action reward){if(string.IsNullOrEmpty(id)||!Array.Exists(Definitions.side,q=>q.id==id)||!SideDone.Add(id))return false;reward?.Invoke();return true;}
  public QuestProgressSave Snapshot()=>new QuestProgressSave{events=new List<string>(Events).ToArray(),completed=new List<string>(Completed).ToArray(),sideDone=new List<string>(SideDone).ToArray(),shards=new List<int>(Shards).ToArray()};
  public void Restore(QuestProgressSave saved){if(saved?.version!=1)return;Events.Clear();Completed.Clear();SideDone.Clear();Shards.Clear();foreach(var e in saved.events??Array.Empty<string>())Mark(e);foreach(int n in saved.shards??Array.Empty<int>())AddShard(n);bool changed=true;while(changed){changed=false;foreach(var q in Available())if(Array.IndexOf(saved.completed??Array.Empty<string>(),q.id)>=0&&Condition(q)){Completed.Add(q.id);changed=true;}}foreach(var id in saved.sideDone??Array.Empty<string>())if(Array.Exists(Definitions.side,q=>q.id==id))SideDone.Add(id);}
 }
}
