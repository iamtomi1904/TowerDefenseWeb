using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class ExplorationClue {public string id,title,site,art,text;public double x,z,size;}
 [Serializable]public sealed class MoonRelicDescription {public string kind,name,text;public double x,z;}
 [Serializable]public sealed class ExplorationClueData {public ExplorationClue[] points,chapter;public MoonRelicDescription[] relics;}
 public partial class PixelGame {
  NativePointClues pointClueView;ExplorationClueData explorationClues;public ExplorationClueData ExplorationClues=>explorationClues??=Content.Json<ExplorationClueData>("exploration-clues.json");
  public ExplorationClue NearbyPointClue(){if(!Running||OutsideUnavailable||State.health<=0)return null;foreach(var clue in ExplorationClues.points)if(WebMath.Hypot(Position.x-clue.x,Position.z-clue.z)<3.2)return clue;return null;}
  public MoonRelicDescription NearbyMoonRelic(){if(!Running||OutsideUnavailable||State.health<=0)return null;MoonRelicDescription nearest=null;double distance=3.4;foreach(var relic in ExplorationClues.relics){double d=WebMath.Hypot(Position.x-relic.x,Position.z-relic.z);if(d<distance){nearest=relic;distance=d;}}return nearest;}
  bool AtHunterCamp(){if(!Running||OutsideUnavailable||State.health<=0)return false;var site=Array.Find(World.Sites,s=>s.code=="L10");return site!=null&&WebMath.Hypot(Position.x-site.x,Position.z-site.z)<7;}
  void ApplyHunterCampVisuals(){if(World?.Exact==null||State==null)return;World.Exact.SetSiteAssetVisible("L10","/world/bone_charm.png",!State.hunterTrail);World.Exact.SetSiteAssetVisible("L10","/world/red_sand_pouch.png",!State.hunterTrail);World.Exact.SetSiteAssetVisible("L10","/world/journal_page.png",!State.hunterTrail);}
  string ReadHunterCamp(){var site=Array.Find(World.Sites,s=>s.code=="L10");if(site==null||OutsideUnavailable||State.health<=0||WebMath.Hypot(Position.x-site.x,Position.z-site.z)>=7)return "Đến gần lều để đọc nhật ký.";if(!State.hunterTrail){State.hunterTrail=true;var wolfHill=Array.Find(World.Sites,s=>s.code=="L14");if(wolfHill!=null)AddUnlock(ref State.chapterUnlocks.hints,wolfHill.id);GiveStoryResource("bone_charm",1);GiveStoryResource("red_sand_pouch",1);ApplyHunterCampVisuals();Save();}return StoryProgress.SideDone.Contains("side:hunter_lost")?"Đã tìm lại di vật của Khải.":"“Chúng đã thấy ta. Hãy lần sang sườn đông Đồi Sói.” · Đã cất Bùa Xương và Túi Cát Đỏ. Mở bản đồ (M) để xem Dấu vết Khải.";}
  void DrawHunterCamp(){GUILayout.Label("Trại Thợ Săn Bỏ Hoang",title);GUILayout.Label(State.hunterTrail?"Tro đã nguội. Bạn đã cất di vật của Khải vào túi truyện.":"Tro đã nguội. Dưới mép lều rách còn cuốn sổ, chiếc bùa xương và túi cát đỏ. Ba vết vuốt cắt qua thân cây; dấu chân sói dẫn về phía nam.",label);GUI.enabled=!State.hunterTrail;if(GUILayout.Button(State.hunterTrail?"Đã ghi vào nhật ký":"Đọc trang cuối của Khải")){Say(ReadHunterCamp());}GUI.enabled=true;}
  public bool InspectPointClue(){var clue=NearbyPointClue();if(clue==null||Math.Abs(Position.y-World.Terrain.GroundHeight(Position.x,Position.z))>2.4)return false;var known=new HashSet<string>(State.inspectedClues??Array.Empty<string>());known.Add(clue.id);State.inspectedClues=new List<string>(known).ToArray();Housing.ClaimStoryReward("clue:"+clue.id.ToLowerInvariant());Save();Say(clue.title+" · đã ghi vào nhật ký.");return true;}
  bool OpenExplorationClue(){var relic=NearbyMoonRelic();var clue=NearbyPointClue();if(relic==null&&clue==null)return false;storyLines=null;motherDialogue=false;Panel=true;Tab="Truyện";EndFitting();return true;}
  void DrawExplorationClue(){var relic=NearbyMoonRelic();if(relic!=null){GUILayout.Label(relic.name,title);GUILayout.Label(relic.text,label);return;}var clue=NearbyPointClue();if(clue==null)return;GUILayout.Label(clue.title,title);GUILayout.Label(clue.text,label);if(GUILayout.Button("Ghi lại dấu vết"))InspectPointClue();}
  bool AtCouncilTable()=>Running&&!OutsideUnavailable&&State.health>0&&WebMath.Hypot(Position.x+18,Position.z+172)<=5;
  string councilMessage;
  bool OpenCouncilMemory(){
   if(!AtCouncilTable()||StoneCircle.Nearby(Position.x,Position.z)>=0)return false;
   if(StoryProgress.Completed.Contains("main:11_second_light")&&Housing.ClaimStoryReward("clue:f10"))Save();
   councilMessage=null;
   Panel=true;EndFitting();Tab="Bàn Hội Đồng";
   return true;
  }
  void DrawCouncilTable(){
   GUILayout.Label("Bàn Hội Đồng",title);
   if(!AtCouncilTable()){GUILayout.Label("Cần đứng cạnh Bàn Hội Đồng.",label);return;}
   bool solved=StoryProgress.Events.Contains("circle");
   bool remembered=StoryProgress.Events.Contains("dream");
   GUILayout.Label(remembered?"Đường Rễ Sáng đã hiện về phía Cây Mẹ.":solved?"Ba hốc đá đang đợi ba Mảnh Ấn.":"Bảy phiến đá bao quanh bàn. Bích họa trong Hang Rễ ghi một vòng sinh trưởng.",label);
   string Shard(int number)=>(StoryProgress.Shards.Contains(number)?"✓ ":"◇ ")+number;
   GUILayout.Label($"Mảnh đã tìm · {Shard(1)} · {Shard(2)} · {Shard(3)}",label);
   if(!remembered&&GUILayout.Button("Đặt ba Mảnh Ấn vào bàn đá"))councilMessage=EnterMemoryDream();
   if(!string.IsNullOrEmpty(councilMessage))GUILayout.Label(councilMessage,label);
   bool mural=Array.IndexOf(State.chapterUnlocks.solvedPuzzles??Array.Empty<string>(),"mural")>=0;
   GUILayout.Label(mural?"Bích họa · Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.":"Dấu vết thứ tự nằm trên bích họa trong Hang Rễ Cổ.",label);
   if(Housing.HasJournalClaim("clue:f10")&&GUILayout.Button("Đọc lại · Bảy hốc trên bàn đá")){
    Tab="Nhiệm vụ";journalPage=1;journalScroll[1]=new Vector2(0,100000);
   }
  }
  bool KnowsChapterClue(string id){
   switch(id){
    case "F1":case "F4":return Array.IndexOf(State.inspectedClues??Array.Empty<string>(),id)>=0||Housing.HasJournalClaim("clue:"+id.ToLowerInvariant());
    case "F2":return Housing.HasJournalClaim("loot:amber_figurine");
    case "F3":return State.hunterTrail;
    case "F5":return StoryProgress.Events.Contains("rot");
    case "F6":return State.constellationDays?.Length>0;
    case "F7":return State.whispers?.Length>0;
    case "F8":return Array.IndexOf(State.chapterUnlocks.solvedPuzzles??Array.Empty<string>(),"mural")>=0;
    case "F9":return Housing.HasJournalClaim("clue:f9")||StoryProgress.Completed.Contains("main:10_heart");
    case "F10":return Housing.HasJournalClaim("clue:f10");
    default:return false;
   }
  }
  void DrawKnownPointClues(){
   var all=ExplorationClues.chapter??ExplorationClues.points;
   int count=0;
   foreach(var clue in all)if(KnowsChapterClue(clue.id))count++;
   GUILayout.Label($"{count}/{all.Length} dấu vết đã được ghi lại.",title);
   if(count==0)GUILayout.Label("Quan sát di vật, đọc bích họa và trò chuyện với những người còn nhớ chuyện cũ.",label);
   foreach(var clue in all){
    if(!KnowsChapterClue(clue.id))continue;
    GUILayout.Label(clue.title,title);
    GUILayout.Label(clue.text,label);
    if(clue.id=="F7")for(int i=0;i<WellVoices.Length;i++)
     if(Array.IndexOf(State.whispers,i)>=0)GUILayout.Label(WellVoices[i],label);
    var point=Array.Find(ExplorationClues.points,p=>p.id==clue.id);
    var site=Array.Find(World.Sites,s=>s.code==clue.site);
    if(point==null&&site==null)continue;
    double x=point!=null?point.x:site.x,z=point!=null?point.z:site.z;
    GUILayout.BeginHorizontal();
    if(GUILayout.Button("Xem nơi tìm thấy"))ShowJournalPoint(x,z,clue.title);
    var pin=Discovery.Pins.Find(p=>p.x==x&&p.z==z&&p.label==clue.title);
    if(pin!=null){
     if(GUILayout.Button("Bỏ ghim"))RemoveExplorationPin(pin.id);
    }else if(GUILayout.Button("Ghim dấu vết")){
     if(Discovery.AddPin(x,z,clue.title)){Say("Đã ghim "+clue.title);Save();}
     else Say("Cần đặt chân tới ô đất này hoặc dọn bớt ghim.");
    }
    GUILayout.EndHorizontal();
   }
  }
 }
}
