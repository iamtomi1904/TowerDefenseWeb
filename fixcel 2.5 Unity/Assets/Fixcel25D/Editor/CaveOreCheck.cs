using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class CaveOreCheck {
  [Serializable]sealed class Case{public uint seed;public bool legacy,tutorial;public double reward;public CaveOreNode[] nodes;}[Serializable]sealed class Fixture{public Case[] cases;}
  public static void Run(){var data=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/cave-ores-reference.json"));int count=0;foreach(var c in data.cases){var layout=SourceCaveLayout.Generate(c.seed,c.tutorial,c.legacy);var actual=SourceCaveSpawns.Generate(c.seed,layout,c.reward);if(actual.Count!=c.nodes.Length)throw new Exception("Ore count "+c.seed);for(int i=0;i<actual.Count;i++){var a=actual[i];var b=c.nodes[i];if(a.id!=b.id||a.kind!=b.kind||a.x!=b.x||a.z!=b.z||Math.Abs(a.depth-b.depth)>1e-10)throw new Exception("Ore source mismatch "+c.seed+"/"+i);count++;}}File.WriteAllText("Docs/cave-ores-result.json","{\"sourceCases\":"+data.cases.Length+",\"orderedNodes\":"+count+",\"miningInteractionConnected\":false}");Debug.Log("CAVE_ORES_PASSED cases="+data.cases.Length+" nodes="+count);}
 }
}
