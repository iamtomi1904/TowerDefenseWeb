using System;using System.Collections.Generic;using UnityEngine;using static Fixcel25D.WorldGeneration.WorldMath;
namespace Fixcel25D.WorldGeneration {
 [Serializable] public sealed class GroundCoverItem{public double x,y,z,angle,scale;public string kind;}
 public static class NativeGroundCover {
  // Keep web generation deterministic. Cull submerged grass before batching the visible mesh.
  public static List<GroundCoverItem> DryCover(NativeTerrainField field,int cx,int cz,int cols,Func<double,double,bool> exclude=null){
   var cover=Generate(field,cx,cz,cols,exclude);
   cover.RemoveAll(p=>p.y-.015<=field.Water(p.x,p.z)+.12);
   return cover;
  }
  public static List<GroundCoverItem> Generate(NativeTerrainField field,int cx,int cz,int cols,Func<double,double,bool> exclude=null){var items=new List<GroundCoverItem>();double ts=field.Settings.tileSize;for(int dz=0;dz<cols;dz++)for(int dx=0;dx<cols;dx++){int gx=cx*cols+dx,gz=cz*cols+dz;var rng=new ForestRandom(unchecked(field.Seed^gx*73856093^gz*19349663^0x5a712));double x=(gx+.25+rng.Next()*.5)*ts,z=(gz+.25+rng.Next()*.5)*ts,y=field.Height(x,z);if(Hypot(x,z)<14||exclude!=null&&exclude(x,z)||y<=field.Settings.waterLevel+.12)continue;var h=field.Habitat(x,z);if(h.slope>.5||Array.IndexOf(new[]{"sand","gravel","granite","limestone","rocky","marsh"},h.soil)>=0)continue;if(Math.Abs(field.Height(x+.6,z)-y)>.08||Math.Abs(field.Height(x-.6,z)-y)>.08||Math.Abs(field.Height(x,z+.6)-y)>.08||Math.Abs(field.Height(x,z-.6)-y)>.08)continue;double humus=field.Surface(x,z,y).humus,chance=(.12+h.canopy*.25+h.moisture*.14)*(.65+humus*.7);if(rng.Next()>chance)continue;items.Add(new GroundCoverItem{x=x,y=y+.015,z=z,angle=rng.Next()*Math.PI*2,scale=.75+rng.Next()*.5,kind=h.canopy>.5&&rng.Next()<.35+humus*.45?"leaves":"grass"});if(items.Count>=96)return items;}return items;}
  static Color Hex(string s){ColorUtility.TryParseHtmlString(s,out var c);return c.linear;}
  public static Mesh Build(List<GroundCoverItem> items){var positions=new List<Vector3>();var colors=new List<Color>();var motion=new List<Vector2>();var dark=Hex("#547a32");var light=Hex("#94b65a");var leaf=Hex("#a38b52");
   foreach(var item in items){var rng=new ForestRandom(unchecked((int)Math.Floor(item.x*971)^(int)Math.Floor(item.z*1237)));bool grass=item.kind=="grass";
    void Add(double x,double y,double z,Color c){positions.Add(WorldCoordinates.ToUnity(new Vector3((float)(item.x+(x*Math.Cos(item.angle)-z*Math.Sin(item.angle))*item.scale),(float)(item.y+y*item.scale),(float)(item.z+(x*Math.Sin(item.angle)+z*Math.Cos(item.angle))*item.scale))));colors.Add(c);double weight=Clamp(y/.3);motion.Add(new Vector2(grass?(float)(weight*weight):0,grass?(float)(y*item.scale):0));}
    for(int i=0;i<(grass?5:4);i++){double x=(rng.Next()-.5)*.4,z=(rng.Next()-.5)*.4;if(grass){double h=.12+rng.Next()*.18,bend=(rng.Next()-.5)*.16,w=.025;Add(x-w,0,z,dark);Add(x+w,0,z,dark);Add(x+bend+w,h*.7,z,dark);Add(x-w,0,z,dark);Add(x+bend+w,h*.7,z,dark);Add(x+bend-w,h*.7,z,dark);Add(x+bend-w,h*.7,z,light);Add(x+bend+w,h*.7,z,light);Add(x+bend,h,z,light);}else{double length=.07+rng.Next()*.08;Add(x-length,0,z,leaf);Add(x,.006,z+.035,leaf);Add(x+length,0,z,leaf);Add(x-length,0,z,leaf);Add(x+length,0,z,leaf);Add(x,.006,z-.035,leaf);}}
   }var mesh=new Mesh{indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};mesh.SetVertices(positions);mesh.SetColors(colors);mesh.SetUVs(0,motion);var indices=new int[positions.Count];for(int i=0;i<indices.Length;i+=3){indices[i]=i;indices[i+1]=i+2;indices[i+2]=i+1;}mesh.SetTriangles(indices,0);mesh.RecalculateNormals();mesh.RecalculateBounds();var bounds=mesh.bounds;bounds.Expand(.3f);mesh.bounds=bounds;return mesh;
  }
 }
}
