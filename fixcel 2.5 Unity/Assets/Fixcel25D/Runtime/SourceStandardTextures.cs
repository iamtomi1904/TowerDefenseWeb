using System.IO;using UnityEngine;
namespace Fixcel25D {
 public static class SourceStandardTextures {
  static Texture2D dfg;
  public static Texture2D Dfg {get {if(!dfg){dfg=new Texture2D(16,16,TextureFormat.RGHalf,false,true);dfg.name="Original Three DFG RG16F";dfg.LoadRawTextureData(File.ReadAllBytes(Path.Combine(Content.Root,"source-dfg-lut.bytes")));dfg.filterMode=FilterMode.Bilinear;dfg.wrapMode=TextureWrapMode.Clamp;dfg.Apply(false,false);}return dfg;}}
 }
}
