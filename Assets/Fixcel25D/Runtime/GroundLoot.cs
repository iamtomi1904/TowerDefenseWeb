using System;using System.Collections.Generic;using System.Text.RegularExpressions;using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 [Serializable] public sealed class LootGear{public string uid,id;public double durability;public LootGear Copy()=>(LootGear)MemberwiseClone();}
 [Serializable] public sealed class GroundLootItem{public string id,space,resource,quest;public LootGear gear;public double x,y,z,floatRemaining,autoDelay;public int amount;public bool playerDropped;public bool HasGear=>gear!=null&&(!string.IsNullOrEmpty(gear.id)||!string.IsNullOrEmpty(gear.uid)||gear.durability!=0);public GroundLootItem Copy(){var v=(GroundLootItem)MemberwiseClone();v.gear=HasGear?gear.Copy():null;return v;}}
 [Serializable] public sealed class LootGearDefinition{public string id;public double durability;}
 [Serializable] public sealed class LootIcon{public string id,path;}
 [Serializable] public sealed class GroundLootCatalog{public string[] resources,quests,missingIcons;public LootGearDefinition[] gear;public LootIcon[] icons;}
 public sealed class GroundLoot {
  public readonly List<GroundLootItem> Items=new List<GroundLootItem>();public long Next{get;private set;}=1;readonly GroundLootCatalog catalog;public GroundLoot(GroundLootCatalog catalog){this.catalog=catalog;}
  public static bool ValidSpace(string id)=>id=="outside"||id=="home"||id=="memory:roots"||id!=null&&Regex.IsMatch(id,@"^(?:cave:[0-9:-]{1,80}|room:[a-z0-9:_-]{1,110})$");
  string Id()=>"loot-"+Next++;
  public void Spawn(Ingredient[] cost,double x,double y,double z,string space){int i=0;foreach(var c in cost){if(c.count==0)continue;var merge=Items.Find(a=>a.resource==c.id&&a.space==space&&WorldMath.Hypot(a.x-x,a.z-z)<1.8&&Math.Abs(a.y-y)<.8);if(merge!=null){merge.amount+=c.count;merge.autoDelay=Math.Max(.35,merge.autoDelay);continue;}double angle=Next*2.39996,radius=.65+i++%3*.25;Items.Add(new GroundLootItem{id=Id(),resource=c.id,amount=c.count,space=space,autoDelay=.35,x=x+Math.Cos(angle)*radius,y=y,z=z+Math.Sin(angle)*radius});}}
  public void SpawnQuest(string quest,double x,double y,double z,string space){if(Items.Exists(i=>i.quest==quest))return;Items.Add(new GroundLootItem{id=Id(),quest=quest,amount=1,space=space,autoDelay=.35,x=x,y=y,z=z});}
  public void SpawnGear(LootGear gear,double x,double y,double z,string space){Items.Add(new GroundLootItem{id=Id(),gear=gear.Copy(),amount=1,space=space,autoDelay=.35,x=x,y=y,z=z});}
  public void Step(double dt){if(double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;foreach(var a in Items){if(a.floatRemaining!=0)a.floatRemaining=Math.Max(0,a.floatRemaining-dt);if(a.autoDelay!=0)a.autoDelay=Math.Max(0,a.autoDelay-dt);}}
  public GroundLootItem Nearest(double x,double y,double z,string space,double reach=2.8){GroundLootItem best=null;double distance=reach;foreach(var a in Items){double d=WorldMath.Hypot(a.x-x,a.z-z);if(a.space==space&&Math.Abs(a.y-y)<.8&&d<=distance){best=a;distance=d;}}return best;}
  public GroundLootItem Remove(string id){int i=Items.FindIndex(a=>a.id==id);if(i<0)return null;var item=Items[i];Items.RemoveAt(i);return item;}
  public GroundLootItem[] Snapshot(){var copy=new GroundLootItem[Items.Count];for(int i=0;i<copy.Length;i++)copy[i]=Items[i].Copy();return copy;}
  static bool Finite(double n)=>!double.IsNaN(n)&&!double.IsInfinity(n);
  public void Restore(GroundLootItem[] saved,IEnumerable<string> ownedGearUids){if(saved==null)return;var ids=new HashSet<string>();var gears=new HashSet<string>(ownedGearUids??Array.Empty<string>());for(int i=0;i<saved.Length&&i<50000;i++){var a=saved[i];if(a==null||!Regex.IsMatch(a.id??"",@"^loot-[1-9]\d*$")||!long.TryParse(a.id.Substring(5),out var n)||n==long.MaxValue||ids.Contains(a.id)||!ValidSpace(a.space)||!Finite(a.x)||!Finite(a.y)||!Finite(a.z)||Math.Abs(a.x)>1e7||Math.Abs(a.y)>1e7||Math.Abs(a.z)>1e7||a.amount<1||a.amount>1e8)continue;bool quest=!string.IsNullOrEmpty(a.quest),resource=!string.IsNullOrEmpty(a.resource);GroundLootItem copy;
    if(quest&&Array.IndexOf(catalog.quests,a.quest)>=0&&!resource&&!a.HasGear&&a.amount==1){if(Items.Exists(item=>item.quest==a.quest))continue;copy=a.Copy();copy.floatRemaining=copy.autoDelay=0;copy.playerDropped=false;}
    else if(resource&&Array.IndexOf(catalog.resources,a.resource)>=0&&!a.HasGear&&!quest){copy=a.Copy();copy.floatRemaining=Finite(a.floatRemaining)&&a.floatRemaining>0?Math.Min(2,a.floatRemaining):0;copy.autoDelay=Finite(a.autoDelay)&&a.autoDelay>0?Math.Min(.35,a.autoDelay):0;}
    else if(a.HasGear&&!resource&&!quest&&a.amount==1&&Regex.IsMatch(a.gear.uid??"",@"^gear-\d+$")&&!gears.Contains(a.gear.uid)){var definition=Array.Find(catalog.gear,g=>g.id==a.gear.id);if(definition==null||!Finite(a.gear.durability)||a.gear.durability<0||a.gear.durability>definition.durability)continue;copy=a.Copy();copy.floatRemaining=Finite(a.floatRemaining)&&a.floatRemaining>0?Math.Min(2,a.floatRemaining):0;copy.autoDelay=Finite(a.autoDelay)&&a.autoDelay>0?Math.Min(.35,a.autoDelay):0;gears.Add(a.gear.uid);}
    else continue;Items.Add(copy);ids.Add(a.id);Next=Math.Max(Next,n+1);}}
 }
}
