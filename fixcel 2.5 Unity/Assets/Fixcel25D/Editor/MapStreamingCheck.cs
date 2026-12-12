using System;
using UnityEngine;
namespace Fixcel25D.Editor {
 public static class MapStreamingCheck {
  public static void Run(){
   int cases=0;foreach(double aspect in new[]{.5625,1.0,16.0/9,21.0/9,32.0/9})foreach(double zoom in new[]{7.5,11,15,20,32})foreach(bool low in new[]{false,true}){
    int cap=low?3:4;double factor=1.15*Math.Max(1/Math.Sin(Math.PI/6),aspect),max=Math.Min(low?16:20,cap*28/factor);int expected=Math.Min(cap,Math.Max(2,(int)Math.Ceiling(Math.Min(zoom,max)*factor/28)+1));
    if(MapStreaming.Radius(zoom,aspect,low)!=expected||Math.Abs(MapStreaming.MaxZoom(aspect,low)-max)>1e-10)throw new Exception("Map streaming differs from web");cases++;
   }
   Debug.Log("FIXCEL_MAP_STREAMING_PASSED cases="+cases);RuntimeSmoke.Run();
  }
 }
}
