using System;
namespace Fixcel25D {
 [Serializable]public sealed class TownTradeOffer {public string id,special;public int buy,sell;}
 public sealed partial class SourceHouseOwnership {
  public int TownTradeCount(int day,string town,string id,bool buy)=>trades.TryGetValue(town+":"+day+":"+id+":"+(buy?"true":"false"),out int n)?n:0;
  public string TradeTownOffer(TownTradeOffer[] offers,PixelInventory bag,int day,string town,string id,bool buy){var offer=Array.Find(offers??Array.Empty<TownTradeOffer>(),o=>o.id==id);if(offer==null)return "Mặt hàng không thuộc thương nhân này.";int count=TownTradeCount(day,town,id,buy);if(count>=50)return "Hạn mức hôm nay đã hết.";
   if(buy){if(Wallet<offer.buy)return "Không đủ tiền.";if(bag.Room(id)<5||!bag.CanReceive(new[]{new Ingredient{id=id,count=5}}))return "Túi đã đầy.";if(bag.Add(id,5)!=5)throw new InvalidOperationException("Validated town purchase failed");Wallet-=offer.buy;}
   else{if((long)Wallet+offer.sell>100000000)return "Ví không đủ chỗ. Hãy gửi tiền vào ngân khố trước.";if(!bag.Pay(new[]{new Ingredient{id=id,count=5}}))return "Không đủ hàng.";Wallet+=offer.sell;}
   trades[town+":"+day+":"+id+":"+(buy?"true":"false")]=count+5;return "Giao dịch thành công.";
  }
 }
}
