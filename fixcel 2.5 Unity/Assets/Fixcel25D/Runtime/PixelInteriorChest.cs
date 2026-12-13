using System;
using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  string selectedChest,chestSearch="";
  static readonly int[] chestSteps={1,5,10,int.MaxValue};
  int chestAmount=1;
  bool chestDeposit;
  Vector2 chestScroll;
  bool ChestInReach(InteriorFurniture o)=>Indoors&&(o.kind=="chest"||o.kind=="barrel")&&
   WebMath.Hypot(o.x-Position.x,o.z-Position.z)<4;
  InteriorFurniture NearbyInteriorChest(){
   if(!Indoors)return null;
   InteriorFurniture closest=null;
   double distance=4;
   foreach(var o in Interior.Rules.Objects){
    if(!ChestInReach(o))continue;
    if(selectedChest!=null&&o.id==selectedChest)return o;
    double d=WebMath.Hypot(o.x-Position.x,o.z-Position.z);
    if(d<distance){closest=o;distance=d;}
   }
   return closest;
  }
  public bool SelectChest(string id){
   if(!Indoors||!OwnsCurrentInterior||!Interior.Rules.Objects.Exists(o=>o.id==id&&ChestInReach(o)))return false;
   selectedChest=id;chestScroll=Vector2.zero;
   return true;
  }
  public int TransferChestStack(string id,string resource,int amount,bool deposit){
   if(!Indoors||!OwnsCurrentInterior||State.health<=0)return 0;
   var chest=Interior.Rules.Objects.Find(o=>o.id==id&&ChestInReach(o));
   int moved=SourceChestTransfers.TransferStack(Interior.Rules,Bag,chest,resource,amount,deposit);
   if(moved>0){StoreInterior();Save();}
   return moved;
  }
  public string TransferInteriorChest(bool deposit,bool matchingOnly=false){
   if(!Indoors||State.health<=0)return "Đứng gần rương trong nhà.";
   if(!OwnsCurrentInterior)return "Rương thuộc về cư dân. Mua căn nhà để sử dụng.";
   var chest=NearbyInteriorChest();
   if(chest==null)return "Đứng gần rương trong nhà.";
   long moved=SourceChestTransfers.MoveAll(Interior.Rules,Bag,chest,deposit,matchingOnly,out long left);
   if(moved==0){
    if(left>0)return deposit?"Rương đã đầy.":"Túi đã đầy. Vật phẩm vẫn ở trong rương.";
    return matchingOnly?"Túi không có vật phẩm trùng loại với rương.":deposit?"Không có nguyên liệu để gửi.":"Rương trống.";
   }
   StoreInterior();Save();
   if(left>0)return deposit?$"Đã gửi {moved}, còn {left} trong túi.":$"Đã lấy {moved}, còn {left} trong rương.";
   return deposit?$"Đã gửi {moved} vật phẩm vào rương.":$"Đã lấy {moved} vật phẩm từ rương.";
  }
  void DrawInteriorChest(){
   GUILayout.Label("Rương trong nhà",title);
   if(!Indoors||!OwnsCurrentInterior){GUILayout.Label("Vào nhà thuộc sở hữu của bạn để dùng rương.");return;}
   var chest=NearbyInteriorChest();
   if(chest==null){GUILayout.Label("Đến gần rương hoặc thùng trong nhà rồi mở lại bảng này.");return;}
   foreach(var o in Interior.Rules.Objects){
    if(!ChestInReach(o))continue;
    string name=o.kind=="chest"?"Rương":"Thùng";
    if(GUILayout.Button((o==chest?"✓ ":"")+$"{name} ({o.x:0.#}, {o.z:0.#})"))SelectChest(o.id);
   }
   GUILayout.Label($"Túi · {Bag.Used}/{Bag.UsableCapacity} ô · Trang bị luôn giữ trong túi.",label);
   GUILayout.BeginHorizontal();
   if(GUILayout.Button("Gửi tất cả"))Say(TransferInteriorChest(true));
   if(GUILayout.Button("Gửi loại đã có"))Say(TransferInteriorChest(true,true));
   if(GUILayout.Button("Lấy tất cả"))Say(TransferInteriorChest(false));
   GUILayout.EndHorizontal();
   GUILayout.BeginHorizontal();
   if(GUILayout.Button(chestDeposit?"✓ Gửi từ túi":"Gửi từ túi"))chestDeposit=true;
   if(GUILayout.Button(!chestDeposit?"✓ Lấy từ rương":"Lấy từ rương"))chestDeposit=false;
   foreach(int n in chestSteps){
    string amount=n==int.MaxValue?"Hết":n.ToString();
    if(GUILayout.Button((chestAmount==n?"✓ ":"")+amount))chestAmount=n;
   }
   GUILayout.EndHorizontal();
   GUILayout.BeginHorizontal();
   GUILayout.Label("Tìm");
   GUI.SetNextControlName("AdventureText");
   chestSearch=GUILayout.TextField(chestSearch,50,GUILayout.ExpandWidth(true));
   if(GUILayout.Button("Xóa",GUILayout.Width(55)))chestSearch="";
   GUILayout.EndHorizontal();
   chestScroll=GUILayout.BeginScrollView(chestScroll);
   string chosen=null;
   bool any=false;
   foreach(var id in Interior.Rules.Definition.resources){
    int held=Bag.ResourceCount(id);
    if(chestDeposit&&held==0)continue;
    int stored=0;
    foreach(var stack in chest.storage??Array.Empty<ItemStack>())if(stack.id==id){stored=stack.count;break;}
    int count=chestDeposit?held:stored;
    if(count<=0)continue;
    string name=Catalog.Name(id);
    if(name.IndexOf(chestSearch,StringComparison.OrdinalIgnoreCase)<0)continue;
    any=true;
    GUILayout.BeginHorizontal();
    GUILayout.Label($"{name} · Túi {held} · Rương {stored}",label);
    if(GUILayout.Button((chestDeposit?"Gửi ":"Lấy ")+Math.Min(count,chestAmount),GUILayout.Width(108)))chosen=id;
    GUILayout.EndHorizontal();
   }
   if(!any)GUILayout.Label("Không có vật phẩm phù hợp.");
   GUILayout.EndScrollView();
   if(chosen!=null){
    int moved=TransferChestStack(chest.id,chosen,chestAmount,chestDeposit);
    Say(moved==0?"Không đủ chỗ.":(chestDeposit?"Đã gửi ":"Đã lấy ")+moved+" "+Catalog.Name(chosen));
   }
  }
 }
}
