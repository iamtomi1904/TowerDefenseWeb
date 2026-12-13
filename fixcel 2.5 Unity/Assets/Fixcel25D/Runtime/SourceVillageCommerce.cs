using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable]public sealed class BountyDefinition {public string id,name;public Ingredient[] cost;public int coins,rep;}
 [Serializable]public sealed class VillageOffer {public string service,id,kind,label;public int amount,price,limit;}
 [Serializable]public sealed class VillageCommerceData {public BountyDefinition[] bounties;public VillageOffer[] offers;}
 [Serializable]public sealed class VillageTradeCount {public string key;public int count;}
 public sealed partial class SourceHouseOwnership {
  readonly HashSet<string> claims=new HashSet<string>();readonly Dictionary<string,int> trades=new Dictionary<string,int>();
  public bool BountyClaimed(int day,string id)=>claims.Contains("village:bounty:"+day+":"+id);
  public int TradeCount(int day,string service,string id)=>trades.TryGetValue("village:"+day+":"+service+":"+id,out int n)?n:0;
  public string TurnInBounty(VillageCommerceData data,PixelInventory bag,int day,string id){var b=Array.Find(data.bounties,b=>b.id==id);if(b==null)return "Không tìm thấy đơn hàng.";string key="village:bounty:"+day+":"+id;if(claims.Contains(key))return "Đã nhận thưởng đơn này hôm nay.";if((long)Wallet+b.coins>100000000)return "Ví không đủ chỗ. Hãy gửi tiền vào ngân khố trước.";if(!bag.Pay(b.cost))return "Chưa đủ vật phẩm giao đơn.";claims.Add(key);Wallet+=b.coins;Reputation=Math.Min(100,Reputation+b.rep);return "Đã nhận "+b.coins+" đồng và "+b.rep+" uy tín.";}
  public string BuyVillageOffer(VillageCommerceData data,PixelInventory bag,int day,string service,string id,SourceRanchProduction ranch=null,string penId=null){var o=Array.Find(data.offers,o=>o.service==service&&o.id==id);if(o==null)return "Mặt hàng không thuộc quầy này.";string key="village:"+day+":"+service+":"+id;int count=TradeCount(day,service,id);if(count+o.amount>o.limit)return "Quầy đã hết hạn mức hôm nay.";if(Wallet<o.price)return "Không đủ tiền.";if(o.kind=="resource"&&(bag.Room(id)<o.amount||!bag.CanReceive(new[]{new Ingredient{id=id,count=o.amount}})))return "Túi không đủ chỗ.";if(o.kind=="gear"&&(Array.Exists(bag.Slots,s=>s?.item==id&&bag.IsGear(s))||bag.Used>=bag.UsableCapacity))return "Đã có trang bị này hoặc túi đầy.";if(o.kind=="livestock"){
   string species=id=="chicken"?"animal_pheasant":id=="pig"?"animal_boar":null;
   var destination=penId==null?null:ranch?.Pens.Find(p=>p.id==penId);
   if(penId!=null&&destination==null)return "Chuồng vừa chọn không còn tồn tại.";
   if(ranch!=null&&ranch.Animals.Count>=128)return "Đã đủ số vật nuôi của thế giới.";
   if(ranch==null||species==null||ranch.AddTame(species,day,destination)==null)return "Xây chuồng phù hợp còn chỗ trước khi mua con giống.";
   Wallet-=o.price;trades[key]=count+o.amount;
   return destination==null?"Đã nhận con giống vào chuồng của bạn · nhớ nạp thức ăn và nước.":
    $"Đã đưa {o.label} về chuồng ({destination.x:0}, {destination.z:0}). Nhớ nạp thức ăn và nước.";
  }
  if(bag.Add(id,o.amount)!=o.amount)throw new InvalidOperationException("Validated village offer could not be received");Wallet-=o.price;trades[key]=count+o.amount;return "Đã mua "+o.amount+" "+o.label+".";}
  public void RestoreTradeCounts(VillageTradeCount[] values){trades.Clear();foreach(var v in values??Array.Empty<VillageTradeCount>())if(v!=null&&!string.IsNullOrEmpty(v.key)&&v.key.Length<=200&&v.count>=0&&v.count<=100000000)trades[v.key]=v.count;}
 }
}