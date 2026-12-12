using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 HashSet<string> SettlementStations(){var result=new HashSet<string>();foreach(var s in Craft.Stations)if(string.IsNullOrEmpty(s.room)||s.room==Craft.ActiveRoom)result.Add(s.kind);if(Indoors)foreach(var o in Interior.Rules.Objects)result.Add(o.kind);settlementRooms??=Content.Json<InteriorRooms>("interior-rooms.json");foreach(var d in houseDoors.doors)if(Housing.Owns(d.id)){var objects=houseStates.TryGetValue(d.id,out var s)?s.objects:Array.Find(settlementRooms.profiles,p=>p.id==d.profile)?.objects;foreach(var o in objects??Array.Empty<InteriorFurniture>())result.Add(o.kind);}return result;}
 public void TickSettlementIndustry(double dt){if(Settlement.Level==0||!Settlement.Meals.WorkAllowed(State.day))return;int workers=Settlement.Residents.FindAll(r=>r.role=="processor"&&r.health>25&&r.stamina>=10).Count;Settlement.Industry.Update(dt,State.day,State.hour,workers,SettlementStations(),Settlement.Stock,(id,n)=>Settlement.SetStock(id,n,State.day),0,TownWorkEfficiency);}
 public void EnableSettlementProcess(string id,bool enabled){if(!Array.Exists(Settlement.Industry.Definitions.recipes,r=>r.id==id))return;if(enabled)Settlement.Industry.Enabled.Add(id);else Settlement.Industry.Enabled.Remove(id);Save();}
 bool IndustryWaitingForFuel(IndustryRecipe recipe){
  var model=Settlement.Industry;
  return Array.IndexOf(model.Definitions.heat,recipe.station)>=0&&
   (!model.Fuel.TryGetValue(recipe.station,out var seconds)||seconds<=0)&&
   !Array.Exists(model.Definitions.fuels,f=>Settlement.Stored(f.id)>0);
 }
 bool IndustryFuelAlert(){
  var model=Settlement.Industry;
  foreach(var job in model.Jobs){
   var recipe=Array.Find(model.Definitions.recipes,r=>r.id==job.recipe);
   if(recipe!=null&&IndustryWaitingForFuel(recipe))return true;
  }
  return false;
 }
 string IndustryItems(Ingredient[] items,bool stock){
  return string.Join(" + ",Array.ConvertAll(items??Array.Empty<Ingredient>(),i=>
   Catalog.Name(i.id)+" ×"+i.count+(stock?" (kho "+Settlement.Stored(i.id)+")":"")));
 }
 void DrawSettlementIndustry(){
  DrawSettlementWater();
  var model=Settlement.Industry;
  var stations=SettlementStations();
  int workers=Settlement.Residents.FindAll(r=>r.role=="processor"&&r.health>25&&r.stamina>=10).Count;
  GUILayout.Label("Chế biến từ kho chung · 08:00–17:00 · "+workers+" thợ đủ sức làm việc");
  if(!Settlement.Meals.WorkAllowed(State.day))GUILayout.Label("Tạm ngừng sản xuất vì thiếu bữa ăn hôm trước.");
  foreach(var job in model.Jobs){
   var recipe=Array.Find(model.Definitions.recipes,r=>r.id==job.recipe);
   if(recipe==null)continue;
   string status=IndustryWaitingForFuel(recipe)?"Chờ nhiên liệu":Math.Ceiling(job.remaining)+" giây còn lại";
   GUILayout.Label("Thợ "+(job.worker+1)+" · "+IndustryItems(recipe.output,false)+" · "+status);
   var bar=GUILayoutUtility.GetRect(10,6,GUILayout.ExpandWidth(true));
   GUI.Box(bar,GUIContent.none);
   bar.width*=Mathf.Clamp01((float)(1-job.remaining/Math.Max(.01,recipe.seconds)));
   GUI.DrawTexture(bar,Texture2D.whiteTexture);
  }
  foreach(var recipe in model.Definitions.recipes){
   bool before=model.Enabled.Contains(recipe.id);
   bool available=stations.Contains(recipe.station)||recipe.station=="grinding_stone"&&stations.Contains("windmill");
   string station=Catalog.StationName(recipe.station);
   bool after=GUILayout.Toggle(before,IndustryItems(recipe.output,false)+" · "+recipe.seconds+" giây · "+(available?"":"Thiếu ")+station);
   if(after!=before)EnableSettlementProcess(recipe.id,after);
   if(!after)continue;
   string cost=recipe.alternatives!=null&&recipe.alternatives.Length>0?
    string.Join(" hoặc ",Array.ConvertAll(recipe.alternatives,c=>IndustryItems(c.items,true))):IndustryItems(recipe.cost,true);
   GUILayout.Label(cost,label);
   if(IndustryWaitingForFuel(recipe))GUILayout.Label("Cần gỗ, than củi, than đá hoặc than bùn trong kho.");
  }
 }
}}
