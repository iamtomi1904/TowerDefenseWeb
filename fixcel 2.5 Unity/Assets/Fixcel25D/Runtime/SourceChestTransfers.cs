using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class ResourceIdentity {public string id,name;}
 [Serializable]public sealed class ResourceIdentities {public ResourceIdentity[] entries;}
 public static class SourceChestTransfers {
  public static int TransferStack(SourceInterior room,PixelInventory bag,InteriorFurniture chest,string resource,int amount,bool deposit){
   if(amount<=0||chest==null||!room.Objects.Contains(chest)||(chest.kind!="chest"&&chest.kind!="barrel")||
      Array.IndexOf(room.Definition.resources,resource)<0)return 0;
   return Move(bag,chest,resource,amount,deposit);
  }
  static int Move(PixelInventory bag,InteriorFurniture chest,string resource,int amount,bool deposit){
   var items=chest.storage??Array.Empty<ItemStack>();
   var stack=Array.Find(items,i=>i.id==resource);
   int moved;
   if(deposit){
    moved=Math.Min(amount,Math.Min(bag.ResourceCount(resource),100000000-(stack?.count??0)));
    if(moved<=0)return 0;
    if(stack==null){stack=new ItemStack(resource,0);Array.Resize(ref items,items.Length+1);items[items.Length-1]=stack;}
    bag.RemoveResource(resource,moved);
    stack.count+=moved;
   }else{
    if(stack==null)return 0;
    moved=bag.Add(resource,Math.Min(amount,stack.count));
    if(moved<=0)return 0;
    stack.count-=moved;
    if(stack.count==0)items=Array.FindAll(items,i=>i!=stack);
   }
   chest.storage=items;
   return moved;
  }
  public static string Transfer(SourceInterior room,PixelInventory bag,string id,bool deposit,bool owned){
   if(!owned)return "Rương thuộc về cư dân.";
   var chest=room.Objects.Find(o=>o.id==id&&(o.kind=="chest"||o.kind=="barrel"));
   if(chest==null)return "Không tìm thấy rương.";
   foreach(var resource in room.Definition.resources)Move(bag,chest,resource,int.MaxValue,deposit);
   return deposit?"Đã gửi vật phẩm vào rương.":"Đã lấy trong sức chứa túi; phần còn lại giữ trong rương.";
  }
 }
}
