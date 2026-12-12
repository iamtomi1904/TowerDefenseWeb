using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 [Serializable] public class LakePlant{public double x,z,size,phase;public string kind;}
 [Serializable] public sealed class LakePlantArt{public string kind,map,glow;public int width,height;}
 [Serializable] public sealed class LakePlantDefinition{public LakePlantArt[] kinds;}
 public static class SilverLakePlants {
  public static List<LakePlant> Plan(){var result=new List<LakePlant>();void Add(double a,double r,string kind,double size,double phase){double x=224+Math.Cos(a)*34*r,z=-236+Math.Sin(a)*26*r;if(!SilverWatershed.OnBankPath(x,z))result.Add(new LakePlant{x=x,z=z,kind=kind,size=size,phase=phase});}
   for(int i=0;i<156;i++)Add(i*2.399963,1.08+i%7*.065,"moon-grass",1.5+i%4*.2,i);
   for(int i=0;i<64;i++)Add(i*2.399963,1.1+i%5*.055,"moonflower",1.7+i%3*.15,i);
   for(int i=0;i<112;i++)Add(i*2.399963,.85+i%5*.022,"silver-aquatic",1.7+i%4*.18,i);
   for(int i=0;i<8;i++)Add(i*2.399963,Math.Sqrt((i+.5)/8)*.46,"silver-lotus",5+i%3*.45,i);
   for(int i=0;i<24;i++)Add(i*Math.PI*2/24+.15,1.24+i%3*.14,"white-pear",7.5+i%3*.5,i);
   Add(.7,1.45,"silver-lake-ruin",10,.7);Add(2.5,1.32,"silver-lake-ruin",10,2.5);Add(4.2,1.4,"silver-lake-ruin",10,4.2);
   foreach(double a in new[]{.4,1.7,3.1,4.8})Add(a,1.45,"moon-lamp",3.8,a);return result;
  }
  public static bool Placement(string kind,double ground,double water)=>kind=="silver-lotus"?ground<water-.4:kind=="silver-aquatic"?ground<water+.08&&ground>water-1.9:ground>water+.15;
  public static List<LakePlant> Available(NativeTerrainField field)=>Plan().FindAll(p=>Placement(p.kind,field.GroundHeight(p.x,p.z),field.Water(p.x,p.z)));
  public static bool CanDeplete(string kind)=>kind=="moonflower"||kind=="moon-grass"||kind=="moon-stone";
  public static double Height(NativeTerrainField field,LakePlant p,double time,bool bob=true)=>p.kind=="silver-lotus"?field.Water(p.x,p.z)+.055+(bob?Math.Sin(time*.7+p.phase)*.015:0):field.GroundHeight(p.x,p.z)+.025;
  public static Vector3[] Vertices(NativeTerrainField field,LakePlant p,LakePlantArt art,double time=0,bool bob=true){float ratio=(float)((double)art.height/art.width);float bottom=(float)(ratio*(.94-.5)-ratio*.5),top=(float)(ratio*(.94-.5)+ratio*.5);var rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);var origin=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)Height(field,p,time,bob),(float)p.z));float size=(float)p.size;return new[]{origin+rotation*(new Vector3(-.5f,bottom,0)*size),origin+rotation*(new Vector3(.5f,bottom,0)*size),origin+rotation*(new Vector3(-.5f,top,0)*size),origin+rotation*(new Vector3(.5f,top,0)*size)};}
 }
}
