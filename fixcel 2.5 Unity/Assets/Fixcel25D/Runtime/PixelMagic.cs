using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceMagicState Magic{get;private set;}NativeLightSpell lightSpell;NativeShieldSpell shieldSpell;NativeCastRunes castRunes;NativeSpellBursts spellBursts;NativeLeylineView leyView;NativeCarriedEmber carriedEmberView;NativeMotherTree motherTreeView;NativeMotherParticles motherParticles;NativeActionImpact actionImpact;NativeOriginPlantView originPlantView;
  void InitializeMagic(){summitListening=new SourceSummitListening();InitializePurify();InitializeRootLamps();InitializeRootGuardian();InitializeRotEncounter();InitializeWaystones();InitializeGrow();originPlantView=World.gameObject.AddComponent<NativeOriginPlantView>();originPlantView.Initialize(this);actionImpact=World.gameObject.AddComponent<NativeActionImpact>();actionImpact.Initialize(World);Magic=new SourceMagicState(Consumables.Buffs){Rank=Consumables.Rank,Mana=State.mana};if(State.magic!=null){Magic.Restore(State.magic);Consumables.Rank=Magic.Rank;State.mana=(float)Magic.Mana;}SyncConsumableRank();SyncMagicUnlocks();lightSpell=World.gameObject.AddComponent<NativeLightSpell>();lightSpell.Initialize(World.Camera);shieldSpell=World.gameObject.AddComponent<NativeShieldSpell>();shieldSpell.Initialize(World.Camera);castRunes=World.gameObject.AddComponent<NativeCastRunes>();castRunes.Initialize(World.Camera,lightSpell);spellBursts=World.gameObject.AddComponent<NativeSpellBursts>();spellBursts.Initialize(World.Camera);leyView=World.gameObject.AddComponent<NativeLeylineView>();leyView.Initialize(this);carriedEmberView=World.gameObject.AddComponent<NativeCarriedEmber>();carriedEmberView.Initialize(this);InitializeMoonGate();motherTreeView=World.gameObject.AddComponent<NativeMotherTree>();motherTreeView.Initialize(this);motherParticles=World.gameObject.AddComponent<NativeMotherParticles>();motherParticles.Initialize(this);oldBridgeView=World.gameObject.AddComponent<NativeOldBridge>();oldBridgeView.Initialize(this);fallsAccessView=World.gameObject.AddComponent<NativeFallsAccess>();fallsAccessView.Initialize(this);meadowSwarm=World.gameObject.AddComponent<NativeMeadowSwarm>();meadowSwarm.Initialize(this);fireflyView=World.gameObject.AddComponent<NativeFireflies>();fireflyView.Initialize(this);pointClueView=World.gameObject.AddComponent<NativePointClues>();pointClueView.Initialize(this);gardenEffects=World.gameObject.AddComponent<NativeGardenEffects>();gardenEffects.Initialize(this);gardenMythic=World.gameObject.AddComponent<NativeLandmarkMythic>();gardenMythic.Initialize(this);floatingView=World.gameObject.AddComponent<NativeFloatingPuzzle>();floatingView.Initialize(this);damView=World.gameObject.AddComponent<NativeBeaverDam>();damView.Initialize(this);wolfMouth=World.gameObject.AddComponent<NativeWolfMouth>();wolfMouth.Initialize(this);World.gameObject.AddComponent<NativeHunterResident>().Initialize(this);}
  void SyncMagicUnlocks(){if(Magic==null)return;SyncConsumableRank();Magic.Rank=Consumables.Rank;Magic.Mana=State.mana;foreach(var id in State.chapterUnlocks.runes??Array.Empty<string>())if(Array.IndexOf(SourceMagicState.RuneIds,id)>=0)Magic.Runes.Add(id);foreach(var id in State.chapterUnlocks.spells??Array.Empty<string>())if(SourceMagicState.Definition(id)!=null)Magic.Known.Add(id);}
  MagicSave CaptureMagic(){if(Magic==null)return State.magic;SyncMagicUnlocks();return Magic.Snapshot();}
  public SpellCast CastSight(string mode="seal")=>CastNativeSpell("sight",mode);
  public SpellCast CastLight(string mode="seal")=>CastNativeSpell("light",mode);
  public SpellCast CastShield(string mode="seal")=>CastNativeSpell("shield",mode);
  public bool GrantNativeSpellTestKit(){if(!TestMode||!Running)return false;State.chapterUnlocks.magicTier=2;foreach(var id in new[]{"light","shield","root_bridge","sight","bind","bolt"})AddUnlock(ref State.chapterUnlocks.spells,id);foreach(var id in new[]{"hoa","nhan","mam","thach","re","phong","mon"})AddUnlock(ref State.chapterUnlocks.runes,id);SyncMagicUnlocks();State.mana=MaxMana;Magic.Mana=State.mana;Magic.Cooldowns.Clear();Say("Đã sẵn sàng thử Ánh Lam, Khiên Lá, Cầu Rễ, Mắt Mạch, Rễ Trói và Tia Lửa Lam · mode 999 không tốn vật phẩm.");return true;}
  SpellCast CastNativeSpell(string id,string mode,Vector3? target=null){if(natureActions.Busy&&(id=="bind"||id=="bolt")){string blocked="Đang thu hoạch · hoàn tất động tác trước khi dùng phép chiến đấu.";Say(blocked);return new SpellCast{message=blocked};}var def=SourceMagicState.Definition(id);if(id=="grow"){SyncMagicUnlocks();var error=Magic.CanCast(id)??PrepareGrow(target??Position);if(error!=null){Say(error);return new SpellCast{message=error};}}SpellCast result;if(State.health<=0)result=new SpellCast{message="Cần hồi sinh trước."};else{SyncMagicUnlocks();bool Pay(){if(TestMode)return true;if(mode=="staff"){if(Magic.Rank<2||Held!="root_staff")return false;foreach(var gear in Bag.EquippedItems)if(gear.item=="root_staff"&&gear.durability>0){Bag.Wear(gear.uid,1);return true;}return false;}if(mode=="pair")return Bag.Pay(new[]{new Ingredient{id="rune_stone_"+def.a,count=1},new Ingredient{id="rune_stone_"+def.b,count=1}});return Bag.Pay(new[]{new Ingredient{id="seal_"+id,count=1}});}
    double power=LunarRules.Power(State.day);result=mode=="pair"?Magic.Pair(def.a,def.b,Pay,power):Magic.Cast(id,Pay,power);State.mana=(float)Magic.Mana;if(result.ok){Panel=false;if(id=="grow")ApplyGrow(target??Position);if(id=="light")lightSpell.Begin();if(id=="sight"){spellBursts.Emit("reveal-pulse",10,10,5,Position+Vector3.up*.25f,.9);spellBursts.Emit("eye-glyph",4,1,1,Position+Vector3.up*2.3f,.8);}if(id=="bind"||id=="bolt")ApplyOffensiveSpell(id,target??Position,power);castRunes.Begin(id,Position);Animate("cast");if(id=="root_bridge"){var from=Position;var to=target??from+new Vector3(0,0,-3);RootBridge.Cast(new BridgePoint(from.x,from.y,from.z),new BridgePoint(to.x,to.y,to.z));rootBridgeView.Present();Movement.BeginAction("cast",new NavPoint(to.x,to.z));PresentMovement();}}}
   if(result.ok&&id=="gate")ApplyGate();Save();Say(result.message);return result;}
  void TickMagic(double dt){PresentPlacedPillars();TickLeyDays();TickRootLamps(dt);TickRootGuardian(dt);TickRotEncounter(dt);Waystones.Tick(dt);UpdateWaystoneInput(dt);if(Magic==null)return;Magic.TickCooldowns(dt);Magic.Mana=State.mana;Magic.Rank=Consumables.Rank;}
  public void PresentMagic(double dt){oldBridgeView.Present();motherTreeView.Present();carriedEmberView.Present();rootLampView.Present(dt);guardianView.Present(dt);motherElder.Present(dt);rotView.Present(dt);rotFloodView.Present(dt);templeWater.Present(dt);purifyView.Present();landmarkView.Present(dt);originPlantView.Present(dt);actionImpact.Present(dt);lightSpell.Present(Position,dt,Magic.HasBuff("light"));shieldSpell.Present(Position,dt,Magic.HasBuff("shield"));castRunes.Present(dt);spellBursts.Present(dt);leyView.Present(dt);}
  string runeA,runeB,wheelNotice;
  void OpenRuneWheel(){
   SyncMagicUnlocks();runeA=runeB=wheelNotice=null;
   Panel=true;Tab=WheelTab;EndFitting();playerTravel?.Pause();
   CancelStationPlacement();CancelRootBridgePlacement();
  }
  SpellDefinition WheelFormula()=>Array.Find(SourceMagicState.Spells,d=>
   (d.a==runeA&&d.b==runeB)||(d.a==runeB&&d.b==runeA));
  string aimedSpell,aimedMode,aimSpace;
  public bool SpellAiming=>aimedSpell!=null;
  float AimRange=>aimedSpell=="grow"?6:aimedSpell=="bind"?10:14;
  public void CancelSpellAim(){aimedSpell=aimedMode=aimSpace=null;}
  public bool BeginSpellAim(string id,string mode){
   if(!Running||State.health<=0||InDream||Indoors||id=="grow"&&InCave||
      (id!="bind"&&id!="bolt"&&id!="grow")||(mode!="seal"&&mode!="pair"&&mode!="staff"))return false;
   SyncMagicUnlocks();
   var error=Magic.CanCast(id);
   if(error!=null){Say(error);return false;}
   CancelStationPlacement();CancelRootBridgePlacement();CancelClickTravel();
   aimedSpell=id;aimedMode=mode;aimSpace=CurrentLootSpace;Panel=false;
   return true;
  }
  bool AimInRange(Vector3 target)=>float.IsFinite(target.y)&&WebMath.Hypot(target.x-Position.x,target.z-Position.z)<=AimRange;
  public SpellCast ConfirmSpellAim(Vector3 target){
   if(!SpellAiming||aimSpace!=CurrentLootSpace||Panel||State.health<=0){
    CancelSpellAim();return new SpellCast{message="Đã hủy chọn mục tiêu."};
   }
   if(!AimInRange(target))return new SpellCast{message="Ngoài tầm phép."};
   var result=aimedSpell=="bind"?CastBind(target,aimedMode):aimedSpell=="bolt"?CastBolt(target,aimedMode):CastGrow(target,aimedMode);
   if(result.ok)CancelSpellAim();
   return result;
  }
  bool AimPointer(out Vector3 target){
   target=default;
   if(Input.mousePosition.y>=Screen.height-(Screen.width<1000?148:121)||OverQuickDock()||
      (!InCave&&(WaystoneControlsUnderPointer()||FishingControlsUnderPointer()||FarmingControlsUnderPointer()))||
      !PointerTerrain(out var point))return false;
   target=new Vector3((float)point.x,(float)point.y,(float)point.z);
   return true;
  }
  bool UpdateSpellAim(){
   if(!SpellAiming)return false;
   if(aimSpace!=CurrentLootSpace||Panel||State.health<=0){CancelSpellAim();return true;}
   if(Input.GetMouseButtonDown(0)&&AimPointer(out var target)){
    var result=ConfirmSpellAim(target);
    if(!result.ok)Say(result.message);
   }
   return true;
  }
  void DrawSpellAim(){
   if(!SpellAiming||Panel)return;
   string name=aimedSpell=="grow"?"Gọi Mầm":aimedSpell=="bind"?"Rễ Trói":"Tia Lửa Lam";
   bool hit=AimPointer(out var target);
   bool valid=hit&&AimInRange(target);
   var old=GUI.color;
   GUI.color=valid?new Color(.55f,1,.92f):new Color(1,.64f,.48f);
   if(hit){
    float x=Input.mousePosition.x,y=Screen.height-Input.mousePosition.y;
    var dot=Texture2D.whiteTexture;
    for(int i=0;i<12;i++){
     float angle=i*Mathf.PI/6;
     GUI.DrawTexture(new Rect(x+13*Mathf.Cos(angle)-1,y+13*Mathf.Sin(angle)-1,3,3),dot);
    }
    GUI.DrawTexture(new Rect(x-2,y-2,4,4),dot);
   }
   string hint=!hit?"Chọn mặt đất":valid?"Nhấp để dùng":"Ngoài tầm";
   GUI.Box(new Rect(Screen.width/2-205,Screen.width<1000?148:121,410,32),$"{name} · {AimRange} bước · {hint} · Esc / chuột phải để hủy");
   GUI.color=old;
  }
  void ReleaseRuneWheel(){
   if(runeB==null){wheelNotice="Chọn đủ hai ấn để thi triển.";return;}
   var formula=WheelFormula();
   if(formula==null){
    SyncMagicUnlocks();
    var result=Magic.Pair(runeA,runeB,()=>TestMode||Bag.Pay(new[]{
     new Ingredient{id="rune_stone_"+runeA,count=1},new Ingredient{id="rune_stone_"+runeB,count=1}
    }));
    State.mana=(float)Magic.Mana;wheelNotice=result.message;
    runeA=runeB=null;Save();return;
   }
   Panel=false;
   switch(formula.id){
    case "root_bridge":BeginRootBridgePlacement("pair");break;
    case "gate":CastGate("pair");break;
    case "grow":case "bind":case "bolt":BeginSpellAim(formula.id,"pair");break;
    default:CastNativeSpell(formula.id,"pair");break;
   }
  }
  void DrawRuneWheel(){
   float side=Mathf.Min(470,Screen.width-24,Screen.height-118);
   var origin=new Vector2(Screen.width*.5f,Screen.height*.5f-26);
   GUI.Box(new Rect(origin.x-side/2,origin.y-side/2-26,side,side+95),"Vòng Ấn Văn · chọn hai ấn rồi thả Z");
   bool enabled=GUI.enabled;
   for(int i=0;i<SourceMagicState.RuneIds.Length;i++){
    string id=SourceMagicState.RuneIds[i];
    bool known=Magic.Runes.Contains(id);
    var center=origin+new Vector2(Mathf.Sin(i*Mathf.PI/4),-Mathf.Cos(i*Mathf.PI/4))*side*.39f;
    var box=new Rect(center.x-39,center.y-33,78,66);
    GUI.enabled=enabled&&known;
    if(GUI.Button(box,GUIContent.none)){
     if(runeB!=null)runeA=runeB=null;
     if(runeA==null)runeA=id;else runeB=id;
     wheelNotice=null;
    }
    var atlas=Content.Texture(known?"openworld-art/chapter-ui/rune-icons.png":"openworld-art/chapter-ui/rune-icons-locked.png");
    if(atlas)GUI.DrawTextureWithTexCoords(new Rect(center.x-16,center.y-29,32,32),atlas,new Rect(i/8f,0,1/8f,1));
    string order=runeA==id?(runeB==id?"1+2 ":"1 "):runeB==id?"2 ":"";
    GUI.Label(new Rect(box.x+8,center.y+5,74,24),order+JournalRuneNames[i].Substring(3));
   }
   GUI.enabled=enabled;
   var formula=WheelFormula();
   string hint=runeA==null?"Chọn ấn thứ nhất":runeB==null?"Chọn ấn thứ hai":formula==null?"Thử ghép · 4 Nguyên Khí":formula.name+" · "+formula.cost+" Nguyên Khí";
   GUI.Label(new Rect(origin.x-84,origin.y-45,168,95),wheelNotice??hint,label);
   float bottom=origin.y+side/2+4;
   if(GUI.Button(new Rect(origin.x-145,bottom,108,34),"Thi triển"))ReleaseRuneWheel();
   if(GUI.Button(new Rect(origin.x-32,bottom,92,34),"Chọn lại"))runeA=runeB=wheelNotice=null;
   if(GUI.Button(new Rect(origin.x+66,bottom,79,34),"Đóng"))Panel=false;
  }
  void DrawMagic(){SyncMagicUnlocks();GUILayout.Label("Ấn Văn",title);GUILayout.Label("Cân Bằng Mạch · "+LeyBalance.Value.ToString("0")+"/100");if(TestMode&&GUILayout.Button("Bộ thử 6 phép · nạp Nguyên khí / xóa hồi chiêu"))GrantNativeSpellTestKit();GUILayout.Label("Nguyên khí "+State.mana.ToString("0.0")+"/"+MaxMana+" · Khắc Ấn bậc "+Magic.Rank);foreach(var def in SourceMagicState.Spells){bool known=Magic.Known.Contains(def.id);GUILayout.Label((known?"":"[Chưa học] ")+def.name+" · "+def.cost+" Nguyên khí · hồi "+def.cooldown+"s");if(def.id=="gate"){GUILayout.Label("Về Đèn Hiệu hoặc trụ đã kích hoạt gần nhất; dùng được từ nhà và hang.");GUILayout.BeginHorizontal();if(GUILayout.Button("Dùng Đá Ấn Cửa Lam"))CastGate();if(GUILayout.Button("Ghép Môn + Phong"))CastGate("pair");if(GUILayout.Button("Dùng Gậy Rễ"))CastGate("staff");GUILayout.EndHorizontal();continue;}if(def.id=="grow"){DrawGrowTargets();continue;}if(def.id=="root_bridge"){GUILayout.Label("Chọn hai bờ trong 12 bước; xoay 360° và đổi chiều dài theo con trỏ. Cầu tồn tại 20 giây.");string bridgeError=Magic.CanCast("root_bridge");if(bridgeError!=null)GUILayout.Label(bridgeError);GUILayout.BeginHorizontal();if(GUILayout.Button("Dùng Đá Ấn Cầu Rễ"))BeginRootBridgePlacement();if(GUILayout.Button("Ghép Rễ + Phong"))BeginRootBridgePlacement("pair");if(GUILayout.Button("Dùng Gậy Rễ"))BeginRootBridgePlacement("staff");GUILayout.EndHorizontal();continue;}if(def.id=="shield"){GUILayout.Label("Hấp thụ 25 sát thương trong tối đa 8 giây.");string shieldError=Magic.CanCast("shield");if(shieldError!=null)GUILayout.Label(shieldError);GUILayout.BeginHorizontal();if(GUILayout.Button("Dùng Đá Ấn Khiên Lá"))CastShield();if(GUILayout.Button("Ghép Mầm + Thạch"))CastShield("pair");if(GUILayout.Button("Dùng Gậy Rễ"))CastShield("staff");GUILayout.EndHorizontal();continue;}if(def.id=="bind"||def.id=="bolt"){string id=def.id;GUILayout.Label("Chọn cách dùng phép rồi nhấp lên địa hình. Z dùng lại phép.");
   GUILayout.BeginHorizontal();
   if(GUILayout.Button("Dùng Đá Ấn"))BeginSpellAim(id,"seal");
   if(GUILayout.Button("Ghép hai rune"))BeginSpellAim(id,"pair");
   if(GUILayout.Button("Dùng Gậy Rễ"))BeginSpellAim(id,"staff");
   GUILayout.EndHorizontal();continue;}if(def.id=="sight"){GUILayout.Label("Nhìn dấu ẩn trong 30 giây. Ở Hồ Gương, tới bàn thờ rồi chọn Nhìn Gương Hồ.");GUILayout.BeginHorizontal();if(GUILayout.Button("Dùng Đá Ấn Mắt Mạch"))CastSight();if(GUILayout.Button("Ghép Nhãn + Môn"))CastSight("pair");if(GUILayout.Button("Dùng Gậy Rễ"))CastSight("staff");GUILayout.EndHorizontal();continue;}if(def.id!="light"){if(known)GUILayout.Label("Hiệu ứng thế giới chưa được chuyển xong.");continue;}GUILayout.Label("Sáng quanh người trong 20 giây và bảo vệ trước Sương Mục.");string error=Magic.CanCast("light");if(error!=null)GUILayout.Label(error);GUILayout.BeginHorizontal();if(GUILayout.Button("Dùng Đá Ấn Ánh Lam"))CastLight();if(GUILayout.Button("Ghép Hỏa + Nhãn"))CastLight("pair");if(GUILayout.Button("Dùng Gậy Rễ"))CastLight("staff");GUILayout.EndHorizontal();}GUILayout.Label("Z: dùng lại phép gần nhất bằng đá ấn; phép có hướng nhắm theo con trỏ.");}
 }
}








