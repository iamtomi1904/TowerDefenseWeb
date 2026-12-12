using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class HouseOwnershipState {public int version=1,wallet,reputation;public string[] claims=Array.Empty<string>();public VillageTradeCount[] trades;public string[] owned=Array.Empty<string>();}
 public sealed partial class SourceHouseOwnership {
  readonly HouseDoors houses;readonly HashSet<string> owned=new HashSet<string>();public int Wallet,Reputation;
  public SourceHouseOwnership(HouseDoors houses,HouseOwnershipState saved=null){this.houses=houses;if(saved==null||saved.version!=1||saved.wallet<0||saved.wallet>100000000||saved.reputation<0||saved.reputation>100000000)return;Wallet=saved.wallet;Reputation=saved.reputation;foreach(var key in saved.claims??Array.Empty<string>())if(!string.IsNullOrEmpty(key)&&key.Length<=200)claims.Add(key);RestoreTradeCounts(saved.trades);foreach(var id in saved.owned??Array.Empty<string>())if(!string.IsNullOrEmpty(id)&&Array.Exists(houses.doors,d=>d.id==id&&d.profile!="residents"&&d.profile!="cellar"))owned.Add(id);}
  public bool Owns(string id)=>id!=null&&owned.Contains(id);
  public string Buy(string id){var h=Array.Find(houses.doors,d=>d.id==id);if(h==null)return "Không tìm thấy căn nhà.";if(h.profile=="residents"||h.profile=="cellar")return "Nhà này dành cho cư dân, không bán làm nhà chính.";if(Owns(id))return "Nhà này đã thuộc về bạn.";int price=h.tier*180;if(Reputation<10)return "Cần uy tín 10 với cư dân để mua nhà.";if(Wallet<price)return "Cần "+price+" đồng.";Wallet-=price;owned.Add(id);return "Đã nhận quyền sở hữu "+h.label+".";}
  public HouseOwnershipState Snapshot(){var ids=new List<string>();foreach(var h in houses.doors)if(Owns(h.id))ids.Add(h.id);var counters=new List<VillageTradeCount>();foreach(var p in trades)counters.Add(new VillageTradeCount{key=p.Key,count=p.Value});return new HouseOwnershipState{wallet=Wallet,reputation=Reputation,owned=ids.ToArray(),claims=new List<string>(claims).ToArray(),trades=counters.ToArray()};}
 }
 [Serializable]public sealed class InteriorAccessDefinition {public string[] rotatable;}
 public static class SourceInteriorAccess {
  public static bool CanMove(SourceInterior room,InteriorFurniture item,double x,double z,double playerX,double playerZ,bool dead,bool cave,bool owned){if(item==null)return false;var point=room.Snap(item.kind,x,z,item.rotation);double distance=WebMath.Hypot(point.x-playerX,point.z-playerZ);return !dead&&!cave&&owned&&WebMath.Hypot(item.x-playerX,item.z-playerZ)<=8&&distance>=1.8&&distance<=9&&room.CanPlace(item.kind,point.x,point.z,item.id,item.rotation);}
 }
}