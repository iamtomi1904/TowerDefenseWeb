using System;using System.IO;using System.Linq;using System.Reflection;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class VillageFocusBufferCheck {
  public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();int compared=0;Vector4[] retained=null;
   foreach(var location in new[]{new Vector2(-80,0),new Vector2(-65,12),new Vector2(-95,-12),new Vector2(2.4f,2.4f)}){
    game.TeleportTo(location.x,location.y);game.World.Exact.UpdateActors(0);var scene=game.World.Exact;const BindingFlags flags=BindingFlags.Instance|BindingFlags.NonPublic;
    var points=(List<Vector3>)typeof(ExactScene).GetField("villageFocusPoints",flags).GetValue(scene);var selected=(Vector3[])typeof(ExactScene).GetField("villageNearestPoints",flags).GetValue(scene);var uniforms=(Vector4[])typeof(ExactScene).GetField("villageFocusUniforms",flags).GetValue(scene);
    var hero=WorldCoordinates.ToWeb(game.World.Camera.transform.position)-PixelWorld.CameraOffset;var expected=points.OrderBy(p=>WebMath.Hypot(p.x-hero.x,p.z-hero.z)).Take(12).ToArray();if(Shader.GetGlobalInt("_FixcelVillageFocusCount")!=expected.Length)throw new Exception("Focus count changed");
    for(int i=0;i<expected.Length;i++){if(selected[i]!=expected[i])throw new Exception("Focus nearest order changed");var p=game.World.Camera.worldToCameraMatrix.MultiplyPoint3x4(WorldCoordinates.ToUnity(expected[i]));if(Vector3.Distance(new Vector3(uniforms[i].x,uniforms[i].y,uniforms[i].z),p)>.0001f)throw new Exception("Focus view transform changed");compared++;}
    if(retained!=null&&!ReferenceEquals(retained,uniforms))throw new Exception("Focus uniform array was reallocated");retained=uniforms;
   }
   File.WriteAllText("Docs/village-focus-buffer-result.json","{\"comparedNpcPoints\":"+compared+",\"locations\":4,\"uniformBufferReused\":true,\"scope\":\"Live nearest order and projection vs prior LINQ behavior, not measured frame-time improvement\"}");Debug.Log("FIXCEL_VILLAGE_FOCUS_BUFFER_PASSED points="+compared);
  }
 }
}
