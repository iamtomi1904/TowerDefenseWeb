using System;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame:MonoBehaviour {
  public NativeGroundLoot Loot;public PixelWorld World;public PixelCharacter Hero;public WorldSave State;[NonSerialized]public PixelInventory Bag;[NonSerialized]public PixelCrafting Craft;[NonSerialized]public ItemCatalog Catalog;public int Slot=-1;public bool TestMode,Panel;public string Message="",Tab="Túi";public Rules Rules;public string Held;
  readonly Dictionary<string,ResourceState> resources=new Dictionary<string,ResourceState>();NatureList nature;WorldClock clock;WorldWeather weather;Camera menuCamera;float autosave,messageUntil;public string ForcedAction="idle";public bool Running=>World!=null;public Vector3 Position=>Hero?WorldCoordinates.ToWeb(Hero.transform.position):Vector3.zero;
  const string DayRatePreference="fixcel.world.dayRate";
  float dayRate=1;
  void AdvanceWorldTime(double dt){
   double worldSeconds=dt*dayRate;
   clock.Advance(worldSeconds);
   clock.Capture(State);
   World.Hour=State.hour;
   TickMudTrails((float)dt);
   TickFarming(worldSeconds);
  }
  void Awake(){
   if(!Application.isBatchMode)dayRate=WorldClock.ValidRate(PlayerPrefs.GetFloat(DayRatePreference,1));
   Application.targetFrameRate=60;QualitySettings.antiAliasing=0;InitializePerformance();EnsureCoreData();EnsureMenuCamera();}
  void EnsureCoreData(){if(Catalog==null)Catalog=new ItemCatalog();if(Rules==null)Rules=Content.Json<Rules>("rules.json");if(nature==null)nature=Content.Json<NatureList>("nature.json");}
  [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]static void RecoverEditorPlaySession(){
   // Unity can keep scene objects alive between Play sessions when Enter Play
   // Mode reload options are disabled. Start/Awake are not guaranteed to run
   // again for those surviving components, so recover at every Play entry.
   foreach(var game in FindObjectsByType<PixelGame>(FindObjectsInactive.Include))if(game){game.EnsureCoreData();game.PrepareStartMenu();}
  }
  void Start(){PrepareStartMenu();}
  void PrepareStartMenu(){
   InvalidateMenuSaveCache();
   // Enter Play Mode can keep runtime objects from the previous session when
   // domain/scene reload is disabled. A partial World reference is not enough
   // to consider the game started: the menu must begin with a clean scene.
   if(State==null||Bag==null||World==null){
    World=null;Hero=null;Loot=null;State=null;Bag=null;Craft=null;Slot=-1;TestMode=false;
    foreach(var orphan in FindObjectsByType<PixelWorld>(FindObjectsInactive.Include))if(orphan)ReleaseWorld(orphan);
    foreach(var orphan in FindObjectsByType<PixelCharacter>(FindObjectsInactive.Include))if(orphan)RuntimeObjects.Release(orphan.gameObject);
   }
   EnsureMenuCamera();
  }
  void EnsureMenuCamera(){menuCamera=null;foreach(Transform child in transform)if(child.name=="Start Menu Camera"){if(!menuCamera){menuCamera=child.GetComponent<Camera>();if(!menuCamera)menuCamera=child.gameObject.AddComponent<Camera>();}else if(Application.isPlaying)Destroy(child.gameObject);else DestroyImmediate(child.gameObject);}if(!menuCamera){var go=new GameObject("Start Menu Camera");go.transform.SetParent(transform,false);menuCamera=go.AddComponent<Camera>();}menuCamera.enabled=true;menuCamera.clearFlags=CameraClearFlags.SolidColor;menuCamera.backgroundColor=new Color(.14f,.24f,.25f);menuCamera.cullingMask=0;menuCamera.depth=100;menuCamera.orthographic=true;menuCamera.orthographicSize=10;}
  public void StartWorld(int slot,WorldSave save,bool test=false){if(test&&!AdminTestModeAvailable){Debug.LogWarning("Test 999 is disabled in this build.");return;}if(save==null){Debug.LogError("Cannot start a world without save data.");return;}EnsureCoreData();CancelSpellAim();CancelStationPlacement();CancelRootBridgePlacement();if(InDream)DisposeMemoryDream();if(InCave)DisposeCrystalCave();if(Indoors)DisposeInterior();ReleaseWorld(World);if(Hero)RuntimeObjects.Release(Hero.gameObject);Slot=slot;State=save;craftChoices.Clear();expandedRecipe=null;craftBatch=1;terrainForaging=null;wildlifeSwing.Reset();Waystones=null;StoryProgress=null;Consumables=null;Magic=null;clock=WorldClock.Restore(save);clock.Capture(save);weather=new WorldWeather(save);weather.Capture(save);TestMode=test;waitingForRune=editingField=emptyToolHand=false;selected=-1;dragUid=null;dragControl=0;draggingItem=false;Bag=new PixelInventory(Catalog);Bag.Restore(save);
   Bag.LastFlaskRemoved+=()=>save.carriedWater=0;
   Held=!string.IsNullOrEmpty(save.held)&&Bag.Count(save.held)>0?save.held:null;Craft=new PixelCrafting(Bag);Craft.RecipeAllowed=RecipeAllowedInChapter;Craft.Alive=()=>State.health>0;Craft.Restore(save);Fishing=new SourceFishing();Fishing.Restore(save.fishing);resources.Clear();var savedResources=save.resources??Array.Empty<ResourceState>();for(int i=0;i<Math.Min(savedResources.Length,10000);i++){var r=savedResources[i];if(r==null||string.IsNullOrWhiteSpace(r.id)||r.id.Length>160||r.hits<0||r.readyDay<0||float.IsNaN(r.ready)||float.IsInfinity(r.ready)||r.ready<0||double.IsNaN(r.x)||double.IsInfinity(r.x)||Math.Abs(r.x)>=1e6||double.IsNaN(r.z)||double.IsInfinity(r.z)||Math.Abs(r.z)>=1e6)continue;resources[r.id]=r;}
   World=new GameObject("Rừng Khởi Nguyên • 2.5D").AddComponent<PixelWorld>();World.Load(save.seed);ApplyHunterCampVisuals();World.Hour=State.hour;World.Flowers.Occupied=FlowerOccupied;if(menuCamera)menuCamera.enabled=false;InitializeDam();World.Flowers.PlacementStateKey=()=>State?.damChoice;World.Flowers.SitesChanged=FlowerSitesChanged;InitializeLakeMirror(save);InitializeFloating();InitializeRootBridge(save.rootBridge);World.WeatherView.Reset(State.weather);World.Stags.Population.Restore(save.silverStags);Loot=World.gameObject.AddComponent<NativeGroundLoot>();Loot.Initialize(Bag);FishView=World.gameObject.AddComponent<NativeFishView>();FishView.Initialize(World,State.seed,State.fishPopulation);FishView.Hurt=ReceiveWildlifeDamage;FishView.Protection=MossProtected;FishView.DangerAnchors=DifficultyAnchors;Loot.ResourcePickedUp=()=>MarkTutorialProgress("gather");Craft.OutputLoot=Loot.Model;var ownedUids=new List<string>();foreach(var slotItem in Bag.Slots)if(slotItem!=null)ownedUids.Add(slotItem.uid);Loot.Model.Restore(save.groundItems,ownedUids);Hero=new GameObject(save.hero=="lam"?"Lam Nhi":"Phong Du").AddComponent<PixelCharacter>();Hero.Initialize(save.hero,Bag);FishView.ToolTip=()=>Hero?Hero.HeldToolTip:null;InitializeMovement(save.x,save.z);RestoreResources();World.Refresh(Position,true);World.Follow(Position);World.Forest.UpdateLighting(State.hour,Position);World.Exact.UpdateEffects(State.hour,0,State.day,clock.Elapsed);World.WeatherView.UpdateView(0,Position,State.weather);World.Sky.UpdateSky(State.hour,0,World.WeatherView.CloudBlend,State.weather);World.SilverLake.UpdateView(0,Position,State.hour);World.MoonPetals.UpdateView(0,Position,State.hour);Loot.UpdateView(0,Position);InitializeInteriors();InitializeVillageCommerce();InitializeStoryProgress();InitializeSpiritBells();InitializeTowerPuzzle();InitializeConsumables();InitializeFarming();InitializePublicEconomy();InitializeConstruction();InitializeMagic();InitializeChapterHarvest();InitializeNatureHarvest();World.gameObject.AddComponent<NativeResidentView>().Initialize(this);InitializeSurvivalNeeds();InitializeStoneCircle();InitializeOffensiveSpells();InitializeAlphaWolf(save);InitializeMossCombat();FishView.Habitat.SpawnAllowed=WildlifeSpawnAllowed;World.Stags.SpawnAllowed=WildlifeSpawnAllowed;World.Stags.SafeAt=(x,z)=>WorldSafetyAt(x,z);World.Stags.Tick(0,Position,State.day,State.hour,TestMode);InitializeLakeViews();InitializeCrystalCaveSession();RestoreMissingStoryDrops();InitializeMemoryDream();ReconcileLoadedChapter();if(!OutsideUnavailable)RestoreOutdoorPresentation();Panel=false;autosave=0;Say(test?"Mode test 999 • không lưu thế giới":"Đã mở thế giới C# Unity.");}
  bool initializingWorld;
  WorldSave recoveryOffer;
  int failedSlot=-1;
  string failedStamp;
  void ContinueWorld(int slot,WorldSave saved,string expectedStamp){
   chosenSlot=-1;replaceConfirm=false;
   recoveryOffer=null;
   if(Saves.SlotStamp(slot)!=expectedStamp){
    menuError="Bản lưu vừa thay đổi. Hãy chọn lại ô để tải dữ liệu mới nhất.";
    InvalidateMenuSaveCache();
    return;
   }
   menuError=null;
   initializingWorld=true;
   try{
    StartWorld(slot,saved);
    if(!Running||!Hero||State!=saved)throw new InvalidOperationException("Incomplete world restore");
    if(saved.recoverySource!=null)Say("Đã mở bản phục hồi của ô "+(slot+1)+".");
   }catch(Exception error){
    Debug.LogException(error);
    Slot=-1;
    CloseWorldToMenu();
    menuError="Không mở được thế giới "+(slot+1)+". Dữ liệu trên đĩa vẫn được giữ nguyên.";
    if(saved.recoverySource==null&&Saves.SlotStamp(slot)==expectedStamp){
     failedSlot=slot;
     failedStamp=expectedStamp;
     recoveryOffer=Saves.LoadRecovery(slot);
    }
   }finally{initializingWorld=false;}
  }
  string creationStamp,menuError;
  public void NewWorld(int slot,int seed,string hero,bool test=false){
   if(test&&!AdminTestModeAvailable){Debug.LogWarning("Test 999 is disabled in this build.");return;}
   if(!test&&(slot<0||slot>2||Array.IndexOf(seeds,seed)<0||(hero!="lam"&&hero!="phong")))return;
   menuError=null;
   if(!test){
    creationStamp=chosenSlot==slot&&replaceConfirm?menuSlotStamps[slot]:"";
    if(creationStamp==null||Saves.SlotStamp(slot)!=creationStamp){
     creationStamp=null;
     menuError="Ô lưu đã thay đổi. Hãy kiểm tra lại trước khi tạo thế giới.";
     InvalidateMenuSaveCache();
     return;
    }
   }
   initializingWorld=true;
   try{
    var s=new WorldSave{seed=seed,hero=hero};StartWorld(slot,s,test);if(!Running||State!=s)throw new InvalidOperationException("World initialization incomplete.");foreach(var id in new[]{"basic_shirt","basic_trousers","basic_boots"})if(Catalog.Item(id)!=null){Bag.Add(id,1);var i=Array.Find(Bag.Slots,a=>a!=null&&a.item==id);if(i!=null)Bag.Equip(i.uid);}if(test){foreach(var item in Catalog.Data.items)if(item.kind=="tool"||item.id=="moon_vial"){Bag.Add(item.id,1);if(Bag.Used>=24)break;}}else {Bag.Add("wood",5);Bag.Add("stone",5);}
    if(!test&&!CaptureAndWriteWorld()){
     menuError="Không thể tạo bản lưu. Kiểm tra ô đã chọn, quyền ghi và dung lượng ổ đĩa rồi thử lại.";
     CloseWorldToMenu();
    }
   }catch(Exception error){
    Debug.LogException(error);
    Slot=-1;
    menuError="Không thể khởi tạo thế giới. Hãy kiểm tra dữ liệu bản đồ rồi thử lại.";
    CloseWorldToMenu();
   }finally{initializingWorld=false;creationStamp=null;}

  }
  bool editingField,waitingForRune,emptyToolHand;
  void OnApplicationFocus(bool focused){
   if(!focused){waitingForRune=false;CancelWaystoneInput();}
  }
  float runePressTime;
  const string WheelTab="Vòng Ấn Văn";
  void ToggleAdventurePanel(string tab){
   waitingForRune=false;
   receiptView=false;
   if(craftTarget!=null)craftTarget=chosenFurnace=null;
   bool fromWorld=!Panel;
   Panel=!(Panel&&Tab==tab);
   Tab=tab;scroll=Vector2.zero;EndFitting();
   if(!Panel)return;
   if(tab=="Công trường"){
    FocusConstruction(null);
    focusedStation=pendingPack=null;
    if(fromWorld&&!OutsideUnavailable&&PointerTerrain(out var cursor)){
     focusedProject=ProjectAt(cursor);
     if(focusedProject==null)focusedStation=StationAt(cursor);
    }
   }
   if(tab=="Túi")MarkTutorialProgress("bag");
   if(tab=="Bản đồ"){CenterExpeditionMap();BeginMapWaystoneReveal();}
  }
  bool HandleAdventureKeys(){
   if(Input.GetKeyDown(KeyCode.Escape)){
    waitingForRune=false;Panel=!Panel;Tab="Menu";EndFitting();return true;
   }
   if(Panel&&editingField)return false;
   if(Panel&&Tab==WheelTab){
    if(Input.GetKeyUp(KeyCode.Z)){ReleaseRuneWheel();return true;}
    if(Input.GetKeyDown(KeyCode.K)){Panel=false;return true;}
    return false;
   }
   if(Input.GetKeyDown(KeyCode.K)){
    if(Panel&&Tab=="Truyện"){Panel=false;waitingForRune=false;}
    else ToggleAdventurePanel("Nhiệm vụ");
    return true;
   }
   if(Input.GetKeyDown(KeyCode.I)){ToggleAdventurePanel("Túi");return true;}
   if(Input.GetKeyDown(KeyCode.C)){ToggleAdventurePanel("Chế tạo");return true;}
   if(Input.GetKeyDown(KeyCode.B)){ToggleAdventurePanel("Công trường");return true;}
   if(Input.GetKeyDown(KeyCode.T)&&(Panel||OutsideUnavailable||landmarkView?.Nearby()?.kind!="waystone")){
    ToggleAdventurePanel("Lãnh địa");return true;
   }
   if(Input.GetKeyDown(KeyCode.M)){ToggleAdventurePanel("Bản đồ");return true;}
   if(Panel){
    waitingForRune=false;
    return false;
   }
   if(Input.GetKeyDown(KeyCode.F))DrinkRawWater();
   if(Input.GetKeyDown(KeyCode.Q)){
    bool tool=Held==null?emptyToolHand:Catalog.Rules.Gear(Held)?.slot=="tool";
    emptyToolHand=!tool;
    var next=Bag.WornAt(tool?"weapon":"tool");
    Held=next!=null&&next.durability>0?next.item:null;
    Say((tool?"Vũ khí":"Công cụ")+" · "+(Held==null?"Tay trống":Catalog.Name(Held)));
   }
   if(Input.GetKeyDown(KeyCode.Z)){waitingForRune=true;runePressTime=Time.unscaledTime;}
   if(waitingForRune){
    if(Time.unscaledTime-runePressTime>=.25f){
     waitingForRune=false;OpenRuneWheel();return true;
    }
    if(Input.GetKeyUp(KeyCode.Z)){waitingForRune=false;UseQuickSpell();return true;}
    if(!Input.GetKey(KeyCode.Z))waitingForRune=false;
   }
   return false;
  }
  void Update(){UpdateDisplay();if(!Running||State==null||Bag==null||Catalog==null||World==null)return;if(Panel||OutsideUnavailable||State.health<=0)CancelWaystoneInput();TickPanelWork();TickConstructionHold();if(OutsideUnavailable||State.health<=0)summitListening=new SourceSummitListening();if(State.health<=0){CancelSpellAim();CancelRootBridgePlacement();return;}
   if(SpellAiming){
    if(Panel||InDream||aimSpace!=CurrentLootSpace)CancelSpellAim();
    else if(Input.GetKeyDown(KeyCode.Escape)||Input.GetMouseButtonDown(1)||Input.GetKeyDown(KeyCode.Z)){CancelSpellAim();return;}
   }
   if(RootBridgeAiming&&Input.GetKeyDown(KeyCode.Escape)){CancelRootBridgePlacement();return;}if(InDream){if(Input.GetKeyDown(KeyCode.F5))Save();UpdateMemoryDream(Mathf.Min(Time.deltaTime,.05f));return;}TickMapBuilder();TickBellPlayback(Time.deltaTime);if(HandleAdventureKeys()){CancelWaystoneInput();return;}if(Input.GetKeyDown(KeyCode.F5))Save();if(Panel){playerTravel?.Pause();CancelStationPlacement();CancelRootBridgePlacement();if(Tab=="Truyện"&&storyLines!=null&&(Input.GetKeyDown(KeyCode.E)||Input.GetKeyDown(KeyCode.Space)))AdvanceStoryDialogue();if(InCave)FollowCrystalCave();else if(Indoors)FollowInterior();else World.Follow(Position,Mathf.Min(Time.deltaTime,.05f));return;}
   if(InCave){FloatingPuzzle.Tick(Mathf.Min(Time.deltaTime,.05f));UpdateCrystalCave(Time.deltaTime);return;}if(Held!=null&&Bag.Count(Held)<=0)Held=null;float dt=Mathf.Min(Time.deltaTime,.05f);AdvanceWorldTime(dt);TickChapterHarvest(dt);string weatherAtStart=State.weather;var weatherPoint=Indoors?interiorReturn:Position;weather.Advance(dt,World.Terrain.Biome(weatherPoint.x,weatherPoint.z).temp);weather.Capture(State);if(!Indoors)World.WeatherView.UpdateView(dt,Position,State.weather);World.Sky.UpdateSky(State.hour,dt,World.WeatherView.CloudBlend,State.weather);SyncInteriorCraftStations();Craft.OutputPosition=Position;Craft.Weather=State.weather;Craft.Tick(dt);
   TickOriginAwakening();TickRootBridge(dt);TickMirrorClock(dt);if(Input.GetKeyDown(KeyCode.H))RecoverWithFood();
   UpdateMovement(dt);TickNatureHarvest(dt);UpdateFallsExit();UpdateMeadowInsight();UpdateSummitListening(dt);TickFloatingPuzzle(dt);double beforeNeedsStamina=State.stamina;TickConsumableEffects(dt);TickMagic(dt);TickSurvivalNeeds(dt,weatherAtStart,beforeNeedsStamina);if(State.health<=0)return;UpdateStoryTutorial();UpdateOutdoorDiscovery(dt);UpdateFishingGameplay(dt);UpdateSpiritQuest(dt);UpdateTowerQuest();TickStoneCircle(dt);TickLakeEncounter(dt);TickAlphaWolf(dt);TickOffensiveSpells(dt);TickMossCombat(dt);TickWildlifeAttack(dt);PresentMagic(dt);if(State.health<=0)return;
   if(Input.GetKeyDown(KeyCode.V))SetGarden(!farming);bool aimingStation=StationAiming;if(aimingStation)UpdateStationPlacement();bool aimingBridge=RootBridgeAiming;if(aimingBridge)UpdateRootBridgePlacement();if(!aimingStation&&Input.GetKeyDown(KeyCode.R)){if(Fishing.Cast!=null)Say(ReelCurrentFishing());else PickupGround();}if(Input.GetKeyDown(KeyCode.E)||Input.GetKeyDown(KeyCode.G))Interact();if(!aimingStation&&!aimingBridge&&!UpdateSpellAim()&&Input.GetMouseButtonDown(0)&&Input.mousePosition.y<Screen.height-80&&!WaystoneControlsUnderPointer()&&!OverQuickDock()&&!FishingControlsUnderPointer()&&!FarmingControlsUnderPointer()){CancelClickTravel();selectedVillageNpc=null;if(!(farming?TryFarmPointer():TryNpcPointer()||TryFarmPointer())&&!TryLootPointer()&&!TryStrikeFloatingPointer()&&!TryHitCirclePointer()&&!TryBeginBowPointer(true)&&!TryBeginEelPointer()&&!TryBeginAlphaWolfPointer()&&!TryBeginRotPointer()&&!TryBeginGuardianPointer()&&!TryChapterResourcePointer()&&!HandleFishingClick()&&!TryBeginBowPointer()&&!TryBeginWildlifePointer()&&!TryBeginMossPointer()&&!TrySessionResourcePointer()&&!TryNatureResourcePointer()){ClickGround();}}for(int i=0;i<9;i++)if(Input.GetKeyDown(KeyCode.Alpha1+i))ActivateHotbar(i);
   if(Indoors){Loot.Tick(dt,Position,CurrentLootSpace,State.health>0);FollowInterior();autosave+=dt;if(autosave>=60){Save();autosave=0;}return;}World.Refresh(Position);World.Follow(Position,dt);World.Exact.UpdateActors(dt);World.Forest.UpdateLighting(State.hour,Position,dt);World.Exact.UpdateEffects(State.hour,dt,State.day,clock.Elapsed);moonGateView.Present(World.Exact.RealmArtTime);motherParticles.Present(World.Exact.RealmArtTime);fallsAccessView.Present(World.Exact.RealmArtTime);meadowSwarm.Present(World.Exact.RealmArtTime);fireflyView.Present(World.Exact.RealmArtTime);pointClueView.Present();damView.Present();wolfMouth.Present();floatingView.Present(World.Exact.RealmArtTime);gardenEffects.Present(World.Exact.RealmArtTime);gardenMythic.Present(World.Exact.RealmArtTime);World.SilverLake.UpdateView(dt,Position,State.hour);World.MoonPetals.UpdateView(dt,Position,State.hour);World.Stags.Tick(dt,Position,State.day,State.hour,TestMode);Loot.Tick(dt,Position,"outside",State.health>0);RestoreResources();autosave+=dt;if(autosave>=60){Save();autosave=0;}}
  void Animate(string action){ForcedAction=action;Movement?.BeginAction(action);if(Movement!=null)PresentMovement();}
  public void Say(string s){Message=s;messageUntil=Time.time+8;}
  public void SetTestHour(int hour){if(!TestMode||clock==null)return;clock.SetTime(State.day,hour);clock.Capture(State);World.Forest.UpdateLighting(State.hour,Position);World.Exact.UpdateEffects(State.hour,0,State.day,clock.Elapsed);World.Sky.UpdateSky(State.hour,0,World.WeatherView.CloudBlend,State.weather);World.SilverLake.UpdateView(0,Position,State.hour);World.MoonPetals.UpdateView(0,Position,State.hour);Say("Giờ test: "+hour.ToString("00")+":00 · không lưu.");}
  public void Save(){if(!simulatingSleep)TrySaveWorld();}
  bool TrySaveWorld(){
   if(!Running||TestMode||initializingWorld||Slot<0)return true;
   try{return CaptureAndWriteWorld();}
   catch(Exception e){Debug.LogException(e);Say("Lưu thất bại. Hãy thử lại trước khi thoát.");return false;}
  }
  void CaptureWorldState(){State.floatingPuzzle=FloatingPuzzle?.Snapshot();State.x=Position.x;State.y=Position.y;State.z=Position.z;State.held=Held;State.fogExposure=RotFog?.Exposure??State.fogExposure;State.leyAwakening=leyView?.Model.Snapshot();State.lakeMirror=LakeMirror?.Snapshot();State.eelEncounter=EelEncounter?.Snapshot();State.alphaWolfEncounter=AlphaWolfEncounter?.Snapshot();State.rootBridge=RootBridge?.Snapshot();State.construction=Construction?.Snapshot();State.harvestCycles=NatureHarvest?.Snapshot();State.beeSwarm=BeeSwarm?.Snapshot();CaptureFarming();CapturePublicEconomy();State.terrainForaging=TerrainForaging.Snapshot();CaptureMudTrails();State.creaturePopulation=CreaturePopulation?.Snapshot();State.stoneCircle=StoneCircle?.Snapshot();State.purifyPillars=PurifyPillars?.Snapshot();State.rotEncounter=RotEncounter?.Snapshot();State.rootLamps=RootLamps?.Snapshot();State.rootGuardian=RootGuardianEncounter?.Snapshot();State.waystones=Waystones?.Snapshot();State.magic=CaptureMagic();State.consumables=Consumables?.Snapshot();State.spiritBells=SpiritBells?.Snapshot();State.towerPuzzle=TowerPuzzle?.Snapshot();State.discovery=Discovery?.Snapshot();State.discoveredSites=DiscoveredSites;State.fishPopulation=FishView?.Population.Snapshot();State.fishing=Fishing?.Snapshot();CaptureStoryProgress();CaptureInteriorVisit();CaptureCrystalCave();CaptureMemoryDream();CaptureSettlement();CaptureBuildingWear();Bag.Capture(State);Craft.Capture(State);State.resources=new List<ResourceState>(resources.Values).ToArray();State.silverStags=World.Stags.Population.Snapshot();State.groundItems=Loot.Model.Snapshot();}
#if UNITY_EDITOR
  public WorldSave SnapshotForCheck(){CaptureWorldState();return JsonUtility.FromJson<WorldSave>(JsonUtility.ToJson(State));}
#endif
  bool CaptureAndWriteWorld(){CaptureWorldState();if(!Saves.Write(Slot,State,creationStamp)){Say("Không lưu được thế giới này. Hãy kiểm tra dung lượng ổ đĩa rồi thử lại.");return false;}InvalidateMenuSaveCache();Say("Đã lưu thế giới "+(Slot+1)+".");return true;}
  static void ReleaseWorld(PixelWorld world){if(!world)return;foreach(var listener in world.GetComponentsInChildren<AudioListener>())listener.enabled=false;RuntimeObjects.Release(world.gameObject);}
  void OnApplicationQuit(){Save();}
  void OnApplicationPause(bool paused){if(paused)Save();}
  public void ReturnMenu(){if(TrySaveWorld())CloseWorldToMenu();}
  void CloseWorldToMenu(){chosenSlot=-1;replaceConfirm=false;InvalidateMenuSaveCache();if(InDream)DisposeMemoryDream();if(InCave)DisposeCrystalCave();if(Indoors)DisposeInterior();ReleaseWorld(World);if(Hero)RuntimeObjects.Release(Hero.gameObject);World=null;Hero=null;if(menuCamera)menuCamera.enabled=true;Shader.SetGlobalFloat("_FixcelNight",0);}
  ResourceNode[] indexedNodes;
  Placement[] indexedResourcePlacements;
  readonly System.Collections.Generic.Dictionary<string,string> chapterPlacementIds=new();
  // Save keys and World.Hidden refer to placements, targeting uses resource IDs.
  ResourceState ChapterState(ResourceNode node){
   ChapterNode(node.id);
   string key=chapterPlacementIds.TryGetValue(node.id,out var placement)?placement:node.id;
   resources.TryGetValue(key,out var state);
   return state;
  }
  readonly System.Collections.Generic.Dictionary<string,ResourceNode> nodeLookup=new System.Collections.Generic.Dictionary<string,ResourceNode>();
  ResourceNode ChapterNode(string id){
   var nodes=World.Data.resources;
   if(indexedNodes!=nodes||indexedResourcePlacements!=World.Data.placements){
    chapterPlacementIds.Clear();
    nodeLookup.Clear();
    foreach(var node in nodes)if(node?.id!=null&&!nodeLookup.ContainsKey(node.id))nodeLookup.Add(node.id,node);
    indexedResourcePlacements=World.Data.placements;
    foreach(var point in indexedResourcePlacements){
     if(point?.resource==null||point.id==null||point.id==point.resource||!nodeLookup.TryGetValue(point.resource,out var source))continue;
     if(!chapterPlacementIds.ContainsKey(source.id))chapterPlacementIds.Add(source.id,point.id);
     if(!nodeLookup.ContainsKey(point.id))nodeLookup.Add(point.id,source);
    }
    indexedNodes=nodes;
   }
   return id!=null&&nodeLookup.TryGetValue(id,out var found)?found:null;
  }
  void RestoreResources(){float now=State.day*24+State.hour;bool changed=false;foreach(var r in resources.Values){if(r.ready<=0&&!r.permanent)continue;var node=ChapterNode(r.id);if(node!=null?!SourceChapterResourceTime.Visible(node,r,State.day,State.hour):r.natureTime?!SourceNatureHarvest.Regrown(r,State.day,Movement.position):r.ready>now)changed|=World.Hidden.Add(r.id);else {r.ready=0;r.readyDay=0;r.chapterTime=false;r.natureTime=false;r.permanent=false;r.hits=0;changed|=World.Hidden.Remove(r.id);}}if(changed)World.Refresh(Position,true);}
  public void Teleport(Site site)=>TeleportTo(site.x+5,site.z+7);public void TeleportTo(float x,float z){ResetTravelActions();if(InDream)MemoryDream.Leave(false);if(InCave)DisposeCrystalCave();if(Indoors)DisposeInterior();PlaceMovement(x,z);RestoreOutdoorPresentation();Panel=false;}
  void CollectGroundItem(GroundLootItem item,string space,bool saveImmediately=true){
   if(State.health<=0){Say("Cần hồi sinh trước khi nhặt.");return;}
   bool quest=!string.IsNullOrEmpty(item.quest);
   int count=Loot.Pickup(Position,space,item.id);
   if(count<=0){
    Say(quest?"Chưa thể nhận "+StoryItemName(item.quest)+" tại đây.":"Không thể nhận thêm · vật phẩm vẫn ở dưới đất.");
    return;
   }
   // QuestPickedUp saves after removal. Preserve its message, including write failures.
   if(quest)return;
   Say("Đã nhặt "+count+" "+Catalog.Name(item.HasGear?item.gear.id:item.resource));
   if(saveImmediately)Save();
  }
  void PickupGround(){
   if(State.health<=0){Say("Cần hồi sinh trước khi nhặt.");return;}
   var item=Loot.Model.Nearest(Position.x,Position.y,Position.z,CurrentLootSpace);
   if(item==null){
    if(TryForageWildlife()||TryHarvestRipePlot()||TryGatherTerrain())return;
    Say("Tới gần vật phẩm rơi để nhặt.");return;
   }
   CollectGroundItem(item,CurrentLootSpace,false);
  }
  void Interact(){selectedVillageNpc=null;if(TryInteractTrackedVillage())return;if(CatchFirefly())return;if(TryUsePlacedGate())return;if(InteractCrystalCave())return;if(OpenDiaryChestPanel()||OpenBorderVision()||OpenCouncilMemory())return;if(TryUseLandmark())return;if(TryUseWorldSite())return;if(OpenLakeMirror())return;if(OpenStoneCircle())return;if(OpenTowerPuzzle())return;if(OpenSpiritBells())return;if(TryOpenVillageDialogue())return;if(TryOpenStoryInteraction())return;if(TryOpenVillageCommerce())return;if(TryOpenSettlementNpc())return;if(ToggleInterior())return;var o=World.Nearest(Position,7);if(o==null){Say("Đến gần vật thể rồi nhấn E hoặc G.");return;}if(!string.IsNullOrEmpty(o.resource)){Harvest();return;}if(!string.IsNullOrEmpty(o.site)){var site=Array.Find(World.Sites,s=>s.code==o.site);if(site!=null){Say(site.name);}return;}if(!string.IsNullOrEmpty(o.building)){string name=o.building.Replace('_',' ');Say("Công trình: "+name+". Đến sát cửa rồi nhấn E/G để vào.");}}
  void Harvest(Placement selected=null){if(OutsideUnavailable)return;var o=selected??World.Nearest(Position,5);if(o==null||string.IsNullOrEmpty(o.resource))return;var node=ChapterNode(o.resource);if(node!=null){HarvestChapterNode(node,o);return;}BeginNatureHarvest(o);}

 }
 public static class LunarRules {
  public static int Phase(int day)=>(System.Math.Max(1,day)-1)/2%4;
  public static double Power(int day)=>Phase(day) switch {3=>1.25,2=>1.1,_=>1};
  public static int NightKey(int day,float hour)=>Mathf.Max(1,day)-(hour<6?1:0);
  public static bool FullMoon(int day,float hour)=>((Mathf.Max(1,NightKey(day,hour))-1)/2)%4==3&&(hour>=19||hour<5);
  public static string Block(string item,int day,float hour,string tool,bool vial,float mana,bool sight,float balance){bool lunar=Array.IndexOf(new[]{"moon_blossom","white_pear","moon_grass_fiber","moon_willow_sap","silver_lotus_petal","moon_relic_dust","moon_stone"},item)>=0;return lunar?SourceLunarHarvest.Block(item,day,hour,tool,new LunarHarvestContext{hasMoonVial=vial,mana=mana,hasSight=sight,balance=balance}):null;}
 }
}
















