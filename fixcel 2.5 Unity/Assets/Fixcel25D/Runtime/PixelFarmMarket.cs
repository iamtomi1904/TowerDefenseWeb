using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 FarmMarketData farmMarketData;
 public bool MarketVisitorOpen=>State!=null&&SourceFarmMarket.Visit(State.day,State.hour).open;
 public bool IsMarketVisitor(VillageEndpoint npc)=>npc!=null&&npc.id!=null&&npc.id.StartsWith("market-visitor:",StringComparison.Ordinal);
 public void SyncMarketVisitorEndpoints(){if(!MarketVisitorOpen||World==null||State==null)return;var template=Array.Find(villageEndpoints?.npcs??Array.Empty<VillageEndpoint>(),IsMarketVisitor);void Sync(PlacedStation station){if(station==null||station.kind!="village_market"||!string.IsNullOrEmpty(station.room)||WebMath.Hypot(station.x-Position.x,station.z-Position.z)>=160)return;string id="market-visitor:"+station.id;var npc=ResidentEndpoint(id);if(npc==null){npc=new VillageEndpoint{id=id,name="Thương nhân nông sản",role="merchant",town="market-visitor",tradeOffers=template?.tradeOffers};SetResidentEndpoint(npc);}UpdateMarketVisitorEndpoint(npc);}foreach(var station in villageEndpoints?.stations??Array.Empty<PlacedStation>())Sync(station);foreach(var station in Craft?.Stations??new System.Collections.Generic.List<PlacedStation>())Sync(station);}
 bool MarketVisitorStation(VillageEndpoint npc,out PlacedStation station){station=null;if(!IsMarketVisitor(npc))return false;string id=npc.id.Substring("market-visitor:".Length);foreach(var candidate in villageEndpoints?.stations??Array.Empty<PlacedStation>())if(candidate.id==id&&candidate.kind=="village_market"){station=candidate;return true;}foreach(var candidate in Craft?.Stations??new System.Collections.Generic.List<PlacedStation>())if(candidate.id==id&&candidate.kind=="village_market"&&string.IsNullOrEmpty(candidate.room)){station=candidate;return true;}return false;}
 public bool VillageNpcAvailable(VillageEndpoint npc)=>npc!=null&&(IsMarketVisitor(npc)?MarketVisitorOpen&&MarketVisitorStation(npc,out _):VillageEndpoints.Available(npc,State.hour));
 public VillageEndpoint NearestVillageNpc(double x,double z){if(villageEndpoints?.npcs==null)return null;VillageEndpoint nearest=null;double best=4;foreach(var npc in villageEndpoints.npcs){if(!VillageNpcAvailable(npc))continue;double distance=WebMath.Hypot(npc.x-x,npc.z-z);if(distance<best){nearest=npc;best=distance;}}return nearest;}
 public void UpdateMarketVisitorEndpoint(VillageEndpoint npc){if(!MarketVisitorStation(npc,out var station))return;var footprint=SourceBuildingFootprints.Get("village_market",station.rotation);int q=(station.rotation%4+4)%4;double distance=(q==0||q==2?footprint.depth:footprint.width)/2+2;npc.x=station.x+(q==1?distance:q==3?-distance:0);npc.z=station.z+(q==0?distance:q==2?-distance:0);npc.y=World.Terrain.Height(npc.x,npc.z)+.03;}
 bool NearFarmMarket(){if(OutsideUnavailable||State.health<=0)return false;farmMarketData??=Content.Json<FarmMarketData>("farm-market.json");foreach(var b in Craft.Stations)if(b.kind=="village_market"&&string.IsNullOrEmpty(b.room)&&Math.Abs(b.x-Position.x)<=farmMarketData.width/2+5&&Math.Abs(b.z-Position.z)<=farmMarketData.depth/2+5)return true;foreach(var b in villageEndpoints.stations)if(b.kind=="village_market"&&Math.Abs(b.x-Position.x)<=farmMarketData.width/2+5&&Math.Abs(b.z-Position.z)<=farmMarketData.depth/2+5)return true;return false;}
 public string SellFarmSurplus(string id,int amount){string text;if(!NearFarmMarket())text="Đến chợ giao thương ngoài trời để bán hàng kho.";else{var visit=SourceFarmMarket.Visit(State.day,State.hour);text=visit.open?Settlement.Market.Sell(State.day,id,amount,Settlement.Stock,Settlement.Residents.Count,coins=>{if((long)Settlement.Treasury+coins>100000000)return false;Settlement.Treasury+=coins;return true;},(key,n)=>Settlement.SetStock(key,n,State.day)):visit.notice;}Save();Say(text);return text;}
 static readonly int[] marketLots={1,5,10};
 void DrawFarmMarket(){
  if(!NearFarmMarket())return;
  var visit=SourceFarmMarket.Visit(State.day,State.hour);
  GUILayout.BeginVertical(GUI.skin.box);
  GUILayout.Label("Chợ thu mua nông sản kho lãnh địa",title);
  GUILayout.Label(visit.notice,label);
  GUILayout.Label("Ngân khố "+Settlement.Treasury+" đồng · giữ đủ hai bữa tối",label);
  bool enabled=GUI.enabled;
  foreach(var g in farmMarketData.goods){
   int stock=Settlement.Stored(g.id);
   int limit=Settlement.Market.SaleLimit(State.day,g.id,Settlement.Stock,Settlement.Residents.Count);
   int remaining=Settlement.Market.Remaining(State.day,g.id);
   GUILayout.Label(g.name+" · Kho "+stock+" · "+g.price+" đồng/món · hạn mức còn "+remaining+"/30",label);
   if(stock<=0)continue;
   if(limit<Math.Min(stock,remaining))GUILayout.Label("Sau khi giữ phần ăn, có thể bán "+limit+" món.",label);
   GUILayout.BeginHorizontal();
   foreach(int amount in marketLots){
    GUI.enabled=enabled&&visit.open&&amount<=limit&&(long)Settlement.Treasury+g.price*amount<=100000000;
    if(GUILayout.Button("Bán "+amount+" · +"+g.price*amount))SellFarmSurplus(g.id,amount);
   }
   GUI.enabled=enabled;
   GUILayout.EndHorizontal();
  }
  GUI.enabled=enabled&&visit.open;
  DrawMarketBlueprints();
  GUI.enabled=enabled;
  GUILayout.Label("Sổ giao dịch",title);
  foreach(var sale in Settlement.Market.Ledger){
   string name=sale.item.StartsWith("blueprint:",StringComparison.Ordinal)
    ?Array.Find(blueprintData.entries,b=>b.id==sale.item.Substring(10))?.name??"Bản vẽ"
    :Catalog.Name(sale.item);
   GUILayout.Label("Ngày "+sale.day+" · "+name+" ×"+Math.Abs(sale.amount)+" · "+(sale.coins>=0?"+":"")+sale.coins+" đồng",label);
  }
  GUILayout.EndVertical();
 }
 }}
