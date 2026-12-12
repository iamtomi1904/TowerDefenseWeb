using System;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 [Serializable] public class MoonPetalTree { public double x,z,size; }
 [Serializable] public class MoonPetalTrees { public MoonPetalTree[] trees; }
 public sealed class MoonPetalMotion {
  readonly NativeTerrainField field;readonly MoonPetalTree[] trees;public const int Count=220;
  public MoonPetalMotion(NativeTerrainField field){this.field=field;trees=Content.Json<MoonPetalTrees>("moon-petal-trees.json").trees;}
  public PetalPose Pose(int i,double time){var tree=trees[i%trees.Length];double phase=((time*.047+i*.618034)%1+1)%1,fall=Math.Min(1,phase/.88),a=i*2.399963,x=tree.x+Math.Cos(a)*2+(-200-tree.x)*fall*.19+Math.Sin(time*.6+i)*.45*Math.Sin(fall*Math.PI),z=tree.z+Math.Sin(a)*1.7+(-420-tree.z)*fall*.19;return new PetalPose{x=x,z=z,y=Math.Max(field.GroundHeight(x,z),field.Water(x,z))+.06+(1-fall)*tree.size*.78,scale=(phase>.94?(1-phase)/.06:1)*(.7+i%4*.1)};}
 }
}
