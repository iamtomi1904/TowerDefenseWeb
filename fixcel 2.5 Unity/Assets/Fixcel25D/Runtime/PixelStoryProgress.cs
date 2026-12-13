using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed partial class SourceHouseOwnership {public bool ClaimStoryReward(string id)=>claims.Add(id);public bool HasJournalClaim(string id)=>claims.Contains(id);}
 public partial class PixelGame {
  public SourceLeyBalance LeyBalance{get;private set;}public SourceQuestProgress StoryProgress{get;private set;}string[] storyLines;int storyLine;string storyEvent,storyTitle;readonly HashSet<string> tutorialDone=new HashSet<string>();
  public StoryQuestDefinition CurrentTutorial=>StoryProgress==null?null:Array.Find(StoryProgress.Definitions.tutorial,s=>!tutorialDone.Contains(s.id));
  static QuestProgressSave MigrateLegacyQuestProgress(WorldSave state){
   var completed=new HashSet<string>(state?.completedQuests??Array.Empty<string>());var events=new List<string>();
   void Include(string quest,params string[] unlocks){if(!completed.Contains(quest))return;foreach(var value in unlocks)if(!events.Contains(value))events.Add(value);}
   Include("main:01_ember","stele","ember");Include("main:02_village","elder");Include("main:03_roof","roof");Include("main:04_spirits","spirits");Include("main:05_circle","circle");Include("main:06_shards");Include("main:07_charter","charter");Include("main:08_rot","rot");Include("main:09_dream","dream");Include("main:10_heart","heart");Include("main:11_second_light","second_light");
   var shards=completed.Contains("main:06_shards")?new[]{1,2,3}:Array.Empty<int>();return new QuestProgressSave{completed=new List<string>(completed).ToArray(),events=events.ToArray(),shards=shards,sideDone=state?.chapterUnlocks?.sideDone??Array.Empty<string>()};
  }
  void RestoreMapClues(){
   var u=State.chapterUnlocks;
   var hints=new List<string>(u.hints??Array.Empty<string>());
   void Mark(params string[] codes){
    foreach(var code in codes){
     var site=Array.Find(World.Sites,s=>s.code==code);
     if(site!=null&&!hints.Contains(site.id))hints.Add(site.id);
    }
   }
   if(StoryProgress.Completed.Contains("main:02_village"))Mark("L04","L06","L17");
   if(StoryProgress.Events.Contains("circle")||StoryProgress.Completed.Contains("main:05_circle"))Mark("L07","L08","L12b");
   if(State.summitSurveyed)Mark("L15","L13b","L21");
   if(State.hunterTrail)Mark("L14");
   u.hints=hints.ToArray();
  }
  // Recover one-shot events from persistent world state, then let the normal
  // dependency graph decide what can complete. Never replay a claimed payout.
  void ReconcileLoadedChapter(){
   foreach(var id in StoryProgress.Completed)Housing.ClaimStoryReward(id);
   var solved=State.chapterUnlocks.solvedPuzzles??Array.Empty<string>();
   if(Array.IndexOf(solved,"bells")>=0)StoryProgress.Mark("spirits");
   if(Array.IndexOf(solved,"circle")>=0)StoryProgress.Mark("circle");
   var plant=State.originPlant;
   if(plant!=null&&plant.awake&&plant.wateredDays.Length==3&&
      Array.TrueForAll(plant.wateredDays,day=>day<=State.day))StoryProgress.Mark("second_light");
   AdvanceStoryProgress();
   RestoreMapClues();
   if(StoryProgress.Completed.Contains("main:11_second_light")){
    State.realmLevel=Math.Max(2,State.realmLevel);
    Settlement.Level=Math.Max(Settlement.Level,State.realmLevel);
   }
  }
  ResourceNode[] journalLotus;
  void InitializeStoryProgress(){journalLotus=null;InitializeSettlement();NormalizeWhispers();LeyBalance=new SourceLeyBalance();LeyBalance.Restore(State.leyBalance);StoryProgress=new SourceQuestProgress(Content.Json<StoryProgressDefinitions>("story-progress.json"));StoryProgress.Restore(State.questProgress??MigrateLegacyQuestProgress(State));tutorialDone.Clear();foreach(var id in State.tutorialDone??Array.Empty<string>())if(Array.Exists(StoryProgress.Definitions.tutorial,s=>s.id==id))tutorialDone.Add(id);State.chapterUnlocks??=new ChapterUnlockState();foreach(var id in State.chapterUnlocks.sideDone??Array.Empty<string>())if(Array.Exists(StoryProgress.Definitions.side,s=>s.id==id))StoryProgress.SideDone.Add(id);
   // Older saves may retain only the reward ledger or only the journal.
   foreach(var quest in StoryProgress.Definitions.side){
    if(Housing.HasJournalClaim(quest.id))StoryProgress.SideDone.Add(quest.id);
    else if(StoryProgress.SideDone.Contains(quest.id))Housing.ClaimStoryReward(quest.id);
   }
   storyLines=null;SyncStoryUnlocks();CaptureStoryProgress();}
  void CaptureStoryProgress(){if(StoryProgress==null||State==null)return;State.leyBalance=LeyBalance.Snapshot();State.questProgress=StoryProgress.Snapshot();State.completedQuests=State.questProgress.completed;State.tutorialDone=new List<string>(tutorialDone).ToArray();State.chapterUnlocks.sideDone=State.questProgress.sideDone;}
  public void MarkTutorialProgress(string id){if(StoryProgress==null||!Array.Exists(StoryProgress.Definitions.tutorial,s=>s.id==id)||!tutorialDone.Add(id))return;AdvanceStoryProgress();}
  void UpdateStoryTutorial(){if(StoryProgress==null)return;if(WebMath.Hypot(Position.x-2.4,Position.z-2.4)>5)MarkTutorialProgress("move");if(Craft.Stations.Exists(s=>string.IsNullOrEmpty(s.room)&&s.kind=="workbench"&&!s.unavailable))MarkTutorialProgress("bench");if(Bag.GearCount>0)MarkTutorialProgress("tool");}
  public void AcknowledgeTutorialStep(){if(CurrentTutorial==null)return;tutorialDone.Add(CurrentTutorial.id);AdvanceStoryProgress();Save();}
  public string[] AdvanceStoryProgress(){if(StoryProgress==null)return Array.Empty<string>();bool owns=false;foreach(var door in houseDoors.doors)owns|=Housing.Owns(door.id);var all=new List<string>();for(int pass=0;pass<3;pass++){UpdateCharterCondition();var added=StoryProgress.Reconcile(CurrentTutorial==null,owns,RewardStoryMain);SyncStoryUnlocks();all.AddRange(added);if(added.Length==0)break;}InviteRescuedHunter();CaptureStoryProgress();return all.ToArray();}
  void AddUnlock(ref string[] values,string id){var set=new List<string>(values??Array.Empty<string>());if(!set.Contains(id))set.Add(id);values=set.ToArray();}
  void RewardStoryMain(string id){if(id=="main:02_village")RestoreMapClues();if(!Housing.ClaimStoryReward(id))return;var unlock=State.chapterUnlocks;if(id=="main:02_village"){Housing.Reputation=Math.Min(100,Housing.Reputation+5);}if(id=="main:03_roof"){Housing.Wallet=Math.Min(100000000,Housing.Wallet+20);AddUnlock(ref unlock.blueprints,"fence");}if(id=="main:04_spirits"){GiveStoryResource("seal_light",3);GiveStoryResource("seal_grow",3);}if(id=="main:10_heart"&&!Array.Exists(Bag.Slots,s=>s?.item=="root_staff"&&Bag.IsGear(s))){var gear=Bag.CreateCraftedGear("root_staff");if(Bag.Add(gear.id,1,gear.durability,gear.uid)==1)Bag.Equip(gear.uid);else Loot.Model.SpawnGear(gear,Position.x,Position.y,Position.z,CurrentLootSpace);}if(id=="main:11_second_light")State.realmLevel=Math.Max(2,State.realmLevel);Say("Nhật ký cập nhật · "+id);}
  void GiveStoryResource(string id,int amount){int n=Bag.Add(id,amount);if(n<amount)Loot.Model.Spawn(new[]{new Ingredient{id=id,count=amount-n}},Position.x,Position.y,Position.z,CurrentLootSpace);}
  void SyncStoryUnlocks(){Shader.SetGlobalFloat("_FixcelEastGateOpen",StoryProgress.Completed.Contains("main:11_second_light")?1:0);var s=StoryProgress;var u=State.chapterUnlocks;bool HasRune(string id)=>Array.IndexOf(u.runes??Array.Empty<string>(),id)>=0;void Rune(string id)=>AddUnlock(ref u.runes,id);void Spell(string id)=>AddUnlock(ref u.spells,id);void Recipe(string id)=>AddUnlock(ref u.recipes,id);if(s.Completed.Contains("main:01_ember"))Rune("hoa");if(s.Completed.Contains("main:03_roof"))AddUnlock(ref u.blueprints,"fence");if(s.Completed.Contains("main:04_spirits")){u.magicTier=Math.Max(1,u.magicTier);Rune("mam");Spell("light");Spell("grow");AddUnlock(ref u.blueprints,"rune_bench");foreach(var id in new[]{"rune_bench","seal_light","seal_grow","rot_antidote"})Recipe(id);if(Array.IndexOf(u.solvedPuzzles??Array.Empty<string>(),"mural")>=0)Rune("re");}if(s.Completed.Contains("main:05_circle"))Rune("mon");if(s.Shards.Contains(1))Rune("thach");if(s.Shards.Contains(2))Rune("thuy");if(s.Shards.Contains(3))Rune("phong");if(s.SideDone.Contains("side:floating"))Rune("phong");if(HasRune("mam")&&HasRune("thach"))Spell("shield");if(HasRune("re")&&HasRune("thach"))Spell("bind");if(s.Completed.Contains("main:08_rot")||HasRune("hoa")&&HasRune("phong"))Spell("bolt");if(s.Completed.Contains("main:09_dream")||s.SideDone.Contains("side:whisper")){Rune("nhan");Spell("sight");}if(s.Completed.Contains("main:10_heart")){u.magicTier=Math.Max(2,u.magicTier);Recipe("root_staff");}if(s.Completed.Contains("main:11_second_light"))Spell("gate");if(s.SideDone.Contains("side:bridge"))Spell("root_bridge");if(s.SideDone.Contains("side:herbs"))Recipe("mana_potion");if(s.SideDone.Contains("side:moon_lotus"))Recipe("lotus_soup");if(s.SideDone.Contains("side:alpha_wolf"))Recipe("white_wolf_coat");if(s.SideDone.Contains("side:fireflies"))Recipe("furn_firefly_jar");SyncConsumableRank();SyncMagicUnlocks();}
  bool AtStoryBeacon()=>Running&&!OutsideUnavailable&&State.health>0&&WebMath.Hypot(Position.x,Position.z)<7;
  VillageEndpoint StoryElder(){if(!Running||OutsideUnavailable||State.health<=0)return null;var npc=NearbyVillageNpc();return npc?.town=="town:origin"&&npc.role=="elder"?npc:null;}
  public bool TryOpenStoryInteraction(){if(OpenBeaverDam())return true;if(OpenResonanceStone())return true;if(OpenPetrifiedGarden())return true;if(OpenExplorationClue())return true;if(AtHunterCamp()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(AtWhisperWell()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(AtSummitSurvey()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(AtFallsPocket()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(AtOldBridge()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(AtMoonGate()){motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}motherDialogue=AtMotherReward()&&RootGuardianEncounter.Defeated;if(motherDialogue){storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}if(!AtSettlementPillar()&&!AtStoryBeacon()&&StoryElder()==null)return false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();return true;}
  public bool BeginStoryDialogue(string key){if(key=="stele"||key=="ember"){if(!AtStoryBeacon())return false;}else if(key!="elder"||StoryElder()==null)return false;storyEvent=key;storyLine=0;storyTitle=key=="stele"?"Bia Ấn Văn":key=="ember"?"Tàn Lửa Cuối Cùng":"Già Lau";storyLines=key=="stele"?new[]{"Bảy đêm liền, bạn mơ thấy ngọn lửa xanh trắng.","Trên đá khắc một tam giác ôm lấy ngọn lửa: ấn Hỏa.","“Hạt giống cần người gieo.”"}:key=="ember"?new[]{"Một đốm lửa lam nằm yên trong lòng bàn tay.","Nó không đốt da. Từ xa, một tiếng chuông rất khẽ vang lên.","Khi trời tối, hãy nhìn những vệt sáng rời khỏi Đèn Hiệu."}:new[]{"Lửa còn thì người còn. Cậu đã thấy ánh lam rồi phải không?","Bến Lau vẫn giữ một bếp lửa qua mùa sương.","Phía đông có thung lũng bằng. Dựng lấy một mái nhà trước.","Rồi nghe tiếng chuông trong rừng; đừng vội đuổi theo bóng tối.","Ông kéo tay áo xuống. Trước khi bàn tay khuất đi, một ngọn lửa lam nhỏ lóe trên chiếc nhẫn đồng."};return true;}
  public bool AdvanceStoryDialogue(){if(storyLines==null)return false;if(storyEvent=="elder"?StoryElder()==null:!AtStoryBeacon()){storyLines=null;return false;}if(++storyLine<storyLines.Length)return true;if(storyEvent==null){storyLines=null;return true;}StoryProgress.Mark(storyEvent);if(storyEvent=="elder")Housing.ClaimStoryReward("clue:f9");storyLines=null;AdvanceStoryProgress();Save();Panel=false;
   if(storyEvent=="ember"&&CurrentTutorial!=null)Say("Đã ghi nhận Tàn Lửa · hoàn tất hướng dẫn để bắt đầu hành trình.");return true;}
  void DrawStoryInteraction(){if(NearBorderGate()!=null){DrawBorderVision();return;}if(AtBeaverDam()){DrawBeaverDam();return;}if(!OutsideUnavailable&&WebMath.Hypot(Position.x-219,Position.z+311)<=4){DrawResonanceStone();return;}if(NearbyPetrified()>=0){DrawPetrifiedGarden();return;}if(NearbyMoonRelic()!=null||NearbyPointClue()!=null){DrawExplorationClue();return;}if(AtHunterCamp()){DrawHunterCamp();return;}if(AtWhisperWell()){DrawWhisperWell();return;}if(AtSummitSurvey()){DrawSummitSurvey();return;}if(AtFallsPocket()){DrawFallsPocket();return;}if(AtOldBridge()){DrawOldBridge();return;}if(AtMoonGate()){DrawMoonGate();return;}if(AtSettlementPillar()){DrawSettlementPillar();return;}if(motherDialogue){if(AtMotherReward())DrawMotherReward();else GUILayout.Label("Đến gặp Già Lau dưới gốc Cây Mẹ.");return;}if(storyLines!=null){GUILayout.Label(storyTitle,title);GUILayout.Label(storyLines[storyLine],label);if(GUILayout.Button(storyLine+1<storyLines.Length?"Tiếp":"Gấp lại"))AdvanceStoryDialogue();return;}if(AtStoryBeacon())DrawOriginBeacon();else if(StoryElder()!=null){DrawSettlementInvitation(StoryElder());if(GUILayout.Button("Hỏi chuyện Già Lau"))BeginStoryDialogue("elder");}else GUILayout.Label("Đến gần Đèn Hiệu hoặc Già Lau để tiếp tục.");}
  float borderVisionUntil;
  Site NearBorderGate(){
   if(OutsideUnavailable||State.health<=0)return null;
   foreach(var site in World.Sites)
    if((site.code=="L16N"||site.code=="L16E"||site.code=="L16S"||site.code=="L16W")&&WebMath.Hypot(Position.x-site.x,Position.z-site.z)<9)return site;
   return null;
  }
  bool OpenBorderVision(){
   var site=NearBorderGate();
   if(site==null)return false;
   if(Array.IndexOf(State.chapterUnlocks.hints??Array.Empty<string>(),site.id)<0){
    AddUnlock(ref State.chapterUnlocks.hints,site.id);
    Save();
   }
   motherDialogue=false;storyLines=null;Panel=true;Tab="Truyện";EndFitting();
   borderVisionUntil=Time.unscaledTime+2f;
   return true;
  }
  void DrawBorderVision(){
   var site=NearBorderGate();
   var (view,region)=site.code switch {
    "L16N"=>("north","núi tuyết"),"L16E"=>("east","biển"),
    "L16S"=>("south","sa mạc"),_=>("west","đầm lầy")
   };
   bool open=site.code=="L16E"&&StoryProgress.Completed.Contains("main:11_second_light");
   GUILayout.Label(site.name,title);
   GUILayout.Label(open?"Rễ phong ấn đã rút. Lối sang vùng tiếp theo đã mở.":"Rễ đen quấn quanh cổng. Một lớp sương tím che khuất vùng phía sau.",label);
   float height=Mathf.Clamp(Screen.height*.32f,80f,288f);
   var area=GUILayoutUtility.GetRect(1f,10000f,height,height,GUILayout.ExpandWidth(true));
   if(Time.unscaledTime<borderVisionUntil){
    var vision=Content.Texture("openworld-art/v39/border-vision-"+view+".png");
    if(vision)GUI.DrawTexture(area,vision,ScaleMode.ScaleToFit);
   }
   GUILayout.Label("Thoáng thấy "+region+" phía bên kia.",label);
   if(GUILayout.Button("Chạm cổng lần nữa"))borderVisionUntil=Time.unscaledTime+2f;
   if(GUILayout.Button("Rời cổng"))Panel=false;
  }
  static readonly string[] InscriptionTitles={"Đêm Tàn Lửa","Rễ dưới chân đèn","Lời người giữ đèn"};
  static readonly string[] Inscriptions={
   "Sau Đêm Tàn Lửa, chỉ còn ánh lam trên bệ đá này. Hội Giữ Đèn đã giữ cho ngọn lửa cuối cùng cháy tới bình minh.",
   "Chậu đồng lạnh tay. Qua vết nứt trên đá, một rễ Cây Mẹ truyền Nguyên Khí lên bấc. Bên đèn chưa từng có một thanh củi.",
   "Khi đêm xuống, hãy ở lại trong vòng ấn cho vết thương khép miệng. Khi lên đường, hãy nhìn về phía ngọn lửa nghiêng."
  };
  Vector2 inscriptionScroll;
  void DrawOriginBeacon(){
   inscriptionScroll=GUILayout.BeginScrollView(inscriptionScroll);
   GUILayout.Label("Ngọn lửa không khói",title);
   GUILayout.Label(State.hero=="phong"?"Không có trên bản đồ nào cả… vậy mình sẽ là người vẽ nó.":"Lửa này… gọi mình à?",label);
   GUILayout.Label("Một bia đá đứng cạnh chậu đồng. Ngọn lửa lam vẫn cháy.",label);
   if(GUILayout.Button((StoryProgress.Events.Contains("stele")?"✓ ":"")+"Đọc bia Ấn Văn"))BeginStoryDialogue("stele");
   int unlocked=Math.Min(Inscriptions.Length,StoryProgress.Completed.Count);
   GUILayout.Label($"Bia Ấn Văn · {1+unlocked}/4 trang đã mở",label);
   for(int i=0;i<unlocked;i++){
    if(!GUILayout.Button($"Trang {i+2} · {InscriptionTitles[i]}"))continue;
    storyEvent=null;
    storyTitle=InscriptionTitles[i];
    storyLines=new[]{Inscriptions[i]};
    storyLine=0;
   }
   if(unlocked<Inscriptions.Length)GUILayout.Label($"Trang {unlocked+2} mở sau nhiệm vụ chính kế tiếp.",label);
   if(GUILayout.Button((StoryProgress.Events.Contains("ember")?"✓ ":"")+"Chạm Tàn Lửa"))BeginStoryDialogue("ember");
   if(GUILayout.Button("Rời Đèn Hiệu"))Panel=false;
   GUILayout.EndScrollView();
  }
  void DrawJournalWorld(){
   bool lit=StoryProgress.Completed.Contains("main:11_second_light");
   if(!lit&&!StoryProgress.SideDone.Contains("side:whisper")){
    GUILayout.Label("Những vùng đất sau màn sương",title);
    GUILayout.Label("Bảy tiếng vọng dưới Giếng Thì Thầm sẽ giúp bạn ghép lại bản đồ những vùng đất xa.",label);
    GUILayout.Label($"Đã nghe {State.whispers?.Length??0}/7 tiếng vọng",label);
    return;
   }
   var map=Content.Texture("openworld-art/chapter-ui/world-map-frame.png");
   if(map){
    float height=Mathf.Clamp(Screen.height*.48f,160f,540f);
    var rect=GUILayoutUtility.GetRect(1f,10000f,height,height,GUILayout.ExpandWidth(true));
    GUI.DrawTexture(rect,map,ScaleMode.ScaleToFit);
   }
   GUILayout.Label("Rừng Khởi Nguyên · Chương 1",title);
   GUILayout.Label(lit?"Đèn Hiệu thứ hai đã thức. Rễ phong ấn Cổng Đông đã rút, hành trình tiếp theo chờ ở bên kia.":"Sương chưa tan trên những vùng đất xa. Bản phác thảo giữ lại những gì giếng đã kể.",label);
  }
  int journalPage;
  Vector2? journalTarget=>Discovery?.Target is MapPin t?new Vector2((float)t.x,(float)t.z):null;
  static readonly string[] JournalPages={"Hành trình","Manh mối","Địa danh","Ấn Văn","Thế giới"};
  readonly Vector2[] journalScroll=new Vector2[JournalPages.Length];
  void ShowJournalPoint(double x,double z,string name){
   CenterMapAt(x,z);
   Discovery.Track(x,z,name);
   mapPlaces=true;
   Tab="Bản đồ";
  }
  void DrawJournalPlaces(){
   GUILayout.Label($"{discoveredSites.Count} / {World.Sites.Length} địa điểm đã đặt chân tới",title);
   foreach(var site in World.Sites){
    if(!discoveredSites.Contains(site.id))continue;
    GUILayout.Label($"{site.name} · ({site.x}, {site.z})",label);
    GUILayout.BeginHorizontal();
    if(GUILayout.Button("Xem trên bản đồ"))ShowJournalPoint(site.x,site.z,site.name);
    var pin=Discovery.Pins.Find(p=>p.x==site.x&&p.z==site.z&&p.label==site.name);
    if(pin!=null){
     if(GUILayout.Button("Bỏ ghim"))RemoveExplorationPin(pin.id);
    }else if(GUILayout.Button("Ghim địa danh")){
     if(Discovery.AddPin(site.x,site.z,site.name)){
      Say("Đã ghim "+site.name);
      Save();
     }else Say(Discovery.Pins.Count>=32?"Đã đủ 32 ghim. Hãy bỏ bớt ghim trên bản đồ.":"Cần khám phá đúng ô đất của địa danh này.");
    }
    GUILayout.EndHorizontal();
   }
  }
  void DrawStoryJournal(){
   journalPage=GUILayout.Toolbar(journalPage,JournalPages);
   journalScroll[journalPage]=GUILayout.BeginScrollView(journalScroll[journalPage]);
   if(journalPage==2)DrawJournalPlaces();
   else if(journalPage==1)DrawKnownPointClues();
   else if(journalPage==3)DrawRuneJournal();
   else if(journalPage==4)DrawJournalWorld();
   else DrawJournalQuests();
   GUILayout.EndScrollView();
  }
  static readonly string[] JournalRuneNames={"ᛉ  Mầm","△  Hỏa","≋  Thủy","◇  Thạch","〰  Phong","Ѱ  Rễ","◈  Nhãn","∩  Môn"};
  static readonly string[] JournalMoons={"Không trăng","Trăng khuyết","Bán nguyệt","Trăng tròn"};
  void DrawRuneJournal(){
   int phase=LunarRules.Phase(State.day);
   GUILayout.Label($"{JournalMoons[phase]} · Ngày {State.day}",title);
   GUILayout.Label($"Cân Bằng Mạch · {Math.Floor(LeyBalance.Value+.5)}/100",label);
   GUILayout.Label($"Sức phép hôm nay +{Math.Round((LunarRules.Power(State.day)-1)*100)}% · Bán nguyệt +10% · Trăng tròn +25%",label);
   bool ember=StoryProgress.Events.Contains("ember");
   GUILayout.Label(ember?"Tàn Lửa · Cảm Mạch":"Một ngọn lửa đang chờ",title);
   GUILayout.Label(ember?"Tàn Lửa vẫn ở bên bạn khi gục ngã. Ban đêm bạn thấy Linh Mạch nối Đèn Hiệu với rừng.":"Tìm đọc bia Ấn Văn bên Đèn Hiệu.",label);
   if(State.meadowInsight)GUILayout.Label("Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn +10%.",label);
   for(int i=0;i<SourceMagicState.RuneIds.Length;i++)
    if(Magic.Runes.Contains(SourceMagicState.RuneIds[i]))GUILayout.Label(JournalRuneNames[i],title);
   GUILayout.Label("Kết hợp ấn, môi chất và vật dẫn. Cần hiểu công thức trước khi thi triển.",label);
  }
  void RestoreMissingStoryDrops(){
   // SpawnQuest deduplicates by quest ID, preserving existing drop positions.
   void Recover(string key,double x,double z){
    if(!Loot.Model.Items.Exists(i=>i.quest==key))
     Loot.Model.SpawnQuest(key,x,World.Height((float)x,(float)z),z,"outside");
   }
   if(TowerPuzzle.Solved&&TowerPuzzle.CacheOpened&&!StoryProgress.Shards.Contains(1))
    Recover("seal_shard_1",TowerPuzzle.Definition.chest.x,TowerPuzzle.Definition.chest.z);
   if(EelEncounter.Defeated&&!StoryProgress.Shards.Contains(2))Recover("seal_shard_2",-252,84);
   if(RotEncounter.Defeated&&!StoryProgress.Events.Contains("rot"))Recover("item_white_mask",-458,474);
  }
  // A quest can have several independent destinations, or move as the player progresses.
  bool DrawMainObjectives(string id){
   void Check(bool done,string text)=>GUILayout.Label((done?"✓ ":"◇ ")+text,label);
   void Point(string text,double x,double z){
    if(GUILayout.Button($"{text} · Bản đồ ({x:0}, {z:0})"))ShowJournalPoint(x,z,text);
   }
   var story=StoryProgress;
   switch(id){
    case "main:01_ember":
     Check(story.Events.Contains("stele"),"Đọc bia Ấn Văn");
     Check(story.Events.Contains("ember"),"Chạm Tàn Lửa");
     break;
    case "main:02_village":{
     var elder=Array.Find(villageEndpoints.npcs,n=>n.town=="town:origin"&&n.role=="elder");
     if(elder==null)break;
     Point("Gặp Già Lau · nhấn G để trò chuyện",elder.x,elder.z);
     return true;
    }
    case "main:03_roof":{
     Check(Housing.Reputation>=10,"Uy tín mua nhà · "+Housing.Reputation+"/10");
     HouseDoor cheapest=null;
     foreach(var h in houseDoors.doors){
      if(h.profile=="residents"||h.profile=="cellar"||h.tier<1)continue;
      if(cheapest==null||h.tier<cheapest.tier||h.tier==cheapest.tier&&
       WebMath.Hypot(h.x-Position.x,h.z-Position.z)<WebMath.Hypot(cheapest.x-Position.x,cheapest.z-Position.z))cheapest=h;
     }
     if(cheapest!=null){
      int price=cheapest.tier*180;
      Check(Housing.Wallet>=price,"Tiền mua nhà · "+Housing.Wallet+"/"+price+" đồng");
      Point("Vào "+cheapest.label+" · mở mục Nhà",cheapest.x,cheapest.z);
     }
     GUILayout.Label("Hoặc tự xây nhà, không cần uy tín mua nhà.",label);
     foreach(var project in Construction.Projects)if(project.kind=="house")
      Point("Móng nhà · giai đoạn "+(project.phase+1)+"/"+project.phases.Length,project.x,project.z);
     return true;
    }
    case "main:04_spirits":
     if(!story.Events.Contains("knock")){
      GUILayout.Label("Ở trong nhà hoặc gần nhà của bạn từ 20 giờ đến trước 4 giờ để nghe tiếng gõ.",label);
      foreach(var h in houseDoors.doors)if(h.profile!="cellar"&&Housing.Owns(h.id))Point(h.label,h.centerX,h.centerZ);
      return true;
     }
     if(SpiritBells.Guide<3){
      var next=SpiritBells.Definitions.wisps[SpiritBells.Guide];
      GUILayout.Label("Ma trơi xuất hiện từ 19 giờ đến trước 5 giờ.",label);
      Point("Ma trơi "+(SpiritBells.Guide+1)+"/3",next.x,next.z);
      return true;
     }
     GUILayout.Label("Đã theo đủ ba ma trơi · Giai điệu hoàn thành "+SpiritBells.Round+"/3",label);
     break;
    case "main:05_circle":
     if(!RootMural.Solved){
      GUILayout.Label("Giữ G bên từng nấm rễ trong 2 giây · "+Array.FindAll(RootMural.Lit,v=>v).Length+"/3",label);
      Point("Cửa Hang Rễ Cổ",16,-6);
     }else GUILayout.Label("Bích họa · Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn",label);
     GUILayout.Label("Đá đã đánh đúng · "+StoneCircle.Cursor+"/7",label);
     break;
    case "main:06_shards":
     GUILayout.Label("Đã nhặt "+story.Shards.Count+"/3 mảnh · Có thể tìm theo bất kỳ thứ tự nào.",label);
     for(int n=1;n<=3;n++){
      string key="seal_shard_"+n;
      string name=StoryItemName(key);
      if(story.Shards.Contains(n)){Check(true,name);continue;}
      var drop=Loot.Model.Items.Find(item=>item.quest==key);
      if(drop!=null&&drop.space=="outside")Point("Nhặt "+name,drop.x,drop.z);
      else if(n==1){
       var dest=TowerPuzzle.Solved?TowerPuzzle.Definition.chest:TowerPuzzle.Definition.summit;
       Point(TowerPuzzle.Solved?"Rương Tháp Canh":"Đỉnh Tháp Canh",dest.x,dest.z);
      }else if(n==2)Point("Hồ Gương Trăng",-252,84);
      else Point(drop!=null?"Vào hang nhặt Mảnh Ấn":"Cửa Hang Tinh Thạch",420,-378);
     }
     return true;
    case "main:07_charter":
     Check(Settlement.Level>=1,"Thành lập lãnh địa");
     Check(Settlement.Residents.Count>=2,"Cư dân "+Settlement.Residents.Count+"/2");
     Check(Craft.Stations.Exists(b=>b.kind=="rune_pillar"&&string.IsNullOrEmpty(b.room)),"Dựng Trụ Ấn ngoài trời");
     Check(Magic.Runes.Contains("mam")&&Magic.Runes.Count>=2,"Hiểu Ấn Mầm và một ấn khác");
     break;
    case "main:08_rot":{
     var mask=Loot.Model.Items.Find(i=>i.quest=="item_white_mask");
     if(mask!=null){Point("Nhặt Mặt Nạ Trắng",mask.x,mask.z);return true;}
     if(PurifyPillars.Solved){
      GUILayout.Label(RotBossStatus,label);
      Point("Vua Slime Mục",RotEncounter.Boss?.x??-458,RotEncounter.Boss?.z??474);
      return true;
     }
     int need=Array.FindAll(PurifyPillars.Lit,v=>!v).Length;
     GUILayout.Label("Đốt rễ đen bằng đuốc đang cháy hoặc Ánh Lam. Mỗi cột cần 1 Nhựa Lam.",label);
     Check(Bag.Count("lam_sap")>=need,"Nhựa Lam trong túi · "+Bag.Count("lam_sap")+"/"+need);
     if(Bag.Count("lam_sap")<need)Point("Tìm Nhựa Lam ở Hang Rễ Cổ",16,-6);
     for(int i=0;i<3;i++){
      string name="Cột "+(i+1);
      if(PurifyPillars.Lit[i])Check(true,name+" đã sáng");
      else Point(name+(PurifyPillars.Burned[i]?" · Dâng Nhựa Lam":" · Đốt rễ đen"),purifyPoints[i].x,purifyPoints[i].z);
     }
     return true;
    }
    case "main:09_dream":
     if(SourceMemoryDream.FullMoon(State.day,State.hour))GUILayout.Label("Đang là đêm trăng tròn · đến bàn đá trước 5 giờ.",label);
     else{
      int night=State.day;
      while(LunarRules.Phase(night)!=3)night++;
      GUILayout.Label("Kỳ trăng tròn tiếp theo · 19 giờ ngày "+night,label);
     }
     Point("Bàn đá Vòng Đá Câm Lặng",-18,-172);
     return true;
    case "main:10_heart":
     if(!RootLamps.Solved){
      GUILayout.Label("Giữ Ánh Lam gần mỗi Đèn Rễ trong 3 giây.",label);
      for(int i=0;i<3;i++)if(RootLamps.Lit[i])Check(true,"Đèn Rễ "+(i+1));
       else Point("Đèn Rễ "+(i+1),SourceRootLamps.Points[i,0],SourceRootLamps.Points[i,1]);
      return true;
     }
     break;
    case "main:11_second_light":
     var plant=State.originPlant;
     if(plant==null){
      foreach(var b in Craft.Stations)if(b.kind=="rune_pillar"&&string.IsNullOrEmpty(b.room))Point("Gieo gần Trụ Ấn",b.x,b.z);
     }else{
      int count=plant.wateredDays.Length;
      GUILayout.Label("Gọi Mầm · "+Math.Min(3,count)+"/3 ngày · "+(count>=3?"Chờ đêm từ 19 giờ":Array.IndexOf(plant.wateredDays,State.day)>=0?"Hôm nay đã gọi, hãy quay lại ngày mai":"Hôm nay chưa gọi"),label);
      Point("Hạt Khởi Nguyên",plant.x,plant.z);
     }
     return true;
   }
   return false;
  }
  void DrawSideObjective(StoryQuestDefinition quest){
   void Point(string text,double x,double z){
    if(GUILayout.Button($"{text} · Bản đồ ({x:0}, {z:0})"))ShowJournalPoint(x,z,text);
   }
   void Count(string text,int have,int need){
    GUILayout.Label((have>=need?"✓ ":"◇ ")+text+" · "+have+"/"+need,label);
   }
   int night=Math.Max(0,State.day-(State.hour<6?1:0));
   var player=Indoors?interiorReturn:Position;
   switch(quest.id){
    case "side:herbs":
    case "side:smith":
    case "side:fisher":{
     if(quest.id=="side:fisher"){
      Count("Cá chép tự câu",State.carpCatches,5);
      Count("Cá trê tự câu",State.catfishCatches,1);
     }
     foreach(var entry in SideDeliveryCost(quest.id))
      Count(Catalog.Name(entry.id)+" trong túi",Bag.Count(entry.id),entry.count);
     var npc=Array.Find(villageEndpoints.npcs,n=>VillageSideId(n)==quest.id);
     if(npc==null)break;
     Point(npc.name,npc.x,npc.z);
     return;
    }
    case "side:hunter_lost":
     if(!State.hunterTrail)break;
     Point("Cửa hang sói",270,300);
     return;
    case "side:alpha_wolf":
    case "side:moongate":{
     bool gate=quest.id=="side:moongate";
     var recorded=State.constellationDays??Array.Empty<int>();
     if(gate)Count("Chòm sao đã ghi",recorded.Length,3);
     if(LunarRules.FullMoon(State.day,State.hour)&&(!gate||Array.IndexOf(recorded,night)<0))
      GUILayout.Label("Trăng tròn · còn thời gian đến 05:00.",label);
     else{
      int d=State.day;
      while(LunarRules.Phase(d)!=3||gate&&Array.IndexOf(recorded,d)>=0)d++;
      GUILayout.Label("Đêm trăng tròn tiếp theo · ngày "+d+" lúc 19:00",label);
     }
     if(!gate)break;
     Point("Cổng Nguyệt",-200,-420);
     return;
    }
    case "side:moon_lotus":{
     GUILayout.Label(State.hour>=22||State.hour<2?"Sen đang trong giờ nở.":"Chờ từ 22:00 đến trước 02:00.",label);
     journalLotus??=Array.FindAll(World.Data.resources,n=>n.item=="moon_lotus"&&n.space=="outside");
     ResourceNode nearest=null;
     double best=double.MaxValue;
     foreach(var node in journalLotus){
      var state=ChapterState(node);
      if(!SourceChapterResourceTime.Visible(node,state,State.day,State.hour))continue;
      double distance=WebMath.Hypot(player.x-node.x,player.z-node.z);
      if(distance<best){best=distance;nearest=node;}
     }
     if(nearest!=null){Point("Sen Trăng",nearest.x,nearest.z);return;}
     break;
    }
    case "side:beaver_dam":
     if(State.damChoice==null)Point("Đập Hải Ly",176,28);
     else{
      GUILayout.Label("Vào hang và khai thác một mỏ để hoàn thành.",label);
      Point("Cửa hang đã lộ",176,SourceDamWater.Z(State.damChoice));
     }
     return;
    case "side:tower_diary":{
     if(worldSitesView!=null)foreach(var ruin in worldSitesView.Sites){
      if(ruin.kind!="ruin"||Array.IndexOf(State.lootedSites??Array.Empty<string>(),ruin.id)>=0)continue;
      Point("Tàn tích chưa tìm kiếm gần đây",ruin.x,ruin.z);
      return;
     }
     if(TowerPuzzle.CacheOpened){GUILayout.Label("Tìm thêm tàn tích chưa mở trong rừng.",label);return;}
     break;
    }
    case "side:fireflies":
     GUILayout.Label(State.weather!="clear"?"Cần trời quang.":"Trời quang · bắt từ 19:00 đến trước 05:00.",label);
     for(int i=0;i<12;i++)if(FireflyAvailable(i)){
      var f=FireflyPoint(i);Point("Đom đóm đêm nay",f.x,f.y);return;
     }
     Point("Bãi đom đóm",116,80);
     return;
    case "side:bridge":
     Count("Đá",Bag.Count("stone"),20);
     Count("Ván",Bag.Count("plank"),10);
     Point("Đầu Cầu Đá Cổ",SourceOldBridge.X,SourceOldBridge.Z+(player.z<SourceOldBridge.Z?-1:1)*SourceOldBridge.HalfLength);
     return;
    case "side:whisper":{
     int heard=State.whispers?.Length??0;
     Count("Lời thì thầm",heard,7);
     GUILayout.Label(heard>=6&&!StoryProgress.Completed.Contains("main:09_dream")?"Hoàn thành Giấc Mơ Rễ để nghe lời cuối.":State.whisperDay==night?"Đêm này đã nghe. Hãy trở lại đêm khác.":"Lắng nghe từ 20:00 đến trước 04:00.",label);
     break;
    }
    case "side:petrified":{
     var memories=State.petrified??Array.Empty<int>();
     Count("Ký ức đã nghe",memories.Length,5);
     Count("Nhựa Lam",Bag.Count("lam_sap"),Math.Max(0,5-memories.Length));
     for(int i=0;i<GardenMemories.memories.Length;i++)if(Array.IndexOf(memories,i)<0){
      var m=GardenMemories.memories[i];Point("Người Hóa Mộc "+(i+1),m.x,m.z);return;
     }
     break;
    }
    case "side:floating":
     Count("Bậc đá đã vượt",FloatingPuzzle.Step,7);
     Point("Đá cộng hưởng",219,-311);
     return;
   }
   var site=Array.Find(World.Sites,v=>v.code==quest.target||v.id==quest.target);
   if(site!=null)Point(site.name,site.x,site.z);
  }
  void DrawJournalQuests(){
   var tracked=TrackedBounty();
   if(tracked!=null){
    GUILayout.Label($"Bến Lau · Đơn ngày {State.day} · đến 00:00",title);
    DrawBounty(tracked,false);
   }
   if(CurrentTutorial!=null){
    GUILayout.Label(CurrentTutorial.title,title);
    GUILayout.Label(CurrentTutorial.text,label);
    if(GUILayout.Button("Đã hiểu · bước tiếp"))AcknowledgeTutorialStep();
   }
   GUILayout.Label("Hành trình chính",title);
   var available=StoryProgress.Available();
   foreach(var q in StoryProgress.Definitions.main){
    bool done=StoryProgress.Completed.Contains(q.id);
    if(!done&&!available.Contains(q))continue;
    GUILayout.Label((done?"✓ ":"◇ ")+q.title);
    GUILayout.Label(q.text,label);
    if(done)continue;
    if(DrawMainObjectives(q.id))continue;
    var site=Array.Find(World.Sites,s=>s.code==q.target||s.id==q.target);
    if(site!=null&&GUILayout.Button($"Xem trên bản đồ · {site.name} ({site.x}, {site.z})"))ShowJournalPoint(site.x,site.z,site.name);
   }
   if(available.Count==0&&StoryProgress.Completed.Contains("main:11_second_light"))
    GUILayout.Label("Đã có một nơi để trở về. Trong giấc ngủ, tiếng chuông vẫn vọng từ phía bắc.",label);
   GUILayout.Label("Những chuyện trong rừng",title);
   foreach(var q in StoryProgress.Definitions.side){
    bool done=StoryProgress.SideDone.Contains(q.id);
    GUILayout.Label((done?"✓ ":"◇ ")+q.title);
    GUILayout.Label(q.text,label);
    if(!done)DrawSideObjective(q);
    switch(q.id){
     case "side:hunter_lost" when State.hunterTrail:
      GUILayout.Label("Trang cuối của Khải · “Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”",label);
      GUILayout.Label(done?"Khải đã được cứu.":"Cửa hang sói · (270, 300)",label);
      break;
     case "side:petrified":DrawKnownGardenMemories();break;
     case "side:moongate":
      var days=State.constellationDays??Array.Empty<int>();
      for(int i=0;i<Math.Min(MoonConstellations.Length,days.Length);i++)
       GUILayout.Label(MoonConstellations[i]+" · đêm "+days[i],label);
      break;
     case "side:tower_diary" when DiaryChestReady:
      if(GUILayout.Button("Xem dấu rương Lam Ấn dưới Tháp Canh"))ShowJournalPoint(DiaryChestX,DiaryChestZ,"Rương Lam Ấn");
      break;
     case "side:tower_diary" when !done:
      GUILayout.Label($"Đã ghép {State.journalPages?.Length??0}/4 trang",label);break;
     case "side:fireflies" when !done:
      GUILayout.Label($"Đã bắt {State.fireflies}/10 đom đóm",label);break;
    }
   }
  }
 }
}





