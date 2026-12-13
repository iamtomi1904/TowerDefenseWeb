using System;using UnityEngine;
namespace Fixcel25D {
 [Serializable]public sealed class VillageEndpoint {public string id,name,role,service,town;public double x,y,z;public TownTradeOffer[] tradeOffers;}
 [Serializable]public sealed class VillageEndpoints {public VillageEndpoint[] npcs,services;public PlacedStation[] stations;public static bool Available(VillageEndpoint n,double hour)=>!string.IsNullOrEmpty(n.name)&&(n.service=="medicine"||n.service=="warehouse"||n.service=="bounty"||hour>=6&&hour<=21);public VillageEndpoint Near(double x,double z,double hour){VillageEndpoint nearest=null;double best=4;foreach(var n in npcs){if(string.IsNullOrEmpty(n.name))continue;if(n.service!="medicine"&&n.service!="warehouse"&&n.service!="bounty"&&!(hour>=6&&hour<=21))continue;double distance=WebMath.Hypot(n.x-x,n.z-z);if(distance<best){nearest=n;best=distance;}}return nearest;}}
 public partial class PixelGame {
  VillageCommerceData villageCommerce;VillageEndpoints villageEndpoints;string activeVillageService;public VillageEndpoints VillageEndpointData=>villageEndpoints;
  void InitializeVillageCommerce(){villageCommerce=Content.Json<VillageCommerceData>("village-commerce.json");villageEndpoints=Content.Json<VillageEndpoints>("village-services-"+State.seed+".json");RestoreBuildingWear();activeVillageService=null;selectedVillageNpc=null;}
  public bool TryOpenVillageCommerce(){if(!Running||OutsideUnavailable||villageEndpoints==null)return false;var npc=NearbyVillageNpc();if(npc==null||(npc.role!="merchant"&&npc.role!="smith"&&(string.IsNullOrEmpty(npc.service)||npc.service!="bounty"&&!Array.Exists(villageCommerce.offers,o=>o.service==npc.service))))return false;activeVillageService=npc.id;Panel=true;Tab="Bến Lau";EndFitting();return true;}
  VillageEndpoint CurrentVillageService(){if(!Running||OutsideUnavailable||villageEndpoints==null)return null;var n=NearbyVillageNpc();return n?.id==activeVillageService?n:null;}
  public BountyDefinition TrackedBounty(){
   if(State.trackedBountyDay!=State.day||string.IsNullOrEmpty(State.trackedBounty)||Housing.BountyClaimed(State.day,State.trackedBounty))return null;
   return Array.Find(villageCommerce.bounties,b=>b.id==State.trackedBounty);
  }
  public bool TrackBounty(string id){
   if(id!=null&&(!Array.Exists(villageCommerce.bounties,b=>b.id==id)||Housing.BountyClaimed(State.day,id)))return false;
   State.trackedBounty=id;
   State.trackedBountyDay=id==null?0:State.day;
   Save();
   return true;
  }
  void DrawBounty(BountyDefinition b,bool atBoard){
   bool done=Housing.BountyClaimed(State.day,b.id);
   bool tracked=TrackedBounty()==b;
   GUILayout.BeginVertical(GUI.skin.box);
   GUILayout.Label($"{b.name} · {b.coins} đồng · {b.rep} uy tín",label);
   if(done)GUILayout.Label("Đã nhận thưởng hôm nay",label);
   else{
    foreach(var item in b.cost){
     int have=Bag.Count(item.id),missing=item.count-have;
     GUILayout.Label($"{Catalog.Name(item.id)} · {have}/{item.count}"+(missing>0?$" · thiếu {missing}":" · đủ"),label);
    }
    if(GUILayout.Button(tracked?"Bỏ theo dõi":"Theo dõi trong nhật ký"))TrackBounty(tracked?null:b.id);
    if(atBoard){
     bool enabled=GUI.enabled;
     GUI.enabled=enabled&&Bag.CanPay(b.cost);
     if(GUILayout.Button("Giao vật phẩm · nhận thưởng"))ClaimVillageBounty(b.id);
     GUI.enabled=enabled;
    }else{
     var board=Array.Find(villageEndpoints.services,n=>n.service=="bounty"&&n.town=="town:origin");
     if(board!=null&&GUILayout.Button("Chỉ đường đến bảng thưởng Bến Lau"))ShowJournalPoint(board.x,board.z,board.name);
    }
   }
   GUILayout.EndVertical();
  }
  public string ClaimVillageBounty(string id){
   var npc=CurrentVillageService();
   if(State.health<=0||npc?.service!="bounty")return "Đến gần bảng nhiệm vụ thưởng ở Bến Lau.";
   string text=Housing.TurnInBounty(villageCommerce,Bag,State.day,id);
   if(State.trackedBounty==id&&Housing.BountyClaimed(State.day,id)){
    State.trackedBounty=null;State.trackedBountyDay=0;
   }
   StoreInterior();Save();Say(text);return text;}
  void DrawLivestockOffer(VillageOffer offer){
   var ranch=PrivateRanch;
   bool chicken=offer.id=="chicken";
   string kind=chicken?"poultry_coop":"large_barn";
   string type=chicken?"chuồng gia cầm":"chuồng lớn";
   int bought=Housing.TradeCount(State.day,offer.service,offer.id);
   GUILayout.BeginVertical(GUI.skin.box);
   GUILayout.Label($"{offer.label} · {offer.price} đồng · Đã mua {bought}/{offer.limit} hôm nay");
   bool any=false;
   foreach(var pen in ranch.Pens){
    if(pen.kind!=kind)continue;
    any=true;
    int room=ranch.Capacity(pen);
    foreach(var animal in ranch.Animals)if(animal.pen==pen.id)room--;
    GUILayout.BeginHorizontal();
    GUILayout.Label($"({pen.x:0}, {pen.z:0}) · Còn {room} chỗ · Thức ăn {pen.food} · Nước {pen.water}");
    string reason=room<=0?"Chuồng đầy":bought+offer.amount>offer.limit?"Hết lượt":Housing.Wallet<offer.price?"Thiếu tiền":
     ranch.Animals.Count>=128?"Đủ 128 con":null;
    bool enabled=GUI.enabled;
    GUI.enabled=enabled&&reason==null;
    bool buy=GUILayout.Button(reason??"Mua về đây",GUILayout.Width(112));
    GUI.enabled=enabled;
    GUILayout.EndHorizontal();
    if(buy)BuyCurrentVillageOffer(offer.id,pen.id);
   }
   if(!any)GUILayout.Label("Xây "+type+" trước khi mua.");
   GUILayout.EndVertical();
  }
  public string BuyCurrentVillageOffer(string id,string penId=null){var npc=CurrentVillageService();if(npc==null)return "Đến gần quầy đang mở để mua hàng.";string text=Housing.BuyVillageOffer(villageCommerce,Bag,State.day,npc.service,id,PrivateRanch,penId);StoreInterior();Save();Say(text);return text;}
  public string TradeCurrentTownOffer(string id,bool buy){var npc=CurrentVillageService();if(npc==null||npc.role!="merchant")return "Đến gần thương nhân đang mở cửa.";string text=Housing.TradeTownOffer(npc.tradeOffers,Bag,State.day,npc.town,id,buy);StoreInterior();Save();Say(text);return text;}
  void DrawVillageCommerce(){var npc=CurrentVillageService();if(npc==null){GUILayout.Label("Đến gần quầy đang mở rồi nhấn E/G.");return;}GUILayout.Label(npc.name,title);GUILayout.Label("Ngày "+State.day+" • "+Housing.Wallet+" đồng • Uy tín "+Housing.Reputation);DrawSettlementInvitation(npc);scroll=GUILayout.BeginScrollView(scroll);DrawVillageSideQuests(npc);DrawFarmMarket();if(npc.service=="medicine")DrawClinicControls();if(npc.service=="warehouse"){DrawPublicStock();DrawSettlementStock();}if(npc.role=="smith"){GUILayout.Label("Đơn thợ rèn · 5 ván gỗ + 2 nấm chín → 40 đồng + 10 uy tín");bool enabled=GUI.enabled;GUI.enabled=enabled&&!Housing.SmithOrderClaimed(State.day,npc.id);if(GUILayout.Button(Housing.SmithOrderClaimed(State.day,npc.id)?"Đơn hôm nay đã hoàn thành":"Giao đơn hàng thợ rèn"))ClaimCurrentSmithOrder();GUI.enabled=enabled;}if(npc.service=="bounty"){
   GUILayout.Label($"Đơn ngày {State.day} · làm mới lúc 00:00",label);
   foreach(var b in villageCommerce.bounties)DrawBounty(b,true);
  }else{foreach(var o in villageCommerce.offers){if(o.service!=npc.service)continue;if(o.kind=="livestock"){DrawLivestockOffer(o);continue;}GUILayout.BeginHorizontal(GUI.skin.box);GUILayout.Label(o.label+" ×"+o.amount+" • "+o.price+" đồng • Đã mua "+Housing.TradeCount(State.day,npc.service,o.id)+"/"+o.limit);if(GUILayout.Button("Mua",GUILayout.Width(90)))BuyCurrentVillageOffer(o.id);GUILayout.EndHorizontal();}}if(npc.role=="merchant"){GUILayout.Label("Trao đổi nguyên liệu · mỗi loại tối đa 50/ngày cho từng chiều");foreach(var o in npc.tradeOffers??Array.Empty<TownTradeOffer>()){GUILayout.BeginHorizontal(GUI.skin.box);GUILayout.Label(Catalog.Name(o.id)+" · "+o.special);if(GUILayout.Button("Bán 5 · "+o.sell+" đồng"))TradeCurrentTownOffer(o.id,false);if(GUILayout.Button("Mua 5 · "+o.buy+" đồng"))TradeCurrentTownOffer(o.id,true);GUILayout.EndHorizontal();}}GUILayout.EndScrollView();}
 }
}





