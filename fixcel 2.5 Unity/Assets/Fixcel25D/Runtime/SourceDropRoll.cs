using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class SourceDropEntry{public string id;public int min,max;public double chance=1;}
 public static class SourceDropRoll {
  public static Dictionary<string,int> Roll(int seed,string nodeId,SourceDropEntry[] drops,int strike=0){uint hash=2166136261u^unchecked((uint)seed);unchecked{foreach(char c in nodeId+":"+strike)hash=(hash^c)*16777619u;}var rng=new ForestRandom(unchecked((int)hash));var result=new Dictionary<string,int>();foreach(var d in drops){if(rng.Next()>d.chance)continue;int count=d.min+(int)Math.Floor(rng.Next()*(d.max-d.min+1));if(count>0)result[d.id]=(result.TryGetValue(d.id,out int old)?old:0)+count;}return result;}
 }
}
