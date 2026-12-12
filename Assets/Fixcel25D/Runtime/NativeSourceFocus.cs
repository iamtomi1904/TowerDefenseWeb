using System;using System.IO;
namespace Fixcel25D {
 [Serializable]public sealed class SpriteFocusEntry {public string site;public int index,mode;}
 [Serializable]public sealed class SpriteFocusMetadata {public SpriteFocusEntry[] entries;}
 public static class NativeSourceFocus {
  public static int ApplyMetadata(WebSceneReference reference){string file="sprite-focus-"+reference.seed+".json";if(!File.Exists(Path.Combine(Content.Root,file)))return 0;int count=0;foreach(var entry in Content.Json<SpriteFocusMetadata>(file).entries){var site=Array.Find(reference.sites,s=>s.id==entry.site);if(site==null||entry.index<0||entry.index>=site.meshes.Length||entry.mode<1||entry.mode>2)throw new InvalidDataException("Source focus metadata index or mode");site.meshes[entry.index].focusMode=entry.mode;count++;}return count;}
 }
}
