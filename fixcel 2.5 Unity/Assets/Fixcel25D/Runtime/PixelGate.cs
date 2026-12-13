using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public SpellCast CastGate(string mode="seal")=>CastNativeSpell("gate",mode);
 public CavePoint GateDestination(out string anchorId){
  var outside=InCave?caveReturn:Indoors?interiorReturn:Position;
  return SourceGate.Destination(outside.x,outside.z,Waystones.GateAnchors(),out anchorId);
 }
 string GateHint(){
  var point=GateDestination(out var id);
  string name=id==null?"Đèn Hiệu":id=="waystone:silver-falls"?"Trụ Thác Tơ Bạc":"Trụ dịch chuyển";
  return $"Cửa Lam → {name} ({point.x:0.#}, {point.z:0.#}) · tính từ vị trí ngoài trời gần nhất";
 }
 void ResetTravelActions(){
  CancelSpellAim();
  CancelRootBridgePlacement();
  CancelStationPlacement();
  CancelWaystoneInput();
  CancelClickTravel();
  if(Fishing?.Cast!=null){
   WearFishingRod(Fishing.Cast.weapon);
   Fishing.Cancel();
   FishView.PresentCast(null,Position);
  }
  natureActions.Clear();
  MossCombat?.Reset();
  wildlifeSwing.Reset();
  bowAction.Reset();
  eelSwing=rotSwing=guardianSwing=alphaWolfSwing=0;
  OffensiveSpells?.Projectiles.Clear();
  if(boltView)boltView.Present(0);
  if(arrowView)arrowView.Present();
  ResetHeroMotion();
  State.cellarVisit=null;
 }
 void ApplyGate(){
  var destination=GateDestination(out _);
  TeleportTo((float)destination.x,(float)destination.z);spellBursts.Emit("gate",12,2.5f,4.2f,Position+Vector3.up*1.9f,1);}
}}
