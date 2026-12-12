using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 bool NearSettlementWarehouse(){if(OutsideUnavailable||State.health<=0)return false;foreach(var s in Craft.Stations)if(s.kind=="central_warehouse"&&string.IsNullOrEmpty(s.room)&&WebMath.Hypot(s.x-Position.x,s.z-Position.z)<=8&&Math.Abs(s.y-Position.y)<1.5)return true;foreach(var s in villageEndpoints.stations)if(s.kind=="central_warehouse"&&WebMath.Hypot(s.x-Position.x,s.z-Position.z)<=8&&Math.Abs(s.y-Position.y)<1.5)return true;return false;}
 public string TransferSettlementStock(string id,int amount,bool deposit){if(!Settlement.ResourceIds.Contains(id??"")||amount<1||amount>10000)return "Chọn vật phẩm và số lượng hợp lệ.";if(OutsideUnavailable||State.health<=0)return "Đến kho trung tâm ngoài trời để chuyển vật phẩm.";if(!NearSettlementWarehouse())return "Đến gần kho trung tâm, cùng bậc đất để gửi/rút.";int stored=Settlement.Stored(id),n=deposit?Math.Min(amount,Bag.Count(id)):Math.Min(amount,Math.Min(stored,Bag.Room(id)));if(n<=0)return deposit?"Túi không có vật phẩm này.":"Kho trống hoặc túi đã đầy.";if(deposit){if((long)stored+n>100000000)return "Kho đã đầy loại vật phẩm này.";if(!Bag.Pay(new[]{new Ingredient{id=id,count=n}}))return "Túi không đủ vật phẩm.";Settlement.SetStock(id,stored+n,State.day);}else{n=Bag.Add(id,n);Settlement.SetStock(id,stored-n,State.day);}Save();return "Đã "+(deposit?"gửi ":"rút ")+n+" "+Catalog.Name(id)+".";}
 public string TransferSettlementMoney(int amount,bool toTreasury){int wallet=Housing.Wallet;string text=Settlement.TransferMoney(amount,toTreasury,ref wallet);Housing.Wallet=wallet;Save();Say(text);return text;}
 public string TransferSettlementGear(string uid,bool withdraw){if(OutsideUnavailable||State.health<=0||!NearSettlementWarehouse())return "Đến gần kho trung tâm, cùng bậc đất để gửi/rút.";if(withdraw){var gear=Settlement.GearStorage.Find(g=>g.uid==uid);if(gear==null)return "Chọn trang bị.";if(Bag.Used>=Bag.UsableCapacity)return "Túi đã đầy.";if(Bag.Count(gear.id)>0)return "Đã có loại trang bị này trong túi.";if(Bag.Add(gear.id,1,gear.durability,gear.uid)!=1)return "Túi đã đầy.";Settlement.GearStorage.Remove(gear);}else{var item=Bag.Find(uid);if(!Bag.IsGear(item))return "Chọn trang bị.";if(Bag.Equipped(uid))return "Tháo trang bị trước khi gửi.";if(Settlement.GearStorage.Count>=50)return "Kho đã đủ 50 trang bị.";var gear=new LootGear{uid=item.uid,id=item.item,durability=item.durability};if(!Bag.RemoveUid(uid,1))return "Chọn trang bị.";Settlement.GearStorage.Add(gear);}Save();return "Đã chuyển trang bị.";}
 void DrawSettlementGear(){GUILayout.Label("Trang bị trong kho · "+Settlement.GearStorage.Count+"/50");foreach(var item in (InventorySlot[])Bag.Slots.Clone())if(Bag.IsGear(item)){if(GUILayout.Button("Gửi "+Catalog.Name(item.item)+" · bền "+item.durability.ToString("0")))Say(TransferSettlementGear(item.uid,false));}foreach(var gear in Settlement.GearStorage.ToArray())if(GUILayout.Button("Rút "+Catalog.Name(gear.id)+" · bền "+gear.durability.ToString("0")))Say(TransferSettlementGear(gear.uid,true));}
 int privateReportDay=-1,publicReportDay=-1;
 void DrawStockReport(SourceStockLedger ledger,string name,ref int selected){
  bool open=selected>=0;
  if(GUILayout.Button((open?"Đóng":"Xem")+" sổ thu–chi · "+name))selected=open?-1:0;
  if(selected<0)return;
  int first=Math.Max(1,ledger.Day-6);
  if(selected>0)selected=Math.Clamp(selected,first,ledger.Day);
  int day=selected==0?ledger.Day:selected;
  GUILayout.Label("Xuất gồm sử dụng, chuyển đi và hàng hết hạn. Số dư ban đầu không tính vào sản lượng.",label);
  GUILayout.BeginHorizontal();
  for(int d=ledger.Day;d>=first;d--){
   string text=d==ledger.Day?"Hôm nay":"Ngày "+d;
   if(GUILayout.Button((day==d?"✓ ":"")+text)){selected=d==ledger.Day?0:d;day=d;}
  }
  GUILayout.EndHorizontal();
  var rows=ledger.Flows.FindAll(f=>f.day==day&&(f.received>0||f.spent>0));
  if(rows.Count==0){GUILayout.Label("Ngày "+day+" chưa có hàng nhập hoặc xuất.");return;}
  rows.Sort((a,b)=>string.Compare(Catalog.Name(a.id),Catalog.Name(b.id),StringComparison.CurrentCulture));
  void Row(string item,string received,string spent,string balance){
   GUILayout.BeginHorizontal();GUILayout.Label(item);
   GUILayout.Label(received,GUILayout.Width(88));GUILayout.Label(spent,GUILayout.Width(88));GUILayout.Label(balance,GUILayout.Width(100));
   GUILayout.EndHorizontal();
  }
  Row("Vật phẩm · ngày "+day,"Nhập","Xuất","Chênh lệch");
  foreach(var f in rows)Row(Catalog.Name(f.id),f.received.ToString(),f.spent.ToString(),(f.received-f.spent).ToString("+0;-0;0"));
 }
 int warehouseFilter,warehouseLot=2;
 static readonly string[] stockFilters={"Tất cả","Trong túi","Trong kho","Hết hạn ≤ 1 ngày"};
 static readonly string[] stockLotLabels={"1 món","5 món","10 món"};
 static readonly int[] stockLots={1,5,10};
 readonly System.Collections.Generic.List<(string id,string name,int bag,int stored,double? days)> stockRows=new();
 void DrawSettlementStock(){
  DrawStockReport(Settlement.Ledger,"Kho lãnh địa",ref privateReportDay);
  double factor=SettlementFoodPreservation;
  GUILayout.Label("Thời gian bảo quản ×"+(1/factor).ToString("0.#")+" · Dùng lô cũ trước.");
  GUILayout.Label("Ví "+Housing.Wallet+" đồng · Ngân khố "+Settlement.Treasury+" đồng");
  GUILayout.BeginHorizontal();
  if(GUILayout.Button("Nộp 100 đồng"))TransferSettlementMoney(100,true);
  if(GUILayout.Button("Rút 100 đồng"))TransferSettlementMoney(100,false);
  GUILayout.EndHorizontal();
  bool near=NearSettlementWarehouse();
  if(!near)GUILayout.Label("Đến kho trung tâm để gửi/rút vật phẩm.");
  else DrawSettlementGear();
  warehouseFilter=GUILayout.Toolbar(warehouseFilter,stockFilters);
  if(near)warehouseLot=GUILayout.Toolbar(warehouseLot,stockLotLabels);
  int lot=stockLots[warehouseLot];
  stockRows.Clear();
  foreach(var id in Settlement.ResourceIds){
   int carried=Bag.Count(id),stored=Settlement.Stored(id);
   if(carried==0&&stored==0||warehouseFilter==1&&carried==0||warehouseFilter==2&&stored==0)continue;
   var days=Settlement.Food.RemainingDays(id,factor);
   if(warehouseFilter==3&&(!days.HasValue||days.Value>1||stored==0))continue;
   stockRows.Add((id,Catalog.Name(id),carried,stored,days));
  }
  stockRows.Sort((a,b)=>{
   int order=(a.days??double.MaxValue).CompareTo(b.days??double.MaxValue);
   return order!=0?order:string.Compare(a.name,b.name,StringComparison.CurrentCulture);
  });
  if(stockRows.Count==0)GUILayout.Label(warehouseFilter==3?"Không có lô nào sắp hết hạn.":"Không có vật phẩm phù hợp.");
  foreach(var row in stockRows){
   GUILayout.BeginHorizontal();
   string expiry=row.days.HasValue?" · còn "+(row.days.Value<=1?(row.days.Value*24).ToString("0.#")+" giờ":row.days.Value.ToString("0.0")+" ngày"):"";
   GUILayout.Label(row.name+" · Túi "+row.bag+" · Kho "+row.stored+expiry,label);
   if(near){
    bool enabled=GUI.enabled;
    int send=Math.Min(lot,Math.Min(row.bag,100000000-row.stored));
    int take=Math.Min(lot,Math.Min(row.stored,Bag.Room(row.id)));
    GUI.enabled=enabled&&send>0;
    if(GUILayout.Button("Gửi "+send,GUILayout.Width(80)))Say(TransferSettlementStock(row.id,send,true));
    GUI.enabled=enabled&&take>0;
    if(GUILayout.Button("Rút "+take,GUILayout.Width(80)))Say(TransferSettlementStock(row.id,take,false));
    GUI.enabled=enabled;
   }
   GUILayout.EndHorizontal();
  }
 }
}}
