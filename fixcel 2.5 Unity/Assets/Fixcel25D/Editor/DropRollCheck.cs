using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class DropRollCheck {
  [Serializable]sealed class Amount{public string id;public int count;}[Serializable]sealed class Case{public int seed,strike;public string id;public SourceDropEntry[] drops;public Amount[] expected;}[Serializable]sealed class Fixture{public Case[] cases;}
  public static void Run(){var data=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/drop-roll-reference.json"));foreach(var c in data.cases){var got=SourceDropRoll.Roll(c.seed,c.id,c.drops,c.strike);if(got.Count!=c.expected.Length)throw new Exception("Drop key count");foreach(var e in c.expected)if(!got.TryGetValue(e.id,out int n)||n!=e.count)throw new Exception("Drop roll mismatch "+c.id);}File.WriteAllText("Docs/drop-roll-result.json","{\"sourceCases\":"+data.cases.Length+",\"gameplayMiningConnected\":false}");Debug.Log("DROP_ROLL_PASSED cases="+data.cases.Length);}
 }
}
