using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceTowerPuzzle TowerPuzzle{get;private set;}public SourceDiscoveryBits Discovery{get;private set;}bool towerGhostPage;NativeTowerPuzzleView towerPuzzleView;
  void InitializeTowerPuzzle(){TowerPuzzle=new SourceTowerPuzzle(Content.Json<TowerPuzzleDefinition>("tower-puzzle.json"));TowerPuzzle.Restore(State.towerPuzzle);Discovery=new SourceDiscoveryBits();Discovery.Restore(State.discovery);InitializeExpeditionMap();Loot.QuestPickup=TakeStoryQuestLoot;Loot.QuestPickedUp=Save;towerPuzzleView=World.gameObject.AddComponent<NativeTowerPuzzleView>();towerPuzzleView.Initialize(this);}
  public const int DiaryChestX=-266,DiaryChestZ=-253;
  public bool DiaryChestReady=>State?.journalPages?.Length>=4&&Housing!=null&&!Housing.HasJournalClaim("tower:diary_cache");
  bool NearDiaryChest()=>Running&&!OutsideUnavailable&&State.health>0&&DiaryChestReady&&WebMath.Hypot(Position.x-DiaryChestX,Position.z-DiaryChestZ)<3.2;
  bool OpenDiaryChestPanel(){
   if(!NearDiaryChest())return false;
   towerGhostPage=false;Panel=true;Tab="Thiên Cầu";EndFitting();return true;
  }
  void ClaimDiaryChest(){
   if(!NearDiaryChest())return;
   double ground=World.Terrain.GroundHeight(DiaryChestX,DiaryChestZ);
   if(!Housing.ClaimStoryReward("tower:diary_cache"))return;
   Loot.Model.Spawn(new[]{
    new Ingredient{id="lam_crystal",count=2},
    new Ingredient{id="lam_crystal_shard",count=6},
    new Ingredient{id="lam_sap",count=2}
   },DiaryChestX,ground,DiaryChestZ,"outside");
   Panel=false;
   Say("Rương Lam Ấn đã mở · nhấn R để nhặt nguyên liệu.");
   Save();
  }
  public bool AtTowerSummit()=>Running&&!OutsideUnavailable&&TowerPuzzle.AtSummit(Position.x,Position.y,Position.z,World.Terrain.GroundHeight(Position.x,Position.z));
  bool NearTowerCache()=>Running&&!OutsideUnavailable&&WebMath.Hypot(Position.x-TowerPuzzle.Definition.chest.x,Position.z-TowerPuzzle.Definition.chest.z)<=3;
  public bool OpenTowerPuzzle(){if(!Running||OutsideUnavailable||State.health<=0)return false;if(NearTowerCache()&&TowerPuzzle.Solved&&!TowerPuzzle.CacheOpened){towerGhostPage=false;Panel=true;Tab="Thiên Cầu";EndFitting();return true;}if(!AtTowerSummit())return false;towerGhostPage=State.hour>=19||State.hour<5;Panel=true;Tab="Thiên Cầu";EndFitting();return true;}
  public bool RecordTowerGhost(){if(State.health<=0||!AtTowerSummit()||!(State.hour>=19||State.hour<5))return false;TowerPuzzle.GhostSeen=true;Save();Say("Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”");return true;}
  public BellResult RotateTowerRing(int i){if(State.health<=0||!AtTowerSummit())return new BellResult{message="Lên đỉnh tháp để xoay Thiên Cầu."};var result=TowerPuzzle.Rotate(i);if(result.solved=="armillary")AddUnlock(ref State.chapterUnlocks.solvedPuzzles,"armillary");Save();towerPuzzleView.Present(0);Say(result.message);return result;}
  public bool ResetTowerRings(){if(State.health<=0||!AtTowerSummit()||!TowerPuzzle.Reset())return false;Save();towerPuzzleView.Present(0);return true;}
  public string OpenTowerCache(){if(State.health<=0||!NearTowerCache()||!TowerPuzzle.Solved)return "Chùm sáng từ Thiên Cầu sẽ chỉ đường tới rương.";if(TowerPuzzle.CacheOpened)return "Rương Mảnh Ấn đã được mở.";TowerPuzzle.CacheOpened=true;if(!StoryProgress.Shards.Contains(1)&&!Loot.Model.Items.Exists(i=>i.quest=="seal_shard_1"))Loot.Model.SpawnQuest("seal_shard_1",TowerPuzzle.Definition.chest.x,Position.y,TowerPuzzle.Definition.chest.z,"outside");var pages=new HashSet<string>(State.journalPages??Array.Empty<string>());if(pages.Count<4){pages.Add("lm:l07");State.journalPages=new List<string>(pages).ToArray();if(pages.Count==4)CompleteStorySide("side:tower_diary");}Save();towerPuzzleView.Present(0);return "Đã ghi trang nhật ký Tháp Canh. Nhấn R để nhặt Mảnh Ấn.";}
  public string LightTowerSignal(){if(State.health<=0||!AtTowerSummit())return "Lên tới đỉnh tháp để đốt lửa hiệu.";if(TowerPuzzle.SignalLit)return "Lửa hiệu đã được thắp.";TowerPuzzle.SignalLit=true;Discovery.Reveal(TowerPuzzle.Definition.summit.x,TowerPuzzle.Definition.summit.z,200);Save();towerPuzzleView.Present(0);return "Lửa hiệu bùng sáng · bản đồ mở trong bán kính 200 bước.";}
  bool TakeStoryQuestLoot(string quest){if(State.health<=0)return false;if(quest=="item_white_mask"){StoryProgress.Mark("rot");if(!Loot.Model.Items.Exists(i=>i.quest=="rot_core_purified"))Housing.ClaimStoryReward("loot:rot_core_purified");AdvanceStoryProgress();Say("Đã nhận Mặt Nạ Trắng · ngăn vật phẩm truyện.");return true;}if(quest=="rot_core_purified"){Housing.ClaimStoryReward("loot:rot_core_purified");Say("Đã nhận Lõi Mục tinh lọc · ngăn vật phẩm truyện.");return true;}if(quest=="amber_figurine"){if(!CrystalRewardReachable()||caveState.figurineTaken)return false;caveState.figurineTaken=true;Housing.ClaimStoryReward("loot:amber_figurine");Say("Đã nhặt tượng Thạch Nhân mắt hổ phách · ghi trong nhật ký.");return true;}int shard=quest=="seal_shard_1"?1:quest=="seal_shard_2"&&EelEncounter.Defeated?2:quest=="seal_shard_3"&&CrystalRewardReachable()?3:0;if(shard==0)return false;StoryProgress.AddShard(shard);AdvanceStoryProgress();Say("Đã nhận "+StoryItemName(quest)+" · ngăn vật phẩm truyện.");return true;}
  void UpdateTowerQuest(){if(TowerPuzzle==null||Indoors)return;if(WebMath.Hypot(Position.x-TowerPuzzle.Definition.summit.x,Position.z-TowerPuzzle.Definition.summit.z)>40)TowerPuzzle.Reset();towerPuzzleView.Present(0);}
  void DrawTowerPuzzle(){
   if(NearDiaryChest()){
    GUILayout.Label("Rương Lam Ấn",title);
    GUILayout.Label("Bốn trang ghép thành dấu rương dưới Tháp Canh.",label);
    if(GUILayout.Button("Mở rương"))ClaimDiaryChest();
    return;
   }
   GUILayout.Label(towerGhostPage?"Hồn Lính Gác":"Thiên Cầu Tháp Đổ",title);if(NearTowerCache()&&TowerPuzzle.Solved&&!TowerPuzzle.CacheOpened){if(GUILayout.Button("Mở Rương Mảnh Ấn"))Say(OpenTowerCache());return;}if(!AtTowerSummit()){GUILayout.Label("Lên đỉnh tháp để chạm Thiên Cầu.");return;}if(towerGhostPage){GUILayout.Label(TowerPuzzle.GhostSeen?(TowerPuzzle.Solved?"“Tìm rương ở nơi ánh sáng chạm đất.”":"“Ta vẫn canh… phía tây nam còn sương.”"):"Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục.",label);if(GUILayout.Button(TowerPuzzle.GhostSeen?"✓ Đã ghi lời canh gác":"Ghi lời canh gác"))RecordTowerGhost();if(GUILayout.Button("Xem Thiên Cầu và lửa hiệu"))towerGhostPage=false;return;}GUILayout.Label(TowerPuzzle.GhostSeen?"Căn cả ba ký hiệu về tây nam, hướng Hồn Lính Gác nhìn về Đầm Lầy Sương Mục.":"Mỗi lần chạm, một vòng xoay 45°. Trở lại khi trời tối để hỏi Hồn Lính Gác.",label);string[] names={"Trăng","Sao Bắc","Cây"},directions={"Bắc","Đông bắc","Đông","Đông nam","Nam","Tây nam","Tây","Tây bắc"};for(int i=0;i<3;i++)if(GUILayout.Button(names[i]+" · "+directions[TowerPuzzle.Angles[i]]))RotateTowerRing(i);if(!TowerPuzzle.Solved&&GUILayout.Button("Đặt vòng về ban đầu"))ResetTowerRings();if(GUILayout.Button("Thắp lửa hiệu"))Say(LightTowerSignal());GUILayout.Label("Mảnh Ấn 1: "+(StoryProgress.Shards.Contains(1)?"Đã nhặt":"Chưa nhặt"));}
 }
}
