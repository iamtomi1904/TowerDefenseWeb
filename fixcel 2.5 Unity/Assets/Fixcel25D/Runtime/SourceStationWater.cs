using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {
 public sealed partial class PixelCrafting {
  public List<PlacedStation> NearbyWaterVats(Vector3 p){var found=new List<PlacedStation>();foreach(var s in Stations)if(!s.unavailable&&s.kind=="soaking_vat"&&(s.room??"")==(ActiveRoom??"")&&WebMath.Hypot(s.x-p.x,s.z-p.z)<5&&(!string.IsNullOrEmpty(ActiveRoom)||Math.Abs(s.y-p.y)<.85))found.Add(s);return found;}
  public string FillWaterAt(Vector3 p,bool alive,string weather,Func<double,double,double> height,Func<double,double,double> water,Func<double,double,string> kind,string uid=null){if(!alive||!string.IsNullOrEmpty(ActiveRoom))return "Cần bể ngâm đặt gần bờ nước ngoài trời.";var vats=NearbyWaterVats(p);var vat=uid==null?(vats.Count==0?null:vats[0]):vats.Find(v=>v.uid==uid);
   if(vat==null)return "Cần đứng gần bể ngâm sợi đã xây.";
   bool source=false;for(int i=0;i<16;i++){double a=i/16d*Math.PI*2,x=vat.x+Math.Cos(a)*4.5,z=vat.z+Math.Sin(a)*4.5,w=water(x,z);if(height(x,z)<=w+.05&&Math.Abs(vat.y-w)<=1.5){source=true;break;}}if(!source&&weather!="rain")return "Bể phải đặt cách bờ nước tối đa 4–5 bước, hoặc hứng khi trời mưa.";string type=weather=="rain"?"rain_water":kind(vat.x,vat.z)=="stream"&&vat.x< -110?"spring_water":"stream_water";if(vat.water>0&&(vat.waterType??"stream_water")!=type)return "Bể còn nước khác · dùng hết trước khi đổi nguồn.";vat.waterType=type;vat.water=20;return "Đã lấy "+bag.Catalog.Name(type)+" vào bể · 20 phần nguyên liệu, dùng tại các trạm gần bể.";}
  // Called after PrepareRecipe has validated the first order and station.
  public int PreviewBatch(Recipe recipe,Vector3 position,int choice,int requested,out Ingredient[] total){
   int limit=Math.Min(requested,32-Jobs.Count);
   if(recipe.id!="stone_arrow"&&bag.Catalog.Rules.Gear(recipe.id)!=null)limit=Math.Min(limit,1);
   var available=new Dictionary<string,int>();
   var spent=new Dictionary<string,int>();
   var needed=new Dictionary<string,int>();
   List<PlacedStation> vats=null;
   bool Plan(Ingredient[] cost){
    if(cost==null)return false;
    needed.Clear();
    foreach(var part in cost){
     if(!available.TryGetValue(part.id,out int stock)){
      stock=part.id=="stone_arrow"?bag.ResourceCount(part.id):bag.Count(part.id);
      if(VatWater(part.id)){
       vats??=NearbyWaterVats(position);
       foreach(var vat in vats)if((vat.waterType??"stream_water")==part.id)stock+=Math.Max(0,vat.water);
      }
      available[part.id]=stock;
     }
     needed.TryGetValue(part.id,out int n);
     if(part.count>stock-n)return false;
     needed[part.id]=n+part.count;
    }
    foreach(var part in needed){
     available[part.Key]-=part.Value;
     spent.TryGetValue(part.Key,out int count);
     spent[part.Key]=count+part.Value;
    }
    return true;
   }
   int orders=0;
   while(orders<limit){
    bool ok=false;
    if(choice==0&&recipe.alternatives!=null)
     foreach(var option in recipe.alternatives)if(Plan(option.cost)){ok=true;break;}
    if(!ok&&!Plan(choice==0?recipe.cost:IngredientsFor(recipe,choice)))break;
    orders++;
   }
   total=new Ingredient[spent.Count];
   int i=0;
   foreach(var pair in spent)total[i++]=new Ingredient{id=pair.Key,count=pair.Value};
   return orders;
  }
  static bool VatWater(string id)=>id=="stream_water"||id=="spring_water"||id=="rain_water";
  static bool UsesVat(Ingredient[] cost){
   if(cost!=null)foreach(var item in cost)if(VatWater(item.id))return true;
   return false;
  }
  Ingredient[] SolidCraftCost(Ingredient[] cost,Vector3 p,out List<VatPayment> withdrawals){
   withdrawals=null;
   if(!UsesVat(cost))return cost;
   var vats=NearbyWaterVats(p);
   if(vats.Count==0)return cost;
   withdrawals=new List<VatPayment>();
   var solid=Array.ConvertAll(cost,c=>new Ingredient{id=c.id,count=c.count});
   foreach(var vat in vats){
    if(vat.water<=0)continue;
    string type=vat.waterType??"stream_water";
    if(!VatWater(type))continue;
    int left=vat.water;
    foreach(var item in solid){
     if(item.id!=type||item.count<=0)continue;
     int n=Math.Min(item.count,left);
     item.count-=n;left-=n;
     if(left==0)break;
    }
    if(left<vat.water)withdrawals.Add(new VatPayment{uid=vat.uid,type=type,count=vat.water-left,source=vat});
   }
   return solid;
  }
  public bool CanPayCraftCost(Ingredient[] cost,Vector3 p)=>bag.CanPay(SolidCraftCost(cost,p,out _));
  public bool PayCraftCost(Ingredient[] cost,Vector3 p)=>PayCraftCost(cost,p,out _);
  bool PayCraftCost(Ingredient[] cost,Vector3 p,out VatPayment[] paidWater){
   var solid=SolidCraftCost(cost,p,out var withdrawals);
   paidWater=null;
   if(!bag.Pay(solid))return false;
   if(withdrawals!=null&&withdrawals.Count>0){
    paidWater=withdrawals.ToArray();
    foreach(var w in paidWater){w.source.water-=w.count;w.source=null;}
   }
   return true;
  }
  public string Cancel(CraftJob job){
   if(!Jobs.Contains(job))return "";
   // Plan all destinations first. An unsuccessful refund must not change any container.
   var refund=Array.ConvertAll(job.paid??Array.Empty<Ingredient>(),c=>new Ingredient{id=c.id,count=c.count});
   var returns=new Dictionary<PlacedStation,VatPayment>();
   foreach(var w in job.paidWater??Array.Empty<VatPayment>()){
    if(w==null||w.count<=0||!VatWater(w.type)||string.IsNullOrEmpty(w.uid))continue;
    var vat=Stations.Find(v=>v.uid==w.uid&&!v.unavailable&&v.kind=="soaking_vat");
    if(vat==null||vat.water>=20||vat.water>0&&(vat.waterType??"stream_water")!=w.type)continue;
    if(!returns.TryGetValue(vat,out var plan))returns[vat]=plan=new VatPayment{type=w.type};
    if(plan.type!=w.type)continue;
    int left=Math.Min(w.count,20-vat.water-plan.count);
    foreach(var item in refund){
     if(item.id!=w.type||item.count<=0||left<=0)continue;
     int n=Math.Min(item.count,left);
     item.count-=n;plan.count+=n;left-=n;
    }
   }
   var items=Array.FindAll(refund,c=>c.count>0);
   if(!bag.CanReceive(items))return "Dọn túi để nhận lại nguyên liệu.";
   foreach(var item in items)bag.Add(item.id,item.count);
   int restored=0;
   foreach(var pair in returns){
    if(pair.Value.count<=0)continue;
    pair.Key.waterType=pair.Value.type;
    pair.Key.water+=pair.Value.count;
    restored+=pair.Value.count;
   }
   Jobs.Remove(job);
   return restored>0?$"Đã hủy · trả {restored} phần nước về bể, phần còn lại vào túi.":"Đã hủy và hoàn nguyên liệu.";
  }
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
