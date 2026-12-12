using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 BlueprintData blueprintData;
 HashSet<string> LearnedBlueprints()=>new HashSet<string>(State.chapterUnlocks.blueprints??Array.Empty<string>());
 void StoreBlueprints(HashSet<string> learned){State.chapterUnlocks.blueprints=new List<string>(learned).ToArray();}
 public string MakeBlueprint(string id){if(State.health<=0)return "Cần hồi sinh trước.";blueprintData??=Content.Json<BlueprintData>("blueprints.json");var learned=LearnedBlueprints();string text=SourceBlueprints.Make(blueprintData,id,learned,InCave||InDream?new HashSet<string>():NearbyRepairStations(),Bag.Pay);StoreBlueprints(learned);Save();Say(text);return text;}
 public string BuyMarketBlueprint(string id){string text;if(!NearFarmMarket())text="Đến chợ giao thương ngoài trời.";else{var visit=SourceFarmMarket.Visit(State.day,State.hour);if(!visit.open)text=visit.notice;else{blueprintData??=Content.Json<BlueprintData>("blueprints.json");var learned=LearnedBlueprints();int treasury=Settlement.Treasury;text=SourceBlueprints.Buy(blueprintData,id,learned,Housing.Reputation,ref treasury,State.day,Settlement.Market);Settlement.Treasury=treasury;StoreBlueprints(learned);}}Save();Say(text);return text;}
 void DrawBlueprintCrafting(){blueprintData??=Content.Json<BlueprintData>("blueprints.json");var learned=LearnedBlueprints();GUILayout.Label("Bản vẽ và thiết kế",title);foreach(var r in blueprintData.entries){GUILayout.BeginHorizontal();GUILayout.Label(r.name+" · "+Catalog.StationName(r.station)+(r.costText.Length>0?" · "+r.costText:""),label);if(GUILayout.Button(learned.Contains(r.id)?"Đã học":"Làm bản vẽ",GUILayout.Width(115)))MakeBlueprint(r.id);GUILayout.EndHorizontal();}}
 void DrawMarketBlueprints(){
  blueprintData??=Content.Json<BlueprintData>("blueprints.json");
  var learned=LearnedBlueprints();
  GUILayout.Label("Bản vẽ nâng cấp nhà · uy tín "+Housing.Reputation,title);
  foreach(string id in new[]{"cabin","stone_house","manor_house"}){
   var r=Array.Find(blueprintData.entries,b=>b.id==id&&b.marketPrice>0);
   if(r==null)continue;
   string problem=SourceBlueprints.PurchaseProblem(r,learned,Housing.Reputation,Settlement.Treasury);
   GUILayout.BeginHorizontal();
   GUILayout.Label(r.name+" · "+r.marketPrice+" đồng · uy tín "+r.reputation,label);
   if(problem==null){
    if(GUILayout.Button("Mua bản vẽ",GUILayout.Width(115)))BuyMarketBlueprint(r.id);
   }else if(learned.Contains(id))GUILayout.Label("Đã học",label);
   else if(!learned.Contains(r.previous))GUILayout.Label("Cần học "+(Array.Find(blueprintData.entries,b=>b.id==r.previous)?.name??r.previous),label);
   else GUILayout.Label(problem,label);
   GUILayout.EndHorizontal();
  }
 }
 }}
