using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 public struct PetalPose {public double x,y,z,phase,scale;public bool wet;}
 public sealed class LakePetalMotion {
  readonly NativeTerrainField field;readonly List<LakePlant> trees;public const int FallingCount=240,WaterCount=72;
  static readonly Vector3[] Shape={new Vector3(0,.12f,0),new Vector3(-.065f,.025f,0),new Vector3(-.045f,-.075f,0),new Vector3(0,-.11f,0),new Vector3(.055f,-.04f,0),new Vector3(.07f,.04f,0)};
  public LakePetalMotion(NativeTerrainField field){this.field=field;trees=SilverLakePlants.Plan().FindAll(p=>p.kind=="white-pear");}
  static double Fraction(double n){double v=Math.Sin(n*127.1+311.7)*43758.5453;return v-Math.Floor(v);}
  public PetalPose Falling(int i,double time){var tree=trees[i%trees.Count];double phase=(time*.055+Fraction(i+10))%1,fall=Math.Min(1,phase/.78),angle=Fraction(i+20)*Math.PI*2,startX=tree.x+Math.Cos(angle)*2.2,startZ=tree.z+Math.Sin(angle)*1.8,pull=i%2==0?.34:.045,endX=tree.x+(224-tree.x)*pull+Math.Cos(angle)*1.2,endZ=tree.z+(-236-tree.z)*pull+Math.Sin(angle)*1.2,flutter=Math.Sin(time*.55+i)*.3*Math.Sin(fall*Math.PI),x=startX+(endX-startX)*fall+flutter,z=startZ+(endZ-startZ)*fall,ground=field.GroundHeight(x,z),water=field.Water(x,z);return new PetalPose{x=x,z=z,y=Math.Max(ground,water)+.055+(1-fall)*tree.size*.7,wet=ground<water,phase=phase,scale=(.8+Fraction(i+70)*.5)*(phase>.96?(1-phase)/.04:1)};}
  public PetalPose Water(int i,double time){double angle=i*2.399963,r=.73+Fraction(i+1000)*.23,x=224+Math.Cos(angle)*34*r+Math.Sin(time*.08+i)*.3,z=-236+Math.Sin(angle)*26*r+Math.Cos(time*.07+i)*.2,surface=field.Water(x,z);bool wet=SilverWatershed.InLake(x,z)&&field.GroundHeight(x,z)<surface;return new PetalPose{x=x,y=surface+.07,z=z,wet=wet,scale=wet?1:0};}
  public static void WriteVertices(PetalPose p,int index,double time,bool floating,Vector3[] target,int offset){Quaternion rotation=floating?Quaternion.AngleAxis(90,Vector3.right)*Quaternion.AngleAxis((float)((index+Math.Sin(time*.2+index)*.15)*180/Math.PI),Vector3.forward):Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up)*Quaternion.AngleAxis((float)((time*.4+index)*180/Math.PI),Vector3.forward);var origin=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)p.y,(float)p.z));for(int i=0;i<6;i++)target[offset+i]=origin+rotation*(Shape[i]*(float)p.scale);}
  public Vector3[] Vertices(int index,double time,bool floating){var result=new Vector3[6];WriteVertices(floating?Water(index,time):Falling(index,time),index,time,floating,result,0);return result;}
 }
}
