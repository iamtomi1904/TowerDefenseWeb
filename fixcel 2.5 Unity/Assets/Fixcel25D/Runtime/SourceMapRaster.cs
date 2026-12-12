using System;using UnityEngine;using Fixcel25D.WorldGeneration;
namespace Fixcel25D {
 [Serializable]public sealed class MapFamily {public int id;public int[] rgb;}
 [Serializable]public sealed class MapConfiguration {public MapFamily[] families;public string[] ley;}
 [Serializable]public sealed class MapBuilding {public string id,kind,name,symbol;public double x,z,width,depth;}
 [Serializable]public sealed class MapBuildings {public MapBuilding[] entries;}
 [Serializable]public sealed class MapDistrict {public string id,name,kind;public double x,z,radius;}
 [Serializable]public sealed class MapDistricts {public MapDistrict[] entries;}
 public static class SourceMapRaster {
  static readonly int[] Coast={191,180,128},Temperate={105,154,83},Taiga={157,181,162},Dry={186,160,101},Wetland={86,125,110},Highland={155,151,144};
  static byte Round(double x)=>(byte)Math.Max(0,Math.Min(255,Math.Floor(x+.5)));
  public static Color32 Sample(int i,int rx,int rz,NativeTerrainField field,MapConfiguration config){double x=(rx*64+i%64)*8d+4,z=(rz*64+i/64)*8d+4,h=field.RoadHeight(x,z),water=field.Water(x,z);if(h<water){double t=Math.Min(1,(water-h)/5);return new Color32(Round(86-57*t),Round(168-74*t),Round(177-46*t),255);}var biome=field.Biome(x,z,h);var ground=ChapterGround.Sample(field,x,z,h,water);var family=Array.Find(config.families,c=>c.id==ground.family);int[] basis=biome.id=="coast"?Coast:biome.id=="temperate"?Temperate:biome.id=="taiga"?Taiga:biome.id=="dry"?Dry:biome.id=="wetland"?Wetland:Highland;double east=field.RoadHeight(x+8,z),south=field.RoadHeight(x,z+8),slope=(east-h+south-h)/16,ledge=Math.Max(h-east,h-south),contour=ledge>=field.Settings.stepHeight*.9?.82:1,k=(.88+Math.Min(1,Math.Max(0,h/12))*.22)*(1-Math.Max(-.16,Math.Min(.2,slope*.35)))*contour*(1-field.Canopy(x,z)*.09);byte Channel(int n)=>Round((family==null?basis[n]:basis[n]+(family.rgb[n]*ground.tint[n]-basis[n])*ground.blend)*k);return new Color32(Channel(0),Channel(1),Channel(2),255);}
  public static Color32[] Raster(byte[] mask,int rx,int rz,NativeTerrainField field,MapConfiguration config){var rgba=new Color32[4096];for(int i=0;i<4096;i++)if((mask[i>>3]&(1<<(i&7)))!=0)rgba[i]=Sample(i,rx,rz,field,config);return rgba;}
  public static (double x,double z,double span) Zoom(double x,double z,double span,double next,double u,double v){double target=Math.Max(64,Math.Min(1536,next));return(x+(u-.5)*(span-target),z+(v-.5)*(span-target),target);}
 }
}
