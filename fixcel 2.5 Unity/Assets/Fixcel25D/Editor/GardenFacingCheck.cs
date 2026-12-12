using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 [Serializable]public sealed class GardenFacingFrame {public int index;public double gaze;public float[] delta;}
 [Serializable]public sealed class GardenFacingFrames {public GardenFacingFrame[] frames;}
 public static class GardenFacingCheck {
 public static void Run(){var frames=JsonUtility.FromJson<GardenFacingFrames>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/garden-facing.json"));var data=Content.Json<GardenEffectData>("garden-effects-20261125.json");foreach(var frame in frames.frames){var entry=Array.Find(data.entries,e=>e.kind=="person"&&e.index==frame.index);var rotation=NativeGardenEffects.Facing(entry,frame.gaze);foreach(var axis in new[]{Vector3.right,Vector3.up,Vector3.forward}){var d=frame.delta;var expected=WorldCoordinates.ToUnity(new Vector3(d[0]*axis.x+d[4]*axis.y+d[8]*axis.z,d[1]*axis.x+d[5]*axis.y+d[9]*axis.z,d[2]*axis.x+d[6]*axis.y+d[10]*axis.z));if(Vector3.Distance(rotation*WorldCoordinates.ToUnity(axis),expected)>1e-6)throw new Exception("Original garden Euler rotation differs");}}double gaze=NativeGardenEffects.Gaze(0,4,0,.05);if(gaze<=0||gaze>=.18||NativeGardenEffects.Gaze(gaze,20,0,.05)>=gaze)throw new Exception("Gaze damping differs");Debug.Log("FIXCEL_GARDEN_FACING_PASSED frames="+frames.frames.Length);}
 }
}
