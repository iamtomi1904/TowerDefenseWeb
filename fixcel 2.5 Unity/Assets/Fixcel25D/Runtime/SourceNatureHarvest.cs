using System;using System.Collections.Generic;using System.Globalization;
namespace Fixcel25D {
 [Serializable]public sealed class NatureHarvestProfile {public string kind,name,fallbackId;public bool designed,easy,tree,mineral;public int fallbackCount;public int[] respawn;public SourceDropEntry[] drops;}
 [Serializable]public sealed class NatureHarvestData {public NatureHarvestProfile[] profiles;public CaveHarvestTool[] entries;}
 [Serializable]public sealed class NatureHarvestCycle {public string key;public int count;}
 public sealed class NatureHarvestResult {public bool allowed,completed;public string text;public Ingredient[] drops;public int xp;public double balance;}
 public sealed class SourceNatureHarvest {
 readonly NatureHarvestData data;readonly Dictionary<string,int> cycles=new Dictionary<string,int>();public SourceNatureHarvest(NatureHarvestData data){this.data=data;}
 public NatureHarvestProfile Profile(string kind)=>Array.Find(data.profiles,p=>p.kind==kind);
 public CaveHarvestTool Tool(string kind,string tool)=>Array.Find(data.entries,e=>e.kind==kind&&e.tool==(tool??""))??Array.Find(data.entries,e=>e.kind==kind&&e.tool=="");
 public static string Key(string kind,double x,double z)=>kind+":"+SourceNumber.Fixed(x,4)+":"+SourceNumber.Fixed(z,4);
 public NatureHarvestResult Hit(string kind,ResourceState state,MotionPoint point,int day,string tool,double multiplier,int miningSkill){var profile=Profile(kind);var use=Tool(kind,tool);if(profile==null||use==null||!use.allowed)return new NatureHarvestResult{text="Cần "+(use?.required??"dụng cụ phù hợp")+" để khai thác nguồn này."};int damage=state.hits+(int)use.power;if(!profile.easy&&damage<5){state.hits=damage;return new NatureHarvestResult{allowed=true,text="Khai thác "+Math.Min(5,damage)+"/5"};}state.hits=0;string key=Key(kind,point.x,point.z);bool first=!cycles.TryGetValue(key,out int cycle);var drops=new List<Ingredient>();string text;if(profile.designed){foreach(var p in SourceDropRoll.Roll(20261125,key,profile.drops,cycle))drops.Add(new Ingredient{id=p.Key,count=Math.Max(1,(int)Math.Floor(p.Value*multiplier*(1+miningSkill*.05)+.5))});text=profile.name+" · nguyên liệu rơi xuống đất · R để nhặt";}else{int count=Math.Max(1,(int)Math.Floor(profile.fallbackCount*multiplier+.5));drops.Add(new Ingredient{id=profile.fallbackId,count=count});text=count+" "+profile.name+" rơi xuống đất · R để nhặt";}cycles[key]=cycle+1;state.natureTime=true;state.chapterTime=false;state.x=point.x;state.z=point.z;state.permanent=profile.respawn==null||profile.respawn.Length<2||state.id.StartsWith("cave:");if(state.permanent){state.ready=1;state.readyDay=0;}else{int n=(int)Math.Floor(point.x+point.z+.5),mixed=unchecked(n*9173);long absolute=Math.Abs((long)mixed);state.readyDay=day+profile.respawn[0]+(int)(absolute%(profile.respawn[1]-profile.respawn[0]+1));state.ready=state.readyDay*24;}return new NatureHarvestResult{allowed=true,completed=true,text=text,drops=drops.ToArray(),xp=first?(profile.easy?3:8):0,balance=profile.tree?-.2:profile.mineral?-.3:0};}
 public static bool Regrown(ResourceState state,int day,MotionPoint player)=>!state.permanent&&day>=state.readyDay&&WebMath.Hypot(player.x-state.x,player.z-state.z)>30;
 public NatureHarvestCycle[] Snapshot(){var list=new List<NatureHarvestCycle>();foreach(var p in cycles)list.Add(new NatureHarvestCycle{key=p.Key,count=p.Value});return list.ToArray();}
 public void Restore(NatureHarvestCycle[] rows){cycles.Clear();foreach(var r in rows??Array.Empty<NatureHarvestCycle>()){if(cycles.Count>=10000)break;if(r!=null&&r.key!=null&&r.key.Length<100&&r.count>=0)cycles[r.key]=r.count;}}
 }
 public sealed class SourceNatureActions {
 sealed class Pending {public Placement point;public bool session,committed;public double elapsed;}
 readonly Dictionary<string,Pending> actions=new Dictionary<string,Pending>();public bool Busy=>actions.Count>0;public bool SessionBusy{get{foreach(var a in actions.Values)if(a.session)return true;return false;}}
 public bool Begin(Placement point,bool session){if(actions.ContainsKey(point.id)||session&&SessionBusy)return false;actions[point.id]=new Pending{point=point,session=session};return true;}
 public void Tick(double dt,Action<Placement,bool> commit,Func<Placement,bool,bool> valid=null){if(actions.Count==0)return;foreach(var key in new List<string>(actions.Keys)){var a=actions[key];if(valid!=null&&!valid(a.point,a.session)){actions.Remove(key);continue;}a.elapsed+=Math.Max(0,dt);if(!a.committed&&a.elapsed>=(a.session?.2:.22)){a.committed=true;commit(a.point,a.session);}if(a.elapsed>=(a.session?.36:.22))actions.Remove(key);}}
 public void Clear()=>actions.Clear();
 }
}
