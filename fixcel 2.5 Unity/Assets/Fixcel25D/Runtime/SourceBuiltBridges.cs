using System;using System.Collections.Generic;
namespace Fixcel25D{public static class SourceBuiltBridges{
 public static bool Kind(string kind)=>kind=="wood_bridge"||kind=="stone_bridge";
 static bool Available(PlacedStation d)=>Kind(d.kind)&&!d.unavailable&&string.IsNullOrEmpty(d.room);
 public static double DeckHeight(double x,double z,Func<double,double,double> ground,Func<double,double,double> water,List<PlacedStation> decks){double y=Math.Max(water(x,z)+.35,ground(x,z));foreach(var p in new[]{(2,0),(-2,0),(0,2),(0,-2)})y=Math.Max(y,ground(x+p.Item1,z+p.Item2));foreach(var d in decks)if(Available(d)&&WebMath.Hypot(d.x-x,d.z-z)<=2.1)y=Math.Max(y,d.y);return y;}
 public static double? Platform(double x,double z,double ground,List<PlacedStation> decks){var d=decks.Find(s=>Available(s)&&Math.Abs(s.x-x)<=1.015&&Math.Abs(s.z-z)<=1.015);return d==null?(double?)null:Math.Max(ground,d.y);}
 public static bool Valid(double x,double y,double z,Func<double,double,double> ground,Func<double,double,double> water,Func<double,double,double,bool> blocked,List<PlacedStation> decks){double w=water(x,z);if(y<w+.2||y>w+2.4||blocked(x,z,.7))return false;foreach(var p in new[]{(0,0),(1,1),(-1,1),(1,-1),(-1,-1)}){double h=ground(x+p.Item1,z+p.Item2);if(h<w-6||h>y+.25||blocked(x+p.Item1,z+p.Item2,.25))return false;}
 bool Supported(double px,double py,double pz){foreach(var p in new[]{(2,0),(-2,0),(0,2),(0,-2)}){double h=ground(px+p.Item1,pz+p.Item2);if(h>=py-.5&&h<=py+.25&&!blocked(px+p.Item1,pz+p.Item2,.25))return true;}return false;}
 if(Supported(x,y,z))return true;var remaining=decks.FindAll(Available);var queue=new List<(double x,double y,double z)>{(x,y,z)};for(int i=0;i<queue.Count;i++)for(int j=remaining.Count-1;j>=0;j--){var d=remaining[j];if(Math.Abs(d.y-queue[i].y)>.5||WebMath.Hypot(d.x-queue[i].x,d.z-queue[i].z)>2.1)continue;remaining.RemoveAt(j);if(Supported(d.x,d.y,d.z))return true;queue.Add((d.x,d.y,d.z));}return false;
 }
}}
