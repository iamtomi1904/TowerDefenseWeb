using System;using System.IO;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class StoryProgressCheck {
  [Serializable]sealed class Case {public QuestProgressSave saved;public bool tutorialDone,ownsHouse;public string[] before,added,again,rewards,completed,events,available,sideDone;}
  [Serializable]sealed class Fixture {public Case[] cases;}
  static bool Same(IEnumerable<string> a,IEnumerable<string> b)=>new HashSet<string>(a).SetEquals(b);
  public static void CheckAndBuild(){
  RuntimeSmoke.Run();
  var g=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
  var save=new WorldSave{seed=20261125,hero="lam",housing=new HouseOwnershipState{claims=new[]{"side:bridge","side:moongate","clue:f9"}},
   questProgress=new QuestProgressSave{sideDone=new[]{"side:herbs"}},
   chapterUnlocks=new ChapterUnlockState{runes=new[]{"hoa"}}};
  g.StartWorld(-1,JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(save)),false);
  if(!g.StoryProgress.SideDone.Contains("side:bridge")||g.StoryProgress.SideDone.Contains("clue:f9")||
     !g.Housing.HasJournalClaim("side:herbs")||!g.Magic.Known.Contains("root_bridge")||
     !g.RecipeAllowedInChapter("mana_potion"))throw new Exception("Side journal recovery");
  int rep=g.Housing.Reputation,feathers=g.Bag.ResourceCount("golden_feather");
  if(g.CompleteStorySide("side:bridge")||g.CompleteStorySide("side:moongate")||g.CompleteStorySide("side:invalid")||
     rep!=g.Housing.Reputation||feathers!=g.Bag.ResourceCount("golden_feather"))throw new Exception("Repeated side rewards");
  int crystals=g.Bag.ResourceCount("lam_crystal");
  if(!g.CompleteStorySide("side:floating")||!g.Magic.Known.Contains("bolt")||
     g.Bag.ResourceCount("lam_crystal")!=crystals+3)throw new Exception("Immediate wind rune combination");
  g.StoryProgress.SideDone.Remove("side:floating");
  g.CompleteStorySide("side:floating");
  if(g.Bag.ResourceCount("lam_crystal")!=crystals+3)throw new Exception("Repeated floating reward");
  Debug.Log("FIXCEL_SIDE_RECONCILE_PASSED");
  var chapter=new WorldSave{seed=20261125,hero="lam",day=5,summitSurveyed=true,hunterTrail=true,hour=8,elapsed=4800,
   tutorialDone=Array.ConvertAll(g.StoryProgress.Definitions.tutorial,q=>q.id),
   originPlant=new OriginPlantSave{x=25,z=26,plantedDay=1,awake=true,wateredDays=new[]{1,3,4}},
   questProgress=new QuestProgressSave{events=new[]{"stele","ember","elder","roof","dream","heart"},shards=new[]{1,2,3}},
   chapterUnlocks=new ChapterUnlockState{solvedPuzzles=new[]{"bells","circle"}},
   housing=new HouseOwnershipState{wallet=37,reputation=12,claims=new[]{"main:02_village","main:03_roof","main:04_spirits"}}};
  g.StartWorld(-1,JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(chapter)),false);
  if(!g.StoryProgress.Completed.Contains("main:10_heart")||!g.StoryProgress.Events.Contains("second_light")||
     g.StoryProgress.Completed.Contains("main:11_second_light")||g.Magic.Known.Contains("gate"))
   throw new Exception("Awake seed must still require charter");
  foreach(var code in new[]{"L04","L06","L17","L07","L08","L12b","L15","L13b","L21","L14"}){
   var site=Array.Find(g.World.Sites,s=>s.code==code);
   if(site==null||Array.FindAll(g.State.chapterUnlocks.hints,h=>h==site.id).Length!=1)
    throw new Exception("Missing or repeated story hint "+code);
  }
  if(g.Housing.Wallet!=37||g.Housing.Reputation!=12||g.Bag.ResourceCount("seal_light")!=0)
   throw new Exception("Repeated main rewards");
  g.StoryProgress.Mark("charter");
  g.AdvanceStoryProgress();
  if(!g.StoryProgress.Completed.Contains("main:11_second_light")||!g.Magic.Known.Contains("gate")||g.Settlement.Level<2)
   throw new Exception("Missing second beacon progression");
  Debug.Log("FIXCEL_MAIN_RECONCILE_PASSED");
  ProjectSetup.Build();
 }
 public static void Run(){var definitions=Content.Json<StoryProgressDefinitions>("story-progress.json");var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/story-progress-reference.json"));int index=0;foreach(var c in fixture.cases){var model=new SourceQuestProgress(definitions);model.Restore(c.saved);if(!Same(model.Completed,c.before))throw new Exception("Story restore differs "+index);var rewards=new List<string>();var added=model.Reconcile(c.tutorialDone,c.ownsHouse,id=>rewards.Add(id));var again=model.Reconcile(c.tutorialDone,c.ownsHouse,id=>rewards.Add(id));if(!Same(added,c.added)||!Same(again,c.again)||!Same(rewards,c.rewards)||!Same(model.Completed,c.completed)||!Same(model.Events,c.events)||!Same(model.SideDone,c.sideDone)||!Same(model.Available().ConvertAll(q=>q.id),c.available))throw new Exception("Source story reconciliation differs "+index);var restored=new SourceQuestProgress(definitions);restored.Restore(JsonUtility.FromJson<QuestProgressSave>(JsonUtility.ToJson(model.Snapshot())));if(!Same(restored.Completed,model.Completed))throw new Exception("Native story snapshot lost valid progress");index++;}RuntimeSmoke.Run();var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();game.TestMode=false;game.PlaceMovement(0,0);if(!game.TryOpenStoryInteraction()||!game.BeginStoryDialogue("stele"))throw new Exception("Beacon dialogue unavailable");for(int n=0;n<3;n++)game.AdvanceStoryDialogue();if(game.StoryProgress.Completed.Contains("main:01_ember"))throw new Exception("Stele alone completes ember");game.TryOpenStoryInteraction();game.BeginStoryDialogue("ember");for(int n=0;n<3;n++)game.AdvanceStoryDialogue();if(game.StoryProgress.Completed.Contains("main:01_ember"))throw new Exception("Tutorial gate bypassed");while(game.CurrentTutorial!=null)game.AcknowledgeTutorialStep();if(!game.StoryProgress.Completed.Contains("main:01_ember")||Array.IndexOf(game.State.chapterUnlocks.runes,"hoa")<0)throw new Exception("First quest/fire rune not linked");var npcs=Content.Json<VillageEndpoints>("village-services-20261125.json");var elder=Array.Find(npcs.npcs,n=>n.role=="elder"&&n.town=="town:origin");game.State.hour=12;game.PlaceMovement(elder.x,elder.z);if(!game.TryOpenStoryInteraction()||!game.BeginStoryDialogue("elder"))throw new Exception("Elder dialogue unavailable");for(int n=0;n<5;n++)game.AdvanceStoryDialogue();if(!game.StoryProgress.Completed.Contains("main:02_village")||game.Housing.Reputation!=5)throw new Exception("Village quest/reputation not linked");game.Housing.Wallet=200;game.Housing.Reputation=10;var door=Array.Find(Content.Json<HouseDoors>("house-doors-20261125.json").doors,d=>d.tier==1&&d.profile!="residents"&&d.profile!="cellar");game.PlaceMovement(door.x,door.z);game.ToggleInterior();game.BuyCurrentHouse();if(!game.StoryProgress.Completed.Contains("main:03_roof")||game.Housing.Wallet!=40)throw new Exception("House quest/reward not linked");game.AdvanceStoryProgress();if(game.Housing.Wallet!=40)throw new Exception("Repeated story reward");game.Save();var saved=JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(game.State));var story=new SourceQuestProgress(definitions);story.Restore(saved.questProgress);if(story.Completed.Count!=3||saved.tutorialDone.Length!=6||Array.IndexOf(saved.chapterUnlocks.blueprints,"fence")<0)throw new Exception("Story save lost progression");game.TestMode=true;File.WriteAllText("Docs/story-progress-result.json","{\"sourceReconciliationCases\":"+fixture.cases.Length+",\"mainDefinitions\":11,\"sideDefinitions\":14,\"runtimeFirstThreeQuests\":true,\"tutorialGate\":true,\"rewardIdempotence\":true,\"storySave\":true,\"remainingQuestGameplay\":false}");Debug.Log("STORY_PROGRESS_PASSED source="+fixture.cases.Length+" beacon/tutorial/elder/house/reward/save");}
 }
}
