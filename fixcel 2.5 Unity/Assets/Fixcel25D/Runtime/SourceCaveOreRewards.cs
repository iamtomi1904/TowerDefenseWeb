using System;using System.Collections.Generic;using System.Globalization;
namespace Fixcel25D {
 [Serializable]public sealed class CaveOreDrops{public string kind,name;public bool easy;public SourceDropEntry[] drops;}
 [Serializable]public sealed class CaveOreDropTables{public CaveOreDrops[] entries;}
 public static class SourceCaveOreRewards {
  public static Dictionary<string,int> Roll(CaveOreDropTables tables,CaveOreNode node,int cycle,double multiplier,int miningSkill){var table=Array.Find(tables.entries,e=>e.kind==node.kind);if(table==null)throw new ArgumentException("Missing cave resource table: "+node.kind);string key=node.kind+":"+SourceNumber.Fixed(node.x,4)+":"+SourceNumber.Fixed(node.z,4);var drops=SourceDropRoll.Roll(20261125,key,table.drops,cycle);foreach(var id in new List<string>(drops.Keys))drops[id]=Math.Max(1,(int)Math.Floor(drops[id]*multiplier*(1+miningSkill*.05)+.5));return drops;}
 }
}
