using System;
using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  int chosenSlot=-1,chosenSeed,chosenHero,selected=-1;Vector2 scroll;string search="";bool replaceConfirm,menuSaveCacheReady;readonly int[] seeds={20261125,42,701};readonly WorldSave[] menuSaveCache=new WorldSave[3];readonly bool[] menuSaveFiles=new bool[3];GUIStyle title,label;
  static bool AdminTestModeAvailable{
   get{
#if UNITY_EDITOR || FIXCEL_ADMIN_TEST
    return true;
#else
    return false;
#endif
   }
  }
  int displayFrames,displayFps;
  float displayTime;
  GUIStyle hudText,hudHeading;
  const string LiteKey="fixcel.display.lite";
  int nativeWidth,nativeHeight;
  int displayPreset;
  bool lite=>displayPreset!=0;
  string DisplayLabel=>displayPreset==2?"Siêu nhẹ":lite?"Nhẹ":"Gốc";
  void InitializePerformance(){
   if(Application.isEditor||Application.isBatchMode)return;
   nativeWidth=Display.main.systemWidth;
   nativeHeight=Display.main.systemHeight;
   bool integrated=SystemInfo.graphicsDeviceName.IndexOf("Intel",StringComparison.OrdinalIgnoreCase)>=0;
   displayPreset=Mathf.Clamp(PlayerPrefs.GetInt(LiteKey,integrated?2:0),0,2);
   ApplyPerformance();
   if(Screen.fullScreen||lite&&Screen.height>(displayPreset==2?540:720))ResizeDisplay(Screen.fullScreen);
  }
  void ApplyPerformance(){
   QualitySettings.vSyncCount=0;
   if(lite)Shader.EnableKeyword("FIXCEL_LITE");else Shader.DisableKeyword("FIXCEL_LITE");
   PixelPresentation.Lite=lite;
   PixelPresentation.LowPower=displayPreset==2;
   sampleSeconds=0;
   sampleFrames=0;

  }
  bool manualDisplay;
  float sampleSeconds;
  int sampleFrames;
  void AdaptPerformance(){
   if(manualDisplay||displayPreset==2||Application.isBatchMode)return;
   sampleSeconds+=Time.unscaledDeltaTime;
   sampleFrames++;
   if(sampleSeconds<4)return;
   float fps=sampleFrames/sampleSeconds;
   sampleFrames=0;
   sampleSeconds=0;
   if(fps>=22)return;
   // Only adjust this session. An explicit F10 selection takes precedence.
   displayPreset=fps<14?2:displayPreset+1;
   ApplyPerformance();
   if(Screen.height>(displayPreset==2?540:720))ResizeDisplay(Screen.fullScreen);
   Debug.Log($"FIXCEL_AUTO fps={fps:F1} preset={displayPreset}");
  }
  void SwitchPerformance(){
   manualDisplay=true;
   displayPreset=(displayPreset+1)%3;
   playSampleTime=worstFrame=0;playSampleFrames=slowFrames=0;
   PlayerPrefs.SetInt(LiteKey,displayPreset);
   PlayerPrefs.Save();
   ApplyPerformance();
   ResizeDisplay(Screen.fullScreen);
  }
  float playSampleTime,worstFrame;
  int playSampleFrames,slowFrames;
  void RecordFrameTime(){
   if(Application.isEditor||!Running||Panel||!Application.isFocused){
    sampleSeconds=0;sampleFrames=0;
    playSampleTime=worstFrame=0;playSampleFrames=slowFrames=0;
    return;
   }
   AdaptPerformance();
   float seconds=Time.unscaledDeltaTime;
   playSampleTime+=seconds;
   playSampleFrames++;
   worstFrame=Mathf.Max(worstFrame,seconds);
   if(seconds>.05f)slowFrames++;
   if(playSampleTime<15)return;
   Debug.Log($"FIXCEL_PERF lite={lite} size={Screen.width}x{Screen.height} fps={playSampleFrames/playSampleTime:F1} worstMs={worstFrame*1000:F0} over50ms={slowFrames}/{playSampleFrames}");
   playSampleTime=worstFrame=0;playSampleFrames=slowFrames=0;
  }
  void UpdateDisplay(){
   RecordFrameTime();
   if(!Application.isEditor&&Input.GetKeyDown(KeyCode.F10))SwitchPerformance();
   if(Input.GetKeyDown(KeyCode.F11))ToggleDisplay();
   displayTime+=Time.unscaledDeltaTime;
   displayFrames++;
   if(displayTime>=.5f){
    displayFps=Mathf.RoundToInt(displayFrames/displayTime);
    displayTime=0;displayFrames=0;
   }
  }
  void ToggleDisplay(){
   if(!Application.isEditor)ResizeDisplay(!Screen.fullScreen);
  }
  void ResizeDisplay(bool full){
   if(nativeWidth<=0||nativeHeight<=0)return;
   float scale=full?1f:.83f;
   if(lite)scale=Mathf.Min(scale,(displayPreset==2?540f:720f)/nativeHeight);
   Screen.SetResolution(Mathf.RoundToInt(nativeWidth*scale),Mathf.RoundToInt(nativeHeight*scale),
    full?FullScreenMode.FullScreenWindow:FullScreenMode.Windowed);
  }
  static void HudFill(Rect rect,Color color){
   var old=GUI.color;
   GUI.color=color;
   GUI.DrawTexture(rect,Texture2D.whiteTexture);
   GUI.color=old;
  }
  void DrawSurvivalHud(){
   if(Event.current.type!=EventType.Repaint)return;
   if(hudText==null){
    hudText=new GUIStyle(GUI.skin.label){fontSize=12,alignment=TextAnchor.MiddleLeft,wordWrap=false};
    hudHeading=new GUIStyle(hudText){fontSize=14,fontStyle=FontStyle.Bold};
   }
   float w=Mathf.Min(465,Screen.width-24),step=(w-16)/3;
   HudFill(new Rect(12,10,w,101),new Color(.035f,.105f,.095f,.94f));
   HudFill(new Rect(12,10,w,2),new Color32(211,177,105,255));
   int minutes=Mathf.FloorToInt(State.hour*60);
   GUI.Label(new Rect(22,14,w-115,22),$"Ngày {State.day}    {minutes/60:00}:{minutes%60:00}    ·    {displayFps} FPS",hudHeading);
   void Gauge(int column,int row,string name,float value,float max,Color tint){
    float x=22+column*step,y=37+row*24;
    GUI.Label(new Rect(x,y,step-6,17),name+"  "+Mathf.CeilToInt(value),hudText);
    HudFill(new Rect(x,y+17,step-8,5),new Color(.18f,.26f,.24f));
    HudFill(new Rect(x,y+17,(step-8)*Mathf.Clamp01(value/max),5),tint);
   }
   Gauge(0,0,"Máu",State.health,100,new Color32(246,115,98,255));
   Gauge(1,0,"Thể lực",State.stamina,100,new Color32(147,215,116,255));
   Gauge(2,0,"Nguyên khí",State.mana,MaxMana,new Color32(118,201,247,255));
   Gauge(0,1,"No",State.hunger,100,new Color32(248,190,96,255));
   Gauge(1,1,"Nước",State.thirst,100,new Color32(98,224,215,255));
   GUI.Label(new Rect(22+2*step,62,step,22),State.bodyTemperature.ToString("0.0")+" °C",hudHeading);
   GUI.Label(new Rect(22,87,w-16,21),"E/G Tương tác   R Nhặt   I Túi   C Chế tạo   M Bản đồ   F5 Lưu",hudText);
   if(!Application.isEditor)GUI.Label(new Rect(w-213,14,222,22),("F10 · "+DisplayLabel)+(Screen.fullScreen?"     F11 · Cửa sổ":"     F11 · Toàn màn hình"),hudText);
  }
  string lunarPrompt;
  Placement promptTarget;
  float promptRefresh;
  Placement NearbyPrompt(){
   // Keep Layout and Repaint on the same target, including keyboard events.
   if(Event.current.type==EventType.Layout&&Time.unscaledTime>=promptRefresh){
    promptRefresh=Time.unscaledTime+.15f;
    promptTarget=World.Nearest(Position,6);
    lunarPrompt=promptTarget==null?null:LunarHint(promptTarget);
   }
   return promptTarget;
  }
  void OnGUI(){if(title==null){title=new GUIStyle(GUI.skin.label){fontSize=25,wordWrap=true};label=new GUIStyle(GUI.skin.label){wordWrap=true};}GUI.backgroundColor=new Color(.22f,.36f,.29f);GUI.contentColor=new Color(.95f,.92f,.78f);if(!Running||State==null||Bag==null||Catalog==null||World==null){DrawMenu();return;}if(InDream){DrawMemoryDream();return;}
   DrawSurvivalHud();
   GUILayout.BeginArea(QuickDockRect,GUI.skin.box);
   quickHover=null;
   DrawQuickSlots(false);
   GUILayout.Label((TestMode?"TEST 999 · ":"")+(quickHover??((Catalog.Name(Held)??"Tay không")+" · "+DodgeStatus()+" · Q đổi tay · Z dùng phép")));
   GUILayout.EndArea();
   if(!Panel&&!OutsideUnavailable&&publicRanchView)publicRanchView.DrawNearbyName();
   DrawTargetBearing();DrawSpellAim();
   DrawWildlifeForagePrompt();DrawTerrainForagePrompt();DrawFireflyPrompt();DrawGardenSoilControl();DrawFarmingControls();DrawStationPlacementStatus();DrawMemoryDream();DrawRootLampStatus();DrawRotBossHud();DrawGuardianHud();DrawCrystalCaveHint();DrawLakePrompt();DrawAlphaWolfPrompt();if(Time.time<messageUntil){GUILayout.BeginArea(new Rect(12,120,650,65),GUI.skin.box);GUILayout.Label(Message,label);GUILayout.EndArea();}var near=OutsideUnavailable?null:NearbyPrompt();if(near!=null){float pw=Mathf.Min(Screen.width-24,lunarPrompt==null?360:530);
    float ph=lunarPrompt==null?30:74;
    GUILayout.BeginArea(new Rect((Screen.width-pw)/2,Screen.height-85-ph,pw,ph),GUI.skin.box);
    GUILayout.Label("E • "+(near.label??Catalog.Name(near.kind)));
    if(lunarPrompt!=null)GUILayout.Label(lunarPrompt,label);
    GUILayout.EndArea();}if(Indoors){GUILayout.BeginArea(new Rect(Screen.width/2-220,Screen.height-115,440,30),GUI.skin.box);GUILayout.Label(interiorDoor.label+(interiorDoor.profile=="cellar"?" · G gần cầu thang để trở lên":" · G ở vạch cửa để ra ngoài"));GUILayout.EndArea();}if(!Panel&&CurrentTutorial!=null){float tutorialWidth=Mathf.Min(343,Screen.width*.45f),tutorialY=Screen.width<850?150:12;GUILayout.BeginArea(new Rect(Screen.width-tutorialWidth-12,tutorialY,tutorialWidth,160),GUI.skin.box);GUILayout.Label(CurrentTutorial.title);GUILayout.Label(CurrentTutorial.text,label);if(GUILayout.Button("Đã hiểu · bước tiếp"))AcknowledgeTutorialStep();GUILayout.EndArea();}DrawConsumableStatus();DrawFogWarning();DrawFishingControls();if(Panel){
    if(Tab==WheelTab)DrawRuneWheel();else DrawPanel();
   }
   editingField=Panel&&GUI.GetNameOfFocusedControl()=="AdventureText";
   FinishBagDrag();
  }
  readonly string[] menuSlotStamps=new string[3];
  Vector2 menuScroll;
  void EnsureMenuSaveCache(){if(menuSaveCacheReady)return;for(int i=0;i<3;i++){menuSlotStamps[i]=Saves.SlotStamp(i);menuSaveCache[i]=Saves.Load(i);menuSaveFiles[i]=Saves.HasFiles(i);}menuSaveCacheReady=true;}
  void InvalidateMenuSaveCache(){menuSaveCacheReady=false;}
  static readonly string[] dayLengths={"Chậm · 40 phút","Thường · 20 phút","Nhanh · 10 phút"};
  void DrawDayRate(){
   int current=dayRate==.5f?0:dayRate==2?2:1;
   GUILayout.Label("Nhịp ngày đêm · thời gian thực cho một ngày");
   int next=GUILayout.SelectionGrid(current,dayLengths,3);
   if(next==current)return;
   dayRate=next==0?.5f:next==2?2f:1f;
   PlayerPrefs.SetFloat(DayRatePreference,dayRate);
   PlayerPrefs.Save();
  }
  void DrawMenu(){
   if(!Application.isEditor&&GUI.Button(new Rect(Screen.width-414,3,210,29),"F10 · "+DisplayLabel))SwitchPerformance();
   if(!Application.isEditor&&GUI.Button(new Rect(Screen.width-196,3,184,29),Screen.fullScreen?"F11 · Về cửa sổ":"F11 · Toàn màn hình"))ToggleDisplay();
   EnsureMenuSaveCache();float w=Mathf.Min(760,Screen.width-40);GUILayout.BeginArea(new Rect((Screen.width-w)/2,35,w,Screen.height-70),GUI.skin.box);GUILayout.Label("RỪNG KHỞI NGUYÊN",title);menuScroll=GUILayout.BeginScrollView(menuScroll);
   DrawDayRate();
   if(!string.IsNullOrEmpty(menuError))GUILayout.Label(menuError,label);
   GUILayout.Label("Chọn một trong ba ô lưu để tiếp tục hoặc bắt đầu hành trình mới.");GUILayout.Space(12);for(int i=0;i<3;i++){int n=i;var saved=menuSaveCache[i];bool occupied=menuSaveFiles[i];string status=saved!=null?(saved.recoverySource!=null?"Phục hồi · ":saved.name+" · ")+(saved.hero=="lam"?"Lam Nhi":"Phong Du")+" · ngày "+saved.day+" · "+saved.seed:occupied?"Bản lưu không đọc được":"Trống";GUILayout.BeginHorizontal(GUI.skin.box);GUILayout.Label("Thế giới "+(i+1)+" • "+status,GUILayout.Width(w*.53f));GUI.enabled=saved!=null;if(GUILayout.Button(saved?.recoverySource!=null?"Phục hồi":"Chơi tiếp")){
    ContinueWorld(n,saved,menuSlotStamps[n]);
   }GUI.enabled=true;if(GUILayout.Button(saved!=null?"Tạo thế giới mới":occupied?"Ghi đè bản lưu":"Chơi mới")){recoveryOffer=null;menuError=null;chosenSlot=n;replaceConfirm=occupied;}GUILayout.EndHorizontal();}
   if(recoveryOffer!=null){
    GUILayout.Label($"Ô {failedSlot+1} có bản dự phòng ngày {recoveryOffer.day}, seed {recoveryOffer.seed}. Lần lưu tiếp theo, kể cả tự lưu, sẽ thay bản chính.",label);
    if(GUILayout.Button("Mở bản dự phòng"))ContinueWorld(failedSlot,recoveryOffer,failedStamp);
    if(GUILayout.Button("Bỏ qua"))recoveryOffer=null;
   }
   if(chosenSlot>=0){GUILayout.Space(12);GUILayout.Label("Tạo ở ô "+(chosenSlot+1)+(replaceConfirm?" — cần xác nhận thay bản lưu hiện có":""));if(replaceConfirm&&menuSaveCache[chosenSlot]==null)GUILayout.Label("Dữ liệu bị hỏng hoặc thuộc phiên bản mới hơn. Tạo mới sẽ thay thế file của ô này.",label);chosenHero=GUILayout.Toolbar(chosenHero,new[]{"Lam Nhi","Phong Du"});chosenSeed=GUILayout.Toolbar(chosenSeed,new[]{"20261125","42","701"});GUILayout.Label("Ba seed đã xuất trực tiếp từ địa hình web. Chưa có tạo seed tùy ý bằng C#.",label);if(GUILayout.Button(replaceConfirm?"Xác nhận bỏ bản lưu và tạo mới":"Tạo thế giới",GUILayout.Height(38))){NewWorld(chosenSlot,seeds[chosenSeed],chosenHero==0?"lam":"phong");chosenSlot=-1;InvalidateMenuSaveCache();}if(GUILayout.Button("Hủy"))chosenSlot=-1;}
   if(AdminTestModeAvailable){GUILayout.Space(15);if(GUILayout.Button("Admin • Mode test 999 (không lưu)",GUILayout.Height(38)))NewWorld(-1,seeds[chosenSeed],chosenHero==0?"lam":"phong",true);}GUILayout.Space(12);GUILayout.Label("Bản Unity đang phát triển · F5 lưu tiến độ trong game.",label);GUILayout.EndScrollView();GUILayout.EndArea();}
  void DrawPanel(){float w=Mathf.Min(1020,Screen.width-40),h=Screen.height-80;GUILayout.BeginArea(new Rect((Screen.width-w)/2,40,w,h),GUI.skin.box);GUILayout.BeginHorizontal();foreach(var t in new[]{"Túi","Nhân vật","Chế tạo","Nhiệm vụ","Bản đồ","Thử nhân vật","Ấn Văn","Công trường","Menu"})if(GUILayout.Button(t)){Tab=t;if(t=="Bản đồ")CenterExpeditionMap();scroll=Vector2.zero;if(t!="Thử nhân vật")EndFitting();}if(!OutsideUnavailable&&!string.IsNullOrEmpty(activeVillageService)&&GUILayout.Button("Bến Lau")){Tab="Bến Lau";scroll=Vector2.zero;EndFitting();}if(Indoors&&GUILayout.Button("Rương")){Tab="Rương";scroll=Vector2.zero;EndFitting();}if(Indoors&&GUILayout.Button("Nhà")){Tab="Nhà";scroll=Vector2.zero;EndFitting();}if(CanArrangeCurrentInterior&&GUILayout.Button("Sắp đồ")){Tab="Sắp đồ";scroll=Vector2.zero;EndFitting();}if(GUILayout.Button("Đóng")){Panel=false;EndFitting();}GUILayout.EndHorizontal();GUILayout.Space(10);if(Tab=="Menu")DrawDayRate();if(TestMode&&Tab=="Menu"){GUILayout.Label("Chỉnh giờ chỉ áp dụng trong Test 999, không ghi vào bản lưu.");GUILayout.BeginHorizontal();if(GUILayout.Button("Sáng · 08:00"))SetTestHour(8);if(GUILayout.Button("Trưa · 12:00"))SetTestHour(12);if(GUILayout.Button("Hoàng hôn · 18:00"))SetTestHour(18);if(GUILayout.Button("Đêm · 23:00"))SetTestHour(23);GUILayout.EndHorizontal();GUILayout.Space(8);}
   if(Tab=="Lãnh địa"){
    DrawRealmPanel();
   }else if(Tab=="Công trường")DrawConstructionManagement();else if(Tab=="Trò chuyện")DrawVillageDialogue();else if(Tab=="Cư dân")DrawSettlementNpc();else if(Tab=="Gương Hồ")DrawLakeMirror();else if(Tab=="Ấn Văn")DrawMagic();else if(Tab=="Túi")DrawInventory();else if(Tab=="Nhân vật")DrawCharacterSheet();else if(Tab=="Chế tạo")DrawCraft();else if(Tab=="Nhiệm vụ")DrawStoryJournal();else if(Tab=="Bản đồ")DrawExpeditionMap();else if(Tab=="Thử nhân vật")DrawFitting();else if(Tab=="Sắp đồ")DrawInteriorReview();else if(Tab=="Nhà")DrawHouseOwnership();else if(Tab=="Rương")DrawInteriorChest();else if(Tab=="Bến Lau")DrawVillageCommerce();else if(Tab=="Bàn Hội Đồng")DrawCouncilTable();else if(Tab=="Truyện")DrawStoryInteraction();else if(Tab=="Mộc Linh")DrawSpiritBells();else if(Tab=="Thiên Cầu")DrawTowerPuzzle();else if(Tab=="Vòng Ấn")DrawStoneCircle();else {if(GUILayout.Button("Lưu",GUILayout.Height(38)))Save();if(GUILayout.Button("Về màn hình bắt đầu",GUILayout.Height(38)))ReturnMenu();GUILayout.Label("Bản lưu riêng trong: "+Saves.Root,label);}GUILayout.EndArea();}
  static string StoryItemName(string id)=>id switch {
   "beacon_ember"=>"Tàn Lửa Cuối Cùng",
   "seal_shard_1"=>"Mảnh Ấn Lam · Lửa",
   "seal_shard_2"=>"Mảnh Ấn Lam · Sóng",
   "seal_shard_3"=>"Mảnh Ấn Lam · Núi",
   "origin_seed"=>"Hạt Khởi Nguyên",
   "item_white_mask"=>"Mặt Nạ Trắng",
   "rot_core_purified"=>"Lõi Mục tinh lọc",
   "journal_page"=>"Trang nhật ký",
   "village_charter"=>"Hiến Chương Làng",
   "old_map"=>"Bản Đồ Cũ",
   "bone_charm"=>"Bùa Xương",
   "red_sand_pouch"=>"Túi Cát Đỏ",
   "amber_figurine"=>"Tượng Thạch Nhân tí hon",
   "memory_fragment"=>"Mảnh Ký Ức",
   _=>"Vật phẩm truyện"
  };
  void DrawChapterPouch(){
   GUILayout.Space(10);
   GUILayout.Label("Vật phẩm truyện · giữ lại khi gục ngã",title);
   int shown=0;
   void Item(string id,int count=1){
    if(count<1)return;
    string folder=id=="old_map"?"origin-life":id=="amber_figurine"?"v39":"v40";
    var icon=Content.Texture("openworld-art/"+folder+"/"+id+".png");
    if(shown%2==0)GUILayout.BeginHorizontal();
    GUILayout.BeginHorizontal(GUI.skin.box,GUILayout.ExpandWidth(true));
    var rect=GUILayoutUtility.GetRect(42,42,GUILayout.Width(42),GUILayout.Height(42));
    if(icon)GUI.DrawTexture(rect,icon,ScaleMode.ScaleToFit);
    GUILayout.Label(StoryItemName(id)+(count>1?" ×"+count:""),label);
    GUILayout.EndHorizontal();
    if(++shown%2==0)GUILayout.EndHorizontal();
   }
   var completed=StoryProgress.Completed;
   if(completed.Contains("main:01_ember"))Item("beacon_ember");
   for(int n=1;n<=3;n++)if(StoryProgress.Shards.Contains(n))Item("seal_shard_"+n);
   if(StoryProgress.Events.Contains("rot"))Item("item_white_mask");
   if(Housing.HasJournalClaim("loot:rot_core_purified"))Item("rot_core_purified");
   if(completed.Contains("main:05_circle"))Item("old_map");
   if(completed.Contains("main:07_charter"))Item("village_charter");
   if(completed.Contains("main:10_heart")&&State.originPlant==null)Item("origin_seed");
   Item("journal_page",State.journalPages?.Length??0);
   if(State.hunterTrail){Item("bone_charm");Item("red_sand_pouch");}
   if(Housing.HasJournalClaim("loot:amber_figurine"))Item("amber_figurine");
   Item("memory_fragment",State.petrified?.Length??0);
   if(shown%2!=0)GUILayout.EndHorizontal();
   if(shown==0)GUILayout.Label("Chưa có vật phẩm truyện.",label);
  }
  string dragUid;
  int dragControl;
  Vector2 dragStart;
  bool draggingItem;
  Rect bagViewport;
  string quickHover;
  GUIStyle slotNumber;
  static Rect QuickDockRect{
   get{
    float width=Mathf.Min(590,Screen.width-24);
    return new Rect((Screen.width-width)*.5f,Screen.height-78,width,66);
   }
  }
  bool OverQuickDock(){
   var mouse=Input.mousePosition;
   var point=new Vector2(mouse.x,Screen.height-mouse.y);
   if(QuickDockRect.Contains(point)||new Rect(12,10,Mathf.Min(465,Screen.width-24),101).Contains(point))return true;
   if(Panel||CurrentTutorial==null)return false;
   float width=Mathf.Min(343,Screen.width*.45f);
   return new Rect(Screen.width-width-12,Screen.width<850?150:12,width,160).Contains(point);
  }
  void QuickNumber(Rect rect,string text){
   if(slotNumber==null)slotNumber=new GUIStyle(GUI.skin.label){alignment=TextAnchor.MiddleCenter,fontSize=11,fontStyle=FontStyle.Bold,padding=new RectOffset()};
   HudFill(rect,new Color(.035f,.08f,.075f,.92f));
   GUI.Label(rect,text,slotNumber);
  }

  void CancelBagDrag(){
   if(dragControl!=0&&GUIUtility.hotControl==dragControl)GUIUtility.hotControl=0;
   dragControl=0;dragUid=null;draggingItem=false;
  }
  void FinishBagDrag(){
   if(dragUid==null)return;
   var e=Event.current;
   if(!Panel||Tab!="Túi"||e.rawType==EventType.MouseUp||GUIUtility.hotControl!=dragControl||Bag.Find(dragUid)==null){
    CancelBagDrag();return;
   }
   if(draggingItem&&e.type==EventType.Repaint)
    GUI.Box(new Rect(e.mousePosition.x+12,e.mousePosition.y+8,180,28),Catalog.Name(Bag.Find(dragUid).item));
  }
  void BindQuickSlot(int index,string uid){
   if(Bag.Hotbar[index]==uid)return;
   Bag.Bind(index,uid);Save();
  }
  void DrawQuickSlots(bool inBag){
   var e=Event.current;
   GUILayout.BeginHorizontal();
   for(int i=0;i<9;i++){
    var item=Bag.Find(Bag.Hotbar[i]);
    var rect=GUILayoutUtility.GetRect(1f,120f,35f,35f,GUILayout.ExpandWidth(true));
    bool hover=rect.Contains(e.mousePosition)&&(inBag||!Panel);
    string text=(i+1)+" "+(item==null?"—":Catalog.Name(item.item)+(item.count>1?" ×"+item.count:""));
    if(hover&&draggingItem&&e.rawType==EventType.MouseUp&&e.button==0){
     BindQuickSlot(i,dragUid);CancelBagDrag();e.Use();
    }
    if(hover&&((e.type==EventType.MouseDown&&e.button==1)||(e.type==EventType.KeyDown&&e.keyCode==KeyCode.Delete))){
     BindQuickSlot(i,null);e.Use();
    }
    if(hover&&item!=null)quickHover=text+"   ·   Chuột phải để bỏ gán";
    var icon=item==null?null:Content.Texture(Content.Art(item.item)?.icon);
    string caption=icon?"":text;
    if(Panel&&!inBag)GUI.Box(rect,caption);
    else if(GUI.Button(rect,caption))ActivateHotbar(i);
    if(e.type==EventType.Repaint&&icon){
     GUI.DrawTexture(new Rect(rect.x+2,rect.y+1,rect.width-4,rect.height-2),icon,ScaleMode.ScaleToFit);
     QuickNumber(new Rect(rect.x+1,rect.y+1,13,14),(i+1).ToString());
     if(item.count>1){
      float width=Mathf.Min(rect.width,7*item.count.ToString().Length+6);
      QuickNumber(new Rect(rect.xMax-width,rect.yMax-15,width,14),item.count.ToString());
     }
     if(Held==item.item||hover)HudFill(new Rect(rect.x,rect.yMax-2,rect.width,2),new Color32(248,201,105,255));
    }
   }
   GUILayout.EndHorizontal();
  }
  void DrawBagSlot(int index,int capacity){
   var item=Bag.Slots[index];
   var e=Event.current;
   var rect=GUILayoutUtility.GetRect(1f,260f,38f,38f,GUILayout.ExpandWidth(true));
   int control=GUIUtility.GetControlID(FocusType.Passive,rect);
   bool hover=rect.Contains(e.mousePosition)&&bagViewport.Contains(GUIUtility.GUIToScreenPoint(e.mousePosition));
   if(e.type==EventType.Repaint){
    string text=item==null?"—":(Bag.Equipped(item.uid)?"✓ ":"")+Catalog.Name(item.item)+" ×"+item.count;
    GUI.skin.button.Draw(rect,new GUIContent(text),hover,hover&&draggingItem,index==selected,false);
   }
   if(e.type==EventType.MouseDown&&e.button==0&&hover&&GUIUtility.hotControl==0){
    selected=item==null?-1:index;
    if(item!=null){
     dragUid=item.uid;dragControl=control;GUIUtility.hotControl=control;
     dragStart=GUIUtility.GUIToScreenPoint(e.mousePosition);
    }
    e.Use();
   }
   if(control==dragControl&&e.type==EventType.MouseDrag){
    draggingItem|=(GUIUtility.GUIToScreenPoint(e.mousePosition)-dragStart).sqrMagnitude>=25;
    e.Use();
   }
   if(hover&&draggingItem&&e.rawType==EventType.MouseUp&&e.button==0){
    int from=Array.FindIndex(Bag.Slots,s=>s!=null&&s.uid==dragUid);
    if(from>=0&&from!=index&&index<capacity){
     Bag.Move(from,index);
     selected=Bag.Slots[from]?.uid==dragUid?from:index;
     Save();
    }
    CancelBagDrag();e.Use();
   }
  }
  static readonly string[] SheetSlotNames={"Nón","Áo","Quần / Váy","Giày","Vũ khí","Công cụ","Tay phụ","Túi đeo","Nhẫn","Dây chuyền","Bùa"};
  Vector2 sheetScroll;
  void SpendCharacterPoint(string id,string name,int level,string benefit){
   GUILayout.BeginHorizontal();
   GUILayout.Label($"{name} · {level}/10",GUILayout.Width(160));
   GUILayout.Label(benefit,label);
   bool enabled=GUI.enabled;
   GUI.enabled=enabled&&level<10&&Bag.Progress.skillPoints>0;
   if(GUILayout.Button("+1",GUILayout.Width(52))&&Bag.LearnSkill(id)){
    Say($"Đã tăng {name} lên {level+1}.");
    Save();
   }
   GUI.enabled=enabled;
   GUILayout.EndHorizontal();
  }
  void ToggleWornItem(InventorySlot item){
   bool before=Bag.Equipped(item.uid);
   string result=Bag.Equip(item.uid);
   if(before==Bag.Equipped(item.uid)){Say(result);return;}
   string slot=Catalog.Rules.Gear(item.item).slot;
   if(slot=="weapon"||slot=="tool"){
    if(!before)Held=item.item;
    else if(Held==item.item)Held=null;
   }
   State.health=Mathf.Min(State.health,(float)Bag.Stats.maxHp);
   Say((before?"Đã tháo ":"Đã trang bị ")+result);
   Save();
  }
  static string StatChange(double before,double after){
   double delta=after-before;
   return Math.Abs(delta)<.0001?"":$" ({delta:+0.##;-0.##})";
  }
  void DrawSheetStats(CharacterStats stats,CharacterStats next){
   string Value(double value,double preview)=>$"{value:0.##}"+StatChange(value,preview);
   GUILayout.Label($"Máu tối đa {Value(stats.maxHp,next.maxHp)}   ·   Công {Value(stats.attack,next.attack)}   ·   Giáp {Value(stats.defense,next.defense)}",label);
   GUILayout.Label($"Tốc độ {Value(stats.moveFactor*100,next.moveFactor*100)}%   ·   Giữ ấm {Value(stats.warmth,next.warmth)}   ·   Sức chứa {Value(stats.bagSlots,next.bagSlots)}",label);
  }
  void DrawCharacterSheet(){
   var progress=Bag.Progress;
   var stats=Bag.Stats;
   sheetScroll=GUILayout.BeginScrollView(sheetScroll);
   GUILayout.BeginHorizontal();
   var portrait=GUILayoutUtility.GetRect(160,160,GUILayout.Width(160),GUILayout.Height(160));
   GUI.Box(portrait,GUIContent.none);
   Hero.DrawPortrait(portrait);
   GUILayout.BeginVertical();
   GUILayout.Label((State.hero=="phong"?"Phong Du":"Lam Nhi")+" · Cấp "+progress.level,title);
   string xp=progress.level>=50?"Đã đạt cấp tối đa":$"{progress.xp} / {65*(progress.level+1)} XP";
   GUILayout.Label($"{xp}   ·   Còn {progress.skillPoints} điểm kỹ năng",label);
   DrawSheetStats(stats,stats);
   if(GUILayout.Button("Thử trang phục và hành động")){
    Tab="Thử nhân vật";
    scroll=Vector2.zero;
   }
   GUILayout.EndVertical();
   GUILayout.EndHorizontal();
   GUILayout.Label("Hiệu ứng đang có",title);
   GUILayout.Label(State.hunger>=60&&State.thirst>=60
    ?"Đủ no và đủ nước · có thể hồi máu sau 5 giây yên chiến."
    :"Cần ít nhất 60 điểm no và 60 điểm nước để hồi máu tự nhiên.",label);
   if(State.bodyTemperature<35)GUILayout.Label("Lạnh · tiêu thể lực trước khi mất máu.",label);
   if(State.bodyTemperature>39.5f)GUILayout.Label("Nóng · tăng khát.",label);
   if(stats.setBonus)GUILayout.Label("Bộ trang phục 3 món · +2 giáp, +0,15 độ ấm.",label);
   if(StoryProgress.Completed.Contains("main:01_ember")){
    if(HealthyVillageMana())GUILayout.Label("Làng có Linh Mạch khỏe · hồi Nguyên Khí nhanh hơn 20%.",label);
    if(NearManaLey())GUILayout.Label("Gần Linh Mạch · tốc độ hồi Nguyên Khí gấp đôi.",label);
    if(LunarRules.Phase(State.day)==3)GUILayout.Label("Trăng tròn · hồi Nguyên Khí nhanh hơn 25%.",label);
   }
   DrawTimedEffects();
   GUILayout.Space(8);
   SpendCharacterPoint("mining","Khai thác",progress.skills.mining,"+5% sản lượng nguyên liệu");
   SpendCharacterPoint("combat","Chiến đấu",progress.skills.combat,"+3% công");
   SpendCharacterPoint("survival","Sinh tồn",progress.skills.survival,"+2 máu tối đa và +5% giữ ấm");
   GUILayout.Space(10);
   GUILayout.Label("Trang bị",title);
   for(int i=0;i<EquipmentRules.SlotOrder.Length;i++){
    string slot=EquipmentRules.SlotOrder[i];
    var worn=Bag.WornAt(slot);
    int unlock=EquipmentRules.UnlockLevel(slot);
    GUILayout.BeginHorizontal(GUI.skin.box);
    GUILayout.Label(SheetSlotNames[i],GUILayout.Width(125));
    if(worn==null)GUILayout.Label(progress.level<unlock?"Mở ở cấp "+unlock:"Trống");
    else{
     var gear=Catalog.Rules.Gear(worn.item);
     GUILayout.Label($"{Catalog.Name(worn.item)} · Bền {worn.durability:0.#}/{gear.durability}"+(worn.durability<=0?" · Đã hư":""),label);
     if(GUILayout.Button("Xem trong túi",GUILayout.Width(115))){
      selected=Array.IndexOf(Bag.Slots,worn);Tab="Túi";scroll=new Vector2(0,selected/4*40);
     }
     bool enabled=GUI.enabled;
     GUI.enabled=enabled&&worn.durability>0;
     if(GUILayout.Button("Tháo",GUILayout.Width(72)))ToggleWornItem(worn);
     GUI.enabled=enabled;
    }
    GUILayout.EndHorizontal();
   }
   GUILayout.EndScrollView();
  }
  void DrawGearComparison(InventorySlot item){
   if(!Bag.IsGear(item))return;
   var gear=Catalog.Rules.Gear(item.item);
   if(gear==null)return;
   int level=EquipmentRules.UnlockLevel(gear.slot);
   GUILayout.Label($"Độ bền {item.durability:0.#}/{gear.durability} · Công {gear.attack} · Giáp {gear.defense}",label);
   if(item.durability<=0){GUILayout.Label("Đã hư · cần sửa chữa.",label);return;}
   if(Bag.Progress.level<level){GUILayout.Label("Mở ô trang bị ở cấp "+level,label);return;}
   var next=Bag.PreviewStats(item.uid);
   GUILayout.Label(Bag.Equipped(item.uid)?"Thay đổi khi tháo":"Thay đổi khi mặc",label);
   DrawSheetStats(Bag.Stats,next);
   if(next.bagSlots<Bag.Used)GUILayout.Label("Gửi bớt đồ để đổi túi đeo.",label);
  }
  void DrawInventory(){
   if(GUILayout.Button("Uống nước nguồn · nước thô"))DrinkRawWater();
   GUILayout.Label("Kéo đồ vào ô 1–9 để gán. Chuột phải hoặc Delete trên ô để bỏ gán.",label);
   DrawQuickSlots(true);
   int capacity=Bag.UsableCapacity,display=Bag.DisplaySlots;
   GUILayout.Label($"Túi {Bag.Used}/{capacity} · kéo để đổi ô hoặc gộp chồng");
   scroll=GUILayout.BeginScrollView(scroll);
   for(int row=0;row<display;row+=4){
    GUILayout.BeginHorizontal();
    for(int i=row;i<row+4&&i<display&&i<Bag.Slots.Length;i++)DrawBagSlot(i,capacity);
    for(int i=display;i<row+4;i++)GUILayoutUtility.GetRect(1f,260f,38f,38f,GUILayout.ExpandWidth(true));
    GUILayout.EndHorizontal();
   }
   DrawChapterPouch();GUILayout.EndScrollView();
   if(Event.current.type==EventType.Repaint){
    var viewport=GUILayoutUtility.GetLastRect();
    bagViewport=new Rect(GUIUtility.GUIToScreenPoint(viewport.position),viewport.size);
   }
   if(selected<0||Bag.Slots[selected]==null)return;var item=Bag.Slots[selected];var d=Catalog.Item(item.item);GUILayout.Label(d.name+" • "+d.description,label);DrawGearComparison(item);GUILayout.Label("Cấp "+Bag.Progress.level+" • XP "+Bag.Progress.xp+" • Điểm kỹ năng "+Bag.Progress.skillPoints);GUILayout.BeginHorizontal();if(Bag.IsGear(item)&&!string.IsNullOrEmpty(d.slot)&&GUILayout.Button(Bag.Equipped(item.uid)?"Tháo":"Trang bị"))ToggleWornItem(item);if(GUILayout.Button("Cầm"))Held=item.item;if(Farm?.Definition(item.item)!=null&&GUILayout.Button("Gieo hạt"))SelectFarmSeed(item.item);if((item.item=="compost"||item.item=="rich_compost")&&GUILayout.Button("Bón phân"))UseConsumableItem(item.item);if(GUILayout.Button("Ăn / uống"))UseConsumableItem(item.item);if(item.item=="glass_bottle"&&GUILayout.Button("Nạp nước sạch vào bình"))RefillCarriedWater();if(!string.IsNullOrEmpty(d.stationId)&&GUILayout.Button(Indoors?"Đặt trong phòng":"Chọn vị trí đặt trạm"))BeginStationPlacement(item.uid);if(GUILayout.Button("Vứt 1"))Say(Loot.Discard(item.uid,1,Position,CurrentLootSpace));if(GUILayout.Button("Vứt chồng"))Say(Loot.Discard(item.uid,item.count,Position,CurrentLootSpace));GUILayout.EndHorizontal();GUILayout.BeginHorizontal();for(int n=0;n<9;n++){int k=n;if(GUILayout.Button("Gán "+(n+1)))BindQuickSlot(k,item.uid);}GUILayout.EndHorizontal();}
  StationFuelDefinitions craftFuel;
  PlacedStation chosenFurnace,craftTarget;
  void DrawNearbyFurnaces(){
   if(InCave||InDream)return;
   var pos=Position;
   var nearest=Craft.FuelTarget(pos,craftFuel);
   if(nearest==null){chosenFurnace=null;return;}
   if(chosenFurnace!=null&&Craft.FuelTarget(pos,craftFuel,chosenFurnace.uid)!=chosenFurnace)chosenFurnace=null;
   if(craftTarget!=null&&Craft.FuelTarget(pos,craftFuel,craftTarget.uid)!=craftTarget)return;
   var target=craftTarget??chosenFurnace??nearest;
   var required=Craft.BurnSecondsNeeded(target);
   var missing=Math.Ceiling(Math.Max(0,required-target.fuel));
   GUILayout.BeginHorizontal();
   GUILayout.Label($"{Catalog.StationName(target.kind)} ({target.x:0.#}, {target.z:0.#}) · còn {Math.Ceiling(target.fuel)}s · đơn cần {Math.Ceiling(required)}s"+(missing>0?$" · thiếu {missing}s":""),label);
   PlacedStation first=null,next=null;
   bool after=false;
   foreach(var s in Craft.Stations){
    if(!Craft.ReachableFurnace(s,pos,craftFuel))continue;
    first??=s;
    if(after){next=s;break;}
    after=s==target;
   }
   next??=first;
   if(craftTarget==null&&next!=null&&next!=target&&GUILayout.Button("Đổi lò",GUILayout.Width(85)))chosenFurnace=next;
   if(craftTarget==null&&chosenFurnace!=null&&GUILayout.Button("Gần nhất",GUILayout.Width(90)))chosenFurnace=null;
   GUILayout.EndHorizontal();
   GUILayout.BeginHorizontal();
   bool enabled=GUI.enabled;
   foreach(var fuel in craftFuel.fuels){
    int count=Bag.Count(fuel.id);
    GUI.enabled=enabled&&count>0&&target.fuel<1800&&State.health>0;
    if(GUILayout.Button($"{fuel.label} ×{count} (+{fuel.seconds}s)"))FuelStation(fuel.id,target.uid);
   }
   GUI.enabled=enabled;
   GUILayout.EndHorizontal();
   DrawQueueFuel(target);
  }
  Vector2 queueScroll;
  bool readyRecipesOnly;
  string CraftMaterials(Ingredient[] cost){
   if(cost==null||cost.Length==0)return "Không cần nguyên liệu";
   var text=new System.Text.StringBuilder();
   foreach(var part in cost){
    if(text.Length>0)text.Append(" · ");
    int stock=part.id=="stone_arrow"?Bag.ResourceCount(part.id):Bag.Count(part.id);
    int water=0;
    if(part.id=="stream_water"||part.id=="spring_water"||part.id=="rain_water")
     foreach(var vat in Craft.NearbyWaterVats(Position))
      if((vat.waterType??"stream_water")==part.id)water+=vat.water;
    text.Append(Catalog.Name(part.id)).Append(" ").Append(stock+water).Append("/").Append(part.count);
    if(water>0)text.Append(" (bể ").Append(water).Append(")");
   }
   return text.ToString();
  }
  bool receiptView;
  Vector2 receiptScroll;
  readonly System.Collections.Generic.Dictionary<string,double> activeCraftLines=new();
  void DrawReceipts(){
   receiptScroll=GUILayout.BeginScrollView(receiptScroll);
   var rows=Craft.Receipts;
   for(int i=rows.Count-1;i>=0;i--){
    var r=rows[i];
    string text=Catalog.Name(r.item)+" · Vào túi ×"+r.stored;
    if(r.dropped>0){
     string place=r.space=="outside"?"Ngoài trời":r.space=="memory:roots"?"Ký ức":r.space.StartsWith("cave:")?"Hang":"Trong nhà";
     if(r.space.StartsWith("room:"))place=Array.Find(houseDoors.doors,d=>"room:"+d.id==r.space)?.label??place;
     text+=$" · Rơi ×{r.dropped} · {place} ({r.origin.x:0.#}, {r.origin.z:0.#})";
    }
    GUILayout.Label(text,label);
   }
   GUILayout.EndScrollView();
  }
  CraftJob DrawCraftJobs(){
   if(Craft.Jobs.Count==0)return null;
   CraftJob cancel=null;
   GUILayout.Label($"Đang chế tạo · {Craft.Jobs.Count}/32");
   queueScroll=GUILayout.BeginScrollView(queueScroll,GUILayout.Height(Mathf.Min(130,36*Craft.Jobs.Count+12)));
   var occupied=activeCraftLines;occupied.Clear();
   foreach(var job in Craft.Jobs){
    var station=Craft.JobStation(job);
    string key=string.IsNullOrEmpty(job.station)?"construction":job.station;
    string status="Thiếu trạm";
    if(station!=null||string.IsNullOrEmpty(job.station)){
     bool queued=occupied.TryGetValue(key,out double wait);
     double finish=wait+Craft.JobSeconds(station,job);
     occupied[key]=finish;
     double missing=station!=null&&PixelCrafting.Heated(station.kind)?finish-station.fuel:0;
     status=queued?"Đang xếp hàng":missing>0&&station.fuel<=0?"Hết nhiên liệu":"Đang làm";
     status+=missing>0?$" · thiếu {Math.Ceiling(missing)}s đốt":$" · xong sau {finish:0.0}s";
    }
    GUILayout.BeginHorizontal();
    string location="";
    if(station!=null){
     var door=string.IsNullOrEmpty(station.room)?null:System.Array.Find(houseDoors.doors,d=>d.id==station.room);
     string room=string.IsNullOrEmpty(station.room)?"Ngoài trời":door?.label??"Trong nhà";
     location=$" · {Catalog.StationName(station.kind)} · {room} ({station.x:0.#}, {station.z:0.#})";
    }
    GUILayout.Label($"{Catalog.Name(job.recipe)} · {status}{location}",label);
    if(GUILayout.Button("Hủy",GUILayout.Width(80)))cancel=job;
    GUILayout.EndHorizontal();
   }
   GUILayout.EndScrollView();
   return cancel;
  }
  readonly System.Collections.Generic.Dictionary<string,int> craftChoices=new System.Collections.Generic.Dictionary<string,int>();
  string expandedRecipe;
  int craftBatch=1;
  void DrawIngredientOptions(Recipe recipe,int selected){
   if(recipe.alternatives==null||recipe.alternatives.Length==0)return;
   bool open=expandedRecipe==recipe.id;
   if(GUILayout.Button((open?"▾ ":"▸ ")+(selected==0?"Tự chọn nguyên liệu":"Đã chọn nguyên liệu thủ công")))expandedRecipe=open?null:recipe.id;
   if(!open)return;
   if(selected!=0&&GUILayout.Button("Trở về tự chọn"))craftChoices.Remove(recipe.id);
   for(int i=1;i<=PixelCrafting.BaseOption(recipe);i++){
    var parts=PixelCrafting.IngredientsFor(recipe,i);
    if(i==PixelCrafting.BaseOption(recipe)&&Array.Exists(recipe.alternatives,a=>a.cost.Length==parts.Length&&
      Array.TrueForAll(parts,c=>Array.Exists(a.cost,x=>x.id==c.id&&x.count==c.count))))continue;
    string state=Craft.CanPayCraftCost(parts,Position)?"Đủ":"Thiếu";
    if(GUILayout.Button((selected==i?"✓ ":"")+state+" · "+CraftMaterials(parts)))craftChoices[recipe.id]=i;
   }
  }
  void DrawCraft(){
   if(Craft.Receipts.Count>0){
    if(GUILayout.Button(receiptView?"Quay về chế tạo":"Thành phẩm gần đây · "+Craft.Receipts.Count))receiptView=!receiptView;
    if(receiptView){DrawReceipts();return;}
   }else receiptView=false;
   SyncInteriorCraftStations();
   craftFuel??=Content.Json<StationFuelDefinitions>("station-fuel.json");
   if(craftTarget!=null){
    GUILayout.BeginHorizontal(GUI.skin.box);
    GUILayout.Label($"Chỉ đặt đơn tại {Catalog.StationName(craftTarget.kind)} ({craftTarget.x:0.#}, {craftTarget.z:0.#})",label);
    if(GUILayout.Button("Tất cả trạm",GUILayout.Width(125))){
     craftTarget=chosenFurnace=null;
     scroll=Vector2.zero;
    }
    GUILayout.EndHorizontal();
   }
   DrawNearbyWaterVats();
   DrawNearbyFurnaces();
   if(GUILayout.Button("Sửa trang bị tại trạm gần đây"))RepairEquipmentAtStation();
   GUILayout.BeginHorizontal();
   GUI.SetNextControlName("AdventureText");
   search=GUILayout.TextField(search);
   readyRecipesOnly=GUILayout.Toggle(readyRecipesOnly,"Có thể chế tạo",GUILayout.Width(150));
   GUILayout.EndHorizontal();
   GUILayout.BeginHorizontal();
   if(readyRecipesOnly&&craftChoices.Count>0&&GUILayout.Button("Tự chọn tất cả"))craftChoices.Clear();
   GUILayout.Label("Số lần chế tạo",GUILayout.Width(125));
   int limit=Math.Max(1,32-Craft.Jobs.Count);
   if(limit==1){craftBatch=1;GUILayout.FlexibleSpace();}
   else craftBatch=1+Mathf.RoundToInt(GUILayout.HorizontalSlider(Math.Min(limit,craftBatch)-1,0,limit-1));
   GUILayout.Label("× "+craftBatch,GUILayout.Width(46));
   if(GUILayout.Button("Đặt lại",GUILayout.Width(80)))craftBatch=1;
   GUILayout.EndHorizontal();
   var cancel=DrawCraftJobs();
   int requestedChoice=0;
   string requested=null;
   scroll=GUILayout.BeginScrollView(scroll);
   if(craftTarget==null&&!readyRecipesOnly&&string.IsNullOrWhiteSpace(search))DrawBlueprintCrafting();
   int visible=0;
   foreach(var recipe in Catalog.Data.recipes){
    if(craftTarget!=null&&!PixelCrafting.Supports(recipe.station,craftTarget))continue;
    string name=recipe.name??Catalog.Name(recipe.id);
    string stationName=Catalog.StationName(recipe.station)??"";
    if(search.Length>0&&name.IndexOf(search,StringComparison.OrdinalIgnoreCase)<0&&stationName.IndexOf(search,StringComparison.OrdinalIgnoreCase)<0)continue;
    craftChoices.TryGetValue(recipe.id,out int choice);
    string blocked=Craft.PrepareRecipe(recipe.id,Position,out _,out var station,out var cost,choice,craftTarget);
    if(readyRecipesOnly&&blocked!=null)continue;
    visible++;
    GUILayout.BeginVertical(GUI.skin.box);
    GUILayout.BeginHorizontal();
    GUILayout.Label($"{name} ×{Math.Max(1,recipe.count)} · {stationName} · {recipe.seconds:0.#}s",label);
    bool enabled=GUI.enabled;
    int orders=blocked==null?1:0;
    if(orders>0&&craftBatch>1)orders=Craft.PreviewBatch(recipe,Position,choice,craftBatch,out cost);
    GUI.enabled=enabled&&orders>0;
    if(GUILayout.Button(craftBatch>1?$"Chế {orders}/{craftBatch}":"Chế tạo",GUILayout.Width(108))){requested=recipe.id;requestedChoice=choice;}
    GUI.enabled=enabled;
    GUILayout.EndHorizontal();
    GUILayout.Label((craftBatch>1&&orders>0?$"Tổng {orders} đơn · ":"")+CraftMaterials(cost),label);
    DrawIngredientOptions(recipe,choice);
    if(blocked!=null)GUILayout.Label(blocked,label);
    else if(station!=null&&PixelCrafting.Heated(station.kind)&&station.fuel<=0)
     GUILayout.Label("Có thể xếp hàng. Tiếp nhiên liệu để trạm hoạt động.",label);
    GUILayout.EndVertical();
   }
   if(visible==0)GUILayout.Label("Không có công thức phù hợp.",label);
   GUILayout.EndScrollView();
   int before=Craft.Jobs.Count;
   if(cancel!=null)Say(Craft.Cancel(cancel));
   else if(requested!=null){
    string result="";
    for(int i=0;i<craftBatch;i++){
     result=Craft.Queue(requested,Position,requestedChoice,craftTarget);
     if(Craft.Jobs.Count==before+i)break;
    }
    int added=Craft.Jobs.Count-before;
    Say(added==0||craftBatch==1?result:$"Đã xếp {added}/{craftBatch} đơn {Catalog.Name(requested)}. "+(added<craftBatch?result:""));
    if(added>0)craftBatch=1;
   }
   if(Craft.Jobs.Count!=before)Save();
  }
  int fittingDirection;
  HeldWeaponMaps fittingMaps;
  static readonly string[] FittingActions={"Đứng","Nhảy","Rơi","Tiếp đất","Đi bộ","Chạy","Đánh","Trúng đòn","Thu thập","Dùng phép","Chặt cây","Đào quặng","Hái","Bơi","Giương cung","Câu cá","Quăng câu","Gieo hạt","Tưới","Xới đất","Cho ăn","Xây"};
  void RestoreFittingOutfit(){
   Hero.Clothes.Clear();
   Hero.Clothes["body"]="basic_shirt";Hero.Clothes["legs"]="basic_trousers";Hero.Clothes["feet"]="basic_boots";
   foreach(var equipped in Bag.EquippedItems){
    var entry=Array.Find(Hero.AppearanceData.wearables,w=>w.id==equipped.item);
    if(entry!=null)Hero.Clothes[entry.slot]=entry.id;
   }
   Hero.PreviewWeapon=Hero.Weapon;
  }
  void EndFitting(){
   if(!Hero||!Hero.Preview)return;
   Hero.Preview=false;Hero.Direction=fittingDirection;Hero.PreviewWeapon=null;
   Hero.Clothes.Clear();Hero.Clothes["body"]="basic_shirt";Hero.Clothes["legs"]="basic_trousers";Hero.Clothes["feet"]="basic_boots";
  }
  void DrawFitting(){
   if(!Hero.Preview){
    fittingDirection=Hero.Direction;
    Hero.Preview=true;Hero.PreviewAction="walk";RestoreFittingOutfit();
   }
   var data=Hero.AppearanceData;
   fittingMaps??=Content.Json<HeldWeaponMaps>("held-weapon-maps.json");
   GUILayout.Label("Thử trang phục và hành động · không thay đổi túi đồ",label);
   GUILayout.BeginHorizontal();
   float size=Mathf.Clamp(Mathf.Min(Screen.width*.34f,Screen.height-330),128,320);
   GUILayout.BeginVertical(GUILayout.Width(size));
   var area=GUILayoutUtility.GetRect(size,size,GUILayout.Width(size),GUILayout.Height(size));
   GUI.Box(area,GUIContent.none);
   Hero.DrawPortrait(area);
   GUILayout.BeginHorizontal();
   if(GUILayout.Button("↶ Quay trái"))Hero.Direction=(Hero.Direction+3)%4;
   if(GUILayout.Button("Quay phải ↷"))Hero.Direction=(Hero.Direction+1)%4;
   GUILayout.EndHorizontal();
   if(GUILayout.Button("Mặc lại đồ đang dùng"))RestoreFittingOutfit();
   if(GUILayout.Button("Bỏ mũ"))Hero.Clothes.Remove("head");
   if(GUILayout.Button("Tay không"))Hero.PreviewWeapon=null;
   GUILayout.EndVertical();
   scroll=GUILayout.BeginScrollView(scroll);
   GUILayout.Label("Hành động",title);
   for(int i=0;i<data.actions.Length;i+=3){
    GUILayout.BeginHorizontal();
    for(int j=i;j<Math.Min(i+3,data.actions.Length);j++){
     string action=data.actions[j];
     if(GUILayout.Button((Hero.PreviewAction==action?"✓ ":"")+(j<FittingActions.Length?FittingActions[j]:action)))Hero.PreviewAction=action;
    }
    GUILayout.EndHorizontal();
   }
   GUILayout.Label("Dụng cụ và vũ khí",title);
   foreach(var entry in fittingMaps.entries){
    string id=entry.id;
    var rule=Catalog.Rules.Gear(id);
    if(rule==null||(rule.slot!="tool"&&rule.slot!="weapon")||id=="stone_arrow")continue;
    if(GUILayout.Button((Hero.PreviewWeapon==id?"✓ ":"")+Catalog.Name(id))){
     Hero.PreviewWeapon=id;
     Hero.PreviewAction=id.Contains("bow")?"bow":id.Contains("fishing_rod")?"fish_cast":id.Contains("pick")?"mine":id.Contains("axe")?"chop":id.Contains("staff")?"cast":id.Contains("sickle")?"pick":id.Contains("shovel")?"gather":"attack";
    }
   }
   GUILayout.Label("Trang phục",title);
   foreach(var item in data.wearables){
    bool active=Hero.Clothes.TryGetValue(item.slot,out var worn)&&worn==item.id;
    if(GUILayout.Button((active?"✓ ":"")+Catalog.Name(item.id)))Hero.Clothes[item.slot]=item.id;
   }
   GUILayout.EndScrollView();GUILayout.EndHorizontal();
  }
 }
}



