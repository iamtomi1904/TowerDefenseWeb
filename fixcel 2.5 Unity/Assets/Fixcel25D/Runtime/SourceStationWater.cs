using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed partial class PixelCrafting {
  public List<PlacedStation> NearbyWaterVats(Vector3 p){var found=new List<PlacedStation>();foreach(var s in Stations)if(!s.unavailable&&s.kind=="soaking_vat"&&(s.room??"")==(ActiveRoom??"")&&WebMath.Hypot(s.x-p.x,s.z-p.z)<5&&(!string.IsNullOrEmpty(ActiveRoom)||Math.Abs(s.y-p.y)<.85))found.Add(s);return found;}
  public string FillWaterAt(Vector3 p,bool alive,string weather,Func<double,double,double> height,Func<double,double,double> water,Func<double,double,string> kind,string uid=null){if(!alive||!string.IsNullOrEmpty(ActiveRoom))return "Cần bể ngâm đặt gần bờ nước ngoài trời.";var vats=NearbyWaterVats(p);var vat=uid==null?(vats.Count==0?null:vats[0]):vats.Find(v=>v.uid==uid);
   if(vat==null)return "Cần đứng gần bể ngâm sợi đã xây.";
   bool source=false;for(int i=0;i<16;i++){double a=i/16d*Math.PI*2,x=vat.x+Math.Cos(a)*4.5,z=vat.z+Math.Sin(a)*4.5,w=water(x,z);if(height(x,z)<=w+.05&&Math.Abs(vat.y-w)<=1.5){source=true;break;}}if(!source&&weather!="rain")return "Bể phải đặt cách bờ nước tối đa 4–5 bước, hoặc hứng khi trời mưa.";string type=weather=="rain"?"rain_water":kind(vat.x,vat.z)=="stream"&&vat.x< -110?"spring_water":"stream_water";if(vat.water>0&&(vat.waterType??"stream_water")!=type)return "Bể còn nước khác · dùng hết trước khi đổi nguồn.";vat.waterType=type;vat.water=20;return "Đã lấy "+bag.Catalog.Name(type)+" vào bể · 20 phần nguyên liệu, dùng tại các trạm gần bể.";}
  Ingredient[] SolidCraftCost(Ingredient[] cost,Vector3 p,out List<KeyValuePair<PlacedStation,int>> withdrawals){var solid=new List<Ingredient>();foreach(var c in cost??Array.Empty<Ingredient>())solid.Add(new Ingredient{id=c.id,count=c.count});withdrawals=new List<KeyValuePair<PlacedStation,int>>();foreach(string type in new[]{"stream_water","spring_water","rain_water"}){var item=solid.Find(c=>c.id==type);if(item==null)continue;int needed=item.count;foreach(var vat in NearbyWaterVats(p))if((vat.waterType??"stream_water")==type){int n=Math.Min(needed,vat.water);if(n>0){withdrawals.Add(new KeyValuePair<PlacedStation,int>(vat,n));needed-=n;}}item.count=needed;}return solid.ToArray();}
  public bool CanPayCraftCost(Ingredient[] cost,Vector3 p)=>bag.CanPay(SolidCraftCost(cost,p,out var _));
  public bool PayCraftCost(Ingredient[] cost,Vector3 p){var solid=SolidCraftCost(cost,p,out var withdrawals);if(!bag.Pay(solid))return false;foreach(var w in withdrawals)w.Key.water-=w.Value;return true;}
 }
 public partial class PixelGame {
  PlacedStation selectedWaterVat;
  public string FillNearbyWaterVat()=>FillWaterVat(null);
  string FillWaterVat(string uid){
   SyncInteriorCraftStations();
   if(OutsideUnavailable||State.health<=0){
    const string issue="Cần bể ngâm đặt gần bờ nước ngoài trời.";
    Say(issue);return issue;
   }
   var vat=Craft.NearbyWaterVats(Position).Find(v=>uid==null||v.uid==uid);
   int before=vat?.water??0;
   string previous=vat?.waterType;
   string text=Craft.FillWaterAt(Position,true,State.weather,(x,z)=>World.Terrain.Height(x,z),
    (x,z)=>World.Terrain.Water(x,z),(x,z)=>World.Terrain.Watercourse(x,z).kind,uid);
   Say(text);
   if(vat!=null&&(vat.water!=before||vat.waterType!=previous))Save();
   return text;
  }
  void DrawNearbyWaterVats(){
   if(InCave||InDream)return;
   var vats=Craft.NearbyWaterVats(Position);
   if(vats.Count==0){selectedWaterVat=null;return;}
   int index=vats.IndexOf(selectedWaterVat);
   if(index<0)index=0;
   var vat=vats[index];
   string source=vat.water<=0?"Trống":Catalog.Name(vat.waterType??"stream_water");
   GUILayout.BeginHorizontal();
   GUILayout.Label($"Bể {index+1}/{vats.Count} ({vat.x:0.#}, {vat.z:0.#}) · {source} · {vat.water}/20",label);
   if(vats.Count>1&&GUILayout.Button("Đổi bể",GUILayout.Width(80)))selectedWaterVat=vats[(index+1)%vats.Count];
   if(!Indoors&&vat.water<20&&GUILayout.Button(State.weather=="rain"?"Hứng mưa":"Lấy nước",GUILayout.Width(116)))FillWaterVat(vat.uid);
   GUILayout.EndHorizontal();
  }
 }
}
