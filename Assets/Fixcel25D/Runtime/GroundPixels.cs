using System;using UnityEngine;
namespace Fixcel25D {
 // Original canvases exported by the web terrain functions; no repaint or resampling.
 public static class GroundPixels {
  static Texture2D Load(string name,bool repeat){var original=Content.Texture("terrain-textures/"+name+".png");if(!original)throw new InvalidOperationException("Missing original ground texture: "+name);var texture=UnityEngine.Object.Instantiate(original);texture.name="Original terrain "+name;texture.wrapMode=repeat?TextureWrapMode.Repeat:TextureWrapMode.Clamp;return texture;}
  public static Texture2D Create()=>Load("grass",false);
  public static Texture2D CreateCliff()=>Load("cliff",true);
  public static Texture2D CreateStone()=>Load("stone",true);
 }
}
