using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class ResourceIdentity {public string id,name;}
 [Serializable]public sealed class ResourceIdentities {public ResourceIdentity[] entries;}
 public static class SourceChestTransfers {
  public static string Transfer(SourceInterior room,PixelInventory bag,string id,bool deposit,bool owned){if(!owned)return "Rương thuộc về cư dân.";var chest=room.Objects.Find(o=>o.id==id&&(o.kind=="chest"||o.kind=="barrel"));if(chest==null)return "Không tìm thấy rương.";var stock=new Dictionary<string,int>();foreach(var item in chest.storage??Array.Empty<ItemStack>())if(item!=null&&!string.IsNullOrEmpty(item.id))stock[item.id]=item.count;foreach(var resource in room.Definition.resources){int stored=stock.TryGetValue(resource,out var count)?count:0;if(deposit){int held=bag.ResourceCount(resource);stock[resource]=checked(stored+held);bag.RemoveResource(resource,held);}else{int received=bag.Add(resource,stored);stock[resource]=stored-received;}}var contents=new List<ItemStack>();foreach(var resource in room.Definition.resources)if(stock.TryGetValue(resource,out int count)&&count>0)contents.Add(new ItemStack(resource,count));chest.storage=contents.ToArray();return deposit?"Đã gửi vật phẩm vào rương.":"Đã lấy trong sức chứa túi; phần còn lại giữ trong rương.";}
 }
}