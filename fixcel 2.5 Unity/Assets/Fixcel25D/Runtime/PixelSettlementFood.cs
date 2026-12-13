using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public double SettlementFoodPreservation{get{foreach(var h in houseDoors.doors)if(h.tier==4&&Housing.Owns(h.id))return .25;if(Craft.Stations.Exists(s=>s.kind=="central_warehouse"&&string.IsNullOrEmpty(s.room)))return .5;return 1;}}
 public void TickSettlementFood(double dt){
  if(Settlement==null)return;
  ServeSettlementMeals();
  AdvancePantry(dt);
  TickSettlementIndustry(dt);
  FinishSettlementDay();
 }
 void ServeSettlementMeals(){Settlement.Ledger.SetDay(State.day);Settlement.AdvanceClinic(State.day,State.hour,Craft.Stations.Exists(s=>s.kind=="herbal_clinic"&&string.IsNullOrEmpty(s.room)));bool served=Settlement.Level>0&&Settlement.Meals.Serve(State.day,State.hour,Settlement.Residents.Count,Settlement.Stock,(id,n)=>Settlement.SetStock(id,n,State.day),Craft.Stations.Exists(s=>s.kind=="dining_hall"&&string.IsNullOrEmpty(s.room)));if(served){var meal=Settlement.Meals.State;Say(meal.fed>=meal.needed?"Bữa tối: "+meal.fed+" phần · "+meal.variety+" món · hạnh phúc "+meal.happiness+"%.":"Bữa tối thiếu "+(meal.needed-meal.fed)+" phần; bổ sung đồ ăn chín vào kho.");Save();}}
 void AdvancePantry(double dt){var lost=Settlement.Food.Advance(dt,SettlementFoodPreservation);if(lost.Count>0){string text="Thực phẩm hết hạn trong kho: ";foreach(var p in lost)text+=p.Value+" "+Catalog.Name(p.Key)+" · ";Say(text);Save();}}
 void FinishSettlementDay(){if(Settlement.AdvanceDay(State.day,HasSettlementWorkbench(),n=>Housing.Reputation=Math.Min(100,Housing.Reputation+n),()=>LeyBalance.Change(1),ManagedFarmCount(),true))Save();}
 bool HasSettlementWorkbench(){if(Craft.Stations.Exists(s=>s.kind=="workbench"))return true;settlementRooms??=Content.Json<InteriorRooms>("interior-rooms.json");foreach(var d in houseDoors.doors)if(Housing.Owns(d.id)){var items=houseStates.TryGetValue(d.id,out var saved)?saved.objects:Array.Find(settlementRooms.profiles,p=>p.id==d.profile)?.objects;if(Array.Exists(items??Array.Empty<InteriorFurniture>(),o=>o.kind=="workbench"))return true;}return false;}
}}
