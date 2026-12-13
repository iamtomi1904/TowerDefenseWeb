using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceRootBridge RootBridge{get;private set;}NativeRootBridge rootBridgeView;NativeBridgePreview bridgePreview;string bridgePlacementMode;
  public bool RootBridgeAiming=>bridgePlacementMode!=null;
  void InitializeRootBridge(RootBridgeSave save){bridgePlacementMode=null;RootBridge=new SourceRootBridge();RootBridge.Restore(save);var terrain=World.Terrain;var previous=terrain.PlatformHeight;terrain.PlatformHeight=(x,z,ground)=>previous?.Invoke(x,z,ground)??(!OutsideUnavailable?(RootBridge.Platform(x,z,ground)??SourceBuiltBridges.Platform(x,z,ground,Craft.Stations)??SourceOldBridge.Height(x,z,ground,OldBridgeRepaired,terrain.GroundHeight)??SourceFallsAccess.Floor(x,z,ground,terrain.Settings.waterLevel,State.hour,FallsLandingActivated)??FloatingPuzzle.Platform(x,z,ground,clock.Elapsed)):null);rootBridgeView=World.gameObject.AddComponent<NativeRootBridge>();rootBridgeView.Initialize(RootBridge);bridgePreview=World.gameObject.AddComponent<NativeBridgePreview>();}
  public void TickRootBridge(double dt){RootBridge.Tick(dt);rootBridgeView.Present();}
  public BridgePlacement ProbeRootBridge(Vector3 target){var p=Position;return RootBridgePlacement.Evaluate(new BridgePoint(p.x,p.y,p.z),new BridgePoint(target.x,target.y,target.z),(x,z)=>World.Terrain.GroundHeight(x,z),(x,z)=>World.Terrain.Water(x,z),(x,z,r)=>World.Blocked(new Vector3((float)x,0,(float)z),(float)r),OutsideUnavailable);}
  public SpellCast CastRootBridge(string mode="seal")=>CastRootBridge(PointerSpellTarget(12),mode);
  public SpellCast CastRootBridge(Vector3 target,string mode="seal"){var placement=ProbeRootBridge(target);if(!placement.valid||!Movement.grounded||Movement.isSwimming){var failure=new SpellCast{message=placement.valid?"Đứng vững trên bờ để đặt cầu.":placement.message};Say(failure.message);return failure;}return CastNativeSpell("root_bridge",mode,new Vector3((float)placement.to.x,(float)placement.to.y,(float)placement.to.z));}
  public bool BeginRootBridgePlacement(string mode="seal"){if(!Running||State.health<=0||OutsideUnavailable){Say("Đứng trên một bờ ngoài trời để đặt Cầu Rễ.");return false;}SyncMagicUnlocks();string error=Magic.CanCast("root_bridge");if(error!=null){Say(error);return false;}CancelStationPlacement();bridgePlacementMode=mode;Panel=false;PreviewRootBridge(PointerSpellTarget(12));Say("Chọn bờ đối diện · di chuột để xoay và đổi chiều dài.");return true;}
  public BridgePlacement PreviewRootBridge(Vector3 target){var result=ProbeRootBridge(target);bridgePreview.Show(result);return result;}
  public SpellCast ConfirmRootBridge(Vector3 target){if(!RootBridgeAiming)return new SpellCast{message="Chưa chọn phép Cầu Rễ."};var result=CastRootBridge(target,bridgePlacementMode);if(result.ok)CancelRootBridgePlacement();return result;}
  public void CancelRootBridgePlacement(){bridgePlacementMode=null;if(bridgePreview)bridgePreview.Hide();}
  void UpdateRootBridgePlacement(){if(!RootBridgeAiming)return;if(Input.GetMouseButtonDown(1)){CancelRootBridgePlacement();return;}var target=PointerSpellTarget(12);PreviewRootBridge(target);if(Input.GetMouseButtonDown(0)&&!OverQuickDock()&&Input.mousePosition.y>180&&Input.mousePosition.y<Screen.height-45)ConfirmRootBridge(target);}
  public Vector3 ResolveSpellTarget(Vector3 target,double range){var p=Position;return !float.IsNaN(target.x)&&!float.IsInfinity(target.x)&&!float.IsNaN(target.z)&&!float.IsInfinity(target.z)&&WebMath.Hypot(target.x-p.x,target.z-p.z)<=range?target:p+new Vector3(0,0,-3);}
  Vector3 PointerSpellTarget(double range)=>PointerTerrain(out var point)?new Vector3((float)point.x,(float)point.y,(float)point.z):Position;
  public void UseQuickSpell(){if(RootBridgeAiming){CancelRootBridgePlacement();return;}SyncMagicUnlocks();if(Magic.Last=="root_bridge")BeginRootBridgePlacement(Magic.Rank>=2&&Held=="root_staff"?"staff":"seal");else if(Magic.Last=="bind"||Magic.Last=="bolt"||Magic.Last=="grow"){
    string mode=Magic.Rank>=2&&Held=="root_staff"?"staff":"seal";
    if(BeginSpellAim(Magic.Last,mode)&&AimPointer(out var target)&&AimInRange(target))ConfirmSpellAim(target);
   }else CastSelectedSpell();}
  public SpellCast CastSelectedSpell(){SyncMagicUnlocks();string mode=Magic.Rank>=2&&Held=="root_staff"?"staff":"seal";var id=SourceMagicState.Definition(Magic.Last)?.id??"light";if(id=="root_bridge")return CastRootBridge(PointerSpellTarget(12),mode);if(id=="bind")return CastBind(PointerSpellTarget(10),mode);if(id=="bolt")return CastBolt(PointerSpellTarget(14),mode);if(id=="gate")return CastGate(mode);if(id=="grow")return CastGrow(PointerSpellTarget(6),mode);if(id=="sight")return CastSight(mode);if(id=="shield")return CastShield(mode);if(id=="light")return CastLight(mode);var result=new SpellCast{message="Phép này chưa được chuyển xong sang thế giới Unity."};Say(result.message);return result;}
 }
}



