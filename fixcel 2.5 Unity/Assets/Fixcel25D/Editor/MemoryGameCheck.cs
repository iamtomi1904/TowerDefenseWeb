using System;using UnityEngine;
namespace Fixcel25D.Editor{public static class MemoryGameCheck{static void Need(bool ok,string m){if(!ok)throw new Exception(m);}public static void Run(){RuntimeSmoke.Run();Saves.WithTemporaryWorlds(Check);}
 static void Guide(PixelGame g,int i){
  Need(g.GuideMemory(i),"Guide start");
  for(int n=0;n<1200&&g.ClickTravelDestination.HasValue;n++){
   g.StepMemoryWalk(.05f,0,0);
   Need(g.InDream&&g.Position.y<1,"Guide left floor");
  }
  Need(WebMath.Hypot(g.Position.x-SourceMemoryDream.Relics[i,0],g.Position.z-SourceMemoryDream.Relics[i,1])<1,"Guide target");
 }
 static void Check(){var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  g.NewWorld(0,20261125,"lam",false);try{foreach(var e in new[]{"stele","ember","elder","roof","spirits","circle"})g.StoryProgress.Mark(e);for(int i=0;i<30&&g.CurrentTutorial!=null;i++)g.AcknowledgeTutorialStep();for(int i=1;i<=3;i++)g.StoryProgress.AddShard(i);
  g.AdvanceStoryProgress();
  g.State.day=7;
  g.State.hour=20;
  g.PlaceMovement(-18,-172);
  g.EnterMemoryDream();
  Need(g.InDream&&g.OutsideUnavailable&&g.Position.z==12,"Memory entry");if(Shader.GetGlobalInt("_FixcelInteriorPointCount")!=1)throw new Exception("Memory point light");typeof(CrystalCaveGameCheck).GetMethod("Capture",System.Reflection.BindingFlags.Static|System.Reflection.BindingFlags.NonPublic).Invoke(null,new object[]{g,"unity-memory-entry"});
  g.InteractMemoryDream();
  Need(g.InDream&&g.Panel,"Exit confirmation");
  g.ToggleMemoryMenu();Guide(g,0);
  g.InteractMemoryDream();
  g.TickMemoryDream(10);
  g.Save();var s=Saves.Load(0);
  Need(s.memoryDream.active&&s.memoryDream.visited.Length==1&&s.x==-18&&s.z==-172,"Memory save");string timeoutFixture=JsonUtility.ToJson(s);
  g.StartWorld(0,s,false);
  Need(g.InDream&&g.MemoryDream.State.visited.Length==1&&Math.Abs(g.MemoryDream.State.remaining-s.memoryDream.remaining)<.001,"Memory resume");
  g.ToggleMemoryMenu();double paused=g.MemoryDream.State.remaining;
  g.TickMemoryDream(1);
  Need(g.MemoryDream.State.remaining==paused,"Memory pause timer");
  g.ToggleMemoryMenu();Guide(g,1);
  g.InteractMemoryDream();Guide(g,2);
  g.InteractMemoryDream();
  Need(!g.InDream&&!g.OutsideUnavailable&&g.StoryProgress.Completed.Contains("main:09_dream")&&g.Position.x==-18&&g.Position.z==-172,"Memory complete/return");
  g.StartWorld(-1,JsonUtility.FromJson<WorldSave>(timeoutFixture),false);
  g.TickMemoryDream(120);
  Need(!g.InDream&&!g.StoryProgress.Events.Contains("dream")&&g.Position.x==-18&&g.Position.z==-172,"Timeout return");if(Shader.GetGlobalInt("_FixcelInteriorPointCount")!=0)throw new Exception("Memory light leak");Debug.Log("MEMORY_GAME_PASSED enter/relic/save/resume/complete/return");}finally{g.TestMode=true;
  g.Slot=-1;}}}}
