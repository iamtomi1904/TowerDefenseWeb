using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 NativeOldBridge oldBridgeView;
 bool OldBridgeRepaired=>StoryProgress!=null?StoryProgress.SideDone.Contains("side:bridge"):System.Array.IndexOf(State?.questProgress?.sideDone??State?.chapterUnlocks?.sideDone??System.Array.Empty<string>(),"side:bridge")>=0;
 public bool AtOldBridge()=>Running&&!OutsideUnavailable&&State.health>0&&SourceOldBridge.NearEnd(Position.x,Position.z);
 public string RepairOldBridge(){if(!AtOldBridge())return "Đến gần đầu Cầu Đá Cổ.";if(StoryProgress.SideDone.Contains("side:bridge"))return "Cầu đã được gia cố.";if(!Bag.Pay(new[]{new Ingredient{id="stone",count=20},new Ingredient{id="plank",count=10}}))return "Chưa đủ 20 đá và 10 ván.";CompleteStorySide("side:bridge");oldBridgeView.Present();World.Refresh(Position,true);Save();return "Hai Thú Giữ Cầu cúi chào. Cầu đã an toàn · học Cầu Rễ · +10 danh vọng.";}
 void DrawOldBridge(){GUILayout.Label("Cầu Đá Cổ",title);GUILayout.Label("Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua.",label);if(GUILayout.Button(StoryProgress.SideDone.Contains("side:bridge")?"✓ Cầu đã được gia cố":"Sửa cầu · 20 đá + 10 ván"))Say(RepairOldBridge());}
}}


