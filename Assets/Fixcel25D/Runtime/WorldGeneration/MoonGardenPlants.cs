using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.WorldGeneration {
 [Serializable] public class MoonPlant:LakePlant {public bool flip;}
 [Serializable] public class MoonPlantPlan {public MoonPlant[] plants;}
 public static class MoonGardenPlants {
  public static List<MoonPlant> Available(NativeTerrainField field)=>new List<MoonPlant>(Content.Json<MoonPlantPlan>("moon-plants.json").plants).FindAll(p=>field.GroundHeight(p.x,p.z)>field.Water(p.x,p.z)+.15);
  public static List<Vector3> SparklePoints(NativeTerrainField field){var result=new List<Vector3>();foreach(var p in Available(field))for(int i=0;i<(p.size>5?4:1);i++)result.Add(new Vector3((float)(p.x+Math.Sin(i*2.4+p.phase)*p.size*.25),(float)(field.GroundHeight(p.x,p.z)+p.size*(.22+i*.15)),(float)(p.z+Math.Cos(i*2.4+p.phase)*p.size*.2)));return result;}
  public static Vector3[] Vertices(NativeTerrainField field,MoonPlant p,LakePlantArt art){float ratio=(float)((double)art.height/art.width),bottom=ratio*(-.06f),top=ratio*.94f,size=(float)p.size,flip=p.flip?-1:1;var rotation=Quaternion.LookRotation(PixelWorld.ViewForward,Vector3.up);var origin=WorldCoordinates.ToUnity(new Vector3((float)p.x,(float)(field.GroundHeight(p.x,p.z)+.03),(float)p.z));return new[]{origin+rotation*new Vector3(-.5f*size*flip,bottom*size,0),origin+rotation*new Vector3(.5f*size*flip,bottom*size,0),origin+rotation*new Vector3(-.5f*size*flip,top*size,0),origin+rotation*new Vector3(.5f*size*flip,top*size,0)};}
 }
}
