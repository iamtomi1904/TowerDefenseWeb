namespace Fixcel25D {
 public sealed partial class SourceHouseOwnership {
  public bool SmithOrderClaimed(int day,string npc)=>claims.Contains(npc+":quest:"+day);
  public string TurnInSmithOrder(PixelInventory bag,int day,string npc){string key=npc+":quest:"+day;if(claims.Contains(key))return "Đơn hôm nay đã hoàn thành.";if((long)Wallet+40>100000000)return "Ví không đủ chỗ. Hãy gửi tiền vào ngân khố trước.";if(!bag.Pay(new[]{new Ingredient{id="plank",count=5},new Ingredient{id="cooked_mushroom",count=2}}))return "Chưa đủ hàng.";claims.Add(key);Wallet+=40;Reputation=System.Math.Min(100,Reputation+10);return "Đã nhận 40 đồng và 10 uy tín.";}
 }
 public partial class PixelGame {
  public string ClaimCurrentSmithOrder(){var npc=CurrentVillageService();if(npc?.role!="smith")return "Đến gần thợ rèn đang làm việc.";string text=Housing.TurnInSmithOrder(Bag,State.day,npc.id);StoreInterior();Save();Say(text);return text;}
 }
}
