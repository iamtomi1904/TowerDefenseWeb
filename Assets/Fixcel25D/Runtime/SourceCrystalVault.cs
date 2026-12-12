using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class CaveBlocker{public double x,z,radius;}
 public static class SourceCrystalVault {
  public static CavePoint WorldCell(CavePoint room,int x,int z)=>new CavePoint(room.x+(x-2)*2,room.z+(z-2)*2);
  public static bool Inside(CavePoint room,double x,double z){var d=WorldCell(room,4,4);return Math.Abs(x-d.x)<1.27&&z>d.z&&z<d.z+2.8;}
  public static CavePoint Drop(CavePoint room){var d=WorldCell(room,4,4);return new CavePoint(d.x,d.z+1.65);}
  public static List<CaveBlocker> Blockers(CavePoint room,bool solved,double px,double pz){var door=WorldCell(room,4,4);var walls=new List<double[]>{new[]{door.x-1.45,door.z+1.4,.38,2.8},new[]{door.x+1.45,door.z+1.4,.38,2.8},new[]{door.x,door.z+2.8,3.25,.38}};if(!solved&&!Inside(room,px,pz))walls.Add(new[]{door.x,door.z,2.9,.38});var result=new List<CaveBlocker>();foreach(var wall in walls){bool vertical=wall[3]>wall[2];double length=Math.Max(wall[2],wall[3]);int count=(int)Math.Ceiling(length/.32);for(int i=0;i<count;i++){double offset=((i+.5)/count-.5)*length;result.Add(new CaveBlocker{x=wall[0]+(vertical?0:offset),z=wall[1]+(vertical?offset:0),radius=.23});}}return result;}
 }
}
