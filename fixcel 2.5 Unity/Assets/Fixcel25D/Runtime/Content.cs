using System;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D {
 [Serializable] public class Art { public string id,path,normal,glow,icon,atlas; public int width,height,frameSize; public float foot=.94f; }
 [Serializable] public class ArtList { public Art[] entries; }
 [Serializable] public class MapInfo {public int seed,width,height,stride;public float minX,minZ,tile;public string file;}
 [Serializable] public class MapList {public MapInfo[] maps;}
 [Serializable] public class Placement {public string id,kind,label,site,building,resource;public float x,y,z,size,doorX,doorZ;public bool flip,precise;public double preciseX,preciseY,preciseZ;public MotionPoint Sample=>precise?new MotionPoint(preciseX,preciseY,preciseZ):new MotionPoint(x,y,z);public Vector3 Position=>new Vector3(x,y,z);}
 [Serializable] public class WorldData {public Placement[] placements;public ResourceNode[] resources;}
 [Serializable] public class ResourceNode {public string id,kind,item,tool,space;public float x,z,size;public int count,days,hits,tier;}
 [Serializable] public class Site {public string code,name,id,kind;public float x,z,areaRadius;}
 [Serializable] public class SiteList {public Site[] sites;}
 [Serializable] public class Drop {public string id;public int min,max;public float chance=1;}
 [Serializable] public class Nature {public string id,name;public int hits;public bool tree,mineral;public Drop[] drops;public double extent;public WorldGeneration.EcologyRule ecology;}
 [Serializable] public class NatureList {public Nature[] resources;}
 [Serializable] public class Quest {public string id,title,text,target;public string[] deps;}
 [Serializable] public class Rules {public Quest[] main,side;}
 [Serializable] public class Wearable {public string id,slot;}
 [Serializable] public class Pose {public string action;public int direction,frame;public float[] head,handR,handL;}
 [Serializable] public class CharacterData {public string[] actions;public Wearable[] wearables;public Pose[] poses;}
 public static class Content {
  public static string Root=>Path.Combine(Application.streamingAssetsPath,"Fixcel25D");
  public static string Read(string file)=>File.ReadAllText(Path.Combine(Root,file));
  public static T Json<T>(string file)=>JsonUtility.FromJson<T>(Read(file));
  static Dictionary<string,Art> arts;
  static readonly Dictionary<string,Texture2D> textures=new Dictionary<string,Texture2D>();
  public static Art Art(string id){if(arts==null){arts=new Dictionary<string,Art>();foreach(var a in Json<ArtList>("art.json").entries)arts[a.id]=a;}return id!=null&&arts.TryGetValue(id,out var result)?result:null;}
  static bool IsNormalMap(string path){var name=Path.GetFileNameWithoutExtension(path);return name.EndsWith("-normal",StringComparison.OrdinalIgnoreCase)||name.EndsWith("_normal",StringComparison.OrdinalIgnoreCase)||name.EndsWith(".normal",StringComparison.OrdinalIgnoreCase);}
  public static Texture2D Texture(string path,bool linear=false){if(string.IsNullOrEmpty(path))return null;linear|=IsNormalMap(path);string key=(linear?"L:":"C:")+path;if(textures.TryGetValue(key,out var t)&&t)return t;var file=Path.Combine(Root,path);if(!File.Exists(file)){textures[key]=null;return null;}t=new Texture2D(2,2,TextureFormat.RGBA32,false,linear);t.name=path;t.LoadImage(File.ReadAllBytes(file));t.filterMode=FilterMode.Point;t.wrapMode=TextureWrapMode.Clamp;textures[key]=t;return t;}
  public static void Release(){foreach(var t in textures.Values)if(t)UnityEngine.Object.Destroy(t);textures.Clear();}
 }
}
