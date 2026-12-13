using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public static class SourceSmithService {
  public static int Quote(PixelInventory bag,RepairDefinitions data,out int count,bool apply=false){
   int cost=0;
   count=0;
   foreach(var item in bag.Slots){
    if(!bag.IsGear(item))continue;
    var def=Array.Find(data.definitions,d=>d.id==item.item);
    if(def==null||item.durability>=def.durability)continue;
    count++;
    cost+=Math.Max(1,(int)Math.Ceiling((def.durability-item.durability)/10));
    if(apply)item.durability=def.durability;
   }
   return cost;
  }
  public static string Repair(PixelInventory bag,SourceHouseOwnership housing,SourceQuestProgress story,RepairDefinitions data,bool eligible){
   if(!eligible)return "Đến gặp Đồng ở Bến Lau.";
   if(!story.SideDone.Contains("side:smith"))return "Hoàn tất Lò Rèn Nguội để mở sửa đồ.";
   int cost=Quote(bag,data,out int count);
   if(count==0)return "Trang bị còn nguyên vẹn.";
   if(housing.Wallet<cost)return "Sửa đồ cần "+cost+" đồng.";
   housing.Wallet-=cost;
   Quote(bag,data,out _,true);
   return "Đã sửa "+count+" món · "+cost+" đồng.";
  }
 }
 public partial class PixelGame {
  public bool CompleteStorySide(string id){bool added=StoryProgress.FinishSide(id,()=>{if(!Housing.ClaimStoryReward(id))return;if(id=="side:bridge")Housing.Reputation=Math.Min(100,Housing.Reputation+10);if(id=="side:floating")GiveStoryResource("lam_crystal",3);if(id=="side:petrified")GiveStoryResource("ancient_wood",5);if(id=="side:alpha_wolf")GiveStoryResource("alpha_wolf_pelt",1);if(id=="side:moongate")GiveStoryResource("golden_feather",1);if(id=="side:fisher")GiveStoryGear("fishing_rod_good");if(id=="side:hunter_lost")GiveStoryGear("hunter_bow_good");});SyncStoryUnlocks();CaptureStoryProgress();return added;}
  void GiveStoryGear(string id){bool room=TestMode||Bag.Used<Bag.UsableCapacity;if(room&&Array.Exists(Bag.Slots,s=>s?.item==id&&Bag.IsGear(s)))return;var gear=Bag.CreateCraftedGear(id);if(room&&Bag.Add(id,1,gear.durability,gear.uid)==1)Bag.Equip(gear.uid);else Loot.Model.SpawnGear(gear,Position.x,Position.y,Position.z,CurrentLootSpace);}
  string VillageSideId(VillageEndpoint npc)=>npc?.town!="town:origin"?null:npc.id=="town:origin:npc:merchant"?"side:herbs":npc.id=="town:origin:npc:smith"?"side:smith":npc.id=="town:origin:npc:fisher"?"side:fisher":null;
  static readonly Ingredient[] fishDelivery=new[]{new Ingredient{id="carp_material_1",count=5},new Ingredient{id="catfish_material_1",count=1}};
  static readonly Ingredient[] herbDelivery=new[]{new Ingredient{id="blue_bell",count=5},new Ingredient{id="mint_leaf",count=3}};
  static readonly Ingredient[] smithDelivery=new[]{new Ingredient{id="ore",count=10},new Ingredient{id="charcoal",count=5}};
  static Ingredient[] SideDeliveryCost(string id)=>id=="side:fisher"?fishDelivery:id=="side:herbs"?herbDelivery:smithDelivery;
  public string DeliverCurrentVillageSide(){var npc=CurrentVillageService();string id=VillageSideId(npc),text;if(State.health<=0||id==null)return "Đến gặp người giao nhiệm vụ ở Bến Lau.";if(id=="side:fisher")return DeliverFishToCurrentNpc();if(StoryProgress.SideDone.Contains(id))return "Đã nhận phần thưởng.";var cost=SideDeliveryCost(id);if(!Bag.Pay(cost))return "Chưa đủ nguyên liệu trong túi.";CompleteStorySide(id);text="Đã hoàn tất. Kiến thức được ghi vào nhật ký.";StoreInterior();Save();Say(text);return text;}
  RepairDefinitions smithPrices;
  RepairDefinitions SmithPrices=>smithPrices??=Content.Json<RepairDefinitions>("equipment-repair.json");
  void DrawSmithQuote(){
   int cost=SourceSmithService.Quote(Bag,SmithPrices,out int count);
   if(count==0){GUILayout.Label("Trang bị còn nguyên vẹn.",label);return;}
   GUILayout.Label($"Đồng · Sửa {count} món hết {cost} đồng · Bạn có {Housing.Wallet} đồng",label);
   if(Housing.Wallet<cost)GUILayout.Label($"Còn thiếu {cost-Housing.Wallet} đồng.",label);
   else if(GUILayout.Button($"Sửa tất cả · Còn lại {Housing.Wallet-cost} đồng"))RepairAtCurrentSmith();
  }
  public string RepairAtCurrentSmith(){var npc=CurrentVillageService();bool eligible=State.health>0&&!Indoors&&VillageSideId(npc)=="side:smith";string text=SourceSmithService.Repair(Bag,Housing,StoryProgress,SmithPrices,eligible);Save();Say(text);return text;}
  public void RecordStoryFishCatch(string species){if(species=="animal_carp")State.carpCatches++;if(species=="animal_catfish")State.catfishCatches++;}
  public string DeliverFishToCurrentNpc(){var npc=CurrentVillageService();if(State.health<=0||Indoors||VillageSideId(npc)!="side:fisher")return "Đến gặp Lão Chài ở Bến Lau.";if(StoryProgress.SideDone.Contains("side:fisher"))return "Đã trao cá và nhận cần câu tốt.";if(State.carpCatches<5||State.catfishCatches<1)return "Cần tự câu đủ 5 cá chép và 1 cá trê · "+State.carpCatches+"/5, "+State.catfishCatches+"/1.";if(!Bag.Pay(SideDeliveryCost("side:fisher")))return "Nhặt và giữ ít nhất 5 phần thịt cá chép + 1 phần thịt cá trê trong túi.";CompleteStorySide("side:fisher");StoreInterior();Save();Say("Lão Chài trao cần câu tốt · cá cắn câu nhanh hơn.");return Message;}
  void DrawVillageSideQuests(VillageEndpoint npc){string id=VillageSideId(npc);if(id==null)return;bool done=StoryProgress.SideDone.Contains(id),ready=false;string progress;if(id=="side:herbs"){int bells=Bag.Count("blue_bell"),mint=Bag.Count("mint_leaf");ready=bells>=5&&mint>=3;progress="Hoa Chuông Lam "+Math.Min(5,bells)+"/5 · Bạc hà "+Math.Min(3,mint)+"/3";}else if(id=="side:smith"){int ore=Bag.Count("ore"),coal=Bag.Count("charcoal");ready=ore>=10&&coal>=5;progress="Quặng sắt "+Math.Min(10,ore)+"/10 · Than củi "+Math.Min(5,coal)+"/5";}else{int carp=Bag.Count("carp_material_1"),catfish=Bag.Count("catfish_material_1");ready=State.carpCatches>=5&&State.catfishCatches>=1&&carp>=5&&catfish>=1;progress="Tự câu "+Math.Min(5,State.carpCatches)+"/5 cá chép · "+Math.Min(1,State.catfishCatches)+"/1 cá trê · Thịt cá "+Math.Min(5,carp)+"/5 + "+Math.Min(1,catfish)+"/1";}GUILayout.BeginVertical(GUI.skin.box);GUILayout.Label(id=="side:herbs"?"Thuốc Cho Bà Mơ":id=="side:smith"?"Lò Rèn Nguội":"Ông Lão Và Con Lươn",title);GUILayout.Label(done?"Đã hoàn tất · phần thưởng và mở khóa đã được lưu.":progress,label);if(!done){bool enabled=GUI.enabled;GUI.enabled=enabled&&ready;if(GUILayout.Button(id=="side:fisher"?"Giao cá · nhận cần câu tốt":"Trao nguyên liệu · nhận phần thưởng"))Say(DeliverCurrentVillageSide());GUI.enabled=enabled;}if(id=="side:smith"&&done)DrawSmithQuote();GUILayout.EndVertical();}
 }
}
