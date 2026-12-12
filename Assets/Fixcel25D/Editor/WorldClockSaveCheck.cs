using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {public static class WorldClockSaveCheck {
 static void Need(bool ok,string message){if(!ok)throw new Exception(message);}
 public static void Run(){
  int cases=0;double max=0;
  foreach(double start in new[]{0,.016666667,799.99999,800,1199.9,12345.678901,999999.123456}){
   var save=new WorldSave{elapsed=start,day=1+(int)Math.Floor((8+start/1200*24)/24),hour=(float)((8+start/1200*24)%24)};
   var clock=WorldClock.Restore(save);Need(clock.Elapsed==start,"Precise elapsed lost on load");
   double expected=start;foreach(double dt in new[]{.016666667,.05,.033333333,1.5,1200.0}){clock.Advance(dt);expected+=dt;clock.Capture(save);var restored=WorldClock.Restore(JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(save)));double error=Math.Abs(restored.Elapsed-expected);max=Math.Max(max,error);Need(error<1e-9,"Save/load changed effect phase");Need(restored.Day==1+(int)Math.Floor((8+expected/1200*24)/24),"Day rollover differs from web");Need(Math.Abs(restored.Hour-(8+expected/1200*24)%24)<1e-9,"Hour differs from web");clock=restored;cases++;}
  }
  var legacy=JsonUtility.FromJson<WorldSave>("{\"version\":1,\"day\":7,\"hour\":22}");Need(Math.Abs(WorldClock.Restore(legacy).Elapsed-7900)<1e-9,"Legacy day/hour migration changed");
  var stale=new WorldSave{day=2,hour=8,elapsed=0};Need(WorldClock.Restore(stale).Elapsed==1200,"Stale elapsed overrode edited day/hour");
  RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var state=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(game.State));state.elapsed=12345.678901;state.day=1+(int)Math.Floor((8+state.elapsed/1200*24)/24);state.hour=(float)((8+state.elapsed/1200*24)%24);game.StartWorld(-1,state,true);var flame=game.World.GetComponentInChildren<NativeBeaconFlame>();Need(flame!=null,"Beacon not present after loading");var mesh=flame.GetComponentInChildren<MeshFilter>().sharedMesh;var loaded=mesh.vertices;flame.Present(state.elapsed);var expectedVertices=mesh.vertices;for(int i=0;i<loaded.Length;i++)Need((loaded[i]-expectedVertices[i]).sqrMagnitude<1e-10,"Load did not present saved beacon phase");
  File.WriteAllText("Docs/world-clock-save-result.json","{\"clockCases\":"+cases+",\"maxElapsedError\":"+max.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"legacyMigration\":true,\"liveBeaconPhaseOnLoad\":true,\"testNoSave\":true}");Debug.Log("FIXCEL_WORLD_CLOCK_SAVE_PASSED cases="+cases+" error="+max);
 }
}}
