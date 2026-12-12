using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public void TickSettlementWater(){var installations=new List<PlacedStation>();foreach(var s in Craft.Stations)if(string.IsNullOrEmpty(s.room)&&!s.unavailable&&(s.kind=="well"||s.kind=="irrigation_canal"))installations.Add(s);bool carriers=Settlement.Level>0&&Settlement.Meals.WorkAllowed(State.day)&&Settlement.Residents.Exists(r=>r.health>25&&r.stamina>=10&&(r.role=="farmer"||r.role=="rancher"||r.role=="processor"));SourceWellSupply.Supply(installations,State.day,State.hour,Settlement.Industry,carriers?(Action<int>)(n=>Settlement.SetStock("clean_water",Settlement.Stored("clean_water")+n,State.day)):null);}
 string ExchangeCanalWater(PlacedStation canal,bool fill){
  if(OutsideUnavailable||State.health<=0||canal.kind!="irrigation_canal"||!OutdoorBarrier(canal)||
   WebMath.Hypot(canal.x-Position.x,canal.z-Position.z)>=5||Math.Abs(canal.y-Position.y)>=.9)
   return "Đến gần kênh tưới cùng bậc đất.";
  int amount;
  if(fill){
   amount=Math.Min(8-canal.canalWater,Bag.Count("clean_water"));
   if(amount<=0||!Bag.Pay(new[]{new Ingredient{id="clean_water",count=amount}}))return "Bể đầy hoặc túi thiếu nước sạch.";
   canal.canalWater+=amount;
  }else{
   amount=Bag.Add("clean_water",canal.canalWater);
   if(amount<=0)return "Bể trống hoặc túi đã đầy.";
   canal.canalWater-=amount;
  }
  Save();return "Đã "+(fill?"nạp ":"rút ")+amount+" phần nước sạch.";
 }
 void DrawSettlementWater(){foreach(var s in Craft.Stations)if(string.IsNullOrEmpty(s.room)&&!s.unavailable){if(s.kind=="well")GUILayout.Label("Giếng · còn "+s.wellWaterRemaining+"/12 phần nước hôm nay");if(s.kind=="irrigation_canal"){
  GUILayout.BeginHorizontal();
  GUILayout.Label("Kênh tưới "+Math.Round(s.x)+", "+Math.Round(s.z)+" · "+s.canalWater+"/8 phần nước");
  if(GUILayout.Button("Nạp nước"))Say(ExchangeCanalWater(s,true));
  if(GUILayout.Button("Rút nước"))Say(ExchangeCanalWater(s,false));
  GUILayout.EndHorizontal();
 }}}
}}
