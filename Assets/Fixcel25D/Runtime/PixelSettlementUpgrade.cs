using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public string UpgradeSettlement(){if(State.health<=0)return "Cần hồi sinh trước.";string result=Settlement.Upgrade(cost=>Bag.Pay(cost),State.originPlant!=null);State.realmLevel=Settlement.Level;AdvanceStoryProgress();Save();Say(result);return result;}
 void DrawSettlementUpgrade(){if(Settlement.Level>=5){GUILayout.Label("Lãnh địa đã đạt cấp Thành.");return;}int next=Settlement.Level+1;GUILayout.Label("Lên cấp "+next+" · "+new[]{0,0,2,4,6,8}[next]+" cư dân · "+next*100+" đồng ngân khố · "+next*30+" gỗ, "+next*25+" đá, "+next*8+" ván"+(next>2?", "+next*3+" sắt":""));if(GUILayout.Button("Nâng cấp lãnh địa"))UpgradeSettlement();}
}}
