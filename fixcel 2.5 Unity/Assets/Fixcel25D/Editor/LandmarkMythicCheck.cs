using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 [Serializable]public sealed class MythicFixture {public string code;public float x,z;public MythicRecord[] records;}
 [Serializable]public sealed class MythicFixtures {public MythicFixture[] fixtures;}
 public static class LandmarkMythicCheck {
 static void Compare(float[] actual,float[] expected,string field){if(actual.Length!=expected.Length)throw new Exception(field+" size differs");for(int i=0;i<actual.Length;i++)if(Math.Abs(actual[i]-expected[i])>1e-5)throw new Exception(field+" differs at "+i+": "+actual[i]+" vs "+expected[i]);}
 public static void Run(){RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.State.hour=12;var view=game.World.GetComponent<NativeLandmarkMythic>();var fixtures=JsonUtility.FromJson<MythicFixtures>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/landmark-mythic.json"));int count=0;foreach(var fixture in fixtures.fixtures){game.TeleportTo(fixture.x,fixture.z);view.Present(count*3);var actual=view.SnapshotRecords();if(actual.Length!=fixture.records.Length||actual.Length>600)throw new Exception(fixture.code+" particle budget differs "+actual.Length+" vs "+fixture.records.Length);for(int i=0;i<actual.Length;i++){var a=actual[i];var e=fixture.records[i];if(a.group!=e.group)throw new Exception("Batch differs");Compare(a.centre,e.centre,fixture.code+" centre");Compare(a.seed,e.seed,fixture.code+" seed");Compare(a.style,e.style,fixture.code+" style");Compare(a.colour,e.colour,fixture.code+" colour");}count++;}Debug.Log("FIXCEL_LANDMARK_MYTHIC_PASSED sites="+count);GardenEffectsReview.Run();}
 }
}
