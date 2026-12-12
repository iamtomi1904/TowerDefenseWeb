using System;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 [Serializable] public sealed class LakeInsectArt {public string id,map;public int count;public bool butterfly;}
 [Serializable] public sealed class LakeInsectDefinition {public LakeInsectArt[] kinds;}
 public struct InsectPose {public double x,y,z,scaleX,scaleY;public float wingSeed;}
 public static class LakeInsectFlight {
  public static InsectPose Pose(NativeTerrainField field,bool butterfly,int index,double time,double centerX=224,double centerZ=-236,double radiusX=34,double radiusZ=26){int i=index;double a=i*2.399963+Math.Sin(time*.08+i)*.09,r=butterfly?1.15+i%4*.09:.83+i%4*.065,x=centerX+Math.Cos(a)*radiusX*r+Math.Sin(time*.55+i)*1.7,z=centerZ+Math.Sin(a)*radiusZ*r+Math.Cos(time*.42+i*1.3)*1.2,y=Math.Max(field.GroundHeight(x,z),field.Water(x,z))+1+i%3*.35+Math.Sin(time*(butterfly?1.4:.9)+i)*.28,size=butterfly?.75:.95;return new InsectPose{x=x,y=y,z=z,scaleX=(Math.Cos(time*.55+i)<0?-1:1)*size,scaleY=size,wingSeed=(float)(i*.73)};}
  public static Vector3[] Vertices(InsectPose p,bool halo=false){var output=new Vector3[4];WriteVertices(p,output,0,halo);return output;}
  public static void WriteVertices(InsectPose p,Vector3[] output,int offset,bool halo=false){float half=halo?1.1f:.5f;var rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);var origin=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)p.y,(float)p.z));float sx=(float)p.scaleX,sy=(float)p.scaleY;output[offset]=origin+rotation*new Vector3(-half*sx,-half*sy,0);output[offset+1]=origin+rotation*new Vector3(half*sx,-half*sy,0);output[offset+2]=origin+rotation*new Vector3(-half*sx,half*sy,0);output[offset+3]=origin+rotation*new Vector3(half*sx,half*sy,0);}
 }
}
