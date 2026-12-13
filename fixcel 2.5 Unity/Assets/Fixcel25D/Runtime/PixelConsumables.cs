using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  public SourceConsumables Consumables{get;private set;}public float MaxMana=>50+15*(Consumables?.Rank??Mathf.Clamp(State.chapterUnlocks.magicTier,0,2));
  ConsumableContext Needs()=>new ConsumableContext{hp=State.health,maxHp=Bag.Stats.maxHp,hunger=State.hunger,stamina=State.stamina,thirst=State.thirst,mana=State.mana,maxMana=MaxMana,temperature=State.bodyTemperature,poison=State.poisonRemaining,torch=State.torchRemaining,water=State.carriedWater,flask=Bag.ResourceCount("glass_bottle")>0,rank=Consumables?.Rank??0};
  void StoreNeeds(ConsumableContext c){State.health=(float)c.hp;State.hunger=(float)c.hunger;State.stamina=(float)c.stamina;State.thirst=(float)c.thirst;State.mana=(float)c.mana;State.bodyTemperature=(float)c.temperature;State.poisonRemaining=(float)c.poison;State.torchRemaining=(float)c.torch;State.carriedWater=c.water;}
  bool PayConsumable(string id,int n)=>Bag.Pay(new[]{new Ingredient{id=id,count=n}});
  void InitializeConsumables(){Consumables=new SourceConsumables(Content.Json<ConsumableDefinitions>("consumables.json"));Consumables.Restore(State.consumables);if(State.consumables==null)Consumables.Rank=Mathf.Clamp(State.chapterUnlocks.magicTier,0,2);State.mana=Mathf.Clamp(State.mana,0,MaxMana);State.bodyTemperature=float.IsNaN(State.bodyTemperature)||float.IsInfinity(State.bodyTemperature)?37:Mathf.Clamp(State.bodyTemperature,30,43);State.poisonRemaining=Mathf.Clamp(State.poisonRemaining,0,120);State.torchRemaining=Mathf.Clamp(State.torchRemaining,0,300);State.carriedWater=Bag.ResourceCount("glass_bottle")>0?Mathf.Clamp(State.carriedWater,0,3):0;SyncConsumableRank();}
  void SyncConsumableRank(){if(Consumables==null)return;int rank=Mathf.Clamp(State.chapterUnlocks.magicTier,0,2);if(rank<=Consumables.Rank)return;State.mana=Mathf.Min(50+rank*15,State.mana+(rank-Consumables.Rank)*15);Consumables.Rank=rank;}
  public string UseConsumableItem(string id){if(id=="compost"||id=="rich_compost"){string message=FertilizeFarm(id);Say(message);return message;}var c=Needs();string text=Consumables.Use(id,c,PayConsumable);StoreNeeds(c);Save();Say(text);return text;}
  public string RefillCarriedWater(){var c=Needs();string text=Consumables.Refill(c,Bag.ResourceCount,PayConsumable);StoreNeeds(c);Save();Say(text);return text;}
  public void ActivateHotbar(int index){if(index<0||index>=9)return;var item=Bag.Find(Bag.Hotbar[index]);if(item==null)return;if(SelectRanchBait(item.item)||SelectFarmSeed(item.item))return;if(item.item=="compost"||item.item=="rich_compost"||Consumables.Supported(item.item))UseConsumableItem(item.item);else if(item.item=="seal_bind"||item.item=="seal_bolt"||item.item=="seal_grow")BeginSpellAim(item.item.Substring(5),"seal");else if(item.item=="seal_sight")CastSight();else if(item.item=="seal_light")CastLight();else if(item.item=="seal_shield")CastShield();else if(item.item=="seal_root_bridge")BeginRootBridgePlacement();else Held=item.item;}
  bool CanRestAtHome(){
   if(InCave||InDream)return false;
   if(Indoors)return OwnsCurrentInterior;
   return Housing.Owns("home:1")&&NearNeedsHome();
  }
  void RestoreRestedEnergy(){
   State.stamina=100;
   State.exhausted=false;
   Movement.swimExhausted=false;
  }
  public string RecoverWithFood(){string text;if(State.health<=0)text="Bạn cần hồi sinh trước.";else if(State.health>=Bag.Stats.maxHp&&State.hunger>=99)text="Máu và độ no đã đầy.";else if(State.health<Bag.Stats.maxHp&&CanRestAtHome()){State.health=(float)Bag.Stats.maxHp;text="Đã nghỉ ngơi tại nhà. Máu được hồi đầy.";}else if(Bag.ResourceCount("cooked_mushroom")>0)return UseConsumableItem("cooked_mushroom");else text="Cần nấm chín để hồi sức. Nấu 2 nấm sống tại lửa trại hoặc trở về nhà.";Save();Say(text);return text;}
  void DrawTimedEffects(){foreach(var b in Consumables.Buffs.Values){var def=Array.Find(Consumables.Definitions.buffs,d=>d.id==b.id);GUILayout.Label((def?.name??SourceMagicState.Definition(b.id)?.name??b.id)+" · "+Math.Ceiling(b.remaining)+"s");}if(State.torchRemaining>0)GUILayout.Label("Đuốc · "+Mathf.CeilToInt(State.torchRemaining)+"s");if(State.poisonRemaining>0)GUILayout.Label("Nhiễm độc · "+Mathf.CeilToInt(State.poisonRemaining)+"s");}
  bool WithinVillagePillar(double x,double z){
   foreach(var station in Craft.Stations)
    if(station.kind=="rune_pillar"&&string.IsNullOrEmpty(station.room)&&WebMath.Hypot(station.x-x,station.z-z)<35)return true;
   return false;
  }
  bool HealthyVillageMana()=>LeyBalance.Value>70&&WithinVillagePillar(Position.x,Position.z);
  bool NearManaLey(){if(OutsideUnavailable)return false;double x=Position.x,z=Position.z;if(WebMath.Hypot(x,z)<25)return true;for(int i=1;i<mapConfig.ley.Length;i++){var a=Array.Find(World.Sites,s=>s.code==mapConfig.ley[i-1]);var b=Array.Find(World.Sites,s=>s.code==mapConfig.ley[i]);double dx=b.x-a.x,dz=b.z-a.z,t=Math.Max(0,Math.Min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));if(WebMath.Hypot(x-a.x-t*dx,z-a.z-t*dz)<25)return true;}return false;}
  public void TickConsumableEffects(double dt){if(Consumables==null||State.health<=0||double.IsNaN(dt)||double.IsInfinity(dt)||dt<=0)return;dt=Math.Min(.1,dt);var c=Needs();var swamp=Array.Find(World.Sites,s=>s.code=="L13");bool rotFog=!OutsideUnavailable&&!StoryProgress.Events.Contains("rot")&&swamp!=null&&WebMath.Hypot(Position.x-swamp.x,Position.z-swamp.z)<swamp.areaRadius&&!ProtectedFromRotFog();Consumables.TickBuffs(dt,c,StoryProgress.Completed.Contains("main:01_ember"),NearManaLey(),LunarRules.Phase(State.day)==3,rotFog,HealthyVillageMana());c.torch=Math.Max(0,c.torch-dt);if(c.poison>0){c.poison=Math.Max(0,c.poison-dt);c.hp=Math.Max(0,c.hp-dt*.15);}if(!c.flask)c.water=0;State.invulnerableRemaining=Mathf.Max(0,State.invulnerableRemaining-(float)dt);StoreNeeds(c);}
  HouseDoor HomeRespawnDoor(){if(Housing==null||houseDoors?.doors==null)return null;var built=Array.Find(houseDoors.doors,d=>d.id=="home:1"&&Housing.Owns(d.id));if(built!=null)return built;foreach(var h in State.dynamicHomes??Array.Empty<HouseDoor>())if(h!=null&&Housing.Owns(h.id)){var found=Array.Find(houseDoors.doors,d=>d.id==h.id);if(found!=null)return found;}foreach(var h in houseDoors.doors)if(h!=null&&h.profile!="cellar"&&h.profile!="residents"&&Housing.Owns(h.id))return h;return null;}
  double HomeRespawnDistance(HouseDoor home)=>3.7*(home.tier>=4?2:home.tier==3?1.7:home.tier==2?1.35:1);
  string RespawnLabel(){var stone=Waystones?.Respawn;if(stone!=null)return "Hồi sinh tại Trụ Lam";var home=HomeRespawnDoor();return home!=null?"Hồi sinh tại nhà · "+home.label:"Hồi sinh tại Đèn Hiệu khởi đầu";}
  void ResetHeroMotion(){
   Movement.actionTime=Movement.hitTime=Movement.impactPause=Movement.speed=0;
   Movement.isSprinting=Movement.usingTool=false;
   dodgeRemaining=0;
  }
  public void RespawnAtBeacon(){if(State.health>0)return;ResetTravelActions();
   eelWait=0;
   spellBursts?.Clear();
   castRunes?.Clear();
   actionImpact?.Clear();
   if(InDream)MemoryDream.Leave(false);if(InCave)DisposeCrystalCave();if(Indoors)DisposeInterior();State.health=(float)Bag.Stats.maxHp;State.poisonRemaining=0;ResetHeroMotion();State.invulnerableRemaining=2;State.deathReason="";State.hunger=Mathf.Max(50,State.hunger);State.thirst=Mathf.Max(50,State.thirst);RestoreRestedEnergy();needsQuiet=5;var stone=Waystones?.Respawn;var home=stone==null?HomeRespawnDoor():null;if(stone!=null)PlaceMovement(stone.x,stone.z+3.4);else if(home!=null){int rotation=(home.rotation%4+4)%4;double fx=rotation==1?1:rotation==3?-1:0,fz=rotation==0?1:rotation==2?-1:0,distance=HomeRespawnDistance(home);PlaceMovement(home.centerX+fx*distance,home.centerZ+fz*distance);}else PlaceMovement(2.4,2.4);RestoreOutdoorPresentation();Panel=false;Save();}
  void DrawConsumableStatus(){DrawRootCaveHint();DrawWaystoneTravel();DrawPurifyInteraction();if(State.health<=0){GUILayout.BeginArea(new Rect(Screen.width/2-220,Screen.height/2-75,440,150),GUI.skin.box);GUILayout.Label("Bạn đã gục ngã · "+State.deathReason,title);if(GUILayout.Button(RespawnLabel(),GUILayout.Height(42)))RespawnAtBeacon();GUILayout.EndArea();return;}float statusHeight=42+Consumables.Buffs.Count*21+(State.poisonRemaining>0?21:0)+(State.torchRemaining>0?21:0);GUILayout.BeginArea(new Rect(Screen.width-310,Screen.height-90-statusHeight,298,statusHeight),GUI.skin.box);GUILayout.Label("Nguyên khí "+State.mana.ToString("0")+"/"+MaxMana+" · Thân nhiệt "+State.bodyTemperature.ToString("0.0")+"°C");DrawTimedEffects();GUILayout.EndArea();}
 }
}



