using System;using UnityEngine;
namespace Fixcel25D{
 [Serializable]public sealed class CaveDifficultyEntry{public int x,z;public double hp,damage,loot;}
 [Serializable]public sealed class CaveDifficulties{public CaveDifficultyEntry[] caves;public CaveDifficultyEntry At(double x,double z)=>Array.Find(caves,c=>c.x==x&&c.z==z)??throw new InvalidOperationException("Missing source cave difficulty: "+x+","+z);}
 [Serializable]public sealed class CaveFaunaDefinitions{public CaveAnimalDefinition[] definitions;}
 public partial class PixelGame{
  CaveAnimalDefinition[] caveAnimalDefinitions;string CaveAnimalName(string species)=>Array.Find(caveAnimalDefinitions,d=>d.id==species)?.name??species;NativeCaveHazardView caveHazardView;NativeCaveFaunaView caveFaunaView;public SourceCaveFauna CaveFauna{get;private set;}
  void InitializeCaveFauna(){caveAttackId=null;caveNoise=0;lastCavePosition=null;uint seed=SourceCaveLayout.Seed(State.seed,CaveDoorX,CaveDoorZ);var definitions=Content.Json<CaveFaunaDefinitions>("cave-fauna-reference.json").definitions;caveAnimalDefinitions=definitions;var difficulty=Content.Json<CaveDifficulties>("cave-difficulty.json").At(CaveDoorX,CaveDoorZ);var animals=wolfCaveMode?CrystalCave.Wolf.Details.animals:SourceCaveFaunaSpawn.Generate(seed,CrystalCave.Layout,CrystalCave.Floor,CrystalCave.Room,definitions,difficulty.hp);CaveFauna=new SourceCaveFauna(unchecked((int)seed),animals,definitions,CrystalCave.Floor.Height,difficulty.damage,difficulty.loot);CaveFauna.Restore(caveState.fauna,CrystalCave.Layout.size);caveFaunaView=CrystalCave.gameObject.AddComponent<NativeCaveFaunaView>();caveFaunaView.Initialize(this);caveHazardView=CrystalCave.gameObject.AddComponent<NativeCaveHazardView>();caveHazardView.Present(CaveFauna.Hazards);}
 }
}



